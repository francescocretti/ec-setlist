# Requisiti

Ogni requisito ha un ID stabile, una priorità e il caso d'uso da cui nasce. Priorità: **M** = necessario per la prima versione, **S** = utile, prima versione se costa poco, **C** = dopo. I requisiti **(proposta)** aspettano conferma.

## Modello dei dati

| Entità | Campi | Regole |
|---|---|---|
| Brano | id, titolo, bpm, metro, modalità_click, note, creato_il, modificato_il | Titolo obbligatorio, non vuoto. BPM intero da 30 a 300, facoltativo (senza BPM niente metronomo). Metro come numeratore/denominatore (2/4, 3/4, 4/4, 5/4, 6/8, 7/8, 12/8...), predefinito 4/4. Nel 6/8 il BPM è riferito alla semiminima; di partenza il click suona tutte le crome con accento sulla 1 e accento leggero sulla 4 (da confermare ascoltando). Modalità del click: attacco, continuo o nessuno; predefinita attacco. Accordatura, capotasto, suono o cambio di tempo si scrivono nelle note. Note: testo libero, poche righe. |
| Scaletta | id, nome, data, luogo, elementi, creata_il, modificata_il | Nome obbligatorio. Data e luogo facoltativi. |
| Elemento di scaletta | posizione, tipo (brano o separatore), id_brano o etichetta | Lo stesso brano può comparire una sola volta per scaletta. |
| Stato del live | id_scaletta, posizione_corrente, avviato_il | Salvato a ogni cambio di brano, per riprendere dopo un'interruzione. |

## Funzionali

### Modalità dell'app

| ID | Requisito | Pr. | CU |
|---|---|---|---|
| RF-00 | Due modalità separate: **Modifica** (archivio e scalette) e **Live** (scelta della scaletta ed esecuzione). In Live non si modificano brani né scalette. | M | tutti |

### Archivio dei brani

| ID | Requisito | Pr. | CU |
|---|---|---|---|
| RF-01 | Creare, modificare ed eliminare un brano con i campi del modello. | M | 01, 03, 04 |
| RF-02 | Eliminando un brano presente in scalette, avvisare con il numero di scalette e toglierlo da tutte dopo conferma. | M | 04 |
| RF-03 | Elenco alfabetico dei brani con BPM e metro; ricerca per titolo. | M | 05 |
| RF-04 | Tap tempo nel modulo del brano: dalla media degli ultimi 4–8 tocchi propone il BPM. | M | 02 |
| RF-05 | Anteprima del click nel modulo del brano: ▶/■ suona con BPM, metro e modalità correnti, anche non salvati, con lo stesso motore e gli stessi suoni del Live e l'indicatore dei battiti. | M | 02b |
| RF-06 | Durante l'anteprima, un cambio di BPM o metro si applica dall'inizio della battuta successiva, senza fermare il click e senza scatti. | M | 02b |
| RF-07 | L'anteprima si ferma salvando, annullando, uscendo dal modulo o mandando l'app in secondo piano. | M | 02b |
| RF-08 | Nell'archivio, uno swipe a sinistra su un brano mostra "Elimina", che porta alla conferma di RF-02. Con TalkBack la riga ha l'azione "Elimina". | S | 04 |

### Scalette

| ID | Requisito | Pr. | CU |
|---|---|---|---|
| RF-10 | Creare, modificare, duplicare ed eliminare una scaletta. | M | 06, 09, 10 |
| RF-11 | Aggiungere brani dall'archivio (con ricerca) e crearne uno nuovo senza uscire dalla scaletta. | M | 06 |
| RF-12 | Riordinare gli elementi trascinandoli; togliere un elemento dalla scaletta. | M | 07 |
| RF-13 | Separatori con etichetta (Pausa, Bis, Set 2, libera). | M | 08 |
| RF-14 | Elenco delle scalette, più recente in alto, con nome, data e numero di brani. | M | 11 |
| RF-15 | Durata stimata della scaletta. **(proposta, richiede il campo durata)** | C | — |
| RF-16 | Nell'elenco delle scalette, uno swipe a sinistra su una scaletta mostra "Elimina", che porta alla conferma. Con TalkBack la riga ha l'azione "Elimina". | S | 10 |

### Live

| ID | Requisito | Pr. | CU |
|---|---|---|---|
| RF-20 | Entrare nel Live da una scaletta con almeno un brano. Si apre la vista scaletta. | M | 12 |
| RF-21 | Schermo sempre acceso e tutto schermo (barre di sistema nascoste) finché il Live è attivo, in entrambe le viste. | M | 12 |
| RF-22 | Vista scaletta: tutti gli elementi numerati, caratteri grandi, BPM e metro, brano in corso segnato. | M | 13 |
| RF-23 | Toccando un brano della vista scaletta si apre la vista brano su quel brano, che diventa il corrente. | M | 14 |
| RF-24 | Vista brano: brano corrente (titolo, BPM, metro, note), brano successivo (titolo, BPM), posizione "n / totale". | M | 15 |
| RF-25 | Vista brano: Avanti con pulsante grande e swipe a sinistra; precedente con swipe a destra. | M | 16 |
| RF-26 | Vista brano: pulsante "Scaletta" per tornare alla vista scaletta. | M | 20 |
| RF-27 | All'ultimo brano il successivo è "Fine"; Avanti è disattivato. | M | 21 |
| RF-29 | Uscire dal Live solo dalla vista scaletta, con conferma o pressione prolungata. Il tasto Indietro di Android: dalla vista brano torna alla scaletta, dalla scaletta chiede conferma per uscire. | M | 22 |
| RF-2A | Salvare scaletta e brano corrente a ogni cambio e proporre di riprendere il Live alla riapertura. | M | 23 |

