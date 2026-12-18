export function connectChoices(selector, render) {
  const buttons = document.querySelectorAll(selector)
  const group = buttons[0].parentElement
  group.style.setProperty('--count', buttons.length)

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return
      buttons.forEach(option => option.setAttribute('aria-pressed', option === button))
      group.style.setProperty('--selected', index)
      render(index)
    })
  })
  render(0)
}
