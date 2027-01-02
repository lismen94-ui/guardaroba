// Main: collega la pagina HTML alle funzioni degli altri file.

/*
  STEPS
  1 - Preparazione: prendi gli elementi della pagina e i dati salvati
  2 - Raccolta dati: leggi quello che l'utente scrive o sceglie
  3 - Elaborazione: chiedi gli outfit allo stylist
  4 - Output: disegna il risultato nella pagina
*/

// # Preparazione: gli elementi della pagina
const bottoniMenu = document.querySelectorAll('.bottone-menu');
const sezioni = document.querySelectorAll('main > section');

const formOutfit = document.getElementById('form-outfit');
const selectOccasione = document.getElementById('occasione');
const inputTemperatura = document.getElementById('temperatura');
const selectCapoFisso = document.getElementById('capo-fisso');
const messaggioOggi = document.getElementById('messaggio-oggi');
const listaOutfit = document.getElementById('lista-outfit');
const riassuntoScelte = document.getElementById('riassunto-scelte');
const frecce = document.getElementById('frecce');
const contatore = document.getElementById('contatore');
const bottonePrecedente = document.getElementById('bottone-precedente');
const bottoneSuccessivo = document.getElementById('bottone-successivo');
const bottoneMeteo = document.getElementById('bottone-meteo');

const listaCapi = document.getElementById('lista-capi');
const filtroStagione = document.getElementById('filtro-stagione');
const messaggioArmadio = document.getElementById('messaggio-armadio');
const bottoneEsporta = document.getElementById('bottone-esporta');
const inputImporta = document.getElementById('input-importa');

const formCapo = document.getElementById('form-capo');
const inputDisegno = document.getElementById('disegno');
const anteprimaDisegno = document.getElementById('anteprima-disegno');
const anteprimaVuota = document.getElementById('anteprima-vuota');
const bottoneCopia = document.getElementById('bottone-copia');
const inputNome = document.getElementById('nome-capo');
const selectTipo = document.getElementById('tipo-capo');
const inputColore = document.getElementById('colore-capo');
const selectFantasia = document.getElementById('fantasia-capo');
const selectVestibilita = document.getElementById('vestibilita-capo');
const selectModello = document.getElementById('modello-capo');
const inputTaglia = document.getElementById('taglia-capo');
const inputDescrizione = document.getElementById('descrizione-capo');
const bottoniMetodo = document.querySelectorAll('.bottone-metodo');
const inputFotoCondividere = document.getElementById('foto-da-condividere');
const bottoneCondividi = document.getElementById('bottone-condividi');
const senzaChiave = document.getElementById('senza-chiave');
const conChiave = document.getElementById('con-chiave');
const inputChiave = document.getElementById('chiave');
const finestraChiave = document.getElementById('finestra-chiave');
const messaggioChiave = document.getElementById('messaggio-chiave');
const bottoneTogliChiave = document.getElementById('bottone-togli-chiave');
const inputFotoScatta = document.getElementById('foto-scatta');
const inputFotoGalleria = document.getElementById('foto-galleria');
const bottoneRifai = document.getElementById('bottone-rifai');
const riquadroRisultato = document.getElementById('risultato');
const bottoneSalvaCapo = formCapo.querySelector('button[type="submit"]');
const linkGemini = document.getElementById('link-gemini');
const promemoria = document.getElementById('promemoria');
const testoPromemoria = document.getElementById('testo-promemoria');
const bottoneCopiaOra = document.getElementById('bottone-copia-ora');
const bottonePiuTardi = document.getElementById('bottone-piu-tardi');
const avvisoInstallazione = document.getElementById('avviso-installazione');
const messaggioDisegno = document.getElementById('messaggio-disegno');
const messaggioAggiungi = document.getElementById('messaggio-aggiungi');

const finestraModifica = document.getElementById('finestra-modifica');
const formModifica = document.getElementById('form-modifica');
const modificaDisegno = document.getElementById('modifica-disegno');
const modificaFile = document.getElementById('modifica-file');
const modificaTipo = document.getElementById('modifica-tipo');
const modificaNome = document.getElementById('modifica-nome');
const modificaColore = document.getElementById('modifica-colore');
const modificaFantasia = document.getElementById('modifica-fantasia');
const modificaVestibilita = document.getElementById('modifica-vestibilita');
const modificaModello = document.getElementById('modifica-modello');
const modificaTaglia = document.getElementById('modifica-taglia');
const modificaStagione = document.getElementById('modifica-stagione');
const modificaCompleto = document.getElementById('modifica-completo');
const modificaDescrizione = document.getElementById('modifica-descrizione');
const messaggioModifica = document.getElementById('messaggio-modifica');
const bottoneSalvaModifica = formModifica.querySelector('button[type="submit"]');

const finestraCambio = document.getElementById('finestra-cambio');
const titoloCambio = document.getElementById('titolo-cambio');
const alternative = document.getElementById('alternative');

// # Preparazione: i dati
let dati = creaDatiVuoti(); // quelli veri arrivano in avviaApp, perché leggerli richiede un attimo
let archivioPronto = false; // finché è false non si salva niente
let ultimaFoto = null; // l'ultima foto scattata, per poter rifare il disegno
let riconosciuto = null; // quello che Google ha capito dell'ultima foto
let nomeScritto = false; // true se il nome l'ha scritto la persona: allora non si tocca
let scelteAttuali = null; // occasione, temperatura e capo di partenza dell'ultima proposta
let capoInModifica = null; // il capo aperto nella finestra Modifica
let disegnoModificato = ''; // il disegno mostrato in quella finestra
let disegnoPronto = ''; // il disegno ritagliato, in attesa di essere salvato

// # Funzioni di supporto

// Data di oggi come 2026-12-29: 'sv' è il formato svedese, che la scrive così
const calcolaOggi = () => new Date().toLocaleDateString('sv');

const aggiungiOpzione = (select, valore, etichetta) => {
  const opzione = document.createElement('option');
  opzione.value = valore;
  opzione.textContent = etichetta;
  select.append(opzione);
};

const creaBottone = (testo, azione) => {
  const bottone = document.createElement('button');
  bottone.type = 'button';
  bottone.textContent = testo;
  bottone.addEventListener('click', azione);
  return bottone;
};

const mostraSezione = (idSezione) => {
  sezioni.forEach((sezione) => {
    sezione.classList.toggle('nascosto', sezione.id !== idSezione);
  });
  bottoniMenu.forEach((bottone) => {
    const attivo = bottone.dataset.sezione === idSezione;
    bottone.classList.toggle('attivo', attivo);
    if (attivo) {
      bottone.setAttribute('aria-current', 'page');
    } else {
      bottone.removeAttribute('aria-current');
    }
  });
  if (idSezione === 'idee') {
    mostraIdea(ideaAttuale); // outfit.js
  }
};

const creaImmagine = (capo) => {
  const immagine = document.createElement('img');
  immagine.src = capo.disegno;
  immagine.alt = capo.nome;
  return immagine;
};

// # Armadio

const svuotaOutfit = () => {
  listaOutfit.innerHTML = '';
  messaggioOggi.textContent = '';
  frecce.classList.add('nascosto');
};

/*
  ordinaCapi: mette vicini i capi che si somigliano

  STEPS
  1 - Copia l'array, perché sort cambia quello originale
  2 - Prima conta il tipo, nell'ordine di dati.js: tutte le camicie insieme
  3 - A parità di tipo, dal più chiaro al più scuro
*/
const ordinaCapi = (capi) => {
  const trovaPosizione = (capo) => tipiCapo.indexOf(trovaTipo(capo.tipo));
  return [...capi].sort((primo, secondo) => {
    const differenzaTipo = trovaPosizione(primo) - trovaPosizione(secondo);
    return differenzaTipo || calcolaTinta(secondo.colore).luminosita - calcolaTinta(primo.colore).luminosita;
  });
};

// Divide l'armadio in gruppi, uno per categoria. Quelle vuote non compaiono
const creaGruppi = () => {
  return categorie
    .map((categoria) => {
      const capi = dati.capi.filter((capo) => trovaTipo(capo.tipo).categoria === categoria.id);
      return { categoria: categoria, capi: ordinaCapi(capi) };
    })
    .filter((gruppo) => gruppo.capi.length > 0);
};

