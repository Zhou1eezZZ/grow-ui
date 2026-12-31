# 版本、下载与兼容性

[v1.1.0 源码](https://github.com/Zhou1eezZZ/grow-ui/tree/v1.1.0) · [变更记录](../CHANGELOG.md) · [许可与来源](../THIRD_PARTY_NOTICES.md) · [验收记录](../design-qa.md)

## 选择交付文件

| 使用方式               | 文件                                                                                                                | 内容                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 已有前端工程           | [grow-ui-1.1.0.tgz](https://zhou1eezzz.github.io/grow-ui/grow-ui-1.1.0.tgz)                                         | 共享 ES 模块、单组件入口、声明文件、编辑器清单与设计变量       |
| 只需要图标             | [grow-icons-1.0.0.tgz](https://zhou1eezzz.github.io/grow-ui/grow-icons-1.0.0.tgz)                                   | 504 枚图标、独立 SVG、注册模块、按需加载的语义动作             |
| 只需要动效             | [grow-motion-1.0.0.tgz](https://zhou1eezzz.github.io/grow-ui/grow-motion-1.0.0.tgz)                                 | 纯数值轨迹、手势、数值控制、共享元素和自选反馈                 |
| 自行托管浏览器脚本     | [grow-ui-web-1.1.0.zip](https://zhou1eezzz.github.io/grow-ui/grow-ui-web-1.1.0.zip)       | 可直接部署的浏览器模块、九个离线 HTML 模板、示例源码和设计常量 |
| 设计工具或原生素材流程 | [grow-icons-svg-1.0.0.zip](https://zhou1eezzz.github.io/grow-ui/grow-icons-svg-1.0.0.zip) | 按名称组织的 504 个独立 SVG 文件                               |

三个包可以分别安装，均使用 ES 模块。CommonJS 项目可在异步边界通过 `import()` 引入。样式表需要由浏览器或支持 CSS 的构建工具处理。官网使用 GitHub Pages，固定归档保留版本号。`npm install` 在这里安装 GitHub 上的文件。本次 grow-ui 使用 1.1.0，Grow Icons 与 Grow Motion 沿用 1.0.0。安装包由 GitHub 提供，未向 npm 公共注册表发布。

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-ui-1.1.0.tgz
```

```js
import 'grow-ui/register/button'
import 'grow-ui/register/date-picker'
```

浏览器静态站点可从 Web 压缩包中选择 `register/date-picker.js`，或一次加载 `auto.js` 自动识别页面上的标签。使用自动加载时保留对应的分组文件。播放图标动效时保留 `icons/motion.js`。为数字指定额外效果时保留 `number-motion.js`。无版本的官网脚本会随官网更新，固定部署时请使用同一版文件。[详细接入方式](./delivery.md)

GitHub Pages 同时提供 [1.1.0 校验清单](https://zhou1eezzz.github.io/grow-ui/grow-ui-1.1.0-SHA256SUMS.txt)。将五份下载件和清单放在同一目录，macOS 可运行 `shasum -a 256 -c grow-ui-1.1.0-SHA256SUMS.txt`。只下载其中一份时，运行 `shasum -a 256 文件名` 并比对对应行。

## 1.x 的公开接口

同一主版本内保留文档公开的入口、标签、属性、事件及其已记录字段、方法、插槽、CSS 变量和样式部件。新增兼容能力使用次版本，修复使用补丁版本。移除公开接口、更换事件含义或破坏现有调用需要记录迁移方法并升级主版本。三个包后续可以分别演进。

组件内部的 DOM 层级、私有属性、构建分块名、官网页面结构和示例中的模拟数据会继续调整。通过已公开的属性、DOM 事件、插槽、变量和 `::part` 定制控件。独立 SVG 和图标名可以直接使用，路径细节与动画关键帧会随视觉修复调整。Grow Studio 的 JSON 带 `version`，只接受文档列出的字段。保留原始 JSON 可以重新编辑。

同一浏览器窗口使用一份版本。一个标签名只能在同一个自定义元素注册表中定义一次。导入顺序不应该决定业务状态，避免把两套不同版本混在同一页。多个可独立部署的应用建议由宿主统一版本。

## 支持与边界

| 环境                          | 已验证或提供                                                                                                                           | 业务方仍需确认                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 现代浏览器                    | Chrome、WebKit、Firefox 的交互、明暗主题、键盘、窄屏与减少动态测试                                                                     | 企业内核、旧系统 WebView、真实软键盘和读屏。表单控件需要 `ElementInternals` 表单关联能力          |
| React DOM 19                  | JSX、严格 TSX、生产和开发模式的表单首次接管                                                                                            | 数组与自定义原生事件在服务端接管后需要显式绑定，见[接管示例](../examples/frameworks/contracts.md) |
| Vue 3、Svelte 5、Angular 20   | 客户端编译、挂载、属性同步和表单提交                                                                                                   | 未覆盖各自的服务端接管、路由生命周期与 Angular Forms 的值访问器                                   |
| Node                          | 工程包在无 DOM 环境导入、生成配色、SVG 与运动轨迹                                                                                      | 浏览器注册后才有交互。需要无脚本提交时另提供原生 HTML 回退                                        |
| iOS 与 Android                | SwiftUI / Kotlin 的 WebView 示例、单枚原生图标、[Swift](../examples/ios/README.md) 与 [Kotlin](../examples/android/README.md) 一维弹簧 | 编译通过无法保证设备手感。相机、文件、外链、网络与返回手势由宿主配置                              |
| Flutter、React Native、小程序 | [容器接入示例](./snippets.md)与[跨端设计参数](./platforms.md)                                                                          | 原生视图另行实现，未提供完整原生组件包                                                            |

组件目标为现代浏览器的 ES2022 模块，实际要求还包括 Web Components、Shadow DOM、CSS 变量、原生对话框等能力。没有为旧内核自动注入补丁。语音、振动、媒体解码和系统剪贴板能力受浏览器及用户设置影响。示例服务使用本地数据，项目接入时需自行提供业务接口。

## 从 1.0 更新

[响应式侧栏](./sidebar.md)单独注册，主入口的 15 个标签保持不变。应用可监听 `collapse` 保存用户偏好，读取 `folded` 了解当前布局。此次同时修正了嵌套滚动中的长文收起、列表预加载和程序调用 `load()` 时的焦点行为。若曾在加载完成后手工移动焦点，检查是否会与按钮触发的焦点恢复重复。通过固定链接安装 1.0.0 的工程仍可沿用[原归档](https://zhou1eezzz.github.io/grow-ui/grow-ui-1.0.0.tgz)。

## 从 0.x 更新

1. 先锁定当前归档，记录关键表单的 `FormData`、默认值、重置行为和事件次数。升级工程入口后检查[按需导入](./delivery.md)。直接部署脚本时保留目录结构，并同步更新缓存。
2. 将依赖内部选择器或临时标志的样式换成公开样式部件与变量。框架预写入复杂对象时使用 JS 属性，按需注册后再赋值。隐藏或禁用的分段选项不再参与选择。
3. 检查拖动末帧、停住再松手与反向。金额、计数和提交结果优先确保数值正确。系统减少动态时，状态更新与交互仍需完整。参考[动效指南](./design/motion.md)。
4. 对照[真实工程验证](../examples/frameworks/README.md)、[跨框架表单](../examples/frameworks/contracts.md)和[设计验收](../design-qa.md)，按应用涉及的平台复测。
