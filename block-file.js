function c(t,r,{base:i,runtime:n,notice:a="",theme:s=""}){const l=["grow-ui",...t.imports].map(e=>"import '"+i+e+".js'").join(`
`),d=t.html(),m=[t.source?.(),"function "+t.mount.toString()].filter(Boolean).join(`

`),o=e=>i?e.replaceAll("./assets/",i+"assets/"):e;return`<!doctype html>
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
${r}
  </style>
  <style id="block-theme">${s}</style>
</head>
<body>
<main>
<section data-block="${t.id}" aria-label="${t.title}">
${o(d)}
</section>
</main>
<script type="module">
${a}${n?`// Embedded grow-ui components
`+n.replace(/<\/script/gi,"<\\/script"):l}

// Application code
${o(m)}

const lifetime = new AbortController()
mount(document.querySelector('[data-block="${t.id}"]'), lifetime.signal)
window.addEventListener('pagehide',event => { if (!event.persisted) lifetime.abort() })
<\/script>
</body>
</html>`}export{c as blockFile};
