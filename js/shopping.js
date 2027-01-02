// Shopping: "Lo compro?". Dice con quanti capi dell'armadio si abbina qualcosa visto in negozio.

/*
  STEPS
  1 - Foto: la si riconosce con Google, oppure si compilano i campi a mano
  2 - Il capo entra in una copia dell'armadio, non in quello vero
  3 - Lo stylist cerca gli outfit per ogni occasione e stagione
  4 - Si mostrano il parere e gli outfit, poi si decide: comprato, ci penso, lascia stare
*/

const messaggioProva = document.getElementById('messaggio-prova');
const schedaProva = document.getElementById('scheda-prova');
const fotoProva = document.getElementById('foto-prova');
const descrizioneProva = document.getElementById('descrizione-prova');
const dettagliProva = document.getElementById('dettagli-prova');
const riassuntoProva = document.getElementById('riassunto-prova');
const provaTipo = document.getElementById('prova-tipo');
const provaModello = document.getElementById('prova-modello');
const provaColore = document.getElementById('prova-colore');
const provaFantasia = document.getElementById('prova-fantasia');
const provaVestibilita = document.getElementById('prova-vestibilita');
const rispostaProva = document.getElementById('risposta-prova');
const riquadroPensati = document.getElementById('pensati');

let capoInProva = null; // il capo fotografato
const idProva = 'in-prova';

// # Gli abbinamenti

// Con cosa si combina ogni categoria: serve per dire "con 5 delle tue 7 maglie"
const compagni = {
  sopra: ['pantalone', 'scarpe'],
  pantalone: ['sopra', 'scarpe'],
  vestito: ['scarpe', 'giacca'],
  giacca: ['sopra', 'pantalone'],
  scarpe: ['sopra', 'pantalone'],
  borsa: ['sopra', 'pantalone', 'scarpe'],
  accessorio: ['sopra', 'pantalone', 'scarpe']
};
const nomiCompagni = {
  sopra: ['maglia o camicia', 'maglie e camicie'],
  pantalone: ['pantalone o gonna', 'pantaloni e gonne'],
  scarpe: ['paio di scarpe', 'paia di scarpe'],
  giacca: ['giacca', 'giacche']
};

/*
  trovaAbbinamenti

  STEPS
  1 - Copia l'armadio e mettici il capo in prova. Togli i suoi rivali: gli altri pantaloni non servono
  2 - Chiedi la classifica per ogni occasione, con il freddo, il tempo mite e il caldo
  3 - Lo stesso outfit può uscire più volte, e con giacche diverse: tienine uno, il migliore
  4 - Conta quanti capi diversi, per categoria, sono riusciti ad abbinarsi
*/
const trovaAbbinamenti = (capo, temperature = [8, 16, 25]) => {
  const categoria = trovaTipo(capo.tipo).categoria;
  const rivali = categoria === 'vestito' ? ['vestito', 'sopra', 'pantalone'] : [categoria];
  const capi = dati.capi.filter((elemento) => !rivali.includes(trovaTipo(elemento.tipo).categoria));
  const datiProva = { capi: [...capi, capo], voti: dati.voti, storico: [], scartati: [] };

  const migliori = {};
  occasioni.forEach((occasione) => {
    temperature.forEach((temperatura) => {
      const scelte = { occasione: occasione.id, temperatura: temperatura, idCapoFisso: capo.id, oggi: calcolaOggi() };
      creaClassifica(datiProva, scelte).forEach((risultato) => {
        const outfit = risultato.outfit;
        const firma = [outfit.sopra, outfit.pantalone, outfit.scarpe].map((elemento) => (elemento ? elemento.id : '')).join('|');
        if (!migliori[firma] || migliori[firma].punteggio < risultato.punteggio) {
          migliori[firma] = { ...risultato, occasione: occasione };
        }
      });
    });
  });

  const risultati = Object.values(migliori).sort((primo, secondo) => secondo.punteggio - primo.punteggio);
  const conteggi = compagni[categoria].map((compagna) => {
    const possibili = dati.capi.filter((elemento) => trovaTipo(elemento.tipo).categoria === compagna);
    const riusciti = possibili.filter((elemento) => risultati.some((risultato) => elencaTutto(risultato.outfit).some((pezzo) => pezzo.id === elemento.id)));
    return { categoria: compagna, possibili: possibili.length, riusciti: riusciti };
  }).filter((conteggio) => conteggio.possibili > 0);

  return { risultati: risultati, conteggi: conteggi };
};

