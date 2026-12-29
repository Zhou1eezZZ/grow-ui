# 长列表与滚动

先判断读者想找一段文字、一组记录，还是某一条已知的位置。长文档适合分段标记。联系人适合按字母或地区分组。大量同高曲目可以只渲染可见区域。已知总数、需要跨页核对的业务表格优先用[分页器](./navigation.md)。

以下三个组件共用独立的浏览器模块。页面只需导入一次。使用构建工具时可写 `import 'grow-ui/lists'`。

```html
<script type="module" src="./lists.js"></script>
```

**滚动边界**　所有列表均保留浏览器的原生滚动。不会接管整页的滚轮、触屏滑动和系统返回手势。`height` 是内部可滚动内容区的最大高度，单位为 px，工具栏与段落按钮在内容区外。外层可继续正常滚动。可通过只读的 `viewport` 获取内部滚动元素。

## grow-scroll-area · 带段落标记的滚动区

适合有明确小节的文档、说明或聊天记录。只有一屏内容时直接展示更简单。只想要原生滚动条时加 `native`。

```html
<grow-scroll-area height="140" label="步道手记">
  <section data-marker="出发">
    <strong>清晨出发</strong>
    <p>从车站出来，沿长堤向北。到栈桥尽头后，向左转入步道。</p>
  </section>
  <section data-marker="途中">
    <strong>午后休息</strong>
    <p>路过补给点后是最后一段坡道。山顶有两处可以远眺海面的平台。</p>
  </section>
  <section data-marker="返回">
    <strong>返回车站</strong>
    <p>沿东侧的缓坡下山，经过镇中心的广场，沿着路灯回到车站。</p>
  </section>
</grow-scroll-area>
```

| 接口                     | 行为                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `height`                 | 默认 240，取 80–1800。内容较短时按实际高度收拢                                                       |
| `label`、`aria-label`    | 标明区域用途。滚动条和段落导航共用这段名称作为前缀                                                   |
| `data-marker`            | 在小节元素上写短标题。按文档顺序生成入口，空值会读取元素文字                                         |
| `markers`、`activeIndex` | 读取标记名称数组和当前标记下标，从 0 开始。没有标记时下标为 -1                                       |
| `jumpTo(index)`          | 跳至指定小节，越界返回 `false`。接近结尾时按剩余高度限制滚动距离                                     |
| `refresh()`              | 自动响应尺寸、文字、标记增删。外部样式只改变内部排布而未改变总高度时，可以主动重测                   |
| `jump`                   | 用户点段落按钮或轨道上的对应标记时发出。`detail` 含 `index` 和 `label`。脚本定位和基础滚动不发该事件 |
| `part`                   | `frame`、`viewport`、`content`、`rail`、`thumb`、`tick`、`markers`、`marker`                         |

**怎样操作**　拖动细滑块时，指针可以移出轨道，松开或取消就停止拖动。单击轨道也能定位。可用 Tab 聚焦内容区，使用原生滚动键。独立滑轨支持上下键、PageUp、PageDown、Home、End 和空格。各段另有可聚焦按钮，无需完成拖拽才能到达。参见 [WCAG 拖拽动作的替代操作](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)。

**视觉与回退**　参考[第 032 期滚动条](./research/27-33.md)。普通状态下滑块宽 4 px，靠近或拖动时增至 8 px，实际指针通道宽 24 px。长度按可见比例计算，保留至少 32 px，最多约占轨道 40%。系统使用浮动滚动条时，停止滚动约 800 ms 后淡出，靠近或聚焦后恢复。粗指针、强制颜色、过矮的容器或显式 `native` 使用浏览器滚动条。水平溢出应交给单独的[数据表](./data.md)等容器处理。

## grow-index-list · 分组索引

按已知分组找城市、联系人或品牌。分组名由应用提供，组件按传入顺序显示，不推断中文拼音或替用户排序。

```html
<grow-index-list
  label="城市"
  height="224"
  value="bj"
  groups='[
    {"label":"A","items":["安庆","安阳"]},
    {"label":"B","items":[{"label":"北京","value":"bj"},{"label":"北海","value":"bh"}]},
    {"label":"C","items":["成都","长沙","重庆"]}
  ]'
>
</grow-index-list>
```

`groups` 接受 JS 数组或 HTML 特性中的 JSON 数组。每组为 `{ label, items }`。空组略过。组内条目格式与虚拟列表相同。`height` 默认 264，范围 96–1800。

- `currentGroup` 返回当前靠近视口起始边的组名。分组标题在滚动时吸顶，新组进入后接替旧组。
- 点侧边的字母只定位，不提交选择。方向键、Home 和 End 也可在侧栏移动。用户定位后发出 `jump`，`detail.index` 为可见分组的下标，`detail.label` 为组名。
- `jumpTo('B')` 或 `jumpTo(1)` 可主动跳到对应分组。找不到、整组不可用或列表禁用时返回 `false`。
- 点击条目，或在列表上用方向键移动后按回车、空格，才会产生 `change`。`detail.group` 是所在组的标签，`detail.index` 是全部非空分组展平后的下标。
- 可定制 `part` 包括 `frame`、`viewport`、`group`、`heading`、`index`、`letter`、`item`、`label`、`description`、`empty`。

