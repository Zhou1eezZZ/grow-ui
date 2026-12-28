import { iconNames, notify } from './grow-ui.js'

export const icon = (name, size = 18, more = '') =>
  `<grow-icon name="${name}" size="${size}" ${more}></grow-icon>`
export const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const link = (href, label, attr = '') =>
  `<grow-button variant="link" href="#${href}" ${attr}>${label}</grow-button>`
export const code = (source, language = 'HTML') =>
  `<grow-code language="${language}">${esc(source)}</grow-code>`
const moduleURL = (file) => new URL(file, import.meta.url).href
const pack = moduleURL('./grow-ui.js')
export const entries = [
  [
    'button',
    '按钮',
    'Button',
    '基础',
    '点击时给出轻微下沉感，动作完成后恢复。适合提交、关注与收藏。',
    `<grow-stack row gap="12">
  <grow-button id="follow" aria-pressed="false"><grow-icon name="plus" size="17"></grow-icon>关注</grow-button>
  <grow-button id="like" aria-pressed="false" variant="secondary"><grow-icon name="heart" size="17"></grow-icon>收藏</grow-button>
</grow-stack>`,
    '型态用 variant 选择，尺寸用 size 选择。按下和加载时保留原来的空间。',
    'notes-01/001'
  ],
  [
    'switch',
    '开关',
    'Switch',
    '表单',
    '用于即时生效的偏好。再次拨动时从当前位置折返。',
    `<grow-stack row gap="26">
  <grow-switch aria-label="消息通知" checked></grow-switch>
  <grow-switch aria-label="声音提醒"></grow-switch>
</grow-stack>`,
    '使用 checked 读取当前开关状态。给无文字开关提供 aria-label，在设置页面推荐直接写出可见文字。',
    'notes-20/020'
  ],
  [
    'slider',
    '滑杆',
    'Slider',
    '表单',
    '数值与指针直接同步，松开后停在合法步长上。',
    `<grow-slider label="音量" value="68" min="0" max="100" step="1"></grow-slider>`,
    'input 适合预览，change 适合提交。键盘方向键也能调节。',
    'motion-guide'
  ],
  [
    'segmented',
    '分段选择',
    'Segmented',
    '表单',
    '用同一块滑动的底板，让选择变化有明确的方向。',
    `<grow-segmented label="统计周期" value="week">
  <grow-option value="day">日</grow-option>
  <grow-option value="week">周</grow-option>
  <grow-option value="month">月</grow-option>
</grow-segmented>`,
    '每项使用独立且稳定的 value。方向键切换，Home 与 End 前往首尾。',
    'notes-11/015'
  ],
  [
    'input',
    '输入框',
    'Input',
    '表单',
    '提示和报错共享同一行，错误出现时尽量不挤动下方内容。',
    `<grow-input type="email" label="邮箱" placeholder="name@example.com" hint="用于接收更新提醒">
  <grow-icon slot="prefix" name="bell" size="17"></grow-icon>
</grow-input>`,
    'label 说明要填什么，hint 提供帮助。设置 error 可在原位置给出纠正方法。',
    'notes-27/028'
  ],
  [
    'toast',
    '轻提示',
    'Toast',
    '反馈',
    '告诉用户刚刚发生了什么，保留当前任务和焦点。',
    `<grow-button id="toastDemo" variant="secondary"><grow-icon name="bell" animated></grow-icon>显示提示</grow-button>`,
    '默认 3.2 秒后收起。提示可以关闭，鼠标悬停或焦点进入时会暂停计时。不要用短暂提示承载不可错过的信息。',
    'notes-11/016'
  ],
  [
    'checkbox',
    '复选框',
    'Checkbox',
    '表单',
    '收集可以取消的独立选择，允许多选或暂时不选。',
    `<grow-stack gap="0">
  <grow-checkbox checked name="subscriptions" value="weekly">产品周报</grow-checkbox>
  <grow-checkbox name="subscriptions" value="events">活动提醒</grow-checkbox>
</grow-stack>`,
    '在表单提交时用 FormData.getAll 取得选中的值。可用 form.reset() 回到初始状态。',
    'notes-20/020'
  ],
  [
    'dialog',
    '对话框',
    'Dialog',
    '反馈',
    '让一个需要明确决定的短任务暂时占据焦点。',
    `<grow-button id="openExample" variant="secondary"><grow-icon name="plus" animated></grow-icon>创建歌单</grow-button>`,
    '最重要的操作放进 footer。键盘按 Esc 取消，退出时焦点回到打开它的控件。',
    'notes-20/026'
  ],
  [
    'icon',
    '图标',
    'Icon',
    '基础',
    '一套 24 单位网格的线性图标。开启 animated 后，指针和键盘聚焦会触发描边生长。',
    `<grow-stack row gap="20">
  <grow-icon name="sprout" animated size="26"></grow-icon>
  <grow-icon name="cube" animated size="26"></grow-icon>
  <grow-icon name="motion" animated size="26"></grow-icon>
  <grow-icon name="spark" animated size="26"></grow-icon>
</grow-stack>`,
    '装饰图标默认从辅助技术中隐藏。独立图标用 label，图标按钮的名称交给按钮。',
    'icons-guide'
  ],
  [
    'badge',
    '徽标',
    'Badge',
    '基础',
    '为项目状态增加简短文字标记。文案应当能独立说明状态。',
    `<grow-stack row gap="10" wrap>
  <grow-badge dot tone="accent">已同步</grow-badge>
  <grow-badge>草稿</grow-badge>
  <grow-badge dot tone="danger">失败</grow-badge>
</grow-stack>`,
    '用 tone 选择强调、危险或中性语义。徽标本身没有交互行为。',
    'notes-27/033'
  ],
  [
    'code',
    '代码块',
    'Code',
    '基础',
    '展示可复制的代码，并在写入剪贴板成功后确认结果。',
    `<grow-code language="HTML">&lt;grow-button&gt;下一步&lt;/grow-button&gt;</grow-code>`,
    '将文本交给 code 属性，或在标签中转义尖括号。浏览器拒绝写入剪贴板时会选中代码，并提示使用系统命令复制。',
    'notes-11/016'
  ],
  [
    'card',
    '卡片',
    'Card',
    '布局',
    '为同一个任务的内容提供一致的边界和内间距。',
    `<grow-card raised pad="16">
  <grow-stack row gap="12">
    <grow-icon name="layers" size="24"></grow-icon>
    设计资源 <grow-badge>12 项</grow-badge>
  </grow-stack>
</grow-card>`,
    '通过 pad 调整内边距。若卡片内已有多个操作，给各自的按钮分配明确名称。',
    'notes-01/004'
  ],
  [
    'stack',
    '堆叠',
    'Stack',
    '布局',
    '控制一组元素的方向、间隔与对齐。',
    `<grow-stack row wrap gap="8">
  <grow-badge>湖泊</grow-badge>
  <grow-badge>森林</grow-badge>
  <grow-badge>山脉</grow-badge>
</grow-stack>`,
    '默认纵向排列。row 横排，wrap 允许换行，spread 推向两端。',
    'notes-27/033'
  ],
  [
    'grid',
    '网格',
    'Grid',
    '布局',
    '按可用宽度自动计算列数，也可以指定固定列数。',
    `<grow-grid columns="3" gap="8">
  <grow-card pad="14">01</grow-card>
  <grow-card pad="14">02</grow-card>
  <grow-card pad="14">03</grow-card>
</grow-grid>`,
    '自动模式以 --grow-min 作为每列的目标最小宽度，空间不足时回到单列。',
    'notes-27/029'
  ],
  [
    'bloom',
    '生长曲面',
    'Bloom',
    '基础',
    '官网的实时主视觉。纤维沿曲面逐段展开，光点随时间流动。',
    `<grow-bloom speed="0.9"></grow-bloom>`,
    '单独引入 bloom.js。鼠标移动改变观察角度，离开视口或开启减少动态后停绘。可用 paused 和 replay() 控制，长时间展示应提供暂停入口。',
    'motion-guide'
  ]
].map(([id, name, en, group, description, html, note, guide]) => ({
  id,
  name,
  en,
  group,
  description,
  html,
  note,
  guide
}))

