# EC Setlist

App Android della band Electric Circus per il palco. Mostra la scaletta in grande, con il brano in corso e quello
dopo, e per ogni brano dà un click di riferimento per partire al tempo giusto. Brani e scalette si preparano a casa
o in sala prove e si condividono con i soci con un file.

Funziona tutta offline: niente account, niente rete. I dati restano nel telefono.

## Installazione

Serve Android 12 o più recente. L'app non è sul Play Store: si installa da un APK.

1. Dal telefono scarica l'APK dell'ultima versione:
   [**ec-setlist.apk**](https://github.com/francescocretti/ec-setlist/releases/latest/download/ec-setlist.apk)
   (tutte le versioni sono nella pagina [Releases](https://github.com/francescocretti/ec-setlist/releases)).
2. Aprilo. Android chiede di **consentire le installazioni da questa fonte** (il browser o File): consenti.
3. **Play Protect** può avvisare che l'app è sconosciuta: scegli **Installa comunque**. Succede perché l'app non
   viene dal Play Store.
4. Gli aggiornamenti si installano allo stesso modo, sopra la versione che hai: brani e scalette restano.

## Le due modalità

- **Modifica**, per preparare: due schede in basso, **Scalette** e **Brani**, e l'ingranaggio in alto a destra
  per le impostazioni.
- **Live**, per il palco: schermo nero a tutto schermo, testo grande, lo schermo non si spegne. Si apre con
  **Avvia live** in una scaletta o con **Live** nell'elenco delle scalette.

## Brani

Nella scheda **Brani** c'è l'archivio, in ordine alfabetico e con la ricerca per titolo. Ogni brano ha:

- **titolo**;
- **BPM**, da 30 a 300, o nessuno se il brano non ha click. Il **tap tempo** propone il BPM dai tuoi tocchi;
- **metro**: 2/4, 3/4, 4/4, 5/4, 2/2, 6/8, 9/8, 12/8, 7/8 o 5/8;
- **click**: **Attacco** (due battute e si ferma), **Continuo** (finché non lo fermi) o **Nessuno**;
- **note**, per esempio "attacca il basso".

▶ fa sentire il click mentre lo imposti, con lo stesso suono del Live.

## Scalette

Nella scheda **Scalette** le scalette sono in ordine di data, la più recente in alto. In una scaletta:

- **+ Aggiungi brani** sceglie i brani dall'archivio, anche più di uno insieme, o ne crea uno nuovo;
- **+ Separatore** aggiunge una riga come *Pausa*, *Bis*, *Set 2* o un'etichetta tua;
- si riordina trascinando la maniglia (con TalkBack ci sono le azioni su e giù);
- **Condividi** manda la scaletta e i suoi brani ai soci (vedi sotto); **Duplica** ne fa una copia per un'altra
  serata; **Elimina** la cancella, ma i brani restano nell'archivio.

## Live

- **Vista scaletta**: la scaletta di carta in grande. Il brano in corso è in rosa, quelli già suonati in grigio.
  Un tocco su un brano lo apre.
- **Vista brano**: titolo, BPM e metro, note, i pallini dei battiti, il pulsante del click e il brano **DOPO** in
  basso.
  - Per passare al brano dopo, tocca **AVANTI** o scorri verso sinistra; per tornare indietro, scorri verso destra.
  - **CLICK** fa partire il click del brano: due battute per l'attacco, oppure continuo finché non lo fermi.
  - Se stacchi la cuffia, il click si ferma da solo.
- Per uscire dal Live tieni premuto **Esci** per un secondo, così un tocco per sbaglio non ti fa uscire.
- Se l'app si chiude durante il concerto, alla riapertura ti propone di riprendere dal brano dov'eri.

## Condividere brani e scalette

Le scalette viaggiano in un file **`.ecset`**, che si manda con WhatsApp, Telegram, mail o Drive.

- **Mandare una scaletta**: aprila e tocca **Condividi**. Il file contiene la scaletta e i suoi brani.
- **Mandare tutto**, anche come copia di sicurezza: **⚙ → Esporta tutto**.
- **Ricevere**: nella chat tieni premuto il file → **Condividi** → **EC Setlist**. Oppure salvalo e apri
  **⚙ → Importa da file**.

Prima di cambiare qualcosa, l'app mostra cosa contiene il file e ti fa scegliere:

- **Unisci ai miei** (normale): i brani nuovi si aggiungono. Un brano che hai già, con lo stesso titolo, prende
  BPM, metro e click dal file e tiene le tue note. Una scaletta con lo stesso nome e la stessa data viene
  sostituita da quella del file.
- **Sostituisci tutto**: cancella i tuoi brani e le tue scalette e mette quelli del file. Serve per un telefono
  nuovo e chiede una seconda conferma.

## Sviluppo

App Expo (React Native) in TypeScript, con il metronomo nativo in Kotlin e C++ su Oboe. Il progetto segue la
Software Engineering Foundation 3.1.0, adattata a un'app mobile.

```sh
corepack yarn install
corepack yarn premerge     # lint, tipi, test, copertura: da passare prima di ogni pull request
corepack yarn android:apk  # APK firmato (servono JDK 17, l'SDK Android e la chiave di firma)
```

La documentazione è in italiano, in [`docs/`](docs):

- [Contesto](docs/01-contesto.md): il problema, chi usa l'app, dove e quando.
- [Decisioni](docs/02-decisioni.md): le scelte prese, con la data.
- [Casi d'uso](docs/03-casi-d-uso.md) e [Requisiti](docs/04-requisiti.md).
- [Interfaccia](docs/05-interfaccia.md): schermate, colori e gesti.
- [Stack e Foundation](docs/06-stack-e-foundation.md): tecnologia, build dell'APK, firma.
- [Domande aperte](docs/07-domande-aperte.md).
- [Piani delle funzioni](docs/features/).

## Licenza

[MIT](LICENSE).
