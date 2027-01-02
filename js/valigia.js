// Valigia: pochi capi che si abbinano tra loro, per i giorni che stai via.
// In dati.valigia: { partenza, temperatura, giorni: [{ occasione, posti }], presi: [id] }

/*
  preparaValigia

  STEPS
  1 - Decidi l'occasione di ogni giorno: le cene sono distribuite nel viaggio
  2 - Giorno per giorno scegli l'outfit migliore, ma ogni capo nuovo da portare costa punti:
      le scarpe e le giacche tanto, perché pesano, le maglie poco
  3 - La stessa maglia costa di più ogni volta che si ripete, e lo stesso outfit non torna
*/
const preparaValigia = (quantiGiorni, quanteCene, lavoro, temperatura) => {
  const costi = { sopra: 9, pantalone: 30, scarpe: 42, giacca: 32, vestito: 14 };
  const classifiche = {};
  const trovaClassifica = (occasione) => {
    if (!classifiche[occasione]) {
      classifiche[occasione] = creaClassifica(dati, { occasione: occasione, temperatura: temperatura, idCapoFisso: '', oggi: calcolaOggi() }).slice(0, 400);
    }
    return classifiche[occasione];
  };

  const presi = new Set(); // un Set tiene ogni id una volta sola
  const volteSopra = {};
  const firme = [];
  const giorni = [];
  for (let numero = 0; numero < quantiGiorni; numero = numero + 1) {
    const cena = Math.floor((numero + 1) * quanteCene / quantiGiorni) > Math.floor(numero * quanteCene / quantiGiorni);
    const base = lavoro ? 'lavoro' : 'tempoLibero';
    const occasione = cena && trovaClassifica('cena').length > 0 ? 'cena' : base;

    let migliore = null;
    let puntiMigliori = -Infinity;
    trovaClassifica(occasione).forEach((risultato) => {
      let punti = risultato.punteggio;
      elencaCapi(risultato.outfit).forEach((capo) => {
        if (!presi.has(capo.id)) {
          punti = punti - costi[trovaTipo(capo.tipo).categoria];
        }
      });
      punti = punti - 16 * (volteSopra[risultato.outfit.sopra.id] || 0);
      if (firme.includes(creaFirma(risultato.outfit))) {
        punti = punti - 60;
      }
      if (punti > puntiMigliori) {
        migliore = risultato.outfit;
        puntiMigliori = punti;
      }
    });
    if (migliore) {
      elencaCapi(migliore).forEach((capo) => presi.add(capo.id));
      volteSopra[migliore.sopra.id] = (volteSopra[migliore.sopra.id] || 0) + 1;
      firme.push(creaFirma(migliore));
      giorni.push({ occasione: occasione, posti: comprimiOutfit(migliore) });
    }
  }
  return giorni;
};

const aggiungiGiorni = (data, quanti) => {
  const giorno = new Date(`${data}T12:00`);
  giorno.setDate(giorno.getDate() + quanti);
  return giorno.toLocaleDateString('sv');
};

// Il modulo da compilare
const creaModuloValigia = () => {
  const modulo = document.createElement('form');
  modulo.className = 'pagina modulo-valigia';
  modulo.innerHTML = `
    <h2>Preparo la valigia</h2>
    <label>Parti il <input type="date" name="partenza" required></label>
    <label>Quanti giorni stai via? <input type="number" name="giorni" min="1" max="14" value="4" required></label>
    <label>Quanti gradi ci saranno? <input type="number" name="temperatura" min="-15" max="45" required></label>
    <label>Quante cene o serate? <input type="number" name="cene" min="0" max="14" value="1" required></label>
    <label>Di giorno <select name="lavoro"><option value="">Vacanza</option><option value="si">Lavoro</option></select></label>
    <button type="submit" class="principale">Prepara</button>`;
  const campi = modulo.elements;
  campi.partenza.value = calcolaOggi();
  campi.partenza.min = calcolaOggi();
  campi.temperatura.value = inputTemperatura.value;
  modulo.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const giorni = preparaValigia(Number(campi.giorni.value), Number(campi.cene.value), campi.lavoro.value === 'si', Number(campi.temperatura.value));
    if (giorni.length === 0) {
      messaggioIdee.textContent = 'Con questa temperatura non trovo outfit. Prova a cambiarla, o aggiungi qualche capo.';
      return;
    }
    dati.valigia = { partenza: campi.partenza.value, temperatura: Number(campi.temperatura.value), giorni: giorni, presi: [] };
    await salvaEStampa();
    mostraIdea('valigia');
  });
  return modulo;
};