// Un capo che hai già e che gli somiglia molto: stesso tipo, stesso colore, stessa fantasia
const trovaSimile = (capo) => {
  return dati.capi.find((elemento) => {
    const stessoModello = !elemento.modello || !capo.modello || elemento.modello === capo.modello;
    return elemento.tipo === capo.tipo
      && elemento.fantasia === capo.fantasia
      && capo.fantasia !== 'multicolore'
      && stessoModello
      && trovaNomeColore(elemento.colore) === trovaNomeColore(capo.colore)
      && calcolaContrasto(elemento, capo) < 0.18;
  });
};

// Il parere guarda la parte di armadio con cui si abbina, non solo il numero di outfit
const scriviParere = (abbinamenti) => {
  if (abbinamenti.risultati.length === 0) {
    return 'Non si abbina con niente di tuo';
  }
  let totale = 0;
  abbinamenti.conteggi.forEach((conteggio) => {
    totale = totale + conteggio.riusciti.length / conteggio.possibili;
  });
  const media = totale / abbinamenti.conteggi.length;
  if (media >= 0.6) {
    return 'Sta bene con quasi tutto';
  }
  return media >= 0.3 ? 'Si abbina bene' : 'Si abbina con poco';
};

// # La foto

const scriviRiassunto = () => {
  riassuntoProva.textContent = capoInProva.nome === '' ? 'Dimmi che capo è' : `${capoInProva.nome}. Correggi`;
};

// Legge i campi e, se il tipo c'è, calcola la risposta
const aggiornaProva = () => {
  const tipoCambiato = provaTipo.value !== capoInProva.tipo;
  if (tipoCambiato) {
    aggiornaMenuModelli(provaModello, provaTipo.value, provaModello.value);
  }
  capoInProva = {
    ...capoInProva,
    tipo: provaTipo.value,
    modello: provaModello.value,
    colore: provaColore.value,
    fantasia: provaFantasia.value,
    vestibilita: provaVestibilita.value
  };
  capoInProva.nome = capoInProva.tipo === '' ? '' : creaNome(capoInProva);
  scriviRiassunto();
  stampaRisposta();
};

const mostraProva = (capo) => {
  capoInProva = capo;
  fotoProva.src = capo.disegno;
  descrizioneProva.textContent = capo.descrizione || '';
  provaTipo.value = capo.tipo;
  aggiornaMenuModelli(provaModello, capo.tipo, capo.modello);
  provaColore.value = capo.colore;
  provaFantasia.value = capo.fantasia;
  provaVestibilita.value = capo.vestibilita;
  schedaProva.classList.remove('nascosto');
  scriviRiassunto();
  stampaRisposta();
};

/*
  preparaFotoProva: se lo sfondo è bianco (la foto di un sito) ritaglia il capo
  come un disegno, altrimenti tiene la foto, rimpicciolita.
*/
const preparaFotoProva = async (file) => {
  const fotoPiccola = 'data:image/jpeg;base64,' + await riduciFoto(file, 640);
  const immagine = new Image();
  immagine.src = fotoPiccola;
  await immagine.decode();

  const canvas = document.createElement('canvas');
  canvas.width = immagine.naturalWidth;
  canvas.height = immagine.naturalHeight;
  const contesto = canvas.getContext('2d');
  contesto.drawImage(immagine, 0, 0);
  const angoli = [[2, 2], [canvas.width - 3, 2], [2, canvas.height - 3], [canvas.width - 3, canvas.height - 3]];
  const sfondoBianco = angoli.every(([x, y]) => [...contesto.getImageData(x, y, 1, 1).data].every((valore) => valore > 238));

  const ritagliato = sfondoBianco ? preparaDisegno(immagine) : null;
  return ritagliato
    ? { disegno: ritagliato.disegno, colore: ritagliato.colore, foto: false }
    : { disegno: fotoPiccola, colore: '#808080', foto: true };
};

