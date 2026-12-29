// Use a detached template to read the same first-party example used by the
// preview. Preserve slots and real elements in each framework's source.
const indent = (s, n = 2) =>
  s
    .split('\n')
    .map((line) => (line ? ' '.repeat(n) + line : ''))
    .join('\n')
const component = (id) =>
  'Grow' +
  id
    .split('-')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('') +
  'Example'
const trimBlock = (source) => {
  const lines = source
    .replace(/^\s*\n/, '')
    .trimEnd()
    .split('\n')
  const margin = Math.min(...lines.filter((s) => s.trim()).map((s) => s.match(/^ */)[0].length))
  return lines.map((line) => line.slice(margin)).join('\n')
}
const packageName = (source) => {
  const file = source.split('/').at(-1).replace(/\.js$/, '')
  return file === 'grow-ui' ? 'grow-ui' : 'grow-ui/' + file
}
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const escapeAttr = (s) => escape(s).replaceAll('"', '&quot;')
function escapeTemplate(s) {
  return s.replaceAll('{', '&#123;').replaceAll('}', '&#125;').replaceAll('@', '&#64;')
}
const domNames = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  maxlength: 'maxLength',
  minlength: 'minLength'
}
function styleObject(el) {
  const entries = Array.from(el.style).map((key) => {
    const prop = key.startsWith('--')
      ? JSON.stringify(key)
      : key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    return prop + ': ' + JSON.stringify(el.style.getPropertyValue(key).trim())
  })
  return 'style={{ ' + entries.join(', ') + ' }}'
}
function printData(value, level = 0) {
  const one = JSON.stringify(value)
  if (!value || typeof value !== 'object' || one.length + level * 2 <= 82) return one
  const list = Array.isArray(value)
  const lines = Object.entries(value).map(
    ([k, val]) => '  '.repeat(level + 1) + (list ? '' : JSON.stringify(k) + ': ') + printData(val, level + 1)
  )
  return (list ? '[' : '{') + '\n' + lines.join(',\n') + '\n' + '  '.repeat(level) + (list ? ']' : '}')
}
function setupScript(body, id) {
  const wrap = /^;\(function\s*\(root\)\s*\{([\s\S]+)\}\)\(document\.querySelector\([\s\S]+\)\)$/
  let script = body.match(wrap)?.[1] ?? body
  script = trimBlock(script)
    .replaceAll('document.querySelector', 'root.querySelector')
    .replace(/document\.getElementById\((\w+)\)/g, "root.querySelector('#' + $1)")
  // Dispose timed work and abort subscriptions when the host unmounts.
  const disposer = script.match(/\nreturn (reset|stop)$/)?.[1]
  if (disposer) script = script.slice(0, script.lastIndexOf('\nreturn '))
  if (id === 'stream') script += '\nreturn () => clearTimeout(timer)'
  return { script, disposer }
}
function read(html, id, lang) {
  const template = document.createElement('template')
  template.innerHTML = html
  let fragment = template.content
  const imports = new Map()
  let body = ''
  for (const node of fragment.querySelectorAll('script')) {
    if (node.src) imports.set(packageName(node.src), '')
    body +=
      node.textContent.replace(
        /^[ \t]*import\s+(?:(\{[^}]+\})\s+from\s+)?['"]([^'"]+)['"];?[ \t]*$/gm,
        (_, names, src) => {
          imports.set(packageName(src), names || '')
          return ''
        }
      ) + '\n'
    node.remove()
  }
  if (fragment.firstElementChild?.hasAttribute('data-grow-example')) fragment = fragment.firstElementChild
  const data = []
  function element(node) {
    if (node.nodeType === 3) {
      const s = escape(node.data)
      return lang === 'angular' || lang === 'svelte' ? escapeTemplate(s) : s
    }
    if (node.nodeType !== 1) return ''
    const name = node.localName
    const props = []
    for (const { name: key, value } of node.attributes) {
      if (lang === 'react' && key === 'style') {
        props.push(styleObject(node))
        continue
      }
      let prop = key
      if (lang !== 'angular' && /^\s*[\[{]/.test(value)) {
        const json = JSON.parse(value)
        if (key === 'value' && name === 'grow-select') prop = 'values'
        const label = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase()) + 'Data'
        const field = data.some((x) => x.label === label) ? label + data.length : label
        data.push({ label: field, json })
        props.push(lang === 'vue' ? ':' + prop + '.prop="' + field + '"' : prop + '={' + field + '}')
        continue
      }
      if (!value && key !== 'alt' && !key.startsWith('data-')) {
        if (lang === 'vue' && key.includes('-')) props.push(key)
        else if (lang === 'vue') props.push(':' + key + '="true"')
        else if (lang === 'svelte' && !key.includes('-')) props.push(key + '={true}')
        else props.push(key)
        continue
      }
      if (lang === 'react' && !name.startsWith('grow-')) prop = domNames[key] ?? key
      let text = escapeAttr(value)
      if (lang === 'svelte' || lang === 'angular') text = escapeTemplate(text)
      props.push(prop + '="' + text + '"')
    }
    const open = '<' + name + (props.length ? ' ' + props.join(' ') : '')
    if (name === 'img') return open + ' />'
    return open + '>' + [...node.childNodes].map(element).join('') + '</' + name + '>'
  }
  const markup = trimBlock([...fragment.childNodes].map(element).join(''))
  const source = [...imports]
    .map(([path, names]) => 'import ' + (names ? names + ' from ' : '') + "'" + path + "'")
    .join('\n')
  const declarations = data.map(({ label, json }) => 'const ' + label + ' = ' + printData(json)).join('\n')
  const { script, disposer } = setupScript(body.trim(), id)
  return { source, markup, declarations, script, disposer, name: component(id), id }
}

