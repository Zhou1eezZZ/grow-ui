// Production package boundary. Framework tools are dev dependencies here only.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build, transform } from 'esbuild'
import { compile } from 'svelte/compiler'
import { chromium, firefox, webkit } from 'playwright'
import { serve } from '../../scripts/serve.mjs'

const home = fileURLToPath(new URL('.', import.meta.url))
const root = await realpath(await mkdtemp(join(tmpdir(), 'grow-consumer-')))
const output = join(root, 'web')
const write = (file, source) => writeFile(join(root, file), source)
const places = [
  {
    label: '浙江',
    value: 'zj',
    children: [
      { label: '杭州', value: 'hz' },
      { label: '宁波', value: 'nb' }
    ]
  }
]
const data = JSON.stringify(places)
const register = `await Promise.all([
  import('grow-ui/register/switch'),
  import('grow-ui/register/cascader'),
  import('grow-ui/register/menu')
])`
const input = `
<grow-switch name="news" value="yes" [checked]="enabled" (change)="enabled=$event.target.checked">订阅</grow-switch>
<grow-cascader name="city" label="地区" [options]="places" [path]="path" (grow-open)="events=events+'打开'"
  (change)="path=$event.detail.path"></grow-cascader>
<grow-menu label="操作" [options]="actions" (select)="events=events+$event.detail.value"></grow-menu>
<button type="button" (click)="restore()">恢复地区</button>
<button type="reset">重置</button>
<output>{{enabled}}|{{path.join('/')}}|{{events}}</output>`
const angular = `import 'zone.js'
import '@angular/compiler'
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'
class Demo {
 enabled=true
 path=['zj','hz']
 places=${data}
 actions=['收藏']
 events=''
 restore(){ this.enabled=true; this.path=['zj','hz'] }
}
Component({selector:'consumer-app',standalone:true,schemas:[CUSTOM_ELEMENTS_SCHEMA],
  template:${JSON.stringify('<form (reset)="$event.preventDefault();restore();events=\'\'">' + input + '</form>')}
})(Demo)
await bootstrapApplication(Demo)
window.late=!customElements.get('grow-switch')
${register}`

const vue = `import {createApp,h,ref} from 'vue'
const places=${data}
const actions=['收藏']
createApp({setup(){
 const enabled=ref(true),path=ref(['zj','hz']),events=ref('')
 function restore(){enabled.value=true;path.value=['zj','hz']}
 return ()=>h('form',{onReset(e){e.preventDefault();restore();events.value=''}},[
  h('grow-switch',{name:'news',value:'yes','.checked':enabled.value,onChange:e=>enabled.value=e.currentTarget.checked},'订阅'),
  h('grow-cascader',{name:'city',label:'地区','.options':places,'.path':path.value,
   onGrowOpen:()=>events.value+='打开',onChange:e=>path.value=e.detail.path}),
  h('grow-menu',{label:'操作','.options':actions,onSelect:e=>events.value+=e.detail.value}),
  h('button',{type:'button',onClick:restore},'恢复地区'),
  h('button',{type:'reset'},'重置'),
  h('output',enabled.value+'|'+path.value.join('/')+'|'+events.value)
 ])
}}).mount('main')
window.late=!customElements.get('grow-switch')
${register}`

const svelte = `<script>
 import 'grow-ui/register/switch'
 import 'grow-ui/register/cascader'
 import 'grow-ui/register/menu'
 const places=${data}
 const actions=['收藏']
 let enabled=$state(true)
 let path=$state(['zj','hz'])
 let events=$state('')
 function restore(){enabled=true;path=['zj','hz']}
</script>
<form onreset={e=>{e.preventDefault();restore();events=''}}>
 <grow-switch name="news" value="yes" checked={enabled} onchange={e=>enabled=e.currentTarget.checked}>订阅</grow-switch>
 <grow-cascader name="city" label="地区" options={places} {path}
 ongrow-open={()=>events+='打开'} onchange={e=>path=e.detail.path}></grow-cascader>
 <grow-menu label="操作" options={actions} onselect={e=>events+=e.detail.value}></grow-menu>
 <button type="button" onclick={restore}>恢复地区</button>
 <button type="reset">重置</button>
 <output>{String(enabled)+'|'+path.join('/')+'|'+events}</output>
</form>`

