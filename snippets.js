const d=(r,n=2)=>r.split(`
`).map(e=>e?" ".repeat(n)+e:"").join(`
`),C=r=>"Grow"+r.split("-").map(n=>n[0].toUpperCase()+n.slice(1)).join("")+"Example",M=r=>{const n=r.replace(/^\s*\n/,"").trimEnd().split(`
`),e=Math.min(...n.filter(t=>t.trim()).map(t=>t.match(/^ */)[0].length));return n.map(t=>t.slice(e)).join(`
`)},L=r=>{const n=r.split("/").at(-1).replace(/\.js$/,"");return n==="grow-ui"?"grow-ui":"grow-ui/"+n},N=r=>r.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"),_=r=>N(r).replaceAll('"',"&quot;");function q(r){return r.replaceAll("{","&#123;").replaceAll("}","&#125;").replaceAll("@","&#64;")}const R={class:"className",for:"htmlFor",tabindex:"tabIndex",maxlength:"maxLength",minlength:"minLength"};function z(r){return"style={{ "+Array.from(r.style).map(e=>(e.startsWith("--")?JSON.stringify(e):e.replace(/-([a-z])/g,(c,s)=>s.toUpperCase()))+": "+JSON.stringify(r.style.getPropertyValue(e).trim())).join(", ")+" }}"}function j(r,n=0){const e=JSON.stringify(r);if(!r||typeof r!="object"||e.length+n*2<=82)return e;const t=Array.isArray(r),c=Object.entries(r).map(([s,o])=>"  ".repeat(n+1)+(t?"":JSON.stringify(s)+": ")+j(o,n+1));return(t?"[":"{")+`
`+c.join(`,
`)+`
`+"  ".repeat(n)+(t?"]":"}")}function D(r,n){const e=/^;\(function\s*\(root\)\s*\{([\s\S]+)\}\)\(document\.querySelector\([\s\S]+\)\)$/;let t=r.match(e)?.[1]??r;t=M(t).replaceAll("document.querySelector","root.querySelector").replace(/document\.getElementById\((\w+)\)/g,"root.querySelector('#' + $1)");const c=t.match(/\nreturn (reset|stop)$/)?.[1];return c&&(t=t.slice(0,t.lastIndexOf(`
return `))),n==="stream"&&(t+=`
return () => clearTimeout(timer)`),{script:t,disposer:c}}function B(r,n,e){const t=e==="tsx";t&&(e="react");const c=document.createElement("template");c.innerHTML=r;let s=c.content;const o=new Map;let a="";for(const l of s.querySelectorAll("script"))l.src&&o.set(L(l.src),""),a+=l.textContent.replace(/^[ \t]*import\s+(?:(\{[^}]+\})\s+from\s+)?['"]([^'"]+)['"];?[ \t]*$/gm,(g,m,b)=>(o.set(L(b),m||""),""))+`
`,l.remove();s.firstElementChild?.hasAttribute("data-grow-example")&&(s=s.firstElementChild);const u=[];function p(l){if(l.nodeType===3){const i=N(l.data);return e==="angular"||e==="svelte"?q(i):i}if(l.nodeType!==1)return"";const g=l.localName,m=[];for(const{name:i,value:$}of l.attributes){if(e==="react"&&i==="style"){m.push(z(l));continue}let w=i;if(e!=="angular"&&/^\s*[\[{]/.test($)){const U=JSON.parse($);i==="value"&&g==="grow-select"&&(w="values");const A=w.replace(/-([a-z])/g,(E,V)=>V.toUpperCase())+"Data",T=u.some(E=>E.label===A)?A+u.length:A;u.push({label:T,json:U,name:g,prop:w}),m.push(e==="vue"?":"+w+'.prop="'+T+'"':w+"={"+T+"}");continue}if(!$&&i!=="alt"&&!i.startsWith("data-")){e==="vue"&&i.includes("-")?m.push(i):e==="vue"?m.push(":"+i+'="true"'):e==="svelte"&&!i.includes("-")?m.push(i+"={true}"):m.push(i);continue}if(e==="react"&&!g.startsWith("grow-")&&(w=R[i]??i),t&&!g.startsWith("grow-")&&["minLength","maxLength","tabIndex"].includes(w)){m.push(w+"={"+Number($)+"}");continue}let S=_($);(e==="svelte"||e==="angular")&&(S=q(S)),m.push(w+'="'+S+'"')}const b="<"+g+(m.length?" "+m.join(" "):"");return g==="img"?b+" />":b+">"+[...l.childNodes].map(p).join("")+"</"+g+">"}const f=M([...s.childNodes].map(p).join(""));for(const[l,g]of o)g?l==="grow-ui"&&g.trim()==="{ notify }"&&(o.delete(l),o.set("grow-ui/overlays",g)):o.delete(l);const v=l=>o.set("grow-ui/register/"+l.slice(5),"");for(const l of s.querySelectorAll("*"))l.localName.startsWith("grow-")&&v(l.localName);for(const[,l]of a.matchAll(/(?:<|createElement\(['"])(grow-[a-z-]+)/g))v(l);const h=[...o].map(([l,g])=>"import "+(g?g+" from ":"")+"'"+l+"'").join(`
`),k=u.map(({label:l,json:g,name:m,prop:b})=>{const i=t?` satisfies GrowProps<'${m}'>['${b}']`:"";return"const "+l+" = "+j(g)+i}).join(`
`),{script:y,disposer:I}=D(a.trim(),n);return{source:h,markup:f,declarations:k,script:t&&y?P(y,s):y,disposer:I,name:C(n),id:n,typed:t}}const x={button:`  const [following, setFollowing] = useState(false)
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
  )`},O={button:[`const following = ref(false)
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
</grow-stack>`]},K=`function element<K extends keyof HTMLElementTagNameMap>(
  scope: ParentNode, tag: K, selector: string = tag
) {
  const node = scope.querySelector<HTMLElementTagNameMap[K]>(selector)
  if (!node || node.localName !== tag) throw new Error('找不到 ' + selector)
  return node
}`;function J(r){const n=new Set;return r.split(`
`).map(e=>{const t=e.search(/\S/);if(e.includes(".addEventListener(")){if(e.endsWith("{"))return n.add(t),e}else if(e.trim()!=="})"||!n.delete(t))return e;return e.endsWith("{ once: true })")?e.replace("{ once: true })","{ once: true, signal: task.signal })"):e.replace(/\)$/,", { signal: task.signal })")}).join(`
`)}function P(r,n){const e=[["calendar.mode","mode.value","grow-option","value"],["image.shape","shape.value","grow-option","value"],["orbit.mode","side.value","grow-option","value"],["stream.effect","effect.value","grow-option","value"],["card.tone","control.value","grow-option","value"],["loader.state","choice.dataset.state","[data-state]","data-state"],["sheet.placement","trigger.dataset.edge","[data-edge]","data-edge"]];r=r.replace(/^( *)root\.querySelector\('([^']+)'\)\.(onchange|oninput) = \(e\) => (\{[^}]*\}|[^\n]+)/gm,(t,c,s,o,a)=>{const u=s==="grow-segmented"?"control":s.replace(/^\[data-|\]$/g,"").replace(/-(\w)/g,(p,f)=>f.toUpperCase());return`${c}const ${u} = root.querySelector('${s}')
${c}${u}.${o} = () => ${a.replaceAll("e.target.",u+".")}`}).replace(`root.querySelector('grow-segmented').addEventListener('change', (e) => {
  price.locale = e.currentTarget.value`,`const format = root.querySelector('grow-segmented')
format.addEventListener('change', () => {
  price.locale = format.value`).replace("function go(delta)",`if (!prev || !next) return
const go = (delta: number) =>`).replace("function close() {",`if (!cancel || !save) return
function close() {`).replace("const sources = [","const sources: [string, string][] = [").replace("const [src, alt] = sources[index]",`const source = sources[index]
  if (!source) return
  const [src, alt] = source`).replace("title: titles[i],","title: titles[i] ?? '通知',").replace(`][i],
    action:`,`][i] ?? '',
    action:`).replaceAll("][screen]","][screen] ?? ''").replace("field.value += changes[index++]","field.value += changes[index++] ?? 0").replace("function update(screen)","function update(screen: number)").replace("let url,","let url = '',").replace(/\blet timer$/m,"let timer: number | undefined").replace(/timer = set(Timeout|Interval)\(/g,"timer = window.set$1(").replace("const results = { save:","const results: Record<string, string> = { save:").replace("results[event.detail.value]","results[event.detail.value] ?? ''").replace("Array.from(picker.children)","Array.from(picker.querySelectorAll('option'))").replace("trigger.querySelector('span').textContent = active.label","if (active) trigger.querySelector('span').textContent = active.label").replace("save.lastChild.data =","if (save.lastChild instanceof Text) save.lastChild.data =").replace("like.count++","like.count = (like.count ?? 0) + 1").replace("place.append(chip)","place?.append(chip)").replace("const editor = card.nextElementSibling",`if (!(card.nextElementSibling instanceof HTMLElement)) return
const editor = card.nextElementSibling`).replace("const modes = {","const modes: Record<string, [number, string, number, string, string]> = {").replace("const mode = choose.value",`const mode = choose.value
  if (!Object.hasOwn(modes, mode) || !modes[mode]) return`);for(const[t,c,s,o]of e){const a=t+" = "+c;if(!r.includes(a))continue;const u=Array.from(n.querySelectorAll(s),p=>"value === "+JSON.stringify(p.getAttribute(o))).join(" || ");r=r.split(`
`).map(p=>{if(p.trim()!==a)return p;const f=p.slice(0,p.indexOf(t));return`${f}const value = ${c}
${f}if (${u}) ${t} = value`}).join(`
`)}return r.replace(/(\w+)\.querySelector(All)?\('([^']+)'\)/g,(t,c,s,o)=>{const a=n.querySelector(o)?.localName;if(!a)throw new Error("Missing example element: "+o);return s?a===o?t:`${c}.querySelectorAll<HTMLElementTagNameMap['${a}']>('${o}')`:`element(${c}, '${a}'${a===o?"":", '"+o+"'"})`})}function H({name:r,source:n,declarations:e,script:t,disposer:c,markup:s,id:o,typed:a}){if(a&&(n=`import type {${e?" GrowProps ":""}} from 'grow-ui/react-types'
`+n),x[o])return`import { useState } from 'react'
${n}

export default function ${r}() {
${a?x[o].replace("useState([])","useState<string[]>([])").replace("useState(76)","useState<number | null>(76)").replace(/aria-pressed=\{String\((\w+)\)\}/g,"aria-pressed={$1 ? 'true' : 'false'}"):x[o]}
}${e?`

`+e:""}`;let u="";if(t){const p=a?J(t):t.replace(/\b([A-Za-z_$][\w$]*(?:\.querySelector(?:All)?\([^()]+\))?)\.addEventListener\(/g,"listen($1, "),f=p.includes(a?".addEventListener(":"listen("),v=f?a?`    const task = new AbortController()
`:`    const task = new AbortController()
    const listen = (node, type, handler, options) =>
      node.addEventListener(type, handler, { ...options, signal: task.signal })
`:"",h=[f?"      task.abort()":"",c?"      "+c+"()":""].filter(Boolean),k=p.replace(/\nreturn \(\) => clearTimeout\(timer\)$/,()=>(h.push("      clearTimeout(timer)"),""));u=`  const host = useRef${a?"<HTMLDivElement>":""}(null)
  useEffect(() => {
${a?`    if (!host.current) return
`:""}    const root = host.current
${v}${d(k,4)}
${h.length?`    return () => {
`+h.join(`
`)+`
    }
`:""}  }, [])

`}return(t?`import { useEffect, useRef } from 'react'
`:"")+n+`

`+(a&&t&&t.includes("element(")?K+`

`:"")+(e?e+`

`:"")+`export default function ${r}() {
${u}  return (
    <div${t?" ref={host}":""}>
${d(s,6)}
    </div>
  )
}`}function F({source:r,declarations:n,script:e,disposer:t,markup:c,id:s}){if(O[s]){const[p,f]=O[s];return`<script setup>
import { ref } from 'vue'
${r}

${p}${n?`

`+n:""}
<\/script>

<template>
${d(f)}
</template>`}const o=e,a=t||o.includes("return () => clearTimeout"),u=e?`
const host = ref(null)
${a?`let dispose
function connect(root) {
${d(o)}
${t?"  return "+t+`
`:""}}
onMounted(() => { dispose = connect(host.value) })
onBeforeUnmount(() => dispose?.())`:`onMounted(() => {
  const root = host.value
${d(o)}
})`}
`:"";return`<script setup>
${e?"import { ref, onMounted"+(a?", onBeforeUnmount":"")+` } from 'vue'
`:""}${r}
${n?`
`+n+`
`:""}${u}<\/script>

<template>
  <div${e?' ref="host"':""}>
${d(c,4)}
  </div>
</template>`}function G({source:r,declarations:n,script:e,disposer:t,markup:c}){const s=[e?"import { onMount } from 'svelte'":"",r,n?`
`+n:""];return e&&s.push(`
let root
onMount(() => {
${d(e)}
${t?"  return "+t+`
`:""}})`),`<script>
${d(s.filter(Boolean).join(`
`))}
<\/script>

<div${e?" bind:this={root}":""}>
${d(c)}
</div>`}function Z({source:r,script:n,disposer:e,markup:t,name:c,id:s}){const o=n?", ElementRef, inject, AfterViewInit, OnDestroy":"",a=n.replace(/const queue\s*=\s*root\.querySelector\('grow-uploader'\)/,`const queue: HTMLElementTagNameMap['grow-uploader'] | null = root.querySelector('grow-uploader')
if (!queue) return`).replace(/function (\w+)\((delta|screen)\)/g,"function $1($2: number)").replace(/(^|\s)(el|event) =>/g,"$1($2: any) =>").replace(/\((e|el|event|item|i)(, index)?\) =>/g,(f,v,h)=>"("+v+": any"+(h?", index: number":"")+") =>").replace(`let timer
`,`let timer: ReturnType<typeof setTimeout> | undefined
`).replace("let url,","let url = '',").replace("const results = {","const results: Record<string, string> = {").replace("const modes = {","const modes: Record<string, [number,string,number,string,string]> = {").replace("Array.from(root.querySelectorAll('grow-card'))","Array.from<HTMLElement>(root.querySelectorAll('grow-card'))").replaceAll(".textContent.includes(",".textContent?.includes(").replace("Array.from(picker.children)","Array.from<HTMLOptionElement>(picker.children)").replace(" = active.label"," = active?.label ?? ''").replace(".forEach(el =>",".forEach((el: HTMLElementTagNameMap['grow-switch']) =>"),u=e||a.includes("return () => clearTimeout"),p=n?` implements AfterViewInit, OnDestroy {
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
${r}

@Component({
  selector: 'example-${s}',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
${d(t.replaceAll("\\","\\\\").replaceAll("`","\\`").replaceAll("${","\\${"),4)}
  \`
})
export class ${c}${p}`}function W(r,n){return`<!doctype html>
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
</html>`}function Q(r,n){const e=W(r,n);return`import SwiftUI
import WebKit

struct ${C(n)}: UIViewRepresentable {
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
}`}function X(r,n,e){if(e==="html")return W(r,n);if(e==="swift")return Q(r,n);const t={react:H,tsx:H,vue:F,svelte:G,angular:Z}[e];if(!t)throw new TypeError("Unknown example language");return t(B(r,n,e))}export{X as sampleCode,W as standaloneHTML};
