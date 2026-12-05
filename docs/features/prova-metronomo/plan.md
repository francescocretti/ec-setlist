---
issue: "nessuno (progetto senza issue tracker): docs/07-domande-aperte.md, prova tecnica"
# draft: under analysis; ready: analysis complete, no blocking question;
# in-progress: being implemented; done: merged; superseded: overtaken before
# it was implemented, with superseded-by naming the decision or plan.
status: done
risk-reassessment: "no: suono generato in locale, nessuna rete, nessun dato salvato, nessun permesso nuovo"
---

# Plan — Prova tecnica del metronomo nativo

## Goal

Verificare sul telefono vero, prima di scrivere le schermate dell'app, che il
metronomo nativo rispetti RNF-02 (nessuna deriva, jitter sotto 1 ms) e RNF-03
(click entro 150 ms dal tocco), con cuffia cablata e Bluetooth, e far
ascoltare le varianti del 6/8 per decidere quale usare. Nasce anche lo
scaffold del progetto con la Foundation adattata a Expo.

## Verified context

- Stack deciso: Expo con TypeScript, solo Android, Yarn, build locale
  (`docs/02-decisioni.md`, 2026-12-05).
- Expo SDK 58.1.1, React Native 0.88.1, React 19.3.0 (template
  `blank-typescript`, verificato con `create-expo-app` il 2026-12-05).
- typescript-eslint 8.70.0 accetta TypeScript `>=4.8.4 <6.1.0`
  (`node_modules/typescript-eslint/package.json`): TypeScript fissato a 6.0.3.
- Oboe 1.11.2 è l'ultima versione su Google Maven (verificato il 2026-12-05).
- NDK di React Native 0.88: 27.1.12297006
  (`node_modules/react-native/gradle/libs.versions.toml`).
- Telefono di riferimento Pixel 7a con Android 17; minimo Android 12 (API 31).
- La Foundation 3.1.0 non ha un profilo React Native: il controllo del
  registro accetta un profilo dichiarato dal progetto
  (`.config/foundation/check-foundation.mjs`, controllo `profiles`).

## Decisions

- Modulo nativo scritto da noi (Expo Modules API, Kotlin + C++ su Oboe), non
  `react-native-audio-api`: un solo compito, controllo completo del tempo,
  nessuna dipendenza in più per JavaScript.
- Lo scheduler C++ non dipende da Android ed è testato sul Mac
  (`corepack yarn test:native`). Il battito n del tempo corrente cade al frame
  `ancora + round((n − n_ancora) × frame_per_battito)`: gli intervalli non si
  sommano mai.
- Un cambio di tempo o di metro durante il click si applica dalla battuta
  successiva (RF-06), ancorando il nuovo tempo su quella stanghetta.
- JavaScript manda solo comandi e riceve gli eventi dei battiti quando il
  suono esce (tempo di presentazione da `getTimestamp`), per l'indicatore
  visivo; il suono non aspetta mai JavaScript.
- Le regole musicali (pattern di pulsazioni e accenti per metro, varianti del
  6/8) stanno in TypeScript (`src/features/metronomo/clickPattern.ts`); il
  motore nativo riceve solo pulsazioni al minuto e accenti.
- Partenza del 6/8: BPM sulla semiminima, click su tutte le crome, accento
  sulla 1 e accento leggero sulla 4. La schermata di prova fa ascoltare anche
  semiminima puntata e solo battiti principali. Decide il musicista
  ascoltando.
- Se l'uscita audio si perde (cuffia scollegata), il click si ferma e la
  schermata lo dice (RF-3B, proposta).
- Nome del pacchetto Android provvisorio: `com.electriccircus.setlist`.

## Out of scope

- Le schermate dell'app (archivio, scalette, Live): arrivano dopo la prova.
- Expo Router, database, esportazione.
- La compensazione della latenza Bluetooth nell'indicatore visivo è già data
  dal tempo di presentazione; la sua verifica fine è manuale.

## Invariants

