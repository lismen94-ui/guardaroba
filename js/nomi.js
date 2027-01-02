// Nomi: scrive da solo il nome di un capo, per esempio "Felpa azzurra a righe".

// # Le quattro forme di ogni colore: maschile, femminile, plurali
const formeColori = {
  bianco: { m: 'bianco', f: 'bianca', mp: 'bianchi', fp: 'bianche' },
  nero: { m: 'nero', f: 'nera', mp: 'neri', fp: 'nere' },
  grigio: { m: 'grigio', f: 'grigia', mp: 'grigi', fp: 'grigie' },
  rosso: { m: 'rosso', f: 'rossa', mp: 'rossi', fp: 'rosse' },
  giallo: { m: 'giallo', f: 'gialla', mp: 'gialli', fp: 'gialle' },
  azzurro: { m: 'azzurro', f: 'azzurra', mp: 'azzurri', fp: 'azzurre' },
  verde: { m: 'verde', f: 'verde', mp: 'verdi', fp: 'verdi' },
  marrone: { m: 'marrone', f: 'marrone', mp: 'marroni', fp: 'marroni' },
  arancione: { m: 'arancione', f: 'arancione', mp: 'arancioni', fp: 'arancioni' }
};
// I colori che non sono qui sopra non cambiano mai: blu, rosa, viola, beige, bordeaux, cammello

// # Le funzioni

/*
  trovaNomeColore: da '#ccdbe3' a 'azzurro'

  STEPS
  1 - Prima i neutri, che riconosce già trovaFamiglia
  2 - Poi i colori accesi, seguendo la ruota dal rosso al viola
*/
const trovaNomeColore = (colore) => {
  const famiglia = trovaFamiglia({ tipo: '', fantasia: '', colore: colore });
  const { tinta, luminosita } = calcolaTinta(colore);

  if (['nero', 'bianco', 'grigio', 'beige'].includes(famiglia)) {
    return famiglia;
  }
  if (famiglia === 'navy') {
    return 'blu';
  }
  if (famiglia === 'marrone') {
    return luminosita > 0.5 ? 'cammello' : 'marrone';
  }

  if (tinta >= 340 || tinta < 20) {
    if (luminosita > 0.6) {
      return 'rosa';
    }
    return luminosita < 0.3 ? 'bordeaux' : 'rosso';
  } else if (tinta < 38) {
    return luminosita > 0.75 ? 'beige' : 'arancione';
  } else if (tinta < 68) {
    return 'giallo';
  } else if (tinta < 170) {
    return 'verde';
  } else if (tinta < 255) {
    return luminosita > 0.55 ? 'azzurro' : 'blu';
  } else if (tinta < 295) {
    return 'viola';
  }
  return luminosita > 0.5 ? 'rosa' : 'viola';
};

/*
  creaNome: unisce tipo, modello, colore e fantasia

  STEPS
  1 - Il multicolore non ha un colore solo: basta dirlo
  2 - I jeans si chiamano chiari o scuri
  3 - Per gli altri scegli la forma giusta del colore
  4 - Aggiungi righe o quadri
*/
const creaNome = (capo) => {
  const tipo = trovaTipo(capo.tipo);
  const modello = trovaModelli(capo.tipo).find((elemento) => elemento.id === capo.modello);
  let inizio = tipo.nome || tipo.etichetta;
  if (modello && modello.nome !== '') {
    inizio = `${inizio} ${modello.nome}`;
  }
  if (capo.fantasia === 'multicolore') {
    return inizio + ' multicolore';
  }

  let colore = trovaNomeColore(capo.colore);
  if (capo.tipo === 'jeans' && ['azzurro', 'blu', 'grigio'].includes(colore)) {
    colore = calcolaTinta(capo.colore).luminosita > 0.55 ? 'chiari' : 'scuri';
  } else if (formeColori[colore]) {
    colore = formeColori[colore][tipo.genere];
  }

  let nome = `${inizio} ${colore}`;
  if (capo.fantasia === 'righe') {
    nome = nome + ' a righe';
  } else if (capo.fantasia === 'quadri') {
    nome = nome + ' a quadri';
  }
  return nome;
};
