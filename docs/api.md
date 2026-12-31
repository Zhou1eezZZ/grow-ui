# grow-ui 接口手册 · v1.1.0

基础入口注册 15 个自定义元素。全库共 118 个标签，按交互任务拆分成独立入口。网页中选择 `auto.js` 根据标签加载，或用 `all.js` 一次注册全部标签。下方基础控件示例默认已引入 `grow-ui.js`，其余组的脚本放在各自手册里。框架和原生平台的接入方式见[跨框架与跨端](./platforms.md)。

单组件可以用 `grow-ui/register/` 加去掉 `grow-` 前缀的标签名，如 `grow-ui/register/date-picker`。详情见[单组件、类型和服务端接管](./delivery.md)。

## 按任务查找组件

| 手册 | 常用场景 | 包内入口 |
| --- | --- | --- |
| [选择与菜单](./choices.md) | 省市区级联、单选与多选、收藏夹菜单 | `grow-ui/choices` |
| [表单与输入](./forms.md) | 多行文字、单选组、步进器、评分、验证码、标签、搜索、日期时间和文件 | `grow-ui/forms` |
| [校验、上传与确认](./flows.md) | 字段汇总、传输队列、长按与反悔 | `grow-ui/flows` |
| [界面语言](./i18n.md) | 局部或全局切换中英文，不改变用户输入 | `grow-ui/i18n` |
| [日期与筛选](./pickers.md) | 日期范围、双端滑杆、颜色、密码和自动补全 | `grow-ui/pickers` |
| [气泡与通知](./flyouts.md) | 文字提示、气泡、就地确认和通知收件箱 | `grow-ui/flyouts` |
| [状态与反馈](./feedback.md) | 提醒、进度、加载、骨架、空结果和公告 | `grow-ui/feedback` |
| [长列表与滚动](./lists.md) | 段落标记、通讯录索引、定高虚拟列表 | `grow-ui/lists` |
| [文字与阅读](./reading.md) | 长文件名、复制、阅读进度、锚点 | `grow-ui/reading` |
| [响应式侧栏](./sidebar.md) | 桌面三种层级、移动菜单与按需出现的详情栏 | `grow-ui/sidebar` |
| [导航与布局](./navigation.md) | 标签页、手风琴、面包屑、分页、步骤、树和分隔线 | `grow-ui/navigation` |
| [移动端交互](./mobile.md) | 轮播、侧滑、下拉刷新、底部面板、标签栏、图片预览、滚轮和加载更多 | `grow-ui/mobile` |
| [移动导航与操作](./appbar.md) | 顶部导航、悬浮操作、分享面板和数字键盘 | `grow-ui/appbar` |
| [购物与订单](./commerce.md) | 金额、倒计时、优惠券、商品、规格库存、结算、地址和订单状态 | `grow-ui/commerce` |
| [内容与社交](./social.md) | 头像、点赞、标签、对话、长文、图片、列表行和数字 | `grow-ui/social` |
| [表情回应](./reactions.md) | 帖子和消息的单选、多选回应和计数 | `grow-ui/reactions` |
| [音视频与图片](./media.md) | 音乐、视频、前后对照 | `grow-ui/media` |
| [图片与手绘](./canvas.md) | 照片裁剪、签名和揭晓卡片 | `grow-ui/canvas` |
| [数据与阅读](./data.md) | 表格、描述、时间线、统计、瀑布流和高亮 | `grow-ui/data` |
| [光效卡片](./light.md) | 圆角边缘光、点阵和内容保护 | `grow-ui/light` |
| [手势与动效](./effects.md) | 姿态翻转、拖动排序、环形画廊、翻书、流式文字和任务状态 | `grow-ui/effects` |

静态页面把包内路径最后一段换成同名 JS 文件。例如 `grow-ui/choices` 对应 `choices.js`。[快速开始](./start.md)包含自动发现、手动注册、延迟装载和固定版本安装方法。

## 模块与导出

从 `dist/` 复制文件时，以下路径相对于使用它们的页面。一个页面选用主入口或所需的分组入口。同一个功能混用两套入口会加载重复代码，类引用也可能不同。

```js
// 方案一，使用主入口
import { notify, setTheme } from './grow-ui.js'
```

```js
// 方案二，只导入表单、按钮和提示
import './fields.js'
import './button.js'
import { notify } from './overlays.js'
```

