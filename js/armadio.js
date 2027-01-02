// Armadio: disegna gli scomparti con aste, grucce e ripiani, e li fa sfogliare con il dito.

// # I dati dell'armadio

// Gli scomparti dall'alto in basso. Sull'asta i capi sono appesi, sul ripiano sono appoggiati
const scomparti = [
  { categoria: 'sopra', tipo: 'asta' },
  { categoria: 'giacca', tipo: 'asta' },
  { categoria: 'vestito', tipo: 'asta' },
  { categoria: 'pantalone', tipo: 'asta' },
  { categoria: 'borsa', tipo: 'ripiano' },
  { categoria: 'accessorio', tipo: 'ripiano' },
  { categoria: 'scarpe', tipo: 'ripiano' },
  { categoria: 'riposo', tipo: 'asta' }
];

// La gruccia normale, e quella con le mollette per pantaloni e gonne
const gruccia = `<svg class="gruccia" viewBox="0 0 120 62" aria-hidden="true">
  <path d="M52 12 a9 9 0 1 1 11 9 q-3 1 -3 7" fill="none" stroke="#6d6f70" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 26 q5 0 10 4 L112 50 q5 4 1 8 q-3 3 -8 1 L60 42 L15 59 q-5 2 -8 -1 q-4 -4 1 -8 L50 30 q5 -4 10 -4" fill="#c89a68"/>
</svg>`;
const grucciaConMollette = `<svg class="gruccia mollette" viewBox="0 0 120 62" aria-hidden="true">
  <path d="M52 12 a9 9 0 1 1 11 9 q-3 1 -3 12" fill="none" stroke="#6d6f70" stroke-width="3" stroke-linecap="round"/>
  <path d="M24 35 H96" stroke="#6d6f70" stroke-width="4" stroke-linecap="round"/>
  <path d="M32 31 h10 v24 h-10 z M78 31 h10 v24 h-10 z" fill="#c89a68"/>
</svg>`;

const capiDavanti = {}; // per ogni categoria, l'id del capo che si stava guardando
const scompartiAperti = {}; // true se di quella categoria si vedono tutti i capi insieme

// # Sfogliare

// Quanto un capo è lontano dal centro: 0 = davanti, 1 = il primo alla sua destra
const calcolaDistanza = (fila, posto) => {
  const centro = fila.scrollLeft + fila.clientWidth / 2;
  return (posto.offsetLeft + posto.offsetWidth / 2 - centro) / posto.offsetWidth;
};

/*
  giraCapi: il capo al centro guarda verso di te, gli altri stanno di taglio

  STEPS
  1 - Se la fila è nascosta non c'è niente da misurare: fermati
  2 - Calcola la distanza di ogni capo dal centro
  3 - Passa al CSS quanto girarlo con la variabile --giro, da -1 a 1
  4 - Chi è più vicino al centro sta sopra agli altri
  5 - Scrivi sotto il nome del capo davanti
*/
const giraCapi = (fila, cartellino, idCategoria) => {
  if (fila.clientWidth === 0) {
    return;
  }
  let davanti = null;
  let distanzaMinima = Infinity;

  // Prima si misura tutto e poi si cambia lo stile: alternare le due cose rallenta
  const misure = [...fila.children].map((posto) => ({ posto: posto, distanza: calcolaDistanza(fila, posto) }));
  misure.forEach(({ posto, distanza }) => {
    posto.style.setProperty('--giro', Math.max(-1, Math.min(1, distanza)).toFixed(3));
    posto.style.zIndex = 100 - Math.min(99, Math.round(Math.abs(distanza) * 2));
    if (Math.abs(distanza) < distanzaMinima) {
      distanzaMinima = Math.abs(distanza);
      davanti = posto;
    }
  });

  misure.forEach(({ posto }) => posto.classList.toggle('davanti', posto === davanti));
  cartellino.textContent = davanti.dataset.nome;
  capiDavanti[idCategoria] = davanti.dataset.id;
};

const portaDavanti = (fila, posto, comportamento) => {
  fila.scrollTo({
    left: posto.offsetLeft + posto.offsetWidth / 2 - fila.clientWidth / 2,
    behavior: comportamento
  });
};

// # Costruire l'armadio

