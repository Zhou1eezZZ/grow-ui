import { define } from './core.js'
import { iconElement } from '../icons/element.js'
import icons from '../icons/core.js'

// Use the same constructor if a standalone icon arrived before grow-ui.
export const GrowIcon = globalThis.customElements?.get('grow-icon') || iconElement()
define('grow-icon', GrowIcon)
GrowIcon.register(icons)
export const iconNames = Object.freeze(Object.keys(icons))
