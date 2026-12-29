import { icon, link, esc } from './catalog.js'
import { notify, GrowIcon } from './grow-ui.js'
import './navigation.js'
import chain from './icons/data/link.js'
import library from './icons/catalog.js'
import { iconStyle, toSVG } from './icons/svg.js'

GrowIcon.register({ link: chain.paths }, { link: chain.motion })
const { version, index, sections, motionLabels, pageSize } = library
const data = index.map(([name, label, keywords, section, chunk]) => ({
  name,
  label,
  section,
  chunk,
  text: (name + ' ' + label + ' ' + keywords + ' ' + sections[section]).toLowerCase().replaceAll('-', ' ')
}))
const byName = new Map(data.map((row) => [row.name, row]))
const glyphs = new Map(),
  loading = new Map()
const formats = {
  react: ['React', 'jsx'],
  vue: ['Vue', 'vue'],
  svelte: ['Svelte', 'svelte'],
  angular: ['Angular', 'ts'],
  html: ['HTML', 'html'],
  swift: ['Swift', 'swift'],
  kotlin: ['Kotlin', 'kt'],
  svg: ['SVG', 'svg'],
  js: ['JS', 'mjs']
}
const savedKey = 'grow-icons:favorites'
const defaults = {
  size: 24,
  stroke: 1.75,
  corner: 'round',
  duotone: true,
  motion: true,
  site: false,
  color: null,
  accent: null
}
const style = { ...defaults }
const archive = new URL('./grow-icons-' + version + '.tgz', import.meta.url).href
const labels = { all: '全部图标', saved: '我的收藏', ...sections }
const mini = (name) => icon(name, 17, 'animated')
const pick = (key, title, items, value) => `<grow-segmented id="${key}" label="${title}" value="${value}">
  ${items.map(([k, name]) => `<grow-option value="${k}">${name}</grow-option>`).join('')}
</grow-segmented>`
const action = (id, name, label, size = 18) =>
  `<grow-button id="${id}" shape="circle" size="sm" variant="ghost" title="${label}" aria-label="${label}">${icon(name, size)}</grow-button>`
let stylesheet
function styles() {
  if (!stylesheet)
    stylesheet = new Promise((resolve, reject) => {
      const sheet = document.createElement('link')
      sheet.rel = 'stylesheet'
      sheet.href = new URL('./icons.css', import.meta.url).href
      sheet.onload = resolve
      sheet.onerror = () => {
        stylesheet = null
        sheet.remove()
        reject(Error('Grow Icons CSS'))
      }
      document.head.append(sheet)
    })
  return stylesheet
}

function ensure(chunk) {
  if (!loading.has(chunk)) {
    const result = import('./icons/groups/' + chunk + '.js').then(({ default: items }) => {
      const paths = {},
        motions = {}
      for (const item of items) {
        glyphs.set(item.name, item)
        paths[item.name] = item.paths
        motions[item.name] = item.motion
      }
      GrowIcon.register(paths, motions)
    })
    loading.set(chunk, result)
    result.catch(() => loading.delete(chunk))
  }
  return loading.get(chunk)
}

