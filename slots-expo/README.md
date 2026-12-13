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

## Averla sempre disponibile (account Expo gratuito)

Con un account Expo l'app si pubblica sui server di Expo (EAS Update) e non
serve più tenere acceso il Mac. Il piano gratuito basta.

1. Crea l'account su https://expo.dev/signup (anche con GitHub) e accedi
   con lo stesso account in Expo Go sull'iPhone.
2. Sul Mac, in `slots-expo`:

   ```bash
   npx expo login
   ```

   ```bash
   npx eas-cli@latest init
   ```

   ```bash
   npx eas-cli@latest update:configure
   ```

   ```bash
   npx eas-cli@latest update --branch main --environment preview --platform ios --message "Prima versione"
   ```

   `init` collega la cartella a un progetto "slots" nel tuo account;
   `update:configure` aggiorna `app.json` (fai poi il commit delle
   modifiche); `update` pubblica l'app.
3. Apri Slots da Expo Go (scheda dei progetti) o dalla pagina
   dell'aggiornamento su expo.dev.

Dopo una modifica all'app basta rilanciare l'ultimo comando (`--platform ios`
serve perché la versione web richiederebbe pacchetti in più).

Il progetto è già collegato all'account `fsgarlata2` (vedi `app.json`):
https://expo.dev/accounts/fsgarlata2/projects/slots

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
