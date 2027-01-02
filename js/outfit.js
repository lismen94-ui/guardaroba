// Outfit: preferiti, "Crea tu" e la finestra che mostra un outfit da vicino.

const menuIdee = document.querySelectorAll('#menu-idee .filtro');
const messaggioIdee = document.getElementById('messaggio-idee');
const contenutoIdee = document.getElementById('contenuto-idee');
const finestraOutfit = document.getElementById('finestra-outfit');
const titoloOutfit = document.getElementById('titolo-outfit');
const dentroOutfit = document.getElementById('dentro-outfit');

let ideaAttuale = 'preferiti';

// # Salvare un outfit: bastano gli id dei capi, così i disegni non si duplicano

const postiOutfit = ['sopra', 'strato', 'pantalone', 'scarpe', 'giacca', 'borsa', 'accessorio', 'accessorio2'];

const comprimiOutfit = (outfit) => {
  const posti = {};
  postiOutfit.forEach((posto) => {
    posti[posto] = outfit[posto] ? outfit[posto].id : null;
  });
  return posti;
};

// Da id a capi. Restituisce null se manca un pezzo senza cui l'outfit non sta in piedi
const ricostruisciOutfit = (posti) => {
  const outfit = {};
  postiOutfit.forEach((posto) => {
    outfit[posto] = dati.capi.find((capo) => capo.id === posti[posto]) || null;
  });
  const conVestito = outfit.sopra && trovaTipo(outfit.sopra.tipo).categoria === 'vestito';
  return outfit.sopra && outfit.scarpe && (outfit.pantalone || conVestito) ? outfit : null;
};

// I giorni salvati dalle versioni vecchie hanno solo l'elenco dei capi
const leggiGiorno = (giorno) => {
  if (giorno.posti) {
    return ricostruisciOutfit(giorno.posti);
  }
  const posti = {};
  giorno.idCapi.forEach((id) => {
    const capo = dati.capi.find((elemento) => elemento.id === id);
    if (capo) {
      const categoria = trovaPosto(trovaTipo(capo.tipo).categoria);
      posti[posti[categoria] ? 'strato' : categoria] = id;
    }
  });
  return ricostruisciOutfit(posti);
};

// # Preferiti

const elencaPreferiti = () => dati.preferiti || [];

const trovaPreferito = (outfit) => {
  const firma = creaFirma(outfit);
  return elencaPreferiti().find((preferito) => {
    const salvato = ricostruisciOutfit(preferito.posti);
    return salvato && creaFirma(salvato) === firma;
  });
};

const aggiungiPreferito = (outfit) => {
  if (!trovaPreferito(outfit)) {
    dati.preferiti = [{ id: crypto.randomUUID(), posti: comprimiOutfit(outfit) }, ...elencaPreferiti()];
  }
};

const togliPreferito = (outfit) => {
  const preferito = trovaPreferito(outfit);
  dati.preferiti = elencaPreferiti().filter((elemento) => elemento !== preferito);
};

// Una scheda piccola da toccare
const creaMiniOutfit = (outfit, sotto, azione) => {
  const scheda = creaBottone('', azione);
  scheda.className = 'mini-outfit';
  const nome = document.createElement('span');
  nome.textContent = sotto;
  scheda.append(creaPalco(elencaTutto(outfit), null, outfit.strato), nome);
  return scheda;
};