const behavior = {
  button: `for (const id of ['follow', 'like']) {
  const btn = document.getElementById(id)
  const mark = btn.querySelector('grow-icon')
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true'
    btn.setAttribute('aria-pressed', String(on))
    if (id === 'like') {
      mark.toggleAttribute('filled', on)
      btn.lastChild.data = on ? '已收藏' : '收藏'
    } else {
      mark.name = on ? 'check' : 'plus'
      btn.lastChild.data = on ? '已关注' : '关注'
    }
    if (on) mark.play()
  })
}`,
  switch: `document.querySelectorAll('grow-switch').forEach(el => el.addEventListener('change', event => {
  console.log(event.currentTarget.checked)
}))`,
  slider: `document.querySelector('grow-slider').addEventListener('input', event => {
  console.log(event.currentTarget.valueAsNumber)
})`,
  input: `const email = document.querySelector('grow-input')
email.addEventListener('input', () => { email.error = '' })
email.addEventListener('change', () => {
  email.error = ''
  if (!email.checkValidity()) email.error = '请输入完整的邮箱地址'
})`,
  toast: `import { notify } from '${pack}'
document.querySelector('#toastDemo').onclick = () => {
  notify('已加入播放列表', { tone: 'success' })
}`,
  dialog: `import { notify } from '${pack}'
const modal = document.querySelector('grow-dialog')
const name = modal.querySelector('grow-input')
document.querySelector('#openExample').onclick = () => modal.showModal()
modal.querySelector('#cancel').onclick = () => modal.close()
name.oninput = () => { name.error = '' }
modal.querySelector('#finish').onclick = () => {
  const value = name.value.trim()
  if (!value) {
    name.error = '请输入歌单名称'
    name.focus()
    return
  }
  modal.close('done')
  name.value = ''
  notify('示例歌单「' + value + '」已创建', { tone: 'success' })
}`,
  bloom: `const plant = document.querySelector('grow-bloom')
document.querySelector('#pause').onclick = () => { plant.paused = !plant.paused }
document.querySelector('#again').onclick = () => plant.replay()`
}

