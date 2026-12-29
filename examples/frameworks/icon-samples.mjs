// Exercise the actual code panel, then build an isolated consumer without grow-ui.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { chromium, webkit, firefox } from 'playwright'
import { compile } from 'svelte/compiler'
import { compileScript, parse } from 'vue/compiler-sfc'
import { serve } from '../../scripts/serve.mjs'

const home = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(home, '../..')
const deps = join(home, 'node_modules')
const temp = await mkdtemp(join(tmpdir(), 'grow-icon-samples-'))
const web = join(temp, 'web')
const site = await serve({ dir: join(root, 'public') })
const app = await serve({ dir: web })
const engines = (process.env.GROW_BROWSERS || 'chromium').split(',')
const launch = (name) =>
  ({ chromium, webkit, firefox })[name].launch(
    name === 'chromium' ? { channel: process.env.GROW_BROWSER_CHANNEL } : {}
  )
const variants = ['default', 'custom']

async function capture() {
  const browser = await launch(engines[0])
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1040 } })
    page.setDefaultTimeout(8000)
    await page.goto(site.url + 'grow-ui/#icons/planet')
    await page.locator('#iconCode').waitFor()
    assert.equal(await page.locator('#iconLabel').textContent(), 'planet')
    const samples = {}
    for (const variant of variants) {
      if (variant === 'custom') {
        await page.locator('#iconStroke').getByRole('slider').press('ArrowRight')
        await page.locator('#iconSize').getByRole('slider').press('ArrowRight')
        await page.locator('#iconCorner').getByRole('radio', { name: '切角' }).click()
      }
      await page.locator('#iconCode').click()
      const source = page.locator('#iconSample')
      await source.waitFor()
      const row = (samples[variant] = {})
      for (const lang of ['React', 'Vue', 'Svelte', 'Angular', 'HTML', 'SVG', 'JS']) {
        await page.locator('#iconLanguage').getByRole('radio', { name: lang, exact: true }).click()
        row[lang] = await source.evaluate((el) => el.code)
      }
      await page.keyboard.press('Escape')
      await source.waitFor({ state: 'hidden' })
    }
    return samples
  } finally {
    await browser.close()
  }
}

function compileVue(source) {
  const options = { isCustomElement: (tag) => tag === 'grow-icon' }
  const { descriptor, errors } = parse(source, { filename: 'Icon.vue', templateParseOptions: options })
  assert.deepEqual(errors, [])
  return compileScript(descriptor, {
    id: 'icon',
    inlineTemplate: true,
    templateOptions: { compilerOptions: options }
  }).content
}

async function compileAngular(source) {
  for (const name of ['@angular', 'tslib', 'rxjs', 'zone.js']) {
    await symlink(join(deps, name), join(temp, 'node_modules', name), 'dir')
  }
  await writeFile(join(temp, 'icon.ts'), source)
  await writeFile(
    join(temp, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        experimentalDecorators: true,
        strict: true,
        skipLibCheck: true
      },
      files: ['icon.ts'],
      angularCompilerOptions: { strictTemplates: true }
    })
  )
  execFileSync(join(deps, '.bin/ngc'), ['-p', 'tsconfig.json'], { cwd: temp, stdio: 'inherit' })
}

async function prepare(samples) {
  const pkg = join(temp, 'node_modules/grow-icons')
  await mkdir(pkg, { recursive: true })
  await mkdir(web)
  // Only package exports and built artifacts exist in this consumer.
  for (const path of ['package.json', 'dist'])
    await cp(join(root, 'icons', path), join(pkg, path), { recursive: true })
  const entries = {}
  const pages = []
  const page = async (name, content, variant = 'default') => {
    pages.push({ name, variant })
    // A deliberate mismatch with the custom export tests local style precedence.
    await writeFile(
      join(web, name + '.html'),
      `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
      <style>:root{--grow-icon-stroke:2.5;--grow-icon-cap:square;--grow-icon-join:miter;--grow-icon-accent:#7799ff;color:#142421}</style>
      <body>${content}</body></html>`
    )
  }
  const mount = async (name, source, variant) => {
    entries[name] = join(temp, name + '.js')
    await writeFile(entries[name], source)
    const host = name === 'angular' ? 'icon-app' : 'main'
    await page(name, `<${host}></${host}><script type="module" src="./${name}.js"></script>`, variant)
  }
  for (const variant of variants) {
    const { React, Vue, HTML, JS, SVG } = samples[variant]
    // Execute the untouched server-side sample in Node and compare its output
    // to the separately exported SVG, including the second stroke and color.
    const server = join(temp, variant + '.mjs')
    await writeFile(server, JS + '\nexport default svg\n')
    assert.equal((await import(pathToFileURL(server))).default, SVG)
    await page('html-' + variant, HTML, variant)
    await writeFile(join(temp, variant + '.jsx'), React)
    await mount(
      'react-' + variant,
      `import { createRoot } from 'react-dom/client'
      import { createElement } from 'react'
      import Icon from './${variant}.jsx'
      createRoot(document.querySelector('main')).render(createElement(Icon))`,
      variant
    )
    await writeFile(join(temp, 'vue-' + variant + '-component.js'), compileVue(Vue))
    await mount(
      'vue-' + variant,
      `import { createApp } from 'vue'
      import Icon from './vue-${variant}-component.js'
      createApp(Icon).mount('main')`,
      variant
    )
  }
  const component = compile(samples.default.Svelte, {
    filename: 'Icon.svelte',
    generate: 'client'
  })
  await writeFile(join(temp, 'svelte-component.js'), component.js.code)
  await mount(
    'svelte',
    `import { mount } from 'svelte'
    import Icon from './svelte-component.js'
    mount(Icon,{target:document.querySelector('main')})`
  )
  await compileAngular(samples.default.Angular)
  await mount(
    'angular',
    `import 'zone.js'
    import '@angular/compiler'
    import { bootstrapApplication } from '@angular/platform-browser'
    import { Icon } from './icon.js'
    await bootstrapApplication(Icon)`
  )
  const { metafile } = await build({
    absWorkingDir: temp,
    entryPoints: entries,
    outdir: web,
    bundle: true,
    splitting: true,
    minify: true,
    metafile: true,
    format: 'esm',
    target: 'es2022',
    jsx: 'automatic',
    nodePaths: [deps],
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
    }
  })
  const prefix = 'node_modules/grow-icons/dist/'
  const inputs = Object.keys(metafile.inputs)
    .filter((path) => path.startsWith(prefix))
    .map((path) => path.slice(prefix.length))
  assert.deepEqual(inputs.sort(), ['element.js', 'motion.js', 'register/planet.js'])
  const motion = Object.entries(metafile.outputs).find(([, out]) => out.entryPoint === prefix + 'motion.js')
  assert.ok(motion, 'Motion must be a separate dynamic import')
  const glyph = await import(pathToFileURL(join(pkg, 'dist/data/planet.js')))
  console.log('Node SVG exports match. grow-icons bundle inputs:', inputs.join(', '))
  return { pages, glyph: glyph.default, motion: basename(motion[0]) }
}

