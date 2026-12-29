import SwiftUI

struct CtaButton: View {
    let onOpen: () -> Void
    var radius: CGFloat = 14
    var ink: Color = Brand.onAccent

    var body: some View {
        Button(action: onOpen) {
            Text(Brand.ctaLabel)
                .font(.system(size: 16.5, weight: .heavy))
                .tracking(1.1)
                .foregroundStyle(ink)
                .frame(maxWidth: .infinity)
                .frame(height: 56)
                .background(Brand.accent, in: RoundedRectangle(cornerRadius: radius, style: .continuous))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(Brand.ctaLabel)
    }
}

struct LinkCta: View {
    let onOpen: () -> Void
    var ink: Color = Brand.accent

    var body: some View {
        Button(action: onOpen) {
            Text(Brand.altCtaLabel)
                .font(.system(size: 13.5, weight: .bold))
                .foregroundStyle(ink)
                .padding(.vertical, 9)
                .padding(.horizontal, 12)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(Brand.altCtaLabel)
    }
}

struct TipList: View {
    var dot: Color = Brand.accent
    var ink: Color = Brand.text

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(Array(Brand.tips.enumerated()), id: \.offset) { _, tip in
                HStack(spacing: 10) {
                    Circle()
                        .fill(dot)
                        .frame(width: 7, height: 7)
                    Text(tip)
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(ink)
                        .lineLimit(1)
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct Foot: View {
    var ink: Color = Brand.muted

    var body: some View {
        Text(Brand.footer)
            .font(.system(size: 11.5, weight: .semibold))
            .tracking(0.5)
            .foregroundStyle(ink)
            .frame(maxWidth: .infinity)
            .padding(.top, 6)
    }
}

// 1. Cockpit - dark reticle screen.

struct CockpitScreen: View {
    let onOpen: () -> Void

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                HStack {
                    Text(Brand.mark)
                        .font(.system(size: 15, weight: .heavy))
                        .tracking(3.2)
                        .foregroundStyle(Brand.accent)
                    Spacer()
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .bold))
                        .tracking(1.4)
                        .foregroundStyle(Brand.muted)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .overlay(
                            Capsule().stroke(Brand.hairline, lineWidth: 1)
                        )
                }
                .padding(.horizontal, 26)
                .padding(.top, 8)

                Spacer()

                ZStack {
                    Circle()
                        .stroke(Brand.accent, lineWidth: 2)
                        .frame(width: 150, height: 150)
                    Circle()
                        .stroke(Brand.accent.opacity(0.45), lineWidth: 2)
                        .frame(width: 86, height: 86)
                    Rectangle()
                        .fill(Brand.accent.opacity(0.55))
                        .frame(width: 2, height: 196)
                    Rectangle()
                        .fill(Brand.accent.opacity(0.55))
                        .frame(width: 196, height: 2)
                    Circle()
                        .fill(Brand.accent2)
                        .frame(width: 12, height: 12)
                }
                .frame(width: 196, height: 196)
                .padding(.bottom, 6)

                Text(Brand.headline)
                    .font(.system(size: 30, weight: .heavy))
                    .foregroundStyle(Brand.text)
                Text(Brand.tagline)
                    .font(.system(size: 14))
                    .foregroundStyle(Brand.muted)
                    .multilineTextAlignment(.center)
                    .padding(.top, 8)
                    .padding(.bottom, 20)

                TipList(dot: Brand.accent2, ink: Brand.text)

                VStack(spacing: 4) {
                    CtaButton(onOpen: onOpen, radius: 12)
                    LinkCta(onOpen: onOpen)
                }
                .padding(.top, 18)

                Spacer()
                Foot()
            }
            .padding(.horizontal, 22)
            .padding(.bottom, 10)
        }
    }
}

// 2. Versus - light three-disc duel screen.

