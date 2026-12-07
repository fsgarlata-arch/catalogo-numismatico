# Slots

La giornata lavorativa divisa in mezz'ore, con il conto alla rovescia di quella in corso.
È la versione web del design "Slots": quattro viste raggiungibili dal controllo in alto.

- **Oggi**: orologio, anello della mezz'ora (blu, arancio negli ultimi 10 minuti, rosso negli ultimi 5), avanzamento della giornata e linea del tempo con le riunioni.
- **Riunione**: dettaglio di una riunione, con una barra per ogni mezz'ora.
- **Settimana**: giorni lavorativi rimasti, ore nette e orari di ogni giorno (pulsante "Orari", salvati sul dispositivo).
- **StandBy**: vista scura da comodino, con modalità Notte in rosso; nel weekend mostra la luna.

Le riunioni sono d'esempio (`src/dati/impegni.ts`): un'app web non può leggere il Calendario di iOS.

```bash
npm install
npm run dev
```
