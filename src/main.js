import './scripts/navigation.js'
import './scripts/progress.js'
import './scripts/week.js'
import './scripts/hero.js'
import {
  createIcons, Menu, X, ArrowDownRight, ArrowRight, ArrowUp, ChevronDown,
  CircleChevronDown, Pause, Play
} from 'lucide'

createIcons({
  attrs: { 'aria-hidden': 'true' },
  icons: { Menu, X, ArrowDownRight, ArrowRight, ArrowUp, ChevronDown, CircleChevronDown, Pause, Play }
})
