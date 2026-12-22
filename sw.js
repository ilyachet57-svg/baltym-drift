// Built by scripts/release.mjs. Only cache files that ship with this game,
// and keep other GitHub Pages projects on the same origin untouched.
const prefix = 'baltym-drift:' + self.registration.scope + ':';
const version = prefix + "f68822b31bf4dd";
const files = ["assets/bundler-BgeIjRUe.js","assets/coachwork-C4llhdIx.bin","assets/golos-text-cyrillic-ext-wght-normal-hICkpzq7.woff2","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-ext-wght-normal-B-I5lbAQ.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-CLczZXkf.js","assets/index-CW8Um40r.css","assets/oswald-cyrillic-ext-wght-normal-DLWmRmaW.woff2","assets/oswald-cyrillic-wght-normal-C8sJyxwB.woff2","assets/oswald-latin-ext-wght-normal-Dj_1K-Kw.woff2","assets/oswald-latin-wght-normal-CzS3kehr.woff2","assets/oswald-vietnamese-wght-normal-Tdf5mmdl.woff2","assets/russo-one-cyrillic-400-normal-BXZIn0h3.woff2","assets/russo-one-cyrillic-400-normal-rRbrNFRA.woff","assets/russo-one-latin-400-normal-BfOuQF9V.woff2","assets/russo-one-latin-400-normal-CosRecV9.woff","assets/three-8xB4Fd5P.js","assets/world-Ne5NOVKA.js","disp.webp","game.webmanifest","icon-180.png","icon-192.png","icon-512.png","index.html","lake.webp","mark.svg","nor_gl.webp"];
const urls = new Set(files.map((path) => new URL(path, self.registration.scope).href));
const index = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      // One transient response (even a secondary font) used to cancel the
      // entire install. Retry only that file and keep the old version active
      // until the new copy is complete.
      const entry = files.filter((name) => /^assets\/(index|world)-[\w-]+\.(css|js)$/.test(name));
      const store = async (url) => {
        const download = async (source) => {
          const response = await fetch(source, { cache: 'reload' });
          if (!response.ok) throw new Error('Incomplete game download');
          if (url === index) {
            // The CDN can still serve the previous HTML with status 200.
            // Only activate a complete shell for this exact release.
            const page = await response.clone().text();
            if (!page.includes('</html>') || !entry.every((name) => page.includes(name)))
              throw new Error('Game version changed during install');
          }
          await cache.put(url, response);
        };
        try {
          await download(url);
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 500));
          // A fresh request still goes into the canonical cache slot.
          const retry = new URL(url);
          retry.searchParams.set('refresh', '1');
          await download(retry);
        }
      };
      try {
        await Promise.all([...urls].map(store));
      } catch (error) {
        await caches.delete(version);
        throw error;
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.startsWith(prefix) && k !== version).map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const path = new URL(request.url);
  path.search = '';
  path.hash = '';
  if (request.mode === 'navigate' && (path.href === self.registration.scope || path.href === index)) {
    event.respondWith(
      (async () => {
        const cached = await caches
          .open(version)
          .then((c) => c.match(index))
          .catch(() => null);
        // Embedded browsers can remain "online" while a navigation hangs.
        // Fall back only when a complete local entry is available.
        const control = new AbortController();
        const load = async () => {
          const response = await fetch(request, { cache: 'no-cache', signal: control.signal });
          if (!response.ok) return cached || Response.error();
          if (!cached) return response;
          // fetch() resolves at the headers. Keep the timeout running while
          // reading the small document, or a partial 200 can hang forever.
          // Return the untouched response so its URL and headers survive.
          const html = await response.clone().text();
          return html.includes('id="lake"') && html.includes('</html>') ? response : cached;
        };
        if (!cached) return load();
        let deadline;
        const timeout = new Promise((resolve) => {
          deadline = setTimeout(() => {
            resolve(cached);
            control.abort();
          }, 3300);
        });
        // Use the cached document, retaining this navigation's room code.
        return Promise.race([load(), timeout])
          .catch(() => cached)
          .finally(() => clearTimeout(deadline));
      })()
    );
  } else if (urls.has(path.href)) {
    event.respondWith(
      caches
        .open(version)
        .then((cache) => cache.match(path.href))
        .catch(() => null)
        .then((asset) => asset || fetch(request))
    );
  }
});
