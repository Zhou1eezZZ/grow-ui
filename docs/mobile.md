# 移动端交互

让手指能直接推动界面，也让只点一下、只用键盘的人完成同一件事。下面十个组件放在独立入口中。按需在浏览器注册，示例中的按钮、堆叠和图标来自主入口。

```js
import 'grow-ui'
import 'grow-ui/mobile'
```

直接使用静态文件时按顺序加载 `grow-ui.js`、`mobile.js`。本组继承同一套主题变量。局部配色可在容器写 `data-grow-theme="dark"` 或 `light`，跟随系统用 `system`。开启减弱动态后直接落位，主动拖动仍然跟手。

- **手势意图**　先等指针移动约 6 CSS px，按位移较大的轴判断方向。横滑控件保留纵向滚页。刷新只在最近的滚动区域到顶后接管向下拉动。图片缩放和滚轮各有独立的手势区。
- **松手与反悔**　位置判断参考最近的移动速度。停住再松手时忽略过期速度。被系统中断、拖动中按 Esc 或移除组件都应清除手势状态。面板关闭、确认选择和列表写入均不等动画播完。
- **数据和事件**　序号从 0 开始，时长用毫秒，距离用 CSS px。复选、单选和普通开关见[主组件手册](./api.md)。本组自定义事件冒泡并穿过开放的组件边界。用 `event.detail` 读事件参数，应用状态由宿主保存。
- **示例素材**　文中图片地址表示调用方提供的静态资源，可换成自己的图片。说明性图片需要准确的替代文字。

## grow-carousel · 轮播

适合浏览几张相关照片。默认手动切换。用户按方向键或直接触摸翻页后，开启过的自动播放会暂停，需要主动恢复。

```html
<grow-carousel label="自然光影" index="0">
  <img src="./assets/aurora.webp" alt="山脉上方的极光" />
  <img src="./assets/tide.webp" alt="翻卷的浪花" />
  <img src="./assets/dune.webp" alt="落日下的沙丘" />
</grow-carousel>
```

| 接口                              | 约定                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| `label`、`index`、只读 `count`    | 区域名称、当前序号、默认插槽中的直属元素数量。直接写 `index` 超出范围时按边界读取            |
| `autoplay`、`interval`、`paused`  | 可选自动播放，默认间隔 5000，最短间隔 1500。播放按钮在自动模式下出现                         |
| `next()`、`previous()`、`goTo(i)` | 循环翻页，可从最后一张继续到第一张。不会复制带有事件或 ID 的内容                             |
| `play()`、`pause()`               | 主动开启或暂停。悬停、离屏、标签页隐藏时停止计时，减弱动态时不自动换图                       |
| `change`                          | `detail.index` 指向新页，`detail.source` 为 `manual` 或 `autoplay`。直接设置属性不派发此事件 |

可用左右键、Home、End、前后按钮。两至三张图时还可点圆点，更多图片时改为数字位置，避免小屏堆满控件。当前项以外的内容临时设为 `inert`，移出轮播时还原。图片默认按 16∶10 裁切，可设置 `--grow-carousel-ratio`。需要逐项核对的条款、付款信息或长表单应完整呈现。

**设计依据**　[第 015、019 期](./research/11-19.md)强调同一对象的连续移动。跨首尾时暂时平移边缘那一项，视觉上只走相邻的一步。

## grow-swipe-action · 侧滑操作

在一行旁边放归档、收藏等动作。左滑或按更多按钮展开。界面语言为从右到左时，展开方向随之镜像。

```html
<grow-swipe-action>
  旅行手记
  <grow-button slot="actions" value="save">收藏</grow-button>
</grow-swipe-action>
```

```js
const row = document.querySelector('grow-swipe-action')
row.addEventListener('action', (event) => {
  console.log(event.detail.value)
})
```

- `open` 控制展开，`disabled` 禁用并收起。可调用 `reveal()`、`close()`。通过交互或方法切换时，`toggle.detail.open` 返回结果。
- 默认插槽放一行内容。`actions` 插槽支持一个或多个带 `value` 的 `grow-button`、按钮或链接。建议只放一至两个高频操作。
- 松手只决定是否露出操作。点选才派发 `action`，提供 `detail.value`、`item`、`index`。在事件上调用 `preventDefault()` 可让操作区保持打开。
- 键盘打开后聚焦第一个可用操作。左右键移焦，Esc 收起。按下其他行或焦点移出也会收起。

