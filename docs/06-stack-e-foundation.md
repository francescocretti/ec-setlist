# Stack e Foundation

Scaffold fatto il 2026-12-05 (branch `feat/prova-metronomo`, piano in [features/prova-metronomo/plan.md](features/prova-metronomo/plan.md)). Le righe senza "(dopo)" sono già nel progetto.

## Stack

| Area | Scelta proposta | Perché |
|---|---|---|
| Piattaforma | Expo SDK 58.1.1, React Native 0.88.1, React 19.3.0, TypeScript 6.0.3 (il massimo accettato da typescript-eslint 8.70), solo Android, minimo API 31 | Decisione del 2026-12-05. Expo gestisce build, permessi e moduli nativi senza toccare Gradle a mano. |
| Navigazione | Expo Router (rotte in `src/app/`) | Una schermata per file, come gli indirizzi di ec-cash. |
| Dati | `expo-sqlite` con migrazioni versionate (`PRAGMA user_version`) | Relazioni brano–scaletta, ordinamento, transazioni; nessuna rete. |
| Elenchi riordinabili | `react-native-reorderable-list` su `react-native-gesture-handler` e `react-native-reanimated` | Trascinamento fluido nella scaletta; in Jest sostituito da un `FlatList`. |
| Data | `@react-native-community/datetimepicker` (dialogo di Android) | Data della scaletta senza una libreria di calendario. |
| Audio del metronomo | Modulo Expo nostro, `modules/metronome/`: Kotlin + C++ su Oboe 1.11.2 (AAudio). Il C++ genera i click nel flusso audio contando i campioni; JavaScript manda solo comandi e riceve gli eventi dei battiti al momento in cui escono. `react-native-audio-api` scartato: dipendenza più grande per un solo compito. | RNF-02: niente timer JavaScript, niente deriva. |
| Schermo acceso | `expo-keep-awake` | RF-21: nel Live e nella prova del metronomo. |
| Tutto schermo | `expo-status-bar` ed `expo-navigation-bar` (componenti `hidden` nel layout del Live) | RF-21. |
| Orientamento | `orientation: portrait` in `app.json` | Tutta l'app in verticale (decisione del 2026-12-05). |
| Swipe del Live | `PanResponder` di React Native | RF-25. I gesti di gesture-handler girano sui worklet, che in Jest non si caricano; il PanResponder si prova. |
| Esportazione (dopo) | `expo-file-system` e `expo-sharing`, `expo-document-picker` per l'import | RF-40, RF-41. |
| Icone | `@expo/vector-icons` (Ionicons) con `expo-font` | Barra in basso e ingranaggio; già nell'elenco dei moduli di Expo SDK 58. |
| Font (dopo) | Open Sans con `expo-font` | Identità ec-cash. |
| Test | Jest 30 con `jest-expo`, React Native Testing Library 14 (API asincrone) con `test-renderer` 1.3; test nativi C++ compilati con clang sul Mac (`yarn test:native`) | Vitest non è supportato bene da React Native; lo scheduler va provato senza telefono. |
| Tema scuro di sistema | `expo-system-ui` | Serve a `userInterfaceStyle: dark` su Android. |
| Aggiornamenti remoti | `expo-updates` disattivato | RNF-01, app offline. |
| Build | APK in locale: `expo prebuild` + Gradle (Android Studio) | Decisione del 2026-12-05. Nessun servizio esterno. |

## Struttura del codice

Organizzata per capacità (`STRUCT-FEATURE-001`), con le dipendenze esterne dietro porte del progetto (`STRUCT-PORT-001`):