/*
  stampaValigia

  STEPS
  1 - Se non c'è una valigia, mostra il modulo
  2 - Altrimenti l'elenco dei capi da mettere dentro, con la spunta
  3 - Poi gli outfit giorno per giorno
*/
const stampaValigia = () => {
  const valigia = dati.valigia;
  const giorni = valigia
    ? valigia.giorni.map((giorno) => ({ ...giorno, outfit: ricostruisciOutfit(giorno.posti) })).filter((giorno) => giorno.outfit)
    : [];
  if (giorni.length === 0) {
    contenutoIdee.append(creaModuloValigia());
    return;
  }

  const capi = [];
  giorni.forEach((giorno) => elencaTutto(giorno.outfit).forEach((capo) => {
    if (!capi.includes(capo)) {
      capi.push(capo);
    }
  }));

  const pagina = document.createElement('div');
  pagina.className = 'pagina';
  const titolo = document.createElement('h2');
  titolo.textContent = `${capi.length} capi per ${giorni.length === 1 ? '1 giorno' : `${giorni.length} giorni`}`;
  const conto = document.createElement('p');
  conto.setAttribute('role', 'status');
  const scriviConto = () => {
    const dentro = capi.filter((capo) => valigia.presi.includes(capo.id)).length;
    conto.textContent = dentro === capi.length ? 'Tutto dentro: buon viaggio!' : `Tocca un capo quando l'hai messo in valigia: ${dentro} di ${capi.length}.`;
  };
  const griglia = document.createElement('div');
  griglia.className = 'griglia-scelte';
  ordinaCapi(capi).forEach((capo) => {
    const scelta = creaBottone('', async () => {
      const preso = valigia.presi.includes(capo.id);
      valigia.presi = preso ? valigia.presi.filter((id) => id !== capo.id) : [...valigia.presi, capo.id];
      aggiorna();
      await salvaDati(dati);
    });
    scelta.className = 'scelta da-prendere';
    const immagine = creaImmagine(capo);
    immagine.alt = '';
    const nome = document.createElement('span');
    nome.textContent = capo.nome;
    scelta.append(immagine, nome);
    const aggiorna = () => {
      const preso = valigia.presi.includes(capo.id);
      scelta.classList.toggle('preso', preso);
      scelta.setAttribute('aria-pressed', preso);
      scriviConto();
    };
    griglia.append(scelta);
    aggiorna();
  });
  const bottoni = document.createElement('div');
  bottoni.className = 'bottoni';
  const calendario = creaBottone('Metti tutto in calendario', async () => {
    const piani = { ...(dati.piani || {}) };
    giorni.forEach((giorno, numero) => {
      piani[aggiungiGiorni(valigia.partenza, numero)] = giorno.posti;
    });
    dati.piani = piani;
    messaggioIdee.textContent = await salvaEStampa() ? 'Fatto: li trovi in Calendario.' : 'Non sono riuscito a salvare.';
    stampaPromemoriaOggi();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  const nuova = creaBottone('Nuova valigia', async () => {
    dati.valigia = null;
    await salvaEStampa();
    mostraIdea('valigia');
  });
  bottoni.append(calendario, nuova);
  pagina.append(titolo, conto, griglia, bottoni);

  const outfit = document.createElement('div');
  outfit.className = 'griglia-outfit';
  giorni.forEach((giorno, numero) => {
    const data = new Date(`${aggiungiGiorni(valigia.partenza, numero)}T12:00`).toLocaleDateString('it', { weekday: 'short', day: 'numeric', month: 'short' });
    const nomeOccasione = occasioni.find((occasione) => occasione.id === giorno.occasione).etichetta;
    outfit.append(creaMiniOutfit(giorno.outfit, `${data}: ${nomeOccasione.toLowerCase()}`, () => apriOutfit(giorno.outfit)));
  });
  contenutoIdee.append(pagina, outfit);
};
