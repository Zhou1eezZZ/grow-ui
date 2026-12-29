# 在 SwiftUI 中使用 grow-ui 的节奏

这几个示例可以独立使用，不需要 WebView、网络或第三方 Swift 包。它们提供原生视图与数值计算，官网组件页下载的 Swift 文件则使用 WKWebView 加载网页控件。

## 消息开关

将 [GrowSwitch.swift](./GrowSwitch.swift) 与构建生成的 `dist/native/GrowTokens.swift` 加入同一个应用目标，在页面中放入 `GrowSwitchDemo()`。如果父视图已经维护布尔状态，可直接传给 `GrowSwitch(isOn: $enabled)`。这个开关只更新本地状态，不申请通知权限。

## 弹簧改向

将 [GrowSpring.swift](./GrowSpring.swift) 与 [GrowSpringDemo.swift](./GrowSpringDemo.swift) 加入同一个 iOS 15 或更高版本的应用目标，在视图中放入 `GrowSpringDemo()`。点击按钮让圆点向另一端移动，移动中再次点击观察它如何减速、折返。开启系统的「减少动态效果」后，圆点会直接到达目标。

只需计算位置与速度时，复制 `GrowSpring.swift` 即可。它使用 Foundation，默认参数与 [grow-motion 的 spring](../../motion/src/physics.js) 一致。

```swift
let forward = GrowSpring(from: 0, to: 18)
let handoff = forward.at(80)
let back = forward.retarget(80, to: 0)
assert(back.at(0) == handoff)
let after = back.at(40)
```

`at` 和 `retarget` 的时间单位是毫秒，起算点是当前轨迹的开始时刻。速度使用每秒的位移量。若以 pt 作为位移单位，`velocity` 就是 pt/s。`retarget` 返回一条从零毫秒开始的新轨迹，保留旧轨迹在改向时刻的位置、带符号速度及弹簧参数。

| 时刻 | 位置（pt） | 速度（pt/s） |
| --- | ---: | ---: |
| 从 0 移向 18，经过 80 ms | 15.3526 | +126.7133 |
| 改向 0 的瞬间 | 15.3526 | +126.7133 |
| 改向后 4 ms | 15.6946 | +46.6046 |
| 改向后 40 ms | 10.6043 | −222.0929 |

目标改变时，圆点仍在往原方向走。新的弹簧力会先让它减速，随后才会反向。示例使用单调时钟和 `TimelineView` 采样。每一帧都从当前轨迹起点计算，停稳后暂停调度。若使用自定义的 `GrowTokens.swift`，可在构造时传入 `stiffness: GrowTokens.springStiffness`、`damping: GrowTokens.springDamping` 与 `mass: GrowTokens.springMass`。

所有输入都应为有限数，经过时间和阻尼不得为负，质量与刚度必须为正。模型使用 `precondition` 检查参数，接收外部配置时请先校验。示例仅涵盖一维弹簧，不含手势追踪、惯性滚动与其他动画类型。

## 验证

在仓库根目录运行。第一条命令需要 Node 和 Swift 6 编译器，可用 `SWIFTC` 指定编译器路径。第二条还需要安装了 iOS SDK 的 Xcode。

```sh
node scripts/check-swift-spring.mjs
GROW_IOS=1 node scripts/check-swift-spring.mjs
```

脚本把 Swift 模型编译成本机命令行程序，逐点比对 JavaScript 的位置和速度，覆盖默认、临界、近临界、过阻尼、无阻尼、非零初速度及 80 ms 改向。容差为 `1e-9 × max(1, |参考值|)`。设置 `GROW_IOS=1` 还会检查 SwiftUI 弹簧示例的 iOS 类型兼容性。这些检查不包含真机触感、实际刷新率和 VoiceOver 朗读效果。
