import SwiftUI
import QuartzCore

/// iOS 15+. Add this view and GrowSpring.swift to the same target.
struct GrowSpringDemo: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ScaledMetric(relativeTo: .body) private var diameter: CGFloat = 20
    @State private var path = GrowSpring(from: 0, to: 0)
    @State private var started: CFTimeInterval?

    var body: some View {
        Button(action: reverse) {
            VStack(spacing: 8) {
                TimelineView(.animation(paused: started == nil || reduceMotion)) { _ in
                    marker(at: CACurrentMediaTime())
                }
                .accessibilityHidden(true)
                Text(path.target == 0 ? "移向终点" : "返回起点")
            }
            .frame(minHeight: 44)
        }
        .buttonStyle(.bordered)
        .accessibilityHint("再次轻点可以在移动中改向")
    }

    private func reverse() {
        let now = CACurrentMediaTime()
        let goal = path.target == 0 ? 1.0 : 0.0
        if reduceMotion {
            path = GrowSpring(from: goal, to: goal)
            started = nil
        } else {
            if let started {
                path = path.retarget(max(0, now - started) * 1000, to: goal)
            } else {
                path = GrowSpring(from: path.target, to: goal)
            }
            started = now
        }
    }

    private func marker(at now: CFTimeInterval) -> some View {
        let origin = started
        let sample = path.at(max(0, now - (origin ?? now)) * 1000)
        let atRest = abs(sample.value - path.target) < 0.001 && abs(sample.velocity) < 0.01
        let done = reduceMotion || origin == nil || atRest
        let position = done ? path.target : sample.value

        return Capsule()
            .fill(.quaternary)
            .frame(width: diameter * 4, height: diameter * 1.5)
            .overlay {
                Circle()
                    .fill(.tint)
                    .frame(width: diameter, height: diameter)
                    .offset(x: CGFloat(position - 0.5) * diameter * 2.5)
            }
            .transaction { transaction in
                transaction.animation = nil
                transaction.disablesAnimations = true
            }
            .task(id: done ? origin : nil) {
                // Stop scheduling frames without stopping a newer movement.
                if done, origin != nil, origin == started { started = nil }
            }
    }
}
