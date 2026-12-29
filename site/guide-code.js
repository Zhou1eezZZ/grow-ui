import { sampleCode, standaloneHTML } from './snippets.js'
import { icon, esc } from './catalog.js'

export const languages = [
  ['react', 'React', 'jsx', 'React 19 · JSX', '在客户端导入组件，事件通过 DOM 传递。'],
  ['vue', 'Vue', 'vue', 'Vue 3 · 单文件组件', '在模板编译选项中将 grow- 前缀标为自定义元素。'],
  ['svelte', 'Svelte', 'svelte', 'Svelte 5', '在浏览器端注册标签，挂载时连接交互。'],
  ['angular', 'Angular', 'ts', 'Angular · Standalone', '示例已声明自定义元素，适用于浏览器端应用。'],
  ['html', 'HTML', 'html', 'HTML · ES 模块', '保存成 HTML，联网加载官网托管的分组模块。'],
  ['swift', 'Swift', 'swift', 'SwiftUI · WKWebView', '在 SwiftUI 内嵌同一套 Web 组件，需要网络连接。'],
  [
    'kotlin',
    'Kotlin',
    'kt',
    'Android · WebView',
    '在 Android 页面中嵌入组件，需要联网权限和支持 Web Components 的 WebView。'
  ]
]
const typedReact = ['tsx', 'TSX', 'tsx', 'React 19 · TSX', '示例已引入随包声明，项目需安装 @types/react 19。']
const option = (key) => (key === 'tsx' ? typedReact : languages.find(([id]) => key === id))
const platform = (key) => (key === 'tsx' ? 'react' : key)
const componentName = (id) =>
  'Grow' +
  id
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join('') +
  'Example'

function kotlinExample(html, id) {
  // Kotlin raw strings still process dollar signs. Preserve JS templates.
  const page = standaloneHTML(html, id)
    .replaceAll('$', () => "\${'$'}")
    .replaceAll('"""', () => '\${"\\"\\"\\""}')
  const name = componentName(id)
  return `// 在 AndroidManifest.xml 的 application 外添加
// <uses-permission android:name="android.permission.INTERNET" />
// 在 Activity.onCreate 中调用 setContentView(${name}(this))
// 页面销毁时从布局移除 WebView 并调用 destroy()。
import android.content.Context
import android.webkit.WebView

class ${name}(context: Context) : WebView(context) {
    init {
        settings.javaScriptEnabled = true
        settings.allowFileAccess = false
        val base = "https://appassets.androidplatform.net/"
        val page = """
${page
  .split('\n')
  .map((line) => (line ? '            ' + line : ''))
  .join('\n')}
        """.trimIndent()
        loadDataWithBaseURL(base, page, "text/html", null, base)
    }
}`
}
export function sourceFor(html, id, lang) {
  if (lang === 'kotlin') return kotlinExample(html, id)
  return sampleCode(html, id, lang)
}
let preferred = 'react'

export function mountExamples(parent, id, html, signal) {
  const el = parent.querySelector('[data-usage]')
  const query = new URLSearchParams(location.hash.split('?')[1])
  const initial = option(query.get('lang'))?.[0] || preferred
  el.innerHTML = `<grow-segmented data-tech-tabs label="使用示例的技术栈" value="${platform(initial)}">
  ${languages.map(([k, name]) => `<grow-option value="${k}">${name}</grow-option>`).join('')}
 </grow-segmented>
 <grow-stack data-tech-select row spread gap="10">
   <span>技术栈</span>
   <grow-select aria-label="使用示例的技术栈" value="${platform(initial)}">
    ${languages.map(([k, name]) => `<option value="${k}">${name}</option>`).join('')}
   </grow-select>
 </grow-stack>
 <grow-stack row spread wrap gap="10" data-tech-details>
  <grow-segmented data-react-format label="React 代码格式" value="jsx" hidden>
    <grow-option value="jsx">JSX</grow-option>
    <grow-option value="tsx">TSX</grow-option>
  </grow-segmented>
  <span data-tech-about></span>
  <grow-button variant="link" href="#snippets">接入说明 ${icon('arrow', 14)}</grow-button>
 </grow-stack>
 <grow-code data-example-code></grow-code>
 <grow-stack row spread gap="10" wrap data-file>
  <code data-filename></code>
  <grow-stack row wrap gap="10">
    <grow-button size="sm" variant="ghost" data-open-demo href="#demo/${id}" target="_blank">独立预览 ${icon('diagonal', 14)}</grow-button>
    <grow-button size="sm" variant="secondary" download data-snippet-download>${icon('download', 16, 'animated')} 下载示例</grow-button>
  </grow-stack>
 </grow-stack>`
  const tabs = el.querySelector('[data-tech-tabs]')
  const select = el.querySelector('grow-select')
  const format = el.querySelector('[data-react-format]')
  const view = el.querySelector('[data-example-code]')
  const download = el.querySelector('[data-snippet-download]')
  const cache = new Map()
  let url
  const revoke = () => {
    if (url) URL.revokeObjectURL(url)
  }
  function choose(key, update = false) {
    const [, name, ext, label, hint] = option(key)
    if (!cache.has(key)) cache.set(key, sourceFor(html, id, key))
    const source = cache.get(key)
    const lang = platform(key)
    if (tabs.value !== lang) tabs.value = lang
    if (select.value !== lang) select.value = lang
    format.hidden = lang !== 'react'
    if (!format.hidden) format.value = key === 'tsx' ? 'tsx' : 'jsx'
    el.dataset.currentLang = key
    el.querySelector('[data-tech-about]').innerHTML = `<b>${esc(label)}</b> ${esc(hint)}`
    view.setAttribute('language', name)
    view.code = source
    const file = (key === 'html' ? 'grow-' + id : componentName(id)) + '.' + ext
    revoke()
    url = URL.createObjectURL(
      new Blob([source + '\n'], {
        type: key === 'html' ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8'
      })
    )
    download.setAttribute('href', url)
    download.setAttribute('download', file)
    el.querySelector('[data-filename]').textContent = file
    const body = view.shadowRoot?.querySelector('pre')
    if (body) body.scrollTop = body.scrollLeft = 0
    if (update) {
      preferred = key
      const hash = location.hash.split('?')[0]
      query.set('lang', key)
      window.history.replaceState(window.history.state, '', hash + '?' + query)
    }
  }
  const changePlatform = (e) => {
    const lang = e.currentTarget.value
    choose(lang === 'react' && format.value === 'tsx' ? 'tsx' : lang, true)
  }
  tabs.addEventListener('change', changePlatform)
  select.addEventListener('change', changePlatform)
  format.addEventListener('change', () => choose(format.value === 'tsx' ? 'tsx' : 'react', true))
  choose(initial)
  signal.addEventListener('abort', revoke, { once: true })
}
