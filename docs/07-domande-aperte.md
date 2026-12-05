# Domande aperte

Lo stato di ogni domanda viene aggiornato qui. Le risposte chiuse finiscono in [02-decisioni.md](02-decisioni.md). Tra parentesi la proposta, se c'è.

## Sul palco

Chiuse il 2026-12-05 (vedi decisioni): uscita del click in cuffia, click solo con il pulsante, tutto in verticale, salto a un brano dalla vista scaletta.

1. **Protezione dai tocchi involontari**: serve un blocco? (Proposta: no blocco, lo swipe richiede un movimento deciso e lo swipe indietro rimedia a un errore.)
2. **Segno dei brani già suonati** nella vista scaletta: barrati o in grigio, o basta il segno sul brano in corso?
3. **Pulsante "Indietro" nella vista brano:** basta lo swipe a destra, o serve anche un pulsante piccolo? (Proposta: pulsante piccolo a sinistra di Avanti, come nel mockup.)
4. **Cuffia scollegata** (RF-3B): il click si ferma. Va bene, o preferisci che continui dall'altoparlante?

## Metronomo

5. **Suono del click:** un suono unico (legno, beep) o scelta tra più suoni? Volume regolabile nell'app o solo con i tasti del telefono?
6. **Metri in ottavi (6/8, 12/8, 7/8…).** Si decide ascoltando, nella prova tecnica. Partenza: BPM sulla semiminima, click su tutte le crome, accento sulla 1 e accento leggero sulla 4. Varianti da ascoltare: semiminima puntata al posto della semiminima; solo i battiti principali al posto di tutte le crome. Poi: la stessa regola per 12/8, 9/8 e 7/8?
7. **Accento:** solo il primo battito della battuta, o anche accenti personalizzati per i metri dispari (7/8 = 2+2+3)?
8. **Attacco di 2 battute sempre**, o un numero diverso per brano (RF-3A)?
9. **Brani con cambio di tempo** (es. intro lenta e poi veloce): servono due BPM, o basta scriverlo nelle note?
10. **Lampo dello schermo** sul primo battito: utile o fastidioso sul palco?

## Dati del brano e delle scalette

11. **Durata del brano:** serve, per avere la durata stimata della scaletta (RF-15)?
12. **Note diverse per scaletta:** una nota che vale solo in una scaletta (es. "stasera in medley con il successivo") oltre alle note del brano?
13. **Separatori** (Pausa, Bis, Set 2): servono (RF-13)?
14. **Lo stesso brano due volte** nella stessa scaletta (es. ripetuto nel bis): possibile?
15. **Elenchi di tonalità e accordature:** quali voci usate davvero? (Proposta: elenco base più voce libera.)

## Dati e dispositivo

16. **Copia dei dati** (RF-40, RF-41): serve esporta/importa? Altri membri della band useranno mai l'app con le stesse scalette?
17. **Telefono:** quale modello e quale versione di Android, per fissare la versione minima (proposta: Android 10).
18. **Distribuzione:** APK installato a mano, oppure Play Store (anche in test interno)?

## Tecnico

Chiuse il 2026-12-05: Yarn come gestore pacchetti, build dell'APK in locale.


19. **Remoto Git:** GitHub, GitLab, nessuno per ora?
20. **Prova tecnica dell'audio:** confermi che il primo passo dell'implementazione sia una prova del metronomo nativo su un telefono vero (deriva su 10 minuti, latenza, cuffia cablata e Bluetooth, varianti del 6/8, cambio di BPM durante l'anteprima), prima delle schermate? Serve Android Studio per compilare il modulo nativo.

## Ordine di lavoro proposto

1. Chiudere queste domande e confermare requisiti e mockup.
2. Prova tecnica del metronomo (precisione, latenza, uscita audio) su un telefono vero.
3. Scaffold Expo con la Foundation adattata: lint, typecheck, test, registro del progetto.
4. Archivio dei brani, poi scalette.
5. Live: esecuzione, metronomo, ripresa.
6. Esporta/importa, rifiniture, APK.