export function controls() {
  return `<grow-stack row gap="0" data-playback>
    <grow-button data-pause variant="ghost" shape="circle" size="sm" title="暂停动画" aria-label="暂停动画">${icon('pause', 16)}</grow-button>
    <grow-button data-again variant="ghost" shape="circle" size="sm" title="重新生长" aria-label="重新生长">${icon('replay', 16)}</grow-button>
  </grow-stack>`
}

function demo(item, full = false) {
  if (item.id === 'slider' && !full)
    return `<grow-stack row gap="6" data-audio>${icon('volume', 19)}<grow-slider aria-label="音量" value="68"></grow-slider><output aria-hidden="true">68</output></grow-stack>`
  if (item.id === 'input' && !full)
    return `<grow-input aria-label="搜索" placeholder="输入关键词…"><grow-icon name="search" slot="prefix" size="17"></grow-icon></grow-input>`
  if (item.id === 'bloom') return `<section data-scene>${item.html}${controls()}</section>`
  return item.html
}

export function cards(items) {
  return `<grow-grid data-exhibits gap="16">${items
    .map(
      (item) => `
    <grow-card data-demo="${item.id}" pad="0">
      <grow-stack row spread>
        ${link('components/' + item.id, `<strong>${item.name}</strong><span lang="en">${item.en}</span>`)}
        <grow-button variant="ghost" shape="circle" size="sm" href="#components/${item.id}"
          title="查看${item.name}示例与代码" aria-label="查看${item.name}示例与代码">${icon('code', 17, 'animated')}</grow-button>
      </grow-stack>
      <grow-stack center data-stage>${demo(item)}</grow-stack>
    </grow-card>`
    )
    .join('')}
  </grow-grid>`
}

export function catalog() {
  return `<section data-page>
    <h1>组件</h1>
    <grow-stack row spread wrap data-filters>
      <grow-segmented value="全部" label="筛选组件">
        ${['全部', '基础', '表单', '反馈', '布局'].map((n) => `<grow-option value="${n}">${n}</grow-option>`).join('')}
      </grow-segmented>
      <span aria-live="polite">共 ${entries.length} 个组件</span>
    </grow-stack>
    ${cards(entries)}
  </section>`
}