### Metronomo

| ID | Requisito | Pr. | CU |
|---|---|---|---|
| RF-30 | Nel live un solo pulsante "Click" avvia e ferma il metronomo nella modalità e al BPM del brano. Nel live non ci sono controlli per BPM, metro o modalità. | M | 15 |
| RF-31 | Modalità "Attacco": 2 battute complete del metro del brano, poi si ferma da sola. | M | 15 |
| RF-32 | Modalità "Continuo": suona finché non la si ferma. | M | 15 |
| RF-33 | Primo battito della battuta accentato (suono diverso). | M | 15 |
| RF-34 | Indicatore visivo dei battiti (battito corrente evidenziato, lampo sul primo). | M | 15 |
| RF-35 | Un solo metronomo alla volta. Cambiare brano o tornare alla scaletta ferma il click. **(proposta)** | M | 18 |
| RF-36 | Brano senza BPM o con click "nessuno": nessun pulsante del click; se manca il BPM, la dicitura "BPM non impostato". | M | 15 |
| RF-37 | Il click parte da solo quando si apre la vista di un brano (dalla scaletta, con Avanti, con gli swipe o alla ripresa), in ogni modalità, se in Impostazioni il click nel Live è "Subito". Con "Col pulsante" parte solo toccando il pulsante. Il pulsante lo ferma e lo fa ripartire. | M | 17 |
| RF-38 | In Impostazioni la scelta "Il click nel Live": Subito (predefinita) o Col pulsante. Resta sul telefono e non viaggia con i file esportati. | M | 17 |
| RF-39 | Il click esce dall'uscita audio attiva del telefono: cuffia cablata o Bluetooth. Nessuna uscita dedicata. | M | 17 |
| RF-3B | Se la cuffia si scollega durante il click (evento "audio becoming noisy" di Android), il click si ferma subito. | M | 24 |
| RF-3A | Numero di battute dell'attacco configurabile (default 2). **(proposta)** | C | 15 |

### Dati

| ID | Requisito | Pr. | CU |
|---|---|---|---|
| RF-40 | Esportare tutti i dati, o una scaletta con i suoi brani, in un file JSON con versione del formato e condividerlo con il menu di Android. | S | 25 |
| RF-41 | Importare il file, con anteprima e conferma, unendo ai dati del telefono o sostituendoli tutti. Unendo, un brano già presente (stesso titolo) prende BPM, metro e click dal file e tiene le sue note; una scaletta con lo stesso nome e la stessa data viene sostituita. | S | 25 |

## Non funzionali

| ID | Requisito | Pr. |
|---|---|---|
| RNF-01 | **Offline totale.** Nessuna funzione richiede rete. L'app non chiede il permesso di rete se non serve. | M |
| RNF-02 | **Precisione del metronomo, nativa e senza deriva.** Il click è generato dal motore audio nativo di Android (flusso audio a bassa latenza, es. Oboe/AAudio), mai da timer JavaScript o da API web. Ogni battito cade sul campione calcolato dalla posizione assoluta nel flusso (n × 60 / BPM × frequenza di campionamento), senza sommare intervalli. Criteri di accettazione: in 10 minuti di continuo a 60, 120 e 200 BPM lo scarto cumulato rispetto al tempo teorico è inferiore a 1 ms (misurato registrando l'uscita audio); il jitter tra battiti è sotto 1 ms; nessun battito perso con lo schermo che si aggiorna, swipe o app in secondo piano per pochi secondi. Va verificato con una prova tecnica prima di scrivere le schermate. | M |
| RNF-02b | **Latenza Bluetooth.** Con una cuffia Bluetooth il suono arriva in ritardo (di solito 100–300 ms) ma costante: il tempo resta esatto. L'indicatore visivo dei battiti è spostato della latenza di uscita misurata dal motore audio, così luce e suono coincidono. | S |
| RNF-03 | **Latenza dei comandi.** Avanti/indietro aggiorna lo schermo entro 100 ms; il click parte entro 150 ms dal tocco con la cuffia cablata (con il Bluetooth si aggiunge la latenza della cuffia). | M |
| RNF-04 | **Leggibilità da 1–2 metri.** Titolo del brano corrente almeno 48 sp, BPM almeno 40 sp, brano successivo almeno 28 sp. Contrasto testo/fondo almeno 7:1 (WCAG AAA) nel live, almeno 4,5:1 altrove. | M |
| RNF-05 | **Bersagli grandi.** Nel live, pulsanti di almeno 72 dp; altrove almeno 48 dp. | M |
| RNF-06 | **Durata della batteria.** Un live di 2 ore con schermo acceso non deve consumare più della batteria che consuma lo schermo stesso: niente animazioni continue a riposo. | M |
| RNF-07 | **Dati persistenti e sicuri.** Ogni modifica è salvata subito nel database locale; nessuna perdita se l'app viene chiusa. Migrazioni dello schema versionate. | M |
| RNF-08 | **Accessibilità.** Etichette per TalkBack su tutti i controlli; la dimensione del carattere di sistema non deve rompere il layout del live. | M |
| RNF-09 | **Android.** Versione minima Android 12 (API 31); riferimento Pixel 7a con Android 17. Tutta l'app solo in verticale. | M |
| RNF-10 | **Lingua.** Interfaccia in italiano. | M |
| RNF-11 | **Identità grafica.** Tema scuro di ec-cash; nessun tema chiaro. | M |
| RNF-12 | **Privacy.** Nessun dato esce dal telefono se non con un'esportazione esplicita. Nessuna analitica. | M |
