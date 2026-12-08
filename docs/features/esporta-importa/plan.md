---
issue: "nessuno (progetto senza issue tracker): docs/04-requisiti.md, RF-40, RF-41; CU-25"
# draft: under analysis; ready: analysis complete, no blocking question;
# in-progress: being implemented; done: merged; superseded: overtaken before
# it was implemented, with superseded-by naming the decision or plan.
status: in-progress
risk-reassessment: "sì, limitato: l'app legge per la prima volta un file che arriva da fuori (input non fidato), da validare per intero; nessuna rete, nessun permesso nuovo, nessun dato personale oltre a titoli e note dei brani"
---

# Plan — Esporta e importa

## Goal

I soci hanno l'app sul proprio telefono e ognuno dovrebbe reinserire a mano
brani e scalette. Con questa funzione chi prepara una scaletta la manda agli
altri: un file `.ecset` condiviso con il menu di Android (WhatsApp, Drive,
mail). Chi lo riceve lo apre dall'app, vede cosa cambia e conferma. Lo
stesso file serve da copia di sicurezza per un telefono nuovo (CU-25).

## Verified context

- Requisiti RF-40 e RF-41, ancora "proposta" (`docs/04-requisiti.md:80`);
  CU-25 in `docs/03-casi-d-uso.md:69`. RF-40 e RF-41 citano il CU 21, che
  però è un altro caso d'uso: va corretto in 25.
- Domanda aperta 16 (`docs/07-domande-aperte.md:33`): la risposta è sì. Dal
  2026-12-08 i soci hanno l'APK firmato.
- Modello (`src/adapters/db/migrations.ts`): `songs` (titolo, bpm 30–300 o
  null, metro, click_mode, note), `setlists` (nome, data `YYYY-MM-DD` o
  null, luogo), `setlist_items` (brano o separatore, ogni brano al massimo
  una volta per scaletta), `live_session`. Gli id sono interi locali,
  diversi su ogni telefono.
- Il titolo del brano non è unico (nessun vincolo né controllo in
  `src/features/brani/`).
- Le regole di validazione esistono già: `validateSong`
  (`src/features/brani/song.ts`) e le regole delle scalette
  (`src/features/scalette/`).
- Moduli Expo per l'SDK 58 (`node_modules/expo/bundledNativeModules.json`):
  `expo-sharing` ~58.0.24, `expo-document-picker` ~58.0.5,
  `expo-file-system` ~58.0.16. La scelta del file passa dal selettore di
  sistema e la condivisione dal menu di Android: nessun permesso di
  archiviazione (da verificare con `aapt dump permissions`, come per il
  Live).
- Impostazioni (`src/app/impostazioni.tsx`) ha già l'elenco di righe dove
  aggiungere "Esporta tutto" e "Importa da file".

## Decisions

Confermate dal musicista il 2026-12-08:

- **Formato del file:** JSON con `format: "ec-setlist"`, `version: 1`, la
  data di esportazione e la versione dell'app; poi `songs` (ognuno con un
  `ref` valido solo dentro il file) e `setlists` con le voci che puntano ai
  `ref`. Nessun id del database. Nome del file:
  `<scaletta o "archivio">-<AAAA-MM-GG>.ecset` (vedi Changes during
  implementation).
- **Cosa si esporta:** "Esporta tutto" in Impostazioni (archivio completo)
  e "Condividi" in una scaletta (la scaletta e i suoi brani). Il formato è
  lo stesso.
- **Come si importa:** da Impostazioni, "Importa da file" apre il selettore
  di sistema. L'app legge e valida tutto il file prima di mostrare
  l'anteprima: brani nuovi, brani che cambiano tempo o metro, scalette
  nuove, scalette che verranno sostituite. Niente cambia finché non si conferma.
- **Unire (predefinito):**
  - Un brano è già presente se ha lo stesso titolo, senza badare a
    maiuscole, accenti e spazi (come la ricerca). Non serve un
    identificativo nascosto: così si riconoscono anche i brani inseriti a
    mano da ognuno.
  - Di un brano già presente si prendono dal file BPM, metro e modalità del
    click, così tutti suonano allo stesso tempo; titolo e note restano
    quelli del telefono, perché le note sono personali. L'anteprima elenca
    i brani che cambiano e cosa cambia.
  - I brani nuovi si aggiungono con le note del file.
  - Una scaletta con lo stesso nome e la stessa data viene sostituita da
    quella del file, per ricevere la versione aggiornata (e il Live in corso
    su quella scaletta si chiude). Le altre si aggiungono.
