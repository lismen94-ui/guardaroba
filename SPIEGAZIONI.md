# Il codice spiegato

Lo stile è quello degli esercizi del corso: nomi parlanti in italiano e camelCase, `STEPS` prima del codice, sezioni con `// #`, arrow function e metodi degli array.

Leggi i file in quest'ordine.

L'app si chiama **Lookiamo**. Nel codice trovi ancora `guardaroba` come nome dell'archivio (`nomeArchivio` in archivio.js): non va cambiato, perché il browser aprirebbe un archivio nuovo e vuoto.

## 1. dati.js: gli array di oggetti

Un oggetto raccoglie più informazioni sulla stessa cosa, ognuna con il suo nome:

```js
{ id: 'camicia', etichetta: 'Camicia', categoria: 'sopra', eleganza: 4, calore: 1 }
```

`eleganza` e `calore` trasformano concetti vaghi in numeri: così il programma può confrontarli.

## 2. archivio.js: salvare i dati

`localStorage` tiene circa 5 MB: pochi per tanti disegni. Usiamo `IndexedDB`, un database dentro il browser, con due cassetti: `disegni` e `altro`.

Leggere e scrivere richiede un attimo, quindi le funzioni sono `async` e chi le usa scrive `await`. Una **transazione** salva tutto insieme oppure niente: l'armadio non può restare a metà.

`leggiDati` trasferisce da sola i capi della prima versione e cancella i vecchi solo dopo aver controllato che i nuovi ci siano tutti.

## 3. colori.js: capire i colori

`#a9c4e4` dice quanto rosso, verde e blu ci sono, ma non se due colori stanno bene insieme.
`calcolaTinta` lo trasforma in tinta, intensità e luminosità. La tinta è un angolo su una ruota: colori vicini vanno d'accordo, colori opposti contrastano.

`trovaFamiglia` è una catena di `if / else if`: separa i neutri dai colori accesi.

La formula dentro `calcolaTinta` è standard: non serve impararla, basta sapere cosa restituisce.

## 4. disegni.js: ritagliare il capo

Per il computer un'immagine è un array lunghissimo: quattro numeri per ogni pixel (rosso, verde, blu, trasparenza).

`togliSfondo` parte dai bordi e avanza di vicino in vicino finché trova pixel bianchi, come l'acqua che si allarga. Il contorno a matita la ferma: per questo il bianco dentro la camicia resta.

Le ombre grigie si tolgono con altre passate, da provare con soglie diverse finché non sparisce troppo capo. Sui capi bianchi restano: un'ombra e una piega della stoffa bianca hanno lo stesso colore, e si bucherebbe il capo.

`analizzaColori` divide la ruota dei colori in 24 spicchi e conta i pixel accesi in ognuno. Se due spicchi ben presenti sono lontani tra loro, il capo è multicolore; se sono vicini, sono solo sfumature.

## 5. stylist.js: il cervello

1. Quattro `forEach` uno dentro l'altro creano tutte le combinazioni.
2. `verificaOutfit` scarta gli errori: al primo `return false` si ferma.
3. `valutaOutfit` esegue nove controlli e somma i punti con un accumulatore.
4. `sort` ordina per punteggio e `scegliOutfit` ne prende sei, togliendo punti ai capi già usati per non ripetersi.

Esempio con maglione bordeaux, jeans blu e stivaletti marroni:

| Controllo | Punti | Perché |
|---|---|---|
| Colori | +14 | un solo colore acceso |
| Scarpe | +8 | marrone con denim |
| Contrasto | 0 | né forte né assente |

A questi si aggiungono occasione, temperatura, voti e storico.

"Mi piace" non vota l'outfit intero ma le sue coppie, per esempio maglione + jeans: così vale anche per outfit mai visti. Non è intelligenza artificiale, sono punteggi.

**I capi multicolore** contano come protagonisti: vogliono tutto il resto neutro, e non possono essere due nello stesso outfit.

**I completi** (per esempio una tuta) avrebbero la stessa parola in `completo` e prenderebbero 28 punti insieme. In questa versione l'app non chiede ancora di indicarli.

## 6. main.js: unire tutto

Segue le quattro fasi: preparazione, raccolta dati, elaborazione, output.
`addEventListener` collega un clic a una funzione. La funzione si passa **senza tonde**: con le tonde partirebbe subito.

## Cosa potresti non aver ancora visto

Non compare negli argomenti dell'esercizio sui metodi degli array:

