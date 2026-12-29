import { svg, checkmark } from '../icons/internal.js'
import { down, chevron, close } from '../icons/paths/core.js'
import { define, mount, emit, bindLanguage, message as msg } from './core.js'
import { bounds, clamp, basePlacement, floatingCSS, inAimTriangle, watchLayer } from './anchor.js'

const css =
  floatingCSS +
  `
  :host{display:block;max-width:100%;min-width:0;font-size:14px;line-height:1.5;color:var(--grow-fg)}
  :host([data-menu]){display:inline-block}
  [part=label]{display:block;font-size:14px;margin-bottom:7px;font-weight:550}
  [part=frame]{display:flex;align-items:center;border:1px solid var(--grow-border);border-radius:var(--grow-radius-control);
    min-height:46px;position:relative;background:var(--grow-surface);
    transition:border-color .16s,box-shadow .16s}
  :host([open]) [part=frame]{border-color:var(--grow-focus)}
  [part=trigger]:focus-visible,[part=clear]:focus-visible{outline-offset:-2px;border-radius:var(--grow-radius-control)}
  button{padding:0;appearance:none;border:0;color:inherit;background:none;cursor:pointer;
    min-height:40px;font-weight:500;touch-action:manipulation;border-radius:10px;user-select:none}
  button:disabled{opacity:.45;cursor:not-allowed}
  [part=trigger]{display:flex;flex:1;align-items:center;min-width:0;padding:0 14px;gap:10px;min-height:44px;text-align:start}
  [part=trigger] span{min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  [part=trigger] span:empty{display:none}
  [part=trigger] slot{pointer-events:none}
  button svg{flex:none}
  [part=trigger] svg{color:var(--grow-muted);transition:transform .18s var(--grow-ease)}
  :host([open]) [part=trigger] svg{transform:rotate(180deg)}
  [part=clear]{display:grid;place-items:center;min-width:40px;color:var(--grow-muted);font-size:19px}
  [part=clear]:hover{color:var(--grow-fg)}
  [data-placeholder],[part=empty]{color:var(--grow-muted)}
  [part=empty]{font-size:13px;text-align:center;padding:14px 6px;overflow-wrap:anywhere}
  :host([data-menu]) [part=frame]{border-color:var(--grow-line);background:var(--grow-soft)}
  [popover]{width:0;height:0;left:0;top:0;overflow:visible}
  [part=panel]{position:fixed;display:flex;flex-direction:column;overflow:hidden;max-inline-size:calc(100vw - 32px)}
  [part=panel][data-tight]{display:block;overflow:auto}
  [part=list]{position:relative;overflow:auto;min-height:0;overscroll-behavior:contain;scrollbar-width:thin;outline:none;scroll-padding:3px}
  [part=item],[part=back]{display:flex;align-items:center;gap:10px;width:100%;min-width:0;
    text-align:start;padding:8px 10px;color:var(--grow-fg);letter-spacing:0;
    transition:background-color .11s, color .11s;line-height:1.38;outline-offset:-2px}
  [part=item] span{flex:1;min-width:0;overflow-wrap:anywhere;pointer-events:none}
  [part=item] small{color:var(--grow-muted);font-size:12px}
  [part=item][data-hot]{background:var(--grow-soft)}
  [part=item][data-branch],[part=item][aria-selected=true],[part=item][aria-checked=true]{
    background:color-mix(in srgb,var(--grow-active) 12%,transparent);color:var(--grow-focus);font-weight:600}
  [part=item][data-danger]{color:var(--grow-danger)}
  [part=item][data-left] svg,[part=back] svg{transform:scaleX(-1)}
  :host(:dir(rtl)) [part=back] svg{transform:none}
  [part=back]{color:var(--grow-focus);border-bottom:1px solid var(--grow-line);border-radius:8px;margin-bottom:4px;overflow-wrap:anywhere}
  [part=search]{display:block;border:1px solid transparent;flex:none;padding:8px 10px;width:100%;min-height:40px;font-size:16px;
    color:var(--grow-fg);background:var(--grow-soft);border-radius:10px;margin-bottom:6px;outline-offset:-2px}
  [part=search]::placeholder{color:var(--grow-muted)}
  [part=hint]{font-size:12px;color:var(--grow-danger);margin-top:4px;overflow-wrap:anywhere}
  :host([error]:not([error=""])) [part=frame]{border-color:var(--grow-danger)}
  @media(pointer:coarse){[part=item],[part=back]{min-height:44px}}
  @media(forced-colors:active){[part=item]:is([data-hot],[data-branch],[aria-selected=true],[aria-checked=true]){outline:1px solid Highlight}}
`

