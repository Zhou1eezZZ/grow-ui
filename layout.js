var x={version:1,color:{light:{canvas:"#f9fbfb",surface:"#ffffff",soft:"#edf1f2",fg:"#10161b",muted:"#56626b",line:"#dce3e5",border:"#77858c",accent:"#39e6be","on-accent":"#06251e",active:"#008567",focus:"#006b58",danger:"#ba243e",glow:"#18bca6"},dark:{canvas:"#080b0e",surface:"#11161b",soft:"#1c232a",fg:"#f1f5f6",muted:"#a0abb5",line:"#283138",border:"#788792",accent:"#6af4ce","on-accent":"#052119",active:"#5ae9c3",focus:"#6af4ce",danger:"#ff8696",glow:"#60f7d6"}},space:[4,8,12,16,20,24,32,48,64],radius:{small:8,control:13,panel:20,large:24},type:{small:12,label:14,body:16,title:24},size:{target:44,control:46,switchTravel:18,icon:20},motion:{durationMs:{press:120,shadow:140,color:160,move:200,exit:140,spring:240,theme:480},curve:{ease:[.22,.8,.3,1],enter:[.22,1,.36,1],leave:[.4,0,1,1]},spring:{mass:1,stiffness:1024,damping:48,sampleMs:20}}};function M({mass:e,stiffness:t,damping:r,sampleMs:n},o){let s=r/(2*e),c=Math.sqrt(t/e-s**2),i=Math.round(o/n);return Array.from({length:i+1},(g,m)=>{if(m===i)return 1;let d=m*o/(i*1e3);return+(1-Math.exp(-s*d)*(Math.cos(c*d)+s/c*Math.sin(c*d))).toFixed(4)})}var a=(e,t="",r="")=>Object.entries(e).map(([n,o])=>`--grow-${t}${n}:${o}${r};`).join("");function v(){let{color:e,radius:t,motion:r,space:n,type:o}=x,s=Object.fromEntries(Object.entries(r.curve).map(([m,d])=>[m,"cubic-bezier("+d+")"])),c=M(r.spring,r.durationMs.spring),i=a(e.light),g=a(e.dark);return`:where(:root){${a(s)}${a(t,"radius-","px")}${a(n,"space-","px")}${a(o,"type-","px")}${a(r.durationMs,"time-","ms")}--grow-spring:var(--grow-ease);}@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${c});}}:where(:root,[data-grow-theme="system"]){${i}}@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){${g}}}:where([data-grow-theme="system"]){color-scheme:light dark}:where([data-grow-theme="light"]){${i}color-scheme:light}:where([data-grow-theme="dark"]){${g}color-scheme:dark}`}function $(){if(document.getElementById("grow-ui-tokens"))return;let e=document.createElement("style");e.id="grow-ui-tokens",e.textContent=v(),document.head.append(e)}function p(e,t){$(),customElements.get(e)||customElements.define(e,t)}var E=`
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible {outline:2px solid var(--grow-focus);outline-offset:3px}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`,y=new WeakMap;function u(e,t,r=""){let n=e.attachShadow({mode:"open"}),o=y.get(e.constructor);if(!o||o.html!==t||o.css!==r){let s=document.createElement("template");s.innerHTML=`<style>${E}${r}</style>${t}`,o={html:t,css:r,template:s},y.set(e.constructor,o)}return n.append(o.template.content.cloneNode(!0)),n}var l=class extends HTMLElement{static observedAttributes=["gap","columns","pad"];constructor(t){super(),u(this,"<slot></slot>",t)}attributeChangedCallback(t,r,n){let o="--grow-"+t;n!==null&&/^\d+(\.\d+)?$/.test(n)?this.style.setProperty(o,t==="columns"?Math.max(1,Math.floor(+n)):n+"px"):this.style.removeProperty(o)}},f=class extends l{constructor(){super(`
      :host{display:flex;flex-direction:column;gap:var(--grow-gap,12px);min-width:0}
      :host([row]){flex-direction:row;align-items:center}
      :host([wrap]){flex-wrap:wrap}
      :host([center]){align-items:center;justify-content:center}
      :host([spread]){justify-content:space-between}
    `)}},h=class extends l{constructor(){super(`
      :host{display:grid;grid-template-columns:repeat(var(--grow-columns,auto-fit),minmax(min(100%,var(--grow-min,230px)),1fr));gap:var(--grow-gap,16px);min-width:0}
      :host([columns]){grid-template-columns:repeat(var(--grow-columns,1),minmax(0,1fr))}
    `)}},w=class extends l{constructor(){super(`
      :host{display:block;min-width:0;background:var(--grow-surface);padding:var(--grow-pad,20px);
        border:1px solid var(--grow-line);border-radius:var(--grow-radius-panel);color:var(--grow-fg)}
      :host([raised]){box-shadow:0 2px 5px #00000005,0 10px 32px #0000000c,inset 0 1px #ffffff0b}
      :host([soft]){background:var(--grow-soft);border-color:transparent}
    `)}},b=class extends HTMLElement{constructor(){super(),u(this,"<slot></slot>",`
      :host{display:inline-flex;vertical-align:middle;width:fit-content;gap:6px;white-space:nowrap;
        font-size:12px;line-height:1.5;font-weight:550;align-items:center;letter-spacing:.01em;
        padding:3px 9px;border-radius:99px;color:var(--grow-muted);background:var(--grow-soft)}
      :host([tone="accent"]){color:var(--grow-focus);background:color-mix(in srgb,var(--grow-active) 10%,transparent)}
      :host([tone="danger"]){color:var(--grow-danger);background:color-mix(in srgb,var(--grow-danger) 10%,transparent)}
      :host([dot])::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
    `)}};p("grow-stack",f);p("grow-grid",h);p("grow-card",w);p("grow-badge",b);export{b as GrowBadge,w as GrowCard,h as GrowGrid,f as GrowStack};
