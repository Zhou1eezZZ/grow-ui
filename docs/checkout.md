# 订单全流程

[打开下单示例](https://zhou1eezzz.github.io/grow-ui/#scenes/checkout)，领取首单券，改一下收货地址，再核对商品和金额。页面使用本地模拟数据，提交、取消和重试都不会创建真实订单或扣款。请使用虚构的姓名、电话和地址。

## 从示例开始

点「下载 HTML 示例」可得到一份带初始数据和交互逻辑的页面。它会联网加载组件、图片和样式，下载内容不包含你在页面里填写的地址。需要完全本地运行时，把这些资源放到自己的静态目录并改成相对路径。

在仓库内复用时，将官网的 `checkout.js`、`checkout.css` 和 `assets/pods.webp` 放在入口旁边，并准备组件模块。下面的挂载点可以放进任意页面。单页应用离开当前路由时调用 `controller.abort()`，或调用 `connectCheckout` 返回的清理函数。

```html
<link rel="stylesheet" href="./checkout.css" />
<main id="order"></main>
<script type="module">
  import './grow-ui.js'
  import './choices.js'
  import './commerce.js'
  import './feedback.js'
  import './forms.js'
  import './navigation.js'
  import './social.js'
  import { checkoutView, connectCheckout } from './checkout.js'

  const root = document.querySelector('#order')
  const controller = new AbortController()
  root.innerHTML = checkoutView()
  connectCheckout(root, controller.signal)
</script>
```

这个示例位于官网的 `site/` 目录，无需修改组件库源码。商品、优惠与收货规则由页面组合。[购物与订单](./commerce.md)负责展示可供选择的规格、地址和结算金额，[表单与输入](./forms.md)提供数量与异常演示控件，[导航](./navigation.md)呈现步骤与折叠项。

## 核对金额和收货地址

- 默认选择 799 元的降噪版。领取满 699 减 50 的券后合计 749 元。切换到 599 元的轻享版时保留已领取的券，买两件后自动抵扣，合计 1,148 元。
- 规格不完整或数量超出库存时不能进入核对页。改选库存较少的规格会同步调整上限并显示原因。已售罄的组合不会自动替换成另一种商品。
- 地址编辑使用临时副本。收件人须包含文字，手机号按本示例的大陆 11 位规则检查，地区必须选到区，详细地址要求 4 至 80 个字符。输入有误时，焦点回到首个出错字段。保存后订单卡片只显示脱敏手机号。
- 在地址弹窗点「取消」或按 Esc 放弃本次修改。核对页点「返回修改」可继续使用已有草稿。离开示例或刷新页面后，草稿和模拟订单均不保留。

## 复现提交异常

展开「模拟异常情况」，选择一次提交结果。每次提交开始时，模拟开关都会恢复到「正常提交」。

| 模拟选项     | 页面响应                                                       | 可以继续的操作                             |
| ------------ | -------------------------------------------------------------- | ------------------------------------------ |
| 库存不足     | 当前组合的可售数降到购买数量减一。若只买一件，所选组合变为售罄 | 改选规格或核对减少后的数量                 |
| 优惠券过期   | 已享受的减免被撤回，合计恢复到商品小计                         | 重新核对金额。该选项仅在实际享受减免时可用 |
| 网络中断一次 | 保留刚刚核对的订单和金额，停止加载并提示重试                   | 先点「重新核对」，确认后再点「确认重试」   |

提交期间重复触发结算不会再发起提交。点「停止提交」可中止本地等待。成功后可在结果页选择「取消订单」，二次确认后返回草稿。点「重置示例」会恢复初始库存、优惠和示例地址。

## 复用数据和提交逻辑

| 导出函数                                          | 用途                                                                               |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `createCheckoutData()`                            | 返回一份独立的规格、库存、优惠、示例地址和三级地区数据                             |
| `validateAddress(input, regions)`                 | 返回 `valid`、规范化后的 `value`、地区名 `location` 和按字段索引的 `errors`        |
| `checkoutQuote(data, { sku, quantity, claimed })` | 按分计算，按元返回 `subtotal`、`saving`、`total`。无效时返回 `valid: false` 和原因 |
| `simulateCheckout(order, { scenario, signal })`   | 返回可取消的本地模拟结果，支持 `normal`、`stock`、`expired`、`network`             |
| `connectCheckout(root, signal, { data, submit })` | 可选地替换初始数据或提交函数。提交函数接收已冻结的核对快照和本次操作的取消信号     |

`submit(order, { scenario, signal })` 返回结果对象或解析为该对象的 Promise。确认时返回 `{ status: 'confirmed', id }`，库存不足时返回 `{ status: 'stock', stock }`，其中剩余库存为小于订单数量的非负整数。券失效返回 `{ status: 'expired' }`。连接中断时返回 `{ status: 'network' }`。停止提交、离开页面或卸载示例时，未完成操作的 `signal` 会中止，迟到的结果将被丢弃。

线上业务应由服务端复核库存、优惠和最终金额。网络中断时，先按请求标识查询实际结果，再决定是否重试。同一笔订单的重试复用同一个 `requestId`。示例中的本地序号只在当前页面有效，实际订单标识、重复提交保护和取消确认由业务服务维护。
