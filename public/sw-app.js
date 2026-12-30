const CACHE_NAME = 'gk-galaxy-app-v2027-live-3';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const isImage = event.request.destination === 'image' ||
                  event.request.url.includes('favicons') ||
                  event.request.url.includes('icons8');

  if (isImage) {
    // 1. ஐகான்கள்/படங்களுக்கு: Cache First (மிக வேகமாக லோட் ஆகும், உடையாது!)
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkResponse) => {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return networkResponse;
        });
      })
    );
  } else {
    // 2. HTML பக்கங்களுக்கு: Network First (உங்கள் அப்டேட்கள் உடனே தானாக வரும்!)
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
  }
});
