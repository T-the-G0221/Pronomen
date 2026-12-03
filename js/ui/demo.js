// Zeige-Hand-Demo: Das Maskottchen macht ein Beispiel vor.
// Während der Demo ist die Eingabe gesperrt; ein Tipp überspringt sie.

import { ICON } from "./svg/figuren.js";
import { el, mitte } from "./dom.js";
import { stopp } from "./vorlesen.js";

const versatz = (p) => `translate(${p.x - 30}px, ${p.y - 8}px)`;

export async function spieleDemo(ablauf) {
  const abbruch = new AbortController();
  const sperre = el('<div class="demo-sperre" aria-label="Tippen zum Überspringen"></div>');
  const hand = el(ICON.hand);
  document.body.append(sperre, hand);
  // Ein Tipp überspringt die Demo. Die Sperre bleibt, bis der Finger wieder oben ist,
  // damit der Tipp nicht auf das Element darunter „durchfällt“ (versehentliche Antwort).
  let gedrueckt = false;
  sperre.addEventListener("pointerdown", (e) => { e.preventDefault(); gedrueckt = true; abbruch.abort(); stopp(); });
  const sperreWeg = () => {
    if (!gedrueckt) return sperre.remove();
    const weg = () => setTimeout(() => sperre.remove(), 50);
    sperre.addEventListener("click", weg, { once: true });
    setTimeout(() => sperre.remove(), 600);   // Sicherheitsnetz
  };
  let pos = { x: innerWidth / 2, y: innerHeight / 2 };

  const pause = (ms) => new Promise((ok, nein) => {
    const t = setTimeout(ok, ms);
    abbruch.signal.addEventListener("abort", () => { clearTimeout(t); nein(new DOMException("übersprungen", "AbortError")); }, { once: true });
  });

  const h = {
    signal: abbruch.signal,
    pause,
    async zeige(ziel) {
      pos = ziel instanceof Element ? mitte(ziel) : ziel;
      hand.style.transform = versatz(pos);
      hand.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: "forwards" });
      await pause(300);
    },
    async bewege(ziel, ms = 1000, mitElement = null) {
      const nach = ziel instanceof Element ? mitte(ziel) : ziel;
      const von = pos;
      const bahn = { duration: ms, easing: "ease-in-out", fill: "forwards" };
      hand.animate([{ transform: versatz(von) }, { transform: versatz(nach) }], bahn);
      if (mitElement) {
        mitElement.animate([{ transform: "translate(0,0)" }, { transform: `translate(${nach.x - von.x}px, ${nach.y - von.y}px) scale(.35)` }], bahn);
      }
      pos = nach;
      await pause(ms);
    },
    async tippe(ziel) {
      if (ziel) await h.bewege(ziel, 700);
      hand.animate([{ transform: versatz(pos) + " scale(1)" }, { transform: versatz(pos) + " scale(.82)" }, { transform: versatz(pos) + " scale(1)" }], { duration: 320 });
      await pause(380);
    },
    /** Kopie eines Elements, die mit der Hand mitfliegt */
    geist(element) {
      const r = element.getBoundingClientRect();
      const g = element.cloneNode(true);
      g.classList.add("geist");
      Object.assign(g.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", margin: 0, zIndex: 315, pointerEvents: "none" });
      document.body.appendChild(g);
      return g;
    },
  };

  try {
    await ablauf(h);
  } catch (e) {
    if (e?.name !== "AbortError") console.error(e);
  } finally {
    document.querySelectorAll(".geist").forEach((g) => g.remove());
    sperreWeg();
    hand.remove();
  }
  return !abbruch.signal.aborted;
}
