import SwiftUI
import WidgetKit

@main
struct SlotsWidgetBundle: WidgetBundle {
    var body: some Widget {
        SlotsWidget()
    }
}

struct SlotsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "SlotsMezzora", provider: Fornitore()) { voce in
            VistaWidget(voce: voce)
        }
        .configurationDisplayName("Mezz'ora")
        .description("I minuti che mancano alla fine della mezz'ora e della giornata.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

// MARK: - Dati

struct Voce: TimelineEntry {
    let date: Date
    let impegni: [Impegno]
    let orari: [OrarioGiorno]

    var minuti: Double { Tempo.secondiDaMezzanotte(date) / 60 }
    var mezzora: Mezzora { Mezzora(data: date) }
    var orario: OrarioGiorno { Orari.orarioDi(orari, giorno: Tempo.giornoSettimana(date)) }
    var restaGiorno: Double { max(0, (Double(orario.e) - minuti).rounded(.up)) }
    var frazioneGiorno: Double { (minuti - Double(orario.s)) / Double(orario.e - orario.s) }
    var weekend: Bool { Tempo.giornoSettimana(date) >= 5 }

    /// Riunione in corso o prossima: (etichetta, titolo, dettaglio).
    var riunione: (String, String, String) {
        if let c = impegni.first(where: { $0.inCorso(minuti) }) {
            return ("In corso", c.titolo, "\(Tempo.hm(c.s)) – \(Tempo.hm(c.e)) · restano \(Tempo.parole((c.e - minuti).rounded(.up)))")
        }
        if let p = impegni.first(where: { $0.s > minuti }) {
            return ("Prossima", p.titolo, "Alle \(Tempo.hm(p.s)) · tra \(Tempo.parole((p.s - minuti).rounded(.up)))")
        }
        return ("Oggi", "Nessun altro impegno", "Solo mezz'ore")
    }
}

/// Una voce per minuto per la prossima ora; poi iOS chiede la successiva.
struct Fornitore: TimelineProvider {
    func placeholder(in context: Context) -> Voce {
        Voce(date: .now, impegni: [], orari: Orari.predefiniti)
    }

    func getSnapshot(in context: Context, completion: @escaping (Voce) -> Void) {
        completion(Voce(date: .now, impegni: Calendario.impegni(del: .now), orari: Orari.carica()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Voce>) -> Void) {
        let cal = Calendar.current
        let adesso = cal.dateInterval(of: .minute, for: .now)?.start ?? .now
        let impegni = Calendario.impegni(del: adesso)
        let orari = Orari.carica()
        let voci = (0..<60).compactMap { i in
            cal.date(byAdding: .minute, value: i, to: adesso).map { Voce(date: $0, impegni: impegni, orari: orari) }
        }
        completion(Timeline(entries: voci, policy: .atEnd))
    }
}

// MARK: - Viste

struct VistaWidget: View {
    let voce: Voce
    @Environment(\.widgetFamily) private var famiglia

    var body: some View {
        switch famiglia {
        case .systemMedium: Medio(voce: voce)
        case .accessoryCircular: Tondo(voce: voce)
        case .accessoryRectangular: Rettangolare(voce: voce)
        default: Piccolo(voce: voce)
        }
    }
}

/// Anello semplice per i widget (senza animazioni).
private struct AnelloWidget: View {
    var frazione: Double
    var colore: Color
    var traccia: Color
    var spessore: CGFloat

    var body: some View {
        ZStack {
            Circle().inset(by: spessore / 2).stroke(traccia, lineWidth: spessore)
            Circle().inset(by: spessore / 2)
                .trim(from: 0, to: max(0, min(1, frazione)))
                .stroke(colore, style: StrokeStyle(lineWidth: spessore, lineCap: .round))
                .rotationEffect(.degrees(-90))
        }
    }
}

private struct Piccolo: View {
    let voce: Voce

    var body: some View {
        let m = voce.mezzora
        VStack(alignment: .leading) {
            Text("Mezz'ora").font(.system(size: 13, weight: .semibold)).foregroundStyle(Colori.link)
            Spacer(minLength: 0)
            HStack(spacing: 10) {
                AnelloWidget(frazione: m.frazione, colore: Colori.anello(m), traccia: Colori.linea, spessore: 8)
                    .frame(width: 64, height: 64)
                VStack(alignment: .leading, spacing: 0) {
                    Text("\(m.minutiRestanti)")
                        .font(.system(size: 26, weight: .bold)).monospacedDigit()
                        .foregroundStyle(Colori.testoAnello(m))
                    Text("min").font(.system(size: 13)).foregroundStyle(Colori.secondario)
                }
            }
            Spacer(minLength: 0)
            Text(voce.weekend ? "Buon weekend" : "Fine giornata tra \(Tempo.parole(voce.restaGiorno))")
                .font(.system(size: 12)).monospacedDigit()
                .foregroundStyle(Colori.secondario)
                .lineLimit(2)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .containerBackground(.white, for: .widget)
    }
}

private struct Medio: View {
    let voce: Voce

    var body: some View {
        let m = voce.mezzora
        let riunione = voce.riunione
        let sett = Settimana(orari: voce.orari, data: voce.date)
        HStack(spacing: 16) {
            ZStack {
                AnelloWidget(frazione: m.frazione, colore: Colori.anello(m), traccia: Colori.linea, spessore: 12)
                VStack(spacing: 0) {
                    Text("\(m.minutiRestanti) min")
                        .font(.system(size: 26, weight: .bold)).monospacedDigit()
                        .foregroundStyle(Colori.testoAnello(m))
                        .minimumScaleFactor(0.7)
                    Text("\(Tempo.hm(m.inizio)) – \(Tempo.hm(m.fine))")
                        .font(.system(size: 12)).monospacedDigit()
                        .foregroundStyle(Colori.secondario)
                }
            }
            .frame(width: 130, height: 130)

            VStack(alignment: .leading, spacing: 0) {
                Text(riunione.0.uppercased())
                    .font(.system(size: 12, weight: .semibold)).tracking(0.5)
                    .foregroundStyle(Colori.secondario)
                Text(riunione.1).font(.system(size: 16, weight: .semibold)).lineLimit(1)
                Text(riunione.2).font(.system(size: 13)).monospacedDigit()
                    .foregroundStyle(Colori.secondario).lineLimit(1)
                Spacer(minLength: 4)
                HStack {
                    Text("Fine giornata").foregroundStyle(Colori.secondario)
                    Spacer()
                    Text(Tempo.parole(voce.restaGiorno)).fontWeight(.semibold)
                }
                .font(.system(size: 12)).monospacedDigit()
                Capsule().fill(Colori.linea).frame(height: 6)
                    .overlay(alignment: .leading) {
                        GeometryReader { geo in
                            Capsule().fill(Colori.accento)
                                .frame(width: geo.size.width * max(0, min(1, voce.frazioneGiorno)))
                        }
                    }
                    .padding(.vertical, 6)
                Text(sett.weekend ? "Buon weekend" : "\(sett.giorniRimasti) \(sett.etichettaGiorni) al weekend")
                    .font(.system(size: 12)).foregroundStyle(Colori.secondario)
            }
        }
        .foregroundStyle(Colori.testo)
        .containerBackground(.white, for: .widget)
    }
}

private struct Tondo: View {
    let voce: Voce

    var body: some View {
        let m = voce.mezzora
        ZStack {
            AccessoryWidgetBackground()
            AnelloWidget(frazione: m.frazione, colore: .white, traccia: .white.opacity(0.25), spessore: 5)
                .padding(3)
            VStack(spacing: -2) {
                Text("\(m.minutiRestanti)").font(.system(size: 20, weight: .bold)).monospacedDigit()
                Text("MIN").font(.system(size: 9, weight: .semibold))
            }
        }
        .containerBackground(.clear, for: .widget)
        .accessibilityLabel("\(m.minutiRestanti) minuti alla fine della mezz'ora")
    }
}

private struct Rettangolare: View {
    let voce: Voce

    var body: some View {
        let m = voce.mezzora
        VStack(alignment: .leading, spacing: 2) {
            Text(voce.riunione.1).font(.system(size: 14, weight: .bold)).lineLimit(1)
            Text("\(m.minutiRestanti) min alla mezz'ora").font(.system(size: 13)).monospacedDigit()
            ProgressView(value: 1 - m.frazione).tint(.white)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .containerBackground(.clear, for: .widget)
    }
}
