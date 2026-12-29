import { getTheme, setTheme, resolvedTheme, notify } from './grow-ui.js'
import './bloom.js'
import { setupPalettes, editorPage, connectEditor } from './themes.js'
import {
  icon,
  link,
  code,
  esc,
  entries,
  categories,
  hydrate,
  loadChoices,
  featured,
  catalog,
  detail,
  sampleHTML,
  standaloneView,
  cards,
  controls,
  bindDemos
} from './catalog.js'

const $ = (s) => document.querySelector(s)
history.scrollRestoration = 'manual'
const main = $('#main')
const version = document.body.dataset.version
let indexFile
const sections = () => (indexFile ??= fetch('./reading/index.json').then((r) => r.json()))
let deepSearch
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const mobile = $('#mobileNav'),
  finder = $('#finder'),
  search = finder.querySelector('grow-input')
const themeButton = $('#theme')
const themeColor = $('meta[name=theme-color]')
const mobileBar = CSS.supports('-webkit-touch-callout', 'none') && $('body > header')
let restoreGlass

function syncTheme() {
  const dark = resolvedTheme() === 'dark'
  themeButton.title = dark ? '切换浅色模式' : '切换深色模式'
  themeButton.setAttribute('aria-label', themeButton.title)
  themeButton.querySelector('grow-icon').name = dark ? 'sun' : 'moon'
  const canvas = getComputedStyle(document.documentElement).getPropertyValue('--grow-canvas').trim()
  if (mobileBar && themeColor.content !== canvas) {
    // Mobile Safari can keep the previous status bar tint above a blurred
    // sticky header. Let it sample the new canvas before restoring the blur.
    clearTimeout(restoreGlass)
    mobileBar.setAttribute('data-sync-tint', '')
    restoreGlass = setTimeout(() => mobileBar.removeAttribute('data-sync-tint'), 120)
  }
  themeColor.content = canvas
  const choice = $('#themeChoice')
  if (choice) choice.value = getTheme()
}
function chooseTheme(mode, event) {
  const r = event.currentTarget.getBoundingClientRect()
  const origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  try {
    localStorage.setItem('grow-ui:theme', mode)
  } catch {}
  return setTheme(mode, { origin })
}
themeButton.addEventListener('click', (e) => chooseTheme(resolvedTheme() === 'dark' ? 'light' : 'dark', e))
window.addEventListener('grow-theme-change', syncTheme)
window.addEventListener('grow-palette-change', syncTheme)
setupPalettes(chooseTheme)
window.addEventListener('storage', (event) => {
  if (event.key === 'grow-ui:theme' || event.key === null) {
    const value = event.newValue
    setTheme(['dark', 'light'].includes(value) ? value : 'system', { animate: false })
  }
})
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', syncTheme)
syncTheme()
const isApple = /Mac|iPhone|iPad/.test(navigator.platform)
if (!isApple) $('#search kbd').textContent = 'Ctrl K'
$('#search').setAttribute('aria-label', '搜索文档 ' + $('#search kbd').textContent)
$('#search').setAttribute('aria-keyshortcuts', isApple ? 'Meta+K' : 'Control+K')

