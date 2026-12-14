# Domande aperte

Lo stato di ogni domanda viene aggiornato qui. Le risposte chiuse finiscono in [02-decisioni.md](02-decisioni.md). Tra parentesi la proposta, se c'è.

## Sul palco

Chiuse il 2026-12-05 (vedi decisioni): uscita del click in cuffia, click solo con il pulsante (cambiata il 2026-12-14: parte subito, con la scelta in Impostazioni), tutto in verticale, salto a un brano dalla vista scaletta.

1. **Protezione dai tocchi involontari**: serve un blocco? (Proposta: no blocco, lo swipe richiede un movimento deciso e lo swipe indietro rimedia a un errore.)
2. **Segno dei brani già suonati:** Chiusa il 2026-12-06 (vedi decisioni).
3. **Pulsante "Indietro" nella vista brano:** Chiusa il 2026-12-06 (vedi decisioni).
4. **Cuffia scollegata:** Chiusa il 2026-12-06 (vedi decisioni).

## Metronomo

5. **Suono del click:** un suono unico (legno, beep) o scelta tra più suoni? Volume regolabile nell'app o solo con i tasti del telefono?
6. **Metri in ottavi (6/8, 12/8, 7/8…).** Si decide ascoltando, nella prova tecnica. Partenza: BPM sulla semiminima, click su tutte le crome, accento sulla 1 e accento leggero sulla 4. Varianti da ascoltare: semiminima puntata al posto della semiminima; solo i battiti principali al posto di tutte le crome. Poi: la stessa regola per 12/8, 9/8 e 7/8?
7. **Accento:** solo il primo battito della battuta, o anche accenti personalizzati per i metri dispari (7/8 = 2+2+3)?
8. **Attacco di 2 battute sempre**, o un numero diverso per brano (RF-3A)?
9. **Brani con cambio di tempo** Chiusa il 2026-12-06 (vedi decisioni).
10. **Lampo dello schermo:** Chiusa il 2026-12-06 (vedi decisioni).

## Dati del brano e delle scalette

11. **Durata del brano:** Chiusa il 2026-12-06 (vedi decisioni).
12. **Note diverse per scaletta:** Chiusa il 2026-12-06 (vedi decisioni).
13. **Separatori:** Chiusa il 2026-12-06 (vedi decisioni).
14. **Lo stesso brano due volte:** Chiusa il 2026-12-06 (vedi decisioni).
15. **Elenchi di tonalità e accordature:** Chiusa il 2026-12-06 (vedi decisioni).

## Dati e dispositivo

16. **Copia dei dati:** Chiusa il 2026-12-08: sì, i soci usano l'app; esporta e importa (RF-40, RF-41, vedi decisioni).
17. **Distribuzione:** APK firmato nelle release di GitHub, installato a mano dai soci (2026-12-08). Resta da decidere se passare al Play Store, anche solo in test interno.

## Tecnico

Chiuse il 2026-12-05: Yarn come gestore pacchetti, build dell'APK in locale.


18. **Remoto Git:** Chiusa: GitHub (`francescocretti/ec-setlist`); prova tecnica fatta (`docs/features/prova-metronomo/plan.md`).
19. **Prova tecnica dell'audio:** Chiusa: GitHub (`francescocretti/ec-setlist`); prova tecnica fatta (`docs/features/prova-metronomo/plan.md`).

## Ordine di lavoro proposto

1. Chiudere queste domande e confermare requisiti e mockup.
2. Prova tecnica del metronomo (precisione, latenza, uscita audio) su un telefono vero.
3. Scaffold Expo con la Foundation adattata: lint, typecheck, test, registro del progetto.
4. Archivio dei brani, poi scalette.
5. Live: esecuzione, metronomo, ripresa.
6. Esporta/importa, rifiniture, APK.
