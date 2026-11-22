// Çevrimdışı çalışma: uygulama dosyaları önbelleğe alınır.
const SURUM = "harfbahcesi-v0.1.0";
const DOSYALAR = [
  "./", "index.html", "styles.css", "app.js", "oyunlar.js", "ses.js",
  "data/harfler.js", "data/sureler.json", "audio/manifest.json", "manifest.webmanifest",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png",
  "fonts/amiri-quran-arabic-400-normal.woff2",
  "fonts/nunito-latin-400-normal.woff2", "fonts/nunito-latin-800-normal.woff2",
  "fonts/nunito-latin-ext-400-normal.woff2", "fonts/nunito-latin-ext-800-normal.woff2",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((k) => Promise.all(k.filter((x) => x !== SURUM).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) =>
      hit || fetch(e.request).then((r) => {
        if (r.ok && new URL(e.request.url).pathname.includes("/audio/")) {
          const kopya = r.clone();
          caches.open(SURUM).then((c) => c.put(e.request, kopya));
        }
        return r;
      })
    )
  );
});