/*
  stampaFiltroStagione: i tre bottoni sopra l'armadio.
  I capi fuori stagione non si perdono: si nascondono e si scrive quanti sono.
*/
const stampaFiltroStagione = (scelta, nascosti) => {
  filtroStagione.innerHTML = '';
  if (dati.capi.length === 0) {
    return;
  }
  [['tutto', 'Tutto'], ['estate', 'Estate'], ['inverno', 'Inverno']].forEach(([id, etichetta]) => {
    const bottone = creaBottone(etichetta, async () => {
      dati.stagioneArmadio = id;
      await salvaEStampa();
    });
    bottone.className = 'filtro';
    bottone.classList.toggle('attivo', id === scelta);
    bottone.setAttribute('aria-pressed', id === scelta);
    filtroStagione.append(bottone);
  });
  if (nascosti > 0) {
    messaggioArmadio.textContent = nascosti === 1 ? '1 capo è messo via, perché è di un\'altra stagione.' : `${nascosti} capi sono messi via, perché sono di un'altra stagione.`;
  }
};

/*
  STEPS
  1 - Dividi i capi in gruppi
  2 - Per ogni scomparto che ha almeno un capo, crealo (armadio.js) e mettilo nell'armadio
  3 - Aggiorna il menu "Parti da questo capo", tenendo la scelta fatta
*/
const stampaArmadio = () => {
  const gruppi = creaGruppi();
  if (dati.capi.length === 0) {
    messaggioArmadio.textContent = 'L\'armadio è vuoto. Vai su Aggiungi per inserire il primo capo.';
  } else {
    messaggioArmadio.textContent = 'Scorri con il dito per sfogliare. Tocca un capo per abbinarlo o modificarlo.';
  }

  const stagione = dati.stagioneArmadio || 'tutto';
  const verificaInVista = (capo) => stagione === 'tutto' || ['tutto', stagione].includes(trovaStagione(capo));
  stampaFiltroStagione(stagione, dati.capi.filter((capo) => !verificaInVista(capo)).length);

  listaCapi.innerHTML = '';
  scomparti.forEach((scomparto) => {
    const gruppo = gruppi.find((elemento) => elemento.categoria.id === scomparto.categoria);
    const inVista = gruppo ? gruppo.capi.filter(verificaInVista) : [];
    if (inVista.length > 0) {
      listaCapi.append(creaScomparto(scomparto, gruppo.categoria, inVista, (capo) => apriModifica(capo)));
    }
  });

  const sceltaAttuale = selectCapoFisso.value;
  selectCapoFisso.innerHTML = '';
  aggiungiOpzione(selectCapoFisso, '', 'Nessuno in particolare');
  gruppi.filter((gruppo) => gruppo.categoria.id !== 'riposo').forEach((gruppo) => {
    const gruppoMenu = document.createElement('optgroup');
    gruppoMenu.label = gruppo.categoria.etichetta;
    gruppo.capi.forEach((capo) => aggiungiOpzione(gruppoMenu, capo.id, capo.nome));
    selectCapoFisso.append(gruppoMenu);
  });
  if (dati.capi.some((capo) => capo.id === sceltaAttuale)) {
    selectCapoFisso.value = sceltaAttuale;
  }
};

// Restituisce true se il salvataggio è riuscito
const salvaEStampa = async (disegniCambiati) => {
  const salvato = archivioPronto && await salvaDati(dati, disegniCambiati);
  stampaArmadio();
  if (!salvato) {
    messaggioArmadio.textContent = 'Memoria del telefono piena o non disponibile: le modifiche non sono state salvate.';
  }
  return salvato;
};

/*
  riempiMenuTipi: mette nel menu tutti i tipi, divisi per categoria
*/
const riempiMenuTipi = (select) => {
  categorie.forEach((categoria) => {
    const gruppoMenu = document.createElement('optgroup');
    gruppoMenu.label = categoria.etichetta;
    tipiCapo
      .filter((tipo) => tipo.categoria === categoria.id)
      .forEach((tipo) => aggiungiOpzione(gruppoMenu, tipo.id, tipo.etichetta));
    select.append(gruppoMenu);
  });
};

/*
  aggiornaMenuModelli: mostra solo i modelli adatti al tipo scelto.
  Per le scarpe o le maglie il campo sparisce.
*/
const aggiornaMenuModelli = (selectDeiModelli, idTipo, modelloScelto = '') => {
  const modelli = trovaModelli(idTipo);
  selectDeiModelli.innerHTML = '';
  aggiungiOpzione(selectDeiModelli, '', 'Non lo so');
  modelli.forEach((modello) => aggiungiOpzione(selectDeiModelli, modello.id, modello.etichetta));
  selectDeiModelli.value = modelli.some((modello) => modello.id === modelloScelto) ? modelloScelto : '';
  selectDeiModelli.parentElement.classList.toggle('nascosto', modelli.length === 0);
};

// La prima voce lascia decidere all'app, e dice cosa ha deciso. Un pigiama non si abbina
const aggiornaMenuStagione = (scelta) => {
  const tipo = modificaTipo.value;
  modificaStagione.innerHTML = '';
  aggiungiOpzione(modificaStagione, '', `Decide l'app: ${nomiStagioni[indovinaStagione(tipo)]}`);
  aggiungiOpzione(modificaStagione, 'tutto', 'Tutto l\'anno');
  aggiungiOpzione(modificaStagione, 'estate', 'Solo estate');
  aggiungiOpzione(modificaStagione, 'inverno', 'Solo inverno');
  modificaStagione.value = scelta;
  document.getElementById('abbina-capo').classList.toggle('nascosto', trovaTipo(tipo).categoria === 'riposo');
};

// # Modifica di un capo

const apriModifica = (capo) => {
  capoInModifica = capo;
  disegnoModificato = capo.disegno;
  modificaDisegno.src = capo.disegno;
  modificaDisegno.alt = capo.nome;
  document.getElementById('titolo-modifica').textContent = capo.nome;
  modificaFile.value = '';
  modificaTipo.value = capo.tipo;
  modificaNome.value = capo.nome;
  modificaColore.value = capo.colore;
  modificaFantasia.value = capo.fantasia;
  modificaVestibilita.value = capo.vestibilita || 'regolare';
  aggiornaMenuModelli(modificaModello, capo.tipo, capo.modello);
  modificaDescrizione.value = capo.descrizione || '';
  aggiornaMenuCompleto(); // completi.js
  aggiornaMenuStagione(capo.stagione || '');
  modificaTaglia.value = capo.taglia || '';
  messaggioModifica.textContent = '';
  ricordaNomeAutomatico();
  finestraModifica.showModal();
};

const leggiFormModifica = () => {
  return {
    ...capoInModifica,
    nome: modificaNome.value.trim(),
    tipo: modificaTipo.value,
    colore: modificaColore.value,
    fantasia: modificaFantasia.value,
    vestibilita: modificaVestibilita.value,
    taglia: modificaTaglia.value.trim(),
    modello: modificaModello.value,
    stagione: modificaStagione.value,
    descrizione: modificaDescrizione.value.trim(),
    disegno: disegnoModificato
  };
};

// Se il nome era quello scritto dall'app, lo riscrive quando cambiano tipo, colore o fantasia
let ultimoNomeAutomatico = '';
const ricordaNomeAutomatico = () => {
  const nomeAutomatico = creaNome(leggiFormModifica());
  ultimoNomeAutomatico = modificaNome.value.trim() === nomeAutomatico ? nomeAutomatico : '';
};
const aggiornaNomeModifica = () => {
  if (ultimoNomeAutomatico !== '' && modificaNome.value.trim() === ultimoNomeAutomatico) {
    ultimoNomeAutomatico = creaNome(leggiFormModifica());
    modificaNome.value = ultimoNomeAutomatico;
  }
};

const cambiaDisegno = () => {
  const file = modificaFile.files[0];
  if (!file) {
    return;
  }
  const immagine = new Image();
  immagine.onload = () => {
    const risultato = preparaDisegno(immagine);
    URL.revokeObjectURL(immagine.src);
    if (!risultato) {
      messaggioModifica.textContent = 'Non trovo nessun capo: serve uno sfondo bianco uniforme.';
      return;
    }
    disegnoModificato = risultato.disegno;
    modificaDisegno.src = risultato.disegno;
    messaggioModifica.textContent = 'Disegno cambiato. Controlla che colore e fantasia siano ancora giusti, poi salva.';
  };
  immagine.onerror = () => {
    messaggioModifica.textContent = 'Non riesco ad aprire questo file: prova con un JPG o un PNG.';
  };
  immagine.src = URL.createObjectURL(file);
};

