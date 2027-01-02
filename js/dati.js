// Dati dell'app: solo informazioni, nessuna logica.

// # I tipi di capo
// genere: m, f, mp, fp (maschile, femminile, plurali): serve per scrivere bene il nome.
// eleganza: da 1 (sportivo) a 5 (elegante). calore: da 0 (fresco) a 5 (caldissimo).
const tipiCapo = [
  { id: 'tshirt', etichetta: 'T-shirt', genere: 'f', categoria: 'sopra', eleganza: 2, calore: 1 },
  { id: 'top', etichetta: 'Top o canotta', nome: 'Top', genere: 'm', categoria: 'sopra', eleganza: 3, calore: 0 },
  { id: 'polo', etichetta: 'Polo', genere: 'f', categoria: 'sopra', eleganza: 3, calore: 1 },
  { id: 'camicia', etichetta: 'Camicia', genere: 'f', categoria: 'sopra', eleganza: 4, calore: 1 },
  { id: 'body', etichetta: 'Body', genere: 'm', categoria: 'sopra', eleganza: 2, calore: 1 },
  { id: 'maglione', etichetta: 'Maglione', genere: 'm', categoria: 'sopra', eleganza: 3, calore: 3 },
  { id: 'dolcevita', etichetta: 'Dolcevita', genere: 'm', categoria: 'sopra', eleganza: 4, calore: 3 },
  { id: 'felpa', etichetta: 'Felpa', genere: 'f', categoria: 'sopra', eleganza: 1, calore: 3 },
  { id: 'cardigan', etichetta: 'Cardigan corto', genere: 'm', categoria: 'sopra', eleganza: 3, calore: 2 },
  { id: 'giaccaTuta', etichetta: 'Giacca della tuta', genere: 'f', categoria: 'sopra', eleganza: 1, calore: 2 },
  { id: 'jeans', etichetta: 'Jeans', genere: 'mp', categoria: 'pantalone', eleganza: 2, calore: 2 },
  { id: 'chino', etichetta: 'Chino', genere: 'm', categoria: 'pantalone', eleganza: 3, calore: 2 },
  { id: 'pantaloneElegante', etichetta: 'Pantalone elegante', genere: 'm', categoria: 'pantalone', eleganza: 5, calore: 2 },
  { id: 'pantaloneSportivo', etichetta: 'Pantalone sportivo', genere: 'm', categoria: 'pantalone', eleganza: 1, calore: 2 },
  { id: 'leggings', etichetta: 'Leggings', genere: 'mp', categoria: 'pantalone', eleganza: 1, calore: 2 },
  { id: 'salopette', etichetta: 'Salopette', genere: 'f', categoria: 'pantalone', eleganza: 2, calore: 2 },
  { id: 'pantaloncini', etichetta: 'Pantaloncini', genere: 'mp', categoria: 'pantalone', eleganza: 1, calore: 0 },
  { id: 'gonna', etichetta: 'Gonna', genere: 'f', categoria: 'pantalone', eleganza: 3, calore: 1 },
  { id: 'gonnaElegante', etichetta: 'Gonna elegante', genere: 'f', categoria: 'pantalone', eleganza: 4, calore: 1 },
  { id: 'vestito', etichetta: 'Vestito', genere: 'm', categoria: 'vestito', eleganza: 3, calore: 3 },
  { id: 'vestitoElegante', etichetta: 'Vestito elegante', genere: 'm', categoria: 'vestito', eleganza: 5, calore: 3 },
  { id: 'tutaIntera', etichetta: 'Tuta intera', genere: 'f', categoria: 'vestito', eleganza: 3, calore: 3 },
  { id: 'tutina', etichetta: 'Tutina', genere: 'f', categoria: 'vestito', eleganza: 1, calore: 3 },
  { id: 'sneakers', etichetta: 'Sneakers', genere: 'fp', categoria: 'scarpe', eleganza: 2, calore: 0 },
  { id: 'sandali', etichetta: 'Sandali', genere: 'mp', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'stivali', etichetta: 'Stivali', genere: 'mp', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'stivaletti', etichetta: 'Stivaletti', genere: 'mp', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'anfibi', etichetta: 'Anfibi', genere: 'mp', categoria: 'scarpe', eleganza: 2, calore: 0 },
  { id: 'mocassini', etichetta: 'Mocassini', genere: 'mp', categoria: 'scarpe', eleganza: 4, calore: 0 },
  { id: 'ballerine', etichetta: 'Ballerine', genere: 'fp', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'tacchi', etichetta: 'Scarpe con tacco', genere: 'fp', categoria: 'scarpe', eleganza: 5, calore: 0 },
  { id: 'scarpeEleganti', etichetta: 'Scarpe eleganti', genere: 'fp', categoria: 'scarpe', eleganza: 5, calore: 0 },
  { id: 'giaccaJeans', etichetta: 'Giacca di jeans', genere: 'f', categoria: 'giacca', eleganza: 2, calore: 2 },
  { id: 'cardiganLungo', etichetta: 'Cardigan lungo', genere: 'm', categoria: 'giacca', eleganza: 3, calore: 3 },
  { id: 'giaccaPelle', etichetta: 'Giacca di pelle', genere: 'f', categoria: 'giacca', eleganza: 3, calore: 3 },
  { id: 'giubbino', etichetta: 'Giubbino', genere: 'm', categoria: 'giacca', eleganza: 2, calore: 3 },
  { id: 'gilet', etichetta: 'Gilet', genere: 'm', categoria: 'giacca', eleganza: 3, calore: 2 },
  { id: 'trench', etichetta: 'Trench', genere: 'm', categoria: 'giacca', eleganza: 4, calore: 3 },
  { id: 'bomber', etichetta: 'Bomber', genere: 'm', categoria: 'giacca', eleganza: 2, calore: 3 },
  { id: 'piumino', etichetta: 'Piumino', genere: 'm', categoria: 'giacca', eleganza: 2, calore: 5 },
  { id: 'blazer', etichetta: 'Blazer', genere: 'm', categoria: 'giacca', eleganza: 4, calore: 2 },
  { id: 'cappotto', etichetta: 'Cappotto', genere: 'm', categoria: 'giacca', eleganza: 4, calore: 5 },
  { id: 'borsa', etichetta: 'Borsa', genere: 'f', categoria: 'borsa', eleganza: 3, calore: 0 },
  { id: 'pochette', etichetta: 'Pochette', genere: 'f', categoria: 'borsa', eleganza: 5, calore: 0 },
  { id: 'zaino', etichetta: 'Zaino', genere: 'm', categoria: 'borsa', eleganza: 1, calore: 0 },
  { id: 'sciarpa', etichetta: 'Sciarpa', genere: 'f', categoria: 'accessorio', eleganza: 3, calore: 0 },
  { id: 'cappello', etichetta: 'Cappello', genere: 'm', categoria: 'accessorio', eleganza: 2, calore: 0 },
  { id: 'cintura', etichetta: 'Cintura', genere: 'f', categoria: 'accessorio', eleganza: 3, calore: 0 },
  { id: 'collana', etichetta: 'Collana', genere: 'f', categoria: 'accessorio', eleganza: 4, calore: 0 },
  { id: 'occhiali', etichetta: 'Occhiali da sole', genere: 'mp', categoria: 'accessorio', eleganza: 3, calore: 0 },
  { id: 'orecchini', etichetta: 'Orecchini', genere: 'mp', categoria: 'accessorio', eleganza: 4, calore: 0 },
  { id: 'foulard', etichetta: 'Foulard', genere: 'm', categoria: 'accessorio', eleganza: 4, calore: 0 },
  { id: 'guanti', etichetta: 'Guanti', genere: 'mp', categoria: 'accessorio', eleganza: 3, calore: 0 },
  { id: 'pigiama', etichetta: 'Pigiama', genere: 'm', categoria: 'riposo', eleganza: 1, calore: 0 },
  { id: 'vestaglia', etichetta: 'Vestaglia', genere: 'f', categoria: 'riposo', eleganza: 1, calore: 0 },
  { id: 'costume', etichetta: 'Costume da bagno', nome: 'Costume', genere: 'm', categoria: 'riposo', eleganza: 1, calore: 0 }
];

