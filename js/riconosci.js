// Riconosci: compila da solo tipo, modello, colore e descrizione di un capo.
// Chi guarda le immagini è Google (gemini.js): qui decidiamo cosa fare della risposta.

const finestraRiconosci = document.getElementById('finestra-riconosci');
const messaggioRiconosci = document.getElementById('messaggio-riconosci');
const elencoRiconosciuti = document.getElementById('elenco-riconosciuti');

// # Funzioni di supporto

const aspetta = (secondi) => new Promise((fatto) => setTimeout(fatto, secondi * 1000));

// Un disegno salvato è un testo: fetch lo ritrasforma in file
const riconosciImmagine = async (indirizzo) => {
  const file = await fetch(indirizzo).then((risposta) => risposta.blob());
  return riconosciCapo(await riduciFoto(file, 768), leggiChiave());
};

// # Un capo nuovo, mentre lo si aggiunge

/*
  riconosciDisegno

  STEPS
  1 - Ricorda quale disegno stiamo guardando
  2 - Chiedi a Google che capo è
  3 - Se intanto la persona ha caricato altro, lascia perdere
  4 - Compila i campi, ma non quelli che la persona ha già scelto
*/
const riconosciDisegno = async () => {
  const disegnoGuardato = disegnoPronto;
  messaggioDisegno.textContent = 'Ecco il capo ritagliato. Guardo che capo è...';
  try {
    const risposta = await riconosciImmagine(disegnoGuardato);
    if (disegnoPronto !== disegnoGuardato) {
      return;
    }
    riconosciuto = risposta;
    if (selectTipo.value === '') {
      selectTipo.value = risposta.tipo;
    }
    if (selectTipo.value === risposta.tipo) {
      aggiornaMenuModelli(selectModello, risposta.tipo, risposta.modello);
    }
    selectVestibilita.value = risposta.vestibilita;
    if (risposta.fantasia !== '') {
      selectFantasia.value = risposta.fantasia;
    }
    if (inputDescrizione.value.trim() === '') {
      inputDescrizione.value = risposta.descrizione;
    }
    aggiornaNome();
    messaggioDisegno.textContent = `Secondo me è: ${inputNome.value}. Controlla qui sotto.`;
  } catch (errore) {
    if (disegnoPronto === disegnoGuardato) {
      messaggioDisegno.textContent = `${errore.message} Intanto scegli tu qui sotto che capo è.`;
    }
  }
};

// # Un capo già nell'armadio, dalla finestra Modifica

const riconosciInModifica = async () => {
  if (leggiChiave() === '') {
    apriChiave();
    return;
  }
  const capo = capoInModifica;
  const bottone = document.getElementById('riconosci-capo');
  bottone.disabled = true;
  messaggioModifica.textContent = 'Guardo che capo è...';
  try {
    const risposta = await riconosciImmagine(disegnoModificato);
    if (capoInModifica === capo) {
      modificaTipo.value = risposta.tipo;
      aggiornaMenuModelli(modificaModello, risposta.tipo, risposta.modello);
      modificaVestibilita.value = risposta.vestibilita;
      modificaFantasia.value = risposta.fantasia || modificaFantasia.value;
      modificaDescrizione.value = risposta.descrizione;
      aggiornaNomeModifica();
      messaggioModifica.textContent = 'Fatto: controlla i campi e premi Salva.';
    }
  } catch (errore) {
    messaggioModifica.textContent = errore.message;
  }
  bottone.disabled = false;
};

// # Tutto l'armadio

// Aggiorna un capo senza toccare id, voti e storico
const aggiornaCapo = (id, modifiche) => {
  dati.capi = dati.capi.map((capo) => (capo.id === id ? { ...capo, ...modifiche } : capo));
};

