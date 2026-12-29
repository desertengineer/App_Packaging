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

    static let name = "AimPoint"
    static let mark = "AIMPOINT"
    static let tag = "AIM TRAINER"
    static let game = "Aim Trainer"
    static let headline = "Hedefi Vur"
    static let tagline = "Nişanını test et, refleksini geliştir."
    static let tips: [String] = ["Nişangahı sürükle", "Hedefleri vur", "Süre dolmadan skoru yükselt"]
    static let ctaLabel = "OYUNA GİR"
    static let altCtaLabel = "Hemen başla"
    static let footer = "AimPoint · 2026"
    static let gameURL = URL(string: "https://cdnl12.lfavorapps.com/b9enck")!
    static let variant: Variant = .cockpit
    static let dark = true

    static let bg = Color(hex: "#0A0E14")
    static let surface = Color(hex: "#141B26")
    static let accent = Color(hex: "#35E0FF")
    static let accent2 = Color(hex: "#FF4D6D")
    static let text = Color(hex: "#F2F7FF")
    static let muted = Color(hex: "#8EA0B8")
    static let hairline = Color(hex: "#223044")
    static let onAccent = Color(hex: "#04121A")
}
