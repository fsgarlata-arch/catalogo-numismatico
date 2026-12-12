# Slots con Expo

La giornata lavorativa divisa in mezz'ore, con il conto alla rovescia di
quella in corso. Versione React Native (Expo SDK 58) del design "Slots":
gira sull'iPhone dentro **Expo Go**, senza Xcode e senza Apple Developer
Program.

- **Oggi**: orologio, anello della mezz'ora (blu, arancio negli ultimi 10
  minuti, rosso negli ultimi 5), fine giornata e linea del tempo con le
  riunioni vere del Calendario.
- **Riunione**: dettaglio, una barra per ogni mezz'ora, "Apri in Calendario"
  apre proprio quell'evento.
- **Settimana**: giorni e ore lavorative rimaste; "Orari" per impostare
  inizio, fine e pausa di ogni giorno (salvati sul telefono).
- **StandBy**: vista scura da comodino, si può girare in orizzontale, tiene
  lo schermo acceso; modalità Notte rossa, luna nel weekend.

## Provarla sull'iPhone

1. Sull'iPhone installa **Expo Go** dall'App Store.
2. Sul Mac (serve solo Node.js):

   ```bash
   cd slots-expo && npm install && npx expo start
   ```

3. Inquadra il codice QR che compare nel Terminale con la **Fotocamera**
   dell'iPhone: si apre in Expo Go. Al primo avvio concedi l'accesso al
   Calendario.

Mac e iPhone devono essere sulla stessa rete Wi‑Fi. Se non si collega, usa
`npx expo start --tunnel`.

L'app resta disponibile finché `expo start` è in esecuzione sul Mac.

## Note

- Expo Go supporta solo l'ultima versione di Expo. Se un giorno dice che il
  progetto è troppo vecchio: `npx expo install expo@latest --fix`.
- Widget e StandBy di iOS richiedono un'app compilata (vedi `slots-ios/`).
- Il Calendario usa `expo-calendar/legacy`: la nuova API di expo-calendar
  non funziona ancora in Expo Go.

## Controlli

```bash
npm run typecheck
```
