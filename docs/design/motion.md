# grow-ui 动效与可访问性

**设计依据 · 2026-12-29**　这是一份可用于设计评审、实现和回归测试的团队建议。下文的时长、距离、弹簧参数和验收样例由 grow-ui 拟定。WCAG 条款、ARIA 交互模式与浏览器行为分别附有原文链接。表中的场景可用来规划后续组件，不代表当前版本已经实现或通过测试。

## 先把一次操作讲清楚

用户点开「消息提醒」时，先看到触点下的控件轻轻受压。手指松开，值立即更新，滑块向开启端移动，接近终点时收速。用户随即反悔，滑块从此刻的位置折返。整个过程只需看一个地方。

按此顺序评审每个动效。

1. **用户做了什么？** 按下、拖动、提交、取消、等待或重新选择。自动播放的装饰不应冒充操作反馈。
2. **哪个对象受力？** 优先移动操作对象。按按钮只压内层，邻近文字、外部布局、焦点环和可点击区域保持稳定。
3. **去向是否清楚？** 打开的浮层从触发处附近出现，关闭时沿原方向退回。滑块只沿轨道运动。选中背景移动，标签文字保持原位。
4. **什么时候能再操作？** 只要业务允许，下一次输入随时生效。动画时长不构成输入锁。
5. **关掉动画后能读懂吗？** 靠位置、文字、轮廓、图标和原生语义表达最终结果。减弱动态时仍能判断开关状态、错误原因和下一步。

## 动作配方

以最短能说明关系的动作开始。表中时间指完整行程，快速反向时可缩短。相同场景在不同组件复用同一组时长和曲线，修改时一并复核。

| 场景 | 动作与建议时长 | 中断和减弱动态 |
| --- | --- | --- |
| 鼠标悬停 | 120 ms 内改变底色或描边。仅在设备支持悬停时启用 | 移开立即回退，触屏无悬停也能发现操作 |
| 按下按钮 | 键帽下沉 1 px，位移 120 ms，阴影 140 ms，色彩 160 ms。紧凑图标可在 80 ms 内缩至 0.97 | 早松手就从当前进度恢复。减弱动态时切换底色 |
| 松手与取消 | 180 ms，快速起步后平稳收速，使用 `cubic-bezier(.22,.8,.3,1)` | 两者均复位，只有有效激活触发业务 |
| 开关 | 滑块沿轨道移动，240 ms，轻微回弹一次。轨道底色 120–160 ms 收稳 | 值在激活时提交，移动途中可反向。减弱动态时切到终点 |
| 分段选择 | 180–220 ms，选中背景移动到目标项，宽度贴合标签 | 快速切换跳过中间项的停顿。减少动态时直接换选中标记 |
| 拖动与释放 | 跟手时不加缓动，松手后再吸附。精确数值与进度条始终限制在有效范围内 | 取消回到上个已提交值。减弱动态时保留手指直接控制，去掉惯性和吸附动画 |
| 弹窗或轻提示 | 进入 200 ms，位移 6–8 px，先快后慢。离开 140 ms，沿原路退回。遮罩只改透明度 | 关闭后不再拦截触控。减弱动态时直接显隐，保留焦点和读屏通知 |
| 表单错误 | 就近显示文字和图标，必要时用 120 ms 显示描边 | 不左右抖动，不反复闪红。错误可读且保持至修正 |
| 切换主题 | 图标约 200 ms，支持视图过渡时 480 ms 内从触发点揭示新主题。保持版式、滚动位置和焦点 | 以最后一次选择为准。减弱动态时同步切换明暗 |

**控制节奏。** 一次操作只设一个主要运动对象。可以加一个收尾细节，例如按钮恢复原高后短暂显示勾号。输入、滚动、批量选择这类高频动作随用随停。庆祝动画只留给明确的里程碑，默认一次结束。首屏没有输入时，基本控件保持静止。

## 对应到可操作的组件

