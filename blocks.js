import{icon as n,link as y,entries as E,esc as p}from"./catalog.js";import{blockFile as x}from"./block-file.js";import{notify as z}from"./grow-ui.js";const S=document.createElement("link");S.rel="stylesheet",S.href=new URL("./blocks.css",import.meta.url).href;const G=new Promise((a,o)=>{S.onload=a,S.onerror=()=>o(Error("Grow Blocks CSS"))});document.head.append(S);const H=fetch("./blocks.json").then(a=>a.json()),j={assistant:["周末旅行助手","先问周末去哪儿，在回复中点停止再重试。","reply","blocks-dialogue"],booking:["预约时段与人数","调整日期和人数，在名额发生变化时重新选择。","availability · save · cancel","blocks-dialogue"],cart:["搜索、选中与合计","只搜索「海岸」。勾选结果后点核对清单，检查未显示的作品。","onReview","blocks-guide"],checkout:["订单核对与提交","领券后试一次库存变化，检查修改后的合计。","submit","checkout"],profile:["资料编辑与隐私","修改头像或可见范围，尝试取消编辑和失败后重试。","saveProfile","blocks-account"],member:["会员权益与订阅","切换年付和月付，对比到期时间和价格。","subscribe · cancelSubscription","blocks-account"],login:["验证码登录","填入示例手机号，先试一次错误的验证码，再用页面显示的验证码登录。","sendCode · verifyCode","blocks-account"],comments:["回复与互动","回复一条评论，模拟发送失败后原地重试。","publish · toggleLike · retract","blocks-account"],publish:["预览与发布","填入示例照片，调整内容。试着取消上传或只重试失败的一张。","upload · publish","blocks-account"]},m=a=>`<img alt="" src="./assets/${a}.webp" loading="lazy">`,C=()=>"<span data-blines><i></i><i></i></span>";function M(a){switch(a){case"assistant":return`<grow-stack gap="9" data-messages>
      <span>周末去哪儿？</span>
      <grow-stack gap="8" row>${n("spark",21)}<span>去海边看日出吧<i></i></span></grow-stack></grow-stack>`;case"booking":return`<grow-card data-ticket pad="12"><grow-stack row gap="12">${m("tide")}<grow-stack gap="5"><b>冲浪入门体验</b><small>周六 · 2 人</small></grow-stack></grow-stack>
      <grow-stack row gap="6"><i>09:30</i><i>11:00</i><i>14:30</i></grow-stack></grow-card>`;case"login":return`<grow-stack gap="13" center data-pin>${n("sprout",28,"duotone")}<grow-stack row gap="5">${["2","8","0","6","",""].map(o=>"<i>"+o+"</i>").join("")}</grow-stack></grow-stack>`;case"checkout":return`<grow-card pad="13" data-receipt>
      <grow-stack row gap="12">${m("pods")}<grow-stack gap="4"><b>云雾 01</b><small>降噪版 · 雾白</small></grow-stack></grow-stack>
      <grow-stack row spread><b>¥749</b><i>确认订单</i></grow-stack></grow-card>`;case"cart":return`<grow-stack gap="8" data-prints>${["aurora","tide"].map((o,t)=>`<grow-stack row gap="8">${n("check",14)}${m(o)}${C()}<b>${t?"¥89":"¥129"}</b></grow-stack>`).join("")}</grow-stack>`;case"member":return`<grow-stack gap="22" data-plus><grow-stack row spread><b>Grow Plus</b>${n("spark",20,"duotone")}</grow-stack>
      <grow-stack row spread><small>年度会员</small>${n("arrow",17)}</grow-stack></grow-stack>`;case"profile":return`<grow-card data-person pad="13"><grow-stack row gap="11">${m("aurora")}<grow-stack gap="3"><b>许遥</b><small>关注者可见</small></grow-stack></grow-stack>
      <grow-stack row spread><small>消息通知</small><i></i></grow-stack></grow-card>`;case"publish":return`<grow-stack row gap="0" data-album>${["tide","aurora","dune"].map(m).join("")}</grow-stack>`;case"comments":return`<grow-stack gap="9" data-thread-cover>${["dune","tide"].map((o,t)=>`<grow-stack row gap="9">${m(o)}${C()}${t?n("heart",15):""}</grow-stack>`).join("")}</grow-stack>`}}function P(a){const o=["全部",...new Set(a.map(t=>t.category))];return`<section data-page id="blocks">
  <grow-stack row spread wrap gap="22" data-block-heading>
    <grow-stack gap="11">
      <grow-stack row wrap gap="13"><h1>应用模板</h1><span data-block-label>Grow Blocks</span></grow-stack>
      <p>从一个能操作的页面开始。换配色、试流程，下载后离线运行。</p>
    </grow-stack>
    ${y("blocks-guide","模板接入指南 "+n("arrow",16))}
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
      <grow-stack center aria-hidden="true" inert data-cover="${t}">${M(t)}</grow-stack>
      <grow-stack gap="8" data-card-copy>
        <grow-stack row gap="9"><h2>${p(r)}</h2><grow-badge>${p(c)}</grow-badge></grow-stack>
        <p>${p(i)}</p>
      </grow-stack>
      ${y("blocks/"+t,n("diagonal",18),'data-open-block aria-label="打开'+p(r)+'模板"')}
    </grow-card>`).join("")}
  </grow-grid>
  <grow-card id="noBlocks" hidden><grow-stack center gap="18">
    <b>没有找到相符的模板</b><grow-button variant="secondary" size="sm">查看全部模板</grow-button>
  </grow-stack></grow-card>
  </section>`}function T(a,o,t){const r=a.querySelectorAll("[data-block-card]"),c=a.querySelector("#blockSearch"),i=a.querySelector("[data-clear-block]"),e=a.querySelectorAll("[data-topic]"),k=a.querySelector("#noBlocks"),h=a.querySelector("[data-block-found]");let s="全部";function l(){const d=c.value.trim().toLowerCase().replace(/^grow-/,"");let w=0;r.forEach((g,b)=>{const{id:f,title:u,category:v,summary:L,components:q}=t[b];g.hidden=s!=="全部"&&s!==v||![f,u,v,L,...j[f],...q,...q.map(A=>E.find(B=>B.id===A)?.name)].join(" ").toLowerCase().includes(d),g.hidden||w++}),h.textContent="共 "+w+" 个模板",k.hidden=!!w,i.hidden=!c.value,e.forEach(g=>{const b=g.dataset.topic===s;g.setAttribute("aria-pressed",String(b)),g.setAttribute("variant",b?"soft":"ghost")})}const $=()=>{c.value="",l(),c.focus()};c.addEventListener("input",l,{signal:o}),c.addEventListener("keydown",d=>{!d.isComposing&&d.key==="Escape"&&$()},{signal:o}),i.addEventListener("click",$,{signal:o}),k.querySelector("grow-button").addEventListener("click",()=>{s="全部",$()},{signal:o});for(const d of e)d.addEventListener("click",()=>{s=d.dataset.topic,l()},{signal:o});l()}const R=`<grow-segmented data-block-mode label="查看方式" value="preview">
  <grow-option value="preview">预览</grow-option>
  <grow-option value="code">完整代码</grow-option>
  <grow-option value="embed">项目接入</grow-option>
