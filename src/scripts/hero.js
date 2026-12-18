import { setAuraVisible } from './aura.js'

const header = document.querySelector('header')
const hero = document.querySelector('.hero')

function finishEntrance() {
  hero.classList.add('revealed')
}

function onReveal(event) {
  if (event.animationName === 'reveal') finishEntrance()
}

hero.addEventListener('animationend', onReveal)
hero.addEventListener('animationcancel', onReveal)
hero.querySelector('.motion').addEventListener('click', finishEntrance)

// La máscara recorta también los efectos. El movimiento continúa al quitarla.
new IntersectionObserver(([entry]) => {
  header.classList.toggle('over-hero', entry.isIntersecting)
  if (!entry.isIntersecting) finishEntrance()
  setAuraVisible(entry.isIntersecting)
}).observe(hero)
