// Stylist: il cervello dell'app. Per cambiare gusto si cambiano i numeri di questo file.

/*
  STEPS
  1 - Crea tutte le combinazioni possibili (creaClassifica)
  2 - Scarta quelle con errori di stile (verificaOutfit)
  3 - Dai un punteggio alle altre (valutaOutfit)
  4 - Scegli le migliori, diverse tra loro (scegliOutfit)
*/

// # Le tabelle: cosa sta bene con cosa

// Per ogni pantalone, gonna o vestito, le scarpe ammesse. Quelle fuori elenco non escono mai
const scarpeAdatte = {
  jeans: ['sneakers', 'sandali', 'stivali', 'stivaletti', 'anfibi', 'mocassini', 'ballerine', 'tacchi'],
  chino: ['sneakers', 'sandali', 'stivaletti', 'mocassini', 'ballerine', 'tacchi', 'scarpeEleganti'],
  pantaloneElegante: ['stivaletti', 'mocassini', 'ballerine', 'tacchi', 'scarpeEleganti'],
  pantaloneSportivo: ['sneakers'],
  leggings: ['sneakers', 'stivali', 'stivaletti', 'anfibi', 'ballerine'],
  salopette: ['sneakers', 'sandali', 'stivaletti', 'anfibi', 'ballerine'],
  tutina: ['sneakers', 'sandali', 'stivaletti', 'ballerine'],
  pantaloncini: ['sneakers', 'sandali', 'mocassini', 'ballerine'],
  gonna: ['sneakers', 'sandali', 'stivali', 'stivaletti', 'anfibi', 'mocassini', 'ballerine', 'tacchi'],
  gonnaElegante: ['stivaletti', 'stivali', 'ballerine', 'tacchi', 'sandali'],
  vestito: ['sneakers', 'stivaletti', 'stivali', 'anfibi', 'mocassini', 'ballerine', 'tacchi', 'sandali'],
  vestitoElegante: ['stivaletti', 'ballerine', 'tacchi', 'sandali'],
  tutaIntera: ['sneakers', 'stivaletti', 'mocassini', 'ballerine', 'tacchi', 'sandali']
};

// Per i pantaloni e le gonne più esigenti, le parti sopra ammesse
const sopraAdatti = {
  pantaloneElegante: ['camicia', 'top', 'polo', 'maglione', 'dolcevita', 'cardigan'],
  gonnaElegante: ['camicia', 'top', 'maglione', 'dolcevita', 'cardigan', 'tshirt'],
  pantaloneSportivo: ['felpa', 'giaccaTuta', 'tshirt', 'top'],
  leggings: ['felpa', 'giaccaTuta', 'tshirt', 'maglione', 'cardigan', 'body'],
  salopette: ['tshirt', 'camicia', 'body', 'top', 'maglione', 'dolcevita', 'polo']
};

// Per le parti sopra sportive, le scarpe ammesse: niente tacchi sotto una felpa
const scarpeConSportivi = {
  felpa: ['sneakers', 'anfibi'],
  giaccaTuta: ['sneakers']
};

// Gli strati: sotto un maglione o un cardigan, cosa si può mettere
const stratiAdatti = {
  maglione: ['camicia'],
  cardigan: ['camicia', 'tshirt', 'top', 'dolcevita'],
  felpa: ['camicia']
};