function inspector() {
  return `<grow-stack id="iconInspector" gap="14">
    <grow-stack row spread gap="4" data-symbol-title>
      <div><strong id="iconName"></strong><span id="iconLabel"></span></div>
      <grow-stack row gap="1">
        ${action('iconLink', 'link', '复制图标链接')}
        ${action('iconSave', 'heart', '收藏图标', 19)}
      </grow-stack>
    </grow-stack>
    <div data-optics>
      <div data-lens aria-hidden="true"></div>
      <grow-button variant="ghost" id="iconReplay" aria-label="重播图标动效"><grow-icon id="iconPreview"></grow-icon></grow-button>
      <grow-button id="iconPaint" variant="ghost" shape="circle" aria-label="自定义图标颜色" title="自定义图标颜色"><span data-ink-dots></span></grow-button>
      <span data-unit>3×</span>
      <span data-pose>${icon('replay', 13)}<span id="iconMotion"></span></span>
    </div>
    <grow-stack gap="2" data-adjust>
      <grow-slider id="iconSize" label="尺寸 · px" min="16" max="40" step="2" value="${style.size}"></grow-slider>
      <grow-slider id="iconStroke" label="描边 · px" min="1" max="3" step=".25" value="${style.stroke}"></grow-slider>
    </grow-stack>
    <grow-stack row spread gap="10" data-icon-row>
      <span>边角</span>
      ${pick(
        'iconCorner',
        '图标边角',
        [
          ['round', '圆润'],
          ['bevel', '切角'],
          ['sharp', '锐利']
        ],
        style.corner
      )}
    </grow-stack>
    <grow-stack row spread wrap gap="6" data-icon-switches>
      <grow-switch id="iconTone" ${style.duotone ? 'checked' : ''}>双色</grow-switch>
      <grow-switch id="iconAnimate" ${style.motion ? 'checked' : ''}>动效</grow-switch>
      <grow-button id="iconReset" variant="link" size="sm">${icon('replay', 14)}重置</grow-button>
    </grow-stack>
    <grow-stack row gap="7" data-icon-actions>
      <grow-button id="iconCopy">${mini('copy')}复制 SVG</grow-button>
      <grow-button id="iconDownload" variant="secondary">${mini('download')}下载</grow-button>
      <grow-button id="iconCode" variant="secondary" shape="square" title="查看使用代码" aria-label="查看使用代码">${icon('code', 19)}</grow-button>
    </grow-stack>
    <grow-stack row spread data-style-global>
      <grow-switch id="iconGlobal" ${style.site ? 'checked' : ''}>描边与边角同步全站</grow-switch>
      ${link('icon-api', '接入 ' + icon('diagonal', 13))}
    </grow-stack>
    <span id="iconStatus" role="status"></span>
  </grow-stack>`
}

