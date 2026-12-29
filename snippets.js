const u=(n,t=2)=>n.split(`
`).map(e=>e?" ".repeat(t)+e:"").join(`
`),T=n=>"Grow"+n.split("-").map(t=>t[0].toUpperCase()+t.slice(1)).join("")+"Example",x=n=>{const t=n.replace(/^\s*\n/,"").trimEnd().split(`
`),e=Math.min(...t.filter(r=>r.trim()).map(r=>r.match(/^ */)[0].length));return t.map(r=>r.slice(e)).join(`
`)},C=n=>{const t=n.split("/").at(-1).replace(/\.js$/,"");return t==="grow-ui"?"grow-ui":"grow-ui/"+t},E=n=>n.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"),W=n=>E(n).replaceAll('"',"&quot;");function M(n){return n.replaceAll("{","&#123;").replaceAll("}","&#125;").replaceAll("@","&#64;")}const q={class:"className",for:"htmlFor",tabindex:"tabIndex",maxlength:"maxLength",minlength:"minLength"};function _(n){return"style={{ "+Array.from(n.style).map(e=>(e.startsWith("--")?JSON.stringify(e):e.replace(/-([a-z])/g,(o,a)=>a.toUpperCase()))+": "+JSON.stringify(n.style.getPropertyValue(e).trim())).join(", ")+" }}"}function j(n,t=0){const e=JSON.stringify(n);if(!n||typeof n!="object"||e.length+t*2<=82)return e;const r=Array.isArray(n),o=Object.entries(n).map(([a,c])=>"  ".repeat(t+1)+(r?"":JSON.stringify(a)+": ")+j(c,t+1));return(r?"[":"{")+`
`+o.join(`,
`)+`
`+"  ".repeat(t)+(r?"]":"}")}function H(n,t){const e=/^;\(function\s*\(root\)\s*\{([\s\S]+)\}\)\(document\.querySelector\([\s\S]+\)\)$/;let r=n.match(e)?.[1]??n;r=x(r).replaceAll("document.querySelector","root.querySelector").replace(/document\.getElementById\((\w+)\)/g,"root.querySelector('#' + $1)");const o=r.match(/\nreturn (reset|stop)$/)?.[1];return o&&(r=r.slice(0,r.lastIndexOf(`
return `))),t==="stream"&&(r+=`
return () => clearTimeout(timer)`),{script:r,disposer:o}}function z(n,t,e){const r=document.createElement("template");r.innerHTML=n;let o=r.content;const a=new Map;let c="";for(const s of o.querySelectorAll("script"))s.src&&a.set(C(s.src),""),c+=s.textContent.replace(/^[ \t]*import\s+(?:(\{[^}]+\})\s+from\s+)?['"]([^'"]+)['"];?[ \t]*$/gm,(p,g,b)=>(a.set(C(b),g||""),""))+`
`,s.remove();o.firstElementChild?.hasAttribute("data-grow-example")&&(o=o.firstElementChild);const i=[];function m(s){if(s.nodeType===3){const l=E(s.data);return e==="angular"||e==="svelte"?M(l):l}if(s.nodeType!==1)return"";const p=s.localName,g=[];for(const{name:l,value:k}of s.attributes){if(e==="react"&&l==="style"){g.push(_(s));continue}let h=l;if(e!=="angular"&&/^\s*[\[{]/.test(k)){const V=JSON.parse(k);l==="value"&&p==="grow-select"&&(h="values");const y=h.replace(/-([a-z])/g,(A,I)=>I.toUpperCase())+"Data",S=i.some(A=>A.label===y)?y+i.length:y;i.push({label:S,json:V}),g.push(e==="vue"?":"+h+'.prop="'+S+'"':h+"={"+S+"}");continue}if(!k&&l!=="alt"&&!l.startsWith("data-")){e==="vue"&&l.includes("-")?g.push(l):e==="vue"?g.push(":"+l+'="true"'):e==="svelte"&&!l.includes("-")?g.push(l+"={true}"):g.push(l);continue}e==="react"&&!p.startsWith("grow-")&&(h=q[l]??l);let $=W(k);(e==="svelte"||e==="angular")&&($=M($)),g.push(h+'="'+$+'"')}const b="<"+p+(g.length?" "+g.join(" "):"");return p==="img"?b+" />":b+">"+[...s.childNodes].map(m).join("")+"</"+p+">"}const w=x([...o.childNodes].map(m).join("")),f=[...a].map(([s,p])=>"import "+(p?p+" from ":"")+"'"+s+"'").join(`
`),d=i.map(({label:s,json:p})=>"const "+s+" = "+j(p)).join(`
`),{script:v,disposer:U}=H(c.trim(),t);return{source:f,markup:w,declarations:d,script:v,disposer:U,name:T(t),id:t}}const L={button:`  const [following, setFollowing] = useState(false)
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
  )`},N={button:[`const following = ref(false)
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
</grow-stack>`]};function D({name:n,source:t,declarations:e,script:r,disposer:o,markup:a,id:c}){if(L[c])return`import { useState } from 'react'
${t}

export default function ${n}() {
${L[c]}
}${e?`

`+e:""}`;let i="";if(r){const m=r.replace(/\b([A-Za-z_$][\w$]*(?:\.querySelector(?:All)?\([^()]+\))?)\.addEventListener\(/g,"listen($1, "),w=m.includes("listen("),f=w?`    const task = new AbortController()
    const listen = (node, type, handler, options) =>
      node.addEventListener(type, handler, { ...options, signal: task.signal })
