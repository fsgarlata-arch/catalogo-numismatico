import EventKit
import SwiftUI

/// Una riunione di oggi, letta dal Calendario di iOS.
struct Impegno: Identifiable, Hashable {
    let id: String
    let titolo: String
    /// Inizio e fine in minuti dalla mezzanotte.
    let s: Double
    let e: Double
    let inizio: Date
    let colore: Int
    let calendario: String
    let luogo: String
    let avviso: String

    var durata: Double { e - s }
    func inCorso(_ minuti: Double) -> Bool { minuti >= s && minuti < e }
}

enum Calendario {
    static let archivio = EKEventStore()

    static var stato: EKAuthorizationStatus { EKEventStore.authorizationStatus(for: .event) }
    static var autorizzato: Bool { stato == .fullAccess }

    static func richiediAccesso() async -> Bool {
        (try? await archivio.requestFullAccessToEvents()) ?? false
    }

    /// Le riunioni del giorno, escluse quelle "tutto il giorno".
    static func impegni(del giorno: Date) -> [Impegno] {
        guard autorizzato else { return [] }
        let cal = Calendar.current
        let inizio = cal.startOfDay(for: giorno)
        guard let fine = cal.date(byAdding: .day, value: 1, to: inizio) else { return [] }
        let filtro = archivio.predicateForEvents(withStart: inizio, end: fine, calendars: nil)
        // Ogni calendario ha sempre lo stesso dei quattro colori del design.
        let calendari = archivio.calendars(for: .event).map(\.calendarIdentifier).sorted()

        return archivio.events(matching: filtro)
            .filter { !$0.isAllDay }
            .sorted { $0.startDate < $1.startDate }
            .map { ev in
                let idCal = ev.calendar?.calendarIdentifier ?? ""
                return Impegno(
                    id: (ev.eventIdentifier ?? UUID().uuidString) + "-\(ev.startDate.timeIntervalSince1970)",
                    titolo: (ev.title ?? "").isEmpty ? "Senza titolo" : ev.title,
                    s: max(0, ev.startDate.timeIntervalSince(inizio) / 60),
                    e: min(1440, ev.endDate.timeIntervalSince(inizio) / 60),
                    inizio: ev.startDate,
                    colore: (calendari.firstIndex(of: idCal) ?? 0) % Colori.palette.count,
                    calendario: ev.calendar?.title ?? "—",
                    luogo: (ev.location ?? "").isEmpty ? "—" : ev.location!,
                    avviso: descriviAvviso(ev.alarms?.first)
                )
            }
    }

    private static func descriviAvviso(_ avviso: EKAlarm?) -> String {
        guard let avviso else { return "Nessuno" }
        let minuti = Int((-avviso.relativeOffset / 60).rounded())
        if minuti <= 0 { return "All'inizio" }
        if minuti % 60 == 0 { return minuti == 60 ? "1 ora prima" : "\(minuti / 60) ore prima" }
        return minuti == 1 ? "1 minuto prima" : "\(minuti) minuti prima"
    }

    /// Apre l'app Calendario sul giorno (o sulla riunione) indicato.
    static func url(per data: Date = .now) -> URL {
        URL(string: "calshow:\(data.timeIntervalSinceReferenceDate)")!
    }
}
