// Riceve il disegno quando da un'altra app si sceglie Condividi > Guardaroba.
// Non fa altro: tutte le altre richieste passano normalmente.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()));

// Una paginetta che riporta subito all'app. È più sicura di un reindirizzamento,
// che alcuni browser non accettano dopo una condivisione.
const tornaAllApp = (parametri) => {
  const indirizzo = self.registration.scope + parametri;
  const pagina = `<!DOCTYPE html><html lang="it"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Guardaroba</title>
<script>location.replace(${JSON.stringify(indirizzo)});</script>
<p><a href="${indirizzo}">Torna a Guardaroba</a></p></html>`;
  return new Response(pagina, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};

/*
  STEPS
  1 - Leggi quello che è stato condiviso e cerca un'immagine, comunque si chiami
  2 - Mettila da parte: la prenderà main.js
  3 - Torna all'app, anche se qualcosa è andato storto, dicendo cosa
*/
const mettiDaParte = async (richiesta) => {
  try {
    const modulo = await richiesta.formData();
    const disegno = [...modulo.values()].find((valore) => typeof valore !== 'string' && valore.size > 0);
    if (!disegno) {
      // Diciamo cosa è arrivato: serve a capire il problema
      const arrivati = [...modulo.entries()].map(([nome, valore]) => nome + ':' + (typeof valore === 'string' ? 'testo' : 'file ' + valore.size)).join(', ');
      return tornaAllApp('?condiviso=vuoto&motivo=' + encodeURIComponent(arrivati || 'modulo vuoto'));
    }
    const contenuto = await disegno.arrayBuffer();
    const deposito = await caches.open('condivisi');
    await deposito.put(
      self.registration.scope + 'disegno-condiviso',
      new Response(contenuto, { headers: { 'Content-Type': disegno.type || 'image/png' } })
    );
    return tornaAllApp('?condiviso=ok');
  } catch (errore) {
    return tornaAllApp('?condiviso=errore&motivo=' + encodeURIComponent(errore.name || 'sconosciuto'));
  }
};

self.addEventListener('fetch', (evento) => {
  const indirizzo = new URL(evento.request.url);
  if (indirizzo.pathname.endsWith('/condividi')) {
    if (evento.request.method === 'POST') {
      evento.respondWith(mettiDaParte(evento.request));
    } else {
      evento.respondWith(tornaAllApp('?condiviso=vuoto&motivo=GET')); // per esempio dopo un aggiornamento della pagina
    }
  }
});
