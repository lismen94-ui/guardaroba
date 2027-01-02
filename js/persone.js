// Persone: ognuno ha il suo armadio, con preferiti, calendario e valigia separati.
// Cambiare persona vuol dire cambiare cassetto nell'archivio: il resto dell'app non se ne accorge.

const bottonePersona = document.getElementById('bottone-persona');
const diChi = document.getElementById('di-chi');
const finestraPersone = document.getElementById('finestra-persone');
const elencoPersone = document.getElementById('elenco-persone');
const formPersona = document.getElementById('form-persona');
const nomePersona = document.getElementById('nome-persona');
const tipoPersona = document.getElementById('tipo-persona');
const nascitaPersona = document.getElementById('nascita-persona');
const messaggioPersone = document.getElementById('messaggio-persone');

let persone = { attiva: 'io', elenco: [{ id: 'io', nome: 'Io', tipo: 'donna' }] };
let personaInModifica = null; // null = se ne sta aggiungendo una nuova

const trovaPersona = (id = idPersona) => persone.elenco.find((persona) => persona.id === id) || persone.elenco[0];

// Gli anni, più o meno: sapendo solo l'anno di nascita si può sbagliare di uno
const calcolaEta = (persona) => (persona.nascita ? new Date().getFullYear() - persona.nascita : null);

// # Mostrare chi è

const stampaPersona = () => {
  const persona = trovaPersona();
  bottonePersona.textContent = persona.nome.charAt(0).toUpperCase();
  bottonePersona.setAttribute('aria-label', `Armadio di ${persona.nome}. Cambia persona`);
  // Con una persona sola non c'è bisogno di dire di chi è
  const daDire = persone.elenco.length > 1;
  diChi.textContent = daDire ? ` con ${persona.nome}` : '';
  diChi.parentElement.classList.toggle('con-nome', daDire);

  impostaRegole(persona.tipo); // dati.js
  const scelta = selectOccasione.value;
  selectOccasione.innerHTML = '';
  occasioni.forEach((occasione) => aggiungiOpzione(selectOccasione, occasione.id, occasione.etichetta));
  selectOccasione.value = scelta || occasioni[0].id;
};

const preparaPersone = async () => {
  const salvate = await leggiPersone();
  if (salvate && Array.isArray(salvate.elenco) && salvate.elenco.length > 0) {
    persone = salvate;
  }
  idPersona = trovaPersona(persone.attiva).id;
  stampaPersona();
};

/*
  cambiaPersona

  STEPS
  1 - Ricorda chi è quella attiva
  2 - Azzera quello che riguardava l'altra: capo di partenza, outfit in creazione, capo in prova
  3 - Leggi il suo armadio e aggiorna la pagina
*/
const cambiaPersona = async (id) => {
  idPersona = id;
  persone.attiva = id;
  await salvaPersone(persone);
  stampaPersona();
  selectCapoFisso.value = '';
  scelteAttuali = null;
  outfitInCreazione = null;
  chiudiProva('');
  await apriArmadio();
  if (!document.getElementById('idee').classList.contains('nascosto')) {
    mostraIdea(ideaAttuale);
  }
};

// # La finestra

const aggiornaCampiPersona = () => {
  const bambino = tipoPersona.value === 'bambino';
  document.getElementById('campo-nascita').classList.toggle('nascosto', !bambino);
  document.getElementById('aiuto-bambino').classList.toggle('nascosto', !bambino);
};

const apriFormPersona = (persona) => {
  personaInModifica = persona;
  document.getElementById('titolo-persona').textContent = persona ? `Modifica ${persona.nome}` : 'Aggiungi una persona';
  nomePersona.value = persona && persona.nome !== 'Io' ? persona.nome : '';
  tipoPersona.value = persona ? persona.tipo : 'bambino';
  nascitaPersona.value = persona && persona.nascita ? persona.nascita : '';
  nascitaPersona.max = new Date().getFullYear();
  nascitaPersona.min = new Date().getFullYear() - 18;
  messaggioPersone.textContent = '';
  // Il primo armadio non si elimina: è quello di chi usa l'app
  document.getElementById('elimina-persona').classList.toggle('nascosto', !persona || persona.id === 'io');
  aggiornaCampiPersona();
  formPersona.classList.remove('nascosto');
};