export function detail(item) {
  let html = item.html
  if (item.id === 'dialog')
    html += `
<grow-dialog heading="创建歌单">
  <grow-input label="歌单名称" placeholder="夜行电台"
    maxlength="36" hint="最多 36 个字符"></grow-input>
  <grow-switch>公开歌单</grow-switch>
  <grow-button id="cancel" variant="secondary" slot="footer">取消</grow-button>
  <grow-button id="finish" slot="footer">创建歌单</grow-button>
</grow-dialog>`
  if (item.id === 'bloom')
    html += `
<grow-button id="pause">暂停或继续</grow-button>
<grow-button id="again">重新生长</grow-button>`
  const imports =
    `<script type="module" src="${pack}"></script>` +
    (item.id === 'bloom' ? '\n<script type="module" src="' + moduleURL('./bloom.js') + '"></script>' : '')
  const extra = behavior[item.id] ? `\n<script type="module">\n${behavior[item.id]}\n</script>` : ''
  return `<section data-detail>
    ${link('components', `${icon('back', 15)} 返回组件`, 'data-back')}
    <h1>${item.name} <span lang="en">${item.en}</span></h1>
    <p>${item.description}</p>
    <grow-card data-demo="${item.id}" data-full>
      <grow-stack center data-stage>${demo(item, true)}</grow-stack>
    </grow-card>
    <h2>使用示例</h2>
    ${code(imports + '\n' + html + extra)}
    <p>${item.note}</p>
    ${
      item.id === 'icon'
        ? `<h2>图标一览</h2><p>点按任一图标，查看它的代码。</p>
      <grow-grid data-icons gap="6">${iconNames
        .map(
          (name) =>
            `<grow-button variant="ghost" data-glyph="${name}">${icon(name, 23, 'animated')}${name}</grow-button>`
        )
        .join('')}</grow-grid>
      <grow-code id="glyphCode">&lt;grow-icon name="sprout"&gt;&lt;/grow-icon&gt;</grow-code>`
        : ''
    }
    <grow-stack row gap="20" wrap data-detail-links>
      ${link('api', '完整接口手册 ' + icon('arrow', 16))}
      ${link(item.guide, '相关设计依据 ' + icon('arrow', 16))}
    </grow-stack>
  </section>`
}

export function bindDemos(root) {
  const filter = root.querySelector('[data-filters] grow-segmented')
  filter?.addEventListener('change', () => {
    let count = 0
    for (const card of root.querySelectorAll('[data-demo]')) {
      card.hidden =
        filter.value !== '全部' && entries.find((e) => e.id === card.dataset.demo)?.group !== filter.value
      if (!card.hidden) count++
    }
    root.querySelector('[data-filters] span').textContent = '共 ' + count + ' 个组件'
  })
  const range = root.querySelector('[data-audio] grow-slider')
  range?.addEventListener('input', () => (range.nextElementSibling.textContent = range.value))
  const email = root.querySelector('grow-input[type=email]')
  email?.addEventListener('change', () => {
    email.error = ''
    if (!email.checkValidity()) email.error = '请输入完整的邮箱地址'
  })
  email?.addEventListener('input', () => {
    email.error = ''
  })
  for (const id of ['follow', 'like']) {
    const el = root.querySelector('#' + id)
    if (!el) continue
    const isLike = id === 'like'
    el.setAttribute('aria-pressed', 'false')
    el.addEventListener('click', () => {
      const on = el.getAttribute('aria-pressed') !== 'true'
      el.setAttribute('aria-pressed', String(on))
      const mark = el.querySelector('grow-icon')
      if (isLike) mark.toggleAttribute('filled', on)
      else mark.name = on ? 'check' : 'plus'
      el.lastChild.data = isLike ? (on ? '已收藏' : '收藏') : on ? '已关注' : '关注'
      if (on) mark.play()
    })
  }
  root
    .querySelector('#openExample')
    ?.addEventListener('click', () => document.querySelector('#example').showModal())
  root
    .querySelector('#toastDemo')
    ?.addEventListener('click', () => notify('已加入播放列表', { tone: 'success' }))
  for (const el of root.querySelectorAll('[data-glyph]'))
    el.addEventListener('click', () => {
      root.querySelector('#glyphCode').code = `<grow-icon name="${el.dataset.glyph}"></grow-icon>`
      el.querySelector('grow-icon').play()
    })
  for (const stage of root.querySelectorAll('[data-scene]')) {
    const bloom = stage.querySelector('grow-bloom'),
      pause = stage.querySelector('[data-pause]')
    const sync = () => {
      const state = bloom.paused ? '继续动画' : '暂停动画'
      pause.title = state
      pause.setAttribute('aria-label', state)
      pause.querySelector('grow-icon').name = bloom.paused ? 'play' : 'pause'
    }
    pause.addEventListener('click', () => {
      bloom.paused = !bloom.paused
      sync()
    })
    stage.querySelector('[data-again]').addEventListener('click', () => {
      bloom.replay()
      sync()
    })
  }
}