/* eleganzaIdeale: l'eleganza media che cerchiamo per quell'occasione */
const occasioni = [
  { id: 'tempoLibero', etichetta: 'Tempo libero', eleganzaIdeale: 2, eleganzaMinima: 0, scarpeVietate: [] },
  { id: 'lavoro', etichetta: 'Lavoro', eleganzaIdeale: 3, eleganzaMinima: 2, scarpeVietate: [] },
  { id: 'cena', etichetta: 'Cena o serata', eleganzaIdeale: 3.8, eleganzaMinima: 2.8, scarpeVietate: ['sneakers', 'anfibi'] }
];

/*
  Le stesse tre occasioni per un bambino: cambiano nome e gusto, non l'id.
  Così calendario, valigia e proposte funzionano senza sapere di chi è l'armadio.
*/
const occasioniAdulto = occasioni.map((occasione) => ({ ...occasione }));
const occasioniBambino = [
  { id: 'tempoLibero', etichetta: 'Gioco', eleganzaIdeale: 1.4, eleganzaMinima: 0, scarpeVietate: ['tacchi', 'scarpeEleganti'] },
  { id: 'lavoro', etichetta: 'Scuola o asilo', eleganzaIdeale: 1.9, eleganzaMinima: 0, scarpeVietate: ['tacchi', 'scarpeEleganti', 'sandali'] },
  { id: 'cena', etichetta: 'Festa', eleganzaIdeale: 3.2, eleganzaMinima: 2, scarpeVietate: [] }
];

