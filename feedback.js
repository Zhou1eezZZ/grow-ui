var q={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function R({mass:r,stiffness:t,damping:e,sampleMs:o},a){let i=e/(2*r),s=Math.sqrt(t/r-i**2),n=Math.round(a/o);return Array.from({length:n+1},(m,v)=>{if(v===n)return 1;let M=v*a/(n*1e3);return+(1-Math.exp(-i*M)*(Math.cos(s*M)+i/s*Math.sin(s*M))).toFixed(4)})}var u=(r,t="",e="")=>Object.entries(r).map(([o,a])=>`--grow-${t}${o}:${a}${e};`).join("");function _(){let{light:r,dark:t}=q.color,e="--grow-day:initial;--grow-night: ;color-scheme:light;",o="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+e+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+o+'}}:where([data-grow-theme="light"]){'+e+'}:where([data-grow-theme="dark"]){'+o+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(r).map(a=>"--grow-"+a+":var(--grow-day,var(--grow-light-"+a+","+r[a]+")) var(--grow-night,var(--grow-dark-"+a+","+t[a]+"));").join("")+"}"}function T(){let{radius:r,motion:t,space:e,type:o}=q,a=Object.fromEntries(Object.entries(t.curve).map(([s,n])=>[s,"cubic-bezier("+n+")"])),i=R(t.spring,t.durationMs.spring);return`:where(:root){${u(a)}${u(r,"radius-","px")}${u(e,"space-","px")}${u(o,"type-","px")}${u(t.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${i});}}`+_()}function F(){if(document.getElementById("grow-ui-tokens"))return;let r=document.createElement("style");r.id="grow-ui-tokens",r.textContent=T(),document.head.append(r)}function l(r,t){F(),customElements.get(r)||customElements.define(r,t)}var I=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,j=new WeakMap;function c(r,t,e=""){let o=r.attachShadow({mode:"open"}),a=j.get(r.constructor);if(!a||a.html!==t||a.css!==e){let i=document.createElement("template");i.innerHTML=`<style>${I}${e}</style>${t}`,a={html:t,css:e,template:i},j.set(r.constructor,a)}return o.append(a.template.content.cloneNode(!0)),o}function z(r,t,e){return r.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:e}))}var S="padding:6px;background-clip:content-box;border-radius:calc(var(--grow-radius-control) - 1px)",J=`
  .frame{display:flex;align-items:center;min-width:0;min-height:46px;overflow:clip;
    border:1px solid var(--grow-border);border-radius:var(--grow-radius-control);
    background:var(--grow-surface) padding-box;box-shadow:inset 0 1px 2px #00000008;
    transition:border-color var(--grow-time-press),background-color var(--grow-time-color)}
  .frame:has([aria-invalid=true]){--_focus:var(--grow-danger);border-color:var(--_focus)}
  .frame:has([aria-expanded=true]){border-color:var(--_focus)}
  .frame:has(.text:focus-visible){outline:2px solid var(--_focus);outline-offset:2px;border-color:var(--_focus)}
  .frame button:has(>svg:only-child){${S}}
`;var p=`
  :host{display:block;color:var(--grow-fg);font-size:var(--grow-type-label);line-height:1.55;min-width:0;max-width:100%;overflow-wrap:anywhere}
  :host{--tone:var(--grow-focus)}
  :host([tone=error]){--tone:var(--grow-danger)}
  :host([tone=info]){--tone:var(--grow-info)}
  :host([tone=success]){--tone:var(--grow-success)}
  :host([tone=warning]){--tone:var(--grow-warning)}
  svg{display:block;flex:none;color:var(--tone);width:1.45em;height:1.45em}
  button{min-width:44px;min-height:44px;padding:0;display:grid;place-items:center;cursor:pointer;
    border:none;background:none;border-radius:var(--grow-radius-small);color:var(--grow-muted);
    touch-action:manipulation;transition:background var(--grow-time-color),color var(--grow-time-color)}
  button:focus-visible{outline-offset:-2px}
  button:active{background-color:var(--grow-line);color:var(--grow-fg)}
  @media(hover:hover){button:hover{background-color:var(--grow-soft);color:var(--grow-fg)}}
  .sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
  :host([data-grow-idle]) *,:host([data-grow-idle]) *:after{animation-play-state:paused!important}
  @media(forced-colors:active){button{border:1px solid ButtonText}}
`,L={success:"M5 12.5 10 17 19 7",error:"M7 7 17 17M7 17 17 7",warning:"M12 6v7m0 4v.1",info:"M12 11v6m0-10v.1"},C='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',O=C+'<circle cx="12" cy="12" r="10.25"></circle><path></path></svg>',N=C+'<path d="m3 12 3-6h12l3 6v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 12h5l2 3h4l2-3h5"/><path d="M9 9h6" opacity=".5"/></svg>',P=`
  border:1px solid var(--grow-line);border-radius:var(--grow-radius-control);
  background:color-mix(in srgb,var(--tone) 5%,var(--grow-surface));
`;function d(r,t,e,o,a){let i=r.getAttribute(t),s=Number(i);return i?.trim()&&Number.isFinite(s)?Math.min(a,Math.max(o,s)):e}function b(r,...t){for(let e of t)Object.defineProperty(r.prototype,e,{get(){return this.hasAttribute(e)},set(o){this.toggleAttribute(e,!!o)}})}var g=class extends HTMLElement{static observedAttributes=["tone","heading"];get heading(){return this.getAttribute("heading")||""}set heading(t){this.setAttribute("heading",t)}get tone(){let t=this.getAttribute("tone");return Object.hasOwn(L,t)?t:this.localName==="grow-result"?"success":"info"}set tone(t){this.setAttribute("tone",t)}connectedCallback(){this.sync()}attributeChangedCallback(){this.isConnected&&this.sync()}sync(){let t=this.shadowRoot,e=t.querySelector("[part=heading]"),o=this.localName==="grow-empty"?"暂无内容":this.localName==="grow-result"?{success:"操作成功",error:"操作失败",info:"提示",warning:"请注意"}[this.tone]:"",a=this.heading||o;e.textContent!==a&&(e.textContent=a),e.hidden=!a,t.querySelector("[part=icon] path")?.setAttribute("d",L[this.tone])}},f=class extends g{static observedAttributes=[...g.observedAttributes,"closable","urgent"];constructor(){super();let t=c(this,`<div part="base">
      <div part="icon">${O}</div>
      <div part="body"><div part="message" role="status"><strong part="heading"></strong><slot></slot></div>
        <slot name="action"></slot></div>
      <button part="close" type="button" aria-label="关闭提示" hidden>${C}<path d="m6 6 12 12M18 6 6 18"/></svg></button>
    </div>`,p+`
      [part=base]{${P}display:flex;align-items:flex-start;gap:10px;padding:12px 14px}
      [part=icon]{padding-top:1px}
      [part=body]{flex:1;min-width:0}
      [part=heading]{display:block;margin-bottom:2px}
      ::slotted([slot=action]){margin-block-start:8px;max-width:100%}
      [part=close]{margin-block:-11px;margin-inline:-5px -11px;${S}}
      [part=close] svg{color:inherit;width:18px;height:18px}
      :host([tone=error]) [part=base]{border-color:color-mix(in srgb,var(--grow-danger) 42%,var(--grow-line))}
      :host([tone=warning]) [part=base]{border-inline-start:3px solid var(--grow-warning)}
      @media(forced-colors:active){[part=base]{border:1px solid CanvasText}}
    `);t.querySelector("button").onclick=()=>this.close()}sync(){super.sync(),this.shadowRoot.querySelector("button").hidden=!this.closable,this.shadowRoot.querySelector("[part=message]").setAttribute("role",this.urgent?"alert":"status")}show(){this.hidden=!1}close(){return this.hidden||!this.dispatchEvent(new Event("beforeclose",{cancelable:!0,bubbles:!0,composed:!0}))?!1:(this.hidden=!0,z(this,"close"),!0)}};b(f,"closable","urgent");l("grow-alert",f);var w=class extends g{constructor(t){super();let e=c(this,`<div part="base">
      <div part="art"><slot name="icon">${t?N:'<div part="icon">'+O+"</div>"}</slot></div>
      <div part="message"><strong part="heading"></strong><div part="description"><slot></slot></div></div>
      <slot name="action"></slot>
    </div>`,p+`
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
    `);t||e.querySelector("[part=message]").setAttribute("role","status")}},$=class extends w{constructor(){super(!0)}},E=class extends w{constructor(){super(!1)}};l("grow-empty",$);l("grow-result",E);var X=new IntersectionObserver(r=>{for(let t of r)t.target.toggleAttribute("data-grow-idle",!t.isIntersecting)}),h=class extends HTMLElement{connectedCallback(){this.sync(),X.observe(this)}disconnectedCallback(){X.unobserve(this)}attributeChangedCallback(){this.isConnected&&this.sync()}get label(){return this.getAttribute("label")??""}set label(t){this.setAttribute("label",t)}},x=class extends h{static observedAttributes=["value","max","label","aria-label","value-text","show-value","size","ring"];constructor(){super(),c(this,`<div role="progressbar" aria-valuemin="0" part="base">
      <span part="label"></span><span part="value"></span>
      <div part="track"><div part="fill"></div></div>
      <svg viewBox="0 0 44 44" part="ring" aria-hidden="true">
        <circle cx="22" cy="22" r="19"></circle>
        <circle part="arc" cx="22" cy="22" r="19" pathLength="100"></circle>
      </svg>
    </div>`,p+`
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
    `)}get max(){return d(this,"max",100,0,Number.MAX_VALUE)||100}set max(t){this.setAttribute("max",t)}get value(){return d(this,"value",null,0,this.max)}set value(t){t==null?this.removeAttribute("value"):this.setAttribute("value",t)}get showValue(){return this.hasAttribute("show-value")}set showValue(t){this.toggleAttribute("show-value",!!t)}get valueText(){return this.getAttribute("value-text")??""}set valueText(t){this.setAttribute("value-text",t)}sync(){let t=this.shadowRoot,e=t.querySelector("[role=progressbar]"),o=t.querySelector("[part=label]"),a=t.querySelector("[part=value]"),i=this.value,s=this.max,n=i===null?.36:i/s,m=i===null,v=m?"…":(i===s?100:Math.min(99,Math.round(n*100)))+"%";e.setAttribute("aria-label",this.label||this.getAttribute("aria-label")||"进度"),e.setAttribute("aria-valuemax",s),m?e.removeAttribute("aria-valuenow"):e.setAttribute("aria-valuenow",i),this.valueText?e.setAttribute("aria-valuetext",this.valueText):e.removeAttribute("aria-valuetext"),e.toggleAttribute("data-busy",m),e.style.setProperty("--size",d(this,"size",72,this.showValue?56:24,320)+"px"),e.style.setProperty("--ratio",n),e.style.setProperty("--offset",100-n*100),o.textContent=this.label,o.hidden=!this.label,a.textContent=v,a.hidden=!this.showValue}};b(x,"ring");l("grow-progress",x);var y=class extends h{static observedAttributes=["size","label","aria-label","delay","decorative","hidden"];#t;constructor(){super(),c(this,'<span part="base" role="status"><i part="ring" aria-hidden="true"></i><span part="label"></span></span>',p+`
      :host{display:inline-block;vertical-align:middle}
      [part=base]{display:flex;align-items:center;gap:8px}
      [data-wait]{visibility:hidden}
      i{display:block;width:var(--size);height:var(--size);flex:none;
        border:var(--width) solid var(--grow-line);border-inline-start-color:var(--grow-active);
        border-block-start-color:var(--grow-active);border-radius:50%;animation:spin .9s linear infinite}
      @keyframes spin{to{transform:rotate(1turn)}}
      @media(forced-colors:active){i{border-color:GrayText;border-top-color:Highlight}}
    `)}get delay(){return d(this,"delay",0,0,6e4)}set delay(t){this.setAttribute("delay",t)}get size(){return d(this,"size",20,12,96)}set size(t){this.setAttribute("size",t)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.#t)}attributeChangedCallback(t){this.isConnected&&this.sync(t==="delay"||t==="hidden")}sync(t=!0){let e=this.shadowRoot,o=e.querySelector("[part=base]"),a=e.querySelector("[part=label]");o.style.setProperty("--size",this.size+"px"),o.style.setProperty("--width",Math.max(2,this.size/10)+"px"),o.setAttribute("aria-hidden",String(this.decorative)),a.classList.toggle("sr",!this.label),a.textContent=this.label||this.getAttribute("aria-label")||"加载中",t&&(clearTimeout(this.#t),o.toggleAttribute("data-wait",this.delay>0),this.delay&&!this.hidden&&(this.#t=setTimeout(()=>o.removeAttribute("data-wait"),this.delay)))}};b(y,"decorative");l("grow-spinner",y);var k=class extends h{static observedAttributes=["lines","label","avatar","height","loaded","shape"];constructor(){super(),c(this,`<div part="placeholder"><div part="avatar"></div><div part="lines"></div></div>
      <span class="sr" role="status"></span><div part="content"><slot></slot></div>`,p+`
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
    `)}get lines(){return Math.floor(d(this,"lines",3,1,12))}set lines(t){this.setAttribute("lines",t)}sync(){let t=this.shadowRoot,e=t.querySelector("[part=placeholder]"),o=t.querySelector("[part=lines]"),a=this.getAttribute("shape"),i=a==="rect"||a==="circle",s=i?1:this.lines;for(e.style.setProperty("--height",d(this,"height",a==="circle"?44:96,8,720)+"px"),e.setAttribute("aria-hidden","true"),e.hidden=this.loaded,t.querySelector("[part=avatar]").hidden=!this.avatar||i;o.childElementCount<s;)o.append(document.createElement("i"));for(;o.childElementCount>s;)o.lastElementChild.remove();t.querySelector("[part=content]").hidden=!this.loaded,t.querySelector("[role=status]").textContent=this.loaded?"":this.label}};b(k,"avatar","loaded");l("grow-skeleton",k);var A=class extends h{static observedAttributes=["label","aria-label","paused","speed"];#t;#e;#n;#r;#a;#o;#i=new ResizeObserver(()=>{cancelAnimationFrame(this.#o),this.#o=requestAnimationFrame(()=>this.#s())});constructor(){super();let t=c(this,`<div role="region" part="base">
      ${C}<path d="M4 10v4h4l10 5V5L8 10zM8 14l2 6h3l-1-4M21 10v4"/></svg>
      <div part="track"><div part="viewport"><div part="message"><slot></slot></div></div>
        <button part="toggle" type="button" hidden><i aria-hidden="true"></i></button></div>
      <slot name="action"></slot>
    </div>`,p+`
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
    `);this.#t=t.querySelector("[part=base]"),this.#e=t.querySelector("[part=track]"),this.#n=t.querySelector("[part=viewport]"),this.#r=t.querySelector("[part=message]"),this.#a=t.querySelector("button"),this.#a.onclick=()=>{this.paused=!this.paused,z(this,"change",{paused:this.paused})},t.querySelector("slot").addEventListener("slotchange",()=>this.#s())}get speed(){return d(this,"speed",42,10,200)}set speed(t){this.setAttribute("speed",t)}pause(){this.paused=!0}play(){this.paused=!1}connectedCallback(){super.connectedCallback(),this.#i.observe(this.#e),this.#i.observe(this.#r)}disconnectedCallback(){super.disconnectedCallback(),this.#i.disconnect(),cancelAnimationFrame(this.#o)}sync(){this.#t.setAttribute("aria-label",this.label||this.getAttribute("aria-label")||"公告"),this.#a.setAttribute("aria-label",this.paused?"继续滚动":"暂停滚动"),this.#s()}#s(){if(!this.isConnected)return;let t=this.#e.clientWidth,e=t>0&&this.#r.scrollWidth>t;if(this.#a.hidden=!e,this.#e.toggleAttribute("data-scroll",e),!e)return;let o=this.#r.scrollWidth-this.#n.clientWidth;this.#e.style.setProperty("--shift",-o+"px"),this.#e.style.setProperty("--duration",Math.max(3,o/this.speed/.84)+"s")}};b(A,"paused");l("grow-notice-bar",A);export{f as GrowAlert,$ as GrowEmpty,A as GrowNoticeBar,x as GrowProgress,E as GrowResult,k as GrowSkeleton,y as GrowSpinner};
