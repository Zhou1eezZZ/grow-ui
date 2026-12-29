import{iconNames as O,notify as U}from"./grow-ui.js";import V,{totalTags as K}from"./registry.js";const w=(e,t=18,o="")=>`<grow-icon name="${e}" size="${t}" ${o}></grow-icon>`,j=e=>String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),v=(e,t,o="")=>`<grow-button variant="link" href="#${e}" ${o}>${t}</grow-button>`,ne=(e,t="HTML")=>`<grow-code language="${t}">${j(e)}</grow-code>`,k=e=>new URL(e,import.meta.url).href,B=k("./grow-ui.js"),b=[["button","按钮","Button","基础","点击时给出轻微下沉感，动作完成后恢复。适合提交、关注与收藏。",`<grow-stack row gap="12">
  <grow-button id="follow" aria-pressed="false"><grow-icon name="plus" size="17"></grow-icon>关注</grow-button>
  <grow-button id="like" aria-pressed="false" variant="secondary"><grow-icon name="heart" size="17"></grow-icon>收藏</grow-button>
</grow-stack>`,"型态用 variant 选择，尺寸用 size 选择。按下和加载时保留原来的空间。","notes-01/001"],["switch","开关","Switch","表单","用于即时生效的偏好。再次拨动时从当前位置折返。",`<grow-stack row gap="26">
  <grow-switch aria-label="消息通知" checked></grow-switch>
  <grow-switch aria-label="声音提醒"></grow-switch>
</grow-stack>`,"使用 checked 读取当前开关状态。给无文字开关提供 aria-label，在设置页面推荐直接写出可见文字。","notes-20/020"],["slider","滑杆","Slider","表单","数值与指针直接同步，松开后停在合法步长上。",'<grow-slider label="音量" value="68" min="0" max="100" step="1"></grow-slider>',"input 适合预览，change 适合提交。键盘方向键也能调节。","motion-guide"],["segmented","分段选择","Segmented","表单","用同一块滑动的底板，让选择变化有明确的方向。",`<grow-segmented label="统计周期" value="week">
  <grow-option value="day">日</grow-option>
  <grow-option value="week">周</grow-option>
  <grow-option value="month">月</grow-option>
</grow-segmented>`,"每项使用独立且稳定的 value。方向键切换，Home 与 End 前往首尾。","notes-11/015"],["input","输入框","Input","表单","提示和报错共享同一行，错误出现时尽量不挤动下方内容。",`<grow-input type="email" label="邮箱" placeholder="name@example.com" hint="用于接收更新提醒">
  <grow-icon slot="prefix" name="bell" size="17"></grow-icon>
</grow-input>`,"label 说明要填什么，hint 提供帮助。设置 error 可在原位置给出纠正方法。","notes-27/028"],["toast","轻提示","Toast","反馈","告诉用户刚刚发生了什么，保留当前任务和焦点。",'<grow-button id="toastDemo" variant="secondary"><grow-icon name="bell" animated></grow-icon>显示提示</grow-button>',"默认 3.2 秒后收起。提示可以关闭，鼠标悬停或焦点进入时会暂停计时。不要用短暂提示承载不可错过的信息。","notes-11/016"],["checkbox","复选框","Checkbox","表单","收集可以取消的独立选择，允许多选或暂时不选。",`<grow-stack gap="0">
  <grow-checkbox checked name="subscriptions" value="weekly">产品周报</grow-checkbox>
  <grow-checkbox name="subscriptions" value="events">活动提醒</grow-checkbox>
</grow-stack>`,"在表单提交时用 FormData.getAll 取得选中的值。可用 form.reset() 回到初始状态。","notes-20/020"],["dialog","对话框","Dialog","反馈","让一个需要明确决定的短任务暂时占据焦点。",'<grow-button id="openExample" variant="secondary"><grow-icon name="plus" animated></grow-icon>创建歌单</grow-button>',"最重要的操作放进 footer。键盘按 Esc 取消，退出时焦点回到打开它的控件。","notes-20/026"],["icon","图标","Icon","基础","来自 Grow Icons 的 24 单位网格图标。开启 animated 后，指针和键盘聚焦会触发对应的动作。",`<grow-stack row gap="20">
  <grow-icon name="sprout" animated size="26"></grow-icon>
  <grow-icon name="cube" animated size="26"></grow-icon>
  <grow-icon name="motion" animated size="26"></grow-icon>
  <grow-icon name="spark" animated size="26"></grow-icon>
</grow-stack>`,"装饰图标默认从辅助技术中隐藏。独立图标用 label，图标按钮的名称交给按钮。","icons-guide"],["badge","徽标","Badge","基础","为项目状态增加简短文字标记。文案应当能独立说明状态。",`<grow-stack row gap="10" wrap>
  <grow-badge dot tone="accent">已同步</grow-badge>
  <grow-badge>草稿</grow-badge>
  <grow-badge dot tone="danger">失败</grow-badge>
</grow-stack>`,"用 tone 选择强调、危险或中性语义。徽标本身没有交互行为。","notes-27/033"],["code","代码块","Code","基础","展示可复制的代码，并在写入剪贴板成功后确认结果。",'<grow-code language="HTML">&lt;grow-button&gt;下一步&lt;/grow-button&gt;</grow-code>',"将文本交给 code 属性，或在标签中转义尖括号。浏览器拒绝写入剪贴板时会选中代码，并提示使用系统命令复制。","notes-11/016"],["card","卡片","Card","布局","为同一个任务的内容提供一致的边界和内间距。",`<grow-card raised pad="16">
  <grow-stack row gap="12">
    <grow-icon name="layers" size="24"></grow-icon>
    设计资源 <grow-badge>12 项</grow-badge>
  </grow-stack>
</grow-card>`,"通过 pad 调整内边距。若卡片内已有多个操作，给各自的按钮分配明确名称。","notes-01/004"],["stack","堆叠","Stack","布局","控制一组元素的方向、间隔与对齐。",`<grow-stack row wrap gap="8">
  <grow-badge>湖泊</grow-badge>
  <grow-badge>森林</grow-badge>
  <grow-badge>山脉</grow-badge>
</grow-stack>`,"默认纵向排列。row 横排，wrap 允许换行，spread 推向两端。","notes-27/033"],["grid","网格","Grid","布局","按可用宽度自动计算列数，也可以指定固定列数。",`<grow-grid columns="3" gap="8">
  <grow-card pad="14">01</grow-card>
  <grow-card pad="14">02</grow-card>
  <grow-card pad="14">03</grow-card>
</grow-grid>`,"自动模式以 --grow-min 作为每列的目标最小宽度，空间不足时回到单列。","notes-27/029"],["bloom","生长曲面","Bloom","基础","官网的实时主视觉。纤维沿曲面逐段展开，光点随时间流动。",'<grow-bloom speed="0.9"></grow-bloom>',"单独引入 bloom.js。鼠标移动改变观察角度，离开视口或开启减少动态后停绘。可用 paused 和 replay() 控制，长时间展示应提供暂停入口。","motion-guide"]].map(([e,t,o,a,i,r,c,n])=>({id:e,name:t,en:o,group:a,description:i,html:r,note:c,guide:n}));for(const e of b)e.group==="布局"&&(e.group="基础");b.push(...V);const G=["全部","选择","表单","移动","购物","社交","媒体","动效","反馈","导航","数据","基础"].filter(e=>e==="全部"||b.some(t=>t.group===e)),M=["cascader","carousel","product-card","menu","stepper","rating","favorite","select","tab-bar","date-picker","chat-bubble","tilt-card","sku-picker","calendar","sortable","price","sheet","picker","pin-input","tabs","progress","coupon","audio","avatar-group","button"],H=e=>M.includes(e)?M.indexOf(e):M.length,N=[...b].sort((e,t)=>H(e.id)-H(t.id)),ie=["button","cascader","slider","switch","segmented","carousel"].map(e=>b.find(t=>t.id===e)).filter(Boolean),L=new Map,I=new Map;function T(e){const t=I.get(e)||0;return import(e+(t?"?retry="+t:"")).catch(o=>{throw I.set(e,t+1),o})}const se=()=>T("./choices.js");async function J(e){if(e.length===1&&e[0].id==="icon"){const[o]=await Promise.all([import("./icons/labels.js"),import("./symbols.js")]);x=o.default}const t=[...new Set(e.map(o=>o.module).filter(Boolean))];await Promise.all(t.map(async o=>{L.has(o)||L.set(o,Promise.all([T("./"+o+".js"),T("./examples/"+o+".js")]).then(([,a])=>{for(const i of a.default)Object.assign(b.find(r=>r.id===i.id),i)}).catch(a=>{throw L.delete(o),a})),await L.get(o)}))}const D={button:`for (const id of ['follow', 'like']) {
  const btn = document.getElementById(id)
  const mark = btn.querySelector('grow-icon')
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true'
    btn.setAttribute('aria-pressed', String(on))
    if (id === 'like') {
      mark.toggleAttribute('filled', on)
      btn.lastChild.data = on ? '已收藏' : '收藏'
    } else {
      mark.name = on ? 'check' : 'plus'
      btn.lastChild.data = on ? '已关注' : '关注'
    }
    if (on) mark.play()
  })
}`,switch:`document.querySelectorAll('grow-switch').forEach(el => el.addEventListener('change', event => {
  console.log(event.currentTarget.checked)
}))`,slider:`document.querySelector('grow-slider').addEventListener('input', event => {
  console.log(event.currentTarget.valueAsNumber)
})`,input:`const email = document.querySelector('grow-input')
email.addEventListener('input', () => { email.error = '' })
email.addEventListener('change', () => {
  email.error = ''
  if (!email.checkValidity()) email.error = '请输入完整的邮箱地址'
})`,toast:`import { notify } from '${B}'
document.querySelector('#toastDemo').onclick = () => {
  notify('已加入播放列表', { tone: 'success' })
}`,dialog:`import { notify } from '${B}'
const modal = document.querySelector('grow-dialog')
const name = modal.querySelector('grow-input')
document.querySelector('#openExample').onclick = () => modal.showModal()
modal.querySelector('#cancel').onclick = () => modal.close()
name.oninput = () => { name.error = '' }
modal.querySelector('#finish').onclick = () => {
  const value = name.value.trim()
  if (!value) {
    name.error = '请输入歌单名称'
    name.focus()
    return
  }
  modal.close('done')
  name.value = ''
  notify('示例歌单「' + value + '」已创建', { tone: 'success' })
}`,bloom:`const plant = document.querySelector('grow-bloom')
document.querySelector('#pause').onclick = () => { plant.paused = !plant.paused }
document.querySelector('#again').onclick = () => plant.replay()`};function Q(){return`<grow-stack row gap="0" data-playback>
    <grow-button data-pause variant="ghost" shape="circle" size="sm" title="暂停动画" aria-label="暂停动画">${w("pause",16)}</grow-button>
    <grow-button data-again variant="ghost" shape="circle" size="sm" title="重新生长" aria-label="重新生长">${w("replay",16)}</grow-button>
  </grow-stack>`}function E(e,t=!1){return e.id==="slider"&&!t?`<grow-stack row gap="6" data-audio>${w("volume",19)}<grow-slider aria-label="音量" value="68"></grow-slider><output aria-hidden="true">68</output></grow-stack>`:e.id==="input"&&!t?'<grow-input aria-label="搜索" placeholder="输入关键词…"><grow-icon name="search" slot="prefix" size="17"></grow-icon></grow-input>':e.id==="bloom"?`<section data-scene>${e.html}${Q()}</section>`:e.module?"<div data-sample>"+(!t&&e.preview?e.preview:e.html)+"</div>":e.html}function X(e,t){return!t||!e.module?`<grow-stack center data-stage>${E(e)}</grow-stack>`:`<grow-stack center data-stage data-preview="idle" tabindex="-1" role="group" aria-label="${e.name}预览">
    <grow-button data-load-preview variant="ghost" aria-label="加载预览 · ${e.name}">加载预览</grow-button>
  </grow-stack>`}function Y(e,t=!1){return`<grow-grid data-exhibits gap="16">${e.map(o=>`
    <grow-card data-demo="${o.id}" pad="0" data-category="${o.group}">
      <grow-stack row spread>
        ${v("components/"+o.id,`<strong>${o.name}</strong><span lang="en">${o.en}</span>`)}
        <grow-button variant="ghost" shape="circle" size="sm" href="#components/${o.id}"
          title="查看${o.name}示例与代码" aria-label="查看${o.name}示例与代码">${w("code",17,"animated")}</grow-button>
      </grow-stack>
      ${X(o,t)}
    </grow-card>`).join("")}
  </grow-grid>`}function ce(){return`<section data-page id="collection">
    <grow-stack row wrap spread id="gallery-head">
      <grow-stack row gap="13"><h1>组件</h1><grow-badge tone="accent" id="count" aria-live="polite">${b.length}</grow-badge></grow-stack>
      <grow-input type="search" id="findControl" placeholder="按名称、用途或标签查找" aria-label="筛选组件">
        <grow-icon name="search" size="17" slot="prefix"></grow-icon>
      </grow-input>
    </grow-stack>
    <grow-stack row gap="3" data-filter-track>
      <grow-button variant="ghost" size="sm" shape="circle" data-prev-group aria-label="显示前面的分类">${w("back",15)}</grow-button>
      <grow-stack row gap="6" data-filters role="group" aria-label="组件分类">
      ${G.map(e=>`<grow-button data-filter="${e}" variant="ghost" size="sm" aria-pressed="${e==="全部"}">${e}</grow-button>`).join("")}
      </grow-stack>
      <grow-button variant="ghost" size="sm" shape="circle" data-next-group aria-label="显示后面的分类">${w("arrow",15)}</grow-button>
    </grow-stack>
    <h2 data-sr>交互预览</h2>
    ${Y(N,!0)}
    <grow-stack hidden id="emptyGallery" center gap="12">
      ${w("search",30)}<p role="status">没有匹配的组件</p>
      <grow-button variant="secondary" size="sm">清除筛选</grow-button>
    </grow-stack>
    <grow-stack row spread wrap data-collection-end>
      <span>${K} 个自定义元素 · ${b.length} 组示例</span>
      ${v("start","查看接入文档 "+w("arrow",15))}
    </grow-stack>
    </section>`}function Z(e){const t=e.html.replaceAll("./assets/",k("./assets/")),o=e.setup?`
  ;(`+e.setup.toString().replaceAll("./assets/",k("./assets/"))+`)(document.querySelector('[data-grow-example="`+e.id+`"]'))`:"";return`<div data-grow-example="${e.id}">
${t}
</div>
<script type="module">
  ${e.imports.map(a=>"import '"+k("./"+a+".js")+"'").join(`
  `)}${o}
<\/script>`}function P(e){return e.module?e.module+"/"+e.id:"api"}let x;function _(){const e=customElements.get("grow-icon").names.filter(t=>Object.hasOwn(x,t));return`<section id="symbolLibrary">
  <grow-stack row spread wrap gap="10"><h2>兼容图标集</h2>
    <output id="glyphCount" aria-live="polite">${e.length} 枚</output>
  </grow-stack>
  <grow-stack gap="14">
    <grow-input type="search" id="glyphFilter" aria-label="查找图标" placeholder="查找图标，如购物车、cart">
      <grow-icon slot="prefix" name="search" size="16"></grow-icon>
    </grow-input>
    <grow-stack row spread wrap gap="10">
      <grow-segmented label="图标尺寸" value="24" id="glyphSize">
        <grow-option value="16">16</grow-option><grow-option value="24">24</grow-option><grow-option value="32">32</grow-option>
      </grow-segmented>
      <grow-switch id="glyphTone" checked>双色</grow-switch>
    </grow-stack>
  </grow-stack>
  <grow-grid data-icons gap="6">${e.map(t=>`<grow-button variant="ghost" data-glyph="${t}" title="${x[t].split(" ")[0]}" aria-label="${t} ${x[t].split(" ")[0]}" aria-pressed="${t==="sprout"}">${w(t,24,"animated duotone")}${t}</grow-button>`).join("")}</grow-grid>
  <p hidden id="emptyGlyph" role="status">没找到图标，换一个关键词试试。</p>
  <grow-code id="glyphCode" language="HTML"></grow-code>
 </section>`}function ee(e){const t=s=>e.querySelector(s),o=t("#glyphFilter");if(!o)return;const a=Array.from(e.querySelectorAll("[data-glyph]")),i=t("#glyphTone"),r=t("#glyphSize");let c="sprout";const n=()=>{const s=O.includes(c)?"icon.js":"symbols.js";t("#glyphCode").code=`<script type="module" src="${k("./"+s)}"><\/script>
<grow-icon name="${c}" size="${r.value}" animated${i.checked?" duotone":""}></grow-icon>`},g=()=>{for(const s of e.querySelectorAll("[data-glyph] grow-icon"))s.setAttribute("size",r.value),s.toggleAttribute("duotone",i.checked);n()};i.addEventListener("change",g),r.addEventListener("change",g),o.addEventListener("input",()=>{const s=o.value.toLowerCase().trim().split(/\s+/);for(const h of a){const $=h.dataset.glyph;h.hidden=!s.every(S=>($+" "+x[$]).includes(S))}const u=a.filter(h=>!h.hidden);t("#glyphCount").textContent=u.length+" 枚",t("#emptyGlyph").hidden=!!u.length,t("#glyphCode").hidden=!u.length,u.length&&!u.some(h=>h.dataset.glyph===c)&&l(u[0])});const l=s=>{c=s.dataset.glyph,a.forEach(u=>u.setAttribute("aria-pressed",String(u===s))),n()};for(const s of a)s.addEventListener("click",()=>{l(s),s.querySelector("grow-icon").play()});n()}function le(e){if(e.module)return Z(e);let t=e.html;e.id==="dialog"&&(t+=`
<grow-dialog heading="创建歌单">
  <grow-input label="歌单名称" placeholder="夜行电台"
    maxlength="36" hint="最多 36 个字符"></grow-input>
  <grow-switch>公开歌单</grow-switch>
  <grow-button id="cancel" variant="secondary" slot="footer">取消</grow-button>
  <grow-button id="finish" slot="footer">创建歌单</grow-button>
</grow-dialog>`),e.id==="bloom"&&(t+=`
<grow-button id="pause">暂停或继续</grow-button>
<grow-button id="again">重新生长</grow-button>`);const o=`<script type="module" src="${B}"><\/script>`+(e.id==="bloom"?`
<script type="module" src="`+k("./bloom.js")+'"><\/script>':""),a=D[e.id]?`
<script type="module">
${D[e.id]}
<\/script>`:"";return o+`
`+t+a}function de(e){return`<section data-standalone data-demo="${e.id}" data-full>
    <h1 data-sr>${j(e.name)} · ${j(e.en)}</h1>
    <grow-stack center data-stage>${E(e,!0)}</grow-stack>
  </section>`}function ge(e){return`<section data-detail>
    ${v("components",`${w("back",15)} 返回组件`,"data-back")}
    <h1>${e.name} <span lang="en">${e.en}</span></h1>
    <p>${e.description}</p>
    ${e.id==="icon"?v("icons","打开 Grow Icons 图标库 "+w("arrow",16,"animated"),"data-all-icons"):""}
    <h2 data-sr>交互预览</h2>
    <grow-card data-demo="${e.id}" data-full>
      <grow-stack center data-stage>${E(e,!0)}</grow-stack>
    </grow-card>
    <p data-detail-hint>${e.note}</p>
    <grow-stack row wrap spread data-example-head><h2>使用示例</h2>
    ${v(P(e),"接口手册 "+w("arrow",15))}</grow-stack>
    <div data-usage></div>
    ${e.id==="icon"?_():""}
    <grow-stack row gap="20" wrap data-detail-links>
      ${v(P(e),"属性、事件与用法 "+w("arrow",16))}
      ${v(e.guide,"相关设计依据 "+w("arrow",16))}
    </grow-stack>
  </section>`}function te(e,t){const o=e.querySelector("#findControl");if(!o)return;const a=[...e.querySelectorAll("[data-filter]")],i=[...e.querySelectorAll("[data-demo]")],r=e.querySelector("#emptyGallery"),c=new URLSearchParams(location.hash.split("?")[1]);let n=G.includes(c.get("group"))?c.get("group"):"全部";o.value=c.get("q")||"";function g(d=!1){const f=o.value.toLowerCase().trim().replace(/^grow-/,"").split(/\s+/);let m=0;for(const p of i){const y=b.find(z=>z.id===p.dataset.demo),F=[y.id,y.name,y.en,y.group,y.description,y.keywords].join(" ").toLowerCase();p.hidden=n!=="全部"&&y.group!==n||!f.every(z=>F.includes(z)),p.hidden||m++}e.querySelector("#count").textContent=String(m),r.hidden=!!m;for(const p of a)p.setAttribute("aria-pressed",String(n===p.dataset.filter));if(d){const p=new URLSearchParams;n!=="全部"&&p.set("group",n),o.value.trim()&&p.set("q",o.value),history.replaceState({},"","#components"+(p.size?"?"+p:"")),window.scrollTo({top:0,behavior:"instant"})}}for(const d of a)d.addEventListener("click",()=>{n=d.dataset.filter,g(!0),d.scrollIntoView({block:"nearest",inline:"nearest"})});o.addEventListener("input",()=>g(!0)),o.addEventListener("keydown",d=>{if(d.isComposing||d.key!=="Enter")return;const f=i.filter(m=>!m.hidden);f.length===1&&(d.preventDefault(),f[0].querySelector("grow-button[variant=link]").click())}),r.querySelector("grow-button").addEventListener("click",()=>{n="全部",o.value="",g(!0),o.focus()}),g();const l=e.querySelector("[data-filters]"),s=document.querySelector("header"),u=l.parentElement,h=u.querySelector("[data-prev-group]"),$=u.querySelector("[data-next-group]"),S=()=>{const d=l.scrollWidth-l.clientWidth;u.toggleAttribute("data-overflow",l.scrollWidth>u.clientWidth+2),h.disabled=l.scrollLeft<2,$.disabled=l.scrollLeft>=d-2;const f=s.offsetHeight+u.offsetHeight;e.querySelector("#collection").style.setProperty("--grow-safe-top",f+"px")},R=d=>l.scrollBy({left:d*l.clientWidth*.74,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});h.onclick=()=>R(-1),$.onclick=()=>R(1);const q=new ResizeObserver(()=>requestAnimationFrame(()=>{t.aborted||S()}));q.observe(u),q.observe(s),q.observe(l),t.addEventListener("abort",()=>q.disconnect(),{once:!0}),l.addEventListener("scroll",S,{passive:!0,signal:t}),l.addEventListener("focusin",d=>{const f=d.target.closest("[data-filter]");if(!f)return;const m=f.getBoundingClientRect(),p=l.getBoundingClientRect(),y=Math.min(0,m.left-p.left-10)||Math.max(0,m.right-p.right+10);y&&(l.scrollLeft+=y)},{signal:t}),S();const A=a.find(d=>d.dataset.filter===n);A&&A.offsetLeft>l.clientWidth&&(l.scrollLeft=A.offsetLeft-l.clientWidth/2);const C=history.state?.catalog;if(C){const d=i.find(f=>f.dataset.demo===C.id&&!f.hidden);d&&(window.scrollBy(0,d.getBoundingClientRect().top-C.top),d.querySelector("grow-button").focus({preventScroll:!0}))}e.addEventListener("click",d=>{const m=d.target.closest('grow-button[href^="#components/"]')?.closest("[data-demo]");if(!m||d.metaKey||d.ctrlKey)return;const p={id:m.dataset.demo,top:m.getBoundingClientRect().top};history.replaceState({catalog:p},"",location.href)},{signal:t})}function W(e,t){const o=e.closest("[data-demo]"),a=b.find(r=>r.id===o.dataset.demo);if(!a?.setup||a.preview&&!o.hasAttribute("data-full"))return;const i=a.setup(e);typeof i=="function"&&t?.addEventListener("abort",i,{once:!0})}function oe(e,t){const o=new Set,a=new IntersectionObserver(r=>{for(const{target:c,isIntersecting:n}of r)n?(o.add(c),i(c)):o.delete(c)},{rootMargin:"56px 0px"});async function i(r,c=!1){const n=r?.dataset.preview;if(t.aborted||!(n==="idle"||c&&n==="error"))return;const g=r.closest("[data-demo]");if(g.hidden)return;const l=b.find(h=>h.id===g.dataset.demo),s=r.querySelector("[data-load-preview]"),u=()=>{r.dataset.preview="idle",s.textContent="加载预览",s.setAttribute("aria-label","加载预览 · "+l.name)};r.dataset.preview="loading",r.setAttribute("aria-busy","true"),s.textContent="正在加载预览…",s.setAttribute("aria-label","正在加载预览… "+l.name);try{if(await J([l]),t.aborted||!r.isConnected)return;if(g.hidden||!o.has(r)&&!g.matches(":focus-within"))return u();const h=s.matches(":focus-within");r.innerHTML=E(l),W(r.firstElementChild,t),r.dataset.preview="ready",a.unobserve(r),o.delete(r),h&&(r.removeAttribute("aria-busy"),r.querySelector("grow-"+l.id)?.focus({preventScroll:!0}),r.matches(":focus-within")||r.focus({preventScroll:!0}))}catch{if(t.aborted||!r.isConnected)return;if(g.hidden)return u();r.dataset.preview="error",s.textContent="加载失败，重试",s.setAttribute("aria-label","加载失败，重试 · "+l.name),s.isConnected||r.replaceChildren(s)}finally{r.removeAttribute("aria-busy")}}for(const r of e.querySelectorAll('[data-preview="idle"]'))a.observe(r);e.addEventListener("focusin",r=>{i(r.target.closest("[data-demo]")?.querySelector("[data-preview]"))},{signal:t}),e.addEventListener("click",r=>{const c=r.target.closest("[data-load-preview]");c&&i(c.closest("[data-preview]"),!0)},{signal:t}),t.addEventListener("abort",()=>a.disconnect(),{once:!0})}function ue(e,t){for(const i of e.querySelectorAll("[data-sample]"))W(i,t);te(e,t),e.querySelector("#collection")&&oe(e,t);const o=e.querySelector("[data-audio] grow-slider");o?.addEventListener("input",()=>o.nextElementSibling.textContent=o.value);const a=e.querySelector("grow-input[type=email]");a?.addEventListener("change",()=>{a.error="",a.checkValidity()||(a.error="请输入完整的邮箱地址")}),a?.addEventListener("input",()=>{a.error=""});for(const i of["follow","like"]){const r=e.querySelector("#"+i);if(!r)continue;const c=i==="like";r.setAttribute("aria-pressed","false"),r.addEventListener("click",()=>{const n=r.getAttribute("aria-pressed")!=="true";r.setAttribute("aria-pressed",String(n));const g=r.querySelector("grow-icon");c?g.toggleAttribute("filled",n):g.name=n?"check":"plus",r.lastChild.data=c?n?"已收藏":"收藏":n?"已关注":"关注",n&&g.play()})}e.querySelector("#openExample")?.addEventListener("click",()=>document.querySelector("#example").showModal()),e.querySelector("#toastDemo")?.addEventListener("click",()=>U("已加入播放列表",{tone:"success"})),ee(e);for(const i of e.querySelectorAll("[data-scene]")){const r=i.querySelector("grow-bloom"),c=i.querySelector("[data-pause]"),n=()=>{const g=r.paused?"继续动画":"暂停动画";c.title=g,c.setAttribute("aria-label",g),c.querySelector("grow-icon").name=r.paused?"play":"pause"};c.addEventListener("click",()=>{r.paused=!r.paused,n()}),i.querySelector("[data-again]").addEventListener("click",()=>{r.replay(),n()})}}export{ue as bindDemos,Y as cards,ce as catalog,G as categories,ne as code,Q as controls,Z as copySample,ge as detail,b as entries,j as esc,ie as featured,J as hydrate,w as icon,v as link,se as loadChoices,N as ordered,le as sampleHTML,P as sourceLink,de as standaloneView};
