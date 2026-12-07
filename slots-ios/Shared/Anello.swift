import SwiftUI

/// Anello di avanzamento con il contenuto al centro.
struct Anello<Contenuto: View>: View {
    var dimensione: CGFloat
    var spessore: CGFloat
    var frazione: Double
    var colore: Color
    var traccia: Color
    var pulsa = false
    @ViewBuilder var contenuto: () -> Contenuto

    var body: some View {
        ZStack {
            Circle()
                .inset(by: spessore / 2)
                .stroke(traccia, lineWidth: spessore)
            Circle()
                .inset(by: spessore / 2)
                .trim(from: 0, to: max(0, min(1, frazione)))
                .stroke(colore, style: StrokeStyle(lineWidth: spessore, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .modifier(Pulsazione(attiva: pulsa))
            contenuto()
        }
        .frame(width: dimensione, height: dimensione)
    }
}

/// L'anello lampeggia negli ultimi 5 minuti (non con "Riduci movimento").
struct Pulsazione: ViewModifier {
    var attiva: Bool
    @Environment(\.accessibilityReduceMotion) private var riduci

    func body(content: Content) -> some View {
        if attiva && !riduci {
            content.phaseAnimator([1.0, 0.25]) { vista, opacita in
                vista.opacity(opacita)
            } animation: { _ in .easeInOut(duration: 0.5) }
        } else {
            content
        }
    }
}

/// Il numero del conto alla rovescia "batte" negli ultimi 5 minuti.
struct Battito: ViewModifier {
    var attiva: Bool
    @Environment(\.accessibilityReduceMotion) private var riduci

    func body(content: Content) -> some View {
        if attiva && !riduci {
            content.phaseAnimator([1.0, 1.1]) { vista, scala in
                vista.scaleEffect(scala)
            } animation: { _ in .easeInOut(duration: 0.5) }
        } else {
            content
        }
    }
}
