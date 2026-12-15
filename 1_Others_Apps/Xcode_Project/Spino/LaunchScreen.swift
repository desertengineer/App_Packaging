import SwiftUI

/// Sits between the entry button and the hand-off to the browser.
///
/// The tap used to leave the app instantly, which read as a dead button on the
/// hardware this ships to: iOS takes a visible beat to bring Safari up. This
/// fills that beat with the brand inside two counter-rotating arcs, the app name
/// and a dot pulse, then RootView fades it out.
struct LaunchScreen: View {
    @State private var spin = false
    @State private var counter = false
    @State private var breathe = false
    @State private var dots = false

    private let stage: CGFloat = 168

    var body: some View {
        ZStack {
            Brand.background.ignoresSafeArea()

            Circle()
                .fill(Brand.accentTint)
                .frame(width: 280, height: 280)
                .blur(radius: 46)
                .opacity(breathe ? 0.95 : 0.40)
                .animation(.easeInOut(duration: 1.1).repeatForever(autoreverses: true), value: breathe)

            VStack(spacing: 0) {
                ZStack {
                    arc(inset: 0, opacity: 1)
                        .rotationEffect(.degrees(spin ? 360 : 0))
                        .animation(.linear(duration: 1.5).repeatForever(autoreverses: false), value: spin)

                    arc(inset: 18, opacity: 0.40)
                        .rotationEffect(.degrees(counter ? -360 : 0))
                        .animation(.linear(duration: 2.4).repeatForever(autoreverses: false), value: counter)

                    Wordmark(size: 44)
                        .scaleEffect(breathe ? 1.045 : 0.965)
                        .animation(.easeInOut(duration: 1.1).repeatForever(autoreverses: true), value: breathe)
                }
                .frame(width: stage, height: stage)

                Text(Brand.name)
                    .font(.system(size: 13, weight: .bold))
                    .kerning(1.8)
                    .textCase(.uppercase)
                    .foregroundStyle(Brand.textSecondary)
                    .padding(.top, 26)

                HStack(spacing: 8) {
                    ForEach(0..<3, id: \.self) { index in
                        Circle()
                            .fill(Brand.accent)
                            .frame(width: 7, height: 7)
                            .scaleEffect(dots ? 1.16 : 0.72)
                            .opacity(dots ? 1 : 0.22)
                            .animation(
                                .easeInOut(duration: 0.38)
                                    .repeatForever(autoreverses: true)
                                    .delay(Double(index) * 0.14),
                                value: dots
                            )
                    }
                }
                .frame(height: 8)
                .padding(.top, 18)

                Text("Yükleniyor")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Brand.textSecondary)
                    .opacity(0.75)
                    .padding(.top, 14)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(Brand.name) — Yükleniyor")
        .onAppear {
            spin = true
            counter = true
            breathe = true
            dots = true
        }
    }

    /// A quarter-circle in the accent: the visible arc is what reads as motion
    /// once the rotation starts, so the rest of the ring is left clear.
    private func arc(inset: CGFloat, opacity: Double) -> some View {
        Circle()
            .inset(by: inset)
            .trim(from: 0, to: 0.26)
            .stroke(Brand.accent, style: StrokeStyle(lineWidth: 3, lineCap: .round))
            .opacity(opacity)
    }
}

#Preview {
    LaunchScreen()
}