// Di chi è l'armadio aperto adesso. Per i bambini lo stylist è meno severo
let perBambino = false;
const impostaRegole = (tipoPersona) => {
  perBambino = tipoPersona === 'bambino';
  const nuove = perBambino ? occasioniBambino : occasioniAdulto;
  occasioni.forEach((occasione, numero) => Object.assign(occasione, nuove[numero]));
};

// # Le categorie, nell'ordine in cui compaiono nei menu
const categorie = [
  { id: 'sopra', etichetta: 'Maglie, camicie e felpe', singolare: 'la parte sopra' },
  { id: 'pantalone', etichetta: 'Pantaloni e gonne', singolare: 'la parte sotto' },
  { id: 'vestito', etichetta: 'Vestiti interi', singolare: 'il vestito' },
  { id: 'giacca', etichetta: 'Giacche e cappotti', singolare: 'la giacca' },
  { id: 'scarpe', etichetta: 'Scarpe', singolare: 'le scarpe' },
  { id: 'borsa', etichetta: 'Borse', singolare: 'la borsa' },
  { id: 'accessorio', etichetta: 'Accessori', singolare: 'l\'accessorio' },
  { id: 'riposo', etichetta: 'Pigiami e costumi', singolare: 'il pigiama' } // non entrano mai negli outfit
];

// # I modelli: lo stesso pantalone cambia molto se è skinny o palazzo
// nome: come si scrive nel nome del capo. Vuoto = non serve dirlo
const modelliPantalone = [
  { id: 'skinny', etichetta: 'Skinny, aderente fino alla caviglia', nome: 'skinny' },
  { id: 'dritto', etichetta: 'Dritto', nome: '' },
  { id: 'morbido', etichetta: 'Morbido (mom, boyfriend, a sigaretta larga)', nome: '' },
  { id: 'zampa', etichetta: 'A zampa', nome: 'a zampa' },
  { id: 'palazzo', etichetta: 'Palazzo, largo fino in fondo', nome: 'palazzo' },
  { id: 'cargo', etichetta: 'Cargo, con le tasche sulle gambe', nome: 'cargo' }
];
const modelliLunghezza = [
  { id: 'mini', etichetta: 'Mini, sopra il ginocchio', nome: 'mini' },
  { id: 'midi', etichetta: 'Midi, tra ginocchio e polpaccio', nome: 'midi' },
  { id: 'lunga', etichetta: 'Alla caviglia', nome: '' }
];
const modelliPerTipo = {
  jeans: modelliPantalone,
  chino: modelliPantalone,
  pantaloneElegante: modelliPantalone,
  pantaloneSportivo: modelliPantalone,
  tutaIntera: modelliPantalone,
  gonna: modelliLunghezza,
  gonnaElegante: modelliLunghezza,
  vestito: modelliLunghezza,
  vestitoElegante: modelliLunghezza
};

// # Gli accessori: due insieme solo se stanno in punti diversi
const zoneAccessori = {
  sciarpa: 'collo', collana: 'collo', foulard: 'collo',
  cappello: 'testa', occhiali: 'occhi', orecchini: 'orecchie', guanti: 'mani', cintura: 'vita'
};

// # Le stagioni. I tipi che non sono qui vanno bene tutto l'anno
const stagioniPerTipo = {
  estate: ['top', 'pantaloncini', 'sandali', 'costume'],
  inverno: ['maglione', 'dolcevita', 'cappotto', 'piumino', 'giubbino', 'stivali', 'stivaletti', 'anfibi', 'sciarpa', 'guanti']
};
const nomiStagioni = { tutto: 'tutto l\'anno', estate: 'estate', inverno: 'inverno' };

// La stagione che decide l'app guardando solo il tipo
const indovinaStagione = (idTipo) => {
  const trovata = Object.keys(stagioniPerTipo).find((stagione) => stagioniPerTipo[stagione].includes(idTipo));
  return trovata || 'tutto';
};

// Quella scelta dalla persona vince su quella indovinata
const trovaStagione = (capo) => capo.stagione || indovinaStagione(capo.tipo);

// # Le funzioni sui dati

// I modelli possibili per un tipo. Un elenco vuoto vuol dire che non ne ha
const trovaModelli = (idTipo) => modelliPerTipo[idTipo] || [];

// Un oggetto con tutti i tipi, per trovarli subito senza scorrere ogni volta l'array
const tipiPerId = {};
tipiCapo.forEach((tipo) => {
  tipiPerId[tipo.id] = tipo;
});

// Dal nome di un tipo (es. 'camicia') restituisce tutto il suo oggetto
const trovaTipo = (idTipo) => tipiPerId[idTipo];