| Cosa | A cosa serve | Dove |
|---|---|---|
| `document.getElementById`, `createElement` | leggere e creare elementi della pagina | main.js |
| `sort((a, b) => ...)` | ordinare un array | stylist.js |
| `...` (tre puntini) | copiare i valori di un array o oggetto | stylist.js, main.js |
| `try / catch` | gestire un errore senza bloccarsi | archivio.js, main.js |
| `async / await`, `fetch` | aspettare la risposta di un sito | main.js |
| `canvas` | leggere e modificare i pixel di un'immagine | disegni.js |
| `while` con una lista | ripetere finché c'è qualcosa da controllare | disegni.js |

## Come i capi si sovrappongono

`creaPalco` dà a ogni disegno la classe della sua categoria (`sopra`, `pantalone`, `scarpe`, `giacca`). Le posizioni sono in `style.css`, sotto "IL PALCO": `position: absolute`, misure in percentuale e `z-index` per decidere chi sta davanti.

## Le tabelle di stylist.js

All'inizio del file ci sono quattro tabelle: `scarpeAdatte`, `sopraAdatti`, `scarpeConSportivi` e `stratiAdatti`. Dicono quali capi possono stare insieme. **Per cambiare lo stile dell'app si parte da lì**: basta aggiungere o togliere una parola da un elenco.

Se aggiungi un nuovo tipo di pantalone o gonna in `dati.js`, dagli anche una riga in `scarpeAdatte`.

"Non mi piace" chiede cosa non va e boccia quella coppia per sempre, per esempio quelle scarpe con quel pantalone.

## Vestiti, borse e accessori

Un **vestito** prende il posto della parte sopra e il pantalone diventa `null`. Per questo `stylist.js` usa `trovaSotto`: restituisce il pantalone, oppure il vestito se il pantalone non c'è.

**Borsa e accessorio** non entrano nelle combinazioni: si scelgono alla fine con `completaOutfit`. Provare ogni borsa con ogni outfit moltiplicherebbe i calcoli per niente.

## La camicia sotto il maglione

Il capo sotto si chiama `strato`. La tabella `stratiAdatti` dice cosa si può mettere sotto cosa, e `valutaStrato` controlla il resto: stagione, vestibilità, fantasie, colori e contrasto. Se non ci sta restituisce `null`, altrimenti dei punti.
`aggiungiStrati` parte dai 300 outfit migliori e per ognuno prova al massimo quattro capi sotto. I limiti servono: in un armadio grande ogni possibilità in più moltiplica i calcoli.

## L'armadio da sfogliare (armadio.js)

- `scomparti` decide l'ordine dall'alto in basso e se i capi sono appesi (`asta`) o appoggiati (`ripiano`).
- Lo swipe lo fa il browser: la fila ha `overflow-x: auto` e `scroll-snap-type` la ferma con un capo al centro.
- `giraCapi` parte a ogni scorrimento, misura quanto ogni capo è lontano dal centro e lo scrive nella **variabile CSS** `--giro`. È il CSS a girarlo con `rotateY`: JavaScript fa i conti, CSS fa il disegno.
- `ResizeObserver` avvisa quando un elemento cambia misura: serve perché finché la sezione è nascosta la larghezza è 0.
- `ordinaCapi` (in `main.js`) mette vicini i capi dello stesso tipo, dal più chiaro al più scuro.

## I modelli (skinny, zampa, palazzo, cargo...)

`modelliPerTipo` in `dati.js` dice quali modelli ha ogni tipo. `regoleModelli` in `stylist.js` dice cosa ci sta bene. Se un capo non ha il modello, `verificaModello` restituisce sempre `true`: così i capi vecchi si abbinano come prima.

## I completi (completi.js)

Una tuta sono due capi con la stessa scritta in `completo`. Lo stylist con `elencaDaConfrontare` la conta come un pezzo solo, così due rosa insieme non sembrano troppo colore. `undefined` e `''` qui vogliono dire cose diverse: "ancora da decidere" e "la persona ha detto di no".

## Il riconoscimento (riconosci.js)

- `riconosciCapo` manda l'immagine a Google e chiede una risposta in JSON. Ogni valore viene controllato: l'AI può inventare, noi accettiamo solo quelli previsti.
- `riconosciTutti` usa `for...of` e non `forEach`, perché dentro c'è `await`: con `forEach` partirebbero tutte le richieste insieme.
- `modelliRiconoscimento` in `gemini.js` è un elenco: se un modello di Google è sovraccarico (errore 503) si chiede al successivo.
- L'errore 429 vuol dire "troppe richieste al minuto". `riconosciConPazienza` aspetta e riprova.