| 文件 | 注册的标签 | 具名导出 |
| --- | --- | --- |
| `button.js` | `grow-button` | `GrowButton` |
| `fields.js` | `grow-input`、`grow-switch`、`grow-checkbox`、`grow-slider` | `GrowInput`、`GrowSwitch`、`GrowCheckbox`、`GrowSlider` |
| `segmented.js` | `grow-segmented`、`grow-option` | `GrowSegmented`、`GrowOption` |
| `overlays.js` | `grow-dialog`、`grow-toast` | `GrowDialog`、`GrowToast`、`notify` |
| `icon.js` | `grow-icon` | `GrowIcon`、`iconNames` |
| `code.js` | `grow-code`，同时注册按钮和图标 | `GrowCode` |
| `layout.js` | `grow-stack`、`grow-grid`、`grow-card`、`grow-badge` | `GrowStack`、`GrowGrid`、`GrowCard`、`GrowBadge` |
| `theme.js` | 无 | `getTheme`、`resolvedTheme`、`setTheme` |
| `bloom.js` | `grow-bloom` | `GrowBloom`，独立入口 |

若已按[快速开始](./start.md)安装归档，可使用 `import 'grow-ui'` 或 `import 'grow-ui/fields'`。包内分组路径省略 `.js`。主入口还提供 TypeScript 类型 `ThemeMode` 和 `Feedback`，分别描述主题模式和提示选项。

**属性与插槽**

- `disabled` 这类布尔特性只看是否存在。`disabled="false"` 仍然禁用。关闭时移除特性，或对提供相应 JS 属性的控件写 `el.disabled = false`。
- `.value` 表示 JS 属性。没列出对应 JS 属性的配置，用 `setAttribute()`、`removeAttribute()` 或 `toggleAttribute()` 更新。
- 默认插槽直接放在标签内，具名插槽使用 `slot="名称"`。自定义外观优先覆盖 CSS 变量，再用 `::part(名称)` 修改列出的部件。内部节点结构可能随版本变化。

## grow-button · 按钮与链接

```html
<grow-button type="submit" name="action" value="save">保存</grow-button>
<grow-button variant="secondary" href="./grow-ui.js" download>下载模块</grow-button>
<grow-button variant="ghost" shape="circle" aria-label="添加">
  <grow-icon name="plus" animated></grow-icon>
</grow-button>
```

| HTML 特性 | 作用 |
| --- | --- |
| `variant` | 省略为实色主按钮。另有 `secondary`、`accent-secondary`、`neutral`、`soft`、`ghost`、`link`、`danger` |
| `size`、`block` | 常规最小高度 44 px，`sm` 为 36 px，`lg` 为 50 px。`block` 占满可用宽度 |
| `skip-tab` | 在有方向键导航的复合控件中，跳过当前子项的 Tab 顺序。保留 `.focus()` 和鼠标操作。普通按钮不需要此属性 |
| `shape` | 默认圆角矩形。可选 `pill`、`square`、`circle`。后两者适合单个图标 |
| `disabled`、`loading` | 同名布尔属性可读写。忙碌时保留内容宽度，显示进度标记并阻止激活 |
| `href`、`target`、`download` | 有 `href` 时使用原生链接。`variant="link"` 只改外观 |
| `type`、`form`、`name`、`value` | 无 `href` 时默认普通按钮。`submit` 触发表单校验与提交，`reset` 重置表单。可用 `form` 指定关联表单 ID |
| `aria-label`、`aria-expanded`、`aria-haspopup`、`aria-pressed`、`aria-current` | 转给内部按钮或链接。只有图标时提供动作名称 |

`secondary` 在中性表面加入少量辅助色，`accent-secondary` 使用主题的辅助色与配套前景色。默认插槽接收文字或图标。监听 `click`，可用 `event.preventDefault()` 取消默认操作。`.focus(options)`、`.click()` 转给内部控件，`.form` 只读。表单提交使用临时原生按钮，`submit` 事件的 `submitter` 是该按钮，可读取它的 `name` 和 `value`。部件为 `base`、`content`。

## 表单字段通用接口

下面四个字段各有一个原生输入控件，通过 `ElementInternals` 参与外层表单。可放在 `form` 内，或用 `form="表单ID"` 关联。表单会忽略禁用和没有名称的字段。

