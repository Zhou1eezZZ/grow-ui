const d=(r,n=2)=>r.split(`
`).map(t=>t?" ".repeat(n)+t:"").join(`
`),M=r=>"Grow"+r.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join("")+"Example",C=r=>{const n=r.replace(/^\s*\n/,"").trimEnd().split(`
`),t=Math.min(...n.filter(e=>e.trim()).map(e=>e.match(/^ */)[0].length));return n.map(e=>e.slice(t)).join(`
`)},L=r=>{const n=r.split("/").at(-1).replace(/\.js$/,"");return n==="grow-ui"?"grow-ui":"grow-ui/"+n},N=r=>r.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"),z=r=>N(r).replaceAll('"',"&quot;");function q(r){return r.replaceAll("{","&#123;").replaceAll("}","&#125;").replaceAll("@","&#64;")}const D={class:"className",for:"htmlFor",tabindex:"tabIndex",maxlength:"maxLength",minlength:"minLength"};function R(r){const n=new Set;for(let e of r.style){for(;!r.style.getPropertyValue(e)&&e.lastIndexOf("-")>0;)e=e.slice(0,e.lastIndexOf("-"));r.style.getPropertyValue(e)&&n.add(e)}return"style={{ "+Array.from(n).map(e=>(e.startsWith("--")?JSON.stringify(e):e.replace(/-([a-z])/g,(s,o)=>o.toUpperCase()))+": "+JSON.stringify(r.style.getPropertyValue(e).trim())).join(", ")+" }}"}function j(r,n=0){const t=JSON.stringify(r);if(!r||typeof r!="object"||t.length+n*2<=82)return t;const e=Array.isArray(r),c=Object.entries(r).map(([s,o])=>"  ".repeat(n+1)+(e?"":JSON.stringify(s)+": ")+j(o,n+1));return(e?"[":"{")+`
`+c.join(`,
`)+`
`+"  ".repeat(n)+(e?"]":"}")}function B(r,n){const t=/^;\(function\s*\(root\)\s*\{([\s\S]+)\}\)\(document\.querySelector\([\s\S]+\)\)$/;let e=r.match(t)?.[1]??r;e=C(e).replaceAll("document.querySelector","root.querySelector").replace(/document\.getElementById\((\w+)\)/g,"root.querySelector('#' + $1)");const c=e.match(/\nreturn (reset|stop)$/)?.[1];return c&&(e=e.slice(0,e.lastIndexOf(`
return `))),n==="stream"&&(e+=`
return () => clearTimeout(timer)`),{script:e,disposer:c}}function K(r,n,t){const e=t==="tsx";e&&(t="react");const c=document.createElement("template");c.innerHTML=r;let s=c.content;const o=new Map;let a="";for(const l of s.querySelectorAll("script"))l.src&&o.set(L(l.src),""),a+=l.textContent.replace(/^[ \t]*import\s+(?:(\{[^}]+\})\s+from\s+)?['"]([^'"]+)['"];?[ \t]*$/gm,(g,m,b)=>(o.set(L(b),m||""),""))+`
`,l.remove();s.firstElementChild?.hasAttribute("data-grow-example")&&(s=s.firstElementChild);const u=[];function p(l){if(l.nodeType===3){const i=N(l.data);return t==="angular"||t==="svelte"?q(i):i}if(l.nodeType!==1)return"";const g=l.localName,m=[];for(const{name:i,value:y}of l.attributes){if(t==="react"&&i==="style"){m.push(R(l));continue}let w=i;if(t!=="angular"&&/^\s*[\[{]/.test(y)){const U=JSON.parse(y);i==="value"&&g==="grow-select"&&(w="values");const T=w.replace(/-([a-z])/g,(E,_)=>_.toUpperCase())+"Data",A=u.some(E=>E.label===T)?T+u.length:T;u.push({label:A,json:U,name:g,prop:w}),m.push(t==="vue"?":"+w+'.prop="'+A+'"':w+"={"+A+"}");continue}if(!y&&i!=="alt"&&!i.startsWith("data-")){t==="vue"&&i.includes("-")?m.push(i):t==="vue"?m.push(":"+i+'="true"'):t==="svelte"&&!i.includes("-")?m.push(i+"={true}"):m.push(i);continue}if(t==="react"&&i==="tabindex"){m.push("tabIndex={"+Number(y)+"}");continue}if(t==="react"&&!g.startsWith("grow-")&&(w=D[i]??i),e&&!g.startsWith("grow-")&&["minLength","maxLength","tabIndex"].includes(w)){m.push(w+"={"+Number(y)+"}");continue}let S=z(y);(t==="svelte"||t==="angular")&&(S=q(S)),m.push(w+'="'+S+'"')}const b="<"+g+(m.length?" "+m.join(" "):"");return g==="img"?b+" />":b+">"+[...l.childNodes].map(p).join("")+"</"+g+">"}const f=C([...s.childNodes].map(p).join(""));for(const[l,g]of o)g?l==="grow-ui"&&g.trim()==="{ notify }"&&(o.delete(l),o.set("grow-ui/overlays",g)):o.delete(l);const v=l=>o.set("grow-ui/register/"+l.slice(5),"");for(const l of s.querySelectorAll("*"))l.localName.startsWith("grow-")&&v(l.localName);for(const[,l]of a.matchAll(/(?:<|createElement\(['"])(grow-[a-z-]+)/g))v(l);const h=[...o].map(([l,g])=>"import "+(g?g+" from ":"")+"'"+l+"'").join(`
`),$=u.map(({label:l,json:g,name:m,prop:b})=>{const i=e?` satisfies GrowProps<'${m}'>['${b}']`:"";return"const "+l+" = "+j(g)+i}).join(`
`),{script:k,disposer:W}=B(a.trim(),n);return{source:h,markup:f,declarations:$,script:e&&k?F(k,s):k,disposer:W,name:M(n),id:n,typed:e}}const x={button:`  const [following, setFollowing] = useState(false)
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
</grow-stack>`]},P=`function element<K extends keyof HTMLElementTagNameMap>(
  scope: ParentNode, tag: K, selector: string = tag
) {
  const node = scope.querySelector<HTMLElementTagNameMap[K]>(selector)
  if (!node || node.localName !== tag) throw new Error('找不到 ' + selector)
  return node
}`;function J(r){const n=new Set;return r.split(`
`).map(t=>{const e=t.search(/\S/);if(t.includes(".addEventListener(")){if(t.endsWith("{"))return n.add(e),t}else if(t.trim()!=="})"||!n.delete(e))return t;return t.endsWith("{ once: true })")?t.replace("{ once: true })","{ once: true, signal: task.signal })"):t.replace(/\)$/,", { signal: task.signal })")}).join(`
`)}function O(r){return r.includes("const modes = {")?r.replace("const modes = {","const modes: Record<string, [number, string, HTMLElementTagNameMap['grow-number']['effect'], string, string]> = {").replace("function cycle(step)","function cycle(step: number)").replace("const list = choose.options","const list: HTMLElementTagNameMap['grow-option'][] = choose.options"):r}function F(r,n){const t=[["calendar.mode","mode.value","grow-option","value"],["image.shape","shape.value","grow-option","value"],["orbit.mode","side.value","grow-option","value"],["stream.effect","effect.value","grow-option","value"],["card.tone","control.value","grow-option","value"],["loader.state","choice.dataset.state","[data-state]","data-state"],["sheet.placement","trigger.dataset.edge","[data-edge]","data-edge"]];r=O(r).replace(/^( *)root\.querySelector\('([^']+)'\)\.(onchange|oninput) = \(e\) => (\{[^}]*\}|[^\n]+)/gm,(e,c,s,o,a)=>{const u=s==="grow-segmented"?"control":s.replace(/^\[data-|\]$/g,"").replace(/-(\w)/g,(p,f)=>f.toUpperCase());return`${c}const ${u} = root.querySelector('${s}')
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
const editor = card.nextElementSibling`);for(const[e,c,s,o]of t){const a=e+" = "+c;if(!r.includes(a))continue;const u=Array.from(n.querySelectorAll(s),p=>"value === "+JSON.stringify(p.getAttribute(o))).join(" || ");r=r.split(`
`).map(p=>{if(p.trim()!==a)return p;const f=p.slice(0,p.indexOf(e));return`${f}const value = ${c}
${f}if (${u}) ${e} = value`}).join(`
`)}return r.replace(/(\w+)\.querySelector(All)?\('([^']+)'\)/g,(e,c,s,o)=>{const a=n.querySelector(o)?.localName;if(!a)throw new Error("Missing example element: "+o);return s?a===o?e:`${c}.querySelectorAll<HTMLElementTagNameMap['${a}']>('${o}')`:`element(${c}, '${a}'${a===o?"":", '"+o+"'"})`})}function I({name:r,source:n,declarations:t,script:e,disposer:c,markup:s,id:o,typed:a}){if(a&&(n=`import type {${t?" GrowProps ":""}} from 'grow-ui/react-types'
`+n),x[o])return`import { useState } from 'react'
${n}

