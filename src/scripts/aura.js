import { createWind } from './wind.js'

const art = document.querySelector('img.art')
let wind
let windStart = 0
let decodedSource

// El tamaño se conoce antes de que WebGL pueda leer los píxeles.
function decodeArt() {
  const source = art.currentSrc
  art.decode().then(() => {
    decodedSource = source
  }).catch(() => {
    // Si falla la decodificación, mantener la portada HTML y los rayos.
  })
}
art.addEventListener('load', decodeArt)
if (art.complete && art.currentSrc) decodeArt()

const aura = document.querySelector('.aura')
const toggle = document.querySelector('.motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width: 760px)')

// Las rutas y siluetas usan las coordenadas originales de kurova.webp.
// Se aplica el mismo recorte object-fit que a la imagen en todos los tamaños.
const width = 1672
const height = 941
const background = new Path2D(`
  M0 0 H1672 V434 Q1500 472 1450 516 L1587 414 1572 342 1540 334
  1530 308 1501 299 1478 259 1405 174 Q1330 58 1190 74
  L1054 103 979 19 875 22 801 79 772 153 791 217 848 269 902 239
  930 263 Q891 313 918 373 L898 414 892 481 861 518 850 617
  831 714 810 792 Q714 646 484 785 L350 941 H0 Z
  M1000 506 Q1034 474 1046 411 Q1106 447 1167 464 Q1074 496 995 580 Z
  M975 645 Q905 710 894 787 L914 838 933 836 935 766 Z
`)
const behindArm = new Path2D(`
  M0 0 H1672 V941 H0 Z
  M1200 409 Q1159 350 1199 262 L1321 188 Q1383 247 1330 364
  L1342 420 1336 510 1273 701 1283 755 1261 876 1161 907
  1116 813 1183 724 1202 565 Q1164 484 1200 409 Z
`)

// Anclas de los arcos de tinta. Cada grupo tiene su propio plano de oclusión.
const tracks = [
  { mask: background, size: 7, period: 3.2, offset: .26,
    points: [[596,822],[712,712],[708,597],[745,548],[788,553],[837,487],[813,448],[899,389],[976,315],[1104,227]] },
  { mask: background, size: 3, period: 3.9, offset: .57,
    points: [[450,830],[559,684],[634,662],[717,484],[769,458],[798,353],[944,186],[1140,38],[1217,-25]] },
  { mask: background, size: 5, period: 3.5, offset: .04,
    points: [[731,824],[859,704],[922,620],[1055,498],[1160,357],[1326,279],[1428,133],[1580,-20]] },
  { mask: background, size: 4, period: 2.9, offset: .44,
    points: [[1388,539],[1486,453],[1560,380],[1519,324],[1597,215],[1700,164]] },
  { mask: behindArm, size: 6, period: 3.6, offset: .37,
    points: [[874,927],[1018,772],[1067,760],[1102,737],[1116,708],[1152,692],[1164,657],[1191,648],[1356,501],[1429,497],[1490,447],[1543,438],[1647,321],[1700,308]] },
  { size: 11, period: 4.2, offset: .13,
    points: [[1279,379],[1305,294],[1340,266],[1375,255],[1403,232],[1426,167],[1489,116],[1501,149],[1553,103],[1570,35],[1630,-36]] },
  { size: 8, period: 4.8, offset: .74,
    points: [[999,962],[1114,820],[1265,757],[1320,629],[1395,565],[1500,505],[1588,401],[1698,332]] }
]

const clamp = value => Math.max(0, Math.min(value))

// Insertar quiebres entre las anclas, conservando el trazado durante cada descarga.
function branch(points, depth) {
  let nodes = points
  for (let level = 0; level < depth; level++) {
    const next = [nodes[0]]
    for (let i = 1; i < nodes.length; i++) {
      const [x, y] = nodes[i - 1]
      const dx = nodes[i][0] - x
      const dy = nodes[i][1] - y
      const t = .25 + Math.random() * .5
      const bend = (Math.random() - .5) * .54
      next.push([x + dx * t - dy * bend, y + dy * t + dx * bend], nodes[i])
    }
    nodes = next
  }
  return nodes.map(([x, y], i) => ({
    x, y, t: i / (nodes.length - 1),
    jitter: i % (2 ** depth) === 0 ? 0 : Math.random() * 6,
    phase: Math.random() * Math.PI * 2
  }))
}

function discharge(track) {
  track.nodes = branch(track.points, mobile.matches ? 2 : 3)
  track.thickness = track.size * (.72 + Math.random() * .54)
  track.forks = []
  for (let i = 5; i < track.nodes.length - 5; i += 11 + Math.floor(Math.random() * 9)) {
    const root = track.nodes[i]
    const reach = 45 + Math.random() * 110
    const dx = reach * (Math.random() < .55 ? -.65 : 1.1)
    const nodes = branch([[0, 0], [dx * .32, -reach * .49], [dx, -reach]], 3)
    track.forks.push({ root, nodes })
  }
}