function home() {
  return `<section id="hero">
    <div data-intro>
      <grow-stack row gap="12" id="version-line">
        <grow-badge tone="accent" dot>v${version}</grow-badge>
        ${link('themes', '调配你的主题色 ' + icon('arrow', 15), 'data-news')}
      </grow-stack>
      <h1 lang="en">grow-u<span>i</span></h1>
      <h2>会生长的 UI 组件库</h2>
      <p>零依赖、跨框架，内置自然动效与明暗主题。</p>
      <grow-stack row wrap gap="14" id="actions">
        <grow-button href="#start" size="lg">快速开始 ${icon('arrow', 19, 'animated')}</grow-button>
        <grow-button href="#components" variant="secondary" size="lg">${icon('grid', 18, 'animated')} 浏览组件</grow-button>
      </grow-stack>
    </div>
    <section id="plant" data-scene aria-label="生长动效演示">
      <grow-bloom role="img" aria-label="两片由流动光点与曲线组成的叶片"></grow-bloom>
      ${controls()}
    </section>
  </section>
  <section id="overview" aria-labelledby="previewTitle">
    <grow-stack row spread data-sectionhead>
      <h2 id="previewTitle">组件预览</h2>
      ${link('components', '全部 ' + entries.length + ' 个示例 ' + icon('arrow', 17, 'animated'))}
    </grow-stack>
    ${cards(featured)}
  </section>
  <section id="sceneTeasers" aria-labelledby="sceneTitle">
    <grow-stack row spread data-sectionhead>
      <h2 id="sceneTitle">消费场景</h2>
      ${link('scenes', '全部 7 个场景 ' + icon('arrow', 17, 'animated'))}
    </grow-stack>
    <grow-grid columns="3" gap="16">
      ${[
        ['checkout', 'pods', '购物', '从选规格到提交订单'],
        ['post', 'tide', '创作', '把照片做成动态'],
        ['stay', 'dune', '出行', '选日期算房费']
      ]
        .map(
          ([key, image, kind, title]) => `
      <grow-button href="#scenes/${key}" variant="ghost" data-story-link block>
        <img src="./assets/${image}.webp" loading="lazy" decoding="async" alt="">
        <grow-stack gap="4"><span>${kind}</span><strong>${title}</strong></grow-stack>
        ${icon('arrow', 19, 'animated')}
      </grow-button>`
        )
        .join('')}
    </grow-grid>
  </section>
  <section id="resources">
    <grow-stack row spread data-sectionhead><h2>设计与实现</h2></grow-stack>
    <grow-grid gap="16">
      ${[
        ['book', '设计指南', '从控件选型，到排版、材质和反馈。', 'guide'],
        ['motion', '动效实验室', '弹簧改向、拖拽吸附与共享元素。', 'motion'],
        ['sliders', 'Grow Studio', '用真实交互预览样式，导出自己的设计方案。', 'studio'],
        ['layers', '研究笔记', '逐期对照设计演示与作者文章。', 'research']
      ]
        .map(
          ([glyph, title, body, slug]) =>
            `<grow-card>
          ${link(slug, icon(glyph, 21, 'animated') + title + icon('diagonal', 15))}
          <p>${body}</p>
        </grow-card>`
        )
        .join('')}
    </grow-grid>
  </section>`
}

