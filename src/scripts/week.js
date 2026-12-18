import { connectChoices } from './choices.js'

const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const weeks = [
  ['Cuerpo completo', null, 'Cuerpo completo', null, 'Cuerpo completo', null, null],
  ['Torso', 'Pierna', null, 'Torso', 'Pierna', null, null],
  ['Empuje', 'Tirón', 'Pierna', null, 'Torso', 'Pierna', null]
]

// Las etiquetas comparten una celda para reservar el ancho y alto del texto más largo.
const calendar = document.querySelector('.calendar')
const cells = days.map((day, i) => {
  const item = document.createElement('li')
  const label = document.createElement('span')
  label.textContent = day
  const options = document.createElement('div')
  const workouts = new Set(weeks.map(week => week[i] ?? 'Descanso'))
  for (const workout of workouts) {
    const text = document.createElement('span')
    text.textContent = workout
    options.append(text)
  }
  item.append(label, options)
  calendar.append(item)
  return { item, options }
})

function showWeek(index) {
  cells.forEach(({ item, options }, day) => {
    const workout = weeks[index][day]
    item.classList.toggle('training', Boolean(workout))
    for (const option of options.children) {
      option.setAttribute('aria-hidden', option.textContent !== (workout ?? 'Descanso'))
    }
  })
}

connectChoices('.week .choices button', showWeek)