struct VersusScreen: View {
    let onOpen: () -> Void

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                VStack(spacing: 0) {
                    HStack(spacing: -14) {
                        Circle()
                            .fill(Brand.accent)
                            .frame(width: 82, height: 82)
                            .overlay(Text("T").font(.system(size: 26, weight: .heavy)).foregroundStyle(Color.white))
                        Circle()
                            .fill(Brand.surface)
                            .frame(width: 88, height: 88)
                            .overlay(Circle().stroke(Brand.hairline, lineWidth: 2))
                            .overlay(Text("K").font(.system(size: 26, weight: .heavy)).foregroundStyle(Brand.text))
                            .zIndex(2)
                        Circle()
                            .fill(Brand.accent2)
                            .frame(width: 82, height: 82)
                            .overlay(Text("M").font(.system(size: 26, weight: .heavy)).foregroundStyle(Color.white))
                    }
                    Text("VS")
                        .font(.system(size: 12, weight: .heavy))
                        .tracking(2)
                        .foregroundStyle(Brand.bg)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 5)
                        .background(Brand.text, in: Capsule())
                        .padding(.top, 16)
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .bold))
                        .tracking(2)
                        .foregroundStyle(Brand.muted)
                        .padding(.top, 14)
                }
                .padding(.top, 44)
                .padding(.bottom, 8)

                Spacer()

                VStack(alignment: .leading, spacing: 0) {
                    Text(Brand.headline)
                        .font(.system(size: 31, weight: .heavy))
                        .foregroundStyle(Brand.text)
                    Text(Brand.tagline)
                        .font(.system(size: 14.5))
                        .foregroundStyle(Brand.muted)
                        .padding(.top, 8)
                    Rectangle()
                        .fill(Brand.hairline)
                        .frame(height: 1)
                        .padding(.top, 20)
                        .padding(.bottom, 12)
                    TipList(dot: Brand.accent, ink: Brand.text)
                }

                VStack(spacing: 4) {
                    CtaButton(onOpen: onOpen, radius: 999, ink: Color.white)
                    LinkCta(onOpen: onOpen, ink: Brand.accent2)
                }
                .padding(.top, 18)

                Spacer()
                Foot()
            }
            .padding(.horizontal, 26)
            .padding(.bottom, 10)
        }
    }
}

// 3. Pulse - light pulsing tap target screen.

struct PulseScreen: View {
    let onOpen: () -> Void
    @State private var beat = false

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                HStack {
                    Text(Brand.mark)
                        .font(.system(size: 15, weight: .heavy))
                        .tracking(2.8)
                        .foregroundStyle(Brand.accent)
                    Spacer()
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .heavy))
                        .tracking(1.8)
                        .foregroundStyle(Brand.accent2)
                }
                .padding(.horizontal, 26)
                .padding(.top, 10)

                Spacer()

                ZStack {
                    Circle()
                        .stroke(Brand.accent, lineWidth: 3)
                        .frame(width: 210, height: 210)
                        .scaleEffect(beat ? 1.32 : 0.62)
                        .opacity(beat ? 0 : 0.55)
                    Circle()
                        .stroke(Brand.accent2, lineWidth: 3)
                        .frame(width: 210, height: 210)
                        .scaleEffect(beat ? 1.32 : 0.62)
                        .opacity(beat ? 0 : 0.55)
                    Circle()
                        .fill(Brand.accent)
                        .frame(width: 98, height: 98)
                        .overlay(
                            Text("TAP")
                                .font(.system(size: 18, weight: .heavy))
                                .tracking(2.4)
                                .foregroundStyle(Color.white)
                        )
                }
                .frame(width: 230, height: 230)
                .onAppear {
                    withAnimation(.easeOut(duration: 1.8).repeatForever(autoreverses: false)) {
                        beat = true
                    }
                }

                Text(Brand.headline)
                    .font(.system(size: 30, weight: .heavy))
                    .foregroundStyle(Brand.text)
                    .padding(.top, 4)
                Text(Brand.tagline)
                    .font(.system(size: 14))
                    .foregroundStyle(Brand.muted)
                    .multilineTextAlignment(.center)
                    .padding(.top, 8)
                    .padding(.bottom, 18)

                HStack(spacing: 8) {
                    ForEach(Array(Brand.tips.enumerated()), id: \.offset) { _, tip in
                        Text(tip)
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(Brand.text)
                            .padding(.horizontal, 11)
                            .padding(.vertical, 6)
                            .background(Brand.surface, in: Capsule())
                            .overlay(Capsule().stroke(Brand.hairline, lineWidth: 1))
                    }
                }
                .padding(.bottom, 20)

                CtaButton(onOpen: onOpen, radius: 999, ink: Color.white)
                LinkCta(onOpen: onOpen)

                Spacer()
                Foot()
            }
            .padding(.horizontal, 22)
            .padding(.bottom, 10)
        }
    }
}

