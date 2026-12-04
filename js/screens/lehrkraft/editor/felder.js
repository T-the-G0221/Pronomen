// Bausteine für die Editoren: Nomen-Feld, Bild-Auswahl, Satzanfänge, Wörter-Ansicht.

import { el, esc, toast } from "../../../ui/dom.js";
import { nomenBild, tierKopf } from "../../../ui/svg/tiere.js";
import { dialog } from "../dialog.js";
import { verkleinere } from "../../../ui/bildVerkleinern.js";
import { speichereBild } from "../../../speicher/bilder.js";
import { TIERE, EMOJIS } from "../../../kern/bilder.js";
import { nomenAusEingabe, nomenAlsText } from "../../../kern/editor.js";
import { pronomenVon, farbklasse } from "../../../kern/grammatik.js";

/** Farbiges Pronomen-Kärtchen (▲ er / ● sie / ■ es) */
export const pronomenMarke = (p) => (p ? `<span class="lk-pron ${farbklasse(p)} g-text g-sym">${p}</span>` : `<span class="lk-pron lk-pron--leer">?</span>`);

/* ---------- Bild-Auswahl ---------- */
/** @returns {Promise<{quelle,wert}|null>} */
export function waehleBild(signal) {
  const inhalt = el(`<div class="lk-bildwahl">
    <h3>Bilder aus den Welten</h3>
    <div class="lk-bildraster">${TIERE.map((t) => `<button type="button" data-tier="${t}" aria-label="${t}">${tierKopf(t)}</button>`).join("")}</div>
    <h3>Weitere Bilder</h3>
    <div class="lk-bildraster lk-bildraster--emoji">${EMOJIS.map((e) => `<button type="button" data-emoji="${e.zeichen}" aria-label="${esc(e.artikel + " " + e.wort)}" title="${esc(e.artikel + " " + e.wort)}">${e.zeichen}</button>`).join("")}</div>
    <h3>Eigenes Foto oder Bild</h3>
    <label class="lk-knopf lk-datei">📷 Foto auswählen …<input type="file" accept="image/*" hidden data-foto></label>
    <p class="lk-klein">Das Bild wird auf diesem Gerät gespeichert und verkleinert.</p>
  </div>`);
  const waehle = (bild) => inhalt.dispatchEvent(new CustomEvent("dialog-wahl", { detail: bild }));
  inhalt.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tier]");
    if (t) return waehle({ quelle: "tier", wert: t.dataset.tier });
    const m = e.target.closest("[data-emoji]");
    if (m) waehle({ quelle: "emoji", wert: m.dataset.emoji });
  });
  inhalt.querySelector("[data-foto]").addEventListener("change", async (e) => {
    const datei = e.target.files?.[0];
    if (!datei) return;
    const knopf = inhalt.querySelector(".lk-datei");
    knopf.classList.add("laedt");
    try {
      const id = await speichereBild(await verkleinere(datei));
      waehle({ quelle: "eigen", wert: id });
    } catch (fehler) {
      console.error(fehler);
      toast("Dieses Bild ließ sich nicht öffnen. Bitte ein anderes Foto wählen.");
      knopf.classList.remove("laedt");
    }
  });
  return dialog({ titel: "Bild wählen", ok: "", inhalt, signal }).then((b) => (b && typeof b === "object" ? b : null));
}

/* ---------- Nomen-Feld: „die Ente“ + Pronomen + Bild ---------- */
/**
 * @param {object|null} nomen
 * @param {{ aendere: (nomen) => void, entfernen?: () => void, signal: AbortSignal, platzhalter?: string, beschriftung?: string }} o
 */
export function nomenFeld(nomen, { aendere, entfernen, signal, platzhalter = "z. B. die Ente", beschriftung = "Wort mit der, die oder das" }) {
  let aktuell = nomen && (nomen.wort || nomen.artikel) ? { ...nomen } : null;
  const zeile = el(`<div class="lk-nomen">
    <button type="button" class="lk-nomen-bild" data-bild aria-label="Bild wählen"></button>
    <div class="lk-nomen-mitte">
      <div class="lk-nomen-eingabe"><input type="text" class="lk-eingabe" autocomplete="off" autocapitalize="off" spellcheck="false"
        placeholder="${esc(platzhalter)}" aria-label="${esc(beschriftung)}" value="${esc(nomenAlsText(aktuell))}"><span data-pron></span></div>
      <p class="lk-feldfehler" data-fehler hidden></p>
    </div>
    ${entfernen ? `<button type="button" class="lk-entfernen" data-weg aria-label="Entfernen">✕</button>` : ""}
  </div>`);
  const feld = zeile.querySelector("input");
  let letztesBild = null;
  const zeichne = (meldung = null) => {
    zeile.querySelector("[data-pron]").innerHTML = pronomenMarke(pronomenVon(aktuell?.artikel));
    // Nur bei echter Änderung neu zeichnen: Sonst geht ein Tipp aufs Bild verloren, der
    // gleichzeitig das Eingabefeld verlässt (change → Neuzeichnen → Tipp-Ziel weg).
    const b = zeile.querySelector("[data-bild]");
    const bildHtml = aktuell?.bild ? nomenBild(aktuell) : `<span class="lk-bild-leer">Bild<br>wählen</span>`;
    if (bildHtml !== letztesBild) { b.innerHTML = bildHtml; letztesBild = bildHtml; }
    const f = zeile.querySelector("[data-fehler]");
    f.hidden = !meldung;
    f.textContent = meldung ?? "";
  };
  feld.addEventListener("input", () => {
    if (!feld.value.trim()) { aktuell = null; zeichne(); return aendere(null); }
    const r = nomenAusEingabe(feld.value, aktuell);
    aktuell = r.nomen;
    zeichne();
    aendere(aktuell);
  });
  // Meldung erst nach dem Tippen zeigen, nicht bei jedem Buchstaben
  feld.addEventListener("change", () => zeichne(feld.value.trim() ? nomenAusEingabe(feld.value, aktuell).meldung : null));
  zeile.querySelector("[data-bild]").addEventListener("click", async () => {
    const bild = await waehleBild(signal);
    if (!bild) return;
    aktuell = { ...(aktuell ?? { wort: "", artikel: "" }), bild };
    zeichne();
    aendere(aktuell);
  });
  zeile.querySelector("[data-weg]")?.addEventListener("click", entfernen);
  zeichne(aktuell?.wort && !aktuell.artikel ? nomenAusEingabe(feld.value).meldung : null);
  return zeile;
}

