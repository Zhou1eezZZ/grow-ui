# grow-ui 0.3 系列设计与交互验收

## 0.3.1 · 悬停圆角与点击范围

[打开日期选择器](https://zhou1eezzz.github.io/grow-ui/#components/date-picker) · [运行用例](./tests/corners.mjs) · [版本源码](https://github.com/Zhou1eezZZ/grow-ui/tree/v0.3.1)

在相同桌面视口、3 倍设备像素比下，分别从 0.3.0 和 0.3.1 的官网组件详情页截图。鼠标停在同一按钮，等过渡完成后采集控件区域。第一行看左侧圆弧，后三行看右侧圆弧。

| 状态 | 0.3.0 | 0.3.1 |
| --- | --- | --- |
| 日期输入区 | ![旧版左侧边线变细](./docs/assets/hover/before-date.png) | ![新版沿输入框整体着色](./docs/assets/hover/after-date.png) |
| 清空日期 | ![旧版右侧色块覆盖弧线](./docs/assets/hover/before-clear.png) | ![新版清空键背景内收](./docs/assets/hover/after-clear.png) |
| 步进器加号 | ![旧版加号贴边](./docs/assets/hover/before-stepper.png) | ![新版加号保留间距](./docs/assets/hover/after-stepper.png) |
| 显示密码 | ![旧版显隐键压到右边](./docs/assets/hover/before-password.png) | ![新版保留完整边界](./docs/assets/hover/after-password.png) |

**问题范围**　逐页扫描 110 个独立示例中可见的 372 个交互元素，按子项和外框的实际尺寸、圆角和裁切方式定位风险。默认 13 px 输入框配 1 px 边线，内侧半径约为 12 px。原来的 10 px 子按钮底色能够越过这条弧线。日期、时间、搜索、步进器、标签输入、取色、密码和自动补全均可复现。增大圆角后，月历底部和行内提示的关闭按钮也有遮挡。选项菜单、下拉和级联的触发器在这次检查中未见相同遮挡。

**像素验证**　在 Chrome、WebKit 和 Firefox 上分别检查 23 个目标，覆盖默认输入框 / 面板圆角 13 / 20 px 和自定义 22 / 30 px。用红通道相同、绿通道差异明显的表面和悬停色，观察悬停时原有边线像素的红通道是否被改写。三种引擎合计 138 组中，旧版检测到 84 组遮挡，修复后为 0。附带的自动化用例还检查深色、从右向左布局、反馈色块实际生效、弹层的取消操作和可点击范围。扫描只涵盖这些可见状态，无法穷举外部样式和全部业务组合。

**边缘按压**　原先按下后缩放整个按钮，指针在热区边缘停住时，松开可能落在按钮外。现在图标缩放，按钮位置和尺寸不变。测试在日期框左端向内 4 px、清空键和数量增加键等按钮右端向内 1 px 按住，等待动画结束再松开，检查弹出、清空、增量和显隐状态。

**过渡中的边线**　在官网日期详情页，按移入日期框、移到清空键、移回日期框的顺序操作。调长颜色过渡以便逐帧定位，在每段进度的 25%、50%、85% 暂停。保留指针位置和外壳颜色，将内部按钮临时设为透明，拍摄同一帧作为参照。比较外框向内 5 CSS px 的区域，允许每个颜色通道相差 2 个灰阶。六套预设 × 明暗两种模式 × 三种引擎共 324 个采样画面，未发现子按钮覆盖边线。

**构建与线上复测**

- 独立目录依据锁文件安装。17 项 Node 测试通过，Chrome、WebKit 和 Firefox 各通过 44 组浏览器用例。React、Vue、Svelte、Angular 共 440 份示例通过编译，在三种浏览器中成功挂载 1,320 次。当前 Firefox 测试环境的原生播放器无法解码示例音视频，验证了错误提示与重试。此次悬停检查使用桌面浏览器。
- [GitHub Pages 发布成功](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52464792718) 后，在三种浏览器里实际打开官网日期框，切换年月，选中 2028 年 2 月 29 日。用线上模块复测悬停、边缘按压与键盘焦点。Chrome 的四张官网悬停截图与上表修复后的图片逐字节相同。
- 对照发布分支核验 11 个线上文件。从空项目安装 [0.3.1 归档](https://zhou1eezzz.github.io/grow-ui/grow-ui-0.3.1.tgz)，复测悬停与边缘按压。四个历史版本的归档保持原样。0.3.1 的 SHA-256 为 `1b9cf6247d945237545f2f20a1cd9febb19294106f8498f2c5c179f6390025e5`。

## 0.3.0 · 主题、日历与多平台示例

2026-12-29 · [官网](https://zhou1eezzz.github.io/grow-ui/) · [本版源代码](https://github.com/Zhou1eezZZ/grow-ui/tree/v0.3.0) · [0.2.0 验收记录](https://github.com/Zhou1eezZZ/grow-ui/blob/e3a5826/design-qa.md)

## 1. 首次打开官网

| 原有标志 | 新版标志 |
| --- | --- |
| ![有深色叶脉的双叶标志](./docs/assets/brand-before.png) | ![渐变双叶与新版字标](./docs/assets/brand-after.png) |

同一台浏览器，系统偏好均为浅色，手机视口均为 390 × 844。左图首屏错误地使用深色。右图在页面脚本完成前已经选择浅色。点击顶部双色圆点可以恢复跟随系统。

| v0.2.0 | v0.3.0 |
| --- | --- |
| ![原先的浅色系统首屏](./docs/assets/mobile-0.2.png) | ![新版默认浅色首屏](./docs/assets/mobile.png) |

原来的叶片在 31 px 盒子中只有十余像素宽，深色斜线切断了渐变。新版移除内部描边，保留双叶和短茎。字标用 MuseoModerno 的曲线和圆点，拉丁正文继续使用 Manrope。品牌子集约 2.3 KB，随官网提供字体许可，组件包不含字体。

- 在 Chrome、Firefox 和 Playwright WebKit 中阻止应用模块执行，分别检查初次浅色、初次深色、已保存配色、浏览器拒绝本地存储。检查 HTML 根节点、色表、原生控件外观和浏览器主题色。
- 在隔离的 iPhone 16 Pro 模拟器、iOS 26.3 中，用 Safari 打开页面，再在 WKWebView 内将系统从浅色切至深色再切回来。外观模式始终为 `system`，画布随系统变化，页面和视口宽度均为 402 CSS px。[Safari 中的配色设置](./docs/assets/ios-safari.png)

## 2. 在当前页面调色

[![选择鸢尾主题，查看浅色、深色两张交互卡和实际颜色](./docs/assets/theme-editor.png)](https://zhou1eezzz.github.io/grow-ui/#themes)

- 试用六套预设，分别锁定和释放辅助色。切换方案再回来、刷新页面、手动编辑单个深色变量、恢复自动值、撤销、重置和导出。JSON 下载内容与当前两个预览一致。
- 检查屏幕上的主色、背景、局部明暗区域、嵌套 Shadow DOM、暂停状态的生长动画和按钮。调整时不销毁表单。图片、视频和用户选择的固定材质保留原色。
- 默认色表来自相同的生成算法。自动测试包含 1,024 个分布样本，另加黑、白、灰、三原色与互补色。按最终 HEX 数值检查文字、焦点、主按钮与辅助按钮上的颜色、控件边界。编辑器拒绝会令测试颜色对失去可辨性的精调，并保留此前有效的值。
- 仅凭颜色对无法证明画面可访问。实际页面另用 axe-core 4.14 的 WCAG A/AA 规则检查明暗、日期面板和代表性配色等 364 个状态，未报告违规。仍需产品在实际素材、业务错误和辅助技术下验收。

## 3. 从日期框跳到指定年月

日期框和独立月历现在共用同一份实现。点开标题的年份，可跨 12 年翻页或直接输入，再选月份和具体日期。切换年月和点击今天只移动视图，区间模式选齐后才提交。

| 手机网页 | 直接编译官网 Swift 示例 |
| --- | --- |
| [![网页中的年份面板](./docs/assets/date-picker.png)](https://zhou1eezzz.github.io/grow-ui/#components/date-picker) | [![模拟器中的 SwiftUI 年份面板](./docs/assets/ios-example.png)](https://zhou1eezzz.github.io/grow-ui/#components/date-picker?lang=swift) |

- [日期回归](./tests/dates.mjs)覆盖两个分组的加载顺序、闰日、1970 年、最小及最大值、步长、只读、表单重置、区间草稿、取消、方向键、短屏与窄屏。日期面板内没有可唤起系统日期选择器的输入框。
- 第一次运行 SwiftUI 示例时，模拟器上的单独 WebView 在 `system-ui` 优先时把中文显示为方框。确认 DOM 字符正确后，按同一段中文比较不同字族。改用显式中文字体回退，再编译安装，年份面板文字恢复正常。在年份面板打开时切换系统深浅偏好，选中日期和当前视图保留。
- [焦点回归](./tests/focus.mjs)分别测试鼠标与触摸模拟。分段选择器不再给整个组描边。方向键给目标选项显示焦点。滑杆在鼠标、键盘和触摸之间切换时即时调整提示，日期和下拉框选完后不留多余外圈。
- Firefox 解码失败提示曾在按下与松手之间把下方开关推移 28 px。音频组件改在空闲进度条的位置提示重试。重复切换音乐场景 30 次，开关未再漏掉点击。

## 4. 复制并运行不同平台的示例

[![日期框的 React 状态绑定、七个标签和下载按钮](./docs/assets/code-examples.png)](https://zhou1eezzz.github.io/grow-ui/#components/date-picker?lang=react)

初次进入时是 React。在同一页切换技术栈，保留演示值、同步代码与文件扩展名，分享链接记录所选语言。窄屏折叠为一列选择。独立预览隐藏官网导航和代码区。

| 检查 | 结果与限制 |
| --- | --- |
| 构建 | 使用暂存区导出的独立目录按锁文件安装。114 个标签，110 组组件示例，七种格式合计 770 份。34 章文档 |
| 常规回归 | 17 项 Node 测试。Chrome 159.0.8154.113、WebKit 27.2 和 Firefox 162.0.1 各 42 组浏览器测试，覆盖六个消费场景、示例下载和语言切换 |
| Web 示例 | 110 份 HTML 在独立端口分别运行。React 19、Vue 3、Svelte 5、Angular 20 各 110 份，经过对应的编译或模板转换后在三个引擎分别加载，共 1,320 次挂载。对按钮、日期、级联、下拉、步进与表格另做交互和数据检查 |
| 移动端示例 | 110 份 SwiftUI + WKWebView 通过 Swift 6 和 iOS SDK 类型检查，其中日期示例在模拟器实际装载。110 份 Kotlin + WebView 用 Kotlin 2.2.21 与 Android API 35 编译。未验证 Android 设备，未在实体 iPhone 上运行 |
| 布局与手势 | 三种浏览器检查 320–1600 px 下的导航和主要页面，共 417 组尺寸与页面组合。所有独立预览另以 360 px 复查。触摸、双指和笔压是模拟输入 |
| 安装包 | 从空项目安装版本归档。31 个 JS 子路径、114 个标签映射通过 TypeScript NodeNext 和 Bundler 严格检查。无第三方运行时依赖 |

**边界**　应用内的 Swift 与 Kotlin 示例展示嵌入式网页。仓库另有原生设计参数和 SwiftUI 开关。Flutter、React Native 与小程序是接入参考。Safari 真机、VoiceOver/TalkBack、Android 宿主权限与应用业务流程仍需按产品环境验证。Chrome 和 WebKit 验证了实际音视频播放。本机 Playwright Firefox 的原生媒体元素也不能正常解码，验证的是错误状态与重试。

## 正式站复核

[GitHub Pages 部署成功](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52458633749)。源码标签 `v0.3.0` 对应 `99669b4`，发布分支为 `88785c2`。对照分支逐字节核对线上首页、模块、字标、示例、文档索引及四份归档等 17 个文件。0.1.0、0.1.1、0.2.0 的归档均与升级前相同。新项目用[公开安装包](https://zhou1eezzz.github.io/grow-ui/grow-ui-0.3.0.tgz)安装，验证零运行时依赖、六套预设和 TypeScript 导入。

三种浏览器均通过正式站的触摸外观、技术栈切换和组件目录复测。Chrome 另复测完整调色、场景和跨站 HTML 示例。iPhone 模拟器中的 Safari 从公网载入首页，跟随系统从浅色切到深色。用正式站的 Swift 代码再次编译和安装测试 App，显示[深色年份面板](./docs/assets/ios-date-dark.png)。

归档 SHA-256 为 `814c66135107b671d52b28c12917b5e12aaf8ab8f565bc4b8cdb9206a4b38e93`。

## 复现

```sh
npm ci
npx playwright install chromium webkit firefox
GROW_BROWSERS=chromium,webkit,firefox npm test
npm run size
npm run test:package
npm --prefix examples/frameworks ci
GROW_BROWSERS=chromium,webkit,firefox npm --prefix examples/frameworks run test:samples
```

`GROW_BROWSER_CHANNEL=chrome` 允许使用已安装的 Chrome。`npm run test:package` 在 PATH 中查找 `tsc`，也可通过 `GROW_TSC` 指定绝对路径。原生编译选项见[框架接入验证](./examples/frameworks/README.md)。生产接入时请参照[主题与配色](./docs/colors.md)、[多平台说明](./docs/snippets.md)和[维护手册](./CONTRIBUTING.md)。
