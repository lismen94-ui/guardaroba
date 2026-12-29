// Gemini: chiede a Google di trasformare una foto in disegno.
// Si usa solo nel metodo automatico, con la chiave della persona.

const indirizzoGemini = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const modelloGemini = 'gemini-nano-banana-2.1';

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
  chiediDisegno: manda foto e testo a Google e restituisce il disegno come file

  STEPS
  1 - Rimpicciolisci la foto
  2 - Manda la richiesta con la chiave
  3 - Se Google risponde con un errore, spiegalo
  4 - Prendi l'immagine dalla risposta e trasformala in un file
*/
const chiediDisegno = async (foto, testo, chiave) => {
  const fotoTesto = await riduciFoto(foto);

  let risposta;
  try {
    risposta = await fetch(indirizzoGemini, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chiave },
      body: JSON.stringify({
        model: modelloGemini,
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

  const immagine = trovaImmagine(await risposta.json());
  if (!immagine) {
    throw new Error('Google non ha restituito un disegno. Prova con una foto più chiara del solo capo.');
  }

  const datiImmagine = await fetch(`data:${immagine.mime_type || 'image/png'};base64,${immagine.data}`);
  return datiImmagine.blob();
};