// Common stateful examples use the framework's ordinary binding syntax.
// More complex examples reuse their full, scoped DOM handlers below.
const reactBodies = {
  button: `  const [following, setFollowing] = useState(false)
  const [liked, setLiked] = useState(false)

  return (
    <grow-stack row gap="12">
      <grow-button
        aria-pressed={String(following)}
        onClick={() => setFollowing(on => !on)}>
        <grow-icon name={following ? 'check' : 'plus'} size="17" animated />
        {following ? '已关注' : '关注'}
      </grow-button>
      <grow-button
        variant="secondary" aria-pressed={String(liked)}
        onClick={() => setLiked(on => !on)}>
        <grow-icon name="heart" size="17" filled={liked} animated />
        {liked ? '已收藏' : '收藏'}
      </grow-button>
    </grow-stack>
  )`,
  switch: `  const [messages, setMessages] = useState(true)
  const [sound, setSound] = useState(false)

  return (
    <grow-stack row gap="26">
      <grow-switch aria-label="消息通知" checked={messages}
        onChange={event => setMessages(event.currentTarget.checked)} />
      <grow-switch aria-label="声音提醒" checked={sound}
        onChange={event => setSound(event.currentTarget.checked)} />
    </grow-stack>
  )`,
  slider: `  const [volume, setVolume] = useState(68)

  return (
    <grow-slider label="音量" min="0" max="100" step="1"
      value={String(volume)}
      onInput={event => setVolume(event.currentTarget.valueAsNumber)} />
  )`,
  stepper: `  const [total, setTotal] = useState(76)

  return (
    <grow-stack gap="10">
      <grow-stepper name="tickets" label="电影票" min="1" max="6"
        value="2" required onInput={event => {
          const input = event.currentTarget
          setTotal(input.validity.valid ? input.valueAsNumber * 38 : null)
        }} />
      <grow-badge role="status">
        {total === null ? '请选择 1 到 6 张票' : '合计 ¥' + total}
      </grow-badge>
    </grow-stack>
  )`,
  cascader: `  const [labels, setLabels] = useState([])
  const [showAim, setShowAim] = useState(true)

  return (
    <grow-stack gap="16" style={{ width: 'min(100%, 360px)' }}>
      <grow-cascader
        label="配送地区" name="area" placeholder="选择省 / 市 / 区"
        searchable clearable options={optionsData} show-aim={showAim}
        onChange={event => setLabels(event.currentTarget.labels)}
      />
      <grow-switch checked={showAim}
        onChange={event => setShowAim(event.currentTarget.checked)}>
        显示斜移保护区
      </grow-switch>
      <output aria-live="polite">
        {labels.length ? '已选择 ' + labels.join(' · ') : '还未选择地区'}
      </output>
    </grow-stack>
  )`,
  'date-picker': `  const [day, setDay] = useState('2021-09-17')
  const [trip, setTrip] = useState('2027-03-30/2027-04-03')

  return (
    <grow-stack gap="16" style={{ width: 'min(100%, 360px)' }}>
      <grow-date-picker label="纪念日" name="anniversary"
        hint="点年份可输入四位年份" value={day}
        onChange={event => setDay(event.currentTarget.value)} />
      <grow-date-picker label="旅行日期" name="trip" mode="range"
        hint="选齐起止日后生效，取消保留原值" value={trip}
        onChange={event => setTrip(event.currentTarget.value)} />
    </grow-stack>
  )`,
  rating: `  const [score, setScore] = useState(4)
  const labels = ['未评分', '很不满意', '不太满意', '一般', '满意', '很满意']

  return (
    <grow-stack gap="8">
      <grow-rating label="这次体验如何？" value={String(score)} clearable
        onChange={event => setScore(event.currentTarget.valueAsNumber)} />
      <grow-badge role="status">{labels[score]}</grow-badge>
    </grow-stack>
  )`
}

