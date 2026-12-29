# Grow Icons

[在图标中心挑选图形](https://zhou1eezzz.github.io/grow-ui/#icons) · [查看语义动效](https://zhou1eezzz.github.io/grow-ui/#icon-motion) · [下载 1.0.0 安装包](https://zhou1eezzz.github.io/grow-ui/grow-icons-1.0.0.tgz)

**504 枚图标，19 个分类，102 种动作。** 点开[购物车](https://zhou1eezzz.github.io/grow-ui/#icons/cart)看车轮落地，或者试试[星球](https://zhou1eezzz.github.io/grow-ui/#icons/planet)、[咖啡](https://zhou1eezzz.github.io/grow-ui/#icons/coffee)和[相机](https://zhou1eezzz.github.io/grow-ui/#icons/camera)。所有图形使用 24 单位视图框，按主笔和强调笔分层。可在现有网站独立使用，与 grow-ui 共用同一个 `<grow-icon>`。运行时没有第三方依赖。

## 先放一枚购物车

在静态网页引入单枚模块。下面的网页只需联网加载图标模块和共享渲染器，首次播放才请求动效。

```html
<script type="module" src="https://zhou1eezzz.github.io/grow-ui/icons/register/cart.js"></script>
<grow-icon name="cart" label="购物车" size="24" animated duotone></grow-icon>
```

使用打包器时，可以安装 GitHub Pages 上的固定版本。该版本仅在 GitHub 发布。自研代码和原创图标采用 [MIT 许可证](./LICENSE)。

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-icons-1.0.0.tgz
```

```js
import 'grow-icons/register/cart'
```

想换成咖啡，只需同时把导入路径的末段和标签的 `name` 改为 `coffee`。图标中心按名称生成可复制代码，支持 React、Vue、Svelte、Angular、HTML、Swift、Kotlin、SVG 和 JS，默认选中 React。按 `/` 搜索，方向键在图标之间移动，回车选中。手机点「调整与导出」。收藏保存在当前浏览器中。

## 按需选择入口

| 需要的结果 | 入口 | 用途 |
| --- | --- | --- |
| 可交互的单枚图标 | `import 'grow-icons/register/cart'` | 在浏览器注册图形和组件，同一页复用渲染器 |
| 名称、路径和动作标识 | `import cart from 'grow-icons/cart'` | 返回 `name`、`paths`、`motion`，无 DOM 副作用 |
| 构建 SVG、配置外观、自选图标集 | `import { toSVG, iconStyle, registerIcons } from 'grow-icons'` | 常规 ES 模块，支持按导出裁剪 |
| 静态矢量资源 | `grow-icons/svg/cart.svg` | 可从安装包复制，也可[打开原始 SVG](https://zhou1eezzz.github.io/grow-ui/icons/svg/cart.svg) |

首屏常用图标用显式导入。低频功能在用户打开相应界面时再 `await import('grow-icons/register/scan')`。路径尽量使用字面量，打包器可准确保留触发点。要把动画保留为延迟请求，构建时需保留 ES 模块动态导入或启用代码拆分。

图标中心的检索词典和预览分块只供官网使用。安装包包含每枚图标的独立文件，浏览器加载量取决于导入的入口。若自行托管，请保留 `dist/register/cart.js`、`dist/element.js` 和 `dist/motion.js` 的相对层级。线上无版本路径随官网更新。

## 在框架里使用

React 19 直接使用自定义元素。示例将可访问名称交给操作按钮。

```jsx
import 'grow-icons/register/cart'

export default function CartButton({ onOpen }) {
  return (
    <button type="button" onClick={onOpen}>
      <grow-icon name="cart" size="20" animated="" duotone="" />
      查看购物车
    </button>
  )
}
```

Vue 3 的模板编译器需把 `grow-` 前缀识别为自定义元素。具体配置见[跨端接入](https://zhou1eezzz.github.io/grow-ui/#platforms)。

```vue
<script setup>
import 'grow-icons/register/coffee'
</script>

<template>
  <grow-icon name="coffee" label="咖啡" size="24" animated duotone></grow-icon>
</template>
```

Svelte 可直接放置同样的标签。Angular 在使用这些标签的组件中声明 `CUSTOM_ELEMENTS_SCHEMA`。基于服务端渲染的应用，可在浏览器端注册组件，或者在服务端输出静态 SVG。网页的动效需要 Web Animations API。

## 导出 SwiftUI 和 Android 图标

在[图标中心](https://zhou1eezzz.github.io/grow-ui/#icons/planet)选一枚图标，调整尺寸、描边、边角和两种颜色，点代码按钮，切到 Swift 或 Kotlin，再点「下载示例」。两份代码都能离线绘制当前图形，只依赖原生绘图能力。原生生成器只随官网的代码面板按需加载。

SwiftUI 示例使用 Canvas。把下载的 `GrowPlanetIcon.swift` 加入应用目标，在视图中放入下列组件。

```swift
GrowPlanetIcon(size: 32)
```

Android 示例用 Kotlin 实现 Drawable。将 `GrowPlanetDrawable.kt` 加入应用，按项目结构设置包名，然后交给 ImageView。

```kotlin
val icon = GrowPlanetDrawable(imageView.resources, sizeDp = 32f)
imageView.setImageDrawable(icon)
imageView.contentDescription = icon.label
```

导出代码保留尺寸、颜色、笔画和可访问名称。SVG 圆弧在生成时转成三次贝塞尔曲线，抗锯齿边缘可能稍有不同。Swift、Kotlin 和静态 SVG 不包含网页动效或自动换色。需要响应平台明暗外观时，可把生成代码中的颜色改为应用的颜色资源。

## 主题、粗细与边角

图标默认继承文字色。主笔承载轮廓，第二笔承载轮子、指针或状态标记等细节。打开 `duotone` 后，这些细节使用 `--grow-icon-accent`，缺省时跟随 grow-ui 的 `--grow-secondary-active`。单路径图标保持一个颜色。

```css
:root {
  --grow-icon-stroke: 1.75;
  --grow-icon-cap: round;
  --grow-icon-join: round;
  --grow-icon-accent: #1854ca;
}

.product-card {
  --grow-icon-size: 20px;
  --grow-icon-stroke: 2;
}
```

也能由 JavaScript 生成相同的变量。只改变传入的字段，既可设置应用根节点，也可限定某个容器。

```js
import { iconStyle } from 'grow-icons'

const variables = iconStyle({ corner: 'bevel', stroke: 2 })
for (const [key, value] of Object.entries(variables)) {
  document.documentElement.style.setProperty(key, value)
}
```

| `corner` | 线帽 `--grow-icon-cap` | 连接 `--grow-icon-join` |
| --- | --- | --- |
| `round` 圆润 | `round` | `round` |
| `bevel` 切角 | `butt` | `bevel` |
| `sharp` 锐利 | `square` | `miter`，斜接限制为 2 |

`stroke` 使用无单位数值，默认 1.75。建议在 1–3 间调节，16 px 小图优先检查内孔。`dots` 保留圆点，笔宽按 1.65 倍换算。`--grow-icon-size` 只改变未设置尺寸的独立图标。组件内部的操作图形保持设计尺寸，继承粗细与边角，实际点击区域不随风格变化。

在图标中心，点预览右上角的色点可自定义主笔和强调笔。点「跟随主题」撤销自定义颜色。「描边与边角同步全站」只改变当前会话里官网组件的笔宽和连接方式，刷新后使用默认设置。

## 属性与动作

| 名称 | 行为 |
| --- | --- |
| `name`、`.name` | 选中已注册图形。未知名称保留空位。随后注册时会自动填入 |
| `size` | 正数像素值，优先于 `--grow-icon-size`。默认 `1.25em` |
| `label` | 提供独立图形的含义。默认作为装饰从辅助技术隐藏 |
| `duotone` | 给第二笔使用强调色 |
| `filled` | 以当前颜色填充主路径，适合心形和书签等闭合轮廓 |
| `animated` | 指针或键盘焦点进入时播放一次。位于按钮、链接或 grow-ui 选项内时，响应外层控件 |
| `.play()`、`.stop()` | 手动重播或停止。中途切换到「减弱动态」会清除动画与临时笔画 |
| `grow-motion-error` | 延迟模块不可用时在图标上发出。静态图形依然可用 |

按下、加载、成功等状态仍由业务逻辑决定。需要等加入购物车成功后再动时，省略 `animated`，提交成功后再调用 `.play()`。动效只改变笔画，按钮、文字基线和键盘焦点留在原处。

## 选择自己的图标集

```js
import { registerIcons } from 'grow-icons'
import cart from 'grow-icons/cart'
import bell from 'grow-icons/bell'

const library = registerIcons(cart, bell, {
  name: 'orbit-marker',
  paths: ['M3 12h18', 'M12 3v18'],
  motion: 'plus'
})
console.log(library?.names)
```

自定义名称以小写字母开头，可包含小写字母、数字、短横线。`paths` 使用一条或两条 SVG 路径数据。重复注册同名图形时保留先到的版本。自定义图形可复用已有图标的 `motion` 标识。没有对应动作时采用轻按回弹。在无 DOM 的环境中 `registerIcons` 返回 `undefined`。

## 导出独立 SVG

```js
import cart from 'grow-icons/cart'
import { toSVG } from 'grow-icons'

const svg = toSVG(cart, {
  label: '购物车',
  size: 32,
  stroke: 1.5,
  corner: 'round',
  color: '#102728',
  duotone: true,
  accent: '#1854ca'
})
```

`toSVG` 返回包含命名空间的静态 SVG 字符串，不需要浏览器。`size` 为 1–4096，`stroke` 为 0.5–4，大于 3 时导出器会扩大视图框留出额外边距。颜色使用十六进制值、`currentColor` 或 `transparent`。图标中心的「下载」会将当前颜色写入文件，切换明暗主题不会改变已经下载的图片。需要在页面上跟随主题时用组件，或将 `color` 设为 `currentColor` 后内联 SVG。

## 从 grow-ui 升级

`grow-ui` 与 `grow-ui/icon` 继续提供原来的 36 枚图标，`grow-ui/symbols` 注册合计 84 枚。使用其他图标时按需引入独立包。两套入口共享同一份绘制数据与已注册的标签，可按任意顺序加载。组件内部用到的路径按需编入各自模块，不要求应用预先安装 Grow Icons。
