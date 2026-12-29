import { getTheme, resolvedTheme, notify } from './grow-ui.js'
import {
  applyPalette,
  createPalette,
  checkPalette,
  contrastRatio,
  palettePresets,
  paletteKeys,
  paletteCSS,
  normalizeColor
} from './colors.js'
import { icon, link } from './catalog.js'

const storage = 'grow-ui:palette:v1'
const seedNames = {
  primary: '主色',
  secondary: '辅助色',
  neutral: '中性色',
  success: '成功',
  warning: '警告',
  danger: '错误',
  info: '信息'
}
const roles = {
  accent: '主色',
  'on-accent': '主色文字',
  secondary: '辅助色',
  'on-secondary': '辅助色文字',
  active: '选中',
  focus: '焦点',
  'secondary-active': '辅助强调',
  glow: '光晕',
  canvas: '页面背景',
  surface: '卡片背景',
  soft: '浅层底色',
  fg: '正文',
  muted: '次要文字',
  line: '分隔线',
  border: '控件边框',
  success: '成功',
  warning: '警告',
  danger: '错误',
  info: '信息'
}
const defaults = { neutral: '#627680', success: '#188652', warning: '#b26b00', danger: '#cb2547' }
const find = (id) => palettePresets.find((p) => p.id === id)
const empty = () => ({ active: palettePresets[0].id, profiles: {} })
let model = empty(),
  colors,
  changeMode,
  lastEntry,
  storageWarn = false
let history = []
const current = () => model.profiles[model.active] || {}
const selected = () => find(model.active)
function toPalette(preset, profile = {}) {
  const spec = { primary: profile.primary ?? preset.primary }
  // Until the user provides a primary seed, show the preset's original pairing.
  if (!profile.primary) spec.secondary = preset.secondary
  for (const key of Object.keys(seedNames)) if (profile[key]) spec[key] = profile[key]
  for (const mode of ['light', 'dark']) if (profile[mode]) spec[mode] = profile[mode]
  return createPalette(spec)
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(storage))
    if (!find(data?.active)) return empty()
    const result = empty()
    result.active = data.active
    for (const preset of palettePresets) {
      const val = data.profiles?.[preset.id]
      if (!val) continue
      const spec = {}
      for (const k of Object.keys(seedNames)) if (val[k]) spec[k] = normalizeColor(val[k])
      for (const m of ['light', 'dark'])
        for (const k of paletteKeys) if (val[m]?.[k]) (spec[m] ??= {})[k] = normalizeColor(val[m][k])
      if (!checkPalette(toPalette(preset, spec)).length) result.profiles[preset.id] = spec
    }
    return result
  } catch {
    return empty()
  }
}
function apply(save = false) {
  colors = toPalette(selected(), current())
  applyPalette(colors)
  if (save)
    try {
      localStorage.setItem(storage, JSON.stringify({ ...model, colors }))
      storageWarn = false
    } catch {
      storageWarn = true
    }
}
// The untouched palette is already in every standalone template.
export function sitePaletteCSS() {
  return model.active === palettePresets[0].id && !Object.keys(current()).length ? '' : paletteCSS(colors)
}
const surfaces = () => [...document.querySelectorAll('[data-theme-editor]')]
const fieldValue = (key) =>
  current()[key] ??
  (key === 'primary'
    ? selected().primary
    : key === 'secondary'
      ? colors.light.secondary
      : key === 'info'
        ? colors.light.secondary
        : defaults[key])