export default function ${r}() {
${a?x[o].replace("useState([])","useState<string[]>([])").replace("useState(76)","useState<number | null>(76)").replace(/aria-pressed=\{String\((\w+)\)\}/g,"aria-pressed={$1 ? 'true' : 'false'}"):x[o]}
}${t?`

`+t:""}`;let u="";if(e){const p=a?J(e):e.replace(/\b([A-Za-z_$][\w$]*(?:\.querySelector(?:All)?\([^()]+\))?)\.addEventListener\(/g,"listen($1, "),f=p.includes(a?".addEventListener(":"listen("),v=f?a?`    const task = new AbortController()
`:`    const task = new AbortController()
    const listen = (node, type, handler, options) =>
      node.addEventListener(type, handler, { ...options, signal: task.signal })
`:"",h=[f?"      task.abort()":"",c?"      "+c+"()":""].filter(Boolean),$=p.replace(/\nreturn \(\) => clearTimeout\(timer\)$/,()=>(h.push("      clearTimeout(timer)"),""));u=`  const host = useRef${a?"<HTMLDivElement>":""}(null)
  useEffect(() => {
${a?`    if (!host.current) return
`:""}    const root = host.current
${v}${d($,4)}
${h.length?`    return () => {
`+h.join(`
`)+`
    }
`:""}  }, [])