const text = (v) => String(v ?? '')
const allKeys = [
  'label',
  'value',
  'options',
  'placeholder',
  'clearable',
  'searchable',
  'disabled',
  'required',
  'error',
  'name',
  'multiple',
  'open',
  'separator',
  'aria-label'
]
function parse(value) {
  try {
    const items = JSON.parse(value)
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}
function pathParts(items, ancestors = [], prefix = [], seen = new Set()) {
  const result = []
  for (const [index, raw] of items.entries()) {
    if (raw == null || seen.has(raw)) continue
    const entry = typeof raw === 'object' ? raw : { label: raw, value: raw }
    const label = text(entry.label ?? entry.value)
    const value = text(entry.value ?? entry.label)
    if (!label || !value) continue
    const path = [...prefix, index]
    const node = {
      label,
      value,
      path,
      id: path.join('.'),
      disabled: Boolean(entry.disabled || ancestors.at(-1)?.disabled),
      danger: !!entry.danger,
      description: text(entry.description)
    }
    node.chain = [...ancestors, node]
    seen.add(raw)
    node.children = Array.isArray(entry.children) ? pathParts(entry.children, node.chain, path, seen) : []
    seen.delete(raw)
    result.push(node)
  }
  return result
}
function flatten(nodes) {
  return nodes.flatMap((node) => [node, ...flatten(node.children)])
}
const labelPath = (node, separator = ' / ') => node.chain.map((n) => n.label).join(separator)
const pathOf = (node) => node?.chain.map((n) => n.value) ?? []
const keyOf = (node) => JSON.stringify(pathOf(node))

class Choices extends HTMLElement {
  static observedAttributes = allKeys
  constructor(kind) {
    super()
    this._kind = kind
    this._menu = kind === 'menu'
    this._flat = kind === 'select'
    this._panels = []
    this._data = []
    this._nodes = []
    this._picked = []
    this._hot = null
    this._form = this._menu ? null : this.attachInternals()
    const root = mount(
      this,
      `
      <span part="label" id="caption"></span>
      <div part="frame">
        <button type="button" part="trigger" aria-expanded="false" aria-controls="popup">
          ${this._menu ? '<slot></slot>' : ''}<span></span>${svg(down, 17)}
        </button>
        <button part="clear" type="button" aria-label="清空选择" hidden>${svg(close, 18)}</button>
      </div>
      <div part="hint" role="status" id="hint" hidden></div>
      <div id="popup" popover="manual" hidden></div>`,
      css
    )
    this._trigger = root.querySelector('[part=trigger]')
    this._trigger.setAttribute('aria-haspopup', this._flat ? 'listbox' : 'menu')
    this._display = this._trigger.querySelector('span')
    this._clear = root.querySelector('[part=clear]')
    this._layer = root.getElementById('popup')
    this._hint = root.getElementById('hint')
    this._caption = root.getElementById('caption')
    this._trigger.addEventListener('click', (e) => {
      if (this.open) this.hide(true)
      else this.show(e.detail === 0)
    })
    this._caption.addEventListener('click', () => this.focus())
    this.addEventListener('click', (e) => {
      if (e.composedPath()[0] === this && !e.defaultPrevented) this.focus()
    })
    this._clear.addEventListener('click', () => {
      this.clear()
      this.focus()
    })
    this._layer.addEventListener('click', (e) => {
      if (e.target.closest('[part=back]')) return this._back()
      const b = e.target.closest('[data-node]')
      if (b) this._activate(b, b.matches(':focus-visible') || e.detail === 0)
    })
    this._layer.addEventListener('pointermove', (e) => this._aim(e))
    this._layer.addEventListener('pointerdown', () => this._cancelIntent())
    root.addEventListener('keydown', (event) => this._key(event))
    this.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return
      clearTimeout(this._leaveTimer)
      if (this._menu && this.hasAttribute('hover') && !this.open)
        this._enterTimer = setTimeout(() => this.show(), 220)
    })
    this.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return
      clearTimeout(this._enterTimer)
      this._cancelIntent()
      this._layer.querySelector('[part=aim]')?.remove()
      if (this.open && !this._flat && this._pointerOpened && !this._input?.matches(':focus'))
        this._leaveTimer = setTimeout(() => this.hide(false), 360)
    })
    this._observe = new MutationObserver((changes) => {
      if (changes.some((change) => change.target !== this || change.type !== 'attributes')) this._readData()
    })
  }
  connectedCallback() {
    bindLanguage(this, () => {
      this._sync()
      if (!this.open) return
      // Keep the current input, selection, IME composition and open branch.
      // Rebuilding a panel here would lose the caret and focused item.
      for (const panel of this._panels) this._labels(panel)
      this._layout()
    })
    this.toggleAttribute('data-menu', this._menu)
    this._observe.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['disabled', 'label', 'value']
    })
    for (const key of ['options', 'value', 'path', 'values', 'disabled', 'required', 'open']) {
      if (Object.hasOwn(this, key)) {
        const v = this[key]
        delete this[key]
        this[key] = v
      }
    }
    this._readData()
    if (this.hasAttribute('open') && !this._dispose) this.show()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this._observe.disconnect()
    this.hide(false)
  }
  attributeChangedCallback(name, old, v) {
    if (old === v) return
    if (name === 'options') this._options = undefined
    if (name === 'value' || name === 'multiple') this._requested = undefined
    if (!this.isConnected) return
    if (name === 'open') {
      if (this._guard) return
      return v === null ? this.hide(false) : this.show()
    }
    if (['options', 'value', 'multiple'].includes(name)) this._readData()
    else {
      this._sync()
      if (this.disabled) this.hide(false)
      if (name === 'searchable' && this.open) this._start()
    }
  }
  get disabled() {
    return this.hasAttribute('disabled') || !!this._blocked
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  get required() {
    return this.hasAttribute('required')
  }
  set required(v) {
    this.toggleAttribute('required', !!v)
  }
  get multiple() {
    return this._flat && this.hasAttribute('multiple')
  }
  set multiple(v) {
    this.toggleAttribute('multiple', !!v)
  }
  get open() {
    return !!this._dispose
  }
  set open(v) {
    if (v) this.show()
    else this.hide()
  }
  get value() {
    return this._picked[0]?.value ?? ''
  }
  set value(v) {
    this.values = [v]
  }
  get values() {
    return this._picked.map((n) => n.value)
  }
  set values(v) {
    this._requested = { values: Array.isArray(v) ? v.map(text) : [] }
    this._resolve()
    if (this.open) this._start()
  }
  get path() {
    return pathOf(this._picked[0])
  }
  set path(v) {
    this._requested = { path: Array.isArray(v) ? v.map(text) : [] }
    this._resolve()
    if (this.open) this._start()
  }
  get labels() {
    return this._picked[0]?.chain.map((n) => n.label) ?? []
  }
  get options() {
    return this._options ?? this._data
  }
  set options(v) {
    this._options = Array.isArray(v) ? v : []
    this._readData()
  }
  get name() {
    return this.getAttribute('name') || ''
  }
  set name(v) {
    this.setAttribute('name', v)
  }
  get label() {
    return this.getAttribute('label') || this.getAttribute('aria-label') || ''
  }
  set label(v) {
    this.setAttribute('label', text(v))
  }
  focus(opts) {
    this._trigger.focus(opts)
  }
  click() {
    this._trigger.click()
  }
  _readData() {
    const read = (parent) =>
      Array.from(parent.children)
        .filter((el) => el.matches('option,optgroup'))
        .map((el) => ({
          label: el.label || el.textContent.trim(),
          value: el.value ?? el.label,
          disabled: el.disabled,
          children: read(el)
        }))
    this._data =
      this._options ?? (this.hasAttribute('options') ? parse(this.getAttribute('options')) : read(this))
    this._nodes = pathParts(this._data)
    this._all = flatten(this._nodes)
    this._leaves = this._all.filter((n) => !n.children.length)
    if (this._flat) this._nodes = this._leaves
    this._levels = this._flat ? 1 : this._leaves.reduce((m, n) => Math.max(m, n.path.length), 1)
    this._resolve()
    if (this.open) this._start(true)
  }
  _resolve() {
    const v = this.getAttribute('value') || ''
    const req = this._requested ?? { values: this.multiple && v.startsWith('[') ? parse(v).map(text) : [v] }
    const leaves = this._leaves ?? []
    this._picked = req.path
      ? leaves.filter((n) => keyOf(n) === JSON.stringify(req.path) && !n.disabled).slice(0, 1)
      : [...new Set(req.values)]
          .map((x) => leaves.find((n) => n.value === x && !n.disabled))
          .filter(Boolean)
          .slice(0, this.multiple ? Infinity : 1)
    this._sync()
  }
  _sync() {
    const placeholder =
      this.getAttribute('placeholder') || (this._flat ? msg(this, '请选择') : msg(this, '请选择路径'))
    const selected = this._picked
      .map((n) => labelPath(n, this.getAttribute('separator') ?? ' / '))
      .join(msg(this, '、'))
    const label = this.label
    this._caption.textContent = this.getAttribute('label') || ''
    this._caption.hidden = this._menu || !this._caption.textContent
    this._display.textContent = this._menu
      ? this.textContent.trim()
        ? ''
        : label || msg(this, '更多')
      : selected || placeholder
    this._trigger.disabled = this._clear.disabled = this.disabled
    this._display.toggleAttribute('data-placeholder', !this._menu && !selected)
    if (!this._menu) {
      this._trigger.title = selected
      this._trigger.setAttribute(
        'aria-label',
        [label, selected || placeholder].filter(Boolean).join(msg(this, '，'))
      )
    } else if (label) this._trigger.setAttribute('aria-label', label)
    else this._trigger.removeAttribute('aria-label')
    this._clear.hidden = this._menu || !this.hasAttribute('clearable') || !selected
    if (!this._form) return
    const message = this.getAttribute('error') || ''
    const missing = this.required && !selected
    this._hint.textContent = message
    this._hint.hidden = !message
    if (message || missing)
      this._form.setValidity(
        message ? { customError: true } : { valueMissing: true },
        message || msg(this, '请完成选择'),
        this._trigger
      )
    else this._form.setValidity({})
    this._trigger.setAttribute('aria-invalid', String(!!message))
    if (message) this._trigger.setAttribute('aria-describedby', 'hint')
    else this._trigger.removeAttribute('aria-describedby')
    let value = this.value || null
    if (this.multiple) {
      value = new FormData()
      if (this.name) for (const v of this.values) value.append(this.name, v)
    }
    this._form.setFormValue(
      value,
      JSON.stringify(this.multiple ? { values: this.values } : { path: this.path })
    )
  }
  _openState(on) {
    this._guard = true
    this.toggleAttribute('open', on)
    this._trigger.setAttribute('aria-expanded', String(on))
    this._guard = false
  }
  show(keyboard = false, last = false) {
    clearTimeout(this._leaveTimer)
    if (this.disabled) {
      this._openState(false)
      return
    }
    if (this.open || !this.isConnected) return
    this._pointerOpened = !keyboard
    this._openState(true)
    if (!this._menu && !this._form) return
    this._dispose = watchLayer(
      this,
      this._trigger,
      this._layer,
      () => this._layout(),
      (restore) => this.hide(restore)
    )
    this._start()
    if (keyboard) {
      if (this._input) this._input.focus({ preventScroll: true })
      else this._focusList(this._panels.length - 1, last)
    }
    emit(this, 'grow-open')
  }
  hide(restore = true) {
    clearTimeout(this._enterTimer)
    clearTimeout(this._leaveTimer)
    this._cancelIntent()
    if (!this.open) return
    const dispose = this._dispose
    this._dispose = null
    this._openState(false)
    this._panels = []
    this._hot = this._input = this._previous = null
    if (restore && this.isConnected) this.focus({ preventScroll: true })
    dispose()
    this._layer.replaceChildren()
    emit(this, 'grow-close')
  }
  _start(preserve = false) {
    const active = this.shadowRoot.activeElement
    const prior = preserve ? [...this._trail] : null
    const query = preserve ? this._input?.value : ''
    const typing = active && active === this._input
    const selected = active?._node ? keyOf(active._node) : null
    const back = active?.part?.contains('back')
    this._cancelIntent()
    this._hot = null
    this._panels = []
    this._trail = []
    this._input = null
    this._previous = null
    this._layer.replaceChildren()
    this._compact = this._needsDrill()
    this._render(this._nodes, 0)
    this._layout()
    if (query && this._input) {
      this._input.value = query
      this._filter()
    } else if (!this._flat) {
      const path = prior || (!this._compact && this._picked[0]?.chain.slice(0, -1)) || []
      for (const part of path) {
        const button = [...this._panels.at(-1).list.querySelectorAll('[data-node]')].find(
          (b) => b._node.value === part.value
        )
        if (!button || button.disabled) break
        this._scrollIntoList(button)
        this._branch(button, false)
      }
    }
    const current = this._panels.at(-1)?.list.querySelector('[aria-checked=true],[aria-selected=true]')
    if (!query && current) this._scrollIntoList(current)
    if (typing && this._input) this._input.focus({ preventScroll: true })
    else if (selected || back) {
      const button = selected
        ? [...this._layer.querySelectorAll('[data-node]')].find((b) => keyOf(b._node) === selected)
        : this._layer.querySelector('[part=back]')
      if (button && !button.disabled) this._focus(button)
      else this._focusList(this._panels.at(-1)?.depth)
    }
  }
  _needsDrill() {
    const area = bounds(this)
    return (
      !this._flat &&
      this._levels > 1 &&
      (area.width < Math.max(610, this._levels * 170 + 8) || matchMedia('(pointer:coarse)').matches)
    )
  }
  _render(nodes, depth, search = false) {
    const doc = this.ownerDocument
    const panel = doc.createElement('div')
    panel.part.add('panel')
    const list = doc.createElement('div')
    list.part.add('list')
    list.id = 'options-' + depth
    if (!depth && this.hasAttribute('searchable')) {
      const input = (this._input = doc.createElement('input'))
      input.part.add('search')
      input.type = 'search'
      input.autocomplete = 'off'
      input.setAttribute('aria-controls', list.id)
      input.addEventListener('input', (e) => {
        e.stopPropagation()
        this._filter()
      })
      input.addEventListener('change', (e) => e.stopPropagation())
      panel.append(input)
    } else if (this._compact && depth) {
      const back = doc.createElement('button')
      back.type = 'button'
      back.part.add('back')
      back.textContent = this._trail.at(-1).label
      back.insertAdjacentHTML('afterbegin', svg(chevron, 16))
      panel.append(back)
    }
    panel.append(list)
    this._layer.append(panel)
    const record = { panel, list, depth, nodes }
    this._panels.push(record)
    this._labels(record)
    this._fill(record, nodes, search)
  }
  _labels({ panel, list, depth }) {
    const label = this._trail[depth - 1]?.label
    list.setAttribute('aria-label', label || this.label || msg(this, '选项'))
    const search = panel.querySelector('input')
    if (search) {
      search.placeholder = msg(this, '搜索选项')
      search.setAttribute('aria-label', search.placeholder)
    }
    panel.querySelector('[part=back]')?.setAttribute('aria-label', msg(this, '返回上一级，') + label)
    const empty = list.querySelector('[part=empty]')
    if (empty) empty.textContent = msg(this, search?.value.trim() ? '没有匹配的选项' : '暂无选项')
  }
  _filter() {
    this._removeAfter(0)
    const q = this._input.value.toLocaleLowerCase().trim().split(/\s+/)
    const filtered = q[0]
      ? this._leaves.filter((n) =>
          q.every((word) => (labelPath(n) + ' ' + pathOf(n).join(' ')).toLocaleLowerCase().includes(word))
        )
      : this._nodes
    this._fill(this._panels[0], filtered, !!q[0])
    this._layout()
  }
  _fill(record, nodes, search) {
    const { list, depth } = record
    list.replaceChildren()
    list.setAttribute('role', nodes.length ? (this._flat ? 'listbox' : 'menu') : 'status')
    if (nodes.length && this.multiple) list.setAttribute('aria-multiselectable', 'true')
    else list.removeAttribute('aria-multiselectable')
    if (!nodes.length) {
      const empty = document.createElement('div')
      empty.part.add('empty')
      empty.textContent = search ? msg(this, '没有匹配的选项') : msg(this, '暂无选项')
      list.append(empty)
    }
    for (const n of nodes) {
      const button = document.createElement('button')
      button.type = 'button'
      button.part.add('item')
      button.dataset.node = n.id
      button.dataset.depth = String(depth)
      button._node = n
      button.disabled = n.disabled
      button.tabIndex = -1
      button.setAttribute(
        'role',
        this._flat ? 'option' : this._menu || n.children.length ? 'menuitem' : 'menuitemradio'
      )
      const span = document.createElement('span')
      span.textContent = search ? labelPath(n) : n.label
      if (n.description) {
        const small = document.createElement('small')
        small.textContent = n.description
        span.append(document.createElement('br'), small)
      }
      button.append(span)
      if (n.danger) button.dataset.danger = ''
      if (n.children.length) {
        button.setAttribute('aria-haspopup', 'menu')
        button.setAttribute('aria-expanded', 'false')
        button.insertAdjacentHTML('beforeend', svg(chevron, 16))
      } else if (!this._menu) {
        const selected = this._picked.includes(n)
        button.setAttribute(this._flat ? 'aria-selected' : 'aria-checked', String(selected))
        if (selected) checkmark(button, true)
      }
      list.append(button)
    }
    list.scrollTop = 0
    list.onscroll = () => {
      const next = this._panels[this._panels.indexOf(record) + 1]
      if (next && !this._compact) this._layout()
    }
  }
  _removeAfter(depth) {
    while (this._panels.length && this._panels.at(-1).depth > depth) this._panels.pop().panel.remove()
    this._trail.length = depth
    this._layer.querySelector('[part=aim]')?.remove()
    const active = this._panels.at(-1)?.list.querySelector('[data-branch]')
    if (active) {
      active.removeAttribute('data-branch')
      active.setAttribute('aria-expanded', 'false')
      active.removeAttribute('aria-controls')
    }
  }
  _branch(button, focus) {
    const node = button._node
    if (!node?.children.length || node.disabled) return
    const depth = Number(button.dataset.depth)
    if (this._trail[depth] === node) {
      if (focus) this._focusList(depth + 1)
      return
    }
    this._removeAfter(depth)
    this._trail[depth] = node
    if (this._compact) {
      this._panels.pop()?.panel.remove()
      this._input = null
    } else {
      button.dataset.branch = ''
      button.setAttribute('aria-expanded', 'true')
      button.setAttribute('aria-controls', 'options-' + (depth + 1))
    }
    this._render(node.children, depth + 1)
    this._layout()
    if (focus) this._focusList(depth + 1)
    else if (this._compact) this.focus({ preventScroll: true })
  }
  _back() {
    const current = this._trail.pop()
    if (!current) return
    const depth = this._trail.length
    if (this._compact) {
      this._panels.pop()?.panel.remove()
      this._render(this._trail.at(-1)?.children || this._nodes, depth)
      this._layout()
    } else this._removeAfter(depth)
    const b = this._panels.at(-1)?.list.querySelector('[data-node="' + current.id + '"]')
    if (b) this._focus(b)
  }
  _activate(button, keyboard) {
    const node = button._node
    if (!node || node.disabled || this.disabled) return
    this._cancelIntent()
    if (node.children.length) {
      this._branch(button, keyboard)
      return
    }
    if (this._menu) {
      this.hide()
      emit(this, 'select', {
        value: node.value,
        label: node.label,
        path: pathOf(node),
        labels: node.chain.map((n) => n.label)
      })
      return
    }
    const before = this._picked.map(keyOf).join('|')
    if (this.multiple) {
      this._picked = this._picked.includes(node)
        ? this._picked.filter((n) => n !== node)
        : [...this._picked, node]
      this._requested = { values: this.values }
      const selected = this._picked.includes(node)
      button.setAttribute('aria-selected', String(selected))
      checkmark(button, selected)
    } else {
      this._picked = [node]
      this._requested = { path: this.path }
    }
    this._sync()
    if (!this.multiple) this.hide()
    if (before !== this._picked.map(keyOf).join('|')) this._changed()
  }
  _changed() {
    const detail = { value: this.value, values: this.values, path: this.path, labels: this.labels }
    emit(this, 'input', detail)
    emit(this, 'change', detail)
  }
  clear() {
    if (this.disabled || !this._picked.length) return
    this._requested = { values: [] }
    this._resolve()
    this.hide()
    this._changed()
  }
  _mark(el) {
    this._hot?.removeAttribute('data-hot')
    this._hot = el
    if (el) el.dataset.hot = ''
  }
  _cancelIntent() {
    clearTimeout(this._changeTimer)
    this._pending = null
  }
  _aim(e) {
    if (e.pointerType !== 'mouse' || this._compact) return
    const point = { x: e.clientX, y: e.clientY }
    const prev = this._previous
    this._previous = point
    if (this.hasAttribute('show-aim')) this._drawAim(point, prev)
    const b = e.target.closest('[data-node]')
    if (!b || b.disabled) {
      this._cancelIntent()
      return
    }
    const d = Number(b.dataset.depth)
    const child = this._panels[d + 1]?.rect
    if (this._trail[d] === b._node) {
      this._mark(b)
      this._cancelIntent()
      return
    }
    const protectedRow = child && inAimTriangle(prev, point, this._panels[d].rect, child)
    if (this._pending === b && (!!protectedRow === this._guarded || (e.movementX === 0 && e.movementY === 0)))
      return
    this._cancelIntent()
    this._pending = b
    this._guarded = !!protectedRow
    if (!protectedRow) this._mark(b)
    else this._mark(this._panels[d].list.querySelector('[data-branch]'))
    const activate = () => {
      if (this._pending !== b || !b.isConnected || !this.open) return
      this._pending = null
      this._mark(b)
      if (b._node.children.length) this._branch(b, false)
      else this._removeAfter(d)
    }
    if (protectedRow || b._node.children.length || child)
      this._changeTimer = setTimeout(activate, protectedRow ? 1200 : 220)
  }
  _drawAim(point, prev) {
    this._layer.querySelector('[part=aim]')?.remove()
    const index = this._panels.findIndex(
      ({ rect: r }, i) =>
        i < this._panels.length - 1 &&
        point.x >= r.left &&
        point.x <= r.right &&
        point.y > r.top &&
        point.y < r.bottom
    )
    if (index < 0) return
    const a = this._panels[index].rect,
      b = this._panels[index + 1].rect
    const dir = b.left > (a.left + a.right) / 2 ? 1 : -1
    const edge = dir === 1 ? b.left : b.right
    const apex = prev && inAimTriangle(prev, point, a, b) ? prev : point
    if ((edge - point.x) * dir > clamp((a.right - a.left) * 0.43, 56, 90)) return
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('part', 'aim')
    svg.setAttribute('aria-hidden', 'true')
    svg.style.cssText =
      'position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;overflow:visible'
    const tri = document.createElementNS(ns, 'polygon')
    tri.setAttribute('points', apex.x + ',' + apex.y + ' ' + edge + ',' + b.top + ' ' + edge + ',' + b.bottom)
    tri.style.cssText =
      'fill:var(--grow-active);fill-opacity:.14;stroke:var(--grow-focus);stroke-dasharray:4 3'
    svg.append(tri)
    this._layer.append(svg)
  }
  _focus(button) {
    if (!button) return
    this._mark(button)
    button.focus({ preventScroll: true })
    this._scrollIntoList(button)
  }
  _scrollIntoList(button) {
    const tight = button.closest('[data-tight]')
    const view = tight || button.parentElement
    if (tight) {
      const top = button.offsetTop + button.parentElement.offsetTop
      if (top < tight.scrollTop) tight.scrollTop = top
      else if (top + button.offsetHeight > tight.scrollTop + tight.clientHeight)
        tight.scrollTop = top + button.offsetHeight - tight.clientHeight
      return
    }
    if (button.offsetTop < view.scrollTop) view.scrollTop = button.offsetTop
    if (button.offsetTop + button.offsetHeight > view.scrollTop + view.clientHeight)
      view.scrollTop = button.offsetTop + button.offsetHeight - view.clientHeight
  }
  _focusList(depth, last = false) {
    const record = this._panels.find((p) => p.depth === depth) || this._panels.at(-1)
    if (!record) return
    const buttons = [...record.list.querySelectorAll('button:enabled')]
    if (!buttons.length) {
      const fallback = record.panel.querySelector('[part=back]') || this._input || this._trigger
      fallback.focus({ preventScroll: true })
      return
    }
    this._focus(
      last
        ? buttons.at(-1)
        : buttons.find((b) => b.matches('[aria-checked=true],[aria-selected=true],[data-branch]')) ||
            buttons[0]
    )
  }
  _key(e) {
    if (e.isComposing || e.altKey || e.metaKey || e.ctrlKey) return
    if (!this.open) {
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault()
        this.show(true, e.key === 'ArrowUp')
      }
      return
    }
    this._pointerOpened = false
    this._cancelIntent()
    clearTimeout(this._leaveTimer)
    const from = e.target
    if (e.key === 'Tab') {
      if (from === this._trigger && !e.shiftKey && this._input) {
        e.preventDefault()
        this._input.focus()
      } else this.hide(true)
      return
    }
    const input = from === this._input
    if (input && !['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return
    const rtl = getComputedStyle(this).direction === 'rtl'
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight',
      back = rtl ? 'ArrowRight' : 'ArrowLeft'
    const keys = ['ArrowUp', 'ArrowDown', 'Home', 'End', forward, back]
    if (input && e.key === 'Enter') {
      e.preventDefault()
      const first = this._panels[0]?.list.querySelector('button:enabled')
      if (first) this._activate(first, true)
      return
    }
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const current = from.closest('button[data-node]')
    const rec = this._panels.find((p) => p.depth === Number(current?.dataset.depth)) || this._panels.at(-1)
    if (!rec) return
    if (e.key === forward) {
      if (current?._node.children.length) this._branch(current, true)
      return
    }
    if (e.key === back) {
      if (this._trail.length) {
        if (!this._compact && current) {
          this._removeAfter(Number(current.dataset.depth))
        }
        this._back()
      } else this.hide()
      return
    }
    const buttons = [...rec.list.querySelectorAll('button:enabled')]
    if (!buttons.length) return
    const idx = buttons.indexOf(current)
    if (idx === 0 && e.key === 'ArrowUp' && this._input) {
      this._input.focus()
      return
    }
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? buttons.length - 1
          : e.key === 'ArrowDown'
            ? (idx + 1) % buttons.length
            : idx < 0
              ? buttons.length - 1
              : (idx + buttons.length - 1) % buttons.length
    if (current && !this._compact) this._removeAfter(rec.depth)
    this._focus(buttons[next])
  }
  _layout() {
    if (!this._panels.length) return
    const area = bounds(this)
    if (this._compact !== this._needsDrill()) {
      this._start(true)
      return
    }
    const anchor = this._trigger.getBoundingClientRect()
    const rtl = getComputedStyle(this).direction === 'rtl'
    const width = Math.min(
      area.width,
      this._flat || this._compact
        ? Math.max(anchor.width, 242)
        : Math.min(232, Math.max(178, area.width / this._levels))
    )
    const rightRoom = area.right - anchor.left
    const leftRoom = anchor.right - area.left
    const need = width + (this._levels - 1) * (width - 8)
    const left =
      !this._compact &&
      (rtl
        ? leftRoom >= need || (leftRoom > rightRoom && rightRoom < need)
        : rightRoom < need && leftRoom > rightRoom)
    for (const [i, rec] of this._panels.entries()) {
      const { panel, list } = rec
      panel.style.width = width + 'px'
      const extra = panel.querySelector('input,[part=back]')?.offsetHeight || 0
      const h = Math.min(350, area.height, list.scrollHeight + 14 + (extra ? extra + 6 : 0))
      let x, y, side
      if (!i) {
        const pos = basePlacement(anchor, area, width, h, rtl)
        const span = this._compact ? width : Math.min(area.width, need)
        x = left ? Math.max(pos.x, area.left + span - width) : Math.min(pos.x, area.right - span)
        x = clamp(x, area.left, area.right - width)
        y = pos.y
        side = pos.up ? 'top' : 'bottom'
        rec.cap = Math.max(Math.min(h, pos.heightMax), Math.min(h, 114))
        if (pos.up) y = anchor.top - 8 - rec.cap
      } else {
        const parent = this._panels[i - 1]
        const target = parent.list.querySelector('[data-branch]')
        if (!target) break
        if (
          target.offsetTop + target.offsetHeight < parent.list.scrollTop ||
          target.offsetTop > parent.list.scrollTop + parent.list.clientHeight
        ) {
          this._removeAfter(parent.depth)
          break
        }
        x = left ? parent.rect.left - width + 8 : parent.rect.right - 8
        y = parent.rect.top + parent.list.offsetTop + target.offsetTop - parent.list.scrollTop - 7
        side = left ? 'left' : 'right'
        rec.cap = h
      }
      const height = Math.min(area.height, rec.cap)
      y = clamp(y, area.top, area.bottom - height)
      panel.toggleAttribute('data-tight', height < extra + 60)
      panel.dataset.side = side
      Object.assign(panel.style, { left: x + 'px', top: y + 'px', maxHeight: height + 'px' })
      if (!this._flat)
        for (const b of list.querySelectorAll('[aria-haspopup]')) b.toggleAttribute('data-left', left)
      rec.rect = { left: x, top: y, right: x + width, bottom: y + height }
    }
  }
}
class FieldChoice extends Choices {
  static formAssociated = true
  get form() {
    return this._form.form
  }
  get validity() {
    return this._form.validity
  }
  get validationMessage() {
    return this._form.validationMessage
  }
  checkValidity() {
    return this._form.checkValidity()
  }
  reportValidity() {
    return this._form.reportValidity()
  }
  formDisabledCallback(v) {
    this._blocked = v
    this._sync()
    if (v) this.hide(false)
  }
  formStateRestoreCallback(state) {
    try {
      this._requested = JSON.parse(state)
      this._resolve()
    } catch {}
  }
  formResetCallback() {
    this._requested = undefined
    this.hide(false)
    this._resolve()
  }
}
export class GrowCascader extends FieldChoice {
  constructor() {
    super('cascader')
  }
}
export class GrowSelect extends FieldChoice {
  constructor() {
    super('select')
  }
}
export class GrowMenu extends Choices {
  constructor() {
    super('menu')
  }
}
define('grow-cascader', GrowCascader)
define('grow-select', GrowSelect)
define('grow-menu', GrowMenu)
