# grow-ui

**会生长的 UI 组件库。** 用一个标签表达一次操作。交互有来处，切换能打断，关闭动画后仍然读得懂。

[官网](https://zhou1eezzz.github.io/grow-ui/) · [组件预览](https://zhou1eezzz.github.io/grow-ui/#components) · [设计指南](https://zhou1eezzz.github.io/grow-ui/#guide) · [动效实验室](https://zhou1eezzz.github.io/grow-ui/#motion) · [逐期笔记](https://zhou1eezzz.github.io/grow-ui/#research)

[![grow-ui 深色首页，带有实时生长的线框叶片和三组可交互控件](./docs/assets/home.png)](https://zhou1eezzz.github.io/grow-ui/)

[浅色移动版预览](./docs/assets/mobile.png) · [原片、文章与笔记对照表](https://zhou1eezzz.github.io/grow-ui/#research/s1)

## 直接用

加载一次 ES 模块，样式和系统主题跟随已包含。无需运行时依赖，不要求页面写工具类。

```html
<script type="module" src="https://zhou1eezzz.github.io/grow-ui/grow-ui.js"></script>

<grow-stack gap="12">
  <grow-switch checked>消息提醒</grow-switch>
  <grow-button>新建歌单</grow-button>
</grow-stack>
```

固定版本可以用 npm 安装 GitHub Pages 上的归档。这个发行包没有发布到 npm 公共注册表。

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-ui-0.1.1.tgz
```

```js
import { notify, setTheme } from 'grow-ui'

document.querySelector('grow-switch').addEventListener('change', event => {
  notify(event.currentTarget.checked ? '提醒已开' : '提醒已关')
})
await setTheme('system')
```

只需按钮可单独用 `import 'grow-ui/button'`。组件运行在浏览器里，服务端渲染项目请在客户端注册。静态文件也可从 [grow-ui.js](https://zhou1eezzz.github.io/grow-ui/grow-ui.js) 下载后自行托管。

## v0.1.1 包含什么

| 分组 | 标签或能力 |
| --- | --- |
| 操作与选择 | `grow-button`、`grow-switch`、`grow-checkbox`、`grow-segmented`、`grow-option` |
| 输入 | `grow-input`、`grow-slider`，支持表单关联、键盘、重置和状态事件 |
| 反馈 | `grow-dialog`、`grow-toast`、`notify()` |
| 组合 | `grow-stack`、`grow-grid`、`grow-card`、`grow-badge` |
| 内容 | `grow-code`、`grow-icon`，内含 36 枚可描边播放的图标 |
| 按需加载 | `grow-bloom` 以参数曲面和点阵绘制生长动画，单独引入 `grow-ui/bloom` |
| 主题 | `light`、`dark`、`system`，支持局部配色、触点展开与减少动态 |

主入口 15 个自定义元素，独立入口再提供 1 个。官网把 `grow-option` 与分段控件放在一页，合计 15 个可操作示例。组件默认跟随系统，官网初次访问选择深色，可在顶栏或[快速开始](https://zhou1eezzz.github.io/grow-ui/#start)切换。

**体积**　全量主入口约 15.3 KiB gzip，按钮组约 3.4 KiB，生长动效另约 4.8 KiB。以上为独立加载单个入口的体积，包含其主题和内部样式。官网使用的字体、文档、构建与测试工具不进入组件运行时。运行 `npm run size` 查看准确字节和预算。

## 跨框架与平台

HTML、React DOM 19、Vue 3、Svelte 5 共用相同的 Web Components。[四组示例](./docs/platforms.md)在 Chrome、Firefox、WebKit 运行。WebView 依赖内核与宿主设置，原生视图需要各平台的渲染实现。

[设计参数](./tokens.json) 同源生成 CSS、Swift、Kotlin、Dart 常量。仓库提供 [SwiftUI 开关示例](./examples/ios/GrowSwitch.swift)，尚未发布原生组件包。详见[平台边界与验证](./docs/platforms.md)。

## 设计依据

[设计指南](./docs/design/README.md)按任务整理选型、版式、材质、明暗主题、反馈和可恢复操作。[动效规范](./docs/design/motion.md)包含物理模型、采样曲线、中断与回归矩阵。[组件手册](./docs/api.md)列出属性、方法、事件、插槽和样式部件。

[研究笔记](./docs/research/README.md)以 2026-12-28 的公开内容为基线，覆盖枯白啃设计的 36 件抖音作品与作者站 36 期文章及演示。交集为 33 期。保留原片链接、对照时间和作者参数，在每章分别注明观察与项目取舍。原始媒体不入库。

更新资料时使用[增量核对流程](./docs/research/UPDATING.md)，将来源、结论、代码和验收留在同一次变更中。官网从 Markdown 构建，无需维护两套文字。

## 开发和复测

需要 Node.js 22、npm 和一个可用的测试浏览器。框架示例有独立的开发依赖。

```sh
npm ci
npm run dev
npm run build
npm run size
npm run docs:check
npm run docs:check -- --online
npx playwright install chromium webkit firefox
GROW_BROWSERS=chromium,webkit,firefox npm test
```

已有 Chrome 可用 `GROW_BROWSER_CHANNEL=chrome npm test`。框架与原生端的独立复测命令在[跨端文档](./docs/platforms.md)。构建产物分为可分发的 `dist/` 和包含整个官网的 `public/`。发布说明与兼容范围见[维护手册](./CONTRIBUTING.md)。

## 授权与来源

项目尚未指定开源许可证。官网使用 Manrope 拉丁字形，附有 [SIL OFL 授权](./site/assets/manrope-OFL.txt)。GitHub 标志来自 [Simple Icons](https://simpleicons.org/)，用于标识仓库入口。设计研究链接的内容归原作者所有。
