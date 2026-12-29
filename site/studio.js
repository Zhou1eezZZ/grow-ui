import { icon } from './catalog.js'
import { resolvedTheme, notify } from './grow-ui.js'
import { palettePresets } from './colors.js'
import { motionValue } from './motion/value.js'
import {
  studioDefaults,
  studioRanges,
  studioMotion,
  parseStudioScheme,
  validateStudioScheme,
  applyStudioScheme,
  readStudioScheme,
  saveStudioScheme,
  studioCSS
} from './studio-scheme.js'

const trips = {
  aurora: { tab: '极光', name: '峡湾追光', place: '挪威 · 特罗姆瑟', duration: '4 天 3 晚', price: 2860 },
  tide: { tab: '海岸', name: '大西洋逐浪', place: '葡萄牙 · 阿尔加维', duration: '3 天 2 晚', price: 1920 },
  dune: { tab: '沙丘', name: '落日沙海', place: '摩洛哥 · 撒哈拉', duration: '5 天 4 晚', price: 3400 }
}
const navigation = { explore: ['compass', '发现'], saved: ['heart', '收藏'], plan: ['calendar', '行程'] }
const tuneKeys = ['primary', 'secondary', 'font', 'iconCorner', ...Object.keys(studioRanges)]
const strokeKeys = ['stroke', 'cap', 'join']
let cssReady
function styles() {
  if (!cssReady)
    cssReady = new Promise((resolve, reject) => {
      const sheet = document.createElement('link')
      sheet.rel = 'stylesheet'
      sheet.href = new URL('./studio.css', import.meta.url).href
      sheet.onload = resolve
      sheet.onerror = () => {
        cssReady = undefined
        sheet.remove()
        reject(Error('Grow Studio CSS'))
      }
      document.head.append(sheet)
    })
  return cssReady
}

const exact = (a, b) => a === b || Boolean(a && b && tuneKeys.every((key) => a[key] === b[key]))
const toggle = (id, name, label) =>
  `<grow-button id="${id}" aria-label="${label}" title="${label}" size="sm" variant="ghost" shape="square">${icon(name, 18)}</grow-button>`
function choose(id, label, items, initial, extra = '') {
  return `<grow-segmented id="${id}" ${extra} label="${label}" value="${initial}">
    ${Object.entries(items)
      .map(([value, name]) => `<grow-option value="${value}">${name}</grow-option>`)
      .join('')}
  </grow-segmented>`
}
function slider(key, label) {
  const [min, max, step, title] = studioRanges[key]
  return `<grow-slider data-studio-key="${key}" label="${label || title}" value="${studioDefaults[key]}" min="${min}" max="${max}" step="${step}"></grow-slider>`
}
function toolbar() {
  return `<div id="studioTop">
    <grow-stack row gap="12" data-studio-title>
      <h1>Grow Studio</h1>
      <span id="studioDirty" role="status">未保存</span>
    </grow-stack>
    <grow-stack row gap="3" data-studio-history>
      ${toggle('studioUndo', 'undo', '撤销')}
      ${toggle('studioRedo', 'redo', '重做')}
      ${toggle('studioReset', 'replay', '恢复默认方案')}
    </grow-stack>
    ${choose('studioPane', '工作区', { preview: '预览', edit: '编辑' }, 'preview')}
    <grow-stack row gap="9" data-studio-actions>
      <grow-button id="studioImport" size="sm" variant="ghost" aria-label="导入 JSON" title="导入 JSON">${icon('upload', 17)}<span>导入</span></grow-button>
      <grow-button id="studioSave" size="sm" variant="secondary" aria-label="保存方案" title="保存在本机">${icon('bookmark', 17)}<span>保存方案</span></grow-button>
      <grow-button id="studioExport" size="sm" aria-label="导出方案">${icon('download', 17)}<span>导出</span></grow-button>
    </grow-stack>
  </div>`
}

