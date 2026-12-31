// Stylist: il cervello dell'app. Per cambiare gusto si cambiano i numeri di questo file.

/*
  STEPS
  1 - Crea tutte le combinazioni possibili (creaClassifica)
  2 - Scarta quelle con errori di stile (verificaOutfit)
  3 - Dai un punteggio alle altre (valutaOutfit)
  4 - Scegli le migliori, diverse tra loro (scegliOutfit)
*/

// # Le tabelle: cosa sta bene con cosa

// Per ogni pantalone o gonna, le scarpe ammesse. Quelle fuori elenco non escono mai
const scarpeAdatte = {
  jeans: ['sneakers', 'stivaletti', 'anfibi', 'mocassini', 'ballerine', 'tacchi'],
  chino: ['sneakers', 'stivaletti', 'mocassini', 'ballerine', 'tacchi', 'scarpeEleganti'],
  pantaloneElegante: ['stivaletti', 'mocassini', 'ballerine', 'tacchi', 'scarpeEleganti'],
  pantaloneSportivo: ['sneakers'],
  pantaloncini: ['sneakers', 'mocassini', 'ballerine'],
  gonna: ['sneakers', 'stivaletti', 'anfibi', 'mocassini', 'ballerine', 'tacchi'],
  gonnaElegante: ['stivaletti', 'ballerine', 'tacchi']
};

// Per i pantaloni e le gonne più esigenti, le parti sopra ammesse
const sopraAdatti = {
  pantaloneElegante: ['camicia', 'polo', 'maglione', 'dolcevita', 'cardigan'],
  gonnaElegante: ['camicia', 'maglione', 'dolcevita', 'cardigan', 'tshirt'],
  pantaloneSportivo: ['felpa', 'giaccaTuta', 'tshirt']
};

// Per le parti sopra sportive, le scarpe ammesse: niente tacchi sotto una felpa
const scarpeConSportivi = {
  felpa: ['sneakers', 'anfibi'],
  giaccaTuta: ['sneakers']
};

// # Funzioni di supporto

// I capi di un outfit in un array. La giacca può mancare.
const elencaCapi = (outfit) => {
  return [outfit.giacca, outfit.sopra, outfit.pantalone, outfit.scarpe].filter((capo) => capo);
};

const trovaAccesi = (capi) => capi.filter((capo) => trovaFamiglia(capo) === 'acceso');

const calcolaEleganzaMedia = (outfit) => {
  const capi = elencaCapi(outfit);
  let somma = 0;
  capi.forEach((capo) => {
    somma = somma + trovaTipo(capo.tipo).eleganza;
  });
  return somma / capi.length;
};

// Differenza tra chiaro e scuro di due capi: da 0 (uguali) a 1
const calcolaContrasto = (primoCapo, secondoCapo) => {
  return Math.abs(calcolaTinta(primoCapo.colore).luminosita - calcolaTinta(secondoCapo.colore).luminosita);
};

// Ogni controllo restituisce punti e, se vuole, un motivo da mostrare
const creaEsito = (punti, motivo) => {
  return { punti: punti, motivo: motivo };
};

// Di un capo decorato, qui conta solo il colore di fondo
const trovaFamigliaDiFondo = (capo) => trovaFamiglia({ tipo: capo.tipo, colore: capo.colore });

// # Le regole fisse: basta un errore e l'outfit è scartato

