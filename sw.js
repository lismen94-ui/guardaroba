// Riceve il disegno quando da un'altra app si sceglie Condividi > Guardaroba.
// Non fa altro: tutte le altre richieste passano normalmente.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()));

const mettiDaParte = async (richiesta) => {
  const modulo = await richiesta.formData();
  const disegno = modulo.get('disegno');
  if (disegno) {
    const deposito = await caches.open('condivisi');
    await deposito.put('./disegno-condiviso', new Response(disegno, { headers: { 'Content-Type': disegno.type } }));
  }
  return Response.redirect('./?condiviso', 303);
};

self.addEventListener('fetch', (evento) => {
  const indirizzo = new URL(evento.request.url);
  if (evento.request.method === 'POST' && indirizzo.pathname.endsWith('/condividi')) {
    evento.respondWith(mettiDaParte(evento.request));
  }
});
