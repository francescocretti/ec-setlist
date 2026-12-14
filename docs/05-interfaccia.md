# Interfaccia

Bozza da confermare. Mockup navigabile in [mockup/index.html](mockup/index.html) (apri il file nel browser).

## Struttura

L'app ha due modalità, nettamente separate anche nell'aspetto.

```
Avvio
 ├─ Modifica  (barra sottile in alto: EC SETLIST al centro, ⚙ a destra; barra in basso con icone: Scalette · Brani)
 │   ├─ Scalette → Scaletta (elenco riordinabile) → Aggiungi brani
 │   ├─ Brani    → Brano (modulo)
 │   └─ ⚙ Impostazioni → Esporta tutto, Importa da file (→ anteprima), Prova del metronomo, versione
 └─ Live       (tutto schermo, niente barra)
     ├─ Scegli la scaletta
     ├─ Vista scaletta   (la scaletta completa; tocco su un brano → vista brano)
     └─ Vista brano      (dettaglio, Avanti, Click; "Scaletta" per tornare)
```

- **All'avvio** si apre l'ultima modalità usata. Se c'è un live interrotto, prima di tutto compare "Riprendi il live di *Torino – Magazzino sul Po* dal brano 5?".
- **Passare a Live:** pulsante "Live" in alto nell'elenco delle scalette, e "Avvia live" dentro ogni scaletta.
- **Tutta l'app è in verticale.**
- **Uscire da Live:** solo dalla vista scaletta, con "Esci" e pressione prolungata (1 secondo, un anello che si riempie) o conferma. Il tasto Indietro di Android: dalla vista brano torna alla scaletta, dalla scaletta chiede conferma.

## Modifica

Stile ec-cash: tema scuro, card con bordi tenui, rosa per l'azione principale, oro per le selezioni.

- **Barra in alto:** sottile, sopra le due schede: il nome EC SETLIST al centro, spaziato, e l'ingranaggio delle impostazioni a destra.
- **Le schermate simili si somigliano.** Le due schede hanno sotto la barra il titolo e i loro pulsanti. Ogni schermata aperta da lì (scaletta, dati, aggiungi brani, brano, impostazioni, prova del metronomo) ha in alto lo stesso link oro "‹ Scalette", "‹ Scaletta", "‹ Brani"… che torna da dove si è venuti.

### Brani
- Elenco alfabetico, una riga per brano: titolo, poi "120 · 4/4" in grigio, a destra l'icona della modalità del click.
- Ricerca in alto, pulsante "+ Brano".
- Swipe a sinistra su una riga: compare "Elimina" (bordo e testo rossi), che chiede conferma come nel modulo.

### Brano (modulo)
- Titolo.
- BPM: numero grande con − e +, pulsante "Tap" per batterlo.
- Metro: scelta tra 2/4, 3/4, 4/4, 5/4, 6/8, 7/8, 12/8, altro.
- Click: tre opzioni affiancate, **Attacco** (2 battute) · **Continuo** · **Nessuno**.
- **Anteprima:** riquadro sotto BPM, metro e click, con ▶/■ grande e i pallini dei battiti. Suona come nel Live; cambiando BPM o metro mentre suona, il click si aggiorna alla battuta successiva.
- Note: testo libero, consigliate 3–4 righe (nel live si leggono da lontano): accordatura, capotasto, suono, cambi di tempo.

