# Guardaroba, versione per telefono

La stessa app di `app-guardaroba`, da dare a chi vuoi: parte con l'armadio vuoto.

## I due modi per creare i disegni

| | Con il mio Gemini | Automatico |
|---|---|---|
| Costo | gratis, nei limiti del proprio account | si paga Google per ogni disegno |
| Cosa serve | un account Gemini | una chiave di Google AI Studio con pagamento attivo |
| Cosa si fa | si copia il testo, si apre Gemini, si riporta qui il disegno | si scatta e basta |

Le istruzioni passo passo sono dentro l'app, in **Aggiungi**.

## Come funziona nel codice

- `js/gemini.js` manda la foto a Google (solo metodo automatico). Se Google cambia modello, si modifica `modelloGemini`.
- `sw.js` e `manifest.webmanifest` servono a installare l'app e a ricevere un disegno dal menu Condividi. Funzionano solo online, non aprendo il file con doppio clic.
- Gli altri file sono spiegati in `SPIEGAZIONI.md`.

## Dove finiscono i dati

- Armadio e chiave restano nel browser del telefono. Chi pubblica l'app non li vede.
- Le foto vanno a Google, con entrambi i metodi.
- **Non scrivere mai una chiave dentro il codice**: chiunque apra il sito potrebbe leggerla e usarla.
