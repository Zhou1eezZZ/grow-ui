var f={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function z({mass:o,stiffness:t,damping:e,sampleMs:i},r){let n=e/(2*o),a=Math.sqrt(t/o-n**2),c=Math.round(r/i);return Array.from({length:c+1},(S,y)=>{if(y===c)return 1;let m=y*r/(c*1e3);return+(1-Math.exp(-n*m)*(Math.cos(a*m)+n/a*Math.sin(a*m))).toFixed(4)})}var l=(o,t="",e="")=>Object.entries(o).map(([i,r])=>`--grow-${t}${i}:${r}${e};`).join("");function T(){let{light:o,dark:t}=f.color,e="--grow-day:initial;--grow-night: ;color-scheme:light;",i="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+e+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+i+'}}:where([data-grow-theme="light"]){'+e+'}:where([data-grow-theme="dark"]){'+i+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(o).map(r=>"--grow-"+r+":var(--grow-day,var(--grow-light-"+r+","+o[r]+")) var(--grow-night,var(--grow-dark-"+r+","+t[r]+"));").join("")+"}"}function k(){let{radius:o,motion:t,space:e,type:i}=f,r=Object.fromEntries(Object.entries(t.curve).map(([a,c])=>[a,"cubic-bezier("+c+")"])),n=z(t.spring,t.durationMs.spring);return`:where(:root){${l(r)}${l(o,"radius-","px")}${l(e,"space-","px")}${l(i,"type-","px")}${l(t.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${n});}}`+T()}function V(){if(document.getElementById("grow-ui-tokens"))return;let o=document.createElement("style");o.id="grow-ui-tokens",o.textContent=k(),document.head.append(o)}function d(o,t){V(),customElements.get(o)||customElements.define(o,t)}var q=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,_=new WeakMap;function A(o,t,e=""){let i=o.attachShadow({mode:"open"}),r=_.get(o.constructor);if(!r||r.html!==t||r.css!==e){let n=document.createElement("template");n.innerHTML=`<style>${q}${e}</style>${t}`,r={html:t,css:e,template:n},_.set(o.constructor,r)}return i.append(r.template.content.cloneNode(!0)),i}function C(o){for(let[t,e]of[["pointerdown","pointer"],["keydown","key"],["blur",""]])o.addEventListener(t,()=>e&&(e==="key"||o.matches(":focus"))?o.dataset.input=e:o.removeAttribute("data-input"))}function $(o,t,e){return o.dispatchEvent(new CustomEvent(t,{bubbles:!0,composed:!0,detail:e}))}var B=`
  :host { display: block; min-width: 0; color: var(--grow-fg); font-size: 14px; line-height: 1.45 }
  :host(:disabled) { opacity: .55; cursor: not-allowed }
  input { min-width: 0; width: 100%; margin: 0; color: inherit; font: inherit; accent-color: var(--grow-accent) }
  input:disabled { cursor: not-allowed }
  label > slot { pointer-events:none }
  [part=label] { display: block; margin-bottom: 7px; font-weight: 500; overflow-wrap: anywhere }
`,v="<slot></slot><span></span>",w=["name","value","label","disabled","required","aria-label"],p=["min","max","step"],s=class extends HTMLElement{static formAssociated=!0;constructor(t,e){super(),this._form=this.attachInternals();let i=A(this,t,B+e),r=this._input=i.querySelector("input");this._binary=r.type==="checkbox",this._slot=i.querySelector("slot:not([name])"),this._slot.addEventListener("slotchange",()=>this._caption()),this.addEventListener("click",a=>{a.composedPath()[0]!==this||a.defaultPrevented||r.disabled||(r.focus(),this._binary&&r.click())});let n=a=>{this._dirty=!0,this._sync(!0),a.composed||$(this,a.type,this._binary?{checked:r.checked,value:this.value}:{value:this.value})};r.addEventListener("input",n),r.addEventListener("change",n)}connectedCallback(){this._caption(),this._sync()}_caption(){let t=this._slot,e=this.getAttribute("label")||"";t.hidden=!!e,t.nextElementSibling.textContent=e,t.parentElement.hidden=!e&&!t.assignedNodes().some(r=>r.textContent.trim());let i=this.getAttribute("aria-label")||t.parentElement.hidden&&Array.from(this.labels??[],r=>r.textContent.trim()).join(" ").trim();i?this._input.setAttribute("aria-label",i):this._input.removeAttribute("aria-label")}attributeChangedCallback(t,e,i){if(this._reflecting||i===e)return;let r=this._input;if(t==="label"||t==="aria-label")return this._caption();t==="checked"?r.checked=r.defaultChecked=i!==null:t==="disabled"?r.disabled=i!==null||this.matches(":disabled"):t==="error"?(r.setCustomValidity(i||""),i?r.setAttribute("aria-invalid","true"):r.removeAttribute("aria-invalid")):t==="type"?r.type=/^(text|email|url|search|tel|password|number)$/.test(i)?i:"text":t!=="hint"&&(i===null?r.removeAttribute(t):r.setAttribute(t,i)),!this._binary&&(t==="value"||!this._dirty&&p.includes(t))&&(r.value=this.getAttribute("value")??"",this._dirty=!1),this._sync()}_sync(t=!1){let e=this._input;this._binary?(t&&(this._reflecting=!0,this.toggleAttribute("checked",e.checked),this._reflecting=!1),this._form.setFormValue(e.checked?e.value:null,e.checked?"1":"0")):this._form.setFormValue(e.value,e.type==="password"?null:e.value),e.willValidate&&!e.validity.valid?this._form.setValidity(e.validity,e.validationMessage,e):this._form.setValidity({})}formDisabledCallback(t){this._input.disabled=t,this._sync()}formResetCallback(){this._binary?this._input.checked=this._input.defaultChecked:this._input.value=this.getAttribute("value")??"",this._dirty=!1,this._sync(!0)}formStateRestoreCallback(t){this._binary?this.checked=t==="1":this.value=t}get form(){return this._form.form}get labels(){return this._form.labels}get validity(){return this._form.validity}get validationMessage(){return this._form.validationMessage}get willValidate(){return this._form.willValidate}checkValidity(){return this._form.checkValidity()}reportValidity(){return this._form.reportValidity()}focus(t){this._input.focus(t)}blur(){this._input.blur()}click(){this._input.click()}get required(){return this.hasAttribute("required")}set required(t){this.toggleAttribute("required",!!t)}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get value(){return this._input.value}set value(t){this._binary?this.setAttribute("value",t??""):(this._dirty=!0,this._input.value=t??"",this._sync())}},u=class extends s{static observedAttributes=[...w,...p,"type","placeholder","hint","error","readonly","autocomplete","inputmode","pattern","minlength","maxlength"];constructor(){super(`
      <label for="control" part="label">${v}</label>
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
    `),this._hint=this.shadowRoot.getElementById("hint"),this._input.addEventListener("keydown",t=>{let e=this.form;!e||t.key!=="Enter"||t.isComposing||t.keyCode===229||t.repeat||setTimeout(()=>{if(t.defaultPrevented||this.form!==e||!this.isConnected||this._input.disabled)return;let i=Array.from(e.elements),r=i.find(n=>n.type==="submit"||n.matches('grow-button[type="submit"]:not([href])'));r?r.click():i.filter(n=>n.matches("grow-input,input:not([type=hidden])")).length===1&&e.requestSubmit()})})}_sync(){super._sync();let t=this.error||this.hint;this._hint.textContent!==t&&(this._hint.textContent=t)}get type(){return this._input.type}set type(t){this.setAttribute("type",t)}get readOnly(){return this.hasAttribute("readonly")}set readOnly(t){this.toggleAttribute("readonly",!!t)}select(){this._input.select()}setCustomValidity(t){this.error=t}},L=`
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
`,h=class extends s{static observedAttributes=[...w,"checked"];constructor(t,e,i){super(`<label>
      <input type="checkbox" part="control" role="${t}">
      <span part="track" aria-hidden="true">${e}</span>
      <span part="label">${v}</span>
    </label>`,L+i)}get checked(){return this._input.checked}set checked(t){this._input.checked=!!t,this._sync(!0)}},g=class extends h{constructor(){super("switch",'<span part="thumb"></span>',`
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
    `)}},x=class extends h{constructor(){super("checkbox",'<svg part="mark" width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="m3.2 8.4 3.1 3.1 6.5-7" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',`
      [part=track] { width:21px; height:21px; border-radius:6px; background:var(--grow-surface) }
      input:enabled:active + [part=track] { scale:.92; transition-duration:80ms }
      [part=mark] { opacity:0; transform:scale(.65); transition:opacity 100ms, transform 185ms var(--grow-spring) }
      input:checked + span [part=mark] { opacity:1; transform:none }
    `)}},E="height:7px; border:0; background:transparent",M=`appearance:none; box-sizing:border-box; width:22px; height:22px; border-radius:50%;
  border:1px solid var(--grow-border); background:white; box-shadow:0 1px 3px #0002;
  transition:scale 130ms var(--grow-ease)`,b=class extends s{static observedAttributes=[...w,...p];constructor(){super(`
      <label part="label" for="control">${v}<span part="value" aria-hidden="true"></span></label>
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
      input::-webkit-slider-runnable-track { ${E} }
      input::-moz-range-track { ${E} }
      input::-webkit-slider-thumb { ${M}; margin-top:-7.5px }
      input::-moz-range-thumb { ${M} }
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
    `),C(this._input),this._fill=this.shadowRoot.querySelector("[part=fill]"),this._number=this.shadowRoot.querySelector("[part=value]")}_sync(){super._sync();let t=Number.isFinite(+this.min)?+this.min:0,e=this.max===""||!Number.isFinite(+this.max)?100:+this.max,i=e>t?(+this.value-t)/(e-t):0;this._fill.style.width=Math.max(0,Math.min(1,i))*100+"%",this._number.textContent!==this.value&&(this._number.textContent=this.value)}get valueAsNumber(){return this._input.valueAsNumber}set valueAsNumber(t){this.value=t}};for(let[o,t]of[[s,["label","name"]],[u,["hint","error","placeholder","autocomplete",...p]],[b,p]])for(let e of t)Object.defineProperty(o.prototype,e,{configurable:!0,get(){return this.getAttribute(e)??""},set(i){i==null?this.removeAttribute(e):this.setAttribute(e,i)}});d("grow-input",u);d("grow-switch",g);d("grow-checkbox",x);d("grow-slider",b);export{x as GrowCheckbox,u as GrowInput,b as GrowSlider,g as GrowSwitch};