该组件会渲染全部已载入的组和条目，适合能直接浏览的规模。分组很多时侧栏可独立滚动。目录很大时先给出搜索入口，或把筛选后的定高结果交给虚拟列表。参考[第 032 期侧边定位](./research/27-33.md)。

## grow-virtual-list · 定高虚拟列表

将条目数量和真实行高相乘，为原生滚动条预留完整轨道。只把可见行和前后缓冲行放进 DOM。滚动时保留两次视口重叠的行，移除离开的行，补上新进入的行。结构变化后重新计算行位置。

```html
<grow-virtual-list label="曲目" row-height="44" height="220" overscan="3" jump></grow-virtual-list>
<output>尚未选曲</output>
<script type="module">
  const list = document.querySelector('grow-virtual-list')
  list.items = Array.from({ length: 10000 }, (_, i) => ({
    value: 'track-' + (i + 1),
    label: '录音 ' + (i + 1)
  }))
  list.addEventListener('change', (event) => {
    document.querySelector('output').textContent = event.detail.label
  })
  list.scrollToIndex(5000, 'start')
</script>
```

示例中每屏有 5 个完整行。顶部范围为 `[0, 5)`，只能向后预留 3 行，因此渲染 8 行。滚到下标 5000 时，滚动距离为 220000 px，可见范围 `[5000, 5005)`，渲染范围 `[4997, 5008)`，共 11 行。滚动位置不是整行边界时，首尾部分可见的行也计入。

| 接口                            | 行为                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `items`                         | JS 数组或 HTML 特性中的 JSON 数组。条目格式见下文                                                        |
| `height`                        | 默认 264 px，取 96–1800                                                                                  |
| `row-height` / `rowHeight`      | 每行固定高度，默认 52 px，取 44–240。应能放下实际字号和副标题                                            |
| `overscan`                      | 视口前后各预留的行数，默认 4，取 0–50。快速滚动时可适当增加                                              |
| `visibleRange`、`renderedRange` | 分别返回可见和已渲染范围，`{ start, end }` 包含起点，不包含终点。下标从 0 开始                           |
| `scrollToIndex(i, align)`       | 默认按 `start` 定位。另支持 `center`、`end`、`nearest`。采用直接定位，越界返回 `false`。不会改变选中值   |
| `jump`                          | 显示序号输入和「前往」按钮。用户输入从 1 开始的序号，回车或点按定位。`jump` 事件带零基下标和条目名称     |
| `renderItem`                    | 可选 JS 函数，接收原始条目与下标，返回文本或一个新 DOM 节点。请保持固定高度和单一选择语义                |
| `part`                          | `frame`、`viewport`、`spacer`、`item`、`number`、`label`、`description`、`empty`、`tools`、`range`、`go` |

**热更新与恢复**　用新数组替换 `items`。原来的首个可见条目仍存在时，按稳定标识定位到它，并保留行内偏移。例如在列表开头插入一项，读者仍能继续看此前的曲目。路由卸载后返回时，宿主应先恢复数据和筛选，再用原标识查找并调用 `scrollToIndex`。原记录被删除时退到附近可用位置。

**适用边界**　全部数据仍驻留在应用内存中，虚拟化减少的是渲染节点数量。未渲染的内容无法通过浏览器页面查找完整检索。极长的轨道还受浏览器最大布局高度限制。高度差异明显、需要全文查找或含多个独立操作的记录，优先考虑分页或分批追加。相关取舍见[第 037 期](./research/34-37.md)。

### 两类选择列表的共同接口

简单条目可直接传字符串或数字。复杂条目传 `{ value, label, description, disabled }`，其中 `description` 和 `disabled` 可省略。标识统一转换为字符串。省略 `value` 时采用 `label`。空标识和重复标识的后续项不能选中。不要将可重复变化的标题当作持久标识。

- 用 `label` 或 `aria-label` 命名列表。`empty-text` 覆盖空文案。`disabled` 禁用定位和选择控件，保留阅读和滚动。
- `value` 是选中标识，`selectedItem` 返回原始条目或 `null`。`selectedIndex` 与 `activeIndex` 分别表示已选项和键盘浏览项的下标，没有对应项时为 -1。
- `focusIndex(i)` 聚焦并显示指定可用条目，返回是否成功。方向键、Home、End、PageUp 和 PageDown 可移动浏览位置，输入名称前缀也可定位。回车或空格确认。不会把焦点移到已经回收的行。
- 仅用户选中不同值时触发一次 `change`。`detail` 包含 `value`、`label`、`index`、`item`、`group`，虚拟列表的 `group` 为空字符串。脚本赋值和键盘浏览均不提交选择。这两个控件用于页内浏览，不自动向表单提交字段。
- 采用单选列表模式。行中不要嵌套链接、开关、按钮或输入框。需要独立操作时，把操作放在列表外，按当前选中值更新。参见 [WAI-ARIA 列表框模式](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)。
