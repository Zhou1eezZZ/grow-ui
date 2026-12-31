# 内容与社交

这组组件适合成员列表、相册、聊天和移动端设置。组件负责显示状态和交互，宿主负责数据来源、身份权限和持久化。下列示例从同一个浏览器模块注册，使用构建工具时可写 `import 'grow-ui/social'`。

```html
<script type="module" src="./social.js"></script>
```

将示例中的图片地址换成项目自己的资源。布尔特性以存在为真，关闭时移除特性。自定义事件会冒泡并穿过 Shadow DOM，程序赋值不会模拟用户点击。组件不依赖外部字体、头像服务或动画框架。

## grow-avatar · 头像

```html
<grow-avatar name="赵小雨" src="./portraits/rain.webp" status="online"></grow-avatar>
<grow-avatar name="Mira Chen" size="52" color="lilac" square></grow-avatar>
```

| 接口                       | 说明                                                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `name`                     | 成员姓名。图片缺失或失败时，中文取末两个字，多个英文单词取首尾单词的首字母。省略姓名时退到人物轮廓                               |
| `src`、`state`             | 可选图片地址。只读状态依次可能为 `empty`、`loading`、`ready`、`error`。成功或失败会发出 `load`、`error`，`detail.src` 是对应地址 |
| `size`、`square`           | 直径默认 44 px，取 20–180 px。`square` 使用圆角方形                                                                              |
| `color`                    | 文字头像底色，可选 `mint`、`blue`、`peach`、`lilac`，省略时按姓名稳定分配                                                        |
| `status`                   | `online` 在线、`away` 离开、`busy` 忙碌、`offline` 离线。省略时不显示标记                                                        |
| `aria-label`、`decorative` | 名称可覆盖默认姓名，状态会附在名称后。旁边已有同样可读信息时用 `decorative` 避免重复播报                                         |
| `part`                     | `base`、`frame`、`initials`、`image`、`status`                                                                                   |

头像框从首帧开始占据稳定位置。网络返回时只改变图片透明度。换图后迟到的旧请求不会覆盖新图。头像本身没有点击行为，需要进入主页时用带名称的原生链接承托。参见[第 028 期布局偏移](./research/27-33.md)。

## grow-avatar-group · 头像组

```html
<grow-avatar-group max="2" label="共同编辑">
  <grow-avatar name="小叶" color="peach"></grow-avatar>
  <grow-avatar name="周宁" color="blue"></grow-avatar>
  <grow-avatar name="陈一凡" status="online"></grow-avatar>
  <grow-avatar name="苏知"></grow-avatar>
</grow-avatar-group>
```

直接子元素使用 `grow-avatar`。`max` 为可见头像个数，默认 3，取 1–100。`size` 为统一尺寸，默认 44 px，取 24–120 px。`label` 或 `aria-label` 指明这一组人的关系。`avatars` 返回未被用户隐藏的头像数组，`hiddenCount` 是超出上限的人数。

点击余数按钮或按回车、空格切换 `expanded`，在原位列出收起的成员。按 Escape 收起并把焦点还给按钮。`toggle` 事件的 `detail` 包含 `expanded` 和 `hiddenCount`。人数不足上限时按钮自动消失。`part` 有 `base`、`faces`、`more`、`list`。

头像的重叠程度以仍能辨认首字母为限。若成员列表很长，给出完整成员页或搜索入口。收起的头像仍在 DOM 内，不应拿它代替分页或权限过滤。参见[第 029 期空间不足](./research/27-33.md)。

## grow-favorite · 喜欢与收藏

```html
<grow-favorite aria-label="喜欢" count="128"></grow-favorite>
<grow-favorite icon="bookmark" label="收藏" checked></grow-favorite>
<script type="module">
  const favorite = document.querySelector('grow-favorite')
  favorite.addEventListener('change', (event) => {
    const { checked, count } = event.detail
    console.log(checked, count)
  })
</script>
```

- `icon` 默认 `heart`，可切换为 `bookmark`。`label` 是可见文字，只有图标和数字时可用 `aria-label`。按钮用 `aria-pressed` 表达状态。
- `checked` 控制是否选中。`count` 省略或赋 `null` 时不显示计数。用户切换会让已有计数加一或减一，下限为 0。`disabled` 禁用交互。
- 用户点击或用回车、空格触发一次 `change`，`detail` 包含 `checked` 和 `count`。程序修改 `checked` 不会连带改写计数，服务端返回后可分别同步。`part` 有 `button`、`mark`、`label`、`count`。
- 图标在选中时先填色，再轻弹并扩散一圈轮廓。外部只更新数字时不会重播整套动作。减少动态效果时直接显示结果。