async function verify(browser, consumer, { name, variant }) {
  const page = await browser.newPage({ reducedMotion: 'no-preference' })
  page.setDefaultTimeout(7000)
  const errors = [],
    requests = []
  page.on('request', (req) => requests.push(req.url()))
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url())
  })
  try {
    await page.goto(app.url + name + '.html')
    const icon = page.locator('grow-icon')
    await page.waitForFunction(() =>
      document.querySelector('grow-icon')?.shadowRoot?.querySelector('path')?.getAttribute('d')
    )
    const state = await icon.evaluate((el) => {
      const svg = el.shadowRoot.querySelector('svg')
      const [a, b] = svg.querySelectorAll('path')
      const style = getComputedStyle(a)
      const main = style.stroke,
        accent = getComputedStyle(b).stroke
      document.documentElement.style.setProperty('--grow-icon-accent', '#fc4310')
      return {
        names: customElements.get('grow-icon').names,
        paths: [a, b].map((path) => path.getAttribute('d')),
        accessible:
          el.getAttribute('role') === 'img' &&
          !!el.getAttribute('label') &&
          el.getAttribute('label') === el.getAttribute('aria-label'),
        duotone: main !== accent && style.stroke === main && getComputedStyle(b).stroke !== accent,
        style: [
          parseFloat(style.strokeWidth),
          style.strokeLinecap,
          style.strokeLinejoin,
          parseFloat(getComputedStyle(svg).width)
        ]
      }
    })
    assert.deepEqual(
      state,
      {
        names: ['planet'],
        paths: consumer.glyph.paths,
        accessible: true,
        duotone: true,
        style: variant === 'custom' ? [2, 'butt', 'bevel', 26] : [2.5, 'square', 'miter', 24]
      },
      name
    )
    const update = await icon.evaluate((el) => {
      document.documentElement.style.setProperty('--grow-icon-stroke', '1.25')
      return parseFloat(getComputedStyle(el.shadowRoot.querySelector('path')).strokeWidth)
    })
    assert.equal(update, variant === 'custom' ? 2 : 1.25, name + ' must respect style precedence')
    const chunk = name.startsWith('html-') ? site.url + 'grow-ui/icons/motion.js' : app.url + consumer.motion
    assert.ok(!requests.includes(chunk), name + ' unexpectedly preloaded motion')
    await icon.dispatchEvent('pointerenter')
    await page.waitForFunction(
      () =>
        document.querySelector('grow-icon').shadowRoot.querySelector('svg').getAnimations({ subtree: true })
          .length
    )
    const prior = await icon.evaluateHandle((el) => {
      const list = el.shadowRoot.querySelector('svg').getAnimations({ subtree: true })
      for (const a of list) a.pause()
      el.play()
      return list
    })
    await page.waitForFunction((previous) => {
      const playing = document
        .querySelector('grow-icon')
        .shadowRoot.querySelector('svg')
        .getAnimations({ subtree: true })
      return playing.length && playing.every((animation) => !previous.includes(animation))
    }, prior)
    await prior.dispose()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(
      () =>
        !document.querySelector('grow-icon').shadowRoot.querySelector('svg').getAnimations({ subtree: true })
          .length
    )
    const remaining = await icon.evaluate(async (el) => {
      el.play()
      await new Promise(requestAnimationFrame)
      return el.shadowRoot.querySelector('svg').getAnimations({ subtree: true }).length
    })
    assert.equal(remaining, 0, name + ' must honor reduced motion after replay')
    assert.equal(requests.filter((url) => url === chunk).length, 1, name + ' should load motion exactly once')
    assert.deepEqual(errors, [], name)
  } finally {
    await page.close()
  }
}

try {
  const consumer = await prepare(await capture())
  for (const engine of engines) {
    const browser = await launch(engine)
    try {
      for (const item of consumer.pages) {
        await verify(browser, consumer, item)
        console.log(engine, item.name, 'ok')
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  site.close()
  app.close()
  await rm(temp, { recursive: true, force: true })
}
