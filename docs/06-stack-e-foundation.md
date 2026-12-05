# Stack e Foundation

Proposta, da confermare prima dello scaffold.

## Stack

| Area | Scelta proposta | Perché |
|---|---|---|
| Piattaforma | React Native con Expo (SDK stabile più recente), TypeScript, solo Android | Decisione del 2026-12-05. Expo gestisce build, permessi e moduli nativi senza toccare Gradle a mano. |
| Navigazione | Expo Router | Una schermata per file, come gli indirizzi di ec-cash. |
| Dati | `expo-sqlite` con migrazioni versionate | Relazioni brano–scaletta, ordinamento, transazioni; nessuna rete. |
| Audio del metronomo | Motore nativo: **modulo Expo in Kotlin/C++ su Oboe (AAudio)** che genera i click direttamente nel flusso audio, contando i campioni. JavaScript manda solo comandi (avvia attacco, avvia continuo, ferma, con BPM e metro) e riceve gli eventi dei battiti per l'indicatore visivo. Alternativa da confrontare nella prova tecnica: `react-native-audio-api` (motore C++ nativo, scheduling al campione). | RNF-02: niente timer JavaScript, niente deriva. Il motore audio non dipende dal thread di JavaScript né dall'interfaccia. |
| Schermo acceso | `expo-keep-awake` | RF-21. |
| Tutto schermo | `expo-navigation-bar` e `expo-status-bar` | RF-21. |
| Orientamento | `expo-screen-orientation` | RNF-09. |
| Gesti | `react-native-gesture-handler` e `react-native-reanimated` | Swipe del live, trascinamento nelle scalette. |
| Esportazione | `expo-file-system` e `expo-sharing`, `expo-document-picker` per l'import | RF-40, RF-41. |
| Font | Open Sans con `expo-font` | Identità ec-cash. |
| Test | Jest con `jest-expo` e React Native Testing Library | Vitest non è supportato bene da React Native. |
| Build | APK in locale: `expo prebuild` + Gradle (Android Studio) | Decisione del 2026-12-05. Nessun servizio esterno. |

## Struttura del codice

Organizzata per capacità (`STRUCT-FEATURE-001`), con le dipendenze esterne dietro porte del progetto (`STRUCT-PORT-001`):

```
src/
  app/                  rotte di Expo Router (solo composizione)
  features/
    brani/              archivio, modulo del brano
    scalette/           elenco, editor
    live/               scelta, esecuzione, ripresa
    metronomo/          logica pura (battute, accenti, tap tempo) + porta audio
    backup/             esporta/importa
  lib/
    db/                 porta del database, migrazioni, adattatore SQLite
    audio/              adattatore del motore audio
  theme/                colori, caratteri, misure (da ec-cash)
```

La logica del metronomo che si può verificare senza audio (posizione in campioni di ogni battito, accenti, fine dell'attacco dopo le battute previste, BPM dal tap) è pura e testata. La generazione del suono vive nel modulo nativo e applica le stesse regole: il battito n cade al campione `round(n × 60 / BPM × frequenza)`, contato dall'inizio del flusso, mai sommando intervalli.

### Modulo nativo del metronomo

- `modules/metronome/` (Expo Modules API, Kotlin + C++ con Oboe), con test nativi sulla posizione dei battiti.
- Comandi: `start({ bpm, numeratore, denominatore, modalità, battuteAttacco })`, `stop()`.
- Eventi verso JavaScript: `beat({ indice, battuta, accentato })`, `ended()` alla fine dell'attacco. Gli eventi servono solo all'indicatore visivo: un ritardo dell'interfaccia non sposta mai il suono.
- Suoni del click (accentato e normale) caricati in memoria all'avvio, nessuna lettura da disco durante il click.
- Il modulo nativo è un'eccezione alla regola "solo TypeScript" della Foundation, da registrare.

## Software Engineering Foundation

La Foundation 3.1.0 supporta solo progetti TypeScript web (React+Vite, Fastify, Nest, Supabase): React Native non è tra i profili. Il generatore `bootstrap-web-project` non si può usare così com'è. Proposta: applichiamo a mano le regole condivise e registriamo le differenze.

### Si applica com'è

- **Core** (`CORE-*`): contratti espliciti ai confini, gestione degli errori, costanti con nome, funzioni freccia, complessità limitata, debito visibile, soppressioni motivate.
- **TypeScript** (`TS-*`): `strict`, niente `any` non contenuti, stati del dominio modellati (es. la modalità del click come unione di letterali).
- **Struttura** (`STRUCT-*`): per capacità, confini espliciti, porte per database e audio, nomi del dominio.
- **Test** (`TEST-*`): comando di test funzionante, test del comportamento osservabile, deterministici, mock solo delle porte nostre.
- **Git** (`GIT-*`): modifiche piccole, Conventional Commits (come ec-cash), hook veloci, niente segreti nella storia.
- **Registro del progetto** (`RECORD-*`): `.engineering-foundation.yml`, `docs/exceptions.yml` con scadenze, piani in `docs/features/`.
- **Dipendenze** (`DEP-*`): Yarn via Corepack, runtime fissato, lockfile, dipendenze di produzione giustificate, ESLint come formattatore.
- **Comandi**: `lint`, `lint:fix`, `typecheck`, `test`, `build`, `validate`, `premerge`.

### Si adatta (eccezioni da registrare)

| Regola | Adattamento | Motivo |
|---|---|---|
| Codice nativo (Kotlin/C++) | Ammesso solo in `modules/metronome/`, con test nativi | Precisione audio (RNF-02). |
| Profilo React+Vite | Sostituito da un profilo "Expo" scritto da noi in questo documento | Il profilo non esiste nella Foundation. |
| Test con Vitest | Jest + `jest-expo` | Ecosistema React Native. |
| Accessibilità WCAG 2.2 AA per il web | Stessi criteri tradotti per Android: contrasto, bersagli ≥ 48 dp, etichette TalkBack, testo scalabile | Non c'è DOM: niente axe/Playwright. Controlli con test di Testing Library e Accessibility Scanner di Android. |
| Livello di sicurezza (R1/R2/R3) | Proposta: R1, senza autenticazione, senza rete, senza dati personali | Da confermare con la classificazione `SEC-RISK-001`. |
| CI GitLab | Nessuna CI per ora, solo hook locali e `validate` | Progetto personale, nessun remoto definito. |
| `build` | `expo export` per il controllo e build dell'APK separata | La build Android è lenta per il gate locale. |
