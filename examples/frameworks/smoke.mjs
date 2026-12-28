import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { chromium, firefox, webkit } from 'playwright'
import { parse, compileScript } from 'vue/compiler-sfc'
import { compile } from 'svelte/compiler'

// Test exactly the published snippets, with the real standalone bundle as a sibling module.
const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')
const guide = await read('../../docs/platforms.md')
const library = await read('../../dist/grow-ui.js')
const examples = Object.fromEntries(
  [...guide.matchAll(/```(html|jsx|vue|svelte)\n([\s\S]*?)\n```/g)]
    .filter(([, , text]) => text.includes("import './grow-ui.js'"))
    .map(([, lang, text]) => [lang, text])
)

const mounts = {
  jsx: "import { createRoot } from 'react-dom/client'; createRoot(root).render(<Example />)",
  vue: "import { createApp } from 'vue'; createApp(Example).mount(root)",
  svelte: "import { mount } from 'svelte'; mount(Example, { target: root })"
}

function component(lang) {
  const source = examples[lang]
  if (lang === 'vue') {
    const compilerOptions = { isCustomElement: (tag) => tag.startsWith('grow-') }
    const { descriptor, errors } = parse(source, {
      filename: 'Alerts.vue',
      templateParseOptions: compilerOptions
    })
    assert.deepEqual(errors, [])
    return compileScript(descriptor, {
      id: 'alerts',
      inlineTemplate: true,
      templateOptions: { compilerOptions }
    }).content
  }
  if (lang === 'svelte') {
    const { js, warnings } = compile(source, { filename: 'Alerts.svelte', generate: 'client' })
    assert.deepEqual(warnings, [])
    return js.code
  }
  return source
}

async function entry(lang) {
  const contents = component(lang)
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
    external: ['./grow-ui.js'],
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

for (const [lang, title] of Object.entries({
  html: 'HTML',
  jsx: 'React DOM 19',
  vue: 'Vue 3',
  svelte: 'Svelte 5'
})) {
  test(`${title} · 开关、恢复默认、键盘和事件计数`, async (t) => {
    assert.ok(examples[lang], `Missing ${lang} snippet in docs/platforms.md`)
    const page = await browser.newPage()
    t.after(() => page.close())
    page.setDefaultTimeout(5_000)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) errors.push(message.text())
    })

    const template =
      lang === 'html'
        ? examples.html
        : '<div id="app"></div><script type="module" src="./example.js"></script>'
    const files = new Map([
      ['/', '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><body>' + template + '</body></html>'],
      ['/grow-ui.js', library]
    ])
    if (lang !== 'html') files.set('/example.js', await entry(lang))
    await page.route('**/*', (route) => {
      const { origin, pathname } = new URL(route.request().url())
      if (origin !== 'https://grow.test' || !files.has(pathname)) return route.abort()
      return route.fulfill({
        body: files.get(pathname),
        contentType: pathname === '/' ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8'
      })
    })
    await page.addInitScript(() => {
      window.switchEvents = []
      window.resetClicks = 0
      document.addEventListener('click', (event) => {
        if (event.target.localName === 'grow-button') window.resetClicks++
      })
      for (const type of ['input', 'change']) {
        document.addEventListener(type, (event) => {
          if (event.target.localName === 'grow-switch') {
            window.switchEvents.push([type, event.target.checked, event.composed])
          }
        })
      }
    })
    await page.goto('https://grow.test/')
    assert.deepEqual(errors, [])
    const alerts = page.getByRole('switch', { name: '消息提醒' })
    const reset = page.getByRole('button', { name: '恢复默认' })
    async function check(enabled, action = 'initial') {
      await page.getByText(enabled ? '已开启' : '已关闭', { exact: true }).waitFor()
      assert.equal(await alerts.isChecked(), enabled)
      assert.equal(await page.locator('grow-switch').evaluate((el) => el.checked), enabled)
      const [events, clicks] = await page.evaluate(() => {
        const count = window.resetClicks
        window.resetClicks = 0
        return [window.switchEvents.splice(0), count]
      })
      assert.deepEqual(
        events,
        action === 'switch'
          ? [
              ['input', enabled, true],
              ['change', enabled, true]
            ]
          : []
      )
      assert.equal(clicks, action === 'reset' ? 1 : 0)
      assert.deepEqual(errors, [])
    }
    await check(true)
    await alerts.click()
    await check(false, 'switch')
    await reset.click()
    await check(true, 'reset')
    await alerts.press('Space')
    await check(false, 'switch')
    await reset.press('Enter')
    await check(true, 'reset')
    await alerts.press('Space')
    await check(false, 'switch')
    await reset.press('Space')
    await check(true, 'reset')
  })
}