/*
  verificaScarpe: il tipo è giusto? E il colore?

  STEPS
  1 - Il tipo di scarpa dev'essere nella tabella di quel pantalone o gonna,
      e in quella della parte sopra se è sportiva
  2 - Scarpe multicolore o accese: tutto il resto dev'essere neutro
  3 - Scarpe marroni o cammello: sotto vogliono jeans, blu, beige o bianco,
      e sopra niente nero, niente fantasie vistose e niente colori freddi
  4 - Scarpe nere: non sotto il marrone
*/
const verificaScarpe = (outfit) => {
  if (!scarpeAdatte[outfit.pantalone.tipo].includes(outfit.scarpe.tipo)) {
    return false;
  }

  const scarpeSportive = scarpeConSportivi[outfit.sopra.tipo];
  if (scarpeSportive && !scarpeSportive.includes(outfit.scarpe.tipo)) {
    return false;
  }

  const coloreScarpe = trovaFamiglia(outfit.scarpe);
  const altriCapi = elencaCapi(outfit).filter((capo) => capo !== outfit.scarpe);

  if (coloreScarpe === 'multicolore' || coloreScarpe === 'acceso') {
    return altriCapi.every((capo) => !['multicolore', 'acceso'].includes(trovaFamiglia(capo)));
  }

  if (coloreScarpe === 'marrone') {
    const sottoAdatto = ['denim', 'navy', 'beige', 'bianco', 'marrone'].includes(trovaFamigliaDiFondo(outfit.pantalone));
    const sopraAdatto = altriCapi.every((capo) => {
      const famiglia = trovaFamiglia(capo);
      // 36 è la tinta del cuoio: i colori caldi le stanno vicini
      const freddo = famiglia === 'acceso' && calcolaDistanzaTinte(calcolaTinta(capo.colore).tinta, 36) > 60;
      return !['nero', 'multicolore'].includes(famiglia) && !freddo;
    });
    return sottoAdatto && sopraAdatto;
  }

  if (coloreScarpe === 'nero') {
    return trovaFamigliaDiFondo(outfit.pantalone) !== 'marrone';
  }
  return true;
};

/*
  verificaAccesi: i colori accesi vanno d'accordo?
  Uno solo va sempre bene. Due solo se sono vicini. Con un capo multicolore, nessuno.
*/
const verificaAccesi = (capi) => {
  const accesi = trovaAccesi(capi);
  if (accesi.length === 0) {
    return true;
  }
  if (accesi.length > 2 || capi.some((capo) => trovaFamiglia(capo) === 'multicolore')) {
    return false;
  }
  return accesi.length === 1
    || calcolaDistanzaTinte(calcolaTinta(accesi[0].colore).tinta, calcolaTinta(accesi[1].colore).tinta) <= 35;
};

/*
  STEPS
  1 - Eleganza: niente felpa con le scarpe eleganti
  2 - Fantasie: al massimo una
  3 - Colori accesi e scarpe: vedi verificaAccesi e verificaScarpe
  4 - Jeans su jeans: solo se uno è molto più chiaro
  5 - Parte sopra: adatta al pantalone o alla gonna
  6 - Strati: niente blazer o cardigan sopra capi già spessi
  7 - Clima: niente pantaloncini col freddo, niente lana o giacca col caldo
*/
const verificaOutfit = (outfit, temperatura) => {
  const capi = elencaCapi(outfit);

  const eleganze = capi.map((capo) => trovaTipo(capo.tipo).eleganza);
  // I tre puntini passano a Math.max i valori dell'array uno per uno
  if (Math.max(...eleganze) - Math.min(...eleganze) > 2) {
    return false;
  }

  if (capi.filter((capo) => capo.fantasia !== 'tintaUnita').length > 1) {
    return false;
  }

  if (!verificaAccesi(capi) || !verificaScarpe(outfit)) {
    return false;
  }

  if (outfit.giacca && outfit.giacca.tipo === 'giaccaJeans' && outfit.pantalone.tipo === 'jeans') {
    if (calcolaContrasto(outfit.giacca, outfit.pantalone) < 0.25) {
      return false;
    }
  }

  const sopraAmmessi = sopraAdatti[outfit.pantalone.tipo];
  if (sopraAmmessi && !sopraAmmessi.includes(outfit.sopra.tipo)) {
    return false;
  }

  // Blazer e cardigan non vanno sopra una felpa, una giacca della tuta o un altro cardigan
  const sopraSpesso = ['felpa', 'giaccaTuta', 'cardigan'].includes(outfit.sopra.tipo);
  if (outfit.giacca && sopraSpesso && ['blazer', 'cardiganLungo'].includes(outfit.giacca.tipo)) {
    return false;
  }

  // La pelle non va con la tuta
  const conTuta = outfit.pantalone.tipo === 'pantaloneSportivo' || outfit.sopra.tipo === 'giaccaTuta';
  if (outfit.giacca && outfit.giacca.tipo === 'giaccaPelle' && conTuta) {
    return false;
  }

  if (outfit.pantalone.tipo === 'pantaloncini' && temperatura < 18) {
    return false;
  }
  if (temperatura > 23 && (outfit.giacca || trovaTipo(outfit.sopra.tipo).calore >= 3)) {
    return false;
  }

  return true;
};