export async function view() {
  await styles()
  const sectionButtons = Object.entries(labels)
    .map(
      ([key, title]) =>
        `<grow-button data-icon-group="${key}" variant="ghost" aria-pressed="${key === 'all'}">
      ${key === 'all' ? icon('grid', 16) : key === 'saved' ? icon('heart', 16) : ''}
      <span>${title}</span><small>${key === 'all' ? data.length : key === 'saved' ? 0 : data.filter((g) => g.section === key).length}</small>
    </grow-button>`
    )
    .join('')
  return `<section id="iconStudio" aria-labelledby="iconsHeading">
    <grow-stack row spread wrap gap="16" data-ic-intro>
      <grow-stack gap="5">
        <grow-stack row gap="12"><h1 id="iconsHeading">Grow Icons</h1><span data-ic-version>v${version}</span></grow-stack>
        <p>${data.length} 枚矢量图标 <span>·</span> ${Object.keys(sections).length} 个分类 <span>·</span> 按需引入</p>
      </grow-stack>
      <grow-stack row gap="18" data-install-links>
        ${link('icon-motion', mini('motion') + ' 动效指南')}
        <grow-button id="iconInstall" variant="secondary" size="sm">${mini('terminal')}安装</grow-button>
      </grow-stack>
    </grow-stack>
    <div data-icon-workbench>
      <div data-groups-wrap>
        <aside aria-label="图标分类" id="iconCategories"><grow-stack gap="2">${sectionButtons}</grow-stack></aside>
        ${action('iconAllGroups', 'down', '展开所有分类')}
      </div>
      <section id="iconBrowser" aria-label="浏览图标">
        <div data-icon-search>
          <grow-input id="iconQuery" type="search" aria-label="搜索图标" placeholder="搜索图标，如购物车、cart">
            <grow-icon name="search" size="19" slot="prefix"></grow-icon>
          </grow-input>
          <kbd aria-hidden="true">/</kbd>
        </div>
        <grow-stack row spread gap="10" data-icon-results>
          <div role="status"><strong id="iconGroup">全部图标</strong><span id="iconCount"></span></div>
          <grow-switch id="iconLabels" checked>显示名称</grow-switch>
        </grow-stack>
        <grow-grid id="iconTiles" role="group" aria-label="图标列表" gap="6"></grow-grid>
        <grow-stack id="iconEmpty" hidden center gap="12">
          ${icon('search', 32)}<p></p><grow-button variant="secondary" size="sm" id="iconAll">查看全部</grow-button>
        </grow-stack>
        <grow-pagination label="图标分页" id="iconPages" page-size="${pageSize}" total="${data.length}" hide-range></grow-pagination>
      </section>
      <grow-card id="iconDesktop" pad="19">${inspector()}</grow-card>
    </div>
    <grow-card id="iconDock" pad="10" raised hidden>
      <grow-stack row spread gap="8">
        <grow-stack row gap="10" data-dock-info><grow-icon size="26"></grow-icon><span></span></grow-stack>
        <grow-stack row gap="4">
          ${action('iconQuickSave', 'heart', '收藏图标')}
          <grow-button id="iconExpand" size="sm">${icon('sliders', 16)}调整与导出</grow-button>
        </grow-stack>
      </grow-stack>
    </grow-card>
    <grow-dialog id="iconGroupDialog" heading="选择图标分类">
      <grow-grid gap="6" columns="2"></grow-grid>
    </grow-dialog>
    <grow-dialog id="iconMobile" heading="调整与导出"></grow-dialog>
    <grow-dialog id="iconColors" heading="图标颜色">
      <grow-stack gap="16">
        <grow-stack row center gap="16" id="iconColorPreview"><grow-icon size="62"></grow-icon></grow-stack>
        <grow-color-picker label="主笔" id="iconPrimary"></grow-color-picker>
        <grow-color-picker label="强调笔" id="iconAccent"></grow-color-picker>
        <p id="inkHint" role="status"></p>
      </grow-stack>
      <grow-button id="inkReset" slot="footer" variant="ghost">跟随主题</grow-button>
      <grow-button id="inkApply" slot="footer">应用颜色</grow-button>
    </grow-dialog>
    <grow-dialog id="iconUsage" heading="使用图标">
      <grow-stack gap="14">
        ${pick(
          'iconLanguage',
          '选择代码格式',
          Object.entries(formats).map(([key, [name]]) => [key, name]),
          'react'
        )}
        <grow-select id="iconLanguageMini" aria-label="选择代码格式" value="react">
        ${Object.entries(formats)
          .map(([key, [name]]) => `<option value="${key}">${name}</option>`)
          .join('')}
        </grow-select>
        <grow-code id="iconSample"></grow-code>
        <grow-stack row spread wrap gap="5" data-icon-file>
          <code id="iconFileName"></code>
          <grow-button id="iconSaveCode" variant="link" size="sm">${mini('download')}下载示例</grow-button>
        </grow-stack>
        <p id="iconHint"></p>
        <grow-code id="iconNpm" language="Shell">npm install ${esc(archive)}</grow-code>
      </grow-stack>
    </grow-dialog>
    <grow-dialog id="iconGettingStarted" heading="安装 Grow Icons">
      <grow-stack gap="15">
        <p>单独安装即可。按名称引入所用的图标，静态图标无需加载动画。</p>
        <grow-code language="Shell">npm install ${esc(archive)}</grow-code>
        <grow-code language="JavaScript">import 'grow-icons/register/planet'</grow-code>
        <grow-code language="HTML">&lt;grow-icon name="planet" size="24" animated duotone label="星球"&gt;&lt;/grow-icon&gt;</grow-code>
        <grow-stack row spread wrap gap="8">
          ${link('icon-api', '完整文档 ' + icon('arrow', 14))}
          <grow-button href="${esc(archive)}" download="grow-icons-${version}.tgz" variant="secondary" size="sm">${icon('download', 16)}下载安装包</grow-button>
        </grow-stack>
      </grow-stack>
    </grow-dialog>
  </section>`
}