// Pre-upgrade writes can happen while a route chunk or lazy entry loads.
// Deliberately write the range value before the bounds. Native reset must
// still restore the original attributes, not the latest parent properties.
const native = `
const form=document.querySelector('form')
const [input,toggle,check,slider,select,segmented,button]=form.children
input.name='email'
input.type='email'
input.required=true
input.value='user@example.org'
toggle.name='news'
toggle.checked=true
check.checked=false
slider.valueAsNumber=150
slider.max='200'
slider.step='5'
select.name='tags'
select.options=['red','blue']
select.multiple=true
select.values=['red','blue']
segmented.children[0].value='a'
segmented.children[1].value='b'
segmented.value='b'
button.loading=true
await Promise.all([
  import('grow-ui/register/input'),import('grow-ui/register/checkbox'),
  import('grow-ui/register/slider'),import('grow-ui/register/switch'),
  import('grow-ui/register/select'),import('grow-ui/register/segmented'),
  import('grow-ui/register/button')
])
const fields=await import('grow-ui/fields')
window.ready=fields.GrowSwitch===toggle.constructor`

const markup = `<form>
 <grow-input value="initial@example.org"></grow-input>
 <grow-switch value="yes">订阅</grow-switch>
 <grow-checkbox checked name="terms" value="ok">条款</grow-checkbox>
 <grow-slider name="count" min="0" value="10"></grow-slider>
 <grow-select></grow-select>
 <grow-segmented name="view" value="a"><grow-option>概览</grow-option><grow-option>详情</grow-option></grow-segmented>
 <grow-button>提交</grow-button>
</form>`

async function checkUpgrade(page) {
  await page.waitForFunction(() => window.ready)
  const snapshots = await page.evaluate(() => {
    const form = document.querySelector('form')
    const [input, toggle, check, slider, select, segmented, button] = form.children
    const read = () => new URLSearchParams(new FormData(form)).toString()
    const first = read()
    const busy = button.shadowRoot.querySelector('button').getAttribute('aria-busy')
    input.value = 'later@example.org'
    toggle.checked = false
    check.checked = true
    slider.valueAsNumber = 125
    select.multiple = false
    select.value = 'blue'
    segmented.value = 'a'
    button.loading = false
    const after = read()
    const idle = button.shadowRoot.querySelector('button').hasAttribute('aria-busy')
    form.reset()
    return [first, after, read(), busy, idle]
  })
  assert.deepEqual(snapshots, [
    'email=user%40example.org&news=yes&count=150&tags=red&tags=blue&view=b',
    'email=later%40example.org&terms=ok&count=125&tags=blue&view=a',
    'email=initial%40example.org&terms=ok&count=10&view=a',
    'true',
    false
  ])
}

async function prepare() {
  const { version } = JSON.parse(await readFile(resolve(home, '../../package.json'), 'utf8'))
  await write('package.json', '{"private":true,"type":"module"}')
  const archive = process.env.GROW_TARBALL
    ? resolve(process.env.GROW_TARBALL)
    : resolve(home, '../../public/grow-ui-' + version + '.tgz')
  execFileSync('npm', ['install', '--ignore-scripts', '--offline', '--no-audit', '--no-fund', archive], {
    cwd: root
  })
  for (const pkg of [
    'react',
    'react-dom',
    'scheduler',
    'vue',
    'svelte',
    '@angular',
    'zone.js',
    'rxjs',
    'tslib'
  ]) {
    await symlink(join(home, 'node_modules', pkg), join(root, 'node_modules', pkg), 'dir')
  }
  const jsx = await readFile(join(home, 'HydratedChoices.jsx'), 'utf8')
  await write('order.mjs', (await transform(jsx, { loader: 'jsx', jsx: 'automatic', format: 'esm' })).code)
  await write(
    'ssr.mjs',
    `import {createElement, StrictMode} from 'react'
 import {renderToString} from 'react-dom/server'
 import App from './order.mjs'
 export default renderToString(createElement(StrictMode,null,createElement(App)))`
  )
  const html = (await import(pathToFileURL(join(root, 'ssr.mjs')))).default
  assert.match(html, /<grow-cascader /)
  await write(
    'react.js',
    `import {createElement, StrictMode} from 'react'
 import {hydrateRoot} from 'react-dom/client'
 import App from './order.mjs'
 window.initial=document.querySelector('grow-cascader')
 hydrateRoot(document.querySelector('main'),createElement(StrictMode,null,createElement(App)),{onRecoverableError:e=>{throw e}})`
  )
  await write('vue.js', vue)
  await write('angular.js', angular)
  await write('component.js', compile(svelte, { filename: 'Form.svelte', generate: 'client' }).js.code)
  await write(
    'svelte.js',
    `import {mount} from 'svelte'
 import App from './component.js'
 mount(App,{target:document.querySelector('main')})`
  )
  await write('native.js', native)
  const frameworks = ['react', 'vue', 'svelte', 'angular', 'native']
  await build({
    absWorkingDir: root,
    entryPoints: frameworks.map((k) => k + '.js'),
    outdir: output,
    target: 'es2022',
    bundle: true,
    format: 'esm',
    splitting: true,
    minify: true,
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
    }
  })
  // Production React omits hydration mismatch diagnostics. Check both builds.
  await build({
    absWorkingDir: root,
    entryPoints: ['react.js'],
    outfile: join(output, 'react-dev.js'),
    target: 'es2022',
    bundle: true,
    format: 'esm',
    define: { 'process.env.NODE_ENV': '"development"' }
  })
  frameworks.push('react-dev')
  for (const name of frameworks) {
    await write(
      'web/' + name + '.html',
      `<!doctype html><html lang="zh"><meta charset="utf-8"><link rel="icon" href="data:,"><body>
   <main>${name.startsWith('react') ? html : name === 'native' ? markup : name === 'angular' ? '<consumer-app></consumer-app>' : ''}</main>
   <script type="module" src="./${name}.js"></script></body></html>`
    )
  }
  return frameworks
}

