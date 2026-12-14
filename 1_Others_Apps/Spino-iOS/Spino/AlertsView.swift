import SwiftUI

struct AlertsView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(Brand.tabTitles.notifications)
                .font(.system(size: Brand.titleSize, weight: .bold))
                .foregroundStyle(Brand.text)
                .padding(.horizontal, 20)
                .padding(.top, 14)

            Spacer(minLength: 0)

            VStack(spacing: 10) {
                Text(Brand.alertsTitle)
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundStyle(Brand.text)
                Text(Brand.alertsBody)
                    .font(.system(size: 13))
                    .foregroundStyle(Brand.textSecondary)
                    .multilineTextAlignment(.center)
                    .lineSpacing(3)
                    .frame(maxWidth: 280)
            }
            .frame(maxWidth: .infinity)
            .padding(.bottom, 40)

            Spacer(minLength: 0)
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

#Preview {
    AlertsView()
}