// # I controlli che danno punti

// true se parte sopra e pantalone fanno parte dello stesso completo
const verificaCompleto = (outfit) => {
  return Boolean(outfit.sopra.completo) && outfit.sopra.completo === outfit.pantalone.completo;
};

const controllaColori = (outfit) => {
  const accesi = trovaAccesi(elencaCapi(outfit));
  const multicolore = elencaCapi(outfit).find((capo) => trovaFamiglia(capo) === 'multicolore');

  // Un capo multicolore vuole tutto il resto neutro
  if (multicolore) {
    return creaEsito(14, `Tutta l'attenzione su ${multicolore.nome}: il resto è neutro.`);
  }
  if (accesi.length === 0) {
    return creaEsito(8, 'Tutti colori neutri: difficile sbagliare.');
  }
  if (accesi.length === 1) {
    return creaEsito(14, `Un solo colore protagonista: ${accesi[0].nome}. Il resto è neutro.`);
  }

  // Se sono due, verificaAccesi ha già controllato che siano vicini
  return creaEsito(10, 'I due colori sono vicini tra loro: effetto tono su tono.');
};

const controllaContrasto = (outfit) => {
  if (verificaCompleto(outfit)) {
    return creaEsito(28, 'Giacca e pantalone sono un completo: insieme stanno al loro meglio.');
  }

  const contrasto = calcolaContrasto(outfit.sopra, outfit.pantalone);
  const famigliaSopra = trovaFamiglia(outfit.sopra);
  const famigliaPantalone = trovaFamiglia(outfit.pantalone);

  if (famigliaSopra === 'nero' && famigliaPantalone === 'nero') {
    return creaEsito(5, 'Nero sopra e sotto: linea pulita.');
  }
  if (contrasto > 0.25) {
    return creaEsito(10, 'Buon contrasto di chiaro e scuro tra sopra e sotto.');
  }
  // Quasi uguali ma non identici: sembra un errore
  if (contrasto < 0.08 && famigliaSopra === famigliaPantalone) {
    return creaEsito(-10);
  }
  return creaEsito(0);
};

const controllaScarpe = (outfit) => {
  const scarpe = trovaFamiglia(outfit.scarpe);
  // Di un pantalone o gonna decorati qui conta solo il colore di fondo
  const pantalone = trovaFamigliaDiFondo(outfit.pantalone);

  if (scarpe === 'marrone' && ['navy', 'denim', 'beige'].includes(pantalone)) {
    return creaEsito(8, 'Le scarpe marroni scaldano il colore del pantalone.');
  }
  if (scarpe === 'nero' && pantalone === 'beige') {
    return creaEsito(-8);
  }
  if (scarpe === 'nero' && ['nero', 'grigio'].includes(pantalone)) {
    return creaEsito(7, 'Scarpe nere sotto un capo nero o grigio: insieme ordinato.');
  }
  if (scarpe === 'bianco') {
    return creaEsito(5, 'Le scarpe bianche alleggeriscono l\'insieme.');
  }
  return creaEsito(0);
};

const controllaVestibilita = (outfit) => {
  const sopraAmpio = outfit.sopra.vestibilita === 'ampia';
  const pantaloneAmpio = outfit.pantalone.vestibilita === 'ampia';

  if (sopraAmpio && pantaloneAmpio) {
    return creaEsito(-8);
  }
  if (sopraAmpio || pantaloneAmpio) {
    return creaEsito(4, 'Un capo ampio e uno più asciutto: volumi in equilibrio.');
  }
  return creaEsito(0);
};

const controllaFantasia = (outfit) => {
  const capoFantasia = elencaCapi(outfit).find((capo) => capo.fantasia !== 'tintaUnita');
  // I multicolore hanno già il loro motivo in controllaColori
  if (capoFantasia && capoFantasia.fantasia !== 'multicolore') {
    return creaEsito(4, `La fantasia di ${capoFantasia.nome} risalta sulla tinta unita.`);
  }
  return creaEsito(0);
};

// Più l'eleganza media è lontana da quella ideale, più punti si perdono
const controllaOccasione = (outfit, idOccasione) => {
  const occasione = occasioni.find((elemento) => elemento.id === idOccasione);
  return creaEsito(Math.abs(calcolaEleganzaMedia(outfit) - occasione.eleganzaIdeale) * -14);
};