function foundation() {
  return `<div id="studioFoundation" data-studio-panel>
    <div data-studio-group>
      <grow-stack row spread><h2>主题色</h2><span id="studioPaletteName"></span></grow-stack>
      <grow-grid columns="3" gap="7" role="group" aria-label="主题预设" id="studioPresets">
        ${palettePresets
          .map(
            (p) => `<grow-button data-studio-palette="${p.id}" variant="ghost" aria-pressed="false">
          <span data-studio-swatch style="--a:${p.primary};--b:${p.secondary}" aria-hidden="true"></span>${p.name}
        </grow-button>`
          )
          .join('')}
      </grow-grid>
      <grow-grid columns="2" gap="9" id="studioColors">
        <grow-color-picker data-studio-key="primary" label="主色" presets="[]" required></grow-color-picker>
        <grow-color-picker data-studio-key="secondary" label="辅助色" presets="[]" required></grow-color-picker>
      </grow-grid>
      <p id="studioColorError" role="alert" hidden></p>
    </div>
    <div data-studio-group>
      <h2>字体</h2>
      ${choose(
        'studioFont',
        '字体',
        Object.fromEntries(
          [
            ['sans', '简洁'],
            ['rounded', '圆润'],
            ['serif', '衬线']
          ].map(([v, label]) => [v, `<span lang="en" aria-hidden="true">Aa</span>${label}`])
        ),
        'sans',
        'data-studio-key="font"'
      )}
    </div>
    <div data-studio-group>
      <h2>布局</h2>
      ${slider('radius')}
      ${slider('spacing')}
    </div>
  </div>`
}

function details() {
  return `<div id="studioDetails" data-studio-panel>
    <div data-studio-group>
      <h2>图标</h2>
      <grow-stack row spread id="studioIconSample" aria-hidden="true">
        ${['home', 'compass', 'heart', 'pin', 'spark'].map((name) => icon(name, 24)).join('')}
      </grow-stack>
      ${slider('iconStroke', '线条粗细')}
      <grow-stack gap="8">
        <span>边角</span>
        ${choose('studioCorner', '图标边角', { round: '圆角', bevel: '切角', sharp: '直角' }, 'round', 'data-studio-key="iconCorner"')}
      </grow-stack>
    </div>
    <div data-studio-group>
      <grow-stack row spread gap="8">
        <h2>动效</h2>
        <grow-button id="studioPlay" variant="ghost" size="sm">${icon('play', 14)}试一试</grow-button>
      </grow-stack>
      <figure id="studioCurve">
        <svg role="img" aria-label="弹簧响应曲线" viewBox="0 0 248 74">
          <defs>
            <linearGradient id="studioCurveFill" x1="0" y1="0" x2="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path id="studioGoal" d="M6 20H242" fill="none" stroke="var(--grow-border)" stroke-dasharray="3.5 4" opacity=".7"/>
          <path id="studioShade" fill="url(#studioCurveFill)"/>
          <path id="studioTrace" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>
          <circle id="studioDot" r="4.25" stroke="var(--grow-surface)" stroke-width="1.5" fill="currentColor"/>
        </svg>
        <figcaption id="studioTiming"></figcaption>
      </figure>
      ${slider('elasticity')}
      ${slider('intensity')}
    </div>
    <grow-stack row spread wrap gap="8" id="studioLocal">
      <span>本机方案</span>
      <grow-button id="studioRestore" variant="link" size="sm">恢复已保存</grow-button>
    </grow-stack>
  </div>`
}

