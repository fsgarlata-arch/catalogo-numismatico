import Foundation

/// Funzioni di formattazione condivise da app e widget.
/// I tempi della giornata sono in minuti dalla mezzanotte, come nel design.
enum Tempo {
    static let giorni = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"]
    static let giorniBrevi = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"]
    static let mesi = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
                       "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"]

    static func pad(_ n: Int) -> String { n < 10 ? "0\(n)" : "\(n)" }

    /// 630 → "10:30"
    static func hm(_ minuti: Double) -> String {
        let t = Int(minuti.rounded(.down))
        return pad(t / 60) + ":" + pad(t % 60)
    }

    static func hm(_ minuti: Int) -> String { hm(Double(minuti)) }

    /// 90 → "1 h 30 min", 20 → "20 min"
    static func parole(_ minuti: Double) -> String {
        let t = Int(minuti.rounded())
        let h = t / 60, r = t % 60
        if h == 0 { return "\(r) min" }
        return r == 0 ? "\(h) h" : "\(h) h \(r) min"
    }

    static func parole(_ minuti: Int) -> String { parole(Double(minuti)) }

    /// Secondi → "mm:ss"
    static func mmss(_ secondi: Double) -> String {
        let t = Int(secondi.rounded(.down))
        return pad(t / 60) + ":" + pad(t % 60)
    }

    /// Lunedì = 0 … Domenica = 6
    static func giornoSettimana(_ data: Date) -> Int {
        (Calendar.current.component(.weekday, from: data) + 5) % 7
    }

    static func secondiDaMezzanotte(_ data: Date) -> Double {
        data.timeIntervalSince(Calendar.current.startOfDay(for: data))
    }

    static func giornoEMese(_ data: Date) -> String {
        let c = Calendar.current
        return "\(c.component(.day, from: data)) \(mesi[c.component(.month, from: data) - 1])"
    }

    /// "Lunedì 7 dicembre"
    static func dataEstesa(_ data: Date) -> String {
        giorni[giornoSettimana(data)] + " " + giornoEMese(data)
    }

    static func sovrapposizione(_ a1: Double, _ a2: Double, _ b1: Double, _ b2: Double) -> Double {
        max(0, min(a2, b2) - max(a1, b1))
    }
}

/// Stato della mezz'ora in corso: è il cuore dell'app.
struct Mezzora {
    /// Inizio della mezz'ora, in minuti dalla mezzanotte.
    let inizio: Double
    /// Secondi che mancano alla fine.
    let restanti: Double

    init(secondi: Double) {
        inizio = (secondi / 60 / 30).rounded(.down) * 30
        restanti = max(0, (inizio + 30) * 60 - secondi)
    }

    init(data: Date) { self.init(secondi: Tempo.secondiDaMezzanotte(data)) }

    var fine: Double { inizio + 30 }
    /// Quanto resta, da 1 (appena iniziata) a 0.
    var frazione: Double { restanti / 1800 }
    var minutiRestanti: Int { Int((restanti / 60).rounded(.up)) }
    /// Ultimi 10 minuti.
    var attenzione: Bool { restanti <= 600 }
    /// Ultimi 5 minuti.
    var urgente: Bool { restanti < 300 }
}
