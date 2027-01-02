// Completi: due pezzi nati insieme, come una tuta o un tailleur.
// Nei dati sono due capi con la stessa scritta in "completo".
// completo mancante = nessuno ha ancora deciso. Vuoto = la persona ha detto che non è un completo.

// # Trovarli da soli

// I capi che possono fare completo con un pantalone della tuta
const sopraDaTuta = ['felpa', 'giaccaTuta', 'bomber', 'giubbino'];

// Stesso colore, ma non neutro: una felpa nera e un pantalone nero non sono per forza un completo
const verificaStessoColore = (primo, secondo) => {
  const accesi = trovaFamiglia(primo) === 'acceso' && trovaFamiglia(secondo) === 'acceso';
  const distanza = calcolaDistanzaTinte(calcolaTinta(primo.colore).tinta, calcolaTinta(secondo.colore).tinta);
  return accesi && distanza <= 20 && calcolaContrasto(primo, secondo) < 0.2;
};

/*
  collegaCompleto: unisce due capi e scioglie i completi di prima.
  Restituisce un nuovo elenco di capi. idCompagno vuoto = non fa parte di nessun completo.

  STEPS
  1 - Trova chi era nel completo di prima di tutti e due i capi, e liberalo
  2 - Scrivi la stessa sigla nei due capi
  3 - Se con il pantalone della tuta c'è un "giubbino", è la giacca della tuta: correggi il tipo
*/
const collegaCompleto = (capi, id, idCompagno) => {
  const coinvolti = capi.filter((capo) => capo.id === id || capo.id === idCompagno);
  const giaUniti = coinvolti.length === 2 && coinvolti[0].completo && coinvolti[0].completo === coinvolti[1].completo;
  if (giaUniti) {
    return capi;
  }
  const vecchi = coinvolti.map((capo) => capo.completo).filter((completo) => completo);
  const conTuta = coinvolti.some((capo) => capo.tipo === 'pantaloneSportivo');

  return capi.map((capo) => {
    if (coinvolti.includes(capo) && coinvolti.length === 2) {
      const giaccaSbagliata = conTuta && trovaTipo(capo.tipo).categoria === 'giacca';
      return { ...capo, completo: `completo-${id}`, tipo: giaccaSbagliata ? 'giaccaTuta' : capo.tipo };
    }
    // "Nessuno" si scrive solo se prima c'era qualcosa: altrimenti resta da decidere
    return vecchi.includes(capo.completo) ? { ...capo, completo: '' } : capo;
  });
};

// Unisce le tute evidenti: un solo pantalone e un solo sopra dello stesso colore
const trovaCompletiEvidenti = (capi) => {
  const liberi = capi.filter((capo) => capo.completo === undefined);
  const pantaloni = liberi.filter((capo) => capo.tipo === 'pantaloneSportivo');
  let risultato = capi;
  pantaloni.forEach((pantalone) => {
    const candidati = liberi.filter((capo) => sopraDaTuta.includes(capo.tipo) && verificaStessoColore(capo, pantalone));
    const rivali = pantaloni.filter((altro) => altro !== pantalone && candidati.some((capo) => verificaStessoColore(capo, altro)));
    if (candidati.length === 1 && rivali.length === 0) {
      risultato = collegaCompleto(risultato, pantalone.id, candidati[0].id);
    }
  });
  return risultato;
};

const collegaEvidenti = async () => {
  const capi = trovaCompletiEvidenti(dati.capi);
  if (capi !== dati.capi) {
    dati.capi = capi;
    await salvaEStampa();
    proponiOutfit();
  }
};

// # Il menu nella finestra Modifica

/*
  aggiornaMenuCompleto: con un pantalone mostra le parti sopra e le giacche, e viceversa.
  Per scarpe, borse e vestiti il campo sparisce.
*/
const aggiornaMenuCompleto = () => {
  const categoria = trovaTipo(modificaTipo.value).categoria;
  const cercate = categoria === 'pantalone' ? ['sopra', 'giacca'] : ['pantalone'];
  const compagni = ['pantalone', 'sopra', 'giacca'].includes(categoria)
    ? ordinaCapi(dati.capi.filter((capo) => capo.id !== capoInModifica.id && cercate.includes(trovaTipo(capo.tipo).categoria)))
    : [];

  modificaCompleto.innerHTML = '';
  aggiungiOpzione(modificaCompleto, '', 'Nessuno');
  compagni.forEach((capo) => aggiungiOpzione(modificaCompleto, capo.id, capo.nome));
  const attuale = capoInModifica.completo ? compagni.find((capo) => capo.completo === capoInModifica.completo) : null;
  modificaCompleto.value = attuale ? attuale.id : '';
  modificaCompleto.parentElement.classList.toggle('nascosto', compagni.length === 0);
};
