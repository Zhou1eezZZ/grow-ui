# 图片与手绘

这一组把照片取景、手写和擦除放进浏览器本地画布。只需引入独立入口。配合示例里的按钮、堆叠和分段选择时再加载主入口。

```js
import 'grow-ui'
import 'grow-ui/canvas'
```

直接用静态文件时加载 `grow-ui.js` 和 `canvas.js`。组件继承主题和减弱动态设置。默认最大宽度 360 px，可用 `--grow-canvas-width` 调整。三个组件的 `disabled` 状态均可用于静态展示。

**数据由谁保管**　组件没有上传接口，不写入浏览器持久存储。选择本地文件或手写时，数据留在当前页面。指定远程 `src` 会向该地址请求原图。导出返回 PNG 格式的 `Blob`，由调用方决定是否下载、保存或提交。导出结果不会自动出现在表单数据中。若用 `URL.createObjectURL(blob)` 预览，替换预览或离开页面时调用 `URL.revokeObjectURL(url)`。

**控制与取消**　触摸操作限定在可交互的画布内，页面其他区域仍可滚动。按 Esc、系统取消指针、窗口失焦、切到后台或移除组件都会取消未完成的手势。鼠标、触笔和手指各自沿用设备的采样能力。事件可冒泡并跨越 Shadow DOM。

## grow-cropper · 图片裁剪

适合上传头像前取景，或从风景照截取方形封面。点击画面可以把该点移向中心。拖动图片做细调，双指围绕两指间的参照点缩放。内置加减按钮和滑杆，无需自己实现手势。

```html
<grow-cropper src="./assets/aurora.webp" label="照片裁剪" shape="circle"></grow-cropper>
<grow-button id="make" disabled>生成头像</grow-button>
<img id="avatar" width="96" height="96" alt="头像预览" hidden />
```

```js
const crop = document.querySelector('grow-cropper')
const make = document.querySelector('#make')
const avatar = document.querySelector('#avatar')
let url
let revision = 0
function discard() {
  revision++
  if (url) URL.revokeObjectURL(url)
  url = ''
  avatar.removeAttribute('src')
  avatar.hidden = true
  make.disabled = !crop.ready
}
for (const name of ['grow-loadstart', 'grow-error', 'ready', 'input', 'change']) {
  crop.addEventListener(name, discard)
}
discard()
make.onclick = async () => {
  discard()
  const current = revision
  const png = await crop.toBlob(640)
  if (!crop.isConnected || revision !== current) return
  avatar.src = url = URL.createObjectURL(png)
  avatar.hidden = false
}
// 宿主卸载这段界面时调用 discard()。
```