// Più fa freddo, più calore serve: circa 11 a 0 gradi, 1 a 28 gradi
const controllaTemperatura = (outfit, temperatura) => {
  const caloreIdeale = Math.min(11, Math.max(1, 11 - temperatura * 0.36));

  let calore = 0;
  elencaCapi(outfit).forEach((capo) => {
    calore = calore + trovaTipo(capo.tipo).calore;
  });

  let punti = Math.abs(caloreIdeale - calore) * -6;
  // Maniche corte col freddo: meglio altro, anche sotto il cappotto
  if (temperatura < 10 && ['tshirt', 'polo'].includes(outfit.sopra.tipo)) {
    punti = punti - 12;
  }
  return creaEsito(punti);
};

// # I voti: si votano le coppie, così valgono anche per outfit mai visti

const elencaCoppie = (outfit) => {
  const coppie = [
    `${outfit.sopra.id}|${outfit.pantalone.id}`,
    `${outfit.pantalone.id}|${outfit.scarpe.id}`
  ];
  if (outfit.giacca) {
    coppie.push(`${outfit.giacca.id}|${outfit.sopra.id}`);
  }
  return coppie;
};

// Riconosce un outfit preciso: gli id dei suoi capi in ordine
const creaFirma = (outfit) => elencaCapi(outfit).map((capo) => capo.id).sort().join('|');

// true se l'outfit contiene qualcosa che la persona ha bocciato
const verificaBocciato = (outfit, dati) => {
  const scartati = dati.scartati || []; // i dati vecchi non hanno questo elenco
  const coppie = elencaCoppie(outfit);
  // Nella prima versione "Non mi piace" toglieva un punto a tutte le coppie:
  // se sono tutte negative, è un outfit già bocciato allora
  const bocciatoInPassato = coppie.every((coppia) => dati.voti[coppia] < 0);
  return bocciatoInPassato || coppie.some((coppia) => dati.voti[coppia] <= -3) || scartati.includes(creaFirma(outfit));
};

const controllaVoti = (outfit, voti) => {
  let totale = 0;
  elencaCoppie(outfit).forEach((coppia) => {
    if (voti[coppia]) {
      totale = totale + voti[coppia];
    }
  });

  if (totale > 0) {
    return creaEsito(totale * 5, 'Contiene abbinamenti che ti sono già piaciuti.');
  }
  return creaEsito(totale * 7);
};

/*
  controllaStorico: toglie punti a ciò che hai messo da poco

  STEPS
  1 - Per ogni giorno salvato calcola quanti giorni sono passati
  2 - Ignora quelli più vecchi di due settimane
  3 - Togli tanti punti allo stesso identico outfit
  4 - Togli punti alla stessa parte sopra (3 giorni) e allo stesso pantalone (1 giorno)
*/
const controllaStorico = (outfit, storico, oggi) => {
  const idCapi = elencaCapi(outfit).map((capo) => capo.id);
  const millisecondiAlGiorno = 1000 * 60 * 60 * 24;
  let punti = 0;

  storico.forEach((giorno) => {
    const giorniPassati = Math.round((new Date(oggi) - new Date(giorno.data)) / millisecondiAlGiorno);

    if (giorniPassati >= 0 && giorniPassati <= 14) {
      const stessoOutfit = idCapi.length === giorno.idCapi.length && idCapi.every((id) => giorno.idCapi.includes(id));
      if (stessoOutfit) {
        punti = punti - 25;
      }
      if (giorniPassati <= 3 && giorno.idCapi.includes(outfit.sopra.id)) {
        punti = punti - 14;
      }
      if (giorniPassati <= 1 && giorno.idCapi.includes(outfit.pantalone.id)) {
        punti = punti - 5;
      }
    }
  });

  return creaEsito(punti);
};

// # Il punteggio finale

