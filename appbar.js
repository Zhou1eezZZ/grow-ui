var L={version:1,color:{light:{canvas:"#f9fbfb",surface:"#ffffff",soft:"#edf1f2",fg:"#10161b",muted:"#56626b",line:"#dce3e5",border:"#77858c",accent:"#39e6be","on-accent":"#06251e",active:"#008567",focus:"#006b58",danger:"#ba243e",glow:"#18bca6"},dark:{canvas:"#080b0e",surface:"#11161b",soft:"#1c232a",fg:"#f1f5f6",muted:"#a0abb5",line:"#283138",border:"#788792",accent:"#6af4ce","on-accent":"#052119",active:"#5ae9c3",focus:"#6af4ce",danger:"#ff8696",glow:"#60f7d6"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function P({mass:s,stiffness:t,damping:i,sampleMs:e},r){let n=i/(2*s),a=Math.sqrt(t/s-n**2),o=Math.round(r/e);return Array.from({length:o+1},(k,g)=>{if(g===o)return 1;let h=g*r/(o*1e3);return+(1-Math.exp(-n*h)*(Math.cos(a*h)+n/a*Math.sin(a*h))).toFixed(4)})}var l=(s,t="",i="")=>Object.entries(s).map(([e,r])=>`--grow-${t}${e}:${r}${i};`).join("");function $(){let{color:s,radius:t,motion:i,space:e,type:r}=L,n=Object.fromEntries(Object.entries(i.curve).map(([g,h])=>[g,"cubic-bezier("+h+")"])),a=P(i.spring,i.durationMs.spring),o=l(s.light),k=l(s.dark);return`:where(:root){${l(n)}${l(t,"radius-","px")}${l(e,"space-","px")}${l(r,"type-","px")}${l(i.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${a});}}:where(:root,[data-grow-theme="system"]){${o}}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){${k}}}:where([data-grow-theme="system"]){color-scheme:light dark}:where([data-grow-theme="light"]){${o}color-scheme:light}:where([data-grow-theme="dark"]){${k}color-scheme:dark}`}function T(){if(document.getElementById("grow-ui-tokens"))return;let s=document.createElement("style");s.id="grow-ui-tokens",s.textContent=$(),document.head.append(s)}function p(s,t){T(),customElements.get(s)||customElements.define(s,t)}var j=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible {outline:2px solid var(--grow-focus);outline-offset:3px}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,q=new WeakMap;function b(s,t,i=""){let e=s.attachShadow({mode:"open"}),r=q.get(s.constructor);if(!r||r.html!==t||r.css!==i){let n=document.createElement("template");n.innerHTML=`<style>${j}${i}</style>${t}`,r={html:t,css:i,template:n},q.set(s.constructor,r)}return e.append(r.template.content.cloneNode(!0)),e}function c(s,t,i){return s.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:i}))}var C=`
  :host{display:block;min-inline-size:0;max-inline-size:100%;color:var(--grow-fg);
    font-size:14px;line-height:1.45;overflow-wrap:anywhere}
  button{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;
    padding:0;gap:9px;user-select:none;touch-action:manipulation;cursor:pointer;border:1px solid transparent;
    color:inherit;background:none;font-weight:550;line-height:1.35;border-radius:var(--grow-radius-control);
    transition:background-color var(--grow-time-color),transform var(--grow-time-press) var(--grow-ease)}
  button>*{pointer-events:none}
  button:disabled{cursor:not-allowed;opacity:.5}
  svg{flex:none;display:block;pointer-events:none}
  button:focus-visible{outline-offset:-3px}
  button.primary{background:var(--grow-accent);color:var(--grow-on-accent);
    box-shadow:inset 0 1px #ffffff35,0 1px 2px #0001;border-color:#0c261f20}
  button.primary:focus-visible{outline-color:var(--grow-on-accent)}
  @media(hover:hover){
    button:enabled:hover{background:var(--grow-soft)}
    button.primary:enabled:hover{background:color-mix(in srgb,var(--grow-accent) 86%,white)}
  }
  @media(prefers-reduced-motion:no-preference){button:enabled:active{transform:translateY(1px) scale(.96)}}
  @media(forced-colors:active){
    button,button.primary{border-color:ButtonText}
    button:disabled{color:GrayText;opacity:1}
    button.primary:focus-visible{outline-color:Highlight}
  }
`,M={back:"M15.5 4.5 8 12l7.5 7.5",plus:"M12 4v16M4 12h16",close:"M5 5l14 14M19 5 5 19",more:"M4 12h.1m7.9 0h.1m7.9 0h.1",delete:"M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8 7-8Zm2.5 5 6 6m0-6-6 6",done:"m4 12 5 5L20 6",edit:"m5 14 11-11a1.4 1.4 0 0 1 2 0l3 3a1.4 1.4 0 0 1 0 2L10 19l-6 1 1-6ZM14 5l5 5M4 20h17",camera:"M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm12 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",photo:"M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM3 17l5-5 3 3 5-6 5 5M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z",link:"M10 6.5 12 4.5a5.3 5.3 0 1 1 7.5 7.5l-2 2M14 17.5 12 19.5A5.3 5.3 0 1 1 4.5 12l2-2M8.5 15.5l7-7",copy:"M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16H3V5a2 2 0 0 1 2-2h11v1",message:"M12 3c5 0 9.5 3.5 9.5 8.5S17 20 12 20a10 10 0 0 1-4-.8L3 21l1.3-4.4A8.4 8.4 0 0 1 2.5 11.5C2.5 6.5 7 3 12 3ZM8 10h8m-8 4h5",save:"M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4V5Z",download:"M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 3v12m-5-5 5 5 5-5",scan:"M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4M5 12h14M8 8h5m-5 8h8"};function y(s){let t=Object.hasOwn(M,s)?s:"more";return`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${t==="more"?3:1.8}">
    <path d="${M[t]}"/></svg>`}function f(s,t,i=[]){for(let e of[...t,...i]){let r=i.includes(e);Object.defineProperty(s.prototype,e,{configurable:!0,get(){return r?this.hasAttribute(e):this.getAttribute(e)??""},set(n){r?this.toggleAttribute(e,!!n):n==null?this.removeAttribute(e):this.getAttribute(e)!==String(n)&&this.setAttribute(e,n)}})}}function S(s,t){for(let i of t){if(!Object.hasOwn(s,i))continue;let e=s[i];delete s[i],s[i]=e}}var w=(s,t,i)=>s.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,cancelable:!0,detail:i})),d=(s,t)=>{s.textContent!==t&&(s.textContent=t)},m=class extends HTMLElement{static observedAttributes=["heading","label","back","back-label","disabled","safe"];_size=new ResizeObserver(()=>this._measure());constructor(){super();let t=b(this,`<nav part="bar">
      <div part="start"><button type="button" part="back">${y("back")}</button><slot name="start"></slot></div>
      <div part="title"><slot></slot><span></span></div>
      <div part="end"><slot name="end"></slot></div>
    </nav>`,C+`
      :host{width:100%;background:var(--grow-surface);border-bottom:1px solid var(--grow-line)}
      :host([sticky]){position:sticky;top:var(--grow-nav-top,0px);z-index:2}
      :host([safe]){padding-block-start:env(safe-area-inset-top,0px)}
      :host([safe]) nav{padding-inline:max(6px,env(safe-area-inset-left,0px),env(safe-area-inset-right,0px))}
      nav{position:relative;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;
        padding:4px 6px;min-height:52px}
      [part=start],[part=end]{display:flex;align-items:center;flex-wrap:wrap;max-width:50%;min-width:0}
      [part=end]{justify-content:flex-end}
      ::slotted(*){min-inline-size:0;max-inline-size:100%}
      [part=title]{position:absolute;inset-inline:var(--edge,50px);top:50%;transform:translateY(-50%);
        overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center;
        font-size:16px;font-weight:630;letter-spacing:-.01em;min-width:0}
      nav[data-stacked] [part=title]{order:1;position:static;flex:0 0 100%;transform:none;margin:3px 0 6px}
      :host(:dir(rtl)) [part=back] svg{transform:scaleX(-1)}
    `);this._bar=t.querySelector("nav"),this._title=t.querySelector("[part=title]"),this._back=t.querySelector("button"),this._back.addEventListener("click",()=>this.requestBack()),t.addEventListener("slotchange",()=>this._sync())}connectedCallback(){S(this,["heading","label","back","disabled","sticky","safe"]);for(let t of[this._bar,this._bar.firstElementChild,this._bar.lastElementChild])this._size.observe(t);this._sync()}disconnectedCallback(){this._size.disconnect()}attributeChangedCallback(){this.isConnected&&this._sync()}_sync(){this._back.hidden=!this.back,this._back.disabled=this.disabled,this._back.setAttribute("aria-label",this.getAttribute("back-label")||"返回");let t=this._title.firstElementChild,i=t.assignedNodes().map(r=>r.textContent).join("").trim(),e=i||this.heading;t.hidden=!i,d(t.nextElementSibling,i?"":this.heading),this._title.hidden=!e,this._title.title=e,this._bar.setAttribute("aria-label",this.label||e||"页面导航"),this._measure()}_measure(){if(!this.isConnected||!this._bar.offsetWidth)return;let t=this._bar,i=parseFloat(getComputedStyle(t).paddingInlineStart),e=Math.ceil(Math.max(t.firstElementChild.offsetWidth,t.lastElementChild.offsetWidth)+i+5);t.style.setProperty("--edge",e+"px"),t.toggleAttribute("data-stacked",t.clientWidth-2*e<56)}requestBack(){return!this.back||this.disabled?!1:w(this,"back")}focus(t){this.back&&this._back.focus(t)}};f(m,["heading","label"],["back","disabled","safe","sticky"]);p("grow-nav-bar",m);function N(s){if(typeof s=="string")try{s=JSON.parse(s)}catch{return[]}return Array.isArray(s)?s.map(t=>({value:String(t?.value??t?.label??""),label:String(t?.label??t?.value??""),icon:typeof t?.icon=="string"&&Object.hasOwn(M,t.icon)?t.icon:"more",disabled:!!t?.disabled})).filter(t=>t.value&&t.label):[]}var D=["actions","label","open","disabled"],u=class extends HTMLElement{_actions=[];constructor(t,i){super(),this._root=b(this,t,C+i),this._list=this._root.querySelector("[part=actions]"),this._list.addEventListener("click",e=>{let r=e.target.closest("button");if(!r||r.disabled||this.disabled||!this.open)return;let n=+r.dataset.index,a=this._actions[n];a&&!a.disabled&&w(this,"action",{...a,index:n})&&this.close(a.value)}),this._list.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;let r=this._enabled;if(!r.length)return;let n=r.indexOf(e.target),a=this.matches(":dir(rtl)")?-1:1,o={ArrowUp:n-1,ArrowDown:n+1,ArrowRight:n+a,ArrowLeft:n-a,Home:0,End:r.length-1}[e.key];typeof o=="number"&&(e.preventDefault(),r[(o+r.length)%r.length].focus())})}get _enabled(){return Array.from(this._list.querySelectorAll("button:enabled"))}connectedCallback(){this._ready=!0,S(this,["actions","disabled","heading","label","open"]),this._sync()}attributeChangedCallback(t,i,e){i!==e&&(t==="actions"?this.actions=e:this.isConnected&&this._ready&&this._sync())}get actions(){return this._actions.map(t=>({...t}))}set actions(t){let i=this._list.contains(this._root.activeElement);this._actions=N(t),this._list.replaceChildren(...this._actions.map((e,r)=>{let n=document.createElement("button");return n.type="button",n.part.add("item"),n.dataset.index=String(r),n.disabled=e.disabled,n.innerHTML=y(e.icon)+"<span></span>",n.lastElementChild.textContent=e.label,n})),this.isConnected&&this._ready&&(this._sync(),i&&this.open&&(this._enabled[0]??this._trigger??this._cancel)?.focus())}show(){this.disabled||(this.open=!0)}close(){this.open=!1}};f(u,["label"],["open","disabled"]);var v=class extends u{static observedAttributes=D;_expanded=!1;constructor(){super(`<button type="button" part="trigger" class="primary" aria-controls="tray">${y("plus")}</button>
      <div class="tray" id="tray" inert aria-hidden="true"><div part="actions" role="group"></div></div>`,`
      /* Sticky rather than fixed: the last row retains space at scroll end. */
      :host{display:flex;flex-direction:column;align-items:flex-end;position:sticky;bottom:0;z-index:1;
        pointer-events:none;padding:4px 6px max(8px,env(safe-area-inset-bottom,0px));min-height:68px}
      :host([inline]){position:relative}
      button{pointer-events:auto}
      [part=trigger]{order:1;width:56px;height:56px;border-radius:50%;box-shadow:inset 0 1px #fff6,0 3px 10px #041e1a26}
      [part=trigger] svg{width:25px;height:25px;transition:transform var(--grow-time-spring) var(--grow-spring)}
      [aria-expanded=true] svg{transform:rotate(45deg)}
      .tray{display:grid;grid-template-rows:0fr;max-width:100%;min-width:0;opacity:0;
        transition:grid-template-rows var(--grow-time-move) var(--grow-ease),opacity var(--grow-time-exit)}
      .tray:not([inert]){grid-template-rows:1fr;opacity:1}
      .tray[inert] *{pointer-events:none}
      [part=actions]{display:flex;flex-direction:column;align-items:flex-end;min-height:0;max-height:min(50dvh,330px);
        overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;pointer-events:auto}
      [part=item]{max-width:100%;flex:none;padding:8px 14px;margin-block-end:8px;border-radius:99px;
        background:var(--grow-surface);border-color:var(--grow-border);text-align:start}
      [part=item] span{min-width:0}
      [part=item] svg{color:var(--grow-focus)}
    `),this._trigger=this._root.querySelector("[part=trigger]"),this._tray=this._root.getElementById("tray"),this._trigger.addEventListener("click",t=>{if(!this.disabled){if(!this._actions.length){c(this,"activate");return}this.open?this.close():(this.show(),t.detail||this._enabled[0]?.focus({preventScroll:!0}))}})}_sync(){let t=this._actions.length>0;if(this.open&&(!t||this.disabled)){this.open=!1;return}if(this._trigger.disabled=this.disabled,this._trigger.setAttribute("aria-label",this.label||"新建"),this._list.setAttribute("aria-label",this.label||"新建"),t?this._trigger.setAttribute("aria-expanded",String(this.open)):this._trigger.removeAttribute("aria-expanded"),this._expanded!==this.open){if(this._expanded=this.open,this.open){this._listeners=new AbortController;let{signal:i}=this._listeners,e=r=>{r.composedPath().includes(this)||(this.open=!1)};for(let r of["pointerdown","focusin"])this.ownerDocument.addEventListener(r,e,{capture:!0,signal:i});this.ownerDocument.addEventListener("keydown",r=>{r.defaultPrevented||r.key!=="Escape"||r.isComposing||(r.preventDefault(),r.stopPropagation(),this.close())},{capture:!0,signal:i}),this._list.scrollTop=0}else this._listeners?.abort();this._tray.inert=!this.open,this._tray.setAttribute("aria-hidden",String(!this.open)),c(this,"toggle",{open:this.open})}}disconnectedCallback(){this._listeners?.abort(),this._ready=!1,this._expanded=!1,this._tray.inert=!0,this._tray.setAttribute("aria-hidden","true"),this.open=!1}close(){if(!this.open)return;let t=this.matches(":focus-within")||this.ownerDocument.activeElement===this.ownerDocument.body;this.open=!1,!this.disabled&&t&&this.focus({preventScroll:!0})}toggle(){this.open?this.close():this.show()}click(){this._trigger.click()}focus(t){this._trigger.focus(t)}};f(v,[],["inline"]);p("grow-fab",v);var E=new WeakMap;function H(s){let t=s.documentElement,i=E.get(s);if(!i){let{style:e}=t,r=["overflow-x","overflow-y","scrollbar-gutter"].map(n=>[n,e.getPropertyValue(n),e.getPropertyPriority(n)]);t.clientWidth<s.defaultView.innerWidth&&!getComputedStyle(t).scrollbarGutter?.includes("stable")&&(e.scrollbarGutter="stable"),e.setProperty("overflow","hidden","important"),i={count:0,saved:r},E.set(s,i)}return i.count++,()=>{if(!--i.count){for(let e of i.saved)t.style.setProperty(...e);E.delete(s)}}}var x=class extends u{static observedAttributes=[...D,"heading","cancel-label"];constructor(){super(`<dialog part="panel" aria-labelledby="heading">
      <h2 id="heading" part="heading"></h2>
      <div part="preview"><slot></slot></div>
      <div part="actions" role="group"></div>
      <p part="empty" hidden>暂无可用操作</p>
      <button type="button" part="cancel"></button>
    </dialog>`,`
      :host{display:contents}
      dialog{position:fixed;inset:auto 0 0;margin:0 auto;box-sizing:border-box;
        width:min(100%,31rem);max-width:100%;max-height:calc(100dvh - 24px);
        padding:20px max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));
        border:1px solid var(--grow-line);border-radius:24px 24px 0 0;overflow:auto;overscroll-behavior:contain;
        background:var(--grow-surface);color:var(--grow-fg);font:inherit;text-align:start;box-shadow:0 -8px 40px #06151a12;
        transition:opacity var(--grow-time-exit),transform var(--grow-time-exit) var(--grow-ease),
          display var(--grow-time-exit),overlay var(--grow-time-exit);transition-behavior:allow-discrete}
      dialog[open]{display:flex;flex-direction:column;transition-duration:var(--grow-time-move)}
      dialog:not([open]){opacity:0;transform:translateY(18px);pointer-events:none;display:none}
      dialog::backdrop{background:rgb(4 10 18 / 45%);opacity:0;
        transition:opacity var(--grow-time-exit),display var(--grow-time-exit),overlay var(--grow-time-exit);
        transition-behavior:allow-discrete}
      dialog:not([open])::backdrop{pointer-events:none}
      dialog[open]::backdrop{opacity:1}
      @starting-style{
        dialog[open]{opacity:0;transform:translateY(18px)}
        dialog[open]::backdrop{opacity:0}
      }
      h2{font-size:17px;line-height:1.4;font-weight:640;margin:0;text-align:center}
      [part=preview],[part=empty]{color:var(--grow-muted);font-size:13px;text-align:center;margin-top:6px}
      [part=actions]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(84px,100%),1fr));
        gap:10px 4px;margin-block:16px;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px}
      [part=item]{display:flex;flex-direction:column;gap:7px;padding:6px 3px;min-width:0;
        min-height:80px;text-align:center;font-size:13px}
      [part=item] span{max-width:100%;overflow-wrap:anywhere}
      [part=item] svg{width:48px;height:48px;padding:12px;border-radius:15px;color:var(--grow-focus);
        background:color-mix(in srgb,var(--grow-active) 10%,var(--grow-surface));transition:transform var(--grow-time-spring) var(--grow-spring)}
      [part=cancel]{flex:none;width:100%;padding:10px;background:var(--grow-soft)}
      @media(hover:hover) and (prefers-reduced-motion:no-preference){
        [part=item]:enabled:hover svg{transform:translateY(-2px)}
      }
      @media(prefers-reduced-motion:reduce){dialog::backdrop{transition:none}}
      @media(max-height:360px){dialog[open]{display:block}[part=actions]{overflow:visible}}
      @media(forced-colors:active){dialog{border-color:CanvasText}}
    `);let t=this._dialog=this._root.querySelector("dialog");this._cancel=this._root.querySelector("[part=cancel]"),this._cancel.addEventListener("click",()=>this._dismiss()),this._root.querySelector("slot").addEventListener("slotchange",()=>this._preview()),t.addEventListener("cancel",r=>{r.preventDefault(),this._dismiss()}),t.addEventListener("close",()=>{!t.open&&this.isConnected&&this.open&&(this.open=!1)}),t.addEventListener("keydown",r=>{if(r.key!=="Tab"||r.defaultPrevented||r.ctrlKey||r.altKey||r.metaKey)return;let n=this._enabled[0]||this._cancel;r.target===(r.shiftKey?n:this._cancel)&&(r.preventDefault(),(r.shiftKey?this._cancel:n).focus())});let i=r=>{if(r.target!==t)return!1;let n=t.getBoundingClientRect();return r.clientX<n.left||r.clientX>=n.right||r.clientY<n.top||r.clientY>=n.bottom},e=!1;t.addEventListener("pointerdown",r=>{e=r.button===0&&i(r)}),t.addEventListener("pointercancel",()=>{e=!1}),t.addEventListener("click",r=>{e&&i(r)&&this._dismiss(),e=!1})}get returnValue(){return this._dialog.returnValue}_preview(){let t=this._root.querySelector("slot");t.parentElement.hidden=!t.assignedNodes().some(i=>i.nodeType===1||i.textContent.trim())}_sync(){let t=this._dialog;if(d(this._root.querySelector("h2"),this.heading||"分享方式"),d(this._cancel,this.getAttribute("cancel-label")||"取消"),this._list.setAttribute("aria-label",this.label||"可选操作"),this._list.hidden=!this._actions.length,this._root.querySelector("[part=empty]").hidden=!!this._actions.length,this._preview(),this.disabled&&this.open){this.open=!1;return}if(!this.open)return this._finish(!0);if(t.open)return;let i=this.ownerDocument.activeElement;for(;i?.shadowRoot?.activeElement;)i=i.shadowRoot.activeElement;this._opener=i,t.returnValue="",this._unlock=H(this.ownerDocument);try{t.showModal(),t.open&&(t.scrollTop=this._list.scrollTop=0,this.focus(),c(this,"grow-open"))}finally{t.open||(this.open=!1)}}_dismiss(){w(this,"cancel")&&this.close()}_finish(t){if(!this._unlock)return;let i=this._unlock;this._unlock=null;let e=this._opener;this._opener=null;let r=this.returnValue;this._dialog.close(),i(),e?.isConnected&&this.ownerDocument.activeElement===this.ownerDocument.body&&e.focus({preventScroll:!0}),t&&c(this,"close",{returnValue:r})}showModal(){this.show()}close(t=""){this.open&&(this._dialog.returnValue=String(t),this.open=!1)}focus(t){this.open&&(this._enabled[0]||this._cancel).focus(t)}disconnectedCallback(){this._ready=!1,this._finish(!1),this.open=!1}};f(x,["heading"]);p("grow-share-sheet",x);function z(s){let t=String(s??"").normalize("NFKC").trim().replace(",",".");if(t==="")return"";if(!/^\d*(?:\.\d*)?$/.test(t))return null;let[i,e]=t.split("."),r=(i.replace(/^0+(?=\d)/,"")||"0")+(e==null?"":"."+e);return r.replace(".","").length<=15?r:null}var A=(s,t)=>s!=null&&String(s).trim()!==""&&Number.isFinite(+s)?Math.max(0,+s):t,O=Array.from("1234567890",s=>`<button type="button" data-key="${s}" part="digit">${s}</button>`).join(""),_=class extends HTMLElement{static formAssociated=!0;static observedAttributes=["value","label","aria-label","name","prefix","suffix","precision","min","max","disabled","required","done-label","hint","error"];_internals=this.attachInternals();_draft="";_previous="";_formDisabled=!1;_touched=!1;_composing=!1;constructor(){super();let t=this._root=b(this,`<label part="label" for="value" hidden></label>
      <div part="display">
        <span part="prefix"></span>
        <input id="value" part="control" type="text" inputmode="none" spellcheck="false"
          autocomplete="off" dir="ltr" aria-describedby="hint" placeholder="0">
        <span part="suffix"></span>
      </div>
      <div part="keys" role="group" aria-label="数字键盘" dir="ltr">
        ${O}
        <button type="button" part="decimal" data-key="." aria-label="小数点">.</button>
        <button type="button" part="backspace" data-key="backspace" aria-label="退格">${y("delete")}</button>
        <button type="button" part="clear" data-key="clear">清空</button>
        <button type="button" class="primary" part="done" data-key="done"></button>
      </div>
      <div id="hint" part="hint" role="status"></div>`,C+`
      :host{width:100%;max-width:var(--grow-keypad-width,360px)}
      [part=label]{display:block;font-weight:560;margin-bottom:6px}
      [part=display]{display:flex;gap:6px;align-items:baseline;min-height:52px;
        border-radius:var(--grow-radius-control);border:1px solid var(--grow-border);
        background:var(--grow-surface);padding-inline:10px}
      [part=display]:focus-within{outline:2px solid var(--grow-focus);outline-offset:2px}
      [part=display]:has([aria-invalid=true]){border-color:var(--grow-danger)}
      input{width:100%;height:50px;flex:1;min-width:0;text-align:end;background:none;padding:0;
        border:0;outline:none;font-size:25px;font-weight:600;letter-spacing:-.02em;
        font-variant-numeric:tabular-nums;caret-color:var(--grow-focus)}
      input[data-long]{font-size:17px}
      input::placeholder{color:var(--grow-muted)}
      [part=prefix],[part=suffix]{max-width:25%;min-width:0;color:var(--grow-muted);font-size:15px;line-height:1.4}
      [part=keys]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(48px,1.15fr);
        grid-auto-rows:minmax(46px,auto);gap:5px;margin-top:8px}
      button{min-width:0;min-height:46px;border-color:var(--grow-line);font-size:18px;
        font-weight:550;font-variant-numeric:tabular-nums;background:var(--grow-surface);
        box-shadow:inset 0 1px #fff1,0 1px 2px #00000008}
      button[data-key="0"]{grid-column:1 / span 2}
      [data-integer] button[data-key="0"]{grid-column:1 / span 3}
      [part=backspace]{grid-column:4;grid-row:1}
      [part=clear]{grid-column:4;grid-row:2;color:var(--grow-muted);font-size:14px}
      [part=done]{grid-column:4;grid-row:3 / span 2;font-size:15px;padding:4px;overflow-wrap:anywhere}
      [part=hint]{font-size:13px;margin-top:5px;min-height:1.45em;line-height:1.45;color:var(--grow-muted)}
      [part=hint][data-error]{color:var(--grow-danger)}
      :host(:disabled){opacity:.58}
      @media(forced-colors:active){button{border-color:ButtonText}}
    `),i=this._input=t.querySelector("input");this._keys=t.querySelector("[part=keys]"),this._status=t.getElementById("hint"),this._done=t.querySelector("[part=done]"),this._keys.addEventListener("mousedown",e=>{this._root.activeElement===i&&e.preventDefault()}),this._keys.addEventListener("click",e=>{let r=e.target.closest("[data-key]");!r||r.disabled||(e.detail&&r!==this._done&&i.focus({preventScroll:!0}),this.press(r.dataset.key))}),t.addEventListener("keydown",e=>this._key(e)),i.addEventListener("compositionstart",()=>{this._composing=!0}),i.addEventListener("compositionend",()=>{this._composing=!1,this._typed()}),i.addEventListener("input",e=>{e.stopPropagation(),!this._composing&&!e.isComposing&&this._typed()}),i.addEventListener("change",e=>e.stopPropagation()),this.addEventListener("invalid",()=>{this._touched=!0,this._sync()}),this.addEventListener("click",e=>{!e.defaultPrevented&&e.composedPath()[0]===this&&this.focus()})}connectedCallback(){S(this,["precision","min","max","value","label","name","prefix","suffix","disabled","required","hint","error","doneLabel"]),this._sync()}attributeChangedCallback(t,i,e){i!==e&&(t==="value"?this.value=e:this._sync())}get precision(){return Math.min(6,Math.floor(A(this.getAttribute("precision"),2)))}set precision(t){t==null?this.removeAttribute("precision"):this.setAttribute("precision",t)}get min(){return A(this.getAttribute("min"),0)}set min(t){t==null?this.removeAttribute("min"):this.setAttribute("min",t)}get max(){return A(this.getAttribute("max"),null)}set max(t){t==null?this.removeAttribute("max"):this.setAttribute("max",t)}get doneLabel(){return this.getAttribute("done-label")||"完成"}set doneLabel(t){this.setAttribute("done-label",t??"")}get value(){return this._draft}set value(t){this._previous=this._draft=z(t)??"",this._touched=!1,this._sync()}get valueAsNumber(){return this.value===""?NaN:Number(this.value)}set valueAsNumber(t){this.value=t}get _blocked(){return this.disabled||this._formDisabled}get form(){return this._internals.form}get labels(){return this._internals.labels}get validity(){return this._internals.validity}get willValidate(){return this._internals.willValidate}get validationMessage(){return this._internals.validationMessage}checkValidity(){return this._internals.checkValidity()}reportValidity(){return this._internals.reportValidity()}setCustomValidity(t){this.error=t}focus(t){this._input.focus(t)}blur(){this._root.activeElement?.blur()}clear(){this.value=""}formDisabledCallback(t){this._formDisabled=t,this._sync()}formResetCallback(){this.value=this.getAttribute("value")}formStateRestoreCallback(t){this.value=t}_problem(){return this.error?["customError",this.error]:this.max!=null&&this.max<this.min?["customError","上限必须大于或等于下限"]:this._draft?this._draft.includes(".")&&(!this.precision||this._draft.split(".")[1].length>this.precision)?["stepMismatch",this.precision?"最多保留 "+this.precision+" 位小数":"请填写整数"]:this.valueAsNumber<this.min?["rangeUnderflow","数值不能小于 "+this.min]:this.max!=null&&this.valueAsNumber>this.max?["rangeOverflow","数值不能大于 "+this.max]:null:this.required?["valueMissing","请输入数值"]:null}_sync(t=""){let i=this._input,e=this._root.querySelector("label");d(e,this.label),e.hidden=!this.label;for(let a of["prefix","suffix"]){let o=this._root.querySelector("[part="+a+"]");d(o,this[a]),o.hidden=!this[a]}i.setAttribute("aria-label",this.getAttribute("aria-label")||this.label||Array.from(this.labels??[],a=>a.textContent.trim()).join(" ").trim()||"数值"),i.disabled=this._blocked,i.required=this.required,i.value!==this._draft&&(i.value=this._draft),i.toggleAttribute("data-long",this._draft.length>10);let r=this._problem(),n=r&&(this._touched||this.error||this._draft);this._internals.setFormValue(this._draft.replace(/\.$/,"")),r&&!this._blocked?this._internals.setValidity({[r[0]]:!0},r[1],i):this._internals.setValidity({}),n?i.setAttribute("aria-invalid","true"):i.removeAttribute("aria-invalid"),d(this._status,t||(n?r[1]:this.hint)),this._status.toggleAttribute("data-error",!!(n||t)),this._keys.toggleAttribute("data-integer",!this.precision),this._root.querySelector("[part=decimal]").hidden=!this.precision,d(this._done,this.doneLabel);for(let a of this._keys.children){let o=a.dataset.key;a.disabled=this._blocked||o==="done"&&(!this._draft||!!r)||(o==="clear"||o==="backspace")&&!this._draft}}_typed(){this._accept(this._input.value,this._input.selectionStart)}_accept(t,i){let e=z(t),r=e?.split(".")[1],n=t.length<this._draft.length&&this._problem()?.[0]==="stepMismatch";if(e==null||(r?.length>this.precision||!this.precision&&r!=null)&&!n)return this._sync(e==null?"请输入不超过 15 位的非负数":this.precision?"最多保留 "+this.precision+" 位小数":"请填写整数"),!1;let a=this._draft;this._draft=e,this._touched=!0,this._sync();let o=Math.max(0,i+e.length-t.length);return this._input.setSelectionRange(o,o),a===e?!1:(c(this,"input",{value:this.value,valueAsNumber:this.valueAsNumber}),!0)}press(t){if(this._blocked||this._composing)return!1;if(t==="done")return this.done();if(t==="clear")return this._accept("",0);let i=this._input,e=i.selectionStart??this._draft.length,r=i.selectionEnd??e;if(t==="backspace")e===r&&(e=Math.max(0,e-1)),t="";else if(!/^[0-9.]$/.test(t))return!1;return this._accept(this._draft.slice(0,e)+t+this._draft.slice(r),e+t.length)}_key(t){if(!(t.defaultPrevented||t.isComposing||t.keyCode===229||this._composing||this._blocked||t.ctrlKey||t.metaKey||t.altKey)){if(t.target===this._input&&!t.shiftKey&&(t.key==="Home"||t.key==="End")){t.preventDefault();let i=t.key==="Home"?0:this._draft.length;this._input.setSelectionRange(i,i);return}if(t.key==="Escape"&&this._draft!==this._previous){t.preventDefault(),t.stopPropagation(),this._accept(this._previous,this._previous.length);return}if(t.key==="Enter"&&t.target===this._input){t.preventDefault(),t.repeat||this.done();return}(t.key==="Backspace"||/^[0-9.,]$/.test(t.key))&&(t.preventDefault(),this.press(t.key==="Backspace"?"backspace":t.key===","?".":t.key))}}done(){if(this._blocked||this._composing||this._finishing||(this._touched=!0,this._sync(),this._problem()||!this.value))return!1;let t=this.value,i=t.replace(/\.$/,""),e={value:i,valueAsNumber:Number(i)};this._finishing=!0;try{if(!w(this,"done",e))return!1;if(this.value!==t)return!0;let r=this._previous!==i;return this._previous=this._draft=i,this._sync(),r&&c(this,"change",e),!0}finally{this._finishing=!1}}};f(_,["name","label","hint","error","prefix","suffix"],["disabled","required"]);p("grow-keypad",_);export{v as GrowFab,_ as GrowKeypad,m as GrowNavBar,x as GrowShareSheet};
