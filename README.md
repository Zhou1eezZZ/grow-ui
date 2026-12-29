# grow-ui

**会生长的 UI 组件库。** 用一个标签表达一次操作。交互有来处，切换能打断，关闭动画后仍然读得懂。

[官网](https://zhou1eezzz.github.io/grow-ui/) · [110 组可交互示例](https://zhou1eezzz.github.io/grow-ui/#components) · [六个消费场景](https://zhou1eezzz.github.io/grow-ui/#scenes) · [设计指南](https://zhou1eezzz.github.io/grow-ui/#guide) · [动效实验室](https://zhou1eezzz.github.io/grow-ui/#motion) · [逐期笔记](https://zhou1eezzz.github.io/grow-ui/#research)

[![grow-ui 深色首页，带有实时生长的线框叶片和交互控件](./docs/assets/home.png)](https://zhou1eezzz.github.io/grow-ui/)

[浅色移动版预览](./docs/assets/mobile.png) · [原片、文章与笔记对照表](https://zhou1eezzz.github.io/grow-ui/#research/s1)

## 先试试级联选择

[![桌面级联选择器，显示浙江省、杭州市和下辖地区，以及斜向移动的保护区域](./docs/assets/cascader.png)](https://zhou1eezzz.github.io/grow-ui/#components/cascader)

[打开级联选择器](https://zhou1eezzz.github.io/grow-ui/#components/cascader)。鼠标移到浙江省、杭州市，再斜着移向滨江区。经过其他行时，菜单会给手势留出一条通路。手机点按进入下一层，返回时保留之前的选择。可开启路径搜索，支持输入法、键盘与原生表单。参见[使用文档](./docs/choices.md)和[第 002 期设计依据](./docs/research/01-10.md)。

## 直接用

加载一次 ES 模块，样式和系统主题跟随已包含。无需运行时依赖，不要求页面写工具类。

```html
<script type="module" src="https://zhou1eezzz.github.io/grow-ui/auto.js"></script>

<grow-stack gap="12">
  <grow-cascader label="配送城市" searchable clearable
    options='[{"label":"浙江省","value":"zj","children":["杭州市","宁波市"]}]'>
  </grow-cascader>
  <grow-switch checked>到货提醒</grow-switch>
</grow-stack>
```

固定版本可以用 npm 安装 GitHub Pages 上的归档。这个发行包没有发布到 npm 公共注册表。

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-ui-0.2.0.tgz
```

```js
import { notify, setTheme } from 'grow-ui'
import 'grow-ui/choices'

document.querySelector('grow-switch').addEventListener('change', event => {
  notify(event.currentTarget.checked ? '提醒已开' : '提醒已关')
})
await setTheme('system')
```

只需按钮可单独用 `import 'grow-ui/button'`。组件运行在浏览器里，服务端渲染项目请在客户端注册。静态文件也可从 [grow-ui.js](https://zhou1eezzz.github.io/grow-ui/grow-ui.js) 下载后自行托管。

## v0.2.0 的组件

114 个自定义元素，110 组独立可运行示例。`grow-option`、`grow-radio`、`grow-tab`、`grow-disclosure` 分别随父控件演示。另有 84 枚图标，可切换描边、尺寸与双色。[接口索引](./docs/api.md)和[快速开始](./docs/start.md)列出每个分组的入口。

| 方向 | 可用组件举例 |
| --- | --- |
| 基础与输入 | [按钮、布局与图标](./docs/api.md)、[搜索、验证码、评分、文件选择](./docs/forms.md)、[日历、颜色、密码和自动补全](./docs/pickers.md) |
| 选择与反馈 | [下拉、级联和多级菜单](./docs/choices.md)、[气泡与通知](./docs/flyouts.md)、[进度、骨架与空状态](./docs/feedback.md) |
| 导航与阅读 | [标签、分页、步骤、树](./docs/navigation.md)、[文字省略与章节定位](./docs/reading.md)、[索引和虚拟列表](./docs/lists.md)、[表格、时间线和瀑布流](./docs/data.md) |
| 移动交互 | [轮播、侧滑、刷新、底部面板、图片查看器](./docs/mobile.md)、[导航栏、分享面板和数字键盘](./docs/appbar.md) |
| 商品和内容 | [商品、规格、优惠、地址和订单](./docs/commerce.md)、[头像、喜欢、气泡与数字](./docs/social.md)、[表情回应](./docs/reactions.md) |
| 媒体和创作 | [音频、视频、双图对比](./docs/media.md)、[裁剪、手写与揭晓卡片](./docs/canvas.md) |
| 自然动效 | [波形光卡片](./docs/light.md)、[翻书、排序、环形画廊和流式文字](./docs/effects.md)、[实时生长曲面](./docs/api.md) |

**入口体积**　`grow-ui/auto` 约 1.7 KiB gzip，按标签再加载对应分组。`grow-ui` 保留原有 15 个基础标签，约 15.6 KiB。单独的 `grow-ui/button` 约 3.4 KiB，`grow-ui/choices` 约 10.8 KiB。需要预先注册所有标签时可使用 `grow-ui/all`。组件自带样式和系统主题，官网演示图片、音乐、影片、字体和文档都在运行包之外。使用 `npm run size` 查看准确字节和预算。

## 可以运行的消费场景

[![购物示例，选择耳机规格、优惠券、数量和配送地区](./docs/assets/shop.png)](https://zhou1eezzz.github.io/grow-ui/#scenes/shop)

[购物](https://zhou1eezzz.github.io/grow-ui/#scenes/shop) · [相册](https://zhou1eezzz.github.io/grow-ui/#scenes/album) · [对话](https://zhou1eezzz.github.io/grow-ui/#scenes/chat) · [出行](https://zhou1eezzz.github.io/grow-ui/#scenes/stay) · [创作](https://zhou1eezzz.github.io/grow-ui/#scenes/post) · [音乐](https://zhou1eezzz.github.io/grow-ui/#scenes/music)

每个页面提供「下载 HTML 示例」。文件内有初始数据和交互代码，联网加载官网模块和演示资源。可替换为自己的托管路径。示例只做本机演示，不创建真实订单、发消息或上传照片。下载也不会带上你在网页里的输入。

## 跨框架与平台

HTML、React DOM 19、Vue 3、Svelte 5 共用相同的 Web Components。[开关](./docs/platforms.md)和[级联选择器](./examples/frameworks/README.md)已在 Chrome、Firefox、WebKit 运行。WebView 依赖内核与宿主设置，原生视图需要各平台的渲染实现。

[设计参数](./tokens.json) 同源生成 CSS、Swift、Kotlin、Dart 常量。仓库提供 [SwiftUI 开关示例](./examples/ios/GrowSwitch.swift)，尚未发布原生组件包。详见[平台边界与验证](./docs/platforms.md)。

## 设计依据

[设计指南](./docs/design/README.md)按任务整理选型、版式、材质、明暗主题、反馈和可恢复操作。[动效规范](./docs/design/motion.md)包含物理模型、采样曲线、中断与回归矩阵。[组件手册](./docs/api.md)列出属性、方法、事件、插槽和样式部件。

[研究笔记](./docs/research/README.md)以 2026-12-29 中午的公开内容为基线，覆盖枯白啃设计的 38 件抖音作品与作者站 37 期文章及演示。交集为 35 期。保留原片链接、对照时间和作者参数，在每章分别注明观察与项目取舍。原始媒体不入库。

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

项目尚未指定开源许可证。官网使用 Manrope 拉丁字形，附有 [SIL OFL 授权](./site/assets/manrope-OFL.txt)。GitHub 标志来自 [Simple Icons](https://simpleicons.org/)，用于标识仓库入口。示例中的耳机和风景图使用 ImageGen 生成，[提示词与对应文件](./docs/assets/illustration-prompts.json)随库记录。试听曲使用 Sound 生成，视频由[生长曲面录制脚本](./scripts/sample-video.mjs)制作。设计研究链接的内容归原作者所有。
