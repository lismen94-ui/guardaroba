// Disegni: ritaglia il capo dallo sfondo e ne legge colore e fantasia.

// # Le funzioni

/*
  creaTestoGemini: il testo da incollare in Gemini, adattato al tipo di capo.
  Usare sempre lo stesso testo fa sembrare i disegni fatti dalla stessa mano.
*/
const creaTestoGemini = (idTipo) => {
  const tipo = trovaTipo(idTipo);

  let sistemazione = 'Raddrizza il capo e rendilo simmetrico, anche se nella foto è storto, appeso o piegato: spalle alla stessa altezza, maniche distese ai lati, orlo dritto. Togli le grinze causate da gruccia o piegatura, ma lascia le pieghe naturali del tessuto e quelle cucite.';
  let posa = 'Solo il capo, visto di fronte, intero e centrato, senza persona né gruccia.';
  if (tipo.categoria === 'scarpe') {
    posa = 'Il paio di scarpe intero e centrato, visto di tre quarti, senza persona e senza ombra a terra.';
    sistemazione = 'Raddrizza le scarpe e togli le pieghe da usura troppo evidenti.';
  } else if (tipo.categoria === 'pantalone') {
    posa = 'Solo il capo, visto di fronte, intero dalla vita all\'orlo, dritto e centrato, senza persona né gruccia.';
    sistemazione = 'Raddrizza il capo e rendilo simmetrico, anche se nella foto è storto, appeso o piegato: vita orizzontale, lati uguali, orlo dritto. Togli le grinze causate da gruccia o piegatura, ma lascia le pieghe naturali del tessuto e quelle cucite.';
  }

  return `Trasforma questo capo (${tipo.etichetta}) in un'illustrazione di moda ad acquerello con contorno sottile a matita. ${posa} ${sistemazione} Non cambiare taglio, lunghezza e proporzioni. Mantieni identici colori, cuciture, bottoni, tasche e fantasia. Ombre leggere e trama del tessuto visibile. Sfondo bianco uniforme, nessuna scritta.`;
};

// Un'ombra è un grigio chiaro: rosso, verde e blu alti e quasi uguali.
// soglia dice quanto deve essere chiara. Con soglia 256 niente è un'ombra.
const verificaOmbra = (pixel, soglia) => {
  const minimo = Math.min(pixel[0], pixel[1], pixel[2]);
  const massimo = Math.max(pixel[0], pixel[1], pixel[2]);
  return minimo > soglia && massimo - minimo < 16;
};

/*
  togliSfondo: rende trasparente lo sfondo, partendo dai bordi

  STEPS
  1 - Il colore dello sfondo è quello dell'angolo in alto a sinistra
  2 - Metti in una lista tutti i pixel del bordo
  3 - Prendi un pixel dalla lista: se somiglia allo sfondo o è un'ombra, rendilo trasparente
  4 - Aggiungi alla lista i suoi quattro vicini e ripeti finché la lista è vuota

  Partendo dai bordi ci si ferma al contorno: il bianco DENTRO una camicia resta.
*/
const togliSfondo = (valori, larghezza, altezza, sogliaOmbra) => {
  const tolleranza = 26;
  const sfondo = [valori[0], valori[1], valori[2]];
  const visitati = new Uint8Array(larghezza * altezza); // tutti 0: nessuno visitato
  const daControllare = [];

  for (let x = 0; x < larghezza; x++) {
    daControllare.push(x, (altezza - 1) * larghezza + x);
  }
  for (let y = 0; y < altezza; y++) {
    daControllare.push(y * larghezza, y * larghezza + larghezza - 1);
  }

  while (daControllare.length > 0) {
    const posizione = daControllare.pop();
    const indice = posizione * 4;
    const pixel = [valori[indice], valori[indice + 1], valori[indice + 2]];

    if (visitati[posizione] === 0 && (calcolaDistanzaPixel(sfondo, pixel) < tolleranza || verificaOmbra(pixel, sogliaOmbra))) {
      visitati[posizione] = 1;
      valori[indice + 3] = 0; // il quarto numero è la trasparenza

      const x = posizione % larghezza;
      if (x > 0) {
        daControllare.push(posizione - 1);
      }
      if (x < larghezza - 1) {
        daControllare.push(posizione + 1);
      }
      if (posizione >= larghezza) {
        daControllare.push(posizione - larghezza);
      }
      if (posizione < larghezza * (altezza - 1)) {
        daControllare.push(posizione + larghezza);
      }
    }
  }
};

