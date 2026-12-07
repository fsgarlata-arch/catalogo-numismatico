import SwiftUI

extension Color {
    init(hex: UInt32, opacity: Double = 1) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255,
                  opacity: opacity)
    }
}

/// La palette in stile iOS del design.
enum Colori {
    static let accento = Color(hex: 0x0A84FF)
    static let sfondo = Color(hex: 0xF2F2F7)
    static let testo = Color(hex: 0x1C1C1E)
    static let secondario = Color(hex: 0x6B6B70)
    static let terziario = Color(hex: 0x8E8E93)
    static let linea = Color(hex: 0xE5E5EA)
    static let lineaForte = Color(hex: 0xD1D1D6)
    static let link = Color(hex: 0x0A5FCC)
    static let ora = Color(hex: 0xFF3B30)

    /// Sfondo e testo dei blocchi delle riunioni.
    static let palette: [(sfondo: Color, testo: Color)] = [
        (Color(hex: 0xE3EFFF), Color(hex: 0x0B4FA3)),
        (Color(hex: 0xE2F5E8), Color(hex: 0x17623A)),
        (Color(hex: 0xFFEFD9), Color(hex: 0x8A4B00)),
        (Color(hex: 0xEDE5FA), Color(hex: 0x553496)),
    ]

    /// Blu, poi arancio negli ultimi 10 minuti, rosso negli ultimi 5.
    static func anello(_ m: Mezzora) -> Color {
        m.urgente ? Color(hex: 0xFF3B30) : m.attenzione ? Color(hex: 0xFF9F0A) : accento
    }

    /// Versioni più scure per il testo, leggibili sul bianco.
    static func testoAnello(_ m: Mezzora) -> Color {
        m.urgente ? Color(hex: 0xD70015) : m.attenzione ? Color(hex: 0xB25000) : testo
    }
}