let inPage = null
function menuLink(route, name, current) {
  return link(route, esc(name), route === current ? 'data-active aria-current="page"' : '')
}
function wrapReading(index, slug, html, item) {
  const info = index.find((d) => d.slug === slug)
  const route = item ? 'components/' + item.id : slug
  const list = index.map((d) => [d.slug, d.title])
  const links = item
    ? categories
        .slice(1)
        .map(
          (group) =>
            '<h3>' +
            group +
            '</h3>' +
            entries
              .filter((i) => i.group === group)
              .map((i) => menuLink('components/' + i.id, i.name + ' ' + i.en, route))
              .join('')
        )
        .join('')
    : list.map(([id, n]) => menuLink(id, n, route)).join('')
  const headings = info?.headings || []
  const current = item ? '组件目录' : '文档目录'
  return `<div data-reading ${item ? 'data-component' : ''}>
    <aside aria-label="${current}">
      ${item ? `<div data-index-title><grow-input data-index-search type="search" aria-label="查找目录中的组件" placeholder="查找组件"><grow-icon slot="prefix" name="search" size="15"></grow-icon></grow-input></div>` : '<h2>' + current + '</h2>'}
      <grow-stack gap="3" data-index-links>${links}</grow-stack>
      ${item ? '<p role="status" data-index-empty hidden>没有匹配的组件</p>' : ''}
    </aside>
    <div data-reader>
      <grow-button id="showContents" variant="ghost" size="sm">${icon('menu', 15)} ${current}</grow-button>
      <article>${html}</article>
    </div>
    ${
      headings.length
        ? `<aside aria-label="本页大纲" data-toc><h2>本页大纲</h2><grow-stack gap="6">
      ${headings.map(([k, t]) => link(slug + '/' + k, esc(t), 'data-target="' + k + '"')).join('')}
    </grow-stack></aside>`
        : ''
    }
  </div>`
}
function observeHeadings() {
  const headings = [...main.querySelectorAll('article h2[id]')]
  const targets = main.querySelectorAll('[data-toc] [data-target]')
  if (!headings.length) return
  const check = () => {
    const current =
      headings.filter((h) => h.getBoundingClientRect().top < Math.max(105, innerHeight * 0.22)).at(-1) ||
      headings[0]
    for (const target of targets) target.toggleAttribute('data-active', target.dataset.target === current.id)
  }
  check()
  window.addEventListener('scroll', check, { passive: true, signal: inPage.signal })
}
function openMenu(links, heading) {
  mobile.heading = heading
  mobile.innerHTML = `<grow-stack gap="4">${links}</grow-stack>`
  mobile.showModal()
}
$('#menu').addEventListener('click', () =>
  openMenu(
    $('nav').innerHTML +
      link('themes', '主题配色') +
      link('research', '研究笔记') +
      `<grow-button variant="link" href="https://github.com/Zhou1eezZZ/grow-ui" target="_blank">GitHub ${icon('diagonal', 16)}</grow-button>`,
    '导航'
  )
)
mobile.addEventListener('click', (e) => {
  if (e.target.closest('grow-button[href]')) mobile.close()
})
function filterIndex(container) {
  const field = container.querySelector('grow-input[data-index-search]')
  if (!field) return
  const list = container.querySelector('[data-index-links]')
  const entries = Array.from(list.children)
  const pages = entries.filter((el) => el.localName === 'grow-button')
  const empty = container.querySelector('[data-index-empty]')
  const reset = () => {
    const keys = field.value
      .toLowerCase()
      .trim()
      .replace(/^grow-/, '')
      .split(/\s+/)
    for (const entry of pages) {
      const name = entry.textContent.toLowerCase() + ' ' + entry.getAttribute('href').toLowerCase()
      entry.hidden = !keys.every((key) => name.includes(key))
    }
    let visible = false
    for (let i = entries.length - 1; i >= 0; i--) {
      const row = entries[i]
      if (row.localName === 'h3') {
        row.hidden = !visible
        visible = false
      } else if (!row.hidden) visible = true
    }
    empty.hidden = pages.some((p) => !p.hidden)
    if (container === mobile) list.scrollTop = 0
    else container.scrollTop = 0
  }
  field.addEventListener('input', reset)
  field.addEventListener('keydown', (e) => {
    if (e.isComposing || e.key !== 'Enter') return
    e.preventDefault()
    pages.find((p) => !p.hidden)?.click()
  })
}
function showIndex() {
  const component = main.querySelector('[data-component]')
  if (component) {
    const sidebar = component.querySelector('aside')
    openMenu(
      sidebar.querySelector('[data-index-title]').innerHTML +
        '<grow-stack data-index-links gap="3">' +
        sidebar.querySelector('[data-index-links]').innerHTML +
        '</grow-stack>' +
        '<p role="status" data-index-empty hidden>没有匹配的组件</p>',
      '组件目录'
    )
    filterIndex(mobile)
    const current = mobile.querySelector('[data-active]')
    if (current) current.parentElement.scrollTop = Math.max(0, current.offsetTop - 100)
  } else {
    const body = [...main.querySelectorAll('aside')]
      .map(
        (el) =>
          '<h3>' + esc(el.getAttribute('aria-label')) + '</h3>' + el.querySelector('grow-stack').innerHTML
      )
      .join('')
    openMenu(body, '章节导航')
  }
}
function appearance() {
  return `<grow-card id="themeChoices"><grow-stack row wrap spread><b>外观</b>
    <grow-segmented id="themeChoice" label="外观" value="${getTheme()}">
      <grow-option value="light">浅色</grow-option><grow-option value="dark">深色</grow-option><grow-option value="system">跟随系统</grow-option>
    </grow-segmented>
    ${link('themes', '编辑主题色 ' + icon('arrow', 15))}
  </grow-stack></grow-card>`
}
function setupArticle(slug) {
  for (const table of main.querySelectorAll('table')) {
    const labels = [...table.querySelectorAll('thead th')].map((th) => th.textContent)
    if (labels.length > 5) continue
    table.parentElement.dataset.compact = ''
    for (const row of table.querySelectorAll('tbody tr'))
      Array.from(row.cells).forEach((cell, i) => (cell.dataset.label = labels[i]))
  }
  main.querySelectorAll('pre > code').forEach((el) => {
    const panel = document.createElement('grow-code')
    panel.code = el.textContent
    panel.setAttribute('language', (el.className.replace('language-', '') || 'code').toUpperCase())
    el.parentElement.replaceWith(panel)
  })
  if (slug === 'research') {
    const filter = $('#sourceChoice')
    filter.addEventListener('change', () => {
      let total = 0
      for (const item of main.querySelectorAll('[data-reference]')) {
        item.hidden = filter.value !== 'all' && item.dataset.reference !== filter.value
        if (!item.hidden) total++
      }
      $('#recordCount').textContent = total + ' 项'
    })
  }
  if (slug === 'start') {
    main.querySelector('article h1').insertAdjacentHTML('afterend', appearance())
    $('#themeChoice').addEventListener('change', (e) => chooseTheme(e.target.value, e))
  }
  $('#showContents')?.addEventListener('click', showIndex)
  const aside = main.querySelector('[data-component] aside')
  if (aside) filterIndex(aside)
  const active = main.querySelector('aside [data-active]')
  if (active) active.parentElement.parentElement.scrollTop = Math.max(0, active.offsetTop - 138)
  observeHeadings()
}