// El frente crece desde el origen. La cola lo alcanza al apagarse.
// La onda es continua para que las ramas se retuerzan sin parpadear.
function drawArc(ctx, nodes, progress, size, darkCore) {
  if (progress <= 0 || progress >= 1) return
  const head = 1 - (1 - clamp(progress / .61)) ** 2
  const tail = clamp((progress - .38) / .62) ** 1.5
  const power = Math.sin(progress * Math.PI)
  for (const node of nodes) {
    const wave = Math.sin(node.t * 16 - progress * 11) * 12 * power
    const twist = Math.sin(progress * 23 + node.phase) * node.jitter
    const bend = wave * Math.min(1, node.t * 6)
    node.px = node.x + bend + twist
    node.py = node.y + bend * .48 - twist
  }

  // Contorno cobalto, filo luminoso y tinta de espesor variable.
  ctx.globalAlpha *= Math.min(1, power * 1.6)
  const radius = size * (.35 + power * .85)
  const ribbon = new Path2D()
  for (let side = 1; side >= -1; side -= 2) {
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[side === 1 ? i : nodes.length - 1 - i]
      if (node.t < tail || node.t > head) continue
      const taper = Math.sin(Math.PI * (node.t - tail) / (head - tail))
      const edge = radius * taper * (.55 + .35 * Math.sin(39 * node.t + 9 * progress))
      ribbon.lineTo(node.px + side * edge, node.py + side * edge * .65)
    }
  }
  ribbon.closePath()
  for (const [scale, color] of glow) {
    ctx.lineWidth = radius * scale
    ctx.strokeStyle = color
    ctx.stroke(ribbon)
  }
  ctx.fillStyle = darkCore ? '#02051e' : '#edffff'
  ctx.fill(ribbon)
}

const glow = [[4, '#124bff26'], [2, '#075fff69'], [.85, '#48aaff'], [.38, '#ecffff']]
let ctx
let frame
let elapsed = 0
let last = 0
let visible = false
let paused = false

function resize() {
  if (!ctx) return
  const scale = mobile.matches ? .5 : 1
  ctx.canvas.width = Math.round(width * scale)
  ctx.canvas.height = Math.round(height * scale)
  ctx.setTransform(ctx.canvas.width / width, 0, 0, ctx.canvas.height / height, 0, 0)
  ctx.lineJoin = 'bevel'
  paint()
}

// Las chispas salen de la punta al completarse cada rama.
function drawSparks(ctx, tip, progress) {
  const intensity = ctx.globalAlpha
  const count = mobile.matches ? 2 : 4
  for (let i = 0; i < count; i++) {
    const age = (progress - .61 - i * .035) / .28
    if (age <= 0 || age >= 1) continue

    const angle = tip.phase * .35 + i * 2.4 - 2.4
    const dx = Math.sin(angle)
    const dy = -Math.cos(angle)
    const travel = (24 + 8 * i) * age
    const x = tip.px + dx * travel
    const y = tip.py + dy * travel - 15 * age
    const length = 11 - 7 * age

    ctx.globalAlpha = intensity * Math.sin(age * Math.PI)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + dx * length, y + dy * length)
    ctx.lineWidth = 5
    ctx.strokeStyle = '#247aff80'
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#d5faff'
    ctx.stroke()
  }
}

function paint() {
  // Preparar WebGL en la breve pausa del círculo (31–47 % de 1.65 s).
  if (elapsed >= .51 && art.complete && decodedSource === art.currentSrc) {
    if (wind === undefined) {
      windStart = elapsed
      wind = createWind(art, background, mobile, width, height)
    }
    wind?.(elapsed - windStart)
  }
  // El reloj se detiene al pausar o salir de pantalla, también durante la entrada.
  const fade = clamp((elapsed - .52) / .95)
  ctx.clearRect(0, 0, width, height)
  if (!fade) return
  const intensity = fade * fade * (3 - 2 * fade)
  for (const track of tracks) {
    const cycle = elapsed / track.period + track.offset
    const progress = (cycle % 1) / .73
    if (progress >= 1) continue
    if (track.cycle !== Math.floor(cycle)) {
      track.cycle = Math.floor(cycle)
      discharge(track)
    }
    ctx.save()
    ctx.globalAlpha = intensity
    if (track.mask) ctx.clip(track.mask, 'evenodd')
    drawArc(ctx, track.nodes, progress, track.thickness, track.size >= 7)
    for (const { root, nodes } of track.forks) {
      const birth = .61 * (1 - Math.sqrt(1 - root.t))
      const end = .38 + .62 * root.t ** (2 / 3)
      if (progress <= birth || progress >= end) continue
      ctx.save()
      ctx.translate(root.px, root.py)
      drawArc(ctx, nodes, (progress - birth) / (end - birth), track.thickness * .34, false)
      drawSparks(ctx, nodes.at(-1), (progress - birth) / (end - birth))
      ctx.restore()
    }
    ctx.restore()
  }
}

function animate(now) {
  frame = requestAnimationFrame(animate)
  if (now - last < (mobile.matches ? 48 : 32)) return
  if (last) elapsed += Math.min(now - last, 100) / 1000
  last = now
  paint()
}

function updateAura() {
  toggle.hidden = reduced.matches
  if (!visible || paused || document.hidden || reduced.matches) {
    cancelAnimationFrame(frame)
    frame = undefined
    last = 0
    return
  }
  if (!ctx) {
    const canvas = document.createElement('canvas')
    ctx = canvas.getContext('2d')
    aura.append(canvas)
    resize()
  }
  if (frame === undefined) frame = requestAnimationFrame(animate)
}

export function setAuraVisible(value) {
  visible = value
  updateAura()
}

toggle.addEventListener('click', () => {
  paused = !paused
  toggle.classList.toggle('paused', paused)
  toggle.setAttribute('aria-label', paused ? 'Reanudar animación' : 'Pausar animación')
  updateAura()
})
document.addEventListener('visibilitychange', updateAura)
reduced.addEventListener('change', updateAura)
mobile.addEventListener('change', resize)
