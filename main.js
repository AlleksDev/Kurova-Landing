import './examples.js'
import { setAuraVisible } from './aura.js'
import {
  createIcons, Menu, X, ArrowDown, ArrowUp, ArrowRight, ChevronDown, CircleChevronDown,
  ListChecks, ArrowLeftRight, WifiOff, SlidersHorizontal, CalendarCheck, LockKeyhole,
  MapPin, Timer, Ruler, Pause, Play
} from 'lucide'

createIcons({
  attrs: { 'aria-hidden': 'true' },
  icons: {
    Menu, X, ArrowDown, ArrowUp, ArrowRight, ChevronDown, CircleChevronDown,
    ListChecks, ArrowLeftRight, WifiOff, SlidersHorizontal, CalendarCheck, LockKeyhole,
    MapPin, Timer, Ruler, Pause, Play
  }
})

const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')

function setMenu(open) {
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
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

const header = document.querySelector('header')
const heroObserver = new IntersectionObserver(([entry]) => {
  setAuraVisible(entry.isIntersecting)
  header.classList.toggle('over-hero', entry.isIntersecting)
})
heroObserver.observe(document.querySelector('.hero'))

const chartObserver = new IntersectionObserver(([entry], observer) => {
  if (entry.intersectionRatio < 0.4) return
  entry.target.classList.add('seen')
  observer.disconnect()
}, { threshold: 0.4 })
chartObserver.observe(document.querySelector('.chart'))