function phone() {
  const tabs = Object.entries(navigation)
    .map(
      ([key, [glyph, label]]) => `
    <grow-button variant="ghost" data-trip-page="${key}" aria-pressed="${key === 'explore'}">
      ${icon(glyph, 21)}<span>${label}</span>
    </grow-button>`
    )
    .join('')
  return `<section id="studioStage" aria-label="手机预览">
    <grow-stack row spread gap="8" id="studioPreviewBar">
      <span data-studio-live>实时预览</span>
      ${choose('studioTheme', '预览外观', { light: icon('sun', 16) + ' 浅色', dark: icon('moon', 16) + ' 深色' }, resolvedTheme())}
    </grow-stack>
    <div id="studioDevice">
      <section id="studioScreen" data-grow-theme="${resolvedTheme()}" aria-label="漫游旅行应用">
        <div id="studioStatus" aria-hidden="true"><b>9:41</b><i></i><span>${icon('wifi', 14)}${icon('battery', 18)}</span></div>
        <grow-stack row spread id="tripTop">
          <grow-stack row gap="8">
            <span data-trip-logo>${icon('compass', 22)}</span>
            <strong id="tripHeading">漫游</strong><span lang="en">Roam</span>
          </grow-stack>
          ${toggle('tripNext', 'shuffle', '换一条路线')}
        </grow-stack>
        <div id="tripExplore">
          ${choose('tripSelect', '目的地', Object.fromEntries(Object.entries(trips).map(([id, t]) => [id, t.tab])), 'aurora')}
          <div id="tripHero">
            <img src="./assets/aurora.webp" id="tripArt" alt="" width="960" height="600" draggable="false"/>
            <grow-button id="tripLike" shape="circle" variant="ghost" aria-pressed="false" aria-label="收藏路线">${icon('heart', 21)}</grow-button>
            <div id="tripCaption">
              <h2 id="tripName"></h2>
              <span>${icon('pin', 14)}<span id="tripPlace"></span></span>
            </div>
          </div>
          <grow-card id="tripInfo">
            <grow-stack row spread gap="5">
              <grow-stack row data-trip-date>
                <span>${icon('calendar', 19)}</span>
                <div><b id="tripLength"></b><p id="tripDay"></p></div>
              </grow-stack>
              <grow-switch id="tripWeekend" label="周末" aria-label="周末出发"></grow-switch>
            </grow-stack>
          </grow-card>
          <grow-stack row spread gap="6" id="tripPurchase">
            <div><small>人均预算</small><strong><span>¥</span><span id="tripPrice"></span></strong></div>
            <grow-button id="tripPlan" aria-pressed="false">${icon('plus', 17)}<span>加入行程</span></grow-button>
          </grow-stack>
        </div>
        <div id="tripList" hidden></div>
        <grow-grid columns="3" gap="3" role="group" aria-label="旅行导航" id="tripNav">${tabs}</grow-grid>
        <span id="tripStatus" role="status" data-sr></span>
      </section>
    </div>
  </section>`
}

function dialogs() {
  return `<grow-dialog id="studioImportDialog" heading="导入方案">
    <grow-stack gap="14">
      <grow-file-picker id="studioFile" label="选择 JSON 文件" accept=".json,application/json"></grow-file-picker>
      <grow-textarea id="studioText" rows="7" label="或粘贴方案 JSON" placeholder="在此粘贴从 Grow Studio 导出的 JSON"></grow-textarea>
      <p id="studioImportNote">在本机校验，不上传文件。导入后仍可撤销。</p>
      <p id="studioImportError" role="alert" hidden></p>
    </grow-stack>
    <grow-button slot="footer" id="studioCancelImport" variant="secondary">取消</grow-button>
    <grow-button slot="footer" id="studioApplyImport">应用方案</grow-button>
  </grow-dialog>
  <grow-dialog id="studioExportDialog" heading="导出方案">
    <grow-stack gap="14">
      ${choose('studioFormat', '导出格式', { css: 'CSS', json: 'JSON' }, 'css')}
      <p id="studioExportNote"></p>
      <grow-code id="studioCode" language="CSS"></grow-code>
    </grow-stack>
    <grow-button slot="footer" variant="secondary" id="studioCloseExport">关闭</grow-button>
    <grow-button slot="footer" id="studioDownload">${icon('download', 17)}<span>下载 CSS</span></grow-button>
  </grow-dialog>`
}

export async function studioView() {
  await Promise.all([
    styles(),
    import('./symbols.js'),
    import('./pickers.js'),
    import('./icons/register/undo.js'),
    import('./icons/register/redo.js'),
    import('./icons/register/upload.js'),
    import('./icons/register/battery.js'),
    import('./icons/register/wifi.js'),
    import('./icons/register/shuffle.js')
  ])
  return `<section id="studio" data-pane="preview">
    ${toolbar()}
    <div id="studioWorkspace">${foundation()}${phone()}${details()}</div>
    <grow-stack row spread wrap gap="10" id="studioLinks">
      <grow-button href="#studio-guide" variant="link">查看操作指南 ${icon('arrow', 15)}</grow-button>
      <grow-button href="#blocks" variant="link">在模板中使用已存方案 ${icon('arrow', 15)}</grow-button>
    </grow-stack>
    ${dialogs()}
  </section>`
}

export default studioView

