import { icon, link, entries, esc } from './catalog.js'
import { connectBlockDesign } from './block-design.js'
import { blockFile } from './block-file.js'
import { notify } from './grow-ui.js'

const style = document.createElement('link')
style.rel = 'stylesheet'
style.href = new URL('./blocks.css', import.meta.url).href
const ready = new Promise((resolve, reject) => {
  style.onload = resolve
  style.onerror = () => reject(Error('Grow Blocks CSS'))
})
document.head.append(style)
const registry = fetch('./blocks.json').then((r) => r.json())

const content = {
  assistant: ['周末旅行助手', '先问周末去哪儿，在回复中点停止再重试。', 'reply', 'blocks-dialogue'],
  booking: [
    '预约时段与人数',
    '调整日期和人数，在名额发生变化时重新选择。',
    'availability · save · cancel',
    'blocks-dialogue'
  ],
  cart: [
    '搜索、选中与合计',
    '只搜索「海岸」。勾选结果后点核对清单，检查未显示的作品。',
    'onReview',
    'blocks-guide'
  ],
  checkout: ['订单核对与提交', '领券后试一次库存变化，检查修改后的合计。', 'submit', 'checkout'],
  profile: [
    '资料编辑与隐私',
    '修改头像或可见范围，尝试取消编辑和失败后重试。',
    'saveProfile',
    'blocks-account'
  ],
  member: [
    '会员权益与订阅',
    '切换年付和月付，对比到期时间和价格。',
    'subscribe · cancelSubscription',
    'blocks-account'
  ],
  login: [
    '验证码登录',
    '填入示例手机号，先试一次错误的验证码，再用页面显示的验证码登录。',
    'sendCode · verifyCode',
    'blocks-account'
  ],
  comments: [
    '回复与互动',
    '回复一条评论，模拟发送失败后原地重试。',
    'publish · toggleLike · retract',
    'blocks-account'
  ],
  publish: [
    '预览与发布',
    '填入示例照片，调整内容。试着取消上传或只重试失败的一张。',
    'upload · publish',
    'blocks-account'
  ]
}

const image = (name) => `<img alt="" src="./assets/${name}.webp" loading="lazy">`
const bars = () => '<span data-blines><i></i><i></i></span>'
// Each miniature is a small, decorative example. No hidden instance of the
// actual app, listeners, editable state, or optional component scripts.
function miniature(id) {
  switch (id) {
    case 'assistant':
      return `<grow-stack gap="9" data-messages>
      <span>周末去哪儿？</span>
      <grow-stack gap="8" row>${icon('spark', 21)}<span>去海边看日出吧<i></i></span></grow-stack></grow-stack>`
    case 'booking':
      return `<grow-card data-ticket pad="12"><grow-stack row gap="12">${image('tide')}<grow-stack gap="5"><b>冲浪入门体验</b><small>周六 · 2 人</small></grow-stack></grow-stack>
      <grow-stack row gap="6"><i>09:30</i><i>11:00</i><i>14:30</i></grow-stack></grow-card>`
    case 'login':
      return `<grow-stack gap="13" center data-pin>${icon('sprout', 28, 'duotone')}<grow-stack row gap="5">${['2', '8', '0', '6', '', ''].map((s) => '<i>' + s + '</i>').join('')}</grow-stack></grow-stack>`
    case 'checkout':
      return `<grow-card pad="13" data-receipt>
      <grow-stack row gap="12">${image('pods')}<grow-stack gap="4"><b>云雾 01</b><small>降噪版 · 雾白</small></grow-stack></grow-stack>
      <grow-stack row spread><b>¥749</b><i>确认订单</i></grow-stack></grow-card>`
    case 'cart':
      return `<grow-stack gap="8" data-prints>${['aurora', 'tide'].map((src, i) => `<grow-stack row gap="8">${icon('check', 14)}${image(src)}${bars()}<b>${i ? '¥89' : '¥129'}</b></grow-stack>`).join('')}</grow-stack>`
    case 'member':
      return `<grow-stack gap="22" data-plus><grow-stack row spread><b>Grow Plus</b>${icon('spark', 20, 'duotone')}</grow-stack>
      <grow-stack row spread><small>年度会员</small>${icon('arrow', 17)}</grow-stack></grow-stack>`
    case 'profile':
      return `<grow-card data-person pad="13"><grow-stack row gap="11">${image('aurora')}<grow-stack gap="3"><b>许遥</b><small>关注者可见</small></grow-stack></grow-stack>
      <grow-stack row spread><small>消息通知</small><i></i></grow-stack></grow-card>`
    case 'publish':
      return `<grow-stack row gap="0" data-album>${['tide', 'aurora', 'dune'].map(image).join('')}</grow-stack>`
    case 'comments':
      return `<grow-stack gap="9" data-thread-cover>${['dune', 'tide'].map((src, i) => `<grow-stack row gap="9">${image(src)}${bars()}${i ? icon('heart', 15) : ''}</grow-stack>`).join('')}</grow-stack>`
  }
}

