# 导航与布局

切换内容、展开段落、选择目录和翻页解决的是不同问题。先判断用户接下来要做什么。如果只是从几个值里选一个，使用[分段选择](./api.md)。要同时改变下方的内容区域时，再用标签页。

下面的示例共用一个浏览器模块。在 HTML 中按实际部署路径引入一次即可。通过构建工具接入时可写 `import 'grow-ui/navigation'`。组件使用内置的主题令牌，可独立加载。

```html
<script type="module" src="./navigation.js"></script>
```

`disabled`、`manual` 等布尔特性以存在为真，关闭时移除特性。用户操作产生的自定义事件均冒泡并可跨越 Shadow DOM。程序赋值用于同步状态，不额外触发业务事件。监听组合控件时先检查 `event.target`，避免把面板内部表单的变化当作导航操作。

## grow-tabs · 标签页

同一位置一次显示一块内容。未选中的页保留原节点，切回时输入值、子组件状态和事件监听都还在。

```html
<grow-tabs label="收件箱" value="recent">
  <grow-tab label="最近" value="recent">三条新消息</grow-tab>
  <grow-tab label="草稿" value="draft">
    <label>批注 <input /></label>
  </grow-tab>
  <grow-tab label="归档" value="archive" disabled>正在同步</grow-tab>
</grow-tabs>
```

| 接口                             | 用法                                                                                                     |
| -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `label` 或 `aria-label` 特性     | 给整组命名。页面有多组标签时，名称应能区分                                                               |
| `value`                          | 当前内容的字符串标识。未指定、值无效或命中禁用项时，显示第一项可用内容。全部禁用或没有子项时读到空字符串 |
| `manual`                         | 开启后，方向键只移动焦点，回车或空格提交。适合需要请求数据的页面                                         |
| `vertical`                       | 竖排标签，使用上下键。默认横排，使用左右键，支持从右到左布局                                             |
| `disabled`                       | 禁用整组切换，当前面板仍可阅读。面板里的表单由应用单独控制                                               |
| `tabs`、`selectedTab`、`focus()` | 读取直接子项数组、当前项或 `null`，将焦点移到当前标题                                                    |
| `change`                         | 用户切换后发出一次，`detail` 含 `value` 和 `previousValue`。点击已选项不重复通知                         |
| `part`                           | `tabs`、`tab`、`indicator`、`panels`、`panel`                                                            |

Home 和 End 到首尾。方向键会越过禁用项并从末尾回到开头。横排超宽时只在标签行内滚动。焦点与当前选项各有标记，减弱动态时指示线直接落位。

**设计依据**　[第 011 期与第 015 期](./research/11-19.md)讨论同屏移动和共享对象。在这里让一条选中线接续移动，文字和热区不跟着缩放。默认自动激活适合本地内容，手动激活参考 [WAI-ARIA 标签页模式](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)。

## grow-tab · 标签页子项

只能作为 `grow-tabs` 的直接子项。`label` 是按钮文字，`value` 是稳定标识，`disabled` 禁用本项，`selected` 只读。默认插槽放面板内容。`focus()` 和 `click()` 分别聚焦和激活对应标题。

```js
const shelf = document.querySelector('grow-tabs')
const tab = document.createElement('grow-tab')
tab.label = '收藏'
tab.value = 'saved'
tab.textContent = '这里是已收藏的文章。'
shelf.append(tab)
shelf.value = 'saved'
```

每项显式填写唯一且非空的 `value`。省略时会使用标签文字，翻译或改名可能让关联失效。父组件会分配内部 `slot`，不要把这个子项同时分发给其他插槽。标题只放文字，关闭按钮等独立操作应放到面板内。一个面板的可见性变化不会取消网络请求或停止业务计时，按需在父组的 `change` 事件里管理。

## grow-accordion · 折叠组