function connectTrips({ $, on, signal, getMotion, media }) {
  const bookmarks = new Set(['tide'])
  const plans = new Set()
  const weekends = new Set()
  const order = Object.keys(trips)
  const priceFormat = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 })
  const pulses = new Map()
  let current = 'aurora',
    view = 'explore'
  const price = motionValue(
    trips[current].price,
    (v) => {
      $('tripPrice').textContent = priceFormat.format(v)
    },
    { signal }
  )

  function kick(node = $('tripArt')) {
    const { amount, tuning } = getMotion()
    if (!amount || media.matches) return
    if (!pulses.has(node)) {
      pulses.set(
        node,
        motionValue(0, (v) => node.style.setProperty('--studio-kick', v), { signal })
      )
    }
    const model = pulses.get(node)
    const impulse = Math.sqrt(tuning.stiffness)
    model.to(0, { ...tuning, velocity: Math.min(impulse * 1.35, Math.max(0, model.velocity) + impulse) })
  }
  function stop() {
    for (const model of pulses.values()) model.finish()
    price.finish()
  }
  const amount = (id) => trips[id].price + (weekends.has(id) ? 220 : 0)
  const day = (id) => (weekends.has(id) ? '周六出发' : '周三出发')
  const updatePrice = (initial) => {
    $('tripDay').textContent = day(current)
    if (initial) price.set(amount(current))
    else price.tween(amount(current), { duration: Math.round(240 * getMotion().amount) })
  }
  function syncMarks() {
    const saved = bookmarks.has(current),
      planned = plans.has(current)
    $('tripLike').setAttribute('aria-pressed', String(saved))
    $('tripLike').querySelector('grow-icon').toggleAttribute('filled', saved)
    $('tripPlan').setAttribute('aria-pressed', String(planned))
    $('tripPlan').querySelector('span').textContent = planned ? '已加入' : '加入行程'
    $('tripPlan').querySelector('grow-icon').name = planned ? 'check' : 'plus'
    $('tripPlan').title = planned ? '再次点击移出行程' : '加入行程'
  }
  function updateTrip(initial = false) {
    const trip = trips[current]
    $('tripArt').src = './assets/' + current + '.webp'
    $('tripName').textContent = trip.name
    $('tripPlace').textContent = trip.place
    $('tripLength').textContent = trip.duration
    $('tripWeekend').checked = weekends.has(current)
    $('tripSelect').value = current
    syncMarks()
    updatePrice(initial)
    if (!initial) kick()
  }
  function openPage(page) {
    view = page
    for (const el of $('tripNav').querySelectorAll('[data-trip-page]')) {
      el.setAttribute('aria-pressed', String(el.dataset.tripPage === page))
    }
    const explore = view === 'explore'
    $('tripExplore').hidden = !explore
    $('tripList').hidden = explore
    $('tripNext').hidden = !explore
    $('tripHeading').textContent = explore ? '漫游' : navigation[view][1]
    if (explore) {
      updateTrip()
      return
    }
    const items = [...(view === 'saved' ? bookmarks : plans)]
    $('tripList').innerHTML = items.length
      ? items
          .map((id) => {
            const trip = trips[id]
            return `<grow-button variant="ghost" data-trip-entry="${id}">
        <img src="./assets/${id}.webp" alt="" width="64" height="58"/>
        <span><b>${trip.name}</b><small>${trip.duration} · ${day(id)}</small></span>${icon('chevron', 16)}
      </grow-button>`
          })
          .join('')
      : `<grow-stack center data-trip-empty>
        ${icon(navigation[page][0], 30, 'duotone')}
        <p>${page === 'saved' ? '还没有收藏路线' : '还没有安排出行'}</p>
        <grow-button size="sm" variant="secondary" data-return-trips>去发现</grow-button>
      </grow-stack>`
    kick($('tripList'))
  }
  on('tripNav', 'click', (event) => {
    const item = event.target.closest('[data-trip-page]')
    if (item) openPage(item.dataset.tripPage)
  })
  on('tripList', 'click', (event) => {
    const item = event.target.closest('[data-trip-entry],[data-return-trips]')
    if (!item) return
    current = item.dataset.tripEntry || current
    openPage('explore')
    $('tripSelect').focus({ preventScroll: true })
  })
  on('tripSelect', 'change', () => {
    current = $('tripSelect').value
    updateTrip()
  })
  on('tripNext', 'click', () => {
    current = order[(order.indexOf(current) + 1) % order.length]
    updateTrip()
    $('tripStatus').textContent = trips[current].name
  })
  function flip(set) {
    if (set.has(current)) set.delete(current)
    else set.add(current)
    syncMarks()
    return set.has(current)
  }
  on('tripLike', 'click', () => {
    const saved = flip(bookmarks)
    $('tripStatus').textContent = (saved ? '已收藏' : '已取消收藏') + trips[current].name
    kick($('tripLike'))
  })
  on('tripPlan', 'click', () => {
    const planned = flip(plans)
    $('tripStatus').textContent = trips[current].name + (planned ? '已加入行程' : '已移出行程')
    kick($('tripPlan'))
  })
  on('tripWeekend', 'change', () => {
    flip(weekends)
    updatePrice()
    $('tripStatus').textContent = day(current) + '，人均预算 ' + amount(current) + ' 元'
  })
  updateTrip(true)
  return {
    stop,
    play: () => kick($(view === 'explore' ? 'tripArt' : 'tripList'))
  }
}

