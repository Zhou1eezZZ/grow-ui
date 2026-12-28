var v={version:1,color:{light:{canvas:"#f9fbfb",surface:"#ffffff",soft:"#edf1f2",fg:"#10161b",muted:"#56626b",line:"#dce3e5",border:"#77858c",accent:"#39e6be","on-accent":"#06251e",active:"#008567",focus:"#006b58",danger:"#ba243e",glow:"#18bca6"},dark:{canvas:"#080b0e",surface:"#11161b",soft:"#1c232a",fg:"#f1f5f6",muted:"#a0abb5",line:"#283138",border:"#788792",accent:"#6af4ce","on-accent":"#052119",active:"#5ae9c3",focus:"#6af4ce",danger:"#ff8696",glow:"#60f7d6"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function M({mass:r,stiffness:e,damping:t,sampleMs:i},n){let s=t/(2*r),a=Math.sqrt(e/r-s**2),o=Math.round(n/i);return Array.from({length:o+1},(l,c)=>{if(c===o)return 1;let p=c*n/(o*1e3);return+(1-Math.exp(-s*p)*(Math.cos(a*p)+s/a*Math.sin(a*p))).toFixed(4)})}var d=(r,e="",t="")=>Object.entries(r).map(([i,n])=>`--grow-${e}${i}:${n}${t};`).join("");function b(){let{color:r,radius:e,motion:t,space:i,type:n}=v,s=Object.fromEntries(Object.entries(t.curve).map(([c,p])=>[c,"cubic-bezier("+p+")"])),a=M(t.spring,t.durationMs.spring),o=d(r.light),l=d(r.dark);return`:where(:root){${d(s)}${d(e,"radius-","px")}${d(i,"space-","px")}${d(n,"type-","px")}${d(t.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${a});}}:where(:root,[data-grow-theme="system"]){${o}}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){${l}}}:where([data-grow-theme="system"]){color-scheme:light dark}:where([data-grow-theme="light"]){${o}color-scheme:light}:where([data-grow-theme="dark"]){${l}color-scheme:dark}`}function S(){if(document.getElementById("grow-ui-tokens"))return;let r=document.createElement("style");r.id="grow-ui-tokens",r.textContent=b(),document.head.append(r)}function u(r,e){S(),customElements.get(r)||customElements.define(r,e)}var L=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible {outline:2px solid var(--grow-focus);outline-offset:3px}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,w=new WeakMap;function f(r,e,t=""){let i=r.attachShadow({mode:"open"}),n=w.get(r.constructor);if(!n||n.html!==e||n.css!==t){let s=document.createElement("template");s.innerHTML=`<style>${L}${t}</style>${e}`,n={html:e,css:t,template:s},w.set(r.constructor,n)}return i.append(n.template.content.cloneNode(!0)),i}function x(r,e,t){return r.dispatchEvent(new CustomEvent(e,{bubbles:!0,composed:!0,detail:t}))}var $=Symbol.for("grow-ui/overlays/v1");function h(r){return r[$]??={dialogs:[]}}function z(r){let e=r.ownerDocument,t=h(e),{dialogs:i}=t,n=e.documentElement,s=e.activeElement;for(;s?.shadowRoot?.activeElement;)s=s.shadowRoot.activeElement;if(!i.length){let{style:o}=n,l=["overflow-x","overflow-y","scrollbar-gutter"].map(c=>[c,o.getPropertyValue(c),o.getPropertyPriority(c)]);n.clientWidth<e.defaultView.innerWidth&&!getComputedStyle(n).scrollbarGutter?.includes("stable")&&(o.scrollbarGutter="stable"),o.setProperty("overflow","hidden","important"),t.restore=()=>{for(let c of l)o.setProperty(...c)}}let a={dialog:r,opener:s};return i.push(a),()=>{let o=i.indexOf(a);i.splice(o,1),t.current?.parentNode===r&&t.current.hide(),t.toast?.parentNode===r&&t.toast.remove(),i.length||(t.restore(),t.restore=null),i[o]?i[o].opener=a.opener:a.opener?.isConnected&&(!e.activeElement||e.activeElement===e.body)&&a.opener.focus({preventScroll:!0})}}function y(r){if(r.hidden||r.inert||r.matches(":disabled"))return;let e=r.assignedElements?.({flatten:!0})??r.shadowRoot?.children??r.children;for(let t=e.length-1;t>=0;t--){let i=y(e[t]);if(i)return i}if(r.tabIndex>=0&&r.getClientRects().length&&getComputedStyle(r).visibility==="visible")return r}var k=r=>`<button type="button" part="close" aria-label="${r}">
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
`,g=class extends HTMLElement{static observedAttributes=["heading","open","aria-label"];#e;#i;#t;constructor(){super();let e=f(this,`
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
    `),t=this.#e=e.querySelector("dialog");this.#i=e.querySelector("h2");let i=()=>{let o=new Event("cancel",{cancelable:!0,bubbles:!0,composed:!0});this.dispatchEvent(o)&&this.close()},n=e.querySelector("button");n.addEventListener("click",i),t.addEventListener("keydown",o=>{if(o.key!=="Tab"||o.defaultPrevented||o.ctrlKey||o.altKey||o.metaKey)return;let l=t.querySelector("section");l.tabIndex=l.scrollHeight>l.clientHeight?0:-1;let c=y(t)??n;if(o.composedPath()[0]!==(o.shiftKey?n:c))return;o.preventDefault(),(o.shiftKey?c:n).focus()}),t.addEventListener("cancel",o=>{o.preventDefault(),i()});let s=o=>{if(o.target!==t)return!1;let l=t.getBoundingClientRect();return o.clientX<l.left||o.clientX>=l.right||o.clientY<l.top||o.clientY>=l.bottom},a=!1;t.addEventListener("pointerdown",o=>{a=o.button===0&&s(o)}),t.addEventListener("pointercancel",()=>{a=!1}),t.addEventListener("click",o=>{a&&s(o)&&i(),a=!1}),this.addEventListener("submit",o=>{(o.submitter?.getAttribute("formmethod")??o.target.method)?.toLowerCase()!=="dialog"||o.target.closest("grow-dialog")!==this||queueMicrotask(()=>{o.defaultPrevented||this.close(o.submitter?.value)})}),t.addEventListener("close",()=>{this.isConnected&&!t.open&&(this.open=!1)})}get heading(){return this.getAttribute("heading")??""}set heading(e){this.setAttribute("heading",e??"")}get open(){return this.hasAttribute("open")}set open(e){this.toggleAttribute("open",!!e)}get returnValue(){return this.#e.returnValue}showModal(){this.open=!0}close(e=""){this.open&&(this.#e.returnValue=String(e),this.open=!1)}connectedCallback(){this.#o()}attributeChangedCallback(){this.isConnected&&this.#o()}disconnectedCallback(){this.#n(!1)}#o(){if(this.#i.textContent=this.heading||this.getAttribute("aria-label")||"对话框",this.#i.hidden=!this.heading,!this.open)return this.#n(!0);let e=this.#e;if(!e.open){e.returnValue="",this.#t=z(e);try{if(e.showModal(),!e.open)return;let t=this.querySelector("[autofocus]");t?.closest("grow-dialog")===this?t.focus():(e.scrollTop=0,e.querySelector("section").scrollTop=0)}finally{e.open||(this.open=!1)}}}#n(e){if(!this.#t)return;let t=this.#t;this.#t=null;let{returnValue:i}=this;this.#e.close(),t(),e&&x(this,"close",{returnValue:i})}},m=class extends HTMLElement{#e;#i;#t;#o;#n;#l;#s;#a=!1;constructor(){super();let e=f(this,`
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
    `),t=this.#e=e.querySelector("div");this.#i=e.querySelector("span"),this.#t=e.querySelector("path"),e.querySelector("button").addEventListener("click",()=>this.hide()),t.addEventListener("pointerenter",i=>{i.pointerType!=="touch"&&(this.#a=!0,this.#r())}),t.addEventListener("pointerleave",()=>{this.#a=!1,this.#r()}),t.addEventListener("focusin",i=>{t.contains(i.relatedTarget)||(this.#l=i.relatedTarget),this.#r()}),t.addEventListener("focusout",this.#r)}get open(){return this.#e.hasAttribute("open")}show(e,{tone:t="info",duration:i=t==="error"?0:3200}={}){this.#c(),this.#s=Number.isFinite(i)&&i>0?i:1/0,this.#e.dataset.tone=t,this.#t.setAttribute("d",t==="success"?"M7.5 12l3 3 6-6":t==="error"?"M12 7.5v5m0 3v.3":"M12 11v5m0-8.5v.3"),this.#e.inert=!1,this.#e.setAttribute("open",""),this.isConnected&&this.#d(),this.#i.textContent=String(e)}hide(){if(!this.open)return;let e=this.shadowRoot.activeElement&&this.#l;this.#e.removeAttribute("open"),this.#l=null,this.#e.inert=!0,this.#c(),this.#a=!1,this.ownerDocument.removeEventListener("visibilitychange",this.#r);let t=h(this.ownerDocument);t.current===this&&(t.current=null),this.isConnected&&this.#e.popover&&this.#e.hidePopover(),e?.isConnected&&e.focus({preventScroll:!0})}connectedCallback(){this.open&&this.#d()}disconnectedCallback(){this.hide()}#d(){let e=h(this.ownerDocument);e.current!==this&&e.current?.hide(),e.current=this,this.#e.showPopover&&(this.parentElement?.localName==="dialog"?this.#e.popover=null:this.#e.matches(":popover-open")||(this.#e.popover="manual",this.#e.showPopover())),this.ownerDocument.addEventListener("visibilitychange",this.#r),this.#r()}#c(){this.#o!=null&&(clearTimeout(this.#o),this.#o=null,this.#s-=performance.now()-this.#n)}#r=()=>{this.#c(),!(!this.open||this.#a||this.ownerDocument.hidden||this.#e.matches(":focus-within")||this.#s===1/0)&&(this.#n=performance.now(),this.#o=setTimeout(()=>this.hide(),this.#s))}};function V(r,e){let t=h(document),i=t.dialogs.at(-1)?.dialog,n=i??document.body,s=t.toast??=document.createElement("grow-toast");return s.parentNode!==n&&n.insertBefore(s,i?.querySelector("slot[name=footer]")??null),s.show(r,e),s}u("grow-dialog",g);u("grow-toast",m);export{g as GrowDialog,m as GrowToast,V as notify};
