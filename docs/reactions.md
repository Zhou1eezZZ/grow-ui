# 表情回应

用于照片动态、评论与群聊。在一行里显示几种常用回应，保留文字替代、准确数量和撤回入口。[试用回应条](https://zhou1eezzz.github.io/grow-ui/#components/reactions) · [第 035 期数字变化](./research/34-37.md) · [图标设计笔记](./research/icons.md)。

## grow-reactions · 表情回应

```html
<grow-reactions multiple label="回应这条消息"></grow-reactions>
<script type="module">
  import './reactions.js'
  const row = document.querySelector('grow-reactions')
  row.items = [
    { icon: 'heart', label: '喜欢', count: 12, selected: true },
    { icon: 'flower', label: '送花', count: 2 },
    { icon: 'wow', label: '惊喜', count: 8 }
  ]
  row.addEventListener('change', ({ detail }) => console.log(detail.values))
</script>
```

通过包接入时导入 `grow-ui/reactions` 即可。图标扩展随本组注册。只想显示一个会联动计数的爱心时，用[内容与社交](./social.md)里的 `grow-favorite`。

| 接口 | 规则 |
| --- | --- |
| `items`、`.items` | HTML 传 JSON 数组，JS 传对象数组。省略时内置喜欢、开心、精彩、赞同。读回的是数据副本。单项需要 `label`，以及唯一的 `value` 或 `icon`。可传 `count`、`selected` 和 `disabled` |
| `.value`、`.values` | 前者读写一个选中代号，后者读写代号数组。设置会同步增减自己的那一票。清空使用空字符串或空数组。程序更新无变更事件 |
| `multiple`、`.multiple` | 默认只能选一个，也可以全部取消。关闭多选时保留列表顺序里的第一项已选回应 |
| `show-labels`、`label` | 前者在图标旁显示文字，后者给整组命名。未注册图标时始终显示文字。每个按钮都提供按下状态、名称和未缩写的人数 |
| `disabled`、`.disabled` | 禁用整组。单项还可单独禁用 |
| `beforechange` | 可取消，`event.preventDefault()` 保留原值和计数。可以在这里拦截一次需要先登录的操作 |
| `input`、`change` | 用户操作完成后按顺序各发一次。三个事件的 `detail` 均含本次点按的 `value`、新选中状态 `selected`、完整选中列表 `values` 与新快照 `items` |
| 样式 | `--grow-reaction-gap` 默认 8px。部件为 `group`、`button`、`icon`、`label`、`count` |

**计数从哪来**　初始 `count` 包含当前用户已经选中的一票。撤回从总数中减一。收到服务器的权威结果时直接替换 `.items`。要乐观更新时先保存旧快照，只允许最新一次请求的结果覆盖当前状态。整体响应和单按钮计数均不负责发网络请求。

**节奏与可达性**　本次选择的图标在 375 ms 内弹起并落回，计数在 212 ms 内从增减方向进入。快速点击会取消该按钮上一次动画。脚本更新、系统减少动态效果时直接落到新状态。选中同时用底色、短线和 `aria-pressed` 表达。Tab 依次聚焦可用项，空格或回车切换，聚焦的按钮在数量更新时保留。
