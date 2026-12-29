// Use the public catalog's generator, then compile and run the copied files
// in separate documents. The test fixture never installs framework deps in grow-ui.
import { cp, mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { parse, compileScript } from 'vue/compiler-sfc'
import { compile } from 'svelte/compiler'
import { chromium, firefox, webkit } from 'playwright'
import { serve } from '../../scripts/serve.mjs'

const libraries = { chromium, firefox, webkit }
const home = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(home, '../..')
const temp = await mkdtemp(join(tmpdir(), 'grow-samples-'))
const site = await serve({ dir: join(root, 'public') })
const app = await serve({ dir: join(temp, 'web') })
const engines = (process.env.GROW_BROWSERS || 'chromium').split(',')
const typed = process.argv.includes('--tsx')
const frameworks = typed ? ['tsx'] : ['react', 'vue', 'svelte', 'angular']
const component = (id) =>
  'Grow' +
  id
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join('') +
  'Example'
const run = (bin, args) => execFileSync(bin, args, { cwd: temp, stdio: 'inherit' })
const launch = (key) =>
  libraries[key].launch(key === 'chromium' ? { channel: process.env.GROW_BROWSER_CHANNEL } : {})

async function capture() {
  const browser = await launch(engines[0])
  try {
    const page = await browser.newPage()
    await page.goto(site.url + 'grow-ui/#components')
    await page.locator('[data-filters]').waitFor()
    return await page.evaluate(async (typed) => {
      const { entries, sampleHTML, hydrate } = await import('./catalog.js')
      await hydrate(entries)
      const { sourceFor, languages } = await import('./guide-code.js')
      const formats = typed ? [['tsx', 'React', 'tsx']] : languages
      return entries.map((item) => {
        const html = sampleHTML(item)
        return [item.id, formats.map(([lang, , ext]) => [lang, ext, sourceFor(html, item.id, lang)])]
      })
    }, typed)
  } finally {
    await browser.close()
  }
}
const vueOptions = { isCustomElement: (name) => name.startsWith('grow-') }
async function transform(lang, source, file) {
  if (lang === 'vue') {
    const { descriptor, errors } = parse(source, { filename: file, templateParseOptions: vueOptions })
    assert.deepEqual(errors, [], file)
    return compileScript(descriptor, {
      id: file,
      inlineTemplate: true,
      templateOptions: { compilerOptions: vueOptions }
    }).content
  }
  if (lang === 'svelte') return compile(source, { filename: file, generate: 'client' }).js.code
  return source
}
async function prepare(data) {
  const link = async (name) =>
    symlink(join(home, 'node_modules', name), join(temp, 'node_modules', name), 'dir')
  await mkdir(join(temp, 'node_modules'))
  if (typed) {
    for (const name of ['@types', 'csstype']) await link(name)
    // A symlink to the checkout resolves React declarations from the wrong parent.
    // Keep exactly the files available to a package consumer in this project.
    const pkg = join(temp, 'node_modules/grow-ui')
    await mkdir(pkg)
    for (const file of ['package.json', 'dist', 'tokens.json'])
      await cp(join(root, file), join(pkg, file), { recursive: true })
  } else {
    for (const name of ['@angular', 'tslib', 'rxjs', 'zone.js']) await link(name)
    await symlink(root, join(temp, 'node_modules/grow-ui'), 'dir')
  }
  const web = join(temp, 'web')
  for (const d of typed ? ['tsx', 'web'] : [...frameworks, 'angular-src', 'swift', 'kotlin', 'web'])
    await mkdir(join(temp, d))
  const entries = {}
  const native = { kotlin: [], swift: [] }
  for (const [id, sources] of data) {
    for (const [lang, ext, code] of sources) {
      if (lang === 'html') continue
      assert.ok(code.length > 20)
      if (typed) {
        assert.match(code, /import type \{[^}]*\} from 'grow-ui\/react-types'/, id)
        assert.doesNotMatch(code, /\bany\b|@ts-(?:ignore|nocheck|expect-error)/, id)
      }
      const file = component(id) + '.' + ext
      if (native[lang]) {
        const path = join(temp, lang, file)
        await writeFile(path, code)
        native[lang].push(path)
        continue
      }
      if (lang === 'angular') {
        await writeFile(join(temp, 'angular-src', file), code)
      } else {
        const converted = await transform(lang, code, file)
        await writeFile(
          join(temp, lang, id + (typed ? '.tsx' : lang === 'react' ? '.jsx' : '.js')),
          converted
        )
      }
      const mount = {
        react: `import React from 'react';import {createRoot} from 'react-dom/client';import Entry from './${id}.${ext}';createRoot(document.querySelector('main')).render(React.createElement(React.StrictMode,null,React.createElement(Entry)))`,
        svelte: `import {mount} from 'svelte';import Entry from './${id}.js';mount(Entry,{target:document.querySelector('main')})`,
        vue: `import {createApp} from 'vue';import Entry from './${id}.js';createApp(Entry).mount('main')`,
        angular: `import 'zone.js';import '@angular/compiler';import {bootstrapApplication} from '@angular/platform-browser';import {${component(id)}} from './${component(id)}.js';await bootstrapApplication(${component(id)})`
      }
      const name = lang + '-' + id
      entries[name] = join(temp, lang, 'mount-' + id + '.js')
      await writeFile(entries[name], mount[typed ? 'react' : lang])
      const host = lang === 'angular' ? 'example-' + id : 'main'
      await writeFile(
        join(web, name + '.html'),
        `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><body><${host}></${host}><script type="module" src="./${name}.js"></script></body></html>`
      )
    }
  }
  if (typed) {
    const { checkTypes } = await import('./react-checks.mjs')
    await checkTypes(home, temp)
  } else {
    if (process.env.GROW_IOS === '1') {
      const sdk = execFileSync('xcrun', ['--sdk', 'iphoneos', '--show-sdk-path'], { encoding: 'utf8' }).trim()
      run('xcrun', [
        '--sdk',
        'iphoneos',
        'swiftc',
        '-typecheck',
        '-swift-version',
        '6',
        '-warnings-as-errors',
        '-target',
        'arm64-apple-ios15.0',
        '-sdk',
        sdk,
        '-whole-module-optimization',
        ...native.swift
      ])
      console.log(native.swift.length, 'SwiftUI examples type-checked')
    }
    if (process.env.ANDROID_JAR) {
      run(process.env.KOTLINC || 'kotlinc', [
        '-cp',
        process.env.ANDROID_JAR,
        '-d',
        'examples.jar',
        ...native.kotlin
      ])
      console.log(native.kotlin.length, 'Kotlin examples compiled')
    }
    await writeFile(
      join(temp, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          useDefineForClassFields: false,
          experimentalDecorators: true,
          strict: true,
          skipLibCheck: true,
          outDir: 'angular'
        },
        include: ['angular-src/*.ts'],
        angularCompilerOptions: { strictTemplates: true }
      })
    )
    run(join(home, 'node_modules/.bin/ngc'), ['-p', 'tsconfig.json'])
  }
  const { metafile } = await build({
    metafile: typed,

    entryPoints: entries,
    bundle: true,
    splitting: true,
    format: 'esm',
    jsx: 'automatic',
    minify: true,
    target: 'es2022',
    outdir: web,
    nodePaths: [join(home, 'node_modules')],
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
    }
  })
  if (typed) {
    const modules = Object.keys(metafile.inputs)
    assert.ok(
      !modules.some((file) => /grow-ui\/(?:dist\/)?(?:esm\/)?(?:react-types|all)\./.test(file)),
      'Type imports must erase'
    )
  }
  console.log('Compiled', Object.keys(entries).length, 'framework examples')
}
async function check(page, lang, id) {
  await page.goto(app.url + lang + '-' + id + '.html')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('*')].some((el) => el.localName.startsWith('grow-'))
  )
  const info = await page.evaluate(() => {
    const tags = [...document.querySelectorAll('*')].filter((el) => el.localName.startsWith('grow-'))
    return [
      tags.filter((el) => !el.matches(':defined')).map((el) => el.localName),
      tags.some((el) => el.clientHeight || el.getBoundingClientRect().height)
    ]
  })
  assert.deepEqual(info, [[], true])
  if (id === 'button') {
    await page.getByRole('button', { name: '关注', exact: true }).click()
    await page.getByRole('button', { name: '已关注', exact: true }).waitFor()
  } else if (id === 'cascader') {
    const field = page.locator('grow-cascader')
    await field.locator('[part=trigger]').click()
    for (const name of ['浙江省', '杭州市', '滨江区']) await field.getByText(name, { exact: true }).click()
    await page.waitForFunction(() => document.querySelector('output')?.textContent.includes('滨江区'))
  } else if (id === 'select') {
    assert.deepEqual(await page.locator('grow-select').evaluate((el) => el.values), ['jazz'])
  } else if (id === 'date-picker') {
    const field = page.locator('grow-date-picker').first()
    await field.locator('[part=control]').click()
    await field.locator('grow-calendar').waitFor()
    await page.keyboard.press('Escape')
  } else if (id === 'number') {
    // The generated code must retain a real effect name, timer cleanup,
    // and the same data bindings as the live demo in every framework.
    const number = page.locator('grow-number')
    await page.locator('[data-number-next]').click()
    assert.deepEqual(await number.evaluate((el) => [el.effect, el.digits, el.value]), ['roll', 2, 12480.5])
    await page.locator('[data-update]').click()
    assert.equal(await number.evaluate((el) => el.value), 15080.5)
    await page.locator('[data-reset]').click()
    assert.equal(await number.evaluate((el) => el.value), 12480.5)
  } else if (id === 'stepper') {
    const input = page.locator('grow-stepper input')
    const before = Number(await input.inputValue())
    await input.press('ArrowUp')
    assert.equal(Number(await input.inputValue()), before + 1)
  } else if (id === 'table') {
    assert.ok(await page.locator('grow-table').evaluate((el) => el.rows.length > 0 && el.columns.length > 0))
  }
}
try {
  const samples = await capture()
  assert.ok(samples.length >= 113, 'Incomplete example catalog')
  await prepare(samples)
  let failures = 0
  for (const key of engines) {
    const browser = await launch(key)
    try {
      for (const lang of frameworks) {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))
        page.setDefaultTimeout(3200)
        let passed = 0
        for (const [id] of samples) {
          try {
            await check(page, lang, id)
            assert.deepEqual(errors, [])
            passed++
          } catch (error) {
            failures++
            console.error(key, lang, id, error.message.slice(0, 300), errors.slice(0, 2))
            if (failures > 10) throw Error('Too many failures')
          } finally {
            errors.length = 0
          }
        }
        console.log(key, lang, passed + '/' + samples.length)
        await page.close()
      }
    } finally {
      await browser.close()
    }
  }
  assert.equal(failures, 0)
} finally {
  site.close()
  app.close()
  await rm(temp, { recursive: true, force: true })
}
