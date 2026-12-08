---
issue: "nessuno (progetto senza issue tracker): docs/04-requisiti.md, RF-20..RF-2A, RF-30..RF-3B"
# draft: under analysis; ready: analysis complete, no blocking question;
# in-progress: being implemented; done: merged; superseded: overtaken before
# it was implemented, with superseded-by naming the decision or plan.
status: in-progress
risk-reassessment: "no: dati solo nel telefono (SQLite locale), nessuna rete, nessun dato personale, nessun permesso nuovo"
---

# Plan — Live

## Goal

La modalità per il palco. Si sceglie una scaletta e l'app passa a
un'interfaccia nera a tutto schermo con due viste: la scaletta completa,
come quella di carta, e il brano in corso con il successivo, Avanti e il
pulsante del click. Lo schermo resta acceso; se l'app si chiude, alla
riapertura propone di riprendere dal brano in corso.

## Verified context

- Requisiti: RF-00, RF-20..RF-29, RF-2A, RF-30..RF-37, RF-39, RF-3B,
  RNF-02b..RNF-06, RNF-08 (`docs/04-requisiti.md`).
- Interfaccia: `docs/05-interfaccia.md`, sezione Live (colori, misure, vista
  brano disegnata).
- Decisioni del 2026-12-06 (`docs/02-decisioni.md`): tornare al brano
  precedente solo con lo swipe a destra; brani già suonati in grigio; la
  cuffia scollegata ferma il click; niente lampo a tutto schermo.
- Esistono già: il motore del click con `onInterrupted` quando l'uscita
  audio si perde (Oboe chiude il flusso), `useClickSession`, `BeatDots`,
  `buildClickPattern`, `barsForMode`, `SetlistRepository`,
  `SongRepository`, le migrazioni SQLite, `expo-keep-awake` (già usato
  dalla prova del metronomo), `react-native-gesture-handler`.
- Versione per Expo SDK 58 (`node_modules/expo/bundledNativeModules.json`):
  `expo-navigation-bar` ~58.0.4, per nascondere la barra di navigazione.

## Decisions

- **Rotte:** il Live sta fuori dalle schede di Modifica, senza barra.
  `/live` sceglie la scaletta, `/live/[id]` è la vista scaletta,
  `/live/[id]/brano` la vista brano. Il brano in corso non sta
  nell'indirizzo ma nello stato del Live, perché è quello che si salva e si
  riprende.
- **Entrare (RF-20):** pulsante rosa "Live" in alto nelle schede di
  Modifica, che apre la scelta della scaletta; "Avvia live" in fondo a ogni
  scaletta, attivo solo se la scaletta ha almeno un brano. Si entra sempre
  sulla vista scaletta, con il primo elemento come corrente.
- **Stato del Live (RF-2A):** migrazione 3 con una tabella di una sola
  riga, `live_session` (scaletta, posizione dell'elemento corrente,
  aggiornata), con `ON DELETE CASCADE` sulla scaletta. Si scrive a ogni
  cambio di brano e si cancella uscendo dal Live. Porta `LiveSessionRepository`
  nella funzione `live`, adattatore SQLite in `src/adapters/db/`.
- **Ripresa e avvio:** se all'apertura c'è un Live salvato, prima di tutto
  compare "Riprendi il live di *Covo* dal brano 5?" con Riprendi e Annulla
  (Annulla lo cancella). È anche "l'ultima modalità usata": chi esce dal
  Live torna in Modifica, quindi non serve salvare la modalità a parte. Se
  nel frattempo la scaletta è cambiata, la posizione si ferma all'ultimo
  elemento; se è stata eliminata, il Live salvato sparisce con lei.
- **Il Live legge la scaletta all'ingresso** e non la ricarica: in Live non
  si modifica niente (RF-00).
- **Tutto schermo e schermo acceso (RF-21):** `useKeepAwake`, barra di
  stato nascosta (`expo-status-bar`) e barra di navigazione nascosta
  (`expo-navigation-bar`, ricompare con uno swipe dal bordo) in tutte le
  rotte del Live; tornano visibili uscendo.
- **Vista scaletta (RF-22, RF-23):** fondo nero, caratteri grandi. Per ogni
  elemento numero, titolo, BPM e metro; i separatori come riga con
  l'etichetta. Il corrente è segnato in rosa, quelli prima in grigio. Un
  tocco su un brano o un separatore lo rende corrente e apre la vista
  brano. L'elenco si apre già scorso sul corrente.
