// Archivio: salva e rilegge i dati nel browser.
// localStorage conserva solo testo e vive solo in questo browser.

const chiaveArchivio = 'guardaroba-telefono';

// # Le funzioni

// capi: i vestiti. voti: i punti dati alle coppie di capi. storico: gli outfit indossati.
const creaDatiVuoti = () => {
  return { capi: [], voti: {}, storico: [] };
};

/*
  verificaDati: restituisce true se i dati sono fatti come ci aspettiamo.
  Serve anche quando si ripristina una copia, che potrebbe essere rovinata.

  STEPS
  1 - Controlla che ci siano le tre parti: capi, voti e storico
  2 - Controlla che ogni capo abbia tipo, colore, fantasia e disegno validi
  3 - Controlla che ogni giorno dello storico abbia il suo elenco di capi
*/
const verificaDati = (dati) => {
  if (!dati || !Array.isArray(dati.capi) || !Array.isArray(dati.storico) || !dati.voti) {
    return false;
  }

  const fantasie = ['tintaUnita', 'righe', 'quadri', 'multicolore'];
  // Il disegno è un'immagine scritta come testo
  const verificaDisegno = (disegno) => typeof disegno === 'string' && disegno.startsWith('data:image/');
  const capiValidi = dati.capi.every((capo) => {
    return capo && trovaTipo(capo.tipo) && /^#[0-9a-f]{6}$/i.test(capo.colore) && fantasie.includes(capo.fantasia) && verificaDisegno(capo.disegno);
  });
  const storicoValido = dati.storico.every((giorno) => giorno && Array.isArray(giorno.idCapi));

  return capiValidi && storicoValido;
};

// try/catch: se qualcosa va storto, il programma passa al catch invece di bloccarsi
const leggiDati = () => {
  try {
    const datiSalvati = JSON.parse(localStorage.getItem(chiaveArchivio));
    if (verificaDati(datiSalvati)) {
      return datiSalvati;
    }
  } catch (errore) {
    console.warn('Dati non leggibili, riparto da zero.', errore);
  }
  return creaDatiVuoti();
};

// Restituisce true se il salvataggio è riuscito, false se la memoria è piena
const salvaDati = (dati) => {
  try {
    localStorage.setItem(chiaveArchivio, JSON.stringify(dati));
    return true;
  } catch (errore) {
    console.warn('Salvataggio non riuscito.', errore);
    return false;
  }
};

// # La chiave di Google
// Sta in un posto separato: così non finisce nel file di "Salva una copia"
const posizioneChiave = 'guardaroba-chiave-google';

const leggiChiave = () => {
  try {
    return localStorage.getItem(posizioneChiave) || '';
  } catch (errore) {
    return '';
  }
};

const salvaChiave = (chiave) => {
  try {
    localStorage.setItem(posizioneChiave, chiave);
    return true;
  } catch (errore) {
    return false;
  }
};

const togliChiave = () => localStorage.removeItem(posizioneChiave);