const results = $('#results')
let searchIndex = []
let markedIndex = 0
let matches = []
async function showSearch() {
  if (finder.open || mobile.open || $('#example').open) return
  finder.showModal()
  search.value = ''
  search.focus()
  const [index, blocks] = await Promise.all([
    sections(),
    fetch('./blocks.json')
      .then((r) => r.json())
      .catch(() => [])
  ])
  searchIndex = [
    ['blocks', '应用模板 Grow Blocks', '模板'],
    ['components', '全部组件', '组件库'],
    ['icons', '图标库 Grow Icons', '图标 · SVG 导出'],
    ['scenes', '消费场景', '场景'],
    ['themes', '主题配色', '调色与外观'],
    ...[
      ['shop', '购物 · 选规格到结算'],
      ['checkout', '下单 · 订单全流程'],
      ['post', '创作 · 裁剪和预览动态'],
      ['album', '相册 · 看图与归档'],
      ['stay', '出行 · 住宿预算'],
      ['music', '音乐 · 播放设置'],
      ['chat', '对话 · 消息与失败重试']
    ].map(([id, title]) => ['scenes/' + id, title, '消费场景']),
    ...blocks.map(({ id, title }) => ['blocks/' + id, title, '应用模板']),
    ['studio', 'Grow Studio 设计工作台', '方案、布局与动效'],
    ['motion', '动效实验室', '弹簧 · 拖拽吸附 · 共享元素'],
    ...entries.map((i) => ['components/' + i.id, i.name + ' ' + i.en, '组件']),
    ...index.map((d) => [d.slug, d.title, '文档']),
    ...index.flatMap((d) => d.headings.map(([key, text]) => [d.slug + '/' + key, text, d.title]))
  ]
  searchResults()
  try {
    deepSearch ??= fetch('./reading/search.json').then((r) => r.json())
    const text = await deepSearch
    for (const row of searchIndex) row[3] = text[row[0]] || ''
    if (finder.open && search.value) searchResults()
  } catch {
    deepSearch = null
  }
}
function searchResults() {
  const query = search.value
    .trim()
    .toLowerCase()
    .replace(/^grow-/, '')
  const weight = ([url, title, group, body]) => {
    const name = title.toLowerCase()
    if (name === query || name.startsWith(query + ' ·')) return 5
    if (url === 'components/' + query || name.split(' ').includes(query)) return 4
    if (name.startsWith(query)) return 3
    if (name.includes(query)) return 2
    if (body?.includes(query)) return 1
    return 0
  }
  matches = searchIndex
    .filter(weight)
    .sort((a, b) => weight(b) - weight(a))
    .slice(0, 10)
  if (!query)
    matches = [
      ...searchIndex.filter(([url]) =>
        [
          'start',
          'components',
          'icons',
          'blocks',
          'scenes',
          'guide',
          'motion',
          'studio',
          'research'
        ].includes(url)
      )
    ].reverse()
  markedIndex = 0
  results.innerHTML = matches.length
    ? matches
        .map(
          ([linkTo, name, caption], i) =>
            `<grow-button href="#${linkTo}" variant="ghost" data-result="${i}"><span>${esc(name)}</span><small>${esc(caption)}</small></grow-button>`
        )
        .join('')
    : `<p role="status">没有匹配的结果，换个关键词试试。</p><grow-button variant="ghost" data-clear>清空搜索</grow-button>`
  markResult()
}
function markResult() {
  for (const el of results.children)
    el.toggleAttribute('data-active', el.dataset.result === String(markedIndex))
  const current = matches[markedIndex]
  $('#selectedMatch').textContent = current
    ? '第 ' + (markedIndex + 1) + ' 项，共 ' + matches.length + ' 项，' + current[1]
    : ''
}
results.addEventListener('click', (e) => {
  if (e.target.closest('[data-result]')) finder.close()
  if (e.target.closest('[data-clear]')) {
    search.value = ''
    searchResults()
    search.focus()
  }
})
search.addEventListener('input', searchResults)
search.addEventListener('keydown', (e) => {
  if (e.isComposing || !matches.length) return
  if (e.key === 'Enter') {
    e.preventDefault()
    finder.close()
    location.hash = matches[markedIndex][0]
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    markedIndex = (markedIndex + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length
    markResult()
    results.children[markedIndex]?.scrollIntoView({ block: 'nearest' })
  }
})
$('#search').addEventListener('click', showSearch)
window.addEventListener('keydown', (e) => {
  if (main.dataset.route === 'demo' || main.querySelector('grow-dialog[open]')) return
  const command = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'
  const slash =
    e.key === '/' &&
    !e.composedPath().find((el) => ['INPUT', 'TEXTAREA'].includes(el.tagName) || el.isContentEditable)
  if (slash && main.dataset.route === 'icons') {
    e.preventDefault()
    main.querySelector('#iconQuery')?.focus()
    return
  }
  if (command || slash) {
    e.preventDefault()
    showSearch()
  }
})
$('#cancelList').addEventListener('click', () => $('#example').close())
$('#createList').addEventListener('click', () => {
  const value = $('#playlist').value.trim()
  if (!value) {
    $('#playlist').error = '请输入歌单名称'
    $('#playlist').focus()
    return
  }
  $('#example').close()
  $('#playlist').value = ''
  notify('示例歌单「' + value + '」已创建', { tone: 'success' })
})
$('#playlist').addEventListener('input', () => {
  $('#playlist').error = ''
})

let pageId = ''
function focusSection(key, smooth = false) {
  const heading = document.getElementById(key)
  if (!heading || heading.localName !== 'h2' || !heading.closest('article')) return false
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
  heading.scrollIntoView({ behavior: smooth && !reduced.matches ? 'smooth' : 'instant' })
  return true
}
async function route() {
  if (location.hash === '#main') {
    location.replace('#home')
    return
  }
  const [slug, key] = (location.hash.slice(1) || 'home').split('?')[0].split('/')
  const id = ['components', 'blocks'].includes(slug) && key ? slug + '/' + key : slug
  if (slug !== 'icons' && id === pageId && key && focusSection(key, true)) return
  inPage?.abort()
  inPage = new AbortController()
  const { signal } = inPage
  const first = !pageId
  let html,
    title,
    active = slug,
    after
  if (slug === 'demo') {
    const item = entries.find((entry) => entry.id === key)
    if (!item) {
      location.replace('#components')
      return
    }
    await hydrate([item])
    html = standaloneView(item)
    title = item.name + ' · 组件预览'
  } else if (slug === 'home') {
    await hydrate(featured)
    html = home()
    title = '会生长的 UI 组件库'
  } else if (slug === 'components' && !key) {
    html = catalog()
    title = '组件'
  } else if (slug === 'icons') {
    const library = await import('./icons.js')
    html = await library.view()
    title = 'Grow Icons 图标库'
    after = () => library.connect(main, key, signal)
  } else if (slug === 'themes') {
    html = await editorPage()
    title = '主题配色'
    after = () => connectEditor(main, signal)
  } else if (slug === 'studio') {
    const studio = await import('./studio.js')
    html = await studio.studioView()
    title = 'Grow Studio'
    after = () => studio.connectStudio(main, signal)
  } else if (slug === 'blocks') {
    const { blocksView } = await import('./blocks.js')
    const view = await blocksView(key, signal)
    html = view.html
    title = view.title
    after = () => view.connect(main)
  } else if (slug === 'scenes') {
    const scenes = await import('./scenes.js')
    html = await scenes.view(key)
    title = '消费场景'
    after = () => scenes.connect(main, key, signal)
  } else if (slug === 'motion') {
    const module = await import('./motion.js')
    html = module.motionView()
    title = '动效实验室'
    after = () => module.connectMotion(main, signal)
  } else {
    const index = await sections()
    const article = index.find((d) => d.slug === slug)
    const item = slug === 'components' && entries.find((i) => i.id === key)
    if (item) {
      const [guide] = await Promise.all([import('./guide-code.js'), hydrate([item]), loadChoices()])
      title = item.name + ' ' + item.en
      html = wrapReading(index, slug, detail(item), item)
      after = () => {
        setupArticle(slug)
        guide.mountExamples(main, item.id, sampleHTML(item), signal)
      }
    } else if (article) {
      const response = await fetch('./reading/' + slug + '.html', { signal })
      if (!response.ok) throw Error(slug)
      let body = await response.text()
      let demo
      if (slug === 'languages') {
        demo = await import('./languages.js')
        body = body.replace('</p>', '</p>' + demo.languagePreview())
      }
      if (slug === 'research') {
        const { sourcesView } = await import('./sources.js')
        const data = await fetch('./reading/sources.json', { signal }).then((r) => r.json())
        body = body.replace(
          /<h2 id="s1">作品对照表<\/h2>\s*<p>[\s\S]*?<\/p>/,
          '<h2 id="s1">作品对照表</h2><p>点标题看分期笔记，点抖音或文章回到原始出处。</p>' + sourcesView(data)
        )
      }
      html = wrapReading(index, slug, body)
      title = article.title
      active =
        [
          'start',
          'languages',
          'delivery',
          'compatibility',
          'contracts',
          'native-swift',
          'native-kotlin',
          'notices',
          'api',
          'colors',
          'snippets',
          'platforms',
          'icon-api',
          'icon-motion',
          'motion-api',
          'studio-guide',
          'blocks-guide',
          'blocks-account',
          'blocks-dialogue'
        ].includes(slug) || entries.some((i) => i.module === slug)
          ? 'start'
          : 'guide'
      after = () => {
        setupArticle(slug)
        demo?.connectLanguages(main)
      }
    } else {
      location.replace('#home')
      return
    }
  }
  if (signal.aborted) return
  if (pageId === 'components' && id.startsWith('components/'))
    history.replaceState({ fromList: true }, '', location.href)
  pageId = id
  for (const el of document.querySelectorAll('nav grow-button')) {
    const selected = el.getAttribute('href') === '#' + active
    el.toggleAttribute('data-active', selected)
    if (selected) el.setAttribute('aria-current', 'page')
    else el.removeAttribute('aria-current')
  }
  document.documentElement.toggleAttribute('data-demo-only', slug === 'demo')
  const switchingScene = slug === 'scenes' && main.querySelector('#sceneHeading grow-segmented:focus-within')
  main.innerHTML = html
  main.dataset.route = slug
  document.title = title + ' · grow-ui'
  if (!first) {
    const picker = switchingScene && main.querySelector('#sceneHeading grow-segmented')
    const target = picker || main
    target.focus({ preventScroll: true })
  }
  window.scrollTo(0, 0)
  bindDemos(main, signal)
  after?.()
  if (history.state?.fromList)
    main.querySelector('[data-back]')?.addEventListener('click', (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault()
        history.back()
      }
    })
  if (key && !['components', 'icons', 'blocks'].includes(slug)) focusSection(key)
}
function render() {
  const view = route()
  const signal = inPage?.signal
  view.catch((e) => {
    if (signal?.aborted || e.name === 'AbortError') return
    console.error(e)
    main.innerHTML = `<section data-page><h1>暂时无法载入</h1><p>请检查网络连接后重试。</p><grow-button id="retry">重新载入</grow-button></section>`
    $('#retry').addEventListener('click', () => location.reload())
  })
}
document.addEventListener('click', (event) => {
  const anchor = event.target.closest('grow-button[href]')
  const current = anchor?.getAttribute('href')
  if (current && current === location.hash && !event.metaKey && !event.ctrlKey) {
    const [section, key] = current.slice(1).split('/')
    if (!['components', 'blocks'].includes(section) && key) focusSection(key, true)
    else {
      main.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' })
    }
  }
})
$('#skip').addEventListener('click', (event) => {
  event.preventDefault()
  main.focus()
  window.scrollTo(0, 0)
})
window.addEventListener('hashchange', render)
render()
