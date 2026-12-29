import { svg, checkmark } from '../icons/internal.js'
import { minus } from '../icons/paths/core.js'
import { arrowUp, arrowDown, chevronsUpDown } from '../icons/paths/ui.js'
import { define, emit, mount, bindLanguage, message as msg, inheritedLocale } from './core.js'

const base = `
  :host{display:block;min-width:0;width:100%;max-width:100%;font-size:var(--grow-type-label);
    line-height:1.55;color:var(--grow-fg);overflow-wrap:anywhere}
  .sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);white-space:nowrap;overflow:hidden}
`
const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const list = (value) => (Array.isArray(value) ? value : [])
function text(value, empty = '—') {
  return ['string', 'boolean', 'number', 'bigint'].includes(typeof value) &&
    value !== '' &&
    !(typeof value === 'number' && !Number.isFinite(value))
    ? String(value)
    : empty
}
function integer(el, key, fallback, min, max) {
  const raw = el.getAttribute(key)
  return raw?.trim() && Number.isFinite(+raw) ? Math.max(min, Math.min(max, Math.floor(+raw))) : fallback
}
function parse(value) {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}
function make(tag, part, content) {
  const el = document.createElement(tag)
  if (part) el.part.add(part)
  if (content != null) el.textContent = content
  return el
}
function flag(Type, ...keys) {
  for (const key of keys)
    Object.defineProperty(Type.prototype, key, {
      get() {
        return this.hasAttribute(key)
      },
      set(value) {
        this.toggleAttribute(key, !!value)
      }
    })
}
function label(el, fallback) {
  return el.getAttribute('label') || el.getAttribute('aria-label') || msg(el, fallback)
}
class DataElement extends HTMLElement {
  connectedCallback() {
    bindLanguage(this, () => this.render())
    this.render()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render()
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
}

function keyed(row, key) {
  return Object.hasOwn(row, key) ? row[key] : null
}
function orderValue(row, column) {
  const raw = keyed(row, column.key)
  if (raw == null || raw === '' || typeof raw === 'object') return null
  if (column.numeric) {
    const number = Number(raw)
    return Number.isFinite(number) ? number : null
  }
  return text(raw, '')
}

// Sorting never mutates the incoming rows. Equal values retain source order,
// and missing cells stay at the bottom in either direction.
function ordered(rows, column, order, locale) {
  if (!column) return rows.slice()
  let collator
  try {
    collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
  } catch {
    collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' })
  }
  return rows
    .map((row, index) => ({ row, index, key: orderValue(row, column) }))
    .sort((a, b) => {
      if (a.key === null || b.key === null) return (a.key === null) - (b.key === null) || a.index - b.index
      const difference = column.numeric ? a.key - b.key : collator.compare(a.key, b.key)
      return difference * (order === 'asc' ? 1 : -1) || a.index - b.index
    })
    .map((entry) => entry.row)
}

export class GrowTable extends DataElement {
  static observedAttributes = [
    'columns',
    'rows',
    'row-key',
    'selected-keys',
    'selectable',
    'sort-key',
    'sort-order',
    'label',
    'aria-label',
    'empty-text',
    'locale',
    'loading'
  ]
  #columns = []
  #rows = []
  #ordered = []
  #selected = new Set()
  #box
  #table
  #all
  #checks = []
  #sorting = false
  #resize = new ResizeObserver(() => this.#overflow())

