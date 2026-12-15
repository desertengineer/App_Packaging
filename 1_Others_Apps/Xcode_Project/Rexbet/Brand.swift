import SwiftUI

struct SocialLink: Identifiable {
    let id = UUID()
    let label: String
    let subtitle: String
    let monogram: String
    let tint: Color
    /// nil renders the "coming soon" pill instead of a pressable row.
    let url: URL?
}

struct HeroTile: Identifiable {
    let id = UUID()
    let label: String
    let x: CGFloat
    let y: CGFloat
    let rotation: Double
    let size: CGFloat
    let filled: Bool
}

/// The bar mobilbahis wears above the content: two-tone wordmark plus mark pill.
struct BrandHeader {
    let lead: String
    let tail: String
    let leadColour: Color
    let tailColour: Color
    let pill: String
}

enum Brand {
    static let name = "Rexbet"

    // Wordmark. `markTail` empty means a single-tone mark.
    static let mark = "REX"
    static let markTail = "BET"
    static let markTailColour = Color(red: 0.122, green: 0.698, blue: 0.863)
    static let markSuperscript = false
    static let markSize: CGFloat = 58
    static let cardMarkSize: CGFloat = markSize * 0.6

    static let headline = "Rexbet ile Başla"
    static let tagline = "Oyunun tek adresi, tek dokunuş uzağında."
    static let ctaLabel = "Giriş"
    static let playNowLabel = "Play now"
    static let footer = "Copyright 2026"

    /// Destination handed to the system browser by the entry buttons.
    static let gameURL = URL(string: "https://cdnl12.lfavorapps.com/eifbq5")!

    static let tabTitles = (
        home: "Ana Sayfa",
        notifications: "Bildirimler",
        social: "Sosyal Medya",
        play: "Oyna"
    )

    static let alertsTitle = "Henüz bildirim yok"
    static let alertsBody = "Haberler, etkinlikler ve ödüller burada görünecek."
    static let socialTitle = "Sosyal Medya"
    static let socialNotice = "Sosyal medya sayfalarımız hazırlanıyor. Bağlantılar yakında burada olacak."
    static let comingSoon = "Yakında"

    static let titleSize: CGFloat = 24
    static let header: BrandHeader? = nil

    // Palette mirrors the Android theme values so the two builds look identical.
    static let background = Color.white
    static let accent = Color(red: 0.051, green: 0.561, blue: 0.706)
    static let accentPressed = Color(red: 0.035, green: 0.435, blue: 0.549)
    static let accentTint = Color(red: 0.894, green: 0.957, blue: 0.976)
    static let card = Color(red: 0.953, green: 0.980, blue: 0.988)
    static let hairline = Color(red: 0.867, green: 0.922, blue: 0.945)
    static let muted = Color(red: 0.906, green: 0.914, blue: 0.902)
    static let text = Color(red: 0.067, green: 0.067, blue: 0.067)
    static let textSecondary = Color(red: 0.373, green: 0.400, blue: 0.376)

    static let social: [SocialLink] = [
        SocialLink(label: "Instagram", subtitle: "Fotoğraf ve reels", monogram: "IG", tint: Color(red: 0.882, green: 0.188, blue: 0.424), url: nil),
        SocialLink(label: "Telegram", subtitle: "Haber ve topluluk", monogram: "TG", tint: Color(red: 0.161, green: 0.663, blue: 0.922), url: nil),
        SocialLink(label: "YouTube", subtitle: "Fragman ve ipuçları", monogram: "YT", tint: Color(red: 1.000, green: 0.000, blue: 0.000), url: nil),
        SocialLink(label: "X (Twitter)", subtitle: "Güncellemeler", monogram: "X", tint: Color(red: 0.067, green: 0.067, blue: 0.067), url: nil),
        SocialLink(label: "TikTok", subtitle: "Kısa klipler", monogram: "TT", tint: Color(red: 0.000, green: 0.000, blue: 0.000), url: nil),
    ]

    static let tiles: [HeroTile] = [
        HeroTile(label: "RX", x: -0.34, y: -0.2, rotation: -14, size: 118, filled: true),
        HeroTile(label: "RX", x: 0.3, y: -0.3, rotation: 12, size: 84, filled: false),
        HeroTile(label: "RX", x: 0.38, y: 0.16, rotation: -8, size: 96, filled: false),
        HeroTile(label: "RX", x: -0.4, y: 0.24, rotation: 18, size: 70, filled: false),
    ]
}