// Quanti pixel del capo sono rimasti dopo il ritaglio
const contaPixelVisibili = (valori) => {
  let quanti = 0;
  for (let i = 3; i < valori.length; i = i + 4) {
    if (valori[i] > 0) {
      quanti = quanti + 1;
    }
  }
  return quanti;
};

// Su un capo colorato o scuro il bianco dello sfondo rimasto chiuso dentro
// (per esempio nel fiocco dei lacci) si può togliere senza rischi
const togliBuchi = (valori, sfondo) => {
  for (let i = 0; i < valori.length; i = i + 4) {
    if (calcolaDistanzaPixel(sfondo, [valori[i], valori[i + 1], valori[i + 2]]) < 12) {
      valori[i + 3] = 0;
    }
  }
};

/*
  trovaBordi: il rettangolo più piccolo che contiene il capo.
  Una riga o colonna conta solo se ha almeno 4 pixel: così i puntini sparsi non disturbano.
*/
const trovaBordi = (valori, larghezza, altezza) => {
  const pixelPerRiga = new Array(altezza).fill(0);
  const pixelPerColonna = new Array(larghezza).fill(0);

  for (let y = 0; y < altezza; y++) {
    for (let x = 0; x < larghezza; x++) {
      if (valori[(y * larghezza + x) * 4 + 3] > 0) {
        pixelPerRiga[y] = pixelPerRiga[y] + 1;
        pixelPerColonna[x] = pixelPerColonna[x] + 1;
      }
    }
  }

  const abbastanza = (quanti) => quanti >= 4;
  return {
    sopra: pixelPerRiga.findIndex(abbastanza),
    sotto: pixelPerRiga.findLastIndex(abbastanza),
    sinistra: pixelPerColonna.findIndex(abbastanza),
    destra: pixelPerColonna.findLastIndex(abbastanza)
  };
};

/*
  analizzaColori: trova il colore principale e capisce se il capo è multicolore

  STEPS
  1 - Guarda un pixel ogni 3, saltando quelli trasparenti
  2 - Metti i pixel in gruppi di colori simili
  3 - Conta quanti pixel accesi ci sono per ogni "spicchio" della ruota dei colori
  4 - Il gruppo più grande dà il colore principale
  5 - Se due spicchi ben presenti sono lontani tra loro, il capo è multicolore
      (due spicchi vicini sono solo sfumature dello stesso colore)
*/
const analizzaColori = (valori) => {
  const gruppi = {};
  const spicchi = new Array(24).fill(0); // la ruota divisa in 24 parti da 15 gradi
  let pixelTotali = 0;

  for (let i = 0; i < valori.length; i = i + 12) {
    if (valori[i + 3] > 0) {
      const rosso = valori[i];
      const verde = valori[i + 1];
      const blu = valori[i + 2];
      pixelTotali = pixelTotali + 1;

      const nome = [rosso, verde, blu].map((valore) => Math.floor(valore / 32)).join('-');
      if (!gruppi[nome]) {
        gruppi[nome] = { quanti: 0, rosso: 0, verde: 0, blu: 0 };
      }
      gruppi[nome].quanti = gruppi[nome].quanti + 1;
      gruppi[nome].rosso = gruppi[nome].rosso + rosso;
      gruppi[nome].verde = gruppi[nome].verde + verde;
      gruppi[nome].blu = gruppi[nome].blu + blu;

      // Se rosso, verde e blu sono molto diversi, il colore è acceso
      if (Math.max(rosso, verde, blu) - Math.min(rosso, verde, blu) > 35) {
        const tinta = calcolaTinta(scriviColore(rosso, verde, blu)).tinta;
        const spicchio = Math.floor(tinta / 15) % 24;
        spicchi[spicchio] = spicchi[spicchio] + 1;
      }
    }
  }

  if (pixelTotali === 0) {
    return { colore: '#ffffff', multicolore: false };
  }

  let maggiore = { quanti: 0 };
  Object.values(gruppi).forEach((gruppo) => {
    if (gruppo.quanti > maggiore.quanti) {
      maggiore = gruppo;
    }
  });

  const spicchiPresenti = [];
  spicchi.forEach((quanti, indice) => {
    if (quanti / pixelTotali > 0.03) {
      spicchiPresenti.push(indice);
    }
  });
  const multicolore = spicchiPresenti.some((primo) => {
    return spicchiPresenti.some((secondo) => calcolaDistanzaTinte(primo * 15, secondo * 15) >= 30);
  });
  return {
    colore: scriviColore(maggiore.rosso / maggiore.quanti, maggiore.verde / maggiore.quanti, maggiore.blu / maggiore.quanti),
    multicolore: multicolore
  };
};

