import SwiftUI

enum Sezione: String, CaseIterable, Identifiable {
    case oggi = "Oggi"
    case settimana = "Settimana"
    case standby = "StandBy"
    var id: Self { self }
}

struct ContentView: View {
    @EnvironmentObject private var calendario: CalendarioModel
    @State private var sezione: Sezione = .oggi
    @State private var standby = false

    /// StandBy si apre a tutto schermo sopra la sezione corrente.
    private var selezione: Binding<Sezione> {
        Binding(get: { sezione }, set: { nuova in
            if nuova == .standby { standby = true } else { sezione = nuova }
        })
    }

    var body: some View {
        NavigationStack {
            Group {
                switch sezione {
                case .settimana: SettimanaView(sezione: selezione)
                default: OggiView(sezione: selezione)
                }
            }
            .navigationTitle("Giornata")
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(for: Impegno.self) { RiunioneView(impegno: $0) }
        }
        .preferredColorScheme(.light)
        .fullScreenCover(isPresented: $standby) { StandByView() }
        .task {
            if calendario.attivo && calendario.stato == .notDetermined { await calendario.collega() }
        }
    }
}

/// Controllo segmentato in alto, come nel design.
struct NavigazioneSezioni: View {
    @Binding var selezione: Sezione

    var body: some View {
        HStack(spacing: 2) {
            ForEach(Sezione.allCases) { voce in
                let corrente = voce == selezione
                Button { selezione = voce } label: {
                    Text(voce.rawValue)
                        .font(.system(size: 14, weight: corrente ? .semibold : .medium))
                        .foregroundStyle(corrente ? Colori.testo : Color(hex: 0x3A3A3C))
                        .padding(.horizontal, 14)
                        .frame(height: 40)
                        .background {
                            if corrente {
                                RoundedRectangle(cornerRadius: 10)
                                    .fill(.white)
                                    .shadow(color: .black.opacity(0.12), radius: 1.5, y: 1)
                            }
                        }
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(corrente ? .isSelected : [])
            }
        }
        .padding(2)
        .background(Color(red: 118 / 255, green: 118 / 255, blue: 128 / 255, opacity: 0.14), in: RoundedRectangle(cornerRadius: 12))
    }
}

/// Pulsante principale: apre l'app Calendario.
struct ApriCalendario: View {
    var data: Date = .now

    var body: some View {
        Link(destination: Calendario.url(per: data)) {
            Label("Apri in Calendario", systemImage: "calendar")
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity)
                .frame(height: 52)
                .background(Colori.accento, in: Capsule())
        }
    }
}

/// Riquadro bianco arrotondato usato in tutte le viste.
struct Scheda<Contenuto: View>: View {
    var padding: EdgeInsets = EdgeInsets(top: 16, leading: 18, bottom: 16, trailing: 18)
    @ViewBuilder var contenuto: () -> Contenuto

    var body: some View {
        VStack(alignment: .leading, spacing: 0, content: contenuto)
            .padding(padding)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.white, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }
}

/// Barra di avanzamento sottile.
struct Barra: View {
    var frazione: Double
    var colore: Color = Colori.accento
    var traccia: Color = Colori.linea
    var altezza: CGFloat = 8

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(traccia)
                Capsule().fill(colore).frame(width: geo.size.width * max(0, min(1, frazione)))
            }
        }
        .frame(height: altezza)
    }
}
