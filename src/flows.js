import { define, mount, emit, bindLanguage, message as msg } from './core.js'
import { svg } from '../icons/internal.js'
import { close, replay, arrow, check } from '../icons/paths/core.js'
import { upload } from '../icons/paths/ui.js'

const base = `
  :host{display:block;min-width:0;max-width:100%;color:var(--grow-fg);font:14px/1.55 var(--grow-font,inherit)}
  button{display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;background:transparent;
    color:inherit;border:none;min-height:44px;min-width:44px;border-radius:var(--grow-radius-control);padding:4px 9px;touch-action:manipulation}
  button:disabled{cursor:not-allowed;opacity:.55}
  button:focus-visible{outline-offset:-3px}
  @media(hover:hover){button:enabled:hover{background-color:var(--grow-soft)}}
  button:enabled:active{background-color:var(--grow-line)}
  @media(forced-colors:active){button{border:1px solid ButtonText}}
`
const make = (tag, part) => {
  const node = document.createElement(tag)
  node.setAttribute('part', part)
  return node
}

export class GrowFormSummary extends HTMLElement {
  static observedAttributes = ['for', 'heading', 'always']
  #events
  #visible = false
  #issues = []
  #title
  #list
  #surface
  constructor() {
    super()
    const root = mount(
      this,
      `<section hidden part="panel" aria-labelledby="title"><b id="title" role="status" part="heading"></b>
      <div part="issues"></div></section>`,
      base +
        `
        section{padding:14px;border-radius:var(--grow-radius-control);background:color-mix(in srgb,var(--grow-danger) 5%,var(--grow-surface));border:1px solid var(--grow-danger)}
        b{color:var(--grow-danger);font-weight:650;display:block;margin-block-end:6px}
        button{width:100%;text-align:start;padding-inline:3px;gap:12px}
        span{flex:1;min-width:0;overflow-wrap:anywhere}
        svg{flex:none;color:var(--grow-muted)}
        :host(:dir(rtl)) svg{transform:scaleX(-1)}
      `
    )
    this.#surface = root.querySelector('section')
    this.#title = root.querySelector('b')
    this.#list = root.querySelector('div')
    this.#list.addEventListener('click', (event) => {
      const item = event.target.closest('button')
      if (item) this.focusInvalid(Number(item.dataset.index))
    })
  }
  get form() {
    const id = this.getAttribute('for')
    const form = id ? this.getRootNode().getElementById?.(id) : this.closest('form')
    return form?.localName === 'form' ? form : null
  }
  get issues() {
    return this.#issues.map(({ field, label, message }) => ({ field, label, message }))
  }
  get heading() {
    return this.getAttribute('heading') || ''
  }
  set heading(value) {
    this.setAttribute('heading', value)
  }
  get always() {
    return this.hasAttribute('always')
  }
  set always(value) {
    this.toggleAttribute('always', value)
  }
  get htmlFor() {
    return this.getAttribute('for') || ''
  }
  set htmlFor(value) {
    this.setAttribute('for', value)
  }
  connectedCallback() {
    bindLanguage(this, () => this.refresh())
    this.#listen()
  }
  disconnectedCallback() {
    this.#events?.abort()
    bindLanguage(this)
  }
  attributeChangedCallback(key) {
    if (!this.isConnected) return
    if (key === 'for') {
      this.#visible = false
      this.#listen()
    } else this.refresh()
  }
  #listen() {
    this.#events?.abort()
    this.#events = new AbortController()
    const { signal } = this.#events
    const root = this.getRootNode()
    // Wait for the control to synchronize ElementInternals before reading input.
    // Capture non-bubbling invalid events, including controls with form="...".
    const update = (e) => {
      const form = this.form
      if (!form || e.target.form !== form) return
      if (e.type === 'invalid') this.#visible = true
      queueMicrotask(() => {
        if (!signal.aborted) this.refresh()
      })
    }
    for (const name of ['invalid', 'input', 'change'])
      root.addEventListener(name, update, { signal, capture: name === 'invalid' })
    root.addEventListener(
      'reset',
      (e) => {
        if (e.target === this.form)
          queueMicrotask(() => {
            if (!e.defaultPrevented && !signal.aborted) this.clear()
          })
      },
      { signal }
    )
    queueMicrotask(() => {
      if (!signal.aborted) this.refresh()
    })
  }
  show() {
    this.#visible = true
    return this.refresh()
  }
  clear() {
    this.#visible = false
    this.refresh()
  }
  focusInvalid(index = 0) {
    const target = this.#issues[index]?.field
    if (!target?.isConnected || target.disabled) return false
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    return true
  }
  refresh() {
    const issues = []
    if (this.always || this.#visible) {
      for (const field of this.form?.elements || []) {
        if (!field.willValidate || field.validity?.valid !== false) continue
        const label =
          field.getAttribute('label') ||
          field.getAttribute('aria-label') ||
          field.labels?.[0]?.textContent.trim() ||
          field.name ||
          msg(this, '未命名字段')
        const message = field.validationMessage || msg(this, '请检查输入内容')
        issues.push({ label, field, message })
      }
    }
    const same =
      this.#issues.length === issues.length &&
      issues.every(
        ({ field, message, label }, i) =>
          this.#issues[i].field === field &&
          this.#issues[i].message === message &&
          this.#issues[i].label === label
      )
    this.#issues = issues
    this.#surface.hidden = !issues.length
    this.#title.textContent = this.heading || msg(this, '有 {} 项需要检查', issues.length)
    if (same) return issues.length
    const focused = this.shadowRoot.activeElement?.dataset.index
    this.#list.replaceChildren(
      ...issues.map(({ label, message }, i) => {
        const button = make('button', 'issue')
        button.type = 'button'
        button.dataset.index = String(i)
        button.innerHTML = '<span></span>' + svg(arrow, 16)
        button.firstElementChild.textContent = label + ' · ' + message
        return button
      })
    )
    if (focused !== undefined)
      this.#list.children[Math.min(+focused, issues.length - 1)]?.focus({ preventScroll: true })
    emit(this, 'grow-errors', { issues: this.issues })
    return issues.length
  }
}
define('grow-form-summary', GrowFormSummary)