  constructor() {
    super()
    const root = mount(
      this,
      `<div part="viewport"><table part="table"><thead part="head"></thead>
        <tbody part="body"></tbody></table></div><span class="sr" role="status"></span>`,
      base +
        `
      [part=viewport]{overflow:auto;max-height:var(--grow-table-height,none);border:1px solid var(--grow-line);
        border-radius:var(--grow-radius-control);scrollbar-width:thin;scrollbar-color:var(--grow-border) transparent;
        background:var(--grow-surface);scroll-padding-top:46px}
      [part=viewport]:focus-visible{outline-offset:1px}
      table{width:100%;border-spacing:0;text-align:start;font-size:inherit;line-height:1.5}
      th,td{padding:10px 14px;max-width:42ch;text-align:start;vertical-align:middle;font-weight:400;min-height:44px}
      thead th{position:sticky;z-index:1;top:0;white-space:nowrap;color:var(--grow-muted);font-weight:550;
        font-size:13px;background:var(--grow-soft);height:44px;border-bottom:1px solid var(--grow-line)}
      th[aria-sort]{color:var(--grow-focus)}
      tbody th{font-weight:550}
      [part=cell]:not([data-numeric]){min-width:6.5em}
      tbody :is(th,td){height:46px}
      tr+tr>:is(th,td){border-top:1px solid var(--grow-line)}
      tr[data-selected]{background:color-mix(in srgb,var(--grow-accent) 12%,var(--grow-surface))}
      [data-numeric]{font-variant-numeric:tabular-nums;white-space:nowrap}
      [part=select],[data-sort]{padding:0;max-width:none}
      [part=select]{width:44px}
      label,button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;
        vertical-align:middle;cursor:pointer;touch-action:manipulation}
      button{width:100%;background:none;border:0;padding:6px 14px;font-weight:inherit;gap:7px;justify-content:inherit}
      button:focus-visible{outline-offset:-3px}
      button svg{color:var(--grow-muted);flex:none}
      [aria-sort] button svg{color:currentColor}
      [aria-sort=ascending] button path:last-child,[aria-sort=descending] button path:first-child{visibility:hidden}
      label{position:relative}
      label svg{position:absolute;color:var(--grow-on-accent)}
      input:not(:indeterminate)+[part=mixed]{display:none}
      input{appearance:none;display:grid;place-items:center;width:18px;height:18px;border-radius:5px;
        cursor:pointer;border:1px solid var(--grow-border);background:var(--grow-surface);
        transition:background-color var(--grow-time-press)}
      input:disabled{opacity:.45;cursor:not-allowed}
      input:checked,input:indeterminate{background:var(--grow-accent);border-color:var(--grow-active);color:var(--grow-on-accent)}
      [part=empty]{text-align:center;padding:26px 12px;color:var(--grow-muted)}
      @media(hover:hover){button:hover{background:color-mix(in srgb,var(--grow-fg) 5%,transparent)}}
      @media(forced-colors:active){input{appearance:auto}label svg{display:none}input:disabled{opacity:1}th[aria-sort]{text-decoration:underline}}
    `
    )
    this.#box = root.querySelector('[part=viewport]')
    this.#table = root.querySelector('table')
  }
  get columns() {
    return this.#columns
  }
  set columns(v) {
    this.#columns = list(v)
    if (this.isConnected) this.render()
  }
  get rows() {
    return this.#rows
  }
  set rows(v) {
    this.#rows = list(v).filter(record)
    if (this.isConnected) this.render()
  }
  get rowKey() {
    return this.getAttribute('row-key') || 'id'
  }
  set rowKey(v) {
    this.setAttribute('row-key', v)
  }
  get selectedKeys() {
    return [...this.#selected]
  }
  set selectedKeys(v) {
    this.#selected = new Set(
      list(v)
        .map((value) => text(value, ''))
        .filter(Boolean)
    )
    this.#syncChecks()
  }
  get selectedRows() {
    return this.#checks.filter((entry) => entry.input.checked).map((entry) => entry.row)
  }
  get sortedRows() {
    return this.#ordered.slice()
  }
  get sortKey() {
    return this.getAttribute('sort-key') || ''
  }
  set sortKey(v) {
    if (v) this.setAttribute('sort-key', v)
    else this.removeAttribute('sort-key')
  }
  get sortOrder() {
    return !this.sortKey ? null : this.getAttribute('sort-order') === 'desc' ? 'desc' : 'asc'
  }
  set sortOrder(v) {
    if (v == null) this.sortBy(null)
    else this.setAttribute('sort-order', v)
  }
  sortBy(key, order = 'asc') {
    this.#sorting = true
    this.sortKey = key
    if (key) this.sortOrder = order
    else this.removeAttribute('sort-order')
    this.#sorting = false
    if (this.isConnected) this.render()
  }
  clearSelection() {
    this.selectedKeys = []
  }
  connectedCallback() {
    super.connectedCallback()
    this.#resize.observe(this.#box)
    this.#resize.observe(this.#table)
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#resize.disconnect()
  }
  attributeChangedCallback(name, old, v) {
    if (name === 'columns' || name === 'rows') this[name] = parse(v)
    else if (name === 'selected-keys') this.selectedKeys = parse(v)
    else if (this.isConnected && !this.#sorting) this.render()
  }
  #overflow() {
    const box = this.#box
    const overflow = box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1
    if (overflow) {
      box.tabIndex = 0
      box.setAttribute('role', 'region')
      box.setAttribute('aria-label', label(this, '数据表') + msg(this, '滚动区域'))
    } else {
      box.removeAttribute('tabindex')
      box.removeAttribute('role')
      box.removeAttribute('aria-label')
    }
  }
  #sort(key) {
    const order = key !== this.sortKey ? 'asc' : this.sortOrder === 'asc' ? 'desc' : null
    this.sortBy(order ? key : null, order)
    emit(this, 'sort', { key: this.sortKey, order: this.sortOrder })
  }
  #check(parent, header, key, title, disabled, row) {
    const cell = make(header ? 'th' : 'td', 'select')
    if (header) cell.scope = 'col'
    const area = make('label')
    const input = make('input')
    input.type = 'checkbox'
    input.disabled = disabled
    input.dataset.focus = header ? 'all' : 'row-' + key
    input.setAttribute('aria-label', title)
    if (header) this.#all = input
    else this.#checks.push({ input, key, row })
    input.onchange = () => {
      for (const entry of this.#checks) {
        if (entry.input.disabled || (!header && entry.input !== input)) continue
        if (input.checked) this.#selected.add(entry.key)
        else this.#selected.delete(entry.key)
      }
      this.#syncChecks()
      emit(this, 'change', { selectedKeys: this.selectedKeys, selectedRows: this.selectedRows })
    }
    area.append(input)
    if (header) area.insertAdjacentHTML('beforeend', svg(minus, 16, 'mixed'))
    cell.append(area)
    parent.append(cell)
  }
  #syncChecks() {
    let enabled = 0,
      checked = 0
    for (const { input, key } of this.#checks) {
      input.checked = !input.disabled && this.#selected.has(key)
      checkmark(input.parentNode, input.checked)
      input.closest('tr').toggleAttribute('data-selected', input.checked)
      if (!input.disabled) enabled++
      if (input.checked) checked++
    }
    if (this.#all) {
      this.#all.disabled = !enabled
      this.#all.checked = enabled > 0 && checked === enabled
      this.#all.indeterminate = checked > 0 && checked < enabled
      checkmark(this.#all.parentNode, this.#all.checked)
    }
  }
  #column(cell, column) {
    const align = ['start', 'center', 'end'].includes(column.align)
      ? column.align
      : column.numeric
        ? 'end'
        : 'start'
    cell.style.textAlign = align
    cell.style.justifyContent = align
    cell.toggleAttribute('data-numeric', column.numeric)
    if (Number.isFinite(column.width) && column.width > 0)
      cell.style.minWidth = Math.min(1200, column.width) + 'px'
  }
  render() {
    const focus = this.shadowRoot.activeElement?.dataset.focus
    const columns = this.#columns
      .filter((c) => record(c) && typeof c.key === 'string' && c.key)
      .map((c) => ({
        ...c,
        label: text(c.label, c.key),
        numeric:
          c.type === 'number' ||
          c.numeric === true ||
          (c.type == null &&
            this.#rows.some((r) => typeof keyed(r, c.key) === 'number') &&
            this.#rows.every((r) => keyed(r, c.key) == null || typeof keyed(r, c.key) === 'number'))
      }))
    const sorted = columns.find((c) => c.key === this.sortKey && c.sortable)
    const rows = ordered(
      this.#rows,
      sorted,
      this.sortOrder,
      this.getAttribute('locale') || inheritedLocale(this, this.ownerDocument.documentElement.lang || 'zh-CN')
    )
    this.#ordered = rows
    this.#checks = []
    this.#all = null
    this.#table.setAttribute('aria-label', label(this, '数据表'))
    this.#table.setAttribute('aria-busy', String(this.loading))
    const header = make('tr'),
      body = document.createDocumentFragment()
    const selectable = this.selectable && columns.length > 0
    if (selectable) this.#check(header, true, null, msg(this, '选择当前列表全部可选行'), false)
    for (const column of columns) {
      const th = make('th', 'heading')
      th.scope = 'col'
      this.#column(th, column)
      if (column.sortable) {
        th.dataset.sort = ''
        if (sorted === column)
          th.setAttribute('aria-sort', this.sortOrder === 'asc' ? 'ascending' : 'descending')
        const button = make('button', 'sort', column.label)
        button.type = 'button'
        button.dataset.focus = 'sort-' + column.key
        button.insertAdjacentHTML('beforeend', svg(chevronsUpDown, 16))
        button.onclick = () => this.#sort(column.key)
        th.append(button)
      } else th.textContent = column.label
      header.append(th)
    }
    const ids = new Map()
    const rowKey = this.rowKey
    if (selectable) {
      for (const row of rows) {
        const id = text(keyed(row, rowKey), '')
        ids.set(id, (ids.get(id) ?? 0) + 1)
      }
    }
    if (rows.length && columns.length) {
      for (const row of rows) {
        const tr = make('tr', 'row')
        if (selectable) {
          const id = text(keyed(row, rowKey), '')
          const name = text(keyed(row, columns[0].key), id || msg(this, '此行'))
          this.#check(
            tr,
            false,
            id,
            msg(this, '选择 ') + name,
            !id || ids.get(id) > 1 || row.disabled === true,
            row
          )
        }
        for (const [i, column] of columns.entries()) {
          const value = keyed(row, column.key)
          const display = typeof column.format === 'function' ? column.format(value, row) : value
          const td = make(i === 0 ? 'th' : 'td', 'cell', text(display))
          if (i === 0) td.scope = 'row'
          this.#column(td, column)
          tr.append(td)
        }
        body.append(tr)
      }
    } else {
      const tr = make('tr')
      const td = make(
        'td',
        'empty',
        this.loading ? msg(this, '加载中') : this.getAttribute('empty-text') || msg(this, '暂无记录')
      )
      td.colSpan = Math.max(1, columns.length + (selectable ? 1 : 0))
      tr.append(td)
      body.append(tr)
    }
    this.#table.tHead.replaceChildren(header)
    this.#table.tBodies[0].replaceChildren(body)
    this.#syncChecks()
    this.#overflow()
    const message = sorted
      ? sorted.label + (this.sortOrder === 'asc' ? msg(this, '，升序') : msg(this, '，降序'))
      : msg(this, '原始顺序')
    const live = this.shadowRoot.querySelector('[role=status]')
    if (live.textContent !== message) live.textContent = message
    if (focus) {
      const target = Array.from(this.#table.querySelectorAll('[data-focus]')).find(
        (el) => el.dataset.focus === focus
      )
      target?.focus({ preventScroll: true })
    }
  }
}
flag(GrowTable, 'selectable', 'loading')
define('grow-table', GrowTable)

