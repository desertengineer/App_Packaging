import SwiftUI

struct HomeView: View {
    let onOpen: () -> Void

    @State private var bob = false

    var body: some View {
        GeometryReader { proxy in
            ZStack {
                tiles(in: proxy.size)

                VStack(spacing: 0) {
                    Spacer(minLength: 0)

                    Wordmark(size: Brand.markSize)
                        .offset(y: bob ? -8 : 0)
                        .animation(.easeInOut(duration: 2).repeatForever(autoreverses: true), value: bob)

                    Text(Brand.headline)
                        .font(.system(size: 25, weight: .bold))
                        .foregroundStyle(Brand.text)
                        .padding(.top, 10)

                    Text(Brand.tagline)
                        .font(.system(size: 13.5))
                        .foregroundStyle(Brand.textSecondary)
                        .multilineTextAlignment(.center)
                        .lineSpacing(3)
                        .padding(.top, 8)
                        .padding(.bottom, 26)
                        .padding(.horizontal, 8)

                    Button(action: onOpen) {
                        Text(Brand.ctaLabel)
                            .font(.system(size: 17, weight: .bold))
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity, minHeight: 54)
                            .background(Brand.accent, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                    }
                    .buttonStyle(PressableButtonStyle())
                    .frame(maxWidth: 340)

                    Button(action: onOpen) {
                        Text("\\(Brand.playNowLabel) \\u{203A}")
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(Brand.accent)
                            .padding(.vertical, 10)
                            .padding(.horizontal, 12)
                    }
                    .padding(.top, 4)

                    Spacer(minLength: 0)
                    Spacer(minLength: 0)

                    Text(Brand.footer)
                        .font(.system(size: 11.5))
                        .foregroundStyle(Brand.textSecondary)
                        .padding(.bottom, 10)
                }
                .padding(.horizontal, 20)
            }
            .onAppear { bob = true }
        }
    }

    /// Decorative brand tiles behind the hero, placed as fractions of the box —
    /// the same coordinates the React Native build uses.
    private func tiles(in size: CGSize) -> some View {
        ZStack {
            ForEach(Brand.tiles) { tile in
                Text(tile.label)
                    .font(.system(size: tile.size * 0.4, weight: .heavy))
                    .kerning(-1)
                    .foregroundStyle(tile.filled ? Brand.accent : Brand.hairline)
                    .frame(width: tile.size, height: tile.size)
                    .background(
                        RoundedRectangle(cornerRadius: tile.size / 5, style: .continuous)
                            .fill(tile.filled ? Brand.accent.opacity(0.14) : Color.clear)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: tile.size / 5, style: .continuous)
                            .strokeBorder(tile.filled ? Color.clear : Brand.hairline, lineWidth: 2)
                    )
                    .rotationEffect(.degrees(tile.rotation))
                    .position(
                        x: size.width / 2 + tile.x * size.width,
                        y: size.height * 0.45 + tile.y * size.width * 0.8
                    )
                    .opacity(tile.filled ? 1 : 0.5)
                    .allowsHitTesting(false)
            }
        }
    }
}

/// Slight scale-down while held, matching the Android press state.
struct PressableButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.985 : 1)
            .opacity(configuration.isPressed ? 0.9 : 1)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

#Preview {
    HomeView(onOpen: {})
}
