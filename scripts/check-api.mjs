// Track the parts of the 1.x API that can be compared mechanically. Additions
// are allowed. The baseline is a reviewed source file, never a build output.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { collect } from '../icons/catalog.js'
import { componentName } from './entries.mjs'

const json = async (path) => JSON.parse(await readFile(path, 'utf8'))
const packages = await Promise.all(['package.json', 'icons/package.json', 'motion/package.json'].map(json))
const maps = (await json('dist/custom-elements.json')).modules.map((m) => m.declarations[0])
const registry = (await json('public/manifest.json')).modules
const names = (items) =>
  items
    .map((m) => m.name)
    .sort()
    .join(' ')
const routes = Object.fromEntries(packages.map((pkg) => [pkg.name, Object.keys(pkg.exports).sort()]))
const components = {}
const publicAPI = await import('../dist/esm/all.js')
for (const d of maps) {
  const tag = d.tagName
  assert.equal(d.name, componentName(tag))
  assert.equal(typeof publicAPI[d.name], 'function')
  assert.ok(d.description, tag + ' has no editor description')
  assert.ok(
    d.events.every((e) => !/CustomEvent<CustomEvent|^any$|^import/.test(e.type.text)),
    tag + ' event type'
  )
  components[tag] = {
    group: registry[tag],
    attributes: names(d.attributes.filter((a) => !a.name.startsWith('data-') && a.name !== 'hidden')),
    members: d.members
      .map((m) => (m.static ? 'static.' : '') + m.name + (m.kind === 'method' ? '()' : ''))
      .sort()
      .join(' '),
    events: names(d.events)
  }
}
assert.equal(Object.keys(components).length, Object.keys(registry).length)
const surface = {
  routes,
  icons: (await collect()).map((icon) => icon.name).sort(),
  motion: Object.keys(await import('../motion/dist/index.js')).sort(),
  ui: Object.keys(publicAPI).sort(),
  tokens: [
    ...new Set(
      [...(await readFile('dist/tokens.css', 'utf8')).matchAll(/(--grow-[\w-]+):/g)].map((m) => m[1])
    )
  ].sort(),
  components
}
const path = 'tests/v1-api.json'
if (process.argv.includes('--write')) {
  const rows = Object.fromEntries(Object.entries(components).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
  const fields = Object.entries({ ...surface, components: undefined }).filter(([, v]) => v)
  const body = fields.map(([k, v]) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n')
  const tags = Object.entries(rows)
    .map(([k, v]) => '    ' + JSON.stringify(k) + ': ' + JSON.stringify(v))
    .join(',\n')
  await writeFile(path, '{\n' + body + ',\n  "components": {\n' + tags + '\n  }\n}\n')
}
const stable = await json(path)
function contains(label, current, required) {
  const missing = required.filter((item) => !current.includes(item))
  assert.deepEqual(missing, [], label + ' lost: ' + missing.join(', '))
}
for (const [name, targets] of Object.entries(stable.routes)) contains(name, routes[name], targets)
for (const key of ['icons', 'motion', 'ui', 'tokens']) contains(key, surface[key], stable[key])
for (const [tag, fields] of Object.entries(stable.components)) {
  assert.ok(components[tag], 'Removed ' + tag)
  assert.equal(components[tag].group, fields.group, 'Moved ' + tag)
  for (const key of ['attributes', 'members', 'events'])
    if (fields[key]) contains(tag + ' ' + key, components[tag][key].split(' '), fields[key].split(' '))
}
console.log(
  '1.x compatibility ·',
  maps.length,
  'elements ·',
  surface.icons.length,
  'icons ·',
  surface.motion.length,
  'motion functions'
)
