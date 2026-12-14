---
issue: "nessuno (progetto senza issue tracker): feedback dei soci del 2026-12-14; RF-37, RF-38"
# draft: under analysis; ready: analysis complete, no blocking question;
# in-progress: being implemented; done: merged; superseded: overtaken before
# it was implemented, with superseded-by naming the decision or plan.
status: in-progress
risk-reassessment: "no: una preferenza locale nel database del telefono, nessuna rete, nessun dato personale, nessun permesso nuovo"
---

# Plan — Click che parte subito

## Goal

Dal feedback dei soci: nel Live è meglio che il click parta da solo appena
si apre un brano, senza toccare il pulsante. Chi preferisce il comportamento
di prima lo sceglie in Impostazioni: "Il click nel Live" parte **subito**
(predefinito) o **col pulsante**.

## Verified context

- Fino a oggi la regola era l'opposto: decisione del 2026-12-05 "Il click
  parte solo con il pulsante" (`docs/02-decisioni.md`), RF-37
  (`docs/04-requisiti.md`), CU-17 (`docs/03-casi-d-uso.md`), la vista brano
  in `docs/05-interfaccia.md`.
- La vista brano del Live monta un `SongClick` con `key={position}`
  (`src/features/live/LiveSongScreen.tsx`): ogni brano è un componente
  nuovo, e smontandolo `useClickSession` ferma il click (RF-35). React
  esegue le pulizie dei componenti smontati prima degli effetti di quelli
  montati, quindi lo stop del brano di prima arriva prima dell'avvio del
  nuovo.
- Un `onEnded` del giro fermato non raggiunge il brano nuovo: l'adattatore
  scarta gli eventi con una sequenza non più registrata
  (`src/adapters/metronome/nativeMetronome.ts`).
- Non esiste ancora un posto per le preferenze: le tabelle sono `songs`,
  `setlists`, `setlist_items`, `live_session`
  (`src/adapters/db/migrations.ts`).
- "Sostituisci tutto" dell'importazione cancella solo `live_session`,
  `setlists` e `songs` (`src/adapters/db/sqliteDataTransfer.ts`): una
  tabella nuova non viene toccata.

## Decisions

- **2026-12-14, con il committente:** due opzioni in Impostazioni, "Subito"
  (predefinita) e "Col pulsante". Con "Subito" il click parte in ogni
  modalità, Attacco e Continuo, ogni volta che si apre la vista di un brano:
  dalla scaletta del Live, con Avanti, con gli swipe e alla ripresa.
- **2026-12-14, con il committente:** il click parte anche senza cuffia.
  RF-3B resta: se la cuffia si scollega durante il click, il click si ferma.
- Il pulsante resta: ferma il click e lo fa ripartire.
- Brano senza click (senza BPM o "nessuno") e separatori: non parte niente
  (RF-36).
- **Dove si salva:** migrazione 4, tabella `settings` (chiave, valore). Porta
  `SettingsRepository` nella nuova funzione `impostazioni`, adattatore SQLite
  in `src/adapters/db/`. Un valore sconosciuto o illeggibile vale il
  predefinito (input validato al confine).
- **Il Live legge la preferenza all'ingresso**, con la scaletta
  (`useLiveSession`): in Live le Impostazioni non si aprono. Se la lettura
  fallisce vale il predefinito, perché il Live deve partire comunque.
- Le preferenze sono del telefono: non entrano nel file `.ecset` e
  l'importazione non le cambia.

## Out of scope

- L'anteprima nel modulo del brano: parte sempre col pulsante.
- Il numero di battute dell'attacco (RF-3A).
- Un controllo dell'uscita audio prima di partire.

## Invariants

- Il click è generato e temporizzato dal motore nativo, mai da timer
  JavaScript (RNF-02): l'avvio automatico chiama solo `start` della porta.
- Un solo metronomo alla volta, e cambiare brano ferma il click (RF-35).
- CORE-CONTRACT-001: la preferenza letta dal database è validata.
- STRUCT-PORT-001: la funzione vede le preferenze solo dalla porta.
- WCAG 2.2 AA: la scelta in Impostazioni è un gruppo di radio con etichetta,
  bersagli di 48 dp.

## Files and commits

`feat(impostazioni): click del Live che parte subito, con la scelta in Impostazioni`

- `src/adapters/db/migrations.ts`: migrazione 4, `settings`.
- `src/features/impostazioni/`: tipi, valori predefiniti e lettura,
  `settingsRepository.ts`, `ClickStartSetting.tsx`, archivio in memoria per
  i test.
- `src/adapters/db/sqliteSettingsRepository.ts` e test.
- `src/root/dependencies.tsx`: `settings`.
- `src/app/impostazioni.tsx`: la scelta.
- `src/features/live/useLiveSession.ts`, `LiveSongScreen.tsx`,
  `src/app/live/[id]/_layout.tsx`, `src/app/live/[id]/brano.tsx`.
- Documenti: `02-decisioni.md`, `03-casi-d-uso.md`, `04-requisiti.md`,
  `05-interfaccia.md`.

## Acceptance

- [x] Con "Subito" aprire un brano con click lo fa partire nella sua modalità — auto: LiveSongScreen.test
- [x] Passare al brano dopo ferma il click di prima e fa partire quello nuovo — auto: LiveSongScreen.test
- [x] Con "Col pulsante" il click parte solo toccando il pulsante — auto: LiveSongScreen.test
- [x] Brani senza click e separatori non fanno partire niente — auto: LiveSongScreen.test
- [x] La scelta si salva e vale "Subito" se manca o non è valida — auto: sqliteSettingsRepository.test
- [x] Il Live legge la scelta all'ingresso e usa "Subito" se la lettura fallisce — auto: useLiveSession.test
- [x] Impostazioni mostra e cambia la scelta — auto: ClickStartSetting.test
- [ ] Sul telefono, con la cuffia, il click parte entro 150 ms dall'apertura del brano e non si sovrappone a quello di prima con swipe rapidi — manual: Francesco

## Tests

- Vista brano: avvio automatico in Attacco e in Continuo; niente avvio con
  "Col pulsante"; niente avvio per brano senza BPM, "nessuno" e separatore;
  cambio di brano con stop e nuovo avvio; il pulsante ferma il click partito
  da solo.
- Adattatore SQLite: predefinito senza riga, salvataggio, valore non valido.
- `useLiveSession`: preferenza letta, lettura fallita.
- `ClickStartSetting`: mostra la scelta salvata, la cambia, errore di
  salvataggio.

## Blocking questions

## Changes during implementation

- Aggiornata anche `docs/07-domande-aperte.md`, che dava per chiusa la
  regola "click solo con il pulsante".
- `SongClick` calcola il click del brano con `useMemo`: così l'effetto che
  lo fa partire dipende da valori stabili e parte una volta per brano, senza
  un ref di guardia (che in StrictMode lo lascerebbe fermo).

## Pull request description

Il click del Live parte da solo all'apertura di un brano, come chiesto dai
soci. In Impostazioni, "Il click nel Live": Subito (predefinito) o Col
pulsante. La scelta sta in una tabella nuova del database (migrazione 4) e
non viaggia con i file `.ecset`.

Da verificare sul telefono: con la cuffia, apertura di un brano dalla
scaletta, Avanti e swipe rapidi avanti e indietro (un solo click alla
volta); "Col pulsante" torna al comportamento di prima.