| 接口 | 说明 |
| --- | --- |
| `name`、`label`、`required`、`disabled` | 同名属性可读写。`label` 显示文字，省略时可使用默认插槽。只需读屏名称时使用 `aria-label` |
| `value` 与 `.value` | HTML 特性设置初值，读取当前值用 `.value`。文本和滑杆的当前值都是字符串 |
| `.form`、`.labels` | 只读，返回关联表单和关联的外部标签 |
| `.validity`、`.validationMessage`、`.willValidate` | 只读，返回约束校验状态、消息以及是否参与校验 |
| `.checkValidity()`、`.reportValidity()` | 均返回布尔值，后者还请求浏览器显示校验反馈 |
| `.focus(options)`、`.blur()`、`.click()` | 操作内部原生控件 |

**如何读变化。** 用户编辑时监听 `input`，确认变更时监听 `change`。两者冒泡并跨越 Shadow DOM。直接在控件上监听时读 `event.currentTarget.value` 或 `.checked`，不要依赖 `event.detail`。通过 JS 赋值和 `form.reset()` 不派发这两个事件。

单行输入中按 Enter 会激活外层表单的第一个提交按钮。没有提交按钮而且表单只有一个输入框时，会请求表单提交。输入法组词、重复按键或取消默认行为时跳过。仍要提供可见的提交按钮。

## grow-input · 单行输入

```html
<grow-input id="mail" label="邮箱" name="email" type="email"
  autocomplete="email" required placeholder="you@example.com" hint="用于接收提醒">
  <span slot="prefix">@</span>
</grow-input>
```

- `type` 支持 `text`、`email`、`url`、`search`、`tel`、`password`、`number`。默认和不支持的值均按 `text` 处理。
- `placeholder`、`autocomplete`、`min`、`max`、`step` 有同名属性。`readonly` 对应 `.readOnly`。`inputmode`、`pattern`、`minlength`、`maxlength` 按原生输入类型生效。
- `hint` 预留一行提示。非空 `error` 替换提示并设置自定义校验错误。两者有同名属性。`.setCustomValidity(message)` 等同于设置 `.error`，传空字符串清除。重置表单时如需撤下自定义错误，也要清空 `.error`。`.select()` 选择支持选区的文本。
- 默认插槽提供标签，`prefix` 用于装饰图标。部件为 `label`、`frame`、`control`、`hint`。

```js
const mail = document.querySelector('#mail')
mail.error = '这个邮箱已绑定其他账号'
mail.addEventListener('input', () => { mail.error = '' }, { once: true })
```

## grow-switch 与 grow-checkbox · 二元选择

```html
<form id="interests">
  <grow-switch name="notifications" checked>接收提醒</grow-switch>
  <grow-checkbox name="topics" value="music">音乐</grow-checkbox>
  <grow-checkbox name="topics" value="books">阅读</grow-checkbox>
</form>
```

开关适用于立即生效的设置。复选框适用于一个或多个等待提交的选择。两者用空格切换，`checked` 和布尔属性 `.checked` 同步。用户切换或写入 `.checked` 后，重置表单仍可回到初始选中状态。

选中时提交 `value`，未指定值时提交 `on`。未选中时省略此项。多选使用同一个 `name`，通过 `new FormData(document.querySelector('#interests')).getAll('topics')` 取回全部值。`required` 作用于每个独立控件。

默认插槽显示右侧文字。两者都有 `control`、`label`、`track` 部件。开关另有 `thumb`，复选框另有 `mark`。

## grow-slider · 连续量

```html
<grow-slider name="volume" label="音量" min="0" max="100" step="5" value="60"></grow-slider>
```

`min`、`max`、`step` 有同名字符串属性，浏览器默认范围为 0 到 100，步长为 1。省略 `value` 时浏览器从区间中点取有效值。使用 `.valueAsNumber` 读写数值，越界和步长对齐由原生 `range` 处理。滑杆始终有值，`required` 不能要求用户必须拖动一次。

可拖动、点按轨道，或使用方向键、Home 和 End。提供可见标签时右侧显示当前值，单独设置 `aria-label` 可保留精简轨道。部件为 `control`、`track`、`fill`、`label`、`value`。

## grow-segmented 与 grow-option · 分段单选

