// Build GitHub assets from a reviewed public tree. This command never pushes,
// publishes to a registry, changes refs, or includes an entire build directory.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, writeFile, utimes, chmod, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { blockIds } from './blocks.mjs'
import { publicEntries } from './entries.mjs'
import { collect } from '../icons/catalog.js'

const read = (file) => readFile(file, 'utf8')
const manifest = async (file) => JSON.parse(await read(file))
const [ui, icons, motion, registry, blocks, glyphs, license] = await Promise.all([
  manifest('package.json'),
  manifest('icons/package.json'),
  manifest('motion/package.json'),
  manifest('public/manifest.json'),
  manifest('public/blocks.json'),
  collect(),
  read('LICENSE')
])
assert.equal(ui.version, registry.version, 'Run npm run build before preparing a release')
assert.deepEqual(
  blocks.map((item) => item.id),
  blockIds
)
assert.match(license, /^MIT License\n/)
assert.equal(await read('public/LICENSE.txt'), license)
export const output = await mkdtemp(join(tmpdir(), 'grow-ui-release-'))
const tree = await mkdtemp(join(tmpdir(), 'grow-ui-web-'))
const artifacts = []
const record = async (file) => {
  const data = await readFile(join(output, file))
  artifacts.push(createHash('sha256').update(data).digest('hex') + '  ' + file)
  console.log(file, data.length, 'B')
}
const fromPublic = (path) => readFile(join('public', path))
async function archive(name, paths) {
  const list = [...paths.keys()].sort()
  const files = []
  // Zip records local modification times. Fix the instant and timezone for
  // reproducibility. Modes, names, and data are independent of the checkout.
  const when = new Date('2000-01-01T00:00:00Z')
  for (const key of list) {
    assert.match(key, /^[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*$/)
    assert.ok(!key.split('/').includes('..'))
    const file = name + '/' + key
    const path = join(tree, file)
    const bytes = paths.get(key) ?? (await fromPublic(key))
    assert.ok(bytes.length > 0, key)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, bytes, { flag: 'wx' })
    await chmod(path, 0o644)
    await utimes(path, when, when)
    files.push(file)
  }
  const zip = name + '.zip'
  const path = join(output, zip)
  const env = { ...process.env, TZ: 'UTC', COPYFILE_DISABLE: '1' }
  execFileSync('zip', ['-q', '-9', '-X', path, '-@'], { cwd: tree, input: files.join('\n') + '\n', env })
  execFileSync('unzip', ['-tq', path], { env })
  const members = execFileSync('unzip', ['-Z1', path], { env, encoding: 'utf8', maxBuffer: 2 ** 22 })
    .trim()
    .split('\n')
  assert.deepEqual(members, files)
  await record(zip)
}
try {
  for (const pkg of [ui, icons, motion]) {
    assert.equal(pkg.license, 'MIT')
    assert.deepEqual(Object.keys(pkg.dependencies || {}), [])
    const file = pkg.name + '-' + pkg.version + '.tgz'
    const path = join('public', file)
    for (const member of ['LICENSE', 'package.json']) {
      const data = execFileSync('tar', ['-xOzf', path, 'package/' + member], { encoding: 'utf8' })
      if (member === 'LICENSE') assert.equal(data, license)
      else {
        const info = JSON.parse(data)
        for (const field of ['name', 'version', 'license']) assert.equal(info[field], pkg[field])
      }
    }
    await writeFile(join(output, file), await fromPublic(file))
    await record(file)
  }
  const svg = new Map([['LICENSE', license]])
  const notices = (await read('THIRD_PARTY_NOTICES.md')).replace(/\]\(\.\/([^\s)]+)\)/g, (link, path) =>
    path === 'LICENSE'
      ? link
      : '](https://github.com/Zhou1eezZZ/grow-ui/blob/v' + ui.version + '/' + path + ')'
  )
  const web = new Map([
    ['LICENSE', license],
    ['THIRD_PARTY_NOTICES.md', notices]
  ])
  for (const { name } of glyphs) {
    svg.set('svg/' + name + '.svg', await fromPublic('icons/svg/' + name + '.svg'))
    for (const folder of ['data', 'register']) web.set('icons/' + folder + '/' + name + '.js')
  }
  await archive('grow-icons-svg-' + icons.version, svg)
  for (const file of [
    'tokens.css',
    'tokens.json',
    'manifest.json',
    'custom-elements.json',
    'blocks.json',
    'checkout.js',
    'number-motion.js',
    'icons/index.js',
    'icons/element.js',
    'icons/svg.js',
    'icons/motion.js',
    'assets/aurora.webp',
    'assets/dune.webp',
    'assets/tide.webp',
    'assets/pods.webp',
    'native/GrowTokens.kt',
    'native/GrowTokens.swift',
    'native/grow_tokens.dart'
  ])
    web.set(file)
  for (const name of ['grow-ui', ...publicEntries]) web.set(name + '.js')
  for (const tag of Object.keys(registry.modules)) web.set('register/' + tag.slice(5) + '.js')
  for (const name of ['index', 'physics', 'units', 'environment', 'gesture', 'shared', 'feedback', 'value'])
    web.set('motion/' + name + '.js')
  for (const { id } of blocks) {
    for (const ext of ['js', 'css', 'html']) web.set('blocks/' + id + '.' + ext)
    const html = await read('public/blocks/' + id + '.html')
    assert.ok(html.includes(license.trim()), 'Missing MIT in ' + id)
    assert.ok(!html.includes('./assets/'), 'Unexpected external asset in ' + id)
  }
  for (const source of [
    'ios/GrowSwitch.swift',
    'ios/GrowSpring.swift',
    'ios/GrowSpringDemo.swift',
    'android/GrowSpring.kt'
  ])
    web.set('native/' + source.split('/')[1], await read('examples/' + source))
  web.set(
    'index.html',
    `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>grow-ui · v${ui.version}</title>
<link rel="stylesheet" id="grow-ui-tokens" href="./tokens.css">
<style>
  body{margin:0;color:var(--grow-fg);background:var(--grow-canvas);font:16px/1.65 system-ui,sans-serif}
  main{max-width:720px;margin:6vh auto;padding:5%}
  a{color:var(--grow-focus);text-underline-offset:.22em}
  li{margin-block:8px}
  h1,h2{letter-spacing:-.03em}
</style>
</head>
<body><main>
<h1>grow-ui v${ui.version}</h1>
<p>可以直接打开下面的 HTML 示例。每个文件内置所需组件和图片，使用本地演示数据。</p>
<ul>${blocks.map(({ id, title }) => '<li><a href="./blocks/' + id + '.html">' + title + '</a></li>').join('\n')}</ul>
<h2>在你的网站里使用</h2>
<p>通过静态服务器托管文件并保留目录结构。在页面里按需注册标签。</p>
<pre style="white-space:pre-wrap;overflow-wrap:anywhere">&lt;script type="module" src="./register/button.js"&gt;&lt;/script&gt;
&lt;grow-button&gt;开始&lt;/grow-button&gt;</pre>
<p>详见 README.md。原创代码与 Grow Icons 采用 <a href="./LICENSE">MIT</a> 许可。</p>
</main></body></html>`
  )
  web.set('README.md', await read('docs/web-archive.md'))
  await archive('grow-ui-web-' + ui.version, web)
  const checksums = artifacts.join('\n') + '\n'
  await writeFile(join(output, 'SHA256SUMS'), checksums)
  for (const row of artifacts) {
    const [hash, name] = row.split('  ')
    assert.equal(
      createHash('sha256')
        .update(await readFile(join(output, name)))
        .digest('hex'),
      hash
    )
    assert.ok((await stat(join(output, name))).isFile())
  }
  console.log(
    process.argv[1]?.endsWith('deploy.mjs')
      ? 'Verified Pages downloads'
      : 'Verified GitHub release assets at ' + output
  )
} catch (error) {
  await rm(output, { recursive: true, force: true })
  throw error
} finally {
  await rm(tree, { recursive: true, force: true })
}