/*
  salvaModifica

  STEPS
  1 - Leggi il form e controlla che ci sia il nome
  2 - Sostituisci il capo nell'armadio, con lo stesso id: così voti e storico restano
  3 - Salva. Se non riesce, rimetti com'era prima
  4 - Chiudi la finestra e aggiorna gli outfit
*/
const salvaModifica = async (evento) => {
  evento.preventDefault();
  const capoNuovo = leggiFormModifica();
  if (capoNuovo.nome === '') {
    messaggioModifica.textContent = 'Scrivi un nome per il capo.';
    return;
  }

  const capiPrima = dati.capi;
  dati.capi = dati.capi.map((capo) => (capo.id === capoNuovo.id ? capoNuovo : capo));
  dati.capi = collegaCompleto(dati.capi, capoNuovo.id, modificaCompleto.value);
  const cambiati = capoNuovo.disegno === capoInModifica.disegno ? [] : [capoNuovo.id];

  bottoneSalvaModifica.disabled = true;
  const salvato = await salvaEStampa(cambiati);
  bottoneSalvaModifica.disabled = false;
  if (!salvato) {
    dati.capi = capiPrima;
    stampaArmadio();
    messaggioModifica.textContent = 'Non sono riuscito a salvare le modifiche.';
    return;
  }
  finestraModifica.close();
  proponiOutfit();
};

const eliminaCapo = async (capoDaEliminare) => {
  if (confirm(`Eliminare "${capoDaEliminare.nome}"?`)) {
    finestraModifica.close();
    dati.capi = dati.capi.filter((capo) => capo.id !== capoDaEliminare.id);
    await salvaEStampa();
    proponiOutfit();
  }
};

// Dall'armadio: propone outfit costruiti attorno a quel capo
const abbinaCapo = (capo) => {
  finestraModifica.close();
  selectCapoFisso.value = capo.id;
  mostraSezione('oggi');
  proponiOutfit();

  // Una tuta non va al lavoro: se per l'occasione scelta non c'è niente, prova le altre
  const occasioneScelta = selectOccasione.value;
  if (listaOutfit.children.length === 0) {
    const altra = occasioni.find((occasione) => {
      const scelte = { ...scelteAttuali, occasione: occasione.id };
      return occasione.id !== occasioneScelta && creaClassifica(dati, scelte).length > 0;
    });
    if (altra) {
      const primaScelta = selectOccasione.selectedOptions[0].textContent.toLowerCase();
      selectOccasione.value = altra.id;
      proponiOutfit();
      messaggioOggi.textContent = `Per "${primaScelta}" non lo metterei. Te lo mostro per "${altra.etichetta.toLowerCase()}".`;
    }
  }
};

// # Outfit del giorno

// Servono le scarpe, e poi o un vestito, o una parte sopra con un pantalone
const trovaMancanti = () => {
  const ha = (categoria) => dati.capi.some((capo) => trovaTipo(capo.tipo).categoria === categoria);
  const necessari = [
    { categoria: 'sopra', testo: 'una maglia o camicia' },
    { categoria: 'pantalone', testo: 'un pantalone o una gonna' },
    { categoria: 'scarpe', testo: 'un paio di scarpe' }
  ];
  return necessari.filter((necessario) => {
    const copertoDaVestito = necessario.categoria !== 'scarpe' && ha('vestito');
    return !ha(necessario.categoria) && !copertoDaVestito;
  });
};

const votaOutfit = (outfit, voto) => {
  elencaCoppie(outfit).forEach((coppia) => {
    let nuovoVoto = voto;
    if (dati.voti[coppia]) {
      nuovoVoto = dati.voti[coppia] + voto;
    }
    // Il voto di una coppia resta tra -3 e 3
    dati.voti[coppia] = Math.max(-3, Math.min(3, nuovoVoto));
  });
  return salvaEStampa();
};

/*
  bocciaOutfit: quello che la persona boccia non esce più

  STEPS
  1 - "Tutto l'insieme" boccia solo questo outfit preciso
  2 - Gli altri motivi bocciano una coppia, per esempio quelle scarpe con quel pantalone
  3 - Salva com'era prima, così si può annullare
*/
const bocciaOutfit = (outfit, motivo) => {
  const prima = { voti: { ...dati.voti }, scartati: [...(dati.scartati || [])] };
  const coppie = {
    scarpe: `${trovaSotto(outfit).id}|${outfit.scarpe.id}`
  };
  if (outfit.pantalone) {
    coppie.sopra = `${outfit.sopra.id}|${outfit.pantalone.id}`;
  }
  if (outfit.giacca) {
    coppie.giacca = `${outfit.giacca.id}|${outfit.sopra.id}`;
  }
  if (outfit.strato) {
    coppie.strato = `${outfit.sopra.id}|${outfit.strato.id}`;
  }

  if (coppie[motivo]) {
    dati.voti[coppie[motivo]] = -3;
  } else {
    dati.scartati = [...prima.scartati, creaFirma(outfit)];
  }
  return prima;
};

const indossaOutfit = (outfit) => {
  // Un solo outfit al giorno: l'ultima scelta sostituisce la precedente
  dati.storico = dati.storico.filter((giorno) => giorno.data !== calcolaOggi());
  dati.storico.push({ data: calcolaOggi(), idCapi: elencaTutto(outfit).map((capo) => capo.id), posti: comprimiOutfit(outfit) });
  return salvaEStampa();
};

// "Camicia nera con jeans chiari", "Blazer graffiti, camicia nera e jeans chiari",
// "Maglione grigio su camicia bianca con jeans chiari" oppure "Vestito nero con stivaletti neri"
const creaTitolo = (outfit) => {
  const scriviMinuscolo = (nome) => nome.charAt(0).toLowerCase() + nome.slice(1);
  const ultimo = outfit.pantalone || outfit.scarpe;
  let parteSopra = outfit.sopra.nome;
  if (outfit.strato) {
    parteSopra = `${parteSopra} su ${scriviMinuscolo(outfit.strato.nome)}`;
  }
  if (outfit.giacca) {
    return `${outfit.giacca.nome}, ${scriviMinuscolo(parteSopra)} e ${scriviMinuscolo(ultimo.nome)}`;
  }
  return `${parteSopra} con ${scriviMinuscolo(ultimo.nome)}`;
};

/*
  creaPalco: mette i capi uno sull'altro come se fossero indossati.
  Le posizioni sono nel CSS: qui diamo a ogni pezzo la classe della sua categoria.
  Se riceve una funzione, ogni pezzo diventa un bottone che la chiama.
  strato è il capo messo sotto un altro: ha un posto suo, dietro.
*/
const creaPalco = (capi, alTocco, strato) => {
  const palco = document.createElement('div');
  palco.className = 'palco';

  let accessori = 0;
  capi.forEach((capo) => {
    let categoria = capo === strato ? 'strato' : trovaTipo(capo.tipo).categoria;
    if (categoria === 'accessorio') {
      accessori = accessori + 1;
      categoria = accessori === 2 ? 'accessorio2' : categoria; // il secondo ha un posto suo
    }
    const pezzo = document.createElement(alTocco ? 'button' : 'div');
    pezzo.className = 'pezzo ' + categoria;
    if (alTocco) {
      pezzo.type = 'button';
      pezzo.setAttribute('aria-label', `Cambia ${capo.nome}`);
      pezzo.addEventListener('click', () => alTocco(categoria));
    }
    // Le gonne sono più corte: nel CSS hanno misure loro
    if (capo.tipo === 'gonna' || capo.tipo === 'gonnaElegante') {
      pezzo.classList.add('gonna');
    }
    // Una foto ha ancora il suo sfondo: la mostriamo come una foto stampata
    if (capo.disegno.startsWith('data:image/jpeg')) {
      pezzo.classList.add('foto');
    }
    pezzo.append(creaImmagine(capo));
    palco.append(pezzo);
    if (['giacca', 'borsa', 'strato', 'accessorio2'].includes(categoria)) {
      palco.classList.add('con-' + categoria);
    }
  });
  return palco;
};