`}return(e?`import { useEffect, useRef } from 'react'
`:"")+n+`

`+(a&&e&&e.includes("element(")?P+`

`:"")+(t?t+`

`:"")+`export default function ${r}() {
${u}  return (
    <div${e?" ref={host}":""}>
${d(s,6)}
    </div>
  )
}`}function G({source:r,declarations:n,script:t,disposer:e,markup:c,id:s}){if(H[s]){const[p,f]=H[s];return`<script setup>
import { ref } from 'vue'
${r}

${p}${n?`

`+n:""}
<\/script>

<template>
${d(f)}
</template>`}const o=t,a=e||o.includes("return () => clearTimeout"),u=t?`
const host = ref(null)
${a?`let dispose
function connect(root) {
${d(o)}
${e?"  return "+e+`
`:""}}
onMounted(() => { dispose = connect(host.value) })
onBeforeUnmount(() => dispose?.())`:`onMounted(() => {
  const root = host.value
${d(o)}
})`}
`:"";return`<script setup>
${t?"import { ref, onMounted"+(a?", onBeforeUnmount":"")+` } from 'vue'
`:""}${r}
${n?`
`+n+`
`:""}${u}<\/script>

<template>
  <div${t?' ref="host"':""}>
${d(c,4)}
  </div>
</template>`}function Z({source:r,declarations:n,script:t,disposer:e,markup:c}){const s=[t?"import { onMount } from 'svelte'":"",r,n?`
`+n:""];return t&&s.push(`
let root
onMount(() => {
${d(t)}
${e?"  return "+e+`
`:""}})`),`<script>
${d(s.filter(Boolean).join(`
`))}
<\/script>

<div${t?" bind:this={root}":""}>
${d(c)}
</div>`}function Q({source:r,script:n,disposer:t,markup:e,name:c,id:s}){const o=n?", ElementRef, inject, AfterViewInit, OnDestroy":"",a=O(n).replace(/const queue\s*=\s*root\.querySelector\('grow-uploader'\)/,`const queue: HTMLElementTagNameMap['grow-uploader'] | null = root.querySelector('grow-uploader')
if (!queue) return`).replace(/function (\w+)\((delta|screen)\)/g,"function $1($2: number)").replace(/(^|\s)(el|event) =>/g,"$1($2: any) =>").replace(/\((e|el|event|item|i)(, index)?\) =>/g,(f,v,h)=>"("+v+": any"+(h?", index: number":"")+") =>").replace(`let timer
`,`let timer: ReturnType<typeof setTimeout> | undefined
`).replace("let url,","let url = '',").replace("const results = {","const results: Record<string, string> = {").replace("Array.from(root.querySelectorAll('grow-card'))","Array.from<HTMLElement>(root.querySelectorAll('grow-card'))").replaceAll(".textContent.includes(",".textContent?.includes(").replace("Array.from(picker.children)","Array.from<HTMLOptionElement>(picker.children)").replace(" = active.label"," = active?.label ?? ''").replace(".forEach(el =>",".forEach((el: HTMLElementTagNameMap['grow-switch']) =>"),u=t||a.includes("return () => clearTimeout"),p=n?` implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>)
  private dispose?: () => void

  ngAfterViewInit() {
${u?`    this.dispose = this.connect(this.host.nativeElement)
  }

  private connect(root: any) {
${d(a,4)}
${t?"    return "+t+`
`:""}`:`    const root = this.host.nativeElement
`+d(a,4)+`
`}  }

  ngOnDestroy() {
    this.dispose?.()
  }
}`:" {}";return`import { Component, CUSTOM_ELEMENTS_SCHEMA${o} } from '@angular/core'
${r}

@Component({
  selector: 'example-${s}',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
${d(e.replaceAll("\\","\\\\").replaceAll("`","\\`").replaceAll("${","\\${"),4)}
  \`
})
export class ${c}${p}`}function V(r,n){return`<!doctype html>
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
${r}
</main>
</body>
</html>`}function X(r,n){const t=V(r,n);return`import SwiftUI
import WebKit

struct ${M(n)}: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let view = WKWebView(frame: .zero)
        view.isOpaque = false
        view.backgroundColor = .clear
        let html = #"""
${d(t,8)}
        """#
        view.loadHTMLString(html, baseURL: nil)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    static func dismantleUIView(_ view: WKWebView, coordinator: ()) {
        view.stopLoading()
    }
}`}function Y(r,n,t){if(t==="html")return V(r,n);if(t==="swift")return X(r,n);const e={react:I,tsx:I,vue:G,svelte:Z,angular:Q}[t];if(!e)throw new TypeError("Unknown example language");return e(K(r,n,t))}export{Y as sampleCode,V as standaloneHTML};
