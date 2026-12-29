import{icon as f,link as de,esc as U}from"./catalog.js";import{notify as Se,GrowIcon as Ae}from"./grow-ui.js";import"./navigation.js";import Ce from"./icons/data/link.js";import Pe from"./icons/catalog.js";import{iconStyle as xe,toSVG as je}from"./icons/svg.js";Ae.register({link:Ce.paths},{link:Ce.motion});const{version:ge,index:De,sections:ue,motionLabels:Ue,pageSize:q}=Pe,T=De.map(([s,a,i,e,g])=>({name:s,label:a,section:e,chunk:g,text:(s+" "+a+" "+i+" "+ue[e]).toLowerCase().replaceAll("-"," ")})),Z=new Map(T.map(s=>[s.name,s])),R=new Map,ee=new Map,te={react:["React","jsx"],vue:["Vue","vue"],svelte:["Svelte","svelte"],angular:["Angular","ts"],html:["HTML","html"],swift:["Swift","swift"],kotlin:["Kotlin","kt"],svg:["SVG","svg"],js:["JS","mjs"]},Le="grow-icons:favorites",oe={size:24,stroke:1.75,corner:"round",duotone:!0,motion:!0,site:!1,color:null,accent:null},o={...oe},pe=new URL("./grow-icons-"+ge+".tgz",import.meta.url).href,we={all:"全部图标",saved:"我的收藏",...ue},J=s=>f(s,17,"animated"),Ee=(s,a,i,e)=>`<grow-segmented id="${s}" label="${a}" value="${e}">
  ${i.map(([g,h])=>`<grow-option value="${g}">${h}</grow-option>`).join("")}
</grow-segmented>`,ne=(s,a,i,e=18)=>`<grow-button id="${s}" shape="circle" size="sm" variant="ghost" title="${i}" aria-label="${i}">${f(a,e)}</grow-button>`;let re;function He(){return re||(re=new Promise((s,a)=>{const i=document.createElement("link");i.rel="stylesheet",i.href=new URL("./icons.css",import.meta.url).href,i.onload=s,i.onerror=()=>{re=null,i.remove(),a(Error("Grow Icons CSS"))},document.head.append(i)})),re}function Oe(s){if(!ee.has(s)){const a=import("./icons/groups/"+s+".js").then(({default:i})=>{const e={},g={};for(const h of i)R.set(h.name,h),e[h.name]=h.paths,g[h.name]=h.motion;Ae.register(e,g)});ee.set(s,a),a.catch(()=>ee.delete(s))}return ee.get(s)}function Ie(){return`<grow-stack id="iconInspector" gap="14">
    <grow-stack row spread gap="4" data-symbol-title>
      <div><strong id="iconName"></strong><span id="iconLabel"></span></div>
      <grow-stack row gap="1">
        ${ne("iconLink","link","复制图标链接")}
        ${ne("iconSave","heart","收藏图标",19)}
      </grow-stack>
    </grow-stack>
    <div data-optics>
      <div data-lens aria-hidden="true"></div>
      <grow-button variant="ghost" id="iconReplay" aria-label="重播图标动效"><grow-icon id="iconPreview"></grow-icon></grow-button>
      <grow-button id="iconPaint" variant="ghost" shape="circle" aria-label="自定义图标颜色" title="自定义图标颜色"><span data-ink-dots></span></grow-button>
      <span data-unit>3×</span>
      <span data-pose>${f("replay",13)}<span id="iconMotion"></span></span>
    </div>
    <grow-stack gap="2" data-adjust>
      <grow-slider id="iconSize" label="尺寸 · px" min="16" max="40" step="2" value="${o.size}"></grow-slider>
      <grow-slider id="iconStroke" label="描边 · px" min="1" max="3" step=".25" value="${o.stroke}"></grow-slider>
    </grow-stack>
    <grow-stack row spread gap="10" data-icon-row>
      <span>边角</span>
      ${Ee("iconCorner","图标边角",[["round","圆润"],["bevel","切角"],["sharp","锐利"]],o.corner)}
    </grow-stack>
    <grow-stack row spread wrap gap="6" data-icon-switches>
      <grow-switch id="iconTone" ${o.duotone?"checked":""}>双色</grow-switch>
      <grow-switch id="iconAnimate" ${o.motion?"checked":""}>动效</grow-switch>
      <grow-button id="iconReset" variant="link" size="sm">${f("replay",14)}重置</grow-button>
    </grow-stack>
    <grow-stack row gap="7" data-icon-actions>
      <grow-button id="iconCopy">${J("copy")}复制 SVG</grow-button>
      <grow-button id="iconDownload" variant="secondary">${J("download")}下载</grow-button>
      <grow-button id="iconCode" variant="secondary" shape="square" title="查看使用代码" aria-label="查看使用代码">${f("code",19)}</grow-button>
    </grow-stack>
    <grow-stack row spread data-style-global>
      <grow-switch id="iconGlobal" ${o.site?"checked":""}>描边与边角同步全站</grow-switch>
      ${de("icon-api","接入 "+f("diagonal",13))}
    </grow-stack>
    <span id="iconStatus" role="status"></span>
  </grow-stack>`}async function _e(){await He();const s=Object.entries(we).map(([a,i])=>`<grow-button data-icon-group="${a}" variant="ghost" aria-pressed="${a==="all"}">
      ${a==="all"?f("grid",16):a==="saved"?f("heart",16):""}
      <span>${i}</span><small>${a==="all"?T.length:a==="saved"?0:T.filter(e=>e.section===a).length}</small>
    </grow-button>`).join("");return`<section id="iconStudio" aria-labelledby="iconsHeading">
    <grow-stack row spread wrap gap="16" data-ic-intro>
      <grow-stack gap="5">
        <grow-stack row gap="12"><h1 id="iconsHeading">Grow Icons</h1><span data-ic-version>v${ge}</span></grow-stack>
        <p>${T.length} 枚矢量图标 <span>·</span> ${Object.keys(ue).length} 个分类 <span>·</span> 按需引入</p>
      </grow-stack>
      <grow-stack row gap="18" data-install-links>
        ${de("icon-motion",J("motion")+" 动效指南")}
        <grow-button id="iconInstall" variant="secondary" size="sm">${J("terminal")}安装</grow-button>
      </grow-stack>
    </grow-stack>
    <div data-icon-workbench>
      <div data-groups-wrap>
        <aside aria-label="图标分类" id="iconCategories"><grow-stack gap="2">${s}</grow-stack></aside>
        ${ne("iconAllGroups","down","展开所有分类")}
      </div>
      <section id="iconBrowser" aria-label="浏览图标">
        <div data-icon-search>
          <grow-input id="iconQuery" type="search" aria-label="搜索图标" placeholder="搜索图标，如购物车、cart">
            <grow-icon name="search" size="19" slot="prefix"></grow-icon>
          </grow-input>
          <kbd aria-hidden="true">/</kbd>
        </div>
        <grow-stack row spread gap="10" data-icon-results>
          <div role="status"><strong id="iconGroup">全部图标</strong><span id="iconCount"></span></div>
          <grow-switch id="iconLabels" checked>显示名称</grow-switch>
        </grow-stack>
        <grow-grid id="iconTiles" role="group" aria-label="图标列表" gap="6"></grow-grid>
        <grow-stack id="iconEmpty" hidden center gap="12">
          ${f("search",32)}<p></p><grow-button variant="secondary" size="sm" id="iconAll">查看全部</grow-button>
        </grow-stack>
        <grow-pagination label="图标分页" id="iconPages" page-size="${q}" total="${T.length}" hide-range></grow-pagination>
      </section>
      <grow-card id="iconDesktop" pad="19">${Ie()}</grow-card>
    </div>
    <grow-card id="iconDock" pad="10" raised hidden>
      <grow-stack row spread gap="8">
        <grow-stack row gap="10" data-dock-info><grow-icon size="26"></grow-icon><span></span></grow-stack>
        <grow-stack row gap="4">
          ${ne("iconQuickSave","heart","收藏图标")}
          <grow-button id="iconExpand" size="sm">${f("sliders",16)}调整与导出</grow-button>
        </grow-stack>
      </grow-stack>
    </grow-card>
    <grow-dialog id="iconGroupDialog" heading="选择图标分类">
      <grow-grid gap="6" columns="2"></grow-grid>
    </grow-dialog>
    <grow-dialog id="iconMobile" heading="调整与导出"></grow-dialog>
    <grow-dialog id="iconColors" heading="图标颜色">
      <grow-stack gap="16">
        <grow-stack row center gap="16" id="iconColorPreview"><grow-icon size="62"></grow-icon></grow-stack>
        <grow-color-picker label="主笔" id="iconPrimary"></grow-color-picker>
        <grow-color-picker label="强调笔" id="iconAccent"></grow-color-picker>
        <p id="inkHint" role="status"></p>
      </grow-stack>
      <grow-button id="inkReset" slot="footer" variant="ghost">跟随主题</grow-button>
      <grow-button id="inkApply" slot="footer">应用颜色</grow-button>
    </grow-dialog>
    <grow-dialog id="iconUsage" heading="使用图标">
      <grow-stack gap="14">
        ${Ee("iconLanguage","选择代码格式",Object.entries(te).map(([a,[i]])=>[a,i]),"react")}
        <grow-select id="iconLanguageMini" aria-label="选择代码格式" value="react">
        ${Object.entries(te).map(([a,[i]])=>`<option value="${a}">${i}</option>`).join("")}
        </grow-select>
        <grow-code id="iconSample"></grow-code>
        <grow-stack row spread wrap gap="5" data-icon-file>
          <code id="iconFileName"></code>
          <grow-button id="iconSaveCode" variant="link" size="sm">${J("download")}下载示例</grow-button>
        </grow-stack>
        <p id="iconHint"></p>
        <grow-code id="iconNpm" language="Shell">npm install ${U(pe)}</grow-code>
      </grow-stack>
    </grow-dialog>
    <grow-dialog id="iconGettingStarted" heading="安装 Grow Icons">
      <grow-stack gap="15">
        <p>单独安装即可。按名称引入所用的图标，静态图标无需加载动画。</p>
        <grow-code language="Shell">npm install ${U(pe)}</grow-code>
        <grow-code language="JavaScript">import 'grow-icons/register/planet'</grow-code>
        <grow-code language="HTML">&lt;grow-icon name="planet" size="24" animated duotone label="星球"&gt;&lt;/grow-icon&gt;</grow-code>
        <grow-stack row spread wrap gap="8">
          ${de("icon-api","完整文档 "+f("arrow",14))}
          <grow-button href="${U(pe)}" download="grow-icons-${ge}.tgz" variant="secondary" size="sm">${f("download",16)}下载安装包</grow-button>
        </grow-stack>
      </grow-stack>
    </grow-dialog>
  </section>`}function Ne(s,a,i,e){const{name:g,label:h}=a,p='grow-icon name="'+g+'" label="'+h+'" size="'+o.size+'"'+(o.duotone?' duotone=""':"")+(o.motion?' animated=""':""),b=xe({stroke:o.stroke,corner:o.corner});o.color&&(b.color=o.color),o.accent&&(b["--grow-icon-accent"]=o.accent);const k=Object.entries(b).map(([A,P])=>A+":"+P).join(";"),S=o.color||o.accent||o.stroke!==oe.stroke||o.corner!==oe.corner,M="<"+p+(S?' style="'+k+'"':"")+"></grow-icon>",v="grow-icons/register/"+g,F=new URL("./icons/register/"+g+".js",import.meta.url).href;switch(s){case"react":return["React 19 · JSX",`import '${v}'

export default function Icon() {
  return <${p}${S?" style={"+JSON.stringify(b)+"}":""} />
}`,"在客户端使用。按钮已有文字时，可去掉图标的 label。"];case"vue":return["Vue 3",`<script setup>
import '${v}'
<\/script>

<template>
  ${M}
</template>`,"在模板编译器中将 grow- 前缀标为自定义元素。"];case"svelte":return["Svelte 5",`<script>
import '${v}'
<\/script>

${M}`,"在浏览器端注册图标标签。"];case"angular":return["Angular · Standalone",`import '${v}'
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'

@Component({
  selector: 'icon-app',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: ${JSON.stringify(M)}
})
export class Icon {}`,"将 Icon 加入使用页面的 imports。"];case"html":return["HTML",`<script type="module" src="${F}"><\/script>
${M}`,"通过官网载入单枚图标，无需安装。"];case"js":return["JavaScript",`import glyph from 'grow-icons/${g}'
import { toSVG } from 'grow-icons'

const svg = toSVG(glyph, ${JSON.stringify(e,null,2)})`,"适合服务端生成静态 SVG，无需浏览器。"];default:return["SVG",i,"已写入当前尺寸、颜色和描边。静态 SVG 不包含交互动效。"]}}function We(s,a,i){const e=t=>s.querySelector(t),g=e("#iconStudio"),h=e("#iconBrowser"),p=e("#iconTiles"),b=e("#iconPages"),k=e("#iconQuery"),S=e("#iconPreview"),M=e("#iconInspector"),v=e("#iconMobile"),F=e("#iconDock"),A=e("#iconUsage"),P=e("#iconLanguage"),C=[...s.querySelectorAll("[data-icon-group]")],H=matchMedia("(max-width:830px)"),j=matchMedia("(prefers-reduced-motion:reduce)"),Te=matchMedia("(prefers-color-scheme:dark)"),z=new Set;try{for(const t of JSON.parse(localStorage.getItem(Le)||"[]"))Z.has(t)&&z.add(t)}catch{}let x=1,y="all",c=Z.get(a)||T[0],B=0,O;a&&Z.has(a)&&(x=Math.floor(T.indexOf(c)/q)+1);function me(){H.matches||v.close();const t=H.matches?v:e("#iconDesktop");M.parentElement!==t&&t.append(M),F.hidden=!H.matches||!c}me(),H.addEventListener("change",me,{signal:i}),e("#iconExpand").onclick=()=>v.showModal(),e("#iconInstall").onclick=()=>e("#iconGettingStarted").showModal();const Q=()=>{o.motion&&!j.matches&&S.play()};e("#iconReplay").onclick=Q;function he(){const t=z.has(c?.name);for(const n of[e("#iconSave"),e("#iconQuickSave")])n.setAttribute("aria-pressed",t),n.title=t?"取消收藏":"收藏图标",n.setAttribute("aria-label",n.title),n.querySelector("grow-icon").toggleAttribute("filled",t);e("[data-icon-group=saved] small").textContent=z.size}function $(){const t=xe({stroke:o.stroke,corner:o.corner});for(const[r,l]of Object.entries(t))g.style.setProperty(r,l),o.site?document.documentElement.style.setProperty(r,l):document.documentElement.style.removeProperty(r);o.color?g.style.setProperty("--tile-ink",o.color):g.style.removeProperty("--tile-ink"),o.accent?g.style.setProperty("--grow-icon-accent",o.accent):g.style.removeProperty("--grow-icon-accent"),g.toggleAttribute("data-one-ink",!o.duotone||R.get(c?.name)?.paths.length===1),g.style.setProperty("--tile-size",o.size+"px");for(const r of g.querySelectorAll("[data-icon-tile] grow-icon,#iconPreview,[data-dock-info] grow-icon"))r.toggleAttribute("duotone",o.duotone),r!==S&&r.toggleAttribute("animated",o.motion);(!o.motion||j.matches)&&S.stop(),g.toggleAttribute("data-quiet",!o.motion||j.matches),e("#iconReplay").disabled=!o.motion||j.matches;const n=R.get(c?.name)?.motion;e("#iconMotion").textContent=j.matches?"已减少动态":o.motion?Ue[n]||"预览":"静态预览"}j.addEventListener("change",$,{signal:i});function ie(t,n){he();const r=!!c&&R.has(c.name);if(e("#iconDesktop").hidden=!r,F.hidden=!H.matches||!r,!r){v.close(),t&&history.replaceState(null,"","#icons");return}const{name:l,label:u}=c;t&&history.replaceState(null,"","#icons/"+l);for(const m of p.children){const d=m.dataset.iconTile===l;m.setAttribute("aria-pressed",d),m.toggleAttribute("skip-tab",!d)}e("#iconName").textContent=u,e("#iconLabel").textContent=l,e("[data-dock-info] span").textContent=u,e("[data-dock-info] grow-icon").name=l,S.name!==l&&(S.name=l),$(),n&&Q()}function Me(){if(c){z.delete(c.name)||z.add(c.name);try{localStorage.setItem(Le,JSON.stringify([...z]))}catch{}y==="saved"?G():he()}}e("#iconSave").onclick=e("#iconQuickSave").onclick=Me,e("#iconReset").onclick=()=>{Object.assign(o,oe),e("#iconSize").value=o.size,e("#iconStroke").value=o.stroke,e("#iconCorner").value=o.corner,e("#iconTone").checked=o.duotone,e("#iconAnimate").checked=o.motion,e("#iconGlobal").checked=o.site,$(),Q()},e("#iconSize").oninput=t=>{o.size=Number(t.currentTarget.value),g.style.setProperty("--tile-size",o.size+"px")},e("#iconStroke").oninput=t=>{o.stroke=Number(t.currentTarget.value),$()},e("#iconCorner").onchange=t=>{o.corner=t.currentTarget.value,$()},e("#iconTone").onchange=t=>{o.duotone=t.currentTarget.checked,$()},e("#iconAnimate").onchange=t=>{o.motion=t.currentTarget.checked,$(),Q()},e("#iconGlobal").onchange=t=>{o.site=t.currentTarget.checked,$()},e("#iconLabels").onchange=t=>p.toggleAttribute("data-no-label",!t.currentTarget.checked);const fe=t=>{clearTimeout(O),y=t,x=1,k.value="",G()};for(const t of C)t.onclick=()=>{fe(t.dataset.iconGroup),matchMedia("(max-width:1060px)").matches&&t.scrollIntoView({inline:"nearest",block:"nearest"})};const I=e("#iconGroupDialog");e("#iconAllGroups").onclick=()=>{I.querySelector("grow-grid").innerHTML=C.map(t=>{const n=t.dataset.iconGroup;return`<grow-button variant="${y===n?"soft":"ghost"}" data-choose-group="${n}" aria-pressed="${n===y}">${we[n]}<small>${t.querySelector("small").textContent}</small></grow-button>`}).join(""),I.showModal(),I.querySelector("[aria-pressed=true]").focus()},I.onclick=t=>{const n=t.target.closest("[data-choose-group]");n&&(I.close(),C.find(r=>r.dataset.iconGroup===n.dataset.chooseGroup).click())},e("#iconCategories").onkeydown=t=>{const n=C.indexOf(t.target.closest("[data-icon-group]"));if(n<0)return;const r={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[t.key];if(!r&&t.key!=="Home"&&t.key!=="End")return;t.preventDefault();const l=r?(n+r+C.length)%C.length:t.key==="Home"?0:C.length-1;C[l].focus()},e("#iconAll").onclick=()=>fe("all"),k.addEventListener("input",t=>{t.isComposing||(clearTimeout(O),O=setTimeout(()=>{x=1,G()},90))}),k.onkeydown=t=>{t.isComposing||(t.key==="Escape"&&k.value&&(t.preventDefault(),clearTimeout(O),k.value="",x=1,G()),t.key==="ArrowDown"&&(t.preventDefault(),p.firstElementChild?.focus()))},b.onchange=t=>{x=t.detail.page,G(),h.scrollIntoView({block:"start"})};async function G(t=!1){const n=++B,r=k.value.trim().toLowerCase().replaceAll("-"," ").replaceAll("_"," ");k.toggleAttribute("data-value",!!k.value);const l=r.split(/\s+/).filter(Boolean),u=T.filter(d=>(y==="all"||y===d.section||y==="saved"&&z.has(d.name))&&l.every(w=>d.text.includes(w)));if(r){const d=({name:w,label:E})=>w.replaceAll("-"," ")===r||E===r?0:E.startsWith(r)||w.startsWith(r)?1:2;u.sort((w,E)=>d(w)-d(E))}for(const d of C){const w=d.dataset.iconGroup===y;d.setAttribute("aria-pressed",w),d.toggleAttribute("skip-tab",!w)}e("#iconGroup").textContent=r?"搜索结果":we[y],e("#iconCount").textContent=u.length+" 枚",b.total=u.length,b.page=x,x=Math.max(1,b.page),b.hidden=u.length<=q;const m=u.slice((x-1)*q,x*q);e("#iconEmpty").hidden=!!m.length,e("#iconEmpty p").textContent=y==="saved"&&!r?"选中图标后，点击爱心加入收藏。":"没有找到匹配的图标",p.setAttribute("aria-busy","true");try{await Promise.all([...new Set(m.map(d=>d.chunk))].map(Oe))}catch{if(i.aborted||n!==B)return;p.removeAttribute("aria-busy"),p.innerHTML='<grow-button id="iconRetry" variant="secondary">重新加载图标</grow-button>',e("#iconRetry").onclick=()=>G(),c=null,ie(!1,!1);return}i.aborted||n!==B||(p.removeAttribute("aria-busy"),p.innerHTML=m.map(({name:d,label:w})=>`<grow-button data-icon-tile="${d}" variant="ghost" aria-label="${U(w)} ${d}" title="${U(w)} · ${d}"><grow-icon name="${d}"></grow-icon><span>${U(w)}</span></grow-button>`).join(""),m.includes(c)||(c=m[0]),ie(!t,t||!!r))}p.onclick=t=>{const n=t.target.closest("[data-icon-tile]");n&&(c=Z.get(n.dataset.iconTile),ie(!0,!0))},p.onkeydown=t=>{const n=t.target.closest("[data-icon-tile]");if(!n||!["ArrowDown","ArrowUp","ArrowLeft","ArrowRight","Home","End"].includes(t.key))return;const r=getComputedStyle(p).gridTemplateColumns.split(" ").length,l=Array.from(p.children).indexOf(n),u={ArrowDown:l+r,ArrowUp:l-r,ArrowLeft:l-1,ArrowRight:l+1,Home:0,End:p.children.length-1};t.preventDefault(),u[t.key]<0?k.focus():p.children[u[t.key]]?.focus()};function _(){const t=(r,l)=>{const u=getComputedStyle(S).getPropertyValue("--grow-"+r).trim();return/^#[0-9a-f]{6}$/i.test(u)?u:l},n={label:c.label,size:o.size,stroke:o.stroke,corner:o.corner,duotone:o.duotone,color:o.color||t("focus","#006450"),accent:o.accent||t("secondary-active","#1854ca")};return{svg:je(R.get(c.name),n),options:n}}const ae=e("#iconColors"),D=e("#iconPrimary"),L=e("#iconAccent"),W=e("#iconColorPreview grow-icon"),ke=()=>{W.style.color=D.value||"var(--grow-focus)",W.style.setProperty("--grow-icon-accent",L.value||"var(--grow-secondary-active)"),e("#inkApply").disabled=!D.value||!L.hidden&&!L.value};e("#iconPaint").onclick=async()=>{const t=e("#iconPaint");t.loading=!0;try{await import("./pickers.js")}catch{Se("配色面板暂时无法加载",{tone:"error"});return}finally{t.loading=!1}if(i.aborted||!c)return;const{options:n}=_(),r=R.get(c.name).paths.length>1;W.name=c.name,W.toggleAttribute("duotone",r),D.value=n.color,L.value=n.accent,L.hidden=!r,e("#inkHint").textContent=r?"应用颜色后启用双色。文字旁使用时，注意和背景的对比度。":"这枚图标只有主笔。",ke(),ae.showModal()},D.oninput=D.onchange=L.oninput=L.onchange=ke,e("#inkApply").onclick=()=>{o.color=D.value,L.hidden||(o.accent=L.value,o.duotone=e("#iconTone").checked=!0),ae.close(),$()},e("#inkReset").onclick=()=>{o.color=o.accent=null,ae.close(),$()};const ce=e("#iconLanguageMini"),N=e("#iconSaveCode");let V,K=0;function se(){V&&URL.revokeObjectURL(V),V=null}i.addEventListener("abort",se,{once:!0}),A.addEventListener("close",()=>{K++,se()});function ze(t,n){se(),V=URL.createObjectURL(new Blob([n+`
`],{type:t.endsWith(".html")?"text/html;charset=utf-8":"text/plain;charset=utf-8"})),N.setAttribute("href",V),N.setAttribute("download",t),N.hidden=!1,e("#iconFileName").textContent=t}async function X(){if(!c||i.aborted)return;const t=++K,n=P.value,{svg:r,options:l}=_(),u=e("#iconSample"),m="Grow"+c.name.split("-").map(Y=>Y[0].toUpperCase()+Y.slice(1)).join(""),d=n==="swift"||n==="kotlin",w=m+(n==="kotlin"?"Drawable":"Icon")+"."+te[n][1];ce.setAttribute("value",n),e("#iconNpm").hidden=d||n==="svg"||n==="html",A.heading=c.label+" · "+c.name;let E;if(d){u.setAttribute("language",te[n][0]),u.code="",N.hidden=!0,e("#iconFileName").textContent="",e("#iconHint").textContent="正在生成本地绘制代码…";try{const{nativeCode:Y}=await import("./icon-native.js");if(i.aborted||K!==t)return;const $e=Y(n,R.get(c.name),l);E=n==="swift"?["SwiftUI · Canvas",$e,"在视图中使用 "+m+"Icon()。生成静态矢量图形，无需 WebView。"]:["Kotlin · Drawable",$e,"使用 val icon = "+m+"Drawable(imageView.resources) 后调用 imageView.setImageDrawable(icon)。将 imageView.contentDescription 设置为 icon.label。"]}catch{!i.aborted&&K===t&&(e("#iconHint").textContent="无法生成代码，切换到其他格式再试。");return}}else E=Ne(n,c,r,l);const[Ge,ye,Re]=E;u.setAttribute("language",Ge),u.code=ye,u.shadowRoot.querySelector("pre").scrollTop=0,e("#iconHint").textContent=Re,ze(n==="svg"?"grow-"+c.name+".svg":w,ye)}ce.onchange=()=>{P.value=ce.value,X()},P.onchange=X;function ve(t){t&&(P.value=t),X(),A.showModal(),customElements.get("grow-select")||import("./choices.js").catch(()=>A.setAttribute("data-tabs-only",""))}e("#iconCode").onclick=()=>ve();const le=()=>{A.open&&requestAnimationFrame(X)};document.addEventListener("grow-palette-change",le,{signal:i}),document.addEventListener("grow-theme-change",le,{signal:i}),Te.addEventListener("change",le,{signal:i});async function be(t,n,r){try{await navigator.clipboard.writeText(t),i.aborted||(v.open?e("#iconStatus").textContent=n:Se(n,{tone:"success"}))}catch{i.aborted||r()}}e("#iconCopy").onclick=()=>be(_().svg,"已复制 SVG",()=>ve("svg")),e("#iconLink").onclick=()=>{const t=new URL(location.href);t.hash="icons/"+c.name,be(t.href,"已复制图标链接",()=>{N.hidden=!0,e("#iconFileName").textContent="",A.heading="图标链接",e("#iconSample").code=t.href,e("#iconSample").setAttribute("language","URL"),e("#iconHint").textContent="请手动复制链接。",e("#iconNpm").hidden=!0,A.showModal()})},e("#iconDownload").onclick=()=>{const t=URL.createObjectURL(new Blob([_().svg],{type:"image/svg+xml;charset=utf-8"})),n=document.createElement("a");n.download="grow-"+c.name+".svg",n.href=t,n.click(),setTimeout(()=>URL.revokeObjectURL(t),1e4)},v.addEventListener("close",()=>{e("#iconStatus").textContent=""}),i.addEventListener("abort",()=>{clearTimeout(O),B++},{once:!0}),G(!0)}export{We as connect,_e as view};
