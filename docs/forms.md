# 表单与输入

本组独立提供 11 个标签，覆盖 10 种输入场景。每个示例可单独放在与 `forms.js` 同目录的 HTML 页面中运行。使用项目安装归档时写 `import 'grow-ui/forms'` 即可注册本组。输入框、开关、复选框、普通滑杆和分段选择见[组件接口手册](./api.md)。

### 共用的表单接口

除作为子项的 `grow-radio` 外，每个控件都通过 `ElementInternals` 关联原生表单。将控件放在 `<form>` 内，或通过 `form="表单ID"` 指定归属。

| 接口                                                                   | 行为                                                                                                                        |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `name`、`label`、`hint`                                                | 名称用于提交，标签始终可见，说明显示在字段下方。不显示标签时提供 `aria-label`                                               |
| `required`、`disabled`                                                 | 布尔特性，可用同名 JS 属性设置。禁用字段或外层 `fieldset` 时，控件停止交互并退出提交与校验                                  |
| `value`、`.value`                                                      | HTML 特性设置初值，JS 属性读写当前字符串。`form.reset()` 回到初值。文件选择的例外见对应章节                                 |
| `error`、`.setCustomValidity(message)`                                 | 自定义错误替换提示并阻止正常提交。传入空字符串清除。修改字段或重置表单后，应用可按业务规则自行清除错误                      |
| `.form`、`.labels`、`.validity`、`.willValidate`、`.validationMessage` | 只读的表单、关联标签及约束校验信息                                                                                          |
| `.focus()`、`.blur()`、`.checkValidity()`、`.reportValidity()`         | 管理焦点和校验。后两者返回布尔值，`reportValidity()` 同时请求浏览器显示反馈                                                 |
| `input`、`change`                                                      | 用户编辑或确认时触发，均冒泡并跨越 Shadow DOM。直接监听组件时读 `event.currentTarget.value`。通过属性赋值与表单重置保持静默 |

文本、搜索、步进、评分、验证码、标签、日期和时间支持 `readonly`，对应 `.readOnly`。只读的值仍参与提交。布尔特性按有无判断，`disabled="false"` 仍表示禁用。

## grow-textarea · 多行输入

```html
<script type="module" src="./forms.js"></script>
<grow-textarea
  label="个人简介"
  name="bio"
  rows="2"
  autosize
  max-rows="5"
  maxlength="80"
  hint="主页上可见"
  placeholder="最近在听什么？"
></grow-textarea>
```

- `rows` 初始为 3。开启 `autosize` 后随文字和可用宽度调整高度，达到 `max-rows` 后转为框内滚动。默认上限为 8 行，最低为初始行数。JS 使用 `.rows`、`.maxRows` 和 `.autosize`。
- `count` 显示已用长度，设置 `maxlength` 时自动显示已用长度和上限。按原生输入的 UTF-16 代码单元计数，一个表情可能占多个单位。
- 支持 `placeholder`、`autocomplete`、`inputmode`、`minlength` 和 `maxlength`。JS 使用 `.minLength`、`.maxLength` 和 `.select()`。多行初值可直接赋给 `.value`。

## grow-radio-group · 单选组

```html
<script type="module" src="./forms.js"></script>
<grow-radio-group label="歌单可见范围" name="visibility" value="friends" required>
  <grow-radio value="all">公开</grow-radio>
  <grow-radio value="friends">互相关注的朋友</grow-radio>
  <grow-radio value="self">仅自己</grow-radio>
</grow-radio-group>
```

将选项放在组的直接子级。默认纵排，添加 `row` 可横排并在空间不足时换行。组的 `.options` 返回选项数组。组的 `value` 优先于选项的 `checked` 初值。没有匹配的可用选项时，当前值为空字符串，表单不提交此项，`required` 校验失败。

Tab 进入已选项或第一项可用选项。方向键循环选择并跳过禁用项，Home 和 End 跳到首尾。空格确认选择。用户变更时在组上监听 `input` 或 `change`。

## grow-radio · 单选项

```html
<script type="module" src="./forms.js"></script>
<grow-radio-group label="播放音质" name="quality" row>
  <grow-radio value="standard" checked>标准</grow-radio>
  <grow-radio value="lossless">无损</grow-radio>
  <grow-radio value="studio" disabled>母带</grow-radio>
</grow-radio-group>
```

单选项使用默认插槽或 `label` 提供文字。给每一项设置非空、唯一的 `value`，省略时取去除首尾空白的文字。用 `disabled` 停用单项。`.checked` 读写当前选择，`.focus()` 与 `.click()` 聚焦和激活原生单选按钮。`name` 和 `required` 写在组上。

## grow-stepper · 数量步进器

