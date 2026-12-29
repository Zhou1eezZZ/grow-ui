# 光效卡片

让光解释哪一张卡片正在被操作。它适合包住一张正在播放的专辑、一项刚刚解锁的权益或当天的重点任务。列表里给当前项点亮即可。

## grow-glow-card · 波形光卡片

[试着移动光标、改配色和强度](https://zhou1eezzz.github.io/grow-ui/#components/glow-card) · [第 034 期观察记录](./research/34-37.md)

```html
<grow-glow-card tone="ice" dots>
  <grow-stack gap="10">
    <strong>今晚 20:30 · 极光观测</strong>
    <grow-switch checked>提前 15 分钟提醒</grow-switch>
  </grow-stack>
</grow-glow-card>
<script type="module">
  import './grow-ui.js'
  import './light.js'
</script>
```

仅卡片要用 `grow-ui/light`，示例的堆叠和开关来自基础入口。卡片不增加可聚焦节点。操作、焦点轮廓、标题、辅助说明和错误都在默认插槽内。画布位于内容下方，不拦截点击，读屏不会朗读装饰。

| 配置 | 默认值与边界 |
| --- | --- |
| `active`、`.active` | 默认关闭。指针移入、手指按住或内部控件获得焦点时亮起。打开后持续点亮 |
| `paused`、`.paused` | 暂停时间推进。操作或配置变化时直接绘制静态状态 |
| `tone`、`.tone` | 默认 `tide` 蓝绿，另有 `ice` 薄荷蓝、`dusk` 粉紫、`ember` 橙红、`dawn` 紫金、`grove` 紫青柠。配色变化约 280 ms，快速切换从当前颜色续接 |
| `intensity`、`.intensity` | 总亮度 0–100，默认 75。浅色底进一步收敛 |
| `dots` | 布尔特性。显示外圈点阵和边缘有序像素，平时省略 |
| `guard` | 内容区额外降光的百分比。0–100，默认 55 |
| `spread` | 从边缘向内扩散的参考距离。16–128 px，默认 60 |
| `radius` | 面板圆角 0–96 px，默认 26。小面板自动限制到短边的一半 |
| `speed` | 相对速度 0–3，默认 1。设为 0 时停止沿边移动，仍有亮度响应 |
| 样式 | `--grow-light-pad` 留出点阵空间，默认 14px。`--grow-light-inset` 控制内容留白，默认 24px。部件为 `canvas` 与 `content` |

**取舍**　沿圆角矩形求边缘交点，一对窄高光以大色带六倍的角速度绕行。亮起与熄灭的时间常数分别是 160 和 320 ms。按下中途移出时从当前亮度收尾。点阵限制在自身留白内，避免覆盖相邻标题和按钮。

**性能与可访问性**　最多约每秒绘制 30 帧，画布长边约束为 1350 像素。移出视口、页面隐藏、从文档移除或完全熄灭时停止。系统要求减少动态效果时只画静态状态，强制颜色模式下隐藏画布。常亮动效应同时提供暂停入口，例如将开关的 `change` 关联到 `card.paused`。不要仅靠亮度传达成功、失败或选中状态。
