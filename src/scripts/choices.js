// Los radios nativos resuelven Tab, flechas, espacio y opciones deshabilitadas.
export function connectChoices(selector, render) {
  const radios = [...document.querySelectorAll(selector)]
  const group = radios[0].closest('.choices')
  group.style.setProperty('--count', radios.length)

  function sync() {
    const index = radios.findIndex(radio => radio.checked)
    group.style.setProperty('--index', index)
    render(index)
  }

  group.addEventListener('change', sync)
  sync()
}