| 场景 | 实现依据 | 反向与取消 |
| --- | --- | --- |
| [级联菜单](../choices.md) | 路径判断和显示动画分开计时。悬停 220 ms，离开整组保留 360 ms。保护区域宽约父面板的 43%，夹在 56–90 px 之间 | 退回父层、向外移动或停留超过约 1.2 秒后接受新意图。减少动态时继续保护斜移 |
| [光效卡片](../light.md) | 当前亮度按 `1 − exp(−Δt / τ)` 追近目标，亮起与熄灭的时间常数分别为 160、320 ms。颜色切换约 280 ms | 重新移入或改色时从当前值接续。离屏停绘，减少动态冻结时间，只画静态状态 |
| [点赞与回应](../reactions.md) | 表情选中约 375 ms，计数约 212 ms。点赞单图标峰值 1.3 倍，轮廓在 590 ms 内消失 | 取消自己的选择即时减一。只播放自己触发的那次反馈，远端数据和程序回填不播放庆祝动画 |
| [拖动与翻转](../effects.md) | 拖动阶段由当前位置驱动，只有松手后才考虑速度和惯性。把角度、落点限制在合法范围 | 支持替代按钮或键盘操作。手势取消、组件移除或偏好变更时清理指针捕获、计时器与动画 |
| [媒体进度](../media.md) | 由播放状态和时间事件校准，声音从用户操作开始 | 切换来源、失败、暂停和离页会改变真实播放状态，显示跟随播放器，避免用动画猜测缓冲量 |

**验证中途切换偏好**　连续触发表情、价格、收藏和图标描边，再打开系统的减少动态效果。检查所有装饰层回到静态，已选项目、价格和计数保留新值。对于 Web Animations API，CSS 媒体查询不会替脚本取消动画，公共播放函数会在偏好变化时主动停止。

## 弹簧怎么调