**设计依据**　参考[第 005 期](./research/01-10.md)的跟手、释放和取消，以及[第 014、016 期](./research/11-19.md)的移除与撤回。不要仅凭滑动距离执行永久删除。

## grow-pull-refresh · 下拉刷新

在内容顶部下拉到「松开刷新」再释放，或直接点刷新按钮。往上滑和从列表中间往下滑仍由浏览器滚动。适合有明确滚动边界的动态列表。

```html
<grow-pull-refresh threshold="72">
  <p>尚未同步</p>
</grow-pull-refresh>
```

```js
const feed = document.querySelector('grow-pull-refresh')
feed.addEventListener('refresh', async ({ detail }) => {
  const { signal, finish } = detail
  try {
    const response = await fetch('/feed/summary', { signal })
    if (!response.ok) throw new Error()
    const text = await response.text()
    if (!signal.aborted) feed.querySelector('p').textContent = text
    finish()
  } catch {
    finish({ error: '刷新失败，原内容已保留' })
  }
})
```

`threshold` 默认 72，范围 40–200，按手指距离计算。界面位移随距离增加逐渐收紧。`refresh()` 返回本次是否启动，`refreshing` 和 `loading` 表示忙碌，`error` 保存失败文字。`disabled` 停止接收请求。

刷新与加载更多共用一套约定。组件负责交互和状态，应用负责请求和更新 DOM。监听相应事件并调用其 `detail.finish()`，失败时传入 `{ error }`。忙碌时忽略重复请求。`reset()`、禁用或移除会中断本次 `detail.signal`，旧回调无法结束新请求。实例上的 `finish()` 只操作当前请求，异步流程优先使用事件提供的回调。接入原生 WebView 时，同一滚动区域由宿主或网页一方负责下拉刷新，避免触发两次。

**设计依据**　沿用[第 017 期](./research/11-19.md)的等待反馈和[第 023 期](./research/20-26.md)的移动浏览器边界。请求进行中保留原内容，不清屏。

## grow-sheet · 滑动面板

用于查看详情或调整一组设置。默认从下方展开。传 `placement="left"` 或 `"right"` 可从相应物理边缘打开侧边抽屉。

```html
<grow-button id="playback">播放偏好</grow-button>
<grow-sheet heading="播放偏好">
  <grow-switch checked>连续播放</grow-switch>
  <grow-button slot="footer">完成</grow-button>
</grow-sheet>
```

```js
const sheet = document.querySelector('grow-sheet')
document.querySelector('#playback').onclick = () => sheet.showModal()
sheet.querySelector('[slot=footer]').onclick = () => sheet.close('done')
```

- `heading` 给原生对话框命名。`open` 与 `showModal()` 控制打开，`close(value)` 完成，`cancel()` 发起可阻止的取消。关闭后可读 `returnValue` 或 `close.detail.returnValue`。
- 默认插槽放可滚动正文，`footer` 放动作。拖动 `handle` 把手或标题向原来的边缘释放才尝试关闭。点击遮罩、关闭按钮或按 Esc 也会触发 `cancel`，有未保存内容时调用 `event.preventDefault()` 留在原处。
- 底部、侧边、操作菜单和滚轮共用原生模态层、滚动锁、焦点循环与还原。打开时背景无法操作。若任务要求同时操作底下的表格，请用页面内并排布局。输入特别多、需要分享独立链接的流程更适合单页。

**设计依据**　[第 009 期](./research/01-10.md)用于选型，[第 026 期](./research/20-26.md)用于限高和避让，[第 027 期](./research/27-33.md)用于确定入场方向。

## grow-action-sheet · 操作菜单

同一对象有少量平级动作时，用操作菜单逐行列出。保留取消入口，把不可逆操作交给单独的确认步骤。

```html
<grow-button id="more">更多</grow-button>
<grow-action-sheet heading="旅行相册">
  <grow-button variant="ghost" value="save">收藏</grow-button>
  <grow-button variant="ghost" value="share">分享</grow-button>
  <grow-button variant="ghost" value="unpin" data-danger>取消置顶</grow-button>
</grow-action-sheet>
```

```js
const menu = document.querySelector('grow-action-sheet')
document.querySelector('#more').onclick = () => menu.showModal()
menu.addEventListener('select', (event) => {
  console.log(event.detail.value)
})
```