```html
<grow-segmented label="播放顺序" name="order" value="list">
  <grow-option value="list">顺序</grow-option>
  <grow-option value="loop">循环</grow-option>
  <grow-option value="shuffle" disabled>随机</grow-option>
</grow-segmented>
```

- 分组默认插槽接收直接子元素 `grow-option`。选项默认插槽放文字或图标。组和选项都用 `label` 或 `aria-label` 设置可访问名称，显示文字写在选项内。
- 组和选项都有 `.value`、`.disabled`、`.focus(options)`。选项省略 `value` 时使用去除首尾空白的文字。建议显式提供稳定、唯一的值。调用选项的 `.click()` 可激活它。
- 组的 `.options` 返回直接选项数组。`.value` 返回当前可用选项的值。指定值无效或被禁用时回退到第一项可用值，没有可用项时返回空字符串。用 `name`、`form` 参与表单，重置时恢复首次连接的选择。分组没有 `required` 校验。
- 用户切换选项时，组依次派发 `input` 和 `change`。方向键循环选择并跳过禁用项，Home 和 End 跳到首尾。组的部件为 `track`、`indicator`。

鼠标和触摸选中时，底板滑向新值。用键盘进入或切换时，只在当前选项内绘制焦点环，外层不会重复描边。选项按钮的样式部件为 `base`。

## grow-dialog · 模态对话框

```html
<grow-button id="ask">移除下载</grow-button>
<grow-dialog id="confirm" heading="移除本地下载？">
  仍可从资料库重新下载。
  <grow-button slot="footer" id="keep" autofocus variant="secondary">保留</grow-button>
  <grow-button slot="footer" id="remove" variant="danger">移除</grow-button>
</grow-dialog>
<output id="decision"></output>
<script type="module">
  import './grow-ui.js'
  const dialog = document.querySelector('#confirm')
  document.querySelector('#ask').onclick = () => dialog.showModal()
  document.querySelector('#keep').onclick = () => dialog.close()
  document.querySelector('#remove').onclick = () => dialog.close('remove')
  dialog.addEventListener('close', event => {
    document.querySelector('#decision').textContent =
      event.detail.returnValue === 'remove' ? '已确认移除' : '已保留'
  })
</script>
```

| 接口 | 行为 |
| --- | --- |
| `heading`、`.heading` | 标题。无可见标题时用 `aria-label` 提供名称 |
| `open`、`.open`、`.showModal()` | 布尔开关与打开方法。打开时锁定背景滚动，优先聚焦带 `autofocus` 的内容 |
| `.close(value = '')`、`.returnValue` | 关闭并保存字符串结果。结果只读，重新打开时清空 |
| `cancel` | 按 Esc、点内置关闭按钮或点遮罩时触发。调用 `event.preventDefault()` 可阻止本次关闭 |
| `close` | 关闭后读取 `event.detail.returnValue`。调用 `.close()` 可直接关闭，无需经过 `cancel` |

正文使用默认插槽，底部操作使用 `footer`。正文中的 `<form method="dialog">` 成功提交后，用提交按钮的值关闭。部件为 `panel`、`heading`、`body`、`footer`、`close`。

## notify 与 grow-toast · 轻提示

```js
import { notify } from './grow-ui.js'

const toast = notify('已加入收藏', { tone: 'success', duration: 2400 })
// 需要提前撤下这条提示时，调用 toast.hide()
```

`notify(message, options)` 返回复用的 `GrowToast` 实例。文档内一次显示一条，新消息替换旧消息。打开组件库对话框时，提示显示在最上层对话框内。业务不要把返回对象当作多条消息各自的句柄。

| 选项 | 默认值及行为 |
| --- | --- |
| `tone` | `info` 为普通信息，`success` 为成功，`error` 为错误 |
| `duration` | 单位为毫秒。普通和成功提示默认 3200，错误默认 0。传 0 可保留到手动关闭或被替换 |

也可放置 `<grow-toast id="feedback"></grow-toast>`，通过 `.show(message, options)`、`.hide()` 控制。`.open` 只读。消息按纯文本显示，使用 `role="status"` 播报。悬停、内部获得焦点或页面隐藏时暂停倒计时。部件为 `panel`、`message`、`close`。

## grow-icon · 图标

