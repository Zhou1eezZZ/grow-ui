# Grow Studio

[打开 Grow Studio](https://zhou1eezzz.github.io/grow-ui/#studio)，用一页可操作的旅行应用试配色、字体、布局、图标和动效。所有调整只影响工作区。手机上切换「编辑」和「预览」，可以对照刚才的改动。

## 先试一条路线

1. 选「极光」「海岸」或「沙丘」。换一组预设颜色，再手动改辅助色，观察日期图标和主按钮的分工。
2. 切换预览区的浅色或深色。两种外观来自同一对颜色。这个开关只改变预览环境，官网其余页面的外观保持原样。
3. 打开「周末」，留意出发日和预算的变化。收藏路线或加入行程，再从底部导航找到它。路线和预算用于演示，没有实际预订、付款或外部数据请求。
4. 调整弹性和动效强度，点「试一试」。轨迹图与手机使用相同的弹簧参数。也可以切换路线、开关或收藏，观察回弹和收速。

## 在九个模板中使用

先保存方案，在[应用模板](https://zhou1eezzz.github.io/grow-ui/#blocks)里选择一个页面，打开「使用已存方案」。预览、完整 HTML、项目接入示例以及下载件都会使用这组参数。关掉开关会回到官网当前配色，不会清空已填的内容。模板的文字、间距与圆角可以有自己的局部覆盖。模板中插入的图片仍是原始图片。

只有用户明确保存的方案才会出现在模板页。未开启时，模板和下载件使用官网的配色。离线文件包含明暗两套颜色，在打开它的设备上跟随系统外观，不会把工作台的预览开关写成强制暗色。

## 设计参数

六组颜色沿用[主题配色](https://zhou1eezzz.github.io/grow-ui/#themes)的预设。主色和辅助色各自可编辑。每次更换颜色都会用 `createPalette` 生成明暗两套，再检查前景和背景的对比度。对比度不合格时保留上一次可用方案。

| 字段                   | 可用值                     | 在手机里看哪里                                             |
| ---------------------- | -------------------------- | ---------------------------------------------------------- |
| `primary`、`secondary` | `#` 加六位十六进制色值     | 顶部标记、加入行程按钮、开关、日期图标                     |
| `font`                 | `sans`、`rounded`、`serif` | 标题、英文和预算数字。字体栈依次回退，具体字形取决于设备。 |
| `radius`               | 4 至 28 px，整数           | 图片、控件和信息卡的圆角                                   |
| `spacing`              | 10 至 22 px，整数          | 内容边距、控件间隙和卡片内边距                             |
| `iconStroke`           | 1 至 3，步长 0.25          | 收藏、日历和底部导航的描边                                 |
| `iconCorner`           | `round`、`bevel`、`sharp`  | 线条端点与转角                                             |
| `elasticity`           | 0 至 100，整数             | 回弹幅度与过冲                                             |
| `intensity`            | 0 至 100，整数             | 切换时长、触发反馈时的位移与缩放                           |

弹性为 0 时采用临界阻尼，增加弹性会逐渐降低阻尼比。强度为 0 时直接显示终态。系统开启减少动态时，即使方案保留了动效参数，预览与导出的样式也会停止非必要过渡。继续了解[弹簧与反向](./physics-lab.md)。

## 撤销、保存与交换

- **撤销和重做**　工具栏可退回前一次调整，连续拖动一次按一步处理。焦点在工作区时支持 Ctrl 或 Command 加 Z，重做时加 Shift。文本框沿用原生编辑快捷键。最多保留 64 步。
- **保存方案**　点保存后，将当前设计写入本机浏览器的 `grow-ui:studio:v1`。保存位置只有一个，再次保存会更新它。恢复默认、导入文件和普通编辑不会覆盖这个位置。离开页面后，未保存的编辑历史和演示行程不会保留。存储不可用时仍可导出。
- **导入 JSON**　粘贴文本或选择不超过 16 KB 的本地 JSON 文件，确认后作为一步调整应用。文件留在本机。未知字段、缺失字段、错误的版本或超出范围的值会被拒绝。
- **导出 CSS 或 JSON**　两种格式都能复制与下载。CSS 是用于应用的变量表，JSON 是可重新编辑的方案。方案同时保留明暗两套颜色，不保存预览中选择的路线和当前外观。

```json
{
  "version": 1,
  "primary": "#39e6be",
  "secondary": "#4685ff",
  "font": "sans",
  "radius": 18,
  "spacing": 16,
  "iconStroke": 1.75,
  "iconCorner": "round",
  "elasticity": 50,
  "intensity": 75
}
```

## 在项目中使用

先加载 grow-ui 的 `tokens.css` 或组件入口，再引入下载的 CSS。给目标容器标记 `data-grow-studio`。容器默认继承所在页面的外观，也可以指定 `data-grow-theme="light"`、`"dark"` 或 `"system"`。

```html
<link rel="stylesheet" href="./tokens.css" />
<link rel="stylesheet" href="./grow-studio.css" />
<section data-grow-studio data-grow-theme="system">
  <grow-card>
    <grow-stack>
      <grow-switch>周末出发</grow-switch>
      <grow-button><grow-icon name="plus"></grow-icon>加入行程</grow-button>
    </grow-stack>
  </grow-card>
</section>
```

组件仍需通过 grow-ui 注册。导出的 CSS 不附带字体文件。使用自己的布局时可读取 `--grow-space-3`、`--grow-radius-panel`、`--grow-font`、`--grow-spring` 和 `--grow-time-spring`。已有内联样式、组件专有参数或局部覆盖可能优先于继承的变量。

## 给站内区块接入本机方案

官网的 `studio-scheme.js` 是独立的方案模块，依赖同级的 `colors.js` 和 `motion/physics.js`。区块在用户选择沿用方案后才需要调用它，无需加载完整编辑器。

```js
import { readStudioScheme, applyStudioScheme } from './studio-scheme.js'

function useSavedDesign(scope, signal) {
  if (signal.aborted) return
  const saved = readStudioScheme()
  if (!saved) return
  const release = applyStudioScheme(scope, saved)
  signal.addEventListener('abort', release, { once: true })
  return release
}
```

`readStudioScheme()` 仅返回用户明确保存、且通过校验的方案。没有有效记录时返回 `null`。`applyStudioScheme(scope, scheme)` 返回可重复调用的清理函数。解除后恢复该容器原有的配色、样式和声明优先级，保留无关改动。多次应用时以最后一层为准，可按任意顺序释放。

可用 `parseStudioScheme(text)` 校验 JSON，`validateStudioScheme(data)` 校验对象，`studioCSS(scheme)` 获取与导出相同的样式，`studioMotion(scheme)` 读取物理轨迹、采样点、强度与时长。另有 `studioDefaults`、`studioRanges` 和只应在用户主动保存时调用的 `saveStudioScheme(scheme)`。
