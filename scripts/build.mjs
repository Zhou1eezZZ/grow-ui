import { build } from 'esbuild'
import { cp, mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { resolve, posix as path } from 'node:path'
import { execFileSync } from 'node:child_process'
import { marked } from 'marked'
import { tokenSheet } from '../src/palette.js'
import { exportNative } from './native.mjs'

const libraryOnly = process.argv.includes('--library')
const manifest = JSON.parse(await readFile('package.json', 'utf8'))
const write = (file, data) => writeFile(file, data, 'utf8')
await mkdir('dist', { recursive: true })
const entryPoints = Object.fromEntries(
  ['button', 'theme', 'fields', 'segmented', 'layout', 'overlays', 'icon', 'code', 'bloom'].map((key) => [
    key,
    'src/' + key + '.js'
  ])
)
await build({
  entryPoints: { ...entryPoints, 'grow-ui': 'src/index.js' },
  outdir: 'dist',
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  charset: 'utf8',
  legalComments: 'none'
})
await write('dist/tokens.css', tokenSheet())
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
if (!libraryOnly) {
  await mkdir('public', { recursive: true })
  await cp('dist', 'public', { recursive: true })
  await cp('site/assets', 'public/assets', { recursive: true })
  await build({
    entryPoints: ['app.js', 'motion.js', 'sources.js', 'catalog.js', 'spring.js', 'style.css'].map(
      (name) => 'site/' + name
    ),
    outdir: 'public',
    minify: true,
    bundle: false,
    format: 'esm',
    target: 'es2022',
    charset: 'utf8',
    legalComments: 'none'
  })
  await copyFile('tokens.json', 'public/tokens.json')
  await write('public/.nojekyll', '')
  // Markdown files are reviewed sources, never user queries.
  const docs = [
    ['start', '快速开始', 'docs/start.md'],
    ['api', '接口手册', 'docs/api.md'],
    ['platforms', '跨框架与跨端', 'docs/platforms.md'],
    ['guide', '设计理念与指南', 'docs/design/README.md'],
    ['motion-guide', '动效与可访问性', 'docs/design/motion.md'],
    ['research', '作品与文章索引', 'docs/research/README.md'],
    ['notes-01', '001–010 · 触感与材质', 'docs/research/01-10.md'],
    ['notes-11', '011–019 · 时间与连续性', 'docs/research/11-19.md'],
    ['notes-20', '020–026 · 控件与边界', 'docs/research/20-26.md'],
    ['notes-27', '027–033 · 入场与布局', 'docs/research/27-33.md'],
    ['icons-guide', '图标设计手记', 'docs/research/icons.md'],
    ['notes-34', '034–036 · 作者站补充', 'docs/research/34-36.md'],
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
        const key = text.match(/^\d{3}/)?.[0] || 's' + (headings.length + 1)
        headings.push([key, text])
        return '<h2 id="' + key + '">' + name + '</h2>'
      })
      .replace(/href="([^"]+)"/g, (original, href) => {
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
  // The installation archive uses the same whitelist as any npm release.
  if (!process.argv.includes('--fast')) {
    execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', 'public', '--silent'], {
      stdio: 'inherit'
    })
  }
  console.log('grow-ui ' + manifest.version + ' · ' + docs.length + ' chapters generated')
}
