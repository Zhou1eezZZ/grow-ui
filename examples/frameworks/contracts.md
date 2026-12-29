# 表单注册顺序与服务端接管

表单里选了「订阅」，但提交时没有 `news=yes`，排查时先比较三个值。页面状态记录了什么，元素的 `checked` 和原生输入框是否一致，`new FormData(form)` 实际读到了什么。仅看开关样式或框架状态，都可能漏掉提交差异。

## 先注册，再给控件传数据

浏览器可以先解析尚未定义的标签。若属性写入发生在定义之前，JS 值可能暂时保存在元素自身，阻挡原型上的访问器。输入框、开关、复选框、滑杆、按钮、分段选项和选择类控件会在连接时按顺序接收支持的预写入属性。滑杆先处理边界，再处理数值。多选框先处理 `multiple` 与 `options`，再恢复选中值。

最稳妥的方式仍是在渲染前注册需要的控件。对于延迟载入的页面，可等组件定义完成后再设置数组。

```js
await import('grow-ui/register/cascader')
await customElements.whenDefined('grow-cascader')
const city = document.querySelector('grow-cascader')
if (city) {
  city.options = [{ label: '浙江', value: 'zj', children: ['杭州', '宁波'] }]
  city.path = ['zj', '杭州']
}
```

如果框架先把数组写成了 `"[object Object]"`，注册时无法还原原始结构。此时要改用 JS 属性传值。仅有 HTML 属性的选项，例如 `show-aim`，仍按组件文档设置。

## React 19 首次接管

[可运行的地区选择表单](./HydratedChoices.jsx) 同时用于服务端渲染和浏览器接管。在本例中，服务器生成宿主标签和基础属性，浏览器定义控件后创建内部输入框和选项。首屏需要无脚本提交能力时，请另外提供标准 HTML 表单。

用 React 19.3.1 实测，`renderToString` 会省略数组类型的 `options` 和 `path`，`hydrateRoot` 首次接管时没有补写这两个值。普通客户端挂载能收到的 `ongrow-open` 与 `onselect` 在相同接管路径中也没有自动绑定。因此示例采用以下写法。

- 在 `useLayoutEffect` 中通过 ref 写入 `options`。父级更新时把最新的 `path` 交给已注册的控件。
- 在 `onChange` 中读取 `event.nativeEvent.detail.path`。处理 `grow-open`、`select` 等原生事件时，直接向元素注册监听器。卸载或开发模式重跑 effect 时，通过 `AbortController` 清理。
- 对受控字段在 `onReset` 中恢复父状态。单独的原生对照用例调用 `form.reset()`，验证最初 HTML 属性指定的默认值。
- 同时检查开发构建的控制台与生产构建的交互。出现接管告警时，应比较服务器输出和注册后新增的宿主属性。

## 其他框架

| 宿主 | 本次实际验证 |
| --- | --- |
| Vue 3 | 客户端先挂载，通过 `.prop` 预写布尔值和选项数组，再动态导入控件。渲染函数中使用 `'.checked'`、`'.options'` 等键 |
| Svelte 5 | 先注册控件，再挂载编译后的组件。使用 `onchange`、`ongrow-open` 和 `onselect` 接收 DOM 事件 |
| Angular 20 | 使用独立组件和 `CUSTOM_ELEMENTS_SCHEMA`，先由模板写属性，再载入控件。通过 `[path]` 和 `(change)` 同步父状态 |

本组验证只在 React 中执行服务端渲染与接管。Angular 使用浏览器端模板编译，未验证 Angular Forms 的 `ControlValueAccessor`。测试没有覆盖原生移动应用或特定框架路由器。

## 复现

在仓库根目录完成下面的准备，确保公开下载目录中有当前版本的安装包。测试会在临时消费项目中离线安装该归档，框架和测试工具来自示例目录。

```sh
npm ci
npm run build
npm --prefix examples/frameworks ci
GROW_BROWSERS=chromium,webkit,firefox npm --prefix examples/frameworks run test:contracts
```

仅运行默认 Chromium 时可省略 `GROW_BROWSERS`。使用已安装的 Chrome 时可设置 `GROW_BROWSER_CHANNEL=chrome`。如需对比旧版本，可设置 `GROW_TARBALL` 为本地归档的绝对路径。

[测试脚本](./contracts.mjs) 会切换订阅、变更地区、触发菜单、从父级回写、重置表单，并核对表单项的顺序和重复键。它还会验证 React 接管保留服务端生成的原节点，以及单个标签注册入口与分组入口是否共享构造器。
