import SwiftUI

struct OggiView: View {
    @Binding var sezione: Sezione
    @EnvironmentObject private var orari: OrariModel
    @EnvironmentObject private var calendario: CalendarioModel

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { contesto in
            Contenuto(ora: contesto.date, sezione: $sezione,
                      orario: Orari.orarioDi(orari.orari, giorno: Tempo.giornoSettimana(contesto.date)),
                      impegni: calendario.impegni(per: contesto.date))
        }
        .background(Colori.sfondo)
    }
}

private struct Contenuto: View {
    let ora: Date
    @Binding var sezione: Sezione
    let orario: OrarioGiorno
    let impegni: [Impegno]
    @EnvironmentObject private var calendario: CalendarioModel

    private var minuti: Double { Tempo.secondiDaMezzanotte(ora) / 60 }
    private var mezzora: Mezzora { Mezzora(data: ora) }

    private var sottotitolo: String {
        if !calendario.mostra { return "Senza Calendario" }
        if let c = impegni.first(where: { $0.inCorso(minuti) }) { return c.titolo }
        if let p = impegni.first(where: { $0.s > minuti }) { return "Prossima: " + p.titolo }
        return "Nessun altro impegno"
    }

    var body: some View {
        VStack(spacing: 0) {
            intestazione
            LineaDelTempo(minuti: minuti, orario: orario, impegni: impegni)
        }
        .safeAreaInset(edge: .bottom, spacing: 0) { barraInferiore }
    }

    private var intestazione: some View {
        VStack(alignment: .leading, spacing: 14) {
            NavigazioneSezioni(selezione: $sezione)
            HStack(alignment: .firstTextBaseline) {
                Text(Tempo.dataEstesa(ora).uppercased())
                    .font(.system(size: 13, weight: .semibold)).tracking(0.5)
                    .foregroundStyle(Colori.secondario)
                Spacer(minLength: 12)
                Text(sottotitolo)
                    .font(.system(size: 13)).foregroundStyle(Colori.secondario)
                    .lineLimit(1)
            }
            Text(Tempo.hm(minuti))
                .font(.system(size: 64, weight: .semibold)).tracking(-1.9)
                .monospacedDigit()
                .frame(height: 64)
            schedaMezzora
        }
        .foregroundStyle(Colori.testo)
        .padding(.horizontal, 20)
        .padding(.top, 8)
        .padding(.bottom, 14)
    }

    private var schedaMezzora: some View {
        let m = mezzora
        let inizio = Double(orario.s), fine = Double(orario.e)
        let resta = max(0, (fine - minuti).rounded(.up))
        let frazioneGiorno = (minuti - inizio) / (fine - inizio)
        let meta = inizio + ((fine - inizio) / 60).rounded() * 30

        return Scheda {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 16) {
                    Anello(dimensione: 76, spessore: 7, frazione: m.frazione,
                           colore: Colori.anello(m), traccia: Colori.linea, pulsa: m.urgente) {
                        Text(Tempo.mmss(m.restanti))
                            .font(.system(size: 17, weight: .semibold)).monospacedDigit()
                            .foregroundStyle(Colori.testoAnello(m))
                            .modifier(Battito(attiva: m.urgente))
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Mezz'ora in corso").font(.system(size: 17, weight: .semibold))
                        Text("\(Tempo.hm(m.inizio)) – \(Tempo.hm(m.fine)) · mancano \(m.minutiRestanti) min")
                            .font(.system(size: 14)).monospacedDigit()
                            .foregroundStyle(Colori.secondario)
                    }
                }
                Rectangle().fill(Colori.linea).frame(height: 1)
                VStack(spacing: 8) {
                    HStack(alignment: .firstTextBaseline) {
                        Text("Fine giornata").font(.system(size: 15, weight: .semibold))
                        Spacer()
                        Text(Tempo.parole(resta)).font(.system(size: 15, weight: .semibold))
                            + Text(" alle \(Tempo.hm(orario.e))").font(.system(size: 15)).foregroundColor(Colori.secondario)
                    }
                    .monospacedDigit()
                    Barra(frazione: frazioneGiorno)
                    HStack {
                        Text(Tempo.hm(inizio)); Spacer(); Text(Tempo.hm(meta)); Spacer(); Text(Tempo.hm(fine))
                    }
                    .font(.system(size: 12)).monospacedDigit()
                    .foregroundStyle(Colori.secondario)
                }
            }
        }
    }

    private var barraInferiore: some View {
        HStack(spacing: 10) {
            if calendario.mostra {
                ApriCalendario(data: ora)
                Button { calendario.attivo = false } label: {
                    Image(systemName: "calendar.badge.minus")
                        .font(.system(size: 20))
                        .foregroundStyle(Colori.secondario)
                        .frame(width: 52, height: 52)
                        .background(.white, in: Circle())
                }
                .accessibilityLabel("Usa senza Calendario")
            } else {
                Text(calendario.negato && calendario.attivo
                     ? "Slots non può leggere il Calendario. Consenti l'accesso in Impostazioni."
                     : "Solo mezz'ore e conti alla rovescia. Le riunioni non vengono lette.")
                    .font(.system(size: 13)).foregroundStyle(Colori.secondario)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Button { Task { await calendario.collega() } } label: {
                    Text("Collega Calendario")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(Colori.link)
                        .padding(.horizontal, 16)
                        .frame(height: 44)
                        .background(.white, in: Capsule())
                }
                .fixedSize()
            }
        }
        .padding(.horizontal, 20)
        .padding(.top, 12)
        .padding(.bottom, 8)
        .background(.ultraThinMaterial)
    }
}

