// Gemini: chiede a Google di riconoscere un capo e di farne il disegno, con la chiave della persona.
// Riconoscere è compreso nell'uso gratuito di Google, i disegni invece si pagano.

const indirizzoGemini = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const modelloDisegno = 'gemini-nano-banana-2.1';
// Per riconoscere si provano in ordine: se uno è sovraccarico o ha finito le richieste gratuite, si passa al successivo
const modelliRiconoscimento = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'];

// # Le funzioni

/*
  riduciFoto: rimpicciolisce la foto e la trasforma in testo (base64)
  Una foto del telefono pesa molti MB: così parte più in fretta.
*/
const riduciFoto = async (foto, latoMassimo = 1280) => {
  let immagine;
  try {
    immagine = await createImageBitmap(foto);
  } catch (errore) {
    throw new Error('Non riesco ad aprire questa foto: prova con un JPG o un PNG.');
  }
  const scala = Math.min(1, latoMassimo / Math.max(immagine.width, immagine.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(immagine.width * scala);
  canvas.height = Math.round(immagine.height * scala);
  const contesto = canvas.getContext('2d');
  contesto.fillStyle = '#ffffff'; // i disegni sono trasparenti: in JPG il vuoto diventerebbe nero
  contesto.fillRect(0, 0, canvas.width, canvas.height);
  contesto.drawImage(immagine, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
};

// Da un codice di errore a una frase che dice cosa fare
const spiegaErrore = (codice, modello) => {
  const soloRiconoscimento = modelliRiconoscimento.includes(modello);
  if (soloRiconoscimento && [400, 401, 403].includes(codice)) {
    return 'Google non accetta la chiave. Controlla di averla copiata tutta.';
  }
  if (soloRiconoscimento && codice === 429) {
    return 'Per ora hai finito i riconoscimenti gratuiti di Google. Riprova tra un minuto, o domani.';
  }
  if (codice === 400 || codice === 401 || codice === 403) {
    return 'Google non accetta la chiave o la richiesta. Controlla di averla copiata tutta e che il pagamento sia attivo in AI Studio.';
  }
  if (codice === 402) {
    return 'Il credito su Google è finito: ricaricalo in AI Studio, oppure usa il metodo gratis.';
  }
  if (codice === 404) {
    return 'Questo modello di Google non è più disponibile: l\'app va aggiornata. Intanto usa il metodo gratis.';
  }
  if (codice === 429) {
    return 'Hai raggiunto il limite di Google, o il pagamento non è attivo. Aspetta un minuto e riprova.';
  }
  return `Google in questo momento è sovraccarico (codice ${codice}). Riprova tra poco.`;
};

/*
  trovaImmagine: cerca l'immagine dentro la risposta di Google

  STEPS
  1 - Scorri i passaggi della risposta e tieni quelli con un risultato
  2 - Tra i contenuti di ognuno cerca quelli di tipo "image"
  3 - Restituisci l'ultimo trovato
*/
const trovaImmagine = (risposta) => {
  let immagine = null;
  if (Array.isArray(risposta.steps)) {
    risposta.steps.forEach((passaggio) => {
      if (passaggio.type === 'model_output' && Array.isArray(passaggio.content)) {
        passaggio.content.forEach((contenuto) => {
          if (contenuto.type === 'image' && contenuto.data) {
            immagine = contenuto;
          }
        });
      }
    });
  }
  return immagine;
};

/*
  inviaAGoogle: manda foto e testo a un modello e restituisce la sua risposta

  STEPS
  1 - Manda la richiesta con la chiave
  2 - Se Google risponde con un errore, spiegalo
  3 - Altrimenti restituisci la risposta come oggetto
*/
const inviaAGoogle = async (modello, fotoTesto, testo, chiave) => {
  // La foto può mancare: per "Chiedi" basta il testo
  const foto = fotoTesto ? [{ type: 'image', mime_type: 'image/jpeg', data: fotoTesto }] : [];
  let risposta;
  try {
    risposta = await fetch(indirizzoGemini, {
      method: 'POST',
      signal: AbortSignal.timeout(modelliRiconoscimento.includes(modello) ? 40000 : 180000), // dopo un po' si smette di aspettare
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chiave },
      body: JSON.stringify({
        model: modello,
        input: [
          ...foto,
          { type: 'text', text: testo }
        ]
      })
    });
  } catch (errore) {
    const scaduto = errore.name === 'TimeoutError';
    const problema = new Error(scaduto ? spiegaErrore(504, modello) : 'Non riesco a contattare Google: controlla la connessione.');
    problema.codice = scaduto ? 504 : -1; // -1: la richiesta non è nemmeno partita
    throw problema;
  }

  if (!risposta.ok) {
    const problema = new Error(spiegaErrore(risposta.status, modello));
    problema.codice = risposta.status;
    throw problema;
  }
  return risposta.json();
};

// Il testo della domanda: l'elenco dei tipi viene da dati.js, così è sempre aggiornato
const creaDomandaRiconoscimento = () => {
  const elencoTipi = tipiCapo.map((tipo) => `${tipo.id} (${tipo.etichetta})`).join(', ');
  const elencaModelli = (modelli) => modelli.map((modello) => `${modello.id} (${modello.etichetta})`).join(', ');
  return `Guarda il capo di abbigliamento nella foto. Rispondi solo con un oggetto JSON, senza altro testo, con queste chiavi:
"tipo": uno di questi codici: ${elencoTipi}. Se nella foto non c'è un capo di abbigliamento scrivi "nessuno". Se ce n'è più di uno, guarda quello più in vista.
"modello": solo per pantaloni, jeans e tute intere uno tra ${elencaModelli(modelliPantalone)}; solo per gonne e vestiti uno tra ${elencaModelli(modelliLunghezza)}; per tutto il resto una stringa vuota.
"colore": il colore principale del capo come codice esadecimale, per esempio "#c8d5d9", corretto come se la luce fosse neutra.
"fantasia": tintaUnita, righe, quadri oppure multicolore (anche per stampe e decori vistosi).
"vestibilita": aderente, regolare oppure ampia.
"descrizione": una frase in italiano, al massimo 25 parole, con taglio, dettagli visibili e materiale che sembra avere. Senza marche e senza giudizi.
"nome": un nome breve in italiano, al massimo 4 parole, per esempio "Felpa azzurra" o "Blazer graffiti", senza marche.`;
};

// Unisce tutti i pezzi di testo della risposta
const trovaTesto = (risposta) => {
  let testo = '';
  if (Array.isArray(risposta.steps)) {
    risposta.steps.forEach((passaggio) => {
      if (passaggio.type === 'model_output' && Array.isArray(passaggio.content)) {
        passaggio.content.forEach((contenuto) => {
          if (contenuto.type === 'text') {
            testo = testo + contenuto.text;
          }
        });
      }
    });
  }
  return testo;
};

// Errori che un altro modello potrebbe non avere: non disponibile, limite raggiunto, sovraccarico
const verificaRiprovabile = (codice) => codice === 404 || codice === 429 || codice >= 500;

// Fa la stessa domanda ai modelli dell'elenco, finché uno risponde
const chiediConRiserva = async (fotoTesto, testo, chiave) => {
  let ultimoErrore;
  for (const modello of modelliRiconoscimento) {
    try {
      return await inviaAGoogle(modello, fotoTesto, testo, chiave);
    } catch (errore) {
      if (!verificaRiprovabile(errore.codice)) {
        throw errore; // per esempio la chiave sbagliata: con un altro modello sarebbe uguale
      }
      ultimoErrore = errore;
    }
  }
  throw ultimoErrore;
};

/*
  riconosciCapo: chiede a Google che capo c'è nella foto

  STEPS
  1 - Manda la foto con la domanda
  2 - Prendi dalla risposta la parte tra le graffe e leggila come oggetto
  3 - Controlla ogni valore: l'AI può inventare, noi accettiamo solo quelli previsti
*/
const riconosciCapo = async (fotoTesto, chiave) => {
  const testo = trovaTesto(await chiediConRiserva(fotoTesto, creaDomandaRiconoscimento(), chiave));

  let capo;
  try {
    capo = JSON.parse(testo.slice(testo.indexOf('{'), testo.lastIndexOf('}') + 1));
  } catch (errore) {
    throw new Error('Non ho capito che capo è. Riprova con una foto più chiara.');
  }
  if (!trovaTipo(capo.tipo)) {
    throw new Error('Nella foto non riconosco un capo. Riprova con il capo intero e bene in luce.');
  }

  const fantasiaValida = ['tintaUnita', 'righe', 'quadri', 'multicolore'].includes(capo.fantasia);
  const modelloValido = trovaModelli(capo.tipo).some((modello) => modello.id === capo.modello);
  const vestibilitaValida = ['aderente', 'regolare', 'ampia'].includes(capo.vestibilita);
  return {
    tipo: capo.tipo,
    modello: modelloValido ? capo.modello : '',
    colore: /^#[0-9a-f]{6}$/i.test(capo.colore) ? capo.colore.toLowerCase() : '',
    descrizione: typeof capo.descrizione === 'string' ? capo.descrizione.trim().slice(0, 240) : '',
    fantasia: fantasiaValida ? capo.fantasia : '',
    vestibilita: vestibilitaValida ? capo.vestibilita : 'regolare',
    nome: typeof capo.nome === 'string' ? capo.nome.trim().slice(0, 40) : ''
  };
};

// Chiede il disegno e lo restituisce come file
const chiediDisegno = async (fotoTesto, testo, chiave) => {
  const immagine = trovaImmagine(await inviaAGoogle(modelloDisegno, fotoTesto, testo, chiave));
  if (!immagine) {
    throw new Error('Google non ha restituito un disegno. Prova con una foto più chiara del solo capo.');
  }

  const datiImmagine = await fetch(`data:${immagine.mime_type || 'image/png'};base64,${immagine.data}`);
  return datiImmagine.blob();
};
