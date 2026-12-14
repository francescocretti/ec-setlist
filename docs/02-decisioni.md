# Decisioni

Ogni decisione ha una data (AAAA-MM-GG) e una descrizione. Le decisioni non si cancellano: se una cambia, se ne aggiunge una nuova che la sostituisce.

## Prodotto

- **2026-12-05 · Due modalità dell'app: Modifica e Live.** In Modifica si gestiscono l'archivio dei brani (con tutti i dettagli) e le scalette, costruite a partire dallo stesso archivio. In Live si sceglie una scaletta e l'app passa a un'interfaccia fatta solo per l'esecuzione.
- **2026-12-05 · La modalità del metronomo è un dato del brano.** Si sceglie in Modifica: "Attacco" o "Continuo" (oppure nessun click). In Live un solo pulsante avvia il click nella modalità del brano.
- **2026-12-05 · Nome dell'app: Setlist.** Repository `ec-setlist`, come gli altri progetti Electric Circus.
- **2026-12-05 · Metronomo di riferimento, non click da palco.** Serve a ricordarsi il tempo del brano, non a suonarci sopra durante il pezzo. Niente basi, niente file audio.
- **2026-12-05 · Due modalità di metronomo:** "Attacco" (2 battute e si ferma) e "Continuo" (finché non lo si ferma). La modalità "tutto il brano" non serve: basta il continuo.
- **2026-12-05 · Nel 6/8 il BPM si riferisce alla semiminima.** Cosa suona il click in 6/8 e come si comportano gli altri metri in ottavi è in domande aperte.
- **2026-12-05 · Anteprima del metronomo in Modifica.** Nel modulo del brano si ascolta il click con BPM, metro e modalità che si stanno impostando, anche prima di salvare.
- **2026-12-05 · 6/8 da decidere ascoltando.** Comportamento di partenza: BPM sulla semiminima, click su tutte le crome, accento sulla prima e accento più leggero sulla quarta. La prova tecnica fa ascoltare anche le varianti (semiminima puntata, solo battiti principali); la scelta finale si registra qui.
- **2026-12-05 · Dati del brano:** titolo, BPM, metro, modalità del click, tonalità, accordatura, note libere. Niente testo e niente struttura del brano per ora.
- **2026-12-06 · Dati del brano: titolo, BPM, metro, modalità del click, note.** Sostituisce la decisione del 2026-12-05: tonalità e accordatura non ci sono, perché troppo legate alla chitarra. Quello che serve (accordatura, capotasto, suono, strumento) si scrive nelle note. Nel Live niente evidenza del cambio di accordatura.
- **2026-12-06 · Un solo BPM per brano.** Un cambio di tempo dentro il brano (intro lenta, poi veloce) si scrive nelle note; il BPM è quello su cui serve il click.
- **2026-12-06 · Niente durata del brano per ora.** Si potrà aggiungere più avanti con una migrazione del database.
- **2026-12-06 · Tap tempo nel modulo del brano:** si batte il tempo e l'app propone il BPM.
- **2026-12-05 · "Brano in corso" = il brano che la band sta suonando,** segnato dall'utente avanzando nella scaletta. Il metronomo è indipendente: avviarlo non cambia il brano in corso.
- **2026-12-05 · Durante il live si mostrano sempre il brano in corso e quello successivo.**
- **2026-12-05 · Avanzamento nel live:** pulsante grande e swipe.
- **2026-12-05 · Il Live ha due viste: scaletta e brano.** Si entra nel Live sulla scaletta completa, come quella di carta. Toccando un brano qualsiasi si apre la sua vista di dettaglio, da cui si va avanti brano per brano o si torna alla scaletta. Il salto a un brano qualunque passa dalla scaletta.
- **2026-12-05 · Il click parte solo con il pulsante,** mai da solo quando si avanza.
- **2026-12-05 · Il click esce in cuffia dal telefono** (cablata o Bluetooth) e lo sente solo chi usa l'app. Nessuna uscita verso mixer o in-ear.
- **2026-12-05 · Tutta l'app in verticale,** Live compreso.
- **2026-12-05 · Uso sul palco: telefono su asta o leggio, a 1–2 metri.** L'interfaccia del live è pensata per la lettura da lontano e per pochi tocchi.

