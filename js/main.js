// Einstieg: Einstellungen laden, Speicher dauerhaft anfragen, Service Worker, Router.

import { ladeAlle } from "./einstellungen.js";
import { dauerhaftAnfragen } from "./speicher/daten.js";
import { starteRouter } from "./router.js";

async function start() {
  const app = document.getElementById("app");
  await ladeAlle();
  dauerhaftAnfragen();
  await starteRouter(app);
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch((e) => console.warn("Offline-Modus nicht verfügbar:", e));
  }
}

// Doppeltipp-Zoom / Pinch auf iOS zusätzlich abfangen
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
// Long-Press-Kontextmenü aus (außer in Eingabefeldern)
document.addEventListener("contextmenu", (e) => { if (!e.target.closest("input, textarea")) e.preventDefault(); });

start();
