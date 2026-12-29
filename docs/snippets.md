# 七种示例怎么选

打开[日期选择器](https://zhou1eezzz.github.io/grow-ui/#components/date-picker)，在「使用示例」下切换技术栈。首次默认显示 React。React 页签内可切换 JSX 和严格类型的 TSX，复制和下载会跟着切换。桌面上可直接点选，窄屏用下拉选择。复制和下载对应当前显示的代码，切换不会重置上方演示。网址保留 `?lang=vue` 这样的参数，可直接分享所选版本。在当前标签页继续浏览其他组件时沿用上次选择。

## 选择接入方式

| 选项 | 下载文件 | 放到哪里 |
| --- | --- | --- |
| [React](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=react) | `.jsx` | React DOM 19 客户端组件。`import` 先注册标签，再传数组和对象 |
| [React TSX](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=tsx) | `.tsx` | 需要 React 19 和 `@types/react`，示例通过类型入口自动包含标签声明 |
| [Vue](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=vue) | `.vue` | Vue 3 单文件组件。将 `grow-` 标为自定义元素，数组用属性绑定 |
| [Svelte](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=svelte) | `.svelte` | Svelte 5 客户端。需要命令式操作时通过 `bind:this` 和 `onMount` 连接 |
| [Angular](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=angular) | `.ts` | Angular 独立组件，已设置 `CUSTOM_ELEMENTS_SCHEMA`。模板使用真实的自定义元素 |
| [HTML](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=html) | `.html` | 无构建工具的网页。文件包含 ES 模块导入和完整交互，用静态服务器打开 |
| [Swift](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=swift) | `.swift` | iOS 的 SwiftUI 项目，在 `UIViewRepresentable` 内用 `WKWebView` 显示示例 |
| [Kotlin](https://zhou1eezzz.github.io/grow-ui/#components/cascader?lang=kotlin) | `.kt` | Android 的 `WebView` 子类。将文件加入应用包，按顶部说明声明联网权限 |

**前端工程**　先按[快速开始](./start.md)安装归档，示例中用 `grow-ui/choices` 等包路径导入对应模块。业务项目已有的 React、Vue、Angular 和 Svelte 都在宿主中运行。组件运行时不依赖这些框架。框架示例以浏览器交互为主。SSR 项目可在服务器导入 ESM，客户端注册后接管交互。

**iOS 和 Android**　两个示例把可编辑的 HTML 与事件处理代码放进本地源文件，联网加载 grow-ui 模块。可以用当前应用的服务地址替换示例地址。代码展示真实 Web 组件，手势和主题仍由 Web 层处理。需要纯原生系统控件时，可参考[原生设计参数与 SwiftUI 开关](./platforms.md)。原生权限、文件选取、下载、系统分享、全屏和 WebView 与业务层之间的消息桥按宿主实际需要实现。

平台接口可对照 [React 自定义元素支持](https://react.dev/blog/2024/12/05/react-19#support-for-custom-elements)、[Vue 自定义元素接入](https://cn.vuejs.org/guide/extras/web-components.html)、[Svelte 生命周期](https://svelte.dev/docs/svelte/lifecycle-hooks)、[Angular 自定义元素声明](https://angular.dev/api/core/CUSTOM_ELEMENTS_SCHEMA)、[Apple 加载 HTML](https://developer.apple.com/documentation/webkit/wkwebview/loadhtmlstring%28_%3Abaseurl%3A%29) 和 [Android 加载 HTML](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content)。

## 独立预览地址

每个示例提供「独立预览」。地址形式为 `https://zhou1eezzz.github.io/grow-ui/#demo/组件名`。例如[只看日期框](https://zhou1eezzz.github.io/grow-ui/#demo/date-picker)、[只看级联](https://zhou1eezzz.github.io/grow-ui/#demo/cascader)、[只看轮播](https://zhou1eezzz.github.io/grow-ui/#demo/carousel)。独立页保留交互，隐藏站点头尾、文档目录和代码面板。

以下平台可以用同一个地址试验 WebView。在产品中应把演示数据、域名和路由换成自己维护的页面。避免给非信任来源开放原生接口。

## Flutter

宿主选择 [webview_flutter](https://pub.dev/packages/webview_flutter) 时，可在 State 中持有控制器，只在初始化时加载一次页面，避免每次 build 重新开始选择。

```dart
import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

class DateDemo extends StatefulWidget {
  const DateDemo({super.key});
  @override
  State<DateDemo> createState() => _DateDemoState();
}

class _DateDemoState extends State<DateDemo> {
  final controller = WebViewController()
    ..setJavaScriptMode(JavaScriptMode.unrestricted)
    ..loadRequest(Uri.parse('https://zhou1eezzz.github.io/grow-ui/#demo/date-picker'));

  @override
  Widget build(BuildContext context) => SafeArea(
    child: WebViewWidget(controller: controller),
  );
}
```

## React Native

React DOM 示例用到了浏览器里的自定义元素注册表。原生页面可以通过 [react-native-webview](https://github.com/react-native-webview/react-native-webview/blob/master/docs/Guide.md) 内嵌一页。使用纯原生视图时需自行实现相同交互。

```jsx
import { WebView } from 'react-native-webview'

export default function RegionDemo() {
  return (
    <WebView
      style={{ flex: 1 }}
      source={{ uri: 'https://zhou1eezzz.github.io/grow-ui/#demo/cascader' }}
      javaScriptEnabled
    />
  )
}
```

## 微信小程序

先核对账号资格和[业务域名配置](https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html)。用已配置的自有 HTTPS 域名托管页面，按平台允许的方式打开。以下示意地址须替换，不能直接把 HTML 的自定义标签贴进 WXML。

```html
<web-view src="https://your-domain.example/grow-ui/#demo/cascader"></web-view>
```

## 已验证的边界

组件库仓库内的[生成示例测试](../examples/frameworks/generated.mjs)从官网读取各份代码，编译 React 19、Vue 3、Svelte 5、Angular 20，并在 Chrome、Firefox 和 WebKit 分别挂载。另有逐份跨站运行 HTML、下载结果比对、iOS SDK 类型检查、Kotlin 与 Android SDK 编译。Flutter、React Native 和小程序提供宿主集成参考。本轮还在 iOS 26.3 的 iPhone 16 Pro 模拟器中装载了 Swift 日期框示例，验证中文、系统明暗和自绘年份面板。没有在 Flutter、React Native、小程序或 iPhone、Android 真机上跑交互。