/*
  preparaDisegno: da un'immagine restituisce il disegno ritagliato, il colore e la fantasia

  STEPS
  1 - Disegna l'immagine in un canvas alto al massimo 720 pixel, per non riempire la memoria del telefono
  2 - Togli lo sfondo, poi prova a togliere anche le ombre
      Più il capo è chiaro, più bisogna essere prudenti
  3 - Leggi i colori e, se il capo non è chiaro, togli i buchi bianchi
  4 - Trova i bordi e ritaglia
  5 - Salva il ritaglio come testo in formato webp, che pesa poco
*/
const preparaDisegno = (immagine) => {
  const scala = Math.min(1, 720 / Math.max(immagine.naturalWidth, immagine.naturalHeight));
  const larghezza = Math.round(immagine.naturalWidth * scala);
  const altezza = Math.round(immagine.naturalHeight * scala);

  const canvas = document.createElement('canvas');
  canvas.width = larghezza;
  canvas.height = altezza;
  const contesto = canvas.getContext('2d');
  contesto.drawImage(immagine, 0, 0, larghezza, altezza);

  // Ritaglia una copia dell'immagine con la soglia scelta
  const ritaglia = (sogliaOmbra) => {
    const copia = contesto.getImageData(0, 0, larghezza, altezza);
    togliSfondo(copia.data, larghezza, altezza, sogliaOmbra);
    return copia;
  };

  let datiImmagine = ritaglia(256);
  const pixelIniziali = contaPixelVisibili(datiImmagine.data);
  const luminosita = calcolaTinta(analizzaColori(datiImmagine.data).colore).luminosita;

  let soglie = [150, 178, 200, 215];
  if (luminosita > 0.88) {
    soglie = []; // capo bianco: le ombre restano
  } else if (luminosita > 0.65) {
    soglie = [205, 215];
  }

  // La prima soglia che non mangia troppo capo è quella buona
  const sogliaGiusta = soglie.find((soglia) => contaPixelVisibili(ritaglia(soglia).data) > pixelIniziali * 0.88);
  if (sogliaGiusta) {
    datiImmagine = ritaglia(sogliaGiusta);
  }

  const colori = analizzaColori(datiImmagine.data);
  if (calcolaTinta(colori.colore).luminosita < 0.7) {
    const valori = datiImmagine.data;
    togliBuchi(valori, [valori[0], valori[1], valori[2]]);
  }
  contesto.putImageData(datiImmagine, 0, 0);

  const bordi = trovaBordi(datiImmagine.data, larghezza, altezza);
  if (bordi.sopra === -1 || bordi.sinistra === -1) {
    return null; // immagine vuota
  }

  const ritaglio = document.createElement('canvas');
  ritaglio.width = bordi.destra - bordi.sinistra + 1;
  ritaglio.height = bordi.sotto - bordi.sopra + 1;
  ritaglio.getContext('2d').drawImage(canvas, -bordi.sinistra, -bordi.sopra);

  return {
    disegno: ritaglio.toDataURL('image/webp', 0.8),
    colore: colori.colore,
    multicolore: colori.multicolore
  };
};