/*
  apriOutfit: mostra un outfit grande con i suoi bottoni

  STEPS
  1 - Disegna il palco e scrivi il titolo
  2 - Aggiungi i bottoni sempre utili: lo metto, calendario, cuore, modifica
  3 - Aggiungi quelli ricevuti, per esempio "Togli dal calendario"
*/
const apriOutfit = (outfit, bottoniInPiu = []) => {
  titoloOutfit.textContent = creaTitolo(outfit);
  dentroOutfit.innerHTML = '';
  const messaggio = document.createElement('p');
  messaggio.className = 'messaggio';
  messaggio.setAttribute('role', 'status');

  const indossa = creaBottone('Lo metto oggi', async () => {
    messaggio.textContent = await indossaOutfit(outfit) ? 'Segnato per oggi.' : 'Non sono riuscito a salvare.';
    stampaPromemoriaOggi();
  });
  indossa.className = 'principale largo';

  const preferito = creaBottone('', async () => {
    if (trovaPreferito(outfit)) {
      togliPreferito(outfit);
    } else {
      aggiungiPreferito(outfit);
    }
    messaggio.textContent = await salvaEStampa() ? '' : 'Non sono riuscito a salvare.';
    scriviPreferito();
    mostraIdea(ideaAttuale);
  });
  const scriviPreferito = () => {
    preferito.textContent = trovaPreferito(outfit) ? 'Togli dai preferiti' : 'Salva nei preferiti';
  };
  scriviPreferito();

  // La data compare solo quando serve
  const data = document.createElement('input');
  data.type = 'date';
  data.min = calcolaOggi();
  data.setAttribute('aria-label', 'Per quale giorno?');
  data.className = 'nascosto';
  data.addEventListener('change', async () => {
    if (data.value >= calcolaOggi()) {
      messaggio.textContent = await pianificaOutfit(data.value, outfit) ? `In calendario per ${scriviData(data.value)}.` : 'Non sono riuscito a salvare.';
    }
  });
  const calendario = creaBottone('Mettilo in calendario', () => {
    data.classList.remove('nascosto');
    data.focus();
  });

  const modifica = creaBottone('Modificalo', () => {
    finestraOutfit.close();
    outfitInCreazione = outfit;
    mostraSezione('idee');
    mostraIdea('crea');
  });

  const bottoni = document.createElement('div');
  bottoni.className = 'bottoni decidi';
  bottoni.append(indossa, calendario, data, preferito, modifica, ...bottoniInPiu);
  dentroOutfit.append(creaPalco(elencaTutto(outfit), null, outfit.strato), messaggio, bottoni);
  if (!finestraOutfit.open) {
    finestraOutfit.showModal();
  }
};

const creaVuoto = (testo) => {
  const vuoto = document.createElement('p');
  vuoto.className = 'pagina';
  vuoto.textContent = testo;
  return vuoto;
};

const stampaPreferiti = () => {
  const griglia = document.createElement('div');
  griglia.className = 'griglia-outfit';
  elencaPreferiti().forEach((preferito) => {
    const outfit = ricostruisciOutfit(preferito.posti);
    if (outfit) {
      griglia.append(creaMiniOutfit(outfit, creaTitolo(outfit), () => apriOutfit(outfit)));
    }
  });
  contenutoIdee.append(griglia.children.length > 0
    ? griglia
    : creaVuoto('Qui trovi gli outfit che ti piacciono. In Oggi tocca il cuore, oppure componine uno tu in Crea.'));
};

// # Crea tu l'outfit

let outfitInCreazione = null;

/*
  trovaProblema: perché un outfit non convince. Vuoto = va bene.
  Usa le stesse regole dello stylist, una per volta, per poter dire quale non torna.
*/
const trovaProblema = (outfit) => {
  const sotto = trovaSotto(outfit);
  const confronto = elencaDaConfrontare(outfit);
  if (confronto.filter((capo) => capo.fantasia !== 'tintaUnita').length > 1 && !trovaCompagnoCompleto(outfit)) {
    return 'Ci sono due fantasie insieme: lasciane una sola.';
  }
  const ammessi = outfit.pantalone ? sopraAdatti[outfit.pantalone.tipo] : null;
  if (ammessi && !ammessi.includes(outfit.sopra.tipo) && trovaCompagnoCompleto(outfit) !== outfit.sopra) {
    return `${outfit.sopra.nome} con ${outfit.pantalone.nome} non va: sono di due stili diversi.`;
  }
  // Di chi è la colpa? Sotto una felpa certe scarpe non vanno, qualunque sia il pantalone
  const scarpeSportive = scarpeConSportivi[outfit.sopra.tipo];
  if (scarpeSportive && !scarpeSportive.includes(outfit.scarpe.tipo)) {
    return `Con ${outfit.sopra.nome} ci vogliono scarpe sportive.`;
  }
  if (!verificaScarpe(outfit)) {
    return `${outfit.scarpe.nome} con ${sotto.nome} non mi convince: proverei altre scarpe.`;
  }
  if (!verificaAccesi(confronto) && !trovaCompagnoCompleto(outfit)) {
    return 'Troppi colori forti insieme: metti qualcosa di neutro.';
  }
  if (!verificaModello(outfit)) {
    return `Con il taglio di ${sotto.nome} serve qualcosa di più asciutto sopra, o altre scarpe.`;
  }
  if (outfit.strato && valutaStrato(outfit.strato, outfit.sopra, 10) === null) {
    return `${outfit.strato.nome} sotto ${outfit.sopra.nome} non si vede bene, o fa le pieghe.`;
  }
  // 15 gradi: qui guardiamo lo stile, non la stagione. I sandali vogliono più caldo
  const gradi = outfit.scarpe.tipo === 'sandali' || sotto.tipo === 'pantaloncini' ? 20 : 15;
  return verificaOutfit(outfit, gradi) ? '' : 'C\'è un pezzo troppo elegante, o troppo sportivo, per gli altri.';
};

