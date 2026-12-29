# 日期与筛选

将 `pickers.js` 放在示例页面旁，即可独立使用这五种控件。安装项目归档后，打包工具也可通过 `import 'grow-ui/pickers'` 加载。需要收起成一行的日期框时，参见[日期选择](./forms.md)。两者共用同一份月历。

这些控件可配合原生表单使用。`name` 指定提交字段，`value` 设置初值，`.value` 读写当前字符串。通过属性赋值及 `form.reset()` 更新状态时不额外派发操作事件。通用接口如下。

| 用途                 | 接口                                                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 标签、说明与错误提示 | `label`、`aria-label`、`hint`、`error`。传空字符串清除自定义错误                                                           |
| 限制编辑             | `disabled`、`readonly`、`required`。JS 使用 `.disabled`、`.readOnly`、`.required`。禁用控件不提交                          |
| 表单与焦点           | `.form`、`.labels`、`.focus()`、`.blur()`。可通过 `form` 特性指定外部表单 ID                                               |
| 约束校验             | `.validity`、`.validationMessage`、`.willValidate`、`.checkValidity()`、`.reportValidity()`、`.setCustomValidity(message)` |
| 状态事件             | `input` 与 `change` 冒泡并跨越 Shadow DOM。直接监听控件时从 `event.currentTarget` 读取当前状态                             |

## grow-calendar · 月历与日期区间

```html
<grow-calendar
  id="stay"
  label="入住与离店日期"
  name="stay"
  mode="range"
  required
  month="2027-03"
></grow-calendar>
<output id="nights" aria-live="polite">请选择入住日期</output>
<script type="module">
  import './pickers.js'
  const stay = document.querySelector('#stay')
  stay.addEventListener('input', () => {
    const message = !stay.start
      ? '请选择入住日期'
      : !stay.complete
        ? '请选择离店日期'
        : stay.days > 0
          ? '共 ' + stay.days + ' 晚'
          : '住宿至少需要一晚'
    document.querySelector('#nights').textContent = message
  })
</script>
```

**快速定位**　点顶部年份，在 12 个年份中选择，或用两侧箭头前后翻 12 年。要跳到较早的年份，可在“输入年份”中填写后点“前往”或按 Enter。选好年份会出现全年 12 个月。点击顶部月份也可直接打开月份视图，在这里用左右箭头逐年切换。

选择月份后回到日期网格。点“今天”可直接定位到设备本地的今天。若今天在可选日期之外，该按钮停用。浏览年份、月份和定位今天都只改变视图。尚未确认的日期区间会保留，选齐后才形成完整值。

默认单日模式选一次即可。`mode="range"` 先选一端，再选另一端，控件会按日期顺序排列。选齐后再次点按任意日期可重新开始。允许首尾同一天，若产品要求至少住一晚，请额外检查 `days > 0`。

| 接口                                                    | 行为                                                                                                      |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `value`                                                 | 单日用 `YYYY-MM-DD`，区间用 `YYYY-MM-DD/YYYY-MM-DD`。区间只选一端时，当前值暂为该日期，表单暂不提交此字段 |
| `min`、`max`                                            | 最早和最晚可选日，含边界。格式为 `YYYY-MM-DD`。日期超出范围时不可选                                       |
| `step`                                                  | 以天为单位，默认 1。以最早日期、初始日期或 1970-01-01 为步长起点。不满足步长的日期不能选中                |
| `.view`、`.showYears()`、`.showMonths()`、`.showDays()` | 当前视图分别为 `years`、`months` 或 `days`。调用对应方法可打开该视图                                      |
| `.today()`                                              | 定位今天，不改变当前值                                                                                    |
| `month`                                                 | 当前显示月份，格式为 `YYYY-MM`。省略时优先显示选中日所在月，否则从本地今天开始，并限制在可用范围          |
| `locale`、`first-day`                                   | 默认地区为 `zh-CN`，默认周一起。0 代表周日，1 代表周一，依次到 6。对应属性为 `.firstDay`                  |
| `.start`、`.end`                                        | 只读日期，未选时为空字符串。单日模式读取 `.start`                                                         |
| `.complete`、`.days`                                    | 是否选齐，以及首尾相差的自然日数。按日历日期计算，跨越夏令时也不按当地小时数除以 24                       |
| `.previousMonth()`、`.nextMonth()`、`.clear()`          | 切换可见月份或清空选择。翻页保留已选日期                                                                  |

每次点选都会触发 `input`，选齐或点“清空”时另触发 `change`。两者的 `detail` 均含 `value`、`start`、`end`、`complete` 和 `days`。

方向键移动一天或一周，Home、End 跳到本周首尾，Page Up、Page Down 切换月份，加 Shift 切换年份。空格或 Enter 确认。指针悬停只预览范围。年、月视图中也能用方向键、Home 与 End 移动，Page Up 和 Page Down 翻页。按 Esc 返回日期网格。