多个答案彼此独立、需要按标题选择时使用折叠组。商品费用、限制和取消条件等决定性内容保持展开。短段落能直接看完时不必折叠。参见[第 037 期长列表与折叠](https://vibedesign.tips/zh/037-long-lists/)。

```html
<grow-accordion label="下载帮助">
  <grow-disclosure label="支持哪些格式？" open>支持 PNG 和 JPEG。</grow-disclosure>
  <grow-disclosure label="如何保留原始尺寸？">导出时选择「原始尺寸」。</grow-disclosure>
</grow-accordion>
```

- 默认允许全部收起，至多同时展开一项。设置 `multiple` 后可并排比较多个答案。移除 `multiple` 时保留首个已展开项。
- `label` 或 `aria-label` 为组命名。`items` 返回直接子项，`collapseAll()` 收起全部，包括被禁用的子项。
- 在标题上按上、下键或 Home、End 可移动焦点，回车或空格展开。链接和输入框保留各自的键盘操作。
- 用户操作后，组发出 `change`。`detail.item` 为触发的 `grow-disclosure`，`detail.open` 为布尔状态。联动关闭的其他项不重复发事件。可用 `part="group"` 选择组内容器。

## grow-disclosure · 独立折叠项

```html
<grow-disclosure label="展开完整说明" level="2">
  <p>活动地点会随天气调整。</p>
  <a href="#schedule">查看日程</a>
</grow-disclosure>
```

`open` 控制展开，`disabled` 禁止用户切换，`label` 提供标题。需要图标和文字时用 `slot="label"` 替代标题文字，避免在标题内部再放按钮或链接。`level` 特性设置标题层级，取 1 至 6，默认 3。默认插槽放内容。`focus()` 和 `click()` 均作用于标题按钮。用户切换后触发 `toggle`，`detail.open` 给出新状态。外观部件为 `trigger`、`arrow`、`panel` 和 `content`。

折叠时内部区域立即失去键盘可达性。如果焦点还在内容中，先交还标题。展开和收起可以中途反向，减少动态效果时直接切换。标题很多时考虑拆分成几个主题，避免过长的区域导航。交互结构参考 [WAI-ARIA 折叠组模式](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)。

## grow-breadcrumb · 面包屑

```html
<grow-breadcrumb label="页面路径">
  <a href="/">首页</a>
  <a href="/albums">相册</a>
  <span>海边一日</span>
</grow-breadcrumb>
```

按从上级到当前页的顺序放入直接子元素。使用正常链接保留新标签页打开、复制地址等浏览器能力。最后一项自动带 `aria-current="page"`，动态添加节点后标记也会更新。组件使用子元素的 `slot` 分配位置，并管理末项的 `aria-current`。`label` 或 `aria-label` 为导航区域命名，`part` 有 `list` 和 `item`。

层级过长时允许换行。将当前位置写成完整文字，避免截掉区分版本的信息。分隔箭头只作装饰，阅读方向改变时镜像。相关模式见 [WAI-ARIA 面包屑](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)和[第 008 期文档布局](./research/01-10.md)。

## grow-pagination · 分页

[试用底片小窗](https://zhou1eezzz.github.io/grow-ui/#components/pagination)。向下滚到底片 025，页码栏始终在列表下方。切到第 2 页，首行应当是底片 026。切换筛选时回到第 1 页，翻页中途撤销请求时保留旧行。

适合订单、成员、账单等需要逐行核对或分享页码的位置。小模块将页码栏放在独立滚动区域下方。整页列表则将它放到列表末尾。页码栏不负责加载、排序或改写地址。

```html
<grow-pagination label="订单分页" total="238" page-size="25" page="3"></grow-pagination>
<script type="module">
  const pager = document.querySelector('grow-pagination')
  pager.addEventListener('change', (event) => {
    const { page, from, to } = event.detail
    console.log(page, from, to)
  })
</script>
```

| 特性 / 属性                         | 读取与边界                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `page`                              | 从 1 开始。超过总页数时读取最后一页，非法值回到 1                                               |
| `page-size` / `pageSize`            | 每页条数，默认 25，使用正整数                                                                   |
| `total`                             | 已知总数用非负整数。0 显示空记录并禁止翻页。省略或赋 `null` 表示总数未知                        |
| `has-more` / `hasMore`              | 仅未知总数时控制下一页是否可用，默认关闭                                                        |
| `pageCount`、`from`、`to`           | 只读。返回总页数和从 1 开始的闭区间。总数未知时三项为 `null`，总数为零时页数为 0、范围为 `null` |
| `compact`、`disabled`、`hide-range` | 强制紧凑模式、禁用交互、视觉隐藏范围。最后一项只接受 HTML 特性，范围仍可供辅助技术读取          |
| `label` 或 `aria-label`             | 导航区名称，建议写清对应的列表                                                                  |
| `change`                            | 用户翻到另一页时通知，`detail` 含 `page`、`pageSize`、`total`、`from`、`to`                     |
| `part`                              | `controls`、`previous`、`next`、`pages`、`page`、`jump`、`range`                                |

默认最多七个固定页码位，省略号不响应点击。页面宽度不足时出现数字输入，回车或失焦提交，Esc 恢复当前页。总数未知时只有前后按钮和当前位置。输入框和翻页按钮至少预留 44 px 高度。

**接入列表**　总数为 238、页大小为 25、第 3 页时，`from` 为 51，`to` 为 75。对本地数组使用 `rows.slice(from - 1, to)`，先排除范围为 `null` 的情况。远端查询期间保留旧行，按请求序列号丢弃过期结果。请求失败时把页码改回已显示的页，并在列表旁给重试入口。用 URL 保存页码、筛选与排序，改变筛选时主动把 `page` 置为 1。持续插入新数据的列表还应由服务端提供稳定游标或截止点。

以上做法来自[作者站第 037 期](https://vibedesign.tips/zh/037-long-lists/)。数据超过一屏不必一律分页。需要内容末尾的页脚保持可达时，优先考虑加载更多。浏览型内容也可用滚动加载，避免为同一列表并列三套控制。

## grow-steps · 步骤条

```html
<grow-steps label="投递流程" current="2"> <span>填地址</span><span>核对</span><span>寄出</span> </grow-steps>
```

`current` 从 1 开始，默认第一步，超出时取最后一步。`complete` 把全部标为完成，`error` 给未完成的当前步标记错误，`vertical` 改为竖排。`label` 或 `aria-label` 为整组命名。每个直接子元素代表一步，组件管理它的 `slot`。可定制的 `part` 有 `list`、`item`、`marker`。

步骤条只描述进度。业务校验成功后再递增 `current`，失败时保留原位置并给出如何修复的说明。允许回看的步骤可放真实链接。当前步使用 `aria-current="step"`，各步另有文字状态，已完成步骤不持续闪烁。对应[第 031 期分步骤反馈](./research/27-33.md)。

## grow-tree · 树形目录

树适合需要频繁展开、收起、定位和选择多个层级的场景。只有一层入口、需要导航和详情相互让位时，可以用[响应式侧栏](./sidebar.md)。只有一组简单链接时使用普通导航即可。参考 [WAI-ARIA 单选树](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)与[第 036 期侧栏导航](./research/34-37.md)。

```html
<grow-tree label="素材目录" value="summer"></grow-tree>
<script type="module">
  const tree = document.querySelector('grow-tree')
  tree.items = [
    {
      value: 'photos',
      label: '照片',
      children: [
        { value: 'summer', label: '夏日' },
        { value: 'winter', label: '冬日' }
      ]
    },
    { value: 'archive', label: '归档', disabled: true }
  ]
  tree.addEventListener('change', (event) => console.log(event.detail.value))
</script>
```

- `items` 属性接受数组，HTML 特性接受 JSON 数组。节点的 `value` 为全树唯一、非空的字符串，省略 `label` 时使用标识。`children` 为子节点数组，`expanded` 给出初始展开状态，`disabled` 禁用节点及其分支。重复或缺少标识的项跳过，无法解析的 JSON 显示空树。更新数据时赋新数组。
- `value` 是单选值。设置有效值会展开祖先，赋空字符串清空。`expandedValues` 返回展开分支的标识数组。用 `toggle(value, true)` 展开，`toggle(value, false)` 收起，省略第二项表示切换。返回值表示状态是否改变。收起分支保留其中的选择。
- 单击箭头切换展开，单击文字提交选择。上下键在可见项间移动，向右展开或进入第一个可用子项，向左折叠或返回父项。右到左时左右方向对换。Home、End 到首尾，输入名称开头可定位，回车或空格提交。`focus()` 回到选中项、最近可见祖先或首项。
- 用户切换选择发出 `change`，`detail` 含 `value`、`previousValue`。用户展开或折叠发出 `toggle`，`detail` 含 `value`、`expanded`。两类事件分开，移动焦点不会提交选择。`part` 有 `tree` 和 `row`。

组件一次构建给定的全部节点，不提供远端懒加载或虚拟化。大型目录建议由应用拆分可浏览的数据范围，加载时保持已有选择和展开记录。

## grow-divider · 分隔线

```html
<grow-divider>更早的记录</grow-divider>
<div style="display:flex; gap:12px">
  <span>12 张照片</span>
  <grow-divider vertical decorative></grow-divider>
  <span>3 段视频</span>
</div>
```

默认横向，适合分开两个有实际语义的区域。`vertical` 用于横排容器中的竖线，`decorative` 去掉分隔符角色，默认插槽可放短文字，`part` 为 `line`。只想留出距离时优先使用间距。参见[第 033 期布局层级](./research/27-33.md)。