继承滑动面板接口。默认插槽直接放 `grow-button`、普通按钮或链接，`value` 取稳定标识。上下键、Home、End 在可用操作间移动焦点。禁用项不能执行。`select.detail` 含 `value`、`index`、`item`。选中后关闭并把标识写入 `returnValue`。阻止 `select` 的默认行为时，面板保留，不自动跟随链接。`data-danger` 只提供视觉区分，名称仍须说明后果。若自定义 `footer`，记得保留退出路径。

**设计依据**　遵循[第 009 期](./research/01-10.md)的影响范围判断。收藏和分享属于动作，单项偏好另用滚轮或单选控件。

## grow-tab-bar · 底部导航

用于三至五个稳定目的地。默认显示在所放的容器中。可写 `sticky` 在最近滚动区域底端吸附，并预留系统安全区。

```html
<grow-tab-bar label="相册导航" value="photos">
  <grow-button variant="ghost" value="photos">照片</grow-button>
  <grow-button variant="ghost" value="saved">收藏</grow-button>
  <grow-button variant="ghost" value="me">我的</grow-button>
</grow-tab-bar>
```

`label` 命名导航，`value` 表示当前目的地。当前项具有 `aria-current="page"`。方向键、Home、End 仅移动焦点，回车才进入。按钮禁用时会被跳过。`change.detail` 提供 `value`、`index`、`item`。使用真实地址时可给导航项加 `href`。应用处理路由和浏览器返回，再把当前目的地写回 `value`，避免把页面切换误当作表单单选。

**设计依据**　参考[第 023 期](./research/20-26.md)的移动栏与点击区域、[第 015 期](./research/11-19.md)的连续性。选中标记移动，图标与文字保留位置。狭窄时导航内部允许横向滚动。

## grow-image-viewer · 大图预览

从缩略图进入模态预览，沿图集前后浏览。只在预览画布内处理双指缩放和拖移，工具栏与页面其余位置不接管相同手势。

```html
<grow-button id="cover">查看海浪</grow-button>
<grow-image-viewer heading="自然光影">
  <img src="./assets/aurora.webp" alt="极光" />
  <img src="./assets/tide.webp" alt="海浪" />
</grow-image-viewer>
```

```js
const viewer = document.querySelector('grow-image-viewer')
document.querySelector('#cover').onclick = () => viewer.showModal(1)
```

| 操作     | 接口与行为                                                                                                             |
| -------- | ---------------------------------------------------------------------------------------------------------------------- |
| 打开     | `showModal(i)`、`open`、`index`，只读 `count`。直属 `img` 用 `alt` 提供说明，`data-full` 可指定高清版本                |
| 切换     | `previous()`、`next()`、前后按钮、PageUp、PageDown。原始大小时还可左右滑动或按左右键。变更事件为 `change.detail.index` |
| 缩放     | 双指、双击、加减按钮或键盘加减号。调用 `zoomTo(2)` 放大两倍。只读 `scale` 范围 1–4。按 0 或点击百分比复位              |
| 查看边缘 | 放大后拖动或按四个方向键平移，位置限制在可见图像范围。切图后自动复位                                                   |
| 退出     | 关闭按钮、Esc、`cancel()` 或 `close()`，焦点回到原触发控件                                                             |

图像说明和位置独立显示。加载失败可切到相邻图片或关闭。请提供适合屏幕显示的资源，超大原片另设下载途径。

**设计依据**　依照[第 015 期](./research/11-19.md)保留来源和返回路径，依照[第 028 期](./research/27-33.md)预留稳定的图框。

## grow-picker · 滚轮选择

把暂选和提交分开。适合时间间隔、尺寸等有序且易于比较的短标签。

```html
<grow-button id="choose">选择提醒时间</grow-button>
<grow-picker heading="提前提醒" name="minutes" value="10">
  <option value="0">准时提醒</option>
  <option value="5">提前 5 分钟</option>
  <option value="10">提前 10 分钟</option>
  <option value="30">提前 30 分钟</option>
</grow-picker>
```

```js
const picker = document.querySelector('grow-picker')
document.querySelector('#choose').onclick = () => picker.showModal()
picker.addEventListener('change', () => console.log(picker.value))
```

