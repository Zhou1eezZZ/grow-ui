// Public routing is deliberately explicit. An internal helper is not a public
// API just because its file exists in the output directory.
import { core, extensions } from './modules.mjs'
export const groupNames = [...core, 'bloom', 'symbols', 'colors', 'i18n', ...Object.keys(extensions)]
export const publicEntries = ['all', 'auto', ...groupNames]
const item = (runtime, types = runtime) => ({
  types: './dist/' + types + '.d.ts',
  default: './dist/esm/' + runtime + '.js'
})
export function packageExports() {
  return {
    '.': item('index', 'grow-ui'),
    ...Object.fromEntries(publicEntries.map((name) => ['./' + name, item(name)])),
    './register/*': item('register/*', 'esm/register/*'),
    './react-types': { types: './dist/react-types.d.ts' },
    './events': { types: './dist/events.d.ts' },
    './custom-elements.json': './dist/custom-elements.json',
    './tokens.json': './tokens.json',
    './tokens.css': { types: './dist/tokens-css.d.ts', default: './dist/tokens.css' }
  }
}

// These are dependencies of the rendered control, not demo or layout imports.
export const needs = {
  sidebar: ['dialog', 'icon'],
  'date-picker': ['calendar'],
  segmented: ['option'],
  'radio-group': ['radio'],
  accordion: ['disclosure'],
  tabs: ['tab'],
  code: ['button', 'icon'],
  favorite: ['number'],
  coupon: ['price'],
  'product-card': ['price'],
  'sku-picker': ['price'],
  'cart-bar': ['price'],
  audio: ['icon'],
  video: ['icon']
}
export const componentName = (tag) =>
  tag
    .split('-')
    .map((x) => x[0].toUpperCase() + x.slice(1))
    .join('')
