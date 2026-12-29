# 气泡与通知

一个图标需要解释，用文字提示。需要操作，用气泡面板。涉及确认，说明具体后果。用户可能离开后再处理的内容，留在通知收件箱。按组引入 `grow-ui/flyouts`，静态网站引用 `./flyouts.js`。

## grow-tooltip · 文字提示

```html
<grow-tooltip label="下载" text="下载原始图片">下载</grow-tooltip>
<script type="module" src="./flyouts.js"></script>
```

默认插槽是触发器的内容，内部已有原生按钮，请放文字或图标。标签 `label` 提供明确的可访问名称，`text` 提供简短补充。首次驻留约 400 ms，设置 `delay` 可调整毫秒数。同一父元素下的相邻提示在上一次离开后约 400 ms 内免去重复等待。键盘聚焦直接显示，触屏按一下显示，再按或点外部收起。提示本身不放操作。参考[第 025 期](./research/20-26.md)。

## grow-popover · 气泡面板

```html
<grow-popover label="阅读偏好" heading="阅读偏好">
  <grow-switch checked>显示时间</grow-switch>
  <grow-slider label="字号" min="12" max="24" value="16"></grow-slider>
</grow-popover>
<script type="module" src="./grow-ui.js"></script>
<script type="module" src="./flyouts.js"></script>
```

`heading` 是面板标题，默认插槽放内容，`slot="trigger"` 可替换内部按钮的可见文字。指定 `hover` 时，鼠标等待约 560 ms，跨过触发器间隙或短暂离开容忍约 180 ms。用 `delay` 单独指定初次等待。点击和键盘不需要这些延迟。浮层不锁定整页焦点。

## grow-popconfirm · 就地确认

```html
<grow-popconfirm label="取消收藏" heading="移出收藏夹？"
  prompt="保留原始照片。" confirm-text="移出" cancel-text="留下" danger></grow-popconfirm>
<script type="module">
  import './flyouts.js'
  document.querySelector('grow-popconfirm').addEventListener('confirm', event => {
    console.log('确认移出')
  })
</script>
```

`prompt` 明确后果，`confirm-text`、`cancel-text` 写真实动作，`danger` 区分风险。打开后优先聚焦取消。监听 `confirm`，调用 `preventDefault()` 可阻止默认关闭。取消、Esc 和外部点击派发 `cancel`。涉及复杂信息或输入时改用 [grow-dialog](./api.md)。

这三类浮层共用 `open`、`disabled`、`.show(focus = true)`、`.hide(restore = true)`、`grow-open`、`grow-close`。偏好方向使用 `placement="top"` 或 `"bottom"`，不足时自动翻转并根据视窗平移。面板宽度用 `--grow-popover-width` 调整。部件包括 `trigger`、`panel`、`heading`、`message`、`actions`、`confirm`、`cancel`。

## grow-inbox · 通知收件箱

```html
<grow-inbox heading="相册动态"></grow-inbox>
<script type="module">
  import './flyouts.js'
  const inbox = document.querySelector('grow-inbox')
  inbox.items = [
    { id: 'album-1', title: '新照片', message: '小满上传了 3 张照片', action: '查看' },
    { id: 'like-1', title: '新的喜欢', message: '阿澄喜欢了这张照片' }
  ]
  inbox.add({ id: 'sync', title: '正在同步' })
  inbox.add({ id: 'sync', title: '已同步', action: '打开' })
  inbox.addEventListener('action', event => console.log(event.detail.id))
</script>
```

新消息放在前面，重复 ID 更新原卡片。列表默认展示最新一条，后面保留最多两层轮廓。展开后移除中间一条，余下卡片从当前位置让位。通知记录由宿主管理，离开页面若要保留消息请自行保存 `.items`。它不请求系统推送权限。

| 接口 | 行为 |
| --- | --- |
| `.items` | 读写记录数组，记录包含字符串 id、title 和可选 message、action、read。用稳定 ID 更新状态 |
| `.add(item)` | 插入或更新，返回 ID。用户给出的文字按文本处理 |
| `.expanded`、`.unread` | 读写展开状态，读取未读数量。展开本身不标记已读 |
| `.dismiss(id)`、`.clear()` | 移除一条或全部记录。与完成业务任务分别处理 |
| `.markRead(id?)` | 标记单条已读，无参数标记全部已读 |
| `action`、`dismiss`、`change` | 前两种事件提供 id 和 item，change 提供新未读数 unread |
| 样式和文案 | `heading`、`empty`；部件 count、items、item、action、close、empty |

需要消失后仍可找回的消息优先用这个组件。短暂结果用 `notify()`，错误在原位置给出可再次尝试的操作。见[第 016 期](./research/11-19.md)。
