import{icon as h}from"./catalog.js";import{resolvedTheme as M,notify as z}from"./grow-ui.js";import{palettePresets as J}from"./colors.js";import{motionValue as V}from"./motion/value.js";import{studioDefaults as I,studioRanges as U,studioMotion as W,parseStudioScheme as Z,validateStudioScheme as Y,applyStudioScheme as _,readStudioScheme as Q,saveStudioScheme as tt,studioCSS as et}from"./studio-scheme.js";const $={aurora:{tab:"极光",name:"峡湾追光",place:"挪威 · 特罗姆瑟",duration:"4 天 3 晚",price:2860},tide:{tab:"海岸",name:"大西洋逐浪",place:"葡萄牙 · 阿尔加维",duration:"3 天 2 晚",price:1920},dune:{tab:"沙丘",name:"落日沙海",place:"摩洛哥 · 撒哈拉",duration:"5 天 4 晚",price:3400}},G={explore:["compass","发现"],saved:["heart","收藏"],plan:["calendar","行程"]},K=["primary","secondary","font","iconCorner",...Object.keys(U)],ot=["stroke","cap","join"];let R;function rt(){return R||(R=new Promise((t,o)=>{const i=document.createElement("link");i.rel="stylesheet",i.href=new URL("./studio.css",import.meta.url).href,i.onload=t,i.onerror=()=>{R=void 0,i.remove(),o(Error("Grow Studio CSS"))},document.head.append(i)})),R}const T=(t,o)=>t===o||!!(t&&o&&K.every(i=>t[i]===o[i])),q=(t,o,i)=>`<grow-button id="${t}" aria-label="${i}" title="${i}" size="sm" variant="ghost" shape="square">${h(o,18)}</grow-button>`;function O(t,o,i,s,m=""){return`<grow-segmented id="${t}" ${m} label="${o}" value="${s}">
    ${Object.entries(i).map(([x,f])=>`<grow-option value="${x}">${f}</grow-option>`).join("")}
  </grow-segmented>`}function F(t,o){const[i,s,m,x]=U[t];return`<grow-slider data-studio-key="${t}" label="${o||x}" value="${I[t]}" min="${i}" max="${s}" step="${m}"></grow-slider>`}function it(){return`<div id="studioTop">
    <grow-stack row gap="12" data-studio-title>
      <h1>Grow Studio</h1>
      <span id="studioDirty" role="status">未保存</span>
    </grow-stack>
    <grow-stack row gap="3" data-studio-history>
      ${q("studioUndo","undo","撤销")}
      ${q("studioRedo","redo","重做")}
      ${q("studioReset","replay","恢复默认方案")}
    </grow-stack>
    ${O("studioPane","工作区",{preview:"预览",edit:"编辑"},"preview")}
    <grow-stack row gap="9" data-studio-actions>
      <grow-button id="studioImport" size="sm" variant="ghost" aria-label="导入 JSON" title="导入 JSON">${h("upload",17)}<span>导入</span></grow-button>
      <grow-button id="studioSave" size="sm" variant="secondary" aria-label="保存方案" title="保存在本机">${h("bookmark",17)}<span>保存方案</span></grow-button>
      <grow-button id="studioExport" size="sm" aria-label="导出方案">${h("download",17)}<span>导出</span></grow-button>
    </grow-stack>
  </div>`}function at(){return`<div id="studioFoundation" data-studio-panel>
    <div data-studio-group>
      <grow-stack row spread><h2>主题色</h2><span id="studioPaletteName"></span></grow-stack>
      <grow-grid columns="3" gap="7" role="group" aria-label="主题预设" id="studioPresets">
        ${J.map(t=>`<grow-button data-studio-palette="${t.id}" variant="ghost" aria-pressed="false">
          <span data-studio-swatch style="--a:${t.primary};--b:${t.secondary}" aria-hidden="true"></span>${t.name}
        </grow-button>`).join("")}
      </grow-grid>
      <grow-grid columns="2" gap="9" id="studioColors">
        <grow-color-picker data-studio-key="primary" label="主色" presets="[]" required></grow-color-picker>
        <grow-color-picker data-studio-key="secondary" label="辅助色" presets="[]" required></grow-color-picker>
      </grow-grid>
      <p id="studioColorError" role="alert" hidden></p>
    </div>
    <div data-studio-group>
      <h2>字体</h2>
      ${O("studioFont","字体",Object.fromEntries([["sans","简洁"],["rounded","圆润"],["serif","衬线"]].map(([t,o])=>[t,`<span lang="en" aria-hidden="true">Aa</span>${o}`])),"sans",'data-studio-key="font"')}
    </div>
    <div data-studio-group>
      <h2>布局</h2>
      ${F("radius")}
      ${F("spacing")}
    </div>
  </div>`}function st(){return`<div id="studioDetails" data-studio-panel>
    <div data-studio-group>
      <h2>图标</h2>
      <grow-stack row spread id="studioIconSample" aria-hidden="true">
        ${["home","compass","heart","pin","spark"].map(t=>h(t,24)).join("")}
      </grow-stack>
      ${F("iconStroke","线条粗细")}
      <grow-stack gap="8">
        <span>边角</span>
        ${O("studioCorner","图标边角",{round:"圆角",bevel:"切角",sharp:"直角"},"round",'data-studio-key="iconCorner"')}
      </grow-stack>
    </div>
    <div data-studio-group>
      <grow-stack row spread gap="8">
        <h2>动效</h2>
        <grow-button id="studioPlay" variant="ghost" size="sm">${h("play",14)}试一试</grow-button>
      </grow-stack>
      <figure id="studioCurve">
        <svg role="img" aria-label="弹簧响应曲线" viewBox="0 0 248 74">
          <defs>
            <linearGradient id="studioCurveFill" x1="0" y1="0" x2="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path id="studioGoal" d="M6 20H242" fill="none" stroke="var(--grow-border)" stroke-dasharray="3.5 4" opacity=".7"/>
          <path id="studioShade" fill="url(#studioCurveFill)"/>
          <path id="studioTrace" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>
          <circle id="studioDot" r="4.25" stroke="var(--grow-surface)" stroke-width="1.5" fill="currentColor"/>
        </svg>
        <figcaption id="studioTiming"></figcaption>
      </figure>
      ${F("elasticity")}
      ${F("intensity")}
    </div>
    <grow-stack row spread wrap gap="8" id="studioLocal">
      <span>本机方案</span>
      <grow-button id="studioRestore" variant="link" size="sm">恢复已保存</grow-button>
    </grow-stack>
  </div>`}function nt(){const t=Object.entries(G).map(([o,[i,s]])=>`
    <grow-button variant="ghost" data-trip-page="${o}" aria-pressed="${o==="explore"}">
      ${h(i,21)}<span>${s}</span>
    </grow-button>`).join("");return`<section id="studioStage" aria-label="手机预览">
    <grow-stack row spread gap="8" id="studioPreviewBar">
      <span data-studio-live>实时预览</span>
      ${O("studioTheme","预览外观",{light:h("sun",16)+" 浅色",dark:h("moon",16)+" 深色"},M())}
    </grow-stack>
    <div id="studioDevice">
      <section id="studioScreen" data-grow-theme="${M()}" aria-label="漫游旅行应用">
        <div id="studioStatus" aria-hidden="true"><b>9:41</b><i></i><span>${h("wifi",14)}${h("battery",18)}</span></div>
        <grow-stack row spread id="tripTop">
          <grow-stack row gap="8">
            <span data-trip-logo>${h("compass",22)}</span>
            <strong id="tripHeading">漫游</strong><span lang="en">Roam</span>
          </grow-stack>
          ${q("tripNext","shuffle","换一条路线")}
        </grow-stack>
        <div id="tripExplore">
          ${O("tripSelect","目的地",Object.fromEntries(Object.entries($).map(([o,i])=>[o,i.tab])),"aurora")}
          <div id="tripHero">
            <img src="./assets/aurora.webp" id="tripArt" alt="" width="960" height="600" draggable="false"/>
            <grow-button id="tripLike" shape="circle" variant="ghost" aria-pressed="false" aria-label="收藏路线">${h("heart",21)}</grow-button>
            <div id="tripCaption">
              <h2 id="tripName"></h2>
              <span>${h("pin",14)}<span id="tripPlace"></span></span>
            </div>
          </div>
          <grow-card id="tripInfo">
            <grow-stack row spread gap="5">
              <grow-stack row data-trip-date>
                <span>${h("calendar",19)}</span>
                <div><b id="tripLength"></b><p id="tripDay"></p></div>
              </grow-stack>
              <grow-switch id="tripWeekend" label="周末" aria-label="周末出发"></grow-switch>
            </grow-stack>
          </grow-card>
          <grow-stack row spread gap="6" id="tripPurchase">
            <div><small>人均预算</small><strong><span>¥</span><span id="tripPrice"></span></strong></div>
            <grow-button id="tripPlan" aria-pressed="false">${h("plus",17)}<span>加入行程</span></grow-button>
          </grow-stack>
        </div>
        <div id="tripList" hidden></div>
        <grow-grid columns="3" gap="3" role="group" aria-label="旅行导航" id="tripNav">${t}</grow-grid>
        <span id="tripStatus" role="status" data-sr></span>
      </section>
    </div>
  </section>`}function dt(){return`<grow-dialog id="studioImportDialog" heading="导入方案">
    <grow-stack gap="14">
      <grow-file-picker id="studioFile" label="选择 JSON 文件" accept=".json,application/json"></grow-file-picker>
      <grow-textarea id="studioText" rows="7" label="或粘贴方案 JSON" placeholder="在此粘贴从 Grow Studio 导出的 JSON"></grow-textarea>
      <p id="studioImportNote">在本机校验，不上传文件。导入后仍可撤销。</p>
      <p id="studioImportError" role="alert" hidden></p>
    </grow-stack>
    <grow-button slot="footer" id="studioCancelImport" variant="secondary">取消</grow-button>
    <grow-button slot="footer" id="studioApplyImport">应用方案</grow-button>
  </grow-dialog>
  <grow-dialog id="studioExportDialog" heading="导出方案">
    <grow-stack gap="14">
      ${O("studioFormat","导出格式",{css:"CSS",json:"JSON"},"css")}
      <p id="studioExportNote"></p>
      <grow-code id="studioCode" language="CSS"></grow-code>
    </grow-stack>
    <grow-button slot="footer" variant="secondary" id="studioCloseExport">关闭</grow-button>
    <grow-button slot="footer" id="studioDownload">${h("download",17)}<span>下载 CSS</span></grow-button>
  </grow-dialog>`}async function ct(){return await Promise.all([rt(),import("./symbols.js"),import("./pickers.js"),import("./icons/register/undo.js"),import("./icons/register/redo.js"),import("./icons/register/upload.js"),import("./icons/register/battery.js"),import("./icons/register/wifi.js"),import("./icons/register/shuffle.js")]),`<section id="studio" data-pane="preview">
    ${it()}
    <div id="studioWorkspace">${at()}${nt()}${st()}</div>
    <grow-stack row spread wrap gap="10" id="studioLinks">
      <grow-button href="#studio-guide" variant="link">查看操作指南 ${h("arrow",15)}</grow-button>
      <grow-button href="#blocks" variant="link">在模板中使用已存方案 ${h("arrow",15)}</grow-button>
    </grow-stack>
    ${dt()}
  </section>`}var yt=ct;function ut({$:t,on:o,signal:i,getMotion:s,media:m}){const x=new Set(["tide"]),f=new Set,S=new Set,E=Object.keys($),v=new Intl.NumberFormat("zh-CN",{maximumFractionDigits:0}),l=new Map;let a="aurora",n="explore";const c=V($[a].price,r=>{t("tripPrice").textContent=v.format(r)},{signal:i});function g(r=t("tripArt")){const{amount:p,tuning:N}=s();if(!p||m.matches)return;l.has(r)||l.set(r,V(0,w=>r.style.setProperty("--studio-kick",w),{signal:i}));const e=l.get(r),d=Math.sqrt(N.stiffness);e.to(0,{...N,velocity:Math.min(d*1.35,Math.max(0,e.velocity)+d)})}function C(){for(const r of l.values())r.finish();c.finish()}const u=r=>$[r].price+(S.has(r)?220:0),y=r=>S.has(r)?"周六出发":"周三出发",b=r=>{t("tripDay").textContent=y(a),r?c.set(u(a)):c.tween(u(a),{duration:Math.round(240*s().amount)})};function L(){const r=x.has(a),p=f.has(a);t("tripLike").setAttribute("aria-pressed",String(r)),t("tripLike").querySelector("grow-icon").toggleAttribute("filled",r),t("tripPlan").setAttribute("aria-pressed",String(p)),t("tripPlan").querySelector("span").textContent=p?"已加入":"加入行程",t("tripPlan").querySelector("grow-icon").name=p?"check":"plus",t("tripPlan").title=p?"再次点击移出行程":"加入行程"}function j(r=!1){const p=$[a];t("tripArt").src="./assets/"+a+".webp",t("tripName").textContent=p.name,t("tripPlace").textContent=p.place,t("tripLength").textContent=p.duration,t("tripWeekend").checked=S.has(a),t("tripSelect").value=a,L(),b(r),r||g()}function A(r){n=r;for(const e of t("tripNav").querySelectorAll("[data-trip-page]"))e.setAttribute("aria-pressed",String(e.dataset.tripPage===r));const p=n==="explore";if(t("tripExplore").hidden=!p,t("tripList").hidden=p,t("tripNext").hidden=!p,t("tripHeading").textContent=p?"漫游":G[n][1],p){j();return}const N=[...n==="saved"?x:f];t("tripList").innerHTML=N.length?N.map(e=>{const d=$[e];return`<grow-button variant="ghost" data-trip-entry="${e}">
        <img src="./assets/${e}.webp" alt="" width="64" height="58"/>
        <span><b>${d.name}</b><small>${d.duration} · ${y(e)}</small></span>${h("chevron",16)}
      </grow-button>`}).join(""):`<grow-stack center data-trip-empty>
        ${h(G[r][0],30,"duotone")}
        <p>${r==="saved"?"还没有收藏路线":"还没有安排出行"}</p>
        <grow-button size="sm" variant="secondary" data-return-trips>去发现</grow-button>
      </grow-stack>`,g(t("tripList"))}o("tripNav","click",r=>{const p=r.target.closest("[data-trip-page]");p&&A(p.dataset.tripPage)}),o("tripList","click",r=>{const p=r.target.closest("[data-trip-entry],[data-return-trips]");p&&(a=p.dataset.tripEntry||a,A("explore"),t("tripSelect").focus({preventScroll:!0}))}),o("tripSelect","change",()=>{a=t("tripSelect").value,j()}),o("tripNext","click",()=>{a=E[(E.indexOf(a)+1)%E.length],j(),t("tripStatus").textContent=$[a].name});function D(r){return r.has(a)?r.delete(a):r.add(a),L(),r.has(a)}return o("tripLike","click",()=>{const r=D(x);t("tripStatus").textContent=(r?"已收藏":"已取消收藏")+$[a].name,g(t("tripLike"))}),o("tripPlan","click",()=>{const r=D(f);t("tripStatus").textContent=$[a].name+(r?"已加入行程":"已移出行程"),g(t("tripPlan"))}),o("tripWeekend","change",()=>{D(S),b(),t("tripStatus").textContent=y(a)+"，人均预算 "+u(a)+" 元"}),j(!0),{stop:C,play:()=>g(t(n==="explore"?"tripArt":"tripList"))}}function pt({$:t,media:o,signal:i,getMotion:s,preview:m}){const x=t("studioDot");let f=0;const S=c=>6+236*c,E=c=>68-48*c;function v(c,g){x.setAttribute("cx",S(c)),x.setAttribute("cy",E(g))}function l(){cancelAnimationFrame(f),f=0,v(1,1)}function a(){l();const{points:c,duration:g}=s(),C=c.map((y,b)=>(b?"L":"M")+S(b/(c.length-1)).toFixed(2)+" "+E(y).toFixed(2)).join("");t("studioTrace").setAttribute("d",C),t("studioShade").setAttribute("d",C+"V68H6Z");const u=o.matches?"已开启减少动态":g?g+" ms · 过冲 "+((Math.max(...c)-1)*100).toFixed(1)+"%":"即时切换";t("studioTiming").textContent=u,t("studioPlay").disabled=!g||o.matches,(o.matches||!g)&&m.stop()}function n(){l();const{curve:c,duration:g}=s();if(o.matches||!g||document.hidden)return;m.play();const C=performance.now();function u(y){const b=Math.max(0,y-C);if(b>=g||document.hidden||o.matches)return l();v(b/g,c.at(b).value),f=requestAnimationFrame(u)}u(C)}return i.addEventListener("abort",l,{once:!0}),document.addEventListener("visibilitychange",()=>{document.hidden&&l()},{signal:i}),o.addEventListener("change",a,{signal:i}),{update:a,play:n}}function lt({$:t,on:o,signal:i,getCurrent:s,apply:m}){const x=t("studioFile"),f=t("studioText"),S=t("studioImportDialog"),E=t("studioExportDialog"),v=t("studioApplyImport");let l=0,a,n;function c(u=""){t("studioImportError").hidden=!u,t("studioImportError").textContent=u}o("studioImport","click",async()=>{const u=t("studioImport");if(!(S.open||u.loading)){u.loading=!0;try{if((!customElements.get("grow-file-picker")||!customElements.get("grow-textarea"))&&await import("./forms.js"),i.aborted)return;x.clear(),f.value="",n=void 0,v.disabled=!1,c(),S.showModal()}catch{i.aborted||z("暂时无法打开导入工具，请稍后再试。",{tone:"error"})}finally{u.loading=!1}}}),o("studioCancelImport","click",()=>S.close()),o("studioImportDialog","close",()=>{l++}),o("studioText","input",()=>{l++,n=void 0,v.disabled=!1,c()}),o("studioFile","change",async()=>{const u=++l,y=x.files[0];if(v.disabled=!1,c(),n===f.value&&(f.value=""),n=void 0,!!y){if(v.disabled=!0,y.size>16384)return c("仅支持 16 KB 以内的方案文件。");if(!y.name.toLowerCase().endsWith(".json")&&y.type!=="application/json")return c("请选择 JSON 文件。");try{const b=await y.text();if(i.aborted||u!==l||!S.open)return;f.value=n=b,Z(b),v.disabled=!1}catch(b){u===l&&!i.aborted&&c(b instanceof Error?b.message:"文件读取失败。")}}}),o("studioApplyImport","click",()=>{try{m(Z(f.value)),S.close()}catch(u){c(u.message),f.focus({preventScroll:!0})}});function g(){a&&URL.revokeObjectURL(a),a=void 0}function C(){g();const u=t("studioFormat").value!=="json",y=u?"CSS":"JSON",b=u?et(s()).trimEnd():JSON.stringify(s(),null,2);t("studioCode").setAttribute("language",y),t("studioCode").code=b,t("studioExportNote").textContent=u?"加载 grow-ui 的 tokens.css 后，给应用容器添加 data-grow-studio。":"包含全部设计参数，可在 Grow Studio 导入并继续编辑。",a=URL.createObjectURL(new Blob([b],{type:u?"text/css;charset=utf-8":"application/json;charset=utf-8"}));const L=t("studioDownload");L.setAttribute("href",a),L.setAttribute("download","grow-studio."+y.toLowerCase()),L.querySelector("span").textContent="下载 "+y}o("studioExport","click",()=>{C(),E.showModal()}),o("studioFormat","change",C),o("studioCloseExport","click",()=>E.close()),o("studioExportDialog","close",g),i.addEventListener("abort",g,{once:!0})}function bt(t,o){const i=t.querySelector("#studio");if(o.aborted||!i)return;const s=e=>i.querySelector("#"+e),m=(e,d,w)=>s(e).addEventListener(d,w,{signal:o}),x=matchMedia("(prefers-reduced-motion: reduce)"),f=s("studioScreen"),S=s("studioStage"),E=Object.fromEntries(K.map(e=>[e,i.querySelector('[data-studio-key="'+e+'"]')])),v=[],l=[];let a=Q(),n=a??I,c="",g=0,C,u=W(n);const y={$:s,on:m,media:x,signal:o,getMotion:()=>u},b=ut(y),L=pt({...y,preview:b});function j(){const e=T(n,a),d=e?"已保存":!a&&T(n,I)?"默认方案":"未保存";s("studioDirty").textContent!==d&&(s("studioDirty").textContent=d),s("studioDirty").toggleAttribute("data-clean",e),s("studioDirty").title=s("studioDirty").textContent,s("studioSave").disabled=e,s("studioUndo").disabled=!v.length,s("studioRedo").disabled=!l.length,s("studioReset").disabled=T(n,I),s("studioRestore").disabled=e||!a}const A=e=>{s("studioColorError").textContent=e,s("studioColorError").hidden=!e};function D(){const e=f.style.getPropertyValue("--grow-"+M()+"-active");i.style.setProperty("--studio-ink",e)}function r(e){const d=_(f,n);C?.(),C=d,u=W(n),D(),S.style.setProperty("--studio-halo",n.primary),S.style.setProperty("--studio-secondary",n.secondary);for(const k of ot){const P="--grow-icon-"+k;s("studioIconSample").style.setProperty(P,f.style.getPropertyValue(P))}for(const k of K){const P=E[k];P!==e&&String(P.value).toLowerCase()!==String(n[k])&&(P.value=n[k])}const w=J.find(k=>n.primary===k.primary&&n.secondary===k.secondary);s("studioPaletteName").textContent=w?.name??"自定";for(const k of i.querySelectorAll("[data-studio-palette]"))k.setAttribute("aria-pressed",String(k.dataset.studioPalette===w?.id));A(""),j(),L.update()}function p(e,d=null,w=""){const k=Y(e);if(T(n,k)){d||r();return}const P=performance.now();(!w||w!==c||P-g>850)&&(v.push(n),v.length>64&&v.shift()),c=w,g=P,l.length=0,n=k,r(d)}function N(e,d){e.length&&(c="",d.push(n),n=e.pop(),r())}for(const[e,d]of Object.entries(E)){let B=function(){const H=k?d.valueAsNumber:d.value;if(!(w&&!H))try{p({...n,[e]:H},d,P?e:"")}catch(X){A(X.message)}};const w=e==="primary"||e==="secondary",k=Object.hasOwn(U,e),P=w||k;P&&d.addEventListener("input",B,{signal:o}),d.addEventListener("change",()=>{B(),c="",w&&d.value.toLowerCase()!==n[e]&&(d.value=n[e],A("颜色无效，已恢复上次的色值。")),(e==="intensity"||e==="elasticity")&&L.play()},{signal:o})}m("studioPresets","click",e=>{const d=e.target.closest("[data-studio-palette]")?.dataset.studioPalette,w=J.find(k=>k.id===d);w&&p({...n,primary:w.primary,secondary:w.secondary})}),m("studioPlay","click",L.play),m("studioUndo","click",()=>N(v,l)),m("studioRedo","click",()=>N(l,v)),m("studioReset","click",()=>p(I)),m("studioRestore","click",()=>{a&&p(a)}),m("studioSave","click",()=>{try{a=tt(n),c="",j(),z("方案已保存在本机。",{tone:"success"})}catch{z("浏览器无法保存，当前编辑已保留，可导出 JSON。",{tone:"error"})}}),m("studioTheme","change",()=>{f.dataset.growTheme=s("studioTheme").value}),m("studioPane","change",()=>{i.dataset.pane=s("studioPane").value,i.getBoundingClientRect().top<0&&i.scrollIntoView({block:"start",behavior:"instant"})}),i.addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.isComposing||e.defaultPrevented||s("studioImportDialog").open||s("studioExportDialog").open||e.composedPath().some(w=>w.isContentEditable||w.localName==="textarea"||w.localName==="input"&&!["range","checkbox"].includes(w.type)))return;const d=e.key.toLowerCase();["z","y"].includes(d)&&(e.preventDefault(),d==="y"||e.shiftKey?N(l,v):N(v,l))},{signal:o}),window.addEventListener("grow-theme-change",D,{signal:o}),window.addEventListener("storage",()=>{a=Q(),j()},{signal:o}),o.addEventListener("abort",()=>C?.(),{once:!0}),lt({$:s,on:m,signal:o,getCurrent:()=>n,apply:p}),r()}export{bt as connectStudio,yt as default,ct as studioView};
