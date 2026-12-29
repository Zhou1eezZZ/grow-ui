import { build, transform } from 'esbuild'
import { minify } from 'terser'
import { extensions, core, tags } from './modules.mjs'
import { cp, mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { resolve, posix as path } from 'node:path'
import { execFileSync } from 'node:child_process'
import { marked } from 'marked'
import { tokenSheet } from '../src/palette.js'
import { exportNative } from './native.mjs'
import { packUI } from './pack-ui.mjs'
import { buildBlocks } from './blocks.mjs'
import { buildIcons } from './icons.mjs'
import { optimize } from './optimize.mjs'
import { groupNames } from './entries.mjs'
import { buildModules } from './esm.mjs'
import { describeElements } from './element-manifest.mjs'

const libraryOnly = process.argv.includes('--library')
const manifest = JSON.parse(await readFile('package.json', 'utf8'))
const write = (file, data) => writeFile(file, data, 'utf8')
await mkdir('dist', { recursive: true })
const fast = process.argv.includes('--fast')
const optional = Object.keys(extensions)
const modules = groupNames
const entryPoints = Object.fromEntries(modules.map((key) => [key, 'src/' + key + '.js']))
const declarations = ['grow-ui', 'bloom', 'symbols', 'colors', ...optional]
const exportsOf = (list) => list.map((group) => "export * from './" + group + ".js'").join('\n') + '\n'
const map = {}
for (const group of modules) {
  for (const tag of tags(await readFile(entryPoints[group], 'utf8'))) {
    if (map[tag]) throw new Error('Already registered ' + tag)
    map[tag] = group
  }
}
const lazy = (await readFile('src/auto.js', 'utf8'))
  .replace('__GROW_TAGS__', JSON.stringify(map))
  .replace(
    '__GROW_LOADERS__',
    '{' +
      [...new Set([...Object.values(map), 'symbols'])]
        .map((k) => k + ":()=>import('./" + k + ".js')")
        .join(',') +
      '}'
  )
await write('dist/auto.js', (await transform(lazy, { format: 'esm', minify: true, target: 'es2022' })).code)
const named = []
for (const group of declarations) {
  const file = group === 'grow-ui' ? 'src/grow-ui.d.ts' : 'src/' + group + '.d.ts'
  const contents = await readFile(file, 'utf8')
  const api = [
    ...contents.matchAll(/^export\s+(?:declare\s+)?(type|class|const|interface|function)\s+(\w+)/gm)
  ].map(([, kind, name]) => (['type', 'interface'].includes(kind) ? 'type ' + name : name))
  if (!api.length) throw Error('Missing exports for ' + group)
  named.push('export { ' + [...new Set(api)].join(', ') + " } from './" + group + ".js'")
}
await write('dist/all.d.ts', named.join('\n') + '\n')
for (const key of [...optional, 'auto', 'symbols', 'colors', 'i18n', 'events'])
  await copyFile('src/' + key + '.d.ts', 'dist/' + key + '.d.ts')
await build({
  stdin: {
    contents: exportsOf(['index', 'bloom', 'symbols', 'colors', ...optional]),
    resolveDir: resolve('src')
  },
  outfile: 'dist/all.js',
  bundle: true,
  plugins: [optimize],
  format: 'esm',
  minify: true,
  target: 'es2022',
  charset: 'utf8',
  legalComments: 'none'
})
const compilation = await build({
  metafile: true,
  entryPoints: { ...entryPoints, 'grow-ui': 'src/index.js', 'number-motion': 'src/number-motion.js' },
  outdir: 'dist',
  bundle: true,
  plugins: [optimize],
  format: 'esm',
  minify: true,
  target: 'es2022',
  charset: 'utf8',
  legalComments: 'none'
})
// The flat, directly served entry has a strict cold-load budget. Only compact
// this final file; keep the ESM graph unbundled for the consumer's optimizer.
const entry = await minify(await readFile('dist/grow-ui.js', 'utf8'), {
  module: true,
  ecma: 2022,
  compress: { passes: 3 },
  mangle: true
})
if (!entry.code) throw Error('Missing browser entry')
await write('dist/grow-ui.js', entry.code + '\n')
await write('dist/tokens.css', tokenSheet())
// CSS-aware bundlers consume the stylesheet as a side effect. A declaration
// makes this import explicit without claiming that CSS exports a JS value.
await write('dist/tokens-css.d.ts', '// Side-effect stylesheet for CSS-aware bundlers.\nexport {}\n')
await exportNative(resolve('dist/native'))
await copyFile('src/grow-ui.d.ts', 'dist/grow-ui.d.ts')
await copyFile('src/bloom.d.ts', 'dist/bloom.d.ts')
const groups = {
  button: 'GrowButton',
  code: 'GrowCode',
  icon: 'GrowIcon, iconNames',
  layout: 'GrowStack, GrowGrid, GrowBadge, GrowCard',
  theme: 'type ThemeMode, getTheme, resolvedTheme, setTheme',
  fields: 'GrowSwitch, GrowCheckbox, GrowInput, GrowSlider',
  overlays: 'type Feedback, GrowToast, GrowDialog, notify',
  segmented: 'GrowSegmented, GrowOption'
}
for (const [group, names] of Object.entries(groups))
  await write('dist/' + group + '.d.ts', 'export { ' + names + " } from './grow-ui.js'\n")
const records = await buildModules({
  map,
  lazy,
  manifest,
  all: exportsOf(['index', 'bloom', 'symbols', 'colors', ...optional])
})
await describeElements(records)
if (libraryOnly) await buildIcons({ ui: true })
if (!libraryOnly) {
  await mkdir('public', { recursive: true })
  await buildIcons({ ui: true, website: true, archive: !fast })
  execFileSync(process.execPath, ['motion/scripts/build.mjs'], { stdio: 'inherit' })
  await cp('motion/dist', 'public/motion', { recursive: true })
  if (!fast) {
    execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', resolve('public'), '--silent'], {
      cwd: resolve('motion'),
      stdio: 'inherit'
    })
  }
  await cp('dist', 'public', {
    recursive: true,
    filter: (file) => !['dist/esm', 'dist/react-types.d.ts'].includes(file.replaceAll('\\', '/'))
  })
  await cp('site/assets', 'public/assets', { recursive: true })
  await buildBlocks(modules, map, manifest.version)
  await mkdir('public/examples', { recursive: true })
  const registry = []
  // Copyable examples should import only the entries needed by their tags.
  // A bundled module may already register icons or other dependencies.
  const importsFor = (group, html, setup) => {
    const requested = new Set([group])
    for (const [, tag] of (html + ' ' + (setup || '')).matchAll(/[<"'\x60](grow-[a-z-]+)/g)) {
      if (map[tag]) requested.add(map[tag])
    }
    return [...requested].filter(
      (name) =>
        ![...requested].some(
          (other) =>
            name !== other &&
            Object.hasOwn(compilation.metafile.outputs['dist/' + other + '.js'].inputs, 'src/' + name + '.js')
        )
    )
  }
  for (const key of optional) {
    // The displayed code comes from the very same function as the demo.
    // Keep these small example modules readable and load each group on demand.
    const name = 'site/' + key + '.js'
    const { default: examples } = await import('../' + name)
    for (const { id, en, name: label, keywords, description, html, setup } of examples) {
      if (map['grow-' + id] !== key || registry.some((item) => item.id === id))
        throw Error('Demo tag mismatch: ' + id)
      registry.push({
        id,
        en,
        name: label,
        keywords,
        description,
        group: extensions[key][1],
        module: key,
        imports: importsFor(key, html, setup)
      })
    }
    await copyFile(name, 'public/examples/' + key + '.js')
  }
  await write(
    'public/registry.js',
    'export default ' + JSON.stringify(registry) + ';export const totalTags=' + Object.keys(map).length + ';'
  )
  await write('public/manifest.json', JSON.stringify({ version: manifest.version, modules: map }))
  console.log('Registered ' + Object.keys(map).length + ' tags in ' + modules.length + ' entries.')

  await build({
    entryPoints: [
      'app.js',
      'languages.js',
      'blocks.js',
      'blocks.css',
      'block-file.js',
      'block-design.js',
      'studio.js',
      'studio-scheme.js',
      'studio.css',
      'motion.js',
      'icons.js',
      'icon-native.js',
      'icons.css',
      'themes.js',
      'snippets.js',
      'guide-code.js',
      'guide-code.css',
      'themes.css',
      'sources.js',
      'catalog.js',
      'motion.css',
      'style.css',
      'collection.css',
      'checkout.css',
      'scenes.css'
    ].map((name) => 'site/' + name),
    outdir: 'public',
    minify: true,
    bundle: false,
    format: 'esm',
    target: 'es2022',
    charset: 'utf8',
    legalComments: 'none'
  })
  const lab = (await readFile('site/spring.js', 'utf8')).replace('../motion/src/', './motion/')
  await write(
    'public/spring.js',
    (await transform(lab, { format: 'esm', minify: true, target: 'es2022' })).code
  )
  // Scene downloads embed their actual handler as readable source.
  await copyFile('site/scenes.js', 'public/scenes.js')
  await copyFile('site/checkout.js', 'public/checkout.js')
  await copyFile('tokens.json', 'public/tokens.json')
  await copyFile('LICENSE', 'public/LICENSE.txt')
  await write('public/.nojekyll', '')
  // Markdown files are reviewed sources, never user queries.
  const docs = [
    ['start', '快速开始', 'docs/start.md'],
    ['languages', '语言与书写方向', 'docs/i18n.md'],
    ['compatibility', '版本、下载与兼容性', 'docs/compatibility.md'],
    ['contracts', '表单注册与服务端接管', 'examples/frameworks/contracts.md'],
    ['delivery', '按需引入与类型', 'docs/delivery.md'],
    ['api', '接口手册', 'docs/api.md'],
    ['colors', '主题与颜色变量', 'docs/colors.md'],
    ['icon-api', 'Grow Icons 接入', 'icons/README.md'],
    ['icon-motion', '图标语义动效', 'docs/icon-motion.md'],
    ['motion-api', 'Grow Motion 接入', 'motion/README.md'],
    ['physics-lab', '动效实验操作指南', 'docs/physics-lab.md'],
    ['snippets', '多平台示例', 'docs/snippets.md'],
    ...optional.map((key) => [key, extensions[key][0], 'docs/' + key + '.md']),
    ['studio-guide', 'Grow Studio 设计工作台', 'docs/studio.md'],
    ['blocks-guide', 'Grow Blocks 入门', 'docs/blocks.md'],
    ['blocks-account', '账户与社区模板', 'docs/blocks-account.md'],
    ['blocks-dialogue', '对话与预约模板', 'docs/blocks-dialogue.md'],
    ['checkout', '订单全流程', 'docs/checkout.md'],
    ['platforms', '跨框架与跨端', 'docs/platforms.md'],
    ['native-swift', 'SwiftUI 与弹簧', 'examples/ios/README.md'],
    ['native-kotlin', 'Kotlin 弹簧', 'examples/android/README.md'],
    ['notices', '许可与资源来源', 'THIRD_PARTY_NOTICES.md'],
    ['guide', '设计理念与指南', 'docs/design/README.md'],
    ['decisions', '从观察到组件', 'docs/design/decisions.md'],
    ['motion-guide', '动效与可访问性', 'docs/design/motion.md'],
    ['research', '作品与文章索引', 'docs/research/README.md'],
    ['notes-01', '001–010 · 触感与材质', 'docs/research/01-10.md'],
    ['notes-11', '011–019 · 时间与连续性', 'docs/research/11-19.md'],
    ['notes-20', '020–026 · 控件与边界', 'docs/research/20-26.md'],
    ['notes-27', '027–033 · 入场与布局', 'docs/research/27-33.md'],
    ['icons-guide', '图标设计手记', 'docs/research/icons.md'],
    ['notes-34', '034–037 · 光效与长列表', 'docs/research/34-37.md'],
    ['comparison', '原片与演示对照', 'docs/research/comparison.md'],
    ['update', '更新设计资料', 'docs/research/UPDATING.md']
  ]
  await mkdir('public/reading', { recursive: true })
  const index = [],
    search = {}
  const references = JSON.parse(await readFile('docs/research/sources.json', 'utf8'))
  const lookup = new Map(docs.map(([slug, , file]) => [file, slug]))
  for (const [slug, title, file] of docs) {
    const source = await readFile(file, 'utf8')
    const headings = []
    const body = marked
      .parse(source)
      .replace(/<h2>(.*?)<\/h2>/g, (_, name) => {
        const text = name.replace(/<[^>]+>/g, '')
        const key =
          text.match(/^\d{3}/)?.[0] ||
          (optional.includes(slug) && text.match(/^grow-([a-z-]+)/)?.[1]) ||
          's' + (headings.length + 1)
        headings.push([key, text])
        return '<h2 id="' + key + '">' + name + '</h2>'
      })
      .replace(/href="([^"]+)"/g, (original, href) => {
        if (href.startsWith(manifest.homepage + '#'))
          return 'href="' + href.slice(manifest.homepage.length) + '"'
        if (href.startsWith('https://')) return original + ' target="_blank" rel="noopener noreferrer"'
        if (href.startsWith('#')) return original
        const abs = path.join(path.dirname(file), href.split('#')[0])
        if (lookup.has(abs)) return 'href="#' + lookup.get(abs) + '"'
        if (abs === 'docs/research/sources.json') return 'href="./reading/sources.json"'
        return 'href="https://github.com/Zhou1eezZZ/grow-ui/blob/main/' + abs + '"'
      })
      .replace(/<table>/g, '<div data-table tabindex="0"><table>')
      .replace(/<\/table>/g, '</table></div>')
    await write('public/reading/' + slug + '.html', body)
    index.push({ slug, title, headings })
    body.split(/<h2 id=/).forEach((chunk, i) => {
      const anchor = i ? '/' + headings[i - 1][0] : ''
      const titles = []
      if (slug.startsWith('notes-') || slug === 'icons-guide') {
        for (const item of [...references.douyin.items, ...references.tips.items]) {
          if (!chunk.includes('href="' + item.url + '"')) continue
          item.note = slug + anchor
          titles.push(item.title)
        }
      }
      search[slug + anchor] = (titles.join(' ') + ' ' + chunk.replace(/<[^>]+>/g, ' '))
        .replace(/\s+/g, ' ')
        .toLowerCase()
    })
  }
  await write('public/reading/search.json', JSON.stringify(search))
  await write('public/reading/index.json', JSON.stringify(index))
  for (const item of [...references.douyin.items, ...references.tips.items])
    if (!item.note) throw Error('Missing source reference ' + item.url)
  await write('public/reading/sources.json', JSON.stringify(references))
  await write(
    'public/index.html',
    (await readFile('site/index.html', 'utf8')).replaceAll('__VERSION__', manifest.version)
  )
  if (!fast) await packUI(manifest.version)
  console.log('grow-ui ' + manifest.version + ' · ' + docs.length + ' chapters generated')
}
