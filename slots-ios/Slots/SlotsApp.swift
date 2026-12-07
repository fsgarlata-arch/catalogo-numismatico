import SwiftUI

@main
struct SlotsApp: App {
    @StateObject private var orari = OrariModel()
    @StateObject private var calendario = CalendarioModel()
    @Environment(\.scenePhase) private var fase

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(orari)
                .environmentObject(calendario)
                .tint(Colori.accento)
                .onChange(of: fase) { _, nuova in
                    // Al ritorno nell'app: il permesso o gli eventi possono essere cambiati.
                    if nuova == .active { calendario.aggiorna() }
                }
        }
    }
}
