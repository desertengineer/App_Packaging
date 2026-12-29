import SwiftUI

struct RootView: View {
    @Environment(\.openURL) private var openURL

    var body: some View {
        ZStack {
            Brand.bg.ignoresSafeArea()
            switch Brand.variant {
            case .cockpit:
                CockpitScreen(onOpen: open)
            case .versus:
                VersusScreen(onOpen: open)
            case .pulse:
                PulseScreen(onOpen: open)
            case .grid:
                GridScreen(onOpen: open)
            case .meadow:
                MeadowScreen(onOpen: open)
            case .sweep:
                SweepScreen(onOpen: open)
            case .skyline:
                SkylineScreen(onOpen: open)
            case .coil:
                CoilScreen(onOpen: open)
            }
        }
        .preferredColorScheme(Brand.dark ? .dark : .light)
    }

    private func open() {
        openURL(Brand.gameURL)
    }
}