/*
  leggiFotoProva

  STEPS
  1 - Prepara la foto e mostrala subito
  2 - Con la chiave, chiedi a Google che capo è
  3 - Senza chiave, o se qualcosa va storto, apri i campi da compilare a mano
*/
const leggiFotoProva = async (evento) => {
  const file = evento.target.files[0];
  evento.target.value = '';
  if (!file) {
    return;
  }
  rispostaProva.classList.add('nascosto');
  schedaProva.classList.add('nascosto');
  messaggioProva.textContent = 'Preparo la foto...';

  let capo;
  try {
    const foto = await preparaFotoProva(file);
    capo = { id: idProva, nome: '', tipo: '', modello: '', fantasia: 'tintaUnita', vestibilita: 'regolare', descrizione: '', ...foto };
  } catch (errore) {
    messaggioProva.textContent = 'Non riesco ad aprire questa foto: prova con un JPG o un PNG.';
    return;
  }
  mostraProva(capo);
  dettagliProva.open = true;

  if (leggiChiave() === '') {
    messaggioProva.textContent = 'Tocca il capo nella foto per prendere il colore, poi dimmi che capo è.';
    return;
  }

  messaggioProva.textContent = 'Guardo che capo è...';
  try {
    const risposta = await riconosciCapo(await riduciFoto(file, 1024), leggiChiave());
    if (!capoInProva || capoInProva.disegno !== capo.disegno) {
      return; // intanto è stata scelta un'altra foto
    }
    dettagliProva.open = false;
    messaggioProva.textContent = '';
    mostraProva({
      ...capo,
      ...risposta,
      colore: risposta.colore || capo.colore,
      fantasia: risposta.fantasia || 'tintaUnita',
      nome: risposta.nome || creaNome({ ...capo, ...risposta, colore: risposta.colore || capo.colore })
    });
    rispostaProva.scrollIntoView({ behavior: 'smooth' });
  } catch (errore) {
    messaggioProva.textContent = `${errore.message} Oppure compila tu i campi qui sotto.`;
  }
};

/*
  prendiColore: il colore nel punto toccato

  STEPS
  1 - La foto sullo schermo è più piccola del vero: converti le coordinate
  2 - Fai la media di un quadratino, perché un pixel solo può essere una piega
*/
const prendiColore = (evento) => {
  const riquadro = fotoProva.getBoundingClientRect();
  const canvas = document.createElement('canvas');
  canvas.width = fotoProva.naturalWidth;
  canvas.height = fotoProva.naturalHeight;
  const contesto = canvas.getContext('2d');
  contesto.drawImage(fotoProva, 0, 0);

  const lato = 13;
  const x = Math.round((evento.clientX - riquadro.left) / riquadro.width * canvas.width - lato / 2);
  const y = Math.round((evento.clientY - riquadro.top) / riquadro.height * canvas.height - lato / 2);
  const valori = contesto.getImageData(x, y, lato, lato).data;

  const somma = [0, 0, 0];
  let quanti = 0;
  for (let i = 0; i < valori.length; i = i + 4) {
    if (valori[i + 3] > 200) {
      somma[0] = somma[0] + valori[i];
      somma[1] = somma[1] + valori[i + 1];
      somma[2] = somma[2] + valori[i + 2];
      quanti = quanti + 1;
    }
  }
  if (quanti > 0) {
    provaColore.value = '#' + somma.map((valore) => Math.round(valore / quanti).toString(16).padStart(2, '0')).join('');
    aggiornaProva();
  }
};

// # La risposta

const scriviConteggio = (conteggio) => {
  const [uno, tanti] = nomiCompagni[conteggio.categoria];
  return `${conteggio.riusciti.length} su ${conteggio.possibili} ${conteggio.possibili === 1 ? uno : tanti}`;
};

