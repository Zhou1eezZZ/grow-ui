var F={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function it({mass:s,stiffness:t,damping:e,sampleMs:i},r){let a=e/(2*s),o=Math.sqrt(t/s-a**2),n=Math.round(r/i);return Array.from({length:n+1},($,x)=>{if(x===n)return 1;let g=x*r/(n*1e3);return+(1-Math.exp(-a*g)*(Math.cos(o*g)+a/o*Math.sin(o*g))).toFixed(4)})}var w=(s,t="",e="")=>Object.entries(s).map(([i,r])=>`--grow-${t}${i}:${r}${e};`).join("");function rt(){let{light:s,dark:t}=F.color,e="--grow-day:initial;--grow-night: ;color-scheme:light;",i="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+e+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+i+'}}:where([data-grow-theme="light"]){'+e+'}:where([data-grow-theme="dark"]){'+i+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(s).map(r=>"--grow-"+r+":var(--grow-day,var(--grow-light-"+r+","+s[r]+")) var(--grow-night,var(--grow-dark-"+r+","+t[r]+"));").join("")+"}"}function Z(){let{radius:s,motion:t,space:e,type:i}=F,r=Object.fromEntries(Object.entries(t.curve).map(([o,n])=>[o,"cubic-bezier("+n+")"])),a=it(t.spring,t.durationMs.spring);return`:where(:root){${w(r)}${w(s,"radius-","px")}${w(e,"space-","px")}${w(i,"type-","px")}${w(t.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${a});}}`+rt()}function at(){if(document.getElementById("grow-ui-tokens"))return;let s=document.createElement("style");s.id="grow-ui-tokens",s.textContent=Z(),document.head.append(s)}function l(s,t){at(),customElements.get(s)||customElements.define(s,t)}var st=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,J=new WeakMap;function d(s,t,e=""){let i=s.attachShadow({mode:"open"}),r=J.get(s.constructor);if(!r||r.html!==t||r.css!==e){let a=document.createElement("template");a.innerHTML=`<style>${st}${e}</style>${t}`,r={html:t,css:e,template:a},J.set(s.constructor,r)}return i.append(r.template.content.cloneNode(!0)),i}function f(s,t,e){return s.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:e}))}var O=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;function T(s,t,e){let i=s.animate(t,e),r=matchMedia("(prefers-reduced-motion:reduce)"),a=()=>i.cancel(),o=()=>r.removeEventListener("change",a);return r.matches?a():r.addEventListener("change",a),i.finished.then(o,o),i}var m=`
  :host{display:block;min-width:0;max-width:100%;color:var(--grow-fg);font-size:var(--grow-type-label);
    line-height:1.5;overflow-wrap:anywhere}
  button,a{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;padding:0;
    cursor:pointer;background:none;color:inherit;text-decoration:none;touch-action:manipulation;
    min-width:44px;min-height:44px;border-radius:var(--grow-radius-control);
    transition:color var(--grow-time-color),background-color var(--grow-time-color)}
  button:focus-visible,a:focus-visible{outline-offset:-2px}
  button:disabled,[aria-disabled=true]{cursor:not-allowed;opacity:.52}
  svg{display:block;flex:none;pointer-events:none}
  @media(hover:hover){button:enabled:hover,a[href]:hover{background-color:var(--grow-soft)}}
  @media(forced-colors:active){button{border:1px solid ButtonText}}
`,v=s=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${s}"/></svg>`,h=(s,t=[],e=[])=>{for(let i of[...t,...e]){let r=e.includes(i);Object.defineProperty(s.prototype,i,{get(){return r?this.hasAttribute(i):this.getAttribute(i)??""},set(a){r?this.toggleAttribute(i,!!a):a==null?this.removeAttribute(i):this.setAttribute(i,a)}})}};function b(s,t,e,i,r){let a=s.getAttribute(t);return a?.trim()&&Number.isFinite(+a)?Math.max(i,Math.min(+a,r)):e}function G(s,t,e){return s.dispatchEvent(new CustomEvent(t,{detail:e,cancelable:!0,bubbles:!0,composed:!0}))}var c=class extends HTMLElement{connectedCallback(){this.sync()}attributeChangedCallback(t){this.isConnected&&this.sync(t)}},y=class extends c{#t;#i;#e=0;#r="empty";get state(){return this.#r}get image(){return this.#t}load(t=!1){let e=this.src.trim();if(!t&&e===this.#i||(this.#i=e,this.#t&&(this.#t.onload=this.#t.onerror=null,this.#t.remove(),this.#t=null),this.#r=e?"loading":"empty",this.present(),!e))return;let i=this.#t=document.createElement("img");i.part.add("image"),i.alt="",i.decoding="async",this.getAttribute("loading")==="lazy"&&(i.loading="lazy");let r=o=>{this.#t===i&&(this.#r=o?"ready":"error",this.present(),f(this,o?"load":"error",{src:e}))};i.onload=()=>r(!0),i.onerror=()=>r(!1),this.shadowRoot.querySelector("[part=frame]").append(i);let a=t&&!e.includes("#")&&!/^(?:blob|data):/i.test(e);i.src=a?e+"#grow-retry-"+ ++this.#e:e}disconnectedCallback(){this.#r==="loading"&&(this.#t.onload=this.#t.onerror=null,this.#t.remove(),this.#t=this.#i=null,this.#r="empty")}};h(y,["src"]);var k={online:"在线",away:"离开",busy:"忙碌",offline:"离线"},D=["mint","peach","blue","lilac"],I;function ot(s){if(!s)return"";Intl.Segmenter&&(I??=new Intl.Segmenter(void 0,{granularity:"grapheme"}));let t=r=>I?Array.from(I.segment(r),a=>a.segment):Array.from(r),e=s.split(/\s+/);if(e.length>1)return(t(e[0])[0]+t(e.at(-1))[0]).toLocaleUpperCase();let i=t(s);return/[\u3400-\u9fff]/u.test(s)?i.slice(-2).join(""):i[0].toLocaleUpperCase()}var A=class extends y{static observedAttributes=["name","src","color","status","aria-label","size","decorative"];constructor(){super(),d(this,`<span part="base"><span part="frame"><span part="initials"></span>
      ${v("M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21c0-9 16-9 16 0")}</span>
      <span part="status" aria-hidden="true"></span></span>`,m+`
      :host{display:inline-flex;vertical-align:middle;flex:none}
      [part=base]{--s:var(--grow-avatar-size,var(--own-size));position:relative;display:inline-grid;
        width:var(--s);height:var(--s);max-width:100%;border-radius:50%}
      [part=frame]{overflow:hidden;display:grid;place-items:center;position:relative;border-radius:inherit;
        --tint:var(--grow-accent);color:var(--grow-fg);
        background:linear-gradient(145deg,#ffffff19,transparent),color-mix(in srgb,var(--tint) 32%,var(--grow-surface));
        box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--grow-fg) 8%,transparent)}
      [data-color=blue] [part=frame]{--tint:#648ef4}
      [data-color=peach] [part=frame]{--tint:#f99859}
      [data-color=lilac] [part=frame]{--tint:#ab88f5}
      :host([square]) [part=base]{border-radius:29%}
      [part=initials]{font-size:calc(var(--s)*.34);font-weight:600;line-height:1;white-space:nowrap}
      [part=initials]:empty{display:none}
      [part=initials]:not(:empty)+svg{display:none}
      svg{width:56%;height:56%;color:var(--grow-muted)}
      img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity var(--grow-time-color)}
      [data-ready] img{opacity:1}
      [data-ready] [part=initials],[data-ready] svg{visibility:hidden}
      [part=status]{position:absolute;inset-inline-end:1%;bottom:1%;border:2px solid var(--grow-surface);
        border-radius:50%;width:clamp(10px,28%,26px);aspect-ratio:1;display:grid;place-items:center;
        background:var(--grow-active);color:var(--grow-surface)}
      :host([status=busy]) [part=status]{background:var(--grow-danger)}
      :host([status=busy]) [part=status]:after{content:'';width:65%;height:2px;background:currentColor}
      :host([status=offline]) [part=status]{background:var(--grow-surface);box-shadow:inset 0 0 0 2px var(--grow-border)}
      :host([status=away]) [part=status]{background:var(--grow-muted)}
      :host([status=away]) [part=status]:after{content:'';width:66%;height:66%;border-radius:50%;
        transform:translate(-16%,-16%);background:currentColor}
      @media(forced-colors:active){[part=frame]{border:1px solid CanvasText}[part=status]{outline:1px solid CanvasText}}
    `)}get size(){return b(this,"size",44,20,180)}set size(t){this.setAttribute("size",t)}sync(){let t=this.name.trim(),e=ot(t),i=this.shadowRoot.querySelector("[part=base]"),r=Object.hasOwn(k,this.status)?k[this.status]:"",a=Array.from(t).reduce((o,n)=>o+n.codePointAt(0),0)%D.length;i.dataset.color=D.includes(this.color)?this.color:D[a],i.style.setProperty("--own-size",this.size+"px"),i.setAttribute("role","img"),i.setAttribute("aria-hidden",String(this.decorative)),i.setAttribute("aria-label",(this.getAttribute("aria-label")||t||"头像")+(r?"，"+r:"")),i.querySelector("[part=initials]").textContent=e,i.querySelector("[part=status]").hidden=!r,this.load()}present(){this.shadowRoot.querySelector("[part=base]").toggleAttribute("data-ready",this.state==="ready")}};h(A,["name","color","status"],["square","decorative"]);l("grow-avatar",A);var S=class extends c{static observedAttributes=["max","label","aria-label","expanded","size"];#t=new MutationObserver(()=>this.sync());#i;#e;constructor(){super();let t=d(this,`<div role="group" part="base">
      <div part="faces"><slot></slot><button part="more" type="button" aria-controls="names"></button></div>
      <ul part="list" id="names" hidden></ul>
    </div>`,m+`
      :host{display:inline-flex;vertical-align:middle}
      [part=base]{min-width:0;max-width:100%}
      [part=faces]{display:flex;flex-wrap:wrap;align-items:center;row-gap:6px}
      ::slotted(grow-avatar){outline:2px solid var(--grow-surface);outline-offset:-1px;border-radius:50%;
        position:relative;margin-inline-end:calc(-.15*var(--grow-avatar-size))}
      ::slotted(grow-avatar[square]){border-radius:29%}
      ::slotted(grow-avatar[data-grow-extra]){display:none!important}
      [part=faces]{padding-inline-end:calc(.15*var(--grow-avatar-size))}
      [part=more]{position:relative;border-radius:50%;background:var(--grow-soft);font-weight:600;
        box-shadow:0 0 0 1px var(--grow-surface);color:var(--grow-fg);font-variant-numeric:tabular-nums;
        min-width:max(44px,var(--grow-avatar-size));min-height:max(44px,var(--grow-avatar-size));padding:4px}
      [part=more][aria-expanded=true]{color:var(--grow-on-accent);background:var(--grow-accent)}
      ul{list-style:none;max-height:190px;overflow:auto;margin:12px 0 0;padding:8px 14px;
        border-radius:var(--grow-radius-control);border:1px solid var(--grow-line);background:var(--grow-surface)}
      li{padding:6px 0}
      li+li{border-top:1px solid var(--grow-line)}
    `);this.#i=t.querySelector("button"),this.#e=t.querySelector("ul"),this.#i.onclick=()=>this.#r(),t.addEventListener("keydown",e=>{e.key==="Escape"&&this.expanded&&(e.preventDefault(),e.stopPropagation(),this.#r(),this.#i.focus())})}get avatars(){return Array.from(this.children).filter(t=>t.localName==="grow-avatar"&&!t.hidden)}get max(){return Math.floor(b(this,"max",3,1,100))}set max(t){this.setAttribute("max",t)}get size(){return b(this,"size",44,24,120)}set size(t){this.setAttribute("size",t)}get hiddenCount(){return Math.max(0,this.avatars.length-this.max)}connectedCallback(){super.connectedCallback(),this.#t.observe(this,{childList:!0,attributes:!0,subtree:!0,attributeFilter:["name","aria-label","status","hidden"]})}disconnectedCallback(){this.#t.disconnect()}#r(){this.expanded=!this.expanded,f(this,"toggle",{expanded:this.expanded,hiddenCount:this.hiddenCount})}sync(){let t=this.avatars,e=this.max,i=Math.max(0,t.length-e),r=this.shadowRoot.querySelector("[part=base]");if(r.style.setProperty("--grow-avatar-size",this.size+"px"),r.setAttribute("aria-label",this.label||this.getAttribute("aria-label")||"成员"),t.forEach((a,o)=>a.toggleAttribute("data-grow-extra",o>=e)),this.#i.hidden=!i,this.#i.textContent="+"+i,this.#i.setAttribute("aria-label",(this.expanded?"收起":"展开")+"其余 "+i+" 位成员 +"+i),this.#i.setAttribute("aria-expanded",String(this.expanded&&!!i)),this.#e.hidden=!this.expanded||!i,this.#e.tabIndex=this.#e.hidden?-1:0,this.#e.replaceChildren(),!this.#e.hidden)for(let a of t.slice(e)){let o=document.createElement("li"),n=a.getAttribute("status");o.textContent=(a.getAttribute("name")||a.getAttribute("aria-label")||"未命名成员")+(Object.hasOwn(k,n)?" · "+k[n]:""),this.#e.append(o)}}};h(S,["label"],["expanded"]);l("grow-avatar-group",S);var C=class extends c{static observedAttributes=["value","locale","digits","compact","duration","min-digits","quiet"];#t;#i;#e;#r;#s="";#o=0;#a;#l;constructor(){super();let t=d(this,`<slot name="prefix"></slot><span part="number"><span part="value" aria-atomic="true"></span>
      <span part="motion" aria-hidden="true" hidden></span></span><slot name="suffix"></slot>`,`
      :host{display:inline-flex;align-items:baseline;vertical-align:baseline;font-variant-numeric:tabular-nums;
        direction:inherit;unicode-bidi:isolate}
      [part=number]{display:inline-block;position:relative;white-space:nowrap;text-align:end}
      [part=value]{display:inline-block}
      [part=motion]{position:absolute;inset:0;pointer-events:none;user-select:none}
      [part=motion]:before,[part=motion]:after{position:absolute;inset-inline-end:0;top:0}
      [part=motion]:before{content:attr(data-first);opacity:var(--first,1)}
      [part=motion]:after{content:attr(data-second);opacity:var(--second,0)}
      [data-running] [part=value]{opacity:0}
    `);this.#t=t.querySelector("[part=number]"),this.#i=t.querySelector("[part=value]"),this.#e=t.querySelector("[part=motion]")}get value(){return b(this,"value",0,-Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER)}set value(t){this.setAttribute("value",t)}get digits(){return Math.floor(b(this,"digits",0,0,12))}set digits(t){this.setAttribute("digits",t)}get duration(){return b(this,"duration",380,0,2400)}set duration(t){this.setAttribute("duration",t)}get minDigits(){return Math.floor(b(this,"min-digits",0,0,24))}set minDigits(t){this.setAttribute("min-digits",t)}get formatted(){return this.#s}disconnectedCallback(){this.#n()}#n(){cancelAnimationFrame(this.#a),this.#l?.abort(),this.#t.removeAttribute("data-running"),this.#t.style.removeProperty("width"),this.#e.hidden=!0,this.#o=this.value}sync(t){let e={minimumFractionDigits:this.digits,maximumFractionDigits:this.digits,notation:this.compact?"compact":"standard"};if(!this.#r||t!=="value")try{this.#r=new Intl.NumberFormat(this.locale||this.ownerDocument.documentElement.lang||"zh-CN",e)}catch{this.#r=new Intl.NumberFormat("zh-CN",e)}let i=this.#r,r=this.value,a=i.format(r);if(t==="value"&&a===this.#s)return;let o=this.#o,n=i.format(o),$=this.duration,x=t==="value"&&$>0&&!O()&&!this.ownerDocument.hidden&&this.offsetWidth>0,g=x?this.#t.getBoundingClientRect().width:0;if(this.#n(),this.#i.setAttribute("aria-live",this.quiet?"off":"polite"),this.#t.style.minWidth=this.minDigits+"ch",this.#s=a,this.#i.textContent=a,!x||n===a)return;let _=this.#t.getBoundingClientRect().width,B=L=>i.formatToParts(L).find(p=>p.type==="compact")?.value,H=this.compact&&B(o)!==B(r),tt=Math.abs(r-o)<=1.001/10**this.digits,u=this.#e;this.#o=o,this.#t.setAttribute("data-running",""),u.hidden=!1,u.dataset.first=n,u.dataset.second=H?a:"",u.style.cssText="",this.#l=new AbortController;let W=this.#l.signal;this.ownerDocument.addEventListener("visibilitychange",()=>this.#n(),{signal:W}),matchMedia("(prefers-reduced-motion:reduce)").addEventListener("change",()=>this.#n(),{signal:W});let X=performance.now(),U=L=>{let p=Math.max(0,Math.min(1,(L-X)/$));if(p>=1){this.#n();return}let Y=1-(1-p)**3;if(this.#o=o+(r-o)*Y,g!==_&&(this.#t.style.width=g+(_-g)*Y+"px"),H)u.style.setProperty("--first",1-p),u.style.setProperty("--second",p),this.#o=p<.5?o:r;else{let V=i.format(this.#o);u.dataset.first!==V&&(u.dataset.first=V),tt&&(u.style.transform="scale("+(1+.14*Math.sin(Math.PI*p)*(1-p))+")")}this.#a=requestAnimationFrame(U)};U(X)}};h(C,["locale"],["compact","quiet"]);l("grow-number",C);var P="M12 20.5 4.5 13C-1 7.5 6.8.7 12 6c5.2-5.3 13 1.5 7.5 7z",nt="M6 3h12a1 1 0 0 1 1 1v16a.5.5 0 0 1-.8.4L12 16l-6.2 4.4A.5.5 0 0 1 5 20V4a1 1 0 0 1 1-1Z",q=class extends c{static observedAttributes=["label","aria-label","checked","count","disabled","icon"];#t;#i=[];constructor(){super();let t=d(this,`<button type="button" part="button">
      <span part="mark">${v(P)}${v(P)}</span><span part="label"></span>
      <grow-number part="count" aria-hidden="true" hidden quiet duration="340"></grow-number></button>`,m+`
      :host{display:inline-flex;vertical-align:middle}
      button{padding-inline:12px;font-weight:550;color:var(--grow-muted);border-radius:999px}
      button[aria-pressed=true]{color:var(--grow-fg)}
      [part=mark]{position:relative;flex:none;display:block;transition:scale var(--grow-time-press) var(--grow-ease)}
      button[aria-pressed=true] [part=mark]{color:var(--grow-danger)}
      :host([icon=bookmark]) button[aria-pressed=true] [part=mark]{color:var(--grow-active)}
      button[aria-pressed=true] svg:first-child{fill:currentColor}
      svg+svg{position:absolute;inset:0;opacity:0}
      @media(prefers-reduced-motion:no-preference){button:enabled:active [part=mark]{scale:.9}}
      @media(forced-colors:active){button[aria-pressed=true]{outline:2px solid Highlight;outline-offset:-2px}}
    `);this.#t=t.querySelector("button"),this.#t.onclick=()=>{if(this.disabled)return;let e=!this.checked,i=this.count===null?null:Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,this.count+(e?1:-1)));this.checked=e,i!==null&&(this.count=i),this.#e(e),f(this,"change",{checked:e,count:i})}}get count(){let t=b(this,"count",null,0,Number.MAX_SAFE_INTEGER);return t===null?null:Math.floor(t)}set count(t){t==null?this.removeAttribute("count"):this.setAttribute("count",t)}focus(t){this.#t.focus(t)}click(){this.#t.click()}disconnectedCallback(){this.#i.forEach(t=>t.cancel())}#e(t){let[e,i]=this.#t.querySelectorAll("svg"),r=getComputedStyle(e).transform;this.#i.forEach(a=>a.cancel()),this.#i=[],!(O()||!e.animate)&&(this.#i.push(T(e,[{transform:r},{transform:t?"scale(1.3)":"scale(.86)",offset:.3},{transform:t?"scale(.96)":"scale(1.02)",offset:.72},{transform:"scale(1)"}],{duration:t?420:240,easing:"ease-out"})),t&&this.#i.push(T(i,[{transform:"scale(1)",opacity:.72,strokeWidth:1.8},{transform:"scale(2.1)",opacity:0,strokeWidth:.6}],{duration:590,easing:"ease-out"})))}sync(){let t=this.icon==="bookmark";this.#t.disabled=this.disabled,this.#t.setAttribute("aria-pressed",String(this.checked));let e=this.label||this.getAttribute("aria-label")||(t?"收藏":"喜欢");for(let o of this.#t.querySelectorAll("path"))o.setAttribute("d",t?nt:P);let i=this.#t.querySelector("[part=label]");i.textContent=this.label,i.hidden=!this.label;let r=this.#t.querySelector("grow-number");this.count!==null&&r.setAttribute("value",this.count),r.hidden=this.count===null;let a=r.formatted;if(!a&&!r.hidden)try{a=this.count.toLocaleString(this.ownerDocument.documentElement.lang||"zh-CN")}catch{a=this.count.toLocaleString("zh-CN")}this.#t.setAttribute("aria-label",r.hidden?e:e+" "+a)}};h(q,["label","icon"],["checked","disabled"]);l("grow-favorite",q);var E=class extends c{static observedAttributes=["disabled","selectable","selected","removable","value","aria-label"];#t;#i;#e;#r=new MutationObserver(()=>this.sync());constructor(){super();let t=d(this,`<div part="base"><slot></slot>
      <button part="remove" type="button">${v("m6 6 12 12M6 18 18 6")}</button></div>`,m+`
      :host{display:inline-flex;vertical-align:middle}
      [part=base]{display:flex;align-items:center;min-width:0;background:var(--grow-soft);
        border-radius:999px;box-shadow:inset 0 0 0 1px var(--grow-line);transition:background-color var(--grow-time-color)}
      [part=label]{display:inline-flex;min-width:0;align-items:center;gap:6px;line-height:1.45;padding:6px 14px}
      [part=base] button{border-radius:999px}
      /* On touch, the slotted label must hit its button, not the slot. */
      button[part=label] slot{pointer-events:none}
      [part=base] button:hover{background:color-mix(in srgb,var(--grow-fg) 6%,transparent)}
      :host([selected]) [part=base]{background:color-mix(in srgb,var(--grow-accent) 18%,var(--grow-surface));
        box-shadow:inset 0 0 0 1px var(--grow-active)}
      :host([selected]) [part=label]:before{content:'';flex:none;width:5px;height:10px;margin-inline:3px;
        border:solid var(--grow-focus);border-width:0 1.7px 1.7px 0;transform:translateY(-1px) rotate(45deg)}
      :host([removable]) [part=label]{padding-inline-end:3px}
      [part=remove]{color:var(--grow-muted)}
      [part=remove] svg{width:16px;height:16px}
      :host([disabled]) span{opacity:.55}
      @media(forced-colors:active){[part=base]{border:1px solid CanvasText}}
    `);this.#t=t.querySelector("div"),this.#i=t.querySelector("button"),this.#i.onclick=()=>this.requestRemove(),t.addEventListener("keydown",e=>{(e.key==="Backspace"||e.key==="Delete")&&this.removable&&!e.repeat&&(e.preventDefault(),this.requestRemove())})}get value(){return this.getAttribute("value")??this.textContent.trim()}set value(t){this.setAttribute("value",t)}connectedCallback(){super.connectedCallback(),this.#r.observe(this,{subtree:!0,characterData:!0,childList:!0})}disconnectedCallback(){this.#r.disconnect()}requestRemove(){if(!this.removable||this.disabled||!G(this,"remove",{value:this.value}))return!1;let t=this.nextElementSibling??this.previousElementSibling,e=!!this.shadowRoot.activeElement;return this.remove(),e&&t?.focus(),!0}focus(t){(this.selectable?this.#e:this.#i).focus(t)}click(){this.selectable&&this.#e.click()}sync(){let t=this.selectable?"button":"span";if(t!==this.#e?.localName){let i=this.#t.querySelector("slot");this.#e?.remove(),this.#e=document.createElement(t),this.#e.part.add("label"),this.#e.append(i),this.#t.prepend(this.#e),this.selectable&&(this.#e.type="button",this.#e.onclick=()=>{this.selected=!this.selected,f(this,"change",{value:this.value,selected:this.selected})})}let e=this.getAttribute("aria-label")||this.textContent.trim()||this.value;this.selectable&&(this.#e.disabled=this.disabled,this.#e.setAttribute("aria-pressed",String(this.selected)),this.#e.setAttribute("aria-label",e)),this.#i.hidden=!this.removable,this.#i.disabled=this.disabled,this.#i.setAttribute("aria-label","移除"+e)}};h(E,[],["selectable","selected","removable","disabled"]);l("grow-chip",E);var K={sending:"发送中",sent:"已发送",read:"已读",failed:"发送失败"},M=class extends c{static observedAttributes=["mine","name","status","time","disabled"];constructor(){super();let t=d(this,`<div role="group" part="row">
      <slot name="avatar"></slot>
      <div part="body">
        <div part="message"><slot></slot></div>
        <div part="meta"><span part="time"></span><span part="status" role="status"></span>
        <button part="retry" type="button">重试</button></div>
      </div></div>`,m+`
      :host{width:100%;--join:6px;--outer:var(--grow-radius-panel)}
      [part=row]{display:flex;align-items:flex-start}
      :host([mine]) [part=row]{flex-direction:row-reverse}
      ::slotted([slot=avatar]){margin-inline-end:10px;flex:none}
      :host([mine]) ::slotted([slot=avatar]){margin-inline:10px 0}
      [part=body]{display:flex;align-items:flex-start;flex-direction:column;min-width:0;max-width:min(85%,46ch)}
      :host([mine]) [part=body]{align-items:flex-end}
      [part=message]{padding:10px 16px;line-height:1.6;border-radius:var(--outer);
        white-space:pre-line;max-width:100%;background:var(--grow-soft);color:var(--grow-fg)}
      :host([mine]) [part=message]{background:var(--grow-accent);color:var(--grow-on-accent)}
      :host(:not([mine]):is([position=middle],[position=first])) [part=message]{border-end-start-radius:var(--join)}
      :host(:not([mine]):is([position=middle],[position=last])) [part=message]{border-start-start-radius:var(--join)}
      :host([mine]:is([position=middle],[position=first])) [part=message]{border-end-end-radius:var(--join)}
      :host([mine]:is([position=middle],[position=last])) [part=message]{border-start-end-radius:var(--join)}
      [part=meta]{display:flex;max-width:100%;flex-wrap:wrap;align-items:center;gap:0 7px;
        margin:4px 4px 0;color:var(--grow-muted);font-size:var(--grow-type-small);font-variant-numeric:tabular-nums}
      :host([mine]) [part=meta]{justify-content:flex-end}
      :host([status=failed]) [part=status]{color:var(--grow-danger)}
      button{font-size:13px;color:var(--grow-focus);font-weight:600}
      :host([animated]) [part=message]{animation:arrive 260ms var(--grow-enter);transform-origin:0 100%}
      :host([mine][animated]) [part=message]{transform-origin:100% 100%}
      @keyframes arrive{from{opacity:0;transform:translateY(8px) scale(.96)}}
      @media(forced-colors:active){[part=message]{border:1px solid CanvasText}:host([mine]) [part=message]{border-width:2px}}
    `);t.querySelector("button").onclick=()=>f(this,"retry")}sync(){let t=this.shadowRoot;t.querySelector("[part=row]").setAttribute("aria-label",this.name||(this.mine?"我":"对方"));let e=Object.hasOwn(K,this.status)?K[this.status]:"",i=t.querySelector("[part=status]");i.textContent!==e&&(i.textContent=e);let r=t.querySelector("[part=time]");r.textContent=this.time,r.hidden=!this.time,t.querySelector("[part=meta]").hidden=!e&&!this.time;let a=t.querySelector("[part=retry]");a.hidden=this.status!=="failed",a.disabled=this.disabled}};h(M,["name","status","time","position"],["mine","disabled","animated"]);l("grow-chat-bubble",M);var Q=new IntersectionObserver(s=>{for(let{target:t,isIntersecting:e}of s)t.shadowRoot.querySelector("[part=dots]").toggleAttribute("data-idle",!e)}),z=class extends c{static observedAttributes=["label","aria-label","dots"];constructor(){super(),d(this,'<span role="status"><span part="dots" aria-hidden="true"></span><span part="label"></span></span>',m+`
      :host{display:inline-flex;vertical-align:middle;color:var(--grow-muted);font-size:13px}
      [role=status]{display:flex;align-items:center;gap:9px}
      [part=label][data-silent]{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
      [part=dots]{display:grid;grid-template-columns:repeat(5,3px);gap:2px;color:var(--grow-active);align-items:center}
      :host([dots]) [part=dots]{grid-template-columns:repeat(3,5px);gap:4px}
      i{aspect-ratio:1;background:currentColor;border-radius:50%;opacity:.7;animation:pulse 1.25s ease-in-out infinite}
      [data-idle] i,:host([paused]) i{animation-play-state:paused}
      @keyframes pulse{0%,80%,100%{transform:scale(.7);opacity:.32}28%{transform:scale(1.18);opacity:1}}
      @media(forced-colors:active){i{background:CanvasText}}
    `)}connectedCallback(){super.connectedCallback(),Q.observe(this)}disconnectedCallback(){Q.unobserve(this)}sync(){let t=this.shadowRoot,e=t.querySelector("[part=label]");e.textContent=this.label||this.getAttribute("aria-label")||"对方正在输入",e.toggleAttribute("data-silent",!this.label);let i=t.querySelector("[part=dots]"),r=this.dots?3:25;if(i.childElementCount!==r){i.replaceChildren();for(let a=0;a<r;a++){let o=document.createElement("i"),n=this.dots?a:Math.hypot(a%5-2,Math.floor(a/5)-2);o.style.animationDelay=n*.14-.75+"s",i.append(o)}}}};h(z,["label"],["paused","dots"]);l("grow-typing",z);var j=class extends c{static observedAttributes=["lines","expanded","more-label","less-label"];#t;#i;#e;#r;#s;#o=new ResizeObserver(()=>this.#l());#a=new MutationObserver(()=>this.#l());constructor(){super();let t=d(this,`<div part="viewport" id="content"><div part="content"><slot></slot></div></div>
      <button part="toggle" type="button" aria-controls="content"><span></span>${v("m6 9 6 6 6-6")}</button>`,m+`
      :host{line-height:1.7;width:100%}
      [part=viewport]{overflow:hidden;overflow-anchor:none;transition:height var(--grow-time-spring) var(--grow-ease)}
      [part=content]{white-space:pre-line;display:flow-root}
      [data-short]{mask-image:linear-gradient(#000 55%,#0003)}
      button{margin-top:4px;width:100%;color:var(--grow-focus);font-weight:550}
      svg{width:16px;height:16px;transition:transform var(--grow-time-move) var(--grow-ease)}
      :host([expanded]) svg{transform:rotate(180deg)}
      @media(forced-colors:active){[data-short]{mask-image:none}}
    `);this.#t=t.querySelector("[part=viewport]"),this.#i=t.querySelector("[part=content]"),this.#e=t.querySelector("button"),this.#e.onclick=()=>{if(!this.expanded){let e=this.parentElement;for(;e&&!/auto|scroll/.test(getComputedStyle(e).overflowY);)e=e.parentElement;e??=this.ownerDocument.scrollingElement,this.#r={scroller:e,top:e.scrollTop}}if(this.expanded=!this.expanded,!this.expanded&&this.#r){let{scroller:e,top:i}=this.#r;e.scrollTop>i&&(e.scrollTop=i),this.#r=null}f(this,"toggle",{expanded:this.expanded})}}get lines(){return Math.floor(b(this,"lines",4,1,50))}set lines(t){this.setAttribute("lines",t)}get collapsible(){return!this.#e.hidden}connectedCallback(){super.connectedCallback(),this.#o.observe(this.#i),this.#a.observe(this,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["tabindex","contenteditable"]})}disconnectedCallback(){this.#o.disconnect(),this.#a.disconnect(),cancelAnimationFrame(this.#s),this.#r=null}#l(){cancelAnimationFrame(this.#s),this.#s=requestAnimationFrame(()=>{this.isConnected&&this.sync()})}sync(){let t=parseFloat(getComputedStyle(this.#i).lineHeight),e=this.#i.scrollHeight,i=Math.ceil(t*this.lines),a=!this.querySelector(":not(br,strong,em,b,i,span,code,small),[tabindex],[contenteditable]")&&e>i+1&&i>0,o=a&&!this.expanded;this.#t.style.height=a?(o?i:e)+"px":"auto",this.#t.toggleAttribute("data-short",o),this.#e.hidden=!a,this.#e.setAttribute("aria-expanded",String(this.expanded)),this.#e.querySelector("span").textContent=this.expanded?this.getAttribute("less-label")||"收起全文":this.getAttribute("more-label")||"展开全文"}};h(j,[],["expanded"]);l("grow-read-more",j);var N=class extends y{static observedAttributes=["src","alt","ratio","loading","fit"];constructor(){super();let t=d(this,`<div part="frame">
      <span part="placeholder" aria-hidden="true">${v("M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-1 13 6-6 4 4 2-2 5 5M15 8h.1")}</span>
      <div part="error" hidden><span role="status"></span>
        <button type="button" part="retry">重试</button></div>
    </div>`,m+`
      :host{width:100%}
      [part=frame]{position:relative;overflow:hidden;isolation:isolate;background:var(--grow-soft);
        border-radius:var(--grow-image-radius,var(--grow-radius-control))}
      img,[part=placeholder],[part=error]{position:absolute;inset:0;width:100%;height:100%}
      img{display:block;object-fit:cover;opacity:0;transition:opacity var(--grow-time-move) var(--grow-enter)}
      :host([fit=contain]) img{object-fit:contain}
      [data-ready] img{opacity:1}
      [part=placeholder]{display:grid;place-items:center;color:var(--grow-muted)}
      svg{width:26px;height:26px}
      [part=error]{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 12px;
        padding:4px 12px;overflow:auto;text-align:center}
      button{font-weight:550;color:var(--grow-focus)}
    `);t.querySelector("button").onclick=()=>this.retry()}retry(){let t=this.src;return this.state!=="error"||!G(this,"retry",{src:t})?!1:(this.src===t&&this.load(!0),!0)}sync(){let t=this.shadowRoot.querySelector("[part=frame]"),e=this.ratio.trim().match(/^(\d+(?:\.\d+)?)(?:\s*[:/]\s*(\d+(?:\.\d+)?))?$/),i=e?Number(e[1])/Number(e[2]??1):0;t.style.aspectRatio=i>0&&Number.isFinite(i)?String(i):"4 / 3",this.load(),this.image&&(this.image.alt=this.state==="ready"?this.alt:"",this.image.loading=this.loading==="lazy"?"lazy":"eager")}present(){let t=this.state==="ready",e=this.state==="error",i=this.shadowRoot,r=i.querySelector("[part=frame]");r.toggleAttribute("data-ready",t),r.setAttribute("aria-busy",String(this.state==="loading")),i.querySelector("[part=placeholder]").hidden=t||e,i.querySelector("[part=error]").hidden=!e,i.querySelector("[role=status]").textContent=e?"图片加载失败":"",this.image&&(this.image.alt=t?this.alt:"",this.image.hidden=e)}};h(N,["alt","ratio","fit","loading"]);l("grow-image",N);var R=class extends c{static observedAttributes=["label","description","value","href","button","disabled","aria-label"];#t;#i;#e;#r;#s;#o;#a;constructor(){super(),this.#t=d(this,`<div part="base">
      <slot name="leading"></slot>
      <span part="body"><span part="label"><slot></slot><span data-label></span></span><span part="description"></span></span>
      <span part="trailing"><slot name="trailing"></slot></span>
      <span part="arrow" aria-hidden="true">${v("m9 6 6 6-6 6")}</span>
    </div>`,m+`
      :host{width:100%}
      [part=base]{display:flex;width:100%;min-height:56px;align-items:center;justify-content:flex-start;
        text-align:start;gap:0;background:var(--grow-surface);border-radius:var(--grow-radius-control);
        padding:10px 14px;line-height:1.5}
      :is(button,a)[part=base] slot{pointer-events:none}
      [part=body]{flex:1;min-width:0}
      [part=label]{display:block;font-weight:550}
      [part=description]{display:block;font-size:13px;color:var(--grow-muted);margin-top:2px}
      [part=trailing]{margin-inline-start:12px;max-width:45%;min-width:0;display:flex;align-items:center;color:var(--grow-muted)}
      [part=arrow]{margin-inline-start:6px;color:var(--grow-muted)}
      ::slotted([slot=leading]){margin-inline-end:12px;flex:none}
      ::slotted([slot=trailing]){max-width:100%}
      svg{width:17px;height:17px}
      :host(:dir(rtl)) svg{transform:scaleX(-1)}
      @media(prefers-reduced-motion:no-preference){:is(button:enabled,a[href]):active [part=arrow]{transform:scale(.87)}}
    `),this.#a=this.#t.querySelector("[part=base]"),this.#i=this.#t.querySelector("[part=label] slot"),this.#e=this.#t.querySelector("[part=description]"),this.#r=this.#t.querySelector("[part=trailing]"),this.#s=this.#r.querySelector("slot"),this.#o=this.#t.querySelector("[part=arrow]"),this.#s.addEventListener("slotchange",()=>this.#d()),this.addEventListener("click",t=>{this.#n&&(t.preventDefault(),t.stopImmediatePropagation())},!0)}get#l(){try{return["http:","https:","mailto:","tel:"].includes(new URL(this.href,this.baseURI).protocol)}catch{return!1}}get#n(){return this.disabled||!!this.href&&!this.#l}#d(){this.#r.hidden=!this.value&&!this.#s.assignedNodes().length}sync(){let t=this.href?"a":this.button?"button":"div";if(this.#a.localName!==t){let r=document.createElement(t);r.part.add("base"),t==="button"&&(r.type="button"),r.append(...this.#a.childNodes),this.#a.replaceWith(r),this.#a=r}let e=this.#a;t==="a"&&(this.#n?(e.removeAttribute("href"),e.setAttribute("role","link")):(e.setAttribute("href",this.href),e.removeAttribute("role"))),t==="button"&&(e.disabled=this.disabled),this.#n?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled");let i=this.getAttribute("aria-label");i&&t!=="div"?e.setAttribute("aria-label",i):e.removeAttribute("aria-label"),this.#i.hidden=!!this.label,this.#i.nextElementSibling.textContent=this.label,this.#e.textContent=this.description,this.#e.hidden=!this.description,this.#s.textContent=this.value,this.#d(),this.#o.hidden=t==="div"}click(){this.#n||this.#a.click()}focus(t){this.#a.focus(t)}};h(R,["label","description","value","href"],["button","disabled"]);l("grow-cell",R);export{A as GrowAvatar,S as GrowAvatarGroup,R as GrowCell,M as GrowChatBubble,E as GrowChip,q as GrowFavorite,N as GrowImage,C as GrowNumber,j as GrowReadMore,z as GrowTyping};
