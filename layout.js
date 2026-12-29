var g={version:1,color:{light:{canvas:"#f9fcfb",surface:"#ffffff",soft:"#eaf1f0",fg:"#0e1717",muted:"#4e6664",line:"#d9e4e3",border:"#6d8281",accent:"#39e6be","on-accent":"#09121b",active:"#007760",focus:"#006450",glow:"#00be9b",secondary:"#4685ff","on-secondary":"#09121b","secondary-active":"#1854ca",success:"#007343",warning:"#854f00",danger:"#bb093b",info:"#1652c8"},dark:{canvas:"#080c0c",surface:"#101616",soft:"#1a2423",fg:"#f1f6f5",muted:"#9ab4b2",line:"#293332",border:"#798e8d",accent:"#69f5d0","on-accent":"#09121b",active:"#41ebc3",focus:"#56fad1",glow:"#3ee9c1",secondary:"#79a8ff","on-secondary":"#09121b","secondary-active":"#99bdff",success:"#75d69d",warning:"#fdb05f",danger:"#ff9ca1",info:"#98bdff"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function k({mass:e,stiffness:o,damping:n,sampleMs:r},t){let a=n/(2*e),s=Math.sqrt(o/e-a**2),i=Math.round(t/r);return Array.from({length:i+1},(j,b)=>{if(b===i)return 1;let l=b*t/(i*1e3);return+(1-Math.exp(-a*l)*(Math.cos(s*l)+a/s*Math.sin(s*l))).toFixed(4)})}var c=(e,o="",n="")=>Object.entries(e).map(([r,t])=>`--grow-${o}${r}:${t}${n};`).join("");function M(){let{light:e,dark:o}=g.color,n="--grow-day:initial;--grow-night: ;color-scheme:light;",r="--grow-day: ;--grow-night:initial;color-scheme:dark;";return':where(:root,[data-grow-theme="system"]){'+n+'}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){'+r+'}}:where([data-grow-theme="light"]){'+n+'}:where([data-grow-theme="dark"]){'+r+"}:where(:root,[data-grow-theme],[data-grow-palette]){"+Object.keys(e).map(t=>"--grow-"+t+":var(--grow-day,var(--grow-light-"+t+","+e[t]+")) var(--grow-night,var(--grow-dark-"+t+","+o[t]+"));").join("")+"}"}function x(){let{radius:e,motion:o,space:n,type:r}=g,t=Object.fromEntries(Object.entries(o.curve).map(([s,i])=>[s,"cubic-bezier("+i+")"])),a=k(o.spring,o.durationMs.spring);return`:where(:root){${c(t)}${c(e,"radius-","px")}${c(n,"space-","px")}${c(r,"type-","px")}${c(o.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${a});}}`+M()}function $(){if(document.getElementById("grow-ui-tokens"))return;let e=document.createElement("style");e.id="grow-ui-tokens",e.textContent=x(),document.head.append(e)}function d(e,o){$(),customElements.get(e)||customElements.define(e,o)}var E=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,v=new WeakMap;function f(e,o,n=""){let r=e.attachShadow({mode:"open"}),t=v.get(e.constructor);if(!t||t.html!==o||t.css!==n){let a=document.createElement("template");a.innerHTML=`<style>${E}${n}</style>${o}`,t={html:o,css:n,template:a},v.set(e.constructor,t)}return r.append(t.template.content.cloneNode(!0)),r}var p=class extends HTMLElement{static observedAttributes=["gap","columns","pad"];constructor(o){super(),f(this,"<slot></slot>",o)}attributeChangedCallback(o,n,r){let t="--grow-"+o;r!==null&&/^\d+(\.\d+)?$/.test(r)?this.style.setProperty(t,o==="columns"?Math.max(1,Math.floor(+r)):r+"px"):this.style.removeProperty(t)}},u=class extends p{constructor(){super(`
      :host{display:flex;flex-direction:column;gap:var(--grow-gap,12px);min-width:0}
      :host([row]){flex-direction:row;align-items:center}
      :host([wrap]){flex-wrap:wrap}
      :host([center]){align-items:center;justify-content:center}
      :host([spread]){justify-content:space-between}
    `)}},m=class extends p{constructor(){super(`
      :host{display:grid;grid-template-columns:repeat(var(--grow-columns,auto-fit),minmax(min(100%,var(--grow-min,230px)),1fr));gap:var(--grow-gap,16px);min-width:0}
      :host([columns]){grid-template-columns:repeat(var(--grow-columns,1),minmax(0,1fr))}
    `)}},h=class extends p{constructor(){super(`
      :host{display:block;min-width:0;background:var(--grow-surface);padding:var(--grow-pad,20px);
        border:1px solid var(--grow-line);border-radius:var(--grow-radius-panel);color:var(--grow-fg)}
      :host([raised]){box-shadow:0 2px 5px #00000005,0 10px 32px #0000000c,inset 0 1px #ffffff0b}
      :host([soft]){background:var(--grow-soft);border-color:transparent}
    `)}},w=class extends HTMLElement{constructor(){super(),f(this,"<slot></slot>",`
      :host{display:inline-flex;vertical-align:middle;width:fit-content;gap:6px;white-space:nowrap;
        font-size:12px;line-height:1.5;font-weight:550;align-items:center;letter-spacing:.01em;
        padding:3px 9px;border-radius:99px;color:var(--grow-muted);background:var(--grow-soft)}
      :host([tone="accent"]){color:var(--grow-focus);background:color-mix(in srgb,var(--grow-active) 10%,transparent)}
      :host([tone="secondary"]){color:var(--grow-secondary-active);background:color-mix(in srgb,var(--grow-secondary-active) 8%,transparent)}
      :host([tone="success"]){color:var(--grow-success)}
      :host([tone="warning"]){color:var(--grow-warning)}
      :host([tone="info"]){color:var(--grow-info)}
      :host([tone="danger"]){color:var(--grow-danger);background:color-mix(in srgb,var(--grow-danger) 10%,transparent)}
      :host([dot])::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
    `)}};d("grow-stack",u);d("grow-grid",m);d("grow-card",h);d("grow-badge",w);export{w as GrowBadge,h as GrowCard,m as GrowGrid,u as GrowStack};