// # Cambio di un solo capo

// Un vestito sta nel posto della parte sopra
const trovaPosto = (categoria) => (categoria === 'vestito' ? 'sopra' : categoria);

/*
  apriCambio: mostra con cosa si può sostituire un capo dell'outfit

  STEPS
  1 - Prendi tutti i capi della stessa categoria, tranne quello attuale
  2 - Dividili: quelli che rispettano le regole e quelli che non le rispettano
  3 - Giacca, strato, borsa e accessorio si possono anche togliere
  4 - Quando si sceglie, chiama la funzione ricevuta con il nuovo outfit
*/
const apriCambio = (outfit, categoria, allaScelta) => {
  const posto = trovaPosto(categoria);
  const capoAttuale = outfit[posto];
  // Lo strato non è una categoria dell'armadio: è una camicia o una maglia messa sotto
  const categoriaVera = posto === 'accessorio2' ? 'accessorio' : categoria;
  const singolare = posto === 'strato' ? 'il capo sotto' : categorie.find((elemento) => elemento.id === categoriaVera).singolare;
  titoloCambio.textContent = capoAttuale ? `Cambia ${singolare}` : `Aggiungi ${singolare}`;

  const provaCapo = (capo) => {
    const nuovo = { ...outfit, [posto]: capo };
    // Se cambia la parte sopra, quello che c'era sotto resta solo se ci sta ancora bene
    if (posto === 'sopra' && nuovo.strato && valutaStrato(nuovo.strato, capo, scelteAttuali.temperatura) === null) {
      nuovo.strato = null;
    }
    // Se cambia la base, borsa e accessorio restano solo se ci stanno ancora bene
    if (!complementi.includes(posto)) {
      complementi.forEach((complemento) => {
        if (nuovo[complemento] && valutaComplemento(nuovo[complemento], { ...nuovo, [complemento]: null }, scelteAttuali.temperatura) === null) {
          nuovo[complemento] = undefined;
        }
      });
    }
    return nuovo;
  };

  const verificaAdatto = (capo) => {
    if (complementi.includes(posto)) {
      return valutaComplemento(capo, { ...outfit, [posto]: null }, scelteAttuali.temperatura) !== null;
    }
    return verificaConsentito(provaCapo(capo), scelteAttuali, dati);
  };

  const scegli = (capo) => {
    finestraCambio.close();
    allaScelta(completaOutfit(provaCapo(capo), scelteAttuali.temperatura, dati));
  };

  const creaGriglia = (titolo, capi) => {
    const intestazione = document.createElement('h3');
    intestazione.textContent = titolo;
    const griglia = document.createElement('div');
    griglia.className = 'griglia-scelte';
    capi.forEach((capo) => {
      const scelta = creaBottone('', () => scegli(capo));
      scelta.className = 'scelta';
      const nome = document.createElement('span');
      nome.textContent = capo.nome;
      const immagine = creaImmagine(capo);
      immagine.alt = ''; // il nome è già scritto sotto
      scelta.append(immagine, nome);
      griglia.append(scelta);
    });
    alternative.append(intestazione, griglia);
  };

  const verificaPosto = (capo) => {
    if (posto === 'strato') {
      return stratiAdatti[outfit.sopra.tipo].includes(capo.tipo);
    }
    return trovaTipo(capo.tipo).categoria === categoriaVera;
  };
  // I capi già nell'outfit non si possono scegliere due volte
  const idUsati = elencaTutto(outfit).map((capo) => capo.id);
  const altri = dati.capi.filter((capo) => verificaPosto(capo) && !idUsati.includes(capo.id));
  const adatti = altri.filter(verificaAdatto);
  const nonAdatti = altri.filter((capo) => !adatti.includes(capo));

  alternative.innerHTML = '';
  if (capoAttuale && ['giacca', 'strato', ...complementi].includes(posto)) {
    alternative.append(creaBottone('Togli ' + singolare, () => scegli(null)));
  }
  if (adatti.length > 0) {
    creaGriglia('Ci stanno bene', adatti);
  }
  if (nonAdatti.length > 0) {
    creaGriglia('Io non li metterei, ma decidi tu', nonAdatti);
  }
  if (altri.length === 0) {
    const vuoto = document.createElement('p');
    vuoto.textContent = 'Nell\'armadio non c\'è altro di questo tipo.';
    alternative.append(vuoto);
  }
  finestraCambio.showModal();
};