[打开 504 枚图标的 Grow Icons 图标中心](https://zhou1eezzz.github.io/grow-ui/#icons) · [单枚引入与 SVG 导出](../icons/README.md) · [动作设计](./icon-motion.md)

Grow Icons 可以独立安装。本节的 36 + 48 枚保留原有名称和入口。图标中心还可导出 SwiftUI 和 Kotlin 静态绘制文件。新图形从独立包引入，例如 `import 'grow-icons/register/coffee'`。组件内部按需编入相同来源的路径，通过 `--grow-icon-stroke`、`--grow-icon-cap` 和 `--grow-icon-join` 同步线条风格。

```html
<grow-icon name="sprout" size="24" duotone label="成长中"></grow-icon>
<grow-button variant="secondary"><grow-icon name="download" animated></grow-icon>下载</grow-button>
```

`name` 和 `.name` 选择图标。未知名称留空。`size` 接受正数像素值，未设置时取 `--grow-icon-size` 或 `1.25em`。`filled` 填充第一条路径，`duotone` 用 `--grow-icon-accent` 绘制第二条路径，默认沿用 `--grow-secondary-active`，单路径图标没有第二层。无 `label` 的图标作为装饰隐藏，独立传达信息时提供 `label`。

`animated` 在指针移入或焦点进入时播放语义动作。图标位于 `grow-button`、`grow-option`、原生按钮或链接内时由最近的控件触发。`.play()` 手动重播，`.stop()` 立即恢复静态。减少动态时跳过。首次播放才请求 `icons/motion.js`。

从 `icon.js` 或主入口导出的 `iconNames` 是只读名称数组。v1.0.0 内置以下 36 个名称。

| 用途 | 名称 |
| --- | --- |
| 导航 | `arrow`、`diagonal`、`chevron`、`down`、`back`、`menu`、`dots` |
| 操作 | `plus`、`minus`、`close`、`search`、`check`、`copy`、`download`、`pointer` |
| 外观与设置 | `moon`、`sun`、`system`、`sliders`、`toggle`、`bell` |
| 内容与播放 | `book`、`heart`、`volume`、`play`、`pause`、`replay` |
| 视觉与开发 | `sprout`、`spark`、`bolt`、`grid`、`layers`、`motion`、`cube`、`code`、`terminal` |

**消费产品图标**　[查看兼容图标集](https://zhou1eezzz.github.io/grow-ui/#components/icon)，按中文或英文检索、切换尺寸和双色，再复制带模块路径的片段。`symbols.js` 单独加载也可使用，同时注册基础图标及下列扩展。`symbolNames` 是扩展名称的只读数组，`customElements.get('grow-icon').names` 列出当前已注册的全部名称。

| 用途 | 名称 |
| --- | --- |
| 导航与购买 | `home`、`compass`、`pin`、`bag`、`cart`、`ticket`、`gift`、`wallet` |
| 履约与服务 | `receipt`、`truck`、`box`、`scan`、`support`、`medal`、`shield`、`key` |
| 联系与分享 | `person`、`people`、`add-user`、`chat`、`send`、`share`、`bookmark`、`flag` |
| 回应与贴纸 | `star`、`smile`、`wow`、`fire`、`thumb-up`、`ribbon`、`planet`、`flower` |
| 图片与声音 | `photo`、`camera`、`music`、`headphones`、`mic`、`mute`、`crop`、`video` |
| 常用操作 | `calendar`、`clock`、`edit`、`trash`、`lock`、`unlock`、`eye`、`eye-off` |

```html
<script type="module" src="./symbols.js"></script>
<grow-icon name="cart" label="购物车" duotone size="24"></grow-icon>
```

产品专用符号可在客户端注册。每个名称由小写字母开头，只用小写字母、数字及短横线。传入 24 单位坐标系下的一条或两条 SVG 路径数据，第二条路径用于强调。重复名称保留已注册版本，等待该名称的现有元素会更新。

```js
import { GrowIcon } from 'grow-ui'
GrowIcon.register({ 'flight-path': ['M3 18Q7 4 20 7', 'M15 3l5 4-6 4'] })
```

## grow-code · 展示和复制

```html
<grow-code language="HTML">&lt;grow-button&gt;保存&lt;/grow-button&gt;</grow-code>
```

`language` 指定标题栏文字，默认 `HTML`。组件对标签和部分 JS 关键字做简单着色。源码来自去除首尾空白的文本内容，写 HTML 时转义尖括号，动态内容直接赋给 `.code`。

`.copy()` 返回 `Promise<boolean>`。写入剪贴板成功后派发 `grow-copy`，`event.detail.code` 是本次复制的文本。浏览器拒绝写入时，组件尝试选中代码并提示手动复制，返回 `false`。部件为 `bar`、`copy`、`body`。

## 排列与容器

徽标可使用 `tone="accent"`、`secondary`、`success`、`info`、`warning` 和 `danger`。状态色随主题变化，状态名称需要同时可读。

```html
<grow-grid gap="16" style="--grow-min: 210px">
  <grow-card pad="20" raised>
    <grow-stack row spread gap="12">
      设备状态
      <grow-badge tone="accent" dot>在线</grow-badge>
    </grow-stack>
  </grow-card>
  <grow-card soft>下一次同步将在联网后开始</grow-card>
</grow-grid>
```

四个元素都通过默认插槽接收内容。`gap`、`pad` 使用不带单位的非负数字，按 px 计算。对应的 `--grow-gap`、`--grow-pad` 和列数变量 `--grow-columns` 可以继承，嵌套布局需要不同数值时请显式设置。

| 元素 | 配置 |
| --- | --- |
| `grow-stack` | 默认纵向，`gap` 回退到 12。`row` 改横向，`wrap` 允许换行，`center` 双轴居中，`spread` 主轴两端分布 |
| `grow-grid` | `gap` 回退到 16。默认按可用宽度自动放列，`--grow-min` 默认为 230px。`columns` 固定列数，向下取整且至少为 1 |
| `grow-card` | `pad` 回退到 20。`raised` 增加投影，`soft` 使用弱底色并隐藏边界 |
| `grow-badge` | 默认中性色。`tone` 可取 `accent`、`secondary`、`danger`、`info`、`success`、`warning`，`dot` 添加圆点。适合不换行的短文字 |

## 主题与切换

[打开官网主题编辑器](https://zhou1eezzz.github.io/grow-ui/#themes) · [配色生成与导出](./colors.md)

`grow-ui/colors` 提供 `createPalette`、`applyPalette`、`resetPalette` 和 `paletteCSS`，支持页面级和局部的主色、辅助色和状态色。默认系统偏好与明暗切换由基础入口处理，两者可以独立使用。

```html
<grow-button id="appearance" variant="secondary">切换明暗</grow-button>
<script type="module">
  import { resolvedTheme, setTheme } from './grow-ui.js'
  document.querySelector('#appearance').onclick = event => {
    const origin = event.detail ? { x: event.clientX, y: event.clientY } : undefined
    return setTheme(resolvedTheme() === 'dark' ? 'light' : 'dark', { origin })
  }
</script>
```

| 导出或事件 | 说明 |
| --- | --- |
| `getTheme()` | 返回文档根元素的 `light`、`dark` 或 `system`，默认 `system` |
| `resolvedTheme(mode = getTheme())` | 把跟随系统解析为当前的 `light` 或 `dark` |
| `setTheme(mode, { origin, animate } = {})` | 返回 `Promise<void>`。切换全页模式，传入无效模式时以 `TypeError` 拒绝。`origin` 为视口坐标 `{ x, y }`，默认从中心展开。`animate: false` 立即切换 |
| `grow-theme-change` | `setTheme` 提交新模式时从 `document.documentElement` 派发。`event.detail` 包含 `mode` 和 `resolved`。重复请求同一模式不会重复派发 |

恢复系统模式用 `setTheme('system')`。系统外观自身变化由 CSS 响应。应用负责持久化偏好。只改局部区域时，在容器上写 `data-grow-theme="light"`、`"dark"` 或 `"system"`。浏览器不支持页面过渡、用户选择减少动态或实际配色相同时，直接应用结果。

## 设计令牌与样式部件

注册组件时自动注入令牌。只使用变量时可单独加载 `tokens.css`。安装归档后，样式和原始参数的包路径分别为 `grow-ui/tokens.css`、`grow-ui/tokens.json`。参数表见 [tokens.json](../tokens.json)。下表的颜色名都加 `--grow-` 前缀，例如 `var(--grow-fg)`。

| 角色 | 名称 | 浅色 | 深色 |
| --- | --- | --- | --- |
| 页面背景 | `canvas` | `#f9fcfb` | `#080c0c` |
| 卡片与输入表面 | `surface` | `#ffffff` | `#101616` |
| 弱底 | `soft` | `#eaf1f0` | `#1a2423` |
| 正文 | `fg` | `#0e1717` | `#f1f6f5` |
| 辅助文字 | `muted` | `#4e6664` | `#9ab4b2` |
| 分隔线 | `line` | `#d9e4e3` | `#293332` |
| 控件边框 | `border` | `#6d8281` | `#798e8d` |
| 主色 | `accent` | `#39e6be` | `#69f5d0` |
| 主色上的字 | `on-accent` | `#09121b` | `#09121b` |
| 选中边界与强调文字 | `active` | `#007760` | `#41ebc3` |
| 焦点与链接 | `focus` | `#006450` | `#56fad1` |
| 光晕 | `glow` | `#00be9b` | `#3ee9c1` |
| 辅助色 | `secondary` | `#4685ff` | `#79a8ff` |
| 辅助色上的字 | `on-secondary` | `#09121b` | `#09121b` |
| 辅助强调 | `secondary-active` | `#1854ca` | `#99bdff` |
| 成功 | `success` | `#007343` | `#75d69d` |
| 警告 | `warning` | `#854f00` | `#fdb05f` |
| 错误与危险 | `danger` | `#bb093b` | `#ff9ca1` |
| 信息 | `info` | `#1652c8` | `#98bdff` |

- **间距**　`--grow-space-0` 至 `--grow-space-8` 依次为 4、8、12、16、20、24、32、48、64 px。下标从 0 开始。
- **圆角**　`--grow-radius-` 后接 `small`、`control`、`panel`、`large`，值依次为 8、13、20、24 px。
- **字号**　`--grow-type-` 后接 `small`、`label`、`body`、`title`，值依次为 12、14、16、24 px。`--grow-font` 可设置字体栈，默认继承。
- **尺寸**　JSON 的 `size` 记录目标热区 44、输入高度 46、开关滑程 18、图标参考尺寸 20，单位为 px。这组常量未生成同名 CSS 变量。
- **时长**　`--grow-time-` 后接 `press`、`shadow`、`color`、`move`、`exit`、`spring`、`theme`，依次为 120、140、160、200、140、240、480 ms。主题时长请使用 `ms`。
- **曲线**　`--grow-ease`、`--grow-enter`、`--grow-leave` 依次为 `cubic-bezier(.22,.8,.3,1)`、`cubic-bezier(.22,1,.36,1)`、`cubic-bezier(.4,0,1,1)`。`--grow-spring` 按质量 1、刚度 1024、阻尼 48 每 20 ms 采样，不支持 `linear()` 时回退到常规缓动。详见[动效指南](./design/motion.md)。

```css
grow-button[variant="secondary"] {
  --grow-button-radius: 16px;
}
grow-input::part(hint) {
  font-size: 14px;
}
```

## grow-bloom · 可选生长动画

```html
<grow-bloom id="plant" speed="0.8" paused></grow-bloom>
<grow-button id="play">播放</grow-button>
<script type="module">
  import './grow-ui.js'
  import './bloom.js'
  const plant = document.querySelector('#plant')
  const play = document.querySelector('#play')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function sync() {
    play.disabled = reduce.matches
    play.textContent = reduce.matches ? '静态显示' : plant.paused ? '播放' : '暂停'
  }
  play.onclick = () => {
    if (plant.paused) plant.replay()
    else plant.paused = true
    sync()
  }
  reduce.addEventListener('change', sync)
  sync()
</script>
```

- 默认宽高比 600∶448。`tone="light"` 或 `tone="dark"` 选择画面配色，省略时读取附近的主题设置，再参考系统偏好。
- `speed` 和 `.speed` 控制倍率，默认 1，有效范围 0.1 到 3。值 0 会回退到 1。需要停止时用 `paused` 或 `.paused = true`。
- `.paused = false` 继续播放，`.replay()` 从生长起点重播。离开视口或页面隐藏时暂停持续绘制。减少动态模式显示静态结果并忽略重播。
- 绘图部件为 `canvas`，作为装饰从辅助技术隐藏。承载业务信息时另配可读文字。
