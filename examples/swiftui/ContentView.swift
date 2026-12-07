// SwiftUI (iOS, iPadOS, macOS, watchOS, visionOS) — NexUITokens.swift ni loyihaga qo'shing.
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: NxSpacing.s4) {
            Text("Salom, NexUI!")
                .font(.system(size: NxFontSize.size2xl, weight: NxFontWeight.bold))
                .foregroundStyle(NxTheme.fg)
            Button("Davom etish") {}
                .padding(.horizontal, NxSpacing.s4).padding(.vertical, NxSpacing.s3)
                .background(NxTheme.primary)
                .foregroundStyle(NxTheme.onPrimary)
                .clipShape(RoundedRectangle(cornerRadius: NxRadius.md))
        }
        .padding(NxSpacing.s6)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(NxTheme.bg)   // light/dark avtomatik almashadi
    }
}