// Una scheda da scorrere, come nella pagina Oggi ma solo da guardare
const creaSchedaProva = (risultato) => {
  const scheda = document.createElement('article');
  scheda.className = 'outfit';
  const palco = creaPalco(elencaTutto(risultato.outfit), null, risultato.outfit.strato);
  const foglietto = document.createElement('div');
  foglietto.className = 'foglietto';
  const titolo = document.createElement('h2');
  titolo.textContent = creaTitolo(risultato.outfit);
  foglietto.append(titolo);
  const occasione = document.createElement('p');
  occasione.className = 'aiuto-palco';
  occasione.textContent = risultato.occasione.etichetta;
  scheda.append(palco, foglietto, occasione);
  return scheda;
};

/*
  stampaRisposta

  STEPS
  1 - Senza tipo non si può rispondere
  2 - Scrivi parere, conteggi e somiglianze
  3 - Mostra i migliori outfit, diversi tra loro
  4 - Aggiungi i tre bottoni per decidere
*/
const stampaRisposta = () => {
  rispostaProva.innerHTML = '';
  rispostaProva.classList.toggle('nascosto', capoInProva.tipo === '');
  if (capoInProva.tipo === '') {
    return;
  }

  if (trovaTipo(capoInProva.tipo).categoria === 'riposo') {
    const senzaAbbinamenti = creaVuoto('Pigiami e costumi non si abbinano: qui decide solo il tuo gusto.');
    const prendi = creaBottone('L\'ho comprato', () => compraCapo(prendi));
    prendi.className = 'principale largo';
    const scelte = document.createElement('div');
    scelte.className = 'bottoni decidi';
    scelte.append(prendi, creaBottone('Lascia stare', () => chiudiProva('')));
    rispostaProva.append(senzaAbbinamenti, scelte);
    return;
  }

  const abbinamenti = trovaAbbinamenti(capoInProva);
  const quanti = abbinamenti.risultati.length;
  const parere = document.createElement('div');
  parere.className = 'pagina parere';
  const titolo = document.createElement('h2');
  titolo.textContent = scriviParere(abbinamenti);
  const numero = document.createElement('p');
  numero.className = 'numero-outfit';
  numero.textContent = quanti === 1 ? '1 outfit' : `${quanti} outfit`;
  parere.append(titolo, numero);

  if (abbinamenti.conteggi.length > 0) {
    const con = document.createElement('p');
    con.textContent = `Si abbina con ${abbinamenti.conteggi.map(scriviConteggio).join(' e ')}.`;
    parere.append(con);
  }
  const simile = trovaSimile(capoInProva);
  if (simile) {
    const avviso = document.createElement('p');
    avviso.className = 'avviso';
    avviso.textContent = `Attenzione: hai già ${simile.nome}, che gli somiglia molto.`;
    parere.append(avviso);
  }
  rispostaProva.append(parere);

  if (quanti > 0) {
    const fila = document.createElement('div');
    fila.className = 'fila-outfit';
    fila.tabIndex = 0;
    fila.setAttribute('aria-label', 'Outfit con il capo in prova');
    scegliOutfit(abbinamenti.risultati, 8).forEach((risultato) => fila.append(creaSchedaProva(risultato)));
    const aiuto = document.createElement('p');
    aiuto.className = 'aiuto-palco';
    aiuto.textContent = fila.children.length > 1 ? `Scorri: ecco i ${fila.children.length} più belli` : 'Ecco come lo metterei';
    rispostaProva.append(aiuto, fila);
  }

  const bottoni = document.createElement('div');
  bottoni.className = 'bottoni decidi';
  const comprato = creaBottone('L\'ho comprato', () => compraCapo(comprato));
  comprato.className = 'principale largo';
  bottoni.append(comprato, creaBottone('Ci penso', () => pensaci(quanti)), creaBottone('Lascia stare', () => chiudiProva('')));
  rispostaProva.append(bottoni);
};

// # La decisione

const chiudiProva = (messaggio) => {
  capoInProva = null;
  schedaProva.classList.add('nascosto');
  rispostaProva.classList.add('nascosto');
  messaggioProva.textContent = messaggio;
  window.scrollTo({ top: 0 });
};