按[第 035 期数字变化](./research/34-37.md)区分本人操作和其他人的更新。乐观提交失败时恢复点击前的选中值和计数。若用户已再次操作，应先确认失败响应仍对应最后一次意图。参见[第 017 期乐观更新](./research/11-19.md)。

## grow-chip · 标签

```html
<grow-chip>新上架</grow-chip>
<grow-chip selectable selected value="photo">摄影</grow-chip>
<grow-chip removable value="music">音乐</grow-chip>
```

默认只展示内容。`selectable` 启用切换，`selected` 表示选中，`removable` 加入独立的移除按钮。两种能力可以并存，`disabled` 同时禁用。`value` 默认取去掉首尾空白后的文本。要和筛选条件关联时使用稳定标识。文字放默认插槽，图标标签提供 `aria-label`，不要在标签里嵌套链接或其他按钮。

选择改变时触发 `change`，`detail` 含 `value`、`selected`。点击移除或在标签内按 Delete / Backspace 时先发出可取消的 `remove`，`detail.value` 标识当前标签。默认移除节点并尝试把焦点交给相邻项。框架管理节点时，在监听器中调用 `event.preventDefault()`，再更新自己的数组和焦点。`requestRemove()` 走同样流程，返回是否接受移除。`part` 有 `base`、`label`、`remove`。

可多选、需随表单提交的偏好更适合[复选框](./api.md)。标签不会自动提交表单。选型参考[第 020 期](./research/20-26.md)。

## grow-chat-bubble · 消息气泡

```html
<grow-chat-bubble name="木子" time="19:10"
  ><grow-avatar slot="avatar" name="木子" size="36" decorative></grow-avatar>周六见？</grow-chat-bubble
>
<grow-chat-bubble mine position="first">好呀。</grow-chat-bubble>
<grow-chat-bubble mine position="last" status="failed" time="19:11">我去买车票。</grow-chat-bubble>
```

| 接口                | 说明                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `mine`、`name`      | `mine` 将本人消息放在行尾一侧。`name` 指定读屏可用的发送者名称，默认使用「我」或「对方」                      |
| `time`              | 已按业务时区格式化的时间文本，省略则不占位置                                                                  |
| `position`          | 同一发送者连续消息按 `first`、`middle`、`last` 缩小相邻圆角。单条用 `single` 或省略                           |
| `status`            | `sending`、`sent`、`read`、`failed` 分别显示发送中、已发送、已读、发送失败。省略时不显示回执                  |
| `disabled`、`retry` | 失败时才提供重试按钮。`disabled` 禁止重试。点击发出 `retry`，应用应立即切换到发送中并更新同一消息             |
| `animated`          | 仅对新插入的消息启用短距离入场，历史记录默认静止                                                              |
| 插槽与部件          | 正文放默认插槽，头像放 `slot="avatar"`。`part` 有 `row`、`body`、`message`、`meta`、`time`、`status`、`retry` |

消息按正常阅读顺序插入。应用负责记录消息 ID、控制重试去重和滚动锚点。用户向上翻历史时避免强行滚回底部。展示外部文本请使用文本节点。视觉取自[第 012 期消息材质](./research/11-19.md)中的纯色方向，保留清晰的发送方和分组关系。

## grow-typing · 输入状态

```html
<grow-typing label="阿青正在输入"></grow-typing> <grow-typing dots aria-label="正在整理回复"></grow-typing>
```

`label` 显示文字。只保留图形时可用 `aria-label`，均省略时读作「对方正在输入」。默认 5 × 5 点阵从中心向外依次变化。`dots` 使用三个圆点，`paused` 暂停。`part` 有 `dots` 和 `label`。

每个点只用于表现节奏，读屏区域只读文字。滚出视口时暂停，减少动态效果时保留静态图形。回复到达、任务失败或对方停止输入时移除该状态。用一个提示代表一段等待，不必每个字重新创建。见[第 012 与第 017 期](./research/11-19.md)。

## grow-read-more · 长文展开

```html
<grow-read-more lines="2" more-label="展开旅行手记">
  天刚亮，渔船就离开了码头。 我们沿着海岸一路向北。灯塔的窗户映着还没完全升起的太阳。
  回程经过早餐店，门口的蒸笼正冒着热气。 地图上的两公里，走走停停花了一上午。
</grow-read-more>
```

