# grow-ui 浏览器发行件

直接打开 `index.html`，选择任意一个模板。`blocks/` 中的九个 HTML 文件分别内嵌所需控件、样式、示例数据和图片，可以独立离线使用。演示不会发送真实消息、创建订单、预订名额或提交真实付款。

## 按需部署

在站点的静态目录保留所需文件的相对路径。比如只用基础按钮，可以只取 `register/button.js`。下面的例子从同目录的 HTTP 或 HTTPS 页面运行。

```html
<script type="module" src="./register/button.js"></script>
<grow-button>加入行程</grow-button>
```

- `register/` 下每个脚本负责一种标签及其必需的子组件。`grow-ui.js` 是常用基础组件组，`all.js` 一次性注册全部组件。
- 希望自动按标签加载时引入 `auto.js`，一并托管需要的分组模块。`manifest.json` 记录标签与分组，`custom-elements.json` 供编辑器使用。
- `icons/` 含独立的渲染模块和单枚图标。播放图标动效时需要 `icons/motion.js`。原始 SVG 另有 [GitHub 下载件](https://github.com/Zhou1eezZZ/grow-ui/releases)。
- 数字组件在使用滚轮、滑动、轻弹、形态切换或翻页效果时动态导入 `number-motion.js`。请把这个小文件保留在根目录。静态数字与普通计数可以不取它。
- `motion/` 是 Grow Motion 的浏览器模块。可单独导入 `motion/physics.js`。组件内部已包含需要的函数。
- `tokens.css` 与 `tokens.json` 是设计变量。未指定外观时跟随系统。`native/` 含常量和可选原生弹簧示例，完整用法见 [Swift](https://github.com/Zhou1eezZZ/grow-ui/tree/main/examples/ios) 和 [Kotlin](https://github.com/Zhou1eezZZ/grow-ui/tree/main/examples/android)。
- `blocks/` 同时提供可编辑的原始模块与 CSS。订单模块还使用同级上层的 `checkout.js`。保留 `assets/` 或将图片路径换为自己的素材。`blocks.json` 记录每个模板的组件和依赖组。

## 使用源码

```html
<link rel="stylesheet" href="./blocks/login.css" />
<section data-block="login"></section>
<script type="module">
  import './grow-ui.js'
  import template from './blocks/login.js'
  await Promise.all(template.imports.map((group) => import('./' + group + '.js')))
  const root = document.querySelector('[data-block="login"]')
  const lifetime = new AbortController()
  root.innerHTML = template.html()
  template.mount(root, lifetime.signal)
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) lifetime.abort()
  })
</script>
```

工程打包与 TypeScript 声明请使用三个独立的 `.tgz` 安装包。自研代码和原创图标的许可见 `LICENSE`，其他素材来源见 `THIRD_PARTY_NOTICES.md`。[完整文档](https://zhou1eezzz.github.io/grow-ui/#start)
