import{iconNames as F,notify as O}from"./grow-ui.js";import P,{totalTags as I}from"./registry.js";const w=(e,t=18,o="")=>`<grow-icon name="${e}" size="${t}" ${o}></grow-icon>`,C=e=>String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),k=(e,t,o="")=>`<grow-button variant="link" href="#${e}" ${o}>${t}</grow-button>`,_=(e,t="HTML")=>`<grow-code language="${t}">${C(e)}</grow-code>`,v=e=>new URL(e,import.meta.url).href,j=v("./grow-ui.js"),m=[["button","按钮","Button","基础","点击时给出轻微下沉感，动作完成后恢复。适合提交、关注与收藏。",`<grow-stack row gap="12">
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
</grow-stack>`,"在表单提交时用 FormData.getAll 取得选中的值。可用 form.reset() 回到初始状态。","notes-20/020"],["dialog","对话框","Dialog","反馈","让一个需要明确决定的短任务暂时占据焦点。",'<grow-button id="openExample" variant="secondary"><grow-icon name="plus" animated></grow-icon>创建歌单</grow-button>',"最重要的操作放进 footer。键盘按 Esc 取消，退出时焦点回到打开它的控件。","notes-20/026"],["icon","图标","Icon","基础","一套 24 单位网格的线性图标。开启 animated 后，指针和键盘聚焦会触发描边生长。",`<grow-stack row gap="20">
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
</grow-grid>`,"自动模式以 --grow-min 作为每列的目标最小宽度，空间不足时回到单列。","notes-27/029"],["bloom","生长曲面","Bloom","基础","官网的实时主视觉。纤维沿曲面逐段展开，光点随时间流动。",'<grow-bloom speed="0.9"></grow-bloom>',"单独引入 bloom.js。鼠标移动改变观察角度，离开视口或开启减少动态后停绘。可用 paused 和 replay() 控制，长时间展示应提供暂停入口。","motion-guide"]].map(([e,t,o,n,i,r,s,a])=>({id:e,name:t,en:o,group:n,description:i,html:r,note:s,guide:a}));for(const e of m)e.group==="布局"&&(e.group="基础");m.push(...P);const H=["全部","选择","表单","移动","购物","社交","媒体","动效","反馈","导航","数据","基础"].filter(e=>e==="全部"||m.some(t=>t.group===e)),B=["cascader","carousel","product-card","menu","stepper","rating","favorite","select","tab-bar","date-picker","chat-bubble","tilt-card","sku-picker","calendar","sortable","price","sheet","picker","pin-input","tabs","progress","coupon","audio","avatar-group","button"],R=e=>B.includes(e)?B.indexOf(e):B.length,U=[...m].sort((e,t)=>R(e.id)-R(t.id)),ee=["button","cascader","slider","switch","segmented","carousel"].map(e=>m.find(t=>t.id===e)).filter(Boolean),q=new Map;async function te(e){e.length===1&&e[0].id==="icon"&&await import("./symbols.js");const t=[...new Set(e.map(o=>o.module).filter(Boolean))];await Promise.all(t.map(async o=>{q.has(o)||q.set(o,Promise.all([import("./"+o+".js"),import("./examples/"+o+".js")]).then(([,n])=>{for(const i of n.default)Object.assign(m.find(r=>r.id===i.id),i)}).catch(n=>{throw q.delete(o),n})),await q.get(o)}))}const W={button:`for (const id of ['follow', 'like']) {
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
})`,toast:`import { notify } from '${j}'
document.querySelector('#toastDemo').onclick = () => {
  notify('已加入播放列表', { tone: 'success' })
}`,dialog:`import { notify } from '${j}'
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
document.querySelector('#again').onclick = () => plant.replay()`};function V(){return`<grow-stack row gap="0" data-playback>
    <grow-button data-pause variant="ghost" shape="circle" size="sm" title="暂停动画" aria-label="暂停动画">${w("pause",16)}</grow-button>
    <grow-button data-again variant="ghost" shape="circle" size="sm" title="重新生长" aria-label="重新生长">${w("replay",16)}</grow-button>
  </grow-stack>`}function T(e,t=!1){return e.id==="slider"&&!t?`<grow-stack row gap="6" data-audio>${w("volume",19)}<grow-slider aria-label="音量" value="68"></grow-slider><output aria-hidden="true">68</output></grow-stack>`:e.id==="input"&&!t?'<grow-input aria-label="搜索" placeholder="输入关键词…"><grow-icon name="search" slot="prefix" size="17"></grow-icon></grow-input>':e.id==="bloom"?`<section data-scene>${e.html}${V()}</section>`:e.module?"<div data-sample>"+(!t&&e.preview?e.preview:e.html)+"</div>":e.html}function K(e){return`<grow-grid data-exhibits gap="16">${e.map(t=>`
    <grow-card data-demo="${t.id}" pad="0" data-category="${t.group}">
      <grow-stack row spread>
        ${k("components/"+t.id,`<strong>${t.name}</strong><span lang="en">${t.en}</span>`)}
        <grow-button variant="ghost" shape="circle" size="sm" href="#components/${t.id}"
          title="查看${t.name}示例与代码" aria-label="查看${t.name}示例与代码">${w("code",17,"animated")}</grow-button>
      </grow-stack>
      <grow-stack center data-stage>${T(t)}</grow-stack>
    </grow-card>`).join("")}
  </grow-grid>`}function oe(){return`<section data-page id="collection">
    <grow-stack row wrap spread id="gallery-head">
      <grow-stack row gap="13"><h1>组件</h1><grow-badge tone="accent" id="count" aria-live="polite">${m.length}</grow-badge></grow-stack>
      <grow-input type="search" id="findControl" placeholder="按名称、用途或标签查找" aria-label="筛选组件">
        <grow-icon name="search" size="17" slot="prefix"></grow-icon>
      </grow-input>
    </grow-stack>
    <grow-stack row gap="3" data-filter-track>
      <grow-button variant="ghost" size="sm" shape="circle" data-prev-group aria-label="显示前面的分类">${w("back",15)}</grow-button>
      <grow-stack row gap="6" data-filters role="group" aria-label="组件分类">
      ${H.map(e=>`<grow-button data-filter="${e}" variant="ghost" size="sm" aria-pressed="${e==="全部"}">${e}</grow-button>`).join("")}
      </grow-stack>
      <grow-button variant="ghost" size="sm" shape="circle" data-next-group aria-label="显示后面的分类">${w("arrow",15)}</grow-button>
    </grow-stack>
    ${K(U)}
    <grow-stack hidden id="emptyGallery" center gap="12">
      ${w("search",30)}<p role="status">没有匹配的组件</p>
      <grow-button variant="secondary" size="sm">清除筛选</grow-button>
    </grow-stack>
    <grow-stack row spread wrap data-collection-end>
      <span>${I} 个自定义元素 · ${m.length} 组示例</span>
      ${k("start","查看接入文档 "+w("arrow",15))}
    </grow-stack>
    </section>`}function N(e){const t=e.html.replaceAll("./assets/",v("./assets/")),o=e.setup?`
  ;(`+e.setup.toString().replaceAll("./assets/",v("./assets/"))+`)(document.querySelector('[data-grow-example="`+e.id+`"]'))`:"";return`<div data-grow-example="${e.id}">
${t}
</div>
<script type="module">
  ${e.imports.map(n=>"import '"+v("./"+n+".js")+"'").join(`
  `)}${o}
<\/script>`}function D(e){return e.module?e.module+"/"+e.id:"api"}const L={sprout:"生长 嫩芽",arrow:"向右 前进",diagonal:"前往 外部",chevron:"更多 右",down:"展开 向下",plus:"添加 加",minus:"减少 减",close:"关闭 取消",menu:"菜单",search:"搜索 查找",check:"完成 确定",copy:"复制",code:"代码",moon:"月亮 夜间 深色",sun:"太阳 白天 浅色",system:"系统 电脑",replay:"重播 刷新",pause:"暂停",play:"播放",grid:"网格 应用",layers:"图层",motion:"动效 心跳",spark:"闪光 星光",book:"书 阅读",heart:"喜欢 心 收藏",volume:"音量 声音",bolt:"闪电",cube:"立方体 三维",terminal:"终端",download:"下载",pointer:"光标 鼠标",sliders:"调节 设置",toggle:"开关",bell:"通知 铃 消息",dots:"更多 省略",back:"后退 返回",home:"首页 主页",compass:"探索 发现 指南针",pin:"地址 位置 定位 地图",bag:"购物袋 商品",cart:"购物车",ticket:"票券 优惠券",gift:"礼物 赠品",wallet:"钱包 支付",receipt:"小票 订单 收据",truck:"物流 配送 快递",box:"包裹 货物",scan:"扫码 扫描",support:"客服 服务",medal:"奖章 成就",shield:"安全 保护",key:"钥匙 密钥",person:"个人 账户 用户",people:"好友 成员 群","add-user":"添加好友 关注",chat:"聊天 消息 评论",send:"发送",share:"分享 转发",bookmark:"书签 收藏",flag:"标记 旗帜",star:"评分 星星 收藏",smile:"微笑 开心 表情",wow:"惊喜 表情",fire:"火焰 热门 表情","thumb-up":"点赞 表情",ribbon:"丝带 蝴蝶结",planet:"星球 行星",flower:"花朵 表情",photo:"相片 图片 相册",camera:"相机 照相",music:"音乐 乐曲",headphones:"耳机",mic:"麦克风 录音",mute:"静音",crop:"裁剪 剪裁",video:"视频 录像",calendar:"日历 日期",clock:"时钟 时间",edit:"编辑 铅笔",trash:"删除 回收站",lock:"锁定",unlock:"解锁",eye:"查看 显示","eye-off":"隐藏 不可见"};function J(){const e=customElements.get("grow-icon").names.filter(t=>Object.hasOwn(L,t));return`<section id="symbolLibrary">
  <grow-stack row spread wrap gap="10"><h2>图标库</h2>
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
  <grow-grid data-icons gap="6">${e.map(t=>`<grow-button variant="ghost" data-glyph="${t}" title="${L[t].split(" ")[0]}" aria-label="${t} ${L[t].split(" ")[0]}" aria-pressed="${t==="sprout"}">${w(t,24,"animated duotone")}${t}</grow-button>`).join("")}</grow-grid>
  <p hidden id="emptyGlyph" role="status">没找到图标，换一个关键词试试。</p>
  <grow-code id="glyphCode" language="HTML"></grow-code>
 </section>`}function Q(e){const t=l=>e.querySelector(l),o=t("#glyphFilter");if(!o)return;const n=Array.from(e.querySelectorAll("[data-glyph]")),i=t("#glyphTone"),r=t("#glyphSize");let s="sprout";const a=()=>{const l=F.includes(s)?"icon.js":"symbols.js";t("#glyphCode").code=`<script type="module" src="${v("./"+l)}"><\/script>
<grow-icon name="${s}" size="${r.value}" animated${i.checked?" duotone":""}></grow-icon>`},d=()=>{for(const l of e.querySelectorAll("[data-glyph] grow-icon"))l.setAttribute("size",r.value),l.toggleAttribute("duotone",i.checked);a()};i.addEventListener("change",d),r.addEventListener("change",d),o.addEventListener("input",()=>{const l=o.value.toLowerCase().trim().split(/\s+/);for(const h of n){const $=h.dataset.glyph;h.hidden=!l.every(S=>($+" "+L[$]).includes(S))}const p=n.filter(h=>!h.hidden);t("#glyphCount").textContent=p.length+" 枚",t("#emptyGlyph").hidden=!!p.length,t("#glyphCode").hidden=!p.length,p.length&&!p.some(h=>h.dataset.glyph===s)&&g(p[0])});const g=l=>{s=l.dataset.glyph,n.forEach(p=>p.setAttribute("aria-pressed",String(p===l))),a()};for(const l of n)l.addEventListener("click",()=>{g(l),l.querySelector("grow-icon").play()});a()}function re(e){if(e.module)return N(e);let t=e.html;e.id==="dialog"&&(t+=`
<grow-dialog heading="创建歌单">
  <grow-input label="歌单名称" placeholder="夜行电台"
    maxlength="36" hint="最多 36 个字符"></grow-input>
  <grow-switch>公开歌单</grow-switch>
  <grow-button id="cancel" variant="secondary" slot="footer">取消</grow-button>
  <grow-button id="finish" slot="footer">创建歌单</grow-button>
</grow-dialog>`),e.id==="bloom"&&(t+=`
<grow-button id="pause">暂停或继续</grow-button>
<grow-button id="again">重新生长</grow-button>`);const o=`<script type="module" src="${j}"><\/script>`+(e.id==="bloom"?`
<script type="module" src="`+v("./bloom.js")+'"><\/script>':""),n=W[e.id]?`
<script type="module">
${W[e.id]}
<\/script>`:"";return o+`
`+t+n}function ae(e){return`<section data-standalone data-demo="${e.id}" data-full>
    <h1 data-sr>${C(e.name)} · ${C(e.en)}</h1>
    <grow-stack center data-stage>${T(e,!0)}</grow-stack>
  </section>`}function ne(e){return`<section data-detail>
    ${k("components",`${w("back",15)} 返回组件`,"data-back")}
    <h1>${e.name} <span lang="en">${e.en}</span></h1>
    <p>${e.description}</p>
    <grow-card data-demo="${e.id}" data-full>
      <grow-stack center data-stage>${T(e,!0)}</grow-stack>
    </grow-card>
    <p data-detail-hint>${e.note}</p>
    <grow-stack row wrap spread data-example-head><h2>使用示例</h2>
    ${k(D(e),"接口手册 "+w("arrow",15))}</grow-stack>
    <div data-usage></div>
    ${e.id==="icon"?J():""}
    <grow-stack row gap="20" wrap data-detail-links>
      ${k(D(e),"属性、事件与用法 "+w("arrow",16))}
      ${k(e.guide,"相关设计依据 "+w("arrow",16))}
    </grow-stack>
  </section>`}function X(e,t){const o=e.querySelector("#findControl");if(!o)return;const n=[...e.querySelectorAll("[data-filter]")],i=[...e.querySelectorAll("[data-demo]")],r=e.querySelector("#emptyGallery"),s=new URLSearchParams(location.hash.split("?")[1]);let a=H.includes(s.get("group"))?s.get("group"):"全部";o.value=s.get("q")||"";function d(c=!1){const b=o.value.toLowerCase().trim().replace(/^grow-/,"").split(/\s+/);let f=0;for(const u of i){const y=m.find(z=>z.id===u.dataset.demo),G=[y.id,y.name,y.en,y.group,y.description,y.keywords].join(" ").toLowerCase();u.hidden=a!=="全部"&&y.group!==a||!b.every(z=>G.includes(z)),u.hidden||f++}e.querySelector("#count").textContent=String(f),r.hidden=!!f;for(const u of n)u.setAttribute("aria-pressed",String(a===u.dataset.filter));if(c){const u=new URLSearchParams;a!=="全部"&&u.set("group",a),o.value.trim()&&u.set("q",o.value),history.replaceState({},"","#components"+(u.size?"?"+u:"")),window.scrollTo({top:0,behavior:"instant"})}}for(const c of n)c.addEventListener("click",()=>{a=c.dataset.filter,d(!0),c.scrollIntoView({block:"nearest",inline:"nearest"})});o.addEventListener("input",()=>d(!0)),r.querySelector("grow-button").addEventListener("click",()=>{a="全部",o.value="",d(!0),o.focus()}),d();const g=e.querySelector("[data-filters]"),l=document.querySelector("header"),p=g.parentElement,h=p.querySelector("[data-prev-group]"),$=p.querySelector("[data-next-group]"),S=()=>{const c=g.scrollWidth-g.clientWidth;p.toggleAttribute("data-overflow",g.scrollWidth>p.clientWidth+2),h.disabled=g.scrollLeft<2,$.disabled=g.scrollLeft>=c-2;const b=l.offsetHeight+p.offsetHeight;e.querySelector("#collection").style.setProperty("--grow-safe-top",b+"px")},M=c=>g.scrollBy({left:c*g.clientWidth*.74,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});h.onclick=()=>M(-1),$.onclick=()=>M(1);const x=new ResizeObserver(()=>requestAnimationFrame(()=>{t.aborted||S()}));x.observe(p),x.observe(l),x.observe(g),t.addEventListener("abort",()=>x.disconnect(),{once:!0}),g.addEventListener("scroll",S,{passive:!0,signal:t}),S();const E=n.find(c=>c.dataset.filter===a);E&&E.offsetLeft>g.clientWidth&&(g.scrollLeft=E.offsetLeft-g.clientWidth/2);const A=history.state?.catalog;if(A){const c=i.find(b=>b.dataset.demo===A.id&&!b.hidden);c&&(window.scrollBy(0,c.getBoundingClientRect().top-A.top),c.querySelector("grow-button").focus({preventScroll:!0}))}e.addEventListener("click",c=>{const f=c.target.closest('grow-button[href^="#components/"]')?.closest("[data-demo]");if(!f||c.metaKey||c.ctrlKey)return;const u={id:f.dataset.demo,top:f.getBoundingClientRect().top};history.replaceState({catalog:u},"",location.href)},{signal:t})}function se(e,t){for(const i of e.querySelectorAll("[data-sample]")){const r=i.closest("[data-demo]"),s=m.find(d=>d.id===r.dataset.demo);if(!s?.setup||s.preview&&!r.hasAttribute("data-full"))continue;const a=s.setup(i);typeof a=="function"&&t?.addEventListener("abort",a,{once:!0})}X(e,t);const o=e.querySelector("[data-audio] grow-slider");o?.addEventListener("input",()=>o.nextElementSibling.textContent=o.value);const n=e.querySelector("grow-input[type=email]");n?.addEventListener("change",()=>{n.error="",n.checkValidity()||(n.error="请输入完整的邮箱地址")}),n?.addEventListener("input",()=>{n.error=""});for(const i of["follow","like"]){const r=e.querySelector("#"+i);if(!r)continue;const s=i==="like";r.setAttribute("aria-pressed","false"),r.addEventListener("click",()=>{const a=r.getAttribute("aria-pressed")!=="true";r.setAttribute("aria-pressed",String(a));const d=r.querySelector("grow-icon");s?d.toggleAttribute("filled",a):d.name=a?"check":"plus",r.lastChild.data=s?a?"已收藏":"收藏":a?"已关注":"关注",a&&d.play()})}e.querySelector("#openExample")?.addEventListener("click",()=>document.querySelector("#example").showModal()),e.querySelector("#toastDemo")?.addEventListener("click",()=>O("已加入播放列表",{tone:"success"})),Q(e);for(const i of e.querySelectorAll("[data-scene]")){const r=i.querySelector("grow-bloom"),s=i.querySelector("[data-pause]"),a=()=>{const d=r.paused?"继续动画":"暂停动画";s.title=d,s.setAttribute("aria-label",d),s.querySelector("grow-icon").name=r.paused?"play":"pause"};s.addEventListener("click",()=>{r.paused=!r.paused,a()}),i.querySelector("[data-again]").addEventListener("click",()=>{r.replay(),a()})}}export{se as bindDemos,K as cards,oe as catalog,H as categories,_ as code,V as controls,N as copySample,ne as detail,m as entries,C as esc,ee as featured,te as hydrate,w as icon,k as link,U as ordered,re as sampleHTML,D as sourceLink,ae as standaloneView};