const vueBodies = {
  button: [
    `const following = ref(false)
const liked = ref(false)`,
    `<grow-stack row gap="12">
  <grow-button :aria-pressed="String(following)" @click="following = !following">
    <grow-icon :name="following ? 'check' : 'plus'" size="17" animated></grow-icon>
    {{ following ? '已关注' : '关注' }}
  </grow-button>
  <grow-button variant="secondary" :aria-pressed="String(liked)" @click="liked = !liked">
    <grow-icon name="heart" size="17" :filled="liked ? '' : null" animated></grow-icon>
    {{ liked ? '已收藏' : '收藏' }}
  </grow-button>
</grow-stack>`
  ],
  cascader: [
    `const showAim = ref(true)
const labels = ref([])`,
    `<grow-stack gap="16" style="width:min(100%,360px)">
  <grow-cascader label="配送地区" name="area" searchable clearable
    placeholder="选择省 / 市 / 区" :options.prop="optionsData"
    :show-aim="showAim ? '' : null" @change="labels = $event.detail.labels">
  </grow-cascader>
  <grow-switch :checked="showAim" @change="showAim = $event.currentTarget.checked">
    显示斜移保护区
  </grow-switch>
  <output aria-live="polite">
    {{ labels.length ? '已选择 ' + labels.join(' · ') : '还未选择地区' }}
  </output>
</grow-stack>`
  ],
  'date-picker': [
    `const day = ref('2021-09-17')
const trip = ref('2027-03-30/2027-04-03')`,
    `<grow-stack gap="16" style="width:min(100%,360px)">
  <grow-date-picker name="anniversary" label="纪念日" hint="点年份可输入四位年份"
    :value="day" @change="day = $event.currentTarget.value"></grow-date-picker>
  <grow-date-picker mode="range" name="trip" label="旅行日期"
    :value="trip" @change="trip = $event.currentTarget.value"></grow-date-picker>
</grow-stack>`
  ],
  switch: [
    `const messages = ref(true)
const sound = ref(false)`,
    `<grow-stack row gap="26">
  <grow-switch aria-label="消息通知" :checked="messages"
    @change="messages = $event.currentTarget.checked"></grow-switch>
  <grow-switch aria-label="声音提醒" :checked="sound"
    @change="sound = $event.currentTarget.checked"></grow-switch>
</grow-stack>`
  ]
}

