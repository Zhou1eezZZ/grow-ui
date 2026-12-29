import { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { chromium, firefox, webkit } from 'playwright'
import { parse, compileScript } from 'vue/compiler-sfc'
import { compile } from 'svelte/compiler'

export const targets = { html: 'HTML', jsx: 'React DOM 19', vue: 'Vue 3', svelte: 'Svelte 5' }
const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')

const mounts = {
  jsx: "import { createRoot } from 'react-dom/client'; createRoot(root).render(<Example />)",
  vue: "import { createApp } from 'vue'; createApp(Example).mount(root)",
  svelte: "import { mount } from 'svelte'; mount(Example, { target: root })"
}

function component(lang, source) {
  if (lang === 'vue') {
    const compilerOptions = { isCustomElement: (tag) => tag.startsWith('grow-') }
    const { descriptor, errors } = parse(source, {
      filename: 'Demo.vue',
      templateParseOptions: compilerOptions
    })
    assert.deepEqual(errors, [])
    return compileScript(descriptor, {
      id: 'demo',
      inlineTemplate: true,
      templateOptions: { compilerOptions }
    }).content
  }
  if (lang === 'svelte') {
    const { js, warnings } = compile(source, { filename: 'Demo.svelte', generate: 'client' })
    assert.deepEqual(warnings, [])
    return js.code
  }
  return source
}

async function entry(lang, source, moduleName) {
  const contents = component(lang, source)
  const resolveDir = import.meta.dirname
  const bundle = await build({
    absWorkingDir: resolveDir,
    stdin: {
      contents: `import Example from 'fixture'
        const root = document.getElementById('app')
        ${mounts[lang]}`,
      loader: 'jsx',
      resolveDir
    },
    plugins: [
      {
        name: 'guide',
        setup(builder) {
          builder.onResolve({ filter: /^fixture$/ }, () => ({ path: 'example', namespace: 'guide' }))
          builder.onLoad({ filter: /.*/, namespace: 'guide' }, () => ({
            contents,
            loader: lang === 'jsx' ? 'jsx' : 'js',
            resolveDir
          }))
        }
      }
    ],
    jsx: 'automatic',
    format: 'esm',
    platform: 'browser',
    bundle: true,
    write: false,
    external: ['./' + moduleName],
    define: {
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
    }
  })
  return bundle.outputFiles[0].text
}

let browser
before(async () => {
  const engine = process.env.GROW_BROWSER_ENGINE || 'chromium'
  const browserType = { chromium, firefox, webkit }[engine]
  assert.ok(browserType?.launch, 'GROW_BROWSER_ENGINE must be chromium, firefox or webkit')
  const channel = engine === 'chromium' ? process.env.GROW_BROWSER_CHANNEL : undefined
  browser = await browserType.launch({ channel })
  console.log(browserType.name(), browser.version())
})
after(() => browser?.close())

export async function fixtures(guidePath, moduleName) {
  const guide = await read(guidePath)
  const snippets = Object.fromEntries(
    [...guide.matchAll(/```(html|jsx|vue|svelte)\n([\s\S]*?)\n```/g)]
      .filter(([, , text]) => text.includes("import './" + moduleName + "'"))
      .map(([, lang, text]) => [lang, text])
  )
  const library = await read('../../dist/' + moduleName)
  return async (t, lang, record) => {
    assert.ok(snippets[lang], `Missing ${lang} example from ${guidePath}`)
    const page = await browser.newPage()
    const errors = []
    t.after(async () => {
      await page.close()
      assert.deepEqual(errors, [])
    })
    page.setDefaultTimeout(5000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (msg) => {
      if (['error', 'warning'].includes(msg.type())) errors.push(msg.text())
    })
    const html =
      lang === 'html'
        ? snippets.html
        : '<div id="app"></div><script type="module" src="./example.js"></script>'
    const files = new Map([
      ['/', '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><body>' + html + '</body></html>'],
      ['/' + moduleName, library]
    ])
    if (lang !== 'html') files.set('/example.js', await entry(lang, snippets[lang], moduleName))
    // Only the requested distribution module and the compiled client exist in this origin.
    await page.route('**/*', (route) => {
      const { origin, pathname } = new URL(route.request().url())
      if (origin !== 'https://grow.test' || !files.has(pathname)) return route.abort()
      return route.fulfill({
        body: files.get(pathname),
        contentType: pathname === '/' ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8'
      })
    })
    await page.addInitScript(record)
    await page.goto('https://grow.test/')
    assert.deepEqual(errors, [])
    return { page, errors }
  }
}
