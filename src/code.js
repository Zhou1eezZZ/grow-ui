import { define, mount, emit, bindLanguage, message as msg } from './core.js'
import './button.js'
import './icon.js'

export class GrowCode extends HTMLElement {
  #code
  #button
  #timer
  #watch = new MutationObserver(() => this.#paint())
  constructor() {
    super()
    const root = mount(
      this,
      `
      <div part="bar">
        <span></span>
        <grow-button part="copy" variant="ghost" size="sm" aria-label="复制代码">
          <grow-icon name="copy" size="15"></grow-icon><b>复制</b>
        </grow-button>
      </div>
      <pre dir="ltr" tabindex="0" aria-label="代码" part="body"><code></code></pre>
      <small role="status"></small>
    `,
      `
      :host{display:block;min-width:0;max-width:100%;font-size:13px;position:relative;
        background:var(--grow-surface);color:var(--grow-fg);border:1px solid var(--grow-line);
        border-radius:var(--grow-radius-control);overflow:hidden}
      div{display:flex;align-items:center;justify-content:space-between;gap:8px;
        padding:5px 8px 5px 17px;font:12px ui-monospace,monospace;color:var(--grow-muted);
        border-bottom:1px solid var(--grow-line)}
      b{font:500 12px var(--grow-font,system-ui)}
      pre{margin:0;padding:18px 17px;overflow:auto;tab-size:2;white-space:pre-wrap;overflow-wrap:anywhere;outline-offset:-3px;
        font:13px/1.8 ui-monospace,SFMono-Regular,Consolas,monospace}
      code{font:inherit}
      em{color:var(--grow-focus);font-style:normal}
      small{display:block;font-size:12px;color:var(--grow-muted)}
      small:not(:empty){padding:0 17px 14px}
    `
    )
    this.#code = root.querySelector('code')
    this.#button = root.querySelector('grow-button')
    this.#button.addEventListener('click', () => this.copy())
  }
  static observedAttributes = ['language']
  get code() {
    return this.textContent.trim()
  }
  set code(value) {
    this.textContent = value
  }
  connectedCallback() {
    bindLanguage(this, () => this.#labels())
    this.#labels()
    this.#watch.observe(this, { childList: true, subtree: true, characterData: true })
    this.#paint()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#paint()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#watch.disconnect()
    clearTimeout(this.#timer)
  }
  #paint() {
    this.shadowRoot.querySelector('span').textContent = this.getAttribute('language') || 'HTML'
    const pieces = this.code.split(
      /(<\/?[\w-]+|\b(?:import|from|const|let|function|class|export|return|await)\b)/g
    )
    this.#code.replaceChildren(
      ...pieces.map((value, i) => {
        if (i % 2 === 0) return value
        const mark = document.createElement('em')
        mark.textContent = value
        return mark
      })
    )
  }
  #labels() {
    const copied = this.#button.querySelector('grow-icon').name === 'check'
    this.#button.querySelector('b').textContent = msg(this, copied ? '已复制' : '复制')
    this.#button.setAttribute('aria-label', msg(this, copied ? '已复制代码' : '复制代码'))
    const status = this.shadowRoot.querySelector('small')
    if (status.textContent) status.textContent = msg(this, '浏览器没有允许写入剪贴板。请用系统的复制命令。')
  }
  async copy() {
    const original = this.code
    const icon = this.#button.querySelector('grow-icon')
    const status = this.shadowRoot.querySelector('small')
    clearTimeout(this.#timer)
    try {
      await navigator.clipboard.writeText(original)
      icon.name = 'check'
      status.textContent = ''
      this.#labels()
      emit(this, 'grow-copy', { code: original })
      this.#timer = setTimeout(() => {
        icon.name = 'copy'
        this.#labels()
      }, 1850)
      return true
    } catch {
      const selection = getSelection()
      const range = document.createRange()
      range.selectNodeContents(this.#code)
      selection.removeAllRanges()
      selection.addRange(range)
      icon.name = 'copy'
      status.textContent = msg(this, '浏览器没有允许写入剪贴板。请用系统的复制命令。')
      this.#labels()
      return false
    }
  }
}
define('grow-code', GrowCode)
