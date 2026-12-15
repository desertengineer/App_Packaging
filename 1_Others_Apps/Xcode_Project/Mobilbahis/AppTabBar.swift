import SwiftUI

struct AppTabBar: View {
    @Binding var selection: RootView.Tab

    private struct Item {
        let tab: RootView.Tab
        let title: String
        let symbol: String
        let activeSymbol: String
    }

    private var items: [Item] {
        [
            Item(tab: .home, title: Brand.tabTitles.home, symbol: "house", activeSymbol: "house.fill"),
            Item(tab: .notifications, title: Brand.tabTitles.notifications, symbol: "bell", activeSymbol: "bell.fill"),
            Item(tab: .social, title: Brand.tabTitles.social, symbol: "square.grid.2x2", activeSymbol: "square.grid.2x2.fill"),
            Item(tab: .play, title: Brand.tabTitles.play, symbol: "gamecontroller", activeSymbol: "gamecontroller.fill"),
        ]
    }

    var body: some View {
        VStack(spacing: 0) {
            Rectangle()
                .fill(Brand.hairline)
                .frame(height: 0.5)

            HStack(spacing: 0) {
                ForEach(items, id: \\.tab) { item in
                    let selected = item.tab == selection

                    Button {
                        selection = item.tab
                    } label: {
                        VStack(spacing: 4) {
                            Image(systemName: selected ? item.activeSymbol : item.symbol)
                                .font(.system(size: 19, weight: .regular))
                                .foregroundStyle(selected ? Brand.accent : Brand.textSecondary)
                                .frame(width: 54, height: 30)
                                .background(
                                    RoundedRectangle(cornerRadius: 9, style: .continuous)
                                        .fill(selected ? Brand.accentTint : Color.clear)
                                )

                            Text(item.title)
                                .font(.system(size: 10.5, weight: .semibold))
                                .foregroundStyle(selected ? Brand.accent : Brand.textSecondary)
                                .lineLimit(1)
                                .minimumScaleFactor(0.75)
                        }
                        .frame(maxWidth: .infinity)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(item.title)
                    .accessibilityAddTraits(selected ? AccessibilityTraits.isSelected : [])
                }
            }
            .padding(.top, 8)
            .padding(.bottom, 2)
            .background(Brand.background)
        }
    }
}

#Preview {
    AppTabBar(selection: .constant(.home))
}