const rounded = (el, key, fallback, min, max) => {
  const n = Number(el.getAttribute(key))
  return !el.hasAttribute(key) || !Number.isFinite(n) ? fallback : Math.min(max, Math.max(min, Math.round(n)))
}
const states = {
  queued: '等待上传',
  uploading: '上传中',
  done: '已完成',
  failed: '上传失败',
  cancelled: '已取消'
}
const accepted = (file, accept) =>
  !accept ||
  accept.split(',').some((spec) => {
    const rule = spec.trim().toLowerCase()
    if (!rule) return false
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule)
    return rule.endsWith('/*') ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule
  })

export class GrowUploader extends HTMLElement {
  static observedAttributes = [
    'accept',
    'multiple',
    'limit',
    'max-bytes',
    'disabled',
    'label',
    'auto',
    'concurrency'
  ]
  #input
  #trigger
  #title
  #list
  #status
  #items = new Map()
  #upload
  #next = 0
  #running = false
  #pumpQueued = false
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="base">
      <input type="file" hidden>
      <button type="button" part="choose">${svg(upload, 20)}<span></span></button>
      <p role="status" part="status"></p>
      <ul part="queue" aria-live="off"></ul>
      <button type="button" part="start" hidden></button>
    </div>`,
      base +
        `
      [part=choose]{width:100%;min-height:64px;border:1px dashed var(--grow-border);color:var(--grow-focus);
        background:var(--grow-surface);font-weight:600;transition:background-color var(--grow-time-color)}
      [part=choose][data-over]{background:var(--grow-soft);border-color:var(--grow-active)}
      p{font-size:13px;margin:8px 0;color:var(--grow-muted);overflow-wrap:anywhere}p:empty{display:none}
      ul{list-style:none;padding:0;margin:0}
      li{display:flex;align-items:center;gap:3px;padding-block:8px;border-bottom:1px solid var(--grow-line)}
      li>div{flex:1;min-width:0;padding-inline-end:5px}
      [part=file-name]{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:ltr;text-align:match-parent}
      [part=state]{font-size:12px;color:var(--grow-muted);overflow-wrap:anywhere}
      [data-state=failed] [part=state]{color:var(--grow-danger)}
      [part=progress]{margin-block-start:6px;display:block;height:4px;background:var(--grow-line);border-radius:2px;overflow:hidden}
      [part=progress] i{display:block;height:100%;background:var(--grow-active);transform-origin:left center;transition:transform .14s var(--grow-ease)}
      :host(:dir(rtl)) [part=progress] i{transform-origin:right center}
      [part=start]{margin-top:10px;background:var(--grow-accent);color:var(--grow-on-accent);padding-inline:15px;font-weight:620}
      [part=start]:enabled:is(:hover,:active){background:var(--grow-accent);filter:brightness(.95)}
    `
    )
    this.#input = root.querySelector('input')
    this.#title = root.querySelector('[part=choose] span')
    this.#trigger = root.querySelector('[part=choose]')
    this.#list = root.querySelector('ul')
    this.#status = root.querySelector('p')
    this.#trigger.onclick = () => {
      if (!this.disabled) this.#input.click()
    }
    this.#input.onchange = () => {
      this.add(this.#input.files)
      this.#input.value = ''
    }
    root.querySelector('[part=start]').onclick = () => this.start()
    this.#trigger.ondragover = (e) => {
      if (!this.disabled && e.dataTransfer?.types.includes('Files')) {
        e.preventDefault()
        this.#trigger.toggleAttribute('data-over', true)
      }
    }
    this.#trigger.ondragleave = () => this.#trigger.removeAttribute('data-over')
    this.#trigger.ondrop = (e) => {
      e.preventDefault()
      this.#trigger.removeAttribute('data-over')
      this.add(e.dataTransfer?.files || [])
    }
    this.#list.onclick = (e) => {
      const button = e.target.closest('button')
      if (!button || this.disabled) return
      const row = button.closest('li')
      const id = Number(row.dataset.id),
        action = button.getAttribute('part')
      if (action === 'remove') {
        const next = row.nextElementSibling || row.previousElementSibling
        this.removeFile(id)
        const fallback = next || this.#trigger
        fallback.focus()
      } else if (action === 'cancel') this.cancel(id)
      else this.retry(id)
    }
  }
  get label() {
    return this.getAttribute('label') || ''
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get accept() {
    return this.getAttribute('accept') || ''
  }
  set accept(v) {
    this.setAttribute('accept', v)
  }
  get multiple() {
    return this.hasAttribute('multiple')
  }
  set multiple(v) {
    this.toggleAttribute('multiple', v)
  }
  get auto() {
    return this.hasAttribute('auto')
  }
  set auto(v) {
    this.toggleAttribute('auto', v)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', v)
  }
  get limit() {
    return rounded(this, 'limit', 8, 1, 1000)
  }
  set limit(v) {
    this.setAttribute('limit', v)
  }
  get maxBytes() {
    return rounded(this, 'max-bytes', 0, 0, Number.MAX_SAFE_INTEGER)
  }
  set maxBytes(v) {
    this.setAttribute('max-bytes', v)
  }
  get concurrency() {
    return rounded(this, 'concurrency', 2, 1, 8)
  }
  set concurrency(v) {
    this.setAttribute('concurrency', v)
  }
  get upload() {
    return this.#upload
  }
  set upload(v) {
    if (v != null && typeof v !== 'function') throw new TypeError('Expected an upload function')
    this.#upload = v
    if (this.isConnected) {
      this.#paint()
      if (this.auto) this.start()
    }
  }
  get items() {
    return [...this.#items.values()].map((r) => this.#snapshot(r))
  }
  #change(reason, ids) {
    emit(this, 'grow-queue-change', { reason, ids: [...ids], items: this.items })
  }
  #snapshot({ id, file, state, progress, result, error }) {
    return { id, file, state, progress, result, error }
  }
  connectedCallback() {
    bindLanguage(this, () => this.#paint())
    this.#paint()
    if (this.auto) this.start()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#running = false
    for (const entry of this.#items.values()) if (entry.controller) this.#abort(entry)
  }
  attributeChangedCallback() {
    if (!this.isConnected) return
    this.#paint()
    if (this.auto || this.#running) this.start()
  }
  focus(options) {
    this.#trigger.focus(options)
  }
  add(files) {
    if (this.disabled) return []
    const ids = []
    let rejected = 0
    for (const file of Array.from(files)) {
      if (!file || typeof file.name !== 'string' || !Number.isFinite(file.size))
        throw new TypeError('Expected File objects')
      const reason =
        this.#items.size >= this.limit || (!this.multiple && this.#items.size)
          ? 'limit'
          : this.maxBytes && file.size > this.maxBytes
            ? 'size'
            : !accepted(file, this.accept)
              ? 'type'
              : ''
      if (reason) {
        emit(this, 'grow-reject', { file, reason })
        rejected++
        continue
      }
      const item = { id: ++this.#next, file, state: 'queued', progress: 0 }
      this.#items.set(item.id, item)
      ids.push(item.id)
      item.row = this.#row(item)
      this.#list.append(item.row)
    }
    this.#paint()
    if (rejected) this.#status.textContent = msg(this, '{} 个文件未加入队列', rejected)
    if (this.auto || this.#running) this.start()
    if (ids.length) this.#change('add', ids)
    return ids
  }
  #row(item) {
    const row = make('li', 'file')
    row.tabIndex = -1
    row.dataset.id = String(item.id)
    row.innerHTML = `<div><bdi part="file-name"></bdi><span part="state"></span>
      <span part="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></span></div>
      <button type="button" part="cancel">${svg(close, 16)}</button><button type="button" part="retry">${svg(replay, 16)}</button>
      <button type="button" part="remove">${svg(close, 16)}</button>`
    const name = row.querySelector('bdi')
    name.textContent = name.title = item.file.name
    item.bar = row.querySelector('[part=progress]')
    item.bar.setAttribute('aria-label', item.file.name)
    item.stateLabel = row.querySelector('[part=state]')
    return row
  }
  #paint() {
    this.#input.multiple = this.multiple
    this.#input.accept = this.accept
    this.#input.disabled = this.#trigger.disabled = this.disabled
    this.#title.textContent = this.label || msg(this, '选择或拖入文件')
    const start = this.shadowRoot.querySelector('[part=start]')
    const list = [...this.#items.values()]
    const pending = list.some((i) => i.state === 'queued')
    start.textContent = msg(this, '开始上传')
    start.disabled = this.disabled || !this.upload || !pending
    start.hidden = !list.length || this.auto || !this.upload
    this.#status.textContent = !list.length
      ? ''
      : !this.upload
        ? msg(this, '文件保留在本地')
        : msg(this, '已完成 {}', list.filter((i) => i.state === 'done').length + ' / ' + list.length)
    for (const item of list) this.#update(item)
  }
  #update(item) {
    const { row, state, progress, file, error } = item
    const focused = this.shadowRoot.activeElement
    const percent = Math.round(progress * 100)
    row.dataset.state = state
    item.stateLabel.textContent =
      msg(this, states[state]) + (state === 'uploading' ? ' ' + percent + '%' : error ? ' · ' + error : '')
    item.bar.hidden = state !== 'uploading'
    item.bar.setAttribute('aria-valuenow', percent)
    item.bar.firstElementChild.style.transform = 'scaleX(' + progress + ')'
    for (const [key, label, show] of [
      ['cancel', '取消上传', state === 'uploading'],
      ['retry', '重试', state === 'failed' || state === 'cancelled'],
      ['remove', '移除文件', state !== 'uploading']
    ]) {
      const action = row.querySelector('[part=' + key + ']')
      action.hidden = !show
      action.disabled = this.disabled || (key === 'retry' && !this.upload)
      action.setAttribute('aria-label', msg(this, label) + ' ' + file.name)
    }
    // A disappearing action must not drop focus to the page, or hand it
    // straight to Remove while the user may still be holding Enter.
    if (focused?.hidden && row.contains(focused) && row.isConnected) row.focus({ preventScroll: true })
  }
  start() {
    if (!this.isConnected || this.disabled || !this.upload) return
    this.#running = true
    this.#schedule()
  }
  #schedule() {
    if (this.#pumpQueued) return
    this.#pumpQueued = true
    queueMicrotask(() => {
      this.#pumpQueued = false
      if (!this.#running || !this.isConnected || this.disabled || !this.upload) return
      let active = 0
      for (const it of this.#items.values()) if (it.controller) active++
      for (const it of this.#items.values()) {
        if (active >= this.concurrency) break
        if (it.state !== 'queued') continue
        active++
        this.#send(it)
      }
      this.#running = active > 0
      this.#paint()
    })
  }
  async #send(item) {
    const controller = (item.controller = new AbortController())
    item.state = 'uploading'
    item.progress = 0
    item.error = undefined
    this.#update(item)
    const current = () =>
      item.controller === controller && !controller.signal.aborted && this.#items.has(item.id)
    try {
      const result = await this.upload(item.file, {
        id: item.id,
        signal: controller.signal,
        progress: (fraction) => {
          if (!current() || !Number.isFinite(fraction)) return
          item.progress = Math.max(item.progress, Math.min(1, fraction))
          this.#update(item)
        }
      })
      if (!current()) return
      item.result = result
      item.progress = 1
      item.state = 'done'
    } catch (error) {
      if (!current()) return
      item.error = error instanceof Error ? error.message : undefined
      item.state = 'failed'
    }
    item.controller = null
    this.#paint()
    this.#schedule()
    emit(this, 'grow-upload', this.#snapshot(item))
  }
  #abort(item) {
    const controller = item.controller
    item.controller = null
    item.state = 'cancelled'
    controller?.abort()
    this.#update(item)
  }
  cancel(id) {
    const it = this.#items.get(id)
    if (!it || !['queued', 'uploading'].includes(it.state)) return false
    this.#abort(it)
    this.#schedule()
    emit(this, 'grow-upload', this.#snapshot(it))
    return true
  }
  retry(id) {
    const it = this.#items.get(id)
    if (!it || !['failed', 'cancelled'].includes(it.state) || !this.upload || this.disabled) return false
    it.state = 'queued'
    it.error = undefined
    it.progress = 0
    this.#update(it)
    this.start()
    this.#change('retry', [id])
    return true
  }
  removeFile(id) {
    const it = this.#items.get(id)
    if (!it) return false
    this.#items.delete(id)
    if (it.controller) this.#abort(it)
    it.row.remove()
    this.#paint()
    this.#schedule()
    this.#change('remove', [id])
    return true
  }
  clear() {
    if (!this.#items.size) return
    this.#running = false
    const removed = [...this.#items.values()]
    this.#items.clear()
    for (const it of removed) {
      if (it.controller) this.#abort(it)
      it.row.remove()
    }
    this.#paint()
    this.#change(
      'clear',
      removed.map((it) => it.id)
    )
  }
}
define('grow-uploader', GrowUploader)

// A pointer commits only on release. Assistive activation and Enter use an
// explicit second step so holding a key is never the only route to the action.
export class GrowHoldConfirm extends HTMLElement {
  static observedAttributes = ['label', 'duration', 'disabled', 'done-label']
  #button
  #name
  #fill
  #status
  #pointer
  #start
  #frame
  #armed
  #done = false
  #ready = false
  #hide = () => {
    if (this.ownerDocument.hidden) this.cancel()
  }
  constructor() {
    super()
    const root = mount(
      this,
      `<button type="button" part="control" aria-describedby="help">
      <i part="fill" aria-hidden="true"></i><span part="label"></span><b aria-hidden="true">${svg(check, 18)}</b>
    </button><span id="help" part="hint" role="status"></span>`,
      base +
        `
      button{width:100%;position:relative;isolation:isolate;overflow:clip;border:1px solid var(--grow-border);
        min-height:48px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-weight:620}
      i{position:absolute;inset:0;z-index:-1;transform-origin:left center;transform:scaleX(0);
        background:color-mix(in srgb,var(--grow-accent) 28%,transparent);transition:transform .19s var(--grow-ease)}
      :host(:dir(rtl)) i{transform-origin:right center}
      button[data-active] i{transition:none}
      b{display:none}button[data-done] b{display:flex}
      button[data-ready],button[data-done]{border-color:var(--grow-active)}
      #help{display:block;font-size:12px;text-align:center;color:var(--grow-muted);margin-top:7px;min-height:1.5em}
      @media(prefers-reduced-motion:reduce){i{transform:none!important;opacity:0}button:is([data-ready],[data-done]) i{opacity:1}}
      @media(forced-colors:active){button[data-ready]{border-color:Highlight}}
    `
    )
    const b = (this.#button = root.querySelector('button'))
    this.#fill = root.querySelector('i')
    this.#name = root.querySelector('[part=label]')
    this.#status = root.querySelector('#help')
    b.onpointerdown = (e) => {
      if (this.disabled || this.#done || !e.isPrimary || e.button !== 0 || this.#pointer != null) return
      this.cancel()
      this.#pointer = e.pointerId
      this.#start = performance.now()
      b.setPointerCapture(e.pointerId)
      b.toggleAttribute('data-active', true)
      this.#paint()
      this.#advance()
    }
    const inside = (e) => {
      const r = b.getBoundingClientRect()
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    }
    b.onpointermove = (e) => {
      if (e.pointerId === this.#pointer && !inside(e)) this.cancel()
    }
    b.onpointerup = (e) => {
      if (e.pointerId !== this.#pointer) return
      if (inside(e) && performance.now() - this.#start >= this.duration) this.#commit('hold')
      else this.cancel()
    }
    b.onlostpointercapture = b.onpointercancel = (e) => {
      if (e.pointerId === this.#pointer) this.cancel()
    }
    b.oncontextmenu = (e) => {
      if (this.#pointer != null) e.preventDefault()
    }
    b.onkeydown = (e) => {
      if (e.key === 'Escape') this.cancel()
      if (e.repeat && (e.key === ' ' || e.key === 'Enter')) e.preventDefault()
    }
    b.onblur = () => this.cancel()
    b.onclick = (e) => {
      if (e.detail !== 0 || this.#pointer != null || this.disabled || this.#done) return
      if (this.#armed) this.#commit('activate')
      else {
        this.#armed = setTimeout(() => this.cancel(), 4000)
        this.#paint()
      }
    }
  }
  get label() {
    return this.getAttribute('label') || msg(this, '长按确认')
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', v)
  }
  get duration() {
    return rounded(this, 'duration', 850, 350, 5000)
  }
  set duration(v) {
    this.setAttribute('duration', v)
  }
  get confirmed() {
    return this.#done
  }
  focus(options) {
    this.#button.focus(options)
  }
  connectedCallback() {
    this.ownerDocument.addEventListener('visibilitychange', this.#hide)
    bindLanguage(this, () => this.#paint())
    this.#paint()
  }
  disconnectedCallback() {
    this.ownerDocument.removeEventListener('visibilitychange', this.#hide)
    bindLanguage(this)
    this.cancel()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.cancel()
  }
  #advance = () => {
    if (this.#pointer == null) return
    const fraction = Math.min(1, (performance.now() - this.#start) / this.duration)
    this.#fill.style.transform = 'scaleX(' + fraction + ')'
    if (fraction < 1) this.#frame = requestAnimationFrame(this.#advance)
    else {
      this.#ready = true
      this.#paint()
    }
  }
  #paint() {
    this.#button.disabled = this.disabled
    this.#button.toggleAttribute('data-ready', this.#ready || !!this.#armed)
    this.#button.toggleAttribute('data-done', this.#done)
    this.#button.setAttribute('aria-disabled', String(this.disabled || this.#done))
    this.#name.textContent = this.#done ? this.getAttribute('done-label') || msg(this, '已确认') : this.label
    this.#status.textContent = this.#done
      ? ''
      : this.#armed
        ? msg(this, '再次激活确认，Esc 取消')
        : this.#ready
          ? msg(this, '松开确认，移出取消')
          : this.#pointer != null
            ? msg(this, '保持按住，移出取消')
            : msg(this, '长按后松开，或用键盘确认两次')
  }
  #commit(via) {
    this.#done = true
    this.cancel()
    emit(this, 'confirm', { via })
  }
  cancel() {
    clearTimeout(this.#armed)
    this.#armed = undefined
    cancelAnimationFrame(this.#frame)
    const pointer = this.#pointer
    this.#pointer = undefined
    if (pointer != null && this.#button.hasPointerCapture(pointer))
      this.#button.releasePointerCapture(pointer)
    this.#ready = false
    this.#button.removeAttribute('data-active')
    this.#fill.style.transform = this.#done ? 'scaleX(1)' : 'scaleX(0)'
    this.#paint()
  }
  reset() {
    this.#done = false
    this.cancel()
  }
}
define('grow-hold-confirm', GrowHoldConfirm)
