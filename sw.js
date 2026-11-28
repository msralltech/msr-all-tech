// Service worker do MSR All-Tech: deixa o app abrir e funcionar sem internet.
// Nunca guarda chamadas ao servidor (script.google.com): login e dados sempre vêm da rede.
const V = "msr-v2";
const ARQ = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon.png"];
const LIBS = ["https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"];
const HOSTS = ["cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(async c => {
    await c.addAll(ARQ);
    await Promise.all(LIBS.map(u => fetch(u, { mode: "no-cors" }).then(r => c.put(u, r)).catch(() => {})));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); } return x; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match("./"))));
    return;
  }
  if (HOSTS.includes(u.hostname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(x => { if (x.ok || x.type === "opaque") { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); } return x; })));
  }
});
