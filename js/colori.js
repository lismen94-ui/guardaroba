// Colori: leggerli e confrontarli.

// # Le funzioni

/*
  calcolaTinta: da un colore come '#a9c4e4' restituisce tinta (0-360),
  intensita (0-1) e luminosita (0-1), che servono per ragionare di stile

  STEPS
  1 - Ricava rosso, verde e blu come numeri da 0 a 1
  2 - Trova il più alto e il più basso
  3 - La luminosità è la media dei due
  4 - Se sono diversi, calcola intensità e tinta con la formula HSL
  5 - Ricorda il risultato in tinteCalcolate: lo stesso colore viene chiesto migliaia di volte
*/
const tinteCalcolate = {};

const calcolaTinta = (colore) => {
  if (tinteCalcolate[colore]) {
    return tinteCalcolate[colore];
  }

  const rosso = parseInt(colore.slice(1, 3), 16) / 255;
  const verde = parseInt(colore.slice(3, 5), 16) / 255;
  const blu = parseInt(colore.slice(5, 7), 16) / 255;

  const massimo = Math.max(rosso, verde, blu);
  const minimo = Math.min(rosso, verde, blu);
  const differenza = massimo - minimo;
  const luminosita = (massimo + minimo) / 2;

  let tinta = 0;
  let intensita = 0;

  if (differenza > 0) {
    intensita = differenza / (1 - Math.abs(2 * luminosita - 1));
    if (massimo === rosso) {
      tinta = ((verde - blu) / differenza + 6) % 6;
    } else if (massimo === verde) {
      tinta = (blu - rosso) / differenza + 2;
    } else {
      tinta = (rosso - verde) / differenza + 4;
    }
    tinta = tinta * 60;
  }

  tinteCalcolate[colore] = { tinta: tinta, intensita: intensita, luminosita: luminosita };
  return tinteCalcolate[colore];
};

/*
  trovaFamiglia: dice a quale famiglia di colore appartiene un capo.
  Tutte sono neutre (stanno bene quasi con tutto) tranne 'acceso' e 'multicolore'.

  STEPS
  1 - Multicolore e jeans sono famiglie a parte
  2 - Controlla prima nero, bianco e grigio
  3 - Poi navy, marrone e beige
  4 - Se non è nessuno di questi, è un colore acceso
*/
const trovaFamiglia = (capo) => {
  if (capo.fantasia === 'multicolore') {
    return 'multicolore';
  }
  if (capo.tipo === 'jeans' || capo.tipo === 'giaccaJeans') {
    return 'denim';
  }

  const colore = calcolaTinta(capo.colore);
  const tinta = colore.tinta;
  const intensita = colore.intensita;
  const luminosita = colore.luminosita;

  if (luminosita < 0.14 || (luminosita < 0.22 && intensita < 0.2)) {
    return 'nero';
  } else if (luminosita > 0.9) {
    return 'bianco';
  } else if (intensita < 0.12) {
    return 'grigio';
  } else if (tinta >= 205 && tinta <= 250 && luminosita < 0.32) {
    return 'navy';
  } else if (tinta >= 15 && tinta <= 50 && luminosita < 0.4 && intensita < 0.65) {
    return 'marrone';
  } else if (tinta >= 18 && tinta <= 42 && luminosita < 0.7 && intensita >= 0.4 && intensita < 0.75) {
    return 'marrone'; // cuoio e cammello
  } else if (tinta >= 20 && tinta <= 55 && intensita < 0.55) {
    return 'beige';
  }
  return 'acceso';
};

// Distanza tra due tinte sulla ruota dei colori: al massimo 180
const calcolaDistanzaTinte = (primaTinta, secondaTinta) => {
  const distanza = Math.abs(primaTinta - secondaTinta);
  return Math.min(distanza, 360 - distanza);
};

// Quanto sono diversi due pixel, scritti come [rosso, verde, blu]
const calcolaDistanzaPixel = (primo, secondo) => {
  return Math.hypot(primo[0] - secondo[0], primo[1] - secondo[1], primo[2] - secondo[2]);
};

// Da tre numeri (0-255) al colore scritto come '#a9c4e4'
const scriviColore = (rosso, verde, blu) => {
  // toString(16) scrive il numero in esadecimale, padStart aggiunge lo zero davanti
  return '#' + [rosso, verde, blu].map((valore) => Math.round(valore).toString(16).padStart(2, '0')).join('');
};
