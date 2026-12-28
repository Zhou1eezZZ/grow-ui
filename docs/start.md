# 快速开始

grow-ui 是面向消费产品的 Web Components。浏览器原生注册标签，加载一个 ES 模块就有主题、样式和交互。业务代码用属性、插槽与标准事件组合组件。

## 直接写 HTML

把下面这个页面保存成 HTML，通过本地静态服务器打开。官方示例模块由本项目的 GitHub Pages 提供。这个无版本路径会跟随官网更新，生产项目建议下载固定版本并自托管。

```html
<!doctype html>
<html lang="zh-CN">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>第一次使用 grow-ui</title>
  <script type="module" src="https://zhou1eezzz.github.io/grow-ui/grow-ui.js"></script>
  <grow-stack gap="16">
    <grow-checkbox id="weekly" checked>订阅周报</grow-checkbox>
    <grow-button id="save">保存设置</grow-button>
  </grow-stack>
</html>
```

## 安装固定版本

当前提供可安装的 npm 格式压缩包。将下行命令放进自己的项目，npm 会在锁文件中记录内容摘要。也可[下载单文件模块](https://zhou1eezzz.github.io/grow-ui/grow-ui.js)，放进静态资源目录。

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-ui-0.1.0.tgz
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

真实的保存操作要在写入成功后才提示成功。上例只在当前浏览器中保存，没有向服务器发请求。React、Vue、Svelte 的完整示例见[跨端接入](./platforms.md)。

## 只加载需要的组件

每组入口都能独立运行，不需要再装 UI 框架、图标包、物理引擎或原子化样式。若整体引入过基础包，通常只需按需补充生长动画。

```js
import 'grow-ui/button'
import 'grow-ui/fields'
```

```html
<script type="module" src="https://zhou1eezzz.github.io/grow-ui/bloom.js"></script>
<grow-bloom speed="0.85"></grow-bloom>
```

## 主题与个性化

组件默认使用系统配色，局部可用包裹层的 `data-grow-theme` 固定主题。应用可调用 `setTheme` 切换整个页面。是否保存用户偏好由产品决定。官网首次选择深色，顶部图标可以直接明暗切换。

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
