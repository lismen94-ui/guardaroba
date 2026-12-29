// Dati dell'app: solo informazioni, nessuna logica.

// # I tipi di capo
// eleganza: da 1 (sportivo) a 5 (elegante). calore: da 0 (fresco) a 5 (caldissimo).
const tipiCapo = [
  { id: 'tshirt', etichetta: 'T-shirt', categoria: 'sopra', eleganza: 2, calore: 1 },
  { id: 'polo', etichetta: 'Polo', categoria: 'sopra', eleganza: 3, calore: 1 },
  { id: 'camicia', etichetta: 'Camicia', categoria: 'sopra', eleganza: 4, calore: 1 },
  { id: 'maglione', etichetta: 'Maglione', categoria: 'sopra', eleganza: 3, calore: 3 },
  { id: 'dolcevita', etichetta: 'Dolcevita', categoria: 'sopra', eleganza: 4, calore: 3 },
  { id: 'felpa', etichetta: 'Felpa', categoria: 'sopra', eleganza: 1, calore: 3 },
  { id: 'cardigan', etichetta: 'Cardigan corto', categoria: 'sopra', eleganza: 3, calore: 2 },
  { id: 'giaccaTuta', etichetta: 'Giacca della tuta', categoria: 'sopra', eleganza: 1, calore: 2 },
  { id: 'jeans', etichetta: 'Jeans', categoria: 'pantalone', eleganza: 2, calore: 2 },
  { id: 'chino', etichetta: 'Chino', categoria: 'pantalone', eleganza: 3, calore: 2 },
  { id: 'pantaloneElegante', etichetta: 'Pantalone elegante', categoria: 'pantalone', eleganza: 4, calore: 2 },
  { id: 'pantaloneSportivo', etichetta: 'Pantalone sportivo', categoria: 'pantalone', eleganza: 1, calore: 2 },
  { id: 'pantaloncini', etichetta: 'Pantaloncini', categoria: 'pantalone', eleganza: 1, calore: 0 },
  { id: 'gonna', etichetta: 'Gonna', categoria: 'pantalone', eleganza: 3, calore: 1 },
  { id: 'gonnaElegante', etichetta: 'Gonna elegante', categoria: 'pantalone', eleganza: 4, calore: 1 },
  { id: 'sneakers', etichetta: 'Sneakers', categoria: 'scarpe', eleganza: 2, calore: 0 },
  { id: 'stivaletti', etichetta: 'Stivaletti', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'anfibi', etichetta: 'Anfibi', categoria: 'scarpe', eleganza: 2, calore: 0 },
  { id: 'mocassini', etichetta: 'Mocassini', categoria: 'scarpe', eleganza: 4, calore: 0 },
  { id: 'ballerine', etichetta: 'Ballerine', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'tacchi', etichetta: 'Scarpe con tacco', categoria: 'scarpe', eleganza: 5, calore: 0 },
  { id: 'scarpeEleganti', etichetta: 'Scarpe eleganti', categoria: 'scarpe', eleganza: 5, calore: 0 },
  { id: 'giaccaJeans', etichetta: 'Giacca di jeans', categoria: 'giacca', eleganza: 2, calore: 2 },
  { id: 'cardiganLungo', etichetta: 'Cardigan lungo', categoria: 'giacca', eleganza: 3, calore: 3 },
  { id: 'bomber', etichetta: 'Bomber', categoria: 'giacca', eleganza: 2, calore: 3 },
  { id: 'piumino', etichetta: 'Piumino', categoria: 'giacca', eleganza: 2, calore: 5 },
  { id: 'blazer', etichetta: 'Blazer', categoria: 'giacca', eleganza: 4, calore: 2 },
  { id: 'cappotto', etichetta: 'Cappotto', categoria: 'giacca', eleganza: 4, calore: 5 }
];

/* eleganzaIdeale: l'eleganza media che cerchiamo per quell'occasione */
const occasioni = [
  { id: 'tempoLibero', etichetta: 'Tempo libero', eleganzaIdeale: 2, eleganzaMinima: 0 },
  { id: 'lavoro', etichetta: 'Lavoro', eleganzaIdeale: 3, eleganzaMinima: 2 },
  { id: 'cena', etichetta: 'Cena o serata', eleganzaIdeale: 3.8, eleganzaMinima: 2.8 }
];

// # Le funzioni sui dati

// Dal nome di un tipo (es. 'camicia') restituisce tutto il suo oggetto
const trovaTipo = (idTipo) => tipiCapo.find((tipo) => tipo.id === idTipo);
