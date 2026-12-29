import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
const file = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url)))
const elements = new Map(file.modules.map((m) => [m.declarations[0].tagName, m.declarations[0]]))
const includes = (tag, field, ...names) => {
  const keys = elements.get('grow-' + tag)[field].map((o) => o.name)
  for (const name of names) assert.ok(keys.includes(name), tag + ' missing ' + field + ' ' + name)
}

test('the editor reports inherited and imported templates without mixing same-named base classes', () => {
  includes('switch', 'cssParts', 'thumb', 'track', 'control')
  includes('button', 'cssParts', 'base', 'content')
  includes('cascader', 'cssParts', 'panel', 'item', 'trigger', 'search')
  includes('calendar', 'cssParts', 'year-input', 'month-trigger', 'day')
  includes('sheet', 'slots', '', 'footer')
  includes('icon', 'cssProperties', '--grow-icon-stroke')
  assert.ok(!elements.get('grow-time-picker').cssParts.some((part) => part.name === 'day'))
  for (const element of elements.values()) assert.ok(element.description)
})
test('the manifest follows inherited generic events, aliases and property setters', () => {
  includes('select', 'events', 'input', 'change', 'grow-open', 'grow-close')
  includes('audio', 'events', 'play', 'pause', 'ended', 'error')
  includes('action-sheet', 'events', 'select', 'close', 'cancel')
  const change = elements.get('grow-carousel').events.find((item) => item.name === 'change')
  assert.match(change.type.text, /^CustomEvent<\{/)
  assert.equal(elements.get('grow-select').members.find((m) => m.name === 'options').readonly, undefined)
  assert.equal(elements.get('grow-carousel').members.find((m) => m.name === 'count').readonly, true)
})

test('guide links resolve to a page, component, block and heading present in this build', async () => {
  const read = (path) => readFile(new URL('../public/' + path, import.meta.url), 'utf8')
  const docs = JSON.parse(await read('reading/index.json'))
  const headings = new Map(docs.map(({ slug, headings }) => [slug, new Set(headings.map(([id]) => id))]))
  const blocks = new Set(JSON.parse(await read('blocks.json')).map((item) => item.id))
  const site = new Set([
    'home',
    'components',
    'icons',
    'blocks',
    'studio',
    'scenes',
    'themes',
    'motion',
    'demo',
    'main'
  ])
  for (const { slug: page } of docs) {
    const html = await read('reading/' + page + '.html')
    for (const [, url] of html.matchAll(/href="#([^"]+)"/g)) {
      const [slug, key] = url.split('?')[0].split('/')
      const where = page + ' links to #' + url
      assert.ok(site.has(slug) || headings.has(slug), where)
      if (!key) continue
      if (headings.has(slug)) assert.ok(headings.get(slug).has(key), where)
      if (slug === 'components' || slug === 'demo') assert.ok(elements.has('grow-' + key), where)
      if (slug === 'blocks') assert.ok(blocks.has(key), where)
    }
  }
})
