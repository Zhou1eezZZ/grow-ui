# 主题配色

[主题配色](https://zhou1eezzz.github.io/grow-ui/#themes)控制整个官网。需要一起调整字体、图标、圆角、间距和弹簧手感时，进入 [Grow Studio](./studio.md) 单独预览，在模板里试用并导出。

[打开主题编辑器](https://zhou1eezzz.github.io/grow-ui/#themes)。官网右上角的双色圆点也能在当前页调色。可以在日期框、购物场景和首页生长动画之间切换，查看同一套颜色的实际效果。

## 从一个颜色开始

先安装[固定版本](./start.md)。把一个十六进制颜色交给 `applyPalette`，它会生成浅色、深色两套各 19 个角色，立即应用在整个页面。

```js
import 'grow-ui/button'
import { applyPalette } from 'grow-ui/colors'

applyPalette('#7557ED')
```

零构建页面可使用下面的写法。文字和图标使用计算过的前景色，按钮使用主色或辅助色填充。

```html
<grow-button>开始专注</grow-button>
<grow-button variant="accent-secondary">收藏计划</grow-button>
<script type="module">
  import 'https://zhou1eezzz.github.io/grow-ui/button.js'
  import { applyPalette } from 'https://zhou1eezzz.github.io/grow-ui/colors.js'
  applyPalette({ primary: '#7557ed', secondary: '#ef83a3' })
</script>
```

**外观与配色独立。** `setTheme('system')` 控制何时选浅色或深色。`applyPalette` 决定两套颜色各自的内容。换色不改变明暗偏好，切换明暗也不会改写种子颜色。没有系统深色偏好时使用浅色。

## 在官网编辑

1. 点右上角双色圆点，在薄荷、深海、鸢尾、珊瑚、松林、石墨之间切换。首页标志、动效、表单和已打开的示例会一起更新。摄影、视频和插图保留原始颜色。
2. 在主色框输入 HEX，或点色块打开设备取色器。开启「自动搭配」时，换主色会连同辅助色一起调整。直接编辑辅助色会锁定它，方便在固定品牌搭配下反复调主色。
3. 「从主色生成整套配色」只保留当前主色，并重新生成所有配套值。可以撤销。每个预设单独保存，切回来会看到上次的修改，虚线圈标注已编辑的预设。
4. 打开「全部变量」，在「更多颜色」中调整中性色、成功、警告、错误和信息色。两个专注计划卡片共用数值，方便同时观察深浅主题下的按钮、滑杆、开关和文字。
5. 在「颜色变量」里选择浅色或深色，再点一个色块。这里调整的是单个输出值。对比不足时会提示具体的一对颜色和实际比值，保留上次可用的配色。「恢复自动」仅取消当前变量的覆盖。
6. 在导出区选择 CSS、JS 或 JSON，复制或下载。CSS 包含两套颜色和系统偏好媒体查询。JS 包含用于重建配色的参数。JSON 直接给出两张完整颜色表，可交给其他渲染层。

官网将设置保存在当前浏览器的本地存储。隐私策略禁止写入时，本页仍可调色。组件库本身不替应用读写存储。若之前手动固定过深色，可从双色圆点改回「跟随系统」。

## 组合颜色、覆盖单个变量

```js
import { createPalette, checkPalette, applyPalette } from 'grow-ui/colors'

const palette = createPalette('#3366ee', {
  secondary: '#eb793d',
  neutral: '#66758f',
  danger: '#bd1739',
  light: { canvas: '#f7faff' },
  dark: { surface: '#14192a' }
})
const issues = checkPalette(palette)
if (issues.length === 0) applyPalette(palette)
else console.table(issues)
```

`primary` 是必填种子。其余种子可选，包括 `secondary`、`neutral`、`success`、`warning`、`danger`、`info`。输入允许三位或六位十六进制值，可省略井号。返回不带透明度的小写六位 HEX。外观覆盖使用 `light` 和 `dark` 两个对象，键名省略 `--grow-` 前缀。精确覆盖的值原样保留，因此生产接入前请主动检查。

## 局部皮肤和恢复

```html
<section id="member">
  <grow-button>加入会员</grow-button>
  <div data-grow-theme="dark">
    <grow-button>夜间预览</grow-button>
  </div>
</section>
<grow-button id="restore" variant="secondary">恢复页面配色</grow-button>
<script type="module">
  import './button.js'
  import { applyPalette, resetPalette } from './colors.js'
  const box = document.querySelector('#member')
  applyPalette('#f06c40', box)
  document.querySelector('#restore').onclick = () => resetPalette(box)
</script>
```

局部容器继承当前外观。容器中的深色预览使用同一方案的深色表。`resetPalette(box)` 撤销组件库在该容器上安装的变量，恢复上层方案，不重置应用的其他行内样式。业务也可以直接在元素上写 `--grow-accent` 和 `--grow-on-accent`，这类显式 CSS 设置优先于继承值。

## 颜色 API

从 `grow-ui/colors` 或全量 `grow-ui/all` 导入。仅做数据计算时使用独立的 `colors` 入口，无需启动 DOM。`applyPalette`、`resetPalette` 需要浏览器。

| 名称 | 行为 |
| --- | --- |
| `palettePresets`、`paletteKeys` | 预设数组和颜色角色名称。示例为 `applyPalette(palettePresets[2])` |
| `normalizeColor(value)` | 统一 HEX 格式。无效值抛出 `TypeError` |
| `suggestSecondary(primary)` | 给出与主色搭配的辅助色建议 |
| `createPalette(seed, options?)` | 从一个色值生成 `{ light, dark }`。也可传单个带 `primary` 的对象。纯函数 |
| `contrastRatio(a, b)` | 两个 sRGB 实色的对比度，1 到 21。判定使用原始精度 |
| `checkPalette(value)` | 返回不满足当前检查规则的颜色对。每项包含 `mode`、`foreground`、`background`、`ratio`、`minimum` |
| `applyPalette(value, target?)` | 默认应用在文档根，也可传入一个容器。接受主色、参数对象或完整颜色表，返回实际使用的颜色表 |
| `resetPalette(target?)` | 清理指定区域的覆盖。默认作用于文档根 |
| `paletteCSS(value, mode?)` | 默认输出跟随系统和显式明暗设置的 CSS。指定 `light` 或 `dark` 时只导出该侧 |
| `grow-palette-change` | 在生效的元素派发并向上冒泡。读取 `event.detail.palette`，恢复时为 `null`。明暗偏好变更由 `grow-theme-change` 单独通知 |

## 生成与验收

主色在浅色版本保留输入值，深色版本会适当抬高明度，限制最高亮度。自动辅助色从主色相偏移约 69 度，低彩度输入使用克制的灰蓝搭配。背景与文字取低彩度的同系色。需要压进 sRGB 色域时，在固定明度和色相的前提下逐步减少彩度。空间转换依据 [CSS Color 4 的 Oklab / OKLCH 定义](https://www.w3.org/TR/css-color-4/#ok-lab)。

颜色取整成最终 HEX 后检验主色和辅助色上的文字、正文、次要文字、强调和状态色。项目使用 4.5∶1 的普通文字检查线，控件边界使用 3∶1。依据见 [WCAG 文本对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)和[非文本对比度](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)。

这个检查只覆盖声明过的实色对。半透明遮罩、图像、复杂渐变、禁用和悬停状态还需看最终渲染。不要用颜色单独传达错误或唯一的操作入口。完整命名和默认值见[接口手册](./api.md)。