- **2026-12-05 · In Live non si regola il metronomo.** BPM, metro e modalità del click sono fissati sul brano in Modifica. In Live si avvia e si ferma soltanto: l'attacco fa sentire solo le battute previste, il continuo suona sempre al BPM impostato.
- **2026-12-06 · Nel Live si torna al brano precedente solo con lo swipe a destra.** Niente pulsante ‹: tutto lo spazio va ad Avanti.
- **2026-12-06 · Nella vista scaletta del Live i brani già suonati sono in grigio;** il brano in corso è segnato in rosa.
- **2026-12-06 · Se la cuffia si scollega il click si ferma,** così non esce dall'altoparlante davanti al pubblico (RF-3B).
- **2026-12-06 · Niente lampo dello schermo sul primo battito:** basta il pallino oro più grande.
- **2026-12-06 · Barra in basso con due voci, Scalette e Brani, con le icone.** Altro diventa Impostazioni, aperte da un ingranaggio in alto a destra; lì resta la prova del metronomo per le prove rimandate.
- **2026-12-06 · Stesso aspetto per le cose simili:** link "‹ …" in alto in tutte le schermate di Modifica aperte da un'altra.
- **2026-12-06 · Nel Live il brano dopo si vede di più:** crema, più grande, con la barra oro e "DOPO" in oro.
- **2026-12-14 · Il click del Live parte subito, se non si sceglie altrimenti.** Sostituisce la decisione del 2026-12-05 "Il click parte solo con il pulsante", dopo il feedback dei soci. In Impostazioni "Il click nel Live" è Subito (predefinito) o Col pulsante. Con Subito il click parte in ogni modalità, Attacco e Continuo, appena si apre la vista di un brano, anche senza cuffia; se la cuffia si scollega durante il click resta lo stop di RF-3B. Il pulsante ferma e fa ripartire il click.
- **2026-12-14 · Eliminare con lo swipe nell'archivio e nell'elenco delle scalette.** Uno swipe a sinistra su una riga mostra "Elimina", poi la stessa conferma di prima. Niente eliminazione con lo swipe completo né con la pressione prolungata; le righe dentro la scaletta tengono il ✕.

## Dati

- **2026-12-06 · Separatori nelle scalette:** elementi con un'etichetta (Pausa, Bis, Set 2 o libera) tra i brani. Nel Live si vedono come un brano, senza click; nella numerazione contano solo i brani.
- **2026-12-06 · Un brano compare una sola volta per scaletta.** Un brano già presente non si aggiunge di nuovo.
- **2026-12-06 · Niente note per scaletta, per ora.** Valgono le note del brano.
- **2026-12-06 · Riordino della scaletta:** trascinando con la maniglia, e con i pulsanti su e giù per chi usa TalkBack.
- **2026-12-08 · Esporta e importa per condividere con i soci.** Un file `.ecset` (JSON, formato `ec-setlist` versione 1) con tutti i dati o una scaletta con i suoi brani, mandato con il menu di Android e importato da Impostazioni dopo un'anteprima. Unendo, un brano si riconosce dal titolo (senza maiuscole e accenti), prende BPM, metro e click dal file e tiene le note del telefono; una scaletta con lo stesso nome e la stessa data viene sostituita. "Sostituisci tutto" chiede una seconda conferma. Il file si importa da Impostazioni o con "Condividi con EC Setlist" da WhatsApp, Telegram e simili; niente "Apri con". Niente rete, niente permessi nuovi.
- **2026-12-05 · Dati solo nel telefono.** Brani e scalette si creano e si modificano nell'app. Funziona tutto offline, un solo dispositivo, nessun account, nessun backend.

