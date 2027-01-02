// Calendario: cosa hai messo nei giorni passati e cosa vuoi mettere nei prossimi.
// I giorni passati stanno in dati.storico, quelli futuri in dati.piani: { '2027-01-05': posti }

const promemoriaOggi = document.getElementById('promemoria-oggi');
let meseMostrato = null; // il primo giorno del mese che si sta guardando

// Da '2027-01-05' a "martedì 5 gennaio". Mezzogiorno evita scherzi con il fuso orario
const scriviData = (data) => new Date(`${data}T12:00`).toLocaleDateString('it', { weekday: 'long', day: 'numeric', month: 'long' });

const pianificaOutfit = async (data, outfit) => {
  dati.piani = { ...(dati.piani || {}), [data]: comprimiOutfit(outfit) };
  const salvato = await salvaEStampa();
  stampaPromemoriaOggi();
  return salvato;
};

const togliPiano = async (data) => {
  const { [data]: tolto, ...altri } = dati.piani || {};
  dati.piani = altri;
  await salvaEStampa();
  stampaPromemoriaOggi();
};

// Cosa c'è in un giorno: prima quello che è stato messo davvero, poi il programma
const trovaGiorno = (data) => {
  const messo = dati.storico.find((giorno) => giorno.data === data);
  if (messo) {
    const outfit = leggiGiorno(messo);
    return outfit ? { outfit: outfit, messo: true } : null;
  }
  const piano = (dati.piani || {})[data];
  const outfit = piano && data >= calcolaOggi() ? ricostruisciOutfit(piano) : null;
  return outfit ? { outfit: outfit, messo: false } : null;
};

/*
  apriGiorno

  STEPS
  1 - Se c'è un outfit, mostralo
  2 - Se il giorno è passato e vuoto, non c'è niente da fare
  3 - Altrimenti fai scegliere: i preferiti e qualche proposta dello stylist
*/
const apriGiorno = (data) => {
  const giorno = trovaGiorno(data);
  if (giorno) {
    const togli = creaBottone('Togli dal calendario', async () => {
      if (giorno.messo) {
        dati.storico = dati.storico.filter((elemento) => elemento.data !== data);
        await salvaEStampa();
      } else {
        await togliPiano(data);
      }
      finestraOutfit.close();
      mostraIdea('calendario');
    });
    apriOutfit(giorno.outfit, [togli]);
    titoloOutfit.textContent = scriviData(data);
    return;
  }
  if (data < calcolaOggi()) {
    messaggioIdee.textContent = `${scriviData(data)}: non hai segnato niente.`;
    return;
  }

  titoloOutfit.textContent = scriviData(data);
  dentroOutfit.innerHTML = '';
  const scegli = async (outfit) => {
    const salvato = await pianificaOutfit(data, outfit);
    finestraOutfit.close();
    mostraIdea('calendario');
    messaggioIdee.textContent = salvato ? '' : 'Non sono riuscito a salvare.';
  };
  const aggiungiGruppo = (titolo, outfit) => {
    if (outfit.length === 0) {
      return;
    }
    const intestazione = document.createElement('h3');
    intestazione.textContent = titolo;
    const griglia = document.createElement('div');
    griglia.className = 'griglia-outfit';
    outfit.forEach((elemento) => griglia.append(creaMiniOutfit(elemento, creaTitolo(elemento), () => scegli(elemento))));
    dentroOutfit.append(intestazione, griglia);
  };

  aggiungiGruppo('Dai preferiti', elencaPreferiti().map((preferito) => ricostruisciOutfit(preferito.posti)).filter((outfit) => outfit));
  occasioni.forEach((occasione) => {
    const classifica = creaClassifica(dati, { occasione: occasione.id, temperatura: Number(inputTemperatura.value), idCapoFisso: '', oggi: data });
    if (classifica.length > 0) {
      const scelti = scegliOutfit(classifica, 2).map((risultato) => completaOutfit(risultato.outfit, Number(inputTemperatura.value), dati));
      aggiungiGruppo(occasione.etichetta, scelti);
    }
  });
  if (dentroOutfit.children.length === 0) {
    dentroOutfit.append(creaVuoto('Non ho ancora outfit da proporti: aggiungi qualche capo.'));
  }
  finestraOutfit.showModal();
};

