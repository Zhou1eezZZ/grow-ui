# 数据与阅读

要比较多条记录，用表格。只看一条记录的属性，用键值列表。按时间回看内容用时间线，强调一个汇总值用统计指标。图片浏览和正文搜索另有独立控件。下面的示例共用一个浏览器模块，使用构建工具时可写 `import 'grow-ui/data'`。

```html
<script type="module" src="./data.js"></script>
```

简单静态数据可以通过 HTML 特性传入 JSON。动态内容直接给元素属性赋数组，更新时换一份新数组。字段内容按纯文本显示，不解释 HTML。用户操作的自定义事件会冒泡并穿过 Shadow DOM，程序赋值不会触发业务操作。

## grow-table · 数据表

适合需要按行查找、勾选和比较数值的场景。表头使用真实按钮，回车或空格切换排序。表格超宽时只有表格区域横向滚动。按 Tab 可进入滚动区域，再用方向键查看各列。

```html
<grow-table
  label="播放次数"
  selectable
  columns='[{"key":"title","label":"节目"},{"key":"plays","label":"播放","type":"number","sortable":true}]'
  rows='[{"id":"a","title":"海边电台","plays":18},{"id":"b","title":"山间日记","plays":7}]'
>
</grow-table>
```

也可以用 JavaScript 指定单元格的显示格式。格式函数只改变显示内容，排序仍按原值进行。

```js
const table = document.querySelector('grow-table')
table.columns = [
  { key: 'title', label: '节目', sortable: true, width: 140 },
  {
    key: 'plays',
    label: '播放次数',
    type: 'number',
    sortable: true,
    format: (value) => (value == null ? '—' : Number(value).toLocaleString('zh-CN'))
  }
]
table.selectedKeys = ['a']
table.addEventListener('sort', (event) => console.log(event.detail.order))
table.addEventListener('change', (event) => console.log(event.detail.selectedKeys))
```

| 接口                                               | 行为                                                                                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columns`                                          | 列描述数组，按数组顺序显示，首列作为行标题。每列需要唯一的字符串 `key`，`label` 默认使用该字段名                                                                                |
| `type`、`numeric`、`align`                         | 列描述中的 `type: 'number'` 或 `numeric: true` 启用数字排序、等宽数字和尾端对齐。纯数字列可自动识别，文本编号建议显式用 `type: 'text'`。`align` 可指定 `start`、`center`、`end` |
| `width`、`format`                                  | 列描述中的 `width` 为最小宽度，按 px 计，最高 1200。`format(value, row)` 只接受 JavaScript 函数，返回字符串或数字                                                               |
| `rows`                                             | 记录数组。单元格只取对象本身的字段，空值或缺失字段显示破折号。传入的原始数组和记录不参与重排或改写                                                                              |
| `row-key` / `rowKey`                               | 标识字段，默认 `id`。勾选时使用字符串形式的唯一值，数值 1 和字符串 "1" 视为同一个标识                                                                                           |
| `selectable`                                       | 显示勾选列。缺少标识、标识重复或具有 `disabled: true` 的记录不能勾选。表头复选框只改变当前可选记录                                                                              |
| `selected-keys` / `selectedKeys`                   | 初始 JSON 数组或动态数组。读取所有选中标识，包括未在当前页显示的项。`clearSelection()` 清空全部选择                                                                             |
| `selectedRows`、`sortedRows`                       | 只读。前者返回当前已载入且被勾选的记录，后者返回按当前顺序排列的全部已载入记录                                                                                                  |
| `sort-key` / `sortKey`、`sort-order` / `sortOrder` | 仅带 `sortable: true` 的列参与排序，方向为 `asc` 或 `desc`。`sortBy('plays', 'desc')` 主动排序，`sortBy(null)` 恢复原顺序                                                       |
| `label`、`aria-label`、`locale`                    | 给表格命名，`locale` 特性控制文本比较的语言。默认使用文档语言                                                                                                                   |
| `loading`、`empty-text`                            | 加载时设置忙碌状态，已有记录保持可见。没有记录时显示加载提示，结束后展示 `empty-text` 指定的空状态                                                                              |
| `sort`                                             | 用户点列标题时发出，`detail` 含 `key` 和 `order`。顺序为升序、降序、原顺序。恢复原顺序时 `key` 为空字符串，`order` 为 `null`                                                    |
| `change`                                           | 用户勾选后发出，`detail` 含 `selectedKeys`、`selectedRows`。表头一次全选只通知一次                                                                                              |

有机读顺序的日期可先转为时间戳，用 `format` 显示为当地日期。数值相同时保留原始次序，无效或缺失的数值在升降序中都置后。排序反馈用箭头和 `aria-sort` 表达，参考 [WAI-ARIA 可排序表格示例](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)。

**列表边界**　这里只对传入的记录排序。跨页排序要在数据源执行，保证相同条件下的顺序稳定。换筛选条件或账号后，按业务需要清理不再适用的选择。表头的「全部」只覆盖当前记录，选择服务器上的全部匹配结果需要额外确认。设置 `--grow-table-height` 可限高并在表格内部滚动，表头仍可见。需要分页时把[分页器](./navigation.md)放在滚动容器外。参见[第 037 期](./research/34-37.md)。

`part` 有 `viewport`、`table`、`head`、`heading`、`sort`、`body`、`row`、`select`、`cell` 和 `empty`。

## grow-descriptions · 属性列表

```html
<grow-descriptions
  label="照片信息"
  columns="2"
  divided
  items='[{"label":"镜头","value":"35 mm"},{"label":"曝光","value":"1/250 s"},{"label":"地点","value":"东侧栈道","span":2}]'
