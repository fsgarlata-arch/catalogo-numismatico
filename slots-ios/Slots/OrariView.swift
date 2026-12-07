import SwiftUI

/// Foglio per impostare gli orari di ogni giorno lavorativo.
struct OrariView: View {
    @EnvironmentObject private var model: OrariModel
    @Environment(\.dismiss) private var chiudi

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Text("Orari della settimana").font(.system(size: 17, weight: .semibold))
                Spacer()
                Button("Fine") { chiudi() }
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundStyle(Colori.link)
                    .frame(height: 44)
            }
            .padding(.leading, 20).padding(.trailing, 16).padding(.top, 8)

            HStack(alignment: .firstTextBaseline) {
                Text("Totale settimanale").font(.system(size: 15)).foregroundStyle(Colori.secondario)
                Spacer()
                Text(Tempo.parole(model.orari.map(\.netti).reduce(0, +)))
                    .font(.system(size: 24, weight: .bold)).monospacedDigit()
                    .foregroundStyle(Colori.accento)
            }
            .padding(.horizontal, 16).padding(.vertical, 14)
            .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .padding(.horizontal, 16).padding(.top, 4).padding(.bottom, 12)

            ScrollView {
                VStack(spacing: 10) {
                    ForEach(0..<5, id: \.self) { i in giorno(i) }
                    Button { model.ripristina() } label: {
                        Text("Ripristina 08:00 – 19:00")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundStyle(Color(hex: 0xD70015))
                            .frame(maxWidth: .infinity).frame(height: 44)
                            .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                    }
                }
                .padding(.horizontal, 16).padding(.bottom, 32)
            }
        }
        .foregroundStyle(Colori.testo)
        .background(Colori.sfondo)
        .presentationDragIndicator(.visible)
    }

    private func giorno(_ i: Int) -> some View {
        let x = model.orari[i]
        return VStack(spacing: 10) {
            HStack {
                Text(Tempo.giorni[i]).font(.system(size: 17, weight: .semibold))
                Text(Tempo.parole(x.netti)).font(.system(size: 15)).monospacedDigit().foregroundStyle(Colori.secondario)
                Spacer()
                Toggle(isOn: Binding(get: { x.pausa }, set: { model.orari[i].pausa = $0 })) {
                    Text("Pausa 13–14").font(.system(size: 13)).foregroundStyle(Colori.secondario)
                }
                .fixedSize()
                .tint(Color(hex: 0x34C759))
            }
            HStack {
                passi(valore: x.s, etichetta: "Inizio",
                      meno: { model.orari[i].s = max(0, x.s - 30) },
                      piu: { model.orari[i].s = min(x.e - 30, x.s + 30) })
                Spacer()
                Text("–").font(.system(size: 15)).foregroundStyle(Colori.secondario)
                Spacer()
                passi(valore: x.e, etichetta: "Fine",
                      meno: { model.orari[i].e = max(x.s + 30, x.e - 30) },
                      piu: { model.orari[i].e = min(1440, x.e + 30) })
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 12)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func passi(valore: Int, etichetta: String, meno: @escaping () -> Void, piu: @escaping () -> Void) -> some View {
        HStack(spacing: 2) {
            Button(action: meno) { simbolo("minus") }.accessibilityLabel("\(etichetta) prima")
            Text(Tempo.hm(valore))
                .font(.system(size: 17, weight: .semibold)).monospacedDigit()
                .frame(width: 60)
            Button(action: piu) { simbolo("plus") }.accessibilityLabel("\(etichetta) dopo")
        }
    }

    private func simbolo(_ nome: String) -> some View {
        Image(systemName: nome)
            .font(.system(size: 17, weight: .medium))
            .foregroundStyle(Colori.testo)
            .frame(width: 44, height: 44)
            .background(Colori.sfondo, in: Circle())
    }
}
