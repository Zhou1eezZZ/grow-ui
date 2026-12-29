# grow-ui 框架接入测试

[原来的四个开关示例](../../docs/platforms.md)仍由 `smoke.mjs` 直接读取。本页的四个级联示例由 `cascader.mjs` 独立读取。它们都使用真实发布文件，测试过程中不请求外部服务。构建和框架依赖只装在本目录，组件运行包不包含这些依赖。

## 复现测试

先在仓库根目录构建，再进入本目录安装测试依赖。以下命令在 macOS 或 Linux 终端执行。

```sh
npm ci
npm run build
cd examples/frameworks
npm ci
npx playwright install chromium firefox webkit
npm test
GROW_BROWSER_ENGINE=firefox npm test
GROW_BROWSER_ENGINE=webkit npm test
```

已有本机 Chrome 时，可直接用 `GROW_BROWSER_CHANNEL=chrome npm test`。只运行级联示例使用 `npm run test:cascader`。只回归原版开关使用 `node --test smoke.mjs`。

## 延迟注册与服务端接管

运行 `npm run test:contracts`，从当前版本安装包验证四个框架的受控表单与自定义事件，并分别检查 React 的开发和生产接管路径。详见[注册顺序、适用边界和复现步骤](./contracts.md)及 [React 接管示例](./HydratedChoices.jsx)。

## 批量验证官网代码

根目录构建完成后，在本目录运行以下命令。先装好前面列出的浏览器。

```sh
GROW_BROWSERS=chromium,webkit,firefox npm run test:samples
GROW_BROWSERS=chromium,webkit,firefox npm run test:tsx
GROW_BROWSERS=chromium,webkit,firefox npm run test:delivery
```

`generated.mjs` 从官网的实际示例生成器取得所有示例源码，经过 Vue 单文件组件编译器、Svelte 编译器、Angular 严格模板编译和 React JSX 转换后逐页加载。脚本验证真实标签注册与可见内容，另点按按钮、级联选择、日期框、下拉框、步进器，切换数字效果并核对实际读数与表格数据。HTML 跨源回归在根目录 `tests/snippets.mjs` 中执行。

可选传入 `GROW_IOS=1`，使用已安装的 Xcode、Swift 6 与 iOS SDK 类型检查全部 SwiftUI 文件。设置 `ANDROID_JAR` 指向 Android SDK 中的 `android.jar`，再设置 `KOTLINC` 为编译器路径，会同时编译所有 Kotlin 示例。WebView 示例需要应用提供网络、文件等宿主能力。上述编译检查不覆盖真机。

## 独立图标验证

在根目录完成 `npm run build` 后进入本目录，运行 `GROW_BROWSERS=chromium,webkit,firefox npm run test:icons`。从图标中心取出默认及自定义两套片段，在隔离的消费项目中编译并运行 React 19、Vue 3、Svelte 5、Angular 20 和 HTML。测试核对单枚输入、全局样式继承、动态中断以及 Node 生成的 SVG 与下载内容。依赖列表由构建工具的元数据验证。

## 级联选择的共同约定

四个客户端示例都只需 `dist/choices.js`，将它放到示例所在目录或修改导入路径。在框架挂载前先导入模块，保证 `options` 和 `path` 以 JS 数组传递。默认只显示浙江的两个城市。「使用常用地址」演示父级替换选项数组并选中新增的江苏、南京。「重置」回到最初的空选择和选项列表。

- 只进入省份时尚未提交。点到城市后，从原生 `change` 的 `event.detail` 读取 `path`、`labels` 和 `value`。前两项是从上到下的路径，最后一项是叶节点值。
- `new FormData(form).get('area')` 得到叶节点值，如 `'nb'`。空值时读取结果为 `null`，`required` 使校验不通过。不同分支有同名值时用完整 `path` 选中目标，提交完整路径需要应用另存该数组。
- 重置表单时控件恢复 HTML 的默认 `value`，不会再发一次 `change`。以下示例省略默认值，因此恢复为空。父组件同时在 `reset` 处理函数中清空自己的状态，避免结果文本滞留。
- 组件接口详见[选择与菜单](../../docs/choices.md)。本目录验证客户端挂载、父级更新、鼠标与键盘选择、清空、事件和表单。服务端渲染、水合与框架路由由消费项目另外验证。

## 纯 HTML

模块在浏览器里执行。可以直接给元素赋数组，避免拼接含引号的 JSON 特性。

```html
<form>
  <grow-cascader name="area" label="配送地区" required clearable></grow-cascader>
  <output data-path="">未选择</output>
  <button type="button">使用常用地址</button>
  <button type="reset">重置</button>
</form>
<script type="module">
  import './choices.js'

  const initial = [
    {
      value: 'zj',
      label: '浙江',
      children: [
        { value: 'hz', label: '杭州' },
        { value: 'nb', label: '宁波' }
      ]
    }
  ]
  const expanded = [
    ...initial,
    {
      value: 'js',
      label: '江苏',
      children: [{ value: 'nj', label: '南京' }]
    }
  ]
  const empty = { path: [], labels: [] }
  const saved = { path: ['js', 'nj'], labels: ['江苏', '南京'] }
  const form = document.querySelector('form')
  const area = form.querySelector('grow-cascader')
  const output = form.querySelector('output')

  function render({ path, labels }) {
    output.dataset.path = path.join('/')
    output.textContent = labels.join(' / ') || '未选择'
  }
  function apply(options, current) {
    area.options = options
    area.path = current.path
    render(current)
  }
  apply(initial, empty)
  area.addEventListener('change', (e) => render(e.detail))
  form.querySelector('[type="button"]').onclick = () => apply(expanded, saved)
  form.addEventListener('reset', () => apply(initial, empty))
</script>
```