const activeName = () => selected().name + (Object.keys(current()).length ? ' · 已调整' : '')
function feedback(editor, message) {
  const note = editor.querySelector('[data-palette-alert]')
  note.textContent = message
  note.hidden = !message
}
function commit(candidate, editor, batch, source) {
  const spec = candidate.profiles[candidate.active]
  const next = toPalette(find(candidate.active), spec)
  const issue = checkPalette(next)[0]
  if (issue) {
    feedback(
      editor,
      `${issue.mode === 'dark' ? '深' : '浅'}色下，${roles[issue.foreground]}与${roles[issue.background]}对比度为 ${issue.ratio.toFixed(2)}∶1，至少需要 ${issue.minimum}∶1。已保留上次有效配色。`
    )
    source?.setAttribute('data-invalid', '')
    return
  }
  if (!lastEntry || batch !== lastEntry.batch || Date.now() - lastEntry.time > 800 || !batch) {
    history.push(model)
    if (history.length > 30) history.shift()
  }
  lastEntry = { batch, time: Date.now() }
  model = candidate
  apply(true)
  sync(source)
}
function update(editor, key, value, source) {
  const proposed = structuredClone(model)
  const spec = (proposed.profiles[model.active] ??= {})
  if (key === 'role') {
    const [mode, role] = editor.dataset.editing.split('.')
    if (value) (spec[mode] ??= {})[role] = value
    else if (spec[mode]) {
      delete spec[mode][role]
      if (!Object.keys(spec[mode]).length) delete spec[mode]
    }
    key = mode + '.' + role
  } else {
    if (value) spec[key] = value
    else delete spec[key]
    for (const m of ['light', 'dark']) {
      if (!spec[m]) continue
      const role = key === 'primary' ? 'accent' : key
      delete spec[m][role]
      if (key === 'primary' || key === 'secondary') delete spec[m]['on-' + role]
      if (!Object.keys(spec[m]).length) delete spec[m]
    }
  }
  commit(proposed, editor, key, source)
}
function picker(key, name = seedNames[key]) {
  return `<grow-color-picker data-color-key="${key}" presets="[]" label="${name}" value="#ffffff" required></grow-color-picker>`
}
function segmented(key, label, items, initial) {
  return `<grow-segmented data-${key} label="${label}" value="${initial}">${items.map(([id, name]) => `<grow-option value="${id}">${name}</grow-option>`).join('')}</grow-segmented>`
}
function controls(quick) {
  return `<grow-stack gap="18" data-theme-editor="${quick ? 'quick' : 'full'}">
  <grow-stack row spread>
   <h2>${quick ? '外观与配色' : '主题设置'}</h2>
   ${quick ? `<grow-button data-dismiss shape="circle" size="sm" variant="ghost" aria-label="关闭配色面板">${icon('close', 17)}</grow-button>` : `<grow-badge dot tone="accent" data-active-palette></grow-badge>`}
  </grow-stack>
  ${segmented(
    'appearance',
    '明暗外观',
    [
      ['system', '跟随系统'],
      ['light', '浅色'],
      ['dark', '深色']
    ],
    getTheme()
  )}
  <grow-stack gap="10">
    <h3>预设主题</h3>
    <grow-grid columns="3" gap="8" role="group" aria-label="预设主题" data-color-choices>
    ${palettePresets
      .map(
        (p) => `<grow-button data-preset="${p.id}" variant="ghost" aria-pressed="false">
      <span data-duo aria-hidden="true"></span><span>${p.name}</span></grow-button>`
      )
      .join('')}
    </grow-grid>
  </grow-stack>
  <grow-stack gap="10" data-brand-fields>
   <grow-stack row spread wrap gap="8">
    <h3>品牌色</h3>
    <grow-switch data-auto-color checked>自动搭配</grow-switch>
   </grow-stack>
   <grow-grid columns="2" gap="10">${picker('primary')}${picker('secondary')}</grow-grid>
   <grow-button variant="soft" data-generate block>${icon('spark', 16, 'duotone animated')} 从主色生成整套配色</grow-button>
  </grow-stack>
  ${
    quick
      ? ''
      : `<grow-stack gap="10">
    <grow-button variant="link" data-advanced aria-expanded="false">更多颜色 ${icon('down', 15)}</grow-button>
    <grow-grid columns="2" gap="10" data-extra-colors hidden>
      ${['neutral', 'success', 'warning', 'danger', 'info'].map((k) => picker(k)).join('')}
    </grow-grid>
  </grow-stack>`
  }
  <p data-palette-alert role="status" hidden></p>
  <grow-stack row spread wrap gap="8" data-palette-foot>
    <grow-stack row gap="4">
      <grow-button data-undo variant="ghost" size="sm">撤销</grow-button>
      <grow-button data-reset-preset variant="ghost" size="sm">重置当前</grow-button>
    </grow-stack>
    ${quick ? link('themes', '全部变量 ' + icon('arrow', 15), 'data-more-colors') : '<small data-persistence></small>'}
  </grow-stack>
 </grow-stack>`
}
function preview(mode) {
  const dark = mode === 'dark'
  return `<grow-card data-preview-palette data-grow-theme="${mode}" pad="20">
  <grow-stack gap="16">
    <grow-stack row spread>
      <grow-stack row gap="7">${icon(dark ? 'moon' : 'sun', 18, 'duotone')}<b>${dark ? '深色' : '浅色'}预览</b></grow-stack>
      <grow-badge tone="secondary" dot>专注计划</grow-badge>
    </grow-stack>
    <grow-stack center gap="6" data-minute-panel>
      <grow-stack row center gap="6"><strong data-minutes>25</strong><span>分钟</span></grow-stack>
      <small>单次专注时长</small>
    </grow-stack>
    <grow-slider value="25" min="5" max="90" step="5" aria-label="${dark ? '深色' : '浅色'}预览的专注时长"></grow-slider>
    <grow-switch checked data-notice>结束时提醒</grow-switch>
    <grow-grid columns="2" gap="9">
      <grow-button data-min-decrease variant="accent-secondary">减少 5 分钟</grow-button>
      <grow-button data-min-add>增加 5 分钟</grow-button>
    </grow-grid>
  </grow-stack>
 </grow-card>`
}
export async function editorPage() {
  await import('./pickers.js')
  return `<section data-page id="themes">
  <grow-stack row spread wrap gap="10" data-theme-title>
    <h1>主题配色</h1>
    ${link('colors', '在项目中使用 ' + icon('arrow', 15))}
  </grow-stack>
  <div data-theme-layout>
    <grow-card data-theme-left pad="22">${controls(false)}</grow-card>
    <grow-stack gap="24" data-theme-main>
      <grow-grid columns="2" gap="16" data-theme-pair>${preview('light')}${preview('dark')}</grow-grid>
      <grow-card id="variables" pad="22">
        <grow-stack gap="16">
          <grow-stack row spread wrap gap="8">
            <h2>颜色变量</h2>
            ${segmented(
              'tone-select',
              '要调整的色板',
              [
                ['light', '浅色'],
                ['dark', '深色']
              ],
              resolvedTheme()
            )}
          </grow-stack>
          <div data-color-swatches role="group" aria-label="选择微调变量">
            ${Object.entries(roles)
              .map(
                ([key, name]) =>
                  `<grow-button data-role="${key}" title="${name}" aria-label="${name}" variant="ghost"><span aria-hidden="true"></span></grow-button>`
              )
              .join('')}
          </div>
          <grow-stack row spread wrap gap="14" data-current-color>
             <grow-stack gap="3"><b data-role-name></b><code data-var-name></code></grow-stack>
             <grow-stack row gap="5" wrap>${picker('role', '变量值')}
              <grow-button size="sm" data-inherit variant="ghost">恢复自动</grow-button>
             </grow-stack>
          </grow-stack>
          <p role="status" data-fine-alert hidden></p>
          <grow-stack row wrap gap="12" data-contrast><span>主按钮对比度 <b data-primary-check></b></span><span>正文对比度 <b data-body-check></b></span></grow-stack>
        </grow-stack>
      </grow-card>
      <grow-stack gap="12">
        <grow-stack row spread wrap gap="10" data-export-header>
           <h2>导出主题</h2>
           ${segmented(
             'format',
             '主题格式',
             [
               ['css', 'CSS'],
               ['js', 'JS'],
               ['json', 'JSON']
             ],
             'css'
           )}
        </grow-stack>
        <grow-code data-palette-code language="CSS"></grow-code>
        <grow-stack row wrap spread gap="12" data-export-footer>
          <span>同时包含浅色与深色</span>
          <grow-button data-download size="sm" variant="secondary" download>${icon('download', 15)} 下载文件</grow-button>
        </grow-stack>
      </grow-stack>
    </grow-stack>
  </div>
 </section>`
}
function renderExport(panel) {
  if (!panel) return
  const kind = panel.querySelector('[data-format]').value
  const snippet =
    kind === 'css'
      ? paletteCSS(colors)
      : kind === 'json'
        ? JSON.stringify(colors, null, 2)
        : "import { applyPalette } from 'grow-ui/colors'\n\napplyPalette(" +
          JSON.stringify(
            {
              primary: selected().primary,
              ...(!current().primary ? { secondary: selected().secondary } : {}),
              ...current()
            },
            null,
            2
          ) +
          ')'
  const code = panel.querySelector('[data-palette-code]')
  code.setAttribute('language', kind.toUpperCase())
  code.code = snippet
  const download = panel.querySelector('[data-download]')
  if (download.hrefBlob) URL.revokeObjectURL(download.hrefBlob)
  const mime = { js: 'text/javascript', css: 'text/css', json: 'application/json' }
  download.hrefBlob = URL.createObjectURL(new Blob([snippet + '\n'], { type: mime[kind] + ';charset=utf-8' }))
  download.setAttribute('href', download.hrefBlob)
  download.setAttribute('download', 'grow-' + model.active + '.' + kind)
}
function fineTune(panel, ignore) {
  if (!panel) return
  const editor = panel.querySelector('[data-theme-editor]')
  const mode = panel.querySelector('[data-tone-select]').value
  const key = editor.dataset.editing?.split('.')[1] || 'accent'
  editor.dataset.editing = mode + '.' + key
  const tonal = colors[mode]
  panel.querySelector('[data-role-name]').textContent = roles[key]
  panel.querySelector('[data-var-name]').textContent = '--grow-' + key
  panel.querySelectorAll('[data-role]').forEach((button) => {
    const role = button.dataset.role
    button.setAttribute('aria-pressed', String(role === key))
    button.style.setProperty('--swatch', tonal[role])
    button.title = roles[role] + ' · ' + tonal[role].toUpperCase()
  })
  const picker = panel.querySelector('[data-color-key=role]')
  if (picker !== ignore) {
    picker.value = tonal[key]
    picker.removeAttribute('data-invalid')
  }
  panel.querySelector('[data-inherit]').disabled = !current()[mode]?.[key]
  panel.querySelector('[data-primary-check]').textContent =
    contrastRatio(tonal.accent, tonal['on-accent']).toFixed(2) + '∶1'
  panel.querySelector('[data-body-check]').textContent =
    contrastRatio(tonal.canvas, tonal.fg).toFixed(2) + '∶1'
  panel.querySelector('[data-fine-alert]').hidden = true
}
function sync(ignore) {
  for (const editor of surfaces()) {
    feedback(editor, storageWarn ? '浏览器未允许保存，仅在本页生效。' : '')
    editor.querySelector('[data-appearance]').value = getTheme()
    const header = editor.querySelector('[data-active-palette]')
    if (header) header.textContent = activeName()
    for (const button of editor.querySelectorAll('[data-preset]')) {
      const id = button.dataset.preset
      const base = find(id),
        profile = model.profiles[id] || {}
      const tone = toPalette(base, profile)[resolvedTheme()]
      button.style.setProperty('--a', tone.accent)
      button.style.setProperty('--b', tone.secondary)
      button.toggleAttribute('data-edited', Object.keys(profile).length > 0)
      button.setAttribute('aria-pressed', String(model.active === id))
    }
    editor.querySelector('[data-auto-color]').checked = !current().secondary
    for (const el of editor.querySelectorAll('[data-color-key]')) {
      el.removeAttribute('data-invalid')
      if (el !== ignore) el.value = fieldValue(el.dataset.colorKey)
    }
    editor.querySelector('[data-undo]').disabled = !history.length
    editor.querySelector('[data-reset-preset]').disabled = !Object.keys(current()).length
    const status = editor.querySelector('[data-persistence]')
    if (status) status.textContent = storageWarn ? '仅本页有效' : '自动保存到本机'
  }
  const panel = document.getElementById('themes')
  if (panel) {
    fineTune(panel, ignore)
    renderExport(panel)
  }
}
function connectControls(editor) {
  const q = (s) => editor.querySelector(s)
  q('[data-appearance]').onchange = (e) => changeMode(e.target.value, e)
  for (const button of editor.querySelectorAll('[data-preset]')) {
    button.onclick = () => {
      if (model.active !== button.dataset.preset) commit({ ...model, active: button.dataset.preset }, editor)
      else sync()
    }
  }
  function bindPicker(field) {
    const k = field.dataset.colorKey
    const applyField = () => {
      if (field.value) {
        const value = normalizeColor(field.value)
        const previous =
          k === 'role'
            ? colors[editor.dataset.editing.split('.')[0]][editor.dataset.editing.split('.')[1]]
            : fieldValue(k)
        if (value !== previous) update(editor, k, value, field)
      }
      const alert = document.querySelector('[data-fine-alert]')
      if (k === 'role' && alert) {
        alert.hidden = !field.hasAttribute('data-invalid')
        alert.textContent = alert.hidden ? '' : q('[data-palette-alert]').textContent
      }
    }
    field.addEventListener('input', applyField)
    field.addEventListener('change', applyField)
    field.addEventListener('focusout', () =>
      queueMicrotask(() => {
        if (!field.isConnected || field.matches(':focus-within')) return
        if (field.hasAttribute('data-invalid') || !field.value) {
          if (k === 'role') fineTune(editor.closest('#themes'))
          else field.value = fieldValue(k)
          field.removeAttribute('data-invalid')
        }
        lastEntry = null
      })
    )
  }
  for (const field of editor.querySelectorAll('[data-color-key]')) bindPicker(field)
  const rolePicker = editor.closest('#themes')?.querySelector('[data-color-key=role]')
  if (rolePicker) bindPicker(rolePicker)
  q('[data-auto-color]').onchange = (e) =>
    update(editor, 'secondary', e.target.checked ? null : fieldValue('secondary'))
  q('[data-generate]').onclick = () => {
    const proposed = structuredClone(model)
    proposed.profiles[model.active] = { primary: fieldValue('primary') }
    if (JSON.stringify(proposed) !== JSON.stringify(model)) commit(proposed, editor)
    notify('已根据主色生成浅色和深色配色', { tone: 'success' })
  }
  q('[data-undo]').onclick = () => {
    if (!history.length) return
    lastEntry = null
    model = history.pop()
    apply(true)
    sync()
  }
  q('[data-reset-preset]').onclick = () => {
    const proposed = structuredClone(model)
    delete proposed.profiles[model.active]
    commit(proposed, editor)
  }
  const advanced = q('[data-advanced]')
  if (advanced)
    advanced.onclick = () => {
      const more = q('[data-extra-colors]')
      more.hidden = !more.hidden
      advanced.setAttribute('aria-expanded', String(!more.hidden))
    }
}
export function connectEditor(main, signal) {
  const editor = main.querySelector('[data-theme-editor]')
  connectControls(editor)
  const panel = main.querySelector('#themes')
  const q = (s) => panel.querySelector(s)
  q('[data-tone-select]').onchange = () => fineTune(panel)
  q('[data-inherit]').onclick = () => update(editor, 'role', null)
  q('[data-format]').onchange = () => renderExport(panel)
  for (const button of panel.querySelectorAll('[data-role]')) {
    button.onclick = () => {
      editor.dataset.editing = q('[data-tone-select]').value + '.' + button.dataset.role
      fineTune(panel)
    }
  }
  const adjust = (n) => {
    for (const preview of panel.querySelectorAll('[data-preview-palette]')) {
      preview.querySelector('grow-slider').valueAsNumber = n
      preview.querySelector('[data-minutes]').textContent = n
      preview.querySelector('[data-min-add]').disabled = n >= 90
      preview.querySelector('[data-min-decrease]').disabled = n <= 5
    }
  }
  panel.querySelectorAll('[data-preview-palette]').forEach((preview) => {
    const slider = preview.querySelector('grow-slider')
    slider.oninput = () => adjust(slider.valueAsNumber)
    preview.querySelector('[data-min-decrease]').onclick = () => adjust(Math.max(5, slider.valueAsNumber - 5))
    preview.querySelector('[data-min-add]').onclick = () => adjust(Math.min(90, slider.valueAsNumber + 5))
    preview.querySelector('[data-notice]').onchange = (e) =>
      panel.querySelectorAll('[data-notice]').forEach((el) => {
        el.checked = e.target.checked
      })
  })
  adjust(25)
  sync()
  signal.addEventListener(
    'abort',
    () => {
      const url = q('[data-download]')?.hrefBlob
      if (url) URL.revokeObjectURL(url)
    },
    { once: true }
  )
}

