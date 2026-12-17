import { createIcons, Menu, ArrowUpRight, ArrowRight, CircleChevronDown, Zap, ArrowLeftRight, WifiOff, TrendingUp, Eye, Heart, LockKeyhole, MapPin, Timer, Ruler } from 'lucide'

createIcons({ attrs: { 'aria-hidden': 'true' }, icons: { Menu, ArrowUpRight, ArrowRight, CircleChevronDown, Zap, ArrowLeftRight, WifiOff, TrendingUp, Eye, Heart, LockKeyhole, MapPin, Timer, Ruler } })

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
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) setMenu(false)
})
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
