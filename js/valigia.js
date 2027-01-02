// Valigia: pochi capi che si abbinano tra loro, per i giorni che stai via.
// In dati.valigia: { partenza, temperatura, giorni: [{ occasione, posti }], presi: [id] }

// Le parti che si notano di più: se si ripetono, sembra lo stesso outfit
const elencaSopra = (outfit) => [outfit.sopra, outfit.strato].filter((capo) => capo).map((capo) => capo.id);

/*
  scegliPerGiorno: l'outfit migliore per un giorno, sapendo cosa si mette negli altri

  STEPS
  1 - Conta quante volte ogni capo è già usato negli altri giorni
  2 - Regola fissa: tieni solo gli outfit con le maglie usate meno. Finché ce n'è una nuova, non si ripete
  3 - Tra quelli rimasti togli punti se pantalone e giacca sono gli stessi del giorno prima o dopo
  4 - Solo alla fine conta il peso: un paio di scarpe o una giacca in più costano, una maglia quasi niente
*/
const scegliPerGiorno = (occasione, temperatura, altriGiorni, vicini, firmeVietate) => {
  const costi = { sopra: 2, pantalone: 12, scarpe: 26, giacca: 18, vestito: 4 };
  const usi = {};
  altriGiorni.forEach((outfit) => elencaCapi(outfit).forEach((capo) => {
    usi[capo.id] = (usi[capo.id] || 0) + 1;
  }));
  const contaRipetizioni = (outfit) => Math.max(...elencaSopra(outfit).map((id) => usi[id] || 0));

  const possibili = creaClassifica(dati, { occasione: occasione, temperatura: temperatura, idCapoFisso: '', oggi: calcolaOggi() })
    .filter((risultato) => !firmeVietate.includes(creaFirma(risultato.outfit)));
  if (possibili.length === 0) {
    return null;
  }
  const minimo = Math.min(...possibili.map((risultato) => contaRipetizioni(risultato.outfit)));

  let migliore = null;
  let puntiMigliori = -Infinity;
  possibili.filter((risultato) => contaRipetizioni(risultato.outfit) === minimo).forEach(({ outfit, punteggio }) => {
    let punti = punteggio;
    elencaCapi(outfit).forEach((capo) => {
      if (!usi[capo.id]) {
        punti = punti - costi[trovaTipo(capo.tipo).categoria];
      }
    });
    vicini.forEach((vicino) => {
      const stessoCapo = (posto) => outfit[posto] && vicino[posto] && outfit[posto].id === vicino[posto].id;
      punti = punti - (stessoCapo('pantalone') ? 30 : 0) - (stessoCapo('giacca') ? 22 : 0);
    });
    if (punti > puntiMigliori) {
      migliore = outfit;
      puntiMigliori = punti;
    }
  });
  return migliore;
};

/*
  preparaValigia

  STEPS
  1 - Decidi l'occasione di ogni giorno: le cene sono distribuite nel viaggio
  2 - Giorno per giorno scegli un outfit diverso dai precedenti
  3 - Se per la cena non c'è niente, usa l'occasione del giorno
*/
const preparaValigia = (quantiGiorni, quanteCene, lavoro, temperatura) => {
  const giorni = [];
  const scelti = [];
  for (let numero = 0; numero < quantiGiorni; numero = numero + 1) {
    const cena = Math.floor((numero + 1) * quanteCene / quantiGiorni) > Math.floor(numero * quanteCene / quantiGiorni);
    const diGiorno = lavoro ? 'lavoro' : 'tempoLibero';
    const firme = scelti.map(creaFirma);
    const vicini = scelti.slice(-1);
    // Se gli outfit diversi sono finiti si accetta di ripeterne uno
    const trova = (occasione) => scegliPerGiorno(occasione, temperatura, scelti, vicini, firme);
    let occasione = cena ? 'cena' : diGiorno;
    let outfit = trova(occasione);
    if (!outfit && cena) {
      occasione = diGiorno;
      outfit = trova(occasione);
    }
    outfit = outfit || scegliPerGiorno(diGiorno, temperatura, scelti, vicini, []);
    if (outfit) {
      scelti.push(outfit);
      giorni.push({ occasione: occasione, posti: comprimiOutfit(outfit) });
    }
  }
  return giorni;
};

/*
  cambiaGiorno: un altro outfit per un giorno solo. Quelli già visti non tornano.
*/
const cambiaGiorno = async (numero) => {
  const giorno = dati.valigia.giorni[numero];
  const altri = dati.valigia.giorni.map((elemento) => ricostruisciOutfit(elemento.posti));
  const visti = [...(giorno.visti || []), creaFirma(altri[numero])];
  const vicini = [altri[numero - 1], altri[numero + 1]].filter((outfit) => outfit);
  const restanti = altri.filter((outfit, indice) => outfit && indice !== numero);
  // Conta come usato anche l'outfit di adesso: così cambia la maglia, non solo le scarpe
  const trova = (vietati) => scegliPerGiorno(giorno.occasione, dati.valigia.temperatura, [...restanti, altri[numero]], vicini, [...restanti.map(creaFirma), ...vietati]);
  const nuovo = trova(visti) || trova(visti.slice(-1)); // finiti tutti, si ricomincia
  if (!nuovo) {
    return null;
  }
  giorno.visti = trova(visti) ? visti : [];
  giorno.posti = comprimiOutfit(nuovo);
  await salvaEStampa();
  return nuovo;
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
    ? valigia.giorni.map((giorno, numero) => ({ ...giorno, numero: numero, outfit: ricostruisciOutfit(giorno.posti) })).filter((giorno) => giorno.outfit)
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
    giorni.forEach((giorno) => {
      piani[aggiungiGiorni(valigia.partenza, giorno.numero)] = giorno.posti;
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
  pagina.append(titolo, conto);

  // Se i capi non bastano, meglio dirlo che far sembrare uno sbaglio le ripetizioni
  const maglie = giorni.flatMap((giorno) => elencaSopra(giorno.outfit));
  if (new Set(maglie).size < maglie.length) {
    const avviso = document.createElement('p');
    avviso.className = 'avviso';
    avviso.textContent = `Con ${valigia.temperatura} gradi non hai abbastanza maglie diverse per tutti i giorni: qualcuna si ripete, abbinata in un altro modo.`;
    pagina.append(avviso);
  }
  pagina.append(griglia, bottoni);

  const outfit = document.createElement('div');
  outfit.className = 'griglia-outfit';
  giorni.forEach((giorno) => {
    const data = new Date(`${aggiungiGiorni(valigia.partenza, giorno.numero)}T12:00`).toLocaleDateString('it', { weekday: 'short', day: 'numeric', month: 'short' });
    const nomeOccasione = occasioni.find((occasione) => occasione.id === giorno.occasione).etichetta;
    outfit.append(creaMiniOutfit(giorno.outfit, `${data}: ${nomeOccasione.toLowerCase()}`, () => {
      const cambia = creaBottone('Un altro per questo giorno', async () => {
        const nuovo = await cambiaGiorno(giorno.numero);
        mostraIdea('valigia');
        if (nuovo) {
          apriOutfit(nuovo, [cambia]);
        } else {
          cambia.disabled = true;
          cambia.textContent = 'Non ne ho altri per questo tempo';
        }
      });
      apriOutfit(giorno.outfit, [cambia]);
    }));
  });
  const aiuto = document.createElement('p');
  aiuto.className = 'aiuto-palco';
  aiuto.textContent = 'Un giorno non ti convince? Toccalo e cambialo';
  contenutoIdee.append(outfit, aiuto, pagina);
};
