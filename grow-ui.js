var U={version:1,color:{light:{canvas:"#f9fbfb",surface:"#ffffff",soft:"#edf1f2",fg:"#10161b",muted:"#56626b",line:"#dce3e5",border:"#77858c",accent:"#39e6be","on-accent":"#06251e",active:"#008567",focus:"#006b58",danger:"#ba243e",glow:"#18bca6"},dark:{canvas:"#080b0e",surface:"#11161b",soft:"#1c232a",fg:"#f1f5f6",muted:"#a0abb5",line:"#283138",border:"#788792",accent:"#6af4ce","on-accent":"#052119",active:"#5ae9c3",focus:"#6af4ce",danger:"#ff8696",glow:"#60f7d6"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function lt({mass:o,stiffness:t,damping:e,sampleMs:r},i){let n=e/(2*o),a=Math.sqrt(t/o-n**2),s=Math.round(i/r);return Array.from({length:s+1},(l,h)=>{if(h===s)return 1;let p=h*i/(s*1e3);return+(1-Math.exp(-n*p)*(Math.cos(a*p)+n/a*Math.sin(a*p))).toFixed(4)})}var b=(o,t="",e="")=>Object.entries(o).map(([r,i])=>`--grow-${t}${r}:${i}${e};`).join("");function J(){let{color:o,radius:t,motion:e,space:r,type:i}=U,n=Object.fromEntries(Object.entries(e.curve).map(([h,p])=>[h,"cubic-bezier("+p+")"])),a=lt(e.spring,e.durationMs.spring),s=b(o.light),l=b(o.dark);return`:where(:root){${b(n)}${b(t,"radius-","px")}${b(r,"space-","px")}${b(i,"type-","px")}${b(e.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${a});}}:where(:root,[data-grow-theme="system"]){${s}}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){${l}}}:where([data-grow-theme="system"]){color-scheme:light dark}:where([data-grow-theme="light"]){${s}color-scheme:light}:where([data-grow-theme="dark"]){${l}color-scheme:dark}`}function L(){if(document.getElementById("grow-ui-tokens"))return;let o=document.createElement("style");o.id="grow-ui-tokens",o.textContent=J(),document.head.append(o)}function c(o,t){L(),customElements.get(o)||customElements.define(o,t)}var ct=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible {outline:2px solid var(--grow-focus);outline-offset:3px}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,Q=new WeakMap;function d(o,t,e=""){let r=o.attachShadow({mode:"open"}),i=Q.get(o.constructor);if(!i||i.html!==t||i.css!==e){let n=document.createElement("template");n.innerHTML=`<style>${ct}${e}</style>${t}`,i={html:t,css:e,template:n},Q.set(o.constructor,i)}return r.append(i.template.content.cloneNode(!0)),r}function u(o,t,e){return o.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:e}))}var v=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;function G(o,t,e){let r=o.animate(t,e),i=matchMedia("(prefers-reduced-motion:reduce)"),n=()=>r.cancel(),a=()=>i.removeEventListener("change",n);return i.matches?n():i.addEventListener("change",n),r.finished.then(a,a),r}var dt=`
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
`,T=class extends HTMLElement{static formAssociated=!0;static observedAttributes=["href","target","download","disabled","loading","aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current"];#t;#e;#r=!1;constructor(){super(),this.#e=this.attachInternals?.(),d(this,"",dt),this.addEventListener("click",t=>{this.#i&&(t.preventDefault(),t.stopImmediatePropagation())},!0)}get#i(){return this.disabled||this.#r||this.loading}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get loading(){return this.hasAttribute("loading")}set loading(t){this.toggleAttribute("loading",!!t)}get form(){return this.#e?.form??this.closest("form")}formDisabledCallback(t){this.#r=t,this.#o()}connectedCallback(){this.#o()}attributeChangedCallback(){this.isConnected&&this.#o()}focus(t){this.#t?.focus(t)}click(){this.#t?.click()}#o(){let t=this.hasAttribute("href")?"a":"button";if(t!==this.#t?.localName){let r=document.createElement(t);t==="button"&&(r.type="button",r.addEventListener("click",i=>this.#a(i))),r.part.add("base"),r.innerHTML='<span part="content"><slot></slot></span>',this.#t?.remove(),this.shadowRoot.append(r),this.#t=r}let e=this.#t;t==="button"&&(e.disabled=this.disabled||this.#r);for(let r of["aria-label","aria-expanded","aria-haspopup","aria-pressed","aria-current","href","target","download"]){let i=this.getAttribute(r);i===null||r==="href"&&this.#i?e.removeAttribute(r):e.setAttribute(r,i)}t==="a"&&e.target==="_blank"&&(e.rel="noopener"),this.#i?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled"),this.loading?e.setAttribute("aria-busy","true"):e.removeAttribute("aria-busy")}#a(t){let e=this.getAttribute("type"),r=this.form;!r||!["submit","reset"].includes(e)||setTimeout(()=>{if(t.defaultPrevented||this.#i||!this.isConnected||this.form!==r)return;if(e==="reset")return r.reset();let i=document.createElement("button");i.hidden=!0,i.name=this.getAttribute("name")||"",i.value=this.getAttribute("value")||"",r.append(i);try{r.requestSubmit(i)}finally{i.remove()}})}};c("grow-button",T);var ht=`
  :host { display: block; min-width: 0; color: var(--grow-fg); font-size: 14px; line-height: 1.45 }
  :host(:disabled) { opacity: .55; cursor: not-allowed }
  input { min-width: 0; width: 100%; margin: 0; color: inherit; font: inherit; accent-color: var(--grow-accent) }
  input:disabled { cursor: not-allowed }
  label > slot { pointer-events:none }
  [part=label] { display: block; margin-bottom: 7px; font-weight: 500; overflow-wrap: anywhere }
`,H="<slot></slot><span></span>",$=["name","value","label","disabled","required","aria-label"],x=["min","max","step"],f=class extends HTMLElement{static formAssociated=!0;constructor(t,e){super(),this._form=this.attachInternals();let r=d(this,t,ht+e),i=this._input=r.querySelector("input");this._binary=i.type==="checkbox",this._slot=r.querySelector("slot:not([name])"),this._slot.addEventListener("slotchange",()=>this._caption()),this.addEventListener("click",a=>{a.composedPath()[0]!==this||a.defaultPrevented||i.disabled||(i.focus(),this._binary&&i.click())});let n=a=>{this._dirty=!0,this._sync(!0),a.composed||u(this,a.type,this._binary?{checked:i.checked,value:this.value}:{value:this.value})};i.addEventListener("input",n),i.addEventListener("change",n)}connectedCallback(){this._caption(),this._sync()}_caption(){let t=this._slot,e=this.getAttribute("label")||"";t.hidden=!!e,t.nextElementSibling.textContent=e,t.parentElement.hidden=!e&&!t.assignedNodes().some(i=>i.textContent.trim());let r=this.getAttribute("aria-label")||t.parentElement.hidden&&Array.from(this.labels??[],i=>i.textContent.trim()).join(" ").trim();r?this._input.setAttribute("aria-label",r):this._input.removeAttribute("aria-label")}attributeChangedCallback(t,e,r){if(this._reflecting||r===e)return;let i=this._input;if(t==="label"||t==="aria-label")return this._caption();t==="checked"?i.checked=i.defaultChecked=r!==null:t==="disabled"?i.disabled=r!==null||this.matches(":disabled"):t==="error"?(i.setCustomValidity(r||""),r?i.setAttribute("aria-invalid","true"):i.removeAttribute("aria-invalid")):t==="type"?i.type=/^(text|email|url|search|tel|password|number)$/.test(r)?r:"text":t!=="hint"&&(r===null?i.removeAttribute(t):i.setAttribute(t,r)),!this._binary&&(t==="value"||!this._dirty&&x.includes(t))&&(i.value=this.getAttribute("value")??"",this._dirty=!1),this._sync()}_sync(t=!1){let e=this._input;this._binary?(t&&(this._reflecting=!0,this.toggleAttribute("checked",e.checked),this._reflecting=!1),this._form.setFormValue(e.checked?e.value:null,e.checked?"1":"0")):this._form.setFormValue(e.value,e.type==="password"?null:e.value),e.willValidate&&!e.validity.valid?this._form.setValidity(e.validity,e.validationMessage,e):this._form.setValidity({})}formDisabledCallback(t){this._input.disabled=t,this._sync()}formResetCallback(){this._binary?this._input.checked=this._input.defaultChecked:this._input.value=this.getAttribute("value")??"",this._dirty=!1,this._sync(!0)}formStateRestoreCallback(t){this._binary?this.checked=t==="1":this.value=t}get form(){return this._form.form}get labels(){return this._form.labels}get validity(){return this._form.validity}get validationMessage(){return this._form.validationMessage}get willValidate(){return this._form.willValidate}checkValidity(){return this._form.checkValidity()}reportValidity(){return this._form.reportValidity()}focus(t){this._input.focus(t)}blur(){this._input.blur()}click(){this._input.click()}get required(){return this.hasAttribute("required")}set required(t){this.toggleAttribute("required",!!t)}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get value(){return this._input.value}set value(t){this._binary?this.setAttribute("value",t??""):(this._dirty=!0,this._input.value=t??"",this._sync())}},k=class extends f{static observedAttributes=[...$,...x,"type","placeholder","hint","error","readonly","autocomplete","inputmode","pattern","minlength","maxlength"];constructor(){super(`
      <label for="control" part="label">${H}</label>
      <label part="frame"><slot name="prefix" aria-hidden="true"></slot>
        <input part="control" id="control" aria-describedby="hint">
      </label>
      <div part="hint" id="hint" aria-live="polite"></div>
    `,`
      :host { --_focus:var(--grow-focus) }
      :host([error]:not([error=""])) { --_focus:var(--grow-danger) }
      [part=frame] {
        display:flex; align-items:center; min-height:46px; padding:0 13px; border-radius:var(--grow-radius-control);
        background:var(--grow-surface); border:1px solid var(--grow-border);
        box-shadow:inset 0 1px 2px #00000008, 0 1px 2px #00000006;
        cursor:text; transition:border-color 120ms, box-shadow 120ms;
      }
      slot[name=prefix] { display:flex; color:var(--grow-muted) }
      slot[name=prefix]::slotted(*) { margin-inline-end:9px; flex:none }
      slot[name=prefix]::slotted(svg) { width:18px; height:18px }
      input { flex:1; font-size:16px; line-height:1.45; background:transparent; border:0; padding:0; height:2.75em; caret-color:var(--_focus) }
      input::placeholder { color:var(--grow-muted); opacity:1 }
      input:focus-visible { outline:none }
      @media (hover:hover) and (pointer:fine) {
        [part=frame]:hover:where(:has(:enabled)) { border-color:var(--grow-muted) }
      }
      [part=frame]:focus-within {
        border-color:var(--_focus);
        box-shadow:0 0 0 3px color-mix(in srgb,var(--_focus) 16%,transparent);
      }
      [part=frame]:has(:focus-visible) { outline:2px solid var(--_focus); outline-offset:2px }
      :host(:disabled) [part=frame] { background:var(--grow-soft); cursor:not-allowed }
      [part=hint] { padding-top:5px; min-height:calc(1.45em + 5px); font-size:13px; color:var(--grow-muted); overflow-wrap:anywhere }
      :host([error]:not([error=""])) [part=hint] { color:var(--grow-danger) }
      :host([error]:not([error=""])) [part=frame] { border-color:var(--grow-danger) }
    `),this._hint=this.shadowRoot.getElementById("hint"),this._input.addEventListener("keydown",t=>{let e=this.form;!e||t.key!=="Enter"||t.isComposing||t.keyCode===229||t.repeat||setTimeout(()=>{if(t.defaultPrevented||this.form!==e||!this.isConnected||this._input.disabled)return;let r=Array.from(e.elements),i=r.find(n=>n.type==="submit"||n.matches('grow-button[type="submit"]:not([href])'));i?i.click():r.filter(n=>n.matches("grow-input,input:not([type=hidden])")).length===1&&e.requestSubmit()})})}_sync(){super._sync();let t=this.error||this.hint;this._hint.textContent!==t&&(this._hint.textContent=t)}get type(){return this._input.type}set type(t){this.setAttribute("type",t)}get readOnly(){return this.hasAttribute("readonly")}set readOnly(t){this.toggleAttribute("readonly",!!t)}select(){this._input.select()}setCustomValidity(t){this.error=t}},ut=`
  :host { display:inline-flex; vertical-align:middle; max-width:100% }
  label { display:flex; align-items:center; justify-content:center; min-height:44px; min-width:44px; position:relative; cursor:pointer; user-select:none }
  input { position:absolute; inset:0; height:100%; opacity:0; z-index:1; cursor:pointer; border:0; padding:0 }
  [part=label] { margin:0; margin-inline-start:10px; min-width:0 }
  [part=track] {
    flex:none; display:grid; position:relative; place-items:center;
    background:var(--grow-soft);
    box-shadow:inset 0 0 0 1px var(--grow-border),inset 0 1px 2px #0000000d;
    transition:background-color 145ms, box-shadow 145ms, scale 140ms var(--grow-ease);
  }
  input:checked + [part=track] {
    background:var(--grow-accent); color:var(--grow-on-accent);
    box-shadow:inset 0 0 0 1px var(--grow-active);
  }
  input:focus-visible + [part=track] { outline:2px solid var(--grow-focus); outline-offset:3px }
  @media (forced-colors:active) {
    [part=track] { border:1px solid ButtonText; background:Canvas }
    input:checked + [part=track] { background:Highlight; color:HighlightText; forced-color-adjust:none }
    input:focus-visible + [part=track] { outline-color:Highlight }
    :host(:disabled) [part=track] { border-color:GrayText }
  }
`,M=class extends f{static observedAttributes=[...$,"checked"];constructor(t,e,r){super(`<label>
      <input type="checkbox" part="control" role="${t}">
      <span part="track" aria-hidden="true">${e}</span>
      <span part="label">${H}</span>
    </label>`,ut+r)}get checked(){return this._input.checked}set checked(t){this._input.checked=!!t,this._sync(!0)}},S=class extends M{constructor(){super("switch",'<span part="thumb"></span>',`
      [part=track] { width:46px; height:28px; border-radius:30px; background:var(--grow-line) }
      [part=thumb] {
        position:absolute; inset-inline-start:3px; top:3px; width:22px; height:22px; border-radius:50%;
        background:#fff; box-shadow:0 0 0 1px #11242390,0 1px 3px #0002;
        transition:transform var(--grow-time-spring) var(--grow-spring),scale 140ms var(--grow-ease);
      }
      input:checked + span [part=thumb] { transform:translateX(18px) }
      :host(:dir(rtl)) input:checked + span [part=thumb] { transform:translateX(-18px) }
      input:enabled:active + span [part=thumb] { scale:.93; transition-duration:240ms,80ms }
      @media (forced-colors:active) {
        [part=thumb] { background:ButtonText; top:2px; inset-inline-start:2px; forced-color-adjust:none }
        input:checked + span [part=thumb] { background:HighlightText }
      }
    `)}},q=class extends M{constructor(){super("checkbox",'<svg part="mark" width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="m3.2 8.4 3.1 3.1 6.5-7" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',`
      [part=track] { width:21px; height:21px; border-radius:6px; background:var(--grow-surface) }
      input:enabled:active + [part=track] { scale:.92; transition-duration:80ms }
      [part=mark] { opacity:0; transform:scale(.65); transition:opacity 100ms, transform 185ms var(--grow-spring) }
      input:checked + span [part=mark] { opacity:1; transform:none }
    `)}},tt="height:7px; border:0; background:transparent",et=`appearance:none; box-sizing:border-box; width:22px; height:22px; border-radius:50%;
  border:1px solid var(--grow-border); background:white; box-shadow:0 1px 3px #0002;
  transition:scale 130ms var(--grow-ease)`,A=class extends f{static observedAttributes=[...$,...x];constructor(){super(`
      <label part="label" for="control">${H}<span part="value" aria-hidden="true"></span></label>
      <div><span part="track" aria-hidden="true"><span part="fill"></span></span>
        <input id="control" part="control" type="range">
      </div>
    `,`
      [part=label] { display:flex; align-items:baseline; gap:0; margin:0 }
      [part=value] { flex-shrink:0; min-width:5ch; max-width:70%; text-align:end; margin-inline-start:auto; padding-inline-start:12px; font-variant-numeric:tabular-nums; color:var(--grow-muted) }
      div { position:relative; display:grid; align-items:center; min-height:44px }
      [part=track] {
        position:absolute; inset-inline:11px; height:7px; border-radius:10px; background:var(--grow-line);
        box-shadow:inset 0 0 0 1px var(--grow-border); pointer-events:none;
      }
      [part=fill] { display:block; border-radius:inherit; height:100%; background:var(--grow-accent); box-shadow:inset 0 0 0 1px var(--grow-active) }
      input { position:relative; appearance:none; cursor:pointer; height:44px; border-radius:10px; background:none; padding:0; touch-action:pan-y pinch-zoom }
      input::-webkit-slider-runnable-track { ${tt} }
      input::-moz-range-track { ${tt} }
      input::-webkit-slider-thumb { ${et}; margin-top:-7.5px }
      input::-moz-range-thumb { ${et} }
      @media (prefers-reduced-motion:no-preference) {
        input:enabled:active::-webkit-slider-thumb { scale:.93 }
        input:enabled:active::-moz-range-thumb { scale:.93 }
      }
      @media (forced-colors:active) {
        [part=track] { background:ButtonText; forced-color-adjust:none }
        [part=fill] { background:Highlight }
        input::-webkit-slider-thumb { background:Canvas; border:2px solid ButtonText }
        input::-moz-range-thumb { background:Canvas; border:2px solid ButtonText }
      }
    `),this._fill=this.shadowRoot.querySelector("[part=fill]"),this._number=this.shadowRoot.querySelector("[part=value]")}_sync(){super._sync();let t=Number.isFinite(+this.min)?+this.min:0,e=this.max===""||!Number.isFinite(+this.max)?100:+this.max,r=e>t?(+this.value-t)/(e-t):0;this._fill.style.width=Math.max(0,Math.min(1,r))*100+"%",this._number.textContent!==this.value&&(this._number.textContent=this.value)}get valueAsNumber(){return this._input.valueAsNumber}set valueAsNumber(t){this.value=t}};for(let[o,t]of[[f,["label","name"]],[k,["hint","error","placeholder","autocomplete",...x]],[A,x]])for(let e of t)Object.defineProperty(o.prototype,e,{configurable:!0,get(){return this.getAttribute(e)??""},set(r){r==null?this.removeAttribute(e):this.setAttribute(e,r)}});c("grow-input",k);c("grow-switch",S);c("grow-checkbox",q);c("grow-slider",A);var j=class extends HTMLElement{constructor(){super(),d(this,'<button role="radio" part="base" type="button"><slot></slot></button>',`
      :host{display:flex;min-width:0;position:relative;z-index:1;flex:1 0 auto}
      button{display:inline-flex;justify-content:center;align-items:center;
        gap:6px;min-height:36px;padding:6px 14px;width:100%;border:none;cursor:pointer;
        color:var(--grow-muted);background:transparent;font-weight:550;line-height:1.5;
        white-space:nowrap;border-radius:10px;transition:color .16s;touch-action:manipulation}
      /* Hit-test the button, including taps directly over its slotted text. */
      slot{pointer-events:none}
      button:disabled{opacity:.46;cursor:not-allowed}
      button[aria-checked="true"]{color:var(--grow-fg)}
      @media(hover:hover){button:not(:disabled):hover{color:var(--grow-fg)}}
      @media(forced-colors:active){button[aria-checked="true"]{outline:1px solid Highlight}}
    `)}get control(){return this.shadowRoot.querySelector("button")}get value(){return this.getAttribute("value")??this.textContent.trim()}set value(t){this.setAttribute("value",t)}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}focus(t){this.control.focus(t)}click(){this.control.click()}};c("grow-option",j);var rt=o=>o.getAttribute("value")??o.textContent.trim(),V=class extends HTMLElement{static observedAttributes=["value","disabled","label","aria-label"];static formAssociated=!0;#t=this.attachInternals?.();#e;#r;#i=new MutationObserver(()=>this.#n());#o=new ResizeObserver(()=>this.#h(!1));#a=!1;#l;#c;#s;constructor(){super();let t=d(this,'<div part="track" role="radiogroup"><i part="indicator"></i><slot></slot></div>',`
      :host{display:inline-flex;vertical-align:middle;max-width:100%;font-size:14px}
      div{isolation:isolate;display:flex;position:relative;background:var(--grow-soft);border-radius:14px;
        gap:2px;padding:4px;flex:1;max-width:100%;overflow:auto;scrollbar-width:thin}
      i{position:absolute;inset:4px auto 4px 0;pointer-events:none;border-radius:10px;
        box-shadow:0 1px 3px #0002,0 2px 6px #00000008,inset 0 0 0 1px var(--grow-line);
        background:var(--grow-surface)}
      i[data-slide]{transition:transform var(--grow-time-move) var(--grow-ease),width var(--grow-time-move) var(--grow-ease)}
      @media(pointer:coarse){::slotted(grow-option){min-height:44px}}
      :host(:focus-within){outline:2px solid var(--grow-focus);outline-offset:2px}
    `);this.#l=t.querySelector("div"),this.#c=t.querySelector("i"),t.querySelector("slot").addEventListener("slotchange",()=>this.#n()),this.addEventListener("click",e=>{let r=e.composedPath().find(i=>i.localName==="grow-option");r&&r.parentElement===this&&!e.defaultPrevented&&this.#d(r)}),this.addEventListener("keydown",e=>{if(this.disabled||this.#a)return;let r=this.options.filter(l=>!l.disabled);if(!r.length)return;let i=getComputedStyle(this).direction==="rtl"?-1:1,n=r.indexOf(this.#s),a={ArrowRight:n+i,ArrowLeft:n-i,ArrowUp:n-1,ArrowDown:n+1,Home:0,End:r.length-1}[e.key];if(typeof a!="number")return;e.preventDefault();let s=r[(a+r.length)%r.length];this.#d(s),s.focus()})}connectedCallback(){this.#e??=this.getAttribute("value")??"",queueMicrotask(()=>{this.isConnected&&this.#n()}),this.#i.observe(this,{childList:!0,subtree:!0,characterData:!0,attributes:!0,attributeFilter:["disabled","value","label","aria-label"]}),this.#n()}disconnectedCallback(){this.#i.disconnect(),this.#o.disconnect()}attributeChangedCallback(){this.isConnected&&this.#n()}formDisabledCallback(t){this.#a=t,this.#n()}formResetCallback(){this.value=this.#e}formStateRestoreCallback(t){this.value=t}get options(){return Array.from(this.children).filter(t=>t.localName==="grow-option")}get value(){return this.#s?rt(this.#s):""}set value(t){this.setAttribute("value",String(t))}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}focus(t){this.#s?.focus(t)}#d(t){this.disabled||this.#a||t.disabled||this.#s===t||(this.#r=!0,this.value=t.value,this.#r=!1,u(this,"input"),u(this,"change"))}#n(){let t=this.options,e=t.filter(r=>!r.hasAttribute("disabled"));this.#s=e.find(r=>rt(r)===this.getAttribute("value"))??e[0],this.#l.setAttribute("aria-label",this.getAttribute("label")||this.getAttribute("aria-label")||""),this.#o.disconnect();for(let r of t){let i=this.#s===r,n=r.control;if(!n)continue;n.disabled=r.disabled||this.disabled||this.#a,n.tabIndex=i?0:-1,n.setAttribute("aria-checked",String(i));let a=r.getAttribute("label")||r.getAttribute("aria-label");a?n.setAttribute("aria-label",a):n.removeAttribute("aria-label"),this.#o.observe(r)}this.#t?.setFormValue(this.#s?this.value:null),this.#h(this.#r)}#h(t){let e=this.#s;if(this.#c.hidden=!e,!e)return;let r=e.getBoundingClientRect(),i=this.#l.getBoundingClientRect(),n=r.left-i.left+this.#l.scrollLeft,a="translateX("+n+"px)",s=r.width+"px";t&&(r.left<i.left||r.right>i.right)&&(this.#l.scrollLeft=n-(i.width-r.width)/2);let l=this.#c.style;Math.abs((parseFloat(l.transform.slice(11))||0)-n)<.01&&Math.abs((parseFloat(l.width)||0)-r.width)<.01||(this.#c.toggleAttribute("data-slide",!!t),l.width=s,l.transform=a)}};c("grow-segmented",V);var pt=Symbol.for("grow-ui/overlays/v1");function C(o){return o[pt]??={dialogs:[]}}function gt(o){let t=o.ownerDocument,e=C(t),{dialogs:r}=e,i=t.documentElement,n=t.activeElement;for(;n?.shadowRoot?.activeElement;)n=n.shadowRoot.activeElement;if(!r.length){let{style:s}=i,l=["overflow-x","overflow-y","scrollbar-gutter"].map(h=>[h,s.getPropertyValue(h),s.getPropertyPriority(h)]);i.clientWidth<t.defaultView.innerWidth&&!getComputedStyle(i).scrollbarGutter?.includes("stable")&&(s.scrollbarGutter="stable"),s.setProperty("overflow","hidden","important"),e.restore=()=>{for(let h of l)s.setProperty(...h)}}let a={dialog:o,opener:n};return r.push(a),()=>{let s=r.indexOf(a);r.splice(s,1),e.current?.parentNode===o&&e.current.hide(),e.toast?.parentNode===o&&e.toast.remove(),r.length||(e.restore(),e.restore=null),r[s]?r[s].opener=a.opener:a.opener?.isConnected&&(!t.activeElement||t.activeElement===t.body)&&a.opener.focus({preventScroll:!0})}}function it(o){if(o.hidden||o.inert||o.matches(":disabled"))return;let t=o.assignedElements?.({flatten:!0})??o.shadowRoot?.children??o.children;for(let e=t.length-1;e>=0;e--){let r=it(t[e]);if(r)return r}if(o.tabIndex>=0&&o.getClientRects().length&&getComputedStyle(o).visibility==="visible")return o}var ot=o=>`<button type="button" part="close" aria-label="${o}">
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/>
  </svg>
</button>`,nt=`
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
`,R=class extends HTMLElement{static observedAttributes=["heading","open","aria-label"];#t;#e;#r;constructor(){super();let t=d(this,`
      <dialog part="panel" aria-labelledby="heading">
        <header role="presentation"><h2 id="heading" part="heading"></h2>${ot("关闭")}</header>
        <section part="body"><slot></slot></section>
        <slot name="footer" part="footer"></slot>
      </dialog>
    `,nt+`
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
    `),e=this.#t=t.querySelector("dialog");this.#e=t.querySelector("h2");let r=()=>{let s=new Event("cancel",{cancelable:!0,bubbles:!0,composed:!0});this.dispatchEvent(s)&&this.close()},i=t.querySelector("button");i.addEventListener("click",r),e.addEventListener("keydown",s=>{if(s.key!=="Tab"||s.defaultPrevented||s.ctrlKey||s.altKey||s.metaKey)return;let l=e.querySelector("section");l.tabIndex=l.scrollHeight>l.clientHeight?0:-1;let h=it(e)??i;if(s.composedPath()[0]!==(s.shiftKey?i:h))return;s.preventDefault(),(s.shiftKey?h:i).focus()}),e.addEventListener("cancel",s=>{s.preventDefault(),r()});let n=s=>{if(s.target!==e)return!1;let l=e.getBoundingClientRect();return s.clientX<l.left||s.clientX>=l.right||s.clientY<l.top||s.clientY>=l.bottom},a=!1;e.addEventListener("pointerdown",s=>{a=s.button===0&&n(s)}),e.addEventListener("pointercancel",()=>{a=!1}),e.addEventListener("click",s=>{a&&n(s)&&r(),a=!1}),this.addEventListener("submit",s=>{(s.submitter?.getAttribute("formmethod")??s.target.method)?.toLowerCase()!=="dialog"||s.target.closest("grow-dialog")!==this||queueMicrotask(()=>{s.defaultPrevented||this.close(s.submitter?.value)})}),e.addEventListener("close",()=>{this.isConnected&&!e.open&&(this.open=!1)})}get heading(){return this.getAttribute("heading")??""}set heading(t){this.setAttribute("heading",t??"")}get open(){return this.hasAttribute("open")}set open(t){this.toggleAttribute("open",!!t)}get returnValue(){return this.#t.returnValue}showModal(){this.open=!0}close(t=""){this.open&&(this.#t.returnValue=String(t),this.open=!1)}connectedCallback(){this.#i()}attributeChangedCallback(){this.isConnected&&this.#i()}disconnectedCallback(){this.#o(!1)}#i(){if(this.#e.textContent=this.heading||this.getAttribute("aria-label")||"对话框",this.#e.hidden=!this.heading,!this.open)return this.#o(!0);let t=this.#t;if(!t.open){t.returnValue="",this.#r=gt(t);try{if(t.showModal(),!t.open)return;let e=this.querySelector("[autofocus]");e?.closest("grow-dialog")===this?e.focus():(t.scrollTop=0,t.querySelector("section").scrollTop=0)}finally{t.open||(this.open=!1)}}}#o(t){if(!this.#r)return;let e=this.#r;this.#r=null;let{returnValue:r}=this;this.#t.close(),e(),t&&u(this,"close",{returnValue:r})}},O=class extends HTMLElement{#t;#e;#r;#i;#o;#a;#l;#c=!1;constructor(){super();let t=d(this,`
      <div part="panel">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="currentColor"/>
          <path fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span part="message" role="status" aria-atomic="true"></span>${ot("关闭提示")}
      </div>
    `,nt+`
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
    `),e=this.#t=t.querySelector("div");this.#e=t.querySelector("span"),this.#r=t.querySelector("path"),t.querySelector("button").addEventListener("click",()=>this.hide()),e.addEventListener("pointerenter",r=>{r.pointerType!=="touch"&&(this.#c=!0,this.#n())}),e.addEventListener("pointerleave",()=>{this.#c=!1,this.#n()}),e.addEventListener("focusin",r=>{e.contains(r.relatedTarget)||(this.#a=r.relatedTarget),this.#n()}),e.addEventListener("focusout",this.#n)}get open(){return this.#t.hasAttribute("open")}show(t,{tone:e="info",duration:r=e==="error"?0:3200}={}){this.#d(),this.#l=Number.isFinite(r)&&r>0?r:1/0,this.#t.dataset.tone=e,this.#r.setAttribute("d",e==="success"?"M7.5 12l3 3 6-6":e==="error"?"M12 7.5v5m0 3v.3":"M12 11v5m0-8.5v.3"),this.#t.inert=!1,this.#t.setAttribute("open",""),this.isConnected&&this.#s(),this.#e.textContent=String(t)}hide(){if(!this.open)return;let t=this.shadowRoot.activeElement&&this.#a;this.#t.removeAttribute("open"),this.#a=null,this.#t.inert=!0,this.#d(),this.#c=!1,this.ownerDocument.removeEventListener("visibilitychange",this.#n);let e=C(this.ownerDocument);e.current===this&&(e.current=null),this.isConnected&&this.#t.popover&&this.#t.hidePopover(),t?.isConnected&&t.focus({preventScroll:!0})}connectedCallback(){this.open&&this.#s()}disconnectedCallback(){this.hide()}#s(){let t=C(this.ownerDocument);t.current!==this&&t.current?.hide(),t.current=this,this.#t.showPopover&&(this.parentElement?.localName==="dialog"?this.#t.popover=null:this.#t.matches(":popover-open")||(this.#t.popover="manual",this.#t.showPopover())),this.ownerDocument.addEventListener("visibilitychange",this.#n),this.#n()}#d(){this.#i!=null&&(clearTimeout(this.#i),this.#i=null,this.#l-=performance.now()-this.#o)}#n=()=>{this.#d(),!(!this.open||this.#c||this.ownerDocument.hidden||this.#t.matches(":focus-within")||this.#l===1/0)&&(this.#o=performance.now(),this.#i=setTimeout(()=>this.hide(),this.#l))}};function Et(o,t){let e=C(document),r=e.dialogs.at(-1)?.dialog,i=r??document.body,n=e.toast??=document.createElement("grow-toast");return n.parentNode!==i&&i.insertBefore(n,r?.querySelector("slot[name=footer]")??null),n.show(o,t),n}c("grow-dialog",R);c("grow-toast",O);var g={sprout:["M12 21v-6C12 8 7 6 2 6c0 6 3 10 10 10M12 13C12 6 16 3 22 3c0 6-2.6 10-10 10","m12 13 5.5-5.5M12 16l-5-5"],arrow:["M3 12h17","m13 5 7 7-7 7"],diagonal:["M5 19 19 5","M6 5h13v13"],chevron:["m9 5 7 7-7 7"],down:["m5 9 7 7 7-7"],plus:["M4 12h16","M12 4v16"],minus:["M4 12h16"],close:["M5 5l14 14M5 19 19 5"],menu:["M3 7h18M3 17h18","M8 12h13"],search:["M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0","m16 16 5 5"],check:["m3.8 12.1 5.3 5.4L20.3 6.3"],copy:["M7 9.5A2.5 2.5 0 0 1 9.5 7H17l4 4v7.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 7 18.5z","M16 4.8V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h.8"],code:["m7 6-5 6 5 6m10-12 5 6-5 6","m14 3-4 18"],moon:["M20.9 14.4A9 9 0 0 1 9.6 3.1a9 9 0 1 0 11.3 11.3Z","M17 3v5m-2.5-2.5h5"],sun:["M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0","M12 1.6V4m0 16v2.4M1.6 12H4m16 0h2.4M4.6 4.6l1.7 1.7m11.4 11.4 1.7 1.7m0-14.8-1.7 1.7M6.3 17.7l-1.7 1.7"],system:["M5 3.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z","M8 20.5h8M12 17v3"],replay:["M3.9 9a8.5 8.5 0 1 1 .9 8.3","M3 3.5v6h6"],pause:["M8 5v14M16 5v14"],play:["M6.5 4.5q0-1 1-.5l12 7.3q1 .7 0 1.4L7.5 20q-1 .5-1-.5Z"],grid:["M3 3h7v7H3zM3 14h7v7H3zM14 14h7v7h-7z","M17.5 2.3l4.2 4.2-4.2 4.2-4.2-4.2Z"],layers:["M2.5 7.5 12 2.8l9.5 4.7L12 12.2Z","M2.5 12 12 16.7l9.5-4.7M2.5 16.5 12 21.2l9.5-4.7"],motion:["M2 12h4l3-8 5 16 3-8h5","M19 5h.01"],spark:["M9.7 4c.9 5.8 3.1 8 8.2 9-5.1 1-7.3 3.2-8.2 8.6C8.8 16.2 6.7 14 1.8 13c4.9-1 7-3.2 7.9-9Z","M18.5 2v6M15.5 5h6"],book:["M12 6c-3-2-6-2.6-10-1.6v14.2c4-1 7-.4 10 1.6 3-2 6-2.6 10-1.6V4.4C18 3.4 15 4 12 6Z","M12 6v14"],heart:["M12 20.5 4.1 13A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 7.9 8Z"],volume:["M3 9h4l5-5v16l-5-5H3Z","M16 8.5q3 3.5 0 7M19 5.5q5 6.5 0 13"],bolt:["M14 2 4 14h7l-1 8 10-12h-7Z"],cube:["M12 2 21 7v10l-9 5-9-5V7Z","m3 7 9 5 9-5M12 12v10"],terminal:["m4 6 6 6-6 6","M12 18h8"],download:["M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3","M12 3v12m-5-5 5 5 5-5"],pointer:["M18 20.5l-4.8-6.9L9 18 4 3l15.5 5.7-6.3 4.9"],sliders:["M3 7h4m4 0h10M3 17h10m4 0h4","M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0"],toggle:["M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6Z","M18.4 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0"],bell:["M4 17c0-2 2-3 2-8a6 6 0 0 1 12 0c0 5 2 6 2 8H4Z","M10 20q2 2 4 0"],dots:["M4 12h.1m7.9 0h.1m7.9 0h.1"],back:["M20 12H4","m11 19-7-7 7-7"]},Tt=Object.freeze(Object.keys(g)),P=new Set,D=class extends HTMLElement{static get names(){return Object.freeze(Object.keys(g))}static register(t){for(let[e,r]of Object.entries(t))if(!(!/^[a-z][a-z0-9-]*$/.test(e)||Object.hasOwn(g,e))){if(!Array.isArray(r)||!r.length||r.length>2||r.some(i=>typeof i!="string"||!i.trim()))throw new TypeError("Invalid icon paths for "+e);g[e]=r.slice()}for(let e of[...P])Object.hasOwn(g,e.name)&&e.#r()}static observedAttributes=["name","size","label","animated"];#t;#e=()=>this.play();constructor(){super(),d(this,`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg>`,`
      :host{display:inline-flex;vertical-align:middle;flex-shrink:0;line-height:0}
      svg{display:block;overflow:visible;width:var(--grow-icon-size,1.25em);height:var(--grow-icon-size,1.25em)}
      :host([name="dots"]) svg{stroke-width:3}
      :host([filled]) path:first-child{fill:currentColor}
      :host([duotone]) path:last-child{stroke:var(--grow-focus)}
    `)}get name(){return this.getAttribute("name")??""}set name(t){this.setAttribute("name",t)}connectedCallback(){this.#r()}attributeChangedCallback(){this.isConnected&&this.#r()}disconnectedCallback(){P.delete(this),this.#t?.removeEventListener("pointerenter",this.#e),this.#t?.removeEventListener("focusin",this.#e)}#r(){let t=this.getAttribute("label");t?(this.setAttribute("aria-label",t),this.setAttribute("role","img"),this.removeAttribute("aria-hidden")):(this.removeAttribute("aria-label"),this.removeAttribute("role"),this.setAttribute("aria-hidden","true"));let e=Number(this.getAttribute("size")),r=this.shadowRoot.querySelector("svg");r.style.width=r.style.height=e>0?e+"px":"",r.querySelectorAll("path").forEach((i,n)=>{i.setAttribute("d",Object.hasOwn(g,this.name)&&g[this.name][n]||"")}),this.disconnectedCallback(),this.name&&!Object.hasOwn(g,this.name)&&P.add(this),this.hasAttribute("animated")&&(this.#t=this.closest("grow-button,grow-option")||this,this.#t.addEventListener("pointerenter",this.#e),this.#t.addEventListener("focusin",this.#e))}play(){v()||this.shadowRoot.querySelectorAll("path").forEach((t,e)=>{t.getAttribute("d")&&(t.getAnimations().forEach(r=>r.cancel()),G(t,[{strokeDasharray:"1",strokeDashoffset:".72",opacity:.5},{strokeDasharray:"1",strokeDashoffset:"0",opacity:1}],{duration:360,delay:e*35,easing:"cubic-bezier(.22,.8,.3,1)"}))})}};c("grow-icon",D);var w=class extends HTMLElement{static observedAttributes=["gap","columns","pad"];constructor(t){super(),d(this,"<slot></slot>",t)}attributeChangedCallback(t,e,r){let i="--grow-"+t;r!==null&&/^\d+(\.\d+)?$/.test(r)?this.style.setProperty(i,t==="columns"?Math.max(1,Math.floor(+r)):r+"px"):this.style.removeProperty(i)}},B=class extends w{constructor(){super(`
      :host{display:flex;flex-direction:column;gap:var(--grow-gap,12px);min-width:0}
      :host([row]){flex-direction:row;align-items:center}
      :host([wrap]){flex-wrap:wrap}
      :host([center]){align-items:center;justify-content:center}
      :host([spread]){justify-content:space-between}
    `)}},N=class extends w{constructor(){super(`
      :host{display:grid;grid-template-columns:repeat(var(--grow-columns,auto-fit),minmax(min(100%,var(--grow-min,230px)),1fr));gap:var(--grow-gap,16px);min-width:0}
      :host([columns]){grid-template-columns:repeat(var(--grow-columns,1),minmax(0,1fr))}
    `)}},F=class extends w{constructor(){super(`
      :host{display:block;min-width:0;background:var(--grow-surface);padding:var(--grow-pad,20px);
        border:1px solid var(--grow-line);border-radius:var(--grow-radius-panel);color:var(--grow-fg)}
      :host([raised]){box-shadow:0 2px 5px #00000005,0 10px 32px #0000000c,inset 0 1px #ffffff0b}
      :host([soft]){background:var(--grow-soft);border-color:transparent}
    `)}},Z=class extends HTMLElement{constructor(){super(),d(this,"<slot></slot>",`
      :host{display:inline-flex;vertical-align:middle;width:fit-content;gap:6px;white-space:nowrap;
        font-size:12px;line-height:1.5;font-weight:550;align-items:center;letter-spacing:.01em;
        padding:3px 9px;border-radius:99px;color:var(--grow-muted);background:var(--grow-soft)}
      :host([tone="accent"]){color:var(--grow-focus);background:color-mix(in srgb,var(--grow-active) 10%,transparent)}
      :host([tone="danger"]){color:var(--grow-danger);background:color-mix(in srgb,var(--grow-danger) 10%,transparent)}
      :host([dot])::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
    `)}};c("grow-stack",B);c("grow-grid",N);c("grow-card",F);c("grow-badge",Z);var st=["light","dark","system"],y=0,_;function K(){let o=document.documentElement.dataset.growTheme;return st.includes(o)?o:"system"}function I(o=K()){return o==="system"?matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light":o}async function jt(o,{origin:t,animate:e=!0}={}){if(!st.includes(o))throw new TypeError("Expected light, dark or system");L();let r=document.documentElement,i=K(),n=++y;if(_?.skipTransition(),_=void 0,o===i)return;let a=()=>{n===y&&(r.dataset.growTheme=o,u(r,"grow-theme-change",{mode:o,resolved:I(o)}))};if(!e||v()||document.hidden||!document.startViewTransition||I(o)===I(i))return a();let s=t?.x??innerWidth/2,l=t?.y??innerHeight/2,h=Math.hypot(Math.max(s,innerWidth-s),Math.max(l,innerHeight-l)),p=document.createElement("style");p.textContent=`
    ::view-transition-old(root), ::view-transition-new(root) { animation:none; mix-blend-mode:normal }
    ::view-transition-new(root){ z-index:1 }
  `,document.head.append(p);let m,E,z=matchMedia("(prefers-reduced-motion:reduce)"),X=()=>{z.matches&&(E?.cancel(),m?.skipTransition())};z.addEventListener("change",X);try{if(m=_=document.startViewTransition(a),await m.ready,y===n&&!v()){let Y=`at ${s}px ${l}px)`;E=r.animate({clipPath:["circle(0px "+Y,"circle("+h+"px "+Y]},{pseudoElement:"::view-transition-new(root)",duration:parseFloat(getComputedStyle(r).getPropertyValue("--grow-time-theme"))||480,easing:"cubic-bezier(.25,.75,.2,1)",fill:"both"})}await m.finished}catch{n===y&&K()!==o&&a(),m?.skipTransition()}finally{E?.cancel(),z.removeEventListener("change",X),p.remove(),n===y&&(_=void 0)}}var W=class extends HTMLElement{#t;#e;#r;#i=new MutationObserver(()=>this.#o());constructor(){super();let t=d(this,`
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
    `);this.#t=t.querySelector("code"),this.#e=t.querySelector("grow-button"),this.#e.addEventListener("click",()=>this.copy())}static observedAttributes=["language"];get code(){return this.textContent.trim()}set code(t){this.textContent=t}connectedCallback(){this.#i.observe(this,{childList:!0,subtree:!0,characterData:!0}),this.#o()}attributeChangedCallback(){this.isConnected&&this.#o()}disconnectedCallback(){this.#i.disconnect(),clearTimeout(this.#r)}#o(){this.shadowRoot.querySelector("span").textContent=this.getAttribute("language")||"HTML";let t=this.code.split(/(<\/?[\w-]+|\b(?:import|from|const|let|function|class|export|return|await)\b)/g);this.#t.replaceChildren(...t.map((e,r)=>{if(r%2===0)return e;let i=document.createElement("em");return i.textContent=e,i}))}async copy(){let t=this.code,e=this.#e.querySelector("b"),r=this.#e.querySelector("grow-icon"),i=this.shadowRoot.querySelector("small");clearTimeout(this.#r);try{return await navigator.clipboard.writeText(t),e.textContent="已复制",r.name="check",i.textContent="",this.#e.setAttribute("aria-label","已复制代码"),u(this,"grow-copy",{code:t}),this.#r=setTimeout(()=>{e.textContent="复制",r.name="copy",this.#e.setAttribute("aria-label","复制代码")},1850),!0}catch{let n=getSelection(),a=document.createRange();return a.selectNodeContents(this.#t),n.removeAllRanges(),n.addRange(a),i.textContent="浏览器没有允许写入剪贴板。请用系统的复制命令。",!1}}};c("grow-code",W);export{Z as GrowBadge,T as GrowButton,F as GrowCard,q as GrowCheckbox,W as GrowCode,R as GrowDialog,N as GrowGrid,D as GrowIcon,k as GrowInput,j as GrowOption,V as GrowSegmented,A as GrowSlider,B as GrowStack,S as GrowSwitch,O as GrowToast,K as getTheme,Tt as iconNames,Et as notify,I as resolvedTheme,jt as setTheme};
