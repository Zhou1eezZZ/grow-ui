import{sampleCode as U,standaloneHTML as V}from"./snippets.js";import{icon as b,esc as S}from"./catalog.js";const h=[["react","React","jsx","React 19 · JSX","在客户端导入组件，事件通过 DOM 传递。"],["vue","Vue","vue","Vue 3 · 单文件组件","在模板编译选项中将 grow- 前缀标为自定义元素。"],["svelte","Svelte","svelte","Svelte 5","在浏览器端注册标签，挂载时连接交互。"],["angular","Angular","ts","Angular · Standalone","示例已声明自定义元素，适用于浏览器端应用。"],["html","HTML","html","HTML · ES 模块","保存成 HTML，联网加载官网托管的分组模块。"],["swift","Swift","swift","SwiftUI · WKWebView","在 SwiftUI 内嵌同一套 Web 组件，需要网络连接。"],["kotlin","Kotlin","kt","Android · WebView","在 Android 页面中嵌入组件，需要联网权限和支持 Web Components 的 WebView。"]],L=o=>h.find(([e])=>o===e),A=o=>"Grow"+o.split("-").map(e=>e[0].toUpperCase()+e.slice(1)).join("")+"Example";function j(o,e){const n=V(o,e).replaceAll("$",()=>"${'$'}").replaceAll('"""',()=>'${"\\"\\"\\""}'),s=A(e);return`// 在 AndroidManifest.xml 的 application 外添加
// <uses-permission android:name="android.permission.INTERNET" />
// 在 Activity.onCreate 中调用 setContentView(${s}(this))
// 页面销毁时从布局移除 WebView 并调用 destroy()。
import android.content.Context
import android.webkit.WebView

class ${s}(context: Context) : WebView(context) {
    init {
        settings.javaScriptEnabled = true
        settings.allowFileAccess = false
        val base = "https://appassets.androidplatform.net/"
        val page = """
${n.split(`
`).map(a=>a?"            "+a:"").join(`
`)}
        """.trimIndent()
        loadDataWithBaseURL(base, page, "text/html", null, base)
    }
}`}function C(o,e,n){return n==="kotlin"?j(o,e):U(o,e,n)}let T="react";function I(o,e,n,s){const a=o.querySelector("[data-usage]"),i=new URLSearchParams(location.hash.split("?")[1]),c=L(i.get("lang"))?.[0]||T;a.innerHTML=`<grow-segmented data-tech-tabs label="使用示例的技术栈" value="${c}">
  ${h.map(([t,r])=>`<grow-option value="${t}">${r}</grow-option>`).join("")}
 </grow-segmented>
 <grow-stack data-tech-select row spread gap="10">
   <span>技术栈</span>
   <grow-select aria-label="使用示例的技术栈" value="${c}">
    ${h.map(([t,r])=>`<option value="${t}">${r}</option>`).join("")}
   </grow-select>
 </grow-stack>
 <grow-stack row spread wrap gap="10" data-tech-details>
  <span data-tech-about></span>
  <grow-button variant="link" href="#snippets">接入说明 ${b("arrow",14)}</grow-button>
 </grow-stack>
 <grow-code data-example-code></grow-code>
 <grow-stack row spread gap="10" wrap data-file>
  <code data-filename></code>
  <grow-stack row wrap gap="10">
    <grow-button size="sm" variant="ghost" data-open-demo href="#demo/${e}" target="_blank">独立预览 ${b("diagonal",14)}</grow-button>
    <grow-button size="sm" variant="secondary" download data-snippet-download>${b("download",16,"animated")} 下载示例</grow-button>
  </grow-stack>
 </grow-stack>`;const d=a.querySelector("[data-tech-tabs]"),p=a.querySelector("grow-select"),w=a.querySelector("[data-example-code]"),f=a.querySelector("[data-snippet-download]"),u=new Map;let l;const v=()=>{l&&URL.revokeObjectURL(l)};function g(t,r=!1){const[,E,R,W,q]=L(t);u.has(t)||u.set(t,C(n,e,t));const $=u.get(t);d.value!==t&&(d.value=t),p.value!==t&&(p.value=t),a.dataset.currentLang=t,a.querySelector("[data-tech-about]").innerHTML=`<b>${S(W)}</b> ${S(q)}`,w.setAttribute("language",E),w.code=$;const x=(t==="html"?"grow-"+e:A(e))+"."+R;v(),l=URL.createObjectURL(new Blob([$+`
`],{type:t==="html"?"text/html;charset=utf-8":"text/plain;charset=utf-8"})),f.setAttribute("href",l),f.setAttribute("download",x),a.querySelector("[data-filename]").textContent=x;const m=w.shadowRoot?.querySelector("pre");if(m&&(m.scrollTop=m.scrollLeft=0),r){T=t;const M=location.hash.split("?")[0];i.set("lang",t),window.history.replaceState(window.history.state,"",M+"?"+i)}}d.addEventListener("change",t=>g(t.currentTarget.value,!0)),p.addEventListener("change",t=>g(t.currentTarget.value,!0)),g(c),s.addEventListener("abort",v,{once:!0})}export{h as languages,I as mountExamples,C as sourceFor};