## grow-range · 双端滑杆

```html
<script type="module" src="./pickers.js"></script>
<grow-range
  label="每晚预算"
  name="budget"
  min="0"
  max="1800"
  step="50"
  low-label="最低房价"
  high-label="最高房价"
  value="350,950"
  prefix="¥"
></grow-range>
```

- `min`、`max`、`step` 默认为 0、100、1。`value` 使用逗号分隔两个数，未设置时取整个区间。JS 可直接设置 `.values = [350, 950]` 或单独读写 `.low`、`.high`。
- `prefix` 和 `suffix` 控制显示的单位。表单提交的是 `350,950` 这样的数值对。`low-label`、`high-label` 分别给两个滑块命名。
- 点轨道移动较近的一端，或逐个聚焦滑块后用方向键、Home、End 调整。上下限允许重合，拖动中不会互换角色。
- 拖动时用 `input` 更新预览，松开且数值发生变化时用 `change` 提交。按 Esc 或收到指针取消时回到本次拖动前的值，必要时通知预览恢复，不提交变更。

## grow-color-picker · 颜色与 HEX

```html
<script type="module" src="./pickers.js"></script>
<grow-color-picker
  label="日程颜色"
  name="color"
  value="#39E6BE"
  presets="#39E6BE,#56AEFF,#A38BFA,#FF818B,#FFB648,#121920"
></grow-color-picker>
```

左侧色块唤起系统取色器，也可以输入 HEX 或直接点预设颜色。接受三位或六位十六进制代码，可省略 `#`。有效值统一读作带井号的大写六位色值，例如 `#abc` 会得到 `#AABBCC`。默认色值为 `#39E6BE`。输入错误时保留草稿供修改，校验失败；本版只处理不透明颜色。

`presets` 接收逗号分隔的色值或 JSON 数组，JS 可赋字符串数组。无效项和重复项会被过滤。`.copy()` 复制当前 HEX，返回 `Promise<boolean>`。成功时触发 `grow-copy`，`event.detail.value` 为色值。浏览器拒绝写入时会选中文字，便于手动复制。

## grow-password · 显示切换与输入提示

```html
<script type="module" src="./pickers.js"></script>
<grow-password
  label="密码试填"
  placeholder="请输入示例字符"
  strength
  autocomplete="new-password"
  hint="请勿在演示中输入真实密码"
></grow-password>
```

`.visible` 控制是否显示明文，默认隐藏。点按显示按钮时保留输入位置并派发 `grow-visibility`，只传递 `event.detail.visible`。禁用、移除组件或重置表单都会恢复隐藏状态。支持 `placeholder`、`autocomplete`、`inputmode`、`minlength`、`maxlength` 和 `pattern`，也可使用 `.select()` 选择内容。

开启 `strength` 后显示可选提示。`.score` 为 0 到 4，0 表示尚未输入。该提示只参考字符数量和不同字符的数量，不判断密码是否安全，也不参与表单约束。真实产品请根据登录或注册场景设置 `autocomplete`，避免在 HTML、日志和事件数据中留下密码。

## grow-autocomplete · 可自由输入的候选补全

```html
<script type="module" src="./pickers.js"></script>
<grow-autocomplete label="旅行目的地" name="destination" placeholder="输入城市名" clearable>
  <option value="西安">西安</option>
  <option value="西宁">西宁</option>
  <option value="厦门">厦门</option>
</grow-autocomplete>
```

适合城市、搜索词、最近使用的名称等允许用户另填内容的字段。若值必须来自列表，请使用[选择器或级联选择](./choices.md)。

| 接口                          | 行为                                                                                                                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`                     | 可写入 JSON、字符串数组或 `{ value, label?, description?, disabled? }` 对象数组。未指定时读取子级 `option`。选中后写入 `value`，可用 `label` 和 `description` 显示完整说明 |
| `limit`                       | 最多展示的匹配项数，默认 8，可设置为 1 到 100                                                                                                                              |
| `empty-text`                  | 无匹配项时的说明，用户原始输入仍保留                                                                                                                                       |
| `clearable`、`.clear()`       | 显示清空按钮或静默清空文本                                                                                                                                                 |
| `.open`、`.show()`、`.hide()` | 读取或设置浮层状态。打开和收起时分别触发 `grow-open` 与 `grow-close`                                                                                                       |
| `grow-select`                 | 用户确认一条候选项后，`detail` 中提供 `value` 和 `option`。输入不在列表内的文字不会触发此事件                                                                              |

按候选项的值、标题和说明筛选，忽略大小写。上下键跳过禁用项，Enter 确认当前高亮项。Esc 或 Tab 收起并保留原文。输入法组词期间暂停筛选和确认。输入焦点留在原来的文本框，浮层根据滚动容器和视口空间调整位置。
