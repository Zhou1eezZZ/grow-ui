# 按需引入、类型与服务端接管

用一枚按钮时，只加载它自己。把按钮、日历和级联装进同一页时，让它们复用相同的模块。grow-ui 提供两种输出，应用项目和普通 HTML 都能使用 `<grow-…>`。默认不需要第三方运行时依赖。

## 只使用一个组件

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-ui-1.1.0.tgz
```

```js
import 'grow-ui/register/stepper'
import 'grow-ui/register/date-picker'
```

```html
<grow-stepper label="入住人数" min="1" max="6" value="2"></grow-stepper>
<grow-date-picker label="入住日期"></grow-date-picker>
```

需要侧栏时引入 `grow-ui/register/sidebar`，会同时注册侧栏使用的对话框和图标。其他标签不会因此加载侧栏。普通 HTML 也可以使用 [register/sidebar.js](https://zhou1eezzz.github.io/grow-ui/register/sidebar.js)。

每个标签都对应一个 `grow-ui/register/` 路径，名称去掉 `grow-` 前缀。日期输入框自动注册日历。步进器不需要下载日历。分段选择、单选组和标签页自动注册相应子项。打包时保留 ESM 和代码拆分即可共享内部逻辑。

如果页面使用一个分组的大部分控件，继续使用 `import 'grow-ui/forms'` 也很方便。主入口继续注册 15 个基础标签。`grow-ui/all` 提供所有组件，适合需要它们都立即可用的页面。按需版本和全量版本使用相同的构造器。

## 无构建工具的页面

```html
<script type="module" src="https://zhou1eezzz.github.io/grow-ui/register/stepper.js"></script>
<grow-stepper label="入住人数" min="1" value="2"></grow-stepper>
```

网址中使用 `.js` 后缀。可以在单个页面引用多个脚本，已有的标签不会被再次定义。大量控件可直接使用 `forms.js` 等分组或 `auto.js` 自动发现。浏览器文件已单独打包，多个独立文件之间可能重复包含工具函数。

需要自托管时，在对应版本的仓库执行 `npm ci`、`npm run build`，从 `dist` 中复制直接使用的脚本并保留文件夹层级。使用图标动画时包含 `icons/motion.js`。使用数字滚轮、滑动、轻弹、形态切换或翻页时保留根目录下的 `number-motion.js`。这两个模块都在需要时才请求。官网的无版本地址随发布更新。工程安装归档只包含共享 ESM、类型、设计变量和必要的动效文件，避免携带两套运行代码。

## React 19 和 TypeScript

应用项目安装 React 19 与对应的类型。在入口或被 TypeScript 纳入的声明文件中引入 `grow-ui/react-types`。这个入口仅包含类型，不会注册控件或把 React 引入其他宿主。

```tsx
import type {} from 'grow-ui/react-types'
import 'grow-ui/register/stepper'
import { useState } from 'react'

export default function GuestCount() {
  const [count, setCount] = useState('2')
  return (
    <grow-stepper
      label="入住人数"
      min="1"
      max="6"
      value={count}
      onInput={event => setCount(event.currentTarget.value)}
    />
  )
}
```

[日期选择器的 TSX 示例](https://zhou1eezzz.github.io/grow-ui/#components/date-picker?lang=tsx)和其余组件页面都支持 React 页签内的 JSX / TSX 切换。文件名和下载内容会一起切换。

## 服务端先出内容

在无 DOM 的 Node 环境中可以导入工程包、生成配色、输出带初值和插槽文字的标签。服务端渲染不执行焦点、动画或浏览器表单行为。客户端要在操作元素前注册相应入口。对数组对象、回调和即时属性采用客户端绑定。重要操作和文字需要在脚本未运行时提供清晰回退。

首屏有自定义事件或数组选项时，建议先看[框架注册顺序与首次接管](../examples/frameworks/contracts.md)。在 React 19 中，优先为复杂属性使用 ref，在客户端 effect 中注册原生自定义事件并清理。

我们在[实际消费项目](../examples/frameworks/delivery.mjs)里，用 React 的 `renderToString` 输出表单，再用 Vite 生产构建与 `hydrateRoot` 完成接管。检查点击、数量更新和闰日选择。需要支持更多宿主时，参见[平台边界](./platforms.md)。

## 公开接口与编辑器

- `grow-ui/custom-elements.json` 的组件说明与官网示例同源，构建时解析继承的部件、泛型事件与属性。它提供标签、属性、公开成员、事件与可静态识别的插槽和样式部件。内容按组件声明、运行时观察属性和公开类型生成。动态模板和条件插槽仍以[接口手册](./api.md)为准。
- `grow-ui/tokens.json` 与 `grow-ui/tokens.css` 提供设计参数。支持 CSS 的打包器可以使用 `import 'grow-ui/tokens.css'`，已提供对应的副作用导入声明。仅运行于 Node 的代码需要参数时使用 JSON 或配色函数。CSS 变量允许局部覆盖，组件不要求堆叠工具类。
- 使用包公开的路径。直接引用内部目录会绕开兼容承诺。一个页面使用同一版本。浏览器的全局自定义元素注册表不能同时为同名标签选择两套实现。
