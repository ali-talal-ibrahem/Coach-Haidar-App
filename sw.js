const CACHE_NAME = 'coach-haidar-v1.3.0';
const APP_SHELL = [
    './',
    './index.html',
    './library.html',
    './print.html',
    './script.js',
    './style.css',
    './manifest.json',
    './profile.png'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(async cache => {
            for (const asset of APP_SHELL) {
                try {
                    const response = await fetch(asset, { cache: 'reload' });
                    if (!response.ok) throw new Error(`${asset}: ${response.status}`);
                    await cache.put(asset, response);
                } catch (error) {
                    console.error('Failed to cache app asset:', error);
                }
            }
        })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key.startsWith('coach-haidar-') && key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        fetch(event.request)
            .then(response => {
                if (response.status === 200) {
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseToCache));
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