// 4. Grid - dark brick-wall screen.

private let brickColors: [Color] = [Brand.accent, Brand.accent2, Color(hex: "#4DD8C0")]

struct GridScreen: View {
    let onOpen: () -> Void

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                VStack(spacing: 5) {
                    ForEach(0..<4, id: \.self) { row in
                        HStack(spacing: 5) {
                            ForEach(0..<5, id: \.self) { col in
                                RoundedRectangle(cornerRadius: 4)
                                    .fill(brickColors[(row + col) % brickColors.count])
                                    .frame(width: 56, height: 17)
                                    .opacity(1.0 - Double(row) * 0.16)
                            }
                        }
                        .offset(x: row % 2 == 1 ? -22 : 0)
                    }
                }
                .padding(.top, 34)

                Spacer()

                Text(Brand.mark)
                    .font(.system(size: 16, weight: .heavy))
                    .tracking(3)
                    .foregroundStyle(Brand.accent)
                HStack(spacing: 7) {
                    Circle().fill(Brand.accent2).frame(width: 6, height: 6)
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .bold))
                        .tracking(1.6)
                        .foregroundStyle(Brand.muted)
                }
                .padding(.top, 8)
                .padding(.bottom, 18)

                ZStack(alignment: .bottom) {
                    Circle()
                        .fill(Brand.text)
                        .frame(width: 14, height: 14)
                        .offset(y: -68)
                    RoundedRectangle(cornerRadius: 6)
                        .fill(Brand.accent)
                        .frame(width: 150, height: 12)
                }
                .frame(width: 170, height: 86)
                .padding(.bottom, 16)

                Text(Brand.headline)
                    .font(.system(size: 30, weight: .heavy))
                    .foregroundStyle(Brand.text)
                Text(Brand.tagline)
                    .font(.system(size: 14))
                    .foregroundStyle(Brand.muted)
                    .multilineTextAlignment(.center)
                    .padding(.top, 8)
                    .padding(.bottom, 18)

                TipList(dot: Brand.accent, ink: Brand.text)

                VStack(spacing: 4) {
                    CtaButton(onOpen: onOpen, radius: 10, ink: Color(hex: "#071226"))
                    LinkCta(onOpen: onOpen)
                }
                .padding(.top, 14)

                Spacer()
                Foot()
            }
            .padding(.horizontal, 22)
            .padding(.bottom, 10)
        }
    }
}

// 5. Meadow - light card over green ground holes.

struct MeadowScreen: View {
    let onOpen: () -> Void

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()

            GeometryReader { geo in
                let w = geo.size.width
                let hole = min(132, w * 0.34)
                Group {
                    Ellipse()
                        .fill(Brand.accent.opacity(0.14))
                        .frame(width: hole, height: hole * 0.36)
                        .position(x: 18 + hole / 2, y: 64)
                    Ellipse()
                        .fill(Brand.accent.opacity(0.14))
                        .frame(width: hole * 0.8, height: hole * 0.29)
                        .position(x: w - 22 - hole * 0.4, y: 138)
                    Ellipse()
                        .fill(Brand.accent.opacity(0.14))
                        .frame(width: hole, height: hole * 0.36)
                        .position(x: 12 + hole / 2, y: geo.size.height - 120)
                    Ellipse()
                        .fill(Brand.accent.opacity(0.14))
                        .frame(width: hole * 0.85, height: hole * 0.3)
                        .position(x: w - 10 - hole * 0.425, y: geo.size.height - 92)
                }
            }
            .ignoresSafeArea()

