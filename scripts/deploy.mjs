// Run explicitly with npm run deploy. The user's checkout, index, and current
// branch are never switched or replaced. Only whitelisted build files go live.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { core, extensions, assetNames } from './modules.mjs'
import { blockIds } from './blocks.mjs'
import { collect } from '../icons/catalog.js'
const groups = Object.keys(extensions)
const packages = ['grow-ui', 'all', 'auto', 'bloom', 'symbols', 'colors', 'i18n', ...core, ...groups]
const nameList = new Set([
  ...packages.flatMap((name) => [name + '.js', name + '.d.ts']),
  ...groups.map((name) => 'examples/' + name + '.js'),
  ...assetNames.map((name) => 'assets/' + name),
  'blocks.js',
  'blocks.css',
  'blocks.json',
  'LICENSE.txt',
  'block-file.js',
  'block-design.js',
  'studio.js',
  'studio-scheme.js',
  'studio.css',
  ...blockIds.flatMap((id) => ['js', 'css', 'html'].map((ext) => 'blocks/' + id + '.' + ext)),
  'number-motion.js',
  'motion.css',
  ...['index', 'physics', 'gesture', 'value', 'shared', 'feedback'].flatMap((file) => [
    'motion/' + file + '.js',
    'motion/' + file + '.d.ts'
  ]),
  'motion/units.js',
  'motion/environment.js',
  'motion/types.d.ts',
  'icons.js',
  'icon-native.js',
  'icons.css',
  'icons/element.js',
  'icons/index.js',
  'icons/motion.js',
  'icons/svg.js',
  'icons/catalog.js',
  'icons/labels.js',
  'collection.css',
  'scenes.css',
  'themes.js',
  'snippets.js',
  'guide-code.js',
  'guide-code.css',
  'themes.css',
  'scenes.js',
  'checkout.js',
  'languages.js',
  'checkout.css',
  'manifest.json',
  'custom-elements.json',
  'registry.js'
])

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const source = git('rev-parse', 'HEAD')
const branch = 'refs/heads/gh-pages'
const version = JSON.parse(readFileSync('package.json', 'utf8')).version
const iconVersion = JSON.parse(readFileSync('icons/package.json', 'utf8')).version
const motionVersion = JSON.parse(readFileSync('motion/package.json', 'utf8')).version
const dryRun = process.argv.includes('--dry-run')
const origin = git('remote', 'get-url', 'origin')
assert.match(origin, /^(git@github\.com:|https:\/\/github\.com\/)[a-zA-Z0-9_.-]+\/grow-ui(?:\.git)?$/)
if (!dryRun) assert.equal(git('status', '--porcelain'), '', 'Commit changes before deploying the release.')
execFileSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' })
execFileSync(process.execPath, ['scripts/size.mjs'], { stdio: 'inherit' })

