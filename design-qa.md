# grow-ui 0.2.0 视觉与交互验收

2026-12-29 · [正式站点](https://zhou1eezzz.github.io/grow-ui/) · [版本源码](https://github.com/Zhou1eezZZ/grow-ui/tree/v0.2.0) · [上一版报告](https://github.com/Zhou1eezZZ/grow-ui/blob/a51f06f/design-qa.md)

## 先从一个地址开始

[打开级联选择器](https://zhou1eezzz.github.io/grow-ui/#components/cascader)，进入浙江省和杭州市。沿着斜线移向滨江区，再回到第一列垂直改选江苏省。前一次经过宁波所在行时应保留杭州的子菜单，后一次应响应新的省份。关闭「显示斜移保护区」只隐藏辅助图层。手机点按逐级进入，按顶部返回键退出一层。

[![浅色桌面，三级配送地区与斜移保护区](./docs/assets/cascader.png)](https://zhou1eezzz.github.io/grow-ui/#components/cascader)

- 浏览分支、意外路过、按 Escape 和从中间层返回都不提交。选择叶子后只产生一轮输入与变更事件。验证了同名末级、禁用分支、本地检索、中文输入法组合、完整路径回读和表单重置。
- 测过右边缘反向展开、底部上翻、固定顶栏避让、滚动容器、对话框内嵌菜单和关闭还焦。斜移几何、交互及多层浮窗的用例在 [anchor.test.mjs](./tests/anchor.test.mjs)、[choices.mjs](./tests/choices.mjs)、[paths.mjs](./tests/paths.mjs)。
- [放进购物流程](https://zhou1eezzz.github.io/grow-ui/#scenes/shop)。领取 50 元优惠后，799 元变成 749 元。换成 599 元版本不满足使用门槛，增至两件重新满足，合计 1,148 元。选择两件旅行套装应付 1,288 元。清空地址禁止预览结算，重新选到姑苏区后核对订单。每次都只操作本地示例。

## 结果与覆盖

从暂存区导出干净目录，根工程与框架示例分别按锁文件安装。基准环境为 Node.js 22.16、Playwright 1.66.1、Chrome 159.0.8154.113、Playwright WebKit 27.2、Firefox 162.0.1。

| 项目 | 结果和边界 |
| --- | --- |
| 构建与入口 | 114 个自定义元素，110 组独立示例，84 枚图标，32 个文档章节。4 个子元素和相应父控件一起演示。无第三方运行时依赖 |
| 单元与浏览器回归 | 14 项 Node 测试，三个浏览器各 33 组交互测试通过。浏览器分组包含下列单独列出的示例测试，不重复累计 |
| 逐份复制示例 | 110 × 3 次验证通过。把官网代码移到另一端口、每项全新页面，检查脚本执行、标签注册和渲染。复杂交互另外按组件测试 |
| 下载的场景 | 6 × 3 份实际下载文件从本地打开并操作。验证购物、相册、对话、出行、创作与音乐。HTML 联网加载托管模块和初始资源，不携带编辑后的私有文本或照片 |
| 框架 | [HTML、React 19、Vue 3、Svelte 5](./examples/frameworks/README.md) × 开关和级联 × 三引擎，共 24 种组合。React 19 额外使用打包归档和 TSX 示例，验证挂载、选中、FormData 和重置 |
| 安装与类型 | 新目录离线安装 tgz，解析 30 个 JS 子路径，114 个标签的 DOM 映射通过 NodeNext 与 Bundler 严格检查。分别使用 TypeScript 5.9.3 和 7.1.2。检查脚本见 [check-package.mjs](./scripts/check-package.mjs) |
| 排版 | 151 个路由按 Chrome 320、390、760、768、1024、1440 px，Firefox 和 WebKit 320、768、1366 px 测量。检查主标题、页面与示例宽度，以及外层文档是否有裸按钮或输入控件。原生控件保留在组件内部 |
| 自动可访问性检查 | Chrome 下对 151 个路由的明暗两种状态运行 axe-core 的 WCAG A/AA 规则，302 次扫描未报告违规。覆盖静态页面，无法替代读屏、真实触控和动态内容的人工验收 |

## 从画面到交互

| 截图 | 观察重点 |
| --- | --- |
| [深色桌面首页](./docs/assets/home.png) · 1440 × 960 | 线框曲面与主标题并列，右下角可暂停、重播。级联入口在首屏，预览区和示例列表共用组件 |
| [浅色移动首页](./docs/assets/mobile.png) · 390 × 844 | 竖屏单列，主操作、主题和搜索入口保留，装饰没有盖住按钮 |
| [购物](./docs/assets/shop.png) · 1400 × 940 | 左侧商品和优惠、右侧规格与结算。窄屏逐项向下排列，计算与表单状态一致 |
| [图标页](https://zhou1eezzz.github.io/grow-ui/#components/icon) | 在同一网格检查 16、24、32 px 的内孔、线端和强调色。搜索购物车，改变尺寸和双色状态，复制结果与当前预览一致 |

**纠正过的问题**　分段选择创建当下可能读到第一项而非指定项。分页容器缩窄时整排页码短暂越界。窄卡片的音频播放键可能被内容挤出。系统中途要求减少动态时，少数脚本动画仍会播放。以上均已修正并加入测试。回归时还检查页面离开、重新挂载和短时间反复操作。

**图片与媒体**　裁剪和手写的导出测试解码 PNG 并核对颜色、像素、透明角与笔迹。生成下载文件后检查尺寸和对象地址释放。Chrome 和 WebKit 已实际播放官网音频与视频。本机 Playwright Firefox 的原生媒体元素也遇到解码错误，覆盖了与原生一致的失败、错误信息和重试。没有把该环境计作实际播放成功。

## 发布和资料增量

[GitHub Pages 的版本发布记录](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52445208107)已完成。对照发布提交 `09335a3` 检查线上首页、注册清单、全部与自动入口、级联模块和示例、场景脚本、文档目录、资料索引以及三个版本归档。新项目通过公网安装 [v0.2.0 归档](https://zhou1eezzz.github.io/grow-ui/grow-ui-0.2.0.tgz)并通过严格类型检查。0.1.0 与 0.1.1 的安装包字节保持不变。

从公网首页进入组件目录、手机菜单、详情和消费场景，在 Chrome 复测触控模拟、筛选与返回、全部章节和组件详情导航、跨站代码片段和六份实际下载文件。涉及用户照片的示例用默认风景图和临时测试数据。

发版后补入 2026-12-29 中午上线的[第 035 期原片笔记](./docs/research/34-37.md)。新增的[数字过渡](https://zhou1eezzz.github.io/grow-ui/#components/number)和[喜欢与收藏](https://zhou1eezzz.github.io/grow-ui/#components/favorite)示例在三个引擎测试通过。确认本人和他人点赞对图标状态的影响不同，实时更新重置后没有残留任务。组件行为和安装包沿用原版。[示例更新发布记录](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52446125618)。更新后在公网分别用 Chrome、WebKit、Firefox 重跑六个场景、组件目录、章节导航和数值用例，均通过。

版本归档的 SHA-256 为 `0d0173cdcd20861de8bb1c1b492f8f87c294af7ca8f107a6cdf849345ecb77c6`。GitHub Pages 发布分支保留最初的归档，单独修改说明和示例不会改写已经发布的安装包。

## 体积与重现

以下为压缩后可独立下载的 JS，每一项分别以 gzip 等级 9 计算。自动加载还需加上所用分组。演示资源不在 JS 包内。

| 入口 | gzip |
| --- | ---: |
| `auto.js` | 1,756 B |
| `button.js` | 3,474 B |
| `choices.js` | 11,094 B |
| `grow-ui.js` | 15,955 B |
| `all.js` | 154,047 B |

```sh
npm ci
npx playwright install chromium webkit firefox
GROW_BROWSERS=chromium,webkit,firefox npm test
npm run size
npm run test:package
npm run docs:check
```

`npm run test:package` 需要 PATH 中的 `tsc` 或通过 `GROW_TSC` 指定绝对路径。使用已安装 Chrome 时可设置 `GROW_BROWSER_CHANNEL=chrome`。框架用例使用独立目录，见[运行说明](./examples/frameworks/README.md)。

**仍需在目标产品验证**　触摸、双指、笔压和软键盘空间使用浏览器模拟。未使用手机真机、真实读屏软件或特定 App WebView。原生平台仍需各自实现渲染层。支付、消息服务、身份核验、分享和素材上传不在官网示例范围内。
