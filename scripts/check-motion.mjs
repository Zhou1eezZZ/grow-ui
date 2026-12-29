// Exercise the delivered archive in a clean, offline project. Imports must
// work in Node without a DOM or grow-ui and the small entry must stay small.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'

const { version } = JSON.parse(await readFile('motion/package.json', 'utf8'))
const archive = resolve('public/grow-motion-' + version + '.tgz')
const cwd = await realpath(await mkdtemp(join(tmpdir(), 'grow-motion-consumer-')))
try {
  const run = (command, args) => execFileSync(command, args, { cwd, stdio: 'inherit' })
  await writeFile(join(cwd, 'package.json'), JSON.stringify({ private: true, type: 'module' }))
  run('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', archive])
  const consumer = createRequire(join(cwd, 'test.mts'))
  const pkg = JSON.parse(await readFile(join(cwd, 'node_modules/grow-motion/package.json'), 'utf8'))
  assert.equal(pkg.version, version)
  assert.equal(pkg.license, 'MIT')
  assert.equal(
    await readFile(join(cwd, 'node_modules/grow-motion/LICENSE'), 'utf8'),
    await readFile('LICENSE', 'utf8')
  )
  assert.equal(pkg.sideEffects, false)
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), [])
  assert.throws(() => consumer.resolve('grow-ui'))
  const api = await import(pathToFileURL(consumer.resolve('grow-motion')).href)
  for (const key of Object.keys(pkg.exports)) {
    const name = 'grow-motion' + key.slice(1)
    const entry = await import(pathToFileURL(consumer.resolve(name)).href)
    for (const fn of Object.keys(entry)) assert.equal(entry[fn], api[fn], name + '/' + fn)
  }
  const position = api.spring(0, 18).at(80)
  assert.ok(Math.abs(position.value - 15.35258) < 0.0001)
  assert.deepEqual(api.spring(0, 18).retarget(80, 0).at(0), position)
  for (const name of ['node', 'web']) {
    const code = await readFile('motion/tests/' + name + '.ts', 'utf8')
    await writeFile(join(cwd, name + '.mts'), code)
    run(process.env.GROW_TSC || 'tsc', [
      '--noEmit',
      '--strict',
      '--target',
      'ES2022',
      '--module',
      name === 'node' ? 'NodeNext' : 'ESNext',
      '--moduleResolution',
      name === 'node' ? 'NodeNext' : 'Bundler',
      '--lib',
      name === 'node' ? 'ES2022' : 'ES2022,DOM',
      name + '.mts'
    ])
  }
  for (const [name, imports, budget] of [
    ['all', "export * from 'grow-motion'", 6144],
    ['physics', "export * from 'grow-motion/physics'", 1600],
    ['spring', "export {spring} from 'grow-motion'", 1024]
  ]) {
    const { outputFiles } = await build({
      stdin: { contents: imports, resolveDir: cwd },
      bundle: true,
      minify: true,
      write: false,
      format: 'esm',
      target: 'es2022',
      platform: 'neutral'
    })
    const size = gzipSync(outputFiles[0].contents, { level: 9 }).length
    if (name !== 'all') assert.doesNotMatch(outputFiles[0].text, /AudioContext|addEventListener|matchMedia/)
    assert.ok(size <= budget, name + ' ' + size + ' B > ' + budget + ' B gzip')
    console.log('grow-motion', name, size, 'B gzip /', budget, 'B')
  }
} finally {
  await rm(cwd, { recursive: true, force: true })
}