## Lo compro? (shopping.js)

`trovaAbbinamenti` mette il capo in prova in una **copia** dell'armadio e chiede gli outfit allo stylist di sempre: nessuna regola nuova. Lo stesso outfit con giacche diverse si conta una volta sola, altrimenti il numero sarebbe gonfiato.

## La pagina Outfit e le altre novità

- **outfit.js**: un outfit salvato è un oggetto con gli **id** dei capi (`comprimiOutfit`), non una copia dei capi. Se cambi un disegno, cambia anche nei preferiti. `ricostruisciOutfit` fa il contrario.
- **calendario.js**: i giorni passati stanno in `storico`, quelli futuri in `piani`, un oggetto con la data come chiave.
- **riscopri.js**: `contaUso` conta quante volte hai messo ogni capo. `trovaMancanze` prova 24 capi inventati con le stesse funzioni di "Lo compro?".
- **valigia.js**: una regola fissa e poi i punti. La regola: finché c'è una maglia non ancora usata, non se ne ripete una. Solo tra gli outfit rimasti si guarda quanto pesano le cose da portare.
- **chiedi.js**: lo stylist prepara un elenco numerato e Google risponde solo con dei numeri. Così l'AI capisce la richiesta, ma le regole di stile restano le nostre.

## Stagioni, pigiami e valigia completa

- `indovinaStagione` guarda solo il tipo. Se nella finestra Modifica scegli tu, `capo.stagione` vince. Il filtro dell'armadio **nasconde**, non cancella.
- La categoria `riposo` (pigiami e costumi) non entra negli outfit senza nessuna regola in più: `creaClassifica` cerca solo le categorie che conosce.
- `zoneAccessori` dice dove sta un accessorio. Due insieme vanno bene solo in zone diverse: cintura e collana sì, sciarpa e collana no.
- `calcolaVoci` prepara la lista "Non dimenticare". Salviamo solo le voci aggiunte e quelle tolte: le altre si ricalcolano a ogni viaggio.

## Le persone (persone.js)

- Ogni persona ha un **cassetto** nell'archivio: `dati` per la prima, `dati-...` per le altre. La variabile `dati` contiene sempre e solo quello aperto, quindi stylist, calendario e valigia non sono cambiati.
- I disegni stanno in un cassetto comune. Per questo `salvaDati` controlla anche gli altri armadi prima di cancellarne uno.
- Per i bambini `impostaRegole` cambia nome e gusto delle occasioni (Gioco, Scuola, Festa) ma non gli `id`. `perBambino` rende lo stylist meno severo su scarpe e colori.
- `passaCapo` prima scrive e poi toglie: se qualcosa si rompe a metà, meglio un capo doppio che uno perso.

## Lo stile (style.css e cartella img)

- I colori sono tutti variabili in `:root`: `--principale` è il bordeaux, `--sfondo` la carta. Cambiando quelle cambia l'app.
- Lo sfondo ad acquerello è in `body::before` con `position: fixed`: resta fermo mentre la pagina scorre.
- `--a-mano` è il carattere dei titoli e dei bottoni. I testi da leggere usano Gabarito, più chiaro in piccolo.
- `isolation: isolate` su `.fila` tiene gli `z-index` dei capi dentro la fila: senza, passavano sopra il menu.
- `env(safe-area-inset-bottom)` lascia libera la barra in fondo agli iPhone.

## Cambiare un solo capo

`creaPalco` riceve una **funzione** come secondo parametro e la chiama quando si tocca un pezzo. È lo stesso meccanismo di `addEventListener`: la funzione si passa senza tonde.
`apriCambio` prova ogni alternativa nell'outfit e la divide in due gruppi: quelle che rispettano le regole e quelle no.

## Prova tu

1. **Facile:** in `style.css` cambia `--palco` e guarda cosa succede.
2. **Medio:** in `dati.js` aggiungi l'occasione "Matrimonio" con `eleganzaIdeale: 4.8` `eleganzaMinima: 3.5` e `scarpeVietate: ['sneakers', 'anfibi']`.
3. **Difficile:** in `stylist.js` scrivi `controllaGiacca`, che dà 4 punti se giacca e scarpe hanno la stessa famiglia di colore. Attenzione: la giacca può mancare. Poi aggiungila all'array `esiti`.
