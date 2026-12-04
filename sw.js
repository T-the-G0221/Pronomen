// Service Worker: cache-first. Nach dem ersten Laden läuft alles offline.
// Bei jeder Änderung an Dateien VERSION erhöhen. Ein Unit-Test prüft, dass
// DATEIEN vollständig ist.

const VERSION = "pb-0.1.20";

const DATEIEN = [
  "./",
  "index.html",
  "manifest.json",
  "beispielpaket.json",
  "winterpaket.json",
  "css/animation.css",
  "css/basis.css",
  "css/kind.css",
  "css/lehrkraft.css",
  "css/tokens.css",
  "fonts/Andika-Bold.woff2",
  "fonts/Andika-Regular.woff2",
  "img/icon-180.png",
  "img/icon-192.png",
  "img/icon-512.png",
  "js/einstellungen.js",
  "js/kern/aufnahmen.js",
  "js/kern/bilder.js",
  "js/kern/belohnung.js",
  "js/kern/editor.js",
  "js/kern/fehlerdetektiv.js",
  "js/kern/grammatik.js",
  "js/kern/lueckentext.js",
  "js/kern/paket.js",
  "js/kern/pin.js",
  "js/kern/raetsel.js",
  "js/kern/runde.js",
  "js/kern/stellvertreter.js",
  "js/kern/textanalyse.js",
  "js/kern/themen.js",
  "js/kern/verwaltung.js",
  "js/main.js",
  "js/router.js",
  "js/screens/kind/bauernhof.js",
  "js/screens/kind/fehlerdetektiv.js",
  "js/screens/kind/hoersaetze.js",
  "js/screens/kind/lueckentext.js",
  "js/screens/kind/raetsel.js",
  "js/screens/kind/raetselWerkstatt.js",
  "js/screens/kind/runde.js",
  "js/screens/kind/sortieren.js",
  "js/screens/kind/start.js",
  "js/screens/kind/stellvertreter.js",
  "js/screens/lehrkraft/bereich.js",
  "js/screens/lehrkraft/dialog.js",
  "js/screens/lehrkraft/editor/editor.js",
  "js/screens/lehrkraft/editor/fehlerdetektiv.js",
  "js/screens/lehrkraft/editor/felder.js",
  "js/screens/lehrkraft/editor/freitext.js",
  "js/screens/lehrkraft/editor/hoersaetze.js",
  "js/screens/lehrkraft/editor/lueckentext.js",
  "js/screens/lehrkraft/editor/raetsel.js",
  "js/screens/lehrkraft/editor/raetselWerkstatt.js",
  "js/screens/lehrkraft/editor/sortieren.js",
  "js/screens/lehrkraft/editor/stellvertreter.js",
  "js/screens/lehrkraft/editor/textEditor.js",
  "js/screens/lehrkraft/einstellungen.js",
  "js/screens/lehrkraft/paket.js",
  "js/screens/lehrkraft/pakete.js",
  "js/screens/lehrkraft/pin.js",
  "js/screens/lehrkraft/rahmen.js",
  "js/screens/lehrkraft/testen.js",
  "js/speicher/bilder.js",
  "js/speicher/daten.js",
  "js/speicher/idb.js",
  "js/ui/auswahl.js",
  "js/ui/begleiter.js",
  "js/ui/bildVerkleinern.js",
  "js/ui/bildcache.js",
  "js/ui/demo.js",
  "js/ui/dom.js",
  "js/ui/effekte.js",
  "js/ui/feste.js",
  "js/ui/svg/figuren.js",
  "js/ui/svg/tiere.js",
  "js/ui/ton.js",
  "js/ui/vorlesen.js",
  "js/ui/ziehen.js",
  // AUDIO-ANFANG (schreibt tools/erzeuge-audio.mjs)
  "audio/index.json",
  // AUDIO-ENDE
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)));
  // Neue Version wartet, bis alle Fenster zu sind – nie mitten in der Stunde umschalten.
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((namen) => Promise.all(namen.filter((n) => n !== VERSION).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const anfrage = e.request;
  if (anfrage.method !== "GET" || new URL(anfrage.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const treffer = await cache.match(anfrage, { ignoreSearch: true });
    if (treffer) return treffer;
    if (anfrage.mode === "navigate") {
      const start = await cache.match("index.html");
      if (start) return start;
    }
    try {
      return await fetch(anfrage);
    } catch {
      return new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
  })());
});

self.addEventListener("message", (e) => {
  if (e.data === "jetzt-aktualisieren") self.skipWaiting();
});
