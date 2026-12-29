import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync, brotliCompressSync } from 'node:zlib'

import { extensions } from './modules.mjs'
const limits = {
  ...Object.fromEntries(Object.entries(extensions).map(([name, [, , limit]]) => [name, limit])),
  all: 180,
  colors: 6,
  i18n: 9,
  symbols: 6,
  icon: 4,
  'icons/motion': 6,
  'number-motion': 3,
  auto: 2,
  'grow-ui': 16,
  button: 4.5,
  fields: 6.5,
  bloom: 5.5
}
for (const [group, limit] of Object.entries(limits)) {
  const data = readFileSync(new URL('../dist/' + group + '.js', import.meta.url))
  const gz = gzipSync(data, { level: 9 }).length
  console.log(group.padEnd(12), 'raw', data.length, 'gzip', gz, 'br', brotliCompressSync(data).length, 'B')
  if (gz > limit * 1024) throw new Error(group + ' exceeds ' + limit + ' KiB gzip limit')
}

// The standalone distribution has no implicit catalog. Cap the renderer
// and check each independent self-registering module, including its SVG data.
for (const file of ['element.js', 'index.js', 'svg.js']) {
  const data = readFileSync('icons/dist/' + file)
  const size = gzipSync(data, { level: 9 }).length
  console.log('grow-icons/' + file, 'gzip', size, 'B')
  if (size > 2048) throw Error(file + ' exceeds 2 KiB gzip limit')
}
let peak = 0
const registers = readdirSync('icons/dist/register').filter((name) => name.endsWith('.js'))
for (const file of registers) {
  const data = readFileSync('icons/dist/register/' + file)
  peak = Math.max(peak, gzipSync(data, { level: 9 }).length)
}
if (!registers.length || peak > 768) throw Error('Inspect size of individual icons')
console.log('grow-icons/register/ ·', registers.length, 'icons · maximum gzip', peak, 'B')
