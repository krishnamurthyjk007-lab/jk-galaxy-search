const CACHE_NAME = 'gk-galaxy-app-v2027-live-1';

// 1. புதிய Service Worker வந்தவுடன் பழையதைக் காத்திருக்காமல் உடனே செயல்படுத்து
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// 2. பழைய Cache அனைத்தையும் தானாகவே அழித்துவிடு
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// 3. எப்போதும் முதலில் Render சர்வரில் (Network First) இருந்து புதிய கோப்பை எடு
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // புதிய கோப்பை எடுத்து Cache-லும் சேமித்து வை
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return networkResponse;
      })
      .catch(() => {
        // இன்டர்நெட் இல்லாத நேரத்தில் மட்டும் Cache-இலிருந்து காட்டு
        return caches.match(event.request);
      })
  );
});
