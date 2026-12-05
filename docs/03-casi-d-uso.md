# Casi d'uso

Ogni caso ha: quando succede, cosa fa l'utente, esito. L'attore è sempre il musicista che usa l'app. I punti segnati **(proposta)** non sono ancora decisi: si confermano o si tolgono in [07-domande-aperte.md](07-domande-aperte.md).

L'app è sempre in verticale. Ha due modalità: **Modifica** (archivio dei brani e scalette, da casa o dalla sala prove) e **Live** (esecuzione di una scaletta sul palco). I casi da CU-01 a CU-11 e CU-25 sono in Modifica, quelli da CU-12 a CU-24 in Live.

## Archivio dei brani (Modifica)

**CU-01 · Aggiungere un brano.** A casa o in sala prove. Titolo (obbligatorio), BPM, metro, modalità del metronomo (Attacco, Continuo o nessuno), tonalità, accordatura, note. Esito: il brano è nell'archivio e si può usare in qualunque scaletta.

**CU-02 · Trovare il BPM giusto (proposta).** Mentre si inserisce o si modifica un brano, si batte il tempo con un pulsante ("tap tempo") e l'app propone il BPM. Si prova subito con l'anteprima (CU-02b).

**CU-02b · Ascoltare l'anteprima del click.** Nel modulo del brano, dopo aver impostato BPM, metro e modalità, si tocca ▶ e si sente il click esattamente come suonerà nel Live, con l'indicatore dei battiti. Cambiando BPM o metro mentre suona, il click si aggiorna sulla battuta successiva, senza fermarsi. Si ferma con ■, salvando o uscendo dal modulo. Funziona anche prima di salvare.

**CU-03 · Modificare un brano.** Si cambia qualunque campo. La modifica vale in tutte le scalette che contengono il brano.

**CU-04 · Eliminare un brano.** Chiede conferma. Se il brano è in qualche scaletta, l'app dice in quante e lo toglie anche da lì.

**CU-05 · Consultare l'archivio.** Elenco dei brani in ordine alfabetico, con BPM, metro e accordatura. Ricerca per titolo.

## Scalette (Modifica)

**CU-06 · Creare una scaletta.** Nome (es. "Bologna – Covo"), data e luogo facoltativi. Si aggiungono brani dall'archivio, anche nuovi al volo.

**CU-07 · Riordinare una scaletta.** Trascinando i brani. Si può anche togliere un brano dalla scaletta senza toglierlo dall'archivio.

**CU-08 · Dividere in set (proposta).** Separatori dentro la scaletta: "Pausa", "Bis", "Set 2". Nel live il separatore si vede come un brano, ma senza metronomo.

**CU-09 · Duplicare una scaletta.** Per partire da quella della sera prima.

**CU-10 · Eliminare una scaletta.** Chiede conferma. I brani restano nell'archivio.

**CU-11 · Consultare le scalette.** Elenco con nome, data, numero di brani. La più recente in alto.

## Concerto (Live)

Il Live ha due viste: la **vista scaletta** (la scaletta completa, come quella di carta) e la **vista brano** (il dettaglio del brano in corso, con il brano dopo).

**CU-12 · Entrare nel Live.** Si passa alla modalità Live e si sceglie la scaletta (oppure "Avvia live" dalla scaletta in Modifica). Si apre la vista scaletta. Da qui in poi lo schermo non si spegne e le barre di sistema sono nascoste, finché non si esce dal Live.

**CU-13 · Leggere la scaletta.** La vista scaletta mostra tutti i brani numerati, a caratteri grandi, con BPM e accordatura; i cambi di accordatura sono evidenziati. Il brano in corso (l'ultimo aperto) è segnato.

**CU-14 · Iniziare dal primo brano, o da un altro.** Toccando un brano qualsiasi si apre la vista brano su quel brano: di solito il primo, ma anche un altro se si salta un pezzo o si cambia ordine all'ultimo momento.

**CU-15 · Vedere a che punto si è.** Nella vista brano sono sempre visibili: brano in corso (titolo grande, BPM, metro, tonalità, accordatura, note), brano successivo, posizione ("5 / 14").

**CU-16 · Passare al brano successivo.** Pulsante grande "Avanti" oppure swipe verso sinistra. Il successivo diventa il corrente. Swipe verso destra per tornare al precedente (es. un tocco sbagliato).

**CU-17 · Far partire il click del brano.** Un solo pulsante grande "Click" avvia il metronomo nella modalità scelta per il brano in Modifica:
- **Attacco:** 2 battute al BPM e al metro del brano, primo battito accentato, poi si ferma da solo;
- **Continuo:** click senza fine, finché non si tocca di nuovo il pulsante.

Il click parte solo con il pulsante, mai da solo quando si avanza. Nel live non si regola niente: BPM, metro e modalità sono quelli del brano. Il tempo resta esatto anche dopo molti minuti di continuo (metronomo nativo, senza deriva). Il click esce in cuffia (cablata o Bluetooth) e lo sente solo chi usa l'app. Insieme al suono, un indicatore visivo dei battiti. Se il brano non ha click, il pulsante non c'è.

**CU-18 · Fermare il click e cambiare brano.** Passare a un altro brano o tornare alla scaletta ferma il click (proposta).

**CU-19 · Prepararsi al brano dopo.** Se il brano successivo ha un'accordatura diversa da quella in corso, l'app lo evidenzia (proposta: in oro, "Cambio accordatura: Drop D").

**CU-20 · Tornare alla scaletta.** Dalla vista brano, il pulsante "Scaletta" (in alto) riporta alla vista scaletta, con il brano in corso segnato. Da lì si tocca un altro brano per saltarci.

**CU-21 · Fine della scaletta.** All'ultimo brano il successivo dice "Fine"; Avanti è spento.

**CU-22 · Uscire dal Live.** Dalla vista scaletta, "Esci" con conferma (o pressione prolungata), per evitare uscite involontarie. Si torna a Modifica.

**CU-23 · Riprendere dopo un'interruzione.** Se l'app si chiude (chiamata, batteria, crash), alla riapertura propone di riprendere il Live dallo stesso brano.

**CU-24 · La cuffia si scollega (proposta).** Se la cuffia si stacca o il Bluetooth cade durante il click, il click si ferma subito, per non farlo uscire dall'altoparlante del telefono.

## Dati

**CU-25 · Fare una copia dei dati (proposta).** Esporta brani e scalette in un file (es. su Drive o via messaggio) e li reimporta, per un telefono nuovo o per non perderli.
