# 购物与订单

这 8 个标签负责展示商品、选择规格、收集操作意图和呈现订单状态。组件不请求库存、不发券、不创建订单，也不发起付款。实际接入时由应用提供商品信息和价格，提交订单前重新向业务服务确认库存、优惠资格和应付金额。

浏览器加载一次 `commerce.js` 即可使用整组。安装项目归档后也可写 `import 'grow-ui/commerce'`。下方示例均可独立运行，组件事件会冒泡并跨越 Shadow DOM。

### 金额与格式

- `amount`、`price`、`original`、`threshold` 使用币种的主单位。以人民币为例，`12.5` 表示 12 元 5 角。传未格式化的非负数字，金额缺失时显示短横线，明确传入 0 才表示零元。
- 显示价格的组件均支持 `currency`、`locale` 和 `precision`。默认使用 `CNY` 和 `zh-CN`，小数位遵循币种常规格式。显式设置 `precision` 时采用 0–6 位小数。
- 改变地区或币种只影响格式。需要换汇或计算折扣时，应用先算好结果再交给组件。数字使用等宽数字字形，金额更新时先替换文字，再给一次短暂的视觉反馈。

## grow-price · 价格与原价

```html
<script type="module" src="./commerce.js"></script>
<grow-price amount="799" original="999"></grow-price>
<grow-price amount="1299.5" currency="EUR" locale="de-DE"></grow-price>
```

`.amount` 是现价。只有 `.original` 高于现价时才显示带删除线的原价。`.formatted` 只读，返回当前地区格式化后的现价。用 `--grow-price-size` 调整现价字号，默认 24px。可用部件为 `amount`、`original`。

## grow-countdown · 截止时间

```html
<grow-countdown id="timer" label="演示剩余"></grow-countdown>
<script type="module">
  import './commerce.js'
  const timer = document.querySelector('#timer')
  timer.addEventListener('expire', () => {
    timer.label = '演示结束'
  })
  timer.target = Date.now() + 15000
</script>
```

| 接口                     | 行为                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `target`                 | 输入毫秒时间戳或带时区的 ISO 日期时间。JS 也可赋 `Date` 对象。读取 `.target` 得到毫秒数或 `null`               |
| `label`                  | 时间旁的简短说明。截止点无效或缺失时显示 `--:--:--`                                                            |
| `.remaining`、`.expired` | 剩余秒数向上取整，最低为 0。只有设置了有效的截止时间且已到期时，`.expired` 才为真                              |
| `expire`                 | 本轮结束时派发一次，`event.detail.target` 为截止时间。修改文字、移除后重插或重复设置同一截止时间都不会重复通知 |

时间按总小时、分钟、秒排列，跨天也保留总小时数。页面隐藏或组件移除时停止计时任务，恢复后按绝对时间重新计算，后台到期会在恢复时补发一次通知。读屏只在结束时主动提示。实际活动期限以业务服务记录为准。

## grow-coupon · 领取优惠券

```html
<script type="module" src="./commerce.js"></script>
<grow-coupon heading="耳机体验券" amount="50" threshold="699" precision="0"> 本页领取演示 </grow-coupon>
```

`heading` 为券名，`amount` 为优惠金额，`threshold` 为最低消费金额，省略门槛时显示“无门槛”。默认插槽补充适用条件。`disabled` 表示不可用，`loading` 表示处理中，`claimed` 表示已领。三种状态都阻止重复领取。

1. 点按领取或调用 `.claim()`，先派发可取消的 `claim`，数据为 `{ amount, threshold }`。
2. 默认行为把 `.claimed` 设为 `true`，并派发 `change`，包含 `amount`、`threshold` 与 `claimed`。`.claim()` 返回本次是否完成默认领取动作。
3. 需要服务端确认时，在 `claim` 监听器中立即调用 `event.preventDefault()`，再开启 `.loading`。成功后手动设置 `.claimed`，无论结果如何都应结束忙碌状态，并为失败保留原因和重试入口。

## grow-product-card · 商品卡片

```html
<script type="module" src="./commerce.js"></script>
<grow-product-card
  heading="云雾 01 头戴耳机"
  image="./assets/pods.webp"
  alt="雾白色头戴式耳机"
  amount="799"
  original="999"
>
  <span slot="badge">新品</span>
  雾白 · 主动降噪
  <span slot="actions">可自提</span>
</grow-product-card>
```

把 `image` 替换成自己的图片地址。图片区域默认预留 8∶5 空间，按比例完整显示，通过 `--grow-image-ratio` 修改比例。`alt` 描述图片，`heading` 为名称。设置 `href` 后，图片和标题成为同一链接，支持 HTTP、HTTPS 及能解析到这两种协议的相对路径。

| 插槽      | 适合放入                                                         |
| --------- | ---------------------------------------------------------------- |
| 默认      | 颜色、版本或一句简短说明                                         |
| `badge`   | 图片左上角的标签。此位置可能位于链接内，使用非交互内容           |
| `price`   | 自定义价格展示。省略时使用 `amount` 与 `original`                |
| `actions` | 收藏、选规格或加入购物车等独立操作。点击这里不会跟随图片链接跳转 |

## grow-sku-picker · 多维商品规格

