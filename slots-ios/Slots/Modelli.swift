import EventKit
import SwiftUI
import WidgetKit

/// Gli orari della settimana, salvati a ogni modifica.
@MainActor
final class OrariModel: ObservableObject {
    @Published var orari: [OrarioGiorno] {
        didSet {
            Orari.salva(orari)
            WidgetCenter.shared.reloadAllTimelines()
        }
    }

    init() { _orari = Published(initialValue: Orari.carica()) }

    func ripristina() { orari = Orari.predefiniti }
}

/// Accesso al Calendario e scelta di usarlo o no.
@MainActor
final class CalendarioModel: ObservableObject {
    @Published private(set) var stato = Calendario.stato
    /// L'utente può scegliere di usare l'app senza Calendario.
    @Published var attivo: Bool {
        didSet { UserDefaults.standard.set(attivo, forKey: "slots-calendario") }
    }

    private var cache: (giorno: Date, impegni: [Impegno])?

    init() {
        _attivo = Published(initialValue: UserDefaults.standard.object(forKey: "slots-calendario") as? Bool ?? true)
        NotificationCenter.default.addObserver(forName: .EKEventStoreChanged, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.aggiorna() }
        }
    }

    var autorizzato: Bool { stato == .fullAccess }
    var mostra: Bool { attivo && autorizzato }
    var negato: Bool { stato == .denied || stato == .restricted }

    /// Le riunioni del giorno; rilette solo quando cambia il giorno o il Calendario.
    func impegni(per data: Date) -> [Impegno] {
        guard mostra else { return [] }
        let giorno = Calendar.current.startOfDay(for: data)
        if let cache, cache.giorno == giorno { return cache.impegni }
        let impegni = Calendario.impegni(del: data)
        cache = (giorno, impegni)
        return impegni
    }

    func aggiorna() {
        stato = Calendario.stato
        cache = nil
        objectWillChange.send()
        WidgetCenter.shared.reloadAllTimelines()
    }

    /// Chiede il permesso la prima volta; se è stato negato apre Impostazioni.
    func collega() async {
        attivo = true
        if stato == .notDetermined {
            _ = await Calendario.richiediAccesso()
            aggiorna()
        } else if !autorizzato, let url = URL(string: UIApplication.openSettingsURLString) {
            await UIApplication.shared.open(url)
        }
    }
}
