// Riscopri: i capi che non metti da tanto. E "Cosa mi manca?", i capi che ti aprirebbero più outfit.

const elencoManca = document.getElementById('elenco-manca');
const bottoneManca = document.getElementById('bottone-manca');

// # Capi dimenticati

const giorniDimenticato = 30;

const contaGiorni = (da) => Math.round((new Date(`${calcolaOggi()}T12:00`) - new Date(`${da}T12:00`)) / 86400000);

// Da quando si usa l'app: un capo non può essere "dimenticato" da prima
const segnaInizio = async () => {
  if (!dati.inizio && dati.capi.length > 0) {
    const giorni = dati.storico.map((giorno) => giorno.data).sort();
    dati.inizio = giorni[0] || calcolaOggi();
    await salvaDati(dati);
  }
};

/*
  contaUso: per ogni capo, quante volte è stato messo e da quanti giorni non esce
*/
const contaUso = () => {
  // Pigiami e costumi non si segnano: non avrebbe senso dire che li metti poco
  return dati.capi.filter((capo) => trovaTipo(capo.tipo).categoria !== 'riposo').map((capo) => {
    const volte = dati.storico.filter((giorno) => giorno.idCapi.includes(capo.id)).map((giorno) => giorno.data).sort();
    const ultima = volte[volte.length - 1] || capo.aggiunto || dati.inizio || calcolaOggi();
    return { capo: capo, volte: volte.length, giorni: Math.max(0, contaGiorni(ultima)) };
  });
};

// Solo capi che con la temperatura di adesso si possono mettere: niente sandali a gennaio
const trovaDimenticati = () => {
  return contaUso()
    .filter((uso) => uso.giorni >= giorniDimenticato)
    .sort((primo, secondo) => secondo.giorni - primo.giorni)
    .filter((uso) => occasioni.some((occasione) => {
      const scelte = { occasione: occasione.id, temperatura: Number(inputTemperatura.value), idCapoFisso: uso.capo.id, oggi: calcolaOggi() };
      return creaClassifica(dati, scelte).length > 0;
    }))
    .slice(0, 5);
};

const scriviUso = (uso) => {
  const quanto = uso.giorni === 1 ? '1 giorno' : `${uso.giorni} giorni`;
  if (uso.volte === 0) {
    return uso.giorni === 0 ? 'Mai messo, per ora' : `Mai messo in ${quanto}`;
  }
  const volte = uso.volte === 1 ? 'Messo 1 volta' : `Messo ${uso.volte} volte`;
  return uso.giorni === 0 ? `${volte}, l'ultima oggi` : `${volte}, l'ultima ${quanto} fa`;
};

const stampaRiscopri = () => {
  const pagina = document.createElement('div');
  pagina.className = 'pagina';
  const titolo = document.createElement('h2');
  titolo.textContent = 'I capi che metti meno';
  const aiuto = document.createElement('p');
  aiuto.textContent = `Conto i giorni in cui premi "Lo metto oggi". Se un capo resta fermo più di ${giorniDimenticato} giorni, te lo ricordo in Oggi.`;
  const griglia = document.createElement('div');
  griglia.className = 'griglia-scelte';
  contaUso()
    .sort((primo, secondo) => primo.volte - secondo.volte || secondo.giorni - primo.giorni)
    .slice(0, 12)
    .forEach((uso) => {
      const scelta = creaBottone('', () => abbinaCapo(uso.capo));
      scelta.className = 'scelta';
      const nome = document.createElement('span');
      nome.textContent = uso.capo.nome;
      const quando = document.createElement('small');
      quando.textContent = scriviUso(uso);
      const immagine = creaImmagine(uso.capo);
      immagine.alt = '';
      scelta.append(immagine, nome, quando);
      griglia.append(scelta);
    });
  pagina.append(titolo, aiuto, griglia);
  contenutoIdee.append(dati.capi.length > 0 ? pagina : creaVuoto('L\'armadio è ancora vuoto.'), creaMessiDaParte());
};

// # Cosa mi manca?

