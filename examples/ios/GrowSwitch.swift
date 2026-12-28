// SwiftUI integration demo. Add GrowTokens.swift to the same target.
// This example only changes local UI state. It requests no notification permissions.
import SwiftUI

private extension Color {
    init(growARGB value: UInt32) {
        func channel(_ shift: Int) -> Double {
            Double((value >> shift) & 0xff) / 255
        }
        self.init(.sRGB, red: channel(16), green: channel(8), blue: channel(0), opacity: channel(24))
    }
}

struct GrowSwitch: View {
    @Binding var isOn: Bool
    @Environment(\.colorScheme) private var scheme
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ScaledMetric(relativeTo: .body) private var labelSize = GrowTokens.typeBody

    private var feedback: Animation? {
        guard !reduceMotion else { return nil }
        return .interpolatingSpring(
            mass: GrowTokens.springMass,
            stiffness: GrowTokens.springStiffness,
            damping: GrowTokens.springDamping
        )
    }

    var body: some View {
        let dark = scheme == .dark
        let active = Color(growARGB: dark ? GrowTokens.darkActive : GrowTokens.lightActive)
        let ink = Color(growARGB: dark ? GrowTokens.darkFg : GrowTokens.lightFg)
        let surface = Color(growARGB: dark ? GrowTokens.darkSurface : GrowTokens.lightSurface)

        Toggle(isOn: $isOn) {
            Label {
                Text("消息提醒")
                    .font(.system(size: labelSize, weight: .medium))
            } icon: {
                Image(systemName: isOn ? "bell.fill" : "bell.slash")
                    .scaleEffect(isOn || reduceMotion ? 1 : 0.9)
                    .animation(feedback, value: isOn)
                    .accessibilityHidden(true)
            }
            .frame(minHeight: GrowTokens.sizeTarget)
        }
        .toggleStyle(.switch)
        .tint(contrast == .increased ? Color.accentColor : active)
        .foregroundStyle(contrast == .increased ? Color.primary : ink)
        .padding(.vertical, GrowTokens.space1)
        .padding(.horizontal, GrowTokens.space3)
        .background(surface, in: RoundedRectangle(cornerRadius: GrowTokens.radiusPanel))
    }
}

struct GrowSwitchDemo: View {
    @State private var enabled = true

    var body: some View {
        VStack(spacing: GrowTokens.space2) {
            GrowSwitch(isOn: $enabled)
            Button("恢复默认") { enabled = true }
                .buttonStyle(.bordered)
                .controlSize(.large)
                .disabled(enabled)
        }
        .padding(GrowTokens.space3)
    }
}