            VStack(spacing: 0) {
                Spacer().frame(height: 54)
                VStack(alignment: .leading, spacing: 0) {
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .heavy))
                        .tracking(1.5)
                        .foregroundStyle(Brand.accent)
                        .padding(.horizontal, 11)
                        .padding(.vertical, 5)
                        .background(Brand.bg, in: Capsule())
                    Text(Brand.mark)
                        .font(.system(size: 15, weight: .heavy))
                        .tracking(2.8)
                        .foregroundStyle(Brand.accent)
                        .padding(.top, 16)
                    Text(Brand.headline)
                        .font(.system(size: 30, weight: .heavy))
                        .foregroundStyle(Brand.text)
                        .padding(.top, 8)
                    Text(Brand.tagline)
                        .font(.system(size: 14))
                        .foregroundStyle(Brand.muted)
                        .padding(.top, 8)
                    Rectangle()
                        .fill(Brand.hairline)
                        .frame(height: 1)
                        .padding(.top, 18)
                        .padding(.bottom, 10)
                    TipList(dot: Brand.accent, ink: Brand.text)
                    VStack(spacing: 4) {
                        CtaButton(onOpen: onOpen, radius: 999, ink: Color.white)
                        LinkCta(onOpen: onOpen)
                    }
                    .padding(.top, 18)
                }
                .padding(.horizontal, 22)
                .padding(.vertical, 26)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(
                    RoundedRectangle(cornerRadius: 28, style: .continuous)
                        .fill(Brand.surface)
                        .shadow(color: Color(hex: "#12341F").opacity(0.12), radius: 16, x: 0, y: 6)
                )
                .padding(.horizontal, 22)
                Spacer()
                Foot().padding(.bottom, 10)
            }
        }
    }
}

// 6. Sweep - dark minesweeper tile board.

struct SweepScreen: View {
    let onOpen: () -> Void

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                HStack {
                    Text(Brand.mark)
                        .font(.system(size: 15, weight: .heavy))
                        .tracking(3.2)
                        .foregroundStyle(Brand.accent)
                    Spacer()
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .bold))
                        .tracking(1.4)
                        .foregroundStyle(Brand.muted)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .overlay(
                            Capsule().stroke(Brand.hairline, lineWidth: 1)
                        )
                }
                .padding(.horizontal, 26)
                .padding(.top, 8)

                Spacer()

                VStack(spacing: 10) {
                    ForEach(0..<3, id: \.self) { row in
                        HStack(spacing: 10) {
                            ForEach(0..<3, id: \.self) { col in
                                let mine = row == 1 && col == 1
                                ZStack {
                                    RoundedRectangle(cornerRadius: 9, style: .continuous)
                                        .fill(mine ? Brand.accent : Brand.bg)
                                        .frame(width: 46, height: 46)
                                        .overlay(
                                            RoundedRectangle(cornerRadius: 9, style: .continuous)
                                                .stroke(mine ? Brand.accent : Brand.hairline, lineWidth: 2)
                                        )
                                    if mine {
                                        Circle()
                                            .fill(Color(hex: "#1A1205"))
                                            .frame(width: 18, height: 18)
                                    }
                                }
                            }
                        }
                    }
                }
                .padding(16)
                .background(
                    RoundedRectangle(cornerRadius: 22, style: .continuous)
                        .fill(Brand.surface)
                        .overlay(
                            RoundedRectangle(cornerRadius: 22, style: .continuous)
                                .stroke(Brand.hairline, lineWidth: 2)
                        )
                )
                .padding(.bottom, 14)

                Text(Brand.headline)
                    .font(.system(size: 30, weight: .heavy))
                    .foregroundStyle(Brand.text)
                Text(Brand.tagline)
                    .font(.system(size: 14))
                    .foregroundStyle(Brand.muted)
                    .multilineTextAlignment(.center)
                    .padding(.top, 8)
                    .padding(.bottom, 20)

                TipList(dot: Brand.accent, ink: Brand.text)

                VStack(spacing: 4) {
                    CtaButton(onOpen: onOpen, radius: 12)
                    LinkCta(onOpen: onOpen)
                }
                .padding(.top, 18)

                Spacer()
                Foot()
            }
            .padding(.horizontal, 22)
            .padding(.bottom, 10)
        }
    }
}

