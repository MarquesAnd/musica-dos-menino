// Música dos Menino: abre mesmo sem internet. Busca a versão nova primeiro e usa a guardada se estiver offline.
const CAIXA = 'menino-1';
const BASE = ['./', 'manifest.webmanifest', 'apple-touch-icon.png', 'icone-192.png', 'icone-512.png', 'favicon.png'];
const FORA = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
// só apaga caixas antigas deste app: outros apps do mesmo endereço github.io têm as deles
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(l => Promise.all(l.filter(n => n.startsWith('menino-') && n !== CAIXA).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));

const guarda = async (req, res) => { if (res.ok) await (await caches.open(CAIXA)).put(req, res.clone()); return res; };

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (FORA.includes(u.hostname)) {            // bibliotecas e letras: versão fixa, guarda e reaproveita
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => guarda(e.request, x))));
  } else if (u.origin === location.origin) {  // o app: rede primeiro
    e.respondWith(fetch(e.request).then(x => guarda(e.request, x))
      .catch(async () => await caches.match(e.request) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
  }                                           // o banco de dados nunca passa por aqui
});
