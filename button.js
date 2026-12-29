var l={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function v({mass:a,stiffness:t,damping:o,sampleMs:r},e){let n=o/(2*a),i=Math.sqrt(t/a-n**2),s=Math.round(e/r);return Array.from({length:s+1},(A,u)=>{if(u===s)return 1;let c=u*e/(s*1e3);return+(1-Math.exp(-n*c)*(Math.cos(i*c)+n/i*Math.sin(i*c))).toFixed(4)})}var d=(a,t="",o="")=>Object.entries(a).map(([r,e])=>`--grow-${t}${r}:${e}${o};`).join("");function w(){let{light:a,dark:t}=l.color,o="--grow-day:initial;--grow-night: ;color-scheme:light;",r="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+o+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+r+'}}:where([data-grow-theme="light"]){'+o+'}:where([data-grow-theme="dark"]){'+r+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(a).map(e=>"--grow-"+e+":var(--grow-day,var(--grow-light-"+e+","+a[e]+")) var(--grow-night,var(--grow-dark-"+e+","+t[e]+"));").join("")+"}"}function g(){let{radius:a,motion:t,space:o,type:r}=l,e=Object.fromEntries(Object.entries(t.curve).map(([i,s])=>[i,"cubic-bezier("+s+")"])),n=v(t.spring,t.durationMs.spring);return`:where(:root){${d(e)}${d(a,"radius-","px")}${d(o,"space-","px")}${d(r,"type-","px")}${d(t.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${n});}}`+w()}function x(){if(document.getElementById("grow-ui-tokens"))return;let a=document.createElement("style");a.id="grow-ui-tokens",a.textContent=g(),document.head.append(a)}function f(a,t){x(),customElements.get(a)||customElements.define(a,t)}var y=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,p=new WeakMap;function b(a,t,o=""){let r=a.attachShadow({mode:"open"}),e=p.get(a.constructor);if(!e||e.html!==t||e.css!==o){let n=document.createElement("template");n.innerHTML=`<style>${y}${o}</style>${t}`,e={html:t,css:o,template:n},p.set(a.constructor,e)}return r.append(e.template.content.cloneNode(!0)),r}var k=`
  :host{display:inline-flex;vertical-align:middle;max-width:100%;font-size:14px;--pad:18px;--height:44px;--gap:8px}
  :host([size="sm"]){--height:36px;--pad:13px;--gap:6px;font-size:13px}
  :host([size="lg"]){--height:50px;--pad:23px;--gap:10px;font-size:16px}
  :host([block]){display:flex}
  button,a{
    --bg:var(--grow-accent);--ink:var(--grow-on-accent);--edge:var(--grow-active);
    --high:#ffffff46;--low:#00000014;--lift:0 2px 4px #0000000d,0 1px 2px #0001;
    position:relative;display:inline-flex;justify-content:center;align-items:center;flex:1;
    font:inherit;font-weight:600;letter-spacing:inherit;min-width:0;min-height:var(--height);
    line-height:1.4;padding:6px var(--pad);border:1px solid var(--edge);cursor:pointer;
    text-decoration:none;color:var(--ink);background:var(--bg);
    box-shadow:inset 0 1px var(--high),inset 0 -1px var(--low),var(--lift);
    border-radius:var(--grow-button-radius,var(--grow-radius-control));touch-action:manipulation;
    transition:transform var(--grow-time-press) var(--grow-ease),box-shadow var(--grow-time-shadow),
      background-color var(--grow-time-color),filter var(--grow-time-color),border-color var(--grow-time-color)
  }
  :host([shape="pill"]) :is(button,a){border-radius:100vmax}
  :host([shape="square"]) :is(button,a){width:var(--height);height:var(--height);padding:0}
  :host([shape="circle"]) :is(button,a){width:var(--height);height:var(--height);padding:0;border-radius:50%}
  :host([variant="secondary"]) :is(button,a){--bg:color-mix(in srgb,var(--grow-secondary) 4%,var(--grow-surface));--ink:var(--grow-fg);--edge:var(--grow-line);--high:#ffffff10;--low:#0000000c}
  :host([variant="accent-secondary"]) :is(button,a){--bg:var(--grow-secondary);--ink:var(--grow-on-secondary);--edge:var(--grow-secondary-active)}
  :host([variant="neutral"]) :is(button,a){--bg:var(--grow-fg);--ink:var(--grow-canvas);--high:#ffffff25}
  :host([variant="danger"]) :is(button,a){--bg:var(--grow-danger);--ink:var(--grow-surface);--edge:var(--bg)}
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
`,h=class extends HTMLElement{static formAssociated=!0;static observedAttributes=["href","target","download","disabled","loading","aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current"];#t;#a;#r=!1;constructor(){super(),this.#a=this.attachInternals?.(),b(this,"",k),this.addEventListener("click",t=>{this.#e&&(t.preventDefault(),t.stopImmediatePropagation())},!0)}get#e(){return this.disabled||this.#r||this.loading}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get loading(){return this.hasAttribute("loading")}set loading(t){this.toggleAttribute("loading",!!t)}get form(){return this.#a?.form??this.closest("form")}formDisabledCallback(t){this.#r=t,this.#o()}connectedCallback(){this.#o()}attributeChangedCallback(){this.isConnected&&this.#o()}focus(t){this.#t?.focus(t)}click(){this.#t?.click()}#o(){let t=this.hasAttribute("href")?"a":"button";if(t!==this.#t?.localName){let r=document.createElement(t);t==="button"&&(r.type="button",r.addEventListener("click",e=>this.#n(e))),r.part.add("base"),r.innerHTML='<span part="content"><slot></slot></span>',this.#t?.remove(),this.shadowRoot.append(r),this.#t=r}let o=this.#t;t==="button"&&(o.disabled=this.disabled||this.#r);for(let r of["aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current","href","target","download"]){let e=this.getAttribute(r);e===null||r==="href"&&this.#e?o.removeAttribute(r):o.setAttribute(r,e)}t==="a"&&o.target==="_blank"&&(o.rel="noopener"),this.#e?o.setAttribute("aria-disabled","true"):o.removeAttribute("aria-disabled"),this.loading?o.setAttribute("aria-busy","true"):o.removeAttribute("aria-busy")}#n(t){let o=this.getAttribute("type"),r=this.form;!r||!["submit","reset"].includes(o)||setTimeout(()=>{if(t.defaultPrevented||this.#e||!this.isConnected||this.form!==r)return;if(o==="reset")return r.reset();let e=document.createElement("button");e.hidden=!0,e.name=this.getAttribute("name")||"",e.value=this.getAttribute("value")||"",r.append(e);try{r.requestSubmit(e)}finally{e.remove()}})}};f("grow-button",h);export{h as GrowButton};
