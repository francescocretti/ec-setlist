---
issue: "nessuno (progetto senza issue tracker): docs/04-requisiti.md, RF-00..RF-07"
# draft: under analysis; ready: analysis complete, no blocking question;
# in-progress: being implemented; done: merged; superseded: overtaken before
# it was implemented, with superseded-by naming the decision or plan.
status: in-progress
risk-reassessment: "no: dati solo nel telefono (SQLite locale), nessuna rete, nessun dato personale, nessun permesso nuovo"
---

# Plan — Archivio dei brani

## Goal

La prima parte dell'app vera, in modalità Modifica: l'archivio dei brani
salvato sul telefono. Si crea, si modifica, si elimina e si cerca un brano
con titolo, BPM, metro, modalità del click e note; nel modulo si batte il
tempo (tap tempo) e si ascolta l'anteprima del click con lo stesso motore del
Live. È la base delle scalette e del Live.

## Verified context

- Requisiti: RF-00, RF-01, RF-02, RF-03, RF-04, RF-05, RF-06, RF-07,
  RNF-01, RNF-07, RNF-08, RNF-10, RNF-11 (`docs/04-requisiti.md`).
- Dati del brano decisi il 2026-12-06: titolo, BPM (facoltativo, intero 30–300),
  metro (predefinito 4/4), modalità del click (attacco, continuo, nessuno;
  predefinita attacco), note (`docs/02-decisioni.md`).
- Versioni compatibili con Expo SDK 58 (`node_modules/expo/bundledNativeModules.json`):
  `expo-sqlite` ~58.0.18, `expo-router` ~58.0.34, `react-native-screens`
  ~4.30.1, `react-native-safe-area-context` ~5.11.1, `expo-linking` ~58.0.17,
  `expo-constants` ~58.0.16.
- Il motore del click, la porta `MetronomePort`, `useClickSession`,
  `BeatDots` e le regole dei metri esistono già
  (`docs/features/prova-metronomo/plan.md`).
- `src/app/` è libera per le rotte di Expo Router; la radice di composizione
  è in `src/root/`.

## Decisions

- **Navigazione:** Expo Router. Modifica ha una barra in basso con
  **Brani** e **Altro**; **Scalette** arriva con il suo piano. Il tasto
  Indietro di Android segue la pila delle rotte.
- **Database:** `expo-sqlite`, una tabella `songs`, migrazioni numerate nel
  codice e versione dello schema in `PRAGMA user_version` (RNF-07). Ogni
  modifica si salva quando si preme Salva; un brano nuovo non salvato non
  lascia tracce.
- **Porta `SongRepository`** nella funzione `brani` (STRUCT-PORT-001),
  adattatore SQLite in `src/adapters/db/`. I test di componente usano un
  repository in memoria.
- **BPM facoltativo:** il modulo ha "Senza BPM". Senza BPM la modalità del
  click resta salvata ma il click non è disponibile: niente anteprima, e nel
  Live "BPM non impostato" (RF-36).
- **Metri:** gli stessi dieci della prova (2/4, 3/4, 4/4, 5/4, 2/2, 6/8, 9/8,
  12/8, 7/8, 5/8). Per i metri in ottavi si usa la variante di partenza
  (BPM sulla semiminima, tutte le crome) finché la scelta del 6/8 non è
  registrata in `docs/02-decisioni.md`.
- **Tap tempo:** media degli intervalli tra gli ultimi tocchi (da 4 a 8),
  arrotondata all'intero e limitata a 30–300; una pausa di più di 2 secondi
  riparte da capo. Funzione pura e testata.
- **Anteprima:** riusa `useClickSession` e `BeatDots`, spostati da
  `prova-metronomo` a `metronomo` perché ora servono a due funzioni. Si
  ferma salvando, annullando, uscendo dal modulo o con l'app in secondo
  piano (RF-07).
- **Eliminazione (RF-02):** conferma sempre. Il conteggio delle scalette che
  contengono il brano arriva con le scalette; qui la conferma dice solo il
  titolo.
- **Prova del metronomo:** resta raggiungibile da **Altro**, perché le prove
  manuali rimandate si fanno con lei.

## Out of scope

- Scalette, Live, esportazione e importazione.
- Durata del brano, tonalità, accordatura (decisioni del 2026-12-06).
- Metri fuori dall'elenco ("altro").

## Invariants

- Nessuna rete: nessun permesso nuovo nel manifest (RNF-01).
- Un brano salvato sopravvive alla chiusura dell'app (RNF-07).
- Titolo obbligatorio e non vuoto, BPM intero 30–300 o assente, metro
  dell'elenco: validati nel dominio e di nuovo prima di scrivere nel
  database (CORE-CONTRACT-001).
- Il click dell'anteprima è lo stesso del Live: stesso motore, stesse
  regole dei metri.