/*
  Il modello del pantalone o la lunghezza della gonna.
  scarpe: le uniche ammesse (se manca, vanno tutte quelle del tipo).
  sopraVietati: i tipi che non ci stanno. sopraAmpio: false = sopra serve qualcosa di asciutto.
  scarpeInPiu: ammesse anche se la tabella del tipo non le prevede.
  scarpeMigliori: danno punti in più, con il motivo da mostrare.
*/
const regoleModelli = {
  skinny: { sopraAmpio: true, scarpeMigliori: ['stivali', 'stivaletti', 'tacchi'], motivo: 'Gamba skinny e scarpa che la segue: linea pulita.' },
  dritto: { sopraAmpio: true, scarpeMigliori: [], motivo: '' },
  morbido: { sopraAmpio: true, scarpeMigliori: ['sneakers', 'mocassini'], motivo: 'Pantalone morbido e scarpa bassa: comodo ma curato.' },
  zampa: { sopraAmpio: false, sopraVietati: ['felpa', 'giaccaTuta'], scarpe: ['tacchi', 'stivaletti', 'sneakers', 'sandali', 'scarpeEleganti'], scarpeMigliori: ['tacchi', 'stivaletti'], motivo: 'La zampa cade bene sul tacco: la gamba si allunga.' },
  palazzo: { sopraAmpio: false, sopraVietati: ['felpa', 'giaccaTuta'], scarpe: ['tacchi', 'ballerine', 'sneakers', 'sandali', 'mocassini', 'scarpeEleganti'], scarpeMigliori: ['tacchi', 'ballerine'], motivo: 'Palazzo sotto e scarpa leggera: volumi in equilibrio.' },
  cargo: { sopraAmpio: true, sopraVietati: ['polo'], scarpe: ['sneakers', 'anfibi'], scarpeInPiu: ['anfibi'], scarpeMigliori: ['anfibi', 'sneakers'], motivo: 'Cargo con scarpe sportive: stesso carattere.' },
  mini: { sopraAmpio: true, scarpeMigliori: ['stivali', 'anfibi', 'stivaletti'], motivo: 'Gonna corta e scarpa alta: si bilanciano.' },
  midi: { sopraAmpio: false, scarpeMigliori: ['stivali', 'tacchi', 'anfibi'], motivo: 'Lunghezza midi e scarpa decisa: la gamba non si accorcia.' },
  lunga: { sopraAmpio: false, scarpeMigliori: ['sandali', 'sneakers', 'stivaletti'], motivo: 'Lungo sotto, semplice sopra: funziona.' }
};

/*
  Le eccezioni per i bambini: le scarpe da ginnastica vanno con tutto,
  e certi abbinamenti che su un adulto stonano su di loro sono allegri.
*/
const scarpePerBambini = ['sneakers'];
const sopraPerBambini = ['tshirt', 'body', 'maglione', 'cardigan', 'polo', 'camicia'];

// # Funzioni di supporto

// I capi che decidono lo stile. La giacca può mancare, e anche lo strato (la camicia sotto il maglione).
// Un vestito intero sta al posto della parte sopra, e il pantalone è null.
const elencaCapi = (outfit) => {
  return [outfit.giacca, outfit.sopra, outfit.strato, outfit.pantalone, outfit.scarpe].filter((capo) => capo);
};

// I posti che accompagnano l'outfit senza deciderne lo stile
const complementi = ['borsa', 'accessorio', 'accessorio2'];

// Tutto quello che si vede: anche borsa e accessori
const elencaTutto = (outfit) => [...elencaCapi(outfit), outfit.borsa, outfit.accessorio, outfit.accessorio2].filter((capo) => capo);

// Il capo che decide le scarpe: il pantalone, oppure il vestito
const trovaSotto = (outfit) => outfit.pantalone || outfit.sopra;

/*
  trovaCompagnoCompleto: il pezzo che fa completo con il pantalone.
  Può essere la parte sopra (una tuta) o la giacca (un tailleur). null = non è un completo.
*/
const trovaCompagnoCompleto = (outfit) => {
  if (!outfit.pantalone || !outfit.pantalone.completo) {
    return null;
  }
  return [outfit.sopra, outfit.giacca].find((capo) => capo && capo.completo === outfit.pantalone.completo) || null;
};

