# Guardaroba, versione per telefono

La stessa app di `app-guardaroba`, da dare a chi vuoi: parte con l'armadio vuoto.

## I due modi per creare i disegni

| | Con il mio Gemini | Automatico |
|---|---|---|
| Costo | gratis, nei limiti del proprio account | si paga Google per ogni disegno |
| Cosa serve | un account Gemini | una chiave di Google AI Studio con pagamento attivo |
| Cosa si fa | si copia il testo, si apre Gemini, si condivide il disegno con Guardaroba e si sceglie il tipo | si scatta e basta: riconosce anche il tipo |

Le istruzioni passo passo sono dentro l'app, in **Aggiungi**.

## Come funziona nel codice

- `js/nomi.js` scrive il nome del capo partendo da tipo, colore e fantasia.
- `js/riconosci.js` compila da solo tipo, modello, colore e descrizione. `js/shopping.js` è la pagina "Lo compro?".
- `js/gemini.js` chiede a Google che capo è e poi il disegno (solo metodo automatico). Se Google cambia modelli, si modificano `modelloDisegno` e `modelloRiconoscimento`.
- `sw.js` e `manifest.webmanifest` servono a installare l'app e a ricevere un disegno dal menu Condividi. Funzionano solo online e con l'app installata da Chrome su Android. Con il browser di Samsung la condivisione dà errore.
- Gli altri file sono spiegati in `SPIEGAZIONI.md`.

## Android e iPhone

- **Android:** si installa da Chrome e riceve i disegni da Condividi.
- **iPhone:** si installa da Safari con Aggiungi alla schermata Home. Il disegno si salva nelle foto e si carica a mano, perché Apple non permette la condivisione verso queste app.
- Ogni 10 capi nuovi l'app ricorda di salvare una copia.

## Dove finiscono i dati

- Armadio e chiave restano nel browser del telefono. Chi pubblica l'app non li vede.
- Le foto vanno a Google, con entrambi i metodi.
- **Non scrivere mai una chiave dentro il codice**: chiunque apra il sito potrebbe leggerla e usarla.