`:"",d=[w?"      task.abort()":"",o?"      "+o+"()":""].filter(Boolean),v=m.replace(/\nreturn \(\) => clearTimeout\(timer\)$/,()=>(d.push("      clearTimeout(timer)"),""));i=`  const host = useRef(null)
  useEffect(() => {
    const root = host.current
${f}${u(v,4)}
${d.length?`    return () => {
`+d.join(`
`)+`
    }
`:""}  }, [])

`}return(r?`import { useEffect, useRef } from 'react'
`:"")+t+`

`+(e?e+`

`:"")+`export default function ${n}() {
${i}  return (
    <div${r?" ref={host}":""}>
${u(a,6)}
    </div>
  )
}`}function R({source:n,declarations:t,script:e,disposer:r,markup:o,id:a}){if(N[a]){const[w,f]=N[a];return`<script setup>
import { ref } from 'vue'
${n}

${w}${t?`

`+t:""}
<\/script>

<template>
${u(f)}
</template>`}const c=e,i=r||c.includes("return () => clearTimeout"),m=e?`
const host = ref(null)
${i?`let dispose
function connect(root) {
${u(c)}
${r?"  return "+r+`
`:""}}
onMounted(() => { dispose = connect(host.value) })
onBeforeUnmount(() => dispose?.())`:`onMounted(() => {
  const root = host.value
${u(c)}
})`}
`:"";return`<script setup>
${e?"import { ref, onMounted"+(i?", onBeforeUnmount":"")+` } from 'vue'
`:""}${n}
${t?`
`+t+`
`:""}${m}<\/script>

<template>
  <div${e?' ref="host"':""}>
${u(o,4)}
  </div>
</template>`}function B({source:n,declarations:t,script:e,disposer:r,markup:o}){const a=[e?"import { onMount } from 'svelte'":"",n,t?`
`+t:""];return e&&a.push(`
let root
onMount(() => {
${u(e)}
${r?"  return "+r+`
`:""}})`),`<script>
${u(a.filter(Boolean).join(`
`))}
<\/script>

<div${e?" bind:this={root}":""}>
${u(o)}
</div>`}function J({source:n,script:t,disposer:e,markup:r,name:o,id:a}){const c=t?", ElementRef, inject, AfterViewInit, OnDestroy":"",i=t.replace(/function (\w+)\((delta|screen)\)/g,"function $1($2: number)").replace(/(^|\s)(el|event) =>/g,"$1($2: any) =>").replace(/\((e|el|event|item|i)(, index)?\) =>/g,(f,d,v)=>"("+d+": any"+(v?", index: number":"")+") =>").replace(`let timer
`,`let timer: ReturnType<typeof setTimeout> | undefined
`).replace("let url,","let url = '',").replace("const results = {","const results: Record<string, string> = {").replace("const modes = {","const modes: Record<string, [number,string,number,string,string]> = {").replace("Array.from(root.querySelectorAll('grow-card'))","Array.from<HTMLElement>(root.querySelectorAll('grow-card'))").replaceAll(".textContent.includes(",".textContent?.includes(").replace("Array.from(picker.children)","Array.from<HTMLOptionElement>(picker.children)").replace(" = active.label"," = active?.label ?? ''").replace(".forEach(el =>",".forEach((el: HTMLElementTagNameMap['grow-switch']) =>"),m=e||i.includes("return () => clearTimeout"),w=t?` implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>)
  private dispose?: () => void

  ngAfterViewInit() {
${m?`    this.dispose = this.connect(this.host.nativeElement)
  }

  private connect(root: any) {
${u(i,4)}
${e?"    return "+e+`
`:""}`:`    const root = this.host.nativeElement
`+u(i,4)+`
`}  }

  ngOnDestroy() {
    this.dispose?.()
  }
}`:" {}";return`import { Component, CUSTOM_ELEMENTS_SCHEMA${c} } from '@angular/core'
${n}

@Component({
  selector: 'example-${a}',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
${u(r.replaceAll("\\","\\\\").replaceAll("`","\\`").replaceAll("${","\\${"),4)}
  \`
})
export class ${o}${w}`}function O(n,t){return`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>grow-${t}</title>
  <style>
    :root { --grow-font: "PingFang SC", "Helvetica Neue", Arial, sans-serif; }
    body { margin: 0; padding: 20px; color: var(--grow-fg); background: var(--grow-canvas); font: 16px/1.6 var(--grow-font); }
    main { max-width: 44rem; margin: auto; }
  </style>
</head>
<body>
<main>
${n}
</main>
</body>
</html>`}function K(n,t){const e=O(n,t);return`import SwiftUI
import WebKit

struct ${T(t)}: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let view = WKWebView(frame: .zero)
        view.isOpaque = false
        view.backgroundColor = .clear
        let html = #"""
${u(e,8)}
        """#
        view.loadHTMLString(html, baseURL: nil)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    static func dismantleUIView(_ view: WKWebView, coordinator: ()) {
        view.stopLoading()
    }
}`}function F(n,t,e){if(e==="html")return O(n,t);if(e==="swift")return K(n,t);const r={react:D,vue:R,svelte:B,angular:J}[e];if(!r)throw new TypeError("Unknown example language");return r(z(n,t,e))}export{F as sampleCode,O as standaloneHTML};