```html
<script type="module" src="./forms.js"></script>
<grow-stepper label="电影票" name="tickets" min="1" max="6" step="1" value="2" required></grow-stepper>
```

点按两侧按钮、按上下方向键，或直接编辑数字。默认初值 1，`min` 默认 0，`max` 默认不设上限，`step` 为正数，默认 1。直接编辑时保留中间输入，确认后将越界数字限制到边界。输入不符合步长的值时可通过 `.validity.stepMismatch` 检查。

`.valueAsNumber` 读写数值，空值读作 `NaN`。`.stepUp(n)` 和 `.stepDown(n)` 使用原生数字输入规则，默认一次改变一档，支持小数步长。`--grow-stepper-width` 调整控件宽度，默认 178px。

## grow-rating · 星级评分

```html
<script type="module" src="./forms.js"></script>
<grow-rating label="这次体验如何？" name="score" max="5" value="4" clearable></grow-rating>
```

`max` 控制星级上限，默认 5，最多 10。用 `.valueAsNumber` 读写整数。0 表示未评分，表单不提交此项。`required` 要求至少选一颗星。

指针悬停只预览，点按或使用方向键才改变评分。开启 `clearable` 后出现清空按钮，也可按 Delete 或 Backspace 清空。展示已有评价时可设置 `readonly`。

## grow-pin-input · 验证码输入

```html
<grow-pin-input id="pickup" label="取件码" name="code" length="6" required></grow-pin-input>
<script type="module">
  import './forms.js'
  const pin = document.querySelector('#pickup')
  pin.addEventListener('grow-complete', () => {
    pin.hint = '六位数字已填齐'
  })
  pin.addEventListener('input', () => {
    if (pin.value.length < pin.length) pin.hint = ''
  })
</script>
```

- `length` 取 4 到 8，默认 6。保留数字和前导零，可粘贴带空格或短横线的整串数字。点按已有数字可单独替换。`.select()` 全选，`.clear()` 清空。
- 单个原生输入框使用 `inputmode="numeric"` 和 `autocomplete="one-time-code"`。系统是否提供自动填充由浏览器和设备决定。`mask` 可将数字显示为圆点。
- 用户填满新的一串数字时派发 `grow-complete`。事件不携带验证码副本。组件只负责采集数字与长度校验，是否通过验证由业务端判断。

## grow-tag-input · 标签输入

```html
<script type="module" src="./forms.js"></script>
<form id="preferences">
  <grow-tag-input
    label="音乐偏好"
    name="genre"
    value="爵士,电子"
    max="5"
    placeholder="添加曲风"
  ></grow-tag-input>
</form>
```

输入后按 Enter、中文或英文逗号，或点加号提交。支持粘贴用逗号或换行分隔的多项内容。输入法选词期间不提交。点按标签可移除，空输入框中按退格移除最后一项。

| 接口                                            | 说明                                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| `value`、`.values`                              | 前者使用逗号分隔，后者读写字符串数组。去掉首尾空白和重复项，保留首次出现的顺序      |
| `max`                                           | 限制可添加的标签数，默认不限。粘贴时超出上限的内容保留在草稿框                      |
| `.addTag(text)`、`.removeTag(text)`、`.clear()` | 新增和删除返回是否改变列表。清空同时移除草稿                                        |
| 表单与事件                                      | 只提交已确认的标签。用户改变列表才派发 `input` 和 `change`。`required` 要求至少一项 |

同一个名称可以提交多次。上例用 `new FormData(document.querySelector('#preferences')).getAll('genre')` 读取。

## grow-search · 可清空的搜索框

```html
<grow-search id="songs" label="搜索歌单" placeholder="输入歌单名称"></grow-search>
<output id="keyword"></output>
<script type="module">
  import './forms.js'
  const field = document.querySelector('#songs')
  const status = document.querySelector('#keyword')
  field.addEventListener('search', (event) => {
    status.textContent = event.detail.value
  })
  field.addEventListener('clear', () => {
    status.textContent = ''
  })
</script>
```

- `input` 用于输入预览。按 Enter、点放大镜或调用 `.search()`，通过校验后才派发 `search`。关键词保留原始空格，读取 `event.detail.value`。
- 有内容时，按 Esc、点清空按钮或调用 `.clear()` 会清空内容，派发 `input`、`change`、`clear` 并把焦点留在输入框。仅需静默同步时写 `.value = ''`。
- 支持 `placeholder`、`autocomplete`、`inputmode`、`minlength`、`maxlength` 和 `.select()`。输入法确认候选词时不会触发搜索。

## grow-date-picker · 日期选择

