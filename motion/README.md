# Grow Motion

让拖动跟着手走，让松手后的物体带着刚才的速度继续走。方向变了就从眼前的位置折返。这个独立的 ES 模块包没有运行时依赖，包含 TypeScript 声明。纯计算可在 Node、浏览器或其他 JavaScript 宿主中使用。浏览器适配器按需引入，导入本身不会改写页面、注册组件或播放声音。

本包自研代码使用 [MIT 许可证](./LICENSE)。

## 使用与交付

安装 [GitHub Pages 上的版本包](https://zhou1eezzz.github.io/grow-ui/grow-motion-1.0.0.tgz)，也可先在[动效实验室](https://zhou1eezzz.github.io/grow-ui/#motion)对比几种手感。实验室操作见[演示指南](https://zhou1eezzz.github.io/grow-ui/#physics-lab)。

```sh
npm install https://zhou1eezzz.github.io/grow-ui/grow-motion-1.0.0.tgz
```

在仓库的 `motion/` 中运行 `npm ci`，再用 `npm pack` 构建本地安装包。应用可用 `npm install /实际路径/grow-motion-1.0.0.tgz` 安装。无打包工具时，把整个 `motion/dist/` 同级复制到站点的 `motion/`，将示例的导入路径改为 `./motion/index.js` 或对应子入口。模块间使用相对路径。

| 入口                   | 可用函数                                                 | 适合的任务                            |
| ---------------------- | -------------------------------------------------------- | ------------------------------------- |
| `grow-motion/physics`  | `spring`、`inertia`、`tween`、`rubber`、`magnet`、`snap` | 只求位置和速度，自行渲染              |
| `grow-motion/value`    | `motionValue`                                            | 调度一个数值，支持即时反向            |
| `grow-motion/gesture`  | `tracker`、`drag`                                        | 用采样点算速度，或绑定 Pointer Events |
| `grow-motion/shared`   | `shared`                                                 | 从原位置过渡到新布局                  |
| `grow-motion/feedback` | `feedback`                                               | 经用户明确选择的轻提示音与触觉        |

`grow-motion` 导出上表全部函数。各入口的单包与直接加载数据见[体积报告](./SIZE.md)。以下示例的时间单位统一为毫秒，速度是每秒的数值变化量，例如 CSS px/s。位置、速度和目标使用同一坐标系。

## 先让一个数值动起来

```js
import { motionValue } from 'grow-motion/value'

const dot = document.querySelector('#dot')
const x = motionValue(0, (value) => {
  dot.style.translate = value + 'px 0'
})

x.to(180)
// 用户随时可以再次触发，旧轨迹的位置和速度会传给新轨迹
document.querySelector('#back').addEventListener('click', () => x.to(0))
```

`motionValue(initial, update, options?)` 返回一个控制器。构造时保存初值，写入或开始播放时调用 `update(value, velocity)`。在用户操作里立即更新业务值和无障碍状态。动画负责表现这次改变。

| 操作                                            | 行为                                                                               |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| `x.to(target, options?)`                        | 用弹簧靠近目标。保留当前速度，可传 `velocity` 指定新初速。                         |
| `x.tween(target, { duration: 210 })`            | 单调数值过渡，适合计数器、金额和进度。过大或反向的初速度会收敛到可保持单调的范围。 |
| `x.glide(velocity, options?)`                   | 从当前位置按指定速度滑行。支持硬边界与弹性边界。                                   |
| `x.set(value, velocity = 0)`                    | 立即写入，适合手指直接控制。                                                       |
| `x.stop()`、`x.finish()`                        | 分别停在当前时刻的位置、直接到目标，清零速度。                                     |
| `x.destroy()`                                   | 停止并释放资源，不再接收新动作。也可传入 `options.signal`，由宿主统一清理。        |
| `x.value`、`x.velocity`、`x.target`、`x.active` | 读取最近绘制的位置、速度、目标及是否正在播放。                                     |

前三个操作返回 Promise。正常结束或 `finish()` 得到 `'finished'`，被新指令替换、停止或销毁得到 `'cancelled'`。传入无效数值会同步报错。渲染回调抛出的异常会使对应播放 Promise 拒绝。

默认用宿主的帧调度器和单调时钟。没有帧调度器时同步落位。自有渲染循环可传入 `clock: { now, request, cancel }`，其中 `now()` 返回毫秒，`request(fn)` 只排入未来一帧并返回数字句柄，`cancel(id)` 撤销该帧。跨窗口使用可传入元素的 `ownerDocument.defaultView` 作为 `view`。

弹簧和惯性默认在位置误差不超过 `precision = 0.001` 且速度绝对值不超过 `restSpeed = 0.02` 时精确落点。可按坐标单位调整。18 px 的开关可用 `{ precision: 0.05, restSpeed: 3 }`。极慢运动的保护上限 `maxDuration` 默认为 10 秒，配置时传毫秒。

## 拖动、松手和反悔

下面的按钮在两个端点间切换。按下后可以拖动，也可以点一次或用键盘激活。把按钮放在足以容纳 180 px 行程的轨道上。

```html
<button id="thumb" aria-pressed="false" style="touch-action:pan-y pinch-zoom;user-select:none">置顶</button>
```

```js
import { drag, motionValue, rubber, snap } from 'grow-motion'

const el = document.querySelector('#thumb')
const lifetime = new AbortController()
const { signal } = lifetime
const x = motionValue(
  0,
  (value) => {
    el.style.translate = value + 'px 0'
  },
  { signal }
)
let origin = 0
let selected = 0

function commit(next) {
  selected = next
  el.setAttribute('aria-pressed', String(next === 180))
  x.to(next)
}

function follow({ delta, velocity }) {
  const raw = origin + delta
  const outside = Math.max(0, -raw, raw - 180)
  const factor = 1 / (1 + outside / 72) ** 2
  x.set(rubber(raw, 0, 180, 72), velocity * factor)
}

drag(el, {
  signal,
  axis: 'x',
  onStart() {
    x.stop()
    origin = x.value
  },
  onMove: follow,
  onEnd(point) {
    follow(point)
    commit(snap(x.value, [0, 180], { velocity: x.velocity }))
  },
  onCancel() {
    x.to(selected, { velocity: 0 })
  }
})
el.addEventListener('click', () => commit(180 - selected), { signal })
// 视图销毁时执行 lifetime.abort()
```

拖动阶段直接写入坐标，越界才施加阻力。示例用橡皮筋曲线的局部斜率同时缩小速度，让手指放开时的速度与画面衔接。自由滑行的内容可在 `follow(point)` 后调用 `x.glide(x.velocity, { min: 0, max: 180 })`。对固定档位，先算出一个目标再吸附，避免先完全停下又启动。

- `drag(element, options)` 返回解除绑定函数。默认阈值 `threshold = 5` CSS px，`axis` 可选 `x`、`y` 或默认的 `both`。单轴手势在另一方向先达到阈值时让给原生交互。需要横拖就像示例一样保留纵向滚动和缩放。纵拖时可用 `pan-x pinch-zoom`。图片可另设 `draggable="false"`。
- `onStart` 可返回 `false` 拒绝接管。接管后在同一事件里收到首次 `onMove`。每个采样包含 `x/y`、总位移 `dx/dy`、速度 `vx/vy`、主轴 `axis` 和相应的 `delta/velocity`，以及原始 `event`。双轴控制直接用两组坐标。
- 松手进入 `onEnd`。按 Esc、捕获丢失、系统取消、失焦、页面隐藏、移除节点或释放绑定会进入 `onCancel`，附带 `reason` 和零速度。默认抑制拖动后的误点击，保留键盘激活。需要保留该点击时显式设置 `suppressClick: false`。
- 无 DOM 时使用 `tracker(windowMs = 80)`。依次调用 `push(position, timeMs)`，返回最近的速度。轨迹反向时从转折点重新估计，长按后松手不会沿用旧速度。可读 `value`、`velocity`，用 `reset()` 清空样本。

## 物理模型与调参

```js
import { spring } from 'grow-motion/physics'

const open = spring(0, 18)
const state = open.at(80) // 约 15.35 px，126.71 px/s
const close = open.retarget(80, 0)
const first = close.at(0) // 与 state 的位置、速度相同
```

`spring`、`inertia` 和 `tween` 都返回只读轨迹。可重复或倒序采样 `at(ms)`，得到 `{ value, velocity }`。`retarget(ms, goal, tuning?)` 保留该时刻的位置和速度，生成一条局部时间从零开始的弹簧轨迹。原轨迹可继续读取。直接采样只做计算，由渲染方决定何时停止。

| 函数                                                 | 参数与边界                                                                                                                                                                                                                          |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `spring(from, to, options?)`                         | 默认质量 `mass = 1`、刚度 `stiffness = 1024`、阻尼系数 `damping = 48`、初速度 `velocity = 0`。质量和刚度必须为正，阻尼为非负值。零阻尼的纯轨迹会持续振荡。                                                                          |
| `inertia(from, velocity, options?)`                  | 速度按指数衰减，默认 `friction = 7`，无边界时最终位移为初速除以摩擦系数。设置 `min`、`max` 后，`edge: 'clamp'` 碰边即停，默认 `'spring'` 在准确的碰撞时刻接入临界阻尼。额外弹性行程上限 `limit` 默认为 64。已经越界时先回最近边界。 |
| `tween(from, to, options?)`                          | 三次 Hermite 曲线，`duration` 默认 210 毫秒，可指定 `velocity`。时长为零时直接返回终值。                                                                                                                                            |
| `rubber(value, min, max, limit = 96)`                | 有效区间内原样返回。越界距离 `d` 按 `d / (1 + abs(d) / limit)` 压缩，越往外越难拉。                                                                                                                                                 |
| `magnet(value, point, radius = 24, strength = 0.65)` | 只在半径内柔和地向目标靠近，范围边缘吸力逐渐归零。强度范围 0 到 1。                                                                                                                                                                 |
| `snap(value, points, options?)`                      | 用 `velocity` 预测 `projection` 毫秒后的位置，默认预测 120 毫秒。取最接近的候选点，默认没有距离限制。候选集为空或超出 `radius` 时返回原位置。等距时顺速度方向取点，无速度时取较小值。                                               |

弹簧按 `m·x″ + c·x′ + k·(x − goal) = 0` 的解析解采样，不通过帧数推算路程。阻尼比 `c / (2√(mk))` 小于 1 时允许回摆，等于 1 时为临界阻尼，大于 1 时回归更缓。初速可能让物体越过目标，需要严格限制数值范围时使用单调过渡或硬边界。

## 共享元素转场

```js
import { shared } from 'grow-motion/shared'

await shared(thumbnail, () => {
  detail.hidden = false
  thumbnail.hidden = true
  detail.focus({ preventScroll: true })
  return detail
})
```

`shared(from, change, options?)` 先测量原节点，再执行一次布局更新。回调可以返回目标元素，也可等待框架完成渲染后异步返回。留空时使用原节点，返回 `null` 时跳过动画。默认时间 280 毫秒，可设置 `duration`、`easing` 和 `signal`。

转场用目标节点自身的几何反算起始变换，保留原焦点和事件绑定，不复制内容。焦点应该去哪里由应用决定。适合轴对齐且允许变换的盒子。旋转、斜切、透视或复杂裁剪场景建议使用独立的轴对齐包装层。目标无可见尺寸、跨文档或缺少动画能力时直接完成布局。

同一节点再次转场时，从当前画面接续。返回值为 `Promise<'finished' | 'cancelled'>`。调用前已中止的信号会跳过更新。中途取消只停止视觉效果，业务回调已作的修改不会回滚。异步请求仍需由应用处理取消和过期结果。

## 减弱动态、声音与触觉

浏览器在开始动作时检查 `prefers-reduced-motion`，运行中也监听变化。减弱动态或页面进入后台时，已经选定目标的过渡直接落位，自由滑行停在当前合法位置。手指直接控制和键盘操作保持可用。恢复后等待下一次操作，避免补播。

```js
import { feedback } from 'grow-motion/feedback'

const cues = feedback()
enableSound.addEventListener('click', (event) => {
  const enabled = cues.enable(event, { sound: true })
  enableSound.setAttribute('aria-pressed', String(enabled))
})
save.addEventListener('click', (event) => cues.play(event, 'tap'))
disableSound.addEventListener('click', () => {
  cues.disable()
  enableSound.setAttribute('aria-pressed', 'false')
})
// 视图销毁时执行 cues.destroy()
```

声音和震动默认关闭，启用本身也不会发声。用明确的用户设置分别选择 `sound` 和 `haptics`。只有在真实点击、主指针松开、回车或空格键的事件派发期间调用 `enable` 和 `play`，才接受请求。不要在异步回调中复用旧事件。程序触发和不支持的通道安静降级，减弱动态和隐藏页面会停止正在播放的提示。

`play(event, cue)` 提供 `tap`、`snap`、`success` 三种短提示。布尔返回值只表示有可用通道接收请求，实际输出还受浏览器、设备和用户设置控制。业务结果始终有独立的文字或状态反馈。`enabled` 可读取实例的启用状态，`disable()` 随时停止，`destroy()` 或 `signal` 中止时释放资源。

## 验证

在 `motion/` 运行 `npm test` 验证数值轨迹、时钟、取消、两种 TypeScript 宿主与体积。安装 Playwright 对应浏览器后运行 `npm run test:browser` 验证 Chrome、WebKit、Firefox。可用 `GROW_BROWSERS=chromium` 只测一个内核，`GROW_BROWSER_CHANNEL=chrome` 使用系统 Chrome。浏览器测试模拟音频与震动接口，检查授权、调用和中断，不触发真实硬件。
