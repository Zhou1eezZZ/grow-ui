import { getTheme, setTheme, resolvedTheme, notify } from './grow-ui.js'
import './bloom.js'
import { icon, link, code, esc, entries, catalog, detail, cards, controls, bindDemos } from './catalog.js'

const $ = (s) => document.querySelector(s)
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

function syncTheme() {
  const dark = resolvedTheme() === 'dark'
  themeButton.title = dark ? '切换浅色模式' : '切换深色模式'
  themeButton.setAttribute('aria-label', themeButton.title)
  themeButton.querySelector('grow-icon').name = dark ? 'sun' : 'moon'
  $('meta[name=theme-color]').content = getComputedStyle(document.documentElement)
    .getPropertyValue('--grow-canvas')
    .trim()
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
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', syncTheme)
syncTheme()
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('#search kbd').textContent = 'Ctrl K'

function home() {
  return `<section id="hero">
    <div data-intro>
      <grow-badge tone="accent" dot>v${version}</grow-badge>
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
      ${link('components', '全部组件 ' + icon('arrow', 17, 'animated'))}
    </grow-stack>
    ${cards(entries.slice(0, 6))}
  </section>
  <section id="resources">
    <grow-stack row spread data-sectionhead><h2>设计与实现</h2></grow-stack>
    <grow-grid gap="16">
      ${[
        ['book', '设计指南', '从控件选型，到排版、材质和反馈。', 'guide'],
        ['motion', '动效实验室', '拖动参数，感受质量与阻尼的变化。', 'motion'],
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
  return link(route, esc(name), route === current ? 'data-active' : '')
}
function wrapReading(index, slug, html, item) {
  const info = index.find((d) => d.slug === slug)
  const route = item ? 'components/' + item.id : slug
  const list = item
    ? entries.map((i) => ['components/' + i.id, i.name + ' ' + i.en])
    : index.map((d) => [d.slug, d.title])
  const headings = info?.headings || []
  const current = item ? '组件目录' : '文档目录'
  return `<div data-reading ${item ? 'data-component' : ''}>
    <aside aria-label="${current}"><h2>${current}</h2>
      <grow-stack gap="3">${list.map(([id, n]) => menuLink(id, n, route)).join('')}</grow-stack>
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
      link('research', '研究笔记') +
      `<grow-button variant="link" href="https://github.com/Zhou1eezZZ/grow-ui" target="_blank">GitHub ${icon('diagonal', 16)}</grow-button>`,
    '导航'
  )
)
mobile.addEventListener('click', (e) => {
  if (e.target.closest('grow-button[href]')) mobile.close()
})
function appearance() {
  return `<grow-card id="themeChoices"><grow-stack row wrap spread><b>外观</b>
    <grow-segmented id="themeChoice" label="外观" value="${getTheme()}">
      <grow-option value="light">浅色</grow-option><grow-option value="dark">深色</grow-option><grow-option value="system">跟随系统</grow-option>
    </grow-segmented>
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
  $('#showContents')?.addEventListener('click', () =>
    openMenu([...main.querySelectorAll('aside grow-button')].map((el) => el.outerHTML).join(''), '章节导航')
  )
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
  const index = await sections()
  searchIndex = [
    ['components', '全部组件', '组件库'],
    ['motion', '动效实验室', '弹簧 · 曲线 · 动效'],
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
      ...searchIndex.filter(([url]) => ['start', 'components', 'guide', 'motion', 'research'].includes(url))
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
  const command = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'
  const slash =
    e.key === '/' && !e.composedPath().find((el) => el.tagName === 'INPUT' || el.isContentEditable)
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
  const [slug, key] = (location.hash.slice(1) || 'home').split('/')
  const id = slug === 'components' && key ? slug + '/' + key : slug
  if (id === pageId && key && focusSection(key, true)) return
  inPage?.abort()
  inPage = new AbortController()
  const { signal } = inPage
  const first = !pageId
  let html,
    title,
    active = slug,
    after
  if (slug === 'home') {
    html = home()
    title = '会生长的 UI 组件库'
  } else if (slug === 'components' && !key) {
    html = catalog()
    title = '组件'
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
      title = item.name + ' ' + item.en
      html = wrapReading(index, slug, detail(item), item)
      after = () => setupArticle(slug)
    } else if (article) {
      const response = await fetch('./reading/' + slug + '.html', { signal })
      if (!response.ok) throw Error(slug)
      let body = await response.text()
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
      active = ['start', 'api', 'platforms'].includes(slug) ? 'start' : 'guide'
      after = () => setupArticle(slug)
    } else {
      location.replace('#home')
      return
    }
  }
  if (signal.aborted) return
  pageId = id
  for (const el of document.querySelectorAll('nav grow-button')) {
    const selected = el.getAttribute('href') === '#' + active
    el.toggleAttribute('data-active', selected)
    if (selected) el.setAttribute('aria-current', 'page')
    else el.removeAttribute('aria-current')
  }
  main.innerHTML = html
  main.dataset.route = slug
  document.title = title + ' · grow-ui'
  bindDemos(main)
  after?.()
  if (!first) main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
  if (key && slug !== 'components') focusSection(key)
}
function render() {
  route().catch((e) => {
    if (e.name === 'AbortError') return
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
    if (section !== 'components' && key) focusSection(key, true)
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
