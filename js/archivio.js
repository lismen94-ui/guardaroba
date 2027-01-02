// Archivio: salva e rilegge i dati nel browser.
// Usiamo IndexedDB, un piccolo database dentro il browser: ha molto più spazio di localStorage.
// I dati vivono solo su questo telefono.

const nomeArchivio = 'guardaroba';
const chiaveVecchia = 'guardaroba-telefono'; // dove stavano i dati nella prima versione

// # Le funzioni

// daCopiare: quanti capi nuovi ci sono dall'ultima copia di sicurezza.
// capi: i vestiti. voti: i punti dati alle coppie di capi. storico: gli outfit indossati.
const creaDatiVuoti = () => {
  return { capi: [], voti: {}, storico: [], daCopiare: 0 };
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

/*
  IndexedDB risponde con gli eventi (onsuccess, onerror) e non con una Promise.
  Queste due funzioni lo traducono, così possiamo usare await.
*/
const attendiRichiesta = (richiesta) => new Promise((riuscito, fallito) => {
  richiesta.onsuccess = () => riuscito(richiesta.result);
  richiesta.onerror = () => fallito(richiesta.error);
});

const attendiTransazione = (transazione) => new Promise((riuscito, fallito) => {
  transazione.oncomplete = () => riuscito();
  transazione.onerror = () => fallito(transazione.error);
  transazione.onabort = () => fallito(transazione.error);
});

// Apre il database. La prima volta crea due cassetti: uno per i disegni e uno per il resto
const apriArchivio = () => {
  const richiesta = indexedDB.open(nomeArchivio, 1);
  richiesta.onupgradeneeded = () => {
    richiesta.result.createObjectStore('disegni');
    richiesta.result.createObjectStore('altro');
  };
  return attendiRichiesta(richiesta);
};

/*
  salvaDati: restituisce true se il salvataggio è riuscito

  STEPS
  1 - Separa i disegni, che pesano, dal resto
  2 - Salva solo i disegni nuovi o cambiati e togli quelli dei capi eliminati
  3 - Salva il resto
  4 - Aspetta che sia tutto scritto: o si salva tutto, o niente
*/
const salvaDati = async (dati, disegniCambiati = []) => {
  let archivio;
  try {
    archivio = await apriArchivio();
    const transazione = archivio.transaction(['disegni', 'altro'], 'readwrite');
    const fine = attendiTransazione(transazione);
    const disegni = transazione.objectStore('disegni');

    const capiSenzaDisegno = dati.capi.map((capo) => ({ ...capo, disegno: '' }));
    transazione.objectStore('altro').put({ ...dati, capi: capiSenzaDisegno }, 'dati');

    const idSalvati = await attendiRichiesta(disegni.getAllKeys());
    dati.capi.forEach((capo) => {
      if (!idSalvati.includes(capo.id) || disegniCambiati.includes(capo.id)) {
        disegni.put(capo.disegno, capo.id);
      }
    });
    idSalvati.forEach((id) => {
      if (!dati.capi.some((capo) => capo.id === id)) {
        disegni.delete(id);
      }
    });

    await fine;
    return true;
  } catch (errore) {
    console.warn('Salvataggio non riuscito.', errore);
    return false;
  } finally {
    if (archivio) {
      archivio.close();
    }
  }
};

// Legge dal database e rimette ogni disegno nel suo capo. null = non c'è ancora niente
const leggiArchivio = async () => {
  const archivio = await apriArchivio();
  try {
    const transazione = archivio.transaction(['disegni', 'altro'], 'readonly');
    const [dati, id, disegni] = await Promise.all([
      attendiRichiesta(transazione.objectStore('altro').get('dati')),
      attendiRichiesta(transazione.objectStore('disegni').getAllKeys()),
      attendiRichiesta(transazione.objectStore('disegni').getAll())
    ]);
    if (!dati) {
      return null;
    }
    dati.capi.forEach((capo) => {
      capo.disegno = disegni[id.indexOf(capo.id)];
    });
    // Un capo rimasto senza disegno non deve bloccare tutto l'armadio
    dati.capi = dati.capi.filter((capo) => capo.disegno);
    return dati;
  } finally {
    archivio.close();
  }
};

// I dati della prima versione, se ci sono
const leggiVecchiDati = () => {
  try {
    const vecchi = JSON.parse(localStorage.getItem(chiaveVecchia));
    return verificaDati(vecchi) ? vecchi : null;
  } catch (errore) {
    return null;
  }
};

/*
  leggiDati

  STEPS
  1 - Leggi dal database
  2 - Se è vuoto, cerca i dati della prima versione e trasferiscili
  3 - Cancella i vecchi solo dopo aver riletto i nuovi e controllato che ci siano tutti
  4 - Se il database non funziona, lancia un errore: meglio fermarsi che
      mostrare un armadio vuoto e rischiare di salvarlo sopra quello vero
*/
const leggiDati = async () => {
  const salvati = await leggiArchivio();
  if (salvati) {
    if (!verificaDati(salvati)) {
      throw new Error('dati rovinati');
    }
    return salvati;
  }

  const vecchi = leggiVecchiDati();
  if (!vecchi) {
    return creaDatiVuoti();
  }
  if (await salvaDati(vecchi)) {
    const riletti = await leggiArchivio();
    if (verificaDati(riletti) && riletti.capi.length === vecchi.capi.length) {
      localStorage.removeItem(chiaveVecchia);
    }
  }
  return vecchi;
};

// Chiede al browser di non cancellare i dati quando manca spazio
const proteggiDati = async () => {
  if (navigator.storage && navigator.storage.persist) {
    await navigator.storage.persist().catch(() => false);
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
