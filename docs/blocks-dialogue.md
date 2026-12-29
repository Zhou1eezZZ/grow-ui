# AI 对话与预约日程

[AI 对话](https://zhou1eezzz.github.io/grow-ui/#blocks/assistant) 和 [预约日程](https://zhou1eezzz.github.io/grow-ui/#blocks/booking) 都可以单独挂载。先用本地示例走通成功、失败和重试，再接自己的服务。默认演示只在当前页面内保存状态，不接入模型、不上传用户输入，也不占用真实名额。重新加载页面会重置演示。

## 安装到页面

从官网取得模板 JS、同名 CSS、`grow-ui.js` 及 `block.imports` 列出的同一版本分组文件。示例按如下目录关系运行。预约页的图片位于 `./assets/tide.webp`，可以换成自己的封面。

```html
<link rel="stylesheet" href="./blocks/assistant.css">
<section data-block="assistant"></section>
<script type="module">
  import './grow-ui.js'
  import block from './blocks/assistant.js'

  await Promise.all(block.imports.map(name => import('./' + name + '.js')))
  const root = document.querySelector('[data-block="assistant"]')
  const page = new AbortController()
  root.innerHTML = block.html()
  const dispose = block.mount(root, page.signal)
  window.addEventListener('pagehide', () => page.abort(), { once: true })
</script>
```

预约页将上述 `assistant` 换成 `booking`。单页应用在卸载时调用 `page.abort()` 或 `dispose()`，然后移除宿主。再次进入时重新创建宿主和控制器。`html()` 只生成固定模板，响应里的文字、文件编号和用户输入都按纯文本渲染。独立 HTML 如果仍引用站点上的模块和图片，需要网络才能加载这些静态文件。

## AI 对话

点击「加一段骑行」即可体验逐字回复。按 Enter 发送，Shift + Enter 换行，输入法正在选字时按回车不会发送。在输入框内按 Esc 或点击「停止」能中断生成。向上翻阅旧消息时，回复仍会继续，「回到最新」可恢复跟随。复制失败会出现手动复制区。

「模拟一次失败」只作用于下一次本地请求。「重试」复用当前问题，「重新生成」替换当前回答。重新生成时若被停止或失败，保留上一版完整回答。追加新问题时，上下文只包含完成的问答和本次用户问题。旧请求即使晚到也不会覆盖新消息。

```js
const options = {
  prompts: ['安排半日游', '推荐雨天路线'],
  history: [{ prompt: '喜欢步行', answer: '记下了，我们优先考虑步道。' }],
  async reply({ messages, signal, attempt }) {
    const response = await fetch('/api/travel-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, attempt }),
      signal
    })
    if (!response.ok || !response.body) throw new Error('回复不可用')
    return response.body.pipeThrough(new TextDecoderStream())
  }
}

block.mount(root, page.signal, options)
```

`reply` 可以返回字符串、异步字符串迭代器，或解析为二者之一的 Promise。流式片段按追加顺序提供，上例假设接口发送 UTF-8 纯文本。使用 SSE 或分行 JSON 时，由适配器先解析消息，再逐段提供正文。`messages` 中每项有 `role` 和 `content`，角色为 `user` 或 `assistant`。`attempt` 从 1 开始，同一问题重试、重生成都会递增。停止时模板终止 `signal`，并在迭代器支持时调用 `return()`。服务密钥留在服务端。

## 预约日程

默认从用户本地日期的明天起开放 90 天，按自然日计算，不受跨月或夏令时影响。浏览月份不会改动已选日期。参与人数限定为 1 至 6 位。满员或余量不足的时段不可选，增加人数后如果当前时段不再够用，需要重新选择。演示中第七个可预约日全天约满，便于检查「查看次日」。打开「模拟一次提交失败」可体验保留草稿后重试。

```js
async function request(path, { signal, ...payload }) {
  const result = await fetch('/api/lessons/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal
  })
  if (result.status === 409) throw Object.assign(new Error('时段已满'), { code: 'FULL' })
  if (!result.ok) throw new Error('请求失败')
  if (result.status !== 204) return result.json()
}

block.mount(root, page.signal, {
  availability: params => request('slots', params),
  save: params => request('reserve', params),
  cancel: params => request('cancel', params)
})
```

| 接口 | 参数 | 返回结果 |
| --- | --- | --- |
| `availability` | `date`、`previous`、`signal` | 时段数组，例如 `[{time: '10:00', remaining: 4}]`。时间采用 24 小时制，同一天内不可重复，余量为非负整数 |
| `save` | `date`、`time`、`people`、`previous`、`requestId`、`signal` | 包含非空编号的对象，例如 `{id: 'A-108'}` |
| `cancel` | `reservation`、`requestId`、`signal` | 成功时完成请求，失败时抛错。只接入 `save` 未提供 `cancel` 时隐藏取消入口 |

`previous` 是改约前的预约，首次预约为 `null`。预约记录包含 `id`、`date`、`time`、`people`。日期为 `YYYY-MM-DD`，时间为 `HH:mm`。业务接口需要按活动所在时区解释这些值，可用 `options.today` 传入该时区的当前日期。改约查询返回的余量应包含原预约可继续使用的名额。

同一草稿重试沿用 `requestId`，服务端应按该标识去重并在提交时再次检查余量。若抛出 `code: 'FULL'`，页面会重查并要求确认时间。改约成功后才替换旧预约。用户可以保留原预约退出改约，取消则需要二次确认。离页时会中断请求并忽略过期响应。如果服务端已提交变更，重新进入页面时仍需由业务端核实预约状态。

## 复测

在 [交互回归](../tests/block-dialogue.mjs) 中，两种模板先通过官网入口验证，再在空白测试页注入可控制返回顺序的适配器。覆盖生成中断、失败重试、复制、对话清空、键盘操作、闰日、满员、余量过期、重复提交、改约与取消。