class Records extends DataElement {
  static observedAttributes = ['items', 'label', 'aria-label']
  #items = []
  get items() {
    return this.#items
  }
  set items(v) {
    this.#items = list(v).filter(record)
    if (this.isConnected) this.render()
  }
  attributeChangedCallback(key, old, v) {
    if (key === 'items') this.items = parse(v)
    else super.attributeChangedCallback()
  }
}

export class GrowDescriptions extends Records {
  static observedAttributes = [...Records.observedAttributes, 'columns']
  constructor() {
    super()
    mount(
      this,
      '<dl part="list"></dl>',
      base +
        `
      :host{container-type:inline-size}
      dl{--count:var(--columns);display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));
        margin:0;gap:16px 24px}
      [part=item]{min-width:0;grid-column:span min(var(--span),var(--count))}
      dt{color:var(--grow-muted);font-size:13px}
      dd{margin:3px 0 0;white-space:pre-line;font-variant-numeric:tabular-nums}
      :host([divided]) [part=item]{padding-bottom:12px;border-bottom:1px solid var(--grow-line)}
      @container(max-width:700px){dl{--count:min(3,var(--columns))}}
      @container(max-width:510px){dl{--count:min(2,var(--columns))}}
      @container(max-width:330px){dl{--count:1;gap:12px}}
    `
    )
  }
  get columns() {
    return integer(this, 'columns', 2, 1, 4)
  }
  set columns(v) {
    this.setAttribute('columns', v)
  }
  render() {
    const dl = this.shadowRoot.querySelector('dl')
    dl.setAttribute('aria-label', label(this, '详细信息'))
    dl.style.setProperty('--columns', this.columns)
    const rows = document.createDocumentFragment()
    for (const item of this.items) {
      const row = make('div', 'item')
      const span = Number.isSafeInteger(item.span) ? Math.max(1, Math.min(item.span, this.columns)) : 1
      row.style.setProperty('--span', span)
      row.append(make('dt', 'label', text(item.label)), make('dd', 'value', text(item.value)))
      rows.append(row)
    }
    dl.replaceChildren(rows)
  }
}
flag(GrowDescriptions, 'divided')
define('grow-descriptions', GrowDescriptions)

