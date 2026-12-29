# 文字与阅读

短文件名和路径需要保留辨认线索，长文章则需要交代当前位置和返回路径。这组控件可以绑定已有的文字、文章和滚动容器。各示例共用同一个原生模块，在页面中导入一次即可。使用构建工具时可写 `import 'grow-ui/reading'`。

```html
<script type="module" src="./reading.js"></script>
```

## grow-ellipsis · 单行文本省略

```html
<div style="width:min(100%,320px)">
  <grow-ellipsis
    id="episode"
    mode="middle"
    tail="12"
    text="海边电台_第十二期_冬季特辑_第三次校对_2026-12.wav"
  ></grow-ellipsis>
  <grow-copy for="episode" label="复制完整文件名"></grow-copy>
</div>
```

| 接口                      | 行为                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `text`                    | 完整的纯文本。优先使用该特性或属性，省略时读取元素内的文字。插入外部文字时给 `text` 赋值                          |
| `mode`                    | `end` 默认省略末尾。`start` 从开头省略，尽量保留版本号与扩展名。`middle` 保留两端                                 |
| `tail`                    | 仅 `middle` 使用。默认 0 表示大致平分可见字符，正整数指定希望保留的尾部字符数。空间特别窄时还要给起点和省略号让位 |
| `overflow`、`displayText` | 只读。分别给出原文是否超过单行宽度和当前显示文字。展开后 `displayText` 即完整原文                                 |
| `expanded`                | 展开为可换行的完整文字，收起时回到单行。实际可用宽度装得下原文时不显示按钮                                        |
| `refresh()`               | 手动重新测量。通常会自动响应字体加载、文字与容器尺寸的变化                                                        |
| `toggle`                  | 用户切换时发出，`detail.expanded` 标记新状态。程序赋值不重复通知                                                  |
| `part`                    | `line`、`content`、`value`、`preview`、`toggle`                                                                   |

组件先用实际字体测量原文，再决定是否保留展开按钮的空间。按[字素簇](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter)切分后查找能放下的最长组合，尽量保留组合表情和带重音的字符。触屏点箭头，键盘用回车或空格展开，按钮聚焦时按 Esc 收起。完整值始终可通过 `text` 读取。

**如何选型**　两个文件只差扩展名时用 `start`。目录和版本号都有意义时用 `middle`。多段正文请用[长文展开](./social.md)，避免把整篇文章塞进单行控件。省略属于视觉处理，不能用它来隐藏敏感数据。依据见[第 007 期混排与缩略](./research/01-10.md)和[第 029 期保留识别线索](./research/27-33.md)。

## grow-copy · 复制文本

```html
<code id="join-code">GROW-8A62</code>
<grow-copy for="join-code" label="复制邀请码"></grow-copy>
<grow-copy value="海边电台" label="复制节目名"></grow-copy>
```

`value` 可以直接提供要复制的字符串。没有显式值时，`for` 特性或 `htmlFor` 属性指向同一文档或 Shadow Root 中的元素 ID。组件在点击时读取内容，因此数据更新后不必再手工同步一份字符串。

- `grow-ellipsis` 取完整的 `text`，`grow-code` 取原始代码，原生输入框、文本域、下拉选择框、`grow-input` 和 `grow-textarea` 取当前值，普通元素取 `textContent`。两种来源均未指定时读取控件自身的文字。`label` 表示按钮文案，默认「复制」。
- `disabled` 阻止操作。`copy()` 返回 `Promise<boolean>`，只有浏览器确认写入后才返回 `true`。等待中再次触发不会重复写入。
- `state` 依次可能为 `idle`、`copying`、`copied`、`fallback` 或 `empty`。成功后短暂显示「已复制」，约 1.85 秒后恢复按钮文案。空值直接说明没有可复制的内容，不覆盖已有剪贴板。
- 成功触发 `grow-copy`，`detail.length` 为字符串的 UTF-16 长度。失败触发 `copy-error`，`detail.reason` 为 `empty` 或 `clipboard`。事件不携带原文。
- `part` 有 `button`、`caption`、`status`、`manual`、`close`。

[Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) 需要安全上下文，浏览器还可能要求直接用户操作或拒绝权限。写入失败时控件展示只读原文，可用系统复制命令或触屏长按。原焦点仍在控件内时会尝试选中文本。按 Esc 或关闭按钮可收起手动复制区。不要把不能明文展示的值交给此控件。只有复制动作，不会读取系统剪贴板。

## grow-reading-progress · 阅读进度

