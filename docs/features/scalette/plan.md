---
issue: "nessuno (progetto senza issue tracker): docs/04-requisiti.md, RF-02, RF-10..RF-14"
# draft: under analysis; ready: analysis complete, no blocking question;
# in-progress: being implemented; done: merged; superseded: overtaken before
# it was implemented, with superseded-by naming the decision or plan.
status: in-progress
risk-reassessment: "no: dati solo nel telefono (SQLite locale), nessuna rete, nessun dato personale, nessun permesso nuovo"
---

# Plan — Scalette

## Goal

Le scalette in modalità Modifica: si crea una scaletta con nome, data e
luogo, ci si mettono brani dell'archivio e separatori, si riordina
trascinando, si duplica e si elimina. È quello che il Live leggerà.

## Verified context

- Requisiti: RF-02, RF-10, RF-11, RF-12, RF-13, RF-14, RNF-07, RNF-08,
  RNF-10, RNF-11 (`docs/04-requisiti.md`); casi d'uso CU-04, CU-06..CU-11.
- Decisioni del 2026-12-06: separatori sì, un brano una sola volta per
  scaletta, niente note per scaletta, riordino con trascinamento e pulsanti
  su/giù (`docs/02-decisioni.md`).
- Interfaccia: barra in basso Scalette · Brani · Altro; scaletta con elenco
  numerato, maniglia, "+ Aggiungi brani" (scelta multipla con ricerca e
  "+ Nuovo brano"), "+ Separatore" (`docs/05-interfaccia.md`).
- Versioni per Expo SDK 58 (`node_modules/expo/bundledNativeModules.json`):
  `react-native-gesture-handler` ~3.3.0, `react-native-reanimated` 4.7.1,
  `react-native-worklets` 0.13.0, `@react-native-community/datetimepicker`
  9.2.1. Elenco trascinabile: `react-native-reorderable-list` 0.18.3
  (aggiornata a novembre 2026, richiede gesture-handler ≥ 2.12 e
  reanimated ≥ 3.12).
- Esistono già: `SongRepository`, l'adattatore SQLite con migrazioni
  (`PRAGMA user_version`, chiavi esterne attive), `SongListScreen`,
  `SongFormScreen`, `findSongs`, `ChoiceGroup`, le rotte Expo Router.

## Decisions

- **Dati:** migrazione 2 con due tabelle. `setlists` (nome obbligatorio,
  data `AAAA-MM-GG` facoltativa, luogo facoltativo, creata/modificata) e
  `setlist_items` (scaletta, posizione, tipo `song` o `separator`, brano o
  etichetta). Un vincolo `UNIQUE (setlist_id, song_id)` impedisce i doppioni
  anche nel database; eliminando un brano o una scaletta gli elementi se ne
  vanno con `ON DELETE CASCADE`.
- **Salvataggio:** i dati della scaletta (nome, data, luogo) hanno un modulo
  con Salva, come il brano. Gli elementi invece si salvano a ogni modifica
  (aggiungere, togliere, spostare): l'elenco intero si riscrive in una
  transazione, così le posizioni restano 0..n-1.
- **Porta `SetlistRepository`** in una nuova funzione `scalette`, adattatore
  SQLite in `src/adapters/db/`. `list` restituisce per ogni scaletta anche
  il numero di brani (i separatori non contano).
- **Ordine dell'elenco (RF-14):** per data, la più recente in alto; quelle
  senza data in fondo, la più recente per creazione prima.
- **Navigazione:** la barra diventa **Scalette · Brani · Altro** e l'app si
  apre su Scalette. Rotte: `/` scalette, `/brani`, `/altro`,
  `/scaletta/nuova` e `/scaletta/[id]/dati` (modulo dei dati),
  `/scaletta/[id]` (la scaletta), `/scaletta/[id]/aggiungi` (scelta dei
  brani), `/brano/[id]`.
- **Aggiungere brani (RF-11):** elenco dell'archivio con ricerca e caselle
  da spuntare; i brani già nella scaletta sono segnati e non selezionabili.
  "Aggiungi (n)" li mette in fondo nell'ordine dell'archivio. "+ Nuovo
  brano" apre il modulo del brano; salvato, il brano nuovo entra già
  spuntato nella scelta.
- **Separatori (RF-13):** "+ Separatore" apre un riquadro con Pausa, Bis,
  Set 2 e un campo per un'etichetta libera (al massimo 40 caratteri); il
  separatore va in fondo e si sposta come un brano.
- **Riordino (RF-12):** maniglia da trascinare
  (`react-native-reorderable-list`) e, per ogni elemento, azioni
  accessibili "Sposta su", "Sposta giù", "Togli dalla scaletta"
  (`accessibilityActions`, così TalkBack le offre senza riempire lo
  schermo di pulsanti). Ogni riga ha anche un pulsante visibile per
  toglierla, senza conferma: il brano resta nell'archivio e si rimette in
  due tocchi.
- **Duplicare (RF-10):** copia nome con " (copia)", luogo ed elementi;
  la data resta vuota, perché la copia serve per un'altra serata.
- **Eliminare una scaletta:** conferma con il nome; i brani restano.
- **Eliminare un brano (RF-02):** la conferma dice in quante scalette è
  ("È in 2 scalette: sarà tolto anche da lì.").
- **Avvia live:** non in questo piano; il pulsante arriva con il Live.

## Out of scope

- Live, ripresa del live, esportazione e importazione.
- Note per scaletta, durata stimata (RF-15).
- Pulsante "Live" fisso in alto in Modifica.

## Invariants

