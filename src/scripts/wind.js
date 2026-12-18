// Rojo para el fondo, verde para las puntas del cabello.
// Preparar una sola vez la máscara en coordenadas de la ilustración.
function windMask(width, height, background) {
  const mask = document.createElement('canvas')
  mask.width = width / 2
  mask.height = Math.ceil(height / 2)
  const ctx = mask.getContext('2d')
  ctx.scale(.5, .5)
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = 'red'
  ctx.fill(background, 'evenodd')
  // Transición gradual entre la tinta en movimiento y la silueta fija.
  ctx.strokeStyle = 'rgba(0, 0, 0, .22)'
  for (let thickness = 76; thickness >= 24; thickness -= 6) {
    ctx.lineWidth = thickness
    ctx.stroke(background)
  }
  ctx.strokeStyle = 'black'
  ctx.stroke(background)

  const tips = [
    [790, 152, 76], [805, 91, 68], [817, 210, 59],
    [861, 250, 48], [854, 52, 65], [924, 28, 60], [987, 34, 44]
  ]
  for (const [x, y, radius] of tips) {
    const brush = ctx.createRadialGradient(x, y, 0, x, y, radius)
    brush.addColorStop(0, '#00ff00')
    brush.addColorStop(1, '#00ff0000')
    ctx.fillStyle = brush
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  return mask
}

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D art;
uniform sampler2D mask;
uniform float time;
uniform vec2 size;

void main() {
  vec2 p = uv * size;
  vec2 zones = texture(mask, uv).rg;
  vec2 offset = vec2(0.0);
  float light = 0.0;

  if (zones.r > 0.0 || zones.g > 0.0) {
    // Las crestas avanzan hacia arriba y a la derecha siguiendo la tinta.
    float along = p.y - p.x * .54;
    float across = p.x + p.y * .68;
    float gust = sin(along * .018 + time * 2.9);
    float ripple = sin(along * .042 + time * 5.1 + sin(across * .04));
    float fringe = sin(across * .089 + gust * 1.8 + time * 1.2);
    float sky = smoothstep(.0, .95, zones.r) * smoothstep(0.0, 40.0, p.y);
    offset = sky * (vec2(-.68, 1.0) * (gust * 10.0 + ripple * 3.0)
                  + vec2(1.0, .4) * fringe * 1.6);
    float streak = sin(across * .058 + fringe * .45 + ripple * .7);
    float crest = smoothstep(-.25, 1.0, gust + .34 * streak);
    light = sky * crest * (.75 + .25 * ripple);

    // Desfase entre mechones y menor amplitud al acercarse a la raíz.
    float strand = sin(p.y * .071 + p.x * .038 + time * 4.2);
    float lift = 5.5 + 4.0 * gust + 2.8 * strand;
    offset += zones.g * vec2(3.5 + 4.0 * ripple, lift);
  }

  // El primer fotograma coincide con la imagen, incluso si la textura llega tarde.
  float intensity = smoothstep(0.0, 1.15, time);
  vec3 ink = texture(art, uv + intensity * offset / size).rgb;
  float blue = smoothstep(.04, .54, ink.b - ink.r);
  color = vec4(ink + vec3(.06, .24, .42) * blue * light * intensity, 1.0);
}`

export function createWind(image, background, mobile, artWidth, artHeight) {
  const canvas = document.createElement('canvas')
  canvas.className = 'art wind'
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', {
    alpha: false, depth: false, antialias: false, powerPreference: 'low-power'
  })
  if (!gl) return null

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const textures = [gl.createTexture(), gl.createTexture()]

  function upload(name, unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, textures[unit])
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.uniform1i(gl.getUniformLocation(program, name), unit)
  }

  let source = image.currentSrc
  upload('art', 0, image)
  upload('mask', 1, windMask(artWidth, artHeight, background))
  gl.uniform2f(gl.getUniformLocation(program, 'size'), artWidth, artHeight)
  // Una textura incompleta produciría un lienzo opaco sobre la portada.
  if (gl.getError() !== gl.NO_ERROR) return null
  const time = gl.getUniformLocation(program, 'time')
  canvas.addEventListener('webglcontextlost', () => canvas.remove())
  image.closest('picture').after(canvas)

  return seconds => {
    if (!canvas.isConnected) return
    if (image.currentSrc !== source) {
      upload('art', 0, image)
      source = image.currentSrc
      if (gl.getError() !== gl.NO_ERROR) {
        canvas.remove()
        return
      }
    }
    const width = mobile.matches ? Math.min(1080, image.naturalWidth) : image.naturalWidth
    if (canvas.width !== width) {
      canvas.width = width
      canvas.height = Math.round(width * artHeight / artWidth)
      gl.viewport(0, 0, width, canvas.height)
    }
    gl.uniform1f(time, seconds)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
