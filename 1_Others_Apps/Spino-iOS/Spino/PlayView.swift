import SwiftUI

struct PlayView: View {
    let onOpen: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(Brand.tabTitles.play)
                .font(.system(size: Brand.titleSize, weight: .bold))
                .foregroundStyle(Brand.text)
                .padding(.top, 14)
                .padding(.bottom, 16)

            VStack(spacing: 0) {
                Wordmark(size: Brand.cardMarkSize)

                Text(Brand.headline)
                    .font(.system(size: 19, weight: .bold))
                    .foregroundStyle(Brand.text)
                    .padding(.top, 6)

                Text(Brand.tagline)
                    .font(.system(size: 13))
                    .foregroundStyle(Brand.textSecondary)
                    .multilineTextAlignment(.center)
                    .lineSpacing(3)
                    .padding(.top, 8)
                    .padding(.bottom, 22)

                Button(action: onOpen) {
                    Text(Brand.ctaLabel)
                        .font(.system(size: 16.5, weight: .bold))
                        .foregroundStyle(.white)
                        .frame(maxWidth: .infinity, minHeight: 52)
                        .background(Brand.accent, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                }
                .buttonStyle(PressableButtonStyle())
            }
            .padding(.horizontal, 22)
            .padding(.vertical, 26)
            .background(Brand.card, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .strokeBorder(Brand.hairline, lineWidth: 1)
            )

            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 20)
    }
}

#Preview {
    PlayView(onOpen: {})
}
