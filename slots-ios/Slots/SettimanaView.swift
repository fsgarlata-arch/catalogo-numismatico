import SwiftUI

struct SettimanaView: View {
    @Binding var sezione: Sezione
    @EnvironmentObject private var orari: OrariModel
    @State private var mostraOrari = false

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { contesto in
            ScrollView {
                contenuto(ora: contesto.date)
                    .padding(.horizontal, 20)
                    .padding(.top, 8)
                    .padding(.bottom, 28)
            }
        }
        .background(Colori.sfondo)
        .sheet(isPresented: $mostraOrari) { OrariView() }
    }

    private func contenuto(ora: Date) -> some View {
        let sett = Settimana(orari: orari.orari, data: ora)
        let minuti = Tempo.secondiDaMezzanotte(ora) / 60
        let cal = Calendar.current
        let lunedi = cal.date(byAdding: .day, value: -sett.giorno, to: ora) ?? ora
        let date = (0..<7).map { cal.date(byAdding: .day, value: $0, to: lunedi) ?? ora }
        let fineVen = orari.orari[4].e
        let versoVenerdi = sett.weekend ? 0 : max(0, (Double((4 - sett.giorno) * 1440 + fineVen) - minuti).rounded(.up))
        let gg = Int(versoVenerdi) / 1440
        let testoVenerdi = sett.weekend ? "Weekend"
            : (gg > 0 ? "\(gg) g " : "") + Tempo.parole(versoVenerdi.truncatingRemainder(dividingBy: 1440))
        let sottotitolo = sett.weekend ? "Buon weekend: si riparte lunedì"
            : sett.giorniRimasti == 0 ? "Ultimo giorno: restano \(Tempo.parole(sett.restaOggi)) di lavoro"
            : "più \(Tempo.parole(sett.restaOggi)) di lavoro oggi"

        return VStack(alignment: .leading, spacing: 18) {
            HStack {
                NavigazioneSezioni(selezione: $sezione)
                Spacer(minLength: 8)
                Button { mostraOrari = true } label: {
                    Label("Orari", systemImage: "clock")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(Colori.link)
                        .padding(.horizontal, 14)
                        .frame(height: 44)
                        .background(.white, in: Capsule())
                }
                .fixedSize()
            }

            VStack(alignment: .leading, spacing: 6) {
                HStack(alignment: .lastTextBaseline, spacing: 12) {
                    Text("\(sett.giorniRimasti)")
                        .font(.system(size: 176, weight: .bold)).tracking(-8.8)
                        .monospacedDigit()
                        .foregroundStyle(Colori.accento)
                        .frame(height: 150)
                    Text(sett.etichettaGiorni)
                        .font(.system(size: 24, weight: .semibold))
                        .frame(maxWidth: 140, alignment: .leading)
                        .padding(.bottom, 8)
                }
                Text(sottotitolo).font(.system(size: 17)).monospacedDigit().foregroundStyle(Colori.secondario)
            }

            Scheda(padding: EdgeInsets(top: 18, leading: 16, bottom: 14, trailing: 16)) {
                HStack(alignment: .bottom, spacing: 8) {
                    ForEach(0..<7, id: \.self) { i in
                        colonna(i, sett: sett, data: date[i])
                            .padding(.leading, i == 5 ? 8 : 0)
                    }
                }
            }

            Scheda(padding: EdgeInsets(top: 18, leading: 18, bottom: 18, trailing: 18)) {
                HStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Ore lavorative rimaste").font(.system(size: 15, weight: .semibold)).foregroundStyle(Colori.secondario)
                        Text("su \(Tempo.parole(sett.totale)) settimanali, pausa esclusa")
                            .font(.system(size: 13)).foregroundStyle(Colori.secondario)
                    }
                    Spacer(minLength: 0)
                    Text(Tempo.parole(sett.nettoRimasto))
                        .font(.system(size: 34, weight: .bold)).tracking(-0.7).monospacedDigit()
                        .foregroundStyle(Colori.accento)
                        .lineLimit(1).minimumScaleFactor(0.7)
                }
            }

            Scheda(padding: EdgeInsets(top: 18, leading: 18, bottom: 18, trailing: 18)) {
                VStack(spacing: 12) {
                    HStack(alignment: .firstTextBaseline) {
                        Text("Venerdì \(Tempo.giornoEMese(date[4])), \(Tempo.hm(fineVen))")
                        Spacer()
                        Text(testoVenerdi).monospacedDigit()
                    }
                    .font(.system(size: 15, weight: .semibold))
                    Barra(frazione: Double(sett.percentuale) / 100)
                    HStack {
                        Text("Settimana lavorativa"); Spacer(); Text("\(sett.percentuale)% trascorso")
                    }
                    .font(.system(size: 13)).monospacedDigit()
                    .foregroundStyle(Colori.secondario)
                }
            }
        }
        .foregroundStyle(Colori.testo)
    }

    private func colonna(_ i: Int, sett: Settimana, data: Date) -> some View {
        let lavoro = i < 5
        let oggi = i == sett.giorno
        let maxNet = max(sett.netti.max() ?? 1, 1)
        let frazione: Double = !lavoro ? 0
            : (sett.weekend || i < sett.giorno) ? 1
            : oggi ? (sett.netti[i] > 0 ? sett.svoltoOggi / sett.netti[i] : 1)
            : 0
        let altezza: CGFloat = 170
        // La parte tratteggiata in alto indica le ore in meno rispetto al giorno più lungo.
        let libera = lavoro ? altezza * CGFloat(1 - sett.netti[i] / maxNet) : 0
        let piena = (altezza - libera) * CGFloat(frazione)

        return VStack(spacing: 6) {
            VStack(spacing: 0) {
                if libera > 0 {
                    Tratteggio().frame(height: max(0, libera - 2))
                    Rectangle().fill(.white).frame(height: 2)
                }
                Spacer(minLength: 0)
                Rectangle().fill(Colori.accento).frame(height: piena)
            }
            .frame(maxWidth: .infinity)
            .frame(height: altezza)
            .background(lavoro ? Colori.linea : Color(hex: 0xDCEBFF))
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay {
                if oggi { RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(Colori.accento, lineWidth: 2) }
            }
            Text(Tempo.giorniBrevi[i])
                .font(.system(size: 13, weight: oggi ? .bold : .medium))
                .foregroundStyle(oggi ? Colori.testo : Colori.secondario)
            Text("\(Calendar.current.component(.day, from: data))")
                .font(.system(size: 15, weight: .semibold)).monospacedDigit()
                .foregroundStyle(lavoro ? Colori.testo : Colori.secondario)
        }
        .frame(maxWidth: .infinity)
    }
}

/// Righe diagonali grigie, come nel design.
private struct Tratteggio: View {
    var body: some View {
        Canvas { ctx, size in
            ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(Colori.linea))
            var righe = Path()
            var x = -size.height
            while x < size.width {
                righe.move(to: CGPoint(x: x, y: 0))
                righe.addLine(to: CGPoint(x: x + size.height, y: size.height))
                x += 6
            }
            ctx.stroke(righe, with: .color(Color(hex: 0xC7C7CC)), lineWidth: 1.5)
        }
    }
}