const stampaElencoPersone = () => {
  elencoPersone.innerHTML = '';
  formPersona.classList.add('nascosto');
  persone.elenco.forEach((persona) => {
    const riga = document.createElement('div');
    riga.className = 'riga-persona';
    const scegli = creaBottone(persona.nascita ? `${persona.nome} (${persona.nascita})` : persona.nome, async () => {
      finestraPersone.close();
      if (persona.id !== idPersona) {
        await cambiaPersona(persona.id);
      }
    });
    scegli.classList.toggle('attivo', persona.id === idPersona);
    scegli.setAttribute('aria-pressed', persona.id === idPersona);
    const modifica = creaBottone('Modifica', () => apriFormPersona(persona));
    modifica.className = 'bottone-testo';
    modifica.setAttribute('aria-label', `Modifica ${persona.nome}`);
    riga.append(scegli, modifica);
    elencoPersone.append(riga);
  });
  elencoPersone.append(creaBottone('+ Aggiungi una persona', () => apriFormPersona(null)));
};

const apriPersone = () => {
  stampaElencoPersone();
  finestraPersone.showModal();
};

const salvaPersona = async (evento) => {
  evento.preventDefault();
  const nome = nomePersona.value.trim();
  const bambino = tipoPersona.value === 'bambino';
  if (nome === '') {
    messaggioPersone.textContent = 'Scrivi un nome.';
    return;
  }
  const scritta = { nome: nome, tipo: tipoPersona.value };
  if (bambino && nascitaPersona.value !== '') {
    scritta.nascita = Number(nascitaPersona.value);
  }

  const prima = persone.elenco;
  const nuova = personaInModifica ? null : { id: crypto.randomUUID(), ...scritta };
  persone.elenco = nuova
    ? [...prima, nuova]
    : prima.map((persona) => (persona.id === personaInModifica.id ? { id: persona.id, ...scritta } : persona));
  if (!await salvaPersone(persone)) {
    persone.elenco = prima;
    messaggioPersone.textContent = 'Non sono riuscito a salvare.';
    return;
  }
  finestraPersone.close();
  if (nuova) {
    await cambiaPersona(nuova.id);
  } else {
    stampaPersona();
    proponiOutfit();
  }
};

const eliminaPersona = async () => {
  const persona = personaInModifica;
  if (!confirm(`Eliminare l'armadio di ${persona.nome}, con tutti i suoi capi? Non si può annullare.`)) {
    return;
  }
  persone.elenco = persone.elenco.filter((elemento) => elemento.id !== persona.id);
  finestraPersone.close();
  await cancellaCassetto(persona.id);
  await cambiaPersona(idPersona === persona.id ? 'io' : idPersona);
  await salvaDati(dati); // toglie anche i disegni rimasti senza padrone
};

// # Mettere da parte e passare un capo

const mettiDaParte = async (capo) => {
  dati.capi = dati.capi.filter((elemento) => elemento.id !== capo.id);
  dati.daParte = [capo, ...(dati.daParte || [])];
  const salvato = await salvaEStampa();
  proponiOutfit();
  return salvato;
};

const riprendiCapo = async (capo) => {
  dati.daParte = dati.daParte.filter((elemento) => elemento.id !== capo.id);
  dati.capi = [...dati.capi, capo];
  await salvaEStampa();
  proponiOutfit();
};

/*
  passaCapo: dà un capo messo da parte a un'altra persona

  STEPS
  1 - Prima scrivilo nell'armadio di chi lo riceve
  2 - Solo se è riuscito, toglilo da qui: se qualcosa si rompe a metà, meglio averne due che nessuno
*/
const passaCapo = async (capo, id) => {
  const altroArmadio = await leggiDati(id);
  const { completo, ...capoLibero } = capo; // il completo di prima lì non c'è
  altroArmadio.capi = [...altroArmadio.capi, { ...capoLibero, aggiunto: calcolaOggi() }];
  if (!await salvaDati(altroArmadio, [], id)) {
    return false;
  }
  dati.daParte = dati.daParte.filter((elemento) => elemento.id !== capo.id);
  return salvaEStampa();
};

