import { createIcons, Menu, ArrowUpRight, ArrowRight, CircleChevronDown, Zap, ArrowLeftRight, ChartNoAxesCombined } from 'lucide'
import './demo.js'

createIcons({ icons: { Menu, ArrowUpRight, ArrowRight, CircleChevronDown, Zap, ArrowLeftRight, ChartNoAxesCombined } })

const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')

function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
