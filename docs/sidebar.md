# 响应式侧栏

在[光影相册](https://zhou1eezzz.github.io/grow-ui/#components/sidebar)中试着打开一张照片的详情，观察目录怎样让位。再切换到悬浮模式，收起相册目录，观察照片边缘。图片始终留在原地。设计依据见[第 036 期两版对照](./research/34-37.md)。

## grow-sidebar · 响应式侧栏

单页工作区的局部导航、正文与可选的详情栏。主入口保持轻量，直接导入 `grow-ui/register/sidebar` 可注册侧栏和所需的图标、对话框。网页也可以加载 `sidebar.js` 或使用 `auto.js`。

```html
<grow-sidebar id="shelf" label="我的书架" detail-label="阅读记录"
  items='[{"value":"recent","label":"最近阅读","icon":"book"},{"value":"liked","label":"收藏","icon":"heart"}]'>
  <p id="shelfTitle">最近阅读的书</p>
  <button id="history" type="button">查看阅读记录</button>
  <p slot="detail">上次读到第 14 页。</p>
</grow-sidebar>
```

```js
import 'grow-ui/register/sidebar'

const shelf = document.getElementById('shelf')
document.getElementById('history').onclick = () => { shelf.detailOpen = true }
shelf.addEventListener('change', ({ detail }) => {
  document.getElementById('shelfTitle').textContent =
    detail.value === 'liked' ? '已收藏的书' : '最近阅读的书'
})
```

### 选择层级

| 方式 | 适合 | 折叠与详情 |
| --- | --- | --- |
| `divided` 分割 | 收件箱、图书目录、订单表 | 左侧 240 px 折为 68 px，原图标保持在距起始边 34 px 处。各分组保留标题占高，键盘聚焦或鼠标悬停时显示名称 |
| `floating` 悬浮 | 地图、画布、看图 | 面板叠在正文之上，折叠后只露标题条。详情浮在另一侧，画布尺寸和中心不变。避免遮住常用按钮 |
| `inset` 内嵌 | 列表与详情并读 | 主卡片滑到导航前，卡片之间和窗口内侧均留 8 px。折叠键始终可达 |

`min-main` 是为正文保留的目标宽度。举例来说，分割式默认的主区为 560 px，打开 304 px 详情后，容器宽 1,120 px 时可保留完整导航，1,024 px 时临时收为图标列，860 px 时详情改成模态面板。关闭详情只撤回自动让位。宽屏压缩到图标列后，如果用键盘滚到靠下的项目，名称会在图标旁保持可见。尺寸来自容器，放入不同宽度的父面板也能工作。

### 接口

| 特性或属性 | 含义 |
| --- | --- |
| `items` | JSON 数组或 JS 数组。每项包含唯一字符串 `value` 与可读 `label`。可选 `icon`、`group`、`disabled`。相邻同组共用标题。省略图标时用名称首字，优先使用容易区分的图标 |
| `value` | 当前项目的值。没有匹配时选择第一个可用项，全部禁用时为空字符串。导航按钮用于页面内切换，应用决定对应的内容与路由 |
| `label`、`detail-label` / `detailLabel` | 导航名和详情名。为独立面板给出具体名称 |
| `variant` | `divided`（默认）、`floating`、`inset` |
| `collapsed`、`folded` | `collapsed` 表示用户的桌面折叠偏好。只读 `folded` 包含空间不足时的临时折叠。要跨会话记忆，在 `collapse` 事件里保存 `collapsed`，初次呈现前还原。`folded` 不写进存储 |
| `detail-open` / `detailOpen` | 是否显示 `detail` 插槽。有实际内容时才占用空间。`detailOverlay` 只读，表示正在用模态详情 |
| `breakpoint`、`min-main` / `minMain` | 容器窄于 768 px 时切换到移动菜单。可分别设为 320–2048 和 200–1800 的像素值。`narrow` 只读 |
| `menu`、`menuOpen`、`openMenu()`、`closeMenu()` | 空间不足时按钮改为打开临时导航。默认 `drawer` 约占屏宽 84%，最多 360 px。`full` 铺满屏幕。菜单打开期间锁定背景，选择或按 Esc 关闭。`menuOpen` 只读 |
| `change` | 用户切换项目时派发，`detail` 为 `{ value, previousValue }`。赋值、选中同一项或禁用项均不派发 |
| `collapse`、`detail-close` | 手动折叠和展开时传 `{ collapsed }`。用户关闭详情后派发 `detail-close`。自动让位不会写入偏好 |

### 接入和验收

- 默认插槽放正文，`toolbar` 放主标题旁的辅助操作，`detail` 放详情。悬浮模式的宽屏画布没有工具栏，关键操作请放到正文中。正文和导航独立滚动，组件不读写应用存储。
- 可用 `--grow-sidebar-height` 调整工作区高度，默认 420 px。`--grow-sidebar-time` 控制桌面切换时长，默认 420 ms。减少动态时直接到位。`part` 包括 `frame`、`panel`、`toggle`、`brand`、`nav`、`item`、`glyph`、`group`、`hint`、`main`、`title`、`content`、`detail`、`detail-header`、`detail-body`、`close`。
- 手动收起再开启详情，关闭后应保留图标列。自动收起时，关闭后应恢复展开。切换到手机宽度再返回，不应覆盖用户选择。图标列上用 Tab 检查完整名称，切换详情时检查原条目与焦点。
- 官网相册示例用 `sessionStorage` 在当前标签页记住手动折叠。浏览器拦截存储时仍可操作。页内临时折叠不会写入存储。
- 用户内容较少时，[底部标签栏](./mobile.md)更容易够到。层级树、站外链接或面包屑请按各自导航语义接入，[导航手册](./navigation.md)提供相应做法。