/*
  stampaRiconosciuto: una riga con il disegno e quello che ha capito Google.
  Se per Google il tipo è un altro non lo cambia da solo: lo propone.
*/
const stampaRiconosciuto = (capo, risposta) => {
  const riga = document.createElement('div');
  riga.className = 'riga-riconosciuto';
  const testi = document.createElement('div');
  const nome = document.createElement('h3');
  nome.textContent = capo.nome;
  const descrizione = document.createElement('p');
  const modello = trovaModelli(capo.tipo).find((elemento) => elemento.id === risposta.modello);
  descrizione.textContent = modello && capo.tipo === risposta.tipo ? `${modello.etichetta}. ${risposta.descrizione}` : risposta.descrizione;
  testi.append(nome, descrizione);

  if (risposta.tipo !== capo.tipo) {
    const proposta = document.createElement('p');
    proposta.textContent = `Tu hai scritto ${trovaTipo(capo.tipo).etichetta}, per Google è: ${trovaTipo(risposta.tipo).etichetta}.`;
    const bottone = creaBottone('Cambia così', async () => {
      aggiornaCapo(capo.id, { tipo: risposta.tipo, modello: risposta.modello });
      bottone.disabled = true;
      bottone.textContent = await salvaEStampa() ? 'Cambiato' : 'Non salvato';
      proponiOutfit();
    });
    testi.append(proposta, bottone);
  }
  riga.append(creaImmagine(capo), testi);
  elencoRiconosciuti.append(riga);
};

/*
  riconosciConPazienza: l'uso gratuito di Google ha un limite al minuto, e a volte è sovraccarico.
  Se nessun modello risponde si aspetta e si riprova, al massimo tre volte.
*/
const riconosciConPazienza = async (capo) => {
  for (let tentativo = 1; tentativo <= 3; tentativo = tentativo + 1) {
    try {
      return await riconosciImmagine(capo.disegno);
    } catch (errore) {
      if (!verificaRiprovabile(errore.codice) || tentativo === 3 || !finestraRiconosci.open) {
        throw errore;
      }
      messaggioRiconosci.textContent = 'Google è molto occupato: riprendo da sola tra poco, lascia aperto...';
      await aspetta(25);
    }
  }
  return null;
};

/*
  riconosciTutti

  STEPS
  1 - Prendi i capi senza descrizione: quelli già fatti non si rifanno
  2 - Uno per volta, chiedi a Google e salva subito: se ci si ferma, non si perde niente
  3 - Il modello e la descrizione si scrivono da soli, il tipo solo se la persona vuole
  4 - Chiudere la finestra ferma tutto. Si riprende quando si vuole
*/
const riconosciTutti = async () => {
  if (leggiChiave() === '') {
    apriChiave();
    return;
  }
  const daFare = dati.capi.filter((capo) => !capo.descrizione);
  elencoRiconosciuti.innerHTML = '';
  finestraRiconosci.showModal();
  if (daFare.length === 0) {
    messaggioRiconosci.textContent = 'Hanno già tutti la loro descrizione. Per rifarne uno aprilo e premi Riconosci da solo.';
    return;
  }

  let fatti = 0;
  let saltati = 0;
  for (const capo of daFare) {
    if (!finestraRiconosci.open) {
      break;
    }
    messaggioRiconosci.textContent = `${fatti + saltati + 1} di ${daFare.length}: ${capo.nome}...`;
    try {
      const risposta = await riconosciConPazienza(capo);
      const modifiche = { descrizione: risposta.descrizione || trovaTipo(risposta.tipo).etichetta };
      if (risposta.tipo === capo.tipo && risposta.modello !== '') {
        modifiche.modello = capo.modello || risposta.modello;
      }
      aggiornaCapo(capo.id, modifiche);
      if (!await salvaEStampa()) {
        messaggioRiconosci.textContent = 'Non riesco a salvare: mi fermo qui.';
        return;
      }
      stampaRiconosciuto(capo, risposta);
      fatti = fatti + 1;
    } catch (errore) {
      if (errore.codice) { // la chiave o il limite: inutile insistere con gli altri
        messaggioRiconosci.textContent = `${errore.message} Ne ho fatti ${fatti}: riapri questa finestra e continuo da qui.`;
        proponiOutfit();
        return;
      }
      saltati = saltati + 1;
    }
  }
  messaggioRiconosci.textContent = saltati === 0
    ? `Fatto: ${fatti} capi riconosciuti.`
    : `Fatto: ${fatti} capi riconosciuti, ${saltati} no. Per quelli aprili e scrivi tu.`;
  await collegaEvidenti();
  proponiOutfit();
};

// # Gli eventi
document.getElementById('riconosci-capo').addEventListener('click', riconosciInModifica);
document.getElementById('bottone-riconosci-tutti').addEventListener('click', riconosciTutti);
document.getElementById('chiudi-riconosci').addEventListener('click', () => finestraRiconosci.close());
