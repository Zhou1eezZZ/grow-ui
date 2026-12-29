import{describe as X}from"./spring.js";import{icon as L,link as _}from"./catalog.js";const[{spring:Y,motionValue:$,drag:tt,magnet:et,rubber:U,snap:Z,shared:I,feedback:ot}]=await Promise.all([import("./motion/index.js"),new Promise((t,n)=>{const i=document.createElement("link");i.rel="stylesheet",i.href=new URL("./motion.css",import.meta.url).href,i.onload=t,i.onerror=()=>n(Error("Grow Motion CSS")),document.head.append(i)})]),at={quick:[1,1024,48],bounce:[1,420,19],calm:[1.4,350,45]},Q={aurora:["极光","夜空里的光带"],tide:["海浪","浪花的纹理"],dune:["沙丘","光影的分界线"]},rt={spring:"弹簧改向",drag:"拖拽吸附",shared:"共享元素"},nt={spring:"打开慢放，中途按「反向」，观察光点折返。",drag:"慢拖或快甩滑块，也可以用左右方向键。",shared:"点照片展开，再点一次收起。试试在途中折返。"},W=t=>`<grow-button id="${t}" variant="ghost" size="sm">重置</grow-button>`;function V(t,n,i,M,p={}){return`<grow-segmented id="${t}" label="${n}" value="${M}">
    ${Object.entries(i).map(([k,m])=>`<grow-option value="${k}">${p[k]?L(p[k],17):""}${m}</grow-option>`).join("")}
  </grow-segmented>`}function it(){return`<grow-card data-lab-panel="spring" data-lab-preview>
    <grow-stack row wrap spread>
      <h2>弹簧曲线</h2>
      ${V("presets","弹簧预设",{quick:"轻快",bounce:"弹性",calm:"沉稳",custom:"自定"},"quick")}
    </grow-stack>
    <figure>
      <svg id="plot" viewBox="0 0 560 230" role="img" aria-label="弹簧位移随时间变化的曲线">
        <defs>
          <linearGradient id="subtle" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--grow-active)" stop-opacity=".19"/>
            <stop offset="100%" stop-color="var(--grow-active)" stop-opacity="0"/>
          </linearGradient>
          <clipPath id="labProgress"><rect id="labReveal" width="560" height="230"/></clipPath>
        </defs>
        <g stroke="var(--grow-line)" fill="none">
          <path d="M12 10V212H548V10M146 10V212M280 10V212M414 10V212M12 112H548M12 162H548"/>
          <path id="goal" stroke-dasharray="5 5" stroke="var(--grow-border)"/>
          <path id="labGuide" stroke="var(--grow-active)" opacity=".27" stroke-width="2"/>
          <g clip-path="url(#labProgress)">
            <path id="shade" fill="url(#subtle)" stroke="none"/>
            <path id="trace" stroke-width="2.7" stroke="var(--grow-active)" stroke-linecap="round"/>
          </g>
        </g>
        <circle id="marker" r="5.5" fill="var(--grow-active)" stroke="var(--grow-surface)" stroke-width="2"/>
      </svg>
      <figcaption>
        <span>0 ms</span>
        <span data-lab-measure aria-hidden="true"><span id="springPosition"></span> · <span id="springSpeed"></span></span>
        <span id="spanTime"></span>
      </figcaption>
    </figure>
    <div id="runway" aria-hidden="true"><span id="orb"></span></div>
    <grow-stack row spread wrap id="playActions">
      <grow-button id="replay" size="sm">${L("replay",15)}重播</grow-button>
      <grow-button id="reverse" size="sm" variant="secondary">${L("motion",16)}反向</grow-button>
      <grow-switch id="slow" label="慢放"></grow-switch>
    </grow-stack>
  </grow-card>
  <grow-card data-lab-panel="spring">
    <grow-stack gap="17" id="adjust">
      <grow-stack row spread>
        <grow-stack row gap="10"><h2>参数</h2><grow-badge id="springKind"></grow-badge></grow-stack>
        ${W("restore")}
      </grow-stack>
      <grow-slider id="mass" label="质量" min="0.5" max="2" step="0.1" value="1"></grow-slider>
      <grow-slider id="stiffness" label="刚度" min="100" max="1400" step="1" value="1024"></grow-slider>
      <grow-slider id="damping" label="阻尼" min="8" max="90" step="1" value="48"></grow-slider>
      <grow-grid columns="3" gap="10" data-stats>
        <grow-stack gap="4">阻尼比<strong id="ratio"></strong></grow-stack>
        <grow-stack gap="4">过冲<strong id="peak"></strong></grow-stack>
        <grow-stack gap="4">时长<strong id="duration"></strong></grow-stack>
      </grow-grid>
    </grow-stack>
  </grow-card>`}function st(){return`<grow-card data-lab-panel="drag" data-lab-preview hidden>
    <grow-stack row spread wrap>
      <h2>拖动滑块</h2>
      <span data-lab-state id="dragState"></span>
    </grow-stack>
    <div data-lab-field id="dockField">
      <div id="dockRail">
        <div data-lab-points aria-hidden="true">
          ${[0,1,2,3,4].map(t=>`<i style="left:${t*25}%"><span>${t+1}</span></i>`).join("")}
        </div>
        <span id="dockTail" aria-hidden="true"></span>
        <grow-button id="puck" shape="circle" aria-label="拖动滑块，点按移至下一档">
          <i aria-hidden="true" data-lab-grip></i>
        </grow-button>
      </div>
      <div data-lab-readout aria-hidden="true">
        <span>位置 <strong id="dragPosition"></strong></span>
        <span>速度 <strong id="dragSpeed"></strong></span>
      </div>
    </div>
    <grow-stack row center wrap gap="10" data-lab-actions>
      <grow-button id="dockPrev" variant="secondary" size="sm" shape="square" aria-label="向左移一档">${L("back",17)}</grow-button>
      <grow-button id="flick" size="sm">${L("pointer",16)}轻推一下</grow-button>
      <grow-button id="dockNext" variant="secondary" size="sm" shape="square" aria-label="向右移一档">${L("arrow",17)}</grow-button>
    </grow-stack>
    <span data-sr role="status" id="dockLive"></span>
  </grow-card>
  <grow-card data-lab-panel="drag" hidden>
    <grow-stack gap="17" data-lab-controls>
      <grow-stack row spread><h2>松手之后</h2>${W("dragReset")}</grow-stack>
      ${V("releaseMode","松手方式",{dock:"吸附停靠",free:"自由滑行"},"dock")}
      <grow-slider id="friction" label="滑行阻力" min="3" max="14" step=".5" value="7"></grow-slider>
      <grow-slider id="attraction" label="磁吸强度" min="0" max="100" step="5" value="55"></grow-slider>
      <grow-slider id="elasticLimit" label="越界余量（px）" min="4" max="20" step="1" value="16" hidden></grow-slider>
      <p data-lab-note id="dragNote"></p>
    </grow-stack>
  </grow-card>`}function ct(){return`<grow-card data-lab-panel="shared" data-lab-preview hidden>
    <grow-stack row wrap spread><h2>照片转场</h2><span data-lab-state id="photoState"></span></grow-stack>
    <div data-lab-field id="photoStage">
      <grow-button id="sharedPhoto" variant="ghost" aria-expanded="false">
        <img alt="" draggable="false" id="motionPhoto" width="640" height="400"/>
      </grow-button>
      <div id="photoCaption">
        <strong id="photoTitle"></strong>
        <p id="photoSubtitle"></p>
      </div>
    </div>
    <grow-stack row center data-lab-actions>
      <grow-button size="sm" id="togglePhoto">${L("layers",16)}<span>展开照片</span></grow-button>
    </grow-stack>
  </grow-card>
  <grow-card data-lab-panel="shared" hidden>
    <grow-stack gap="17" data-lab-controls>
      <grow-stack row spread><h2>转场参数</h2>${W("photoReset")}</grow-stack>
      <grow-stack gap="8"><span>照片</span>
        ${V("photoChoice","照片",Object.fromEntries(Object.entries(Q).map(([t,[n]])=>[t,n])),"aurora")}
      </grow-stack>
      <grow-slider id="photoDuration" label="时长（ms）" min="140" max="900" step="20" value="420"></grow-slider>
      ${V("photoEase","转场曲线",{smooth:"平稳收速",bouncy:"轻微回弹"},"smooth")}
      <p data-lab-note>展开与收起复用原按钮，保留键盘焦点。</p>
    </grow-stack>
  </grow-card>`}function ht(){return`<section data-page id="lab">
    <grow-stack row spread wrap gap="12" id="labHeading">
      <grow-stack row gap="15" wrap><h1>动效实验室</h1><span data-lab-name>Grow Motion</span></grow-stack>
      <grow-stack row gap="20" role="group" aria-label="仅在实验室启用的反馈" id="labFeedback">
        <grow-switch id="labSound" label="声音"></grow-switch>
        <grow-switch id="labHaptics" label="触感"></grow-switch>
      </grow-stack>
    </grow-stack>
    <grow-stack row spread wrap gap="14" id="labNavigation">
      ${V("labModes","交互实验",rt,"spring",{spring:"motion",drag:"pointer",shared:"layers"})}
      <p id="explain"></p>
    </grow-stack>
    <grow-grid id="bench" gap="20">
      ${it()}${st()}${ct()}
    </grow-grid>
    <grow-stack row wrap spread data-sectionhead>
      <grow-stack row gap="18" wrap>
        <h2>带回你的项目</h2>
        ${V("sourceMode","代码类型",{css:"CSS",js:"JavaScript"},"css")}
      </grow-stack>
      <grow-stack row gap="20" wrap>
        ${_("motion-api","安装与接口 "+L("arrow",15))}
        ${_("physics-lab","实验用法 "+L("arrow",15))}
        ${_("motion-guide","动效与可访问性 "+L("arrow",15))}
      </grow-stack>
    </grow-stack>
    <grow-code id="snippet" language="CSS"></grow-code>
    <p data-help id="codeHelp"></p>
  </section>`}function dt({$:t,on:n,media:i,cue:M,signal:p,showCode:k,state:m}){const x=["mass","stiffness","damping"];let A,g,o,b,f,c,a=1,d=0,v=t("slow").checked?.25:1;const h=r=>Math.max(0,(r-b)*v),S=t("marker"),F=t("orb"),O=t("labReveal"),H=t("springPosition"),D=t("springSpeed");function R(r,u,C){const w=12+536*C;O.setAttribute("width",w+1.5),S.setAttribute("cx",w),S.setAttribute("cy",c(r)),F.style.left=U(30+40*r,12,88,8)+"%",H.textContent=(18*r).toFixed(1)+" px",D.textContent=Math.round(18*u)+" px/s"}function T(){cancelAnimationFrame(d),d=0,R(a,0,1),t("runway").removeAttribute("data-running")}function l(r){const u=h(r);if(i.matches||document.hidden||u>=f)return T();const{value:C,velocity:w}=o.at(u);R(C,w,u/f),d=requestAnimationFrame(l)}function J(){const r=Array.from({length:241},(y,e)=>e===240?a:o.at(f*e/240).value),u=Math.min(0,...r),C=Math.max(1,...r);c=y=>212-195*(y-u)/(C-u+.08);const w=r.map((y,e)=>(e?"L":"M")+(12+536*e/240).toFixed(2)+" "+c(y).toFixed(2)).join("");t("goal").setAttribute("d","M12 "+c(a)+"H548"),t("shade").setAttribute("d",w+"V212H12Z"),t("trace").setAttribute("d",w),t("labGuide").setAttribute("d",w),t("spanTime").textContent=f+" ms",t("plot").setAttribute("aria-label","弹簧位移曲线，从 "+(18*r[0]).toFixed(1)+" 像素到 "+18*a+" 像素，时长 "+f+" 毫秒")}function N(r=!1){const u=performance.now(),C=a;if(a=r?1-a:1,r&&d){o=o.retarget(h(u),a);let w=40;for(let y=0;y<8e3;y+=4){const e=o.at(y);(Math.abs(e.value-a)>.005||Math.abs(e.velocity)>.15)&&(w=y+4)}f=20*Math.ceil(w/20)}else o=Y(r?C:0,a,A),f=g.duration;cancelAnimationFrame(d),b=u,J(),t("runway").setAttribute("data-running",""),l(u)}function G(){t("sourceMode").value!=="js"?k("CSS",g.css,"这两个变量可控制开关的完整行程。最后一个采样点校正到终点，不能保留中途改向的速度。"):k("JavaScript",`import { motionValue } from 'grow-motion/value'

const x = motionValue(0, value => {
  document.querySelector('#dot').style.translate = value + 'px 0'
}, { precision: 0.05, restSpeed: 3 })

const tuning = { mass: ${A.mass}, stiffness: ${A.stiffness}, damping: ${A.damping} }
x.to(18, tuning)
document.querySelector('#reverse').onclick = () => {
  x.to(x.target === 18 ? 0 : 18, tuning)
}`,"准备一个 #dot 和一个 #reverse 按钮。改向时保留位置和速度，卸载时调用 x.destroy()。")}function z(){A=Object.fromEntries(x.map(r=>[r,t(r).valueAsNumber])),g=X(A),t("ratio").textContent=g.ratio.toFixed(2),t("springKind").textContent=Math.abs(g.ratio-1)<1e-5?"临界阻尼":g.ratio<1?"欠阻尼":"过阻尼",t("peak").textContent=(g.peak*100).toFixed(1)+"%",t("duration").textContent=g.duration+" ms",G(),N()}function q(r){t("presets").value=r,(r==="custom"?m.custom:at[r]).forEach((C,w)=>{t(x[w]).value=C}),z()}function j(){t("playActions").hidden=i.matches,i.matches&&T()}n("presets","change",()=>q(t("presets").value));for(const r of x)n(r,"input",()=>{m.custom=x.map(u=>t(u).valueAsNumber),t("presets").value="custom",z()});n("slow","change",()=>{const r=performance.now(),u=h(r);v=t("slow").checked?.25:1,d?b=r-u/v:N()}),n("restore","click",()=>{t("slow").checked=!1,v=1,q("quick")}),n("sourceMode","change",G),n("replay","click",r=>{M(r),N()}),n("reverse","click",r=>{M(r,"snap"),N(!0)}),p.addEventListener("abort",()=>{cancelAnimationFrame(d),t("runway")?.removeAttribute("data-running")},{once:!0}),i.addEventListener("change",j,{signal:p}),document.addEventListener("visibilitychange",()=>{document.hidden&&T()},{signal:p}),z(),j()}function lt({$:t,on:n,media:i,cue:M,signal:p,showCode:k}){const m=t("dockRail"),x=t("dockField"),A=t("puck"),g=[...m.querySelectorAll("[data-lab-points] i")];let o=0,b,f=0,c=0,a=!1,d=0,v=0;const h=()=>t("releaseMode").value==="dock",S=()=>t("friction").valueAsNumber,F=()=>h()?16:t("elasticLimit").valueAsNumber,O=e=>Math.max(0,Math.min(o,e)),H=e=>Z(e,b),D=(e,s)=>Math.max(-s,Math.min(s,e)),R=e=>{t("dragState").textContent=e},l=$(0,(e,s)=>{const E=U(e,-12,o+12,9);m.style.setProperty("--dock-position",E+"px"),m.style.setProperty("--dock-tail",D(s*.065,o/3)+"px"),t("dragPosition").textContent=Math.round(E)+" px",t("dragSpeed").textContent=Math.round(s)+" px/s";for(const[P,B]of g.entries())B.toggleAttribute("data-near",Math.abs(E-b[P])<10)},{precision:.05,restSpeed:2,signal:p});function J(e=!0){const s=h()?"第 "+(b.indexOf(H(l.value))+1)+" 档":"停在 "+Math.round(100*l.value/o)+"%";R(s),e&&(t("dockLive").textContent=s)}function N(){const e=m.clientWidth;if(!e||o===e)return;const s=o?O(l.target)/o:.5;a&&(c*=e/o),o=e,b=g.map((E,P)=>o*P/4),l.set(h()&&!a?H(s*o):s*o),a?f=l.value-d:J(!1)}const G=new ResizeObserver(N);N(),G.observe(m),p.addEventListener("abort",()=>G.disconnect(),{once:!0});function z(e,s){const E=++v;R(s),e.then(P=>{!p.aborted&&E===v&&P==="finished"&&J()})}function q(e,s=l.velocity){z(l.to(e,{stiffness:570,damping:36,velocity:s}),h()?"吸附中":"移动中")}function j(e){const s=i.matches?0:D(e,o*4);h()?q(Z(l.value,b,{velocity:s,projection:1e3/S()}),s):z(l.glide(s,{min:0,max:o,limit:F(),friction:S()}),"滑行中")}function r(e){const s=U(e,0,o,F());return!h()||e<=0||e>=o?s:et(s,H(s),Math.min(32,o/9),t("attraction").valueAsNumber/100)}function u({delta:e,velocity:s}){d=e;const E=f+e,P=(r(E+.1)-r(E-.1))/.2;l.set(r(E),D(s*P,o*4))}function C(){a=!1,x.removeAttribute("data-hold")}tt(A,{signal:p,axis:"x",threshold:4,onStart(){c=h()?H(l.target):O(l.value),l.stop(),f=l.value,a=!0,x.setAttribute("data-hold",""),R("跟手中")},onMove:u,onEnd(e){u(e),C(),M(e.event,"snap"),j(l.velocity)},onCancel(){C(),!p.aborted&&q(c,0)}});function w(e,s,E=!1){if(a)return;const P=l.target,B=e>0?b.find(K=>K>P+.5):b.slice().reverse().find(K=>K<P-.5);M(s),q(B??(E?0:e>0?o:0))}n("puck","keydown",e=>{a||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key)||(e.preventDefault(),e.key==="Home"||e.key==="End"?q(e.key==="Home"?0:o):w(e.key==="ArrowRight"?1:-1,e))}),n("puck","click",e=>w(1,e,!0)),n("dockNext","click",e=>w(1,e)),n("dockPrev","click",e=>w(-1,e)),n("flick","click",e=>{if(a)return;const s=l.value<=o/2?1:-1;if(i.matches)return w(s,e);M(e,"snap"),j(s*o*2.36)});function y(){const e=h();x.toggleAttribute("data-free",!e),t("attraction").hidden=!e,t("elasticLimit").hidden=e,t("dragNote").textContent=i.matches?"松手后直接停在选定位置，拖动仍然跟手。":e?"根据松手速度预测 "+Math.round(1e3/S())+" ms 后的位置，再吸附到最近一档。":"滑行阻力越小，松手后滑得越远。越过边缘时，滑块会减速回弹。";const s=e?`const goal = snap(x.value, points, { velocity, projection: ${Math.round(1e3/S())} })
    x.to(goal, { velocity })`:`x.glide(velocity, { min: 0, max: 180, friction: ${S()}, limit: ${F()} })`;k("JavaScript",`import { motionValue, drag, rubber${e?", magnet, snap":""} } from 'grow-motion'

const el = document.querySelector('#handle')
${e?`const points = [0, 45, 90, 135, 180]
`:""}const x = motionValue(0, n => { el.style.translate = n + 'px 0' })
let start = 0
const dispose = drag(el, {
  axis: 'x',
  onStart() { x.stop(); start = x.value },
  onMove({ delta }) {
    const v = rubber(start + delta, 0, 180, ${F()})
    x.set(${e?`magnet(v, snap(v, points), 20, ${t("attraction").valueAsNumber/100})`:"v"})
  },
  onEnd({ velocity }) {
    ${s}
  },
  onCancel() { x.to(start, { velocity: 0 }) }
})`,"示例按 180 px 行程计算。让 #handle 保留 touch-action: pan-y pinch-zoom，并为它提供键盘操作。卸载时调用 dispose() 和 x.destroy()。")}n("releaseMode","change",()=>{y(),a||j(l.velocity)});for(const e of["friction","attraction","elasticLimit"])n(e,"input",()=>{y(),l.active&&j(l.velocity)});n("dragReset","click",()=>{t("releaseMode").value="dock",t("friction").value=7,t("attraction").value=55,t("elasticLimit").value=16,y(),q(o/2,0)}),i.addEventListener("change",y,{signal:p}),y()}function pt({$:t,on:n,media:i,cue:M,signal:p,showCode:k}){const m=t("photoStage"),x=t("sharedPhoto"),A=t("motionPhoto"),g=()=>t("photoEase").value==="bouncy"?"cubic-bezier(.2,.94,.3,1.2)":"cubic-bezier(.22,.8,.3,1)";let o=!1,b=0;function f(){const v=t("photoChoice").value,[h,S]=Q[v];A.src="./assets/"+v+".webp",t("photoTitle").textContent=h,t("photoSubtitle").textContent=S,x.setAttribute("aria-label",h+"照片")}function c(v){o=v,m.toggleAttribute("data-open",o),x.setAttribute("aria-expanded",String(o)),t("togglePhoto").querySelector("span").textContent=o?"收起照片":"展开照片",t("photoState").textContent=o?"已展开":"缩略图"}async function a(v){M(v);const h=++b,S=I(x,()=>c(!o),{signal:p,duration:t("photoDuration").valueAsNumber,easing:g()});i.matches||(t("photoState").textContent=o?"展开中":"收起中"),await S,!p.aborted&&h===b&&(t("photoState").textContent=o?"已展开":"缩略图")}function d(){k("JavaScript",`import { shared } from 'grow-motion/shared'

const photo = document.querySelector('#photo')
photo.addEventListener('click', () => {
  shared(photo, () => {
    const open = photo.classList.toggle('expanded')
    photo.setAttribute('aria-expanded', String(open))
  }, {
    duration: ${t("photoDuration").valueAsNumber},
    easing: '${g()}'
  })
})`,"为 #photo 和 .expanded 分别设置起始和展开布局。可以反复切换，系统开启减少动态后直接显示新布局。")}n("sharedPhoto","click",a),n("togglePhoto","click",a),n("photoChoice","change",f),n("photoDuration","input",d),n("photoEase","change",d),n("photoReset","click",()=>{t("photoChoice").value="aurora",t("photoDuration").value=420,t("photoEase").value="smooth",b++,I(x,()=>c(!1),{duration:0,signal:p}),f(),d()}),c(!1),f(),d()}function wt(t,n){const i=c=>t.querySelector("#"+c),M=matchMedia("(prefers-reduced-motion: reduce)"),p=ot({signal:n}),k=i("labSound"),m=i("labHaptics"),x={custom:[1,640,32]},A={spring:dt,drag:lt,shared:pt};let g;const o=(c,a,d)=>{i("snippet").setAttribute("language",c),i("snippet").code=a,i("codeHelp").textContent=d};function b(){const c=M.matches;i("explain").textContent=c?"系统已开启减少动态，保留直接操作与最终状态。":nt[i("labModes").value];for(const[a,d]of[[k,window.AudioContext||window.webkitAudioContext],[m,navigator.vibrate]])a.disabled=c||!d,a.title=c?"减少动态时不提供提示":d?"只在本次实验室体验中有效":"该设备不支持此反馈";c&&(k.checked=m.checked=!1,p.disable())}for(const c of[k,m])c.addEventListener("click",a=>{if(a.composedPath()[0]?.localName==="input"){if(!a.isTrusted||c.disabled)return a.preventDefault();if(!k.checked&&!m.checked)return p.disable();p.enable(a,{sound:k.checked,haptics:m.checked})||a.preventDefault()}},{signal:n});function f(){g?.abort(),g=new AbortController;const c=i("labModes").value;i("bench").dataset.experiment=c;for(const d of t.querySelectorAll("[data-lab-panel]"))d.hidden=d.dataset.labPanel!==c;i("sourceMode").hidden=c!=="spring",b();const a=g.signal;A[c]({$:i,media:M,state:x,showCode:o,signal:a,on:(d,v,h)=>i(d).addEventListener(v,h,{signal:a}),cue:(d,v)=>p.play(d,v)})}i("labModes").addEventListener("change",f,{signal:n}),n.addEventListener("abort",()=>g?.abort(),{once:!0}),M.addEventListener("change",b,{signal:n}),f()}export{wt as connectMotion,ht as motionView};
