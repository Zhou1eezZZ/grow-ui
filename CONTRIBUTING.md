# 维护 grow-ui

在一个变更里保留用户场景、依据、实现与验证。例如「在长对话中查找第 027 期」需要同时改动搜索排序、焦点落点与键盘测试。独立演示的精细参数留在研究笔记，只有通用结论才进入默认组件。

## 设计资料

1. 阅读[更新流程](./docs/research/UPDATING.md)，运行 `npm run docs:check -- --online` 对照作者站目录，或用 `npm run docs:check -- --articles` 进一步检查同标题修订。通过 `npm run docs:check -- --douyin links.json` 核对从作者主页整理的新作品地址。
2. 确认作者、媒体和日期。每期在二级标题保留三位期号，写明两版时间与配套文章。新篇章加入 `scripts/build.mjs` 的文档目录。整理记录时不上传原片、短链里的个人跟踪信息、截图、Cookie 或带签名的播放地址。
3. 更新 `docs/design/`、受影响的接口与示例。新建议与现有默认值不同，用实际任务、性能和可访问性决定是否调整。没有应用的创意留在分期笔记里。

## 组件与交互

- 在 `src/` 为可独立运行的组件分组。基础入口由 `src/index.js` 维护。新增能力优先按组接入，在 `scripts/modules.mjs` 记录文档标题、目录分类与 gzip 上限，同步提交 `src/组名.js`、`src/组名.d.ts`、`docs/组名.md`、`site/组名.js` 与 `tests/组名.mjs`。从 `tests/browser.mjs` 运行真实交互。标签名用字面量传给 `define`，构建时从分组入口提取同一份注册表，生成自动加载器和全量入口。
- 组件内部使用原生语义，外部暴露稳定的标签、属性和 DOM 事件。每种状态分别说明来源、何时提交、如何反悔、被打断时从哪里接续。动态文本走插槽或 `textContent`。
- 通用值从 `tokens.json` 派生。调节弹簧后同时校验 `src/palette.js` 的 CSS 采样与 `site/spring.js` 的曲线、临界阻尼和过冲。
- 官网用库内的组件完成界面和交互。普通页面标签负责标题、文字、列表、图表和语义区域。基础示例在 `site/catalog.js`，其他分组默认导出示例数组。`id` 取去除 `grow-` 的标签名，文档二级标题以完整的标签名开头。`setup(root)` 不依赖外层作用域，便于官网直接展示同一份可运行代码，返回的清理函数在导航时执行。`tests/snippets.mjs` 会在另一端口逐一运行所有示例。

- 改动品牌或颜色时先运行 `node --test tests/colors.test.mjs`，核对默认预设、`tokens.json` 与手册表格。通过组件库的颜色工具生成两套变量，验证深浅和局部覆盖。额外测试系统初次打开、手动选择、禁用存储、减弱动态及键盘和触屏交替操作。
- 给官网添加示例时在详情页依次打开 React、Vue、Svelte、Angular、HTML、Swift 和 Kotlin。修改代码生成器后在 `examples/frameworks` 运行 `npm run test:samples`。原生编译选项见[框架测试说明](./examples/frameworks/README.md)，下载文件与展示的代码应一致。

## 维护 Grow Icons

- 独立包的名称与版本保存在 `icons/package.json`。在 `icons/art/` 按类别维护名称、中文标签、检索词和一至两条路径。原有基础图形放在 `icons/paths/core.js`、`more.js`，需要在原生按钮中直接渲染的新控件图形放进 `icons/paths/ui.js` 并登记到 `icons/ui-labels.js`。单个组件直接导入所用的路径和 `icons/internal.js` 的渲染函数，避免引入图库总表。
- 确认 `icons/catalog.js` 的名称无碰撞，按[动作设计](./docs/icon-motion.md)登记 `icons/meaning.js`。主轮廓和局部标记分别核对 16、24、32 px。测试直角帽、极值笔宽、暗色背景、动态中断与减少动态。涉及导出器时同步检查路径与原生绘制结果。
- `npm run build:icons` 单独输出 `icons/dist`。根目录 `npm run build` 会生成三个可独立安装的归档和网站预览分块。搜索索引、原生代码生成器和预览图只用于官网或文档。更新发布版本时，请同步 README、快速开始、接口与变更记录中的链接。运行 `node scripts/deploy.mjs --dry-run` 可以对比发布树，不会推送。
- `npm run test:a11y` 使用开发依赖 axe-core 扫描浅色桌面和深色窄屏的关键页面、模板及全部组件详情。浏览器测试继续单独验证可访问名称、输入方式、焦点恢复与减少动态。扫描不能代替真机读屏验证。
- `npm run test:package` 在三个独立空目录中安装归档，为单枚 JS 数据、静态 SVG、Web 注册和声明文件检查路径与体积。框架验证使用 `npm --prefix examples/frameworks run test:icons`。原生验证可运行 `GROW_BROWSERS=chromium,webkit,firefox node scripts/check-native-icons.mjs`，有 SDK 时设置 `GROW_IOS=1`、`ANDROID_JAR` 和 `KOTLINC`。用 Chrome 和 ffmpeg 运行 `node scripts/record-icons.mjs` 可重录文档动图。

