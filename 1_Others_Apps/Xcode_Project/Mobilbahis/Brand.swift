import SwiftUI

/// The four-section shell: one tab bar and no chrome above the content.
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

enum Brand {
    static let name = "Mobilbahis App"

    // Wordmark. `markTail` empty means a single-tone mark.
    static let mark = "mobil"
    static let markTail = "bahis"
    static let markTailColour = Color(red: 1.000, green: 1.000, blue: 1.000)
    static let markLeadColour = Color(red: 0.941, green: 0.639, blue: 0.110)
    static let markSuperscript = false
    static let markItalic = false
    /// Dark plate the wordmark sits on, for logos that ship on a dark ground.
    static let markPlate: Color? = Color(red: 0.071, green: 0.071, blue: 0.071)
    static let markSize: CGFloat = 60
    static let cardMarkSize: CGFloat = markSize * 0.6

    static let headline = "Mobilbahis ile Başla"
    static let tagline = "Oyunun tek adresi, tek dokunuş uzağında."
    static let ctaLabel = "Giriş"
    static let playNowLabel = "Play now"
    static let footer = "Copyright 2026"

    /// Destination handed to the system browser by the entry buttons.
    static let gameURL = URL(string: "https://cdnl12.lfavorapps.com/hwaoyi")!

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

    // Palette mirrors the Android theme values so the two builds look identical.
    static let background = Color.white
    static let accent = Color(red: 0.078, green: 0.078, blue: 0.078)
    static let accentPressed = Color(red: 0.000, green: 0.000, blue: 0.000)
    static let accentTint = Color(red: 0.984, green: 0.945, blue: 0.863)
    static let card = Color(red: 0.980, green: 0.965, blue: 0.933)
    static let hairline = Color(red: 0.929, green: 0.902, blue: 0.847)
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
        HeroTile(label: "MB", x: -0.34, y: -0.2, rotation: -14, size: 118, filled: true),
        HeroTile(label: "MB", x: 0.3, y: -0.3, rotation: 12, size: 84, filled: false),
        HeroTile(label: "MB", x: 0.38, y: 0.16, rotation: -8, size: 96, filled: false),
        HeroTile(label: "MB", x: -0.4, y: 0.24, rotation: 18, size: 70, filled: false),
    ]
}
