const CACHE_NAME = 'mudawana-v20';
const APP_FILES = ['./', './manifest.json', './lock.js', './extra.js', './auto.js', './more.js', './drive.js', './ux.js', './share.js', './install.js', './projects.js', './qr.png', './icon192.png', './icon512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('mudawana-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method === 'POST' && url.origin === self.location.origin && url.pathname.endsWith('/share')) {
    event.respondWith((async () => {
      const form = await request.formData(), inbox = await caches.open('share-inbox');
      const add = (body, name, kind) => inbox.put('./shared/' + Date.now() + '-' + Math.random().toString(36).slice(2), new Response(body, { headers: { 'x-name': encodeURIComponent(name || ''), 'x-kind': kind, 'content-type': body.type || 'text/plain' } }));
      for (const f of form.getAll('files')) if (f && f.size) await add(f, f.name, 'file');
      const text = [form.get('text'), form.get('url')].filter(Boolean).join('\n');
      if (text) await add(text, form.get('title'), 'text');
      return Response.redirect('./', 303);
    })());
    return;
  }

  // Never cache API traffic, authentication, backups, or non-GET requests.
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      throw error;
    }
  })());
});