/*
  stampaCalendario

  STEPS
  1 - Scrivi il mese con le frecce per spostarsi
  2 - Lascia vuote le caselle prima del giorno 1: la settimana parte da lunedì
  3 - Una casella per ogni giorno, con la parte sopra dell'outfit se c'è
*/
const stampaCalendario = () => {
  if (!meseMostrato) {
    const oggi = new Date();
    meseMostrato = new Date(oggi.getFullYear(), oggi.getMonth(), 1);
  }
  const anno = meseMostrato.getFullYear();
  const mese = meseMostrato.getMonth();
  const sposta = (passo) => {
    meseMostrato = new Date(anno, mese + passo, 1);
    mostraIdea('calendario');
  };

  const pagina = document.createElement('div');
  pagina.className = 'pagina';
  const testa = document.createElement('div');
  testa.className = 'testa-mese';
  const titolo = document.createElement('h2');
  titolo.textContent = meseMostrato.toLocaleDateString('it', { month: 'long', year: 'numeric' });
  const prima = creaBottone('‹', () => sposta(-1));
  prima.setAttribute('aria-label', 'Mese prima');
  const dopo = creaBottone('›', () => sposta(1));
  dopo.setAttribute('aria-label', 'Mese dopo');
  testa.append(prima, titolo, dopo);

  const griglia = document.createElement('div');
  griglia.className = 'griglia-mese';
  ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'].forEach((nome) => {
    const intestazione = document.createElement('span');
    intestazione.textContent = nome;
    griglia.append(intestazione);
  });
  const vuoti = (meseMostrato.getDay() + 6) % 7; // getDay conta da domenica
  for (let i = 0; i < vuoti; i = i + 1) {
    griglia.append(document.createElement('span'));
  }
  const quantiGiorni = new Date(anno, mese + 1, 0).getDate();
  for (let numero = 1; numero <= quantiGiorni; numero = numero + 1) {
    const data = new Date(anno, mese, numero).toLocaleDateString('sv');
    const giorno = trovaGiorno(data);
    const casella = creaBottone('', () => apriGiorno(data));
    casella.className = 'casella';
    casella.classList.toggle('oggi', data === calcolaOggi());
    casella.classList.toggle('messo', Boolean(giorno) && giorno.messo);
    casella.setAttribute('aria-label', giorno ? `${scriviData(data)}: ${creaTitolo(giorno.outfit)}` : scriviData(data));
    const testo = document.createElement('span');
    testo.textContent = numero;
    casella.append(testo);
    if (giorno) {
      const immagine = creaImmagine(giorno.outfit.sopra);
      immagine.alt = '';
      casella.append(immagine);
    }
    griglia.append(casella);
  }
  const aiuto = document.createElement('p');
  aiuto.className = 'aiuto';
  aiuto.textContent = 'Tocca un giorno per scegliere cosa mettere. Quelli colorati li hai già indossati.';
  pagina.append(testa, griglia, aiuto);
  contenutoIdee.append(pagina);
};

// In Oggi: l'outfit programmato, oppure un capo da riscoprire
const stampaPromemoriaOggi = () => {
  promemoriaOggi.innerHTML = '';
  const oggi = calcolaOggi();
  const giorno = trovaGiorno(oggi);
  if (giorno && !giorno.messo) {
    const avviso = document.createElement('div');
    avviso.className = 'avviso';
    const testo = document.createElement('p');
    testo.textContent = `Per oggi avevi scelto: ${creaTitolo(giorno.outfit)}.`;
    avviso.append(testo, creaBottone('Guardalo', () => apriOutfit(giorno.outfit)));
    promemoriaOggi.append(avviso);
    return;
  }
  const dimenticato = trovaDimenticati()[0];
  if (!giorno && dimenticato) {
    const avviso = document.createElement('div');
    avviso.className = 'avviso';
    const testo = document.createElement('p');
    testo.textContent = `${dimenticato.capo.nome} non esce dall'armadio da ${dimenticato.giorni} giorni.`;
    avviso.append(testo, creaBottone('Abbinalo', () => abbinaCapo(dimenticato.capo)));
    promemoriaOggi.append(avviso);
  }
};