## Tecnica

- **2026-12-05 · React Native con Expo e TypeScript.** Solo Android.
- **2026-12-05 · Metronomo nativo, senza deriva.** Il click è generato dal motore audio nativo di Android (non da timer JavaScript né da API web). Ogni battito è posizionato al campione esatto, calcolato dalla posizione assoluta nel flusso audio (battito n = n × 60 / BPM × frequenza di campionamento), mai sommando intervalli: nel continuo il tempo non deriva, nemmeno dopo molti minuti.
- **2026-12-05 · Software Engineering Foundation adattata.** La Foundation (3.1.0) copre solo progetti web; applichiamo le regole che valgono anche per un'app mobile e registriamo le eccezioni nel registro. Dettagli in [06-stack-e-foundation.md](06-stack-e-foundation.md).
- **2026-12-05 · Gestore pacchetti: Yarn via Corepack,** come chiede la Foundation (`DEP-YARN-001`).
- **2026-12-05 · Build dell'APK in locale** (`expo prebuild` + Gradle, Android Studio), senza EAS.
- **2026-12-05 · Telefono di riferimento: Pixel 7a con Android 17.** Prova tecnica e collaudo si fanno su questo telefono.
- **2026-12-05 · Versione minima: Android 12 (API 31),** il telefono più vecchio disponibile, usato come riserva e per il collaudo.
- **2026-12-05 · Modulo nativo del metronomo nostro,** Kotlin + C++ su Oboe, non `react-native-audio-api`. Lo scheduler C++ è testato sul Mac.
- **2026-12-05 · Pacchetto Android `com.electriccircus.setlist`,** confermato il 2026-12-08 prima della distribuzione: da qui in poi non cambia, perché cambiarlo obbliga a reinstallare l'app e a perdere i dati.
- **2026-12-08 · Nome dell'app: EC Setlist,** sul telefono e nella barra in alto. Icona nostra: una scaletta con il triangolo oro accanto al brano in corso, generata da `scripts/make-icons.py`.
- **2026-12-08 · Nome dell'app: EC Setlist,** sul telefono e nella barra in alto. Icona nostra: una scaletta con il triangolo oro accanto al brano in corso, generata da `scripts/make-icons.py`.
- **2026-12-08 · Distribuzione con le release di GitHub.** Il repo è pubblico (licenza MIT): ogni versione ha una release con tag `vX.Y.Z`, titolo "EC Setlist X.Y.Z", note in italiano e l'APK allegato come `ec-setlist.apk`. Il README punta a `releases/latest/download/ec-setlist.apk`, come per Circus Launchpad.
- **2026-12-08 · Versioni:** `version` in `package.json` e in `app.json` sempre uguali, con numerazione semantica (funzione nuova → minore, correzione → patch). `android.versionCode` in `app.json` sale di 1 a ogni APK distribuito ai soci, così Android lo installa come aggiornamento. Ogni APK distribuito ha un tag Git `vX.Y.Z` sul suo commit. Il primo APK per i soci è 0.1.0 (codice 1), con esporta e importa.
- **2026-12-08 · APK firmato con una chiave solo di Setlist,** non quella di debug né quella di altre app. Il keystore sta fuori dal repo (`~/.android-keys/setlist.jks`, copia in 1Password), la password nel Portachiavi di macOS. Senza la chiave la build si ferma invece di firmare con quella di debug. L'APK si manda a mano ai soci; il Play Store resta da decidere.
- **2026-12-06 · Navigazione con Expo Router.** Le rotte stanno in `src/app/`; la radice di composizione resta in `src/root/`.
- **2026-12-06 · Database locale SQLite (`expo-sqlite`)** con migrazioni versionate nel codice (RNF-07).
- **2026-12-05 · Identità grafica di ec-cash:** solo tema scuro, primario rosa `#b85b65`, oro `#f2c14e` per le selezioni, Open Sans, logo Electric Circus.