```html
<grow-reading-progress target="excerpt" label="阅读进度" show-value></grow-reading-progress>
<div
  id="excerpt"
  role="region"
  aria-label="文章节选"
  tabindex="0"
  style="height:120px;overflow:auto;line-height:1.8"
>
  <p>天还没亮，第一班船已经靠岸。码头书店刚刚开门。</p>
  <p>店里有一整架航海日志。纸页已经泛黄，扉页上留着许多海岛的邮戳。</p>
  <p>我挑了一本薄薄的诗集，坐到窗边。雾气散开时，远处的山脊才露出来。</p>
</div>
```

| 接口                       | 行为                                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `target`                   | 已有滚动容器的 ID，可带 `#`。JS 属性也接受元素引用。省略时跟随整页。目标若公开 `viewport` 元素，则使用内部滚动区 |
| `article`                  | 可选文章 ID。将进度限定到这段内容，从文章起点抵达阅读区上沿到文末进入视口。文章必须位于对应滚动容器中            |
| `offset`                   | 顶部遮挡高度，单位 px。局部容器默认 0。整页未提供时使用可用的 `--grow-safe-top`                                  |
| `label`、`aria-label`      | 为进度条提供可访问名称，建议包含文章名                                                                           |
| `show-value` / `showValue` | 显示百分比，预留固定数字宽度                                                                                     |
| `ratio`、`value`           | 只读。分别是 0–1 的精确比例和 0–100 的整数百分比。读取滚动事件后按帧更新                                         |
| `viewport`、`refresh()`    | 读取当前实际容器，主动重测高度和内容。自动观察容器尺寸、子项、字体和加载变化                                     |
| 外观                       | `part` 有 `base`、`track`、`fill`、`value`。`--grow-reading-height` 设置轨道高度，默认 5 px                      |

**进度怎样计算**　普通容器用当前滚动距离除以可滚动总距离。总距离等于内容高度减去视口高度。快到末尾时容许半个 CSS 像素的舍入误差。全部内容已在视口内时显示 100%。目标不存在或不可见时保留空轨道，显示破折号，等目标出现后再测量。

页面上另有封面和页脚时，可以只给正文容器写 `id="story"`，进度条用 `article="story"` 而不设置 `target`。该值只描述几何位置，不能证明用户读完了内容。参考[第 019 期滚动映射](./research/11-19.md)和 [scrollHeight 的边界](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollHeight)。位置变化直接反映在轨道上，停止滚动就停止，不追加惯性。

## grow-anchor · 章节导航

```html
<grow-anchor label="路线章节" target="route" offset="8"></grow-anchor>
<article id="route" tabindex="0" aria-label="沿岸步道" style="height:148px;overflow:auto;line-height:1.65">
  <h2 id="station">车站</h2>
  <p>从车站向南走，沿着老铁轨就能到达海边。</p>
  <h3 id="pier">栈桥</h3>
  <p>走过跨海栈桥，在右侧的观景台可以看到灯塔。</p>
  <h2 id="sunset" data-anchor="黄昏">黄昏的灯塔</h2>
  <p>日落后原路返回。</p>
</article>
```

`target`、`article`、`offset`、`viewport` 和 `refresh()` 与阅读进度共用同一套容器规则。导航会在指定范围内查找有 ID 的 `h2`、`h3` 和带 `data-anchor` 的元素。用简短的 `data-anchor` 值覆盖目录文字。标题需要稳定、唯一的 ID。隐藏或不可操作区域中的标题不进入目录。

- 默认横排。加 `vertical` 可用作宽屏侧栏，`--grow-anchor-height` 控制竖排目录高度上限。空间不够时只滚动目录本身。`label` 或 `aria-label` 指定导航名称。
- 上下或左右方向键移动链接焦点，Home 和 End 前往首尾。回车或空格确认后，滚动目标区域并将焦点移到标题。普通点击不会改写页面地址，适合已有哈希路由的应用。拖动或滚动阅读只改变高亮，不会抢焦点。
- `headings` 返回 `{ id, label }` 数组，`currentId` 是高亮标题的 ID。`goTo(id)` 按原始 ID 跳转，找不到时返回 `false`。用户点击或按键跳转后发出 `jump`，`detail` 含 `id`、`label`。
- `canGoBack` 表示是否有跳转记录。点回转箭头或调用 `back()` 恢复此前的段落和阅读偏移。标题已删除时按先前的滚动距离定位。单个实例最多保存 24 次位置，卸载或换容器后清空。跨路由恢复记录由应用管理。
- `part` 有 `nav`、`items`、`item`、`back`。

按[第 008 期长文导航](./research/01-10.md)的思路，扣除顶部遮挡后，以阅读区上方约 20% 为参考线。短尾节到不了参考线时，在滚动到底后标出最后一项。用 [`aria-current="location"`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current) 表达当前节。页面已经具备滚动容器时，直接绑定本组控件即可。还需要可拖滑块和轨道刻度时，再选择[长列表与滚动](./lists.md)中的滚动区。
