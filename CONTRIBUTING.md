# 维护 grow-ui

在一个变更里保留用户场景、依据、实现与验证。例如「在长对话中查找第 027 期」需要同时改动搜索排序、焦点落点与键盘测试。独立演示的精细参数留在研究笔记，只有通用结论才进入默认组件。

## 设计资料

1. 阅读[更新流程](./docs/research/UPDATING.md)，运行 `npm run docs:check -- --online` 对照作者站；通过 `npm run docs:check -- --douyin links.json` 核对从作者主页整理的新作品地址。
2. 确认作者、媒体和日期。每期在二级标题保留三位期号，写明两版时间与配套文章。新篇章加入 `scripts/build.mjs` 的文档目录。整理记录时不上传原片、短链里的个人跟踪信息、截图、Cookie 或带签名的播放地址。
3. 更新 `docs/design/`、受影响的接口与示例。新建议与现有默认值不同，用实际任务、性能和可访问性决定是否调整。没有应用的创意留在分期笔记里。

## 组件与交互

- 在 `src/` 为可独立运行的组件分组。新标签在 `src/index.js`、分组入口、类型声明与接口文档中同步登记。需要按需加载的大型视觉能力保持独立。
- 组件内部使用原生语义，外部暴露稳定的标签、属性和 DOM 事件。每种状态分别说明来源、何时提交、如何反悔、被打断时从哪里接续。动态文本走插槽或 `textContent`。
- 通用值从 `tokens.json` 派生。调节弹簧后同时校验 `src/palette.js` 的 CSS 采样与 `site/spring.js` 的曲线、临界阻尼和过冲。
- 官网用库内的组件完成界面和交互。普通页面标签负责标题、文字、列表、图表和语义区域。示例加入 `site/catalog.js`，独立验证浏览器复制出来的代码。

## 检查与发布

1. 在干净工作区运行 `npm ci`、`npm test`、`npm run size`。发布前在 Chrome、Firefox、WebKit 分别跑浏览器用例，选择需要的框架与原生样例复测。发布归档只包含 README、包信息、原始参数和分发目录。
2. 版本更新时同步 `package.json`、锁文件、安装命令和变更记录。在全新目录安装生成的归档，验证 ESM、分组路径、TS 声明与无运行时依赖。
3. 提交源码并推送 `main`。首次使用在 GitHub Pages 设置中选取 `gh-pages` 根目录作为[分支发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。首次分支可先运行下一步创建。
4. 明确执行 `npm run deploy` 时，脚本重新构建，检查体积，从 `public/` 取许可列表中的成品，并将新提交追加到 `origin/gh-pages`。同一棵文件树会跳过，分支推进冲突时不会强推。GitHub Pages 收到分支更新后发布。
5. 核对线上静态资源、示例、单文件模块、归档和指南，等待部署状态成功。若需要回退，从已验证的源码版本重新发布，保留分支历史。