- **Vista brano (RF-24..RF-27):** come il disegno di
  `docs/05-interfaccia.md`, senza il pulsante ‹ (decisione del 2026-12-06):
  barra sottile con "‹ Scaletta", nome e "5 / 14" (contano solo i brani);
  titolo ≥ 48 sp, "120 BPM · 4/4" ≥ 40 sp, note ≥ 22 sp, pallini, pulsante
  Click ≥ 72 dp, "DOPO" con il successivo ≥ 28 sp, Avanti a tutta
  larghezza ≥ 72 dp. Swipe a sinistra = Avanti, a destra = precedente, su
  tutta l'area del brano (`Gesture.Fling` di gesture-handler: serve un
  movimento deciso). All'ultimo elemento "DOPO" dice "Fine" e Avanti è
  spento. Per TalkBack la vista ha anche le azioni "Brano precedente" e
  "Brano successivo".
- **Separatore nel Live:** schermata con l'etichetta grande ("PAUSA") e il
  brano dopo; niente click. La posizione mostra il brano dopo ("prima del
  6 / 14").
- **Note lunghe:** le note scorrono dentro il loro riquadro; titolo e note
  si riducono fino a un minimo con caratteri di sistema grandi. Avanti e
  Click non escono mai dallo schermo (RNF-08).
- **Click (RF-30..RF-37):** un solo pulsante che dice la modalità
  ("▶ CLICK · Attacco ×2", "▶ CLICK · Continuo"); toccato mentre suona lo
  ferma. Non parte mai da solo. Cambiare elemento, tornare alla scaletta o
  uscire lo ferma (RF-35, proposta applicata). Brano senza BPM: "BPM non
  impostato" e niente pulsante; click "nessuno": niente pulsante. Attacco
  sempre di 2 battute (RF-3A resta "da fare se serve"). Nel Live il click
  **continua** con l'app in secondo piano: lo si ferma con il pulsante o
  cambiando brano (diversamente dall'anteprima in Modifica).
- **Cuffia scollegata (RF-3B):** il motore già si ferma quando Oboe perde
  l'uscita; nel Live il pulsante torna fermo e un avviso dice "Cuffia
  scollegata: click fermato".
- **Pallini (RF-34):** `BeatDots` più grandi; il primo battito resta il
  pallino oro più grande, niente lampo dello schermo (decisione del
  2026-12-06). Animazione solo mentre suona (RNF-06).
- **Uscire (RF-29):** solo dalla vista scaletta, con "Esci" tenuto premuto
  1 secondo (una barra che si riempie; TalkBack: doppio tocco e tieni
  premuto, più l'azione "Esci dal live" con conferma). Il tasto Indietro di
  Android: dalla vista brano torna alla scaletta, dalla scaletta chiede
  conferma.
- **Tocchi involontari:** nessun blocco (proposta della domanda 1): lo swipe
  richiede un movimento deciso e lo swipe indietro rimedia.
- **Colori:** quelli del Live in `docs/05-interfaccia.md`; un test controlla
  il contrasto 7:1 di testo e grigio sul nero (RNF-04).

## Out of scope

- Durata stimata, tempo trascorso, orologio.
- Attacco con un numero di battute diverso (RF-3A), suoni diversi, volume.
- Esportazione e importazione.
- Scelta finale del 6/8: resta la variante di partenza.

## Invariants

- Nessuna rete: nessun permesso nuovo nel manifest (RNF-01).
- In Live non si modifica nessun brano e nessuna scaletta (RF-00).
- Il click parte solo con il pulsante (RF-37) e c'è un solo click alla
  volta (RF-35).
- Lo stato del Live salvato non sopravvive alla sua scaletta.
- Requisiti Foundation toccati: STRUCT-FEATURE-001, STRUCT-PORT-001,
  CORE-CONTRACT-001, CORE-CONSTANT-001, TS-MODEL-001, TEST-BEHAVIOR-001,
  A11Y-TEST-COMPONENT-001, A11Y-VISUAL-001, DEP-MINIMAL-001.

## Files and commits

1. `docs: decisioni sul live e piano` — questo piano, `docs/02`, `docs/07`.
2. `feat(live): modello del live` — `src/features/live/`: elementi del Live
   (brano o separatore con i dati del brano), corrente, successivo,
   precedente, "n / totale", etichetta del pulsante del click, porta
   `LiveSessionRepository`; test.
3. `feat(live): stato del live su SQLite` — migrazione 3, adattatore, test
   anche della migrazione 2→3 e della cancellazione a cascata.
4. `feat(live): vista scaletta e vista brano` — schermate, swipe, click,
   avvisi, uscita; test di componente con il metronomo finto.
5. `feat(app): rotte del live, ingresso e ripresa` — rotte `/live…`,
   pulsante "Live" e "Avvia live", domanda di ripresa all'apertura, tutto
   schermo, `expo-navigation-bar`; test delle rotte.
6. `docs: modifiche durante il lavoro sul live` — piano e
   `docs/06-stack-e-foundation.md`.

## Acceptance

- [x] Entrare nel Live da una scaletta con almeno un brano; senza brani "Avvia live" è spento — auto: test di componente e rotte
- [x] Vista scaletta: elementi numerati, corrente in rosa, precedenti in grigio; un tocco apre la vista brano su quell'elemento — auto: test di componente
- [x] Vista brano: titolo, BPM, metro, note, successivo, "n / totale"; ultimo brano "Fine" e Avanti spento — auto: test di componente
- [x] Avanti, swipe a sinistra e a destra, azioni di TalkBack — auto: test di componente; manual: musicista (swipe sul Pixel)
- [x] Click: parte solo con il pulsante, si ferma cambiando brano, tornando alla scaletta e uscendo; niente pulsante senza BPM o con "nessuno" — auto: test di componente
- [x] Cuffia scollegata: click fermato e avviso — auto: test di componente; manual: musicista
- [x] Uscire solo dalla scaletta, con pressione prolungata o Indietro e conferma; Indietro dal brano torna alla scaletta — auto: test di rotte; manual: musicista
- [x] Chiudere l'app nel Live e riaprirla: domanda di ripresa dal brano giusto — auto: test di rotte e repository; manual: musicista
- [x] Schermo acceso e barre nascoste nel Live, visibili di nuovo in Modifica — manual: emulatore e musicista
- [x] Contrasto almeno 7:1 nel Live — auto: test dei colori
- [ ] Leggibile da 1–2 metri con il telefono sull'asta — manual: musicista
- [x] Nessun permesso nuovo nell'APK — manual: `aapt dump permissions`

## Tests

- Unitari: navigazione negli elementi (avanti, indietro, limiti, separatori),
  "n / totale", etichette del click, posizione ripresa con scaletta cambiata,
  contrasto dei colori.
- Repository: migrazione 2→3, salva, leggi, cancella, cascata
  sull'eliminazione della scaletta, su `node:sqlite`.
- Componente (repository in memoria, metronomo finto): viste, click,
  avvisi, swipe simulati con gli strumenti di test di gesture-handler.
- Rotte (`renderRouter`): ingresso, Indietro, uscita, ripresa all'avvio.

## Blocking questions

## Changes during implementation

- **Colori del palco:** il grigio `#a18e8a` sul nero arriva a 6,7:1 e il
  testo sul rosa pieno a 4,3:1, sotto il 7:1 di RNF-04. Nel Live il grigio
  è `#b3a29e` (8,6:1) e i comandi hanno fondo rosa scuro `#6e2f37` con testo
  crema (8,6:1) e bordo rosa. `STAGE_COLORS` nel tema, controllati da un test.
- **Swipe con il `PanResponder` di React Native** al posto di
  `Gesture.Fling`: i gesti di gesture-handler 3 girano sui worklet, che in
  Jest non si caricano. La regola (distanza, velocità, direzione) è una
  funzione pura e testata; lo swipe vero è provato sull'emulatore.
- **Pulsante "Live"** nell'elenco delle scalette invece che fisso in tutte
  le schede di Modifica: le schede non hanno un'intestazione comune, e il
  Live parte comunque da una scaletta.
- **Uscire dal Live** porta all'elenco delle scalette (`router.dismissTo('/')`),
  anche se si era entrati da una scaletta.
- `LiveMissing` per il caricamento e per una scaletta sparita o senza brani.
- Verificato sull'emulatore (Android 17, APK di release) il 2026-12-06:
  migrazione 3 sui dati esistenti, scelta della scaletta, tutto schermo
  (avviso di sistema la prima volta), vista scaletta, vista brano, click,
  swipe a sinistra sul separatore, "Fine" e Avanti spento all'ultimo brano,
  app chiusa a forza e riaperta con la domanda di ripresa dal brano giusto,
  Indietro con conferma, "Esci" tenuto premuto, barre di sistema di nuovo
  visibili, nessuna domanda di ripresa dopo l'uscita, "Avvia live" dalla
  scaletta. Nessun permesso nuovo nell'APK.

### Dopo la prova sul telefono (2026-12-06)

- Link "‹ …" uguale in cima a tutte le schermate di Modifica (`BackLink`),
  anche in "Aggiungi brani"; il modulo del brano aperto dalla scelta dei brani
  torna alla scelta ("‹ Scaletta").
- Barra in basso con due voci e icone (Ionicons, `@expo/vector-icons`);
  Altro diventa `/impostazioni`, dall'ingranaggio della barra sottile in alto
  (`AppTopBar`: EC EC SETLIST al centro), con la prova del metronomo e la versione.
- Nel Live "DOPO" in oro e il brano dopo in crema, 34 sp, con una barra oro.

## Pull request description

Modalità Live: scelta della scaletta, vista scaletta e vista brano a tutto
schermo con lo schermo acceso, Avanti e swipe, pulsante del click nella
modalità del brano, ripresa del Live dopo la chiusura dell'app.
