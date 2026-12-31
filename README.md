# grow-ui

**会生长的 UI 组件库。** grow 有两层含义。我们持续从枯白啃设计的公开作品和文章中吸收新观察，把验证过的做法写进指南。动作也从真实的接触、施力、惯性和阻尼出发，让手指随时能接住运动中的物体。

[官网](https://zhou1eezzz.github.io/grow-ui/) · [组件目录](https://zhou1eezzz.github.io/grow-ui/#components) · [设计指南](https://zhou1eezzz.github.io/grow-ui/#guide) · [v1.1.0 源码](https://github.com/Zhou1eezZZ/grow-ui/tree/v1.1.0) · [版本与兼容性](./docs/compatibility.md) · [MIT](./LICENSE)

118 个自定义元素，114 组可操作示例。Web Components 可在原生 HTML、React、Vue、Svelte 和 Angular 中使用。零第三方运行时依赖，无需拼接工具类。默认跟随系统明暗模式，支持单独导入一个标签。

[![grow-ui 浅色首页，带有实时生长的线框叶片和交互控件](./docs/assets/home.png)](https://zhou1eezzz.github.io/grow-ui/)

[移动版预览](./docs/assets/mobile.png) · [设计验收](./design-qa.md) · [变更记录](./CHANGELOG.md) · [自托管浏览器文件](https://zhou1eezzz.github.io/grow-ui/grow-ui-web-1.1.0.zip) · [SVG 图标集](https://zhou1eezzz.github.io/grow-ui/grow-icons-svg-1.0.0.zip)

**1.1 新示例**　[光影相册](https://zhou1eezzz.github.io/grow-ui/#components/sidebar)展示分割、悬浮、内嵌三种侧栏和手机菜单。打开详情再关闭，观察导航是否按原先的选择恢复。[作品对照表](https://zhou1eezzz.github.io/grow-ui/#research/s1)可试验从笔记返回原行，[加载更多](https://zhou1eezzz.github.io/grow-ui/#components/infinite-list)可检查自动追加两批后能否点到页脚。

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
npm install https://zhou1eezzz.github.io/grow-ui/grow-ui-1.1.0.tgz
```

```js
import { notify, setTheme } from 'grow-ui'
import 'grow-ui/choices'

document.querySelector('grow-switch').addEventListener('change', event => {
  notify(event.currentTarget.checked ? '提醒已开' : '提醒已关')
})
await setTheme('system')
```

也可以独立引入[颜色工具](./docs/colors.md)。

```js
import { applyPalette } from 'grow-ui/colors'

applyPalette('#6854df')
```

单独注册按钮使用 `import 'grow-ui/register/button'`，原来 `grow-ui/button` 的引入方式继续可用。服务端可导入 ESM 并输出带初值的标签，实际交互由客户端接管。使用 React 19 和 TypeScript 时添加 `import type {} from 'grow-ui/react-types'`。静态文件也可从 [grow-ui.js](https://zhou1eezzz.github.io/grow-ui/grow-ui.js) 下载后自行托管。播放图标动效时还需保留同级 `icons/motion.js`。

## 选一条开始路径

| 想完成的事 | 去哪里试 |
| --- | --- |
| 从一页能用的界面开始 | [Grow Blocks](https://zhou1eezzz.github.io/grow-ui/#blocks) 提供九个页面模板，支持预览、复制与离线下载。试试[图片发布](https://zhou1eezzz.github.io/grow-ui/#blocks/publish)、[预约](https://zhou1eezzz.github.io/grow-ui/#blocks/booking)或[对话](https://zhou1eezzz.github.io/grow-ui/#blocks/assistant) |
| 为产品定一套风格 | [Grow Studio](https://zhou1eezzz.github.io/grow-ui/#studio) 可以编辑字体、布局、图标和动效，用一页旅行应用实时预览。保存到本机后可套用到模板，再导出 CSS 和 JSON |
| 根据一个颜色生成主题 | [主题配色](https://zhou1eezzz.github.io/grow-ui/#themes) 内置六套预设，支持生成和单独修改明暗各 19 个颜色角色，实时作用于全站 |
| 调整交互手感 | [Grow Motion](./motion/README.md) 是独立的物理与手势包。在[动效实验室](https://zhou1eezzz.github.io/grow-ui/#motion)试试慢放改向、拖拽吸附和照片转场 |
| 查找一枚图标 | [Grow Icons](https://zhou1eezzz.github.io/grow-ui/#icons) 收录 504 枚原创图标和 102 种语义动作，支持单枚引入与导出 |
| 检查框架接入 | [日期选择器 TSX](https://zhou1eezzz.github.io/grow-ui/#components/date-picker?lang=tsx) 展示属性、表单和事件。默认示例为 React，也能切到 Vue、Svelte、Angular、HTML、Swift 和 Kotlin |

[![在 Grow Studio 的旅行应用中调整颜色、布局、图标和弹簧参数](./docs/assets/v1-studio.png)](https://zhou1eezzz.github.io/grow-ui/#studio)

## 先试试级联选择

[![桌面级联选择器，显示浙江省、杭州市和下辖地区，以及斜向移动的保护区域](./docs/assets/cascader.png)](https://zhou1eezzz.github.io/grow-ui/#components/cascader)

[打开级联选择器](https://zhou1eezzz.github.io/grow-ui/#components/cascader)。鼠标移到浙江省、杭州市，再斜着移向滨江区。经过其他行时，菜单会给手势留出一条通路。手机点按进入下一层，返回时保留之前的选择。可开启路径搜索，支持输入法、键盘与原生表单。参见[使用文档](./docs/choices.md)和[第 002 期设计依据](./docs/research/01-10.md)。

## 单独使用 Grow Icons

[![Grow Icons 图标中心，按中文或英文查找图标，切换笔宽、边角和双色](./docs/assets/icons.png)](https://zhou1eezzz.github.io/grow-ui/#icons)

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-icons-1.0.0.tgz
```

```js
import 'grow-icons/register/cart'
```

```html
<grow-icon name="cart" size="24" label="购物车" animated duotone></grow-icon>
```

只要图形数据时用 `import cart from 'grow-icons/cart'`。主入口的 `toSVG()` 可在 Node 中运行。图标中心和搜索数据留在官网，单枚注册文件在首次请求动效时才加载动画。代码面板还可下载 SwiftUI Canvas 与 Android Drawable 的原生静态绘制代码。[观看 8 枚真实图标的动效演示](./docs/assets/icons-motion.gif)。详见[独立包手册](./icons/README.md)、[动作设计](./docs/icon-motion.md)和[安装与验收](./design-qa.md)。

## v1.1.0 的组件

118 个自定义元素，114 组独立可运行示例。`grow-option`、`grow-radio`、`grow-tab`、`grow-disclosure` 分别随父控件演示。原有 36 枚基础图标与额外 48 枚扩展图标沿用旧入口，完整 504 枚可按名称引入。[接口索引](./docs/api.md)和[快速开始](./docs/start.md)列出每个分组的入口。

| 方向 | 可用组件举例 |
| --- | --- |
| 基础与输入 | [按钮、布局与图标](./docs/api.md)、[搜索、验证码、评分、文件选择](./docs/forms.md)、[日历、颜色、密码和自动补全](./docs/pickers.md) |
| 选择与反馈 | [下拉、级联和多级菜单](./docs/choices.md)、[气泡与通知](./docs/flyouts.md)、[进度、骨架与空状态](./docs/feedback.md) |
| 导航与阅读 | [响应式侧栏](./docs/sidebar.md)、[标签、分页、步骤、树](./docs/navigation.md)、[文字省略与章节定位](./docs/reading.md)、[索引和虚拟列表](./docs/lists.md)、[表格、时间线和瀑布流](./docs/data.md) |
| 移动交互 | [轮播、侧滑、刷新、底部面板、图片查看器](./docs/mobile.md)、[导航栏、分享面板和数字键盘](./docs/appbar.md) |
| 商品和内容 | [商品、规格、优惠、地址和订单](./docs/commerce.md)、[头像、喜欢、气泡与数字](./docs/social.md)、[表情回应](./docs/reactions.md) |
| 媒体和创作 | [音频、视频、双图对比](./docs/media.md)、[裁剪、手写与揭晓卡片](./docs/canvas.md) |
| 自然动效 | [波形光卡片](./docs/light.md)、[翻书、排序、环形画廊和流式文字](./docs/effects.md)、[实时生长曲面](./docs/api.md) |

**入口体积**　`grow-ui/auto` 约 1.8 KiB gzip，按标签再加载对应分组。`grow-ui` 保留原有 15 个基础标签，约 16 KiB。单独的 `grow-ui/button` 约 3.4 KiB，`grow-ui/choices` 约 11.0 KiB。颜色工具约 4.4 KiB。需要预先注册所有标签时可使用 `grow-ui/all`。组件自带样式和系统主题，官网演示图片、音乐、影片、字体和文档都在运行包之外。使用 `npm run size` 查看准确字节和预算。

## 可以运行的消费场景

[![订单填写与异常模拟](./docs/assets/v06-checkout.png)](https://zhou1eezzz.github.io/grow-ui/#scenes/checkout)

[![购物示例，选择耳机规格、优惠券、数量和配送地区](./docs/assets/shop.png)](https://zhou1eezzz.github.io/grow-ui/#scenes/shop)

[订单全流程](https://zhou1eezzz.github.io/grow-ui/#scenes/checkout) · [购物](https://zhou1eezzz.github.io/grow-ui/#scenes/shop) · [相册](https://zhou1eezzz.github.io/grow-ui/#scenes/album) · [对话](https://zhou1eezzz.github.io/grow-ui/#scenes/chat) · [出行](https://zhou1eezzz.github.io/grow-ui/#scenes/stay) · [创作](https://zhou1eezzz.github.io/grow-ui/#scenes/post) · [音乐](https://zhou1eezzz.github.io/grow-ui/#scenes/music)

每个页面提供「下载 HTML 示例」。文件内有初始数据和交互代码，联网加载官网模块和演示资源。可替换为自己的托管路径。示例只做本机演示，不创建真实订单、发消息或上传照片。下载也不会带上你在网页里的输入。

## 跨框架与平台

HTML、React DOM 19、Vue 3、Svelte 5、Angular 20 共用相同的 Web Components。[开关](./docs/platforms.md)和[级联选择器](./examples/frameworks/README.md)已在 Chrome、Firefox、WebKit 运行。WebView 依赖内核与宿主设置，原生视图需要各平台的渲染实现。

[设计参数](./tokens.json) 同源生成 CSS、Swift、Kotlin、Dart 常量。仓库提供 [SwiftUI 开关与弹簧示例](./examples/ios/README.md)及 [Kotlin 弹簧计算](./examples/android/README.md)，图标中心可以逐枚导出离线绘制的 Swift 和 Kotlin 代码，尚未发布整套原生组件包。详见[平台边界与验证](./docs/platforms.md)。

## 设计依据

[设计指南](./docs/design/README.md)按任务整理选型、版式、材质、明暗主题、反馈和可恢复操作。[动效规范](./docs/design/motion.md)包含物理模型、采样曲线、中断与回归矩阵。[组件手册](./docs/api.md)列出属性、方法、事件、插槽和样式部件。

[从观察到组件](./docs/design/decisions.md)记录了翻书延迟、抬手位置、浮层与草稿焦点的实际问题和回归方法。

[研究笔记](./docs/research/README.md)于 2026-12-31 复核，覆盖枯白啃设计的 40 件抖音作品与作者站 37 期文章及演示。第 001–037 期均有双版对照，另收录 3 条图标短片。保留原片链接、对照时间和作者参数，在每章分别注明观察与项目取舍。原始媒体不入库。

更新资料时使用[增量核对流程](./docs/research/UPDATING.md)，将来源、结论、代码和验收留在同一次变更中。官网从 Markdown 构建，无需维护两套文字。

## 开发和复测

开发时使用 Node.js 22 或 24、npm 和一个可用的测试浏览器。框架示例有独立的开发依赖。

```sh
npm ci
npm run build
npm run size
npm run test:package
npm run docs:check
npm run docs:check -- --online
npm run docs:check -- --articles
npx playwright install chromium webkit firefox
GROW_BROWSERS=chromium,webkit,firefox npm test
```

使用 `npm run dev` 在本地预览。已有 Chrome 可用 `GROW_BROWSER_CHANNEL=chrome npm test`。框架与原生端的独立复测命令在[跨端文档](./docs/platforms.md)。构建生成组件包 `dist/`、图标包 `icons/dist/`、动效包 `motion/dist/` 和官网 `public/`。发布说明与兼容范围见[维护手册](./CONTRIBUTING.md)。

## 授权与来源

自研代码和原创图标采用 [MIT 许可证](./LICENSE)。[来源与授权范围](./THIRD_PARTY_NOTICES.md)列出第三方资源、样例媒体与外部研究素材。品牌字使用 [MuseoModerno](https://github.com/Omnibus-Type/MuseoModerno) 的可变字体子集，仅保留字标所用字符，[附 SIL OFL 授权](./site/assets/museomoderno-OFL.txt)。官网使用 Manrope 拉丁字形，附有 [SIL OFL 授权](./site/assets/manrope-OFL.txt)。GitHub 标志来自 [Simple Icons](https://simpleicons.org/)，用于标识仓库入口。示例中的耳机和风景图使用 ImageGen 生成，[提示词与对应文件](./docs/assets/illustration-prompts.json)随库记录。试听曲使用 Sound 生成，视频由[生长曲面录制脚本](./scripts/sample-video.mjs)制作。设计研究链接的内容归原作者所有。
