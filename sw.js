// Matematyka na maturę: praca offline.
// Pliki aplikacji: najpierw sieć (uczeń zawsze dostaje najnowszą wersję), bez sieci kopia z pamięci.
// Czcionki i MathJax (wzory): najpierw kopia z pamięci.
const PREFIX = "matura-";
const CACHE = PREFIX + "v1";
const CORE = [
  "./",
  "analityczna.html",
  "ciagi.html",
  "css/matura.css",
  "funkcje.html",
  "index.html",
  "js/analityczna.js",
  "js/ciagi.js",
  "js/funkcje.js",
  "js/kombinatoryka.js",
  "js/liczby.js",
  "js/optymalizacja.js",
  "js/planimetria.js",
  "js/rownania.js",
  "js/silnik.js",
  "js/statystyka.js",
  "js/stereometria.js",
  "js/trygonometria.js",
  "js/wyrazenia.js",
  "kombinatoryka.html",
  "liczby.html",
  "optymalizacja.html",
  "planimetria.html",
  "rownania.html",
  "statystyka.html",
  "stereometria.html",
  "trygonometria.html",
  "wyrazenia.html",
  "instalacja.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png"
];
const CDN_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

// Pod tym samym adresem github.io działają też inne aplikacje, więc usuwamy tylko własne stare kopie.
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const put = (req, res) => {
  if (res && (res.ok || res.type === "opaque")) {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(req, copy));
  }
  return res;
};

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req).then(res => put(req, res)).catch(() =>
        caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === "navigate" ? c.match("./") : Response.error())))
      )
    );
  } else if (CDN_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => put(req, res)))));
  }
});
