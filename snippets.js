const d=(t,n=2)=>t.split(`
`).map(e=>e?" ".repeat(n)+e:"").join(`
`),M=t=>"Grow"+t.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join("")+"Example",C=t=>{const n=t.replace(/^\s*\n/,"").trimEnd().split(`
`),e=Math.min(...n.filter(r=>r.trim()).map(r=>r.match(/^ */)[0].length));return n.map(r=>r.slice(e)).join(`
`)},L=t=>{const n=t.split("/").at(-1).replace(/\.js$/,"");return n==="grow-ui"?"grow-ui":"grow-ui/"+n},N=t=>t.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"),z=t=>N(t).replaceAll('"',"&quot;");function q(t){return t.replaceAll("{","&#123;").replaceAll("}","&#125;").replaceAll("@","&#64;")}const D={class:"className",for:"htmlFor",tabindex:"tabIndex",maxlength:"maxLength",minlength:"minLength"};function R(t){return"style={{ "+Array.from(t.style).map(e=>(e.startsWith("--")?JSON.stringify(e):e.replace(/-([a-z])/g,(c,s)=>s.toUpperCase()))+": "+JSON.stringify(t.style.getPropertyValue(e).trim())).join(", ")+" }}"}function j(t,n=0){const e=JSON.stringify(t);if(!t||typeof t!="object"||e.length+n*2<=82)return e;const r=Array.isArray(t),c=Object.entries(t).map(([s,o])=>"  ".repeat(n+1)+(r?"":JSON.stringify(s)+": ")+j(o,n+1));return(r?"[":"{")+`
`+c.join(`,
`)+`
`+"  ".repeat(n)+(r?"]":"}")}function B(t,n){const e=/^;\(function\s*\(root\)\s*\{([\s\S]+)\}\)\(document\.querySelector\([\s\S]+\)\)$/;let r=t.match(e)?.[1]??t;r=C(r).replaceAll("document.querySelector","root.querySelector").replace(/document\.getElementById\((\w+)\)/g,"root.querySelector('#' + $1)");const c=r.match(/\nreturn (reset|stop)$/)?.[1];return c&&(r=r.slice(0,r.lastIndexOf(`
return `))),n==="stream"&&(r+=`
return () => clearTimeout(timer)`),{script:r,disposer:c}}function K(t,n,e){const r=e==="tsx";r&&(e="react");const c=document.createElement("template");c.innerHTML=t;let s=c.content;const o=new Map;let a="";for(const l of s.querySelectorAll("script"))l.src&&o.set(L(l.src),""),a+=l.textContent.replace(/^[ \t]*import\s+(?:(\{[^}]+\})\s+from\s+)?['"]([^'"]+)['"];?[ \t]*$/gm,(g,m,b)=>(o.set(L(b),m||""),""))+`
`,l.remove();s.firstElementChild?.hasAttribute("data-grow-example")&&(s=s.firstElementChild);const u=[];function p(l){if(l.nodeType===3){const i=N(l.data);return e==="angular"||e==="svelte"?q(i):i}if(l.nodeType!==1)return"";const g=l.localName,m=[];for(const{name:i,value:$}of l.attributes){if(e==="react"&&i==="style"){m.push(R(l));continue}let w=i;if(e!=="angular"&&/^\s*[\[{]/.test($)){const V=JSON.parse($);i==="value"&&g==="grow-select"&&(w="values");const T=w.replace(/-([a-z])/g,(E,_)=>_.toUpperCase())+"Data",A=u.some(E=>E.label===T)?T+u.length:T;u.push({label:A,json:V,name:g,prop:w}),m.push(e==="vue"?":"+w+'.prop="'+A+'"':w+"={"+A+"}");continue}if(!$&&i!=="alt"&&!i.startsWith("data-")){e==="vue"&&i.includes("-")?m.push(i):e==="vue"?m.push(":"+i+'="true"'):e==="svelte"&&!i.includes("-")?m.push(i+"={true}"):m.push(i);continue}if(e==="react"&&!g.startsWith("grow-")&&(w=D[i]??i),r&&!g.startsWith("grow-")&&["minLength","maxLength","tabIndex"].includes(w)){m.push(w+"={"+Number($)+"}");continue}let S=z($);(e==="svelte"||e==="angular")&&(S=q(S)),m.push(w+'="'+S+'"')}const b="<"+g+(m.length?" "+m.join(" "):"");return g==="img"?b+" />":b+">"+[...l.childNodes].map(p).join("")+"</"+g+">"}const f=C([...s.childNodes].map(p).join(""));for(const[l,g]of o)g?l==="grow-ui"&&g.trim()==="{ notify }"&&(o.delete(l),o.set("grow-ui/overlays",g)):o.delete(l);const v=l=>o.set("grow-ui/register/"+l.slice(5),"");for(const l of s.querySelectorAll("*"))l.localName.startsWith("grow-")&&v(l.localName);for(const[,l]of a.matchAll(/(?:<|createElement\(['"])(grow-[a-z-]+)/g))v(l);const h=[...o].map(([l,g])=>"import "+(g?g+" from ":"")+"'"+l+"'").join(`
`),y=u.map(({label:l,json:g,name:m,prop:b})=>{const i=r?` satisfies GrowProps<'${m}'>['${b}']`:"";return"const "+l+" = "+j(g)+i}).join(`
`),{script:k,disposer:U}=B(a.trim(),n);return{source:h,markup:f,declarations:y,script:r&&k?F(k,s):k,disposer:U,name:M(n),id:n,typed:r}}const x={button:`  const [following, setFollowing] = useState(false)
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
  )`,switch:`  const [messages, setMessages] = useState(true)
  const [sound, setSound] = useState(false)

  return (
    <grow-stack row gap="26">
      <grow-switch aria-label="消息通知" checked={messages}
        onChange={event => setMessages(event.currentTarget.checked)} />
      <grow-switch aria-label="声音提醒" checked={sound}
        onChange={event => setSound(event.currentTarget.checked)} />
    </grow-stack>
  )`,slider:`  const [volume, setVolume] = useState(68)

  return (
    <grow-slider label="音量" min="0" max="100" step="1"
      value={String(volume)}
      onInput={event => setVolume(event.currentTarget.valueAsNumber)} />
  )`,stepper:`  const [total, setTotal] = useState(76)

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
  )`,cascader:`  const [labels, setLabels] = useState([])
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
  )`,"date-picker":`  const [day, setDay] = useState('2021-09-17')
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
  )`,rating:`  const [score, setScore] = useState(4)
  const labels = ['未评分', '很不满意', '不太满意', '一般', '满意', '很满意']

  return (
    <grow-stack gap="8">
      <grow-rating label="这次体验如何？" value={String(score)} clearable
        onChange={event => setScore(event.currentTarget.valueAsNumber)} />
      <grow-badge role="status">{labels[score]}</grow-badge>
    </grow-stack>
  )`},H={button:[`const following = ref(false)
