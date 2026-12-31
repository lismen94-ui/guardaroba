// Dati dell'app: solo informazioni, nessuna logica.

// # I tipi di capo
// genere: m, f, mp, fp (maschile, femminile, plurali): serve per scrivere bene il nome.
// eleganza: da 1 (sportivo) a 5 (elegante). calore: da 0 (fresco) a 5 (caldissimo).
const tipiCapo = [
  { id: 'tshirt', etichetta: 'T-shirt', genere: 'f', categoria: 'sopra', eleganza: 2, calore: 1 },
  { id: 'polo', etichetta: 'Polo', genere: 'f', categoria: 'sopra', eleganza: 3, calore: 1 },
  { id: 'camicia', etichetta: 'Camicia', genere: 'f', categoria: 'sopra', eleganza: 4, calore: 1 },
  { id: 'maglione', etichetta: 'Maglione', genere: 'm', categoria: 'sopra', eleganza: 3, calore: 3 },
  { id: 'dolcevita', etichetta: 'Dolcevita', genere: 'm', categoria: 'sopra', eleganza: 4, calore: 3 },
  { id: 'felpa', etichetta: 'Felpa', genere: 'f', categoria: 'sopra', eleganza: 1, calore: 3 },
  { id: 'cardigan', etichetta: 'Cardigan corto', genere: 'm', categoria: 'sopra', eleganza: 3, calore: 2 },
  { id: 'giaccaTuta', etichetta: 'Giacca della tuta', genere: 'f', categoria: 'sopra', eleganza: 1, calore: 2 },
  { id: 'jeans', etichetta: 'Jeans', genere: 'mp', categoria: 'pantalone', eleganza: 2, calore: 2 },
  { id: 'chino', etichetta: 'Chino', genere: 'm', categoria: 'pantalone', eleganza: 3, calore: 2 },
  { id: 'pantaloneElegante', etichetta: 'Pantalone elegante', genere: 'm', categoria: 'pantalone', eleganza: 5, calore: 2 },
  { id: 'pantaloneSportivo', etichetta: 'Pantalone sportivo', genere: 'm', categoria: 'pantalone', eleganza: 1, calore: 2 },
  { id: 'pantaloncini', etichetta: 'Pantaloncini', genere: 'mp', categoria: 'pantalone', eleganza: 1, calore: 0 },
  { id: 'gonna', etichetta: 'Gonna', genere: 'f', categoria: 'pantalone', eleganza: 3, calore: 1 },
  { id: 'gonnaElegante', etichetta: 'Gonna elegante', genere: 'f', categoria: 'pantalone', eleganza: 4, calore: 1 },
  { id: 'sneakers', etichetta: 'Sneakers', genere: 'fp', categoria: 'scarpe', eleganza: 2, calore: 0 },
  { id: 'stivaletti', etichetta: 'Stivaletti', genere: 'mp', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'anfibi', etichetta: 'Anfibi', genere: 'mp', categoria: 'scarpe', eleganza: 2, calore: 0 },
  { id: 'mocassini', etichetta: 'Mocassini', genere: 'mp', categoria: 'scarpe', eleganza: 4, calore: 0 },
  { id: 'ballerine', etichetta: 'Ballerine', genere: 'fp', categoria: 'scarpe', eleganza: 3, calore: 0 },
  { id: 'tacchi', etichetta: 'Scarpe con tacco', genere: 'fp', categoria: 'scarpe', eleganza: 5, calore: 0 },
  { id: 'scarpeEleganti', etichetta: 'Scarpe eleganti', genere: 'fp', categoria: 'scarpe', eleganza: 5, calore: 0 },
  { id: 'giaccaJeans', etichetta: 'Giacca di jeans', genere: 'f', categoria: 'giacca', eleganza: 2, calore: 2 },
  { id: 'cardiganLungo', etichetta: 'Cardigan lungo', genere: 'm', categoria: 'giacca', eleganza: 3, calore: 3 },
  { id: 'giaccaPelle', etichetta: 'Giacca di pelle', genere: 'f', categoria: 'giacca', eleganza: 3, calore: 3 },
  { id: 'bomber', etichetta: 'Bomber', genere: 'm', categoria: 'giacca', eleganza: 2, calore: 3 },
  { id: 'piumino', etichetta: 'Piumino', genere: 'm', categoria: 'giacca', eleganza: 2, calore: 5 },
  { id: 'blazer', etichetta: 'Blazer', genere: 'm', categoria: 'giacca', eleganza: 4, calore: 2 },
  { id: 'cappotto', etichetta: 'Cappotto', genere: 'm', categoria: 'giacca', eleganza: 4, calore: 5 }
];

/* eleganzaIdeale: l'eleganza media che cerchiamo per quell'occasione */
const occasioni = [
  { id: 'tempoLibero', etichetta: 'Tempo libero', eleganzaIdeale: 2, eleganzaMinima: 0, scarpeVietate: [] },
  { id: 'lavoro', etichetta: 'Lavoro', eleganzaIdeale: 3, eleganzaMinima: 2, scarpeVietate: [] },
  { id: 'cena', etichetta: 'Cena o serata', eleganzaIdeale: 3.8, eleganzaMinima: 2.8, scarpeVietate: ['sneakers', 'anfibi'] }
];

// # Le funzioni sui dati

// Dal nome di un tipo (es. 'camicia') restituisce tutto il suo oggetto
const trovaTipo = (idTipo) => tipiCapo.find((tipo) => tipo.id === idTipo);