// 7. Skyline - dark neon bird between two pipes.

struct SkylineScreen: View {
    let onOpen: () -> Void

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                HStack {
                    Text(Brand.mark)
                        .font(.system(size: 15, weight: .heavy))
                        .tracking(3.0)
                        .foregroundStyle(Brand.accent)
                    Spacer()
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .heavy))
                        .tracking(1.8)
                        .foregroundStyle(Brand.accent2)
                }
                .padding(.horizontal, 26)
                .padding(.top, 10)

                Spacer()

                ZStack {
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .fill(Brand.accent2)
                        .frame(width: 40, height: 150)
                        .offset(x: -130, y: -20)
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .fill(Brand.accent2)
                        .frame(width: 40, height: 150)
                        .offset(x: 130, y: 20)
                    Circle()
                        .fill(Brand.accent)
                        .frame(width: 98, height: 98)
                    Circle()
                        .fill(Brand.accent2)
                        .frame(width: 54, height: 54)
                        .offset(x: 24, y: -8)
                    Circle()
                        .fill(Color.white)
                        .frame(width: 14, height: 14)
                        .offset(x: 18, y: -16)
                    Circle()
                        .fill(Brand.bg)
                        .frame(width: 7, height: 7)
                        .offset(x: 20, y: -16)
                }
                .frame(width: 300, height: 200)
                .padding(.bottom, 16)

                Text(Brand.headline)
                    .font(.system(size: 30, weight: .heavy))
                    .foregroundStyle(Brand.text)
                Text(Brand.tagline)
                    .font(.system(size: 14))
                    .foregroundStyle(Brand.muted)
                    .multilineTextAlignment(.center)
                    .padding(.top, 8)
                    .padding(.bottom, 20)

                TipList(dot: Brand.accent2, ink: Brand.text)

                VStack(spacing: 4) {
                    CtaButton(onOpen: onOpen, radius: 999)
                    LinkCta(onOpen: onOpen, ink: Brand.accent2)
                }
                .padding(.top, 18)

                Spacer()
                Foot()
            }
            .padding(.horizontal, 22)
            .padding(.bottom, 10)
        }
    }
}

// 8. Coil - light snake chain over lime ground.

struct CoilScreen: View {
    let onOpen: () -> Void

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            VStack(alignment: .leading, spacing: 0) {
                HStack(spacing: 8) {
                    Circle()
                        .fill(Brand.accent)
                        .frame(width: 12, height: 12)
                    Text(Brand.mark)
                        .font(.system(size: 15, weight: .heavy))
                        .tracking(3.0)
                        .foregroundStyle(Brand.accent)
                    Spacer()
                    Text(Brand.tag)
                        .font(.system(size: 10.5, weight: .heavy))
                        .tracking(1.8)
                        .foregroundStyle(Brand.accent2)
                }
                .padding(.top, 10)

                Spacer()

                HStack(alignment: .bottom, spacing: 6) {
                    ForEach(0..<5, id: \.self) { step in
                        RoundedRectangle(cornerRadius: 11, style: .continuous)
                            .fill(step == 4 ? Brand.accent2 : Brand.accent)
                            .frame(width: 42, height: 42)
                            .padding(.bottom, step % 2 == 0 ? 0 : 16)
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(.bottom, 30)

                Text(Brand.headline)
                    .font(.system(size: 30, weight: .heavy))
                    .foregroundStyle(Brand.text)
                Text(Brand.tagline)
                    .font(.system(size: 14))
                    .foregroundStyle(Brand.muted)
                    .padding(.top, 8)
                Rectangle()
                    .fill(Brand.hairline)
                    .frame(height: 1)
                    .padding(.top, 18)
                    .padding(.bottom, 10)
                TipList(dot: Brand.accent, ink: Brand.text)

                VStack(spacing: 4) {
                    CtaButton(onOpen: onOpen, radius: 16)
                    LinkCta(onOpen: onOpen, ink: Brand.accent2)
                }
                .padding(.top, 18)

                Spacer()
                Foot()
            }
            .padding(.horizontal, 24)
            .padding(.bottom, 10)
        }
    }
}