/*
  creaRigaScelta: una fila di capi che si scorre. Quello al centro è scelto.

  STEPS
  1 - Un posto per ogni capo, e "Niente" se il pezzo è facoltativo
  2 - Mentre si scorre, trova il capo più vicino al centro
  3 - Se è cambiato, avvisa chi ha creato la riga
*/
const creaRigaScelta = (etichetta, capi, scelto, facoltativo, allaScelta) => {
  const riga = document.createElement('div');
  riga.className = 'riga-scelta';
  const titolo = document.createElement('h3');
  titolo.textContent = etichetta;
  const fila = document.createElement('div');
  fila.className = 'fila-scelta';
  const opzioni = facoltativo ? [null, ...capi] : capi;
  let attuale = scelto;

  opzioni.forEach((capo) => {
    const posto = creaBottone(capo ? '' : 'Niente', () => portaDavanti(fila, posto, 'smooth'));
    posto.className = 'posto-scelta';
    if (capo) {
      const immagine = creaImmagine(capo);
      posto.append(immagine);
    }
    fila.append(posto);
  });

  const segnaCentro = (avvisa) => {
    if (fila.clientWidth === 0) {
      return;
    }
    const distanze = [...fila.children].map((posto) => Math.abs(calcolaDistanza(fila, posto)));
    const indice = distanze.indexOf(Math.min(...distanze));
    [...fila.children].forEach((posto, numero) => posto.classList.toggle('scelto', numero === indice));
    if (avvisa && opzioni[indice] !== attuale) {
      attuale = opzioni[indice];
      allaScelta(attuale);
    }
  };
  let inAttesa = false;
  fila.addEventListener('scroll', () => {
    if (!inAttesa) {
      inAttesa = true;
      requestAnimationFrame(() => {
        inAttesa = false;
        segnaCentro(true);
      });
    }
  });

  riga.append(titolo, fila);
  riga.posiziona = () => {
    portaDavanti(fila, fila.children[Math.max(0, opzioni.indexOf(attuale))], 'instant');
    segnaCentro(false);
  };
  return riga;
};