| 接口                        | 约定                                                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src`、`load(source)`       | `src` 接受图片地址。已有文件时直接 `await crop.load(file)`，也可传 `Blob` 或 URL 字符串。成功返回 `true`，读取失败、取消或被新请求取代返回 `false` |
| `label`、`shape`            | 为取景区命名。默认 `square`，`circle` 会真正裁去四角并保留透明通道                                                                                 |
| `zoom`                      | 1–5 倍。1 倍时取景框边长对应原图较短的一边。放大后可沿更多方向移动                                                                                 |
| `center`、`setCenter(x, y)` | 只读中心坐标 `{ x, y }`，按原图宽高归一化，左上角为 0、0。中心默认 0.5、0.5，超界时自动停在能覆盖取景框的位置                                      |
| `reset()`、`clear()`        | 重置回居中、1 倍。清空会中断读取并释放所选图片，不会删除用户设备上的文件                                                                           |
| `ready`、`loading`、`error` | 只读。能导出时 `ready` 为真。新图读取完成前不可导出旧图。失败时显示原因，可重新选择                                                                |
| `toBlob(size = 512)`        | 返回 `Promise<Blob>`，`size` 是导出的正方形边长，限制在 1–2048 px。未就绪时拒绝并给出 `InvalidStateError`                                          |

**事件**　读取开始、成功和失败分别派发 `grow-loadstart`、`ready`、`grow-error`。成功时 `detail` 含原图的 `width` 和 `height`，失败时含 `message`。交互中的 `input` 和实际位置或倍率变化后的 `change` 提供 `zoom`、`center`、`shape`。外部直接设置参数不派发交互事件。

**键盘**　焦点落在图片上后，用方向键移动裁剪中心，按住 Shift 细调。加减键缩放，0 或 Home 复位。也可操作原生滑杆。用触屏时，单次点按加缩放按钮可以完成取景。

**边界**　导出直接从解码后的图片计算源区域，取景线和框外暗层不会进入结果。跨域图片按匿名方式读取，服务器须允许当前页面读取图片。若服务器未允许、文件损坏或浏览器无法解码，换用本地文件或可访问地址。该组件不负责旋转校正、动态图片分帧或保留原始文件元数据。

**设计依据与验收**　参考[第 028 期](./research/27-33.md)为画面预留固定空间，[第 015 期](./research/11-19.md)让参照点在缩放中保持连续。用左右颜色截然不同的图片移动到两端，核对输出颜色。检查圆形四角透明、方形四角保留。快速切换两张图片时应只留下最后一次读取结果。

## grow-signature · 手写签名

用鼠标、手指或触控笔书写。在不方便手写的场景，可以切换到「输入姓名」，键盘输入后直接生成文字图片。

```html
<grow-signature label="手写区" pressure></grow-signature>
<grow-button id="exportInk">生成图片</grow-button>
<output id="result"></output>
```

```js
const pad = document.querySelector('grow-signature')
const result = document.querySelector('#result')
document.querySelector('#exportInk').onclick = async () => {
  if (pad.empty) {
    result.textContent = '请先手写或选择输入姓名'
    return
  }
  try {
    const png = await pad.toBlob(960)
    result.textContent = '已在本机生成 ' + png.size + ' 字节的 PNG'
  } catch {
    result.textContent = '请先完成当前笔画'
  }
}
```

| 接口                              | 约定                                                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `mode`、`text`                    | 默认 `draw`。改为 `text` 使用姓名输入框，可读写 `text`。切换方式时分别保留两份草稿，导出只取当前方式     |
| `pressure`                        | 开启后用触控笔实际压力调整线宽。没有可用压力读数时使用固定线宽                                           |
| `empty`、`strokeCount`、`canUndo` | 当前方式是否为空、已提交的笔画数、当前能否撤销一笔。仅空格按空内容处理                                   |
| `undo()`                          | 移除最后一笔，返回是否成功。画布获得焦点时也可按 Ctrl+Z 或 Command+Z。文字模式使用输入框原生撤销         |
| `clear()`                         | 清除两份草稿，并取消正在书写的笔画。若界面关闭后不需要保留内容，请主动调用                               |
| `toBlob(width = 960)`             | 异步输出透明底、深色笔迹或文字的 PNG。宽度 1–2048 px，高度为宽度一半并取整。内容为空或笔画尚未完成时拒绝 |

文字输入会触发 `input`。落笔结束、撤销、清空、文字提交和切换方式会触发 `change`。事件的 `detail` 只包含 `mode`、`empty` 和 `strokes`，不带姓名或笔迹。显示区随主题切换墨色，导出使用统一的深色墨水，便于叠放在浅色纸面上。虚线和点阵只用于辅助书写。

**使用边界**　组件生成普通图片，没有身份核验或签署记录功能。示例可使用虚构昵称、线条或小图形试写。产品应向使用者说明用途、保存位置与清除方式。若只需要得到名字，优先使用普通文字输入框。

**设计依据与验收**　按[动效和可访问性指南](./design/motion.md)将手势预览与最终提交分开。笔迹以 512 × 256 的逻辑坐标记录，用相邻采样点中点之间的二次曲线平滑连接。单击保留一个点。中断一笔不改变之前的笔画，改变容器尺寸、切换主题后仍可撤销。检查两种输入方式都可以纯键盘完成生成流程中的相应操作。

## grow-scratch · 刮开卡片

用一张可擦开的明信片承载问候、旅途照片或阅读彩蛋。默认插槽放完整内容。任何人都能通过「直接揭晓」查看，不要求完成拖动。

```html
<grow-scratch label="刮开海岸明信片" threshold="55">
  <grow-stack center gap="8">
    <strong>来自海岸的问候</strong>
    <span>今天也去看一眼晚霞吧。</span>
  </grow-stack>
</grow-scratch>
```

```js
const card = document.querySelector('grow-scratch')
card.addEventListener('reveal', () => {
  console.log('已揭晓明信片')
})
```

- `progress` 以 0–100 的整数百分比表示擦除面积。给它赋值时以从左向右的覆盖范围重建进度。这个数字不保存手指轨迹。
- `threshold` 默认 55，可设 1–100。拖动松手时如果达到阈值，余下遮罩退去，进度归为 100。被取消时恢复本次触摸之前的画面。
- `revealed` 是只读完成状态。`reveal()` 直接揭晓，`reset()` 重新覆盖。用键盘聚焦操作按钮后，空格或回车同样可揭晓、恢复。
- `input` 报告擦除中的比例，`change` 在进度提交时报告结果，`reveal` 在主动揭晓时派发一次。`detail` 含 `progress` 和 `revealed`。外部赋值只同步显示。
- 遮罩没有完全退去前，插槽内容不进入焦点顺序。内容已存在于页面 DOM 中，遮罩只能控制视觉呈现，请勿用来隐藏敏感信息。

**设计依据与验收**　参考[第 015 期](./research/11-19.md)让手指路径和结果连续。用独立的透明度蒙版估算已擦面积，重复擦同一条线只影响轻微的抗锯齿边缘。减弱动态时移除完成过渡，直接看到同一张明信片。测试单点、往返擦除、拖到一半按 Esc、键盘揭晓和重新覆盖。