function graph({ $, media, signal, getMotion, preview }) {
  const dot = $('studioDot')
  let frame = 0
  const x = (t) => 6 + 236 * t
  const y = (v) => 68 - 48 * v
  function mark(t, v) {
    dot.setAttribute('cx', x(t))
    dot.setAttribute('cy', y(v))
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    mark(1, 1)
  }
  function update() {
    stop()
    const { points, duration } = getMotion()
    const d = points
      .map((p, i) => (i ? 'L' : 'M') + x(i / (points.length - 1)).toFixed(2) + ' ' + y(p).toFixed(2))
      .join('')
    $('studioTrace').setAttribute('d', d)
    $('studioShade').setAttribute('d', d + 'V68H6Z')
    const summary = media.matches
      ? '已开启减少动态'
      : duration
        ? duration + ' ms · 过冲 ' + ((Math.max(...points) - 1) * 100).toFixed(1) + '%'
        : '即时切换'
    $('studioTiming').textContent = summary
    $('studioPlay').disabled = !duration || media.matches
    if (media.matches || !duration) preview.stop()
  }
  function play() {
    stop()
    const { curve, duration } = getMotion()
    if (media.matches || !duration || document.hidden) return
    preview.play()
    const start = performance.now()
    function step(now) {
      const ms = Math.max(0, now - start)
      if (ms >= duration || document.hidden || media.matches) return stop()
      mark(ms / duration, curve.at(ms).value)
      frame = requestAnimationFrame(step)
    }
    step(start)
  }
  signal.addEventListener('abort', stop, { once: true })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stop()
    },
    { signal }
  )
  media.addEventListener('change', update, { signal })
  return { update, play }
}

