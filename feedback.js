var $={version:1,color:{light:{canvas:"#f9fbfb",surface:"#ffffff",soft:"#edf1f2",fg:"#10161b",muted:"#56626b",line:"#dce3e5",border:"#77858c",accent:"#39e6be","on-accent":"#06251e",active:"#008567",focus:"#006b58",danger:"#ba243e",glow:"#18bca6"},dark:{canvas:"#080b0e",surface:"#11161b",soft:"#1c232a",fg:"#f1f5f6",muted:"#a0abb5",line:"#283138",border:"#788792",accent:"#6af4ce","on-accent":"#052119",active:"#5ae9c3",focus:"#6af4ce",danger:"#ff8696",glow:"#60f7d6"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function O({mass:r,stiffness:t,damping:e,sampleMs:a},i){let o=e/(2*r),s=Math.sqrt(t/r-o**2),n=Math.round(i/a);return Array.from({length:n+1},(c,u)=>{if(u===n)return 1;let m=u*i/(n*1e3);return+(1-Math.exp(-o*m)*(Math.cos(s*m)+o/s*Math.sin(s*m))).toFixed(4)})}var h=(r,t="",e="")=>Object.entries(r).map(([a,i])=>`--grow-${t}${a}:${i}${e};`).join("");function E(){let{color:r,radius:t,motion:e,space:a,type:i}=$,o=Object.fromEntries(Object.entries(e.curve).map(([u,m])=>[u,"cubic-bezier("+m+")"])),s=O(e.spring,e.durationMs.spring),n=h(r.light),c=h(r.dark);return`:where(:root){${h(o)}${h(t,"radius-","px")}${h(a,"space-","px")}${h(i,"type-","px")}${h(e.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${s});}}:where(:root,[data-grow-theme="system"]){${n}}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){${c}}}:where([data-grow-theme="system"]){color-scheme:light dark}:where([data-grow-theme="light"]){${n}color-scheme:light}:where([data-grow-theme="dark"]){${c}color-scheme:dark}`}function N(){if(document.getElementById("grow-ui-tokens"))return;let r=document.createElement("style");r.id="grow-ui-tokens",r.textContent=E(),document.head.append(r)}function l(r,t){N(),customElements.get(r)||customElements.define(r,t)}var R=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible {outline:2px solid var(--grow-focus);outline-offset:3px}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,T=new WeakMap;function p(r,t,e=""){let a=r.attachShadow({mode:"open"}),i=T.get(r.constructor);if(!i||i.html!==t||i.css!==e){let o=document.createElement("template");o.innerHTML=`<style>${R}${e}</style>${t}`,i={html:t,css:e,template:o},T.set(r.constructor,i)}return a.append(i.template.content.cloneNode(!0)),a}function q(r,t,e){return r.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:e}))}var b=`
  :host{display:block;color:var(--grow-fg);font-size:var(--grow-type-label);line-height:1.55;min-width:0;max-width:100%;overflow-wrap:anywhere}
  :host{--tone:var(--grow-focus)}
  :host([tone=error]){--tone:var(--grow-danger)}
  :host([tone=info]){--tone:var(--grow-fg)}
  :host([tone=warning]){--tone:var(--grow-fg)}
  svg{display:block;flex:none;color:var(--tone);width:1.45em;height:1.45em}
  button{min-width:44px;min-height:44px;padding:0;display:grid;place-items:center;cursor:pointer;
    border:none;background:none;border-radius:var(--grow-radius-small);color:var(--grow-muted);
    touch-action:manipulation;transition:background var(--grow-time-color),color var(--grow-time-color)}
  button:focus-visible{outline-offset:-2px}
  button:active{background:var(--grow-line);color:var(--grow-fg)}
  @media(hover:hover){button:hover{background:var(--grow-soft);color:var(--grow-fg)}}
  .sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
  :host([data-grow-idle]) *,:host([data-grow-idle]) *:after{animation-play-state:paused!important}
  @media(forced-colors:active){button{border:1px solid ButtonText}}
`,X={success:"M5 12.5 10 17 19 7",error:"M7 7 17 17M7 17 17 7",warning:"M12 6v7m0 4v.1",info:"M12 11v6m0-10v.1"},M='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',j=M+'<circle cx="12" cy="12" r="10.25"></circle><path></path></svg>',V=M+'<path d="m3 12 3-6h12l3 6v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 12h5l2 3h4l2-3h5"/><path d="M9 9h6" opacity=".5"/></svg>',P=`
  border:1px solid var(--grow-line);border-radius:var(--grow-radius-control);
  background:color-mix(in srgb,var(--tone) 5%,var(--grow-surface));
`;function d(r,t,e,a,i){let o=r.getAttribute(t),s=Number(o);return o?.trim()&&Number.isFinite(s)?Math.min(i,Math.max(a,s)):e}function f(r,...t){for(let e of t)Object.defineProperty(r.prototype,e,{get(){return this.hasAttribute(e)},set(a){this.toggleAttribute(e,!!a)}})}var v=class extends HTMLElement{static observedAttributes=["tone","heading"];get heading(){return this.getAttribute("heading")||""}set heading(t){this.setAttribute("heading",t)}get tone(){let t=this.getAttribute("tone");return Object.hasOwn(X,t)?t:this.localName==="grow-result"?"success":"info"}set tone(t){this.setAttribute("tone",t)}connectedCallback(){this.sync()}attributeChangedCallback(){this.isConnected&&this.sync()}sync(){let t=this.shadowRoot,e=t.querySelector("[part=heading]"),a=this.localName==="grow-empty"?"暂无内容":this.localName==="grow-result"?{success:"操作成功",error:"操作失败",info:"提示",warning:"请注意"}[this.tone]:"",i=this.heading||a;e.textContent!==i&&(e.textContent=i),e.hidden=!i,t.querySelector("[part=icon] path")?.setAttribute("d",X[this.tone])}},w=class extends v{static observedAttributes=[...v.observedAttributes,"closable","urgent"];constructor(){super();let t=p(this,`<div part="base">
      <div part="icon">${j}</div>
      <div part="body"><div part="message" role="status"><strong part="heading"></strong><slot></slot></div>
        <slot name="action"></slot></div>
      <button part="close" type="button" aria-label="关闭提示" hidden>${M}<path d="m6 6 12 12M18 6 6 18"/></svg></button>
    </div>`,b+`
      [part=base]{${P}display:flex;align-items:flex-start;gap:10px;padding:12px 14px}
      [part=icon]{padding-top:1px}
      [part=body]{flex:1;min-width:0}
      [part=heading]{display:block;margin-bottom:2px}
      ::slotted([slot=action]){margin-block-start:8px;max-width:100%}
      [part=close]{margin-block:-11px;margin-inline:-5px -11px}
      [part=close] svg{color:inherit;width:18px;height:18px}
      :host([tone=error]) [part=base]{border-color:color-mix(in srgb,var(--grow-danger) 42%,var(--grow-line))}
      :host([tone=warning]) [part=base]{border-inline-start:3px solid var(--grow-fg)}
      @media(forced-colors:active){[part=base]{border:1px solid CanvasText}}
    `);t.querySelector("button").onclick=()=>this.close()}sync(){super.sync(),this.shadowRoot.querySelector("button").hidden=!this.closable,this.shadowRoot.querySelector("[part=message]").setAttribute("role",this.urgent?"alert":"status")}show(){this.hidden=!1}close(){return this.hidden||!this.dispatchEvent(new Event("beforeclose",{cancelable:!0,bubbles:!0,composed:!0}))?!1:(this.hidden=!0,q(this,"close"),!0)}};f(w,"closable","urgent");l("grow-alert",w);var x=class extends v{constructor(t){super();let e=p(this,`<div part="base">
      <div part="art"><slot name="icon">${t?V:'<div part="icon">'+j+"</div>"}</slot></div>
      <div part="message"><strong part="heading"></strong><div part="description"><slot></slot></div></div>
      <slot name="action"></slot>
    </div>`,b+`
      [part=base]{display:flex;align-items:center;flex-direction:column;text-align:center;padding-block:8px}
      [part=base]>*{max-width:100%}
      [part=art]{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;
        background:color-mix(in srgb,var(--tone) 9%,var(--grow-surface));margin-bottom:12px}
      svg{width:30px;height:30px;stroke-width:1.6}
      :host(grow-empty) [part=art]{background:var(--grow-soft)}
      :host(grow-empty) svg{color:var(--grow-muted)}
      [part=heading]{font-size:var(--grow-type-body);font-weight:600}
      [part=description]{color:var(--grow-muted);margin-top:4px;max-width:40ch}
      ::slotted([slot=action]){margin-block-start:16px;max-width:100%}
      @media(prefers-reduced-motion:no-preference){
        [part=icon] path{stroke-dasharray:32;animation:draw var(--grow-time-spring) var(--grow-enter)}
        @keyframes draw{from{stroke-dashoffset:32}}
      }
    `);t||e.querySelector("[part=message]").setAttribute("role","status")}},z=class extends x{constructor(){super(!0)}},S=class extends x{constructor(){super(!1)}};l("grow-empty",z);l("grow-result",S);var L=new IntersectionObserver(r=>{for(let t of r)t.target.toggleAttribute("data-grow-idle",!t.isIntersecting)}),g=class extends HTMLElement{connectedCallback(){this.sync(),L.observe(this)}disconnectedCallback(){L.unobserve(this)}attributeChangedCallback(){this.isConnected&&this.sync()}get label(){return this.getAttribute("label")??""}set label(t){this.setAttribute("label",t)}},y=class extends g{static observedAttributes=["value","max","label","aria-label","value-text","show-value","size","ring"];constructor(){super(),p(this,`<div role="progressbar" aria-valuemin="0" part="base">
      <span part="label"></span><span part="value"></span>
      <div part="track"><div part="fill"></div></div>
      <svg viewBox="0 0 44 44" part="ring" aria-hidden="true">
        <circle cx="22" cy="22" r="19"></circle>
        <circle part="arc" cx="22" cy="22" r="19" pathLength="100"></circle>
      </svg>
    </div>`,b+`
      :host{width:100%}
      [part=base]{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:center;min-width:0}
      [part=label]{grid-column:1}
      [part=value]{grid-column:2;font-variant-numeric:tabular-nums;color:var(--grow-muted);font-size:var(--grow-type-small)}
      [part=track]{grid-column:1/-1;height:var(--grow-progress-height,7px);border-radius:99px;overflow:hidden;background:var(--grow-line)}
      [part=label]:not([hidden])~[part=track],[part=value]:not([hidden])~[part=track]{margin-top:8px}
      [part=fill]{height:100%;background:var(--grow-active);transform-origin:left;
        transform:scaleX(var(--ratio));transition:transform var(--grow-time-move) var(--grow-ease)}
      :host(:dir(rtl)) [part=fill]{transform-origin:right}
      :host([tone=error]) [part=fill]{background:var(--grow-danger)}
      svg{display:none;width:var(--size);height:auto;max-width:100%;aspect-ratio:1;grid-area:1 / 1}
      circle{fill:none;stroke-width:3.6;stroke:var(--grow-line)}
      [part=arc]{stroke:var(--grow-active);stroke-dasharray:100;stroke-dashoffset:var(--offset);
        transform-origin:50% 50%;transform:rotate(-90deg);transition:stroke-dashoffset var(--grow-time-move) var(--grow-ease)}
      :host([tone=error]) [part=arc]{stroke:var(--grow-danger)}
      :host([ring]){display:inline-block;width:auto;vertical-align:middle}
      :host([ring]) [part=base]{grid-template-columns:minmax(0,1fr);justify-items:center}
      :host([ring]) [part=label]{grid-row:2;margin-top:6px;text-align:center}
      :host([ring]) [part=value]{grid-area:1 / 1;z-index:1;color:var(--grow-fg)}
      :host([ring]) [part=track]{display:none}
      :host([ring]) svg{display:block}
      [data-busy] [part=fill]{transform:scaleX(.36);animation:slide 1.1s ease-in-out infinite alternate}
      [data-busy] svg{animation:spin .9s linear infinite}
      :host(:dir(rtl)) [data-busy] [part=fill]{animation-name:back}
      @keyframes slide{to{transform:translateX(64%) scaleX(.36)}}
      @keyframes back{to{transform:translateX(-64%) scaleX(.36)}}
      @keyframes spin{to{transform:rotate(1turn)}}
      @media(forced-colors:active){[part=track]{background:Canvas;border:1px solid CanvasText}
        [part=fill]{background:Highlight!important}circle{stroke:GrayText}[part=arc]{stroke:Highlight!important}}
    `)}get max(){return d(this,"max",100,0,Number.MAX_VALUE)||100}set max(t){this.setAttribute("max",t)}get value(){return d(this,"value",null,0,this.max)}set value(t){t==null?this.removeAttribute("value"):this.setAttribute("value",t)}get showValue(){return this.hasAttribute("show-value")}set showValue(t){this.toggleAttribute("show-value",!!t)}get valueText(){return this.getAttribute("value-text")??""}set valueText(t){this.setAttribute("value-text",t)}sync(){let t=this.shadowRoot,e=t.querySelector("[role=progressbar]"),a=t.querySelector("[part=label]"),i=t.querySelector("[part=value]"),o=this.value,s=this.max,n=o===null?.36:o/s,c=o===null,u=c?"…":(o===s?100:Math.min(99,Math.round(n*100)))+"%";e.setAttribute("aria-label",this.label||this.getAttribute("aria-label")||"进度"),e.setAttribute("aria-valuemax",s),c?e.removeAttribute("aria-valuenow"):e.setAttribute("aria-valuenow",o),this.valueText?e.setAttribute("aria-valuetext",this.valueText):e.removeAttribute("aria-valuetext"),e.toggleAttribute("data-busy",c),e.style.setProperty("--size",d(this,"size",72,this.showValue?56:24,320)+"px"),e.style.setProperty("--ratio",n),e.style.setProperty("--offset",100-n*100),a.textContent=this.label,a.hidden=!this.label,i.textContent=u,i.hidden=!this.showValue}};f(y,"ring");l("grow-progress",y);var k=class extends g{static observedAttributes=["size","label","aria-label","delay","decorative","hidden"];#t;constructor(){super(),p(this,'<span part="base" role="status"><i part="ring" aria-hidden="true"></i><span part="label"></span></span>',b+`
      :host{display:inline-block;vertical-align:middle}
      [part=base]{display:flex;align-items:center;gap:8px}
      [data-wait]{visibility:hidden}
      i{display:block;width:var(--size);height:var(--size);flex:none;
        border:var(--width) solid var(--grow-line);border-inline-start-color:var(--grow-active);
        border-block-start-color:var(--grow-active);border-radius:50%;animation:spin .9s linear infinite}
      @keyframes spin{to{transform:rotate(1turn)}}
      @media(forced-colors:active){i{border-color:GrayText;border-top-color:Highlight}}
    `)}get delay(){return d(this,"delay",0,0,6e4)}set delay(t){this.setAttribute("delay",t)}get size(){return d(this,"size",20,12,96)}set size(t){this.setAttribute("size",t)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.#t)}attributeChangedCallback(t){this.isConnected&&this.sync(t==="delay"||t==="hidden")}sync(t=!0){let e=this.shadowRoot,a=e.querySelector("[part=base]"),i=e.querySelector("[part=label]");a.style.setProperty("--size",this.size+"px"),a.style.setProperty("--width",Math.max(2,this.size/10)+"px"),a.setAttribute("aria-hidden",String(this.decorative)),i.classList.toggle("sr",!this.label),i.textContent=this.label||this.getAttribute("aria-label")||"加载中",t&&(clearTimeout(this.#t),a.toggleAttribute("data-wait",this.delay>0),this.delay&&!this.hidden&&(this.#t=setTimeout(()=>a.removeAttribute("data-wait"),this.delay)))}};f(k,"decorative");l("grow-spinner",k);var A=class extends g{static observedAttributes=["lines","label","avatar","height","loaded","shape"];constructor(){super(),p(this,`<div part="placeholder"><div part="avatar"></div><div part="lines"></div></div>
      <span class="sr" role="status"></span><div part="content"><slot></slot></div>`,b+`
      :host{width:100%}
      [part=placeholder]{display:flex;gap:12px;align-items:flex-start;overflow:hidden}
      [part=lines]{display:grid;flex:1;gap:10px;min-width:0}
      i,[part=avatar]{display:block;position:relative;overflow:hidden;
        background:color-mix(in srgb,var(--grow-fg) 8%,var(--grow-surface));border-radius:6px;height:12px}
      [part=avatar]{width:40px;height:40px;flex:none;border-radius:50%}
      i:nth-child(2n){width:88%}
      i:last-child:not(:first-child){width:62%}
      :host([shape=rect]) i,:host([shape=circle]) i{height:var(--height);border-radius:var(--grow-radius-control)}
      :host([shape=circle]) i{width:var(--height);max-width:100%;height:auto;aspect-ratio:1;border-radius:50%}
      i:after,[part=avatar]:after{content:'';position:absolute;inset:0;
        background:linear-gradient(105deg,transparent 20%,color-mix(in srgb,var(--grow-surface) 70%,transparent),transparent 80%);
        animation:shimmer 1.2s ease-in-out infinite}
      @keyframes shimmer{from{transform:translateX(-110%)}to{transform:translateX(110%)}}
      @media(prefers-reduced-motion:reduce){i:after,[part=avatar]:after{display:none}}
      @media(forced-colors:active){i,[part=avatar]{border:1px solid GrayText}i:after,[part=avatar]:after{display:none}}
    `)}get lines(){return Math.floor(d(this,"lines",3,1,12))}set lines(t){this.setAttribute("lines",t)}sync(){let t=this.shadowRoot,e=t.querySelector("[part=placeholder]"),a=t.querySelector("[part=lines]"),i=this.getAttribute("shape"),o=i==="rect"||i==="circle",s=o?1:this.lines;for(e.style.setProperty("--height",d(this,"height",i==="circle"?44:96,8,720)+"px"),e.setAttribute("aria-hidden","true"),e.hidden=this.loaded,t.querySelector("[part=avatar]").hidden=!this.avatar||o;a.childElementCount<s;)a.append(document.createElement("i"));for(;a.childElementCount>s;)a.lastElementChild.remove();t.querySelector("[part=content]").hidden=!this.loaded,t.querySelector("[role=status]").textContent=this.loaded?"":this.label}};f(A,"avatar","loaded");l("grow-skeleton",A);var C=class extends g{static observedAttributes=["label","aria-label","paused","speed"];#t;#e;#n;#r;#a;#i;#o=new ResizeObserver(()=>{cancelAnimationFrame(this.#i),this.#i=requestAnimationFrame(()=>this.#s())});constructor(){super();let t=p(this,`<div role="region" part="base">
      ${M}<path d="M4 10v4h4l10 5V5L8 10zM8 14l2 6h3l-1-4M21 10v4"/></svg>
      <div part="track"><div part="viewport"><div part="message"><slot></slot></div></div>
        <button part="toggle" type="button" hidden><i aria-hidden="true"></i></button></div>
      <slot name="action"></slot>
    </div>`,b+`
      :host{width:100%}
      [part=base]{${P}display:flex;align-items:center;gap:10px;min-height:48px;padding-inline:12px}
      [part=track]{display:flex;flex:1;min-width:0;min-height:44px;align-items:center}
      [part=viewport]{flex:1;min-width:0;overflow:hidden}
      [part=message]{width:max-content;white-space:nowrap}
      [data-scroll] [part=message]{animation:marquee var(--duration) linear infinite alternate}
      :host([paused]) [part=message],[part=viewport]:hover [part=message],[part=viewport]:focus-within [part=message]{
        animation-play-state:paused}
      button i{border-inline:3px solid currentColor;width:11px;height:13px}
      :host([paused]) button i{border:7px solid transparent;border-inline-start:11px solid currentColor;
        border-inline-end:none;width:0;height:0}
      ::slotted([slot=action]){max-width:40%}
      :host(:dir(rtl)) [part=track]{--direction:-1}
      @keyframes marquee{0%,8%{transform:translateX(0)}92%,100%{transform:translateX(calc(var(--shift)*var(--direction,1)))}}
      @media(prefers-reduced-motion:reduce){
        [part=message]{width:auto;white-space:normal}
        [part=base]{padding-block:8px}
        button{display:none}
      }
    `);this.#t=t.querySelector("[part=base]"),this.#e=t.querySelector("[part=track]"),this.#n=t.querySelector("[part=viewport]"),this.#r=t.querySelector("[part=message]"),this.#a=t.querySelector("button"),this.#a.onclick=()=>{this.paused=!this.paused,q(this,"change",{paused:this.paused})},t.querySelector("slot").addEventListener("slotchange",()=>this.#s())}get speed(){return d(this,"speed",42,10,200)}set speed(t){this.setAttribute("speed",t)}pause(){this.paused=!0}play(){this.paused=!1}connectedCallback(){super.connectedCallback(),this.#o.observe(this.#e),this.#o.observe(this.#r)}disconnectedCallback(){super.disconnectedCallback(),this.#o.disconnect(),cancelAnimationFrame(this.#i)}sync(){this.#t.setAttribute("aria-label",this.label||this.getAttribute("aria-label")||"公告"),this.#a.setAttribute("aria-label",this.paused?"继续滚动":"暂停滚动"),this.#s()}#s(){if(!this.isConnected)return;let t=this.#e.clientWidth,e=t>0&&this.#r.scrollWidth>t;if(this.#a.hidden=!e,this.#e.toggleAttribute("data-scroll",e),!e)return;let a=this.#r.scrollWidth-this.#n.clientWidth;this.#e.style.setProperty("--shift",-a+"px"),this.#e.style.setProperty("--duration",Math.max(3,a/this.speed/.84)+"s")}};f(C,"paused");l("grow-notice-bar",C);export{w as GrowAlert,z as GrowEmpty,C as GrowNoticeBar,y as GrowProgress,S as GrowResult,A as GrowSkeleton,k as GrowSpinner};
