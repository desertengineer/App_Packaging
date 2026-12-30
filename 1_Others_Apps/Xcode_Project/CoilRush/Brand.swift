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

    static let name = "CoilRush"
    static let mark = "COILRUSH"
    static let tag = "SNAKE"
    static let game = "Snake"
    static let headline = "Ye ve Büyü"
    static let tagline = "Yemleri topla, kendine çarpma."
    static let tips: [String] = ["Sürükle veya oklarla yön ver", "Yemleri topla, yılanı büyüt", "Kendine çarpmadan devam et"]
    static let ctaLabel = "OYUNA GİR"
    static let altCtaLabel = "Hemen oyna"
    static let footer = "CoilRush · 2026"
    static let gameURL = URL(string: "https://cdnl12.lfavorapps.com/jfvaao")!
    static let variant: Variant = .coil
    static let dark = false

    static let bg = Color(hex: "#F3FBEA")
    static let surface = Color(hex: "#FFFFFF")
    static let accent = Color(hex: "#4CAF16")
    static let accent2 = Color(hex: "#E6396F")
    static let text = Color(hex: "#14280D")
    static let muted = Color(hex: "#5E7A55")
    static let hairline = Color(hex: "#D8EBCB")
    static let onAccent = Color(hex: "#FFFFFF")
}
