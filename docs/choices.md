# 选择与级联菜单

用选择器保存一个字段的值，用菜单执行动作。三个控件共用定位、键盘和指针路径判断。按需引入 `grow-ui/choices`，在静态网站中用同名的 `choices.js`。样例无需额外样式。

## grow-cascader · 级联选择器

[体验配送地区与斜移保护](https://zhou1eezzz.github.io/grow-ui/#components/cascader) · [放进购物流程](https://zhou1eezzz.github.io/grow-ui/#scenes/shop)

```html
<form id="delivery">
  <grow-cascader id="area" name="area" label="收货地区"
    placeholder="选择省 / 市 / 区" required searchable clearable>
  </grow-cascader>
</form>
<script type="module">
  import './choices.js'
  const field = document.querySelector('#area')
  field.options = [
    { label: '浙江省', value: 'zj', children: [
      { label: '杭州市', value: 'hz', children: [
        { label: '西湖区', value: 'xihu' },
        { label: '滨江区', value: 'binjiang' }
      ]},
      { label: '宁波市', value: 'nb', children: ['海曙区', '鄞州区'] }
    ]},
    { label: '江苏省', value: 'js', children: [
      { label: '南京市', value: 'nj', children: ['鼓楼区', '玄武区'] }
    ]}
  ]
  field.path = ['zj', 'hz', 'binjiang']
  field.addEventListener('change', e => {
    const { value, path, labels } = e.detail
    console.log(value, path, labels)
  })
</script>
```

**提交规则**　拿「浙江 → 杭州 → 滨江」作例子。停在杭州只浏览下一层，外部字段保持原值。选择滨江后回显完整路径，表单只提交最后一个代号。若各分支使用了重复代号，建议提交时另外读取 `.path`。收起中间层、返回上一级、取消和按 Esc 都不改值。

| 接口 | 行为 |
| --- | --- |
| `.options` 或 `options` | JS 传数组，HTML 特性传 JSON。每项是字符串、数字或含 `label`、`value` 的对象。子项写在 `children`，可附 `description` 和 `disabled`。禁用父节点同时禁用其子项 |
| `.value` | 读写末级值，统一为字符串。写入时匹配第一个可用叶节点。空值或找不到时不显示假选项 |
| `.path`、`.labels` | 按完整字符串代号数组读写路径。只读 `.labels` 返回每一层的可读名称 |
| `value`、`name`、`required`、`disabled` | `value` 特性提供表单重置基准。动态写入用 JS 属性。支持 `form` 指定外部表单 ID |
| `label`、`aria-label`、`placeholder`、`separator` | 对外名称、仅辅助名称、无选择时的提示、路径分隔符。推荐保留可见标签 |
| `searchable` | 输入路径名称或代号，用空格分隔多个检索词。只在本地已提供的选项中筛选。输入法组词中按 Enter 不会误提交 |
| `clearable`、`.clear()` | 有值时提供独立清除按钮。清除是一次用户变更，脚本静默重置请直接赋空值 |
| `error`、`.validity`、`.checkValidity()`、`.reportValidity()` | 非空 error 在原位显示并使表单校验失败。清除错误用 removeAttribute。必填时中间层不能通过校验 |
| `show-aim` | 桌面调试选项，在指针靠近下一级时绘制安全三角，仅作演示。正式页面通常省略 |
| `.show(focus = false)`、`.hide(restore = true)`、`.open` | 主动展开、收起和读写展开状态。展开时传 true 进入键盘模式，收起传 false 不强行拉回焦点 |
| `input`、`change` | 实际选择变化才按该顺序各触发一次。两者的 `detail` 都有 value、values、path、labels。表单 reset 与程序赋值不发变更事件 |
| `grow-open`、`grow-close` | 浮层展开、关闭时各触发一次。支持冒泡和跨 Shadow DOM |
| 样式部件 | `label`、`frame`、`trigger`、`clear`、`panel`、`search`、`list`、`item`、`back`、`empty`、`hint`、`aim` |

**输入与退路**　鼠标悬停 220 ms 才进入分支，离开整组后保留 360 ms 容错。键盘按方向键纵向移动，Home 与 End 跳到两端，向右展开、向左返回，RTL 交换方向。Enter 或空格确认，Esc 取消并还焦。触摸或可用宽度不足时只展示一列，顶部保留上一级名称，可逐层返回。

**数据边界**　选择器使用本地数据，提交值需由业务校验。选项内容作为文本插入。请给相邻项稳定、非空的唯一标识。切换数据源时选择器会重新核对现值。对整国行政区等超大型数据，宜由业务先筛选或分批提供。

## grow-select · 下拉选择

[试用单选与多选](https://zhou1eezzz.github.io/grow-ui/#components/select)

```html
<grow-select label="我的歌单" name="mood" multiple clearable searchable value='["night"]'>
  <option value="night">夜晚</option>
  <option value="ambient">氛围</option>
  <option value="acoustic">原声</option>
</grow-select>
<script type="module" src="./choices.js"></script>
```

- 沿用级联选择器的字段名、校验、开关、搜索、清除、显隐事件与浮层部件。普通下拉只显示一列，也可以通过 `.options` 提供结构化数据。
- 省略 `multiple` 时，确认即关闭。多选时，点同一项再次取消，保留面板继续选择。读写 `.values` 字符串数组；`.value` 只表示第一项。
- 多选在表单中提交多个同名值。使用 `new FormData(form).getAll('mood')`。无选择时不提交该项。
- 需要自由输入时用自动补全。选项少、短且固定时优先用分段选择。参见[第 020 期](./research/20-26.md)。

## grow-menu · 多级动作菜单

[体验向收藏夹归档](https://zhou1eezzz.github.io/grow-ui/#components/menu)

```html
<grow-menu label="移到收藏夹" hover></grow-menu>
<output></output>
<script type="module">
  import './choices.js'
  const menu = document.querySelector('grow-menu')
  menu.options = [
    { label: '设计', value: 'design', children: ['图标', '排印', '动效'] },
    { label: '自然', value: 'nature', children: ['雪山', '海浪'] },
    { label: '稍后再读', value: 'later' }
  ]
  menu.addEventListener('select', e => {
    document.querySelector('output').textContent = e.detail.labels.join(' / ')
  })
</script>
```

动作通过 `select` 交给应用。事件含 `value`、`label`、`path`、`labels`。每次激活都执行，不存表单值，按钮名称保持不变。动作可加 `danger: true` 提示风险，实际的二次确认或撤销由应用决定。默认点击打开，`hover` 允许悬停触发。支持 `label` 或默认插槽、`disabled`、`searchable`、`show-aim`、`.open`、`.show()`、`.hide()` 和两种显隐事件。

## 从安全三角到实际可用空间

[第 002 期的斜移案例](./research/01-10.md)与[第 025、026 期](./research/20-26.md)共同决定菜单的时空行为。

1. 打开时先量可见视窗，四周留 16 px。固定导航或底部工具栏可用 `--grow-safe-top`、`--grow-safe-bottom` 增加像素留空。主菜单与触发器相隔 8 px，下面不足时向上。左右展开按剩余宽度调整。只在空间允许时展示多列。
2. 用上一次鼠标位置和子面板靠近父层的上下角组成三角。指针向子层推进、仍在三角内且靠近交界处时，跳过路过的行，原分支继续亮着。左右菜单对称处理，纵向移动和向外退回不受保护。
3. 父层的保护走廊宽度约为面板的 43%，限制在 56–90 px。停在保护区超过约 1.2 秒就按新意图处理。进入子层或离开后取消待处理的切换。热区逻辑和动画时长彼此独立。
4. 浮层借助浏览器顶层绕开卡片的裁剪。关闭后移除文档事件、计时器与观察器。减少动态时保留意图判断，去掉不必要的缩放和移动。
