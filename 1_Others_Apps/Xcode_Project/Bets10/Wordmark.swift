import SwiftUI

/// The brand wordmark, in one place so the hero and the Play card cannot drift.
///
/// Every logo shape ships from one place: a single run, a plain two-tone split
/// (REX + BET), a raised tail (SPINO*), an oblique logo (JETBET), a lead run in
/// its own colour, and a mark that lives on a dark plate (mobilbahis). A
/// superscript tail is lifted with an offset rather than absolute positioning,
/// so the row keeps its own height.
struct Wordmark: View {
    let size: CGFloat

    private var tracking: CGFloat { -size * 0.055 }

    private func font(_ points: CGFloat) -> Font {
        // SF Pro has no heavy italic face, so asking for one synthesises the
        // slant; .bold has a real italic and keeps the joins clean.
        let weight: Font.Weight = Brand.markItalic ? .bold : .heavy
        let base = Font.system(size: points, weight: weight)
        return Brand.markItalic ? base.italic() : base
    }

    var body: some View {
        Group {
            if Brand.markPlate != nil {
                content
                    .padding(.horizontal, size * 0.24)
                    .padding(.vertical, size * 0.16)
                    .background(
                        RoundedRectangle(cornerRadius: size * 0.2, style: .continuous)
                            .fill(Brand.markPlate ?? .clear)
                    )
            } else {
                content
            }
        }
        .accessibilityElement()
        .accessibilityLabel(Brand.name)
    }

    @ViewBuilder
    private var content: some View {
        if Brand.markTail.isEmpty {
            lead
        } else if Brand.markSuperscript {
            HStack(alignment: .top, spacing: 0) {
                lead
                Text(Brand.markTail)
                    .font(font(size * 0.4))
                    .foregroundStyle(Brand.markTailColour)
                    .offset(y: -size * 0.06)
            }
        } else {
            HStack(alignment: .firstTextBaseline, spacing: 0) {
                lead
                Text(Brand.markTail)
                    .font(font(size))
                    .kerning(tracking)
                    .foregroundStyle(Brand.markTailColour)
            }
        }
    }

    private var lead: some View {
        Text(Brand.mark)
            .font(font(size))
            .kerning(tracking)
            .foregroundStyle(Brand.markLeadColour)
    }
}
