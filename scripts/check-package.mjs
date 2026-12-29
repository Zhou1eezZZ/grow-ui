// Run after npm run build. This is an actual offline installation into a new
// project, with no symlinks or path aliases to the repository's source tree.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, realpath, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { publicEntries as entries, componentName } from './entries.mjs'
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'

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
  assert.equal(info.license, 'MIT')
  assert.equal(await readFile(join(path, 'LICENSE'), 'utf8'), await readFile('LICENSE', 'utf8'))
  assert.deepEqual(Object.keys(info.dependencies ?? {}), [])
  const folders = await readdir(path)
  assert.deepEqual(folders.sort(), ['LICENSE', 'README.md', 'dist', 'package.json', 'tokens.json'])
  const readme = await readFile(join(path, 'README.md'), 'utf8')
  assert.ok(readme.includes('/blob/v' + manifest.version + '/docs/compatibility.md'))
  assert.doesNotMatch(readme, /\]\(\.\/(docs|examples|icons|motion)\//)
  const files = await readdir(join(path, 'dist'), { recursive: true })
  for (const file of files) {
    assert.match(
      file.replaceAll('\\', '/'),
      /^(?:[a-z0-9-]+\.d\.ts|custom-elements\.json|tokens\.css|esm(?:\/(?:lib|icons|icons\/paths|motion|register))?(?:\/[a-z0-9-]+(?:\.d\.ts|\.js))?|icons(?:\/motion\.js)?|native(?:\/(?:GrowTokens\.(swift|kt)|grow_tokens\.dart))?)$/
    )
  }
  const schemas = JSON.parse(await readFile(join(path, info.customElements), 'utf8'))
  assert.equal(schemas.modules.length, Object.keys(manifest.modules).length)
  assert.ok(files.includes('react-types.d.ts'))
  const consumer = createRequire(join(tmp, 'demo.mts'))
  const source = ["import 'grow-ui/tokens.css'"]
  assert.equal(consumer.resolve('grow-ui/tokens.css'), join(path, 'dist/tokens.css'))
  const styleBuild = await build({
    stdin: { contents: source[0], resolveDir: tmp },
    bundle: true,
    outdir: join(tmp, 'style'),
    write: false,
    format: 'esm'
  })
  const style = styleBuild.outputFiles.find((out) => out.path.endsWith('.css'))
  assert.ok(style?.text.includes('--grow-accent:') && style.text.includes('prefers-color-scheme'))
  assert.ok(styleBuild.outputFiles.find((out) => out.path.endsWith('.js')).text.trim() === '')
  for (const name of entries) {
    assert.equal(consumer.resolve('grow-ui/' + name), join(path, 'dist/esm', name + '.js'))
    assert.ok(files.includes(name + '.d.ts'), name)
    source.push("import 'grow-ui/" + name + "'")
  }
  assert.equal(consumer.resolve('grow-ui'), join(path, 'dist/esm/index.js'))
  const tags = Object.keys(manifest.modules)
  for (const [i, tag] of tags.entries()) {
    const name = tag.slice(5),
      id = 'grow-ui/register/' + name
    assert.equal(consumer.resolve(id), join(path, 'dist/esm/register/' + name + '.js'))
    source.push('import type { ' + componentName(tag) + ' as E' + i + " } from '" + id + "'")
    source.push(
      'const element' + i + ": HTMLElementTagNameMap['" + tag + "'] = document.createElement('" + tag + "')"
    )
    source.push('const typed' + i + ': E' + i + ' = element' + i)
  }
  assert.throws(() => consumer.resolve('grow-ui/icons/motion'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' })
  const importLines = tags.map((t) => "import 'grow-ui/register/" + t.slice(5) + "'")
  const ssr = entries.map((e) => "import 'grow-ui/" + e + "'")
  await writeFile(
    join(tmp, 'server.mjs'),
    [
      "import 'grow-ui'",
      ...ssr,
      ...importLines,
      "import * as all from 'grow-ui/all'",
      "if (typeof document!=='undefined'||typeof all.createPalette!=='function'||!all.createPalette('#107461').dark)throw Error('Unexpected browser dependency')"
    ].join('\n')
  )
  run(process.execPath, ['server.mjs'])
  source.push(await readFile('tests/consumer.mts', 'utf8'))
  await writeFile(join(tmp, 'demo.mts'), source.join('\n'))
  for (const [format, resolution] of [
    ['NodeNext', 'NodeNext'],
    ['ESNext', 'Bundler']
  ]) {
    run(process.env.GROW_TSC || 'tsc', [
      '--noEmit',
      '--strict',
      '--noUncheckedSideEffectImports',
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
  const baskets = [
    [['register/button'], 3584],
    [['register/stepper'], 6200],
    [['register/date-picker'], 16500],
    [['forms', 'pickers'], 30720],
    [['.', 'commerce', 'forms', 'choices', 'social', 'feedback'], 64512],
    [['.', 'commerce', 'forms', 'pickers', 'choices', 'social', 'feedback'], 70656]
  ]
  for (const [group, budget] of baskets) {
    const imports = group.map((g) => "import 'grow-ui" + (g === '.' ? '' : '/' + g) + "'").join('\n')
    const result = await build({
      stdin: { contents: imports, resolveDir: tmp },
      bundle: true,
      format: 'esm',
      target: 'es2022',
      outdir: join(tmp, 'out'),
      splitting: true,
      minify: true,
      write: false,
      legalComments: 'none',
      charset: 'utf8',
      metafile: true
    })
    const entry = result.outputFiles.find((o) => o.path.endsWith('stdin.js'))
    assert.ok(entry.text.includes('customElements.define'), 'Registration removed for ' + group)
    assert.equal(
      Object.values(result.metafile.outputs)
        .filter((f) => f.entryPoint === '<stdin>')[0]
        .imports.filter((i) => i.kind !== 'dynamic-import').length,
      0
    )
    const size = gzipSync(entry.contents, { level: 9 }).length
    if (group[0] === 'register/stepper')
      assert.doesNotMatch(entry.text, /grow-calendar|grow-file-picker|grow-date-picker|grow-rating/)
    assert.ok(size <= budget, group.join(' + ') + ' exceeds ' + budget + ' B')
    console.log(group.join(' + '), size, 'B gzip /', budget, 'B')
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
