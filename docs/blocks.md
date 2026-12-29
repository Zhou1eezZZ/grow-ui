# Grow Blocks 应用模板

在[模板目录](https://zhou1eezzz.github.io/grow-ui/#blocks)里选一段你需要的流程。每个模板都有可操作的预览、可复制的 HTML 和可以单独修改的源文件。打开「手机宽度」可把内容限制在 390 个 CSS 像素以内，用键盘、鼠标或手指操作。模拟窄屏无法覆盖真机键盘与安全区。

想试自己的设计时，在 [Grow Studio](./studio.md) 保存一组明暗配色、间距、圆角、图标和动效参数。返回任意模板后开启「使用已存方案」，样式会进入预览、代码和下载件。关闭后恢复官网当前配色，不改动模板里的表单或草稿。

## 选一个起点

| 模板                                                                   | 先试这个操作                 | 业务接入                                   |
| ---------------------------------------------------------------------- | ---------------------------- | ------------------------------------------ |
| [AI 对话](https://zhou1eezzz.github.io/grow-ui/#blocks/assistant)      | 中途停止回复，再重新生成     | [流式回复和历史记录](./blocks-dialogue.md) |
| [预约日程](https://zhou1eezzz.github.io/grow-ui/#blocks/booking)       | 改日期与人数，处理库存冲突   | [可用性、预约和取消](./blocks-dialogue.md) |
| [手机号登录](https://zhou1eezzz.github.io/grow-ui/#blocks/login)       | 输入示例号码，重发验证码     | [发送和校验](./blocks-account.md)          |
| [搜索购物车](https://zhou1eezzz.github.io/grow-ui/#blocks/cart)        | 勾选、改数量、移除与撤销     | 见本页「核对购物车」                       |
| [订单确认](https://zhou1eezzz.github.io/grow-ui/#blocks/checkout)      | 试一次失效优惠，重新核对价格 | [库存、地址与订单提交](./checkout.md)      |
| [订阅会员](https://zhou1eezzz.github.io/grow-ui/#blocks/member)        | 比较两档订阅权益并取消续订   | [订阅状态](./blocks-account.md)            |
| [图片发布](https://zhou1eezzz.github.io/grow-ui/#blocks/publish)       | 预览照片、移除或重试某个文件 | [上传和发布](./blocks-account.md)          |
| [评论与回复](https://zhou1eezzz.github.io/grow-ui/#blocks/comments)    | 回复、点赞、失败重试或撤回   | [评论和回应](./blocks-account.md)          |
| [个人资料与偏好](https://zhou1eezzz.github.io/grow-ui/#blocks/profile) | 试试更换头像和可见范围       | [保存偏好](./blocks-account.md)            |

## 三种取用方式

- **下载离线 HTML**。在电脑浏览器直接打开文件。需要的 Web Components、样式、原始交互函数与示例图片已经内嵌。下载件由构建程序从源文件生成，不会复制预览中的文字、本地文件、模拟回复或请求结果。浏览器仍可能限制本地文件使用剪贴板等能力。
- **完整代码**。从右上角复制，保存成 UTF-8 的 HTML 文件。这个版本保留可读的处理函数，引用官网上最新的模块与图片，运行时要联网。自托管时将相关地址换成项目内的同版文件。
- **项目接入**。从 [site/blocks](https://github.com/Zhou1eezZZ/grow-ui/tree/main/site/blocks) 取选定模板的 `.js` 和 `.css`，按面板列出的入口注册组件。使用相对图片路径的模板还需把示例图放到文档相对的 `./assets/`，或换成业务素材。订单模板复用 `site/checkout.js` 和 `site/checkout.css`，需要一同带上。构建产物 `public/blocks/checkout.css` 已包含两份样式。

模板没有额外依赖。登录、下单、会员、发布、回复和预约都在本地模拟。体验时使用虚构信息。接入真实服务后，在服务端验证身份、权限、金额与可售库存，检查响应是否仍属于当前操作。不要在客户端写入服务密钥。关闭或卸载模板时调用 `lifetime.abort()`，中止尚未结束的请求、定时器或迭代器。

## 核对购物车

购物车按作品名、图片代号或画幅筛选。选中和取消选中只改变当前搜索结果，合计始终覆盖全部已勾选作品。把购物车清空后可以逐件撤销或一次放回。数量不能超过每件作品的库存，清单预览不提交订单。

将 `cart.js` 和 `cart.css` 放在入口旁的 `blocks/` 目录，准备示例图片或替换路径。下面的回调在核对清单时收到本次选择的只读副本，包含 `id`、`title`、`price` 和 `quantity`。演示价格为整数元。

```html
<link rel="stylesheet" href="./blocks/cart.css" />
<section data-block="cart"></section>
<script type="module">
  import 'grow-ui'
  import 'grow-ui/forms'
  import 'grow-ui/commerce'
  import 'grow-ui/social'
  import template from './blocks/cart.js'
  const root = document.querySelector('[data-block="cart"]')
  const lifetime = new AbortController()
  root.innerHTML = template.html()
  template.mount(root, lifetime.signal, {
    onReview(lines) {
      console.log(lines.map(({ id, quantity }) => ({ id, quantity })))
    }
  })
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) lifetime.abort()
  })
</script>
```

## 维护与验证

每个模板导出 `id`、标题、摘要、分类、依赖入口、`html()` 和 `mount(root, signal, options)`。调用 `html()` 得到原始模板。动态业务内容用 `textContent` 和组件属性写入。为保持离线文件独立，挂载函数只使用参数、浏览器内置能力与构建时显式提供的辅助函数。

新增模板时同步 `scripts/blocks.mjs` 的目录和 `site/blocks.js` 的预览、接入说明。构建会生成 [blocks.json](https://zhou1eezzz.github.io/grow-ui/blocks.json)、组件清单、注册脚本与独立 HTML。运行 `npm run build` 后使用 `GROW_TEST=block npm run test:browser` 验证。重点覆盖切换模板后的清理、断网打开、长文字、读屏名称、窄屏、暗色和减少动态。