// Event bindings made by React effects are also removed on the development
// Strict Mode mount/unmount cycle. Keep callbacks within this component root.
function react({ name, source, declarations, script, disposer, markup, id }) {
  if (reactBodies[id])
    return `import { useState } from 'react'
${source}

export default function ${name}() {
${reactBodies[id]}
}${declarations ? '\n\n' + declarations : ''}`
  let connect = ''
  if (script) {
    const statements = script.replace(
      /\b([A-Za-z_$][\w$]*(?:\.querySelector(?:All)?\([^()]+\))?)\.addEventListener\(/g,
      'listen($1, '
    )
    const controller = statements.includes('listen(')
    const pre = controller
      ? `    const task = new AbortController()
    const listen = (node, type, handler, options) =>
      node.addEventListener(type, handler, { ...options, signal: task.signal })
`
      : ''
    const cleanup = [
      controller ? '      task.abort()' : '',
      disposer ? '      ' + disposer + '()' : ''
    ].filter(Boolean)
    const work = statements.replace(/\nreturn \(\) => clearTimeout\(timer\)$/, () => {
      cleanup.push('      clearTimeout(timer)')
      return ''
    })
    connect = `  const host = useRef(null)
  useEffect(() => {
    const root = host.current
${pre}${indent(work, 4)}
${cleanup.length ? '    return () => {\n' + cleanup.join('\n') + '\n    }\n' : ''}  }, [])

`
  }
  return (
    (script ? "import { useEffect, useRef } from 'react'\n" : '') +
    source +
    '\n\n' +
    (declarations ? declarations + '\n\n' : '') +
    `export default function ${name}() {
${connect}  return (
    <div${script ? ' ref={host}' : ''}>
${indent(markup, 6)}
    </div>
  )
}`
  )
}

function vue({ source, declarations, script, disposer, markup, id }) {
  if (vueBodies[id]) {
    const [state, view] = vueBodies[id]
    return `<script setup>
import { ref } from 'vue'
${source}

${state}${declarations ? '\n\n' + declarations : ''}
</script>

<template>
${indent(view)}
</template>`
  }
  const work = script
  const cleanup = disposer || work.includes('return () => clearTimeout')
  const connect = script
    ? `
const host = ref(null)
${
  cleanup
    ? `let dispose
function connect(root) {
${indent(work)}
${disposer ? '  return ' + disposer + '\n' : ''}}
onMounted(() => { dispose = connect(host.value) })
onBeforeUnmount(() => dispose?.())`
    : `onMounted(() => {
  const root = host.value
${indent(work)}
})`
}
`
    : ''
  return `<script setup>
${script ? 'import { ref, onMounted' + (cleanup ? ', onBeforeUnmount' : '') + " } from 'vue'\n" : ''}${source}
${declarations ? '\n' + declarations + '\n' : ''}${connect}</script>

<template>
  <div${script ? ' ref="host"' : ''}>
${indent(markup, 4)}
  </div>
</template>`
}
function svelte({ source, declarations, script, disposer, markup }) {
  const lines = [
    script ? "import { onMount } from 'svelte'" : '',
    source,
    declarations ? '\n' + declarations : ''
  ]
  if (script)
    lines.push(`
let root
onMount(() => {
${indent(script)}
${disposer ? '  return ' + disposer + '\n' : ''}})`)
  return `<script>
${indent(lines.filter(Boolean).join('\n'))}
</script>

<div${script ? ' bind:this={root}' : ''}>
${indent(markup)}
</div>`
}
function angular({ source, script, disposer, markup, name, id }) {
  const symbols = script ? ', ElementRef, inject, AfterViewInit, OnDestroy' : ''
  const work = script
    .replace(/function (\w+)\((delta|screen)\)/g, 'function $1($2: number)')
    .replace(/(^|\s)(el|event) =>/g, '$1($2: any) =>')
    .replace(
      /\((e|el|event|item|i)(, index)?\) =>/g,
      (_, x, index) => '(' + x + ': any' + (index ? ', index: number' : '') + ') =>'
    )
    .replace('let timer\n', 'let timer: ReturnType<typeof setTimeout> | undefined\n')
    .replace('let url,', "let url = '',")
    .replace('const results = {', 'const results: Record<string, string> = {')
    .replace('const modes = {', 'const modes: Record<string, [number,string,number,string,string]> = {')
    .replace(
      "Array.from(root.querySelectorAll('grow-card'))",
      "Array.from<HTMLElement>(root.querySelectorAll('grow-card'))"
    )
    .replaceAll('.textContent.includes(', '.textContent?.includes(')
    .replace('Array.from(picker.children)', 'Array.from<HTMLOptionElement>(picker.children)')
    .replace(' = active.label', " = active?.label ?? ''")
    .replace('.forEach(el =>', ".forEach((el: HTMLElementTagNameMap['grow-switch']) =>")
  const cleanup = disposer || work.includes('return () => clearTimeout')
  const body = script
    ? ` implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>)
  private dispose?: () => void

  ngAfterViewInit() {
${
  cleanup
    ? `    this.dispose = this.connect(this.host.nativeElement)
  }

  private connect(root: any) {
${indent(work, 4)}
${disposer ? '    return ' + disposer + '\n' : ''}`
    : '    const root = this.host.nativeElement\n' + indent(work, 4) + '\n'
}  }

  ngOnDestroy() {
    this.dispose?.()
  }
}`
    : ' {}'
  return `import { Component, CUSTOM_ELEMENTS_SCHEMA${symbols} } from '@angular/core'
${source}

@Component({
  selector: 'example-${id}',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
${indent(markup.replaceAll('\\', '\\\\').replaceAll('`', '\\`').replaceAll('\${', '\\\${'), 4)}
  \`
})
export class ${name}${body}`
}

export function standaloneHTML(html, id) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>grow-${id}</title>
  <style>
    :root { --grow-font: "PingFang SC", "Helvetica Neue", Arial, sans-serif; }
    body { margin: 0; padding: 20px; color: var(--grow-fg); background: var(--grow-canvas); font: 16px/1.6 var(--grow-font); }
    main { max-width: 44rem; margin: auto; }
  </style>
</head>
<body>
<main>
${html}
</main>
</body>
</html>`
}
function swift(html, id) {
  const source = standaloneHTML(html, id)
  return `import SwiftUI
import WebKit

struct ${component(id)}: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let view = WKWebView(frame: .zero)
        view.isOpaque = false
        view.backgroundColor = .clear
        let html = #"""
${indent(source, 8)}
        """#
        view.loadHTMLString(html, baseURL: nil)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    static func dismantleUIView(_ view: WKWebView, coordinator: ()) {
        view.stopLoading()
    }
}`
}
export function sampleCode(html, id, lang) {
  if (lang === 'html') return standaloneHTML(html, id)
  if (lang === 'swift') return swift(html, id)
  const renderer = { react, vue, svelte, angular }[lang]
  if (!renderer) throw new TypeError('Unknown example language')
  return renderer(read(html, id, lang))
}