/*
  STEPS
  1 - Esegui tutti i controlli e mettili in un array
  2 - Somma i punti
  3 - Tieni i 3 motivi che valgono di più
*/
const valutaOutfit = (outfit, scelte, dati) => {
  const esiti = [
    controllaColori(outfit),
    controllaContrasto(outfit),
    controllaScarpe(outfit),
    controllaVestibilita(outfit),
    controllaFantasia(outfit),
    controllaOccasione(outfit, scelte.occasione),
    controllaTemperatura(outfit, scelte.temperatura),
    controllaVoti(outfit, dati.voti),
    controllaStorico(outfit, dati.storico, scelte.oggi)
  ];

  let punteggio = 0;
  esiti.forEach((esito) => {
    punteggio = punteggio + esito.punti;
  });

  const motivi = esiti
    .filter((esito) => esito.motivo)
    .sort((primo, secondo) => secondo.punti - primo.punti)
    .map((esito) => esito.motivo)
    .slice(0, 3);

  return { outfit: outfit, punteggio: punteggio, motivi: motivi };
};

/*
  creaClassifica: tutte le combinazioni valide, dalla migliore alla peggiore

  STEPS
  1 - Dividi i capi per categoria
  2 - Decidi se la giacca è facoltativa (null = nessuna giacca)
  3 - Con quattro forEach uno dentro l'altro crea ogni combinazione
  4 - Tieni solo quelle con il capo scelto e senza errori di stile
  5 - Ordina per punteggio
*/
const creaClassifica = (dati, scelte) => {
  const trovaCategoria = (categoria) => dati.capi.filter((capo) => trovaTipo(capo.tipo).categoria === categoria);

  const giacche = trovaCategoria('giacca');
  // Sotto i 12 gradi, se hai un capo davvero caldo, la giacca è obbligatoria
  const haCappotto = giacche.some((giacca) => trovaTipo(giacca.tipo).calore >= 4);
  if (scelte.temperatura >= 12 || !haCappotto) {
    giacche.push(null);
  }

  const occasione = occasioni.find((elemento) => elemento.id === scelte.occasione);
  const consentito = (outfit) => {
    return calcolaEleganzaMedia(outfit) >= occasione.eleganzaMinima
      && !occasione.scarpeVietate.includes(outfit.scarpe.tipo)
      && verificaOutfit(outfit, scelte.temperatura)
      && !verificaBocciato(outfit, dati);
  };

  const classifica = [];
  trovaCategoria('sopra').forEach((sopra) => {
    trovaCategoria('pantalone').forEach((pantalone) => {
      trovaCategoria('scarpe').forEach((scarpe) => {
        giacche.forEach((giacca) => {
          const outfit = { sopra: sopra, pantalone: pantalone, scarpe: scarpe, giacca: giacca };
          const contieneCapoFisso = scelte.idCapoFisso === '' || elencaCapi(outfit).some((capo) => capo.id === scelte.idCapoFisso);
          if (contieneCapoFisso && consentito(outfit)) {
            classifica.push(valutaOutfit(outfit, scelte, dati));
          }
        });
      });
    });
  });

  return classifica.sort((primo, secondo) => secondo.punteggio - primo.punteggio);
};

/*
  scegliOutfit: prende i migliori evitando di ripetere sempre gli stessi capi

  STEPS
  1 - Scarta gli outfit peggiori del primo: meglio due proposte buone che sei così così
  2 - A ogni giro togli punti a chi contiene capi già usati negli outfit scelti
  3 - Prendi quello che ha ancora più punti
  4 - Ripeti finché bastano
*/
const scegliOutfit = (classificaCompleta, quanti) => {
  const punteggioMigliore = classificaCompleta[0].punteggio;
  let rimasti = classificaCompleta.filter((risultato) => punteggioMigliore - risultato.punteggio <= 20);
  const scelti = [];
  const capiUsati = []; // un capo usato due volte compare due volte

  const calcolaPuntiVarieta = (risultato) => {
    let punti = risultato.punteggio;
    elencaCapi(risultato.outfit).forEach((capo) => {
      punti = punti - 8 * capiUsati.filter((id) => id === capo.id).length;
    });
    return punti;
  };

  while (scelti.length < quanti && rimasti.length > 0) {
    let migliore = rimasti[0];
    rimasti.forEach((risultato) => {
      if (calcolaPuntiVarieta(risultato) > calcolaPuntiVarieta(migliore)) {
        migliore = risultato;
      }
    });

    scelti.push(migliore);
    elencaCapi(migliore.outfit).forEach((capo) => capiUsati.push(capo.id));
    rimasti = rimasti.filter((risultato) => risultato !== migliore);
  }

  return scelti;
};