/*
  STEPS
  1 - Crea la scheda e il titolo
  2 - Aggiungi l'elenco dei motivi
  3 - Crea i tre bottoni e il messaggio di conferma
  4 - Metti insieme palco e testi e restituisci la scheda
*/
const creaSchedaOutfit = (risultato) => {
  const outfit = risultato.outfit;
  const scheda = document.createElement('article');
  scheda.className = 'outfit';

  const titolo = document.createElement('h2');
  titolo.textContent = creaTitolo(outfit);

  // Il foglietto strappato con il nome dell'outfit. Il cuore è "Mi piace"
  const foglietto = document.createElement('div');
  foglietto.className = 'foglietto';

  const elencoMotivi = document.createElement('ul');
  risultato.motivi.forEach((motivo) => {
    const riga = document.createElement('li');
    riga.textContent = motivo;
    elencoMotivi.append(riga);
  });

  const conferma = document.createElement('p');
  conferma.className = 'messaggio';
  conferma.setAttribute('role', 'status');

  const stampaConferma = (salvato, testo) => {
    if (salvato) {
      conferma.textContent = testo;
    } else {
      conferma.textContent = 'Non sono riuscito a salvare.';
    }
  };

  // Il cuore pieno vuol dire "è nei preferiti". Toccandolo di nuovo lo si toglie
  const aggiornaCuore = () => {
    const salvato = Boolean(trovaPreferito(outfit));
    bottoneMiPiace.classList.toggle('pieno', salvato);
    bottoneMiPiace.setAttribute('aria-pressed', salvato);
    bottoneNonMiPiace.disabled = salvato;
  };

  const gestisciMiPiace = async () => {
    const daTogliere = Boolean(trovaPreferito(outfit));
    bottoneMiPiace.disabled = true;
    if (daTogliere) {
      togliPreferito(outfit);
    } else {
      aggiungiPreferito(outfit);
    }
    const salvato = await votaOutfit(outfit, daTogliere ? -1 : 1);
    bottoneMiPiace.disabled = false;
    aggiornaCuore();
    stampaConferma(salvato, daTogliere ? 'Tolto dai preferiti.' : 'Salvato: lo ritrovi in Outfit, tra i preferiti.');
  };

  // Al posto dei bottoni chiede cosa non va: così l'app impara la cosa giusta
  const chiediMotivo = () => {
    conferma.textContent = 'Cosa non va?';
    bottoneMiPiace.disabled = true;
    const motivi = [{ id: 'scarpe', testo: 'Le scarpe lì sotto' }];
    if (outfit.pantalone) {
      motivi.push({ id: 'sopra', testo: 'Sopra con sotto' });
    }
    if (outfit.giacca) {
      motivi.push({ id: 'giacca', testo: 'La giacca' });
    }
    if (outfit.strato) {
      motivi.push({ id: 'strato', testo: 'Il capo sotto' });
    }
    motivi.push({ id: 'tutto', testo: 'Tutto l\'insieme' });
    bottoni.replaceChildren(...motivi.map((motivo) => creaBottone(motivo.testo, () => gestisciBocciatura(motivo.id))));
  };

  const gestisciBocciatura = async (motivo) => {
    const prima = bocciaOutfit(outfit, motivo);
    const spiegazioni = {
      scarpe: `Non ti propongo più ${outfit.scarpe.nome} con ${trovaSotto(outfit).nome}.`,
      sopra: outfit.pantalone ? `Non ti propongo più ${outfit.sopra.nome} con ${outfit.pantalone.nome}.` : '',
      giacca: outfit.giacca ? `Non ti propongo più ${outfit.giacca.nome} su ${outfit.sopra.nome}.` : '',
      strato: outfit.strato ? `Non ti propongo più ${outfit.strato.nome} sotto ${outfit.sopra.nome}.` : '',
      tutto: 'Non ti propongo più questo outfit.'
    };
    bottoni.replaceChildren(creaBottone('Annulla', async () => {
      dati.voti = prima.voti;
      dati.scartati = prima.scartati;
      stampaConferma(await salvaEStampa(), 'Annullato.');
      bottoneMiPiace.disabled = false;
      bottoni.replaceChildren(...bottoniOutfit);
    }));
    stampaConferma(await salvaEStampa(), spiegazioni[motivo]);
  };

  const bottoneMiPiace = creaBottone('', gestisciMiPiace);
  bottoneMiPiace.className = 'cuore';
  bottoneMiPiace.setAttribute('aria-label', 'Mi piace');
  bottoneMiPiace.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 28C8 20 3 15 5 9c2-5 8-5 11 1 2-7 9-8 11-3 2 6-5 12-12 21z"/></svg>';
  foglietto.append(titolo, bottoneMiPiace);

  const bottoneNonMiPiace = creaBottone('Non mi piace', chiediMotivo);
  const bottoneIndossa = creaBottone('Lo metto oggi', async () => {
    stampaConferma(await indossaOutfit(outfit), 'Segnato: nei prossimi giorni ti proporrò altro.');
  });
  bottoneIndossa.className = 'principale largo';
  // Dopo l'ultimo outfit si ricomincia dal primo
  const bottoneCambia = creaBottone('Cambia', () => {
    const ultimo = calcolaPosizione() >= listaOutfit.children.length - 1;
    spostaOutfit(ultimo ? -calcolaPosizione() : 1);
  });

  const bottoni = document.createElement('div');
  bottoni.className = 'bottoni';
  const bottoniOutfit = [bottoneIndossa, bottoneCambia, bottoneNonMiPiace];
  aggiornaCuore();
  bottoni.append(...bottoniOutfit);

  const testi = document.createElement('div');
  testi.className = 'testi-outfit';
  testi.append(foglietto, conferma, bottoni, elencoMotivi);

  // Quando si cambia un capo, questa scheda viene sostituita da una nuova
  const sostituisci = (nuovoOutfit) => {
    const nuovoRisultato = valutaOutfit(nuovoOutfit, scelteAttuali, dati);
    if (!verificaConsentito(nuovoOutfit, scelteAttuali, dati)) {
      nuovoRisultato.motivi = ['Questo l\'hai scelto tu: le mie regole non l\'avrebbero proposto.'];
    }
    scheda.replaceWith(creaSchedaOutfit(nuovoRisultato));
  };
  const cambia = (categoria) => apriCambio(outfit, categoria, sostituisci);

  // Per giacca, borsa e accessorio che non ci sono, un bottone per aggiungerli
  const aggiunte = ['giacca', 'borsa', 'accessorio'].filter((categoria) => {
    return !outfit[categoria] && dati.capi.some((capo) => trovaTipo(capo.tipo).categoria === categoria);
  });
  const quantiAccessori = dati.capi.filter((capo) => trovaTipo(capo.tipo).categoria === 'accessorio').length;
  if (outfit.accessorio && !outfit.accessorio2 && quantiAccessori > 1) {
    aggiunte.push('accessorio2');
  }
  const tipiSotto = stratiAdatti[outfit.sopra.tipo] || [];
  if (!outfit.strato && dati.capi.some((capo) => tipiSotto.includes(capo.tipo))) {
    aggiunte.push('strato');
  }
  if (aggiunte.length > 0) {
    const bottoniAggiunte = document.createElement('div');
    bottoniAggiunte.className = 'bottoni';
    aggiunte.forEach((categoria) => bottoniAggiunte.append(creaBottone({ strato: '+ capo sotto', accessorio2: '+ altro accessorio' }[categoria] || '+ ' + categoria, () => cambia(categoria))));
    testi.append(bottoniAggiunte);
  }

  const figura = document.createElement('div');
  const aiuto = document.createElement('p');
  aiuto.className = 'aiuto-palco';
  aiuto.textContent = 'Tocca un capo per cambiarlo';
  figura.append(creaPalco(elencaTutto(outfit), cambia, outfit.strato));
  bottoni.after(aiuto);

  scheda.append(figura, testi);
  return scheda;
};

// Quale outfit si sta guardando: 0 è il primo
const calcolaPosizione = () => Math.round(listaOutfit.scrollLeft / listaOutfit.clientWidth);

const aggiornaFrecce = () => {
  const posizione = calcolaPosizione();
  const quanti = listaOutfit.children.length;
  contatore.textContent = `${posizione + 1} di ${quanti}`;
  bottonePrecedente.disabled = posizione === 0;
  bottoneSuccessivo.disabled = posizione >= quanti - 1;
};

const spostaOutfit = (passo) => {
  const scheda = listaOutfit.children[calcolaPosizione() + passo];
  if (scheda) {
    listaOutfit.scrollTo({ left: scheda.offsetLeft - listaOutfit.offsetLeft, behavior: 'smooth' });
  }
};

// Se manca una categoria mostra comunque i capi che ci sono, con lo spazio vuoto
const mostraIncompleto = (mancanti) => {
  const capiPresenti = [];
  ['sopra', 'pantalone', 'scarpe'].forEach((categoria) => {
    const capo = dati.capi.find((elemento) => trovaTipo(elemento.tipo).categoria === categoria);
    if (capo) {
      capiPresenti.push(capo);
    }
  });

  const palco = creaPalco(capiPresenti);
  mancanti.forEach((mancante) => {
    const posto = document.createElement('p');
    posto.className = 'posto-vuoto ' + mancante.categoria;
    posto.textContent = 'Manca ' + mancante.testo;
    palco.append(posto);
  });

  const scheda = document.createElement('article');
  scheda.className = 'outfit';
  const testi = document.createElement('div');
  testi.className = 'testi-outfit';
  const titolo = document.createElement('h2');
  titolo.textContent = 'Manca ancora qualcosa';
  const spiegazione = document.createElement('p');
  spiegazione.textContent = `Aggiungi ${mancanti.map((mancante) => mancante.testo).join(', ')} e inizio a proporti gli outfit.`;
  const bottone = creaBottone('Aggiungi un capo', () => mostraSezione('aggiungi'));
  bottone.className = 'principale';
  testi.append(titolo, spiegazione, bottone);
  // Chi apre l'app per la prima volta può dire chi è: cambiano occasioni e valigia
  if (dati.capi.length === 0 && trovaPersona().nome === 'Io') {
    testi.append(creaBottone('Dimmi chi sei', () => {
      apriPersone();
      apriFormPersona(trovaPersona());
    }));
  }
  scheda.append(palco, testi);
  listaOutfit.append(scheda);
};

// Meglio nessuna proposta che una brutta, ma va detto cosa manca
const spiegaNessunOutfit = () => {
  const capoFisso = dati.capi.find((capo) => capo.id === selectCapoFisso.value);
  if (capoFisso && scarpeAdatte[capoFisso.tipo]) {
    const elenco = scarpeAdatte[capoFisso.tipo].map((idTipo) => trovaTipo(idTipo).etichetta.toLowerCase()).join(', ');
    return `Con quello che c'è nell'armadio non trovo niente di bello per ${capoFisso.nome}. Le scarpe adatte sono: ${elenco}, in un colore che ci stia bene.`;
  }
  return 'Con quello che c\'è nell\'armadio non trovo niente di abbastanza bello. Prova un\'altra occasione, un altro capo di partenza o aggiungi capi semplici, a tinta unita.';
};

/*
  STEPS
  1 - Se manca una categoria di capi, mostra il posto vuoto e fermati
  2 - Leggi occasione, temperatura e capo di partenza
  3 - Chiedi la classifica allo stylist
  4 - Se è vuota spiega perché, altrimenti mostra i primi sei, uno per volta
*/
const proponiOutfit = () => {
  svuotaOutfit();
  const temperatura = Number(inputTemperatura.value);
  const occasione = occasioni.find((elemento) => elemento.id === selectOccasione.value);
  riassuntoScelte.textContent = `${occasione.etichetta}, ${temperatura}°`;

  const mancanti = trovaMancanti();
  if (mancanti.length > 0) {
    mostraIncompleto(mancanti);
    return;
  }

  scelteAttuali = {
    occasione: selectOccasione.value,
    temperatura: temperatura,
    idCapoFisso: selectCapoFisso.value,
    oggi: calcolaOggi()
  };
  const classifica = creaClassifica(dati, scelteAttuali);

  if (classifica.length === 0) {
    messaggioOggi.textContent = spiegaNessunOutfit();
    return;
  }

  const haCappotto = dati.capi.some((capo) => trovaTipo(capo.tipo).categoria === 'giacca' && trovaTipo(capo.tipo).calore >= 4);
  if (temperatura < 12 && !haCappotto) {
    messaggioOggi.textContent = 'Fa freddo: nell\'armadio manca un cappotto o un piumino da mettere sopra.';
  }

  scegliOutfit(classifica, 6).forEach((risultato) => {
    const completo = completaOutfit(risultato.outfit, temperatura, dati);
    listaOutfit.append(creaSchedaOutfit({ ...risultato, outfit: completo }));
  });
  listaOutfit.scrollLeft = 0;
  frecce.classList.remove('nascosto');
  aggiornaFrecce();
};