日期框与[独立月历](./pickers.md)共用同一套年月和日期视图。引入 `forms.js` 就能打开，无需额外请求模块。点按日期框，或聚焦后按 Enter、空格或上下方向键。弹出的 grow-ui 月历继承所在区域的主题。

```html
<script type="module" src="./forms.js"></script>
<grow-date-picker
  label="纪念日"
  name="anniversary"
  value="2021-09-17"
  hint="点年份可直接输入四位年份"
></grow-date-picker>
<grow-date-picker label="旅行日期" name="trip" mode="range" value="2027-03-30/2027-04-03"></grow-date-picker>
```

- **换年或换月**　点标题中的年份，可按 12 年翻页或直接输入年份再按 Enter。选中年份后进入月份视图。点标题中的月份可直接选月。点“今天”定位到今天，原有选择不变。
- **提交**　单日模式点选一次即确认。区间模式先选一端，再选另一端，自动按日期顺序排列。只有选齐且结果改变才向外层表单发送一次 `input` 和一次 `change`。点“清空”直接移除已选日期。
- **取消**　按 Esc、点“取消”或点面板外都会放弃临时选择。表单重置时收起面板并恢复初值。禁用或只读时不能打开月历。
- **浮层**　优先在输入框下方展示，空间不足时翻到上方或在安全区内居中，短屏可在面板内滚动。使用 `--grow-safe-top`、`--grow-safe-bottom` 给固定栏预留空间。

| 接口                                      | 说明                                                                                                                               |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `mode`、`value`                           | 默认 `single`，值为 `YYYY-MM-DD`。设置 `range` 后使用 `YYYY-MM-DD/YYYY-MM-DD`                                                      |
| `min`、`max`、`step`                      | 最早和最晚日期均包含在内，步长以天为单位，默认 1。优先以有效的 `min` 为起点，其次用初始日期，再回退到 1970-01-01。区间两端分别检查 |
| `placeholder`、`locale`、`first-day`      | 空值提示、月历显示地区和每周起始日。0 为周日，默认 1 代表周一                                                                      |
| `.start`、`.end`、`.complete`、`.days`    | 读取已确认的首尾日期、是否选齐及相隔的自然日数。浮层内未确认的第一天不会覆盖这些值                                                 |
| `.open`、`.showPicker()`、`.hidePicker()` | 控制月历。收起不提交。打开和收起时分别派发 `grow-open` 和 `grow-close`                                                             |
| `.valueAsDate`、`.valueAsNumber`          | 与日期输入的 UTC 零点转换一致，空值分别为 `null` 和 `NaN`。区间模式对应开始日期，移动已完整的区间时保留天数                        |
| `.stepUp(n)`、`.stepDown(n)`              | 向后或向前移动 n 个步长，默认 1。程序赋值和步进不主动派发编辑事件                                                                  |

只需要年月日时直接读取 `.value`，避免把 UTC 零点转换为本地时间时跨日。面板的年份输入仅用于定位。应用监听外层的日期框即可。

## grow-time-picker · 时间选择

```html
<script type="module" src="./forms.js"></script>
<grow-time-picker
  label="到店时间"
  name="arrival"
  value="15:30"
  min="09:00"
  max="18:00"
  step="900"
  hint="每 15 分钟一个时段"
></grow-time-picker>
```

`value`、`min`、`max` 使用 24 小时制的 `HH:mm`，需要秒时可写 `HH:mm:ss`。`step` 以秒为单位，默认 60。`.valueAsNumber` 返回从午夜开始经过的毫秒数。时间值本身不含日期或时区。时间选择仍使用设备的时间面板，并保留 `.valueAsDate`、`.stepUp(n)`、`.stepDown(n)` 和 `.showPicker()`。浏览器面板可能允许选取不符合步长的时间，提交前可用 `.checkValidity()` 复核。

## grow-file-picker · 文件选择与图片预览

```html
<script type="module" src="./forms.js"></script>
<grow-file-picker
  name="photos"
  label="添加照片"
  multiple
  preview
  accept="image/png,image/jpeg,image/webp"
  hint="选择后只在本机预览"
></grow-file-picker>
```

- 点击或拖入文件后，用 `.files` 读取原生 `FileList`。`multiple` 允许一次选择多个文件。再次选择会替换整批，点按列表中的移除按钮可删除单项。`.clear()` 或表单重置会清空列表。
- `preview` 为常用位图生成本地缩略图，移除或断开组件时释放对象 URL。组件不主动上传文件。通过 `new FormData(form).getAll('photos')` 可取得全部已选文件。
- `accept` 支持以逗号分隔的扩展名或 MIME 类型。文件格式提示与前端校验仅供交互反馈，接收文件的服务端仍需检查上传内容。避免给 `value` 指定本机路径。