/** Liste von Nomen-Feldern mit „+ hinzufügen“ */
export function nomenListe({ liste, aendere, signal, max = 99, neuText = "+ Bild hinzufügen", platzhalter }) {
  let werte = [...(liste ?? [])];
  const box = el(`<div class="lk-nomenliste"><div data-zeilen></div><button type="button" class="lk-knopf lk-knopf--klein" data-plus>${esc(neuText)}</button></div>`);
  const zeichne = () => {
    const z = box.querySelector("[data-zeilen]");
    z.innerHTML = "";
    werte.forEach((n, i) => z.appendChild(nomenFeld(n, {
      signal, platzhalter,
      aendere: (neu) => { werte[i] = neu ?? { wort: "", artikel: "" }; aendere(werte.slice()); },
      entfernen: () => { werte.splice(i, 1); zeichne(); aendere(werte.slice()); },
    })));
    box.querySelector("[data-plus]").disabled = werte.length >= max;
  };
  box.querySelector("[data-plus]").addEventListener("click", () => {
    werte.push({ wort: "", artikel: "" });
    zeichne();
    aendere(werte.slice());
    box.querySelector(".lk-nomen:last-child input")?.focus();
  });
  zeichne();
  return box;
}

/* ---------- Satzanfänge als Bausteine ---------- */
export function bausteinListe({ liste, aendere, platzhalter = "neuer Baustein" }) {
  let werte = [...(liste ?? [])];
  const box = el(`<div class="lk-bausteine"><div class="lk-baustein-liste" data-liste></div>
    <div class="lk-baustein-neu"><input type="text" class="lk-eingabe" placeholder="${esc(platzhalter)}" aria-label="${esc(platzhalter)}">
    <button type="button" class="lk-knopf lk-knopf--klein" data-plus>Hinzufügen</button></div></div>`);
  const feld = box.querySelector("input");
  const zeichne = () => {
    box.querySelector("[data-liste]").innerHTML = werte.map((w, i) =>
      `<span class="lk-baustein">${esc(w)}<button type="button" data-weg="${i}" aria-label="„${esc(w)}“ entfernen">✕</button></span>`).join("")
      || `<span class="lk-klein">Noch keine Bausteine.</span>`;
  };
  const neu = () => {
    const w = feld.value.trim();
    if (!w) return;
    if (!werte.includes(w)) werte.push(w);
    feld.value = "";
    zeichne();
    aendere(werte.slice());
  };
  box.querySelector("[data-plus]").addEventListener("click", neu);
  feld.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); neu(); } });
  box.querySelector("[data-liste]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-weg]");
    if (!b) return;
    werte.splice(Number(b.dataset.weg), 1);
    zeichne();
    aendere(werte.slice());
  });
  zeichne();
  return box;
}

/** Auswahl 1 … max als Knöpfe */
export function zahlWahl({ wert, min = 1, max = 5, aendere, beschriftung }) {
  const box = el(`<div class="lk-zahlwahl" role="group" aria-label="${esc(beschriftung)}">${Array.from({ length: max - min + 1 }, (_, i) => min + i)
    .map((z) => `<button type="button" data-z="${z}" aria-pressed="${z === wert}">${z}</button>`).join("")}</div>`);
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-z]");
    if (!b) return;
    box.querySelectorAll("[data-z]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    aendere(Number(b.dataset.z));
  });
  return box;
}

/* ---------- Text mit antippbaren Wörtern ---------- */
/** Text als HTML, Bereiche [{von, bis, html}] ersetzt (sortiert, ohne Überschneidung) */
export function textMitMarken(text, marken) {
  let pos = 0;
  let html = "";
  const roh = (s) => esc(s).replace(/\n/g, "<br>");
  for (const m of [...marken].sort((a, b) => a.von - b.von)) {
    if (m.von < pos) continue;
    html += roh(text.slice(pos, m.von)) + m.html;
    pos = m.bis;
  }
  return html + roh(text.slice(pos));
}

export function abschnitt(nr, titel, hilfe = "") {
  return el(`<section class="lk-abschnitt"><h2>${nr ? `<span class="lk-nr">${nr}</span>` : ""}${esc(titel)}</h2>
    ${hilfe ? `<p class="lk-hilfe">${esc(hilfe)}</p>` : ""}</section>`);
}