// # Meteo: Open-Meteo è gratuito e non chiede registrazione

// async/await: la funzione aspetta la risposta del sito prima di andare avanti
const leggiMeteo = async (posizione) => {
  try {
    // Bastano due decimali: non serve la posizione precisa
    const latitudine = posizione.coords.latitude.toFixed(2);
    const longitudine = posizione.coords.longitude.toFixed(2);
    const risposta = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitudine}&longitude=${longitudine}&current=apparent_temperature`);
    const meteo = await risposta.json();
    inputTemperatura.value = Math.round(meteo.current.apparent_temperature);
    proponiOutfit();
  } catch (errore) {
    messaggioOggi.textContent = 'Meteo non raggiungibile: scrivi tu la temperatura.';
  }
};

const usaMeteo = () => {
  if (!navigator.geolocation) {
    messaggioOggi.textContent = 'Posizione non disponibile: scrivi tu la temperatura.';
    return;
  }
  messaggioOggi.textContent = 'Cerco il meteo...';
  navigator.geolocation.getCurrentPosition(leggiMeteo, () => {
    messaggioOggi.textContent = 'Posizione non concessa: scrivi tu la temperatura.';
  });
};

// # Disegno arrivato dal menu Condividi (solo Android, con l'app installata)

/*
  STEPS
  1 - Se nell'indirizzo c'è ?condiviso, prendi il disegno che sw.js ha messo da parte
  2 - Mostralo nella sezione Aggiungi, oppure spiega cosa è andato storto
  3 - Attiva sw.js, il file che riceve ciò che viene condiviso, e controlla se è cambiato
*/
const riceviDisegnoCondiviso = async () => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') {
    return;
  }
  // Prima si legge il disegno: anche se il resto fallisce, questo non si perde
  const parametri = new URLSearchParams(location.search);
  const esito = parametri.get('condiviso');
  if (esito) {
    history.replaceState(null, '', './');
    mostraSezione('aggiungi');
    const consiglio = 'Prova ad aprire e installare l\'app con Chrome, oppure salva il disegno sul telefono e usa Carica il disegno.';
    try {
      const deposito = await caches.open('condivisi');
      const indirizzo = new URL('./disegno-condiviso', location.href).href;
      const risposta = await deposito.match(indirizzo);
      if (esito === 'ok' && risposta) {
        riconosciuto = null;
        mostraDisegno(await risposta.blob());
        await deposito.delete(indirizzo);
      } else if (esito === 'errore') {
        messaggioDisegno.textContent = `Non sono riuscito a leggere il disegno condiviso (${parametri.get('motivo')}). ${consiglio}`;
      } else {
        messaggioDisegno.textContent = `Dalla condivisione non è arrivata nessuna immagine (${parametri.get('motivo') || 'nessun dato'}). ${consiglio}`;
      }
    } catch (errore) {
      messaggioDisegno.textContent = `Il disegno condiviso non si apre (${errore.name}). ${consiglio}`;
    }
    riquadroRisultato.scrollIntoView();
  }

  try {
    const registrazione = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    await registrazione.update();
  } catch (errore) {
    console.warn('Condivisione non disponibile.', errore);
  }
};

// # Aggiunta di un capo

const leggiFormCapo = () => {
  return {
    nome: inputNome.value.trim(),
    tipo: selectTipo.value,
    colore: inputColore.value,
    fantasia: selectFantasia.value,
    vestibilita: selectVestibilita.value,
    taglia: inputTaglia.value.trim(),
    modello: selectModello.value,
    descrizione: inputDescrizione.value.trim(),
    disegno: disegnoPronto
  };
};

// Scrive il nome da solo, se c'è un disegno e la persona non ne ha già scritto uno
const aggiornaNome = () => {
  if (nomeScritto || disegnoPronto === '') {
    return;
  }
  if (selectTipo.value === '') {
    inputNome.value = ''; // senza il tipo non si può scrivere il nome
    return;
  }
  const capo = leggiFormCapo();
  const stessoCapo = riconosciuto && riconosciuto.tipo === capo.tipo && riconosciuto.nome !== '';
  inputNome.value = stessoCapo ? riconosciuto.nome : creaNome(capo);
};

const svuotaAnteprima = () => {
  disegnoPronto = '';
  anteprimaDisegno.classList.add('nascosto');
  anteprimaVuota.classList.remove('nascosto');
};

// Mostra le istruzioni e i bottoni del metodo scelto
const mostraMetodo = (metodo) => {
  messaggioDisegno.textContent = '';
  bottoniMetodo.forEach((bottone) => {
    const scelto = bottone.dataset.metodo === metodo;
    bottone.classList.toggle('attivo', scelto);
    bottone.setAttribute('aria-pressed', scelto);
    document.getElementById('metodo-' + bottone.dataset.metodo).classList.toggle('nascosto', !scelto);
  });
};

/*
  mostraDisegno: riceve un file immagine, lo ritaglia e riempie il form.
  La usano tutti e due i metodi.

  STEPS
  1 - Apri il file come immagine
  2 - Ritaglia il capo e leggi colore e fantasia
  3 - Mostra l'anteprima e compila i campi
*/
const mostraDisegno = (file) => {
  svuotaAnteprima();
  messaggioAggiungi.textContent = '';

  // Queste due funzioni partono dopo, quando l'immagine è stata caricata (o no)
  const immagine = new Image();
  immagine.onload = () => {
    const risultato = preparaDisegno(immagine);
    URL.revokeObjectURL(immagine.src);
    if (!risultato) {
      messaggioDisegno.textContent = 'Non trovo nessun capo: serve uno sfondo bianco uniforme.';
      return;
    }
    disegnoPronto = risultato.disegno;
    anteprimaDisegno.src = disegnoPronto;
    anteprimaDisegno.classList.remove('nascosto');
    anteprimaVuota.classList.add('nascosto');

    inputColore.value = risultato.colore;
    selectFantasia.value = 'tintaUnita';
    if (risultato.multicolore) {
      selectFantasia.value = 'multicolore';
    }
    if (riconosciuto && riconosciuto.fantasia !== '') {
      selectFantasia.value = riconosciuto.fantasia; // Google la capisce meglio di noi
    }
    aggiornaNome();
    messaggioDisegno.textContent = 'Ecco il capo ritagliato.';
    if (!riconosciuto && leggiChiave() !== '') {
      riconosciDisegno(); // riconosci.js
    } else if (selectTipo.value === '') {
      messaggioDisegno.textContent = 'Ecco il capo ritagliato. Ora scegli qui sotto che capo è.';
    }
    riquadroRisultato.scrollIntoView({ behavior: 'smooth' }); // il disegno è sotto le istruzioni: portiamolo in vista
  };
  immagine.onerror = () => {
    messaggioDisegno.textContent = 'Non riesco ad aprire questo file: prova con un JPG o un PNG.';
  };
  immagine.src = URL.createObjectURL(file);
};

// # Metodo gratis: il disegno lo fa la persona con il suo Gemini

const copiaTesto = async () => {
  const testo = testoGemini;
  try {
    await navigator.clipboard.writeText(testo);
    return true;
  } catch (errore) {
    // Se il browser non permette di copiare, mostriamo il testo
    prompt('Copia questo testo:', testo);
    return false;
  }
};

const apriGemini = async () => {
  if (await copiaTesto()) {
    messaggioDisegno.textContent = 'Testo copiato. In Gemini aggiungi la foto, incolla il testo e invia. Poi condividi il disegno con Guardaroba.';
  }
  // Safari a volte blocca l'apertura automatica: il link resta come alternativa
  linkGemini.classList.remove('nascosto');
  window.open('https://gemini.google.com/app', '_blank', 'noopener');
};

// Gli iPad recenti si presentano come Mac, ma un Mac non ha lo schermo da toccare
const verificaIphone = () => {
  const browser = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(browser) || (browser.includes('Macintosh') && navigator.maxTouchPoints > 1);
};

/*
  mostraAvvisoInstallazione: adatta le istruzioni al telefono

  STEPS
  1 - Su iPhone la condivisione verso l'app non esiste: cambia l'ultimo passaggio
  2 - Con il browser di Samsung la condivisione non funziona: consiglia Chrome
  3 - Se l'app è aperta come pagina, spiega come installarla
*/
const mostraAvvisoInstallazione = () => {
  const browser = navigator.userAgent;
  const installata = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let avviso = '';

  if (verificaIphone()) {
    document.getElementById('passaggio-finale').textContent = 'Quando il disegno è pronto, salvalo nelle foto. Poi torna qui, premi Carica il disegno e sceglilo.';
    document.getElementById('aiuto-finale').classList.add('nascosto');
    if (!installata) {
      avviso = 'Prima di inserire i capi installa l\'app: apri questa pagina con Safari, premi il pulsante Condividi e scegli Aggiungi alla schermata Home. Poi usa sempre quella icona: l\'armadio della pagina può restare separato.';
    }
  } else if (browser.includes('SamsungBrowser')) {
    avviso = 'Stai usando il browser di Samsung, che non riesce a ricevere i disegni da Gemini. Apri questo indirizzo con Chrome, poi dai tre puntini scegli Installa app.';
  } else if (browser.includes('Android') && !installata) {
    avviso = 'Per ricevere i disegni da Gemini installa l\'app: con Chrome, premi i tre puntini in alto e scegli Installa app o Aggiungi a schermata Home.';
  }

  avvisoInstallazione.textContent = avviso;
  avvisoInstallazione.classList.toggle('nascosto', avviso === '');
};

const preparaCondivisione = () => {
  ultimaFoto = inputFotoCondividere.files[0];
  if (!ultimaFoto) {
    return;
  }
  // Non tutti i browser sanno condividere un file: prima si chiede
  if (navigator.canShare && navigator.canShare({ files: [ultimaFoto] })) {
    bottoneCondividi.classList.remove('nascosto');
    messaggioDisegno.textContent = 'Foto pronta: premi Condividi con Gemini e scegli Gemini dall\'elenco.';
  } else {
    messaggioDisegno.textContent = 'Questo browser non sa condividere le foto: usa Copia il testo e apri Gemini.';
  }
};

const condividiFoto = async () => {
  const testo = testoGemini;
  try {
    // Copiamo anche il testo, nel caso Gemini riceva solo la foto
    navigator.clipboard.writeText(testo).catch(() => {});
    await navigator.share({ files: [ultimaFoto], text: testo });
  } catch (errore) {
    // AbortError vuol dire che la persona ha chiuso il menu: non è un errore
    if (errore.name !== 'AbortError') {
      messaggioDisegno.textContent = 'Condivisione non riuscita: usa Copia il testo e apri Gemini.';
    }
  }
};

// # Metodo automatico: il disegno lo chiede l'app, con la chiave della persona

const aggiornaChiave = () => {
  const haChiave = leggiChiave() !== '';
  senzaChiave.classList.toggle('nascosto', haChiave);
  document.querySelectorAll('.serve-chiave').forEach((avviso) => avviso.classList.toggle('nascosto', haChiave));
  conChiave.classList.toggle('nascosto', !haChiave);
};

const apriChiave = () => {
  messaggioChiave.textContent = '';
  finestraChiave.showModal();
};

const gestisciSalvaChiave = (evento) => {
  evento.preventDefault();
  const chiave = inputChiave.value.trim();
  if (chiave === '') {
    messaggioChiave.textContent = 'Incolla prima la chiave.';
    return;
  }
  if (salvaChiave(chiave)) {
    finestraChiave.close();
  } else {
    messaggioChiave.textContent = 'Non sono riuscito a salvare la chiave.';
  }
  inputChiave.value = '';
  aggiornaChiave();
};

const gestisciTogliChiave = () => {
  if (confirm('Togliere la chiave da questo telefono?')) {
    togliChiave();
    messaggioDisegno.textContent = 'Chiave tolta.';
    aggiornaChiave();
  }
};

/*
  creaDisegnoAutomatico

  STEPS
  1 - Blocca i bottoni, così non si paga due volte per sbaglio
  2 - Se la foto è nuova, chiedi a Google che capo è e compila il form
  3 - Chiedi il disegno
  4 - Se c'è un errore, spiega cosa fare
  5 - Riattiva i bottoni in ogni caso
*/
const creaDisegnoAutomatico = async () => {
  const comandi = [inputFotoScatta, inputFotoGalleria, bottoneRifai, selectTipo];
  comandi.forEach((comando) => { comando.disabled = true; });
  const chiave = leggiChiave();

  try {
    const fotoTesto = await riduciFoto(ultimaFoto);
    if (!riconosciuto) {
      messaggioDisegno.textContent = 'Guardo che capo è...';
      riconosciuto = await riconosciCapo(fotoTesto, chiave);
      selectTipo.value = riconosciuto.tipo;
      selectVestibilita.value = riconosciuto.vestibilita;
      aggiornaMenuModelli(selectModello, riconosciuto.tipo, riconosciuto.modello);
      inputDescrizione.value = riconosciuto.descrizione;
    }

    messaggioDisegno.textContent = `Capo: ${trovaTipo(riconosciuto.tipo).etichetta}. Sto creando il disegno, può volerci fino a un minuto...`;
    mostraDisegno(await chiediDisegno(fotoTesto, testoGemini, chiave));
  } catch (errore) {
    messaggioDisegno.textContent = errore.message;
  }

  comandi.forEach((comando) => { comando.disabled = false; });
  bottoneRifai.classList.remove('nascosto');
};

const leggiFotoAutomatica = (evento) => {
  const file = evento.target.files[0];
  evento.target.value = ''; // così si può scegliere di nuovo la stessa foto
  if (file) {
    ultimaFoto = file;
    riconosciuto = null;
    svuotaAnteprima();
    creaDisegnoAutomatico();
  }
};

/*
  STEPS
  1 - Blocca il ricaricamento della pagina
  2 - Leggi il form e controlla che ci siano tipo, nome e disegno
  3 - Aggiungi il capo e salva
  4 - Se il salvataggio fallisce togli il capo, altrimenti svuota il form
*/
const aggiungiCapo = async (evento) => {
  evento.preventDefault();

  const capo = leggiFormCapo();
  if (capo.tipo === '') {
    messaggioAggiungi.textContent = 'Scegli prima che capo è.';
    selectTipo.focus();
    return;
  }
  if (capo.nome === '') {
    messaggioAggiungi.textContent = 'Scrivi un nome per il capo.';
    return;
  }
  if (capo.disegno === '') {
    messaggioAggiungi.textContent = 'Manca il disegno: crealo al punto 1.';
    return;
  }

  dati.daCopiare = contaDaCopiare() + 1; // prima di aggiungere il capo, altrimenti si conta due volte
  // I tre puntini copiano tutte le proprietà di capo nel nuovo oggetto
  const capiPrima = dati.capi;
  dati.capi = trovaCompletiEvidenti([...dati.capi, { id: crypto.randomUUID(), ...capo, aggiunto: calcolaOggi() }]);
  bottoneSalvaCapo.disabled = true; // così un doppio tocco non salva due volte
  const salvato = await salvaEStampa();
  bottoneSalvaCapo.disabled = false;
  if (!salvato) {
    dati.capi = capiPrima;
    dati.daCopiare = dati.daCopiare - 1;
    stampaArmadio();
    messaggioAggiungi.textContent = 'Non sono riuscito a salvare il capo.';
    return;
  }

  formCapo.reset();
  aggiornaMenuModelli(selectModello, '');
  svuotaAnteprima();
  ultimaFoto = null;
  riconosciuto = null;
  nomeScritto = false;
  bottoneRifai.classList.add('nascosto');
  bottoneCondividi.classList.add('nascosto');
  messaggioDisegno.textContent = '';
  proponiOutfit();
  messaggioAggiungi.textContent = `"${capo.nome}" è nell'armadio.`;
  aggiornaPromemoria();
  proteggiDati();
};

