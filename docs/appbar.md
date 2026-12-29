# 移动导航与操作

将 `appbar.js` 放到页面旁，通过浏览器 ES 模块加载。已安装项目归档的应用也可以写 `import 'grow-ui/appbar'`。本组提供顶部导航、悬浮操作、分享面板和数值输入。每个示例都可独立运行，组件使用内置线性图标和公共主题令牌。

布尔特性以存在为真，关闭时移除对应特性，或对 JS 属性赋 `false`。下文事件都冒泡并可跨过 Shadow DOM。示例只修改页面状态，不会跳到上一页、调用系统分享、发送消息或进行交易。

## grow-nav-bar · 顶部导航栏

```html
<grow-nav-bar id="nav" back heading="我的歌单">
  <span slot="end">12 首</span>
</grow-nav-bar>
<output id="route">正在查看歌单</output>
<script type="module">
  import './appbar.js'
  const nav = document.querySelector('#nav')
  nav.addEventListener('back', () => {
    document.querySelector('#route').textContent = '已收到返回请求'
  })
</script>
```

| 接口                          | 行为                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| `heading`、默认插槽           | 标题。默认插槽内的可见文字优先。长标题保留完整文本，视觉上按可用宽度省略                               |
| `start`、`end` 插槽           | 放置起始端与末端的操作或文字。内置返回按钮位于 `start` 内容之前。布局随文字方向镜像                    |
| `back`、`back-label`          | 显示内置返回按钮，默认可访问名称为“返回”。`disabled` 只禁用这个按钮，插槽里的操作由应用管理            |
| `back` 事件、`.requestBack()` | 点按或调用方法触发可取消事件。是否切换页面、关闭面板或先确认未保存内容由应用决定                       |
| `sticky`、`safe`              | `sticky` 让标题栏贴住所在滚动区域顶部，支持 `--grow-nav-top` 偏移。`safe` 额外考虑设备顶部和两侧安全区 |
| `label`、`.focus()`           | `label` 给导航区域命名，`.focus()` 聚焦已启用的内置返回按钮                                            |

标题左右都预留较宽一侧所需的距离，两端按钮宽度不同也能保持真正居中。如果中间剩余空间不足，标题会单独排在下一行。样式部件为 `bar`、`start`、`title`、`end`、`back`。安全区建议见[移动适配笔记](./research/20-26.md)。

## grow-fab · 悬浮操作按钮

```html
<section style="max-height: 240px; overflow: auto">
  <p>今天想记录什么？</p>
  <output id="picked">可以添加文字或照片。</output>
  <grow-fab
    id="add"
    label="添加记录"
    actions='[{"value":"note","label":"写笔记","icon":"edit"},{"value":"photo","label":"添加照片","icon":"photo"}]'
  >
  </grow-fab>
</section>
<script type="module">
  import './appbar.js'
  const fab = document.querySelector('#add')
  fab.addEventListener('action', (event) => {
    document.querySelector('#picked').textContent = '已选择 ' + event.detail.label
  })
</script>
```

把组件放在滚动容器的**最后一个子项**。默认贴住容器底部，自身占用布局空间。滚到末尾时最后一条内容可以完整出现在按钮上方。嵌在普通卡片中时，使用 `inline` 让组件随内容一起排列。

- 没有配置动作时，按钮触发 `activate`。提供 `actions` 后，按钮控制展开和收起。`label` 是触发器的可访问名称，默认“新建”。
- `.open`、`.show()`、`.close()`、`.toggle()` 控制展开状态。`toggle` 事件的 `detail.open` 给出当前结果。`disabled` 禁用并收起。`.focus()` 和 `.click()` 操作主按钮。
- 键盘激活时聚焦第一项可用操作。方向键、Home 和 End 负责移焦，Enter 或空格激活。Esc 收起并将焦点还给主按钮。点到组件外或将焦点移出时自动收起，保留外部焦点。

**与分享面板共用的动作格式**

`actions` 接受 JSON 数组，也可以给 `.actions` 赋对象数组。每项提供 `value`、`label`，可选 `icon`、`disabled`。请使用稳定、唯一的字符串值。读取数组会得到副本，修改选项后要把新数组赋回。

可用图标有 `plus`、`edit`、`camera`、`photo`、`scan`、`link`、`copy`、`message`、`save`、`download`、`more`、`back`、`close`、`delete` 和 `done`。未知名称回退到 `more`。

用户激活选项时，`action` 事件提供 `detail.value`、`label`、`icon`、`disabled` 和从 0 开始的 `index`。默认选中后收起。需要保留操作区时，在监听器中调用 `event.preventDefault()`。

## grow-share-sheet · 分享面板