按下时手指决定位置，松手后物体靠回复力回到目标，阻尼不断耗散振动。小物件可略微越过终点。文字、进度、遮罩透明度和带硬边界的值不越界。跨端对齐时比较相同动作在几个关键时刻的实际位置，避免直接照搬名称相同、单位不同的参数。可对照 [Android SpringForce 的刚度和阻尼比](https://developer.android.com/reference/androidx/dynamicanimation/animation/SpringForce) 与 [手势初速度](https://developer.android.com/develop/ui/views/animations/spring-animation)。

### 18 px 滑程的算例

令 `x` 为位置，`g` 为本次目标，`v` 为速度，`a` 为加速度，时间用秒。令 `m·a + c·v + k·(x − g) = 0`，取质量 `m = 1`、刚度 `k = 1024`、阻尼系数 `c = 48`。阻尼比 `c / (2√(mk)) = 0.75`，属于欠阻尼。增大阻尼比可抑制回弹。保持阻尼比不变时，提高刚度并相应提高阻尼系数，会更快收稳。

从静止出发，以零为起点、一为终点，计算式为 `p(t) = 1 − exp(−24t) · (cos(ωt) + 24/ω · sin(ωt))`，其中 `ω = √448`。以下是连续模型的计算结果，供校对视觉效果。

| 时间 | 0 ms | 40 ms | 80 ms | 120 ms | 约 148 ms | 200 ms | 240 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 实际滑程 | 0 | 7.58 px | 15.35 px | 18.18 px | 18.51 px | 18.22 px | 18.04 px |

峰值过冲约 2.84%，18 px 的行程预留约 1 px 边距。240 ms 时误差约 0.04 px，可直接落到 18 px。轨道没有余量就换用无过冲的曲线。切勿为模拟惯性让圆点穿出轨道。

### 两种实现路径

**轻量 CSS。** 按每 20 ms 采一个点生成下面的曲线，最后一项校正为 1。用在组件内部滑块的 `transform` 上。较旧的浏览器使用单调减速曲线。将动效放进允许动态的媒体查询，默认样式直接表达最终位置。[CSS linear() 分段插值](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function/linear)

```css
@media (prefers-reduced-motion: no-preference) {
  [part="thumb"] {
    transition: transform 240ms cubic-bezier(.22, .8, .3, 1);
  }
  @supports (transition-timing-function: linear(0, 1)) {
    [part="thumb"] {
      transition-timing-function: linear(
        0, .1476, .4211, .6732, .8529, .9592, 1.0102,
        1.0272, 1.0268, 1.0198, 1.0121, 1.006, 1
      );
    }
  }
}
```

**连续速度。** CSS 反向时可以从当前值过渡，并在满足条件时缩短返回时间，但不保证速度连续。需要保留甩动初速度的拖拽场景，可按下式求同一组弹簧参数的任意时刻状态。输入位置用 CSS px，速度用 CSS px/s，`t` 用秒。反向时以旧轨迹此刻的 `x`、`v` 作为新轨迹的初始值，替换目标并将局部时间清零。[CSS Transitions 中断与反向](https://www.w3.org/TR/css-transitions-1/#reversing)

```js
function sample(x0, v0, goal, t) {
  const w = Math.sqrt(448)
  const a = x0 - goal
  const b = (v0 + 24 * a) / w
  const c = Math.cos(w * t)
  const s = Math.sin(w * t)
  const e = Math.exp(-24 * t)
  const offset = a * c + b * s
  return {
    x: goal + e * offset,
    v: e * (w * (b * c - a * s) - 24 * offset)
  }
}
```

按 [requestAnimationFrame 时间戳](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) 计算经过时间，避免在高刷新率屏幕上加速。位置误差低于 0.1 px 且速度低于 3 px/s 时可停止并精确落点。硬边界处限制位置并清除向外的速度。组件移除、页面转入后台或用户启用减弱动态时，停止本组件的循环并落实最终状态。普通按钮和开关无需引入物理引擎。

## 打断、反向与取消

以「消息提醒」开关为例，区分已提交的值、当前绘制位置和本次手势的临时值。一次有效激活最多提交一次，动画回调只收尾。下表用 18 px 的滑程解释一次临时反悔。

| 时刻 | 输入 | 业务值与可访问状态 | 画面 |
| --- | --- | --- | --- |
| 0 ms | 从关闭状态激活一次 | 立即开启，派发一次变更 | 滑块从 0 px 出发 |
| 80 ms | 再次激活 | 立即关闭，再派发一次变更 | 从约 15.35 px 返回。保留速度时可能先短暂减速再折返 |
| 旧动画预计结束时 | 无 | 仍为关闭，不重复通知 | 旧回调不再写入开启状态 |
| 返回完成 | 无 | 仍为关闭 | 停在 0 px，焦点仍在原控件 |

- **事件。** 语义状态、表单值、焦点和必要通知都在有效操作时更新。若需要等待服务端确认，显式区分保存中、已保存和失败。只让最新请求的结果回写当前选择，失败时提供可读原因及重试入口。
- **重入。** 同一对象的同一属性同时交给一个动画控制。新动作替换旧动作，保留当前可见位置。为异步收尾分配操作序号，旧序号不得关闭刚重新打开的浮层。
- **清理。** 零时长、元素被移除或过渡取消时，[`transitionend` 可能不触发](https://developer.mozilla.org/en-US/docs/Web/API/Element/transitionend_event)。若使用 Web Animations API，处理 [`cancel()` 使 `finished` 以 AbortError 拒绝](https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel) 的情况。只忽略预期的取消，保留其他异常。断开连接时清除指针捕获、监听器、定时器和逐帧回调。
- **性能。** 移动用 `transform`，淡入淡出用 `opacity`。避免逐帧改变布局属性或反复测量、写入、再测量。颜色过渡可能触发重绘，只给必要区域指定属性。用性能面板确认，不在所有组件常驻 `will-change`。[web.dev 动画性能指南](https://web.dev/articles/animations-guide)

## 手势、键盘和读屏

| 输入 | 实现与验收 | 参考 |
| --- | --- | --- |
| 点按 | 优先用原生交互元素的 `click` 完成激活。按下仅预览，移出后松开或被系统取消时撤销预览。不要把 `pointerup` 和后续 `click` 都绑定成提交 | [WCAG 2.5.2 指针取消，A](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) |
| 触控热区 | 高频操作建议至少 44 × 44 CSS px。视觉图标可小，扩大关联标签或可点击容器，避免相邻目标重叠。AA 的最低要求为 24 × 24 CSS px，另有间距等例外 | [2.5.8 最小目标，AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) 与 [2.5.5 增强目标，AAA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) |
| 横向拖动 | 确认方向后跟踪同一个 `pointerId`，必要时捕获指针。预先设 `touch-action: pan-y pinch-zoom` 保留页面纵向滚动和双指缩放，检查祖先的限制。收到 `pointercancel` 或意外丢失捕获时清理未提交的预览。正常松手后丢失捕获不再回滚 | [Pointer Events](https://www.w3.org/TR/pointerevents3/) 与 [touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action) |
| 无拖动路径 | 滑杆可点按轨道或直接输入值，排序可提供上移和下移。仅提供键盘快捷键仍缺少单指替代路径 | [2.5.7 拖动操作，AA](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) |
| 键盘 | 按钮支持空格和回车，开关支持空格，回车可选。滑杆支持方向键与 Home、End。原生控件已有的按键处理不再重复实现 | [按钮](https://www.w3.org/WAI/ARIA/apg/patterns/button/)、[开关](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) 和 [滑杆](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) 的 APG 模式 |
| 焦点 | 焦点环即时出现，保持到失焦。检查圆角裁切、阴影、浮层和粘性导航遮挡。建议用 2 px 外描边、2 px 偏移，并保证完整可见 | [2.4.7 焦点可见，AA](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) 与 [2.4.11 焦点未被完全遮挡，AA](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) |
| 模态弹窗 | 打开即移入焦点，Tab 和 Shift+Tab 只在弹窗内循环，Esc 关闭，关闭后通常回到触发者。触发者已移除时移到合理的后续目标 | [APG 模态弹窗](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) |
| 辅助技术 | 开关保持同一个名称「消息提醒」，通过原生选中状态或 `role="switch"` 与 `aria-checked` 表达开关。纯装饰图标从可访问树隐藏。普通异步成功提示使用预先存在的 `role="status"` 区域，更新一次，避免抢焦点或重复播报 | [APG 开关](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) 与 [4.1.3 状态消息，AA](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) |

Web Components 的宿主和内部交互元素应形成一个清晰的操作目标。检查实际可访问树，避免宿主与内部按钮各占一次 Tab。检查插槽文字是否提供名称，别假定跨 Shadow DOM 边界的 ID 引用一定有效。聚焦时一并检查 `document.activeElement` 和内部 `shadowRoot.activeElement`（开放模式）。

## 浅色、深色与减弱动态

1. **首帧就用正确主题。** 应用可在样式前声明 `<meta name="color-scheme" content="light dark">`。优先采用用户显式选择，其次跟随系统，最后使用浅色。若保存选择，尽量在首次绘制前恢复，存储不可用时仍允许本次切换。将浏览器原生表单、滚动条使用的 [color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme) 与当前主题对齐。组件只消费所在范围的色彩值，避免导入一个控件就重写整页主题。
2. **只在合适的时机跟随系统。** 「跟随系统」模式使用 [prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme)。若脚本需要同步主题图标或状态，监听 [MediaQueryList 的 change](https://developer.mozilla.org/en-US/docs/Web/API/MediaQueryList/change_event)。手动选择后，系统改变不覆盖用户偏好。恢复跟随时立即重新取值。
3. **保护阅读中的文字。** 深字浅底变为浅字深底时，若前景和背景都连续插值，两者亮度必有相等的一刻，文字会消失。建议成对同步替换正文和承载它的底色，把约 200 ms 的过渡留给留白处、装饰面和主题图标。避免整页截图叠化、全局 `transition: all` 和大面积明暗闪动。检查弹窗、代码示例、选中态、占位提示、焦点环及半透明叠层合成后的颜色。
4. **取样验读。** 在 0%、25%、50%、75%、100% 截帧，再逐帧查看反转处。普通文字至少 4.5∶1，大字号文字至少 3∶1。辨识操作和状态必需的非文本线索与相邻颜色至少 3∶1。按 [1.4.3 文字对比度，AA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) 和 [1.4.11 非文字对比度，AA](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) 的适用范围检查。强制颜色下阴影可能失效，改用系统色描边和形状区分状态。[forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors)
5. **尊重减弱动态。** 开启 [prefers-reduced-motion: reduce](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) 后，移除非必要位移、缩放、视差、惯性、旋转和自动平滑滚动。进行中的脚本动画一并停下并落到最新状态。加载中保留静态文字或进度，焦点、提示和键盘行为不变。组件在自己的 Shadow DOM 内响应偏好，避免全局重置影响宿主页面。[2.3.3 交互动效，AAA](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
6. **静止也是一种状态。** 装饰效果默认不循环。自动开始、持续超过 5 秒且和其他内容并列的非必要移动信息，需要可暂停、停止或隐藏。自动更新信息另有要求，没有 5 秒宽限。避免主动闪烁。[2.2.2 暂停、停止、隐藏，A](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) 与 [2.3.1 闪光，A](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)

## 回归测试矩阵

对已经提供的组件运行适用项。至少覆盖浅色和深色分别搭配普通动态与减弱动态，共四组。建议先在 Chromium、WebKit、Firefox 做交互测试，再用真实触屏和读屏软件复核手势、焦点与播报。动画中断测试要保留动态，避免仅用禁用动画的截图测试。以下是待执行用例。

| 编号 | 操作 | 通过条件 |
| --- | --- | --- |
| M01 | 鼠标按住按钮，移到外面松开，再按一次并正常松开 | 第一次提交 0 次，第二次 1 次。两次均复位，邻近控件坐标不变 |
| M02 | 从关开始，在 0、80、160 ms 依次激活开关 | 三次业务值依次为开、关、开，变更事件共 3 次。中间无瞬移，最终开启，无旧回调覆盖 |
| M03 | 交互一半切换系统减弱动态，重新加载后再点 | 进行中的装饰停止，最终状态正确。再点无需等待过渡结束，事件数相同 |
| M04 | 在可横拖控件上纵向滑页、双指缩放、横拖后模拟取消，再点按轨道 | 页面可滚动和缩放。取消不提交，下一次点击只提交一次 |
| M05 | 仅用键盘逐项操作，开关按空格，按钮分别按回车与空格，遇弹窗时循环再退出 | 每次激活恰好一次，焦点清楚且顺序合理。弹窗关闭后焦点可继续操作 |
| M06 | 从系统深色冷启动，手动切浅色，改变系统设置后刷新，再恢复跟随 | 首帧无突兀白闪，显式偏好保持。恢复跟随后与系统一致。存储被拒绝时页面仍可用 |
| M07 | 慢放主题切换，期间反向，检查焦点、表单控件和浮层 | 正文持续可读，无混用旧主题的控件。图标、原生控件、页面主题与最后选择一致 |
| M08 | 启用强制颜色、放大到 200%，用键盘遍历控件 | 无阴影仍看得到边界、焦点和选中状态，标签不被裁切，目标不重叠 |
| M09 | 用 VoiceOver 或其他读屏软件操作开关与异步按钮，模拟请求失败 | 名称稳定，读出状态变化与可理解的错误。提示不抢焦点，失败后可以重试 |
| M10 | 动画中移除并重新插入组件，连续操作 20 次，再切到后台返回 | 无重复监听、遗留计时器、空转帧循环、未处理的拒绝或阻塞点击的透明层 |
| M11 | 性能面板录制快速切换和拖动，对比 60 Hz 与高刷新率设备 | 动画时长以经过时间为准。控件移动时没有持续整页布局或无关区域大面积重绘 |
| M12 | 设置禁用状态后用鼠标、触控和键盘尝试操作，恢复可用后再激活 | 禁用时无提交、无可操作的按压暗示。恢复后一次输入只产生一次有效操作 |

记录每次结果时保留版本、日期、环境、输入方式、主题、动态偏好、用例编号、实际结果与证据。无法覆盖的设备记为「未测」。新增动效时补齐触发条件、目标位置、完整行程、打断行为、减弱动态与至少一条反例。修改公共参数时复测所有使用它的组件和官网示例。