function gallery(items) {
  const topics = ['全部', ...new Set(items.map((item) => item.category))]
  return `<section data-page id="blocks">
  <grow-stack row spread wrap gap="22" data-block-heading>
    <grow-stack gap="11">
      <grow-stack row wrap gap="13"><h1>应用模板</h1><span data-block-label>Grow Blocks</span></grow-stack>
      <p>从一个能操作的页面开始。换配色、试流程，下载后离线运行。</p>
    </grow-stack>
    ${link('blocks-guide', '模板接入指南 ' + icon('arrow', 16))}
  </grow-stack>
  <grow-stack row spread wrap gap="14" data-block-tools>
    <grow-stack row wrap gap="6" role="group" aria-label="模板分类">
      ${topics.map((name, i) => `<grow-button shape="pill" size="sm" data-topic="${name}" aria-pressed="${!i}" variant="${i ? 'ghost' : 'soft'}">${name}</grow-button>`).join('')}
    </grow-stack>
    <div data-query-block><grow-input id="blockSearch" aria-label="搜索模板" placeholder="搜索模板或组件">
      ${icon('search', 17, 'slot="prefix"')}
    </grow-input><grow-button data-clear-block aria-label="清空搜索" shape="circle" size="sm" variant="ghost" hidden>${icon('close', 15)}</grow-button>
    </div>
  </grow-stack>
  <div role="status" data-block-found></div>
  <grow-grid gap="20" data-block-cards>
    ${items
      .map(
        ({ id, title, category, summary }) => `<grow-card data-block-card="${id}" pad="0">
      <grow-stack center aria-hidden="true" inert data-cover="${id}">${miniature(id)}</grow-stack>
      <grow-stack gap="8" data-card-copy>
        <grow-stack row gap="9"><h2>${esc(title)}</h2><grow-badge>${esc(category)}</grow-badge></grow-stack>
        <p>${esc(summary)}</p>
      </grow-stack>
      ${link('blocks/' + id, icon('diagonal', 18), 'data-open-block aria-label="打开' + esc(title) + '模板"')}
    </grow-card>`
      )
      .join('')}
  </grow-grid>
  <grow-card id="noBlocks" hidden><grow-stack center gap="18">
    <b>没有找到相符的模板</b><grow-button variant="secondary" size="sm">查看全部模板</grow-button>
  </grow-stack></grow-card>
  </section>`
}

function connectGallery(root, signal, items) {
  const cards = root.querySelectorAll('[data-block-card]')
  const query = root.querySelector('#blockSearch')
  const clear = root.querySelector('[data-clear-block]')
  const topics = root.querySelectorAll('[data-topic]')
  const empty = root.querySelector('#noBlocks')
  const found = root.querySelector('[data-block-found]')
  let topic = '全部'
  function filter() {
    const q = query.value
      .trim()
      .toLowerCase()
      .replace(/^grow-/, '')
    let count = 0
    cards.forEach((card, i) => {
      const { id, title, category, summary, components } = items[i]
      card.hidden =
        (topic !== '全部' && topic !== category) ||
        ![
          id,
          title,
          category,
          summary,
          ...content[id],
          ...components,
          ...components.map((tag) => entries.find((item) => item.id === tag)?.name)
        ]
          .join(' ')
          .toLowerCase()
          .includes(q)
      if (!card.hidden) count++
    })
    found.textContent = '共 ' + count + ' 个模板'
    empty.hidden = !!count
    clear.hidden = !query.value
    topics.forEach((button) => {
      const active = button.dataset.topic === topic
      button.setAttribute('aria-pressed', String(active))
      button.setAttribute('variant', active ? 'soft' : 'ghost')
    })
  }
  const reset = () => {
    query.value = ''
    filter()
    query.focus()
  }
  query.addEventListener('input', filter, { signal })
  query.addEventListener(
    'keydown',
    (e) => {
      if (!e.isComposing && e.key === 'Escape') reset()
    },
    { signal }
  )
  clear.addEventListener('click', reset, { signal })
  empty.querySelector('grow-button').addEventListener(
    'click',
    () => {
      topic = '全部'
      reset()
    },
    { signal }
  )
  for (const button of topics)
    button.addEventListener(
      'click',
      () => {
        topic = button.dataset.topic
        filter()
      },
      { signal }
    )
  filter()
}

const modeSwitch = `<grow-segmented data-block-mode label="查看方式" value="preview">
  <grow-option value="preview">预览</grow-option>
  <grow-option value="code">完整代码</grow-option>
  <grow-option value="embed">项目接入</grow-option>
</grow-segmented>`