// Entra nell'armadio con la foto. Il disegno si può fare dopo, da Modifica
const compraCapo = async (bottone) => {
  bottone.disabled = true;
  const { foto, idPensato, quanti, ...capo } = capoInProva;
  const capiPrima = dati.capi;
  const pensatiPrima = dati.pensati;
  const daCopiarePrima = contaDaCopiare();
  dati.capi = [...dati.capi, { ...capo, id: crypto.randomUUID(), aggiunto: calcolaOggi() }];
  dati.pensati = (dati.pensati || []).filter((pensato) => pensato.idPensato !== idPensato);
  dati.daCopiare = daCopiarePrima + 1;
  if (!await salvaEStampa()) {
    dati.capi = capiPrima;
    dati.pensati = pensatiPrima;
    dati.daCopiare = daCopiarePrima;
    stampaArmadio();
    bottone.disabled = false;
    messaggioProva.textContent = 'Non sono riuscito a salvare.';
    return;
  }
  proponiOutfit();
  aggiornaPromemoria();
  stampaPensati();
  const consiglio = foto ? ' Ora c\'è la foto: il disegno lo metti quando vuoi, aprendolo dall\'Armadio.' : '';
  chiudiProva(`"${capo.nome}" è nell'armadio.${consiglio}`);
};

const pensaci = async (quanti) => {
  const pensato = { ...capoInProva, idPensato: capoInProva.idPensato || crypto.randomUUID(), quanti: quanti };
  const prima = dati.pensati || [];
  dati.pensati = [...prima.filter((elemento) => elemento.idPensato !== pensato.idPensato), pensato];
  if (!await salvaEStampa()) {
    dati.pensati = prima;
    messaggioProva.textContent = 'Non sono riuscito a salvare.';
    return;
  }
  stampaPensati();
  chiudiProva('Messo tra quelli a cui pensi.');
};

// I capi in attesa, dal più abbinabile al meno
const stampaPensati = () => {
  riquadroPensati.innerHTML = '';
  const pensati = [...(dati.pensati || [])].sort((primo, secondo) => secondo.quanti - primo.quanti);
  if (pensati.length === 0) {
    return;
  }
  const titolo = document.createElement('h3');
  titolo.textContent = 'Ci sto pensando';
  const griglia = document.createElement('div');
  griglia.className = 'griglia-scelte';
  pensati.forEach((pensato) => {
    const posto = document.createElement('div');
    const scelta = creaBottone('', () => {
      messaggioProva.textContent = '';
      dettagliProva.open = false;
      mostraProva(pensato);
      schedaProva.scrollIntoView({ behavior: 'smooth' });
    });
    scelta.className = 'scelta';
    const immagine = creaImmagine(pensato);
    immagine.alt = '';
    const nome = document.createElement('span');
    nome.textContent = `${pensato.nome}: ${pensato.quanti} outfit`;
    scelta.append(immagine, nome);
    const togli = creaBottone('Togli', async () => {
      dati.pensati = dati.pensati.filter((elemento) => elemento.idPensato !== pensato.idPensato);
      await salvaEStampa();
      stampaPensati();
    });
    togli.className = 'bottone-testo';
    togli.setAttribute('aria-label', `Togli ${pensato.nome}`);
    posto.append(scelta, togli);
    griglia.append(posto);
  });
  riquadroPensati.append(titolo, griglia);
};

// # Avvio della pagina
aggiungiOpzione(provaTipo, '', 'Scegli...');
riempiMenuTipi(provaTipo);
provaFantasia.innerHTML = selectFantasia.innerHTML;
provaVestibilita.innerHTML = selectVestibilita.innerHTML;
aggiornaMenuModelli(provaModello, '');

[provaTipo, provaModello, provaColore, provaFantasia, provaVestibilita].forEach((campo) => campo.addEventListener('change', aggiornaProva));
document.getElementById('prova-scatta').addEventListener('change', leggiFotoProva);
document.getElementById('prova-galleria').addEventListener('change', leggiFotoProva);
fotoProva.addEventListener('click', prendiColore);