export function setupPalettes(modeHandler) {
  changeMode = modeHandler
  model = load()
  apply()
  document.getElementById('grow-initial-colors')?.remove()
  const panel = document.getElementById('colorsPanel')
  const toggle = document.getElementById('paletteToggle')
  let generation = 0
  function close(restore) {
    generation++
    toggle.setAttribute('aria-expanded', 'false')
    if (panel.hidden) return
    panel.hidden = true
    panel.replaceChildren()
    if (restore) toggle.focus({ preventScroll: true })
  }
  toggle.onclick = async () => {
    if (!panel.hidden || toggle.getAttribute('aria-expanded') === 'true') return close(true)
    const id = ++generation
    toggle.setAttribute('aria-expanded', 'true')
    try {
      await import('./pickers.js')
    } catch {
      if (generation === id) {
        close(true)
        location.hash = 'themes'
      }
      return
    }
    if (generation !== id) return
    panel.innerHTML = controls(true)
    panel.hidden = false
    const editor = panel.querySelector('[data-theme-editor]')
    connectControls(editor)
    sync()
    panel.querySelector('[data-dismiss]').onclick = () => close(true)
    panel.querySelector('[data-more-colors]').onclick = () => close(false)
    panel.querySelector('[data-dismiss]').focus({ preventScroll: true })
  }
  const exit = (e) => {
    if (!e.composedPath().includes(toggle) && !e.composedPath().includes(panel)) close(false)
  }
  document.addEventListener('pointerdown', exit, true)
  document.addEventListener('focusin', exit, true)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden && !e.defaultPrevented) {
      e.preventDefault()
      close(true)
    }
  })
  window.addEventListener('hashchange', () => close(false))
  window.addEventListener('grow-theme-change', () => sync())
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => sync())
  window.addEventListener('storage', (event) => {
    if (event.key === storage || event.key === null) {
      model = load()
      history = []
      lastEntry = null
      apply()
      sync()
    }
  })
}
