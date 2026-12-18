import { connectChoices } from './choices.js'

const examples = [
  {
    exercise: 'Press de banca con barra',
    context: 'Mejor serie de trabajo con 40 kg',
    values: [7, 8, 8, 10],
    unit: 'repeticiones'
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
const sessions = ['Hace 3 sesiones', 'Hace 2 sesiones', 'Sesión anterior', 'Hoy']
const bars = document.querySelectorAll('.chart button')
let metric = examples[0]

function selectSession(index) {
  const { values, unit } = metric
  bars.forEach((bar, i) => bar.setAttribute('aria-pressed', i === index))
  let comparison = 'Primera sesión del ejemplo'
  if (index > 0) {
    const change = values[index] - values[index - 1]
    const changeUnit = unit === 'repeticiones' && Math.abs(change) === 1 ? 'repetición' : unit
    comparison = change === 0
      ? 'Igual que la sesión anterior'
      : `${Math.abs(change)} ${changeUnit} ${change > 0 ? 'más' : 'menos'} que la sesión anterior`
  }
  const result = document.querySelector('.delta')
  result.textContent = `${sessions[index]} · ${values[index]} ${unit}`
  const detail = document.createElement('span')
  detail.textContent = comparison
  result.append(detail)
}

function showMetric(index) {
  metric = examples[index]
  const { exercise, context, values, unit } = metric
  document.querySelector('#exercise').textContent = exercise
  document.querySelector('#context').textContent = context
  const maximum = Math.max(...values)
  bars.forEach((bar, i) => {
    bar.style.setProperty('--height', 82 * values[i] / maximum + '%')
    bar.textContent = values[i]
    bar.setAttribute('aria-label', `${sessions[i]}, ${values[i]} ${unit}`)
  })
  selectSession(3)
}

bars.forEach((bar, i) => bar.addEventListener('click', () => selectSession(i)))
connectChoices('figure .choices button', showMetric)