- Nessun timer JavaScript decide quando suona un click (RNF-02).
- Nessuna deriva: lo scarto in frame tra battito previsto e battito generato
  è zero per qualunque dimensione dei callback (test nativi).
- Nessun permesso di rete richiesto dalla funzione (RNF-01); `expo-updates`
  disattivato.
- Requisiti Foundation toccati: STRUCT-PORT-001 (porta `MetronomePort`,
  adattatore in `src/adapters/`), CORE-CONSTANT-001, TS-MODEL-001,
  TEST-BEHAVIOR-001, A11Y-TEST-COMPONENT-001, DEP-MINIMAL-001,
  RECORD-EXCEPTION-001.

## Files and commits

1. `chore: scaffold Expo con la Software Engineering Foundation` —
   `package.json`, `yarn.lock`, configurazioni (`.config/`, ESLint,
   TypeScript, Jest, knip, dependency-cruiser, husky, commitlint), `app.json`,
   `AGENTS.md`, `.engineering-foundation.yml`, `docs/foundation/`,
   `docs/features/`, `docs/exceptions.yml`, `assets/`.
2. `feat(metronomo): motore nativo senza deriva su Oboe` —
   `modules/metronome/**`, `scripts/test-native.mjs`.
3. `feat(metronomo): pattern dei metri e schermata di prova` —
   `src/**`, `index.ts`, `scripts/build-apk.mjs`.
4. `docs: piano della prova tecnica e stack aggiornato` — questo piano,
   `docs/06-stack-e-foundation.md`, `docs/02-decisioni.md`.

## Acceptance

- [x] Battiti esatti al frame per 10 minuti a 60, 133 e 200 BPM con callback irregolari — auto: native-tests `testNoDriftOverTenMinutes`
- [x] Attacco di 2 battute che termina alla fine della seconda battuta — auto: native-tests `testCountInPlaysTwoBarsThenEnds`
- [x] Cambio di tempo applicato alla battuta successiva, poi senza deriva — auto: native-tests `testUpdateAppliesOnTheNextBarLine`
- [x] Pattern di metri e varianti del 6/8 — auto: `clickPattern.test.ts`
- [x] Schermata: avvio, continuo, cambio BPM senza riavvio, fine attacco, cuffia scollegata, errore audio — auto: `ProvaMetronomoScreen.test.tsx`
- [x] APK release compilato in locale — auto: `corepack yarn android:apk`
- [ ] Nessuno scarto che cresce a salti e xrun a zero in 10 minuti di continuo sul Pixel 7a, cuffia cablata — manual: musicista (2026-12-05, altoparlante: 10:31, scarto massimo 0,74 ms, 0 xrun, 0,0 ppm; manca la prova con la cuffia cablata)
- [x] Stessa prova con cuffia Bluetooth; i pallini coincidono con il suono — manual: musicista (2026-12-05, Pixel 7a)
- [ ] Click entro 150 ms dal tocco con cuffia cablata (a orecchio) — manual: musicista
- [ ] Scelta della variante del 6/8 dopo l'ascolto, registrata in `docs/02-decisioni.md` — manual: musicista
- [ ] Scollegando la cuffia il click si ferma e non esce dall'altoparlante — manual: musicista
- [ ] L'app si installa e parte su Android 12 — manual: musicista
- [ ] TalkBack annuncia cuffia scollegata, cambio rifiutato, errore audio e audio non partito — manual: musicista

Le prove manuali ancora aperte passano al piano della funzione successiva
(archivio dei brani) e vanno fatte prima della prima versione da usare dal
vivo (decisione del 2026-12-05).

## Tests

- Nativi (C++ sul Mac): intervalli esatti a 120 BPM, nessuna deriva su 10
  minuti con callback casuali, accenti del 6/8, attacco, cambio di tempo alla
  stanghetta, stop, forma del suono del click.
- Unitari (Jest): pattern per metri semplici, 6/8 nelle quattro varianti,
  12/8, 7/8, 5/8, 3/8, BPM e metri non validi; lettura dei metri; formato
  delle misure.
- Componente (Testing Library, porta finta): flussi della schermata di prova.

## Blocking questions

