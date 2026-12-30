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

    static let name = "Roshambo"
    static let mark = "ROSHAMBO"
    static let tag = "ROCK PAPER SCISSORS"
    static let game = "Rock Paper Scissors"
    static let headline = "Elini Göster"
    static let tagline = "Taş, kağıt, makas — tek dokunuşla düello."
    static let tips: [String] = ["Taş, kağıt ya da makas seç", "Rakibin hamlesini yen", "Seriyi bozmadan skoru yükselt"]
    static let ctaLabel = "DÜELLOYU BAŞLAT"
    static let altCtaLabel = "Hemen oyna"
    static let footer = "Roshambo · 2026"
    static let gameURL = URL(string: "https://cdnl12.lfavorapps.com/76p2sd")!
    static let variant: Variant = .versus
    static let dark = false

    static let bg = Color(hex: "#FFF6E9")
    static let surface = Color(hex: "#FFFFFF")
    static let accent = Color(hex: "#FF6B35")
    static let accent2 = Color(hex: "#1F2A44")
    static let text = Color(hex: "#1F2A44")
    static let muted = Color(hex: "#7A8299")
    static let hairline = Color(hex: "#F0E2CC")
    static let onAccent = Color(hex: "#FFFFFF")
}
