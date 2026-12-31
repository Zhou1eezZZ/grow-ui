import { readFile, mkdir, copyFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { build, transform } from 'esbuild'
import { groupNames, needs, componentName, packageExports } from './entries.mjs'
import { compactStyles, paletteSource } from './optimize.mjs'
import tokens from '../tokens.json' with { type: 'json' }

const out = 'dist/esm'
const write = (path, source) => writeFile(out + '/' + path, source.trimEnd() + '\n')
const tree = (id, text) =>
  ts.createSourceFile(id + '.js', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
const groupFiles = [
  'core',
  'field-frame',
  'palette',
  'anchor',
  'calendar',
  'picker-core',
  'number-motion',
  ...groupNames
]
const art = ['internal', 'element', 'core', 'more', 'paths/core', 'paths/more', 'paths/ui']
const ssrBase = "import { ElementBase as HTMLElement } from './element-base.js'\n"

// Keep the existing authoring format. Isolate a class together with all of its
// prototype setters so a consuming bundler can discard unused siblings. No
// custom-element registration is marked pure or moved into the class factory.
function compileDefinitions(id, source, entries) {
  const nodes = tree(id, source).statements
  const classes = new Map(),
    sideEffects = new Map()
  for (const n of nodes)
    if (ts.isClassDeclaration(n) && n.name) {
      classes.set(n.name.text, n)
      sideEffects.set(n.name.text, [])
    }
  const drop = new Set()
  for (const n of nodes) {
    if (ts.isImportDeclaration(n) && !n.importClause) {
      // Registration-only dependencies move to the specific user of a tag.
      assert.ok(
        ['./button.js', './icon.js', './symbols.js', './overlays.js'].includes(n.moduleSpecifier.text),
        id + ' side effect'
      )
      drop.add(n)
    }
    if (ts.isExpressionStatement(n) && ts.isCallExpression(n.expression)) {
      const call = n.expression
      if (call.expression.getText() === 'define') {
        drop.add(n)
        continue
      }
      if (['reflect', 'properties', 'flag', 'flags'].includes(call.expression.getText())) {
        const type = call.arguments[0].getText()
        assert.ok(classes.has(type), id + ' unknown prototype ' + type)
        sideEffects.get(type).push(n)
        drop.add(n)
      }
    }
    if (ts.isForOfStatement(n) && id === 'data' && n.getText().includes('GrowStatistic.prototype')) {
      sideEffects.get('GrowStatistic').push(n)
      drop.add(n)
    }
  }
  for (const { name } of entries)
    assert.ok(classes.has(name) || name === 'GrowCalendar', id + ' missing ' + name)
  return nodes
    .filter((n) => !drop.has(n))
    .map((n) => {
      if (!ts.isClassDeclaration(n) || !n.name || !classes.has(n.name.text)) return n.getText()
      const name = n.name.text
      const exposed = n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      const declarations = sideEffects.get(name)
      if (!declarations.length && !exposed) return n.getText()
      const body = n.getText().replace(/^export\s+/, '')
      const setters = declarations.map((x) => x.getText()).join('\n')
      return `${exposed ? 'export ' : ''}const ${name} = /* @__PURE__ */ (()=>{${body}\n${setters}\nreturn ${name}})();`
    })
    .join('\n')
}
function registration(tag, name, group) {
  const short = tag.slice(5)
  if (short === 'icon') return "export { GrowIcon } from '../lib/icon.js'"
  const edges = (needs[short] || []).map((other) => `import './${other}.js'`)
  if (short === 'reactions') edges.push("import '../symbols.js'")
  const base = short === 'calendar' ? 'calendar' : group
  return [
    ...edges,
    "import { define } from '../lib/core.js'",
    `import { ${name} as Component } from '../lib/${base}.js'`,
    `export const ${name} = define('${tag}', Component)`
  ].join('\n')
}
const asESM = async (text) =>
  (await transform(text, { format: 'esm', charset: 'utf8', target: 'es2022', legalComments: 'none' })).code

export async function buildModules({ map, lazy, manifest, all }) {
  assert.deepEqual(manifest.exports, packageExports(), 'Update the explicit list of public entry points')
  const tags = Object.entries(map).map(([tag, group]) => ({ tag, group, name: componentName(tag) }))
  for (const [parent, children] of Object.entries(needs)) {
    assert.ok(map['grow-' + parent], parent)
    for (const child of children) assert.ok(map['grow-' + child], child)
  }
  await rm(out, { recursive: true, force: true })
  for (const folder of ['lib', 'icons/paths', 'motion', 'register'])
    await mkdir(out + '/' + folder, { recursive: true })
  await write(
    'lib/element-base.js',
    `export const ElementBase = globalThis.HTMLElement || class {
    constructor(){throw new TypeError('Create grow-ui controls in a browser')}
  }`
  )
  // The component distribution carries its own tree-shakable subset, without
  // a required install of the standalone controller or feedback adapters.
  for (const file of ['units', 'environment', 'physics', 'gesture']) {
    const source = await readFile('motion/src/' + file + '.js', 'utf8')
    await write('motion/' + file + '.js', await asESM(source))
  }
  for (const id of groupFiles) {
    const entries = tags.filter((o) => o.group === id)
    let source =
      id === 'palette' ? paletteSource() : compactStyles(await readFile('src/' + id + '.js', 'utf8'))
    source = source.replaceAll('../motion/src/', '../motion/')
    if (id === 'colors')
      source = source.replace(
        /^import tokens from .*$/m,
        'const tokens=' + JSON.stringify({ color: { light: tokens.color.light } })
      )
    if (id === 'symbols') source = source.replace("from './icon.js'", "from '../icon.js'")
    if (entries.length && id !== 'icon') source = compileDefinitions(id, source, entries)
    if (source.includes('extends HTMLElement')) source = ssrBase + source
    await write('lib/' + id + '.js', await asESM(source))
    if (!groupNames.includes(id)) continue
    const exports = entries.map(({ tag, name }) => `export { ${name} } from './register/${tag.slice(5)}.js'`)
    if (!entries.length) exports.push(`export * from './lib/${id}.js'`)
    if (id === 'icon') exports.push("export { iconNames } from './lib/icon.js'")
    if (id === 'overlays') exports.push("export { notify } from './lib/overlays.js'")
    await write(id + '.js', exports.join('\n'))
  }
  for (const id of art) {
    let source = await readFile('icons/' + id + '.js', 'utf8')
    if (id === 'element')
      source =
        ssrBase.replace('./element-base', '../lib/element-base') +
        source.replace("import('./motion.js')", "import('../../icons/motion.js')")
    await write('icons/' + id + '.js', await asESM(source))
  }
  for (const { tag, name, group } of tags) {
    const path = 'register/' + tag.slice(5)
    await write(path + '.js', registration(tag, name, group))
    await write(path + '.d.ts', `export { ${name} } from '../../${group}.js'`)
  }
  await write('auto.js', lazy)
  await write('index.js', await readFile('src/index.js', 'utf8'))
  await write('all.js', all)
  await copyFile('src/react-types.d.ts', 'dist/react-types.d.ts')
  // HTML users also have a one-script entry per control. It is compiled
  // from the very same registration edges as the package. Motion stays lazy.
  await rm('dist/register', { recursive: true, force: true })
  await build({
    entryPoints: tags.map(({ tag }) => out + '/register/' + tag.slice(5) + '.js'),
    bundle: true,
    format: 'esm',
    target: 'es2022',
    minify: true,
    charset: 'utf8',
    legalComments: 'none',
    outdir: 'dist/register',
    plugins: [
      {
        name: 'optional-motion',
        setup(b) {
          b.onResolve({ filter: /^\.\/number-motion\.js$/ }, () => ({
            path: '../number-motion.js',
            external: true
          }))
          b.onResolve({ filter: /^\.\.\/\.\.\/icons\/motion\.js$/ }, () => ({
            path: '../icons/motion.js',
            external: true
          }))
        }
      }
    ]
  })
  return tags
}