## Changes during implementation

- `@react-native/jest-preset` aggiunto: `jest-expo` 58 lo richiede come
  dipendenza peer.
- Testing Library 14 ha API asincrone (`await render`, `await fireEvent`) e
  richiede `test-renderer` 1.3 per React 19.3.
- `eslint-plugin-react-refresh` resta tra le dipendenze di sviluppo anche se
  non usato: lo importa `.config/eslint/react.mjs`, file della Foundation.
- `expo-system-ui` aggiunto (serve a `userInterfaceStyle: dark` su Android) e
  `expo-updates` disattivato in `app.json`, entrambi segnalati da knip.
- I metri della schermata sono etichette (`'6/8'`) lette da `parseMetre`:
  la Foundation vieta i numeri letterali fuori dai file di costanti.
- La misura dello scarto si azzera solo quando cambia il tempo (ogni evento
  porta il tempo con cui è stato generato), così copre tutto il continuo.
- Dopo la revisione: `MetronomePort.update` restituisce l'esito; se il motore
  rifiuta un cambio durante il click, il click si ferma e la schermata lo dice
  (mai un BPM a schermo diverso da quello che suona). Il modulo Kotlin libera
  il motore solo dopo che il ciclo di lettura degli eventi è terminato.
- `.gitignore` ignora solo la cartella `android/` generata alla radice, non
  i sorgenti di `modules/metronome/android/`.
- Seconda revisione:
  - ogni partenza ha un numero, stampato sui suoi eventi: il motore scarta
    quelli delle partenze precedenti;
  - ogni partenza e ogni cambio hanno un numero di sequenza, stampato sui
    battiti: i pallini disegnano il pattern che suona, non quello scelto;
  - la sessione ignora i battiti quando il click non suona;
  - il confine nativo rifiuta tempi non finiti o sopra 900 pulsazioni al
    minuto (`isPlayable`, limite condiviso con `MAX_PULSES_PER_MINUTE`);
  - un errore nel ciclo Kotlin che inoltra gli eventi ferma il click e manda
    `onError`;
  - ogni nuovo avviso è annunciato a TalkBack con `announceForAccessibility`,
    anche lo stesso errore due volte di fila;
  - la radice di composizione è in `src/root/`: `src/app/` resta alle rotte
    di Expo Router.
- Test nativi: le regole che si possono provare sul Mac stanno nello
  scheduler (`isPlayable`, numero di partenza e di sequenza sugli eventi) e
  hanno test host. Restano senza test automatico solo le parti che
  richiedono Android: il flusso Oboe, il filtro degli eventi in
  `OboeEngine::poll`, JNI e il modulo Kotlin. Si verificano sul Pixel 7a con
  le prove manuali.
- Terza e quarta revisione:
  - la fine dell'attacco ferma il motore dentro `poll`, sotto il lock di
    `start`; l'evento porta la sequenza e l'adattatore scarta quello di una
    partenza già sostituita;
  - una partenza fallita chiude il flusso; una partenza dopo una
    disconnessione non ancora letta apre un flusso nuovo;
  - gli errori audio vanno nel log di Android (tag `Metronome`), con il
    risultato di Oboe o l'eccezione;
  - gli accenti si distinguono anche per dimensione e TalkBack legge la riga
    dei pallini come un solo elemento;
  - il pulsante CLICK ha un'altezza minima, non fissa.
- `premerge` chiama `yarn test` con le opzioni di copertura di Vitest:
  `scripts/test.mjs` le traduce in quelle di Jest e poi esegue i test nativi.
  L'ambito della copertura (`collectCoverageFrom` in `jest.config.js`) è il
  sorgente TypeScript; C++ e Kotlin restano ai test nativi e alle prove
  manuali.

## Pull request description

Scaffold del progetto con la Software Engineering Foundation adattata a Expo
e prova tecnica del metronomo nativo: motore C++ su Oboe senza deriva,
pattern dei metri con le varianti del 6/8, schermata di prova con le misure.
Da verificare a mano sul Pixel 7a: i punti manuali della sezione Acceptance.
