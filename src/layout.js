import { define, mount } from './core.js'

class Layout extends HTMLElement {
  static observedAttributes = ['gap', 'columns', 'pad']
  constructor(css) {
    super()
    mount(this, '<slot></slot>', css)
  }
  attributeChangedCallback(key, _, value) {
    const prop = '--grow-' + key
    if (value !== null && /^\d+(\.\d+)?$/.test(value)) {
      this.style.setProperty(prop, key === 'columns' ? Math.max(1, Math.floor(+value)) : value + 'px')
    } else this.style.removeProperty(prop)
  }
}

export class GrowStack extends Layout {
  constructor() {
    super(`
      :host{display:flex;flex-direction:column;gap:var(--grow-gap,12px);min-width:0}
      :host([row]){flex-direction:row;align-items:center}
      :host([wrap]){flex-wrap:wrap}
      :host([center]){align-items:center;justify-content:center}
      :host([spread]){justify-content:space-between}
    `)
  }
}

export class GrowGrid extends Layout {
  constructor() {
    super(`
      :host{display:grid;grid-template-columns:repeat(var(--grow-columns,auto-fit),minmax(min(100%,var(--grow-min,230px)),1fr));gap:var(--grow-gap,16px);min-width:0}
      :host([columns]){grid-template-columns:repeat(var(--grow-columns,1),minmax(0,1fr))}
    `)
  }
}

export class GrowCard extends Layout {
  constructor() {
    super(`
      :host{display:block;min-width:0;background:var(--grow-surface);padding:var(--grow-pad,20px);
        border:1px solid var(--grow-line);border-radius:var(--grow-radius-panel);color:var(--grow-fg)}
      :host([raised]){box-shadow:0 2px 5px #00000005,0 10px 32px #0000000c,inset 0 1px #ffffff0b}
      :host([soft]){background:var(--grow-soft);border-color:transparent}
    `)
  }
}

export class GrowBadge extends HTMLElement {
  constructor() {
    super()
    mount(
      this,
      '<slot></slot>',
      `
      :host{display:inline-flex;vertical-align:middle;width:fit-content;gap:6px;white-space:nowrap;
        font-size:12px;line-height:1.5;font-weight:550;align-items:center;letter-spacing:.01em;
        padding:3px 9px;border-radius:99px;color:var(--grow-muted);background:var(--grow-soft)}
      :host([tone="accent"]){color:var(--grow-focus);background:color-mix(in srgb,var(--grow-active) 10%,transparent)}
      :host([tone="secondary"]){color:var(--grow-secondary-active);background:color-mix(in srgb,var(--grow-secondary-active) 8%,transparent)}
      :host([tone="success"]){color:var(--grow-success)}
      :host([tone="warning"]){color:var(--grow-warning)}
      :host([tone="info"]){color:var(--grow-info)}
      :host([tone="danger"]){color:var(--grow-danger);background:color-mix(in srgb,var(--grow-danger) 10%,transparent)}
      :host([dot])::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
    `
    )
  }
}

define('grow-stack', GrowStack)
define('grow-grid', GrowGrid)
define('grow-card', GrowCard)
define('grow-badge', GrowBadge)
