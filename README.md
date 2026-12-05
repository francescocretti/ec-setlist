# Setlist

App Android per la band: durante il concerto mostra la scaletta in modo chiaro e sempre visibile, il brano in corso e quello dopo, e per ogni brano un metronomo di riferimento per ricordarsi il tempo.

## Stato

Fase di analisi. Nessun codice. I requisiti sono in bozza e vanno confermati punto per punto prima di iniziare l'implementazione.

## Documentazione

- [Contesto](docs/01-contesto.md): il problema, chi usa l'app, dove e quando.
- [Decisioni](docs/02-decisioni.md): le scelte prese finora, con la data.
- [Casi d'uso](docs/03-casi-d-uso.md): cosa deve fare l'app, un caso per volta.
- [Requisiti](docs/04-requisiti.md): requisiti funzionali e non funzionali, con ID.
- [Interfaccia](docs/05-interfaccia.md): schermate, contenuti e gesti. Mockup in [docs/mockup/index.html](docs/mockup/index.html).
- [Stack e Foundation](docs/06-stack-e-foundation.md): tecnologia e come applichiamo la Software Engineering Foundation a un'app React Native.
- [Domande aperte](docs/07-domande-aperte.md): cosa manca per chiudere i requisiti.

## Principi

- **Si legge da lontano.** Il telefono sta su un'asta o un leggio, a 1–2 metri: testo grande, contrasto alto, poche cose per schermata.
- **Si tocca poco.** Sul palco le mani sono sullo strumento: un gesto, un risultato, nessuna conferma inutile.
- **Funziona sempre offline.** Nessuna rete, nessun account. I dati stanno nel telefono.
- **Niente sorprese durante il live.** Lo schermo non si spegne, un tocco sbagliato non fa perdere il punto.
- **Identità Electric Circus**, come ec-cash: tema scuro, rosa `#b85b65`, oro `#f2c14e`, Open Sans.