>
</grow-descriptions>
```

`items` 中每项使用 `label` 和 `value`，内部以 `dl`、`dt`、`dd` 组织。0、false 和缺失值各自保留含义。`columns` 指定最多几列，默认 2，范围 1–4。可选的 `span` 指定合并几列，自动限制在实际列数内。`divided` 给各项加一条细线。`label` 或 `aria-label` 给整组命名。`part` 有 `list`、`item`、`label`、`value`。

组件按自身可用宽度减列。宽度不超过 700、510、330 px 时，最多展示 3、2、1 列。长说明可以跨列，必要时保留原换行。避免同时叠加强边框、底色和分隔线。参见[第 033 期信息分组](./research/27-33.md)。

## grow-timeline · 时间线

时间线记录独立事件。演出安排、版本变更、相册手记都可以按时间回看。当前项只表示阅读或关注的位置，不会自动推断其他事件已经完成。

```html
<grow-timeline
  label="发布记录"
  current="2"
  items='[{"title":"试映","time":"周一","description":"收集第一轮反馈"},{"title":"公映","time":"周五","datetime":"2026-12-25"}]'
>
  <a slot="item-2" href="/show">查看场次</a>
</grow-timeline>
```

`items` 是事件数组，每项包含 `title`，可选 `description`、`time` 和 `datetime`。`time` 是要显示的时间，`datetime` 用于补充机器可读的 ISO 日期或时间。组件不解析时区，也不会自动排序。

`current` 从 1 开始，0 表示没有当前项。`reverse` 反转显示顺序，`current` 与 `slot="item-序号"` 始终指向原数组位置。修改顺序或重新请求数据后，应按业务标识更新当前项。`label` 或 `aria-label` 为列表命名。`part` 包括 `list`、`item`、`marker`、`header`、`title`、`time`、`description`。

根据[第 015 期连续性](./research/11-19.md)，调整展示方向时保留用户正在看的内容。时间线只记录已知事件，含明确前后依赖的表单过程更适合[步骤条](./navigation.md)。

## grow-statistic · 统计指标

```html
<grow-statistic
  label="本周收听"
  value="1248.5"
  digits="1"
  unit="分钟"
  compare-label="较上周"
  change="18.6"
