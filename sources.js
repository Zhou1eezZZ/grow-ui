import{link as g,esc as s,icon as c}from"./catalog.js";const l=(e,t,n)=>`<grow-button variant="link" target="_blank" href="${s(e)}" aria-label="${s(t+" · "+n)}">${t}${c("diagonal",12)}</grow-button>`,u=e=>{const t=Math.round(e);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};function p({douyin:e,tips:t}){const n=[];for(const o of t.items){const r=e.items.find(a=>a.issue===o.issue);n.push({clip:r,tip:o,group:r?"pair":"article"})}for(const o of e.items.filter(r=>!r.issue))n.push({clip:o,group:"only"});return`<section id="sourceIndex">
    <grow-stack row wrap spread>
      <grow-segmented id="sourceChoice" label="按来源筛选" value="all">
        <grow-option value="all">全部</grow-option>
        <grow-option value="pair">双版</grow-option>
        <grow-option value="only">抖音独立</grow-option>
        <grow-option value="article">作者站补充</grow-option>
      </grow-segmented>
      <span id="recordCount" aria-live="polite">${n.length} 项</span>
    </grow-stack>
    <div id="records" tabindex="0" role="region" aria-label="作品索引，标题链接至分期笔记">
      ${n.map(({tip:o,clip:r,group:a})=>{const i=o?.title||r.title;return`<grow-stack row data-reference="${a}" gap="12">
          <span>${o?.issue||"独立"}</span>
          ${g((o||r).note,s(i),"data-note")}
          <grow-stack gap="12" row>
            ${r?l(r.url,"抖音 "+u(r.durationSeconds),i):""}
            ${o?l(o.url,"文章",i):""}
          </grow-stack>
        </grow-stack>`}).join("")}
    </div>
  </section>`}export{p as sourcesView};
