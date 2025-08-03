// Define a cache name
const CACHE_NAME = 'ai-quiz-pwa-cache-v1';

// List all the files and assets to be cached

const urlsToCache = [
  './',
  'index.html',
  'dashboard.html', // <-- 新增儀表板頁面
  'new_questions.json',
  'icon.svg',
  'manifest.json'   // <-- 新增 manifest 檔案
];

// --- Service Worker Installation ---
// This event is triggered when the service worker is first installed.
self.addEventListener('install', event => {
  // We use event.waitUntil to ensure the service worker doesn't
  // finish installing until the cache is populated.
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache and caching initial assets');
        return cache.addAll(urlsToCache);
      })
  );
});

// --- Service Worker Activation ---
// This event is triggered when the service worker is activated.
// It's a good place to clean up old caches.
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          // If the cache name is not in our whitelist, delete it.
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// --- Fetch Event Listener ---
// This event is triggered for every network request made by the page.
// We'll use a "Cache First" strategy here.
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // If the request is found in the cache, return the cached response.
        if (response) {
          return response;
        }

        // If the request is not in the cache, fetch it from the network.
        return fetch(event.request).then(
          networkResponse => {
            // And if the fetch is successful, we should cache the new response for future use.
            // We need to clone the response because it's a stream and can only be consumed once.
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, responseToCache);
                });
            }
            return networkResponse;
          }
        );
      })
  );
});