function exchanges({ $, on, signal, getCurrent, apply }) {
  const file = $('studioFile'),
    text = $('studioText'),
    load = $('studioImportDialog'),
    output = $('studioExportDialog')
  const confirm = $('studioApplyImport')
  let pending = 0,
    url,
    fromFile
  function warning(message = '') {
    $('studioImportError').hidden = !message
    $('studioImportError').textContent = message
  }
  on('studioImport', 'click', async () => {
    const open = $('studioImport')
    if (load.open || open.loading) return
    open.loading = true
    try {
      if (!customElements.get('grow-file-picker') || !customElements.get('grow-textarea'))
        await import('./forms.js')
      if (signal.aborted) return
      file.clear()
      text.value = ''
      fromFile = undefined
      confirm.disabled = false
      warning()
      load.showModal()
    } catch {
      if (!signal.aborted) notify('暂时无法打开导入工具，请稍后再试。', { tone: 'error' })
    } finally {
      open.loading = false
    }
  })
  on('studioCancelImport', 'click', () => load.close())
  on('studioImportDialog', 'close', () => {
    pending++
  })
  on('studioText', 'input', () => {
    pending++
    fromFile = undefined
    confirm.disabled = false
    warning()
  })
  on('studioFile', 'change', async () => {
    const revision = ++pending
    const input = file.files[0]
    confirm.disabled = false
    warning()
    if (fromFile === text.value) text.value = ''
    fromFile = undefined
    if (!input) return
    confirm.disabled = true
    if (input.size > 16384) return warning('仅支持 16 KB 以内的方案文件。')
    if (!input.name.toLowerCase().endsWith('.json') && input.type !== 'application/json')
      return warning('请选择 JSON 文件。')
    try {
      const content = await input.text()
      if (signal.aborted || revision !== pending || !load.open) return
      text.value = fromFile = content
      parseStudioScheme(content)
      confirm.disabled = false
    } catch (error) {
      if (revision === pending && !signal.aborted)
        warning(error instanceof Error ? error.message : '文件读取失败。')
    }
  })
  on('studioApplyImport', 'click', () => {
    try {
      apply(parseStudioScheme(text.value))
      load.close()
    } catch (error) {
      warning(error.message)
      text.focus({ preventScroll: true })
    }
  })

  function release() {
    if (url) URL.revokeObjectURL(url)
    url = undefined
  }
  function prepare() {
    release()
    const css = $('studioFormat').value !== 'json'
    const lang = css ? 'CSS' : 'JSON'
    const content = css ? studioCSS(getCurrent()).trimEnd() : JSON.stringify(getCurrent(), null, 2)
    $('studioCode').setAttribute('language', lang)
    $('studioCode').code = content
    $('studioExportNote').textContent = css
      ? '加载 grow-ui 的 tokens.css 后，给应用容器添加 data-grow-studio。'
      : '包含全部设计参数，可在 Grow Studio 导入并继续编辑。'
    url = URL.createObjectURL(
      new Blob([content], { type: css ? 'text/css;charset=utf-8' : 'application/json;charset=utf-8' })
    )
    const download = $('studioDownload')
    download.setAttribute('href', url)
    download.setAttribute('download', 'grow-studio.' + lang.toLowerCase())
    download.querySelector('span').textContent = '下载 ' + lang
  }
  on('studioExport', 'click', () => {
    prepare()
    output.showModal()
  })
  on('studioFormat', 'change', prepare)
  on('studioCloseExport', 'click', () => output.close())
  on('studioExportDialog', 'close', release)
  signal.addEventListener('abort', release, { once: true })
}

