const CACHE_NAME = "pwa-cache-v1";
const urlsToCache = [
  "/",
  "/index.html",
  "/about.html",
  "/contact.html",
  "/offline.html",
  "/style.css",
  "/script.js",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png"
];

// Install: cache semua file penting
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log("Caching semua file...");
      return cache.addAll(urlsToCache);
    })
  );
});

// Activate: hapus cache lama jika ada
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
});

// Fetch: coba ambil dari internet, kalau gagal ambil dari cache
self.addEventListener("fetch", event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Simpan response terbaru ke cache
        const resClone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, resClone);
        });
        return response;
      })
      .catch(() => {
        // Kalau offline, cek cache
        return caches.match(event.request).then(resp => {
          // Kalau file ada di cache tampilkan, kalau tidak tampilkan offline.html
          return resp || caches.match("/offline.html");
        });
      })
  );
});