export class GrowTimeline extends Records {
  static observedAttributes = [...Records.observedAttributes, 'current', 'reverse']
  constructor() {
    super()
    mount(
      this,
      '<ol part="list" role="list"></ol>',
      base +
        `
      ol{padding:0;margin:0;list-style:none}
      li{position:relative;min-width:0;padding-inline-start:26px;padding-bottom:22px}
      li:last-child{padding-bottom:0}
      li:not(:last-child):before{content:'';position:absolute;inset-inline-start:6px;top:19px;bottom:-3px;
        background:var(--grow-line);width:1px}
      i{position:absolute;inset-inline-start:2px;top:6px;width:9px;height:9px;
        background:var(--grow-surface);border:1.5px solid var(--grow-border);border-radius:50%}
      [aria-current] i{background:var(--grow-active);border-color:var(--grow-active);
        box-shadow:0 0 0 4px color-mix(in srgb,var(--grow-accent) 20%,transparent)}
      [part=header]{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:2px 12px}
      strong{font-weight:550}
      [aria-current] strong{color:var(--grow-focus)}
      [part=time]{color:var(--grow-muted);font-size:var(--grow-type-small);font-variant-numeric:tabular-nums}
      [part=description]{margin-top:4px;color:var(--grow-muted);font-size:13px;white-space:pre-line}
      ::slotted(*){max-width:100%;margin-block-start:8px}
      @media(forced-colors:active){i{border-color:CanvasText}[aria-current] i{outline:2px solid Highlight}}
    `
    )
  }
  get current() {
    return integer(this, 'current', 0, 0, this.items.length)
  }
  set current(v) {
    this.setAttribute('current', v)
  }
  render() {
    const ol = this.shadowRoot.querySelector('ol')
    ol.setAttribute('aria-label', label(this, '时间线'))
    const entries = Array.from(this.items.entries())
    if (this.reverse) entries.reverse()
    const nodes = entries.map(([i, item]) => {
      const li = make('li', 'item')
      if (this.current === i + 1) li.setAttribute('aria-current', 'true')
      const mark = make('i', 'marker')
      mark.setAttribute('aria-hidden', 'true')
      const header = make('div', 'header')
      header.append(make('strong', 'title', text(item.title)))
      if (item.time) {
        const time = make(item.datetime ? 'time' : 'span', 'time', text(item.time))
        if (item.datetime) time.dateTime = text(item.datetime, '')
        header.append(time)
      }
      li.append(mark, header)
      if (item.description) li.append(make('div', 'description', text(item.description)))
      const slot = make('slot')
      slot.name = 'item-' + (i + 1)
      li.append(slot)
      return li
    })
    ol.replaceChildren(...nodes)
  }
}
flag(GrowTimeline, 'reverse')
define('grow-timeline', GrowTimeline)