export function connectStudio(main, signal) {
  const root = main.querySelector('#studio')
  if (signal.aborted || !root) return
  const $ = (id) => root.querySelector('#' + id)
  const on = (id, type, handler) => $(id).addEventListener(type, handler, { signal })
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const preview = $('studioScreen'),
    stage = $('studioStage')
  const fields = Object.fromEntries(
    tuneKeys.map((key) => [key, root.querySelector('[data-studio-key="' + key + '"]')])
  )
  const past = [],
    future = []
  let saved = readStudioScheme()
  let current = saved ?? studioDefaults
  let lastEdit = '',
    lastTime = 0,
    release
  let plan = studioMotion(current)
  const context = { $, on, media, signal, getMotion: () => plan }
  const tripsController = connectTrips(context)
  const animation = graph({ ...context, preview: tripsController })

  function historyState() {
    const clean = exact(current, saved)
    const status = clean ? '已保存' : !saved && exact(current, studioDefaults) ? '默认方案' : '未保存'
    if ($('studioDirty').textContent !== status) $('studioDirty').textContent = status
    $('studioDirty').toggleAttribute('data-clean', clean)
    $('studioDirty').title = $('studioDirty').textContent
    $('studioSave').disabled = clean
    $('studioUndo').disabled = !past.length
    $('studioRedo').disabled = !future.length
    $('studioReset').disabled = exact(current, studioDefaults)
    $('studioRestore').disabled = clean || !saved
  }
  const colorWarning = (message) => {
    $('studioColorError').textContent = message
    $('studioColorError').hidden = !message
  }
  function accent() {
    const value = preview.style.getPropertyValue('--grow-' + resolvedTheme() + '-active')
    root.style.setProperty('--studio-ink', value)
  }
  function render(source) {
    const cleanup = applyStudioScheme(preview, current)
    release?.()
    release = cleanup
    plan = studioMotion(current)
    accent()
    stage.style.setProperty('--studio-halo', current.primary)
    stage.style.setProperty('--studio-secondary', current.secondary)
    for (const key of strokeKeys) {
      const prop = '--grow-icon-' + key
      $('studioIconSample').style.setProperty(prop, preview.style.getPropertyValue(prop))
    }
    for (const key of tuneKeys) {
      const el = fields[key]
      if (el !== source && String(el.value).toLowerCase() !== String(current[key])) el.value = current[key]
    }
    const chosen = palettePresets.find(
      (item) => current.primary === item.primary && current.secondary === item.secondary
    )
    $('studioPaletteName').textContent = chosen?.name ?? '自定'
    for (const el of root.querySelectorAll('[data-studio-palette]'))
      el.setAttribute('aria-pressed', String(el.dataset.studioPalette === chosen?.id))
    colorWarning('')
    historyState()
    animation.update()
  }
  function apply(next, source = null, batch = '') {
    const checked = validateStudioScheme(next)
    if (exact(current, checked)) {
      if (!source) render()
      return
    }
    const now = performance.now()
    if (!batch || batch !== lastEdit || now - lastTime > 850) {
      past.push(current)
      if (past.length > 64) past.shift()
    }
    lastEdit = batch
    lastTime = now
    future.length = 0
    current = checked
    render(source)
  }
  function travel(from, to) {
    if (!from.length) return
    lastEdit = ''
    to.push(current)
    current = from.pop()
    render()
  }
  for (const [key, field] of Object.entries(fields)) {
    const color = key === 'primary' || key === 'secondary'
    const numeric = Object.hasOwn(studioRanges, key)
    const grouped = color || numeric
    function edit() {
      const value = numeric ? field.valueAsNumber : field.value
      if (color && !value) return
      try {
        apply({ ...current, [key]: value }, field, grouped ? key : '')
      } catch (error) {
        colorWarning(error.message)
      }
    }
    if (grouped) field.addEventListener('input', edit, { signal })
    field.addEventListener(
      'change',
      () => {
        edit()
        lastEdit = ''
        if (color && field.value.toLowerCase() !== current[key]) {
          field.value = current[key]
          colorWarning('颜色无效，已恢复上次的色值。')
        }
        if (key === 'intensity' || key === 'elasticity') animation.play()
      },
      { signal }
    )
  }
  on('studioPresets', 'click', (e) => {
    const match = e.target.closest('[data-studio-palette]')?.dataset.studioPalette
    const preset = palettePresets.find((item) => item.id === match)
    if (preset) apply({ ...current, primary: preset.primary, secondary: preset.secondary })
  })
  on('studioPlay', 'click', animation.play)
  on('studioUndo', 'click', () => travel(past, future))
  on('studioRedo', 'click', () => travel(future, past))
  on('studioReset', 'click', () => apply(studioDefaults))
  on('studioRestore', 'click', () => {
    if (saved) apply(saved)
  })
  on('studioSave', 'click', () => {
    try {
      saved = saveStudioScheme(current)
      lastEdit = ''
      historyState()
      notify('方案已保存在本机。', { tone: 'success' })
    } catch {
      notify('浏览器无法保存，当前编辑已保留，可导出 JSON。', { tone: 'error' })
    }
  })
  on('studioTheme', 'change', () => {
    preview.dataset.growTheme = $('studioTheme').value
  })
  on('studioPane', 'change', () => {
    root.dataset.pane = $('studioPane').value
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
  root.addEventListener(
    'keydown',
    (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.isComposing || event.defaultPrevented)
        return
      if ($('studioImportDialog').open || $('studioExportDialog').open) return
      if (
        event
          .composedPath()
          .some(
            (el) =>
              el.isContentEditable ||
              el.localName === 'textarea' ||
              (el.localName === 'input' && !['range', 'checkbox'].includes(el.type))
          )
      )
        return
      const key = event.key.toLowerCase()
      if (!['z', 'y'].includes(key)) return
      event.preventDefault()
      if (key === 'y' || event.shiftKey) travel(future, past)
      else travel(past, future)
    },
    { signal }
  )
  window.addEventListener('grow-theme-change', accent, { signal })
  window.addEventListener(
    'storage',
    () => {
      saved = readStudioScheme()
      historyState()
    },
    { signal }
  )
  signal.addEventListener('abort', () => release?.(), { once: true })
  exchanges({ $, on, signal, getCurrent: () => current, apply })
  render()
}