// La parte "Messi da parte" della pagina Riscopri
const creaMessiDaParte = () => {
  const pagina = document.createElement('div');
  pagina.className = 'pagina';
  const titolo = document.createElement('h2');
  titolo.textContent = 'Messi da parte';
  pagina.append(titolo);
  if ((dati.daParte || []).length === 0) {
    const vuoto = document.createElement('p');
    vuoto.textContent = 'Un capo non va più bene? Aprilo dall\'Armadio e premi "Mettilo da parte". Lo ritrovi qui, e puoi passarlo a un\'altra persona.';
    pagina.append(vuoto);
    return pagina;
  }
  dati.daParte.forEach((capo) => {
    const riga = document.createElement('div');
    riga.className = 'riga-riconosciuto';
    const testi = document.createElement('div');
    const nome = document.createElement('h3');
    nome.textContent = capo.taglia ? `${capo.nome}, taglia ${capo.taglia}` : capo.nome;
    const bottoni = document.createElement('div');
    bottoni.className = 'bottoni';
    bottoni.append(creaBottone('Rimettilo', async () => {
      await riprendiCapo(capo);
      mostraIdea('riscopri');
    }));
    persone.elenco.filter((persona) => persona.id !== idPersona).forEach((persona) => {
      bottoni.append(creaBottone(`Passa a ${persona.nome}`, async () => {
        const passato = await passaCapo(capo, persona.id);
        mostraIdea('riscopri');
        messaggioIdee.textContent = passato ? `${capo.nome} ora è nell'armadio di ${persona.nome}.` : 'Non sono riuscito a spostarlo.';
      }));
    });
    testi.append(nome, bottoni);
    riga.append(creaImmagine(capo), testi);
    pagina.append(riga);
  });
  return pagina;
};

// # La copia di sicurezza con tutte le persone

// Con una persona sola il file è fatto come sempre
const preparaCopia = async () => {
  if (persone.elenco.length === 1) {
    return dati;
  }
  const armadi = [];
  for (const persona of persone.elenco) {
    armadi.push({ id: persona.id, dati: persona.id === idPersona ? dati : await leggiDati(persona.id) });
  }
  return { persone: persone.elenco, armadi: armadi };
};

/*
  ripristinaPersone

  STEPS
  1 - Controlla che ogni armadio della copia sia valido, prima di toccare qualcosa
  2 - Chiedi conferma: sostituisce tutti gli armadi
  3 - Scrivi gli armadi uno per uno, poi l'elenco delle persone
*/
const ripristinaPersone = async (copia) => {
  const validi = Array.isArray(copia.persone)
    && copia.armadi.some((armadio) => armadio.id === 'io')
    && copia.armadi.every((armadio) => verificaDati(armadio.dati) && copia.persone.some((persona) => persona.id === armadio.id && typeof persona.nome === 'string'));
  if (!validi) {
    messaggioArmadio.textContent = 'Questo file non è una copia valida del guardaroba.';
    return;
  }
  if (!confirm(`La copia contiene gli armadi di ${copia.persone.map((persona) => persona.nome).join(', ')} e sostituirà tutti quelli di adesso. Continuare?`)) {
    return;
  }
  for (const armadio of copia.armadi) {
    armadio.dati.daCopiare = 0;
    if (!await salvaDati(armadio.dati, elencaConDisegno(armadio.dati).map((capo) => capo.id), armadio.id)) {
      messaggioArmadio.textContent = 'Non sono riuscito a ripristinare tutto: forse non c\'è abbastanza memoria.';
      return;
    }
  }
  const spariti = persone.elenco.filter((persona) => !copia.persone.some((elemento) => elemento.id === persona.id));
  for (const persona of spariti) {
    await cancellaCassetto(persona.id);
  }
  persone = { attiva: 'io', elenco: copia.persone };
  await cambiaPersona('io');
};

// # Gli eventi
bottonePersona.addEventListener('click', apriPersone);
document.getElementById('chiudi-persone').addEventListener('click', () => finestraPersone.close());
document.getElementById('annulla-persona').addEventListener('click', stampaElencoPersone);
document.getElementById('elimina-persona').addEventListener('click', eliminaPersona);
document.getElementById('metti-da-parte').addEventListener('click', async () => {
  const capo = capoInModifica;
  finestraModifica.close();
  if (await mettiDaParte(capo)) {
    messaggioArmadio.textContent = `${capo.nome} è da parte: lo ritrovi in Outfit, Riscopri.`;
  }
});
tipoPersona.addEventListener('change', aggiornaCampiPersona);
formPersona.addEventListener('submit', salvaPersona);
