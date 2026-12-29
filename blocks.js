import{icon as n,link as m,entries as E,esc as k}from"./catalog.js";import{connectBlockDesign as x}from"./block-design.js";import{blockFile as G}from"./block-file.js";import{notify as z}from"./grow-ui.js";const y=document.createElement("link");y.rel="stylesheet",y.href=new URL("./blocks.css",import.meta.url).href;const H=new Promise((a,o)=>{y.onload=a,y.onerror=()=>o(Error("Grow Blocks CSS"))});document.head.append(y);const M=fetch("./blocks.json").then(a=>a.json()),j={assistant:["周末旅行助手","先问周末去哪儿，在回复中点停止再重试。","reply","blocks-dialogue"],booking:["预约时段与人数","调整日期和人数，在名额发生变化时重新选择。","availability · save · cancel","blocks-dialogue"],cart:["搜索、选中与合计","只搜索「海岸」。勾选结果后点核对清单，检查未显示的作品。","onReview","blocks-guide"],checkout:["订单核对与提交","领券后试一次库存变化，检查修改后的合计。","submit","checkout"],profile:["资料编辑与隐私","修改头像或可见范围，尝试取消编辑和失败后重试。","saveProfile","blocks-account"],member:["会员权益与订阅","切换年付和月付，对比到期时间和价格。","subscribe · cancelSubscription","blocks-account"],login:["验证码登录","填入示例手机号，先试一次错误的验证码，再用页面显示的验证码登录。","sendCode · verifyCode","blocks-account"],comments:["回复与互动","回复一条评论，模拟发送失败后原地重试。","publish · toggleLike · retract","blocks-account"],publish:["预览与发布","填入示例照片，调整内容。试着取消上传或只重试失败的一张。","upload · publish","blocks-account"]},h=a=>`<img alt="" src="./assets/${a}.webp" loading="lazy">`,C=()=>"<span data-blines><i></i><i></i></span>";function P(a){switch(a){case"assistant":return`<grow-stack gap="9" data-messages>
      <span>周末去哪儿？</span>
      <grow-stack gap="8" row>${n("spark",21)}<span>去海边看日出吧<i></i></span></grow-stack></grow-stack>`;case"booking":return`<grow-card data-ticket pad="12"><grow-stack row gap="12">${h("tide")}<grow-stack gap="5"><b>冲浪入门体验</b><small>周六 · 2 人</small></grow-stack></grow-stack>
      <grow-stack row gap="6"><i>09:30</i><i>11:00</i><i>14:30</i></grow-stack></grow-card>`;case"login":return`<grow-stack gap="13" center data-pin>${n("sprout",28,"duotone")}<grow-stack row gap="5">${["2","8","0","6","",""].map(o=>"<i>"+o+"</i>").join("")}</grow-stack></grow-stack>`;case"checkout":return`<grow-card pad="13" data-receipt>
      <grow-stack row gap="12">${h("pods")}<grow-stack gap="4"><b>云雾 01</b><small>降噪版 · 雾白</small></grow-stack></grow-stack>
      <grow-stack row spread><b>¥749</b><i>确认订单</i></grow-stack></grow-card>`;case"cart":return`<grow-stack gap="8" data-prints>${["aurora","tide"].map((o,t)=>`<grow-stack row gap="8">${n("check",14)}${h(o)}${C()}<b>${t?"¥89":"¥129"}</b></grow-stack>`).join("")}</grow-stack>`;case"member":return`<grow-stack gap="22" data-plus><grow-stack row spread><b>Grow Plus</b>${n("spark",20,"duotone")}</grow-stack>
      <grow-stack row spread><small>年度会员</small>${n("arrow",17)}</grow-stack></grow-stack>`;case"profile":return`<grow-card data-person pad="13"><grow-stack row gap="11">${h("aurora")}<grow-stack gap="3"><b>许遥</b><small>关注者可见</small></grow-stack></grow-stack>
      <grow-stack row spread><small>消息通知</small><i></i></grow-stack></grow-card>`;case"publish":return`<grow-stack row gap="0" data-album>${["tide","aurora","dune"].map(h).join("")}</grow-stack>`;case"comments":return`<grow-stack gap="9" data-thread-cover>${["dune","tide"].map((o,t)=>`<grow-stack row gap="9">${h(o)}${C()}${t?n("heart",15):""}</grow-stack>`).join("")}</grow-stack>`}}function T(a){const o=["全部",...new Set(a.map(t=>t.category))];return`<section data-page id="blocks">
  <grow-stack row spread wrap gap="22" data-block-heading>
    <grow-stack gap="11">
      <grow-stack row wrap gap="13"><h1>应用模板</h1><span data-block-label>Grow Blocks</span></grow-stack>
      <p>从一个能操作的页面开始。换配色、试流程，下载后离线运行。</p>
    </grow-stack>
    ${m("blocks-guide","模板接入指南 "+n("arrow",16))}
  </grow-stack>
  <grow-stack row spread wrap gap="14" data-block-tools>
    <grow-stack row wrap gap="6" role="group" aria-label="模板分类">
      ${o.map((t,r)=>`<grow-button shape="pill" size="sm" data-topic="${t}" aria-pressed="${!r}" variant="${r?"ghost":"soft"}">${t}</grow-button>`).join("")}
    </grow-stack>
    <div data-query-block><grow-input id="blockSearch" aria-label="搜索模板" placeholder="搜索模板或组件">
      ${n("search",17,'slot="prefix"')}
    </grow-input><grow-button data-clear-block aria-label="清空搜索" shape="circle" size="sm" variant="ghost" hidden>${n("close",15)}</grow-button>
    </div>
  </grow-stack>
  <div role="status" data-block-found></div>
  <grow-grid gap="20" data-block-cards>
    ${a.map(({id:t,title:r,category:c,summary:i})=>`<grow-card data-block-card="${t}" pad="0">
      <grow-stack center aria-hidden="true" inert data-cover="${t}">${P(t)}</grow-stack>
      <grow-stack gap="8" data-card-copy>
        <grow-stack row gap="9"><h2>${k(r)}</h2><grow-badge>${k(c)}</grow-badge></grow-stack>
        <p>${k(i)}</p>
      </grow-stack>
      ${m("blocks/"+t,n("diagonal",18),'data-open-block aria-label="打开'+k(r)+'模板"')}
    </grow-card>`).join("")}
  </grow-grid>
  <grow-card id="noBlocks" hidden><grow-stack center gap="18">
    <b>没有找到相符的模板</b><grow-button variant="secondary" size="sm">查看全部模板</grow-button>
  </grow-stack></grow-card>
  </section>`}function R(a,o,t){const r=a.querySelectorAll("[data-block-card]"),c=a.querySelector("#blockSearch"),i=a.querySelector("[data-clear-block]"),e=a.querySelectorAll("[data-topic]"),u=a.querySelector("#noBlocks"),$=a.querySelector("[data-block-found]");let s="全部";function l(){const g=c.value.trim().toLowerCase().replace(/^grow-/,"");let w=0;r.forEach((d,b)=>{const{id:v,title:S,category:p,summary:L,components:q}=t[b];d.hidden=s!=="全部"&&s!==p||![v,S,p,L,...j[v],...q,...q.map(B=>E.find(A=>A.id===B)?.name)].join(" ").toLowerCase().includes(g),d.hidden||w++}),$.textContent="共 "+w+" 个模板",u.hidden=!!w,i.hidden=!c.value,e.forEach(d=>{const b=d.dataset.topic===s;d.setAttribute("aria-pressed",String(b)),d.setAttribute("variant",b?"soft":"ghost")})}const f=()=>{c.value="",l(),c.focus()};c.addEventListener("input",l,{signal:o}),c.addEventListener("keydown",g=>{!g.isComposing&&g.key==="Escape"&&f()},{signal:o}),i.addEventListener("click",f,{signal:o}),u.querySelector("grow-button").addEventListener("click",()=>{s="全部",f()},{signal:o});for(const g of e)g.addEventListener("click",()=>{s=g.dataset.topic,l()},{signal:o});l()}const D=`<grow-segmented data-block-mode label="查看方式" value="preview">
  <grow-option value="preview">预览</grow-option>
  <grow-option value="code">完整代码</grow-option>
  <grow-option value="embed">项目接入</grow-option>
</grow-segmented>`;function U(a){const{id:o,title:t,summary:r,components:c}=a,[,i,e,u]=j[o],$=c.filter(s=>!["stack","grid","card","badge","button","icon","option","radio"].includes(s)).map(s=>E.find(l=>l.id===s)).filter(Boolean);return`<section data-page id="blocks" data-block-detail="${o}">
    ${m("blocks",n("back",16)+" 全部模板","data-block-back")}
    <grow-stack row spread wrap gap="14" data-block-heading>
      <h1>${k(t)}</h1>
      <grow-button data-download-block href="./blocks/${o}.html" download="grow-${o}.html">${n("download",17,"animated")}<span>下载<span data-offline>离线</span> HTML</span></grow-button>
    </grow-stack><p data-block-summary>${k(r)}</p>
    <grow-stack row spread wrap gap="12" data-block-tools>
      ${D}
      <grow-stack row gap="17" data-preview-controls>
        <grow-switch data-use-studio hidden>使用已存方案</grow-switch>
        <grow-switch data-narrow>手机宽度</grow-switch>
        <grow-button variant="ghost" size="sm" data-reset-block>${n("replay",16,"animated")}重置</grow-button>
      </grow-stack>
    </grow-stack>
    <grow-grid gap="24" data-workspace>
      <div data-block-panel>
        <div data-live-block><section data-block="${o}" aria-label="${k(t)}"></section></div>
        <grow-stack data-block-source gap="12" hidden><p></p><grow-code language="HTML"></grow-code></grow-stack>
      </div>
      <aside aria-label="模板说明" data-block-help>
        <grow-stack gap="22">
          <grow-stack gap="7"><h2>试一试</h2><p>${i}</p></grow-stack>
          <grow-stack gap="9"><h2>接入自己的服务</h2><p>${o==="cart"?"通过回调取得勾选结果。":"示例使用本地模拟数据。"}</p>
            <code>${e}</code>${m(u,"查看接入方法 "+n("arrow",14))}</grow-stack>
          <grow-stack gap="10"><h2>用到的组件</h2>
            <grow-stack row gap="7" wrap>${$.map(s=>m("components/"+s.id,k(s.name),"data-part-link")).join("")}</grow-stack>
          </grow-stack>
          <grow-stack gap="7" data-block-note>${m("studio","Grow Studio "+n("arrow",15))}<p>在 Studio 保存设计后，可在此套用。下载件包含当前配色与示例素材，保留表单的初始状态。</p></grow-stack>
        </grow-stack>
      </aside>
    </grow-grid>
  </section>`}function F(a,o,t,r){const c=a.querySelector("[data-block]"),i=document.createElement("style");i.textContent=r,a.querySelector("[data-block-panel]").prepend(i);const e=p=>a.querySelector(p),u=e("[data-live-block]"),$=e("[data-preview-controls]"),s=e("[data-block-mode]"),l=e("[data-block-source]"),f=l.querySelector("grow-code"),g=new URL(".",import.meta.url).href,w=x(a,o,v);let d;function b(){d?.abort(),d=new AbortController,c.innerHTML=t.html(),t.mount(c,d.signal)}function v(){const p=s.value==="preview";if($.hidden=u.hidden=!p,l.hidden=p,p)return;const L=s.value==="code";l.querySelector("p").textContent=L?"复制为 HTML，联网加载组件和示例图片。离线运行请用上方下载按钮。":"将模块、样式和示例素材放进项目，按需引入组件。卸载页面时调用 lifetime.abort()。",f.code=L?G(t,r,{base:g,...w}):`<link rel="stylesheet" href="./blocks/${t.id}.css">
${w.theme?`<style>
`+w.theme+`
</style>
`:""}<section${w.studio?" data-grow-studio":""} data-block="${t.id}"></section>

<script type="module">
import 'grow-ui'
${t.imports.map(q=>"import 'grow-ui/"+q+"'").join(`
`)}
import template from './blocks/${t.id}.js'

const root = document.querySelector('[data-block="${t.id}"]')
const lifetime = new AbortController()
root.innerHTML = template.html()
template.mount(root, lifetime.signal, {
  // 在这里传入你的业务回调
})
<\/script>`}o.addEventListener("abort",()=>d?.abort(),{once:!0}),s.addEventListener("change",v,{signal:o});const S=e("[data-narrow]");S.addEventListener("change",()=>u.toggleAttribute("data-phone",S.checked),{signal:o}),e("[data-reset-block]").addEventListener("click",()=>{b(),z("已恢复示例数据")},{signal:o}),b()}async function N(a,o){const[t]=await Promise.all([M,H]),r=t.find(e=>e.id===a);if(!r)return{title:"应用模板",html:T(t),connect:e=>R(e,o,t)};const[{default:c},i]=await Promise.all([import("./blocks/"+r.id+".js"),fetch("./blocks/"+r.id+".css",{signal:o}).then(e=>{if(!e.ok)throw Error("Block CSS");return e.text()}),...r.imports.map(e=>import("./"+e+".js"))]);return{title:c.title+" · Grow Blocks",html:U(r),connect:e=>F(e,o,c,i)}}export{N as blocksView};