async function exercise(page, url, name) {
  await page.goto(url + name + '.html')
  if (name === 'native') return checkUpgrade(page)
  await page.waitForFunction(() => document.querySelector('grow-cascader')?.options?.length === 1)
  if (name.startsWith('react'))
    assert.ok(await page.evaluate(() => window.initial === document.querySelector('grow-cascader')))
  if (name === 'angular' || name === 'vue') assert.ok(await page.evaluate(() => window.late))
  async function check(enabled, city, events) {
    const expected = enabled ? 'true' : 'false'
    const rendered = expected + '|zj/' + city + '|' + events
    await page.waitForFunction(
      (text) => document.querySelector('output')?.textContent.trim() === text,
      rendered
    )
    const state = await page.evaluate(() => {
      const toggle = document.querySelector('grow-switch')
      const area = document.querySelector('grow-cascader')
      return [
        toggle.checked,
        toggle.shadowRoot.querySelector('input').checked,
        area.labels,
        [...new FormData(document.querySelector('form'))]
      ]
    })
    assert.deepEqual(state, [
      enabled,
      enabled,
      ['浙江', city === 'hz' ? '杭州' : '宁波'],
      [...(enabled ? [['news', 'yes']] : []), ['city', city]]
    ])
  }
  await check(true, 'hz', '')
  await page.locator('grow-switch').click()
  const field = page.locator('grow-cascader')
  await field.locator('[part=trigger]').click()
  await field.getByText('宁波', { exact: true }).click()
  const menu = page.locator('grow-menu')
  await menu.locator('[part=trigger]').click()
  await menu.getByText('收藏', { exact: true }).click()
  await check(false, 'nb', '打开收藏')
  await page.getByRole('button', { name: '恢复地区' }).click()
  await check(true, 'hz', '打开收藏')
  await page.locator('grow-switch').click()
  await page.getByRole('button', { name: '重置' }).click()
  await check(true, 'hz', '')
}

try {
  const apps = await prepare()
  const server = await serve({ dir: output })
  const failures = []
  try {
    for (const name of (process.env.GROW_BROWSERS || 'chromium').split(',')) {
      const browser = await { chromium, firefox, webkit }[name].launch(
        name === 'chromium' ? { channel: process.env.GROW_BROWSER_CHANNEL } : {}
      )
      try {
        for (const app of apps) {
          const page = await browser.newPage()
          const errors = []
          page.on('console', (msg) => {
            if (msg.type() === 'error') errors.push(msg.text().slice(-512))
          })
          page.on('pageerror', (e) => errors.push(e.message))
          page.on('response', (r) => {
            if (r.status() >= 400) errors.push(r.url())
          })
          page.setDefaultTimeout(5000)
          try {
            await exercise(page, server.url, app)
            assert.deepEqual(errors, [])
            console.log(name, app, 'passed')
          } catch (error) {
            const output = await page.locator('output').allTextContents()
            console.error(name, app, error.message.slice(0, 360), errors, output)
            failures.push(name + '/' + app)
          } finally {
            await page.close()
          }
        }
      } finally {
        await browser.close()
      }
    }
  } finally {
    server.close()
  }
  assert.deepEqual(failures, [])
} finally {
  await rm(root, { recursive: true, force: true })
}