</grow-segmented>`;function U(a){const{id:o,title:t,summary:r,components:c}=a,[,i,e,k]=j[o],h=c.filter(s=>!["stack","grid","card","badge","button","icon","option","radio"].includes(s)).map(s=>E.find(l=>l.id===s)).filter(Boolean);return`<section data-page id="blocks" data-block-detail="${o}">
    ${y("blocks",n("back",16)+" 全部模板","data-block-back")}
    <grow-stack row spread wrap gap="14" data-block-heading>
      <h1>${p(t)}</h1>
      <grow-button data-download-block href="./blocks/${o}.html" download="grow-${o}.html">${n("download",17,"animated")}<span>下载<span data-offline>离线</span> HTML</span></grow-button>
    </grow-stack><p data-block-summary>${p(r)}</p>
    <grow-stack row spread wrap gap="12" data-block-tools>
      ${R}
      <grow-stack row gap="17" data-preview-controls>
        <grow-switch data-narrow>手机宽度</grow-switch>
        <grow-button variant="ghost" size="sm" data-reset-block>${n("replay",16,"animated")}重置</grow-button>
      </grow-stack>
    </grow-stack>
    <grow-grid gap="24" data-workspace>
      <div data-block-panel>
        <div data-live-block><section data-block="${o}" aria-label="${p(t)}"></section></div>
        <grow-stack data-block-source gap="12" hidden><p></p><grow-code language="HTML"></grow-code></grow-stack>
      </div>
      <aside aria-label="模板说明" data-block-help>
        <grow-stack gap="22">
          <grow-stack gap="7"><h2>试一试</h2><p>${i}</p></grow-stack>
          <grow-stack gap="9"><h2>接入自己的服务</h2><p>${o==="cart"?"通过回调取得勾选结果。":"示例使用本地模拟数据。"}</p>
            <code>${e}</code>${y(k,"查看接入方法 "+n("arrow",14))}</grow-stack>
          <grow-stack gap="10"><h2>用到的组件</h2>
            <grow-stack row gap="7" wrap>${h.map(s=>y("components/"+s.id,p(s.name),"data-part-link")).join("")}</grow-stack>
          </grow-stack>
          <p data-block-note>下载包含示例图片和所需组件，离线可用。表单、对话和本地文件不会写入下载件。</p>
        </grow-stack>
      </aside>
    </grow-grid>
  </section>`}function D(a,o,t,r){const c=a.querySelector("[data-block]"),i=document.createElement("style");i.textContent=r,a.querySelector("[data-block-panel]").prepend(i);const e=u=>a.querySelector(u),k=e("[data-live-block]"),h=e("[data-preview-controls]"),s=e("[data-block-mode]"),l=e("[data-block-source]"),$=l.querySelector("grow-code"),d=new URL(".",import.meta.url).href;let w;function g(){w?.abort(),w=new AbortController,c.innerHTML=t.html(),t.mount(c,w.signal)}function b(){const u=s.value==="preview";if(h.hidden=k.hidden=!u,l.hidden=u,u)return;const v=s.value==="code";l.querySelector("p").textContent=v?"复制为 HTML，联网加载组件和示例图片。离线运行请用上方下载按钮。":"将模块、样式和示例素材放进项目，按需引入组件。卸载页面时调用 lifetime.abort()。",$.code=v?x(t,r,{base:d}):`<link rel="stylesheet" href="./blocks/${t.id}.css">
