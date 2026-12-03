// Ziehen mit Pointer Events (NICHT HTML5-Drag-and-Drop) + Alternative per Antippen:
// Karte antippen → Ziel antippen.

const SCHWELLE = 10;

/**
 * @param {object} o
 * @param {HTMLElement} o.wurzel        Container der Karten
 * @param {string} o.karten              Selektor für Karten
 * @param {() => HTMLElement[]} o.ziele  Ziele (z. B. Häuser)
 * @param {(karte, ziel, versatz:{dx,dy}) => void} o.ablegen
 * @param {(karte|null) => void} [o.beiAuswahl]
 * @param {AbortSignal} [o.signal]
 */
export function ziehOderTipp({ wurzel, karten, ziele, ablegen, beiAuswahl, signal }) {
  let gewaehlt = null;
  let zug = null;

  const zielUnter = (x, y) =>
    ziele().find((z) => {
      const r = z.getBoundingClientRect();
      return x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10;
    }) ?? null;
  const markiereUeber = (ziel) => ziele().forEach((z) => z.classList.toggle("ueber", z === ziel));

  function waehle(karte) {
    gewaehlt?.classList.remove("gewaehlt");
    gewaehlt = karte;
    karte?.classList.add("gewaehlt");
    ziele().forEach((z) => z.classList.toggle("bereit", !!karte));
    beiAuswahl?.(karte);
  }

  function zurueck(karte) {
    karte.classList.remove("zieht");
    karte.style.transform = "";
  }

  wurzel.addEventListener("pointerdown", (e) => {
    const karte = e.target.closest(karten);
    if (!karte || e.target.closest("[data-kein-ziehen]") || karte.classList.contains("weg")) return;
    if (e.button !== undefined && e.button > 0) return;
    zug = { karte, id: e.pointerId, x: e.clientX, y: e.clientY, zieht: false, dx: 0, dy: 0 };
    try { karte.setPointerCapture(e.pointerId); } catch { /* ok */ }
  }, { signal });

  wurzel.addEventListener("pointermove", (e) => {
    if (!zug || e.pointerId !== zug.id) return;
    const dx = e.clientX - zug.x, dy = e.clientY - zug.y;
    if (!zug.zieht && Math.hypot(dx, dy) > SCHWELLE) {
      zug.zieht = true;
      waehle(null);
      zug.karte.classList.add("zieht");
    }
    if (zug.zieht) {
      zug.dx = dx; zug.dy = dy;
      zug.karte.style.transform = `translate(${dx}px, ${dy}px) scale(1.06) rotate(-3deg)`;
      markiereUeber(zielUnter(e.clientX, e.clientY));
    }
  }, { signal });

  const ende = (e, abgebrochen = false) => {
    if (!zug || e.pointerId !== zug.id) return;
    const { karte, zieht, dx, dy } = zug;
    zug = null;
    markiereUeber(null);
    if (zieht) {
      const ziel = abgebrochen ? null : zielUnter(e.clientX, e.clientY);
      karte.classList.remove("zieht");
      if (ziel) ablegen(karte, ziel, { dx, dy });
      else zurueck(karte);
    } else if (!abgebrochen) {
      waehle(gewaehlt === karte ? null : karte);
    }
  };
  wurzel.addEventListener("pointerup", (e) => ende(e), { signal });
  wurzel.addEventListener("pointercancel", (e) => ende(e, true), { signal });

  // Antippen eines Ziels mit ausgewählter Karte
  const zielTipp = (e) => {
    const ziel = ziele().find((z) => z.contains(e.target));
    if (!ziel || !gewaehlt) return;
    const karte = gewaehlt;
    waehle(null);
    ablegen(karte, ziel, { dx: 0, dy: 0 });
  };
  document.addEventListener("click", zielTipp, { signal });

  return { waehle, zurueck, gewaehlt: () => gewaehlt };
}
