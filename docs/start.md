# 快速开始

grow-ui 是面向消费产品的 Web Components。浏览器原生注册标签，加载一个 ES 模块就有主题、样式和交互。业务代码用属性、插槽与标准事件组合组件。

如果要固定版本、只取 SVG，或给无构建流程的项目找一套可自托管的脚本，请看[版本、下载与兼容性](./compatibility.md)。想先改一个能用的页面，可从[九个模板](./blocks.md)入手。

## 直接写 HTML

把下面这个页面保存成 HTML，通过本地静态服务器打开。官方示例模块由本项目的 GitHub Pages 提供。这个无版本路径会跟随官网更新，生产项目建议下载固定版本并自托管。

```html
<!doctype html>
<html lang="zh-CN">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>第一次使用 grow-ui</title>
  <script type="module" src="https://zhou1eezzz.github.io/grow-ui/auto.js"></script>
  <grow-stack gap="16">
    <grow-checkbox id="weekly" checked>订阅周报</grow-checkbox>
    <grow-button id="save">保存设置</grow-button>
  </grow-stack>
</html>
```

## 安装固定版本

当前提供可安装的 npm 格式压缩包。将下行命令放进自己的项目，npm 会在锁文件中记录内容摘要。也可[下载基础入口](https://zhou1eezzz.github.io/grow-ui/grow-ui.js)，放进静态资源目录。需要图标动画时，在它旁边保留 [icons/motion.js](https://zhou1eezzz.github.io/grow-ui/icons/motion.js) 的相对路径。

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-ui-1.1.0.tgz
```

```js
import { notify } from 'grow-ui'
document.querySelector('#save').addEventListener('click', () => {
  try {
    localStorage.setItem('weekly', String(document.querySelector('#weekly').checked))
    notify('已保存到此设备', { tone: 'success' })
  } catch {
    notify('无法保存，请检查浏览器的存储权限', { tone: 'error' })
  }
})
```

真实的保存操作要在写入成功后才提示成功。上例只在当前浏览器中保存，没有向服务器发请求。完整接入方式见[多平台示例](./snippets.md)。在组件详情可选 React、Vue、Svelte、Angular、HTML、Swift 或 Kotlin。

## 只加载需要的组件

想只要步进器，在工程里写 `import 'grow-ui/register/stepper'`。在普通网页可以直接用 [register/stepper.js](https://zhou1eezzz.github.io/grow-ui/register/stepper.js)。React 项目可以另选严格 TSX。参见[单组件、类型和服务端接管](./delivery.md)。

每组入口都能独立运行，组件自带主题和必要的样式。用原生 HTML 写 `<grow-…>`，无需另外安装 UI 框架或工具类样式表。

| 需求 | 浏览器脚本 | 包内路径 |
| --- | --- | --- |
| 标签出现后自动加载对应分组 | `auto.js` | `grow-ui/auto` |
| 基础 15 个标签和主题切换 | `grow-ui.js` | `grow-ui` |
| 单色生成、预设、局部换肤、导出 | `colors.js` | `grow-ui/colors` |
| 级联选择、下拉与动作菜单 | `choices.js` | `grow-ui/choices` |
| 表单汇总、上传队列和长按确认 | `flows.js` | `grow-ui/flows` |
| [侧栏折叠、窄屏菜单、详情面板](./sidebar.md) | `sidebar.js` | `grow-ui/sidebar` |
| [中英文与书写方向](./i18n.md) | `i18n.js` | `grow-ui/i18n` |
| 基础图标和额外 48 枚图标 | `symbols.js` | `grow-ui/symbols` |
| 全部标签一次注册 | `all.js` | `grow-ui/all` |

**静态页面**　上面的 `auto.js` 会扫描现有标签并监听新插入的元素。入口本身约 1.8 KiB gzip，实际传输量还要加上用到的分组。自托管时请保留 `dist` 内的相对目录结构，模块之间用相对路径加载。

**首屏必需控件**　显式导入可在设置数组、对象和调用方法之前确保元素已注册。下面的级联选择器只加载 `choices.js`。打开分支不会改变表单，选到末级再更新字段。

```html
<form id="address">
  <grow-cascader id="city" label="配送城市" name="city" searchable required clearable></grow-cascader>
  <output id="selected">还未选择城市</output>
</form>
<script type="module">
  import 'https://zhou1eezzz.github.io/grow-ui/choices.js'
  const field = document.querySelector('#city')
  field.options = [
    { label: '浙江省', value: 'zj', children: [
      { label: '杭州市', value: 'hz' },
      { label: '宁波市', value: 'nb' }
    ]},
    { label: '江苏省', value: 'js', children: [
      { label: '苏州市', value: 'sz' }
    ]}
  ]
  field.addEventListener('change', event => {
    document.querySelector('#selected').value = event.detail.labels.join(' / ') || '还未选择城市'
  })
</script>
```

[完整路径、搜索与校验](./choices.md) · [在线调整斜移保护区](https://zhou1eezzz.github.io/grow-ui/#components/cascader) · [购物中的地区选择](https://zhou1eezzz.github.io/grow-ui/#scenes/shop)

**手动控制自动加载器**　通过包路径导入，浏览器脚本改为实际 URL。`register` 接受带或不带 `grow-` 前缀的标签名。重复请求同一分组会共用加载结果。

```js
import { register, watch } from 'grow-ui/auto'

await register('cascader', 'grow-stepper')
const area = document.createElement('grow-cascader')
area.options = [{ label: '浙江', value: 'zj', children: ['杭州', '宁波'] }]

const host = document.createElement('section')
document.body.append(host)
const root = host.attachShadow({ mode: 'open' })
const stopWatching = watch(root)
root.append(area)
// 页面卸载或切换区域时调用 stopWatching()
```

文档扫描不会越过 Shadow DOM 边界。单次扫描用 `await scan(root)`，停止默认文档监听用 `stop()`。加载失败时监听对应根节点的 `grow-load-error`，在 `event.detail.error` 读取原因，检查模块路径后重试。已经注册的组件在停止监听后仍然可用。

**显式分组**　省去自动扫描，只加载已知的入口。可在[接口手册](./api.md)里查到全部分组。各入口可以单独运行，重复导入有重合能力的入口会传输公共代码，建议在应用层统一选择。

```js
import 'grow-ui/button'
import 'grow-ui/fields'
```

```html
<script type="module" src="https://zhou1eezzz.github.io/grow-ui/bloom.js"></script>
<grow-bloom speed="0.85"></grow-bloom>
```

## 按需使用 Grow Icons

[图标中心](https://zhou1eezzz.github.io/grow-ui/#icons)提供 19 个分类的 504 枚图标。选择单枚后可以改变粗细、线帽、尺寸、双色与动效，复制所需的代码、下载静态 SVG 或导出 SwiftUI 和 Android 原生绘制文件。下面是一条不依赖 grow-ui 的静态页面接入路径。

```html
<script type="module" src="https://zhou1eezzz.github.io/grow-ui/icons/register/coffee.js"></script>
<grow-icon name="coffee" label="咖啡" size="24" animated duotone></grow-icon>
```

使用固定版本或服务端生成 SVG 时，参见[Grow Icons 安装与 API](../icons/README.md)。`grow-ui/auto` 对已注册的单枚图标直接复用。未注册的图标标签仍走原有 84 枚兼容集，超出兼容集的名称请显式导入。启用按入口拆包时，业务组件不会引入检索索引和整套图形。

## 主题与个性化

组件默认使用系统配色，局部可用包裹层的 `data-grow-theme` 固定主题。应用可调用 `setTheme` 切换整个页面。是否保存用户偏好由产品决定。官网首次跟随系统，没有深色偏好时用浅色。点顶部的太阳或月亮可手动固定外观。点旁边的双色圆点选「跟随系统」可随时恢复。

打开[主题编辑器](https://zhou1eezzz.github.io/grow-ui/#themes)选择预设、修改主色或导出配色。项目里使用独立的 `grow-ui/colors` 入口即可从单色生成两套变量。

```js
import { applyPalette } from 'grow-ui/colors'

applyPalette('#8055da')
// 提供固定辅助色时
applyPalette({ primary: '#8055da', secondary: '#ed8aa6' })
```

配色和明暗模式可以独立调整，详情见[主题与颜色变量](./colors.md)。

```js
import { setTheme } from 'grow-ui'

await setTheme('dark', { origin: { x: 80, y: 42 } })
await setTheme('light')
await setTheme('system')
```

```html
<grow-card data-grow-theme="light"
  style="--grow-accent:#9df6c3;--grow-on-accent:#082d1c">
  <grow-button>继续</grow-button>
</grow-card>
```

每个组件的内部样式隔离在 Shadow DOM。设计值从 [tokens.json](../tokens.json) 同源构建。局部改变强调色后请复查前景文字、可见边界和焦点。主要动作、手势与辅助功能的取舍可查[设计指南](./design/README.md)。

## 运行仓库

```sh
git clone https://github.com/Zhou1eezZZ/grow-ui.git
cd grow-ui
npm ci
npm run dev
```

开发需要 Node.js 22。预览地址以终端输出为准。构建时会将仓库里的 Markdown 直接生成官网章节，设计笔记只维护一份。
