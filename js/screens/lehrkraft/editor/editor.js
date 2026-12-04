// Aufgaben-Editor: gemeinsamer Rahmen (Name, Anweisung, Stufe, Meldungen, Speichern)
// + ein Formular je Aufgabentyp. Jede Änderung wird nach kurzer Pause gespeichert.

import { el, esc, toast } from "../../../ui/dom.js";
import { rahmen } from "../rahmen.js";
import { testLink } from "../testen.js";
import { dialog } from "../dialog.js";
import { holePaket, speicherePaket } from "../../../speicher/daten.js";
import { istThemenPaket } from "../../../kern/themen.js";
import { ladeBilderFuer } from "../../../speicher/bilder.js";
import { STUFEN, pruefeAufgabe } from "../../../kern/paket.js";
import { TYP_INFO, FESTE_KACHEL, lesePaket, istBekannterTyp } from "../../../kern/verwaltung.js";
import { neueAufgabe, hinweiseZu } from "../../../kern/editor.js";
import * as sortieren from "./sortieren.js";
import * as hoersaetze from "./hoersaetze.js";
import * as lueckentext from "./lueckentext.js";
import * as stellvertreter from "./stellvertreter.js";
import * as fehlerdetektiv from "./fehlerdetektiv.js";
import * as raetsel from "./raetsel.js";
import * as raetselWerkstatt from "./raetselWerkstatt.js";
import * as freitext from "./freitext.js";

const EDITOREN = { sortieren, hoersaetze, lueckentext, stellvertreter, fehlerdetektiv, raetsel, raetselWerkstatt, freitext };
const SPEICHER_PAUSE = 400;
const paketLink = (id) => `#/lehrkraft/paket/${encodeURIComponent(id)}`;
export const aufgabeLink = (paketId, aufgabeId) => `${paketLink(paketId)}/aufgabe/${encodeURIComponent(aufgabeId)}`;

/** Neu angelegt und noch nicht angefasst → beim Verlassen wieder entfernen */
const frisch = new Set();

async function ladeEigenesPaket(id) {
  if (istThemenPaket(id)) return null;
  const l = lesePaket(await holePaket(id));
  return l.kaputt ? null : l.paket;
}

function fehlerScreen(app, paketId, text) {
  const main = rahmen(app, "pakete");
  main.innerHTML = `<a class="lk-zurueck" href="${paketId ? paketLink(paketId) : "#/lehrkraft/pakete"}">← Zurück</a><p class="lk-hinweis">${esc(text)}</p>`;
}

/** #/lehrkraft/paket/<id>/neu/<typ>: Aufgabe anlegen und in den Editor wechseln */
export async function legeAufgabeAn(app, paketId, typ, signal) {
  const paket = await ladeEigenesPaket(paketId);
  if (signal.aborted) return;
  if (!paket) return fehlerScreen(app, null, "In diesem Paket können keine Aufgaben angelegt werden. Mitgeliefertes Paket? Dann zuerst duplizieren.");
  if (!istBekannterTyp(typ)) return fehlerScreen(app, paketId, "Diese Aufgabenart gibt es nicht.");
  const a = neueAufgabe(typ);
  await speicherePaket({ ...paket, aufgaben: [...paket.aufgaben, a] });
  frisch.add(a.id);
  if (!signal.aborted) location.replace(aufgabeLink(paketId, a.id));
}

