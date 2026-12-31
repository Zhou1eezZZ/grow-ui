# grow-ui 设计与交互验收

## 1.1.0 · 侧栏和返回位置

2026-12-31　[侧栏示例](https://zhou1eezzz.github.io/grow-ui/#components/sidebar) · [作品对照表](https://zhou1eezzz.github.io/grow-ui/#research/s1) · [两版笔记](./docs/research/34-37.md)

### 关掉详情时，保留的是哪一次选择

| 展开导航 | 打开详情后临时让位 |
| --- | --- |
| ![桌面相册的分割式侧栏](./docs/assets/v11-sidebar.jpg) | ![详情打开时图标列没有上下移动](./docs/assets/v11-detail.jpg) |

| 画布上的悬浮面板 | 折叠后的同一张照片 |
| --- | --- |
| ![悬浮面板遮住照片左侧](./docs/assets/v11-floating.jpg) | ![面板收为标题条，浪花和地平线保持原位](./docs/assets/v11-strip.jpg) |

- 分割式在 1,120 px 容器中展开两栏，正文余 576 px。收窄到 1,024 px，左栏收为 68 px，横纵图标中心和折叠键高度保持不变。关闭详情会恢复导航。若先主动收起，关闭详情后仍保留图标列。再减到 860 px 时详情进入模态层。紧凑的官网相册使用了单独的 252 px 正文目标宽度。
- 测试捕捉到一次突变，面板宽度有过渡，选中行底色却在第一帧从 215 px 跳到 44 px，悬浮面板高度也会从 396 px 瞬间变成 60 px。现在选中行随可用宽度收缩，悬浮面板按高度插值，切换过程中画布边界固定。内嵌模式的卡片间距与外侧间距都是 8 px。[深色内嵌效果](./docs/assets/v11-inset.jpg)
- 键盘检查直接聚焦滚动区外的第 16 项。列表滚到该项后仍显示名称，Escape 可以关闭提示。连续反向十次检查按钮节点和偏好。减弱动态时立即落位。另测从右向左、语言切换、菜单打开时隐藏或移除后重新挂载，以及背景滚动解锁。见[侧栏交互检查](./tests/sidebar.mjs)和[触屏检查](./tests/touch.mjs)。

| iOS Safari · 浅色抽屉 | iOS Safari · 深色全屏菜单 |
| --- | --- |
| ![打开相册导航时从右侧仍看得到原页面](./docs/assets/v11-drawer.png) | ![全屏菜单保持海岸项目选中](./docs/assets/v11-full.png) |

两条导航入口原先都叫「打开导航」，模拟器首次测试进入了官网菜单。现在组件的切换键会带上调用方设置的导航名。触屏打开菜单、选择「海岸」、查看照片信息、关闭后改用全屏菜单并选择「沙丘」。检查切换前后的选中状态与背景滚动。点按后不留下键盘焦点圈，用 Enter 再次打开时关闭按钮仍有清晰的指示环。

### 返回照片或文档

| 选中双版，滚到 037 | 打开笔记 | 点 Safari 返回 |
| --- | --- | --- |
| ![进入前第 037 期位于列表底部](./docs/assets/v11-before.png) | ![第 037 期笔记和抖音原片链接](./docs/assets/v11-note.png) | ![返回后第 037 期仍在原位](./docs/assets/v11-returned.png) |

iPhone 17 Pro 模拟器、iOS 26.3 Safari，使用本地生产构建。第 037 期链接中心的屏幕纵坐标在进入前与返回后均为 678.5 pt，双版筛选仍为 37 项。桌面测试还检查前进、再次后退、焦点、刷新以及下一次全新导航。见[作品表回归](./tests/research.mjs)。

[长内容回归](./tests/long-content.mjs)将正文放入侧栏的滚动区，中间另有一层并不滚动的容器。读到末尾再收起，要求段首位置误差不超过 1 px。展开期间上方区域增加 58 px，仍应满足同一条件。另测接近底部自动追加两批、失败重试、切到页脚再收到响应、按钮触发和程序触发的焦点区别，以及订单式小窗的页码栏位置。

### 交付检查

- 118 个自定义元素，114 组示例。Chrome、WebKit 和 Firefox 分别运行 React、Vue、Svelte、Angular 和严格 TSX 示例。对比 React 的 `tabIndex` 和使用主题变量的边框简写，防止生成空的边框样式。
- SwiftUI 示例使用 Xcode 26.3 的 iOS SDK 与 Swift 6 进行类型检查，目标 iOS 15。Kotlin 示例用 Kotlin 2.2.21、JDK 21 和 Robolectric Android 14 API 34 类库编译，各 114 份。这些结果不代表在实体手机上运行或用读屏软件朗读过。
- 可访问性自动检查在浅色桌面和深色窄屏下分别覆盖 23 个页面和 114 组组件详情。浏览器中的键盘与触摸回归单独执行。
- 单标签入口还要在不可见的空白框架中注册、创建和立即移除。覆盖初次连接时尚未布局、菜单打开时移除与重新插入，保证对话框能正常释放。见[单入口测试](./tests/distribution.mjs)。
- 主入口保持 15 个元素。使用 `grow-ui/register/sidebar` 单独注册侧栏，依赖由包内处理。通过归档安装、1.x 接口对照、NodeNext 与 Bundler 类型检查。见[兼容性手册](./docs/compatibility.md)。

## 1.0.0 · 从输入到交付

[兼容范围](./docs/compatibility.md) · [交互取舍](./docs/design/decisions.md) · [三端采样](./scripts/spring-fixtures.mjs) · [框架接管](./examples/frameworks/contracts.md)

| 覆盖面 | 复现与观察 |
| --- | --- |
| 明暗模式 | 在全新 iPhone 16 Pro 模拟器、iOS 26.3 Safari 打开本地生产构建。系统初始为浅色，保持页面打开，切到深色再恢复浅色。三次都跟随系统，状态栏和浏览器工具栏同步变色 |
| 日期与级联 | [视口缩短时保留焦点](./tests/dates.mjs)，编辑年份后继续选月份与日期。聚焦级联搜索时视口缩短，仍可筛选。这里模拟的是键盘占用的几何范围 |
| 手势与帧率 | [确定性时钟](./tests/motion-continuity.mjs)对比 24、30、60、90、120、144 Hz，检查翻书开始后 100 ms 每一层的角度。验证松手时最后一个坐标、拖动方向改变，以及完成回调里立刻开始下一段流式文本 |
| 数字 | [八个数值场景](https://zhou1eezzz.github.io/grow-ui/#components/number)和[数字动效测试](./tests/number-motion.mjs)覆盖多种语言、位数变化、中途改向、高频更新、按需加载与网络失败。静态数字、默认显示和普通计数不取额外脚本 |
| 框架 | [独立消费项目](./examples/frameworks/contracts.mjs)安装真实归档，验证 React 19 开发与生产构建接管、Vue 3 和 Angular 20 延迟注册、Svelte 5 挂载，以及原生表单重置。三个浏览器各六项 |
| 安装包 | 三个真实归档经过独立的离线安装、publint 严格检查和 Are the Types Wrong 的 ESM 检查。验证 `import 'grow-ui/tokens.css'` 能通过 TypeScript 严格副作用导入检查，并经打包器生成单独样式文件 |
| 编辑器与版本演进 | [清单测试](./tests/manifest.test.mjs)检查继承属性、模板部件、泛型映射和原生事件。[兼容性检查](./scripts/check-api.mjs)对照 [1.x 基线](./tests/v1-api.json)，核对组件、入口、公开成员、事件、图标和动效函数 |
| 读屏与键盘 | [自动扫描](./tests/accessibility.mjs)在浅色桌面与深色窄屏下分别检查 20 个页面及 113 个组件详情，共 266 次。补齐加载按钮和文字头像的可访问名称、评论列表角色及标题层次。另测连续方向键、隐藏选项、领券与上传状态切换后的焦点 |
| 原生 | iPhoneOS 26.2 SDK、Swift 6.2.4，以 iOS 15 为编译目标。Kotlin 2.2.21、JDK 21，使用 Robolectric 的 Android 14 API 34 类库。分别检查 113 份容器示例、504 枚静态图标及设计令牌。各用 256 组位置、速度采样对照 JavaScript，含 80 ms 改向 |

| iOS Safari · 浅色 | iOS Safari · 深色 |
| --- | --- |
| ![模拟器中首页跟随系统浅色](./docs/assets/v1-ios-light.png) | ![同一模拟器切到深色](./docs/assets/v1-ios-dark.png) |

这些检查没有在实体手机上操控键盘、测量震动或使用读屏软件朗读。浏览器对音视频解码的支持不同，无法原生播放时走失败与重试分支。此处不作所有设备、所有无障碍场景均合格的声明。

## 0.9.0 · 方案与模板联动

[工作台](https://zhou1eezzz.github.io/grow-ui/#studio) · [编辑器测试](./tests/studio.mjs) · [联动测试](./tests/studio-blocks.mjs) · [GitHub 检查](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52506676429)

切换六种预设后手动改色，拖动滑杆再撤销，验证导出的样式与实际显示一致。导入旧文件读完之前选择新的文件，旧回执不能覆盖新方案。关闭局部方案时还原原样式且保留草稿，临时文件地址及时释放。浏览器拒绝保存时仍可导出。

## 0.8.0 · 九个离线页面

[![Grow Blocks 模板目录](./docs/assets/v1-blocks.png)](https://zhou1eezzz.github.io/grow-ui/#blocks)

[模板与下载](./tests/blocks.mjs) · [账户与社区](./tests/block-account.mjs) · [对话与预约](./tests/block-dialogue.mjs) · [GitHub 检查](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52505414595)

三个内核各自下载九个完整 HTML，在新页面拦截外部网络请求后从本地文件打开，实际发送模拟消息、预约、预览图片、核对购物车和修改资料。预览中输入的测试文本没有出现在下载文件里。

## 0.7.0 · 可中断的弹簧与手势

[![弹簧实验室的位移、过冲和物理参数](./docs/assets/v1-motion.png)](https://zhou1eezzz.github.io/grow-ui/#motion)

[动效实验室](./tests/physics-lab.mjs) · [轨迹与控制器](./motion/tests) · [GitHub 检查](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52502065581)

分别记录改向前后的位置、速度与最终目标，比较快甩与停住后再松手。使用相同的图像节点往返切换布局，保留焦点和可取消的动画。音频和触觉默认关闭，测试用替身验证主动开启、停止和减少动态，不触发设备输出。

## 0.6.0 · 移动端下单与操作恢复

[试用完整下单](https://zhou1eezzz.github.io/grow-ui/#scenes/checkout) · [试用语言切换](https://zhou1eezzz.github.io/grow-ui/#languages) · [表单与队列 API](./docs/flows.md)

- [下单过程](./tests/checkout.mjs)从 799 元选配开始，领券后为 749 元。切换到 599 元版本暂停抵扣，数量改为 2 后自动更新为 1,148 元。测试库存变化、券过期、二次确认、回执失序、保留请求标识和离页取消。下载版重新从初始数据构建，输入过的地址不进文件。
- [表单汇总](./tests/flows.mjs)在输入控件同步校验结果后再读取，问题可定位回原控件。上传连点只启动一次，超出限制的文件不进入队列，任务取消后旧回调无效。长按达到阈值并在范围内松手才确认，移出、Esc 可反悔，键盘可独立完成操作。
- [语言与方向](./tests/i18n.mjs)核对英语包先加载和后加载、局部切换、数字格式、表单值、可访问名称与嵌套区域。原语言不显式加载额外词典。布局另以窄屏、深色和合成触摸验证。

## 0.5.0 · 按需引入与真实项目接入

[![日期选择器的 TSX 导入与严格类型示例](./docs/assets/v05-tsx.png)](https://zhou1eezzz.github.io/grow-ui/#components/date-picker?lang=tsx)

[工程接入](./docs/delivery.md) · [React 19 TSX 示例](https://zhou1eezzz.github.io/grow-ui/#components/date-picker?lang=tsx) · [总览](https://zhou1eezzz.github.io/grow-ui/#components)

| 原有问题 | 现在怎样验证 |
| --- | --- |
| 两个入口使用不同的同名类 | [分发回归](./tests/distribution.mjs)组合浏览器分组、整包和标准 ESM 入口，逐项核对导出、页面实际元素和可构造性 |
| 单个标签顺带注册整组 | 114 个标签分别在空白环境中加载，核对注册清单。工程入口、浏览器单文件入口都测，并用安装归档核对步进器不包含月历和评分 |
| 复制 JSX 后迁移到 TypeScript 需要手动配置 | 保留原来的 JSX，另生成 110 份 TSX。使用 React 19 类型和 TypeScript 5.9 严格编译，包括空值检查和可选属性检查，另验收 13 个反例。Chrome、WebKit、Firefox 各挂载 110 份 |
| 无 DOM 直接导入会报错 | 从安装包导入全部公开模块及逐个标签。使用 [Vite 生产构建](./examples/frameworks/delivery.mjs)运行 React 服务端输出、客户端接管、修改数量和选择闰日 |
| 组件总览一次加载所有示例 | 1240 × 870 初次打开仅加载 15 个脚本，约 130 KiB gzip。验证慢速触屏、返回、搜索、单项命中、失败重试和旧请求退场，保留 150 KiB 上限 |
| 设计改变缺少长期依据 | 将两层「生长」写入[设计指南](./docs/design/README.md)，补充观察与验证记录、速度连续性、减弱动态和中断的验收规则 |

**复测**　在独立目录使用锁文件安装。运行 `npm test`、`npm run size`、`npm run test:package`，再按照[框架说明](./examples/frameworks/README.md)运行 TSX、Vite、跨框架和图标用例。自动检查在 [PR 工作流](./.github/workflows/check.yml) 中配置，不执行发布。

## 0.4.0 · Grow Icons 0.1.0

[打开图标中心](https://zhou1eezzz.github.io/grow-ui/#icons) · [按需引入](./icons/README.md) · [8 枚真实图标的动效预览](./docs/assets/icons-motion.gif) · [语义动作设计](./docs/icon-motion.md)

[![Grow Icons 桌面版，图形列表与实时样式面板](./docs/assets/icons.png)](https://zhou1eezzz.github.io/grow-ui/#icons/planet)

| 触屏浏览 | 深色调整与导出 | SwiftUI 独立绘制 |
| --- | --- | --- |
| ![手机在浏览咖啡图标](./docs/assets/icons-mobile.png) | ![手机的深色描边和配色面板](./docs/assets/icons-adjust.png) | ![iPhone 16 Pro 模拟器中由 SwiftUI Canvas 绘制的 12 枚图标](./docs/assets/icons-swiftui.png) |

### 从选图到上线

- **找图标**　按中文、英文、业务关键词检索 19 个分类的 504 枚图标。搜索、翻页、收藏、链接回到同一图标、空结果和键盘方向移动分别测试。手机可横滑分类，也能打开全部分类面板。桌面和手机的浅色与[深色状态](./docs/assets/icons-dark.png)使用同一套变量。
- **改外观**　调节尺寸、笔宽、圆润 / 切角 / 锐利、主笔与强调笔颜色。在官网同步笔宽和边角后检查导航和内部图形。单枚导出在 React、Vue、HTML、SVG、JS 等格式间切换时保留参数。下载的 SVG 和同参数的 Node 输出相同。
- **看动作**　102 种动作按物体受力点和局部功能分配。验证动画打断、临时笔画清理、页面隐藏、减少动态的即时切换与延迟加载。默认展示的星环和球面缺口需要同步。采样的是实际 Web Animations 时间线，预览图由[录制脚本](./scripts/record-icons.mjs)生成。
- **替换内部图形**　20 个组件源文件改用同一套路径。常规操作图标、日期、步进器、点赞、评分和状态反馈分别验证。[内部测试](./tests/icon-internals.mjs)核对图形来源、三种端点风格及状态来回切换。环形进度、专用动效轨迹、品牌标志、GitHub 标识和配色色样保留自身几何。
- **检查包体积**　基础包、图标包、网站分开输出。安装包中的单枚路径、注册模块、静态文件逐一解析。使用 [esbuild 的首块输入检查](./scripts/check-icons.mjs)确认单枚引入不含其他图标或动效实现。首页不请求图库，图标中心首次展示时只请求一块 48 枚的预览路径。切换到 Swift 或 Kotlin 时才请求原生代码生成器。

### 检查边界

| 项目 | 复核结果 |
| --- | --- |
| 画布边缘 | 最大常用宽度 3 下，早期锐利线帽有 43 枚越过画布。逐条修正顶点和边线。[像素检查](./tests/icon-usage.mjs)在扩大画布上重画完整笔画，504 枚 × 3 种边角 × 3 种引擎共 4,536 组未见越界。另测导出线宽 4 的额外留白 |
| 响应式 | Chrome、WebKit、Firefox 各检查 46 个宽度，320–1920 px，未出现页面溢出。iPhone 16 Pro 模拟器使用 iOS 26.3，未做实体手机测试 |
| 操作和辅助技术 | Tab 避开组内冗余停靠点，方向键可移动。Chrome 使用 axe-core 对桌面与手机共 9 个页面及弹窗状态执行 WCAG A 和 AA 自动规则，未报告违规。自动化无法覆盖真实读屏体验 |
| 框架 | 从代码面板取实际输出，在隔离项目中运行 React 19、Vue 3、Svelte 5、Angular 20 和 HTML。三浏览器合计 24 个运行样例，覆盖全局与局部描边和减弱动态 |
| 原生导出 | Swift 6 针对 iOS 15 对全部 504 份代码进行类型检查。Kotlin 2.1.21 配合 JDK 17、Android SDK 35 编译全部 504 份。另取下载的 12 份 Swift 文件实际运行，12 份 Kotlin 文件单独编译。未在 Android 实机运行 |
| 几何转换 | 976 条路径逐层检查。圆弧转三次贝塞尔曲线，三引擎下最大像素覆盖差小于 2%。静态 SVG、SwiftUI、Kotlin 导出不包含 Web 交互动效 |

### 发布前复测

在全新目录从锁文件安装，使用 Chrome 159、Playwright WebKit 27.2、Firefox 162。24 项 Node 测试和三种浏览器各 50 组回归均通过。另运行 110 个 SwiftUI 和 110 个 Kotlin 的原有组件示例编译检查，以及 440 个 Web 框架示例共 1,320 次挂载。当前无头 Firefox 环境无法解码示例音视频，该项验证了与原生播放器一致的错误提示和重试。

- iOS 26.3 Safari 在模糊吸顶导航下，切换系统配色时页面和主题标记已变化，状态栏却可能停留在旧色。更新底色时短暂让导航使用实色，120 毫秒后恢复背景模糊。对未插入测试脚本的图标中心连续切换浅、深、浅、深、浅，逐次核对系统栏与页面像素。
- 同一套 Node 和 gzip 9 级压缩下，`grow-ui.js` 从 16,345 B 降到 16,276 B，`all.js` 从 161,871 B 降到 159,662 B。动效单独请求 5,653 B。购物车的三个独立 esbuild 示例首块分别为路径 144 B、生成静态 SVG 970 B、Web 注册 1,578 B。完整安装归档还包含类型、文档和其他入口，和首屏传输量不同。

### 线上安装与 iOS 模拟器复测

[源码与标签](https://github.com/Zhou1eezZZ/grow-ui/tree/grow-icons-v0.1.0) · [GitHub Pages 构建](https://github.com/Zhou1eezZZ/grow-ui/actions/runs/52483275420) · [图标中心](https://zhou1eezzz.github.io/grow-ui/#icons)

| iPhone 16 Pro 模拟器 · Safari 浅色 | 同一页面跟随系统切到深色 |
| --- | --- |
| ![浅色咖啡图标和系统状态栏](./docs/assets/icons-safari-light.png) | ![深色咖啡图标和系统状态栏](./docs/assets/icons-safari-dark.png) |

- 从正式站核对 34 个文件，与发布分支逐字节一致。11 个分块中有 504 个不同名称，覆盖 19 个分类和 102 种动作。以往五个 grow-ui 压缩包均原样保留。
- 从公网安装两个包，校验安装锁文件与干净构建的一致性。分别从本地安装包与官网跨域载入购物车。静态时只请求单枚注册文件和渲染器，播放时才加载动效，随后导入组件库并检查含闰日的日期面板。
- 三种浏览器从正式站验证九种代码格式、搜索、收藏、配色、复制、SVG 下载、手机视口操作、单枚导入和新旧入口组合。加载线上 JS 模块重跑悬停圆角与边缘点击回归。取 12 枚图标对应的 24 个 Swift 和 Kotlin 文件，均与本地已编译的版本一致。

| 发布归档 | 大小 | SHA-256 |
| --- | ---: | --- |
| [Grow Icons 0.1.0](https://zhou1eezzz.github.io/grow-ui/grow-icons-0.1.0.tgz) | 109,743 B | `fdafb6f46e6be9ea166f24b2ed426fe32d85807065a5178104811ac4f806fabb` |
| [grow-ui 0.4.0](https://zhou1eezzz.github.io/grow-ui/grow-ui-0.4.0.tgz) | 416,566 B | `49f78437325a0d2dc84c84bd4bab0cec46db30ec4d3d575fa47b70419c910cc8` |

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