// Pressing copy always exports the current theme and settings. Component
// examples inherit the application's colors instead of hard-coding ours.
function snippet(language, item, svg, options) {
  const { name, label } = item
  const tag =
    'grow-icon name="' +
    name +
    '" label="' +
    label +
    '" size="' +
    style.size +
    '"' +
    (style.duotone ? ' duotone=""' : '') +
    (style.motion ? ' animated=""' : '')
  const spec = iconStyle({ stroke: style.stroke, corner: style.corner })
  if (style.color) spec.color = style.color
  if (style.accent) spec['--grow-icon-accent'] = style.accent
  const css = Object.entries(spec)
    .map(([k, v]) => k + ':' + v)
    .join(';')
  const custom =
    style.color || style.accent || style.stroke !== defaults.stroke || style.corner !== defaults.corner
  const html = '<' + tag + (custom ? ' style="' + css + '"' : '') + '></grow-icon>'
  const module = 'grow-icons/register/' + name
  const url = new URL('./icons/register/' + name + '.js', import.meta.url).href
  switch (language) {
    case 'react':
      return [
        'React 19 · JSX',
        `import '${module}'

export default function Icon() {
  return <${tag}${custom ? ' style={' + JSON.stringify(spec) + '}' : ''} />
}`,
        '在客户端使用。按钮已有文字时，可去掉图标的 label。'
      ]
    case 'vue':
      return [
        'Vue 3',
        `<script setup>
import '${module}'
</script>

<template>
  ${html}
</template>`,
        '在模板编译器中将 grow- 前缀标为自定义元素。'
      ]
    case 'svelte':
      return [
        'Svelte 5',
        `<script>
import '${module}'
</script>

${html}`,
        '在浏览器端注册图标标签。'
      ]
    case 'angular':
      return [
        'Angular · Standalone',
        `import '${module}'
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'

@Component({
  selector: 'icon-app',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: ${JSON.stringify(html)}
})
export class Icon {}`,
        '将 Icon 加入使用页面的 imports。'
      ]
    case 'html':
      return [
        'HTML',
        `<script type="module" src="${url}"></script>
${html}`,
        '通过官网载入单枚图标，无需安装。'
      ]
    case 'js':
      return [
        'JavaScript',
        `import glyph from 'grow-icons/${name}'
import { toSVG } from 'grow-icons'

const svg = toSVG(glyph, ${JSON.stringify(options, null, 2)})`,
        '适合服务端生成静态 SVG，无需浏览器。'
      ]
    default:
      return ['SVG', svg, '已写入当前尺寸、颜色和描边。静态 SVG 不包含交互动效。']
  }
}

