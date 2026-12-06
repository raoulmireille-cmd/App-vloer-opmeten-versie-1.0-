/* Parketvloer App — service worker
 * Zorgt dat de app ook zonder internet opent.
 * - De app zelf (index.html) wordt bij elke start van internet gehaald; lukt dat niet
 *   (of duurt het langer dan 5 seconden), dan wordt de laatst bewaarde versie getoond.
 * - Gegevens (klanten, afspraken, …) worden door de app zelf bewaard, niet hier.
 * - Alle andere verzoeken (Supabase, adresdienst, nieuwe-versiecontrole) gaan gewoon naar internet.
 */
const APP_CACHE = 'pv-app-v1';
const GEGEVENS_CACHE = 'pv-gegevens-v1';
const BESTANDEN = ['./', './apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(APP_CACHE).then(c => Promise.all(BESTANDEN.map(b => c.add(b).catch(() => null)))));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(namen => Promise.all(
    namen.filter(n => n !== APP_CACHE && n !== GEGEVENS_CACHE).map(n => caches.delete(n))
  )).then(() => self.clients.claim()));
});

function metTijdslimiet(belofte, ms) {
  return new Promise((ok, fout) => {
    const t = setTimeout(() => fout(new Error('tijdslimiet')), ms);
    belofte.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); fout(e); });
  });
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // Supabase, PDOK enz. niet aanraken

  // De app openen: eerst internet (5 s), anders de bewaarde versie
  if (req.mode === 'navigate') {
    event.respondWith(
      metTijdslimiet(fetch(req), 5000).then(res => {
        if (res && res.ok) { const kopie = res.clone(); caches.open(APP_CACHE).then(c => c.put('./', kopie)); }
        return res;
      }).catch(() => caches.open(APP_CACHE).then(c => c.match('./')).then(r => r || new Response(
        '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:30px">Geen internet, en de app is op dit apparaat nog niet bewaard. Open de app één keer met internet.</body>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } })))
    );
    return;
  }

  // App-icoon: bewaarde versie mag
  if (url.pathname.endsWith('/apple-touch-icon.png')) {
    event.respondWith(caches.open(APP_CACHE).then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
  }
  // Al het andere (o.a. de controle op een nieuwe versie) gaat ongewijzigd naar internet
});