```html
<form id="order">
  <grow-sku-picker name="sku" label="耳机规格" required></grow-sku-picker>
  <output id="choice"></output>
</form>
<script type="module">
  import './commerce.js'
  const picker = document.querySelector('grow-sku-picker')
  picker.options = [
    { name: '颜色', values: ['雾白', '石墨'] },
    { name: '版本', values: ['标准', '降噪'] }
  ]
  picker.variants = [
    { id: 'white', values: ['雾白', '标准'], price: 699, stock: 8 },
    { id: 'white-pro', values: ['雾白', '降噪'], price: 799, original: 999, stock: 4 },
    { id: 'gray', values: ['石墨', '标准'], price: 729, stock: 2 },
    { id: 'gray-pro', values: ['石墨', '降噪'], price: 829, stock: 0 }
  ]
  picker.addEventListener('change', (event) => {
    const { variant } = event.detail
    document.querySelector('#choice').textContent = variant ? variant.values.join(' · ') : '请选齐颜色和版本'
  })
</script>
```

先选“石墨”，无法购买的“降噪”会显示删除线并停用。再次点已选项可撤销。方向键与 Home、End 移动同组焦点，空格或 Enter 确认。选齐之前显示可行组合的最低价，价格有差异时标“起”。选齐后展示对应价格与库存。

| 接口                                   | 约定                                                                                                                                   |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `options`                              | 规格维度数组。每项有名称 `name` 和非空字符串数组 `values`。维度名和各维度内的选项值需唯一                                              |
| `variants`                             | 实际组合数组。每项含唯一字符串 `id`、按维度顺序排列的 `values`、非负价格 `price` 和非负整数库存 `stock`。`original` 可选，组合不能重复 |
| `.value`、`.clear()`                   | 按有库存的组合 ID 设置完整选择。未选齐时当前值为空字符串。调用 `.clear()` 清空，程序赋值与清空保持静默                                 |
| `.selection`                           | 当前各维度的值数组，未选处为 `null`                                                                                                    |
| `.selected`、`.complete`               | 前者返回已选组合或 `null`，后者表示是否已选齐且仍可购买                                                                                |
| `input`、`change`                      | 用户每次选取或撤销都会依次派发。`detail` 包括 `value`、`selection` 与 `variant`                                                        |
| `name`、`form`、`required`、`disabled` | 与原生表单关联，仅提交选齐的组合 ID。可用 `.validity`、`.checkValidity()` 和 `.reportValidity()` 校验。重置时恢复 HTML 的初始 `value`  |

`options` 与 `variants` 也可以通过 HTML 特性传入 JSON 数组。修改库存时重新赋值整个 `.variants` 数组。原选项失效时按维度顺序保留仍可兑现的选择，失效维度留给用户重选。读取的数组是副本。缺失或售罄的组合不能选中，错误配置不会自动匹配其他商品。

## grow-cart-bar · 结算操作条

```html
<grow-cart-bar id="bar" count="2" amount="1398" original="1598" label="预览结算"></grow-cart-bar>
<output id="summary"></output>
<script type="module">
  import './commerce.js'
  const bar = document.querySelector('#bar')
  bar.addEventListener('checkout', (event) => {
    document.querySelector('#summary').textContent = '本地预览，共 ' + event.detail.count + ' 件'
  })
</script>
```

`amount` 填入已经计算好的应付合计，`original` 可填优惠前合计。`count` 只表示件数，默认 1，不再参与价格计算。`label` 默认为“去结算”。操作条留在父容器内，固定位置和安全区由页面决定。

点按按钮或调用 `.checkout()` 派发 `checkout`，参数为 `{ amount, count, currency }`。金额无效、件数为 0、`disabled` 或 `loading` 时不派发。`.checkout()` 返回本次是否已发出事件。

## grow-address-card · 收货地址

```html
<script type="module" src="./commerce.js"></script>
<grow-address-card
  recipient="林夏"
  phone="138 **** 0567"
  label="家"
  address="星河市 南岸区 云栖路 18 号"
  editable
></grow-address-card>
```

`recipient`、`phone`、`address` 分别是收件人、联系方式和详细地址，`label` 是“家”“公司”等短标签。字段按纯文本显示。传入组件前由应用处理必要的隐私遮挡。

开启 `editable` 后显示编辑按钮，点击派发 `edit`。应用可打开自己的地址表单，保存后更新组件属性，调用 `.focus()` 让焦点回到编辑按钮。`disabled` 停用编辑。

## grow-order-status · 物流进度

```html
<script type="module" src="./commerce.js"></script>
<grow-order-status
  label="包裹进度"
  current="1"
  steps='[{"title":"已发货","time":"昨天 16:20"},{"title":"运输中","description":"到达南岸转运中心"},{"title":"已签收"}]'
>
</grow-order-status>
```

`steps` 接收 JSON 或 JS 数组。按时间先后提供每项的 `title`，选填 `time`、`description`。组件保留原顺序和时间文字。`label` 是列表的可访问名称。

`current` 从 0 开始，默认指向最后一项，传入 −1 可表示尚未开始。已完成步骤带勾，当前步骤带环形标记和 `aria-current="step"`，后续步骤使用空心标记。进度改变时只更新步骤状态。新的物流记录由应用通过 `.steps` 传入。
