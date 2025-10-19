// Tentukan nama cache
const CACHE_NAME = "apocerdas-cache-v1";

// Daftar file yang akan di-cache.
// Karena aplikasi Anda adalah file tunggal, kita hanya perlu meng-cache file utama,
// manifest, dan ikon-ikonnya.
const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192x192.png",
  "./icons/icon-512x512.png",
];

// Event 'install': Dipicu saat service worker pertama kali diinstal.
self.addEventListener("install", (evt) => {
  console.log("[ServiceWorker] Install");
  // Tunggu sampai semua file inti berhasil di-cache
  evt.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[ServiceWorker] Pre-caching offline page");
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Event 'activate': Dipicu saat service worker aktif.
// Ini adalah tempat yang baik untuk membersihkan cache lama.
self.addEventListener("activate", (evt) => {
  console.log("[ServiceWorker] Activate");
  evt.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          // Hapus cache lama yang tidak sesuai dengan CACHE_NAME saat ini
          if (key !== CACHE_NAME) {
            console.log("[ServiceWorker] Removing old cache", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Event 'fetch': Dipicu setiap kali aplikasi meminta sumber daya (file, gambar, dll.)
self.addEventListener("fetch", (evt) => {
  console.log("[ServiceWorker] Fetch", evt.request.url);
  // Strategi: Cache-First
  // Kami coba ambil dari cache dulu. Jika tidak ada di cache, baru ambil dari jaringan.
  evt.respondWith(
    caches.match(evt.request).then((response) => {
      // Jika ada di cache, kembalikan dari cache.
      // Jika tidak, ambil dari jaringan (network).
      return response || fetch(evt.request);
    })
  );
});