```html
<grow-button id="openPreview">分享预览</grow-button>
<grow-share-sheet id="sheet" heading="分享歌单"> 山间清晨 · 12 首歌曲 </grow-share-sheet>
<output id="preview">请选一种方式</output>
<script type="module">
  import './grow-ui.js'
  import './appbar.js'

  const sheet = document.querySelector('#sheet')
  sheet.actions = [
    { value: 'link', label: '链接', icon: 'link' },
    { value: 'poster', label: '海报', icon: 'photo' },
    { value: 'save', label: '书签', icon: 'save' }
  ]
  document.querySelector('#openPreview').onclick = () => sheet.showModal()
  sheet.addEventListener('action', (event) => {
    document.querySelector('#preview').textContent = '本地预览 · ' + event.detail.label
  })
</script>
```

示例中的 `grow-button` 来自主入口，也可以换成应用已有的触发按钮。面板只展示应用提供的选项并报告选择。复制、保存和对外分享都需要应用明确实现。默认插槽适合放待分享内容的短摘要，交互操作放入 `actions`。

| 接口                               | 行为                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `heading`、`label`、`cancel-label` | 分别设置面板标题、动作组的可访问名称、取消按钮文字                                             |
| `.open`、`.show()`、`.showModal()` | 使用原生模态对话框打开。打开后触发 `grow-open` 并将焦点移到首个可用操作。`disabled` 阻止打开   |
| `action`、`.close(value = '')`     | 点选后默认使用动作值关闭。调用 `.close()` 可主动结束。只读的 `.returnValue` 在下一次打开时清空 |
| `cancel`                           | Esc、取消按钮或直接点遮罩发起取消。调用 `preventDefault()` 可保留面板                          |
| `close`                            | 关闭后通过 `event.detail.returnValue` 读取结果。卸载组件会清理滚动锁，不额外派发关闭事件       |

方向键可在可用操作之间循环，Tab 和 Shift + Tab 保持焦点在面板内。面板从下方进入，保留底部安全区。低矮屏幕可在面板内滚动。参考[浮层选择与焦点](./design/motion.md)。

## grow-keypad · 数字键盘

```html
<form id="record">
  <grow-keypad
    label="本次支出"
    prefix="¥"
    name="amount"
    min="0.01"
    max="500"
    precision="2"
    required
    done-label="记下"
    hint="每笔最多 500 元"
  ></grow-keypad>
</form>
<output id="receipt">仅在本页记录</output>
<script type="module">
  import './appbar.js'
  const keypad = document.querySelector('grow-keypad')
  keypad.addEventListener('done', (event) => {
    document.querySelector('#receipt').textContent = '本地记录 · ¥' + event.detail.value
  })
</script>
```

用于输入非负金额和数量。输入框可选择文字并在光标处编辑。以零开头的编码、自动填充和验证码请使用[验证码输入](./forms.md)。本组件不会提交订单或发起付款。

| 接口                                | 行为                                                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `value`、`.value`、`.valueAsNumber` | HTML 特性提供初值，当前值为十进制字符串，保留编辑中的小数点和末尾的零。数字属性在空值时读作 `NaN`        |
| `precision`                         | 最多保留的小数位数，默认为 2，范围 0–6。设为 0 时隐藏小数点，适合件数。整数与小数部分合计最多 15 位数字  |
| `min`、`max`                        | 最小值默认为 0，默认不设上限。输入越界时保留数值供修正，完成按钮停用。超出精度的追加按键不会改变已有数字 |
| `label`、`prefix`、`suffix`、`hint` | 设置可见标签、前缀、单位、辅助说明。前缀和单位不会写入表单                                               |
| `done-label`、`.doneLabel`          | 完成按钮的文字，默认“完成”                                                                               |
| `.press(key)`                       | 模拟键盘操作，支持 `'0'` 至 `'9'`、`'.'`、`'backspace'`、`'clear'`、`'done'`                             |
| `.clear()`、`.done()`               | 前者静默清空，后者尝试确认有效的非空值。确认成功返回 `true`，被阻止或校验失败返回 `false`                |

**编辑与确认**

1. 每次有效编辑立即触发 `input`。按退格删除选区或光标前一位，Home 和 End 到首尾。Esc 撤销本轮编辑并恢复上次确认值。
2. 点完成按钮或在数值框按 Enter 时触发可取消的 `done`。事件的 `detail.value` 是去掉末尾单独小数点的字符串，`detail.valueAsNumber` 是对应数值。调用 `event.preventDefault()` 可暂缓确认。
3. 默认确认成功且结果有变动时触发 `change`。应用按需执行后续处理。确认动作本身不会触发外层表单提交。

支持原生 `form` 关联、`name`、`required`、`disabled` 与 `form.reset()`。表单读取当前编辑值，校验状态可通过 `.validity`、`.checkValidity()` 和 `.reportValidity()` 获取。设置 `error` 或调用 `.setCustomValidity(message)` 可阻止确认，传空字符串清除。应用直接写入 `.value` 或重置表单不会触发操作事件。