/** #/lehrkraft/paket/<id>/aufgabe/<aufgabeId> */
export async function zeigeEditor(app, paketId, aufgabeId, signal) {
  let paket = await ladeEigenesPaket(paketId);
  let aufgabe = paket?.aufgaben.find((a) => a.id === aufgabeId);
  if (aufgabe) await ladeBilderFuer(aufgabe);
  if (signal.aborted) return;
  if (!aufgabe || !EDITOREN[aufgabe.typ]) return fehlerScreen(app, paket ? paketId : null, "Diese Aufgabe gibt es nicht (mehr) oder sie kann hier nicht bearbeitet werden.");
  aufgabe = structuredClone(aufgabe);
  const info = TYP_INFO[aufgabe.typ];

  /* ---------- Speichern ---------- */
  let timer = null;
  let geaendert = false;
  const status = el(`<span class="lk-speicherstatus" role="status">✓ Gespeichert</span>`);
  const speichereJetzt = () => {
    clearTimeout(timer);
    timer = null;
    const neu = { ...paket, aufgaben: paket.aufgaben.map((a) => (a.id === aufgabe.id ? structuredClone(aufgabe) : a)) };
    paket = neu;
    // speicherePaket reiht sich selbst ein (speicher/daten.js) – sofort aufrufen, nicht verzögern
    return speicherePaket(neu)
      .then(() => { if (!timer) status.textContent = "✓ Gespeichert"; })
      .catch((e) => { console.error(e); status.textContent = "⚠ Nicht gespeichert"; toast("Speichern hat nicht geklappt."); });
  };
  signal.addEventListener("abort", () => {
    if (timer) speichereJetzt();
    if (frisch.has(aufgabe.id) && !geaendert) {
      // Nur angelegt, nie bearbeitet → nicht als leere Aufgabe liegen lassen
      frisch.delete(aufgabe.id);
      paket = { ...paket, aufgaben: paket.aufgaben.filter((a) => a.id !== aufgabe.id) };
      speicherePaket(paket).catch(() => {});
    }
  }, { once: true });

  /* ---------- Aufbau ---------- */
  const main = rahmen(app, "pakete");
  main.classList.add("lk-inhalt--breit");
  const kopf = el(`<div class="lk-editor-kopf">
    <a class="lk-zurueck" href="${paketLink(paketId)}">← ${esc(paket.titel)}</a>
    <div class="lk-zeile"><h1>${esc(info.name)}</h1></div>
    <p class="lk-text">${esc(info.satz)}</p></div>`);
  kopf.querySelector(".lk-zeile").appendChild(status);

  const allgemein = el(`<section class="lk-abschnitt lk-allgemein">
    <label class="lk-feld">Name der Aufgabe (sieht nur die Lehrkraft)<input type="text" class="lk-eingabe" data-titel maxlength="60" value="${esc(aufgabe.titel ?? "")}"></label>
    ${aufgabe.typ === "freitext" ? "" : `<label class="lk-feld">Anweisung für die Kinder (wird vorgelesen)<input type="text" class="lk-eingabe" data-anweisung maxlength="140" value="${esc(aufgabe.anweisung ?? "")}"></label>`}
    ${FESTE_KACHEL[aufgabe.typ] ? `<p class="lk-klein">Erscheint bei den Kindern in der Kachel „${FESTE_KACHEL[aufgabe.typ]}“.</p>`
      : `<div class="lk-feld"><span>Für welche Kinder?</span><div class="lk-stufen" role="group" aria-label="Stufe">${STUFEN.map((s) =>
        `<button type="button" data-stufe="${s}" aria-pressed="${s === aufgabe.stufe}">${s === "alle" ? "Alle" : `${"⭐".repeat(s)} Stufe ${s}`}</button>`).join("")}</div></div>`}
  </section>`);

  const meldungen = el(`<section class="lk-meldungen" aria-live="polite"></section>`);
  const fuss = el(`<div class="lk-editor-fuss">
    <div class="lk-zeile lk-zeile--links"><a class="lk-knopf lk-knopf--haupt" href="${paketLink(paketId)}" data-fertig>Fertig</a>
    <a class="lk-knopf" href="${testLink(paketId, aufgabe.id, true)}" data-testen>▶ Als Kind testen</a></div>
    <button type="button" class="lk-knopf lk-knopf--gefahr-leise" data-loeschen>Aufgabe löschen</button></div>`);

  const zeigeMeldungen = () => {
    const fehler = pruefeAufgabe(aufgabe);
    const hinweise = hinweiseZu(aufgabe);
    meldungen.innerHTML = (fehler.length
      ? `<div class="lk-meldung lk-meldung--offen"><b>Noch nicht fertig.</b> Die Kinder sehen die Aufgabe erst, wenn das erledigt ist:
          <ul>${fehler.map((f) => `<li>${esc(f.charAt(0).toUpperCase() + f.slice(1))}.</li>`).join("")}</ul></div>`
      : `<div class="lk-meldung lk-meldung--ok">✓ Die Aufgabe ist fertig${aufgabe.sichtbar === false ? " (aber ausgeblendet)" : ""}.</div>`)
      + (hinweise.length ? `<ul class="lk-hinweise">${hinweise.map((h) => `<li class="lk-hinweis-${h.art}">${h.art === "warn" ? "⚠" : "ℹ"} ${esc(h.text)}</li>`).join("")}</ul>` : "");
  };

  const ctx = {
    signal,
    aufgabe: () => aufgabe,
    aendere: (teil) => {
      aufgabe = { ...aufgabe, ...teil };
      geaendert = true;
      frisch.delete(aufgabe.id);
      status.textContent = "Speichert …";
      clearTimeout(timer);
      timer = setTimeout(speichereJetzt, SPEICHER_PAUSE);
      zeigeMeldungen();
    },
  };

  allgemein.querySelector("[data-titel]").addEventListener("input", (e) => ctx.aendere({ titel: e.target.value }));
  allgemein.querySelector("[data-anweisung]")?.addEventListener("input", (e) => ctx.aendere({ anweisung: e.target.value }));
  allgemein.querySelector(".lk-stufen")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-stufe]");
    if (!b) return;
    allgemein.querySelectorAll("[data-stufe]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    ctx.aendere({ stufe: b.dataset.stufe === "alle" ? "alle" : Number(b.dataset.stufe) });
  });
  fuss.querySelector("[data-loeschen]").addEventListener("click", async () => {
    const ja = await dialog({ titel: "Aufgabe löschen?", text: `„${aufgabe.titel || info.name}“ wird aus dem Paket entfernt. Das lässt sich nicht rückgängig machen.`, ok: "Löschen", gefahr: true, signal });
    if (!ja) return;
    clearTimeout(timer);
    timer = null;
    paket = { ...paket, aufgaben: paket.aufgaben.filter((a) => a.id !== aufgabe.id) };
    frisch.delete(aufgabe.id);
    geaendert = true;
    await speicherePaket(paket);
    location.hash = paketLink(paketId);
  });

  main.append(kopf, allgemein, EDITOREN[aufgabe.typ].baue(ctx), meldungen, fuss);
  zeigeMeldungen();
}
