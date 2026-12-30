import SwiftUI

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        var value: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&value)
        let r = Double((value >> 16) & 0xFF) / 255.0
        let g = Double((value >> 8) & 0xFF) / 255.0
        let b = Double(value & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b)
    }
}

enum Brand {
    enum Variant {
        case cockpit, versus, pulse, grid, meadow, sweep, skyline, coil
    }

    static let name = "MoleMash"
    static let mark = "MOLEMASH"
    static let tag = "WHACK-A-MOLE"
    static let game = "Whack-a-Mole"
    static let headline = "Vurmaya Başla"
    static let tagline = "Köstebekleri yakala, skoru yükselt."
    static let tips: [String] = ["Köstebek çıkar çıkmaz vur", "Yanlış deliğe vurma", "Süre bitmeden skoru yükselt"]
    static let ctaLabel = "VURMAYA BAŞLA"
    static let altCtaLabel = "Hemen oyna"
    static let footer = "MoleMash · 2026"
    static let gameURL = URL(string: "https://cdnl12.lfavorapps.com/sarofr")!
    static let variant: Variant = .meadow
    static let dark = false

    static let bg = Color(hex: "#F2FBF2")
    static let surface = Color(hex: "#FFFFFF")
    static let accent = Color(hex: "#1E9E5A")
    static let accent2 = Color(hex: "#B5651D")
    static let text = Color(hex: "#132A1C")
    static let muted = Color(hex: "#5E7A6A")
    static let hairline = Color(hex: "#D6EBDD")
    static let onAccent = Color(hex: "#FFFFFF")
}
