# 在 Android 中计算弹簧轨迹

将 [GrowSpring.kt](./GrowSpring.kt) 放入项目的 Kotlin 源码目录。它只使用 Kotlin 标准库，按传入的时间返回位置和速度。默认参数与 [Grow Motion 的 spring](../../motion/src/physics.js) 一致。

```kotlin
import grow.ui.GrowSpring

val forward = GrowSpring(from = 0.0, to = 18.0)
val handoff = forward.at(80.0)
val back = forward.retarget(80.0, to = 0.0)
check(back.at(0.0) == handoff)
val after = back.at(40.0)
```

`at` 和 `retarget` 接收从当前轨迹起点经过的毫秒数。`Sample.value` 是位置，`Sample.velocity` 是每秒位移。若以 dp 作为位置单位，速度就是 dp/s。

上例在 80 ms 时改向，位置为 15.3526，速度为 +126.7133。新轨迹从零毫秒开始，保留改向瞬间的位置、速度和弹簧参数。改向后 4 ms，圆点仍沿原方向移动，到 40 ms 时已折返，位置为 10.6043，速度为 −222.0929。

输入须为有限数。质量和刚度必须为正，阻尼和经过时间不得为负。无效参数会触发 `IllegalArgumentException`。绘制时使用单调时钟，在每次改向后重置计时起点。帧调度、停止条件和系统减少动效偏好由应用处理。

## 本地验证

安装 Node.js、JDK 和 Kotlin/JVM 命令行编译器后，在仓库根目录运行。可用 `JAVA_HOME` 指定 JDK 目录、`KOTLINC` 指定编译器路径。

```sh
node scripts/check-kotlin-spring.mjs
```

该脚本与 [Swift 示例](../ios/README.md) 共用采样时刻和参数，覆盖临界、近临界、过阻尼、无阻尼和非零初速度等情况。每组在 80 ms 改向，逐点与 JavaScript 的位置和速度比较，容差为 `1e-9 × max(1, |参考值|)`。检查在 JVM 上运行，无需 Android SDK 或模拟器，不验证设备渲染。
