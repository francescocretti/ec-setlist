---
issue: "nessuno (progetto senza issue tracker): feedback dei soci del 2026-12-14; RF-02, RF-08, RF-10, RF-16"
# draft: under analysis; ready: analysis complete, no blocking question;
# in-progress: being implemented; done: merged; superseded: overtaken before
# it was implemented, with superseded-by naming the decision or plan.
status: in-progress
risk-reassessment: "no: un modo nuovo di arrivare a eliminazioni che esistono già, con la stessa conferma"
---

# Plan — Eliminare con lo swipe

## Goal

Dal feedback dei soci: eliminare un brano o una scaletta senza aprirli.
Nell'archivio dei brani e nell'elenco delle scalette, uno swipe a sinistra
su una riga mostra il pulsante "Elimina"; toccandolo arriva la stessa
conferma che c'è dentro il brano e dentro la scaletta.

## Verified context

- Oggi un brano si elimina solo dal suo modulo, con la conferma di RF-02
  che dice in quante scalette compare (`src/features/brani/SongFormScreen.tsx`,
  `removalMessage`, `countSetlists`).
- Una scaletta si elimina solo dalla scaletta, con la conferma "I brani
  restano nell'archivio" (`src/features/scalette/SetlistScreen.tsx`).
- Le liste sono `FlatList` di `Pressable`
  (`src/features/brani/SongListScreen.tsx`,
  `src/features/scalette/SetlistListScreen.tsx`) caricate con `useLoaded`.
- `react-native-gesture-handler` 3.3 e Reanimated 4 ci sono già;
  `ReanimatedSwipeable` è in `react-native-gesture-handler/ReanimatedSwipeable`.
  In Jest i worklet di Reanimated non si caricano: `jest.setup.js` sostituisce
  già la lista trascinabile con una `FlatList`.
- Nel Live lo swipe orizzontale cambia brano, ma il Live non ha liste da
  eliminare: nessun conflitto.

## Decisions

- **2026-12-14, con il committente:** swipe a sinistra che mostra un
  pulsante "Elimina", poi la conferma. Niente eliminazione con lo swipe
  completo, niente pressione prolungata.
- **2026-12-14, con il committente:** solo nell'archivio dei brani e
  nell'elenco delle scalette. Le righe della scaletta tengono il ✕.
- Un componente comune `SwipeToDelete` in `src/ui/`, attorno alla riga.
- TalkBack: ogni riga ha l'azione "Elimina", che porta alla stessa
  conferma (WCAG 2.5.1: un gesto ha sempre un'alternativa).
- Le conferme sono le stesse del modulo e della scaletta: i testi passano
  in `songLabels.ts` e `setlistLabels.ts`, condivisi.
- Dopo l'eliminazione la lista si ricarica; se fallisce, un messaggio sopra
  la lista.

## Out of scope

- Le righe dentro la scaletta.
- Annullare un'eliminazione dopo la conferma.
- Eliminare più elementi insieme.

## Invariants

- RF-02: eliminando un brano la conferma dice in quante scalette compare.
- WCAG 2.2 AA: pulsante "Elimina" di almeno 48 dp, contrasto 4,5:1, azione
  accessibile al posto del gesto.
- La lista si scorre in verticale come prima: lo swipe parte solo con un
  movimento orizzontale.

## Files and commits

`feat(liste): eliminare brani e scalette con lo swipe`

- `src/ui/SwipeToDelete.tsx`.
- `src/features/brani/SongListScreen.tsx`, `songLabels.ts`,
  `SongFormScreen.tsx`; `src/app/(modifica)/brani.tsx`.
- `src/features/scalette/SetlistListScreen.tsx`, `setlistLabels.ts`,
  `SetlistScreen.tsx`.
- `jest.setup.js`: `ReanimatedSwipeable` senza worklet.
- Documenti: `02-decisioni.md`, `04-requisiti.md`, `05-interfaccia.md`.

## Acceptance

- [x] "Elimina" su un brano chiede conferma con il numero di scalette e lo toglie dall'archivio — auto: SongListScreen.test
- [x] Annulla nella conferma non elimina niente — auto: SongListScreen.test
- [x] "Elimina" su una scaletta chiede conferma e la toglie dall'elenco — auto: SetlistListScreen.test
- [x] L'azione TalkBack "Elimina" porta alla stessa conferma — auto: SongListScreen.test, SetlistListScreen.test
- [x] Un'eliminazione fallita lo dice sopra la lista — auto: SetlistListScreen.test
- [ ] Sul telefono lo swipe a sinistra mostra "Elimina", la lista scorre in verticale senza aprire il pulsante e un tocco sulla riga apre ancora brano o scaletta — manual: Francesco

## Tests

- Archivio: Elimina → conferma con il conteggio → brano tolto; Annulla;
  azione accessibile.
- Scalette: Elimina → conferma → scaletta tolta; azione accessibile;
  eliminazione fallita.

## Blocking questions

## Changes during implementation

- La larghezza del pulsante "Elimina" (96 dp) è `SWIPE_ACTION_WIDTH` in
  `src/theme/theme.constants.ts`, accanto agli altri bersagli; un test in
  `src/theme/contrast.test.ts` controlla il rosso sul fondo del pulsante
  (4,5:1).
- I testi delle conferme passano in `songLabels.ts`
  (`songRemovalMessage`) e `setlistLabels.ts` (`setlistRemovalMessage`),
  usati anche dal modulo del brano e dalla scaletta.

## Pull request description

Nell'archivio dei brani e nell'elenco delle scalette uno swipe a sinistra
mostra "Elimina", con la stessa conferma di prima (per un brano dice in
quante scalette compare). Con TalkBack c'è l'azione "Elimina" sulla riga.

Da verificare sul telefono: swipe a sinistra, scorrimento verticale della
lista senza aprire il pulsante, tocco sulla riga che apre ancora il brano o
la scaletta.
