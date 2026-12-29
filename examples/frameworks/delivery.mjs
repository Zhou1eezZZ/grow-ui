// Install the tarball as a consumer. Test production Vite output and actual
// React server rendering / hydration rather than a dev-server import.
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile, readFile, symlink, realpath } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { gzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { chromium, webkit, firefox } from 'playwright'
import { serve } from '../../scripts/serve.mjs'
const root = await realpath(await mkdtemp(join(tmpdir(), 'grow-vite-')))
const { version } = JSON.parse(await readFile('../../package.json', 'utf8'))
const dir = join(root, 'dist')
const base = { configFile: false, root, publicDir: false, logLevel: 'error' }
async function sizes(label, groups, limit) {
  const entry = join(root, 'size.js')
  await writeFile(
    entry,
    groups.map((name) => "import 'grow-ui" + (name === '.' ? '' : '/' + name) + "'").join('\n')
  )
  const built = await build({
    ...base,
    build: {
      write: false,
      target: 'es2022',
      modulePreload: false,
      rolldownOptions: { input: entry, output: { format: 'esm' } }
    }
  })
  const chunks = (built.output || built[0].output).filter((c) => c.type === 'chunk')
  const loaded = new Set()
  function collect(chunk) {
    if (!chunk || loaded.has(chunk)) return
    loaded.add(chunk)
    for (const id of chunk.imports) collect(chunks.find((c) => c.fileName === id))
  }
  chunks.filter((c) => c.isEntry).forEach(collect)
  const size = [...loaded].reduce((n, c) => n + gzipSync(c.code, { level: 9 }).length, 0)
  assert.ok(size > 1200 && size <= limit, label + ' unexpected bytes ' + size)
  assert.ok([...loaded].some((c) => c.code.includes('customElements.define')))
  console.log('Vite', label, size, 'B gzip')
}
try {
  await writeFile(join(root, 'package.json'), '{"private":true,"type":"module"}')
  const file = resolve('../../public/grow-ui-' + version + '.tgz')
  execFileSync('npm', ['install', '--ignore-scripts', '--offline', '--no-audit', '--no-fund', file], {
    cwd: root
  })
  await sizes('button', ['register/button'], 3584)
  await sizes('stepper', ['register/stepper'], 6200)
  await sizes('calendar + forms', ['forms', 'pickers'], 30720)
  await sizes('checkout', ['.', 'commerce', 'forms', 'social', 'choices', 'feedback'], 64512)
  for (const pkg of ['react', 'react-dom', 'scheduler'])
    await symlink(resolve('node_modules', pkg), join(root, 'node_modules', pkg), 'dir')
  await writeFile(
    join(root, 'app.mjs'),
    `import { createElement as h, useState } from 'react'
 import 'grow-ui/register/date-picker'
 import 'grow-ui/register/button'
 import 'grow-ui/register/stepper'
 export function App(){
   const [n,set]=useState(1)
   return h('section',{},h('grow-date-picker',{label:'日期',value:'2028-02-01'}),
     h('grow-stepper',{label:'数量',value:String(n)}),
     h('grow-button',{onClick:()=>set(x=>x+1)},'添加'),
     h('output',{},String(n)))
 }`
  )
  await writeFile(
    join(root, 'server.mjs'),
    `import {createElement} from 'react'
 import {renderToString} from 'react-dom/server'
 import {App} from './app.mjs'
 export default renderToString(createElement(App))`
  )
  const markup = (await import(pathToFileURL(join(root, 'server.mjs')))).default
  assert.match(markup, /<grow-button>添加<\/grow-button>/)
  await writeFile(
    join(root, 'main.js'),
    `import {createElement} from 'react'
 import {hydrateRoot} from 'react-dom/client'
 import {App} from './app.mjs'
 hydrateRoot(document.querySelector('main'),createElement(App),{onRecoverableError:e=>{throw e}})`
  )
  await writeFile(
    join(root, 'index.html'),
    `<!doctype html><html lang="zh"><meta charset="utf-8"><link rel="icon" href="data:,"><main>${markup}</main><script type="module" src="./main.js"></script></html>`
  )
  await build({ ...base, build: { target: 'es2022', outDir: dir } })
  const server = await serve({ dir })
  try {
    for (const name of (process.env.GROW_BROWSERS || 'chromium').split(',')) {
      const browser = await { chromium, webkit, firefox }[name].launch(
        name === 'chromium' ? { channel: process.env.GROW_BROWSER_CHANNEL } : {}
      )
      try {
        const p = await browser.newPage()
        const errors = []
        p.setDefaultTimeout(6000)
        p.on('pageerror', (e) => errors.push(e.message))
        p.on('response', (r) => {
          if (r.status() >= 400) errors.push(r.url())
        })
        p.on('console', (m) => {
          if (m.type() === 'error') errors.push(m.text())
        })
        await p.goto(server.url)
        await p.locator('grow-button button').click()
        await p.waitForFunction(() => document.querySelector('output').textContent === '2')
        assert.equal(await p.locator('grow-stepper').evaluate((el) => el.value), '2')
        await p.locator('grow-date-picker [part=control]').first().click()
        await p.locator('[data-date="2028-02-29"]').click()
        assert.equal(await p.locator('grow-date-picker').evaluate((el) => el.value), '2028-02-29')
        assert.equal(
          await p.evaluate(() =>
            ['grow-file-picker', 'grow-search', 'grow-icon', 'grow-checkbox'].some((n) =>
              customElements.get(n)
            )
          ),
          false
        )
        assert.deepEqual(errors, [])
        console.log(name, 'hydration and single imports passed')
      } finally {
        await browser.close()
      }
    }
  } finally {
    server.close()
  }
} finally {
  await rm(root, { recursive: true, force: true })
}