<section data-block="${t.id}"></section>

<script type="module">
import 'grow-ui'
${t.imports.map(L=>"import 'grow-ui/"+L+"'").join(`
`)}
import template from './blocks/${t.id}.js'

const root = document.querySelector('[data-block="${t.id}"]')
const lifetime = new AbortController()
root.innerHTML = template.html()
template.mount(root, lifetime.signal, {
  // 在这里传入你的业务回调
})
<\/script>`}o.addEventListener("abort",()=>w?.abort(),{once:!0}),s.addEventListener("change",b,{signal:o});const f=e("[data-narrow]");f.addEventListener("change",()=>k.toggleAttribute("data-phone",f.checked),{signal:o}),e("[data-reset-block]").addEventListener("click",()=>{g(),z("已恢复示例数据")},{signal:o}),g()}async function J(a,o){const[t]=await Promise.all([H,G]),r=t.find(e=>e.id===a);if(!r)return{title:"应用模板",html:P(t),connect:e=>T(e,o,t)};const[{default:c},i]=await Promise.all([import("./blocks/"+r.id+".js"),fetch("./blocks/"+r.id+".css",{signal:o}).then(e=>{if(!e.ok)throw Error("Block CSS");return e.text()}),...r.imports.map(e=>import("./"+e+".js"))]);return{title:c.title+" · Grow Blocks",html:U(r),connect:e=>D(e,o,c,i)}}export{J as blocksView};
