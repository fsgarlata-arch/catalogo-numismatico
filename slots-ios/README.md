# Slots per iPhone e iPad

L'app nativa (SwiftUI) del design "Slots": la giornata lavorativa divisa in
mezz'ore, con il conto alla rovescia di quella in corso. Contiene:

- **App**: Oggi, Riunione, Settimana (con gli orari di ogni giorno) e
  StandBy (vista da comodino, con modalità Notte e luna nel weekend).
  Le riunioni sono quelle vere del Calendario di iOS.
- **Widget**: piccolo e medio per la schermata Home, tondo e rettangolare per
  la schermata di blocco. Il widget piccolo è anche quello che iOS mostra in
  modalità StandBy, con l'iPhone in carica e in orizzontale.

Serve iOS/iPadOS 17 o successivo.

## 1. Aprire il progetto sul Mac

Il progetto Xcode si genera da `project.yml` con XcodeGen:

```bash
brew install xcodegen
```

```bash
cd slots-ios && xcodegen && open Slots.xcodeproj
```

## 2. Provarla sul tuo iPad (basta l'Apple ID gratuito)

1. In Xcode › Settings › Accounts aggiungi il tuo Apple ID.
2. In `project.yml` sostituisci `com.esempio` con un identificativo tuo
   (es. `com.tuonome`) nelle righe `bundleIdPrefix` e `BUNDLE_ID_BASE`,
   poi rilancia `xcodegen`.
3. Seleziona il progetto Slots › scheda **Signing & Capabilities** e scegli
   il tuo team sia per **Slots** sia per **SlotsWidget**.
4. Collega l'iPad con il cavo, sceglilo in alto come destinazione e premi ▶︎.
5. La prima volta, sull'iPad: Impostazioni › Generali › VPN e gestione
   dispositivi › autorizza il tuo profilo sviluppatore. Su iPadOS 16+ serve
   anche attivare Impostazioni › Privacy e sicurezza › Modalità sviluppatore.

Con l'Apple ID gratuito l'app installata scade dopo 7 giorni: basta
reinstallarla da Xcode.

## 3. Pubblicarla sull'App Store

Serve l'iscrizione all'Apple Developer Program (99 € l'anno).

1. Facoltativo ma consigliato: per far vedere al widget gli orari che imposti
   nell'app, metti in `APP_GROUP` un valore come `group.com.tuonome.slots`,
   togli il commento alle due righe `entitlements` in `project.yml` e
   rilancia `xcodegen`.
2. Su [App Store Connect](https://appstoreconnect.apple.com) crea una nuova
   app con lo stesso bundle ID.
3. In Xcode: destinazione **Any iOS Device**, poi Product › Archive ›
   Distribute App › App Store Connect.
4. In App Store Connect aggiungi screenshot (iPhone 6,9" e iPad 13"),
   descrizione, URL della privacy policy e invia in revisione.

La privacy policy può dire semplicemente che l'app legge il Calendario solo
sul dispositivo e non raccoglie né invia dati: è quello che fa
(`PrivacyInfo.xcprivacy` lo dichiara già).