```
src/
  app/                  rotte di Expo Router (solo composizione)
  root/                 radice di composizione: apre il database, crea gli adattatori
  features/
    brani/              modello, tap tempo, ricerca, porta SongRepository, schermate
    metronomo/          regole dei metri, porta audio, sessione del click, pallini
    prova-metronomo/    schermata delle misure, raggiungibile da Altro
    scalette/           modello, porta SetlistRepository, elenco, dati, elementi, scelta dei brani
    live/               scelta della scaletta, vista scaletta e vista brano, swipe, stato e ripresa
    backup/             esporta/importa (da fare)
  adapters/
    db/                 migrazioni e adattatori SQLite (expo-sqlite solo qui)
    metronome/          adattatore del modulo nativo
  ui/                   componenti condivisi (link indietro, intestazione delle schede, scelte a pulsanti, data, caricamento)
  theme/                colori, caratteri, misure (da ec-cash), colori e misure del palco, contrasto
```

La logica del metronomo che si può verificare senza audio (posizione in campioni di ogni battito, accenti, fine dell'attacco dopo le battute previste, BPM dal tap) è pura e testata. La generazione del suono vive nel modulo nativo e applica le stesse regole: il battito n cade al campione `round(n × 60 / BPM × frequenza)`, contato dall'inizio del flusso, mai sommando intervalli.

## Ambiente di sviluppo

Installato il 2026-12-05 sul Mac di sviluppo:

- JDK 17: `brew install openjdk@17` (la versione Zulu chiede la password di amministratore).
- Android Studio: `brew install --cask android-studio`.
- SDK in `~/Library/Android/sdk`: platform-tools, platform 36, build-tools 36, cmdline-tools (con `sdkmanager`). NDK e altre parti le scarica Gradle alla prima build.
- In `~/.zshrc`: `JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home`, `ANDROID_HOME=$HOME/Library/Android/sdk`, e `platform-tools` e `cmdline-tools/latest/bin` nel `PATH`.
- APK: `corepack yarn android:apk` rigenera `android/` da `app.json` (non versionata) e compila la release firmata.
- Firma: keystore `~/.android-keys/setlist.jks` (alias `setlist`, RSA 4096, 30 anni), password nel Portachiavi alla voce `setlist-upload-key`. Su un'altra macchina si possono usare `SETLIST_KEYSTORE` e `SETLIST_KEYSTORE_PASSWORD`. Lo script passa la firma a Gradle con le proprietà `android.injected.signing.*` attraverso l'ambiente: in `android/` e sulla riga di comando non resta niente.
  - **Il keystore non si perde:** senza, chi ha l'app non può aggiornarla e deve disinstallarla, perdendo i dati. La copia di riserva sta in 1Password, con la password.
  - Impronta SHA-256 del certificato: `FE:01:59:E3:CB:D2:32:91:D4:EB:53:7B:F6:85:14:97:B2:D1:F3:D1:09:08:66:86:91:36:D6:B8:16:01:76:AE`. Si controlla con `apksigner verify --print-certs`.
  - Un APK firmato con una chiave diversa non si installa sopra quello già presente: la prima volta va disinstallata l'app firmata con la chiave di debug.
- Release: dopo il merge su `main`, si compila l'APK da `main`, si crea il tag `vX.Y.Z` e la release "EC Setlist X.Y.Z" con `gh release create`, allegando l'APK come `ec-setlist.apk` (il nome a cui punta il README).

## Modulo nativo del metronomo

- `modules/metronome/` (Expo Modules API, Kotlin + C++ con Oboe). Lo scheduler (`android/src/main/cpp/core/`) non dipende da Android ed è provato sul Mac da `native-tests/`.
- Comandi: `start(pulsazioniAlMinuto, accenti, battute)` (battute 0 = continuo), `update(pulsazioniAlMinuto, accenti)` dalla battuta successiva, `stop()`, `getStats()` per le misure della prova.
- Le regole musicali (quante pulsazioni per battuta, quali accentate, varianti del 6/8) stanno in TypeScript, in `src/features/metronomo/clickPattern.ts`: il motore riceve solo pulsazioni e accenti.
- Eventi verso JavaScript: `onBeat({ bar, pulseInBar, accent, pulseIndex })` quando il click esce dall'uscita audio (tempo di presentazione di Oboe, che include la latenza della cuffia), `onEnded` alla fine dell'attacco, `onInterrupted` se l'uscita audio si perde.
- Tre suoni del click (forte, secondario, normale) sintetizzati in memoria all'apertura del flusso audio: nessuna lettura da disco durante il click.
- Nessun requisito della Foundation vieta il codice nativo; il confinamento in `modules/metronome/` è una regola del progetto, scritta in `AGENTS.md`.

## Software Engineering Foundation

La Foundation 3.1.0 supporta solo progetti TypeScript web (React+Vite, Fastify, Nest, Supabase): React Native non è tra i profili. Il generatore `bootstrap-web-project` non si può usare così com'è: abbiamo generato un progetto React+Vite di riferimento, preso tutti gli strumenti condivisi (configurazioni ESLint, TypeScript, controllo del registro, premerge, knip, dependency-cruiser, secretlint, husky, commitlint) senza modificarli, e sostituito solo la parte Vite con Expo. Il profilo registrato in `.engineering-foundation.yml` è `expo`.

### Si applica com'è

- **Core** (`CORE-*`): contratti espliciti ai confini, gestione degli errori, costanti con nome, funzioni freccia, complessità limitata, debito visibile, soppressioni motivate.
- **TypeScript** (`TS-*`): `strict`, niente `any` non contenuti, stati del dominio modellati (es. la modalità del click come unione di letterali).
- **Struttura** (`STRUCT-*`): per capacità, confini espliciti, porte per database e audio, nomi del dominio.
- **Test** (`TEST-*`): comando di test funzionante, test del comportamento osservabile, deterministici, mock solo delle porte nostre.
- **Git** (`GIT-*`): modifiche piccole, Conventional Commits (come ec-cash), hook veloci, niente segreti nella storia.
- **Registro del progetto** (`RECORD-*`): `.engineering-foundation.yml`, `docs/exceptions.yml` con scadenze, piani in `docs/features/`.
- **Dipendenze** (`DEP-*`): Yarn via Corepack, runtime fissato, lockfile, dipendenze di produzione giustificate, ESLint come formattatore.
- **Comandi**: `lint`, `lint:fix`, `typecheck`, `test`, `build`, `validate`, `premerge`.

### Si adatta

| Regola | Come la applichiamo | Dove |
|---|---|---|
| Profilo React+Vite (`REACT-*`) | Sostituito dal profilo `expo` descritto qui: struttura per capacità e test a livelli sì, regole Vite e browser no. | `.engineering-foundation.yml`, `docs/foundation/README.md` |
| Test con Vitest | Jest + `jest-expo` + Testing Library; in più i test nativi C++. Il comando `test` li esegue tutti e traduce le opzioni di copertura di Vitest che `premerge` gli passa in quelle di Jest. | `package.json`, `scripts/test.mjs`, `jest.config.js` |
| `A11Y-TEST-AXE-001` | Eccezione: niente DOM, niente axe. Compensata da test per ruolo ed etichetta e da Accessibility Scanner e TalkBack prima di ogni versione. | `docs/exceptions.yml` |
| `A11Y-TEST-STATIC-001` | Eccezione: jsx-a11y resta attivo ma non vede i componenti React Native. Compensata dai test di accessibilità. | `docs/exceptions.yml` |
| `A11Y-REFLOW-001` | Eccezione: niente orizzontale, l'app è bloccata in verticale. Compensata da layout che scorrono e dalla prova con il carattere di sistema più grande. | `docs/exceptions.yml` |
| Sicurezza | R1: nessuna autenticazione, nessuna rete, nessun dato personale. | `.engineering-foundation.yml` |
| CI | Nessuna per ora: hook locali (husky, lint-staged, commitlint) e `validate` / `premerge`. | — |
| `build` | `expo export --platform android` controlla il bundle JavaScript; l'APK si compila a parte con `android:apk`, troppo lento per il gate. | `package.json` |
| Numeri letterali | Regola applicata com'è: i valori stanno nei file `*.constants.ts`, i metri della schermata sono etichette (`'6/8'`). | `src/**` |