const catalog = await collect()
const registry = JSON.parse(readFileSync('public/manifest.json', 'utf8')).modules
for (const tag of Object.keys(registry)) nameList.add('register/' + tag.slice(5) + '.js')
for (const { name } of catalog) {
  for (const folder of ['data', 'register']) nameList.add('icons/' + folder + '/' + name + '.js')
  nameList.add('icons/svg/' + name + '.svg')
}
const allowed = [
  /^icons\/groups\/\d+\.js$/,
  /^\.nojekyll$/,
  /^index\.html$/,
  /^(?:style|tokens)\.css$/,
  /^tokens\.json$/,
  /^(?:app|catalog|grow-ui|motion|spring|sources|theme|button|overlays|icon|segmented|layout|fields|code|bloom)\.js$/,
  /^[a-z-]+\.d\.ts$/,
  /^reading\/(?:[a-z-]+\d*\.html|index\.json|sources\.json|search\.json)$/,
  /^assets\/(?:manrope-OFL\.txt|manrope\.woff2|github\.svg|sprout\.svg)$/,
  /^native\/(?:GrowTokens\.(?:kt|swift)|grow_tokens\.dart)$/
]
// Retain historical archives so projects pinned to a previous version keep
// installing with their original lockfile integrity, even after docs-only pushes.
const head = git('ls-remote', 'origin', branch).split(/\s+/)[0]
const history = new Map()
const archive = /^grow-(?:ui|icons|motion)-[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?\.tgz$/i
if (head) {
  git('fetch', '--quiet', '--no-tags', 'origin', branch)
  for (const row of git('ls-tree', '-r', head).split('\n')) {
    const [entry, path] = row.split('\t')
    if (entry.startsWith('100644 blob ')) history.set(path, entry.split(' ')[2])
  }
}
const current = 'grow-ui-' + version + '.tgz'
const standalone = 'grow-icons-' + iconVersion + '.tgz'
const motionArchive = 'grow-motion-' + motionVersion + '.tgz'
const archives = [current, standalone, motionArchive]
const motionFrozen = history.has(motionArchive)
const frozen = history.has(current)
const iconFrozen = history.has(standalone)
// Pages serves the same five verified downloads as release:files. Never
// glob the working directory for archives or replace an already pinned file.
const webZip = 'grow-ui-web-' + version + '.zip'
const svgZip = 'grow-icons-svg-' + iconVersion + '.zip'
const sums = 'grow-ui-' + version + '-SHA256SUMS.txt'
const versionedDownload =
  /^(?:grow-(?:ui-web|icons-svg)-\d+\.\d+\.\d+(?:-[\w.-]+)?\.zip|grow-ui-\d+\.\d+\.\d+(?:-[\w.-]+)?-SHA256SUMS\.txt)$/
const downloads = new Map([...history].filter(([file]) => versionedDownload.test(file)))
if (!downloads.has(sums)) {
  const { output } = await import('./release-files.mjs')
  try {
    for (const name of [...archives, webZip, svgZip]) {
      const id = git('hash-object', '-w', '--', join(output, name))
      if (history.has(name))
        assert.equal(id, history.get(name), 'Refusing to replace a published download: ' + name)
      if (name === webZip || name === svgZip) downloads.set(name, id)
    }
    downloads.set(sums, git('hash-object', '-w', '--', join(output, 'SHA256SUMS')))
  } finally {
    rmSync(output, { recursive: true })
  }
}
for (const name of [webZip, svgZip, sums]) assert(downloads.has(name), 'Missing download ' + name)

const dirs = new Set([
  'assets',
  'blocks',
  'motion',
  'native',
  'reading',
  'examples',
  'icons',
  'icons/svg',
  'icons/data',
  'icons/register',
  'register',
  'icons/groups'
])
// Batch the validated icon paths. Thousands of per-file git child processes
// are unnecessary for a set of small independent SVG and ES modules.
const iconFiles = [...nameList].filter((name) => name.startsWith('icons/') || name.startsWith('register/'))
const iconHashes = execFileSync('git', ['hash-object', '-w', '--stdin-paths'], {
  encoding: 'utf8',
  input: iconFiles.map((f) => 'public/' + f + '\n').join('')
})
  .trim()
  .split('\n')
assert.equal(iconHashes.length, iconFiles.length)
const iconIDs = new Map(iconFiles.map((file, i) => [file, iconHashes[i]]))
function makeTree(dir = '') {
  const lines = []
  if (!dir) {
    for (const [file, id] of downloads) lines.push('100644 blob ' + id + '\t' + file)
    for (const [file, id] of history) {
      if (archive.test(file)) lines.push('100644 blob ' + id + '\t' + file)
    }
  }
  for (const entry of readdirSync(join('public', dir), { withFileTypes: true })) {
    const file = dir + entry.name
    if (archive.test(file) && (!archives.includes(file) || history.has(file))) continue
    if (entry.isDirectory() && dirs.has(file)) {
      lines.push('040000 tree ' + makeTree(file + '/') + '\t' + entry.name)
    } else if (
      entry.isFile() &&
      (nameList.has(file) || archives.includes(file) || allowed.some((re) => re.test(file)))
    ) {
      const id = iconIDs.get(file) || git('hash-object', '-w', '--', 'public/' + file)
      if (motionFrozen && file.startsWith('motion/'))
        assert.equal(id, history.get(file), 'Bump the Grow Motion version before changing ' + file)
      if (iconFrozen && /^icons\/(?:data\/|register\/|svg\/|(?:element|index|svg|motion)\.js$)/.test(file))
        assert.equal(id, history.get(file), 'Bump the Grow Icons version before changing ' + file)
      if (
        frozen &&
        (file === 'tokens.json' ||
          file === 'custom-elements.json' ||
          file.startsWith('native/') ||
          file === 'number-motion.js' ||
          file === 'icons/motion.js' ||
          file.startsWith('register/') ||
          packages.some((name) => name + '.js' === file || name + '.d.ts' === file) ||
          file === 'events.d.ts' ||
          file === 'tokens-css.d.ts' ||
          file === 'tokens.css')
      ) {
        assert.equal(id, history.get(file), 'A published module changed. Bump the version for ' + file)
      }
      lines.push('100644 blob ' + id + '\t' + entry.name)
    } else if (entry.name !== '.DS_Store') throw Error('Unexpected build artifact ' + file)
  }
  return execFileSync('git', ['mktree'], { input: lines.join('\n') + '\n', encoding: 'utf8' }).trim()
}
for (const file of [
  'index.html',
  'grow-ui.js',
  current,
  standalone,
  motionArchive,
  'motion/index.js',
  'motion/physics.js',
  'blocks/assistant.html',
  'blocks/cart.js',
  'blocks/booking.css',
  'icons/catalog.js',
  'icons/register/planet.js',
  'icons/motion.js',
  'reading/guide.html',
  'reading/compatibility.html',
  'reading/notices.html',
  'number-motion.js',
  'LICENSE.txt',
  'bloom.js'
])
  assert.ok(statSync(join('public', file)).size > 0)
const tree = makeTree()
if (dryRun) {
  console.log('Verified Pages tree', tree, catalog.length, 'icons. No branch updated.')
  process.exit(0)
}
if (head) {
  if (git('rev-parse', head + '^{tree}') === tree) {
    console.log('Already published', head)
    process.exit(0)
  }
}
const commit = git(
  'commit-tree',
  tree,
  ...(head ? ['-p', head] : []),
  '-m',
  'Publish grow-ui ' +
    version +
    ' and Grow Icons ' +
    iconVersion +
    ' and Grow Motion ' +
    motionVersion +
    ' from ' +
    source.slice(0, 10)
)
git('push', 'origin', commit + ':' + branch)
console.log('Published', commit)