function decimal(el, key) {
  const raw = el.getAttribute(key)
  return raw?.trim() && Number.isFinite(+raw) ? +raw : null
}
function formatter(locale, options) {
  try {
    return new Intl.NumberFormat(locale, options)
  } catch {
    return new Intl.NumberFormat('zh-CN', options)
  }
}
export class GrowStatistic extends DataElement {
  static observedAttributes = [
    'value',
    'digits',
    'locale',
    'compact',
    'unit',
    'prefix',
    'suffix',
    'change',
    'compare-label',
    'label',
    'aria-label',
    'inverse'
  ]
  constructor() {
    super()
    mount(
      this,
      `<div part="base" role="group" aria-labelledby="heading">
      <div part="label" id="heading"></div>
      <div part="amount"><span part="prefix"></span><strong part="value"></strong><span part="unit"></span><span part="suffix"></span></div>
      <div part="comparison"><span part="comparison-label"></span><span part="change"></span></div>
      <slot></slot>
    </div>`,
      base +
        `
      [part=label],[part=comparison]{font-size:13px;color:var(--grow-muted)}
      [part=amount]{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 4px;margin-block:5px;
        font-variant-numeric:tabular-nums;line-height:1.25}
      strong{font-size:var(--grow-statistic-size,30px);letter-spacing:-.035em;font-weight:650}
      [part=prefix]{font-size:1.15em;font-weight:600}
      [part=unit],[part=suffix]{color:var(--grow-muted)}
      [part=comparison]{display:flex;align-items:baseline;flex-wrap:wrap;gap:8px}
      [part=change]{font-weight:550;font-variant-numeric:tabular-nums;white-space:nowrap}
      [part=change] svg{vertical-align:-.2em}
      [data-trend=good]{color:var(--grow-focus)}
      [data-trend=bad]{color:var(--grow-danger)}
      ::slotted(*){display:block;margin-top:10px;max-width:100%}
    `
    )
  }
  get value() {
    return decimal(this, 'value')
  }
  set value(v) {
    if (v == null) this.removeAttribute('value')
    else this.setAttribute('value', v)
  }
  get change() {
    return decimal(this, 'change')
  }
  set change(v) {
    if (v == null) this.removeAttribute('change')
    else this.setAttribute('change', v)
  }
  get digits() {
    return integer(this, 'digits', 0, 0, 12)
  }
  set digits(v) {
    this.setAttribute('digits', v)
  }
  get formatted() {
    return this.shadowRoot.querySelector('strong').textContent
  }
  render() {
    const pick = (name) => this.shadowRoot.querySelector('[part=' + name + ']')
    const locale = this.locale || inheritedLocale(this, this.ownerDocument.documentElement.lang || 'zh-CN')
    const amount = this.value,
      change = this.change
    const number = formatter(locale, {
      notation: this.compact ? 'compact' : 'standard',
      minimumFractionDigits: this.digits,
      maximumFractionDigits: this.digits
    })
    pick('label').textContent = label(this, '指标')
    pick('value').textContent = amount === null ? '—' : number.format(amount)
    for (const name of ['prefix', 'unit', 'suffix']) {
      const el = pick(name)
      el.textContent = this[name]
      el.hidden = !this[name] || amount === null
    }
    pick('comparison').hidden = amount === null || change === null
    pick('comparison-label').textContent = this.getAttribute('compare-label') || msg(this, '同比')
    const trend = pick('change')
    const direction = this.inverse ? -1 : 1
    trend.dataset.trend = !change ? 'flat' : direction * change > 0 ? 'good' : 'bad'
    // The API accepts percentage points (5 means 5%). Do not display a
    // tiny nonzero delta as zero merely because it rounded to two places.
    const magnitude = formatter(locale, { maximumFractionDigits: 2 })
    const value = Math.abs(change)
    const formatted = value < 0.01 ? '<' + magnitude.format(0.01) : magnitude.format(value)
    if (!change) trend.textContent = msg(this, '持平')
    else {
      const up = change > 0
      trend.innerHTML = svg(up ? arrowUp : arrowDown, 15)
      const sign = make('span', null, up ? '↑' : '↓')
      sign.className = 'sr'
      sign.setAttribute('role', 'img')
      sign.setAttribute('aria-label', up ? msg(this, '上升') : msg(this, '下降'))
      trend.append(sign, ' ' + formatted + '%')
    }
  }
}
for (const key of ['label', 'locale', 'prefix', 'unit', 'suffix'])
  Object.defineProperty(GrowStatistic.prototype, key, {
    get() {
      return this.getAttribute(key) ?? ''
    },
    set(v) {
      this.setAttribute(key, v)
    }
  })