// # Copia di sicurezza

// Le versioni vecchie non avevano questo conteggio: lì nessun capo è mai stato copiato
const contaDaCopiare = () => {
  return typeof dati.daCopiare === 'number' ? dati.daCopiare : dati.capi.length;
};

const aggiornaPromemoria = () => {
  const quanti = contaDaCopiare();
  promemoria.classList.toggle('nascosto', quanti < 10);
  testoPromemoria.textContent = `Hai ${quanti} capi nuovi che esistono solo su questo telefono. Salva una copia, per esempio su Drive o iCloud: se cambi telefono o cancelli i dati, li ritrovi.`;
};

/*
  esportaDati

  STEPS
  1 - Prepara il file con tutto l'armadio
  2 - Su iPhone apri il menu Condividi, da cui si sceglie Salva su File
  3 - Sugli altri scarica il file
  4 - Azzera il promemoria
*/
const esportaDati = async () => {
  if (!archivioPronto || dati.capi.length === 0) {
    messaggioArmadio.textContent = 'Non c\'è ancora niente da copiare.';
    return;
  }

  const nomeFile = `guardaroba-${calcolaOggi()}.json`;
  const file = new File([JSON.stringify(await preparaCopia())], nomeFile, { type: 'application/json' });

  if (verificaIphone() && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (errore) {
      return; // menu chiuso senza salvare: il promemoria resta
    }
  } else {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = nomeFile;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }

  dati.daCopiare = 0;
  await salvaEStampa();
  aggiornaPromemoria();
};

