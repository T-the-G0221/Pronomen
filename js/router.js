// Hash-Router: eine Seite, keine Neuladen. Jeder Screen bekommt ein AbortSignal,
// das beim Verlassen ausgelöst wird (Listener/Timer aufräumen).

import { zeigeStart } from "./screens/kind/start.js";
import { zeigeKachel } from "./screens/kind/runde.js";
import { zeigeBauernhof } from "./screens/kind/bauernhof.js";
import { zeigeLehrkraft } from "./screens/lehrkraft/bereich.js";
import { mitPin, sperre } from "./screens/lehrkraft/pin.js";
import { stopp } from "./ui/vorlesen.js";
import { schliesseAuswahl } from "./ui/auswahl.js";

const ROUTEN = [
  [/^#\/stufe\/([123])$/, (app, m, s) => zeigeKachel(app, Number(m[1]), s)],
  [/^#\/raetsel$/, (app, m, s) => zeigeKachel(app, "raetsel", s)],
  [/^#\/hof$/, (app, m, s) => zeigeBauernhof(app, s)],
  // Alles unter #/lehrkraft nur nach richtiger PIN (auch bei direkt eingetippter Adresse)
  [/^#\/lehrkraft(\/.*)?$/, (app, m, s) => mitPin(app, s, () => zeigeLehrkraft(app, m[1] ?? "", s))],
  [/.*/, (app) => zeigeStart(app)],
];

let aktuell = null;

export function starteRouter(app) {
  const zeige = async () => {
    aktuell?.abort();
    stopp();
    schliesseAuswahl();
    document.querySelectorAll(".vorhang, .demo-sperre, .zeigehand, .geist, .funke").forEach((x) => x.remove());
    aktuell = new AbortController();
    const hash = location.hash || "#/";
    // Wer den Lehrkraft-Bereich verlässt, muss beim nächsten Mal wieder die PIN eingeben
    if (!/^#\/lehrkraft(\/|$)/.test(hash)) sperre();
    for (const [muster, screen] of ROUTEN) {
      const m = hash.match(muster);
      if (m) {
        try { await screen(app, m, aktuell.signal); }
        catch (e) {
          if (e?.name === "AbortError") return;
          console.error(e);
          app.innerHTML = `<div class="leer-hinweis"><p>Hoppla, da ist etwas schiefgegangen.</p><a class="knopf knopf--haupt" href="#/">Zum Start</a></div>`;
        }
        window.scrollTo(0, 0);
        return;
      }
    }
  };
  addEventListener("hashchange", zeige);
  return zeige();
}
