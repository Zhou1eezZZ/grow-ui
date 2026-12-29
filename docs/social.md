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
- 展开时记录邻近滚动容器的位置。用户滚到下方再收起时恢复原阅读位置。减少动态效果时直接切换高度。费用、限制与重要风险不要折叠。参见[第 037 期长列表与折叠](https://vibedesign.tips/zh/037-long-lists/)。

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

```html
<grow-number id="steps" value="1250" min-digits="6" locale="zh-CN">
  <span slot="suffix">步</span>
</grow-number>
<button type="button" id="add">增加 350 步</button>
<script type="module">
  const steps = document.querySelector('#steps')
  document.querySelector('#add').onclick = () => {
    steps.value += 350
  }
</script>
```

| 接口                       | 说明                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| `value`                    | 目标数值，默认 0。使用 JavaScript 数值范围内的安全量级，金额和计量计算交给业务层          |
| `locale`、`digits`         | 使用 `Intl.NumberFormat` 本地化，默认采用文档语言。固定小数位数为 0–12，默认 0            |
| `compact`                  | 按语言使用紧凑单位。缩写单位改变时在同一位置交替淡化                                      |
| `duration`                 | 毫秒，默认 380，范围 0–2400。设为 0 直接切换                                              |
| `min-digits` / `minDigits` | 最少为数字保留多少个 `ch`，取 0–24，默认 0。考虑小数点和千分位后再留足空间                |
| `formatted`、`quiet`       | 只读 `formatted` 给出最终格式化字符串。`quiet` 关闭实时播报，适合高频更新或外层已有说明时 |
| 插槽和部件                 | 单位放 `slot="prefix"` 或 `slot="suffix"`。`part` 有 `number`、`value`、`motion`          |

默认使用等宽数字。首次渲染直接就位，后续更新从当前中间值接向最新值，不排队重放。单位保持在数值轨道之外。显示层用短暂的绘制内容完成计数，真实文本只保留最终值，复制和读屏不会得到动画中间帧。隐藏页面和减少动态效果下直接落定。

参见[第 035 期数字动效](./research/34-37.md)。每秒更新多次的数字、需要精确比对的表格与财务结果建议禁用计数过渡。这里的组件实现了计数、小幅确认和格式切换，未包含翻页钟。