const liked = ref(false)`,`<grow-stack row gap="12">
  <grow-button :aria-pressed="String(following)" @click="following = !following">
    <grow-icon :name="following ? 'check' : 'plus'" size="17" animated></grow-icon>
    {{ following ? '已关注' : '关注' }}
  </grow-button>
  <grow-button variant="secondary" :aria-pressed="String(liked)" @click="liked = !liked">
    <grow-icon name="heart" size="17" :filled="liked ? '' : null" animated></grow-icon>
    {{ liked ? '已收藏' : '收藏' }}
  </grow-button>
</grow-stack>`],cascader:[`const showAim = ref(true)
const labels = ref([])`,`<grow-stack gap="16" style="width:min(100%,360px)">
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
</grow-stack>`],"date-picker":[`const day = ref('2021-09-17')
const trip = ref('2027-03-30/2027-04-03')`,`<grow-stack gap="16" style="width:min(100%,360px)">
  <grow-date-picker name="anniversary" label="纪念日" hint="点年份可输入四位年份"
    :value="day" @change="day = $event.currentTarget.value"></grow-date-picker>
  <grow-date-picker mode="range" name="trip" label="旅行日期"
    :value="trip" @change="trip = $event.currentTarget.value"></grow-date-picker>
</grow-stack>`],switch:[`const messages = ref(true)
const sound = ref(false)`,`<grow-stack row gap="26">
  <grow-switch aria-label="消息通知" :checked="messages"
    @change="messages = $event.currentTarget.checked"></grow-switch>
  <grow-switch aria-label="声音提醒" :checked="sound"
    @change="sound = $event.currentTarget.checked"></grow-switch>
