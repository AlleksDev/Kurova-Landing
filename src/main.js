import './scripts/theme.js'
import './scripts/navigation.js'
import './scripts/progress.js'
import './scripts/week.js'
import './scripts/hero.js'
import {
  createIcons, Menu, X, Sun, Moon, ArrowDownRight, ArrowRight, ArrowUp, ChevronDown,
  CircleChevronDown, Pause, Play
} from 'lucide'

createIcons({
  attrs: { 'aria-hidden': 'true' },
  icons: { Menu, X, Sun, Moon, ArrowDownRight, ArrowRight, ArrowUp, ChevronDown, CircleChevronDown, Pause, Play }
})