// I capi di prova: semplici e facili da trovare in negozio
const capiDaProvare = [
  ['maglione', '#8d8f92'], ['maglione', '#26365f'], ['maglione', '#d9c7a8'], ['dolcevita', '#26262a'], ['camicia', '#fbfbfb'], ['camicia', '#a9c4e4'],
  ['tshirt', '#fbfbfb'], ['tshirt', '#26262a'], ['top', '#26262a'], ['cardigan', '#8d8f92'],
  ['jeans', '#35506f', 'dritto'], ['jeans', '#c8d5d9', 'dritto'], ['pantaloneElegante', '#26262a', 'dritto'], ['pantaloneElegante', '#26365f', 'palazzo'],
  ['chino', '#c8b08a', 'dritto'], ['gonna', '#26262a', 'midi'], ['gonna', '#c8b08a', 'midi'],
  ['sneakers', '#fafafa'], ['stivaletti', '#26262a'], ['stivaletti', '#7a4f2e'], ['mocassini', '#26262a'], ['ballerine', '#26262a'], ['tacchi', '#26262a'], ['stivali', '#26262a']
];

/*
  trovaMancanze

  STEPS
  1 - Salta i capi che somigliano a uno che c'è già
  2 - Per ognuno conta gli outfit che nascerebbero (usa "Lo compro?")
  3 - Tieni i migliori, al massimo due per categoria, per non consigliare cinque maglie
*/
const trovaMancanze = () => {
  const provati = capiDaProvare
    .map(([tipo, colore, modello = '']) => {
      const capo = { id: 'da-provare', tipo: tipo, colore: colore, modello: modello, fantasia: 'tintaUnita', vestibilita: 'regolare', disegno: '' };
      return { ...capo, nome: creaNome(capo) };
    })
    .filter((capo) => !trovaSimile(capo))
    .map((capo) => ({ capo: capo, ...trovaAbbinamenti(capo, [12, 20]) }))
    .filter((prova) => prova.risultati.length > 0)
    .sort((primo, secondo) => secondo.risultati.length - primo.risultati.length);

  const perCategoria = {};
  return provati.filter((prova) => {
    const categoria = trovaTipo(prova.capo.tipo).categoria;
    perCategoria[categoria] = (perCategoria[categoria] || 0) + 1;
    return perCategoria[categoria] <= 2;
  }).slice(0, 5);
};

const stampaMancanze = () => {
  const mancanze = trovaMancanze();
  elencoManca.innerHTML = '';
  const haCappotto = dati.capi.some((capo) => trovaTipo(capo.tipo).categoria === 'giacca' && trovaTipo(capo.tipo).calore >= 4);
  if (!haCappotto) {
    const avviso = document.createElement('p');
    avviso.className = 'avviso';
    avviso.textContent = 'Prima di tutto: non hai un cappotto o un piumino. Sotto i 10 gradi serve con qualsiasi outfit.';
    elencoManca.append(avviso);
  }
  mancanze.forEach((mancanza) => {
    const riga = document.createElement('div');
    riga.className = 'riga-manca';
    const colore = document.createElement('span');
    colore.className = 'campione';
    colore.style.backgroundColor = mancanza.capo.colore;
    const testi = document.createElement('div');
    const nome = document.createElement('h3');
    nome.textContent = mancanza.capo.nome;
    const conto = document.createElement('p');
    conto.textContent = `${mancanza.risultati.length} outfit nuovi. Si abbina con ${mancanza.conteggi.map(scriviConteggio).join(' e ')}.`;
    testi.append(nome, conto);
    riga.append(colore, testi);
    elencoManca.append(riga);
  });
  if (mancanze.length === 0) {
    elencoManca.append(creaVuoto('Aggiungi prima qualche capo: mi servono almeno maglie, pantaloni e scarpe.'));
  }
};

bottoneManca.addEventListener('click', () => {
  bottoneManca.disabled = true;
  elencoManca.textContent = 'Provo un po\' di capi...';
  // setTimeout lascia al browser il tempo di mostrare la scritta prima del calcolo
  setTimeout(() => {
    stampaMancanze();
    bottoneManca.disabled = false;
  }, 50);
});
