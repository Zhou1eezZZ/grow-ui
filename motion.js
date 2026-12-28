import{solve as c,describe as H}from"./spring.js";import{icon as b,link as $}from"./catalog.js";const j={quick:[1,1024,48],bounce:[1,420,19],calm:[1.4,350,45]};function G(){return`<section data-page id="lab">
    <h1>动效实验室</h1>
    <p>调整弹簧的质量、刚度与阻尼，观察它如何起步、越过终点并停稳。</p>
    <grow-grid id="bench" gap="20">
      <grow-card>
        <grow-stack row wrap spread>
          <h2>弹簧曲线</h2>
          <grow-segmented id="presets" value="quick" label="弹簧预设">
            <grow-option value="quick">轻快</grow-option>
            <grow-option value="bounce">弹性</grow-option>
            <grow-option value="calm">沉稳</grow-option>
          </grow-segmented>
        </grow-stack>
        <figure>
          <svg id="plot" viewBox="0 0 560 230" role="img" aria-label="弹簧位移随时间变化的曲线">
            <defs>
              <linearGradient id="subtle" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="var(--grow-active)" stop-opacity=".16"/>
                <stop offset="100%" stop-color="var(--grow-active)" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <g stroke="var(--grow-line)" fill="none">
              <path d="M12 10V212H548V10M146 10V212M280 10V212M414 10V212M12 112H548M12 162H548"/>
              <path id="goal" stroke-dasharray="5 5" stroke="var(--grow-border)"/>
              <path id="shade" fill="url(#subtle)" stroke="none"/>
              <path id="trace" stroke-width="2.7" stroke="var(--grow-active)" stroke-linecap="round"/>
            </g>
            <circle id="marker" r="5" fill="var(--grow-active)" stroke="var(--grow-surface)" stroke-width="2"/>
          </svg>
          <figcaption><span>0 ms</span><span id="spanTime"></span></figcaption>
        </figure>
        <div id="runway" aria-hidden="true"><span id="orb"></span></div>
        <grow-stack row spread wrap id="playActions">
          <grow-button id="replay" size="sm">${b("replay",15)}重播</grow-button>
          <grow-button id="reverse" size="sm" variant="secondary">${b("motion",16)}反向</grow-button>
        </grow-stack>
      </grow-card>
      <grow-card>
        <grow-stack gap="17" id="adjust">
          <grow-stack row spread>
            <h2>参数</h2><grow-button id="restore" variant="ghost" size="sm">重置</grow-button>
          </grow-stack>
          <grow-slider id="mass" label="质量" min="0.5" max="2" step="0.1" value="1"></grow-slider>
          <grow-slider id="stiffness" label="刚度" min="100" max="1400" step="1" value="1024"></grow-slider>
          <grow-slider id="damping" label="阻尼" min="8" max="90" step="1" value="48"></grow-slider>
          <grow-grid columns="3" gap="10" data-stats>
            <grow-stack gap="4">阻尼比<strong id="ratio"></strong></grow-stack>
            <grow-stack gap="4">过冲<strong id="peak"></strong></grow-stack>
            <grow-stack gap="4">时长<strong id="duration"></strong></grow-stack>
          </grow-grid>
        </grow-stack>
      </grow-card>
    </grow-grid>
    <p id="explain">试着在光点到达终点前按「反向」，它会保留当时的速度，再减速折返。</p>
    <grow-stack row wrap spread data-sectionhead>
      <h2>带回你的项目</h2>${$("motion-guide","动效与可访问性 "+b("arrow",16))}
    </grow-stack>
    <grow-code id="snippet" language="CSS"></grow-code>
    <p data-help>在引入组件后使用这两个变量，控制开关滑块的完整行程。时长为采样值，最后一点校正到终点。开启减少动态时直接切换状态。</p>
  </section>`}function T(F,g){const t=e=>F.querySelector("#"+e),d=matchMedia("(prefers-reduced-motion: reduce)"),p=["mass","stiffness","damping"];let a,i,n,l,u,w,s=1;function x(e,r){const o=c(a,r*i.duration/1e3).x;t("marker").setAttribute("cx",12+536*r),t("marker").setAttribute("cy",212-195*o/(1.08+i.peak)),t("orb").style.left=30+40*e+"%"}function m(){cancelAnimationFrame(n),n=0,x(s,1)}function y(e){const r=Math.max(0,(e-l)/1e3);if(d.matches||document.hidden||r>=i.duration/1e3)return m();x(c(a,r,u,w,s).x,r*1e3/i.duration),n=requestAnimationFrame(y)}function k(e=!1){const r=performance.now(),o=e&&n?c(a,(r-l)/1e3,u,w,s):{x:s,v:0};cancelAnimationFrame(n),u=e?o.x:0,w=e?o.v:0,s=e?1-s:1,l=r,y(r)}function v(){a=Object.fromEntries(p.map(f=>[f,t(f).valueAsNumber])),i=H(a);const{duration:e,ratio:r,peak:o,css:V}=i,E=195/(1.08+o),L=Array.from({length:241},(f,h)=>{const q=12+536*h/240,C=212-E*c(a,e*h/24e4).x;return(h?"L":"M")+q.toFixed(2)+" "+C.toFixed(2)}).join("");t("goal").setAttribute("d","M12 "+(212-E)+"H548"),t("shade").setAttribute("d",L+"V212H12Z"),t("trace").setAttribute("d",L),t("ratio").textContent=r.toFixed(2),t("peak").textContent=(o*100).toFixed(1)+"%",t("duration").textContent=e+" ms",t("spanTime").textContent=e+" ms",t("snippet").code=V,k()}function A(e){t("presets").value=e,j[e].forEach((r,o)=>{t(p[o]).value=r}),v()}const M=()=>{t("playActions").hidden=d.matches,t("explain").textContent=d.matches?"系统已开启减少动态，曲线和数值仍会随参数更新。":"试着在光点到达终点前按「反向」，它会保留当时的速度，再减速折返。",d.matches&&m()};t("presets").addEventListener("change",e=>A(e.target.value)),p.forEach(e=>t(e).addEventListener("input",v)),t("restore").addEventListener("click",()=>A("quick")),t("replay").addEventListener("click",()=>k()),t("reverse").addEventListener("click",()=>k(!0)),g.addEventListener("abort",()=>cancelAnimationFrame(n)),d.addEventListener("change",M,{signal:g}),document.addEventListener("visibilitychange",()=>{document.hidden&&m()},{signal:g}),v(),M()}export{T as connectMotion,G as motionView};