## React DOM 19

[React 19 对自定义元素的支持](https://react.dev/blog/2024/12/05/react-19#support-for-custom-elements)允许向注册过的元素传递 JS 属性。这里使用 `onChange`，通过 `event.nativeEvent.detail` 读取原始事件。

**React 19 与 TypeScript**　安装 React 19 和对应的类型。直接写 `import type {} from 'grow-ui/react-types'`，不需要复制第三方声明。参考 [RegionForm.tsx](./RegionForm.tsx)。

[可选声明](../../src/react-types.d.ts)覆盖所有公开标签、可写属性、DOM 引用和事件。框架测试用实际变更事件和错误样例验证类型。

```jsx
import { useState } from 'react'
import './choices.js'

const initial = [
  {
    value: 'zj',
    label: '浙江',
    children: [
      { value: 'hz', label: '杭州' },
      { value: 'nb', label: '宁波' }
    ]
  }
]
const expanded = [
  ...initial,
  {
    value: 'js',
    label: '江苏',
    children: [{ value: 'nj', label: '南京' }]
  }
]
const empty = { path: [], labels: [] }
const saved = { path: ['js', 'nj'], labels: ['江苏', '南京'] }

export default function RegionForm() {
  const [options, setOptions] = useState(initial)
  const [current, setCurrent] = useState(empty)
  function apply(items, choice) {
    setOptions(items)
    setCurrent(choice)
  }
  return (
    <form onReset={() => apply(initial, empty)}>
      <grow-cascader
        name="area"
        label="配送地区"
        required
        clearable
        options={options}
        path={current.path}
        onChange={(event) => setCurrent(event.nativeEvent.detail)}
      />
      <output data-path={current.path.join('/')}>{current.labels.join(' / ') || '未选择'}</output>
      <button type="button" onClick={() => apply(expanded, saved)}>
        使用常用地址
      </button>
      <button type="reset">重置</button>
    </form>
  )
}
```

## Vue 3

在模板编译器上设置 `isCustomElement: tag => tag.startsWith('grow-')`，见 [Vue 官方接入说明](https://cn.vuejs.org/guide/extras/web-components#using-custom-elements-in-vue)和[项目 Vite 配置示例](../../docs/platforms.md)。`.prop` 明确要求写入 DOM 属性。选中值使用 `@change` 更新，不需要 Vue 专用的事件名。

```vue
<script setup>
import { shallowRef } from 'vue'
import './choices.js'

const initial = [
  {
    value: 'zj',
    label: '浙江',
    children: [
      { value: 'hz', label: '杭州' },
      { value: 'nb', label: '宁波' }
    ]
  }
]
const expanded = [
  ...initial,
  {
    value: 'js',
    label: '江苏',
    children: [{ value: 'nj', label: '南京' }]
  }
]
const empty = { path: [], labels: [] }
const saved = { path: ['js', 'nj'], labels: ['江苏', '南京'] }

const options = shallowRef(initial)
const current = shallowRef(empty)
function apply(items, choice) {
  options.value = items
  current.value = choice
}
</script>

<template>
  <form @reset="apply(initial, empty)">
    <grow-cascader
      name="area"
      label="配送地区"
      required
      clearable
      :options.prop="options"
      :path.prop="current.path"
      @change="current = $event.detail"
    />
    <output :data-path="current.path.join('/')">{{ current.labels.join(' / ') || '未选择' }}</output>
    <button type="button" @click="apply(expanded, saved)">使用常用地址</button>
    <button type="reset">重置</button>
  </form>
</template>
```

## Svelte 5

在 Svelte 5.63 和 Playwright WebKit 27.2 的组合中，表单重置后再选择城市，原生 `output` 的文本可能停在重置值，尽管组件路径与表单提交值已经更新。这里用不参与表单重置的 `span role="status"` 展示父级状态。测试会同时核对显示文字、路径和实际表单值。

[Svelte 5 的 DOM 事件](https://svelte.dev/docs/svelte/basic-markup#Events)区分大小写。这里使用 `onchange`，将原始事件的 `detail` 交给父级。选项按整组替换，避免原地改动子节点后父组件没有重新赋值。

```svelte
<script>
  import './choices.js'

  const initial = [{ value: 'zj', label: '浙江', children: [
    { value: 'hz', label: '杭州' }, { value: 'nb', label: '宁波' }
  ] }]
  const expanded = [...initial, {
    value: 'js', label: '江苏', children: [{ value: 'nj', label: '南京' }]
  }]
  const empty = { path: [], labels: [] }
  const saved = { path: ['js', 'nj'], labels: ['江苏', '南京'] }
  let options = $state.raw(initial)
  let current = $state.raw(empty)
  function apply(items, choice) {
    options = items
    current = choice
  }
</script>

<form onreset={() => apply(initial, empty)}>
  <grow-cascader name="area" label="配送地区" required clearable
    {options} path={current.path} onchange={event => current = event.detail}></grow-cascader>
  <span role="status" data-path={current.path.join('/')}>{current.labels.join(' / ') || '未选择'}</span>
  <button type="button" onclick={() => apply(expanded, saved)}>使用常用地址</button>
  <button type="reset">重置</button>
</form>
```