- Requisiti Foundation toccati: STRUCT-FEATURE-001, STRUCT-PORT-001,
  CORE-CONTRACT-001, CORE-CONSTANT-001, TS-MODEL-001, TEST-BEHAVIOR-001,
  A11Y-TEST-COMPONENT-001, DEP-MINIMAL-001.

## Files and commits

1. `refactor(metronomo): sessione del click e pallini condivisi` —
   `useClickSession` e `BeatDots` da `src/features/prova-metronomo/` a
   `src/features/metronomo/`.
2. `feat(brani): modello del brano e tap tempo` —
   `src/features/brani/` (tipi, validazione, `tapTempo`, porta
   `SongRepository`), test.
3. `feat(brani): archivio su SQLite con migrazioni` — `expo-sqlite`,
   `src/adapters/db/`, test delle migrazioni e del repository.
4. `refactor: scelte a pulsanti e caratteri condivisi tra le schermate` —
   `ChoiceGroup` in `src/ui/`, scala dei caratteri nel tema.
5. `feat(brani): elenco, ricerca e modulo con anteprima` — schermate e test
   di componente.
6. `feat(app): navigazione con Expo Router` — `expo-router` e dipendenze,
   `src/app/` (barra Brani / Altro), `src/root/dependencies.tsx`, `app.json`;
   tolto `index.ts`.
7. `test: supporti dei test in cartelle test/` — database di prova e
   archivio in memoria.
8. `docs: piano dell'archivio e stack aggiornato` — questo piano,
   `docs/06-stack-e-foundation.md`.
9. `test: rotte, radice di composizione e errori del modulo` — rotte con
   `renderRouter` (test in `src/root/`: in `src/app/` sarebbero rotte),
   `DependenciesProvider`, errori di salvataggio ed eliminazione.

## Acceptance

- [x] Creare, modificare ed eliminare un brano; le modifiche restano dopo il riavvio dell'app — auto: test del repository SQLite; manual: musicista
- [x] Titolo vuoto, BPM fuori 30–300 o metro sconosciuto rifiutati — auto: test del modello
- [x] Elenco alfabetico con BPM e metro, ricerca per titolo senza maiuscole e accenti — auto: test di componente
- [x] Tap tempo: BPM proposto dalla media, ripartenza dopo una pausa — auto: test di `tapTempo`
- [x] Anteprima con BPM, metro e modalità correnti, anche non salvati; un cambio mentre suona arriva alla battuta dopo — auto: test di componente
- [x] L'anteprima si ferma salvando, annullando, uscendo e con l'app in secondo piano — auto: test di componente; manual: musicista
- [x] Brano senza BPM: niente anteprima, salvato senza BPM — auto: test di componente
- [x] Migrazione dello schema da database vuoto e versione registrata — auto: test delle migrazioni
- [x] Nessun permesso nuovo nell'APK — manual: `aapt dump permissions`
- [ ] Prove rimandate dalla prova del metronomo: cuffia cablata (10 minuti e latenza), scelta del 6/8, cuffia scollegata, Android 12, TalkBack — manual: musicista

## Tests

- Unitari: validazione del brano, `tapTempo`, ricerca (normalizzazione di
  maiuscole e accenti), ordinamento alfabetico in italiano.
- Repository: migrazioni e operazioni su un database SQLite in memoria;
  se `expo-sqlite` non gira in Jest, su un adattatore di prova con lo stesso
  SQL, e il resto si verifica sull'emulatore.
- Componente (Testing Library, repository in memoria, porta del metronomo
  finta): elenco, ricerca, creazione, modifica, eliminazione con conferma,
  validazione nel modulo, tap tempo, anteprima e sua fermata.

## Blocking questions

## Changes during implementation

- Le schermate sono arrivate prima della navigazione: si provano da sole con
  il repository in memoria, e la navigazione le collega dopo.
- `expo-sqlite` non gira in Jest: il repository si prova su `node:sqlite`
  (Node 24) dietro la stessa interfaccia `SqlDatabase`, con lo stesso SQL.
  Per i tipi serve `@types/node` nei soli supporti di test.
- `ChoiceGroup` passa in `src/ui/` e le dimensioni dei caratteri nel tema,
  perché servono anche al modulo del brano.
- Un brano nuovo parte da 120 BPM; "Senza BPM" è una scelta esplicita.
- `expo-sqlite` è aggiunto ai pacchetti di infrastruttura in
  `.dependency-cruiser.local.mjs`: fuori da `src/adapters/` non si importa.
- Verificato sull'emulatore (Android 17) il 2026-12-06: creazione, anteprima
  Continuo, fermata in secondo piano, permanenza dopo il riavvio,
  eliminazione con conferma, Altro → prova del metronomo e Indietro.

## Pull request description

Archivio dei brani in modalità Modifica: elenco con ricerca, modulo del
brano con tap tempo e anteprima del click, salvataggio su SQLite con
migrazioni, navigazione con Expo Router. La prova del metronomo resta in
Altro per le prove manuali rimandate.
