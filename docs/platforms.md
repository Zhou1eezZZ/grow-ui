# grow-ui 跨框架与跨端接入

**有浏览器 DOM 的页面可以共用一份组件代码。换成原生视图或小程序组件时，共用设计参数、交互规则和验收用例，另写渲染层。** 选型时先看页面由谁绘制，再看业务使用哪门语言。

[多平台示例](./snippets.md)说明七种可复制代码、下载文件和独立预览地址，也提供 Flutter、React Native 与小程序的容器用法。

**单枚原生图标**　在 [Grow Icons](https://zhou1eezzz.github.io/grow-ui/#icons/planet) 的代码面板中选择 Swift 或 Kotlin，按当前尺寸、边角、颜色和粗细导出静态原生代码。SwiftUI 直接用 Canvas，Android 使用 Drawable。组件示例中的 WebView 可继续播放交互动效。参见[导出与接入](../icons/README.md)。

## 选一条接入路径

| 宿主 | 可复用范围 | 接入成本与边界 |
| --- | --- | --- |
| HTML、React DOM 19、Vue 3、Svelte 5、Angular 20 | 同一份 Web 组件 | 客户端加载一次 ES 模块。框架负责业务状态，控件负责手势、焦点和动画。 |
| 服务端渲染、静态站点 | 标签、初始特性、插槽文字 | 浏览器注册组件后才具备完整交互。服务端保留正文、真实链接和必要的原生表单回退。 |
| [iOS WKWebView](https://developer.apple.com/documentation/webkit/wkwebview)、[Android WebView](https://developer.android.com/develop/ui/views/layout/webapps/webview#UsingJavaScript) | 整个 Web 页面 | 检查实际内核、模块加载和 JavaScript 设置。Android WebView 默认关闭 JavaScript。还要在真机检查安全区、软键盘和系统返回手势。 |
| [微信小程序](https://developers.weixin.qq.com/miniprogram/dev/framework/custom-component/) | 原生页面复用设计参数和状态规则，视图另写 WXML、WXSS | [web-view](https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html) 可在符合条件的账号里整页承载 H5，外部业务页面需配置业务域名。微信文档目前列明个人类型小程序不支持此组件。 |
| SwiftUI、Compose、[React Native](https://reactnative.dev/docs/intro-react-native-components)、[Flutter](https://docs.flutter.dev/learn/pathway/tutorial/widget-fundamentals) | 颜色、空间、动效目标、可访问性规则 | 各自封装原生控件或 Widget，重做手势、字体缩放、焦点和读屏适配。React Native 的原生视图无法直接安装 React DOM 的自定义元素。 |

当前提供 Web 组件、Swift / Kotlin / Dart 三份原生常量、纯 SwiftUI 开关、Swift 与 Kotlin 的弹簧示例和每个组件的 iOS / Android WebView 代码。需要把整页嵌进 App 时先验证 WebView。需要和原生列表、导航手势及系统设置深度配合时，优先做对应平台的原生组件。三份常量不包含渲染层，其他原生控件需要在各端实现。

## 跨端对齐回弹

[Swift 示例](../examples/ios/README.md)提供原生开关和可改向的弹簧演示。[Kotlin 示例](../examples/android/README.md)提供同一维度的位置与速度计算。两者都能在本地运行，无需载入 WebView。对常规、临界、极强阻尼、无阻尼和带初速度的情况，使用同一份[数值对照](../scripts/spring-fixtures.mjs)分别检查 256 个采样点。

按 18 个逻辑单位的行程计算，80 ms 时位置约 15.3526、速度约为正 126.7133 单位每秒。此时把目标改回零，应先保留原来的位置与速度。经过 4 ms，位置约 15.6946，仍在前进。40 ms 后已折返到约 10.6043。Web 的 CSS px、iOS 的 pt 与 Android 界面的 dp 都是各自的逻辑单位，对比进度与速度时要保持坐标尺度一致。触感、系统手势和辅助技术仍需按设备验收。

## 保持运行时轻量

1. 组件直接继承 `HTMLElement`，交给浏览器注册。React、Vue、Svelte 只存在于使用它们的业务工程。开发工具和示例依赖留在构建、测试阶段。
2. 用 [Shadow DOM](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_components/Using_shadow_DOM) 隔离内部结构和样式。业务方通过已公开的属性控制行为，通过可继承的 CSS 变量调整主题。保持默认值完整，避免要求页面额外加载一套全局样式。
3. 多个子应用共用一个窗口时，由宿主统一版本与加载入口。[同一注册表不能重复定义同名标签](https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry/define#exceptions)。跳过重复定义只能避免报错，无法让两个不兼容版本同时生效。

## 一份接口，四种写法

以下示例都实现「消息提醒」开关和「恢复默认」按钮。默认开启，点击开关后读到新状态，点击按钮恢复为开启。将浏览器模块入口放在示例同目录，保留其相对依赖，按实际部署路径调整 `./grow-ui.js`。下面的框架示例用于客户端渲染。

- Web 端使用[自定义元素](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_components/Using_custom_elements)。对页面暴露标签、属性、插槽和 DOM 事件，样式由组件维护，无需拼接工具类名。
- `checked` 按 HTML 布尔特性的约定使用。初始关闭时省略它，运行中写 `element.checked = false`。字符串 `checked="false"` 仍然包含该特性。
- 从监听器的 `event.currentTarget.checked` 同步读取结果。业务层只订阅开关的 `change`，同时监听 `click` 再手动取反会导致状态重复变化。

### 原生 HTML

通过本地 HTTP 服务或 HTTPS 打开，避免直接双击 HTML 遇到模块加载限制。

```html
<grow-switch id="alerts" checked>消息提醒</grow-switch>
<grow-button id="reset">恢复默认</grow-button>
<output id="status">已开启</output>

<script type="module">
  import './grow-ui.js'

  const alerts = document.querySelector('#alerts')
  const status = document.querySelector('#status')

  function render(enabled) {
    alerts.checked = enabled
    status.textContent = enabled ? '已开启' : '已关闭'
  }

  alerts.addEventListener('change', event => render(event.currentTarget.checked))
  document.querySelector('#reset').addEventListener('click', () => render(true))
</script>
```

### React DOM 19

[React 19](https://react.dev/blog/2024/12/05/react-19#support-for-custom-elements) 在客户端优先写入元素已有的同名 JS 属性。先导入组件模块，再挂载应用，确保 `checked` 已定义。以下为 JavaScript JSX。使用 React 19 的 TSX 项目在入口写 `import type {} from 'grow-ui/react-types'`，声明随包提供，不增加运行时代码。可参考[带类型的级联表单](../examples/frameworks/RegionForm.tsx)。声明遵循 [React 的 JSX 类型扩展规则](https://react.dev/blog/2024/04/25/react-19-upgrade-guide#the-jsx-namespace-in-typescript)，从组件库的 DOM 类型取得标签、引用与可写属性。它只在编译期间生效，实际注册由客户端选择的入口负责。

```jsx
import { useState } from 'react'
import './grow-ui.js'

export default function Alerts() {
  const [enabled, setEnabled] = useState(true)
  return (
    <>
      <grow-switch checked={enabled} onChange={e => setEnabled(e.currentTarget.checked)}>
        消息提醒
      </grow-switch>
      <grow-button onClick={() => setEnabled(true)}>恢复默认</grow-button>
      <output>{enabled ? '已开启' : '已关闭'}</output>
    </>
  )
}
```

### Vue 3

使用 Vite 时，将以下配置合并到已有的 Vue 插件选项中，使模板编译器识别 `grow-` 前缀。Vue 会优先将同名值写入 DOM 属性，详见 [Vue 与 Web Components](https://cn.vuejs.org/guide/extras/web-components#using-custom-elements-in-vue)。

```js
// vite.config.js
import vue from '@vitejs/plugin-vue'

export default {
  plugins: [
    vue({
      template: {
        compilerOptions: { isCustomElement: tag => tag.startsWith('grow-') }
      }
    })
  ]
}
```

```vue
<script setup>
import { ref } from 'vue'
import './grow-ui.js'

const enabled = ref(true)
</script>

<template>
  <grow-switch :checked="enabled" @change="enabled = $event.currentTarget.checked">
    消息提醒
  </grow-switch>
  <grow-button @click="enabled = true">恢复默认</grow-button>
  <output>{{ enabled ? '已开启' : '已关闭' }}</output>
</template>
```

### Svelte 5

[Svelte 5 的 DOM 事件](https://svelte.dev/docs/svelte/basic-markup#Events) 区分大小写，使用 `onclick` 和 `onchange`。这两个事件会委托给应用根节点，组件和页面中间层应允许事件冒泡。

Svelte 的静态检查无法看到 `grow-button` 内部的原生按钮。下面的注释仅针对这一行。回车和空格交给原生按钮处理，宿主不再重复设置角色或增加键盘监听。

```svelte
<script>
  import './grow-ui.js'
  let enabled = $state(true)
</script>

<grow-switch checked={enabled} onchange={e => enabled = e.currentTarget.checked}>
  消息提醒
</grow-switch>
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Shadow DOM 内有原生按钮) -->
<grow-button onclick={() => enabled = true}>恢复默认</grow-button>
<output>{enabled ? '已开启' : '已关闭'}</output>
```

## 服务端渲染与延迟加载

1. 服务端只输出标签、可序列化的初始特性和插槽内容。React 19 会省略值为 `false` 的特性以及对象和函数。客户端用同一初始值接管页面。
2. 0.5 起工程入口可在无 DOM 的 Node 环境中导入，实际注册和控件实例化仍在浏览器完成。服务端先输出标签和可序列化属性，客户端注册后由 React 接管。使用异步分包时，可在客户端挂载流程中执行下列代码，再进行命令式属性赋值。[whenDefined](https://developer.mozilla.org/zh-CN/docs/Web/API/CustomElementRegistry/whenDefined) 只等待标签定义完成。
3. 给首屏控件预留空间。模块加载失败时为关键操作提供可用的替代入口，避免让用户一直等一个不可点击的标签。

```js
await import('./grow-ui.js')
await customElements.whenDefined('grow-switch')
```

## 原生端如何复用设计

[tokens.json](../tokens.json) 是 Web 和原生示例共用的数据源。[生成脚本](../scripts/native.mjs) 只依赖 Node 内置模块。运行 `npm run build` 后，在 `dist/native/` 中选取自己需要的文件。只需要原生常量时，在仓库根目录运行以下命令即可，不必安装 Web 工具链。以下示例使用 Node.js 22.16。

```sh
node --input-type=module <<'JS'
import { resolve } from 'node:path'
import { exportNative } from './scripts/native.mjs'
await exportNative(resolve('dist/native'))
JS
```

| 目标 | 复制到项目 | 颜色类型 | 示例 |
| --- | --- | --- | --- |
| Swift | `GrowTokens.swift`，加入应用或框架的编译目标 | `UInt32` | `GrowTokens.lightActive` |
| Kotlin | `GrowTokens.kt`，包名 `grow.ui` | `Long` | `import grow.ui.GrowTokens` |
| Dart 3 | `grow_tokens.dart`，例如放到 `lib/` | `int` | `import 'grow_tokens.dart';` |

三个文件都只含常量，不依赖 SwiftUI、Compose 或 Flutter。修改源文件后重新生成并同步到应用，避免在生成结果里手工改色。当前使用项目自己的 JSON 结构，跨设计工具交换时可另做 [DTCG 格式](https://www.designtokens.org/tr/2025.10/format/) 转换。

- 颜色使用 sRGB `0xAARRGGBB`。源文件里的六位 RGB 在最高字节补 `FF`，例如 `#39e6be` 变为 `0xFF39E6BE`。按当前明暗模式在 `lightAccent` 和 `darkAccent` 间选择，强调色上的文字对应 `lightOnAccent` 和 `darkOnAccent`。可直接传给 [Compose Color](https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/Color) 或 [Flutter Color](https://api.flutter.dev/flutter/dart-ui/Color/Color.html)。
- `space0` 对应间距数组的第一个值，`space3` 对应第四个。尺寸、圆角、字号保留逻辑数值，如 `sizeTarget`、`radiusPanel`、`typeBody`。由宿主决定点、dp、sp 和动态字号，不要按屏幕像素密度重复放大。
- `durationPressMs` 等时间为整数毫秒，SwiftUI 需要秒时使用 `Double(GrowTokens.durationPressMs) / 1000`。`curveEnterX1`、`curveEnterY1`、`curveEnterX2`、`curveEnterY2` 表示两个控制点。
- 对接物理弹簧时依次取 `springMass`、`springStiffness`、`springDamping`。`springSampleMs` 是 Web 生成近似曲线时的采样间隔，不控制原生刷新率。若目标 API 接受阻尼比，先按 `阻尼 / (2 × √(刚度 × 质量))` 换算，再按实测位移校准。

### SwiftUI 消息开关

把 [GrowSwitch.swift](../examples/ios/GrowSwitch.swift) 和 `GrowTokens.swift` 加进同一 iOS 15+ target，在页面中放入 `GrowSwitchDemo()`。接入现有状态时，直接写 `GrowSwitch(isOn: $enabled)`。示例只改变本地布尔值，不请求系统通知权限，也不注册推送。

滑块与开关语义由 SwiftUI [Toggle](https://developer.apple.com/documentation/swiftui/toggle) 提供。文字用 [ScaledMetric](https://developer.apple.com/documentation/swiftui/scaledmetric) 适配动态字号，颜色跟随环境。铃铛按共享弹簧参数轻微缩放，开启减少动态效果时去掉缩放。原生系统负责滑块本身的运动，不要求它与 Web 逐帧相同。

### 各端分别决定什么

| 项目 | 共享的内容 | 各平台决定的内容 |
| --- | --- | --- |
| 颜色 | 表面、正文、重点、焦点等语义角色，分别给出浅色和深色值 | 系统跟随、用户覆盖、高对比度与首屏主题恢复 |
| 排版和空间 | 字体用途、字重、间距级别、圆角和最小触控范围 | CSS 逻辑像素、iOS 点、Android dp 与 sp 的换算，动态字号与字体回退 |
| 动效 | 触发条件、方向、目标位置、时长单位、超调上限与减弱动态效果时的替代反馈 | 选择各平台的动画 API，按位移轨迹和收敛时间校准，避免照搬不同引擎的弹簧参数 |
| 交互 | 例如开关状态、禁用行为、一次操作只通知一次、取消手势恢复原值 | 原生语义、触觉反馈、键盘导航和辅助技术 |

以开关为例，先写共用验收用例，再接另一端。用户从关切到开时立即提交新状态，滑块尚未到位时允许反向操作。第二次操作从当前显示位置接续。关闭动态效果后状态和文字反馈仍然完整。各端只需对外暴露一次状态变更，动画结束不再通知业务层。

## 发布前验证

[框架冒烟测试](../examples/frameworks/smoke.mjs) 直接提取本页四个示例。它在浏览器里加载同一份 `dist/grow-ui.js`，检查开关的可访问名称、鼠标点击、空格切换、回车与空格恢复默认，以及宿主事件的次数与状态。测试依赖与主包分开安装。[四种宿主的级联选择器示例](../examples/frameworks/README.md)另外加载 `choices.js`，验证父级替换选项、完整路径回显、末级值提交、清空和表单重置。

```sh
npm ci
npm run build
node --test tests/native.test.mjs
cd examples/frameworks
npm ci
npx playwright install chromium firefox webkit
npm test
GROW_BROWSER_ENGINE=firefox npm test
GROW_BROWSER_ENGINE=webkit npm test
```

只用本机 Chrome 时，可以省略浏览器下载，在 `examples/frameworks` 下运行 `GROW_BROWSER_CHANNEL=chrome npm test`。本次在 Chrome 159、Firefox 162.0.1 和 Playwright WebKit 27.2 中分别验证了 HTML、React DOM 19.3.1、Vue 3.5.48 和 Svelte 5.63.0 的客户端示例。开关与级联选择器各 12 种组合，共 24 种组合均通过。此范围不包含各框架的服务端渲染、Safari 真机或移动端 WebView。

原生数据测试逐项比较三端数值、确定性输出和非法输入。下列独立检查从仓库根目录分别执行，使用各自的本地工具链。

```sh
xcrun --sdk iphoneos swiftc -typecheck -swift-version 6 -warnings-as-errors \
  -target arm64-apple-ios15.0 -sdk "$(xcrun --sdk iphoneos --show-sdk-path)" \
  dist/native/GrowTokens.swift examples/ios/GrowSwitch.swift
kotlinc dist/native/GrowTokens.kt -d "$(mktemp -d)/grow-tokens.jar"
dart analyze dist/native/grow_tokens.dart
```

三份常量已分别用 Swift 6.2.4、Kotlin/JVM 2.5.0、Dart 3.14.5 编译并运行取值检查。SwiftUI 示例通过 iOS 26.2 SDK 的类型检查，最低部署目标设为 iOS 15。原生端尚未验证真机交互。发布到具体产品前还应完成以下检查。

- **状态往返**　逐个运行四个示例。默认开启 → 点一次关闭 → 恢复默认 → 再次关闭。核对文字、滑块和读屏状态一致，重新挂载后监听器没有累积。
- **事件边界**　验证键盘空格和触摸各触发一次改变。若从 Shadow DOM 内部发出事件，检查冒泡及 [composed](https://developer.mozilla.org/zh-CN/docs/Web/API/Event/composed) 设置，避免父级监听不到或重复响应。
- **浏览器与宿主**　在 Chromium、Firefox、WebKit 和目标 App 最低支持内核分别检查。记录系统和内核版本，覆盖模块加载、长文本、缩放、焦点、浅深色、减少动态效果和快速反向操作。
- **体积**　分别记录完整入口与单组件示例首屏实际加载的 JS、CSS、字体和图标，按相同压缩方式比较。只在开发和测试时使用的工具单独统计。