flag(GrowStatistic, 'inverse', 'compact')
define('grow-statistic', GrowStatistic)

let galleryId = 0
export class GrowWaterfall extends DataElement {
  static observedAttributes = ['columns', 'gap', 'min-width', 'label', 'aria-label']
  #list
  #records = new Map()
  #id = ++galleryId
  #serial = 0
  #count = 0
  #frame
  #resize = new ResizeObserver(() => {
    cancelAnimationFrame(this.#frame)
    this.#frame = requestAnimationFrame(() => {
      if (this.isConnected) this.#arrange()
    })
  })
  #children = new MutationObserver((records) => {
    if (
      records.some(
        (record) =>
          record.target === this || (record.type === 'attributes' && record.target.parentElement === this)
      )
    )
      this.layout()
  })
  constructor() {
    super()
    const root = mount(
      this,
      '<div role="list" part="list"></div>',
      base +
        `
      [part=list]{position:relative}
      [part=item]{display:flow-root;position:absolute;top:0;inset-inline-start:0;width:var(--item-width);min-width:0}
      ::slotted(*){display:block;box-sizing:border-box;max-width:100%;margin:0}
      ::slotted(img){width:100%;height:auto;object-fit:cover;border-radius:var(--grow-image-radius,var(--grow-radius-control))}
    `
    )
    this.#list = root.querySelector('[part=list]')
  }
  get columns() {
    return integer(this, 'columns', 3, 1, 12)
  }
  set columns(v) {
    this.setAttribute('columns', v)
  }
  get gap() {
    return integer(this, 'gap', 12, 0, 96)
  }
  set gap(v) {
    this.setAttribute('gap', v)
  }
  get minWidth() {
    return integer(this, 'min-width', 180, 48, 1400)
  }
  set minWidth(v) {
    this.setAttribute('min-width', v)
  }
  get columnCount() {
    return this.#count
  }
  connectedCallback() {
    super.connectedCallback()
    this.#children.observe(this, {
      childList: true,
      attributes: true,
      attributeFilter: ['hidden'],
      subtree: true
    })
    this.#resize.observe(this)
    for (const { row } of this.#records.values()) this.#resize.observe(row)
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#children.disconnect()
    this.#resize.disconnect()
    cancelAnimationFrame(this.#frame)
  }
  render() {
    this.layout()
  }
  layout() {
    this.#list.setAttribute('aria-label', label(this, '图片列表'))
    for (const [item, { previous, row, name }] of this.#records) {
      if (item.parentElement === this && !item.hidden) continue
      this.#resize.unobserve(row)
      row.remove()
      if (item.slot === name) item.slot = previous
      this.#records.delete(item)
    }
    const visible = Array.from(this.children).filter((el) => !el.hidden)
    visible.forEach((item, i) => {
      if (!this.#records.has(item)) {
        const row = make('div', 'item'),
          slot = make('slot')
        row.setAttribute('role', 'listitem')
        slot.name = 'flow-' + this.#id + '-' + ++this.#serial
        this.#records.set(item, { row, name: slot.name, previous: item.slot })
        item.slot = slot.name
        row.append(slot)
        this.#resize.observe(row)
      }
      const { row } = this.#records.get(item)
      if (this.#list.children[i] !== row) this.#list.insertBefore(row, this.#list.children[i] ?? null)
    })
    this.#arrange()
  }
  #arrange() {
    const width = this.#list.clientWidth,
      gap = this.gap
    const count = (this.#count = Math.min(
      this.columns,
      this.#records.size,
      Math.max(1, Math.floor((width + gap) / (this.minWidth + gap)))
    ))
    if (!count || !width) {
      this.#list.style.height = '0px'
      return
    }
    // The slot can be measured before its outer flex container has settled.
    // Use percentages so a shrinking container never overflows between frames.
    this.#list.style.setProperty('--item-width', 'calc((100% - ' + (count - 1) * gap + 'px) / ' + count + ')')
    // Batch the reads before writes. Moving the wrappers keeps transforms on
    // slotted photos available for product-specific interactions.
    const rows = Array.from(this.#list.children)
    const heights = rows.map((row) => row.offsetHeight)
    const bottom = Array(count).fill(0)
    rows.forEach((row, index) => {
      const col = bottom.indexOf(Math.min(...bottom))
      row.style.insetInlineStart = 'calc((100% + ' + gap + 'px) * ' + col + ' / ' + count + ')'
      row.style.top = bottom[col] + 'px'
      bottom[col] += heights[index] + gap
    })
    this.#list.style.height = Math.max(0, Math.max(...bottom) - gap) + 'px'
  }
}
define('grow-waterfall', GrowWaterfall)

