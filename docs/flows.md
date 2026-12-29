# 校验、上传与确认

三个控件可以单独注册，也可用 `import 'grow-ui/flows'` 组合使用。页面通过 [i18n](./i18n.md) 引入可选的中英文案。

## grow-form-summary · 回到待修改的位置

```html
<form id="delivery">
  <grow-form-summary></grow-form-summary>
  <grow-input name="recipient" required label="收件人"></grow-input>
  <grow-button type="submit">保存</grow-button>
</form>
```

默认在捕获表单控件的 `invalid` 事件后显示。`always` 从首次挂载就列出问题，`heading` 可替换标题。放在表单外时通过 `for` 指定同一 DOM 树内的表单 ID。内部使用原生约束状态，不重复触发校验。输入后刷新，不改动字段值。

- `.show()` 显示并返回问题数。`.refresh()` 在程序修改值后更新当前状态。`.clear()` 恢复初始状态。`.focusInvalid(index = 0)` 定位到指定字段。
- `.issues` 包含控件、展示名和校验消息。问题列表改变时发出 `grow-errors`，不要把含隐私的校验文本写入日志。
- 开关类原生输入和表单关联的 grow-ui 控件都可以使用。只有服务端知道的问题通过业务字段的 `error` 或 `setCustomValidity()` 写回。

## grow-uploader · 文件上传队列

```js
import 'grow-ui/register/uploader'
const queue = document.querySelector('grow-uploader')
queue.upload = async (file, { signal, progress }) => {
  const body = new FormData()
  body.append('file', file)
  const response = await fetch('/uploads', { method: 'POST', body, signal })
  if (!response.ok) throw new Error('请稍后重试')
  const receipt = await response.json()
  progress(1)
  return receipt
}
```

组件没有内置请求地址。没有提供 `upload` 时只保留本地文件。上传适配器自行决定请求和错误提示，精确进度由宿主报告。已收到的进度不会倒退，成功仅在 Promise 完成时发生。业务端还需验证文件内容和用户权限。

| 接口 | 行为 |
| --- | --- |
| `multiple`、`accept`、`limit`、`max-bytes` | 允许多选、文件后缀或 MIME、总个数和单文件字节上限。默认一次选择一个，队列上限 8，字节上限 0 表示不设限制 |
| `concurrency`、`auto`、`disabled` | 默认同时处理 2 个，支持 1 到 8 个。auto 在提供处理函数后自动执行，禁用时不再启动新任务 |
| `.add(files)`、`.start()`、`.items` | 加入文件返回 ID，启动排队任务，读取状态快照。文件本体只保留在页面内 |
| `.cancel(id)`、`.retry(id)`、`.removeFile(id)`、`.clear()` | 取消、重试、移除、清空。取消会通知原处理器，旧回执不再覆写新任务。卸载也会取消传输 |
| `grow-queue-change` | 添加、移除、重试或清空后发送，提供 `reason`、变动的 `ids` 和 `items` 快照。清空只发一次，便于同步图片预览。 |
| `grow-upload`、`grow-reject` | 前者提供最终状态，后者提供未加入的文件和 type、size 或 limit 原因 |

## grow-hold-confirm · 松开时确认

```html
<grow-hold-confirm label="长按结束专注" duration="850"></grow-hold-confirm>
```

按压时间默认 850 ms，可以调节到 350–5000 ms。达到阈值后，在按钮内松手才派发一次 `confirm`。手指移出、失焦、按 Esc 或切到后台时取消。键盘和辅助技术连续激活两次也可完成，间隔上限 4 秒。减少动态时直接显示状态提示。

`event.detail.via` 是 `hold` 或 `activate`。`.confirmed` 表示操作已被用户确认，业务请求仍要独立处理。`.cancel()` 取消当前按压，`.reset()` 恢复可再次确认的状态。用 `done-label` 指定确认后的文案。优先用于确实需要预防误触的操作，普通提交用按钮即可。
