import SwiftUI

struct SocialView: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text(Brand.socialTitle)
                    .font(.system(size: Brand.titleSize, weight: .bold))
                    .foregroundStyle(Brand.text)
                    .padding(.top, 14)
                    .padding(.bottom, 18)

                banner
                    .padding(.bottom, 14)

                ForEach(Brand.social) { link in
                    row(link)
                }
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 28)
        }
        .background(Brand.background)
    }

    private var banner: some View {
        HStack(alignment: .top, spacing: 12) {
            Text("i")
                .font(.system(size: 12.5, weight: .bold))
                .foregroundStyle(Brand.accent)
                .frame(width: 22, height: 22)
                .overlay(Circle().strokeBorder(Brand.accent, lineWidth: 1.5))
                .padding(.top, 1)

            Text(Brand.socialNotice)
                .font(.system(size: 13))
                .foregroundStyle(Brand.accentPressed)
                .lineSpacing(4)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.vertical, 16)
        .padding(.horizontal, 14)
        .background(Brand.accentTint, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .strokeBorder(Brand.hairline, lineWidth: 1)
        )
    }

    @ViewBuilder
    private func row(_ link: SocialLink) -> some View {
        if let url = link.url {
            Link(destination: url) { rowBody(link) }
        } else {
            rowBody(link)
        }
    }

    private func rowBody(_ link: SocialLink) -> some View {
        HStack(spacing: 14) {
            Text(link.monogram)
                .font(.system(size: 17, weight: .heavy))
                .foregroundStyle(.white)
                .frame(width: 52, height: 52)
                .background(link.tint, in: RoundedRectangle(cornerRadius: 14, style: .continuous))

            VStack(alignment: .leading, spacing: 3) {
                Text(link.label)
                    .font(.system(size: 16.5, weight: .semibold))
                    .foregroundStyle(Brand.text)
                Text(link.subtitle)
                    .font(.system(size: 12.5))
                    .foregroundStyle(Brand.textSecondary)
            }

            Spacer(minLength: 8)

            if link.url == nil {
                Text(Brand.comingSoon)
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Brand.textSecondary)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 7)
                    .background(Brand.muted, in: Capsule())
            }
        }
        .padding(.vertical, 10)
        .contentShape(Rectangle())
    }
}

#Preview {
    SocialView()
}
