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

const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const weeks = [
  ['Cuerpo completo', null, 'Cuerpo completo', null, 'Cuerpo completo', null, null],
  ['Torso', 'Pierna', null, 'Torso', 'Pierna', null, null],
  ['Empuje', 'Tirón', 'Pierna', null, 'Torso', 'Pierna', null]
]

function showWeek(index) {
  const items = weeks[index].map((workout, day) => {
    const item = document.createElement('li')
    const label = document.createElement('span')
    label.textContent = days[day]
    item.classList.toggle('training', Boolean(workout))
    item.append(label, workout ?? 'Descanso')
    return item
  })
  document.querySelector('.calendar').replaceChildren(...items)
}

function connectChoices(selector, render) {
  const buttons = document.querySelectorAll(selector)
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      buttons.forEach(option => option.setAttribute('aria-pressed', option === button))
      render(index)
    })
  })
  render(0)
}

bars.forEach((bar, i) => bar.addEventListener('click', () => selectSession(i)))
connectChoices('figure .choices button', showMetric)
connectChoices('.week .choices button', showWeek)
