import{getTheme as B,resolvedTheme as J,notify as G}from"./grow-ui.js";import{applyPalette as Q,createPalette as X,checkPalette as U,contrastRatio as R,palettePresets as h,paletteKeys as Y,paletteCSS as z,normalizeColor as E}from"./colors.js";import{icon as w,link as I}from"./catalog.js";const O="grow-ui:palette:v1",P={primary:"主色",secondary:"辅助色",neutral:"中性色",success:"成功",warning:"警告",danger:"错误",info:"信息"},y={accent:"主色","on-accent":"主色文字",secondary:"辅助色","on-secondary":"辅助色文字",active:"选中",focus:"焦点","secondary-active":"辅助强调",glow:"光晕",canvas:"页面背景",surface:"卡片背景",soft:"浅层底色",fg:"正文",muted:"次要文字",line:"分隔线",border:"控件边框",success:"成功",warning:"警告",danger:"错误",info:"信息"},Z={neutral:"#627680",success:"#188652",warning:"#b26b00",danger:"#cb2547"},v=t=>h.find(a=>a.id===t),S=()=>({active:h[0].id,profiles:{}});let d=S(),l,M,f,q=!1,m=[];const u=()=>d.profiles[d.active]||{},k=()=>v(d.active);function $(t,a={}){const o={primary:a.primary??t.primary};a.primary||(o.secondary=t.secondary);for(const n of Object.keys(P))a[n]&&(o[n]=a[n]);for(const n of["light","dark"])a[n]&&(o[n]=a[n]);return X(o)}function T(){try{const t=JSON.parse(localStorage.getItem(O));if(!v(t?.active))return S();const a=S();a.active=t.active;for(const o of h){const n=t.profiles?.[o.id];if(!n)continue;const c={};for(const e of Object.keys(P))n[e]&&(c[e]=E(n[e]));for(const e of["light","dark"])for(const r of Y)n[e]?.[r]&&((c[e]??={})[r]=E(n[e][r]));U($(o,c)).length||(a.profiles[o.id]=c)}return a}catch{return S()}}function x(t=!1){if(l=$(k(),u()),Q(l),t)try{localStorage.setItem(O,JSON.stringify({...d,colors:l})),q=!1}catch{q=!0}}function oe(){return d.active===h[0].id&&!Object.keys(u()).length?"":z(l)}const _=()=>[...document.querySelectorAll("[data-theme-editor]")],b=t=>u()[t]??(t==="primary"?k().primary:t==="secondary"||t==="info"?l.light.secondary:Z[t]),ee=()=>k().name+(Object.keys(u()).length?" · 已调整":"");function F(t,a){const o=t.querySelector("[data-palette-alert]");o.textContent=a,o.hidden=!a}function A(t,a,o,n){const c=t.profiles[t.active],e=$(v(t.active),c),r=U(e)[0];if(r){F(a,`${r.mode==="dark"?"深":"浅"}色下，${y[r.foreground]}与${y[r.background]}对比度为 ${r.ratio.toFixed(2)}∶1，至少需要 ${r.minimum}∶1。已保留上次有效配色。`),n?.setAttribute("data-invalid","");return}(!f||o!==f.batch||Date.now()-f.time>800||!o)&&(m.push(d),m.length>30&&m.shift()),f={batch:o,time:Date.now()},d=t,x(!0),g(n)}function L(t,a,o,n){const c=structuredClone(d),e=c.profiles[d.active]??={};if(a==="role"){const[r,s]=t.dataset.editing.split(".");o?(e[r]??={})[s]=o:e[r]&&(delete e[r][s],Object.keys(e[r]).length||delete e[r]),a=r+"."+s}else{o?e[a]=o:delete e[a];for(const r of["light","dark"]){if(!e[r])continue;const s=a==="primary"?"accent":a;delete e[r][s],(a==="primary"||a==="secondary")&&delete e[r]["on-"+s],Object.keys(e[r]).length||delete e[r]}}A(c,t,a,n)}function j(t,a=P[t]){return`<grow-color-picker data-color-key="${t}" presets="[]" label="${a}" value="#ffffff" required></grow-color-picker>`}function N(t,a,o,n){return`<grow-segmented data-${t} label="${a}" value="${n}">${o.map(([c,e])=>`<grow-option value="${c}">${e}</grow-option>`).join("")}</grow-segmented>`}function D(t){return`<grow-stack gap="18" data-theme-editor="${t?"quick":"full"}">
  <grow-stack row spread>
   <h2>${t?"外观与配色":"主题设置"}</h2>
   ${t?`<grow-button data-dismiss shape="circle" size="sm" variant="ghost" aria-label="关闭配色面板">${w("close",17)}</grow-button>`:'<grow-badge dot tone="accent" data-active-palette></grow-badge>'}
  </grow-stack>
  ${N("appearance","明暗外观",[["system","跟随系统"],["light","浅色"],["dark","深色"]],B())}
  <grow-stack gap="10">
    <h3>预设主题</h3>
    <grow-grid columns="3" gap="8" role="group" aria-label="预设主题" data-color-choices>
    ${h.map(a=>`<grow-button data-preset="${a.id}" variant="ghost" aria-pressed="false">
      <span data-duo aria-hidden="true"></span><span>${a.name}</span></grow-button>`).join("")}
    </grow-grid>
  </grow-stack>
  <grow-stack gap="10" data-brand-fields>
   <grow-stack row spread wrap gap="8">
    <h3>品牌色</h3>
    <grow-switch data-auto-color checked>自动搭配</grow-switch>
   </grow-stack>
   <grow-grid columns="2" gap="10">${j("primary")}${j("secondary")}</grow-grid>
   <grow-button variant="soft" data-generate block>${w("spark",16,"duotone animated")} 从主色生成整套配色</grow-button>
  </grow-stack>
  ${t?"":`<grow-stack gap="10">
    <grow-button variant="link" data-advanced aria-expanded="false">更多颜色 ${w("down",15)}</grow-button>
    <grow-grid columns="2" gap="10" data-extra-colors hidden>
      ${["neutral","success","warning","danger","info"].map(a=>j(a)).join("")}
    </grow-grid>
  </grow-stack>`}
  <p data-palette-alert role="status" hidden></p>
  <grow-stack row spread wrap gap="8" data-palette-foot>
    <grow-stack row gap="4">
      <grow-button data-undo variant="ghost" size="sm">撤销</grow-button>
      <grow-button data-reset-preset variant="ghost" size="sm">重置当前</grow-button>
    </grow-stack>
    ${t?I("themes","全部变量 "+w("arrow",15),"data-more-colors"):"<small data-persistence></small>"}
  </grow-stack>
 </grow-stack>`}function K(t){const a=t==="dark";return`<grow-card data-preview-palette data-grow-theme="${t}" pad="20">
  <grow-stack gap="16">
    <grow-stack row spread>
      <grow-stack row gap="7">${w(a?"moon":"sun",18,"duotone")}<b>${a?"深色":"浅色"}预览</b></grow-stack>
      <grow-badge tone="secondary" dot>专注计划</grow-badge>
    </grow-stack>
    <grow-stack center gap="6" data-minute-panel>
      <grow-stack row center gap="6"><strong data-minutes>25</strong><span>分钟</span></grow-stack>
      <small>单次专注时长</small>
    </grow-stack>
    <grow-slider value="25" min="5" max="90" step="5" aria-label="${a?"深色":"浅色"}预览的专注时长"></grow-slider>
    <grow-switch checked data-notice>结束时提醒</grow-switch>
    <grow-grid columns="2" gap="9">
      <grow-button data-min-decrease variant="accent-secondary">减少 5 分钟</grow-button>
      <grow-button data-min-add>增加 5 分钟</grow-button>
    </grow-grid>
  </grow-stack>
 </grow-card>`}async function ne(){return await import("./pickers.js"),`<section data-page id="themes">
  <grow-stack row spread wrap gap="10" data-theme-title>
    <h1>主题配色</h1>
    ${I("colors","在项目中使用 "+w("arrow",15))}
  </grow-stack>
  <div data-theme-layout>
    <grow-card data-theme-left pad="22">${D(!1)}</grow-card>
    <grow-stack gap="24" data-theme-main>
      <grow-grid columns="2" gap="16" data-theme-pair>${K("light")}${K("dark")}</grow-grid>
      <grow-card id="variables" pad="22">
        <grow-stack gap="16">
          <grow-stack row spread wrap gap="8">
            <h2>颜色变量</h2>
            ${N("tone-select","要调整的色板",[["light","浅色"],["dark","深色"]],J())}
          </grow-stack>
          <div data-color-swatches role="group" aria-label="选择微调变量">
            ${Object.entries(y).map(([t,a])=>`<grow-button data-role="${t}" title="${a}" aria-label="${a}" variant="ghost"><span aria-hidden="true"></span></grow-button>`).join("")}
          </div>
          <grow-stack row spread wrap gap="14" data-current-color>
             <grow-stack gap="3"><b data-role-name></b><code data-var-name></code></grow-stack>
             <grow-stack row gap="5" wrap>${j("role","变量值")}
              <grow-button size="sm" data-inherit variant="ghost">恢复自动</grow-button>
             </grow-stack>
          </grow-stack>
          <p role="status" data-fine-alert hidden></p>
          <grow-stack row wrap gap="12" data-contrast><span>主按钮对比度 <b data-primary-check></b></span><span>正文对比度 <b data-body-check></b></span></grow-stack>
        </grow-stack>
      </grow-card>
      <grow-stack gap="12">
        <grow-stack row spread wrap gap="10" data-export-header>
           <h2>导出主题</h2>
           ${N("format","主题格式",[["css","CSS"],["js","JS"],["json","JSON"]],"css")}
        </grow-stack>
        <grow-code data-palette-code language="CSS"></grow-code>
        <grow-stack row wrap spread gap="12" data-export-footer>
          <span>同时包含浅色与深色</span>
          <grow-button data-download size="sm" variant="secondary" download>${w("download",15)} 下载文件</grow-button>
        </grow-stack>
      </grow-stack>
    </grow-stack>
  </div>
 </section>`}function H(t){if(!t)return;const a=t.querySelector("[data-format]").value,o=a==="css"?z(l):a==="json"?JSON.stringify(l,null,2):`import { applyPalette } from 'grow-ui/colors'

applyPalette(`+JSON.stringify({primary:k().primary,...u().primary?{}:{secondary:k().secondary},...u()},null,2)+")",n=t.querySelector("[data-palette-code]");n.setAttribute("language",a.toUpperCase()),n.code=o;const c=t.querySelector("[data-download]");c.hrefBlob&&URL.revokeObjectURL(c.hrefBlob);const e={js:"text/javascript",css:"text/css",json:"application/json"};c.hrefBlob=URL.createObjectURL(new Blob([o+`
`],{type:e[a]+";charset=utf-8"})),c.setAttribute("href",c.hrefBlob),c.setAttribute("download","grow-"+d.active+"."+a)}function C(t,a){if(!t)return;const o=t.querySelector("[data-theme-editor]"),n=t.querySelector("[data-tone-select]").value,c=o.dataset.editing?.split(".")[1]||"accent";o.dataset.editing=n+"."+c;const e=l[n];t.querySelector("[data-role-name]").textContent=y[c],t.querySelector("[data-var-name]").textContent="--grow-"+c,t.querySelectorAll("[data-role]").forEach(s=>{const i=s.dataset.role;s.setAttribute("aria-pressed",String(i===c)),s.style.setProperty("--swatch",e[i]),s.title=y[i]+" · "+e[i].toUpperCase()});const r=t.querySelector("[data-color-key=role]");r!==a&&(r.value=e[c],r.removeAttribute("data-invalid")),t.querySelector("[data-inherit]").disabled=!u()[n]?.[c],t.querySelector("[data-primary-check]").textContent=R(e.accent,e["on-accent"]).toFixed(2)+"∶1",t.querySelector("[data-body-check]").textContent=R(e.canvas,e.fg).toFixed(2)+"∶1",t.querySelector("[data-fine-alert]").hidden=!0}function g(t){for(const o of _()){F(o,q?"浏览器未允许保存，仅在本页生效。":""),o.querySelector("[data-appearance]").value=B();const n=o.querySelector("[data-active-palette]");n&&(n.textContent=ee());for(const e of o.querySelectorAll("[data-preset]")){const r=e.dataset.preset,s=v(r),i=d.profiles[r]||{},p=$(s,i)[J()];e.style.setProperty("--a",p.accent),e.style.setProperty("--b",p.secondary),e.toggleAttribute("data-edited",Object.keys(i).length>0),e.setAttribute("aria-pressed",String(d.active===r))}o.querySelector("[data-auto-color]").checked=!u().secondary;for(const e of o.querySelectorAll("[data-color-key]"))e.removeAttribute("data-invalid"),e!==t&&(e.value=b(e.dataset.colorKey));o.querySelector("[data-undo]").disabled=!m.length,o.querySelector("[data-reset-preset]").disabled=!Object.keys(u()).length;const c=o.querySelector("[data-persistence]");c&&(c.textContent=q?"仅本页有效":"自动保存到本机")}const a=document.getElementById("themes");a&&(C(a,t),H(a))}function V(t){const a=e=>t.querySelector(e);a("[data-appearance]").onchange=e=>M(e.target.value,e);for(const e of t.querySelectorAll("[data-preset]"))e.onclick=()=>{d.active!==e.dataset.preset?A({...d,active:e.dataset.preset},t):g()};function o(e){const r=e.dataset.colorKey,s=()=>{if(e.value){const p=E(e.value),W=r==="role"?l[t.dataset.editing.split(".")[0]][t.dataset.editing.split(".")[1]]:b(r);p!==W&&L(t,r,p,e)}const i=document.querySelector("[data-fine-alert]");r==="role"&&i&&(i.hidden=!e.hasAttribute("data-invalid"),i.textContent=i.hidden?"":a("[data-palette-alert]").textContent)};e.addEventListener("input",s),e.addEventListener("change",s),e.addEventListener("focusout",()=>queueMicrotask(()=>{!e.isConnected||e.matches(":focus-within")||((e.hasAttribute("data-invalid")||!e.value)&&(r==="role"?C(t.closest("#themes")):e.value=b(r),e.removeAttribute("data-invalid")),f=null)}))}for(const e of t.querySelectorAll("[data-color-key]"))o(e);const n=t.closest("#themes")?.querySelector("[data-color-key=role]");n&&o(n),a("[data-auto-color]").onchange=e=>L(t,"secondary",e.target.checked?null:b("secondary")),a("[data-generate]").onclick=()=>{const e=structuredClone(d);e.profiles[d.active]={primary:b("primary")},JSON.stringify(e)!==JSON.stringify(d)&&A(e,t),G("已根据主色生成浅色和深色配色",{tone:"success"})},a("[data-undo]").onclick=()=>{m.length&&(f=null,d=m.pop(),x(!0),g())},a("[data-reset-preset]").onclick=()=>{const e=structuredClone(d);delete e.profiles[d.active],A(e,t)};const c=a("[data-advanced]");c&&(c.onclick=()=>{const e=a("[data-extra-colors]");e.hidden=!e.hidden,c.setAttribute("aria-expanded",String(!e.hidden))})}function ce(t,a){const o=t.querySelector("[data-theme-editor]");V(o);const n=t.querySelector("#themes"),c=r=>n.querySelector(r);c("[data-tone-select]").onchange=()=>C(n),c("[data-inherit]").onclick=()=>L(o,"role",null),c("[data-format]").onchange=()=>H(n);for(const r of n.querySelectorAll("[data-role]"))r.onclick=()=>{o.dataset.editing=c("[data-tone-select]").value+"."+r.dataset.role,C(n)};const e=r=>{for(const s of n.querySelectorAll("[data-preview-palette]"))s.querySelector("grow-slider").valueAsNumber=r,s.querySelector("[data-minutes]").textContent=r,s.querySelector("[data-min-add]").disabled=r>=90,s.querySelector("[data-min-decrease]").disabled=r<=5};n.querySelectorAll("[data-preview-palette]").forEach(r=>{const s=r.querySelector("grow-slider");s.oninput=()=>e(s.valueAsNumber),r.querySelector("[data-min-decrease]").onclick=()=>e(Math.max(5,s.valueAsNumber-5)),r.querySelector("[data-min-add]").onclick=()=>e(Math.min(90,s.valueAsNumber+5)),r.querySelector("[data-notice]").onchange=i=>n.querySelectorAll("[data-notice]").forEach(p=>{p.checked=i.target.checked})}),e(25),g(),a.addEventListener("abort",()=>{const r=c("[data-download]")?.hrefBlob;r&&URL.revokeObjectURL(r)},{once:!0})}function se(t){M=t,d=T(),x(),document.getElementById("grow-initial-colors")?.remove();const a=document.getElementById("colorsPanel"),o=document.getElementById("paletteToggle");let n=0;function c(r){n++,o.setAttribute("aria-expanded","false"),!a.hidden&&(a.hidden=!0,a.replaceChildren(),r&&o.focus({preventScroll:!0}))}o.onclick=async()=>{if(!a.hidden||o.getAttribute("aria-expanded")==="true")return c(!0);const r=++n;o.setAttribute("aria-expanded","true");try{await import("./pickers.js")}catch{n===r&&(c(!0),location.hash="themes");return}if(n!==r)return;a.innerHTML=D(!0),a.hidden=!1;const s=a.querySelector("[data-theme-editor]");V(s),g(),a.querySelector("[data-dismiss]").onclick=()=>c(!0),a.querySelector("[data-more-colors]").onclick=()=>c(!1),a.querySelector("[data-dismiss]").focus({preventScroll:!0})};const e=r=>{!r.composedPath().includes(o)&&!r.composedPath().includes(a)&&c(!1)};document.addEventListener("pointerdown",e,!0),document.addEventListener("focusin",e,!0),document.addEventListener("keydown",r=>{r.key==="Escape"&&!a.hidden&&!r.defaultPrevented&&(r.preventDefault(),c(!0))}),window.addEventListener("hashchange",()=>c(!1)),window.addEventListener("grow-theme-change",()=>g()),matchMedia("(prefers-color-scheme:dark)").addEventListener("change",()=>g()),window.addEventListener("storage",r=>{(r.key===O||r.key===null)&&(d=T(),m=[],f=null,x(),g())})}export{ce as connectEditor,ne as editorPage,se as setupPalettes,oe as sitePaletteCSS};
