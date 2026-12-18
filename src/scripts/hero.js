import { setAuraVisible } from './aura.js'

const header = document.querySelector('header')
const hero = document.querySelector('.hero')

const toggle = hero.querySelector('.motion')

// Esperar a que se abra la máscara antes de compilar los shaders.
let entering = getComputedStyle(hero).animationName === 'reveal'
let visible = false

function finishEntrance() {
  if (!entering) return
  entering = false
  hero.classList.add('revealed')
  setAuraVisible(visible)
}

function onReveal(event) {
  if (event.animationName === 'reveal') finishEntrance()
}

hero.addEventListener('animationend', onReveal)
hero.addEventListener('animationcancel', onReveal)
toggle.addEventListener('click', finishEntrance)

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  header.classList.toggle('over-hero', visible)
  if (!visible) finishEntrance()
  setAuraVisible(visible && !entering)
}).observe(hero)

