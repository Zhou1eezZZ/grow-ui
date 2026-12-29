import{sampleCode as y,standaloneHTML as H}from"./snippets.js";import{icon as b,esc as A}from"./catalog.js";const v=[["react","React","jsx","React 19 · JSX","在客户端导入组件，事件通过 DOM 传递。"],["vue","Vue","vue","Vue 3 · 单文件组件","在模板编译选项中将 grow- 前缀标为自定义元素。"],["svelte","Svelte","svelte","Svelte 5","在浏览器端注册标签，挂载时连接交互。"],["angular","Angular","ts","Angular · Standalone","示例已声明自定义元素，适用于浏览器端应用。"],["html","HTML","html","HTML · ES 模块","保存成 HTML，联网加载官网托管的分组模块。"],["swift","Swift","swift","SwiftUI · WKWebView","在 SwiftUI 内嵌同一套 Web 组件，需要网络连接。"],["kotlin","Kotlin","kt","Android · WebView","在 Android 页面中嵌入组件，需要联网权限和支持 Web Components 的 WebView。"]],X=["tsx","TSX","tsx","React 19 · TSX","示例已引入随包声明，项目需安装 @types/react 19。"],j=a=>a==="tsx"?X:v.find(([e])=>a===e),x=a=>a==="tsx"?"react":a,E=a=>"Grow"+a.split("-").map(e=>e[0].toUpperCase()+e.slice(1)).join("")+"Example";function k(a,e){const r=H(a,e).replaceAll("$",()=>"${'$'}").replaceAll('"""',()=>'${"\\"\\"\\""}'),c=E(e);return`// 在 AndroidManifest.xml 的 application 外添加
// <uses-permission android:name="android.permission.INTERNET" />
// 在 Activity.onCreate 中调用 setContentView(${c}(this))
// 页面销毁时从布局移除 WebView 并调用 destroy()。
import android.content.Context
import android.webkit.WebView

class ${c}(context: Context) : WebView(context) {
    init {
        settings.javaScriptEnabled = true
        settings.allowFileAccess = false
        val base = "https://appassets.androidplatform.net/"
        val page = """
${r.split(`
`).map(o=>o?"            "+o:"").join(`
`)}
        """.trimIndent()
        loadDataWithBaseURL(base, page, "text/html", null, base)
    }
}`}function I(a,e,r){return r==="kotlin"?k(a,e):y(a,e,r)}let q="react";function z(a,e,r,c){const o=a.querySelector("[data-usage]"),d=new URLSearchParams(location.hash.split("?")[1]),p=j(d.get("lang"))?.[0]||q;o.innerHTML=`<grow-segmented data-tech-tabs label="使用示例的技术栈" value="${x(p)}">
  ${v.map(([t,n])=>`<grow-option value="${t}">${n}</grow-option>`).join("")}
 </grow-segmented>
 <grow-stack data-tech-select row spread gap="10">
   <span>技术栈</span>
   <grow-select aria-label="使用示例的技术栈" value="${x(p)}">
    ${v.map(([t,n])=>`<option value="${t}">${n}</option>`).join("")}
   </grow-select>
 </grow-stack>
 <grow-stack row spread wrap gap="10" data-tech-details>
  <grow-segmented data-react-format label="React 代码格式" value="jsx" hidden>
    <grow-option value="jsx">JSX</grow-option>
    <grow-option value="tsx">TSX</grow-option>
  </grow-segmented>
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
 </grow-stack>`;const w=o.querySelector("[data-tech-tabs]"),u=o.querySelector("grow-select"),s=o.querySelector("[data-react-format]"),g=o.querySelector("[data-example-code]"),S=o.querySelector("[data-snippet-download]"),m=new Map;let i;const $=()=>{i&&URL.revokeObjectURL(i)};function h(t,n=!1){const[,W,M,U,V]=j(t);m.has(t)||m.set(t,I(r,e,t));const R=m.get(t),l=x(t);w.value!==l&&(w.value=l),u.value!==l&&(u.value=l),s.hidden=l!=="react",s.hidden||(s.value=t==="tsx"?"tsx":"jsx"),o.dataset.currentLang=t,o.querySelector("[data-tech-about]").innerHTML=`<b>${A(U)}</b> ${A(V)}`,g.setAttribute("language",W),g.code=R;const T=(t==="html"?"grow-"+e:E(e))+"."+M;$(),i=URL.createObjectURL(new Blob([R+`
`],{type:t==="html"?"text/html;charset=utf-8":"text/plain;charset=utf-8"})),S.setAttribute("href",i),S.setAttribute("download",T),o.querySelector("[data-filename]").textContent=T;const f=g.shadowRoot?.querySelector("pre");if(f&&(f.scrollTop=f.scrollLeft=0),n){q=t;const C=location.hash.split("?")[0];d.set("lang",t),window.history.replaceState(window.history.state,"",C+"?"+d)}}const L=t=>{const n=t.currentTarget.value;h(n==="react"&&s.value==="tsx"?"tsx":n,!0)};w.addEventListener("change",L),u.addEventListener("change",L),s.addEventListener("change",()=>h(s.value==="tsx"?"tsx":"react",!0)),h(p),c.addEventListener("abort",$,{once:!0})}export{v as languages,z as mountExamples,I as sourceFor};