- **Sostituire tutto:** cancella archivio, scalette e Live in corso e mette
  quelli del file. Serve per un telefono nuovo. Chiede una seconda conferma.
- **Tutto o niente:** l'importazione è una sola transazione SQLite; se
  fallisce, i dati restano come prima.
- **File da non accettare:** un `format` diverso, una `version` più nuova di
  quella che l'app conosce ("Il file viene da una versione più nuova di EC
  Setlist: aggiorna l'app"), JSON non valido, campi fuori regola, riferimenti
  a brani inesistenti, file oltre 2 MB. Il messaggio dice cosa non va, senza
  importare niente.

## Out of scope

- Aprire il file toccandolo in WhatsApp o nel file manager ("Apri con"):
  le chat passano il file come generico, senza estensione, e per riceverlo
  EC Setlist dovrebbe proporsi per ogni file. C'è "Condividi con EC Setlist"
  (vedi Changes during implementation).
- Sincronizzazione automatica o via rete: l'app resta offline (RNF-01).
- Scegliere brano per brano cosa importare.
- Esportare la posizione del Live in corso.

## Invariants

- RNF-01: nessuna rete, nessun permesso nuovo.
- RNF-07: l'importazione non lascia mai il database a metà.
- Le regole del database (CHECK e UNIQUE delle migrazioni) valgono anche per
  i dati importati: ogni campo passa dalla stessa validazione del modulo.
- Il file è input non fidato: niente `eval`, dimensione e numero di voci
  limitati, testo dei messaggi d'errore senza contenuto del file oltre al
  necessario.
- Esportare e poi importare con "Sostituisci" ridà gli stessi dati (andata e
  ritorno).

## Files and commits

1. `feat(dati): formato del file di esportazione` —
   `src/features/dati/exportFile.ts` (dati → file),
   `src/features/dati/importFile.ts` (file → dati validati o errore),
   `src/features/dati/dati.types.ts`, i test.
2. `feat(dati): anteprima e applicazione dell'importazione` —
   `src/features/dati/importPlan.ts` (cosa cambia unendo o sostituendo),
   porta `DataTransferRepository` con `snapshot()` e `apply(plan)`,
   adapter SQLite in una transazione, repository in memoria per i test.
3. `feat(dati): esporta e importa dall'app` — dipendenze Expo, righe in
   Impostazioni, "Condividi" nella scaletta, schermata di anteprima
   `/importa`, adapter per la condivisione e la scelta del file, test delle
   rotte.
4. `docs(dati): esporta e importa` — RF-40/41 non più proposte (e CU 25),
   domanda 16 chiusa, decisioni, interfaccia.

## Acceptance