function detail(item) {
  const { id, title, summary, components } = item
  const [, hint, callbacks, guide] = content[id]
  const links = components
    .filter((tag) => !['stack', 'grid', 'card', 'badge', 'button', 'icon', 'option', 'radio'].includes(tag))
    .map((tag) => entries.find((e) => e.id === tag))
    .filter(Boolean)
  return `<section data-page id="blocks" data-block-detail="${id}">
    ${link('blocks', icon('back', 16) + ' 全部模板', 'data-block-back')}
    <grow-stack row spread wrap gap="14" data-block-heading>
      <h1>${esc(title)}</h1>
      <grow-button data-download-block href="./blocks/${id}.html" download="grow-${id}.html">${icon('download', 17, 'animated')}<span>下载<span data-offline>离线</span> HTML</span></grow-button>
    </grow-stack><p data-block-summary>${esc(summary)}</p>
    <grow-stack row spread wrap gap="12" data-block-tools>
      ${modeSwitch}
      <grow-stack row gap="17" data-preview-controls>
        <grow-switch data-use-studio hidden>使用已存方案</grow-switch>
        <grow-switch data-narrow>手机宽度</grow-switch>
        <grow-button variant="ghost" size="sm" data-reset-block>${icon('replay', 16, 'animated')}重置</grow-button>
      </grow-stack>
    </grow-stack>
    <grow-grid gap="24" data-workspace>
      <div data-block-panel>
        <div data-live-block><section data-block="${id}" aria-label="${esc(title)}"></section></div>
        <grow-stack data-block-source gap="12" hidden><p></p><grow-code language="HTML"></grow-code></grow-stack>
      </div>
      <aside aria-label="模板说明" data-block-help>
        <grow-stack gap="22">
          <grow-stack gap="7"><h2>试一试</h2><p>${hint}</p></grow-stack>
          <grow-stack gap="9"><h2>接入自己的服务</h2><p>${id === 'cart' ? '通过回调取得勾选结果。' : '示例使用本地模拟数据。'}</p>
            <code>${callbacks}</code>${link(guide, '查看接入方法 ' + icon('arrow', 14))}</grow-stack>
          <grow-stack gap="10"><h2>用到的组件</h2>
            <grow-stack row gap="7" wrap>${links.map((e) => link('components/' + e.id, esc(e.name), 'data-part-link')).join('')}</grow-stack>
          </grow-stack>
          <grow-stack gap="7" data-block-note>${link('studio', 'Grow Studio ' + icon('arrow', 15))}<p>在 Studio 保存设计后，可在此套用。下载件包含当前配色与示例素材，保留表单的初始状态。</p></grow-stack>
        </grow-stack>
      </aside>
    </grow-grid>
  </section>`
}

function connectDetail(main, signal, block, css) {
  const scope = main.querySelector('[data-block]')
  const sheet = document.createElement('style')
  sheet.textContent = css
  main.querySelector('[data-block-panel]').prepend(sheet)
  const find = (selector) => main.querySelector(selector)
  const live = find('[data-live-block]')
  const controls = find('[data-preview-controls]')
  const pick = find('[data-block-mode]')
  const source = find('[data-block-source]')
  const code = source.querySelector('grow-code')
  const base = new URL('.', import.meta.url).href
  const skin = connectBlockDesign(main, signal, mode)
  let life
  function mount() {
    life?.abort()
    life = new AbortController()
    scope.innerHTML = block.html()
    block.mount(scope, life.signal)
  }
  function mode() {
    const preview = pick.value === 'preview'
    controls.hidden = live.hidden = !preview
    source.hidden = preview
    if (preview) return
    const complete = pick.value === 'code'
    source.querySelector('p').textContent = complete
      ? '复制为 HTML，联网加载组件和示例图片。离线运行请用上方下载按钮。'
      : '将模块、样式和示例素材放进项目，按需引入组件。卸载页面时调用 lifetime.abort()。'
    code.code = complete
      ? blockFile(block, css, { base, ...skin })
      : `<link rel="stylesheet" href="./blocks/${block.id}.css">
${skin.theme ? '<style>\n' + skin.theme + '\n</style>\n' : ''}<section${skin.studio ? ' data-grow-studio' : ''} data-block="${block.id}"></section>

<script type="module">
import 'grow-ui'
${block.imports.map((s) => "import 'grow-ui/" + s + "'").join('\n')}
import template from './blocks/${block.id}.js'

const root = document.querySelector('[data-block="${block.id}"]')
const lifetime = new AbortController()
root.innerHTML = template.html()
template.mount(root, lifetime.signal, {
  // 在这里传入你的业务回调
})
</script>`
  }
  signal.addEventListener('abort', () => life?.abort(), { once: true })
  pick.addEventListener('change', mode, { signal })
  const narrow = find('[data-narrow]')
  narrow.addEventListener('change', () => live.toggleAttribute('data-phone', narrow.checked), { signal })
  find('[data-reset-block]').addEventListener(
    'click',
    () => {
      mount()
      notify('已恢复示例数据')
    },
    { signal }
  )
  mount()
}

export async function blocksView(key, signal) {
  const [items] = await Promise.all([registry, ready])
  const item = items.find((i) => i.id === key)
  if (!item)
    return { title: '应用模板', html: gallery(items), connect: (root) => connectGallery(root, signal, items) }
  const [{ default: block }, css] = await Promise.all([
    import('./blocks/' + item.id + '.js'),
    fetch('./blocks/' + item.id + '.css', { signal }).then((r) => {
      if (!r.ok) throw Error('Block CSS')
      return r.text()
    }),
    ...item.imports.map((group) => import('./' + group + '.js'))
  ])
  return {
    title: block.title + ' · Grow Blocks',
    html: detail(item),
    connect: (main) => connectDetail(main, signal, block, css)
  }
}
