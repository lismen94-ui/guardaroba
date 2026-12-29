// Gemini: chiede a Google di riconoscere un capo e di farne il disegno.
// Si usa solo nel metodo automatico, con la chiave della persona.

const indirizzoGemini = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const modelloDisegno = 'gemini-nano-banana-2.1';
const modelloRiconoscimento = 'gemini-3.8-flash';

// # Le funzioni

/*
  riduciFoto: rimpicciolisce la foto e la trasforma in testo (base64)
  Una foto del telefono pesa molti MB: così parte più in fretta.
*/
const riduciFoto = async (foto) => {
  let immagine;
  try {
    immagine = await createImageBitmap(foto);
  } catch (errore) {
    throw new Error('Non riesco ad aprire questa foto: prova con un JPG o un PNG.');
  }
  const scala = Math.min(1, 1280 / Math.max(immagine.width, immagine.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(immagine.width * scala);
  canvas.height = Math.round(immagine.height * scala);
  canvas.getContext('2d').drawImage(immagine, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
};

// Da un codice di errore a una frase che dice cosa fare
const spiegaErrore = (codice) => {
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
  return 'Google in questo momento non risponde bene. Riprova tra poco.';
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
  let risposta;
  try {
    risposta = await fetch(indirizzoGemini, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chiave },
      body: JSON.stringify({
        model: modello,
        input: [
          { type: 'image', mime_type: 'image/jpeg', data: fotoTesto },
          { type: 'text', text: testo }
        ]
      })
    });
  } catch (errore) {
    throw new Error('Non riesco a contattare Google: controlla la connessione.');
  }

  if (!risposta.ok) {
    throw new Error(spiegaErrore(risposta.status));
  }
  return risposta.json();
};

// Il testo della domanda: l'elenco dei tipi viene da dati.js, così è sempre aggiornato
const creaDomandaRiconoscimento = () => {
  const elencoTipi = tipiCapo.map((tipo) => `${tipo.id} (${tipo.etichetta})`).join(', ');
  return `Guarda il capo di abbigliamento nella foto. Rispondi solo con un oggetto JSON, senza altro testo, con queste chiavi:
"tipo": uno di questi codici: ${elencoTipi}. Se nella foto non c'è un capo di abbigliamento scrivi "nessuno".
"fantasia": tintaUnita, righe, quadri oppure multicolore (anche per stampe e decori vistosi).
"vestibilita": aderente, regolare oppure ampia.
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

/*
  riconosciCapo: chiede a Google che capo c'è nella foto

  STEPS
  1 - Manda la foto con la domanda
  2 - Prendi dalla risposta la parte tra le graffe e leggila come oggetto
  3 - Controlla ogni valore: l'AI può inventare, noi accettiamo solo quelli previsti
*/
const riconosciCapo = async (fotoTesto, chiave) => {
  const testo = trovaTesto(await inviaAGoogle(modelloRiconoscimento, fotoTesto, creaDomandaRiconoscimento(), chiave));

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
  const vestibilitaValida = ['aderente', 'regolare', 'ampia'].includes(capo.vestibilita);
  return {
    tipo: capo.tipo,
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
