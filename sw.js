
// Service Worker básico para cumplir requisitos de PWA
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Pass-through simple. Necesario para que Chrome habilite el botón de instalación.
  event.respondWith(fetch(event.request));
});
