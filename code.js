var p={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function C({mass:a,stiffness:t,damping:o,sampleMs:e},r){let i=o/(2*a),n=Math.sqrt(t/a-i**2),d=Math.round(r/e);return Array.from({length:d+1},(q,v)=>{if(v===d)return 1;let u=v*r/(d*1e3);return+(1-Math.exp(-i*u)*(Math.cos(n*u)+i/n*Math.sin(n*u))).toFixed(4)})}var h=(a,t="",o="")=>Object.entries(a).map(([e,r])=>`--grow-${t}${e}:${r}${o};`).join("");function z(){let{light:a,dark:t}=p.color,o="--grow-day:initial;--grow-night: ;color-scheme:light;",e="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+o+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+e+'}}:where([data-grow-theme="light"]){'+o+'}:where([data-grow-theme="dark"]){'+e+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(a).map(r=>"--grow-"+r+":var(--grow-day,var(--grow-light-"+r+","+a[r]+")) var(--grow-night,var(--grow-dark-"+r+","+t[r]+"));").join("")+"}"}function w(){let{radius:a,motion:t,space:o,type:e}=p,r=Object.fromEntries(Object.entries(t.curve).map(([n,d])=>[n,"cubic-bezier("+d+")"])),i=C(t.spring,t.durationMs.spring);return`:where(:root){${h(r)}${h(a,"radius-","px")}${h(o,"space-","px")}${h(e,"type-","px")}${h(t.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${i});}}`+z()}function E(){if(document.getElementById("grow-ui-tokens"))return;let a=document.createElement("style");a.id="grow-ui-tokens",a.textContent=w(),document.head.append(a)}function c(a,t){E(),customElements.get(a)||customElements.define(a,t)}var L=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,x=new WeakMap;function l(a,t,o=""){let e=a.attachShadow({mode:"open"}),r=x.get(a.constructor);if(!r||r.html!==t||r.css!==o){let i=document.createElement("template");i.innerHTML=`<style>${L}${o}</style>${t}`,r={html:t,css:o,template:i},x.set(a.constructor,r)}return e.append(r.template.content.cloneNode(!0)),e}function y(a,t,o){return a.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:o}))}var M=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;function k(a,t,o){let e=a.animate(t,o),r=matchMedia("(prefers-reduced-motion:reduce)"),i=()=>e.cancel(),n=()=>r.removeEventListener("change",i);return r.matches?i():r.addEventListener("change",i),e.finished.then(n,n),e}var j=`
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
`,g=class extends HTMLElement{static formAssociated=!0;static observedAttributes=["href","target","download","disabled","loading","aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current"];#t;#e;#o=!1;constructor(){super(),this.#e=this.attachInternals?.(),l(this,"",j),this.addEventListener("click",t=>{this.#r&&(t.preventDefault(),t.stopImmediatePropagation())},!0)}get#r(){return this.disabled||this.#o||this.loading}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get loading(){return this.hasAttribute("loading")}set loading(t){this.toggleAttribute("loading",!!t)}get form(){return this.#e?.form??this.closest("form")}formDisabledCallback(t){this.#o=t,this.#a()}connectedCallback(){this.#a()}attributeChangedCallback(){this.isConnected&&this.#a()}focus(t){this.#t?.focus(t)}click(){this.#t?.click()}#a(){let t=this.hasAttribute("href")?"a":"button";if(t!==this.#t?.localName){let e=document.createElement(t);t==="button"&&(e.type="button",e.addEventListener("click",r=>this.#i(r))),e.part.add("base"),e.innerHTML='<span part="content"><slot></slot></span>',this.#t?.remove(),this.shadowRoot.append(e),this.#t=e}let o=this.#t;t==="button"&&(o.disabled=this.disabled||this.#o);for(let e of["aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current","href","target","download"]){let r=this.getAttribute(e);r===null||e==="href"&&this.#r?o.removeAttribute(e):o.setAttribute(e,r)}t==="a"&&o.target==="_blank"&&(o.rel="noopener"),this.#r?o.setAttribute("aria-disabled","true"):o.removeAttribute("aria-disabled"),this.loading?o.setAttribute("aria-busy","true"):o.removeAttribute("aria-busy")}#i(t){let o=this.getAttribute("type"),e=this.form;!e||!["submit","reset"].includes(o)||setTimeout(()=>{if(t.defaultPrevented||this.#r||!this.isConnected||this.form!==e)return;if(o==="reset")return e.reset();let r=document.createElement("button");r.hidden=!0,r.name=this.getAttribute("name")||"",r.value=this.getAttribute("value")||"",e.append(r);try{e.requestSubmit(r)}finally{r.remove()}})}};c("grow-button",g);var s={sprout:["M12 21v-6C12 8 7 6 2 6c0 6 3 10 10 10M12 13C12 6 16 3 22 3c0 6-2.6 10-10 10","m12 13 5.5-5.5M12 16l-5-5"],arrow:["M3 12h17","m13 5 7 7-7 7"],diagonal:["M5 19 19 5","M6 5h13v13"],chevron:["m9 5 7 7-7 7"],down:["m5 9 7 7 7-7"],plus:["M4 12h16","M12 4v16"],minus:["M4 12h16"],close:["M5 5l14 14M5 19 19 5"],menu:["M3 7h18M3 17h18","M8 12h13"],search:["M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0","m16 16 5 5"],check:["m3.8 12.1 5.3 5.4L20.3 6.3"],copy:["M7 9.5A2.5 2.5 0 0 1 9.5 7H17l4 4v7.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 7 18.5z","M16 4.8V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h.8"],code:["m7 6-5 6 5 6m10-12 5 6-5 6","m14 3-4 18"],moon:["M20.9 14.4A9 9 0 0 1 9.6 3.1a9 9 0 1 0 11.3 11.3Z","M17 3v5m-2.5-2.5h5"],sun:["M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0","M12 1.6V4m0 16v2.4M1.6 12H4m16 0h2.4M4.6 4.6l1.7 1.7m11.4 11.4 1.7 1.7m0-14.8-1.7 1.7M6.3 17.7l-1.7 1.7"],system:["M5 3.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z","M8 20.5h8M12 17v3"],replay:["M3.9 9a8.5 8.5 0 1 1 .9 8.3","M3 3.5v6h6"],pause:["M8 5v14M16 5v14"],play:["M6.5 4.5q0-1 1-.5l12 7.3q1 .7 0 1.4L7.5 20q-1 .5-1-.5Z"],grid:["M3 3h7v7H3zM3 14h7v7H3zM14 14h7v7h-7z","M17.5 2.3l4.2 4.2-4.2 4.2-4.2-4.2Z"],layers:["M2.5 7.5 12 2.8l9.5 4.7L12 12.2Z","M2.5 12 12 16.7l9.5-4.7M2.5 16.5 12 21.2l9.5-4.7"],motion:["M2 12h4l3-8 5 16 3-8h5","M19 5h.01"],spark:["M9.7 4c.9 5.8 3.1 8 8.2 9-5.1 1-7.3 3.2-8.2 8.6C8.8 16.2 6.7 14 1.8 13c4.9-1 7-3.2 7.9-9Z","M18.5 2v6M15.5 5h6"],book:["M12 6c-3-2-6-2.6-10-1.6v14.2c4-1 7-.4 10 1.6 3-2 6-2.6 10-1.6V4.4C18 3.4 15 4 12 6Z","M12 6v14"],heart:["M12 20.5 4.1 13A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 7.9 8Z"],volume:["M3 9h4l5-5v16l-5-5H3Z","M16 8.5q3 3.5 0 7M19 5.5q5 6.5 0 13"],bolt:["M14 2 4 14h7l-1 8 10-12h-7Z"],cube:["M12 2 21 7v10l-9 5-9-5V7Z","m3 7 9 5 9-5M12 12v10"],terminal:["m4 6 6 6-6 6","M12 18h8"],download:["M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3","M12 3v12m-5-5 5 5 5-5"],pointer:["M18 20.5l-4.8-6.9L9 18 4 3l15.5 5.7-6.3 4.9"],sliders:["M3 7h4m4 0h10M3 17h10m4 0h4","M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0"],toggle:["M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6Z","M18.4 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0"],bell:["M4 17c0-2 2-3 2-8a6 6 0 0 1 12 0c0 5 2 6 2 8H4Z","M10 20q2 2 4 0"],dots:["M4 12h.1m7.9 0h.1m7.9 0h.1"],back:["M20 12H4","m11 19-7-7 7-7"]},B=Object.freeze(Object.keys(s)),b=new Set,f=class extends HTMLElement{static get names(){return Object.freeze(Object.keys(s))}static register(t){for(let[o,e]of Object.entries(t))if(!(!/^[a-z][a-z0-9-]*$/.test(o)||Object.hasOwn(s,o))){if(!Array.isArray(e)||!e.length||e.length>2||e.some(r=>typeof r!="string"||!r.trim()))throw new TypeError("Invalid icon paths for "+o);s[o]=e.slice()}for(let o of[...b])Object.hasOwn(s,o.name)&&o.#o()}static observedAttributes=["name","size","label","animated"];#t;#e=()=>this.play();constructor(){super(),l(this,`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg>`,`
      :host{display:inline-flex;vertical-align:middle;flex-shrink:0;line-height:0}
      svg{display:block;overflow:visible;width:var(--grow-icon-size,1.25em);height:var(--grow-icon-size,1.25em)}
      :host([name="dots"]) svg{stroke-width:3}
      :host([filled]) path:first-child{fill:currentColor}
      :host([duotone]) path:last-child{stroke:var(--grow-secondary-active)}
    `)}get name(){return this.getAttribute("name")??""}set name(t){this.setAttribute("name",t)}connectedCallback(){this.#o()}attributeChangedCallback(){this.isConnected&&this.#o()}disconnectedCallback(){b.delete(this),this.#t?.removeEventListener("pointerenter",this.#e),this.#t?.removeEventListener("focusin",this.#e)}#o(){let t=this.getAttribute("label");t?(this.setAttribute("aria-label",t),this.setAttribute("role","img"),this.removeAttribute("aria-hidden")):(this.removeAttribute("aria-label"),this.removeAttribute("role"),this.setAttribute("aria-hidden","true"));let o=Number(this.getAttribute("size")),e=this.shadowRoot.querySelector("svg");e.style.width=e.style.height=o>0?o+"px":"",e.querySelectorAll("path").forEach((r,i)=>{r.setAttribute("d",Object.hasOwn(s,this.name)&&s[this.name][i]||"")}),this.disconnectedCallback(),this.name&&!Object.hasOwn(s,this.name)&&b.add(this),this.hasAttribute("animated")&&(this.#t=this.closest("grow-button,grow-option")||this,this.#t.addEventListener("pointerenter",this.#e),this.#t.addEventListener("focusin",this.#e))}play(){M()||this.shadowRoot.querySelectorAll("path").forEach((t,o)=>{t.getAttribute("d")&&(t.getAnimations().forEach(e=>e.cancel()),k(t,[{strokeDasharray:"1",strokeDashoffset:".72",opacity:.5},{strokeDasharray:"1",strokeDashoffset:"0",opacity:1}],{duration:360,delay:o*35,easing:"cubic-bezier(.22,.8,.3,1)"}))})}};c("grow-icon",f);var m=class extends HTMLElement{#t;#e;#o;#r=new MutationObserver(()=>this.#a());constructor(){super();let t=l(this,`
      <div part="bar">
        <span></span>
        <grow-button part="copy" variant="ghost" size="sm" aria-label="复制代码">
          <grow-icon name="copy" size="15"></grow-icon><b>复制</b>
        </grow-button>
      </div>
      <pre tabindex="0" aria-label="代码" part="body"><code></code></pre>
      <small role="status"></small>
    `,`
      :host{display:block;min-width:0;max-width:100%;font-size:13px;position:relative;
        background:var(--grow-surface);color:var(--grow-fg);border:1px solid var(--grow-line);
        border-radius:var(--grow-radius-control);overflow:hidden}
      div{display:flex;align-items:center;justify-content:space-between;gap:8px;
        padding:5px 8px 5px 17px;font:12px ui-monospace,monospace;color:var(--grow-muted);
        border-bottom:1px solid var(--grow-line)}
      b{font:500 12px var(--grow-font,system-ui)}
      pre{margin:0;padding:18px 17px;overflow:auto;tab-size:2;white-space:pre-wrap;overflow-wrap:anywhere;outline-offset:-3px;
        font:13px/1.8 ui-monospace,SFMono-Regular,Consolas,monospace}
      code{font:inherit}
      em{color:var(--grow-focus);font-style:normal}
      small{display:block;font-size:12px;color:var(--grow-muted)}
      small:not(:empty){padding:0 17px 14px}
    `);this.#t=t.querySelector("code"),this.#e=t.querySelector("grow-button"),this.#e.addEventListener("click",()=>this.copy())}static observedAttributes=["language"];get code(){return this.textContent.trim()}set code(t){this.textContent=t}connectedCallback(){this.#r.observe(this,{childList:!0,subtree:!0,characterData:!0}),this.#a()}attributeChangedCallback(){this.isConnected&&this.#a()}disconnectedCallback(){this.#r.disconnect(),clearTimeout(this.#o)}#a(){this.shadowRoot.querySelector("span").textContent=this.getAttribute("language")||"HTML";let t=this.code.split(/(<\/?[\w-]+|\b(?:import|from|const|let|function|class|export|return|await)\b)/g);this.#t.replaceChildren(...t.map((o,e)=>{if(e%2===0)return o;let r=document.createElement("em");return r.textContent=o,r}))}async copy(){let t=this.code,o=this.#e.querySelector("b"),e=this.#e.querySelector("grow-icon"),r=this.shadowRoot.querySelector("small");clearTimeout(this.#o);try{return await navigator.clipboard.writeText(t),o.textContent="已复制",e.name="check",r.textContent="",this.#e.setAttribute("aria-label","已复制代码"),y(this,"grow-copy",{code:t}),this.#o=setTimeout(()=>{o.textContent="复制",e.name="copy",this.#e.setAttribute("aria-label","复制代码")},1850),!0}catch{let i=getSelection(),n=document.createRange();return n.selectNodeContents(this.#t),i.removeAllRanges(),i.addRange(n),r.textContent="浏览器没有允许写入剪贴板。请用系统的复制命令。",!1}}};c("grow-code",m);export{m as GrowCode};