</grow-stack>`]},J=`function element<K extends keyof HTMLElementTagNameMap>(
  scope: ParentNode, tag: K, selector: string = tag
) {
  const node = scope.querySelector<HTMLElementTagNameMap[K]>(selector)
  if (!node || node.localName !== tag) throw new Error('找不到 ' + selector)
  return node
}`;function P(t){const n=new Set;return t.split(`
`).map(e=>{const r=e.search(/\S/);if(e.includes(".addEventListener(")){if(e.endsWith("{"))return n.add(r),e}else if(e.trim()!=="})"||!n.delete(r))return e;return e.endsWith("{ once: true })")?e.replace("{ once: true })","{ once: true, signal: task.signal })"):e.replace(/\)$/,", { signal: task.signal })")}).join(`
`)}function O(t){return t.includes("const modes = {")?t.replace("const modes = {","const modes: Record<string, [number, string, HTMLElementTagNameMap['grow-number']['effect'], string, string]> = {").replace("function cycle(step)","function cycle(step: number)").replace("const list = choose.options","const list: HTMLElementTagNameMap['grow-option'][] = choose.options"):t}function F(t,n){const e=[["calendar.mode","mode.value","grow-option","value"],["image.shape","shape.value","grow-option","value"],["orbit.mode","side.value","grow-option","value"],["stream.effect","effect.value","grow-option","value"],["card.tone","control.value","grow-option","value"],["loader.state","choice.dataset.state","[data-state]","data-state"],["sheet.placement","trigger.dataset.edge","[data-edge]","data-edge"]];t=O(t).replace(/^( *)root\.querySelector\('([^']+)'\)\.(onchange|oninput) = \(e\) => (\{[^}]*\}|[^\n]+)/gm,(r,c,s,o,a)=>{const u=s==="grow-segmented"?"control":s.replace(/^\[data-|\]$/g,"").replace(/-(\w)/g,(p,f)=>f.toUpperCase());return`${c}const ${u} = root.querySelector('${s}')
${c}${u}.${o} = () => ${a.replaceAll("e.target.",u+".")}`}).replace(`root.querySelector('grow-segmented').addEventListener('change', (e) => {
  price.locale = e.currentTarget.value`,`const format = root.querySelector('grow-segmented')
format.addEventListener('change', () => {
  price.locale = format.value`).replace("function go(delta)",`if (!prev || !next) return
const go = (delta: number) =>`).replace("function close() {",`if (!cancel || !save) return
function close() {`).replace("const sources = [","const sources: [string, string][] = [").replace("const [src, alt] = sources[index]",`const source = sources[index]
  if (!source) return
  const [src, alt] = source`).replace("title: titles[i],","title: titles[i] ?? '通知',").replace(`][i],
    action:`,`][i] ?? '',
    action:`).replaceAll("][screen]","][screen] ?? ''").replace("function update(screen)","function update(screen: number)").replace("let url,","let url = '',").replace(/\blet timer$/m,"let timer: number | undefined").replace(/timer = set(Timeout|Interval)\(/g,"timer = window.set$1(").replace("const results = { save:","const results: Record<string, string> = { save:").replace("results[event.detail.value]","results[event.detail.value] ?? ''").replace("Array.from(picker.children)","Array.from(picker.querySelectorAll('option'))").replace("trigger.querySelector('span').textContent = active.label","if (active) trigger.querySelector('span').textContent = active.label").replace("save.lastChild.data =","if (save.lastChild instanceof Text) save.lastChild.data =").replace("like.count++","like.count = (like.count ?? 0) + 1").replace("place.append(chip)","place?.append(chip)").replace("const editor = card.nextElementSibling",`if (!(card.nextElementSibling instanceof HTMLElement)) return
const editor = card.nextElementSibling`);for(const[r,c,s,o]of e){const a=r+" = "+c;if(!t.includes(a))continue;const u=Array.from(n.querySelectorAll(s),p=>"value === "+JSON.stringify(p.getAttribute(o))).join(" || ");t=t.split(`
`).map(p=>{if(p.trim()!==a)return p;const f=p.slice(0,p.indexOf(r));return`${f}const value = ${c}
${f}if (${u}) ${r} = value`}).join(`
`)}return t.replace(/(\w+)\.querySelector(All)?\('([^']+)'\)/g,(r,c,s,o)=>{const a=n.querySelector(o)?.localName;if(!a)throw new Error("Missing example element: "+o);return s?a===o?r:`${c}.querySelectorAll<HTMLElementTagNameMap['${a}']>('${o}')`:`element(${c}, '${a}'${a===o?"":", '"+o+"'"})`})}function W({name:t,source:n,declarations:e,script:r,disposer:c,markup:s,id:o,typed:a}){if(a&&(n=`import type {${e?" GrowProps ":""}} from 'grow-ui/react-types'
`+n),x[o])return`import { useState } from 'react'
${n}

export default function ${t}() {
${a?x[o].replace("useState([])","useState<string[]>([])").replace("useState(76)","useState<number | null>(76)").replace(/aria-pressed=\{String\((\w+)\)\}/g,"aria-pressed={$1 ? 'true' : 'false'}"):x[o]}
}${e?`

`+e:""}`;let u="";if(r){const p=a?P(r):r.replace(/\b([A-Za-z_$][\w$]*(?:\.querySelector(?:All)?\([^()]+\))?)\.addEventListener\(/g,"listen($1, "),f=p.includes(a?".addEventListener(":"listen("),v=f?a?`    const task = new AbortController()
`:`    const task = new AbortController()
    const listen = (node, type, handler, options) =>
      node.addEventListener(type, handler, { ...options, signal: task.signal })
`:"",h=[f?"      task.abort()":"",c?"      "+c+"()":""].filter(Boolean),y=p.replace(/\nreturn \(\) => clearTimeout\(timer\)$/,()=>(h.push("      clearTimeout(timer)"),""));u=`  const host = useRef${a?"<HTMLDivElement>":""}(null)
  useEffect(() => {
${a?`    if (!host.current) return
`:""}    const root = host.current
${v}${d(y,4)}
${h.length?`    return () => {
`+h.join(`
`)+`
    }
`:""}  }, [])

`}return(r?`import { useEffect, useRef } from 'react'
`:"")+n+`

`+(a&&r&&r.includes("element(")?J+`

`:"")+(e?e+`

`:"")+`export default function ${t}() {
${u}  return (
    <div${r?" ref={host}":""}>
${d(s,6)}
    </div>
  )
}`}function G({source:t,declarations:n,script:e,disposer:r,markup:c,id:s}){if(H[s]){const[p,f]=H[s];return`<script setup>
import { ref } from 'vue'
${t}

${p}${n?`

`+n:""}
<\/script>

<template>
${d(f)}
</template>`}const o=e,a=r||o.includes("return () => clearTimeout"),u=e?`
const host = ref(null)
${a?`let dispose
function connect(root) {
${d(o)}
${r?"  return "+r+`
`:""}}
onMounted(() => { dispose = connect(host.value) })
onBeforeUnmount(() => dispose?.())`:`onMounted(() => {
  const root = host.value
${d(o)}
})`}
`:"";return`<script setup>
${e?"import { ref, onMounted"+(a?", onBeforeUnmount":"")+` } from 'vue'
`:""}${t}
${n?`
`+n+`
`:""}${u}<\/script>

<template>
  <div${e?' ref="host"':""}>
${d(c,4)}
  </div>
</template>`}function Z({source:t,declarations:n,script:e,disposer:r,markup:c}){const s=[e?"import { onMount } from 'svelte'":"",t,n?`
`+n:""];return e&&s.push(`
let root
onMount(() => {
${d(e)}
${r?"  return "+r+`
`:""}})`),`<script>
${d(s.filter(Boolean).join(`
`))}
<\/script>

<div${e?" bind:this={root}":""}>
${d(c)}
</div>`}function Q({source:t,script:n,disposer:e,markup:r,name:c,id:s}){const o=n?", ElementRef, inject, AfterViewInit, OnDestroy":"",a=O(n).replace(/const queue\s*=\s*root\.querySelector\('grow-uploader'\)/,`const queue: HTMLElementTagNameMap['grow-uploader'] | null = root.querySelector('grow-uploader')
if (!queue) return`).replace(/function (\w+)\((delta|screen)\)/g,"function $1($2: number)").replace(/(^|\s)(el|event) =>/g,"$1($2: any) =>").replace(/\((e|el|event|item|i)(, index)?\) =>/g,(f,v,h)=>"("+v+": any"+(h?", index: number":"")+") =>").replace(`let timer
`,`let timer: ReturnType<typeof setTimeout> | undefined
`).replace("let url,","let url = '',").replace("const results = {","const results: Record<string, string> = {").replace("Array.from(root.querySelectorAll('grow-card'))","Array.from<HTMLElement>(root.querySelectorAll('grow-card'))").replaceAll(".textContent.includes(",".textContent?.includes(").replace("Array.from(picker.children)","Array.from<HTMLOptionElement>(picker.children)").replace(" = active.label"," = active?.label ?? ''").replace(".forEach(el =>",".forEach((el: HTMLElementTagNameMap['grow-switch']) =>"),u=e||a.includes("return () => clearTimeout"),p=n?` implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>)
  private dispose?: () => void

  ngAfterViewInit() {
${u?`    this.dispose = this.connect(this.host.nativeElement)
  }

  private connect(root: any) {
${d(a,4)}
${e?"    return "+e+`
`:""}`:`    const root = this.host.nativeElement
`+d(a,4)+`
`}  }

  ngOnDestroy() {
    this.dispose?.()
  }
}`:" {}";return`import { Component, CUSTOM_ELEMENTS_SCHEMA${o} } from '@angular/core'
${t}

@Component({
  selector: 'example-${s}',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
${d(r.replaceAll("\\","\\\\").replaceAll("`","\\`").replaceAll("${","\\${"),4)}
  \`
})
export class ${c}${p}`}function I(t,n){return`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>grow-${n}</title>
  <style>
    :root { --grow-font: "PingFang SC", "Helvetica Neue", Arial, sans-serif; }
    body { margin: 0; padding: 20px; color: var(--grow-fg); background: var(--grow-canvas); font: 16px/1.6 var(--grow-font); }
    main { max-width: 44rem; margin: auto; }
  </style>
</head>
<body>
<main>
${t}
</main>
</body>
</html>`}function X(t,n){const e=I(t,n);return`import SwiftUI
import WebKit

struct ${M(n)}: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let view = WKWebView(frame: .zero)
        view.isOpaque = false
        view.backgroundColor = .clear
        let html = #"""
${d(e,8)}
        """#
        view.loadHTMLString(html, baseURL: nil)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    static func dismantleUIView(_ view: WKWebView, coordinator: ()) {
        view.stopLoading()
    }
}`}function Y(t,n,e){if(e==="html")return I(t,n);if(e==="swift")return X(t,n);const r={react:W,tsx:W,vue:G,svelte:Z,angular:Q}[e];if(!r)throw new TypeError("Unknown example language");return r(K(t,n,e))}export{Y as sampleCode,I as standaloneHTML};