### Scalette
- Elenco: nome, data e luogo, numero di brani. La più recente in alto. Swipe a sinistra su una riga: compare "Elimina", che chiede conferma.
- Scaletta: nome, data, luogo; elenco numerato dei brani con maniglia per trascinarli; "+ Aggiungi brani" (selezione multipla dall'archivio, con ricerca e "+ Nuovo brano"); "+ Separatore" (proposta); Condividi (manda la scaletta e i suoi brani come file), Duplica, Elimina; in fondo il pulsante rosa grande "Avvia live".

### Impostazioni e Importa
- Impostazioni: "Il click nel Live", con le opzioni Subito (predefinita) e Col pulsante; "Esporta tutto" apre il menu di condivisione di Android con il file di tutti i dati; "Importa da file" apre Importa.
- Importa: "Scegli il file" apre il selettore di sistema. Da WhatsApp, Telegram o il file manager si arriva qui anche con Condividi → EC Setlist, e l'anteprima del file ricevuto si apre subito. Un file non valido dice cosa non va e non cambia niente. Poi l'anteprima: scelta tra "Unisci ai miei" e "Sostituisci tutto"; per unire, riquadri con brani nuovi, brani che cambiano (e cosa cambia), scalette nuove e scalette sostituite; per sostituire, quanti brani e scalette si cancellano e quanti arrivano. "Importa" (con seconda conferma per sostituire) e "Annulla". Alla fine il riepilogo e "Fine", che torna alle scalette.

## Live

Pensato per un telefono su asta o leggio, letto da 1–2 metri. Fondo nero puro (meno luce sul palco, meno batteria sugli schermi OLED), testo crema, pochi colori con un significato fisso:

| Colore | Significato |
|---|---|
| Crema `#f6eee9` | Brano in corso. |
| Grigio `#b3a29e` | Brano successivo, etichette, brani già suonati. Più chiaro del grigio di Modifica (`#a18e8a`, 6,7:1) per arrivare a 7:1 sul nero. |
| Oro `#f2c14e` | Battito accentato, selezioni. |
| Rosa `#b85b65` | Comandi: Avanti, Click, brano in corso. I pulsanti hanno il bordo rosa e il fondo rosa scuro `#6e2f37` con testo crema (8,6:1): sul rosa pieno il testo arriva solo a 4,3:1. |

### Scegli la scaletta
Elenco delle scalette con caratteri grandi; un tocco apre la vista scaletta.

### Vista scaletta
La scaletta di carta, in grande: numero, titolo, BPM e metro per ogni brano; il brano in corso segnato in rosa. Un tocco su un brano apre la vista brano da lì. In alto il nome della scaletta e "Esci" (pressione prolungata).

### Vista brano

```
┌───────────────────────────────┐
│ ‹ Scaletta  Torino     5 / 14 │  barra sottile
│                               │
│ NERO SU NERO                  │  titolo, ≥ 48 sp
│ 120 BPM · 4/4                 │  ≥ 40 sp
│ ┌───────────────────────────┐ │
│ │ Parte Franz da solo,      │ │  note, ≥ 22 sp
│ │ 4 giri. Finale secco.     │ │
│ └───────────────────────────┘ │
│        ●  ○  ○  ○             │  battiti
│ ┌───────────────────────────┐ │
│ │   ▶ CLICK · Attacco ×2    │ │  ≥ 72 dp
│ └───────────────────────────┘ │
│ DOPO                          │
│ Lampi · 140                   │  ≥ 28 sp
│ ┌───────────────────────────┐ │
│ │        AVANTI  ›          │ │  ≥ 72 dp
│ └───────────────────────────┘ │
└───────────────────────────────┘
```

- **‹ Scaletta** in alto torna alla vista scaletta (e ferma il click).
- **Swipe** a sinistra = Avanti, a destra = precedente, su tutta l'area del brano. Niente pulsante ‹ (decisione del 2026-12-06).
- **Battiti:** un pallino per tempo della battuta; il primo è oro e lampeggia più forte. Con l'attacco, sotto i pallini il conto "1 · 2" delle battute.
- **Pulsante Click:** il click parte da solo all'apertura del brano; con "Col pulsante" in Impostazioni parte solo quando lo si tocca (decisione del 2026-12-14). Dice la modalità del brano. Toccato durante il click, lo ferma; toccato di nuovo, lo fa ripartire. Nel live non ci sono controlli del metronomo: BPM, metro e modalità si cambiano solo in Modifica.
- **Note lunghe:** il testo si riduce fino a un minimo, poi scorre; l'interfaccia non deve mai spingere fuori Avanti.
- **Separatore:** schermata con l'etichetta grande ("PAUSA") e il brano dopo; niente click.
- **Fine:** dopo l'ultimo brano "DOPO" dice "Fine"; Avanti è spento.
