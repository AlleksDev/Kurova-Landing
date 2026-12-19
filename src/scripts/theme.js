const root = document.documentElement
const button = document.querySelector('#theme')
const system = matchMedia('(prefers-color-scheme: light)')
const meta = document.querySelector('meta[name="theme-color"]')
let manual = root.hasAttribute('data-manual-theme')

function applyTheme(light) {
  root.dataset.theme = light ? 'light' : 'dark'
  button.setAttribute('aria-label', light ? 'Activar modo oscuro' : 'Activar modo claro')
  meta.content = getComputedStyle(root).getPropertyValue('--page').trim()
}

applyTheme(root.dataset.theme === 'light')
system.addEventListener('change', event => {
  if (!manual) applyTheme(event.matches)
})
button.addEventListener('click', () => {
  manual = true
  applyTheme(root.dataset.theme !== 'light')
  try {
    localStorage.setItem('kurova-theme', root.dataset.theme)
  } catch {
    // Sin almacenamiento, la elección sigue vigente en esta página.
  }
})