/// La giornata a mezz'ore, con le riunioni e la linea rossa dell'ora.
private struct LineaDelTempo: View {
    let minuti: Double
    let orario: OrarioGiorno
    let impegni: [Impegno]

    private let riga: CGFloat = 56
    private var righe: [Int] { Array(stride(from: orario.s, to: orario.e, by: 30)) }

    private func y(_ m: Double) -> CGFloat { CGFloat((m - Double(orario.s)) / 30) * riga }

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                ZStack(alignment: .topLeading) {
                    VStack(spacing: 0) {
                        ForEach(righe, id: \.self) { m in rigaMezzora(m).id(m) }
                    }
                    ForEach(impegni.filter { $0.e > Double(orario.s) && $0.s < Double(orario.e) }) { blocco($0) }
                    if minuti >= Double(orario.s) && minuti <= Double(orario.e) { lineaOra }
                }
                .frame(height: CGFloat(righe.count) * riga, alignment: .top)
                .padding(.top, 12)
                .padding(.bottom, 24)
            }
            .onAppear {
                let corrente = righe.last(where: { Double($0) <= minuti }) ?? orario.s
                proxy.scrollTo(corrente, anchor: UnitPoint(x: 0, y: 0.3))
            }
        }
    }

    private func rigaMezzora(_ m: Int) -> some View {
        let intera = m % 60 == 0
        let corrente = minuti >= Double(m) && minuti < Double(m + 30)
        let passata = minuti >= Double(m + 30)
        return Rectangle()
            .fill(corrente ? Color.white : Color.clear)
            .frame(height: riga)
            .overlay(alignment: .top) {
                Rectangle().fill(intera ? Colori.lineaForte : Colori.linea).frame(height: 1)
            }
            .overlay(alignment: .topLeading) {
                Text(Tempo.hm(m))
                    .font(.system(size: intera ? 12 : 11, weight: intera ? .semibold : .regular))
                    .monospacedDigit()
                    .foregroundStyle(passata ? Colori.terziario : Colori.secondario)
                    .frame(width: 44, alignment: .trailing)
                    .padding(.trailing, 6)
                    .background(Colori.sfondo)
                    .offset(y: -8)
            }
    }

    private func blocco(_ d: Impegno) -> some View {
        let colori = Colori.palette[d.colore]
        let vivo = d.inCorso(minuti)
        let inizio = max(d.s, Double(orario.s)), fine = min(d.e, Double(orario.e))
        return NavigationLink(value: d) {
            VStack(alignment: .leading, spacing: 0) {
                Text(d.titolo).font(.system(size: 15, weight: .semibold)).lineLimit(1)
                Text("\(Tempo.hm(d.s)) – \(Tempo.hm(d.e)) · \(Tempo.parole(d.durata))")
                    .font(.system(size: 12)).monospacedDigit()
                if vivo {
                    Text("In corso · restano \(Tempo.parole((d.e - minuti).rounded(.up)))")
                        .font(.system(size: 12, weight: .semibold))
                        .padding(.top, 6)
                }
            }
            .foregroundStyle(colori.testo)
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(colori.sfondo, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay {
                if vivo { RoundedRectangle(cornerRadius: 12, style: .continuous).stroke(colori.testo, lineWidth: 2) }
            }
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            .opacity(minuti >= d.e ? 0.55 : 1)
        }
        .buttonStyle(.plain)
        .frame(height: max(24, y(fine) - y(inizio) - 4))
        .padding(.leading, 66)
        .padding(.trailing, 16)
        .offset(y: y(inizio) + 2)
    }

    private var lineaOra: some View {
        HStack(spacing: 0) {
            Text(Tempo.hm(minuti))
                .font(.system(size: 11, weight: .semibold)).monospacedDigit()
                .foregroundStyle(.white)
                .padding(.horizontal, 5)
                .background(Colori.ora, in: Capsule())
                .frame(width: 50, alignment: .trailing)
                .padding(.trailing, 6)
            Rectangle().fill(Colori.ora).frame(height: 2)
        }
        .frame(height: 16)
        .offset(y: y(minuti) - 8)
        .allowsHitTesting(false)
    }
}