- Nessuna rete: nessun permesso nuovo nel manifest (RNF-01).
- Una scaletta salvata e il suo ordine sopravvivono alla chiusura dell'app
  (RNF-07); la migrazione 2 parte da un database con brani e non li tocca.
- Nome obbligatorio, data valida o assente, nessun brano due volte,
  etichetta dei separatori non vuota: validati nel dominio e di nuovo
  nell'adattatore (CORE-CONTRACT-001).
- Eliminare un brano lo toglie da tutte le scalette; eliminare una scaletta
  non tocca i brani.
- Requisiti Foundation toccati: STRUCT-FEATURE-001, STRUCT-PORT-001,
  CORE-CONTRACT-001, CORE-CONSTANT-001, TS-MODEL-001, TEST-BEHAVIOR-001,
  A11Y-TEST-COMPONENT-001, DEP-MINIMAL-001.

## Files and commits

1. `docs: decisioni sulle scalette e piano` — `docs/02`, `03`, `04`, `07`,
   questo piano; archivio dei brani `done`.
2. `feat(scalette): modello della scaletta` — `src/features/scalette/`
   (tipi, validazione, ordine dell'elenco, operazioni sugli elementi:
   aggiungi, togli, sposta, duplica), porta `SetlistRepository`, test.
3. `feat(scalette): scalette su SQLite` — migrazione 2, adattatore, test
   (anche: brano eliminato tolto dalle scalette, doppione rifiutato).
4. `feat(scalette): elenco e dati della scaletta` — elenco, modulo dei
   dati con selettore della data, duplica ed elimina, test.
5. `feat(scalette): elementi, riordino e separatori` — schermata della
   scaletta con trascinamento e azioni accessibili, scelta dei brani,
   separatori, test.
6. `feat(brani): conferma con il numero di scalette` — RF-02.
7. `feat(app): rotte delle scalette` — barra Scalette · Brani · Altro,
   rotte, `GestureHandlerRootView`, test delle rotte. Le dipendenze native
   sono entrate con i commit 4 (selettore della data) e 5 (trascinamento).
8. `docs: modifiche durante il lavoro` — questo piano, `docs/06`.

## Acceptance

- [x] Creare, modificare, duplicare ed eliminare una scaletta; tutto resta dopo il riavvio — auto: test del repository e di componente; manual: musicista
- [x] Nome vuoto, data non valida, brano doppio, separatore senza etichetta rifiutati — auto: test del modello e dell'adattatore
- [x] Elenco con la più recente in alto, nome, data e numero di brani — auto: test del modello e di componente
- [x] Aggiungere brani con ricerca, già presenti non selezionabili, nuovo brano senza uscire — auto: test di componente e delle rotte
- [x] Riordinare trascinando e con le azioni accessibili; togliere un elemento — auto: test delle operazioni e di componente; manual: trascinamento sull'emulatore (fatto) e sul telefono
- [x] Separatori Pausa, Bis, Set 2 e liberi, esclusi dalla numerazione — auto: test di componente
- [x] Eliminare un brano dice in quante scalette è e lo toglie da tutte — auto: test di componente e del repository
- [x] Migrazione 2 da un database con brani — auto: test delle migrazioni
- [x] Nessun permesso nuovo nell'APK — manual: `aapt2 dump permissions`

## Tests

- Unitari: validazione, ordine dell'elenco, operazioni sugli elementi
  (posizioni, doppioni, spostamenti ai bordi), duplicazione.
- Repository: migrazione 1 → 2 con dati, operazioni, cascata, vincolo dei
  doppioni, su `node:sqlite`.
- Componente: elenco, modulo dei dati, scaletta (azioni accessibili al posto
  del trascinamento), scelta dei brani, separatori, conferma di RF-02.
- Rotte: percorso completo con `renderRouter` e dipendenze finte.

## Blocking questions

## Changes during implementation

- Duplica ed elimina stanno nella schermata della scaletta (commit 5), non
  nell'elenco: l'elenco resta una lista di righe da aprire.
- Il caricamento di brani e scalette passa da un hook comune, `useLoaded`
  (`src/ui/`), che sostituisce `useSongs`.
- In Jest Reanimated 4 non si carica (né il modulo né il suo mock):
  `jest.setup.js` sostituisce `react-native-reorderable-list` con un
  `FlatList`. Gli stessi spostamenti si provano con le azioni accessibili;
  il trascinamento si prova sul dispositivo.
- Il selettore della data è iniettato nella schermata (`PickDate`): in
  produzione è il dialogo di Android (`src/ui/pickDate.ts`).
- La scelta dei brani torna alla scaletta solo dopo il salvataggio; se non
  riesce resta aperta e lo dice.
- La conferma di RF-02 chiede comunque se il conteggio delle scalette non
  riesce.
- Verificato sull'emulatore (Android 17, APK release) il 2026-12-06:
  scaletta nuova con data dal dialogo e luogo, tre brani creati al volo
  dalla scelta e aggiunti, separatore Pausa, trascinamento con la maniglia,
  ordine conservato dopo il riavvio, duplica senza data, eliminazione di un
  brano con "È in 2 scalette" e conteggi aggiornati.
- `idParam` e `useFocusReloadKey` stanno in `src/root/routing.ts`: un file
  in `src/app/` diventerebbe una rotta.

## Pull request description

Scalette in modalità Modifica: elenco, dati della scaletta, brani
dall'archivio con ricerca (anche nuovi al volo), separatori, riordino
trascinando o con TalkBack, duplica ed elimina. Eliminando un brano la
conferma dice in quante scalette è. La barra diventa Scalette · Brani ·
Altro.
