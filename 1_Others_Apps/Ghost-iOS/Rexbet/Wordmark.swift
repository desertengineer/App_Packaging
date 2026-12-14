import SwiftUI

/// The brand wordmark, in one place so the hero and the Play card cannot drift.
///
/// A superscript tail — the asterisk in SPINO* — is set small and lifted with a
/// text baseline rather than absolute positioning, so the row keeps its own
/// height. A plain tail (REX + BET) just continues on the same baseline.
struct Wordmark: View {
    let size: CGFloat

    private var tracking: CGFloat { -size * 0.055 }

    var body: some View {
        Group {
            if Brand.markTail.isEmpty {
                Text(Brand.mark)
                    .font(.system(size: size, weight: .heavy))
                    .kerning(tracking)
                    .foregroundStyle(Brand.accent)
            } else if Brand.markSuperscript {
                HStack(alignment: .top, spacing: 0) {
                    lead
                    Text(Brand.markTail)
                        .font(.system(size: size * 0.4, weight: .heavy))
                        .foregroundStyle(Brand.markTailColour)
                        .offset(y: -size * 0.06)
                }
            } else {
                HStack(alignment: .firstTextBaseline, spacing: 0) {
                    lead
                    Text(Brand.markTail)
                        .font(.system(size: size, weight: .heavy))
                        .kerning(tracking)
                        .foregroundStyle(Brand.markTailColour)
                }
            }
        }
        .accessibilityElement()
        .accessibilityLabel(Brand.name)
    }

    private var lead: some View {
        Text(Brand.mark)
            .font(.system(size: size, weight: .heavy))
            .kerning(tracking)
            .foregroundStyle(Brand.accent)
    }
}
