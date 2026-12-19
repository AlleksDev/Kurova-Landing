import { connectChoices } from './choices.js'

const examples = [
  {
    exercise: 'Press de banca con barra',
    context: 'Mejor serie de trabajo con 40 kg',
    values: [7, 8, 8, 10],
    unit: 'reps'
  },
  {
    exercise: 'Sentadilla con barra',
    context: 'Mayor peso para 8 repeticiones',
    values: [45, 50, 55, 60],
    unit: 'kg'
  },
  {
    exercise: 'Plancha frontal',
    context: 'Duración de la serie más larga',
    values: [25, 35, 30, 45],
    unit: 's'
  }
]

const report = document.querySelector('.report')
const state = document.querySelector('.chart-state')
const chart = report.querySelector('.chart')
const scale = report.querySelector('.scale')
const reading = report.querySelector('#reading')
const delta = report.querySelector('.delta')

function selectSession({ values, unit }, index) {
  Array.from(chart.children).forEach((bar, i) => {
    bar.setAttribute('aria-pressed', i === index)
  })
  reading.textContent = `${values[index]} ${unit}`
  if (!index) {
    delta.textContent = 'Primera sesión'
    return
  }
  const change = values[index] - values[index - 1]
  const comparison = change === 0
    ? 'Sin cambio'
    : `${change > 0 ? '+' : '−'}${Math.abs(change)} ${unit}`
  const session = index === values.length - 1 ? 'Hoy' : `Sesión ${index + 1}`
  delta.textContent = `${session} · ${comparison} respecto a la anterior`
}

function sessionBar(index) {
  const button = document.createElement('button')
  const label = document.createElement('span')
  const column = document.createElement('span')
  const tip = document.createElement('span')
  label.className = 'session-label'
  column.className = 'column'
  tip.className = 'tip'
  tip.setAttribute('aria-hidden', 'true')
  column.append(tip)
  button.append(column, label)
  button.addEventListener('click', () => selectSession(activeMetric, index))
  button.addEventListener('keydown', event => {
    if (event.key === 'Escape') button.classList.add('dismissed')
  })
  for (const type of ['pointerleave', 'blur']) {
    button.addEventListener(type, () => button.classList.remove('dismissed'))
  }
  return button
}

let activeMetric

function showMetric(index) {
  const metric = examples[index]
  activeMetric = metric
  const { values, exercise, context } = metric
  state.hidden = values.length > 0
  report.hidden = !values.length
  if (!values.length) {
    state.textContent = `Aún no hay sesiones de ${exercise.toLowerCase()}. Elige otra métrica.`
    return
  }

  report.querySelector('#exercise').textContent = exercise
  report.querySelector('#context').textContent = context
  const step = Math.max(1, Math.ceil(Math.max(...values) / 4))
  const ticks = [4, 3, 2, 1, 0].map(level => {
    const tick = document.createElement('span')
    tick.textContent = level * step
    return tick
  })
  scale.replaceChildren(...ticks)
  if (chart.childElementCount !== values.length) {
    chart.replaceChildren(...values.map((_, i) => sessionBar(i)))
  }
  values.forEach((value, i) => {
    const bar = chart.children[i]
    const today = i === values.length - 1
    const name = today ? 'Hoy' : 'Sesión ' + (i + 1)
    const amount = value + ' ' + metric.unit
    bar.setAttribute('aria-label', name + ', ' + amount)
    bar.querySelector('.session-label').textContent = today ? 'Hoy' : 'S' + (i + 1)
    bar.querySelector('.column').style.setProperty('--height', 100 * value / (4 * step) + '%')
    bar.querySelector('.tip').textContent = amount
  })
  selectSession(metric, values.length - 1)
}

connectChoices('#progreso .choices input', showMetric)
