const aura = document.querySelector('.aura')
const toggle = document.querySelector('.motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let visible = false
let paused = false

// Desplazar puntos intermedios a distintas escalas evita un zigzag uniforme.
function trace(path, x, y, endX, endY, depth) {
  if (depth === 0) {
    path.lineTo(endX, endY)
    return
  }
  const fraction = .28 + Math.random() * .44
  const offset = (Math.random() - .5) * .68
  const midX = x + (endX - x) * fraction - (endY - y) * offset
  const midY = y + (endY - y) * fraction + (endX - x) * offset
  trace(path, x, y, midX, midY, depth - 1)
  trace(path, midX, midY, endX, endY, depth - 1)
}

// Cada textura se dibuja una vez. CSS anima su posición y opacidad.
function createBolt() {
  const canvas = document.createElement('canvas')
  canvas.width = 280
  canvas.height = 640
  const ctx = canvas.getContext('2d')
  const branches = new Path2D()
  const spine = new Path2D()
  let x = 72
  let y = 640
  spine.moveTo(x, y)
  while (y > 0) {
    const nextY = y - 65 - Math.random() * 92
    const nextX = 140 + (y - 320) * -.13 + (Math.random() - .5) * 125
    trace(spine, x, y, nextX, nextY, 3)
    if (Math.random() < .7) {
      const direction = nextX > x ? -1 : 1
      branches.moveTo(nextX, nextY)
      trace(branches, nextX, nextY, nextX + direction * 94, nextY - 115, 3)
    }
    x = nextX
    y = nextY
  }

  ctx.lineJoin = 'miter'
  ctx.miterLimit = 5
  for (const [width, color] of [[24, '#164cff38'], [11, '#175affaa'], [6, '#5cbaff'], [3, '#f1ffff']]) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(spine)
    ctx.lineWidth = width * .42
    ctx.stroke(branches)
  }
  return canvas
}

function updateAura() {
  const running = visible && !paused && !document.hidden && !reduced.matches
  if (running && !aura.childElementCount) {
    const count = matchMedia('(max-width: 760px)').matches ? 3 : 5
    for (let i = 0; i < count; i++) aura.append(createBolt())
  }
  aura.classList.toggle('running', running)
  toggle.hidden = reduced.matches
}

export function setAuraVisible(value) {
  visible = value
  updateAura()
}

toggle.addEventListener('click', () => {
  paused = !paused
  toggle.classList.toggle('paused', paused)
  toggle.setAttribute('aria-label', paused ? 'Reanudar rayos' : 'Pausar rayos')
  updateAura()
})
document.addEventListener('visibilitychange', updateAura)
reduced.addEventListener('change', updateAura)
