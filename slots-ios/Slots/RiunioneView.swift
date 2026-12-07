import SwiftUI

struct RiunioneView: View {
    let impegno: Impegno

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { contesto in
            contenuto(minuti: Tempo.secondiDaMezzanotte(contesto.date) / 60)
        }
        .background(Colori.sfondo)
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(Colori.sfondo, for: .navigationBar)
    }

    private func contenuto(minuti: Double) -> some View {
        let s = impegno.s, e = impegno.e
        // Una barra per ogni mezz'ora della riunione, che si riempie col tempo.
        let segmenti = Array(stride(from: s, to: e, by: 30))
        let (stato, resto): (String, String) =
            minuti < s ? ("Inizia tra", Tempo.parole((s - minuti).rounded(.up)))
            : minuti >= e ? ("Terminata", "")
            : ("In corso", "restano " + Tempo.parole((e - minuti).rounded(.up)))

        return ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 6) {
                    Text(impegno.titolo)
                        .font(.system(size: 32, weight: .bold)).tracking(-0.6)
                    Text("\(Tempo.dataEstesa(impegno.inizio)) · \(Tempo.hm(s)) – \(Tempo.hm(e))")
                        .font(.system(size: 17)).monospacedDigit()
                        .foregroundStyle(Colori.secondario)
                }

                Scheda(padding: EdgeInsets(top: 18, leading: 18, bottom: 18, trailing: 18)) {
                    VStack(spacing: 14) {
                        HStack(alignment: .firstTextBaseline) {
                            Text("Durata").font(.system(size: 15, weight: .semibold)).foregroundStyle(Colori.secondario)
                            Spacer()
                            Text(Tempo.parole(e - s)).font(.system(size: 28, weight: .semibold)).tracking(-0.5)
                        }
                        HStack(spacing: 6) {
                            ForEach(segmenti, id: \.self) { a in
                                Barra(frazione: (minuti - a) / min(30, e - a), altezza: 12)
                            }
                        }
                        HStack {
                            ForEach(Array((segmenti + [e]).enumerated()), id: \.offset) { i, m in
                                if i > 0 { Spacer() }
                                Text(Tempo.hm(m))
                            }
                        }
                        .font(.system(size: 12)).monospacedDigit()
                        .foregroundStyle(Colori.secondario)
                        Rectangle().fill(Colori.linea).frame(height: 1)
                        HStack {
                            Text(stato).font(.system(size: 17, weight: .semibold))
                            Spacer()
                            Text(resto).font(.system(size: 17)).monospacedDigit().foregroundStyle(Colori.secondario)
                        }
                    }
                }

                Scheda(padding: EdgeInsets()) {
                    ForEach(Array(dettagli.enumerated()), id: \.offset) { i, voce in
                        if i > 0 { Rectangle().fill(Colori.linea).frame(height: 1).padding(.leading, 18) }
                        HStack {
                            Text(voce.0)
                            Spacer()
                            Text(voce.1).foregroundStyle(Colori.secondario).lineLimit(1)
                        }
                        .font(.system(size: 17))
                        .padding(.horizontal, 18)
                        .padding(.vertical, 14)
                    }
                }
            }
            .foregroundStyle(Colori.testo)
            .padding(.horizontal, 20)
            .padding(.top, 8)
        }
        .safeAreaInset(edge: .bottom) {
            ApriCalendario(data: impegno.inizio)
                .padding(.horizontal, 20)
                .padding(.top, 12)
                .padding(.bottom, 8)
        }
    }

    private var dettagli: [(String, String)] {
        [("Calendario", impegno.calendario), ("Luogo", impegno.luogo), ("Avviso", impegno.avviso)]
    }
}