`lines` 为收起后保留的行数，默认 4，范围 1–50。`expanded` 控制展开，`collapsible` 只读，表示当前宽度下是否有折叠入口。按钮文字可由 `more-label` 和 `less-label` 特性配置。用户切换触发 `toggle`，读取 `detail.expanded`。`part` 有 `viewport`、`content`、`toggle`。

- 行数按内容区计算行高估算。文字、换行和简单行内强调适合此模式。整段文字仍可被辅助技术读取，渐隐只影响视觉。
- 短文直接展示。检测到链接、表单、可聚焦元素、表格或其他结构化块时也直接展示，避免隐藏仍然可操作的内容。需要逐项折叠请用[独立折叠项](./navigation.md)。
- 展开时记录段首在滚动区里的位置。收起时从最近的滚动区向外逐层校正，适用于卡片、[侧栏](./sidebar.md)等插槽中的文字。上方图片变高后也能保住段首，用户主动回到更上方时不强行往下拉。减少动态效果时直接切换高度。费用、限制与重要风险不要折叠。参见[第 037 期长列表与折叠](https://vibedesign.tips/zh/037-long-lists/)。

## grow-image · 图片

```html
<grow-image src="./photos/tide.webp" ratio="8/5" fit="cover" alt="海浪在岸边卷起" loading="lazy"></grow-image>
```

`src` 指定地址，`alt` 为有意义的图片填写替代文字。`ratio` 可写 `8/5`、`8:5` 或正数，缺省用 `4/3`。`fit` 默认 `cover` 裁切填满，`contain` 保留完整图片。`loading="lazy"` 使用浏览器延迟加载，首屏主图通常保留默认加载。`--grow-image-radius` 可调整圆角。

`state` 只读，分为 `empty`、`loading`、`ready` 和 `error`。加载成功或失败分别发出 `load`、`error`，`detail.src` 是发起加载的地址。失败后可点击「重试」或调用 `retry()`。重试前发出可取消的 `retry`，`detail.src` 为原地址。需要更新签名时可阻止默认操作并提供新地址。组件不会改写 HTTP 查询字符串，已有片段标识也会保留。`part` 有 `frame`、`image`、`placeholder`、`error` 和 `retry`。

尺寸与实际图片比例应匹配。图片本身渐现，周围内容不为加载结果重新排版。失败后保留原位置和恢复入口。参见[第 024 期图片加载](./research/20-26.md)与[第 028 期布局偏移](./research/27-33.md)。

## grow-cell · 列表行

```html
<grow-cell label="消息提醒" description="只接收关注成员的回复">
  <input type="checkbox" slot="trailing" aria-label="消息提醒" />
</grow-cell>
<grow-cell label="查看我的收藏" href="/saved"></grow-cell>
<grow-cell label="清理缓存" button value="12 MB"></grow-cell>
```

默认是静态容器，适合在 `slot="trailing"` 放开关等独立操作。`label` 或默认插槽显示主标题，`description` 补充说明，`value` 为尾部文字，`slot="leading"` 放图标或头像。设置了 `label` 时优先使用该属性，尾部插槽优先于 `value`。

设置 `href` 渲染真实链接，支持普通站内路径、HTTP(S)、邮件与电话地址。无 `href` 时，`button` 将整行变成按钮，监听原生 `click` 即可。`disabled` 禁用整行操作。整行可点击时，内部插槽只放静态内容，避免两个交互目标互相嵌套。静态行内的开关等控件由应用单独控制禁用状态。`part` 有 `base`、`body`、`label`、`description`、`trailing` 和 `arrow`。

高频列表保留标题的对齐线，次要信息可换行。参见[第 033 期信息分组](./research/27-33.md)。

## grow-number · 数字过渡

先决定数字为什么变。报告强调增长过程，按下数量按钮要看清增减方向，倒计时只需翻动发生变化的位。[打开八个数值场景](https://zhou1eezzz.github.io/grow-ui/#components/number)切换比较。

```html
<grow-number id="steps" value="1250" effect="count" min-digits="6" locale="zh-CN">
  <span slot="suffix">步</span>
</grow-number>
<grow-button id="add">增加 350 步</grow-button>
<script type="module">
  import 'grow-ui/register/number'
  import 'grow-ui/register/button'

  const steps = document.querySelector('#steps')
  document.querySelector('#add').onclick = () => {
    steps.value += 350
  }
</script>
```

### 选择动作

可以写 `effect="roll"`，也可以设置 `el.effect = 'roll'`。首次渲染、仅修改格式或切换动作都直接显示当前值。下一次数值改变时使用新动作。

| `effect` | 默认时长 | 行为与适用时机                                                                                                               |
| -------- | -------: | ---------------------------------------------------------------------------------------------------------------------------- |
| `auto`   |   380 ms | 保留原来的自动判断。一般变化连续计数，最小精度附近的增减附带轻微回弹，紧凑单位变化时交替淡化。省略或写入未知名称都走此模式。 |
| `count`  |  1200 ms | 报告和统计。首次从快到慢，后续从眼前的中间值接续，数值不越过目标。                                                           |
| `roll`   |   700 ms | 余额或积分。只滚动有变化的数字，先低位后高位，相邻变化列错开约 45 ms。很短的时长或很多列会限制总延迟。                       |
| `slide`  |   380 ms | 数量和合计。增加时旧值向上退出，减少时向下，移动约七成行高。                                                                 |
| `pop`    |   420 ms | 本人点按后的确认。直接显示新值，数字轻弹到约 1.21 倍后收稳。                                                                 |
| `morph`  |   460 ms | 单位或格式变化。原位交替淡化，旧值略收、新值略放，移动中轻微虚化。                                                           |
| `flip`   |   560 ms | 时间等离散读数。先收旧上页，再落新下页，未变化的位保持静止。只渲染传入的值，不自行计时。                                     |
| `none`   |     0 ms | 实时流或需要精确对比的表格。始终直接显示最终值。                                                                             |

```html
<grow-number id="balance" value="12480.50" effect="roll" locale="en-US" digits="2" min-digits="10">
  <span slot="prefix">¥</span>
</grow-number>
<grow-number id="seconds" value="60" effect="flip" min-digits="2" quiet>
  <span slot="suffix">秒</span>
</grow-number>
```

给余额写入 `15080.50` 时末尾的 `.50` 留在原位。给秒数先后写入 `59` 和 `58`，第一次两位一起翻，第二次只有个位翻动。`roll` 与 `flip` 遇到符号或紧凑单位变化会改用整组交替，避免把正负号、单位或分隔符当成数字滚动。

### 格式、更新与可访问性

| 接口                       | 说明                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `value`                    | 目标数值，默认 0，限制在 JavaScript 安全整数的量级。计算与舍入策略由业务层负责。                      |
| `locale`、`digits`         | 使用 `Intl.NumberFormat`，默认采用文档语言。固定小数位数 0–12，默认 0。                               |
| `compact`                  | 按语言使用紧凑单位。例如中文的 `1万` 和英文的 `10K`。                                                 |
| `duration`                 | 毫秒，0–2400。显式设置会覆盖模式的默认时长。设为 0 立即更新。`none` 始终为 0。                        |
| `min-digits` / `minDigits` | 最少保留 0–24 个 `ch`，默认 0。对齐读数时给符号、小数点和千分位留足空间。此属性不补前导零。           |
| `formatted`、`quiet`       | 只读 `formatted` 是最终格式化字符串。`quiet` 关闭实时播报，适合倒计时、高频更新或外层已有提示的场景。 |
| 插槽和部件                 | 前后单位用 `slot="prefix"` 或 `slot="suffix"`。公开部件为 `number`、`value`、`motion`。               |

真实文本在写入时立即更新。临时笔画不参与选择或读屏，复制时只有一份最终数字。连续改值会取消旧轨迹。逐位效果在打断时短暂保留当前画面交接，不排队回放。连续四次显示变化、相邻间隔都短于 140 ms 时，从第四次起直接更新并暂停逐次播报。间隔拉长后的新值恢复正常策略。后台页面和系统开启减少动态时直接落定。

普通计数与静态显示不请求额外脚本。滚轮、上下滑动、轻弹、整组交替和翻页在首次需要时加载同一个 `number-motion.js`。直接托管浏览器版时请保留分发目录结构。加载失败会回到最终值，下一次符合条件的更新可再尝试。

参考[第 035 期数字动效](./research/34-37.md)。计数采用限速的三次曲线。滚动最后约三成时间用于回正，翻页以约 300 px 透视绕行高中线转动。建议用 `9 → 10 → 9`、`999 → 1,000`、符号切换与小数精度变化检查自己的字体和可用宽度。
