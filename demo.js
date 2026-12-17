const form = document.querySelector('.logger')
const exercise = form.querySelector('#exercise')
const weight = form.querySelector('#weight')
const reps = form.querySelector('#reps')
const undo = form.querySelector('#undo')
const timer = form.querySelector('#timer')
const session = []
const references = [
  { kg: 40, reps: 8, unit: 'kg' },
  { kg: 12, reps: 10, unit: 'kg por mano' },
  { kg: 35, reps: 12, unit: 'kg' }
]

function updateTimer() {
  const last = session.at(-1)
  if (!last) {
    timer.textContent = ''
    return
  }
  const seconds = Math.ceil((last.restUntil - Date.now()) / 1000)
  timer.textContent = seconds > 0 ? 'Descanso · ' + seconds + ' s' : 'Descanso terminado'
}

function showExercise() {
  const index = exercise.selectedIndex
  const previous = references[index]
  const sets = session.filter(set => set.exercise === index)
  const last = sets.at(-1)
  weight.value = (last ?? previous).kg
  reps.value = (last ?? previous).reps
  form.querySelector('#unit').textContent = 'Peso (' + previous.unit + ')'
  form.querySelector('#previous').textContent =
    `Última sesión · ${previous.kg} ${previous.unit} × ${previous.reps}`
  form.querySelector('#record').value = last
    ? `Serie ${sets.length} · ${last.kg} ${previous.unit} × ${last.reps}`
    : 'Sin series registradas'
  undo.hidden = !last
  updateTimer()
}

form.addEventListener('submit', event => {
  event.preventDefault()
  session.push({
    exercise: exercise.selectedIndex,
    kg: weight.valueAsNumber,
    reps: reps.valueAsNumber,
    restUntil: Date.now() + 60000
  })
  showExercise()
})

undo.addEventListener('click', () => {
  const index = session.findLastIndex(set => set.exercise === exercise.selectedIndex)
  if (index >= 0) session.splice(index, 1)
  showExercise()
})

exercise.addEventListener('change', showExercise)
showExercise()
setInterval(updateTimer, 1000)
