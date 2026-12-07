import SwiftUI

// Build with the iOS 26 SDK or newer. This is a reference adapter, not an Apple reimplementation.
public struct GlassSurface<Content: View>: View {
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    private let content: Content
    private let clear: Bool
    public init(clear: Bool = false, @ViewBuilder content: () -> Content) {
        self.clear = clear; self.content = content()
    }
    public var body: some View {
        if reduceTransparency {
            content.padding(12).background(Color(uiColor: .secondarySystemBackground), in: Capsule())
        } else if #available(iOS 26.0, *) {
            content.padding(12).glassEffect(clear ? .clear : .regular, in: Capsule())
        } else {
            content.padding(12).background(.regularMaterial, in: Capsule())
        }
    }
}

// Native group: stable identities let SwiftUI morph actual glass material during transitions.
@available(iOS 26.0, *)
public struct NativeGlassMorphExample: View {
    @Namespace private var glassNamespace
    @State private var expanded = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    public init() {}
    public var body: some View {
        if reduceTransparency { Button(expanded ? "Close" : "Open") { expanded.toggle() }.buttonStyle(.borderedProminent) }
        else {
            GlassEffectContainer(spacing: 24) {
                HStack(spacing: 12) {
                    Button { withAnimation(reduceMotion ? nil : .spring(response: 0.38, dampingFraction: 0.82)) { expanded.toggle() } } label: {
                        Image(systemName: expanded ? "xmark" : "plus").frame(width: 44, height: 44)
                    }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: Capsule()).glassEffectID("trigger", in: glassNamespace)
                    if expanded {
                        Text("Quick capture").padding(.horizontal, 16).frame(height: 44)
                            .glassEffect(.regular, in: Capsule()).glassEffectID("capture", in: glassNamespace)
                    }
                }
            }
        }
    }
}

/// Native system button style on iOS 26; standard bordered fallback otherwise.
public struct LiquidGlassButton<Label: View>: View {
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    private let action: () -> Void
    private let label: Label
    public init(action: @escaping () -> Void, @ViewBuilder label: () -> Label) {
        self.action = action; self.label = label()
    }
    public var body: some View {
        if #available(iOS 26.0, *), !reduceTransparency {
            Button(action: action) { label }.buttonStyle(.glass)
        } else { Button(action: action) { label }.buttonStyle(.borderedProminent) }
    }
}

// Native keyframe example: independent geometry and foreground tracks. Not a port of the JS timeline.
// Compile with iOS 26 SDK. The system owns actual refraction, highlight and glass morphing.
@available(iOS 26.0, *)
public struct NativeGlassKeyframeExample: View {
    private struct Values {
        var width: CGFloat = 120
        var height: CGFloat = 52
        var offsetY: CGFloat = 0
        var opacity: Double = 1
    }
    @State private var trigger = 0
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Namespace private var identity
    public init() {}
    public var body: some View {
        VStack(spacing: 20) {
            if reduceMotion || reduceTransparency {
                Button("Quick capture") { trigger += 1 }.buttonStyle(.borderedProminent)
            } else {
                GlassEffectContainer(spacing: 16) {
                    Button { trigger += 1 } label: {
                        Text("Quick capture")
                    }
                    .buttonStyle(.plain)
                    .keyframeAnimator(initialValue: Values(), trigger: trigger) { content, value in
                        content.opacity(value.opacity)
                            .frame(width: value.width, height: value.height)
                            .glassEffect(.regular.interactive(), in: Capsule())
                            .glassEffectID("capture", in: identity)
                            .offset(y: value.offsetY)
                    } keyframes: { _ in
                        KeyframeTrack(\.width) {
                            CubicKeyframe(112, duration: 0.08)
                            SpringKeyframe(220, duration: 0.30, spring: .smooth)
                            CubicKeyframe(120, duration: 0.24)
                        }
                        KeyframeTrack(\.height) {
                            CubicKeyframe(48, duration: 0.08)
                            SpringKeyframe(68, duration: 0.30, spring: .smooth)
                            CubicKeyframe(52, duration: 0.24)
                        }
                        KeyframeTrack(\.offsetY) {
                            LinearKeyframe(2, duration: 0.08)
                            SpringKeyframe(-4, duration: 0.30, spring: .smooth)
                            CubicKeyframe(0, duration: 0.24)
                        }
                        KeyframeTrack(\.opacity) {
                            LinearKeyframe(0.8, duration: 0.08)
                            CubicKeyframe(1, duration: 0.30)
                            LinearKeyframe(1, duration: 0.24)
                        }
                    }
                }
            }
        }
    }
}

/// Native scroll edge appearance; apply to the scroll view hierarchy, not the toolbar itself.
public enum GlassScrollEdgeStyle { case automatic, soft, hard, none }
public extension View {
    @ViewBuilder func glassScrollEdge(_ style: GlassScrollEdgeStyle = .automatic, for edges: Edge.Set = .vertical) -> some View {
        if #available(iOS 26.0, *) {
            switch style {
            case .automatic: self.scrollEdgeEffectStyle(.automatic, for: edges)
            case .soft: self.scrollEdgeEffectStyle(.soft, for: edges)
            case .hard: self.scrollEdgeEffectStyle(.hard, for: edges)
            case .none: self.scrollEdgeEffectHidden(true, for: edges)
            }
        } else { self }
    }
}

/// Native color material; caller may animate tint as part of its morph/keyframe state.
/// Apple owns its optical treatment; custom JS/OKLab gradient and blur controls are not exposed.
public struct NativeTintedGlassButton<Label: View>: View {
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    private let tint: Color
    private let prominent: Bool
    private let action: () -> Void
    private let label: Label
    public init(tint: Color, prominent: Bool = true, action: @escaping () -> Void, @ViewBuilder label: () -> Label) {
        self.tint = tint; self.prominent = prominent; self.action = action; self.label = label()
    }
    public var body: some View {
        if #available(iOS 26.0, *), !reduceTransparency {
            if prominent { Button(action: action) { label }.buttonStyle(.glassProminent).tint(tint) }
            else { Button(action: action) { label }.buttonStyle(.glass).tint(tint) }
        } else {
            Button(action: action) { label }.buttonStyle(.borderedProminent).tint(tint)
        }
    }
}
