# Interfaccia

Bozza da confermare. Mockup navigabile in [mockup/index.html](mockup/index.html) (apri il file nel browser).

## Struttura

L'app ha due modalità, nettamente separate anche nell'aspetto.

```
Avvio
 ├─ Modifica  (barra in basso: Scalette · Brani · Altro)
 │   ├─ Scalette → Scaletta (elenco riordinabile) → Aggiungi brani
 │   ├─ Brani    → Brano (modulo)
 │   └─ Altro    → Esporta / Importa, versione
 └─ Live       (tutto schermo, niente barra)
     ├─ Scegli la scaletta
     ├─ Vista scaletta   (la scaletta completa; tocco su un brano → vista brano)
     └─ Vista brano      (dettaglio, Avanti, Click; "Scaletta" per tornare)
```

- **All'avvio** si apre l'ultima modalità usata. Se c'è un live interrotto, prima di tutto compare "Riprendi il live di *Bologna – Covo* dal brano 5?".
- **Passare a Live:** pulsante rosa "Live" fisso in alto in Modifica, e "Avvia live" dentro ogni scaletta.
- **Tutta l'app è in verticale.**
- **Uscire da Live:** solo dalla vista scaletta, con "Esci" e pressione prolungata (1 secondo, un anello che si riempie) o conferma. Il tasto Indietro di Android: dalla vista brano torna alla scaletta, dalla scaletta chiede conferma.

## Modifica

Stile ec-cash: tema scuro, card con bordi tenui, rosa per l'azione principale, oro per le selezioni.

### Brani
- Elenco alfabetico, una riga per brano: titolo, poi "120 · 4/4 · Drop D" in grigio, a destra l'icona della modalità del click.
- Ricerca in alto, pulsante "+ Brano".

### Brano (modulo)
- Titolo.
- BPM: numero grande con − e +, pulsante "Tap" per batterlo (proposta).
- Metro: scelta tra 2/4, 3/4, 4/4, 5/4, 6/8, 7/8, 12/8, altro.
- Click: tre opzioni affiancate, **Attacco** (2 battute) · **Continuo** · **Nessuno**.
- **Anteprima:** riquadro sotto BPM, metro e click, con ▶/■ grande e i pallini dei battiti. Suona come nel Live; cambiando BPM o metro mentre suona, il click si aggiorna alla battuta successiva.
- Tonalità: elenco (Do, Do#, Re… maggiore/minore) con voce libera.
- Accordatura: elenco (Standard, Mezzo tono sotto, Drop D, Drop C…) con voce libera; eventuale capotasto nella stessa voce.
- Note: testo libero, consigliate 3–4 righe (nel live si leggono da lontano).

### Scalette
- Elenco: nome, data e luogo, numero di brani. La più recente in alto.
- Scaletta: nome, data, luogo; elenco numerato dei brani con maniglia per trascinarli; "+ Aggiungi brani" (selezione multipla dall'archivio, con ricerca e "+ Nuovo brano"); "+ Separatore" (proposta); in fondo il pulsante rosa grande "Avvia live".

## Live

Pensato per un telefono su asta o leggio, letto da 1–2 metri. Fondo nero puro (meno luce sul palco, meno batteria sugli schermi OLED), testo crema, pochi colori con un significato fisso:

| Colore | Significato |
|---|---|
| Crema `#f6eee9` | Brano in corso. |
| Grigio `#a18e8a` | Brano successivo, etichette. |
| Oro `#f2c14e` | Attenzione: cambio di accordatura, battito accentato. |
| Rosa `#b85b65` | Comandi: Avanti, Click. |

### Scegli la scaletta
Elenco delle scalette con caratteri grandi; un tocco apre la vista scaletta.

### Vista scaletta
La scaletta di carta, in grande: numero, titolo, BPM e accordatura per ogni brano; i cambi di accordatura in oro; il brano in corso segnato in rosa. Un tocco su un brano apre la vista brano da lì. In alto il nome della scaletta e "Esci" (pressione prolungata).

### Vista brano

```
┌───────────────────────────────┐
│ ‹ Scaletta  Bologna    5 / 14 │  barra sottile
│                               │
│ NERO SU NERO                  │  titolo, ≥ 48 sp
│ 120 BPM · 4/4                 │  ≥ 40 sp
│ Mi minore · Drop D            │
│ ┌───────────────────────────┐ │
│ │ Parte Franz da solo,      │ │  note, ≥ 22 sp
│ │ 4 giri. Finale secco.     │ │
│ └───────────────────────────┘ │
│        ●  ○  ○  ○             │  battiti
│ ┌───────────────────────────┐ │
│ │   ▶ CLICK · Attacco ×2    │ │  ≥ 72 dp
│ └───────────────────────────┘ │
│ DOPO                          │
│ Lampi · 140 · Standard        │  ≥ 28 sp
│ ⚠ Cambio accordatura          │  oro
│ ┌──────┐ ┌──────────────────┐ │
│ │  ‹   │ │   AVANTI  ›      │ │  ≥ 72 dp
│ └──────┘ └──────────────────┘ │
└───────────────────────────────┘
```

- **‹ Scaletta** in alto torna alla vista scaletta (e ferma il click).
- **Swipe** a sinistra = Avanti, a destra = precedente, su tutta l'area del brano.
- **Battiti:** un pallino per tempo della battuta; il primo è oro e lampeggia più forte. Con l'attacco, sotto i pallini il conto "1 · 2" delle battute.
- **Pulsante Click:** parte solo quando lo si tocca, mai da solo all'apertura del brano. Dice la modalità del brano. Toccato durante il click, lo ferma. Nel live non ci sono controlli del metronomo: BPM, metro e modalità si cambiano solo in Modifica.
- **Note lunghe:** il testo si riduce fino a un minimo, poi scorre; l'interfaccia non deve mai spingere fuori Avanti.
- **Separatore** (proposta): schermata con l'etichetta grande ("PAUSA") e il brano dopo.
- **Fine:** dopo l'ultimo brano "DOPO" dice "Fine"; Avanti è spento.
