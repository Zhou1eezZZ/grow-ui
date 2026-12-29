var $={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function Z({mass:i,stiffness:t,damping:e,sampleMs:r},a){let s=e/(2*i),n=Math.sqrt(t/i-s**2),o=Math.round(a/r);return Array.from({length:o+1},(l,h)=>{if(h===o)return 1;let b=h*a/(o*1e3);return+(1-Math.exp(-s*b)*(Math.cos(n*b)+s/n*Math.sin(n*b))).toFixed(4)})}var f=(i,t="",e="")=>Object.entries(i).map(([r,a])=>`--grow-${t}${r}:${a}${e};`).join("");function Q(){let{light:i,dark:t}=$.color,e="--grow-day:initial;--grow-night: ;color-scheme:light;",r="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+e+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+r+'}}:where([data-grow-theme="light"]){'+e+'}:where([data-grow-theme="dark"]){'+r+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(i).map(a=>"--grow-"+a+":var(--grow-day,var(--grow-light-"+a+","+i[a]+")) var(--grow-night,var(--grow-dark-"+a+","+t[a]+"));").join("")+"}"}function O(){let{radius:i,motion:t,space:e,type:r}=$,a=Object.fromEntries(Object.entries(t.curve).map(([n,o])=>[n,"cubic-bezier("+o+")"])),s=Z(t.spring,t.durationMs.spring);return`:where(:root){${f(a)}${f(i,"radius-","px")}${f(e,"space-","px")}${f(r,"type-","px")}${f(t.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${s});}}`+Q()}function X(){if(document.getElementById("grow-ui-tokens"))return;let i=document.createElement("style");i.id="grow-ui-tokens",i.textContent=O(),document.head.append(i)}function u(i,t){X(),customElements.get(i)||customElements.define(i,t)}var G=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,F=new WeakMap;function R(i,t,e=""){let r=i.attachShadow({mode:"open"}),a=F.get(i.constructor);if(!a||a.html!==t||a.css!==e){let s=document.createElement("template");s.innerHTML=`<style>${G}${e}</style>${t}`,a={html:t,css:e,template:s},F.set(i.constructor,a)}return r.append(a.template.content.cloneNode(!0)),r}function m(i,t,e){return i.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:e}))}var H=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;function B(i,t,e){let r=i.animate(t,e),a=matchMedia("(prefers-reduced-motion:reduce)"),s=()=>r.cancel(),n=()=>a.removeEventListener("change",s);return a.matches?s():a.addEventListener("change",s),r.finished.then(n,n),r}var tt=`
  :host{display:block;min-inline-size:0;max-inline-size:100%;color:var(--grow-fg);
    line-height:1.45;font-size:14px;overflow-wrap:anywhere;text-align:start}
  .surface{padding:16px;border-radius:var(--grow-radius-panel);background:var(--grow-surface);
    border:1px solid var(--grow-line);min-width:0}
  .muted{color:var(--grow-muted);font-size:13px;line-height:1.5}
  .sr{position:absolute;white-space:nowrap;inset:auto;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
  h3,p{margin:0}h3{font-size:16px;line-height:1.45;font-weight:620}
  svg{display:block;flex:none;pointer-events:none}
  button{position:relative;display:inline-flex;justify-content:center;align-items:center;gap:6px;
    min-inline-size:44px;min-block-size:44px;max-width:100%;padding:8px 14px;border-radius:var(--grow-radius-control);
    border:1px solid transparent;background:transparent;cursor:pointer;line-height:1.35;font-weight:600;
    touch-action:manipulation;overflow-wrap:anywhere;
    transition:background-color var(--grow-time-color),border-color var(--grow-time-color),
      transform var(--grow-time-press) var(--grow-ease)}
  button.primary{background:var(--grow-accent);color:var(--grow-on-accent);
    border-color:color-mix(in srgb,var(--grow-on-accent) 16%,transparent);
    box-shadow:inset 0 1px 0 #ffffff38,0 1px 2px #0001}
  button:disabled,button[aria-disabled=true]{cursor:not-allowed;opacity:.55}
  button[aria-busy=true]{cursor:progress}
  button[aria-busy=true] span{opacity:0}
  button[aria-busy=true]::before{position:absolute;content:"";width:15px;height:15px;border:2px solid currentColor;
    border-inline-end-color:transparent;border-radius:50%;animation:turn .7s linear infinite}
  @keyframes turn{to{transform:rotate(1turn)}}
  @media(hover:hover){
    button:enabled:not([aria-disabled=true]):hover{background:var(--grow-soft)}
    button.primary:enabled:not([aria-disabled=true]):hover{background:color-mix(in srgb,var(--grow-accent) 87%,white)}
  }
  @media(prefers-reduced-motion:no-preference){
    button:enabled:not([aria-disabled=true]):active{transform:translateY(1px) scale(.98)}
  }
  @media(forced-colors:active){
    button,button.primary,.surface{border-color:ButtonText}
    button:disabled{color:GrayText}
  }
`,d=(i,t)=>{i.textContent!==t&&(i.textContent=t)};function c(i,t,e){e==null?i.removeAttribute(t):i.getAttribute(t)!==String(e)&&i.setAttribute(t,String(e))}var W=i=>i==null||String(i).trim()===""||!Number.isFinite(+i)||+i<0?null:Math.max(0,+i),P=i=>/^[A-Za-z]{3}$/.test(i.currency)?i.currency.toUpperCase():"CNY",C=["currency","locale","precision"],T=["amount","original",...C];function g(i,t=[],e=[],r=[]){for(let a of[...t,...e,...r]){let s=e.includes(a),n=r.includes(a);Object.defineProperty(i.prototype,a,{configurable:!0,get(){if(s)return this.hasAttribute(a);let o=this.getAttribute(a);return n?W(o):o??""},set(o){s?this.toggleAttribute(a,!!o):c(this,a,o)}})}}function N(i){let e={style:"currency",currency:P(i)};i.precision!=null&&(e.minimumFractionDigits=e.maximumFractionDigits=Math.min(6,Math.floor(i.precision)));try{return new Intl.NumberFormat(i.locale||"zh-CN",e)}catch{return new Intl.NumberFormat("zh-CN",e)}}function L(i,t=i.amount,e=i.original){for(let r of C)c(i._price,r,i.getAttribute(r));c(i._price,"original",e),c(i._price,"amount",t)}function x(i,t){d(i,t),i.hidden=!t}var K='<button part="action" type="button" class="primary"><span></span></button>',Y=i=>`<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${i}"/></svg>`,p=class extends HTMLElement{constructor(t,e){super(),this._root=R(this,t,tt+e),this._price=this._root.querySelector("grow-price")}connectedCallback(){for(let t of this.constructor.observedAttributes){if(!Object.hasOwn(this,t))continue;let e=this[t];delete this[t],this[t]=e}this._sync()}attributeChangedCallback(t,e,r){this.isConnected&&e!==r&&this._sync()}},y=class extends p{static observedAttributes=T;constructor(){super(`<bdi part="amount"></bdi>
      <del part="original" hidden><span class="sr">原价 </span><bdi></bdi></del>`,`
      :host{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:2px 9px;vertical-align:baseline;
        font-variant-numeric:tabular-nums;line-height:1.25}
      [part=amount]{min-width:0;font-size:var(--grow-price-size,24px);font-weight:680;letter-spacing:-.025em}
      del{min-width:0;color:var(--grow-muted);font-weight:450;font-size:13px}
    `),this._amount=this._root.querySelector("[part=amount]"),this._original=this._root.querySelector("del")}get formatted(){return this.amount==null?"—":N(this).format(this.amount)}_sync(){let{amount:t,original:e}=this,r=N(this),a=t==null?"—":r.format(t),s=t!=null&&e!=null&&e>t,n=this._amount.textContent!==a;d(this._amount,a),this._original.hidden=!s,d(this._original.lastElementChild,s?r.format(e):""),n&&(this._motion?.cancel(),this._last!=null&&t!=null&&this._last!==t&&!H()&&!document.hidden&&this._amount.animate&&(this._motion=B(this._amount,[{transform:"translateY(3px)",opacity:.65},{transform:"none",opacity:1}],{duration:180,easing:"cubic-bezier(.22,.8,.3,1)"}))),this._last=t}disconnectedCallback(){this._motion?.cancel(),this._last=null}};g(y,["currency","locale"],[],["amount","original","precision"]);u("grow-price",y);var k=class extends p{static observedAttributes=["target","label"];_deadline=null;_announced=!1;_hoursWidth=2;constructor(){super(`<span class="muted" part="label" hidden></span>
      <span role="timer" part="timer" aria-live="off">
        <bdi part="hours"></bdi><i>:</i><bdi part="minutes"></bdi><i>:</i><bdi part="seconds"></bdi>
      </span><span class="sr" role="status"></span>`,`
      :host{display:inline-flex;align-items:center;gap:6px 12px;flex-wrap:wrap;max-inline-size:100%}
      [role=timer]{display:inline-flex;align-items:center;gap:5px;direction:ltr;line-height:1;
        font:600 16px/1.3 ui-monospace,SFMono-Regular,Consolas,monospace;font-variant-numeric:tabular-nums}
      i{font-style:normal;color:var(--grow-muted)}
      bdi{display:grid;place-items:center;padding:7px;min-width:calc(2ch + 14px);border-radius:8px;
        background:var(--grow-soft);color:var(--grow-fg);box-shadow:inset 0 1px #ffffff10}
      [part=hours]{min-width:calc(var(--digits,2)*1ch + 14px)}
      [data-expired] bdi{color:var(--grow-muted)}
      @media(forced-colors:active){bdi{outline:1px solid ButtonText}}
    `),this._clock=this._root.querySelector("[role=timer]"),this._cells=this._clock.querySelectorAll("bdi"),this._status=this._root.querySelector("[role=status]")}get target(){let t=this.getAttribute("target")?.trim();if(!t)return null;let e=/^-?\d+$/.test(t)?Number(t):Date.parse(t);return Number.isFinite(e)&&Math.abs(e)<=864e13?e:null}set target(t){c(this,"target",t instanceof Date?t.getTime():t)}get remaining(){return this.target==null?0:Math.ceil(Math.max(0,this.target-Date.now())/1e3)}get expired(){return this.target!=null&&this.remaining===0}connectedCallback(){this.ownerDocument.addEventListener("visibilitychange",this._tick),this.ownerDocument.defaultView.addEventListener("pageshow",this._tick),super.connectedCallback()}disconnectedCallback(){this.ownerDocument.removeEventListener("visibilitychange",this._tick),this.ownerDocument.defaultView.removeEventListener("pageshow",this._tick),clearTimeout(this._timer)}_sync(){x(this._root.querySelector("[part=label]"),this.label);let t=this.target;this._deadline!==t&&(this._deadline=t,this._announced=!1,d(this._status,""),this._hoursWidth=Math.max(2,String(Math.floor(this.remaining/3600)).length),this._cells[0].style.setProperty("--digits",this._hoursWidth)),this._tick()}_tick=()=>{if(clearTimeout(this._timer),!this.isConnected||this.ownerDocument.hidden)return;let t=this._deadline,e=t==null?0:Math.max(0,t-Date.now()),r=Math.ceil(e/1e3),a=[Math.floor(r/3600),Math.floor(r%3600/60),r%60];this._cells.forEach((s,n)=>d(s,t==null?"--":String(a[n]).padStart(n?2:this._hoursWidth,"0"))),this._clock.toggleAttribute("data-expired",t!=null&&!e),this._clock.setAttribute("aria-label",t==null?"未设置截止时间":a[0]+" 小时 "+a[1]+" 分 "+a[2]+" 秒"),t!=null&&(e>0?this._timer=setTimeout(this._tick,Math.max(10,e-(r-1)*1e3)):this._announced||(this._announced=!0,d(this._status,(this.label||"倒计时")+"已结束"),m(this,"expire",{target:t})))}};g(k,["label"]);u("grow-countdown",k);var _=class extends p{constructor(t,e){super(t,e),this._button=this._root.querySelector("button")}_buttonState(t,e){d(this._button.querySelector("span"),t),this._button.disabled=e,c(this._button,"aria-busy",this.loading?"true":null),c(this._button,"aria-disabled",this.loading?"true":null)}focus(t){this._button.focus(t)}click(){this._button.click()}};g(_,["currency","locale"],["disabled","loading"],["precision","amount","original"]);var S=class extends _{static observedAttributes=["amount","threshold","heading","claimed","disabled","loading",...C];constructor(){super(`<div class="surface" part="ticket">
      <div class="offer">
        <h3 part="heading"></h3><grow-price part="price"></grow-price>
        <p class="muted" part="condition"></p><slot></slot>
      </div><div class="claim">${K}</div>
    </div>`,`
      .surface{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;
        padding:14px;gap:10px;position:relative;
        background:linear-gradient(110deg,color-mix(in srgb,var(--grow-accent) 9%,transparent),transparent 90%),var(--grow-surface)}
      .offer{min-width:0}
      h3{font-size:14px;font-weight:570}
      grow-price{display:flex;margin:5px 0;--grow-price-size:25px}
      .claim{display:grid;align-items:center;padding-inline-start:12px;border-inline-start:1px dashed var(--grow-border);
        min-block-size:calc(100% + 4px)}
      button.primary{padding-inline:12px;border-radius:30px}
      :host([claimed]) .primary{background:var(--grow-soft);color:var(--grow-muted);opacity:1;cursor:default;border-color:var(--grow-line)}
      :host([claimed]) .surface{background:var(--grow-surface)}
    `),this._button.addEventListener("click",()=>this.claim())}_sync(){x(this._root.querySelector("h3"),this.heading||"优惠券"),L(this,this.amount,null),d(this._root.querySelector("p"),this.threshold?"满 "+N(this).format(this.threshold)+" 可用":"无门槛"),this._buttonState(this.claimed?"已领取":"领取",this.claimed||this.disabled||this.amount==null||this.amount<=0)}claim(){if(this.disabled||this.loading||this.claimed||this._claiming||!this.amount)return!1;let t={amount:this.amount,threshold:this.threshold??0};this._claiming=!0;try{return!this.dispatchEvent(new CustomEvent("claim",{detail:t,bubbles:!0,composed:!0,cancelable:!0}))||this.disabled||this.loading||this.claimed?!1:(this.claimed=!0,m(this,"change",{...t,claimed:!0}),!0)}finally{this._claiming=!1}}};g(S,["heading"],["claimed"],["threshold"]);u("grow-coupon",S);var A=class extends p{static observedAttributes=[...T,"image","alt","heading","href"];constructor(){super(`<article part="card" class="surface">
      <a part="link">
        <div class="media" part="media">
          <img loading="lazy" decoding="async" part="image" hidden>
          <span class="muted" hidden>图片暂不可用</span>
          <slot name="badge"></slot>
        </div>
        <h3 part="heading"></h3>
      </a>
      <div part="description" class="muted"><slot></slot></div>
      <footer>
        <slot name="price"><grow-price part="price"></grow-price></slot>
        <slot name="actions"></slot>
      </footer>
    </article>`,`
      .surface{padding:0;overflow:clip}
      a{display:block;color:inherit;text-decoration:none;border-radius:inherit}
      a:focus-visible{outline-offset:-3px}
      .media{position:relative;display:grid;place-items:center;aspect-ratio:var(--grow-image-ratio,8/5);
        overflow:hidden;background:var(--grow-soft)}
      img{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
      slot[name=badge]{display:flex;position:absolute;inset-block-start:12px;inset-inline-start:12px;max-width:calc(100% - 24px);gap:5px;flex-wrap:wrap;
        border-radius:100vmax;background:var(--grow-surface);box-shadow:0 1px 3px #0001}
      ::slotted([slot=badge]){max-width:100%;white-space:normal}
      h3{padding:14px 16px 0;font-weight:620}
      [part=description]{padding-inline:16px;margin-block-start:4px}
      footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:14px 16px 16px}
      slot[name=price]{min-width:0;display:flex;flex:1 1 94px;max-width:100%;--grow-price-size:20px}
      slot[name=actions]{display:flex;min-width:0;gap:6px;flex-wrap:wrap;max-width:100%}
      @media(hover:hover) and (prefers-reduced-motion:no-preference){
        img{transition:transform 320ms var(--grow-ease)}
        a[href]:hover img{transform:scale(1.025)}
      }
    `),this._image=this._root.querySelector("img"),this._failed=this._image.nextElementSibling,this._image.addEventListener("error",()=>{this._image.hidden=!0,this._failed.hidden=!1})}_sync(){let t=this._root.querySelector("a"),e=!1;if(this.href&&URL.canParse(this.href,this.baseURI)){let r=new URL(this.href,this.baseURI).protocol;e=r==="https:"||r==="http:"}c(t,"href",e?this.href:null),this._image.alt=this.alt,this._image.getAttribute("src")!==(this.image||null)&&(c(this._image,"src",this.image||null),this._failed.hidden=!0,this._image.hidden=!this.image),this._image.parentElement.hidden=!this.image,x(this._root.querySelector("h3"),this.heading),this._price.hidden=this.amount==null,L(this)}focus(t){this._root.querySelector("a").focus(t)}};g(A,["heading","image","alt","href","currency","locale"],[],["amount","original","precision"]);u("grow-product-card",A);function j(i){if(i==null)return[];if(typeof i=="string")try{i=JSON.parse(i)}catch{return null}return Array.isArray(i)?i:null}var v=i=>typeof i=="string"&&i.trim().length>0,w=i=>new Set(i).size===i.length,et=i=>i.stock>0,U=(i,t)=>t.every((e,r)=>e==null||i.values[r]===e),D=i=>i?{...i,values:[...i.values]}:null,M=class extends p{static formAssociated=!0;static observedAttributes=["name","options","variants","value","required","disabled","label",...C];_internals=this.attachInternals();_options=[];_variants=[];_available=[];_choice=[];_buttons=[];_formDisabled=!1;constructor(){super(`<div part="panel" role="group" tabindex="-1" aria-describedby="availability">
      <div class="total">
        <grow-price part="price" hidden></grow-price><span class="from muted" hidden>起</span>
      </div>
      <div part="groups"></div>
      <p id="availability" class="muted" part="status" role="status" aria-atomic="true"></p>
    </div>`,`
      [part=panel]{min-width:0;outline-offset:4px}
      .total{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap}
      fieldset{box-sizing:border-box;display:block;border:none;padding:0;margin:14px 0 0;min-inline-size:0}
      legend{padding:0;margin:0 0 7px;font-weight:590;max-width:100%;overflow-wrap:anywhere}
      fieldset div{display:flex;gap:8px;flex-wrap:wrap}
      button{background:var(--grow-surface);border-color:var(--grow-border);font-weight:500;gap:8px;
        text-align:start;line-height:1.45}
      button::before{content:"";width:7px;height:7px;flex:none;border-radius:50%;box-shadow:0 0 0 1px var(--grow-border);
        transition:transform var(--grow-time-move) var(--grow-spring)}
      button[aria-pressed=true],button[aria-pressed=true]:enabled:hover{border-color:var(--grow-active);
        background:color-mix(in srgb,var(--grow-accent) 15%,var(--grow-surface))}
      button[aria-pressed=true]::before{background:var(--grow-active);box-shadow:none;transform:scale(1.2)}
      button[data-unavailable]{text-decoration:line-through}
      #availability{margin-top:12px;min-height:1.5em}
      @media(forced-colors:active){
        button[aria-pressed=true]{outline:2px solid Highlight}
        button[aria-pressed=true]::before{background:Highlight;forced-color-adjust:none}
      }
    `),this._panel=this._root.querySelector("[part=panel]"),this._groups=this._root.querySelector("[part=groups]"),this._from=this._root.querySelector(".from"),this._status=this._root.getElementById("availability"),this._groups.addEventListener("keydown",t=>{if(t.defaultPrevented||t.ctrlKey||t.altKey||t.metaKey||!t.target.matches("button"))return;let e=Array.from(t.target.parentElement.querySelectorAll("button:enabled")),r=e.indexOf(t.target),a=this.matches(":dir(rtl)")?-1:1,s={Home:0,End:e.length-1,ArrowLeft:r-a,ArrowRight:r+a,ArrowUp:r-1,ArrowDown:r+1}[t.key];typeof s!="number"||!e.length||(t.preventDefault(),e[(s+e.length)%e.length].focus())}),this.addEventListener("click",t=>{!t.defaultPrevented&&t.composedPath()[0]===this&&this.focus()})}attributeChangedCallback(t,e,r){e!==r&&(t==="options"||t==="variants"||t==="value"?this[t]=r:this._sync())}get options(){return this._options.map(t=>({name:t.name,values:[...t.values]}))}set options(t){let e=j(t);this._badOptions=!e||!e.every(a=>v(a?.name)&&Array.isArray(a.values)&&a.values.length>0&&a.values.every(v)&&w(a.values))||!w(e.map(a=>a.name));let r=new Map(this._options.map((a,s)=>[a.name,this._choice[s]]));this._options=this._badOptions?[]:e.map(a=>({name:a.name,values:[...a.values]})),this._choice=this._options.map(a=>r.get(a.name)??null),this._buildGroups(),this._reconcile()}get variants(){return this._variants.map(D)}set variants(t){let e=j(t);this._badVariants=!e||!e.every(r=>v(r?.id)&&Array.isArray(r.values)&&r.values.every(v)&&Number.isSafeInteger(r.stock)&&r.stock>=0&&Number.isFinite(r.price)&&r.price>=0&&(r.original==null||Number.isFinite(r.original)&&r.original>=0))||!w(e.map(r=>r.id))||!w(e.map(r=>JSON.stringify(r.values))),this._variants=this._badVariants?[]:e.map(D),this._reconcile()}_reconcile(){if(this._invalid=this._badOptions||this._badVariants||this._variants.some(e=>e.values.length!==this._options.length||this._options.some((r,a)=>!r.values.includes(e.values[a]))),this._available=this._invalid?[]:this._variants.filter(et),this._requested!=null&&this._options.length&&this._variants.length&&!this._invalid){let e=this._available.find(r=>r.id===this._requested);this._choice=e?[...e.values]:this._options.map(()=>null),this._requested=null}let t=[];for(let e of this._choice)t.push(e),e!=null&&!this._available.some(r=>U(r,t))&&(t[t.length-1]=null);this._choice=t,this._sync()}_buildGroups(){this._buttons=[];let t=this._options.map((e,r)=>{let a=document.createElement("fieldset"),s=document.createElement("legend"),n=document.createElement("div");s.textContent=e.name,a.part.add("group");for(let o of e.values){let l=document.createElement("button");l.type="button",l.part.add("option"),l.textContent=o,l.addEventListener("click",()=>{if(this._blocked||l.disabled)return;this._choice[r]=this._choice[r]===o?null:o,this._requested=null,this._sync();let h={value:this.value,variant:this.selected,selection:this.selection};m(this,"input",h),m(this,"change",h)}),n.append(l),this._buttons.push({i:r,value:o,button:l})}return a.append(s,n),a});this._groups.replaceChildren(...t)}_sync(){let t=this._available.filter(n=>U(n,this._choice));this._selected=this._choice.length&&this._choice.every(n=>n!=null)?t[0]??null:null,this._panel.setAttribute("aria-label",this.label||"选择规格"),this._panel.setAttribute("aria-disabled",String(this._blocked));for(let{i:n,value:o,button:l}of this._buttons){let h=this._available.some(b=>b.values[n]===o&&this._choice.every((V,I)=>n===I||V===null||V===b.values[I]));l.disabled=this._blocked||!h,l.setAttribute("aria-pressed",String(o===this._choice[n])),l.toggleAttribute("data-unavailable",!h),c(l,"title",h?null:"该组合暂时无货")}let e=1/0,r=-1/0;for(let n of t)e=Math.min(e,n.price),r=Math.max(r,n.price);this._price.hidden=!t.length,this._from.hidden=!(r>e),L(this,t.length?e:null,this._selected?.original??null);let a=this._options.filter((n,o)=>this._choice[o]==null).map(n=>n.name),s=this._invalid?"规格数据有误，请检查选项与库存":!this._options.length||!this._variants.length?"暂无规格":t.length?this._selected?"库存 "+this._selected.stock+" 件":"请选择"+a.join("、"):"暂时无货";d(this._status,s),this._internals.setFormValue(this.value||null),this.required&&!this.complete&&!this._blocked?this._internals.setValidity({valueMissing:!0},s,this._panel):this._internals.setValidity({})}get _blocked(){return this.disabled||this._formDisabled}get selected(){return D(this._selected)}get selection(){return[...this._choice]}get complete(){return!!this._selected}get value(){return this._selected?.id??""}set value(t){this._requested=t==null?"":String(t),this._choice=this._options.map(()=>null),this._reconcile()}clear(){this.value=""}focus(t){this._groups.querySelector("button:enabled")?.focus(t)}get form(){return this._internals.form}get validity(){return this._internals.validity}get validationMessage(){return this._internals.validationMessage}checkValidity(){return this._internals.checkValidity()}reportValidity(){return this._internals.reportValidity()}formDisabledCallback(t){this._formDisabled=t,this._sync()}formResetCallback(){this.value=this.getAttribute("value")}formStateRestoreCallback(t){this.value=t}};g(M,["name","label","currency","locale"],["disabled","required"],["precision"]);u("grow-sku-picker",M);var q=class extends _{static observedAttributes=[...T,"count","label","disabled","loading"];constructor(){super(`<div part="bar" class="surface">
      <div class="summary">
        <p class="muted" part="summary"></p>
        <grow-price part="price"></grow-price>
      </div>${K}
    </div>`,`
      .surface{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px}
      .summary{min-width:0;flex:1 1 90px}
      p{margin-bottom:2px;font-variant-numeric:tabular-nums}
      grow-price{display:flex;gap:0 8px;--grow-price-size:20px}
      button{flex:0 1 auto;min-width:76px;padding-inline:13px}
    `),this._button.addEventListener("click",()=>this.checkout())}get count(){return this.hasAttribute("count")?Math.floor(W(this.getAttribute("count"))??0):1}set count(t){c(this,"count",t)}get _unavailable(){return this.disabled||!this.count||this.amount==null}_sync(){L(this),d(this._root.querySelector("p"),"合计 · "+this.count+" 件"),this._buttonState(this.label||"去结算",this._unavailable)}checkout(){return this._unavailable||this.loading?!1:m(this,"checkout",{count:this.count,amount:this.amount,currency:P(this)})}};g(q,["label"]);u("grow-cart-bar",q);var E=class extends p{static observedAttributes=["recipient","phone","address","label","editable","disabled"];constructor(){super(`<article part="card" class="surface">
      <div class="details">
        <div class="contact">
          <strong part="recipient"></strong><bdi class="muted" part="phone" dir="ltr"></bdi>
          <span part="label" hidden></span>
        </div>
        <p part="address"></p>
      </div>
      <button part="edit" type="button" aria-label="编辑收货地址">
        ${Y("M14.5 5.5l4 4M4 20l4.5-1L21 6.5a1.4 1.4 0 0 0 0-2l-1.5-1.5a1.4 1.4 0 0 0-2 0L5 15.5 4 20Z")}
      </button>
    </article>`,`
      article{display:flex;align-items:center;gap:10px}
      .details{min-width:0;flex:1}
      .contact{display:flex;align-items:baseline;gap:5px 10px;flex-wrap:wrap}
      .contact>*{min-width:0}
      strong{font-size:16px;font-weight:620}
      bdi{font-variant-numeric:tabular-nums}
      [part=label]{color:var(--grow-focus);background:color-mix(in srgb,var(--grow-active) 11%,transparent);
        border-radius:6px;font-size:12px;padding:2px 7px;align-self:center}
      p{margin-top:6px;line-height:1.6;white-space:pre-line}
      button{color:var(--grow-muted);margin-inline-end:-7px}
    `),this._edit=this._root.querySelector("button"),this._edit.addEventListener("click",()=>{this.editable&&!this.disabled&&m(this,"edit")})}_sync(){for(let t of["recipient","phone","address","label"])x(this._root.querySelector("[part="+t+"]"),this[t]);this._edit.hidden=!this.editable,this._edit.disabled=this.disabled}focus(t){this.editable&&this._edit.focus(t)}};g(E,["recipient","phone","address","label"],["editable","disabled"]);u("grow-address-card",E);var z=class extends p{static observedAttributes=["current","steps","label"];_rows=[];constructor(){super(`<ol part="list"></ol>
      <p part="empty" class="muted">暂无进度</p>
      <span class="sr" role="status"></span>`,`
      ol{margin:0;padding:0;list-style:none}
      li{list-style:none;position:relative;padding-inline-start:32px}
      li:not(:last-child){padding-block-end:18px}
      li:not(:last-child)::before{content:"";position:absolute;width:1px;inset-inline-start:9.5px;
        top:20px;bottom:0;background:var(--grow-line)}
      li[data-state=done]:not(:last-child)::before{background:var(--grow-active)}
      [part=marker]{display:grid;place-items:center;position:absolute;top:1px;inset-inline-start:0;
        width:20px;height:20px;border:1px solid var(--grow-border);border-radius:50%;background:var(--grow-surface);
        transition:background-color var(--grow-time-color),border-color var(--grow-time-color)}
      [part=marker] svg{width:15px;height:15px;opacity:0;transform:scale(.65);
        transition:opacity var(--grow-time-press),transform var(--grow-time-move) var(--grow-spring)}
      [data-state=done] [part=marker]{background:var(--grow-accent);border-color:var(--grow-active);color:var(--grow-on-accent)}
      [data-state=done] svg{opacity:1;transform:scale(1)}
      [data-state=current] [part=marker]{border:2px solid var(--grow-active);box-shadow:0 0 0 3px color-mix(in srgb,var(--grow-accent) 16%,transparent)}
      [data-state=current] [part=marker]::after{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--grow-active)}
      h3{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;font-size:14px}
      [data-state=pending] h3{color:var(--grow-muted);font-weight:500}
      [part=time]{font-weight:400;font-variant-numeric:tabular-nums;margin-inline-start:auto}
      [part=description]{margin-top:4px;line-height:1.6}
      @media(forced-colors:active){
        [data-state=current] [part=marker]{outline:2px solid Highlight}
        [part=marker]{border-color:ButtonText}
      }
    `),this._list=this._root.querySelector("ol")}attributeChangedCallback(t,e,r){t==="steps"?this.steps=r:super.attributeChangedCallback(t,e,r)}get steps(){return this._rows.map(t=>({...t}))}set steps(t){let e=j(t);this._rows=e?.every(a=>v(a?.title))?e.map(a=>({title:a.title,time:String(a.time??""),description:String(a.description??"")})):[];let r=this._rows.map(a=>{let s=document.createElement("li");s.part.add("step"),s.innerHTML=`<span aria-hidden="true" part="marker">${Y("M5 12l4 4L19 6")}</span>
        <h3><span class="sr"></span><span part="title"></span><span class="muted" part="time"></span></h3>
        <p class="muted" part="description"></p>`;for(let n of["title","time","description"])x(s.querySelector("[part="+n+"]"),a[n]);return s});this._list.replaceChildren(...r),this._sync()}get current(){let t=this._rows.length-1,e=this.hasAttribute("current")?Number(this.getAttribute("current")):t;return Number.isInteger(e)?Math.min(t,Math.max(-1,e)):t}set current(t){c(this,"current",t)}_sync(){let t=this.current;this._list.setAttribute("aria-label",this.label||"订单进度"),this._list.hidden=!this._rows.length,this._root.querySelector("[part=empty]").hidden=!!this._rows.length,Array.from(this._list.children).forEach((e,r)=>{let a=r===t?"current":r<t?"done":"pending";e.dataset.state=a,c(e,"aria-current",r===t?"step":null),d(e.querySelector(".sr"),{current:"当前步骤，",done:"已完成，",pending:"待处理，"}[a])}),d(this._root.querySelector("[role=status]"),t>=0?"当前进度，"+this._rows[t].title:"")}};g(z,["label"]);u("grow-order-status",z);export{E as GrowAddressCard,q as GrowCartBar,k as GrowCountdown,S as GrowCoupon,z as GrowOrderStatus,y as GrowPrice,A as GrowProductCard,M as GrowSkuPicker};
