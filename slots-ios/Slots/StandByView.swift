import SwiftUI

/// Vista da comodino: sfondo nero, orologio grande, anello della mezz'ora.
/// Lo schermo resta acceso finché è aperta.
struct StandByView: View {
    @EnvironmentObject private var orari: OrariModel
    @EnvironmentObject private var calendario: CalendarioModel
    @Environment(\.dismiss) private var chiudi
    @AppStorage("slots-notte") private var notte = false

    private static let coloriGiorno: [Color] = [
        Color(hex: 0x0A84FF), Color(hex: 0x64D2FF), Color(hex: 0x30D158), Color(hex: 0xFFD60A),
        Color(hex: 0xFF9F0A), Color(hex: 0xBF5AF2), Color(hex: 0xFF375F),
    ]

    private var accento: Color { notte ? Color(hex: 0xFF453A) : Colori.accento }
    private var testo: Color { notte ? Color(hex: 0xFF453A) : .white }
    private var tenue: Color { notte ? Color(hex: 0xD9453B) : Colori.terziario }

    var body: some View {
        GeometryReader { geo in
            TimelineView(.periodic(from: .now, by: 1)) { contesto in
                contenuto(ora: contesto.date, orizzontale: geo.size.width > geo.size.height)
            }
            .padding(.horizontal, 40)
            .padding(.vertical, 32)
        }
        .background(.black)
        .overlay(alignment: .topTrailing) { comandi }
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
        .onAppear { UIApplication.shared.isIdleTimerDisabled = true }
        .onDisappear { UIApplication.shared.isIdleTimerDisabled = false }
    }

    private var comandi: some View {
        HStack(spacing: 8) {
            Button { notte.toggle() } label: {
                Text("Notte")
                    .font(.system(size: 14, weight: .semibold))
                    .padding(.horizontal, 16).frame(height: 44)
                    .background(.white.opacity(0.08), in: Capsule())
            }
            .accessibilityAddTraits(notte ? .isSelected : [])
            Button { chiudi() } label: {
                Image(systemName: "xmark")
                    .font(.system(size: 15, weight: .semibold))
                    .frame(width: 44, height: 44)
                    .background(.white.opacity(0.08), in: Circle())
            }
            .accessibilityLabel("Esci da StandBy")
        }
        .buttonStyle(.plain)
        .foregroundStyle(tenue)
        .padding(10)
    }

    @ViewBuilder
    private func contenuto(ora: Date, orizzontale: Bool) -> some View {
        let layout = orizzontale ? AnyLayout(HStackLayout(spacing: 40)) : AnyLayout(VStackLayout(spacing: 40))
        let g = Tempo.giornoSettimana(ora)
        layout {
            orologio(ora: ora, giorno: g)
            if g >= 5 {
                Luna(notte: notte)
            } else {
                mezzora(ora: ora)
                    .frame(width: orizzontale ? 240 : nil)
                    .padding(.top, orizzontale ? 40 : 0)
            }
        }
        .foregroundStyle(testo)
    }

