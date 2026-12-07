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

## Installarla sull'iPhone (senza Xcode)

1. Pubblicala online, ad esempio su [Vercel](https://vercel.com) (gratis):
   *Add New › Project*, importa il repository da GitHub e in
   **Root Directory** scegli `slots`. Vercel riconosce Vite da solo.
2. Sull'iPhone apri l'indirizzo che ti dà Vercel con **Safari**.
3. Tocca **Condividi › Aggiungi alla schermata Home**.

Si apre a schermo intero con la sua icona e funziona anche offline.