/*
  stampaCrea

  STEPS
  1 - Parti dall'outfit ricevuto, oppure dal migliore di oggi
  2 - In alto il palco e il parere, che restano fermi
  3 - Sotto una riga per ogni pezzo: scorrendola il palco cambia
  4 - Con un vestito la riga dei pantaloni sparisce, e lo strato c'è solo sotto i maglioni
*/
const stampaCrea = () => {
  if (trovaMancanti().length > 0) {
    contenutoIdee.append(creaVuoto('Per creare un outfit servono almeno una maglia, un pantalone e un paio di scarpe.'));
    return;
  }
  const trovaCategorie = (...elenco) => ordinaCapi(dati.capi.filter((capo) => elenco.includes(trovaTipo(capo.tipo).categoria)));
  const sopra = trovaCategorie('sopra', 'vestito');
  const pantaloni = trovaCategorie('pantalone');
  const scarpe = trovaCategorie('scarpe');
  const verificaVestito = (capo) => trovaTipo(capo.tipo).categoria === 'vestito';

  const migliore = scelteAttuali ? creaClassifica(dati, { ...scelteAttuali, idCapoFisso: '' })[0] : null;
  const partenza = outfitInCreazione || (migliore ? migliore.outfit : { sopra: sopra[0], scarpe: scarpe[0] });
  outfitInCreazione = null;
  let pantaloneScelto = partenza.pantalone || pantaloni[0] || null;
  let stratoScelto = partenza.strato || null;
  const outfit = { strato: null, giacca: null, borsa: null, accessorio: null, accessorio2: null, ...partenza };

  const vetrina = document.createElement('div');
  vetrina.className = 'pagina vetrina';
  const palco = document.createElement('div');
  const parere = document.createElement('p');
  parere.setAttribute('role', 'status');
  const salva = creaBottone('Salva', async () => {
    aggiungiPreferito(outfit);
    messaggioIdee.textContent = await votaOutfit(outfit, 1) ? 'Salvato nei preferiti.' : 'Non sono riuscito a salvare.';
    aggiorna();
  });
  salva.className = 'principale';
  const altro = creaBottone('Usalo', () => apriOutfit({ ...outfit }));
  const bottoni = document.createElement('div');
  bottoni.className = 'bottoni';
  bottoni.append(salva, altro);
  const lato = document.createElement('div');
  lato.append(parere, bottoni);
  vetrina.append(palco, lato);

  const righe = {};
  const scelti = { giacca: outfit.giacca, borsa: outfit.borsa, accessorio: outfit.accessorio, accessorio2: outfit.accessorio2 };
  const aggiorna = () => {
    Object.assign(outfit, scelti);
    if (outfit.accessorio2 === outfit.accessorio) {
      outfit.accessorio2 = null; // lo stesso accessorio non si mette due volte
    }
    const conVestito = verificaVestito(outfit.sopra);
    outfit.pantalone = conVestito ? null : pantaloneScelto;
    const ammetteStrato = Boolean(stratiAdatti[outfit.sopra.tipo]);
    outfit.strato = ammetteStrato && stratoScelto !== outfit.sopra ? stratoScelto : null;
    const cambiaVista = (riga, visibile) => {
      if (riga && riga.classList.contains('nascosto') === visibile) {
        riga.classList.toggle('nascosto', !visibile);
        if (visibile) {
          riga.posiziona();
        }
      }
    };
    cambiaVista(righe.pantalone, !conVestito);
    cambiaVista(righe.strato, ammetteStrato);

    palco.replaceChildren(creaPalco(elencaTutto(outfit), null, outfit.strato));
    if (!conVestito && !outfit.pantalone) {
      parere.textContent = 'Manca un pantalone o una gonna.';
      salva.disabled = true;
      altro.disabled = true;
      return;
    }
    const problema = trovaProblema(outfit);
    const voto = valutaOutfit(outfit, { occasione: 'tempoLibero', temperatura: 15, oggi: calcolaOggi() }, { voti: {}, storico: [] });
    parere.textContent = problema === '' ? `Mi piace! ${voto.motivi[0] || ''}` : problema;
    parere.classList.toggle('va-bene', problema === '');
    salva.disabled = Boolean(trovaPreferito(outfit));
    salva.textContent = salva.disabled ? 'Salvato' : 'Salva';
    altro.disabled = false;
  };

  righe.sopra = creaRigaScelta('Sopra', sopra, outfit.sopra, false, (capo) => { outfit.sopra = capo; aggiorna(); });
  const sottoMaglione = sopra.filter((capo) => ['camicia', 'tshirt', 'top', 'dolcevita'].includes(capo.tipo));
  if (sottoMaglione.length > 0) {
    righe.strato = creaRigaScelta('Sotto il maglione', sottoMaglione, stratoScelto, true, (capo) => { stratoScelto = capo; aggiorna(); });
  }
  if (pantaloni.length > 0) {
    righe.pantalone = creaRigaScelta('Pantalone o gonna', pantaloni, pantaloneScelto, false, (capo) => { pantaloneScelto = capo; aggiorna(); });
  }
  righe.scarpe = creaRigaScelta('Scarpe', scarpe, outfit.scarpe, false, (capo) => { outfit.scarpe = capo; aggiorna(); });
  [['giacca', 'Giacca'], ['borsa', 'Borsa'], ['accessorio', 'Accessorio'], ['accessorio2', 'Altro accessorio']].forEach(([posto, etichetta]) => {
    const capi = trovaCategorie(posto === 'accessorio2' ? 'accessorio' : posto);
    if (capi.length > (posto === 'accessorio2' ? 1 : 0)) {
      righe[posto] = creaRigaScelta(etichetta, capi, outfit[posto], true, (capo) => { scelti[posto] = capo; aggiorna(); });
    }
  });

  contenutoIdee.append(vetrina, ...Object.values(righe));
  Object.values(righe).forEach((riga) => riga.posiziona());
  aggiorna();
};

// # Il menu della pagina

const mostraIdea = (idea) => {
  ideaAttuale = idea;
  menuIdee.forEach((bottone) => {
    bottone.classList.toggle('attivo', bottone.dataset.idea === idea);
    bottone.setAttribute('aria-pressed', bottone.dataset.idea === idea);
  });
  messaggioIdee.textContent = '';
  contenutoIdee.innerHTML = '';
  const pagine = {
    preferiti: stampaPreferiti,
    crea: stampaCrea,
    calendario: stampaCalendario,
    riscopri: stampaRiscopri,
    valigia: stampaValigia
  };
  pagine[idea]();
};

menuIdee.forEach((bottone) => bottone.addEventListener('click', () => mostraIdea(bottone.dataset.idea)));
document.getElementById('chiudi-outfit').addEventListener('click', () => finestraOutfit.close());
