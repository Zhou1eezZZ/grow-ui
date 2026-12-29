// Resolve every public icon from a fresh project, without linking grow-ui.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { collect } from '../icons/catalog.js'
import { motionFor } from '../icons/meaning.js'

const { version } = JSON.parse(await readFile('icons/package.json', 'utf8'))
const archive = resolve('public/grow-icons-' + version + '.tgz')
const cwd = await realpath(await mkdtemp(join(tmpdir(), 'grow-icons-consumer-')))
try {
  const run = (command, args) => execFileSync(command, args, { cwd, stdio: 'inherit' })
  await writeFile(join(cwd, 'package.json'), JSON.stringify({ private: true, type: 'module' }))
  run('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', archive])
  const consumer = createRequire(join(cwd, 'demo.mts'))
  assert.throws(() => consumer.resolve('grow-ui'))
  const pkg = JSON.parse(await readFile(join(cwd, 'node_modules/grow-icons/package.json'), 'utf8'))
  assert.equal(pkg.version, version)
  assert.equal(pkg.license, 'MIT')
  assert.equal(
    await readFile(join(cwd, 'node_modules/grow-icons/LICENSE'), 'utf8'),
    await readFile('LICENSE', 'utf8')
  )
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), [])
  const load = (entry) => import(pathToFileURL(consumer.resolve(entry)).href)
  const { toSVG, registerIcons } = await load('grow-icons')
  const items = await collect()
  const types = ["import { registerIcons, toSVG, iconStyle } from 'grow-icons'"]
  for (const [i, { name, paths }] of items.entries()) {
    const { default: glyph } = await load('grow-icons/' + name)
    const { default: registered } = await load('grow-icons/register/' + name)
    assert.deepEqual(registered, glyph, name)
    assert.deepEqual(glyph, { name, paths, motion: motionFor(name) }, name)
    assert.equal(registerIcons(glyph), undefined)
    const file = consumer.resolve('grow-icons/svg/' + name + '.svg')
    assert.equal((await readFile(file, 'utf8')).trim(), toSVG(glyph))
    types.push(
      `import i${i} from 'grow-icons/${name}'\nimport 'grow-icons/register/${name}'\nconst name${i}: '${name}'=i${i}.name`
    )
  }
  types.push(
    'registerIcons(i0,i1)',
    "const svg:string=toSVG(i0,{label:'新图标',size:28,stroke:1.5,duotone:true,corner:'bevel'})",
    "iconStyle({stroke:2,corner:'sharp'})"
  )
  await writeFile(join(cwd, 'demo.mts'), types.join('\n'))
  for (const [format, resolution] of [
    ['NodeNext', 'NodeNext'],
    ['ESNext', 'Bundler']
  ])
    run(process.env.GROW_TSC || 'tsc', [
      '--noEmit',
      '--strict',
      '--target',
      'ES2022',
      '--module',
      format,
      '--moduleResolution',
      resolution,
      '--lib',
      'ES2022',
      'demo.mts'
    ])
  for (const [kind, src] of [
    ['data', "export { default as cart } from 'grow-icons/cart'"],
    [
      'static',
      "import cart from 'grow-icons/cart';import {toSVG} from 'grow-icons';export const svg=toSVG(cart)"
    ],
    ['web', "import 'grow-icons/register/cart'"]
  ]) {
    const result = await build({
      stdin: { contents: src, resolveDir: cwd },
      bundle: true,
      splitting: true,
      target: 'es2022',
      format: 'esm',
      minify: true,
      metafile: true,
      write: false,
      outdir: join(cwd, 'out')
    })
    const entry = Object.entries(result.metafile.outputs).find(([, file]) => file.entryPoint === '<stdin>')
    assert.ok(entry)
    const paths = Object.keys(entry[1].inputs)
    assert.ok(!paths.some((p) => p.endsWith('/motion.js')), kind + ' must not preload animation')
    assert.ok(!paths.some((p) => /\/(data|register)\/(?!cart\.js)/.test(p)), kind + ' includes another icon')
    if (kind !== 'web') assert.ok(!paths.some((p) => p.endsWith('element.js')))
    const output = result.outputFiles.find((f) => f.path === resolve(entry[0]))
    const bytes = gzipSync(output.contents, { level: 9 }).length
    assert.ok(bytes < { data: 320, static: 1450, web: 2048 }[kind])
    console.log(kind, bytes, 'gzip B in first chunk')
  }
  console.log('Grow Icons', version, items.length, 'icons · raw data, SVG, registration, NodeNext + Bundler')
} finally {
  await rm(cwd, { recursive: true, force: true })
}