/*
  creaPosto: un capo sulla sua gruccia, oppure appoggiato al ripiano.
  Toccando un capo di taglio lo si porta davanti. Toccando quello davanti si apre.
*/
const creaPosto = (capo, tipoScomparto, alTocco) => {
  const posto = document.createElement('button');
  posto.type = 'button';
  posto.className = 'posto';
  posto.dataset.id = capo.id;
  posto.dataset.nome = capo.nome;

  const appeso = document.createElement('span');
  appeso.className = 'appeso';
  if (tipoScomparto === 'asta') {
    const conMollette = trovaTipo(capo.tipo).categoria === 'pantalone';
    appeso.innerHTML = conMollette ? grucciaConMollette : gruccia;
  }
  const immagine = document.createElement('img');
  immagine.src = capo.disegno;
  immagine.alt = '';
  immagine.draggable = false;
  appeso.append(immagine);

  // textContent e non innerHTML: così un testo scritto dall'utente non può diventare codice
  const nome = document.createElement('span');
  nome.className = 'nome-posto';
  nome.textContent = capo.nome;
  posto.append(appeso, nome);

  posto.addEventListener('click', (evento) => {
    const fila = posto.parentElement;
    const diTaglio = tipoScomparto === 'asta' && !posto.classList.contains('davanti');
    const daTastiera = evento.detail === 0;
    if (diTaglio && !daTastiera && !scompartiAperti[trovaTipo(capo.tipo).categoria]) {
      portaDavanti(fila, posto, 'smooth');
    } else {
      alTocco(capo);
    }
  });
  return posto;
};

/*
  creaScomparto

  STEPS
  1 - La mensola di legno con il nome della categoria e quanti capi ci sono
  2 - La fila dei capi, che si scorre di lato
  3 - Il cartellino con il nome del capo davanti
  4 - "Vedi tutti" apre la fila e mostra i capi uno accanto all'altro
*/
const creaScomparto = (scomparto, categoria, capi, alTocco) => {
  const sezione = document.createElement('section');
  sezione.className = 'scomparto ' + scomparto.tipo;

  const mensola = document.createElement('div');
  mensola.className = 'mensola';
  const titolo = document.createElement('h2');
  titolo.textContent = `${categoria.etichetta} (${capi.length})`;
  mensola.append(titolo);

  const fila = document.createElement('div');
  fila.className = 'fila';
  capi.forEach((capo) => fila.append(creaPosto(capo, scomparto.tipo, alTocco)));

  const cartellino = document.createElement('p');
  cartellino.className = 'cartellino';

  const aggiorna = () => giraCapi(fila, cartellino, categoria.id);
  const sistema = () => {
    const aperto = Boolean(scompartiAperti[categoria.id]);
    sezione.classList.toggle('aperto', aperto);
    if (!aperto) {
      // La prima volta si parte dal capo di mezzo, così l'asta è piena da tutti e due i lati
      const posti = [...fila.children];
      const ultimo = posti.find((posto) => posto.dataset.id === capiDavanti[categoria.id]);
      portaDavanti(fila, ultimo || posti[Math.floor((posti.length - 1) / 2)], 'instant');
      aggiorna();
    }
  };

  if (capi.length > 3) {
    const bottone = document.createElement('button');
    bottone.type = 'button';
    bottone.textContent = scompartiAperti[categoria.id] ? 'Sfoglia' : 'Vedi tutti';
    bottone.addEventListener('click', () => {
      scompartiAperti[categoria.id] = !scompartiAperti[categoria.id];
      bottone.textContent = scompartiAperti[categoria.id] ? 'Sfoglia' : 'Vedi tutti';
      sistema();
    });
    mensola.append(bottone);
  } else {
    scompartiAperti[categoria.id] = false;
  }

  // requestAnimationFrame aspetta il prossimo disegno dello schermo: un solo calcolo per volta
  let inAttesa = false;
  fila.addEventListener('scroll', () => {
    if (!inAttesa && !scompartiAperti[categoria.id]) {
      inAttesa = true;
      requestAnimationFrame(() => {
        inAttesa = false;
        aggiorna();
      });
    }
  });

  sezione.append(mensola, fila, cartellino);
  // Quando la fila compare o cambia larghezza (anche girando il telefono) si rimette a posto.
  // Solo la larghezza: l'altezza cambia anche con un nome su due righe, e interromperebbe lo swipe
  let larghezza = 0;
  new ResizeObserver(() => {
    if (sezione.clientWidth !== larghezza) {
      larghezza = sezione.clientWidth;
      if (larghezza > 0) {
        sistema();
      }
    }
  }).observe(sezione);
  return sezione;
};