// Un completo nasce già abbinato: per colori e fantasie conta come un capo solo
const elencaDaConfrontare = (outfit) => {
  const compagno = trovaCompagnoCompleto(outfit);
  return elencaCapi(outfit).filter((capo) => capo !== compagno);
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
  const sotto = trovaSotto(outfit);
  const regole = regoleModelli[sotto.modello] || {};
  const ammesse = [...scarpeAdatte[sotto.tipo], ...(regole.scarpeInPiu || []), ...(perBambino ? scarpePerBambini : [])];
  if (!ammesse.includes(outfit.scarpe.tipo)) {
    return false;
  }

  const scarpeSportive = scarpeConSportivi[outfit.sopra.tipo];
  if (scarpeSportive && !scarpeSportive.includes(outfit.scarpe.tipo)) {
    return false;
  }

  if (perBambino) {
    return true; // del colore delle scarpe si occupa controllaScarpe, con i punti
  }

  const coloreScarpe = trovaFamiglia(outfit.scarpe);
  const altriCapi = elencaDaConfrontare(outfit).filter((capo) => capo !== outfit.scarpe);
  // Sotto un completo una scarpa di più colori si può mettere: perde solo qualche punto
  if (coloreScarpe === 'multicolore' && trovaCompagnoCompleto(outfit)) {
    return true;
  }

  if (coloreScarpe === 'multicolore' || coloreScarpe === 'acceso') {
    return altriCapi.every((capo) => !['multicolore', 'acceso'].includes(trovaFamiglia(capo)));
  }

  if (coloreScarpe === 'marrone') {
    // Per un vestito basta il controllo sul colore fatto qui sotto
    const sottoAdatto = !outfit.pantalone
      || ['denim', 'navy', 'beige', 'bianco', 'marrone'].includes(trovaFamigliaDiFondo(sotto));
    const sopraAdatto = altriCapi.every((capo) => {
      const famiglia = trovaFamiglia(capo);
      // 36 è la tinta del cuoio: i colori caldi le stanno vicini
      const freddo = famiglia === 'acceso' && calcolaDistanzaTinte(calcolaTinta(capo.colore).tinta, 36) > 60;
      return !['nero', 'multicolore'].includes(famiglia) && !freddo;
    });
    return sottoAdatto && sopraAdatto;
  }

  if (coloreScarpe === 'nero') {
    return trovaFamigliaDiFondo(sotto) !== 'marrone';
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
  if (perBambino) {
    return accesi.length <= 2;
  }
  if (accesi.length > 2 || capi.some((capo) => trovaFamiglia(capo) === 'multicolore')) {
    return false;
  }
  return accesi.length === 1
    || calcolaDistanzaTinte(calcolaTinta(accesi[0].colore).tinta, calcolaTinta(accesi[1].colore).tinta) <= 35;
};

/*
  valutaStrato: quanto sta bene una camicia sotto quel maglione.
  Restituisce null se non ci sta proprio.

  STEPS
  1 - Il tipo dev'essere nella tabella stratiAdatti, e non deve fare caldo
  2 - Un capo ampio sotto uno stretto fa le pieghe
  3 - Eleganza vicina, una sola fantasia, colori accesi solo se vanno d'accordo
  4 - Chiaro e scuro devono staccare, altrimenti il capo sotto non si vede
  5 - Più punti alla camicia bianca: va con tutto
*/
const valutaStrato = (strato, sopra, temperatura) => {
  const tipiAmmessi = stratiAdatti[sopra.tipo] || [];
  if (!tipiAmmessi.includes(strato.tipo) || temperatura >= 18) {
    return null;
  }
  if (strato.vestibilita === 'ampia' && sopra.vestibilita !== 'ampia') {
    return null;
  }
  if (Math.abs(trovaTipo(strato.tipo).eleganza - trovaTipo(sopra.tipo).eleganza) > 2) {
    return null;
  }
  const dueFantasie = strato.fantasia !== 'tintaUnita' && sopra.fantasia !== 'tintaUnita';
  if (dueFantasie || !verificaAccesi([strato, sopra])) {
    return null;
  }
  if (calcolaContrasto(strato, sopra) < 0.15) {
    return null;
  }
  return trovaFamiglia(strato) === 'bianco' ? 10 : 6;
};

/*
  verificaModello: il modello va d'accordo con il resto?
  Se il modello non è stato scritto, va sempre bene.
*/
const verificaModello = (outfit) => {
  const regole = regoleModelli[trovaSotto(outfit).modello];
  if (!regole) {
    return true;
  }
  if (regole.scarpe && !regole.scarpe.includes(outfit.scarpe.tipo)) {
    return false;
  }
  if (!outfit.pantalone) {
    return true; // un vestito non ha una parte sopra da controllare
  }
  if (trovaCompagnoCompleto(outfit) === outfit.sopra) {
    return true;
  }
  const sopraVietato = (regole.sopraVietati || []).includes(outfit.sopra.tipo);
  return !sopraVietato && (regole.sopraAmpio || outfit.sopra.vestibilita !== 'ampia');
};

/*
  STEPS
  1 - Eleganza: niente felpa con le scarpe eleganti
  2 - Fantasie: al massimo una
  3 - Colori accesi, scarpe e modello: vedi verificaAccesi, verificaScarpe e verificaModello
  4 - Jeans su jeans: solo se uno è molto più chiaro
  5 - Parte sopra: adatta al pantalone o alla gonna
  6 - Strati: niente blazer o cardigan sopra capi già spessi, e vedi valutaStrato
  7 - Clima: niente pantaloncini col freddo, niente lana o giacca col caldo
*/
const verificaOutfit = (outfit, temperatura) => {
  const capi = elencaCapi(outfit);

  const eleganze = capi.map((capo) => trovaTipo(capo.tipo).eleganza);
  // I tre puntini passano a Math.max i valori dell'array uno per uno
  if (Math.max(...eleganze) - Math.min(...eleganze) > 2) {
    return false;
  }

  const daConfrontare = elencaDaConfrontare(outfit);
  const scarpeDiCompleto = trovaCompagnoCompleto(outfit) && trovaFamiglia(outfit.scarpe) === 'multicolore';
  // Le scarpe di più colori con un completo le ha già accettate verificaScarpe
  const capiColorati = scarpeDiCompleto || perBambino ? daConfrontare.filter((capo) => capo !== outfit.scarpe) : daConfrontare;

  if (capiColorati.filter((capo) => capo.fantasia !== 'tintaUnita').length > 1) {
    return false;
  }

  if (!verificaAccesi(capiColorati) || !verificaScarpe(outfit) || !verificaModello(outfit)) {
    return false;
  }

  const tipoPantalone = outfit.pantalone ? outfit.pantalone.tipo : '';
  if (outfit.giacca && outfit.giacca.tipo === 'giaccaJeans' && tipoPantalone === 'jeans') {
    if (calcolaContrasto(outfit.giacca, outfit.pantalone) < 0.25) {
      return false;
    }
  }

  const sopraAmmessi = sopraAdatti[tipoPantalone];
  const sopraDelCompleto = trovaCompagnoCompleto(outfit) === outfit.sopra;
  const concessoAiBambini = perBambino && sopraPerBambini.includes(outfit.sopra.tipo);
  if (sopraAmmessi && !sopraDelCompleto && !concessoAiBambini && !sopraAmmessi.includes(outfit.sopra.tipo)) {
    return false;
  }

  if (outfit.strato && valutaStrato(outfit.strato, outfit.sopra, temperatura) === null) {
    return false;
  }

  // Blazer e cardigan non vanno sopra una felpa, una giacca della tuta o un altro cardigan
  const sopraSpesso = ['felpa', 'giaccaTuta', 'cardigan'].includes(outfit.sopra.tipo);
  if (outfit.giacca && sopraSpesso && ['blazer', 'cardiganLungo'].includes(outfit.giacca.tipo)) {
    return false;
  }

  // La pelle non va con la tuta
  const conTuta = tipoPantalone === 'pantaloneSportivo' || outfit.sopra.tipo === 'giaccaTuta';
  if (outfit.giacca && outfit.giacca.tipo === 'giaccaPelle' && conTuta) {
    return false;
  }

  if (tipoPantalone === 'pantaloncini' && temperatura < 18) {
    return false;
  }
  if (outfit.scarpe.tipo === 'sandali' && temperatura < 18) {
    return false;
  }
  if (['stivali', 'stivaletti', 'anfibi'].includes(outfit.scarpe.tipo) && temperatura > 26) {
    return false;
  }
  if (temperatura > 23 && (outfit.giacca || trovaTipo(outfit.sopra.tipo).calore >= 3)) {
    return false;
  }

  return true;
};

// # I controlli che danno punti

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
  if (!outfit.pantalone) {
    return creaEsito(8, 'Un vestito è già un outfit completo: il resto lo accompagna.');
  }
  const compagno = trovaCompagnoCompleto(outfit);
  if (compagno) {
    return creaEsito(28, `${compagno.nome} e ${outfit.pantalone.nome} sono un completo: insieme stanno al loro meglio.`);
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
  const pantalone = trovaFamigliaDiFondo(trovaSotto(outfit));

  // Scarpe vivaci per i bambini: vanno bene, ma meglio se il resto è tranquillo
  if (perBambino && ['multicolore', 'acceso'].includes(scarpe)) {
    return creaEsito(trovaAccesi(elencaCapi(outfit)).length > 1 ? -8 : 3, 'Scarpe allegre con il resto più tranquillo.');
  }

  if (scarpe === 'multicolore' && trovaCompagnoCompleto(outfit)) {
    return creaEsito(-8);
  }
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
  if (!outfit.pantalone) {
    return creaEsito(0);
  }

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

const controllaModello = (outfit) => {
  const regole = regoleModelli[trovaSotto(outfit).modello];
  if (regole && regole.scarpeMigliori.includes(outfit.scarpe.tipo)) {
    return creaEsito(7, regole.motivo);
  }
  return creaEsito(0);
};

const controllaStrato = (outfit, temperatura) => {
  const punti = outfit.strato ? valutaStrato(outfit.strato, outfit.sopra, temperatura) : null;
  if (punti === null) {
    return creaEsito(0);
  }
  return creaEsito(punti, `${outfit.strato.nome} sotto ${outfit.sopra.nome}: i due strati si vedono e scaldano.`);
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
  if (temperatura < 10 && ['tshirt', 'polo', 'top'].includes(outfit.sopra.tipo)) {
    punti = punti - 12;
  }
  return creaEsito(punti);
};

// # I voti: si votano le coppie, così valgono anche per outfit mai visti

const elencaCoppie = (outfit) => {
  const coppie = [`${trovaSotto(outfit).id}|${outfit.scarpe.id}`];
  if (outfit.pantalone) {
    coppie.push(`${outfit.sopra.id}|${outfit.pantalone.id}`);
  }
  if (outfit.giacca) {
    coppie.push(`${outfit.giacca.id}|${outfit.sopra.id}`);
  }
  if (outfit.strato) {
    coppie.push(`${outfit.sopra.id}|${outfit.strato.id}`);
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
      const stessoOutfit = idCapi.every((id) => giorno.idCapi.includes(id));
      if (stessoOutfit) {
        punti = punti - 25;
      }
      if (giorniPassati <= 3 && giorno.idCapi.includes(outfit.sopra.id)) {
        punti = punti - 14;
      }
      if (giorniPassati <= 3 && outfit.strato && giorno.idCapi.includes(outfit.strato.id)) {
        punti = punti - 7;
      }
      if (giorniPassati <= 1 && outfit.pantalone && giorno.idCapi.includes(outfit.pantalone.id)) {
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
    controllaStrato(outfit, scelte.temperatura),
    controllaFantasia(outfit),
    controllaModello(outfit),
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

// # Borsa e accessorio: si scelgono alla fine, per accompagnare l'outfit

/*
  valutaComplemento: quanto sta bene una borsa o un accessorio con l'outfit.
  Restituisce null se non ci sta proprio.

  STEPS
  1 - Stagione: sciarpa e cappello col freddo, occhiali da sole col caldo
  2 - La cintura vuole un pantalone, la collana vuole il collo libero
  3 - Eleganza vicina a quella dell'outfit: niente zaino con il vestito elegante
  4 - Colori: una sola fantasia, accesi solo se vanno d'accordo, mai nero con marrone
  5 - Più punti se riprende il colore delle scarpe
*/
const valutaComplemento = (complemento, outfit, temperatura) => {
  const capi = elencaCapi(outfit);
  const tipo = complemento.tipo;

  // Due accessori insieme: mai nello stesso punto, e con una fantasia sola
  const altri = [outfit.accessorio, outfit.accessorio2].filter((capo) => capo);
  const stessaZona = altri.some((capo) => zoneAccessori[capo.tipo] === zoneAccessori[tipo]);
  const altraFantasia = complemento.fantasia !== 'tintaUnita' && altri.some((capo) => capo.fantasia !== 'tintaUnita');
  if (zoneAccessori[tipo] && (stessaZona || altraFantasia)) {
    return null;
  }
  if (tipo === 'guanti' && temperatura >= 8) {
    return null;
  }
  if (['sciarpa', 'cappello'].includes(tipo) && temperatura >= 14) {
    return null;
  }
  if (tipo === 'occhiali' && temperatura < 18) {
    return null;
  }
  if (tipo === 'cintura' && (!outfit.pantalone || ['pantaloneSportivo', 'gonna', 'gonnaElegante'].includes(outfit.pantalone.tipo))) {
    return null;
  }
  if (['collana', 'foulard'].includes(tipo) && (outfit.strato || ['dolcevita', 'felpa', 'giaccaTuta'].includes(outfit.sopra.tipo))) {
    return null;
  }

  if (Math.abs(trovaTipo(tipo).eleganza - calcolaEleganzaMedia(outfit)) > 1.6) {
    return null;
  }

  const haFantasia = capi.some((capo) => capo.fantasia !== 'tintaUnita');
  if ((complemento.fantasia !== 'tintaUnita' && haFantasia) || !verificaAccesi([...capi, complemento])) {
    return null;
  }

  const colore = trovaFamiglia(complemento);
  const coloreScarpe = trovaFamiglia(outfit.scarpe);
  if ((colore === 'nero' && coloreScarpe === 'marrone') || (colore === 'marrone' && coloreScarpe === 'nero')) {
    return null;
  }
  return colore === coloreScarpe ? 10 : 4;
};

/*
  completaOutfit: aggiunge la borsa e fino a due accessori, se ce ne sono di adatti.
  undefined = ancora da scegliere. null = la persona non lo vuole.
*/
const completaOutfit = (outfit, temperatura, dati) => {
  const completo = { ...outfit };
  complementi.forEach((posto) => {
    // Chi non vuole il primo accessorio non vuole nemmeno il secondo
    const secondoInutile = posto === 'accessorio2' && !completo.accessorio;
    if (completo[posto] !== undefined || secondoInutile) {
      return;
    }
    const categoria = posto === 'accessorio2' ? 'accessorio' : posto;
    let migliore = null;
    let puntiMigliori = 0;
    dati.capi
      .filter((capo) => trovaTipo(capo.tipo).categoria === categoria)
      .forEach((capo) => {
        const punti = valutaComplemento(capo, completo, temperatura);
        if (punti !== null && punti > puntiMigliori) {
          migliore = capo;
          puntiMigliori = punti;
        }
      });
    if (migliore) {
      completo[posto] = migliore;
    }
  });
  return completo;
};

// true se l'outfit rispetta tutte le regole per quell'occasione e quella temperatura
const verificaConsentito = (outfit, scelte, dati) => {
  const occasione = occasioni.find((elemento) => elemento.id === scelte.occasione);
  return calcolaEleganzaMedia(outfit) >= occasione.eleganzaMinima
    && !occasione.scarpeVietate.includes(outfit.scarpe.tipo)
    && verificaOutfit(outfit, scelte.temperatura)
    && !verificaBocciato(outfit, dati);
};

/*
  trovaStrati: cosa si può mettere sotto una parte sopra.
  Si ferma ai 4 migliori: con un armadio grande le prove sarebbero troppe.
*/
const trovaStrati = (sopra, capi, scelte) => {
  const adatti = capi
    .filter((capo) => valutaStrato(capo, sopra, scelte.temperatura) !== null)
    .sort((primo, secondo) => valutaStrato(secondo, sopra, scelte.temperatura) - valutaStrato(primo, sopra, scelte.temperatura));
  // Il capo scelto dalla persona resta sempre tra i migliori
  const scelto = adatti.filter((capo) => capo.id === scelte.idCapoFisso);
  const altri = adatti.filter((capo) => capo.id !== scelte.idCapoFisso);
  return [...scelto, ...altri].slice(0, 4);
};

/*
  aggiungiStrati: dai migliori outfit crea anche la versione con la camicia sotto

  STEPS
  1 - Prendi solo i primi 300: partire da quelli peggiori sarebbe tempo perso
  2 - Per ognuno prova gli strati adatti alla sua parte sopra
  3 - Tieni quelli che rispettano tutte le regole
*/
const aggiungiStrati = (classifica, dati, scelte) => {
  const conStrato = [];
  classifica.slice(0, 300).forEach((risultato) => {
    if (risultato.outfit.strato || !stratiAdatti[risultato.outfit.sopra.tipo]) {
      return;
    }
    trovaStrati(risultato.outfit.sopra, dati.capi, scelte).forEach((strato) => {
      const outfit = { ...risultato.outfit, strato: strato };
      if (strato.id !== scelte.idCapoFisso && verificaConsentito(outfit, scelte, dati)) {
        conStrato.push(valutaOutfit(outfit, scelte, dati));
      }
    });
  });
  return [...classifica, ...conStrato];
};

/*
  creaClassifica: tutte le combinazioni valide, dalla migliore alla peggiore

  STEPS
  1 - Dividi i capi per categoria
  2 - Decidi se la giacca è facoltativa (null = nessuna giacca)
  3 - Crea le basi: ogni parte sopra con ogni pantalone, più i vestiti da soli
  4 - Unisci ogni base a scarpe e giacche
  5 - Tieni solo quelle con il capo scelto e senza errori di stile
  6 - Ordina per punteggio, aggiungi le versioni con la camicia sotto e riordina
*/
const creaClassifica = (dati, scelte) => {
  // Se la persona ha scritto "solo estate" o "solo inverno", si rispetta. Il capo scelto a mano passa sempre
  const verificaStagione = (capo) => {
    const troppoFreddo = capo.stagione === 'estate' && scelte.temperatura < 16;
    const troppoCaldo = capo.stagione === 'inverno' && scelte.temperatura > 20;
    return capo.id === scelte.idCapoFisso || (!troppoFreddo && !troppoCaldo);
  };
  const capiDiStagione = dati.capi.filter(verificaStagione);
  const trovaCategoria = (categoria) => capiDiStagione.filter((capo) => trovaTipo(capo.tipo).categoria === categoria);

  const giacche = trovaCategoria('giacca');
  // Sotto i 12 gradi, se hai un capo davvero caldo, la giacca è obbligatoria
  const haCappotto = giacche.some((giacca) => trovaTipo(giacca.tipo).calore >= 4);
  if (scelte.temperatura >= 12 || !haCappotto) {
    giacche.push(null);
  }

  const capoFisso = dati.capi.find((capo) => capo.id === scelte.idCapoFisso);
  const basi = trovaCategoria('vestito').map((vestito) => ({ sopra: vestito, pantalone: null }));
  trovaCategoria('sopra').forEach((sopra) => {
    // Se il capo di partenza è una camicia, può stare anche sotto un maglione
    const puoStareSotto = capoFisso && valutaStrato(capoFisso, sopra, scelte.temperatura) !== null;
    trovaCategoria('pantalone').forEach((pantalone) => {
      basi.push({ sopra: sopra, pantalone: pantalone });
      if (puoStareSotto) {
        basi.push({ sopra: sopra, strato: capoFisso, pantalone: pantalone });
      }
    });
  });

  // Il capo scelto può essere anche una borsa o un accessorio: quelli si aggiungono qui
  const categoriaFissa = capoFisso ? trovaTipo(capoFisso.tipo).categoria : '';
  const complementoFisso = ['borsa', 'accessorio'].includes(categoriaFissa);

  const classifica = [];
  basi.forEach((base) => {
    trovaCategoria('scarpe').forEach((scarpe) => {
      giacche.forEach((giacca) => {
        const outfit = { ...base, scarpe: scarpe, giacca: giacca };
        if (complementoFisso) {
          outfit[categoriaFissa] = capoFisso;
        }
        const contieneCapoFisso = !capoFisso || elencaTutto(outfit).includes(capoFisso);
        const complementoAdatto = !complementoFisso || valutaComplemento(capoFisso, outfit, scelte.temperatura) !== null;
        if (contieneCapoFisso && complementoAdatto && verificaConsentito(outfit, scelte, dati)) {
          classifica.push(valutaOutfit(outfit, scelte, dati));
        }
      });
    });
  });

  const ordina = (elenco) => elenco.sort((primo, secondo) => secondo.punteggio - primo.punteggio);
  return ordina(aggiungiStrati(ordina(classifica), dati, scelte));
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
  // Con un armadio grande sono centinaia di migliaia: i primi 3000 bastano
  let rimasti = classificaCompleta
    .slice(0, 3000)
    .filter((risultato) => punteggioMigliore - risultato.punteggio <= 20);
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
