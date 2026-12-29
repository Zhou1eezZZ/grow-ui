# 状态与反馈

先区分用户需要知道什么。内容结构已经确定但还没到达时用骨架。短时、未知进度的任务用加载指示。能准确计量的任务用进度条。需要持续处理的问题留在原处。一次等待只保留一个主要信号。

下面的控件共用一个浏览器模块，可单独加载。使用构建工具时可写 `import 'grow-ui/feedback'`。官网上的示例如果还用到按钮、图标或滑杆，会同时引入对应的基础组件。

```html
<script type="module" src="./feedback.js"></script>
```

以下组件随页面的明暗主题更新。布尔特性以存在为真，关闭时移除特性。正文通过默认插槽传入，`heading`、`label` 等文本按纯文字显示。自定义事件均冒泡并可跨越 Shadow DOM。

## grow-alert · 行内提示

需要用户处理的失败要一直留在操作附近。例如，上传未完成时把「重试」和错误原因放在一起。一般提示使用温和的状态通知，急需注意的错误才加 `urgent`。参见[第 016 期](./research/11-19.md)与 [WAI-ARIA 提示模式](https://www.w3.org/WAI/ARIA/apg/patterns/alert/)。

```html
<grow-alert tone="error" heading="同步失败" closable>
  网络连接已断开。
  <button slot="action" type="button">重试</button>
</grow-alert>
<button id="review" type="button" hidden>查看上次错误</button>
<script type="module">
  const message = document.querySelector('grow-alert')
  const review = document.querySelector('#review')
  message.addEventListener('close', () => {
    review.hidden = false
    review.focus()
  })
  review.onclick = () => {
    review.hidden = true
    message.show()
    message.querySelector('button').focus()
  }
</script>
```

| 接口                   | 行为                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `tone`                 | `info`（默认）、`success`、`warning`、`error`。图标同时表达差别，文字应写明要点                      |
| `heading`              | 可选标题，省略则只显示正文                                                                           |
| `urgent`               | 把正文的 `status` 改为 `alert`，不会抢焦点。操作区独立于播报区                                       |
| `closable`             | 显示关闭按钮。只有可以暂时忽略或另有找回入口时才开启                                                 |
| `slot="action"`        | 重试、撤销、了解详情等真实控件。业务点击逻辑由宿主处理                                               |
| `close()`、`show()`    | 关闭使用 `hidden` 保留内容。成功关闭返回 `true`，已关闭或被阻止时返回 `false`。再次显示调用 `show()` |
| `beforeclose`、`close` | 前者可以 `preventDefault()`，后者仅在成功关闭后通知一次。直接改变 `hidden` 不触发事件                |
| `part`                 | `base`、`icon`、`body`、`message`、`heading`、`close`                                                |

上例演示关闭后如何恢复焦点。实际使用时将重试接到对应任务，成功后再切换状态。不要把关闭消息等同于修复问题。

## grow-progress · 条形和环形进度

```html
<grow-progress
  label="导入照片"
  max="80"
  value="24"
  value-text="共 80 张，已导入 24 张"
  show-value
></grow-progress>
<grow-progress ring aria-label="导出音轨" value="62" size="80" show-value></grow-progress>
<grow-progress label="正在整理文件"></grow-progress>
```

- `value` 为完成量，`max` 为正数，默认 100。显示值限定在 0 到上限之间。0 是有效进度，省略 `value`、传入无法解析的值或赋 `null` 才表示未知进度。
- `label` 可见，只有图形时提供 `aria-label`。`value-text` 特性或 `valueText` 属性用来说明实际单位。任务继续时要同步更新这段说明，或清空它恢复数值语义。
- `show-value` 特性或 `showValue` 属性显示整数百分比，未到终点不提前显示 100%。未知进度仅显示省略号，辅助技术也不会听到虚构数值。
- `ring` 显示环形，`size` 特性控制环的直径，默认 72 px，范围 24–320 px。显示百分比时最小 56 px。条形可用 `--grow-progress-height` 调整高度，默认 7 px。`tone="error"` 使用错误色，同时在旁边标明失败原因。
- `part` 有 `base`、`track`、`fill`、`ring`、`arc`、`label`、`value`。进度条只显示状态，不会触发业务请求或自动推进。

按[第 017 期等待状态](./research/11-19.md)，有可靠总量后再显示比例。短暂未知时保留阶段描述，长任务提供取消和失败恢复入口。减少动态效果时，确定进度直接更新，未知进度保留静态图形。

## grow-spinner · 加载指示

```html
<grow-spinner label="正在同步" size="20" delay="300"></grow-spinner>
```

`size` 是图形直径，默认 20 px，可取 12–96 px。`label` 给出旁边的文字，`aria-label` 可只给辅助技术使用，均省略时读作「加载中」。外部已有任务说明时可加 `decorative` 避免重复播报。`part` 为 `base`、`ring` 和 `label`。

`delay` 是显示前的等待毫秒数，默认为 0，范围 0–60000。挂载或移除 `hidden` 时开始计时。倒计时期间预留原位置，提前完成时设置 `hidden` 或移除节点即可。卸载会取消计时。离开可视区时暂停旋转。开启减少动态效果后保留文字和静态圆环。

[第 017 期](./research/11-19.md)建议独立指示先等约 300 ms，出现后争取稳定约 500 ms。组件不延迟真实结果，也不强制锁定按钮。由宿主阻止重复提交，并决定是否需要最短展示时间。

## grow-skeleton · 骨架占位

```html
<grow-skeleton avatar lines="2" label="正在读取节目">
  <a href="#episode">岸边电台 · 夜航</a>
</grow-skeleton>
<script type="module">
  const episode = document.querySelector('grow-skeleton')
  // 在真实内容可用时执行。
  episode.loaded = true
</script>
```

| 接口                   | 用法                                                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `lines`、`avatar`      | 默认三行，取 1–12 的整数。可添加直径 40 px 的头像占位                                                                            |
| `shape`、`height` 特性 | `shape="rect"` 为单块矩形，默认高 96 px。`shape="circle"` 为圆形，默认直径 44 px。`height` 取 8–720 px。这两种模式忽略行数与头像 |
| `loaded`               | 关闭时显示占位，默认插槽暂时不可见、不可聚焦。开启后显示原内容，保留节点                                                         |
| `label`                | 可选的加载播报文字。列表使用多块骨架时只给一个整体状态，避免逐行播报                                                             |
| `part`                 | `placeholder`、`avatar`、`lines`、`content`                                                                                      |

静态页头、筛选器和已知内容先显示。按真实行高、头像尺寸和图片比例预留空间。数据刷新时保留旧行，失败时在原位置换成可操作的错误说明。减少动态效果时不运行扫光。设计依据见[第 028 期布局偏移](./research/27-33.md)。

## grow-empty · 空状态

```html
<grow-empty heading="没有匹配的地点">
  试试其他关键词，或清空筛选条件。
  <button slot="action" type="reset" form="filters">清空筛选</button>
</grow-empty>
```

`heading` 默认「暂无内容」。默认插槽说明原因，`slot="icon"` 可以替换内置线稿，`slot="action"` 放置下一步操作。上例的重置按钮需要关联页面中 `id="filters"` 的筛选表单。`part` 有 `base`、`art`、`message`、`heading`、`description`。

首次使用时引导创建，筛选无匹配时保留查询条件并提供清除入口。列表已到底不应覆盖既有内容。网络失败也不等同于数据为空，应保留重试。参见[第 022 期空状态](./research/20-26.md)。

## grow-result · 操作结果

```html
<grow-result tone="success" heading="导出完成">
  共 12 张照片。
  <a slot="action" href="/exports">查看导出记录</a>
</grow-result>
```

`tone` 可设为 `success`（默认）、`error`、`warning` 或 `info`。省略 `heading` 时根据状态给出简短标题。默认插槽放结果说明，`slot="icon"` 替换状态图形，`slot="action"` 提供继续、查看或重试操作。`part` 有 `base`、`art`、`icon`、`message`、`heading`、`description`。

结果区域使用 `status`，不会自行跳转或移走焦点。结果应能回查，只有操作确实完成才展示成功。局部的可忽略结果可以使用更短暂的[轻提示](./api.md)，不必切换整页。参见[第 016 期](./research/11-19.md)。

## grow-notice-bar · 可暂停公告栏

```html
<grow-notice-bar label="展览公告" speed="38">
  本周六下午两场导览均需提前预约，请核对入场时间。
  <a slot="action" href="/schedule">日程</a>
</grow-notice-bar>
```

- `label` 或 `aria-label` 为公告区域命名。默认插槽只放文字，`slot="action"` 放固定的操作入口。不要让链接随正文移出视野。
- 铺得下一行时保持静止，不显示控制按钮。发生溢出后在首尾间平缓往返，首尾短暂停留。`speed` 为参考速度，默认约 42 px/s，范围 10–200。最短单程约 3 秒。
- `paused`、`pause()`、`play()` 控制暂停和继续。鼠标停在滚动文字上会暂时停住。手动暂停时离开再移回也不会自动恢复。用户通过按钮切换时发出 `change`，`detail.paused` 表示手动暂停状态。
- 减少动态效果时隐藏按钮、停止平移并显示完整换行文字。离屏暂停，内容和容器尺寸变化后重新测量。`part` 有 `base`、`track`、`viewport`、`message`、`toggle`。

参考[第 029 期空间不足](./research/27-33.md)。公告适合低风险的补充消息。付款时限、故障处置等必须看清的信息直接完整展示，避免依靠等待滚动来获取。
