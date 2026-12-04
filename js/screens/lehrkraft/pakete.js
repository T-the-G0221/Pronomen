// Lehrkraft: Liste aller Aufgabenpakete – neu, öffnen, aktiv setzen, duplizieren, umbenennen, löschen.

import { esc, toast } from "../../ui/dom.js";
import { rahmen } from "./rahmen.js";
import { dialog } from "./dialog.js";
import { einstellungen, setze } from "../../einstellungen.js";
import { ladeBeispielpaket, gespeichertePakete, speicherePaket, loeschePaket } from "../../speicher/daten.js";
import { THEMEN, istThemenPaket } from "../../kern/themen.js";
import { lesePaket, neuesPaket, dupliziere, eindeutigerTitel } from "../../kern/verwaltung.js";

export const paketLink = (id) => `#/lehrkraft/paket/${encodeURIComponent(id)}`;

/** Mitgelieferte Pakete der Welten (Bauernhof, Winter …) + alle gespeicherten, aufbereitet für die Liste */
export async function paketListe() {
  const mitgeliefert = [];
  for (const t of THEMEN) {
    try {
      const p = await ladeBeispielpaket(t.id);
      mitgeliefert.push({ id: t.id, titel: p.titel, anzahl: p.aufgaben.length, kaputt: false, paket: p, beispiel: true, welt: t.name });
    } catch { /* offline und nie geladen → weglassen */ }
  }
  const eigene = (await gespeichertePakete()).map(lesePaket).filter((p) => p.id && !istThemenPaket(p.id));
  eigene.sort((a, b) => a.titel.localeCompare(b.titel, "de"));
  return [...mitgeliefert, ...eigene];
}

/** Welches Paket sehen die Kinder wirklich? (fehlt/kaputt → Paket der gespielten Welt) */
export function effektivAktiv(liste) {
  const { aktivesPaket: id, thema } = einstellungen();
  return liste.some((p) => p.id === id && !p.kaputt) ? id : thema;
}

/** Für Kinder aktiv setzen. Ein Welt-Paket schaltet auch die Welt um (und gibt sie frei). */
export function setzeAktiv(id) {
  if (!istThemenPaket(id)) return setze({ aktivesPaket: id });
  const frei = einstellungen().themenFrei.includes(id) ? einstellungen().themenFrei : [...einstellungen().themenFrei, id];
  return setze({ themenFrei: frei, thema: id, aktivesPaket: id });
}

/** Kopie anlegen und speichern; gibt die Kopie zurück */
export async function dupliziereUndSpeichere(paket, liste) {
  const kopie = dupliziere(paket, { vorhandeneTitel: liste.map((p) => p.titel) });
  return speicherePaket(kopie);
}

export async function zeigePakete(app, signal) {
  const zeichne = async () => {
    const liste = await paketListe();
    if (signal.aborted) return;
    const aktiv = effektivAktiv(liste);
    const main = rahmen(app, "pakete");
    main.innerHTML = `
      <div class="lk-zeile"><h1>Aufgabenpakete</h1>
        <button type="button" class="lk-knopf lk-knopf--haupt" data-neu>+ Neues Paket</button></div>
      <p class="lk-text">Die Kinder sehen immer genau ein Paket – das, was „Für Kinder aktiv“ ist.</p>
      <ul class="lk-liste">${liste.map((p) => karte(p, p.id === aktiv)).join("")}</ul>`;

    main.querySelector("[data-neu]").addEventListener("click", async () => {
      const titel = await dialog({ titel: "Neues Paket", text: "Wie soll das Paket heißen?", eingabe: "", ok: "Anlegen", signal });
      if (!titel) return;
      const p = await speicherePaket(neuesPaket({ titel: eindeutigerTitel(titel, liste.map((x) => x.titel)) }));
      location.hash = paketLink(p.id);
    });

    main.querySelectorAll("[data-aktion]").forEach((k) => k.addEventListener("click", async () => {
      const p = liste.find((x) => x.id === k.closest("[data-id]").dataset.id);
      const aktion = k.dataset.aktion;
      if (aktion === "aktiv") {
        await setzeAktiv(p.id);
        toast(`Die Kinder sehen jetzt „${p.titel}“.`);
      } else if (aktion === "duplizieren") {
        const kopie = await dupliziereUndSpeichere(p.paket, liste);
        toast(`„${kopie.titel}“ angelegt.`);
      } else if (aktion === "umbenennen") {
        const titel = await dialog({ titel: "Paket umbenennen", eingabe: p.titel, ok: "Speichern", signal });
        if (!titel || titel === p.titel) return;
        await speicherePaket({ ...p.paket, titel: eindeutigerTitel(titel, liste.filter((x) => x.id !== p.id).map((x) => x.titel)) });
      } else if (aktion === "loeschen") {
        const warAktiv = p.id === einstellungen().aktivesPaket;
        const ja = await dialog({
          titel: `„${p.titel}“ löschen?`,
          text: `Das Paket und alle seine Aufgaben sind danach weg. Das lässt sich nicht rückgängig machen.${warAktiv ? ` Die Kinder sehen danach wieder das Paket der Welt „${THEMEN.find((t) => t.id === einstellungen().thema)?.name ?? "Bauernhof"}“.` : ""}`,
          ok: "Löschen", gefahr: true, signal,
        });
        if (!ja) return;
        await loeschePaket(p.id);
        if (warAktiv) await setze({ aktivesPaket: einstellungen().thema });
      }
      if (!signal.aborted) await zeichne();
    }, { signal }));
  };
  await zeichne();
}

function karte(p, aktiv) {
  const anzahl = `${p.anzahl} ${p.anzahl === 1 ? "Aufgabe" : "Aufgaben"}`;
  const marken = [
    aktiv ? `<span class="lk-marke lk-marke--aktiv">✓ Für Kinder aktiv</span>` : "",
    p.beispiel ? `<span class="lk-marke">Welt ${esc(p.welt)} · mitgeliefert, nicht änderbar</span>` : "",
    p.kaputt ? `<span class="lk-marke lk-marke--warnung">⚠ beschädigt</span>` : "",
  ].join("");
  const k = (aktion, text, extra = "") => `<button type="button" class="lk-knopf lk-knopf--klein ${extra}" data-aktion="${aktion}">${text}</button>`;
  const knoepfe = p.kaputt
    ? k("loeschen", "Löschen", "lk-knopf--gefahr-leise")
    : [
        `<a class="lk-knopf lk-knopf--klein" href="${paketLink(p.id)}">Öffnen</a>`,
        aktiv ? "" : k("aktiv", "Für Kinder aktiv setzen"),
        k("duplizieren", "Duplizieren"),
        p.beispiel ? "" : k("umbenennen", "Umbenennen"),
        p.beispiel ? "" : k("loeschen", "Löschen", "lk-knopf--gefahr-leise"),
      ].join("");
  const info = p.kaputt
    ? `${esc(p.meldung ?? "Das Paket ist beschädigt.")} Die Kinder sehen stattdessen ein mitgeliefertes Paket.`
    : p.anzahl === 0 ? "Noch keine Aufgaben" : anzahl;
  return `<li class="lk-karte ${aktiv ? "lk-karte--aktiv" : ""}" data-id="${esc(p.id)}">
    <div class="lk-karte-kopf"><b class="lk-karte-titel">${esc(p.titel)}</b>${marken}</div>
    <p class="lk-karte-info">${info}</p>
    <div class="lk-karte-knoepfe">${knoepfe}</div></li>`;
}