- 继承滑动面板。直接放带唯一 `value` 的 `option`。未指定值时优先取 `selected`，再取首个可用项。禁用项跳过，隐藏项不参与显示。
- 拖动、点行、滚轮、上下按钮、方向键、PageUp、PageDown、Home、End 只改变 `draftValue`，通过 `input.detail.value` 报告候选值。每行 44 px，释放时根据速度投影，最多额外移动约三行。
- 按回车、确认按钮或调用 `confirm()` 才更新 `value`。只有结果改变才派发 `change`。取消恢复原值。设置 `disabled` 时不可打开。
- 放在表单中并设置 `name` 后，支持表单关联的浏览器会提交已确认的值。可从 `form` 访问关联表单。重置会恢复初始选择。复杂筛选、数百条候选值更适合可搜索列表。

**设计依据**　[第 020 期](./research/20-26.md)区分即时生效和最终确认。滚轮用中线说明待选项，取消不会把经过的值写进表单。

## grow-infinite-list · 加载更多

适合浏览型内容。默认保留「加载更多」按钮。需要自动追加时，先决定读者是否还得访问列表下面的内容。

```html
<grow-infinite-list auto-limit="2" batch-size="2">
  <grow-card>第一条动态</grow-card>
</grow-infinite-list>
```

```js
const list = document.querySelector('grow-infinite-list')
const pending = ['湖边', '原野', '城市', '海岸', '山脊', '树影']
list.addEventListener('load', ({ detail }) => {
  for (const title of pending.splice(0, 2)) {
    const card = document.createElement('grow-card')
    card.textContent = title
    list.append(card)
  }
  detail.finish({ done: !pending.length })
})
```

| 接口                                   | 约定                                                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `auto-limit` / `autoLimit`             | 默认 0，仅点按。正整数限制自动追加的批次。页面有页脚时推荐 2。仅没有页脚的纯信息流考虑 -1                                                              |
| `distance`、`batch-size` / `batchSize` | 默认提前约 480 px 请求，可调 0–2000。已知批量时在按钮上写明数量                                                                                        |
| `load()`、`loading`、`disabled`        | 一次只发出一个请求。方法返回是否成功启动，禁用期间不请求                                                                                               |
| `load.detail`                          | `manual` 指示本次是否手动发起。用 `signal` 配合取消。追加直属条目后调用 `finish()`。返回最后一批时传 `{ done: true }`                                  |
| `error`、`done`、`reset()`             | 失败时调用 `finish({ error: '请求失败' })`，保留已有内容和重试入口。结束时区分「暂无内容」和「已到底」。重置清除请求与计数，已有内容由应用决定是否保留 |

自动加载不移动焦点。点按按钮或用键盘激活后，如果焦点仍在按钮上，完成时移到首个新增项并报告数量。等待期间已经点到页脚，或在别处用代码调用 `load()` 时，保留原有焦点。放在侧栏、卡片等组件的插槽里时，沿实际显示层级寻找滚动容器。新记录应作为列表的直属元素追加。服务端游标、防重、返回位置与长列表虚拟化由应用处理。若首屏立即自动加载，请在组件连接时绑定好事件，或绑定完成后再设置 `autoLimit`。

**试一试**　[照片列表](https://zhou1eezzz.github.io/grow-ui/#components/infinite-list)初始有 6 条，示例把提前量调为 48 px，适应约 218 px 的小窗。向下滚到第 10 条后，点「拍摄说明」不会触发第三次自动请求。点「再加载 2 条」才显示剩下的照片。

**设计依据**　[第 037 期的长列表比较](https://vibedesign.tips/zh/037-long-lists/)提醒我们优先保证页脚可达。订单、对账等必须重现固定页的任务应使用分页。

## grow-back-top · 回到顶部

只回到指定阅读区的开头，避免误跳到整个页面顶部。

```html
<section tabindex="0" aria-label="阅读列表" style="height:220px;overflow:auto">
  <div style="min-height:600px">这里放长内容</div>
  <grow-back-top threshold="120"></grow-back-top>
</section>
```

默认找最近的纵向滚动容器，没有时使用页面。`target` 可显式指定同一个 DOM 根中的元素 ID。目标不存在时按钮隐藏。`threshold` 默认 320，值为 0 时始终显示。按钮随容器吸附，不使用覆盖全站的固定层。调用 `back()` 或激活按钮回到顶部，键盘操作时焦点交还阅读区。减弱动态时直接定位。

**设计依据**　[第 032 期](./research/27-33.md)强调位置感，[第 037 期](https://vibedesign.tips/zh/037-long-lists/)强调返回原位。主动回顶和浏览器返回属于不同意图，页面恢复时不要自动调用 `back()`。
