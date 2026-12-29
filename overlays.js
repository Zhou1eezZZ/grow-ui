var u={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function M({mass:o,stiffness:e,damping:t,sampleMs:n},i){let s=t/(2*o),a=Math.sqrt(e/o-s**2),r=Math.round(i/n);return Array.from({length:r+1},(c,l)=>{if(l===r)return 1;let p=l*i/(r*1e3);return+(1-Math.exp(-s*p)*(Math.cos(a*p)+s/a*Math.sin(a*p))).toFixed(4)})}var d=(o,e="",t="")=>Object.entries(o).map(([n,i])=>`--grow-${e}${n}:${i}${t};`).join("");function L(){let{light:o,dark:e}=u.color,t="--grow-day:initial;--grow-night: ;color-scheme:light;",n="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+t+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+n+'}}:where([data-grow-theme="light"]){'+t+'}:where([data-grow-theme="dark"]){'+n+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(o).map(i=>"--grow-"+i+":var(--grow-day,var(--grow-light-"+i+","+o[i]+")) var(--grow-night,var(--grow-dark-"+i+","+e[i]+"));").join("")+"}"}function b(){let{radius:o,motion:e,space:t,type:n}=u,i=Object.fromEntries(Object.entries(e.curve).map(([a,r])=>[a,"cubic-bezier("+r+")"])),s=M(e.spring,e.durationMs.spring);return`:where(:root){${d(i)}${d(o,"radius-","px")}${d(t,"space-","px")}${d(n,"type-","px")}${d(e.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${s});}}`+L()}function S(){if(document.getElementById("grow-ui-tokens"))return;let o=document.createElement("style");o.id="grow-ui-tokens",o.textContent=b(),document.head.append(o)}function f(o,e){S(),customElements.get(o)||customElements.define(o,e)}var z=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,w=new WeakMap;function g(o,e,t=""){let n=o.attachShadow({mode:"open"}),i=w.get(o.constructor);if(!i||i.html!==e||i.css!==t){let s=document.createElement("template");s.innerHTML=`<style>${z}${t}</style>${e}`,i={html:e,css:t,template:s},w.set(o.constructor,i)}return n.append(i.template.content.cloneNode(!0)),n}function x(o,e,t){return o.dispatchEvent(new CustomEvent(e,{bubbles:!0,composed:!0,detail:t}))}var $=Symbol.for("grow-ui/overlays/v1");function h(o){return o[$]??={dialogs:[]}}function T(o){let e=o.ownerDocument,t=h(e),{dialogs:n}=t,i=e.documentElement,s=e.activeElement;for(;s?.shadowRoot?.activeElement;)s=s.shadowRoot.activeElement;if(!n.length){let{style:r}=i,c=["overflow-x","overflow-y","scrollbar-gutter"].map(l=>[l,r.getPropertyValue(l),r.getPropertyPriority(l)]);i.clientWidth<e.defaultView.innerWidth&&!getComputedStyle(i).scrollbarGutter?.includes("stable")&&(r.scrollbarGutter="stable"),r.setProperty("overflow","hidden","important"),t.restore=()=>{for(let l of c)r.setProperty(...l)}}let a={dialog:o,opener:s};return n.push(a),()=>{let r=n.indexOf(a);n.splice(r,1),t.current?.parentNode===o&&t.current.hide(),t.toast?.parentNode===o&&t.toast.remove(),n.length||(t.restore(),t.restore=null),n[r]?n[r].opener=a.opener:a.opener?.isConnected&&(!e.activeElement||e.activeElement===e.body)&&a.opener.focus({preventScroll:!0})}}function y(o){if(o.hidden||o.inert||o.matches(":disabled"))return;let e=o.assignedElements?.({flatten:!0})??o.shadowRoot?.children??o.children;for(let t=e.length-1;t>=0;t--){let n=y(e[t]);if(n)return n}if(o.tabIndex>=0&&o.getClientRects().length&&getComputedStyle(o).visibility==="visible")return o}var k=o=>`<button type="button" part="close" aria-label="${o}">
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/>
  </svg>
</button>`,E=`
  :host{display:contents}
  [part=panel]{
    position:fixed;inset:0;margin:auto;padding:0;
    color:var(--grow-fg);background:var(--grow-surface);font:inherit;text-align:start;
    border:1px solid var(--grow-line);border-radius:var(--grow-radius-panel);
    box-shadow:inset 0 1px 0 #ffffff24,0 2px 5px #07121a12,0 20px 60px -16px #030d1a4d;
    max-inline-size:calc(100% - 32px);max-block-size:calc(100% - 32px);
    max-block-size:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;
    transition:opacity var(--grow-time-exit),transform var(--grow-time-exit) var(--grow-ease),
      display var(--grow-time-exit),overlay var(--grow-time-exit);
    transition-behavior:allow-discrete;
  }
  [part=panel]:not([open]){
    opacity:0;transform:translateY(8px) scale(.985);pointer-events:none;display:none
  }
  [part=panel][open]{display:flex;transition-duration:var(--grow-time-move)}
  @starting-style{
    [part=panel][open]{opacity:0;transform:translateY(8px) scale(.985)}
  }
  button{
    margin-inline-start:auto;display:grid;place-items:center;flex:none;cursor:pointer;
    width:44px;height:44px;padding:0;border:0;background:none;
    border-radius:50%;color:var(--grow-muted);
    transition:background-color var(--grow-time-color),transform var(--grow-time-press) var(--grow-ease)
  }
  button:focus-visible{outline-offset:-4px}
  @media(hover:hover){button:hover{background:var(--grow-soft);color:var(--grow-fg)}}
  button:active{background:var(--grow-soft);transform:scale(.94)}
  @media(prefers-reduced-motion:reduce){button:active{transform:none}}
  @media(forced-colors:active){[part=panel]{border-color:CanvasText}}
`,m=class extends HTMLElement{static observedAttributes=["heading","open","aria-label"];#e;#n;#t;constructor(){super();let e=g(this,`
      <dialog part="panel" aria-labelledby="heading">
        <header role="presentation"><h2 id="heading" part="heading"></h2>${k("关闭")}</header>
        <section part="body"><slot></slot></section>
        <slot name="footer" part="footer"></slot>
      </dialog>
    `,E+`
      dialog[part=panel]{
        inline-size:27rem;flex-direction:column;padding:24px;
        border-radius:var(--grow-radius-large);overflow-wrap:anywhere
      }
      dialog::backdrop{
        background:rgb(3 10 18 / 46%);opacity:0;
        transition:opacity var(--grow-time-exit),display var(--grow-time-exit),overlay var(--grow-time-exit);
        transition-behavior:allow-discrete
      }
      dialog[open]::backdrop{opacity:1;transition-duration:var(--grow-time-move)}
      dialog:not([open])::backdrop{pointer-events:none}
      @starting-style{dialog[open]::backdrop{opacity:0}}
      @media(prefers-reduced-motion:reduce){dialog::backdrop{transition:none}}
      header{display:flex;align-items:center;gap:12px;flex:none;margin-block-end:12px}
      h2{font-size:1.25rem;letter-spacing:-.02em;line-height:1.35;margin:0;font-weight:650;text-wrap:balance}
      button{margin-block:-8px;margin-inline-end:-8px}
      section{min-block-size:3em;overflow:auto;overscroll-behavior:contain;line-height:1.6;outline-offset:-2px;
        color:var(--grow-muted);padding:6px;margin:-6px}
      slot[name=footer]{display:flex;flex-wrap:wrap;justify-content:flex-end;column-gap:10px;flex:none}
      ::slotted([slot=footer]){margin-block-start:20px;max-inline-size:100%}
      dialog>grow-toast::part(panel){
        position:relative;inset:auto;margin:16px 0 0;flex:none;box-shadow:none;
        inline-size:100%;max-inline-size:100%;background:var(--grow-soft);border-radius:var(--grow-radius-control)
      }
      @media(max-height:360px){dialog[part=panel][open]{display:block}section{overflow:visible}}
    `),t=this.#e=e.querySelector("dialog");this.#n=e.querySelector("h2");let n=()=>{let r=new Event("cancel",{cancelable:!0,bubbles:!0,composed:!0});this.dispatchEvent(r)&&this.close()},i=e.querySelector("button");i.addEventListener("click",n),t.addEventListener("keydown",r=>{if(r.key!=="Tab"||r.defaultPrevented||r.ctrlKey||r.altKey||r.metaKey)return;let c=t.querySelector("section");c.tabIndex=c.scrollHeight>c.clientHeight?0:-1;let l=y(t)??i;if(r.composedPath()[0]!==(r.shiftKey?i:l))return;r.preventDefault(),(r.shiftKey?l:i).focus()}),t.addEventListener("cancel",r=>{r.preventDefault(),n()});let s=r=>{if(r.target!==t)return!1;let c=t.getBoundingClientRect();return r.clientX<c.left||r.clientX>=c.right||r.clientY<c.top||r.clientY>=c.bottom},a=!1;t.addEventListener("pointerdown",r=>{a=r.button===0&&s(r)}),t.addEventListener("pointercancel",()=>{a=!1}),t.addEventListener("click",r=>{a&&s(r)&&n(),a=!1}),this.addEventListener("submit",r=>{(r.submitter?.getAttribute("formmethod")??r.target.method)?.toLowerCase()!=="dialog"||r.target.closest("grow-dialog")!==this||queueMicrotask(()=>{r.defaultPrevented||this.close(r.submitter?.value)})}),t.addEventListener("close",()=>{this.isConnected&&!t.open&&(this.open=!1)})}get heading(){return this.getAttribute("heading")??""}set heading(e){this.setAttribute("heading",e??"")}get open(){return this.hasAttribute("open")}set open(e){this.toggleAttribute("open",!!e)}get returnValue(){return this.#e.returnValue}showModal(){this.open=!0}close(e=""){this.open&&(this.#e.returnValue=String(e),this.open=!1)}connectedCallback(){this.#o()}attributeChangedCallback(){this.isConnected&&this.#o()}disconnectedCallback(){this.#i(!1)}#o(){if(this.#n.textContent=this.heading||this.getAttribute("aria-label")||"对话框",this.#n.hidden=!this.heading,!this.open)return this.#i(!0);let e=this.#e;if(!e.open){e.returnValue="",this.#t=T(e);try{if(e.showModal(),!e.open)return;let t=this.querySelector("[autofocus]");t?.closest("grow-dialog")===this?t.focus():(e.scrollTop=0,e.querySelector("section").scrollTop=0)}finally{e.open||(this.open=!1)}}}#i(e){if(!this.#t)return;let t=this.#t;this.#t=null;let{returnValue:n}=this;this.#e.close(),t(),e&&x(this,"close",{returnValue:n})}},v=class extends HTMLElement{#e;#n;#t;#o;#i;#c;#s;#a=!1;constructor(){super();let e=g(this,`
      <div part="panel">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="currentColor"/>
          <path fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span part="message" role="status" aria-atomic="true"></span>${k("关闭提示")}
      </div>
    `,E+`
      div[part=panel]{
        inset-block-start:auto;inset-block-end:calc(24px + env(safe-area-inset-bottom,0px));
        max-block-size:calc(100dvh - 48px - env(safe-area-inset-bottom,0px));
        inline-size:max-content;max-inline-size:min(27rem,100% - 32px);
        padding:5px 7px 5px 16px;gap:10px;align-items:center;font-size:.9375rem;line-height:1.5
      }
      span{overflow-wrap:anywhere;text-wrap:pretty;padding-block:6px;max-block-size:min(12rem,35vh);overflow:auto}
      div>svg{flex:none;color:var(--grow-accent);stroke:var(--grow-on-accent)}
      div>svg circle{stroke:none}
      [data-tone=error]>svg{color:var(--grow-danger);stroke:var(--grow-surface)}
      @media(forced-colors:active){div>svg circle{fill:Canvas;stroke:CanvasText}div>svg path{stroke:CanvasText}}
    `),t=this.#e=e.querySelector("div");this.#n=e.querySelector("span"),this.#t=e.querySelector("path"),e.querySelector("button").addEventListener("click",()=>this.hide()),t.addEventListener("pointerenter",n=>{n.pointerType!=="touch"&&(this.#a=!0,this.#r())}),t.addEventListener("pointerleave",()=>{this.#a=!1,this.#r()}),t.addEventListener("focusin",n=>{t.contains(n.relatedTarget)||(this.#c=n.relatedTarget),this.#r()}),t.addEventListener("focusout",this.#r)}get open(){return this.#e.hasAttribute("open")}show(e,{tone:t="info",duration:n=t==="error"?0:3200}={}){this.#l(),this.#s=Number.isFinite(n)&&n>0?n:1/0,this.#e.dataset.tone=t,this.#t.setAttribute("d",t==="success"?"M7.5 12l3 3 6-6":t==="error"?"M12 7.5v5m0 3v.3":"M12 11v5m0-8.5v.3"),this.#e.inert=!1,this.#e.setAttribute("open",""),this.isConnected&&this.#d(),this.#n.textContent=String(e)}hide(){if(!this.open)return;let e=this.shadowRoot.activeElement&&this.#c;this.#e.removeAttribute("open"),this.#c=null,this.#e.inert=!0,this.#l(),this.#a=!1,this.ownerDocument.removeEventListener("visibilitychange",this.#r);let t=h(this.ownerDocument);t.current===this&&(t.current=null),this.isConnected&&this.#e.popover&&this.#e.hidePopover(),e?.isConnected&&e.focus({preventScroll:!0})}connectedCallback(){this.open&&this.#d()}disconnectedCallback(){this.hide()}#d(){let e=h(this.ownerDocument);e.current!==this&&e.current?.hide(),e.current=this,this.#e.showPopover&&(this.parentElement?.localName==="dialog"?this.#e.popover=null:this.#e.matches(":popover-open")||(this.#e.popover="manual",this.#e.showPopover())),this.ownerDocument.addEventListener("visibilitychange",this.#r),this.#r()}#l(){this.#o!=null&&(clearTimeout(this.#o),this.#o=null,this.#s-=performance.now()-this.#i)}#r=()=>{this.#l(),!(!this.open||this.#a||this.ownerDocument.hidden||this.#e.matches(":focus-within")||this.#s===1/0)&&(this.#i=performance.now(),this.#o=setTimeout(()=>this.hide(),this.#s))}};function V(o,e){let t=h(document),n=t.dialogs.at(-1)?.dialog,i=n??document.body,s=t.toast??=document.createElement("grow-toast");return s.parentNode!==i&&i.insertBefore(s,n?.querySelector("slot[name=footer]")??null),s.show(o,e),s}f("grow-dialog",m);f("grow-toast",v);export{m as GrowDialog,v as GrowToast,V as notify};
