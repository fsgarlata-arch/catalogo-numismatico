import Foundation

/// Orario di un giorno lavorativo, in minuti dalla mezzanotte.
struct OrarioGiorno: Codable, Equatable {
    var s: Int
    var e: Int
    var pausa: Bool

    /// Minuti lavorativi netti, pausa esclusa.
    var netti: Double {
        Double(e - s) - (pausa ? Tempo.sovrapposizione(Double(s), Double(e), Orari.pausaInizio, Orari.pausaFine) : 0)
    }

    /// Minuti lavorativi già trascorsi fino al minuto `m`.
    func svolti(fino m: Double) -> Double {
        let fino = max(Double(s), min(m, Double(e)))
        return fino - Double(s) - (pausa ? Tempo.sovrapposizione(Double(s), fino, Orari.pausaInizio, Orari.pausaFine) : 0)
    }
}

/// Orari Lun–Ven, conservati sul dispositivo.
enum Orari {
    static let pausaInizio: Double = 780 // 13:00
    static let pausaFine: Double = 840 // 14:00
    private static let chiave = "slots-sched"

    static var predefiniti: [OrarioGiorno] {
        Array(repeating: OrarioGiorno(s: 480, e: 1140, pausa: true), count: 5)
    }

    /// Con un App Group configurato (serve l'iscrizione all'Apple Developer
    /// Program) app e widget condividono gli orari; senza, il widget usa
    /// quelli predefiniti 08:00–19:00.
    static var archivio: UserDefaults {
        if let gruppo = Bundle.main.object(forInfoDictionaryKey: "SlotsAppGroup") as? String,
           !gruppo.isEmpty,
           FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: gruppo) != nil,
           let d = UserDefaults(suiteName: gruppo) {
            return d
        }
        return .standard
    }

    static func carica() -> [OrarioGiorno] {
        guard let dati = archivio.data(forKey: chiave),
              let orari = try? JSONDecoder().decode([OrarioGiorno].self, from: dati),
              orari.count == 5
        else { return predefiniti }
        return orari
    }

    static func salva(_ orari: [OrarioGiorno]) {
        if let dati = try? JSONEncoder().encode(orari) {
            archivio.set(dati, forKey: chiave)
        }
    }

    /// Orario del giorno; nel weekend si usa quello del lunedì come riferimento.
    static func orarioDi(_ orari: [OrarioGiorno], giorno: Int) -> OrarioGiorno {
        orari[min(giorno, 4)]
    }
}

/// Conti della settimana lavorativa, usati dalla vista Settimana e dal widget.
struct Settimana {
    let giorno: Int
    let weekend: Bool
    let netti: [Double]
    let svoltoOggi: Double
    let restaOggi: Double
    let giorniRimasti: Int
    let totale: Double
    let trascorso: Double

    init(orari: [OrarioGiorno], data: Date) {
        giorno = Tempo.giornoSettimana(data)
        weekend = giorno >= 5
        netti = orari.map(\.netti)
        let minuti = Tempo.secondiDaMezzanotte(data) / 60
        svoltoOggi = weekend ? 0 : orari[giorno].svolti(fino: minuti)
        restaOggi = weekend ? 0 : max(0, (netti[giorno] - svoltoOggi).rounded(.up))
        giorniRimasti = weekend ? 0 : 4 - giorno
        totale = netti.reduce(0, +)
        trascorso = weekend ? totale : netti.prefix(giorno).reduce(0, +) + svoltoOggi
    }

    var nettoRimasto: Double { max(0, (totale - trascorso).rounded(.up)) }
    var percentuale: Int { totale > 0 ? Int((trascorso / totale * 100).rounded()) : 0 }

    var etichettaGiorni: String { giorniRimasti == 1 ? "giorno lavorativo" : "giorni lavorativi" }
}