// Più tardi: se ne riparla dopo altri 5 capi
const rimandaCopia = async () => {
  dati.daCopiare = 5;
  await salvaEStampa();
  aggiornaPromemoria();
};

const importaDati = async () => {
  const file = inputImporta.files[0];
  if (!file) {
    return;
  }

  try {
    const datiImportati = JSON.parse(await file.text());
    if (datiImportati && Array.isArray(datiImportati.armadi)) {
      await ripristinaPersone(datiImportati); // una copia con più persone
    } else if (!verificaDati(datiImportati)) {
      messaggioArmadio.textContent = 'Questo file non è una copia valida del guardaroba.';
    } else if (confirm(`La copia sostituirà l'armadio aperto adesso (${trovaPersona().nome}). Continuare?`)) {
      dati = datiImportati;
      dati.daCopiare = 0; // questa copia esiste già
      archivioPronto = true;
      // I disegni della copia vincono su quelli già salvati
      if (!await salvaEStampa(elencaConDisegno(dati).map((capo) => capo.id))) {
        return;
      }
      proponiOutfit();
      aggiornaPromemoria();
      stampaPensati();
    }
  } catch (errore) {
    messaggioArmadio.textContent = 'Questo file non è una copia valida del guardaroba.';
  }
  inputImporta.value = '';
};

// # Gli eventi: cosa succede a ogni clic
bottoniMenu.forEach((bottone) => {
  bottone.addEventListener('click', () => mostraSezione(bottone.dataset.sezione));
});
formOutfit.addEventListener('submit', (evento) => {
  evento.preventDefault();
  proponiOutfit();
});
bottonePrecedente.addEventListener('click', () => spostaOutfit(-1));
bottoneSuccessivo.addEventListener('click', () => spostaOutfit(1));
listaOutfit.addEventListener('scroll', aggiornaFrecce);
bottoneMeteo.addEventListener('click', usaMeteo);
formModifica.addEventListener('submit', salvaModifica);
modificaFile.addEventListener('change', cambiaDisegno);
modificaTipo.addEventListener('change', () => {
  aggiornaMenuModelli(modificaModello, modificaTipo.value, modificaModello.value);
  aggiornaMenuCompleto();
  aggiornaMenuStagione(modificaStagione.value);
});
[modificaTipo, modificaColore, modificaFantasia, modificaModello].forEach((campo) => campo.addEventListener('change', aggiornaNomeModifica));
document.getElementById('chiudi-modifica').addEventListener('click', () => finestraModifica.close());
document.getElementById('abbina-capo').addEventListener('click', () => abbinaCapo(capoInModifica));
document.getElementById('elimina-capo').addEventListener('click', () => eliminaCapo(capoInModifica));
document.getElementById('chiudi-cambio').addEventListener('click', () => finestraCambio.close());
bottoneEsporta.addEventListener('click', esportaDati);
bottoneCopiaOra.addEventListener('click', esportaDati);
bottonePiuTardi.addEventListener('click', rimandaCopia);
inputImporta.addEventListener('change', importaDati);
bottoniMetodo.forEach((bottone) => {
  bottone.addEventListener('click', () => mostraMetodo(bottone.dataset.metodo));
});
inputDisegno.addEventListener('change', () => {
  if (inputDisegno.files[0]) {
    riconosciuto = null;
    mostraDisegno(inputDisegno.files[0]);
  }
});
// Se si cancella il nome, l'app torna a scriverlo da sola
inputNome.addEventListener('input', () => { nomeScritto = inputNome.value.trim() !== ''; });
selectTipo.addEventListener('change', () => aggiornaMenuModelli(selectModello, selectTipo.value, selectModello.value));
[selectTipo, inputColore, selectFantasia, selectModello].forEach((campo) => campo.addEventListener('change', aggiornaNome));
bottoneCopia.addEventListener('click', apriGemini);
inputFotoCondividere.addEventListener('change', preparaCondivisione);
bottoneCondividi.addEventListener('click', condividiFoto);
document.getElementById('form-chiave').addEventListener('submit', gestisciSalvaChiave);
document.getElementById('chiudi-chiave').addEventListener('click', () => finestraChiave.close());
document.querySelectorAll('.collega-chiave').forEach((bottone) => bottone.addEventListener('click', apriChiave));
bottoneTogliChiave.addEventListener('click', gestisciTogliChiave);
inputFotoScatta.addEventListener('change', leggiFotoAutomatica);
inputFotoGalleria.addEventListener('change', leggiFotoAutomatica);
bottoneRifai.addEventListener('click', creaDisegnoAutomatico);
formCapo.addEventListener('submit', aggiungiCapo);

// # Avvio
occasioni.forEach((occasione) => aggiungiOpzione(selectOccasione, occasione.id, occasione.etichetta));
// Il menu parte vuoto, così nessun capo diventa una T-shirt per distrazione
aggiungiOpzione(selectTipo, '', 'Scegli...');
riempiMenuTipi(selectTipo);

// La finestra Modifica ha gli stessi menu del form Aggiungi
riempiMenuTipi(modificaTipo);
modificaFantasia.innerHTML = selectFantasia.innerHTML;
modificaVestibilita.innerHTML = selectVestibilita.innerHTML;
aggiornaMenuModelli(selectModello, '');

/*
  apriArmadio: legge l'armadio della persona scelta e aggiorna tutta la pagina.
  La usano l'avvio e il cambio di persona.
*/
const apriArmadio = async () => {
  dati = await leggiDati();
  archivioPronto = true;
  await collegaEvidenti(); // completi.js
  stampaArmadio();
  proponiOutfit();
  aggiornaPromemoria();
  stampaPensati(); // shopping.js
  await segnaInizio(); // riscopri.js
  stampaPromemoriaOggi(); // calendario.js
};

/*
  avviaApp

  STEPS
  1 - Leggi l'armadio
  2 - Se non si riesce, dillo e non salvare niente: i dati potrebbero esserci ancora
  3 - Mostra la pagina
*/
const avviaApp = async () => {
  aggiornaChiave();
  mostraAvvisoInstallazione();
  try {
    await preparaPersone(); // persone.js
    await apriArmadio();
  } catch (errore) {
    console.warn('Armadio non leggibile.', errore);
    messaggioOggi.textContent = 'Non riesco ad aprire l\'armadio. Chiudi e riapri l\'app. Se usi la navigazione in incognito, esci: lì non si può salvare.';
    messaggioArmadio.textContent = messaggioOggi.textContent;
  }
  riceviDisegnoCondiviso();
};
// Parte quando tutti i file sono stati letti: usa anche funzioni di riconosci.js e shopping.js
window.addEventListener('DOMContentLoaded', avviaApp);
