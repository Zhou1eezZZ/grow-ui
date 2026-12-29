function c(t,a,{base:i,runtime:o,notice:r="",theme:s="",studio:l=!1}){const d=["grow-ui",...t.imports].map(e=>"import '"+i+e+".js'").join(`
`),p=t.html(),m=[t.source?.(),"function "+t.mount.toString()].filter(Boolean).join(`

`),n=e=>i?e.replaceAll("./assets/",i+"assets/"):e;return`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>${t.title} · Grow Blocks</title>
  <link rel="icon" href="data:,">
  <style>
    :root { --grow-font: system-ui, "PingFang SC", sans-serif; --header: 0px }
    body { margin:0; font:16px/1.55 var(--grow-font); color:var(--grow-fg); background:var(--grow-canvas) }
    * { box-sizing: border-box }
    [hidden] { display:none!important }
    main { width: min(92%, 900px); margin: clamp(18px, 6vw, 72px) auto }
    h1, h2, h3, p, figure { margin:0 }
${a}
  </style>
  <style id="block-theme">${s}</style>
</head>
<body>
<main>
<h1 style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">${t.title}</h1>
<section${l?" data-grow-studio":""} data-block="${t.id}" aria-label="${t.title}">
${n(p)}
</section>
</main>
<script type="module">
${r}${o?`// Embedded grow-ui components
`+o.replace(/<\/script/gi,"<\\/script"):d}

// Application code
${n(m)}

const lifetime = new AbortController()
mount(document.querySelector('[data-block="${t.id}"]'), lifetime.signal)
window.addEventListener('pagehide',event => { if (!event.persisted) lifetime.abort() })
<\/script>
</body>
</html>`}export{c as blockFile};
