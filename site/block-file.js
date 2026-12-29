// Work only from the authored template. Live fields, service callbacks,
// object URLs and user input never become part of a shared example.
export function blockFile(block, css, { base, runtime, notice = '', theme = '', studio = false }) {
  const imports = ['grow-ui', ...block.imports].map((group) => "import '" + base + group + ".js'").join('\n')
  const markup = block.html()
  const handlers = [block.source?.(), 'function ' + block.mount.toString()].filter(Boolean).join('\n\n')
  const assets = (text) => (base ? text.replaceAll('./assets/', base + 'assets/') : text)
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>${block.title} · Grow Blocks</title>
  <link rel="icon" href="data:,">
  <style>
    :root { --grow-font: system-ui, "PingFang SC", sans-serif; --header: 0px }
    body { margin:0; font:16px/1.55 var(--grow-font); color:var(--grow-fg); background:var(--grow-canvas) }
    * { box-sizing: border-box }
    [hidden] { display:none!important }
    main { width: min(92%, 900px); margin: clamp(18px, 6vw, 72px) auto }
    h1, h2, h3, p, figure { margin:0 }
${css}
  </style>
  <style id="block-theme">${theme}</style>
</head>
<body>
<main>
<h1 style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">${block.title}</h1>
<section${studio ? ' data-grow-studio' : ''} data-block="${block.id}" aria-label="${block.title}">
${assets(markup)}
</section>
</main>
<script type="module">
${notice}${runtime ? '// Embedded grow-ui components\n' + runtime.replace(/<\/script/gi, '<\\/script') : imports}

// Application code
${assets(handlers)}

const lifetime = new AbortController()
mount(document.querySelector('[data-block="${block.id}"]'), lifetime.signal)
window.addEventListener('pagehide',event => { if (!event.persisted) lifetime.abort() })
</script>
</body>
</html>`
}
