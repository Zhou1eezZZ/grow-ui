import { build, transform } from 'esbuild'
import { mkdir, readFile, writeFile, copyFile, rm, cp } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { collect, sections } from '../icons/catalog.js'
import labels from '../icons/labels.js'
import { toSVG } from '../icons/svg.js'
import { motionFor, motionLabels } from '../icons/meaning.js'

const json = JSON.stringify
const options = { format: 'esm', target: 'es2022', minify: true, charset: 'utf8', legalComments: 'none' }
const out = 'icons/dist'
const output = (name, body) => writeFile(out + '/' + name, body)
const asModule = (data) => 'export default ' + json(data) + ';\n'
const read = async (path) => readFile(path, 'utf8')
const minify = async (path) => (await transform(await read(path), options)).code

// Only a request for animation loads these keyframes. The old 84 names work
// in either registration order, without embedding the full search dictionary.
async function motion() {
  const defaults = Object.fromEntries(Object.keys(labels).map((name) => [name, motionFor(name)]))
  const result = await build({
    ...options,
    bundle: true,
    write: false,
    stdin: {
      resolveDir: resolve('icons'),
      contents: "export { playIcon } from './motion.js';export const defaults=" + json(defaults)
    }
  })
  return result.outputFiles[0].contents
}

export async function buildIcons({ website = false, archive = false, ui = false } = {}) {
  const animation = await motion()
  if (ui) {
    await mkdir('dist/icons', { recursive: true })
    await writeFile('dist/icons/motion.js', animation)
    if (!website) return
  }
  const list = await collect()
  const { version } = JSON.parse(await read('icons/package.json'))
  const groups = new Map(),
    index = []
  // The first page is an intentional mix. Every other glyph stays in its
  // own chunk until a query, selected category or page actually needs it.
  const featured = (
    'planet heart cart bell spark camera music home compass coffee scan chat pin gift wallet cloud-download flower shield clock send bookmark headphones bag cube motion moon sun fire ticket calendar layers bolt ' +
    'smile photo play star ribbon box microphone-off phone-call truck bookmark-check ' +
    'sprout search plane user-check video map key wand'
  ).split(' ')
  const rank = (name) => (featured.includes(name) ? featured.indexOf(name) : Infinity)
  const sectionsByKey = Object.keys(sections)
  list.sort(
    (a, b) =>
      rank(a.name) - rank(b.name) || sectionsByKey.indexOf(a.category) - sectionsByKey.indexOf(b.category)
  )
  const pageSize = 48
  // Empty generated directories so removed names cannot survive a rebuild.
  await rm(out, { recursive: true, force: true })
  for (const dir of ['data', 'register', 'svg']) await mkdir(out + '/' + dir, { recursive: true })
  await output('motion.js', animation)
  await output(
    'index.js',
    "export {registerIcons} from './element.js';export {toSVG,iconStyle} from './svg.js'\n"
  )
  await output('svg.js', await minify('icons/svg.js'))
  await output('element.js', await minify('icons/element.js'))
  await copyFile('icons/index.d.ts', out + '/index.d.ts')
  for (const { name, label, keywords, paths, category } of list) {
    const motion = motionFor(name)
    assert.ok(motionLabels[motion], name + ': unknown motion ' + motion)
    const icon = { name, paths, motion }
    const chunk = Math.floor(index.length / pageSize)
    if (!groups.has(chunk)) groups.set(chunk, [])
    groups.get(chunk).push(icon)
    index.push([name, label, keywords, category, chunk])
    const def =
      "import type { GrowIconData } from '../index.js'\ndeclare const item: GrowIconData<'" +
      name +
      "'>\nexport default item\n"
    await Promise.all([
      output('data/' + name + '.js', asModule(icon)),
      output('data/' + name + '.d.ts', def),
      output(
        'register/' + name + '.js',
        "import{registerIcons}from'../element.js';const i=" +
          json(icon) +
          ';registerIcons(i);export default i;\n'
      ),
      output('svg/' + name + '.svg', toSVG(icon) + '\n')
    ])
  }
  // These routes are for the website. No gallery metadata or category bundles
  // are packed in grow-ui, nor in the standalone distribution.
  if (website) {
    const dir = 'public/icons'
    await rm(dir, { recursive: true, force: true })
    await mkdir(dir + '/groups', { recursive: true })
    for (const path of ['svg', 'register', 'data', 'element.js', 'motion.js', 'index.js', 'svg.js'])
      await cp(out + '/' + path, dir + '/' + path, {
        recursive: true,
        filter: (name) => !name.endsWith('.d.ts')
      })
    for (const [key, icons] of groups) await writeFile(dir + '/groups/' + key + '.js', asModule(icons))
    await writeFile(
      dir + '/catalog.js',
      asModule({
        version,
        index,
        sections: Object.fromEntries(
          Object.entries(sections).filter(([s]) => list.some((g) => g.category === s))
        ),
        motionLabels,
        pageSize
      })
    )
    await writeFile(dir + '/labels.js', asModule(labels))
    if (archive)
      execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', resolve('public'), '--silent'], {
        cwd: 'icons',
        stdio: 'inherit'
      })
  }
  console.log(
    'Grow Icons ' +
      version +
      ' · ' +
      list.length +
      ' icons · ' +
      new Set(list.map((i) => i.category)).size +
      ' categories'
  )
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await buildIcons()