export function connect(root, key, signal) {
  const $ = (s) => root.querySelector(s)
  const host = $('#iconStudio'),
    browser = $('#iconBrowser'),
    tiles = $('#iconTiles')
  const pager = $('#iconPages'),
    filter = $('#iconQuery'),
    preview = $('#iconPreview')
  const panel = $('#iconInspector'),
    mobile = $('#iconMobile'),
    dock = $('#iconDock')
  const usage = $('#iconUsage'),
    language = $('#iconLanguage')
  const groups = [...root.querySelectorAll('[data-icon-group]')]
  const compact = matchMedia('(max-width:830px)')
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  const preferred = matchMedia('(prefers-color-scheme:dark)')
  const favorites = new Set()
  try {
    for (const name of JSON.parse(localStorage.getItem(savedKey) || '[]'))
      if (byName.has(name)) favorites.add(name)
  } catch {}
  let page = 1,
    group = 'all',
    selected = byName.get(key) || data[0],
    revision = 0,
    timer
  if (key && byName.has(key)) page = Math.floor(data.indexOf(selected) / pageSize) + 1
  function dockPanel() {
    if (!compact.matches) mobile.close()
    const holder = compact.matches ? mobile : $('#iconDesktop')
    if (panel.parentElement !== holder) holder.append(panel)
    dock.hidden = !compact.matches || !selected
  }
  dockPanel()
  compact.addEventListener('change', dockPanel, { signal })
  $('#iconExpand').onclick = () => mobile.showModal()
  $('#iconInstall').onclick = () => $('#iconGettingStarted').showModal()
  const showAnimation = () => {
    if (style.motion && !reduced.matches) preview.play()
  }
  $('#iconReplay').onclick = showAnimation
  function fav() {
    const on = favorites.has(selected?.name)
    for (const btn of [$('#iconSave'), $('#iconQuickSave')]) {
      btn.setAttribute('aria-pressed', on)
      btn.title = on ? '取消收藏' : '收藏图标'
      btn.setAttribute('aria-label', btn.title)
      btn.querySelector('grow-icon').toggleAttribute('filled', on)
    }
    $('[data-icon-group=saved] small').textContent = favorites.size
  }
  function applyStyle() {
    const props = iconStyle({ stroke: style.stroke, corner: style.corner })
    for (const [name, value] of Object.entries(props)) {
      host.style.setProperty(name, value)
      if (style.site) document.documentElement.style.setProperty(name, value)
      else document.documentElement.style.removeProperty(name)
    }
    if (style.color) host.style.setProperty('--tile-ink', style.color)
    else host.style.removeProperty('--tile-ink')
    if (style.accent) host.style.setProperty('--grow-icon-accent', style.accent)
    else host.style.removeProperty('--grow-icon-accent')
    host.toggleAttribute('data-one-ink', !style.duotone || glyphs.get(selected?.name)?.paths.length === 1)
    host.style.setProperty('--tile-size', style.size + 'px')
    for (const glyph of host.querySelectorAll(
      '[data-icon-tile] grow-icon,#iconPreview,[data-dock-info] grow-icon'
    )) {
      glyph.toggleAttribute('duotone', style.duotone)
      if (glyph !== preview) glyph.toggleAttribute('animated', style.motion)
    }
    if (!style.motion || reduced.matches) preview.stop()
    host.toggleAttribute('data-quiet', !style.motion || reduced.matches)
    $('#iconReplay').disabled = !style.motion || reduced.matches
    const motion = glyphs.get(selected?.name)?.motion
    $('#iconMotion').textContent = reduced.matches
      ? '已减少动态'
      : style.motion
        ? motionLabels[motion] || '预览'
        : '静态预览'
  }
  reduced.addEventListener('change', applyStyle, { signal })
  function syncChoice(updateUrl, play) {
    fav()
    const available = !!selected && glyphs.has(selected.name)
    $('#iconDesktop').hidden = !available
    dock.hidden = !compact.matches || !available
    if (!available) {
      mobile.close()
      if (updateUrl) history.replaceState(null, '', '#icons')
      return
    }
    const { name, label } = selected
    if (updateUrl) history.replaceState(null, '', '#icons/' + name)
    for (const tile of tiles.children) {
      const current = tile.dataset.iconTile === name
      tile.setAttribute('aria-pressed', current)
      tile.toggleAttribute('skip-tab', !current)
    }
    $('#iconName').textContent = label
    $('#iconLabel').textContent = name
    $('[data-dock-info] span').textContent = label
    $('[data-dock-info] grow-icon').name = name
    if (preview.name !== name) preview.name = name
    applyStyle()
    if (play) showAnimation()
  }
  function toggleFavorite() {
    if (!selected) return
    if (!favorites.delete(selected.name)) favorites.add(selected.name)
    try {
      localStorage.setItem(savedKey, JSON.stringify([...favorites]))
    } catch {}
    if (group === 'saved') render()
    else fav()
  }
  $('#iconSave').onclick = $('#iconQuickSave').onclick = toggleFavorite
  $('#iconReset').onclick = () => {
    Object.assign(style, defaults)
    $('#iconSize').value = style.size
    $('#iconStroke').value = style.stroke
    $('#iconCorner').value = style.corner
    $('#iconTone').checked = style.duotone
    $('#iconAnimate').checked = style.motion
    $('#iconGlobal').checked = style.site
    applyStyle()
    showAnimation()
  }
  $('#iconSize').oninput = (e) => {
    style.size = Number(e.currentTarget.value)
    host.style.setProperty('--tile-size', style.size + 'px')
  }
  $('#iconStroke').oninput = (e) => {
    style.stroke = Number(e.currentTarget.value)
    applyStyle()
  }
  $('#iconCorner').onchange = (e) => {
    style.corner = e.currentTarget.value
    applyStyle()
  }
  $('#iconTone').onchange = (e) => {
    style.duotone = e.currentTarget.checked
    applyStyle()
  }
  $('#iconAnimate').onchange = (e) => {
    style.motion = e.currentTarget.checked
    applyStyle()
    showAnimation()
  }
  $('#iconGlobal').onchange = (e) => {
    style.site = e.currentTarget.checked
    applyStyle()
  }
  $('#iconLabels').onchange = (e) => tiles.toggleAttribute('data-no-label', !e.currentTarget.checked)
  const setGroup = (value) => {
    clearTimeout(timer)
    group = value
    page = 1
    filter.value = ''
    render()
  }
  for (const btn of groups)
    btn.onclick = () => {
      setGroup(btn.dataset.iconGroup)
      if (matchMedia('(max-width:1060px)').matches)
        btn.scrollIntoView({ inline: 'nearest', block: 'nearest' })
    }
  const groupPicker = $('#iconGroupDialog')
  $('#iconAllGroups').onclick = () => {
    groupPicker.querySelector('grow-grid').innerHTML = groups
      .map((btn) => {
        const id = btn.dataset.iconGroup
        return `<grow-button variant="${group === id ? 'soft' : 'ghost'}" data-choose-group="${id}" aria-pressed="${id === group}">${labels[id]}<small>${btn.querySelector('small').textContent}</small></grow-button>`
      })
      .join('')
    groupPicker.showModal()
    groupPicker.querySelector('[aria-pressed=true]').focus()
  }
  groupPicker.onclick = (e) => {
    const item = e.target.closest('[data-choose-group]')
    if (!item) return
    groupPicker.close()
    groups.find((btn) => btn.dataset.iconGroup === item.dataset.chooseGroup).click()
  }
  $('#iconCategories').onkeydown = (e) => {
    const index = groups.indexOf(e.target.closest('[data-icon-group]'))
    if (index < 0) return
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const target = step
      ? (index + step + groups.length) % groups.length
      : e.key === 'Home'
        ? 0
        : groups.length - 1
    groups[target].focus()
  }
  $('#iconAll').onclick = () => setGroup('all')
  filter.addEventListener('input', (e) => {
    if (e.isComposing) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      page = 1
      render()
    }, 90)
  })
  filter.onkeydown = (e) => {
    if (e.isComposing) return
    if (e.key === 'Escape' && filter.value) {
      e.preventDefault()
      clearTimeout(timer)
      filter.value = ''
      page = 1
      render()
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      tiles.firstElementChild?.focus()
    }
  }
  pager.onchange = (e) => {
    page = e.detail.page
    render()
    browser.scrollIntoView({ block: 'start' })
  }
  async function render(initial = false) {
    const ticket = ++revision
    const query = filter.value.trim().toLowerCase().replaceAll('-', ' ').replaceAll('_', ' ')
    filter.toggleAttribute('data-value', !!filter.value)
    const terms = query.split(/\s+/).filter(Boolean)
    const results = data.filter(
      (row) =>
        (group === 'all' || group === row.section || (group === 'saved' && favorites.has(row.name))) &&
        terms.every((k) => row.text.includes(k))
    )
    if (query) {
      const rank = ({ name, label }) =>
        name.replaceAll('-', ' ') === query || label === query
          ? 0
          : label.startsWith(query) || name.startsWith(query)
            ? 1
            : 2
      results.sort((a, b) => rank(a) - rank(b))
    }
    for (const btn of groups) {
      const current = btn.dataset.iconGroup === group
      btn.setAttribute('aria-pressed', current)
      btn.toggleAttribute('skip-tab', !current)
    }
    $('#iconGroup').textContent = query ? '搜索结果' : labels[group]
    $('#iconCount').textContent = results.length + ' 枚'
    pager.total = results.length
    pager.page = page
    page = Math.max(1, pager.page)
    pager.hidden = results.length <= pageSize
    const rows = results.slice((page - 1) * pageSize, page * pageSize)
    $('#iconEmpty').hidden = !!rows.length
    $('#iconEmpty p').textContent =
      group === 'saved' && !query ? '选中图标后，点击爱心加入收藏。' : '没有找到匹配的图标'
    tiles.setAttribute('aria-busy', 'true')
    try {
      await Promise.all([...new Set(rows.map((row) => row.chunk))].map(ensure))
    } catch {
      if (signal.aborted || ticket !== revision) return
      tiles.removeAttribute('aria-busy')
      tiles.innerHTML = '<grow-button id="iconRetry" variant="secondary">重新加载图标</grow-button>'
      $('#iconRetry').onclick = () => render()
      selected = null
      syncChoice(false, false)
      return
    }
    if (signal.aborted || ticket !== revision) return
    tiles.removeAttribute('aria-busy')
    tiles.innerHTML = rows
      .map(
        ({ name, label }) =>
          `<grow-button data-icon-tile="${name}" variant="ghost" aria-label="${esc(label)} ${name}" title="${esc(label)} · ${name}"><grow-icon name="${name}"></grow-icon><span>${esc(label)}</span></grow-button>`
      )
      .join('')
    if (!rows.includes(selected)) selected = rows[0]
    syncChoice(!initial, initial || !!query)
  }
  tiles.onclick = (e) => {
    const tile = e.target.closest('[data-icon-tile]')
    if (!tile) return
    selected = byName.get(tile.dataset.iconTile)
    syncChoice(true, true)
  }
  tiles.onkeydown = (e) => {
    const tile = e.target.closest('[data-icon-tile]')
    if (!tile || !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    const cols = getComputedStyle(tiles).gridTemplateColumns.split(' ').length
    const index = Array.from(tiles.children).indexOf(tile)
    const next = {
      ArrowDown: index + cols,
      ArrowUp: index - cols,
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: tiles.children.length - 1
    }
    e.preventDefault()
    if (next[e.key] < 0) filter.focus()
    else tiles.children[next[e.key]]?.focus()
  }
  function exported() {
    const optionColor = (key, fallback) => {
      const value = getComputedStyle(preview)
        .getPropertyValue('--grow-' + key)
        .trim()
      return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback
    }
    const options = {
      label: selected.label,
      size: style.size,
      stroke: style.stroke,
      corner: style.corner,
      duotone: style.duotone,
      color: style.color || optionColor('focus', '#006450'),
      accent: style.accent || optionColor('secondary-active', '#1854ca')
    }
    return { svg: toSVG(glyphs.get(selected.name), options), options }
  }
  const colors = $('#iconColors')
  const ink = $('#iconPrimary'),
    accent = $('#iconAccent')
  const inkPreview = $('#iconColorPreview grow-icon')
  const colorInput = () => {
    inkPreview.style.color = ink.value || 'var(--grow-focus)'
    inkPreview.style.setProperty('--grow-icon-accent', accent.value || 'var(--grow-secondary-active)')
    $('#inkApply').disabled = !ink.value || (!accent.hidden && !accent.value)
  }
  $('#iconPaint').onclick = async () => {
    const btn = $('#iconPaint')
    btn.loading = true
    try {
      await import('./pickers.js')
    } catch {
      notify('配色面板暂时无法加载', { tone: 'error' })
      return
    } finally {
      btn.loading = false
    }
    if (signal.aborted || !selected) return
    const { options } = exported()
    const two = glyphs.get(selected.name).paths.length > 1
    inkPreview.name = selected.name
    inkPreview.toggleAttribute('duotone', two)
    ink.value = options.color
    accent.value = options.accent
    accent.hidden = !two
    $('#inkHint').textContent = two
      ? '应用颜色后启用双色。文字旁使用时，注意和背景的对比度。'
      : '这枚图标只有主笔。'
    colorInput()
    colors.showModal()
  }
  ink.oninput = ink.onchange = accent.oninput = accent.onchange = colorInput
  $('#inkApply').onclick = () => {
    style.color = ink.value
    if (!accent.hidden) {
      style.accent = accent.value
      style.duotone = $('#iconTone').checked = true
    }
    colors.close()
    applyStyle()
  }
  $('#inkReset').onclick = () => {
    style.color = style.accent = null
    colors.close()
    applyStyle()
  }
  const smallLanguage = $('#iconLanguageMini')
  const saveFile = $('#iconSaveCode')
  let exportURL,
    sourceRevision = 0
  function revoke() {
    if (exportURL) URL.revokeObjectURL(exportURL)
    exportURL = null
  }
  signal.addEventListener('abort', revoke, { once: true })
  usage.addEventListener('close', () => {
    sourceRevision++
    revoke()
  })
  function setDownload(name, code) {
    revoke()
    exportURL = URL.createObjectURL(
      new Blob([code + '\n'], {
        type: name.endsWith('.html') ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8'
      })
    )
    saveFile.setAttribute('href', exportURL)
    saveFile.setAttribute('download', name)
    saveFile.hidden = false
    $('#iconFileName').textContent = name
  }
  async function updateSample() {
    if (!selected || signal.aborted) return
    const current = ++sourceRevision,
      lang = language.value
    const { svg, options } = exported()
    const sample = $('#iconSample')
    const name =
      'Grow' +
      selected.name
        .split('-')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join('')
    const native = lang === 'swift' || lang === 'kotlin'
    const filename = name + (lang === 'kotlin' ? 'Drawable' : 'Icon') + '.' + formats[lang][1]
    smallLanguage.setAttribute('value', lang)
    $('#iconNpm').hidden = native || lang === 'svg' || lang === 'html'
    usage.heading = selected.label + ' · ' + selected.name
    let output
    if (native) {
      sample.setAttribute('language', formats[lang][0])
      sample.code = ''
      saveFile.hidden = true
      $('#iconFileName').textContent = ''
      $('#iconHint').textContent = '正在生成本地绘制代码…'
      try {
        const { nativeCode } = await import('./icon-native.js')
        if (signal.aborted || sourceRevision !== current) return
        const text = nativeCode(lang, glyphs.get(selected.name), options)
        output =
          lang === 'swift'
            ? ['SwiftUI · Canvas', text, '在视图中使用 ' + name + 'Icon()。生成静态矢量图形，无需 WebView。']
            : [
                'Kotlin · Drawable',
                text,
                '使用 val icon = ' +
                  name +
                  'Drawable(imageView.resources) 后调用 imageView.setImageDrawable(icon)。将 imageView.contentDescription 设置为 icon.label。'
              ]
      } catch {
        if (!signal.aborted && sourceRevision === current)
          $('#iconHint').textContent = '无法生成代码，切换到其他格式再试。'
        return
      }
    } else output = snippet(lang, selected, svg, options)
    const [title, code, hint] = output
    sample.setAttribute('language', title)
    sample.code = code
    sample.shadowRoot.querySelector('pre').scrollTop = 0
    $('#iconHint').textContent = hint
    setDownload(lang === 'svg' ? 'grow-' + selected.name + '.svg' : filename, code)
  }
  smallLanguage.onchange = () => {
    language.value = smallLanguage.value
    updateSample()
  }
  language.onchange = updateSample
  function source(kind) {
    if (kind) language.value = kind
    updateSample()
    usage.showModal()
    // The full tab strip remains available as a scrollable fallback.
    if (!customElements.get('grow-select'))
      import('./choices.js').catch(() => usage.setAttribute('data-tabs-only', ''))
  }
  $('#iconCode').onclick = () => source()
  const refresh = () => {
    if (usage.open) requestAnimationFrame(updateSample)
  }
  document.addEventListener('grow-palette-change', refresh, { signal })
  document.addEventListener('grow-theme-change', refresh, { signal })
  preferred.addEventListener('change', refresh, { signal })
  async function copy(value, success, fallback) {
    try {
      await navigator.clipboard.writeText(value)
      if (!signal.aborted) {
        if (mobile.open) $('#iconStatus').textContent = success
        else notify(success, { tone: 'success' })
      }
    } catch {
      if (!signal.aborted) fallback()
    }
  }
  $('#iconCopy').onclick = () => copy(exported().svg, '已复制 SVG', () => source('svg'))
  $('#iconLink').onclick = () => {
    const url = new URL(location.href)
    url.hash = 'icons/' + selected.name
    copy(url.href, '已复制图标链接', () => {
      saveFile.hidden = true
      $('#iconFileName').textContent = ''
      usage.heading = '图标链接'
      $('#iconSample').code = url.href
      $('#iconSample').setAttribute('language', 'URL')
      $('#iconHint').textContent = '请手动复制链接。'
      $('#iconNpm').hidden = true
      usage.showModal()
    })
  }
  $('#iconDownload').onclick = () => {
    const url = URL.createObjectURL(new Blob([exported().svg], { type: 'image/svg+xml;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.download = 'grow-' + selected.name + '.svg'
    anchor.href = url
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }
  mobile.addEventListener('close', () => {
    $('#iconStatus').textContent = ''
  })
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(timer)
      revision++
    },
    { once: true }
  )
  render(true)
}