## 交付约定

- 组件源码中的 `define('grow-name', GrowName)` 必须是独立顶层语句。新分组同步 `scripts/modules.mjs` 与 `package.json` 公开入口。组件之间的标签依赖登记到 `scripts/entries.mjs`。单组件工厂中只有类与自身属性声明可标注纯函数。注册和自动扫描保留副作用。
- Grow Blocks 的模板、样式、图库和挂载函数由 `scripts/blocks.mjs` 组合成独立 HTML。模板中创建标签时优先使用完整标签名，保证离线打包能识别到所需入口。添加含用户输入的示例时，切换、卸载和重试都要检查。运行 `GROW_TEST=block npm run test:browser`，在禁用外部请求的独立浏览器页面验证下载件。
- `motion/src` 为独立动效包、组件与实验室的共同来源。改动模型时在根目录运行 `npm --prefix motion test` 及 `npm --prefix motion run test:browser`。进入新版本后，使用 `npm --prefix motion run size -- --write` 记录构建体积，并同步包版本及文档。纯函数的速度以秒为单位，时间以毫秒为单位。声音和振动的自动测试使用替身，发布说明中单列真机覆盖。
- `scripts/esm.mjs` 生成保留依赖关系的 ESM 与单标签的浏览器脚本。工程归档排除官网浏览器包。类型声明、可选 React 类型和组件清单必须通过实际消费项目检查。单个控件在全新页面构造，防止其他测试提前注册依赖。
- 提交前确认 `npm --prefix examples/frameworks run test:tsx`、`npm --prefix examples/frameworks run test:delivery` 与 `npm --prefix examples/frameworks run test:contracts` 通过。CI 在拉取请求和手动触发时运行独立浏览器检查，不包含发布权限。发布前另在本机复查触屏、原生导出和减弱动态。
- `npm run test:package` 还会用 `scripts/check-api.mjs` 对比 `tests/v1-api.json`，检查入口、组件成员、事件、变量、图标名和独立动效函数是否被移除。新增 API 不会使历史检查失败，签名和行为另由严格类型与浏览器测试覆盖。确定新基线时才运行 `node scripts/check-api.mjs --write` 并审核差异。
- 每个阶段用 Git 标签记录 API 和已知边界。发新版后检查原有归档摘要。自研代码和原创图标使用 MIT。在 GitHub 发版，不执行 npm 注册表发布。

## 检查与发布

1. 在干净工作区运行 `npm ci`、`npm test`、`npm run size`。发布前在 Chrome、Firefox、WebKit 分别跑浏览器用例，选择需要的框架与原生样例复测。三个归档分别携带 MIT 声明、README、包信息与分发文件，主包还带原始设计参数。
2. 版本更新时同步 `package.json`、锁文件、安装命令和变更记录。在全新目录安装生成的归档，验证 ESM、分组路径、TS 声明与无运行时依赖。构建后可用 `GROW_TSC=/path/to/tsc npm run test:package` 复测，编译器在 PATH 中时直接运行 `npm run test:package`。该检查使用空目录和离线安装，分别按 NodeNext 与 Bundler 严格编译。
3. 提交源码并推送 `main`。首次使用在 GitHub Pages 设置中选取 `gh-pages` 根目录作为[分支发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。首次分支可先运行下一步创建。
4. 在仓库根目录运行 `npm run release:files`，从刚刚验证的构建中组装 GitHub 发行件，并检查输出的 `SHA256SUMS`。该命令在临时目录中准备文件，只做本地操作。使用 Swift 或 Kotlin 示例时运行对应的轨迹测试。说明见 [Swift](./examples/ios/README.md) 和 [Kotlin](./examples/android/README.md)。
5. 明确执行 `npm run deploy` 时，脚本重新构建，检查体积，从 `public/` 取许可列表中的成品，并将新提交追加到 `origin/gh-pages`。部署时从校验过的发行件加入浏览器 ZIP、图标 ZIP 和带版本号的校验清单，不会扫描本地的其他压缩包。已发布的带版本号归档从原分支原样保留，项目使用的锁文件继续有效。同一版本的公开模块有变化时脚本会提示升级版本，只有文档变化时保留原归档。文件树没有变化就跳过，分支推进冲突时不会强推。GitHub Pages 收到分支更新后发布。
6. 核对线上静态资源、示例、单文件模块、归档和指南，等待部署状态成功。若需要回退，从已验证的源码版本重新发布，保留分支历史。
