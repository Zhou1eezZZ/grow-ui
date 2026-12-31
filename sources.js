import{link as x,esc as f,icon as S}from"./catalog.js";const y=(n,i,r)=>`<grow-button variant="link" target="_blank" href="${f(n)}" aria-label="${f(i+" · "+r)}">${i}${S("diagonal",12)}</grow-button>`,v=n=>{const i=Math.round(n);return Math.floor(i/60)+":"+String(i%60).padStart(2,"0")};function k({douyin:n,tips:i}){const r=[];for(const o of i.items){const e=n.items.find(c=>c.issue===o.issue);r.push({clip:e,tip:o,group:e?"pair":"article"})}for(const o of n.items.filter(e=>!e.issue))r.push({clip:o,group:"only"});return`<section id="sourceIndex">
    <grow-stack row wrap spread>
      <grow-segmented id="sourceChoice" label="按来源筛选" value="all">
        <grow-option value="all">全部</grow-option>
        ${[["pair","双版"],["only","抖音独立"],["article","作者站补充"]].filter(([o])=>r.some(e=>e.group===o)).map(([o,e])=>`<grow-option value="${o}">${e}</grow-option>`).join("")}
      </grow-segmented>
      <span id="recordCount" aria-live="polite">${r.length} 项</span>
    </grow-stack>
    <div id="records" tabindex="0" role="region" aria-label="作品索引，标题链接至分期笔记">
      ${r.map(({tip:o,clip:e,group:c})=>{const l=o?.title||e.title;return`<grow-stack row data-reference="${c}" gap="12">
          <span>${o?.issue||"独立"}</span>
          ${x((o||e).note,f(l),"data-note")}
          <grow-stack gap="12" row>
            ${e?y(e.url,"抖音 "+v(e.durationSeconds),l):""}
            ${o?y(o.url,"文章",l):""}
          </grow-stack>
        </grow-stack>`}).join("")}
    </div>
  </section>`}function B(n,i){const r=n.querySelector("#sourceChoice"),o=n.querySelector("#recordCount"),e=n.querySelector("#records"),c=[...e.querySelectorAll("[data-reference]")],l=()=>c.filter(t=>!t.hidden),p=t=>{const s=c.some(u=>u.dataset.reference===t)?t:"all";r.value=s;for(const u of c)u.hidden=s!=="all"&&u.dataset.reference!==s;o.textContent=l().length+" 项",e.scrollTop=0},h=(t={})=>{history.replaceState({...history.state,research:{group:r.value,...t}},"",location.href)};r.addEventListener("change",()=>{p(r.value),h()},{signal:i}),e.addEventListener("click",t=>{if(t.defaultPrevented||t.button||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey)return;const s=t.target.closest("[data-note]");if(!s)return;const u=s.getBoundingClientRect().top;h({route:s.getAttribute("href"),index:l().indexOf(s.closest("[data-reference]")),offset:u-e.getBoundingClientRect().top,top:u})},{signal:i});const a=history.state?.research;if(!a||(p(a.group),!a.route||!Number.isFinite(a.top)||!Number.isFinite(a.offset)))return!1;const g=l().map(t=>t.querySelector("[data-note]")),d=g.find(t=>t.getAttribute("href")===a.route)??g[Math.min(a.index,g.length-1)];if(!d)return!1;const w=d.getBoundingClientRect(),m=(t,s)=>Math.max(0,Math.min(t,s-w.height-2));e.scrollTop+=w.top-e.getBoundingClientRect().top-m(a.offset,e.clientHeight);const b=document.querySelector("header")?.getBoundingClientRect().height??0,$=Math.max(b+8,m(a.top,innerHeight-8));return window.scrollBy({top:d.getBoundingClientRect().top-$,behavior:"instant"}),d.focus({preventScroll:!0}),!0}export{B as connectSources,k as sourcesView};