    private func orologio(ora: Date, giorno g: Int) -> some View {
        let minuti = Tempo.secondiDaMezzanotte(ora) / 60
        let impegni = calendario.impegni(per: ora)
        var titolo = calendario.mostra ? "Nessun altro impegno" : "Senza Calendario"
        var sotto = ""
        if g >= 5 {
            titolo = "Buon weekend"
            sotto = "Si riparte lunedì alle " + Tempo.hm(orari.orari[0].s)
        } else if let c = impegni.first(where: { $0.inCorso(minuti) }) {
            titolo = c.titolo
            sotto = "\(Tempo.hm(c.s)) – \(Tempo.hm(c.e)) · restano \(Tempo.parole((c.e - minuti).rounded(.up)))"
        } else if let p = impegni.first(where: { $0.s > minuti }) {
            titolo = p.titolo
            sotto = "Alle \(Tempo.hm(p.s)) · tra \(Tempo.parole((p.s - minuti).rounded(.up)))"
        }

        return VStack(alignment: .leading) {
            (Text(Tempo.giorni[g].uppercased()).foregroundColor(notte ? Color(hex: 0xFF453A) : Self.coloriGiorno[g])
                + Text(" " + Tempo.giornoEMese(ora).uppercased()).foregroundColor(tenue))
                .font(.system(size: 15, weight: .semibold)).tracking(0.9)
            Spacer(minLength: 12)
            Text(Tempo.hm(minuti))
                .font(.system(size: 152, weight: .ultraLight)).tracking(-6)
                .monospacedDigit()
                .lineLimit(1).minimumScaleFactor(0.5)
            Spacer(minLength: 12)
            VStack(alignment: .leading, spacing: 4) {
                Text(titolo).font(.system(size: 24, weight: .semibold)).lineLimit(1)
                Text(sotto).font(.system(size: 17)).monospacedDigit().foregroundStyle(tenue)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }

    private func mezzora(ora: Date) -> some View {
        let m = Mezzora(data: ora)
        let minuti = Tempo.secondiDaMezzanotte(ora) / 60
        let orario = Orari.orarioDi(orari.orari, giorno: Tempo.giornoSettimana(ora))
        let colore = m.urgente ? Color(hex: 0xFF453A) : m.attenzione ? (notte ? Color(hex: 0xFF8A80) : Color(hex: 0xFFD60A)) : accento

        return VStack(spacing: 24) {
            VStack(spacing: 10) {
                Anello(dimensione: 200, spessore: 14, frazione: m.frazione, colore: colore,
                       traccia: Color(hex: 0x2C2C2E), pulsa: m.urgente) {
                    VStack(spacing: 2) {
                        Text(Tempo.mmss(m.restanti))
                            .font(.system(size: 46, weight: .semibold)).monospacedDigit()
                            .foregroundStyle(m.attenzione ? colore : testo)
                            .modifier(Battito(attiva: m.urgente))
                        Text("\(Tempo.hm(m.inizio)) – \(Tempo.hm(m.fine))")
                            .font(.system(size: 13)).monospacedDigit().foregroundStyle(tenue)
                    }
                }
                Text("alla fine della mezz'ora").font(.system(size: 14)).foregroundStyle(tenue)
            }
            Spacer(minLength: 0)
            VStack(spacing: 8) {
                HStack(alignment: .firstTextBaseline) {
                    Text("Fine giornata").foregroundStyle(tenue)
                    Spacer()
                    Text(Tempo.parole(max(0, (Double(orario.e) - minuti).rounded(.up)))).fontWeight(.semibold)
                }
                .font(.system(size: 15)).monospacedDigit()
                Barra(frazione: (minuti - Double(orario.s)) / Double(orario.e - orario.s),
                      colore: accento, traccia: Color(hex: 0x2C2C2E))
            }
        }
    }
}

/// Nel weekend: una luna che dondola tra le stelle, con delle Z che salgono.
private struct Luna: View {
    var notte: Bool
    @Environment(\.accessibilityReduceMotion) private var riduci

    private let stelle: [(x: CGFloat, y: CGFloat, r: CGFloat, ritardo: Double)] = [
        (28, 40, 3, 0), (214, 22, 2.5, 1), (232, 150, 3, 2), (12, 200, 2, 1.5), (150, 280, 2.5, 0.5),
    ]

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: riduci)) { contesto in
            let t = contesto.date.timeIntervalSinceReferenceDate
            ZStack(alignment: .topLeading) {
                ForEach(stelle.indices, id: \.self) { i in
                    let s = stelle[i]
                    Circle()
                        .fill(notte ? Color(hex: 0xB3261E) : .white)
                        .frame(width: s.r * 2, height: s.r * 2)
                        .opacity(0.15 + 0.85 * (0.5 - 0.5 * cos(2 * .pi * (t + s.ritardo) / 3)))
                        .offset(x: s.x, y: s.y)
                }
                // Luna crescente: un cerchio pieno coperto da uno nero.
                ZStack(alignment: .topLeading) {
                    Circle().fill(notte ? Color(hex: 0xFF453A) : Color(hex: 0xFFE7A3)).frame(width: 120, height: 120).offset(x: 10, y: 10)
                    Circle().fill(.black).frame(width: 108, height: 108).offset(x: 44, y: -2)
                }
                .frame(width: 140, height: 140, alignment: .topLeading)
                .clipped()
                .rotationEffect(.degrees(4 * sin(2 * .pi * t / 6)))
                .offset(x: 60, y: 90 - 5 + 5 * cos(2 * .pi * t / 6))
                ForEach([0.0, 1.5, 3.0], id: \.self) { ritardo in
                    let p = ((t + ritardo).truncatingRemainder(dividingBy: 4.5)) / 4.5
                    Text("z")
                        .font(.system(size: 30, weight: .bold))
                        .foregroundStyle(notte ? Color(hex: 0xD9453B) : Color(hex: 0x9FB8FF))
                        .scaleEffect(0.6 + 0.7 * p)
                        .opacity(p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8)
                        .offset(x: 170 + 26 * p, y: 110 - 90 * p)
                        .accessibilityHidden(true)
                }
            }
            .frame(width: 260, height: 326, alignment: .topLeading)
        }
        .accessibilityElement()
        .accessibilityLabel("Una luna che dondola tra le stelle: è tempo di riposo")
    }
}
