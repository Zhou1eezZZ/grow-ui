var u={version:1,color:{light:{canvas:"#f9fbfb",surface:"#ffffff",soft:"#edf1f2",fg:"#10161b",muted:"#56626b",line:"#dce3e5",border:"#77858c",accent:"#39e6be","on-accent":"#06251e",active:"#008567",focus:"#006b58",danger:"#ba243e",glow:"#18bca6"},dark:{canvas:"#080b0e",surface:"#11161b",soft:"#1c232a",fg:"#f1f5f6",muted:"#a0abb5",line:"#283138",border:"#788792",accent:"#6af4ce","on-accent":"#052119",active:"#5ae9c3",focus:"#6af4ce",danger:"#ff8696",glow:"#60f7d6"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function w({mass:a,stiffness:t,damping:r,sampleMs:e},o){let i=r/(2*a),d=Math.sqrt(t/a-i**2),s=Math.round(o/e);return Array.from({length:s+1},(h,l)=>{if(l===s)return 1;let c=l*o/(s*1e3);return+(1-Math.exp(-i*c)*(Math.cos(d*c)+i/d*Math.sin(d*c))).toFixed(4)})}var n=(a,t="",r="")=>Object.entries(a).map(([e,o])=>`--grow-${t}${e}:${o}${r};`).join("");function f(){let{color:a,radius:t,motion:r,space:e,type:o}=u,i=Object.fromEntries(Object.entries(r.curve).map(([l,c])=>[l,"cubic-bezier("+c+")"])),d=w(r.spring,r.durationMs.spring),s=n(a.light),h=n(a.dark);return`:where(:root){${n(i)}${n(t,"radius-","px")}${n(e,"space-","px")}${n(o,"type-","px")}${n(r.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${d});}}:where(:root,[data-grow-theme="system"]){${s}}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){${h}}}:where([data-grow-theme="system"]){color-scheme:light dark}:where([data-grow-theme="light"]){${s}color-scheme:light}:where([data-grow-theme="dark"]){${h}color-scheme:dark}`}function x(){if(document.getElementById("grow-ui-tokens"))return;let a=document.createElement("style");a.id="grow-ui-tokens",a.textContent=f(),document.head.append(a)}function b(a,t){x(),customElements.get(a)||customElements.define(a,t)}var k=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible {outline:2px solid var(--grow-focus);outline-offset:3px}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,g=new WeakMap;function m(a,t,r=""){let e=a.attachShadow({mode:"open"}),o=g.get(a.constructor);if(!o||o.html!==t||o.css!==r){let i=document.createElement("template");i.innerHTML=`<style>${k}${r}</style>${t}`,o={html:t,css:r,template:i},g.set(a.constructor,o)}return e.append(o.template.content.cloneNode(!0)),e}var y=`
  :host{display:inline-flex;vertical-align:middle;max-width:100%;font-size:14px;--pad:18px;--height:44px;--gap:8px}
  :host([size="sm"]){--height:36px;--pad:13px;--gap:6px;font-size:13px}
  :host([size="lg"]){--height:50px;--pad:23px;--gap:10px;font-size:16px}
  :host([block]){display:flex}
  button,a{
    --bg:var(--grow-accent);--ink:var(--grow-on-accent);--edge:#0002;
    --high:#ffffff46;--low:#00000014;--lift:0 2px 4px #0000000d,0 1px 2px #0001;
    position:relative;display:inline-flex;justify-content:center;align-items:center;flex:1;
    font:inherit;font-weight:600;letter-spacing:inherit;min-width:0;min-height:var(--height);
    line-height:1.4;padding:6px var(--pad);border:1px solid var(--edge);cursor:pointer;
    text-decoration:none;color:var(--ink);background:linear-gradient(#ffffff0f,#00000007),var(--bg);
    box-shadow:inset 0 1px var(--high),inset 0 -1px var(--low),var(--lift);
    border-radius:var(--grow-button-radius,var(--grow-radius-control));touch-action:manipulation;
    transition:transform var(--grow-time-press) var(--grow-ease),box-shadow var(--grow-time-shadow),
      background-color var(--grow-time-color),filter var(--grow-time-color),border-color var(--grow-time-color)
  }
  :host([shape="pill"]) :is(button,a){border-radius:100vmax}
  :host([shape="square"]) :is(button,a){width:var(--height);height:var(--height);padding:0}
  :host([shape="circle"]) :is(button,a){width:var(--height);height:var(--height);padding:0;border-radius:50%}
  :host([variant="secondary"]) :is(button,a){--bg:var(--grow-surface);--ink:var(--grow-fg);--edge:var(--grow-line);--high:#ffffff10;--low:#0000000c}
  :host([variant="neutral"]) :is(button,a){--bg:var(--grow-fg);--ink:var(--grow-canvas);--high:#ffffff25}
  :host([variant="danger"]) :is(button,a){--bg:var(--grow-danger);--ink:var(--grow-surface)}
  :host([variant="soft"]) :is(button,a){background:var(--grow-soft);color:var(--grow-fg);border-color:transparent;box-shadow:none}
  :host(:is([variant="ghost"],[variant="link"])) :is(button,a){background:transparent;color:inherit;box-shadow:none;border-color:transparent}
  :host([variant="link"]) :is(button,a){padding-inline:0;font-weight:inherit;min-height:unset;text-align:inherit}
  [part=content]{pointer-events:none;display:inline-flex;align-items:center;justify-content:center;gap:var(--gap);min-width:0;overflow-wrap:anywhere}
  @media(hover:hover) and (pointer:fine){
    :is(button,a):not([aria-disabled]):hover{filter:brightness(1.045);border-color:color-mix(in srgb,var(--ink) 22%,transparent)}
    :host([variant="ghost"]) :is(button,a):not([aria-disabled]):hover{background:var(--grow-soft);border-color:transparent}
    :host([variant="link"]) :is(button,a):not([aria-disabled]):hover{color:var(--grow-active);border-color:transparent}
  }
  :is(button,a):not([aria-disabled]):active{
    transform:translateY(1px);filter:brightness(.94);
    box-shadow:inset 0 2px 4px #0002,inset 0 -1px #ffffff14,0 0 0 transparent,0 0 0 transparent
  }
  :host([variant="ghost"]) :is(button,a):not([aria-disabled]):active{background:var(--grow-soft)}
  :host([disabled]) :is(button,a){opacity:.48;cursor:not-allowed}
  :host([loading]) :is(button,a){cursor:progress}
  :host([loading]) [part=content]{opacity:0}
  :host([loading]) :is(button,a)::after{
    content:'';position:absolute;border:2px solid currentColor;border-inline-end-color:transparent;
    width:1.15em;height:1.15em;border-radius:50%;animation:spin .64s linear infinite
  }
  @keyframes spin{to{transform:rotate(1turn)}}
  @media(forced-colors:active){button,a{border:1px solid ButtonText}}
`,p=class extends HTMLElement{static formAssociated=!0;static observedAttributes=["href","target","download","disabled","loading","aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current"];#t;#a;#r=!1;constructor(){super(),this.#a=this.attachInternals?.(),m(this,"",y),this.addEventListener("click",t=>{this.#e&&(t.preventDefault(),t.stopImmediatePropagation())},!0)}get#e(){return this.disabled||this.#r||this.loading}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get loading(){return this.hasAttribute("loading")}set loading(t){this.toggleAttribute("loading",!!t)}get form(){return this.#a?.form??this.closest("form")}formDisabledCallback(t){this.#r=t,this.#o()}connectedCallback(){this.#o()}attributeChangedCallback(){this.isConnected&&this.#o()}focus(t){this.#t?.focus(t)}click(){this.#t?.click()}#o(){let t=this.hasAttribute("href")?"a":"button";if(t!==this.#t?.localName){let e=document.createElement(t);t==="button"&&(e.type="button",e.addEventListener("click",o=>this.#i(o))),e.part.add("base"),e.innerHTML='<span part="content"><slot></slot></span>',this.#t?.remove(),this.shadowRoot.append(e),this.#t=e}let r=this.#t;t==="button"&&(r.disabled=this.disabled||this.#r);for(let e of["aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current","href","target","download"]){let o=this.getAttribute(e);o===null||e==="href"&&this.#e?r.removeAttribute(e):r.setAttribute(e,o)}t==="a"&&r.target==="_blank"&&(r.rel="noopener"),this.#e?r.setAttribute("aria-disabled","true"):r.removeAttribute("aria-disabled"),this.loading?r.setAttribute("aria-busy","true"):r.removeAttribute("aria-busy")}#i(t){let r=this.getAttribute("type"),e=this.form;!e||!["submit","reset"].includes(r)||setTimeout(()=>{if(t.defaultPrevented||this.#e||!this.isConnected||this.form!==e)return;if(r==="reset")return e.reset();let o=document.createElement("button");o.hidden=!0,o.name=this.getAttribute("name")||"",o.value=this.getAttribute("value")||"",e.append(o);try{e.requestSubmit(o)}finally{o.remove()}})}};b("grow-button",p);export{p as GrowButton};