></grow-statistic>
```

| 接口                          | 说明                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| `label`、`aria-label`         | 可见的指标名称。应说明观察窗口或统计口径                                                                 |
| `value`、`formatted`          | 原始数值和只读格式化文本。输入缺失或无效时显示破折号并隐藏比较信息。真实零值照常显示                     |
| `locale`、`digits`、`compact` | 按区域格式化数字，默认用文档语言。固定小数位数 0–12，默认 0。紧凑格式会自带缩写单位，避免重复写进 `unit` |
| `prefix`、`unit`、`suffix`    | 数值前缀、单位和补充后缀。如 `prefix="¥"`、`suffix="/份"`                                                |
| `change`                      | 相对变化的百分数。12.5 显示上升 12.5%，-3 表示下降 3%。0 显示持平。省略或赋 `null` 表示没有可比数据      |
| `compare-label`、`inverse`    | 比较标签默认「同比」。指定 `inverse` 时下行使用正向颜色，适合等待时间等指标。箭头始终表达真实方向        |

组件只显示给定的比较值，不推断基期或计算增幅。基期为零或口径发生变化时应省略 `change`。数值随数据直接更新，避免一屏指标同时跳动。参见[第 035 期数字动效](./research/34-37.md)。

默认插槽可放数据来源或口径注释。`--grow-statistic-size` 调整主数字字号。`part` 有 `base`、`label`、`amount`、`prefix`、`value`、`unit`、`suffix`、`comparison`、`comparison-label`、`change`。

## grow-waterfall · 瀑布流布局

```html
<grow-waterfall label="画廊" columns="3" min-width="156" gap="12">
  <img src="./images/morning.webp" alt="清晨的街道" width="480" height="640" />
  <img src="./images/coast.webp" alt="海边栈道" width="640" height="400" />
  <img src="./images/rain.webp" alt="屋檐下的雨滴" width="600" height="540" />
</grow-waterfall>
```

每个直接子元素占一个格子，按源顺序放进当前最短的一列。高度相同则从阅读起始边开始。实际 DOM 顺序保持不变，键盘访问按源码顺序进行。可以放不同高度的卡片或图片，布局会管理各直接子元素的 `slot`。不要在这些子元素上另行分配插槽。

- `columns` 为列数上限，默认 3，范围 1–12。`min-width` 特性或 `minWidth` 属性是期望的最小列宽，默认 180 px，范围 48–1400 px。比一列还窄时自动铺满单列。
- `gap` 控制行列间距，默认 12 px，范围 0–96 px。`columnCount` 读取当前列数。`label` 或 `aria-label` 为列表命名。`part` 为 `list`、`item`。
- 容器宽度、子项高度、增删和 `hidden` 变化会触发重排。可调用 `layout()` 主动重测。先给图片写真实宽高或指定展示比例，避免加载后大幅改变后续项目位置。
- 组件只负责排布，不接管滚轮，不自动请求下一批。带有页脚的页面为用户保留到达页底的方式。大量内容应在应用层分页或虚拟化。返回时恢复筛选、已加载的数据和阅读锚点。参见[第 028 期布局偏移](./research/27-33.md)与[第 037 期长列表](./research/34-37.md)。

## grow-highlight · 关键词高亮

```html
<grow-highlight keywords="海风,晨光">晨光照亮码头，海风带来潮气。</grow-highlight>
<script type="module">
  const result = document.querySelector('grow-highlight')
  result.text = 'C++、A+B 和 [示例] 均按字面查找。'
  result.keywords = ['C++', 'A+B', '[示例]']
  console.log(result.count)
</script>
```

正文可来自 `text` 特性或属性，也可使用元素内部的纯文本。给外部数据赋值时使用 `result.text`，不会将字符串作为页面标记执行。`keywords` 接受逗号、中文逗号分隔的字符串或字符串数组，HTML 也可以传入 JSON 数组。需要匹配本身含逗号的短语时用数组。

默认忽略大小写，开启 `case-sensitive` 或设置 `caseSensitive` 可区分大小写。关键词按字面匹配，空词忽略。同一起点优先选择较长词，已标记的范围不重复占用。`count` 为本次命中次数。`part` 有 `text`、`match`。

只突出匹配片段，保留原来的大小写、标点和位置。高亮利用弱底色与下缘标记，强制颜色下保留下划线。它适合短摘要和当前结果列表，长文全文检索、分词和模糊匹配由业务搜索层完成。参见[第 008 期文档浏览](./research/01-10.md)。