export class GrowHighlight extends DataElement {
  static observedAttributes = ['text', 'keywords', 'case-sensitive']
  #words = []
  #count = 0
  #watch = new MutationObserver(() => {
    if (!this.hasAttribute('text')) this.render()
  })
  constructor() {
    super()
    mount(
      this,
      '<span part="text"></span>',
      `
      :host{display:inline;overflow-wrap:anywhere}
      mark{color:inherit;padding:0;border-radius:3px;background:color-mix(in srgb,var(--grow-accent) 34%,var(--grow-surface));
        box-shadow:inset 0 -1px var(--grow-active);box-decoration-break:clone;-webkit-box-decoration-break:clone}
      @media(forced-colors:active){mark{background:Mark;color:MarkText;text-decoration:underline}}
    `
    )
  }
  get text() {
    return this.getAttribute('text') ?? this.textContent
  }
  set text(v) {
    if (v == null) this.removeAttribute('text')
    else this.setAttribute('text', v)
  }
  get keywords() {
    return this.#words.slice()
  }
  set keywords(v) {
    const words = typeof v === 'string' ? v.split(/[,，]/) : list(v)
    this.#words = [
      ...new Set(
        words
          .filter((s) => typeof s === 'string')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    ]
    if (this.isConnected) this.render()
  }
  get caseSensitive() {
    return this.hasAttribute('case-sensitive')
  }
  set caseSensitive(v) {
    this.toggleAttribute('case-sensitive', !!v)
  }
  get count() {
    return this.#count
  }
  connectedCallback() {
    super.connectedCallback()
    this.#watch.observe(this, { subtree: true, childList: true, characterData: true })
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#watch.disconnect()
  }
  attributeChangedCallback(key, old, v) {
    if (key === 'keywords') {
      const decoded = parse(v)
      this.keywords = Array.isArray(decoded) ? decoded : v
    } else super.attributeChangedCallback()
  }
  render() {
    const output = this.shadowRoot.querySelector('span'),
      source = this.text
    this.#count = 0
    if (!source || !this.#words.length) {
      output.textContent = source
      return
    }
    // Literal, longest first at equal positions. Neither the search expression
    // nor the resulting text can inject markup or change the regexp structure.
    const pattern = this.keywords
      .filter((word) => word.length <= source.length)
      .sort((a, b) => b.length - a.length)
      .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|')
    if (!pattern) {
      output.textContent = source
      return
    }
    const matches = new RegExp(pattern, this.caseSensitive ? 'gu' : 'giu')
    const fragment = document.createDocumentFragment()
    let offset = 0
    for (const result of source.matchAll(matches)) {
      const mark = make('mark', 'match', result[0])
      fragment.append(source.slice(offset, result.index), mark)
      offset = result.index + result[0].length
      this.#count++
    }
    fragment.append(source.slice(offset))
    output.replaceChildren(fragment)
  }
}
define('grow-highlight', GrowHighlight)
