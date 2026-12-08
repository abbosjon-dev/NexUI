import SwiftUI

// Type-checks dist/tokens/swift/NexUITokens.swift together with typical usage.
struct NexUICheckView: View {
    var body: some View {
        Text("NexUI")
            .font(.system(size: NxFontSize.size2xl, weight: NxFontWeight.bold))
            .padding(NxSpacing.s4)
            .background(NxTheme.primary)
            .foregroundStyle(NxTheme.onPrimary)
            .clipShape(RoundedRectangle(cornerRadius: NxRadius.md))
    }
}
