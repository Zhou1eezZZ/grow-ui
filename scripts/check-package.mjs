// Run after npm run build. This is an actual offline installation into a new
// project, with no symlinks or path aliases to the repository's source tree.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, realpath, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { core, extensions } from './modules.mjs'

const manifest = JSON.parse(await readFile('public/manifest.json', 'utf8'))
const archive = resolve('public/grow-ui-' + manifest.version + '.tgz')
const tmp = await realpath(await mkdtemp(join(tmpdir(), 'grow-ui-package-')))
try {
  await writeFile(join(tmp, 'package.json'), JSON.stringify({ private: true, type: 'module' }))
  const run = (command, args) => execFileSync(command, args, { cwd: tmp, stdio: 'inherit' })
  run('npm', ['install', '--ignore-scripts', '--offline', '--no-audit', '--no-fund', archive])
  const path = join(tmp, 'node_modules/grow-ui')
  const info = JSON.parse(await readFile(join(path, 'package.json'), 'utf8'))
  assert.equal(info.version, manifest.version)
  assert.deepEqual(Object.keys(info.dependencies ?? {}), [])
  const folders = await readdir(path)
  assert.deepEqual(folders.sort(), ['README.md', 'dist', 'package.json', 'tokens.json'])
  const files = await readdir(join(path, 'dist'), { recursive: true })
  for (const file of files)
    assert.match(
      file,
      /^(?:[a-z-]+(?:\.js|\.d\.ts)|tokens\.css|icons(?:[/\\]motion\.js)?|native(?:[/\\](?:GrowTokens\.(?:swift|kt)|grow_tokens\.dart))?)$/
    )
  const entries = ['all', 'bloom', 'colors', 'symbols', 'auto', ...core, ...Object.keys(extensions)]
  const consumer = createRequire(join(tmp, 'demo.mts'))
  const source = []
  for (const name of entries) {
    assert.equal(consumer.resolve('grow-ui/' + name), join(path, 'dist', name + '.js'))
    assert.ok(files.includes(name + '.d.ts'), name)
    source.push("import 'grow-ui/" + name + "'")
  }
  assert.equal(consumer.resolve('grow-ui'), join(path, 'dist/grow-ui.js'))
  const tags = Object.keys(manifest.modules)
  tags.forEach((tag, i) =>
    source.push(
      'const element' + i + ": HTMLElementTagNameMap['" + tag + "'] = document.createElement('" + tag + "')"
    )
  )
  source.push(await readFile('tests/consumer.mts', 'utf8'))
  await writeFile(join(tmp, 'demo.mts'), source.join('\n'))
  for (const [format, resolution] of [
    ['NodeNext', 'NodeNext'],
    ['ESNext', 'Bundler']
  ]) {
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
      'ES2022,DOM',
      'demo.mts'
    ])
  }
  console.log(
    info.version +
      ' · ' +
      entries.length +
      ' entry points · ' +
      tags.length +
      ' elements · NodeNext + Bundler'
  )
} finally {
  await rm(tmp, { recursive: true, force: true })
}