- [x] "Esporta tutto" apre il menu di condivisione di Android con un file `.ecset` — auto: routes "exports everything from the settings"; manual: Pixel 7a
- [x] "Condividi" in una scaletta esporta la scaletta e solo i suoi brani — auto: transferFile "setlistTransfer", exportData, routes "shares a setlist from its screen"
- [x] Un file non valido o di una versione più nuova non cambia niente e dice perché — auto: readTransfer.test.ts, ImportScreen "says what is wrong with a bad file"
- [x] L'anteprima elenca brani nuovi, brani che cambiano (con cosa cambia), scalette nuove e sostituite prima della conferma — auto: importPlan.test.ts, ImportScreen "shows what a merge changes before doing it"
- [x] Unire aggiunge i brani nuovi, aggiorna BPM, metro e click di quelli già presenti tenendo le loro note, sostituisce le scalette con stesso nome e data — auto: sqliteDataTransfer "merges: …"
- [x] Sostituire tutto chiede una seconda conferma e ridà esattamente i dati esportati — auto: ImportScreen "replaces everything only after the second confirmation", sqliteDataTransfer "gives back the same data after export and replace"
- [x] Un errore durante l'importazione lascia i dati come prima — auto: sqliteDataTransfer "changes nothing when a step fails"
- [x] Nessun permesso nuovo nell'APK — manual: `aapt dump permissions` (solo DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION, come prima)
- [x] "Condividi con EC Setlist" da un'altra app apre l'anteprima del file — auto: routes "imports a file shared from another app…"; manual: Pixel 7a (anche con l'app già aperta)
- [ ] Da un telefono all'altro via WhatsApp la scaletta arriva intera — manual: musicista con un socio

## Tests

- `exportFile`: archivio vuoto; una scaletta con separatori; lo stesso
  brano in due scalette compare una volta; caratteri accentati ed emoji.
- `importFile`: JSON rotto; `format` sbagliato; `version` più nuova; campi
  mancanti o fuori regola (bpm 400, data non valida, titolo vuoto);
  riferimento a un brano inesistente; brano due volte nella stessa
  scaletta; file troppo grande; tipi sbagliati (numeri come testo).
- `importPlan`: titoli uguali con maiuscole e accenti diversi; brano già
  presente con BPM diverso (cambia, note tenute) e identico (non compare
  tra quelli che cambiano); due brani con lo stesso titolo nel telefono
  (si usa il primo in ordine alfabetico e di creazione); scaletta con
  stesso nome e data diversa (si aggiunge); stesso nome e stessa data (si
  sostituisce); sostituire tutto.
- Adapter SQLite: unire e sostituire su `node:sqlite`; transazione annullata
  se un inserimento fallisce; Live in corso cancellato con "Sostituisci",
  intatto con "Unisci" se la sua scaletta non viene sostituita.
- Rotte: Impostazioni → Importa → anteprima → conferma → elenco aggiornato;
  annulla senza cambiare niente.

## Blocking questions

## Changes during implementation

- **Estensione `.ecset`** (richiesta del musicista, 2026-12-08): il file si
  chiama `<scaletta o "archivio">-<AAAA-MM-GG>.ecset`, senza il prefisso
  `ec-setlist-`: l'estensione dice già che è di EC Setlist. Dentro resta
  JSON, condiviso come `application/json`.
- **"Condividi con EC Setlist"** (richiesta del musicista, prima fuori
  ambito): `expo-sharing` con `android.enabled` e i tipi
  `application/json` e `application/octet-stream` (come le chat passano un
  file sconosciuto). Android apre `setlist://expo-sharing`, cioè la rotta
  `src/app/expo-sharing.tsx`, che mostra Importa partendo dal file ricevuto
  e lo dimentica uscendo. Niente "Apri con": vedi Out of scope.
- I nomi dei moduli sono `transferFile.ts` e `readTransfer.ts` al posto di
  `exportFile.ts` e `importFile.ts`; la porta dei file è `FilePort`
  (`src/features/dati/filePort.ts`) con l'adapter `src/adapters/files/expoFiles.ts`.
- Le righe di Impostazioni stanno in `DataRows`; la lettura del file scelto
  o ricevuto è una funzione pura (`readPicked`), così la schermata non
  cambia stato dentro un effetto.

## Pull request description

Brani e scalette passano da un telefono all'altro con un file `.ecset`
(RF-40, RF-41, CU-25).

- **Esporta:** "Esporta tutto" in Impostazioni e "Condividi" in una
  scaletta aprono il menu di condivisione di Android (WhatsApp, Telegram,
  Drive, mail) con il file.
- **Importa:** da Impostazioni → "Importa da file", oppure da un'altra app
  con Condividi → EC Setlist. Prima di cambiare qualcosa l'app mostra
  un'anteprima: brani nuovi, brani che cambiano, scalette nuove e sostituite.
- **Unisci ai miei** (normale): un brano con lo stesso titolo prende BPM,
  metro e click dal file e tiene le note; una scaletta con stesso nome e data
  viene sostituita. **Sostituisci tutto** chiede una seconda conferma.
- Il file viene validato per intero: un file non valido o di una versione più
  nuova non cambia niente e dice perché. L'importazione è una sola
  transazione SQLite.
- Versione 0.1.0 (versionCode 1), la prima distribuita.
- README riscritto per il repo pubblico, con l'installazione dalle release
  di GitHub; licenza MIT.

Verifica: `corepack yarn premerge` passato. Prova manuale sul Pixel 7a:
importazione da file, Condividi, ricezione da "Condividi con EC Setlist".
Resta da provare tra due telefoni via WhatsApp.
