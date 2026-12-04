// Lehrkraft: ein Paket – Aufgabenliste ordnen (ziehen), Stufe, ein-/ausblenden, „Neue Aufgabe“.

import { el, esc, toast } from "../../ui/dom.js";
import { ICON, haus } from "../../ui/svg/figuren.js";
import { tierKopf } from "../../ui/svg/tiere.js";
import { rahmen } from "./rahmen.js";
import { dialog } from "./dialog.js";
import { paketLink, paketListe, dupliziereUndSpeichere } from "./pakete.js";
import { BEISPIEL_ID, ladeBeispielpaket, holePaket, speicherePaket } from "../../speicher/daten.js";
import { TYPEN, STUFEN } from "../../kern/paket.js";
import { TYP_INFO, FESTE_KACHEL, lesePaket, aendereAufgabe, ordneAufgaben, aufgabenStatus, istBekannterTyp } from "../../kern/verwaltung.js";

const LUPE = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="20" cy="20" r="12" fill="#FFFDF8" stroke="#3E2A1C" stroke-width="4"/><path d="M29 29 L41 41" stroke="#3E2A1C" stroke-width="6" stroke-linecap="round"/></svg>`;
const TYP_BILD = {
  sortieren: haus("er"),
  hoersaetze: ICON.lautsprecher,
  lueckentext: ICON.luecke,
  stellvertreter: tierKopf("hund"),
  fehlerdetektiv: LUPE,
  raetsel: ICON.raetsel,
  raetselWerkstatt: ICON.stift,
  freitext: ICON.stift,
};
const typBild = (typ) => TYP_BILD[typ] ?? "";

async function ladeFuerLehrkraft(id) {
  if (id === BEISPIEL_ID) return { paket: await ladeBeispielpaket(), schreibgeschuetzt: true };
  const roh = await holePaket(id);
  if (!roh) return null;
  const l = lesePaket(roh);
  return l.kaputt ? { kaputt: true, titel: l.titel } : { paket: l.paket, schreibgeschuetzt: false };
}

export async function zeigePaket(app, id, signal) {
  let geladen = await ladeFuerLehrkraft(id);
  if (signal.aborted) return;
  const main = rahmen(app, "pakete");
  const zurueck = `<a class="lk-zurueck" href="#/lehrkraft/pakete">← Alle Pakete</a>`;
  if (!geladen || geladen.kaputt) {
    main.innerHTML = `${zurueck}<h1>${geladen ? esc(geladen.titel) : "Paket nicht gefunden"}</h1>
      <p class="lk-hinweis">${geladen ? "Dieses Paket ist beschädigt und kann nicht geöffnet werden. In der Liste lässt es sich löschen." : "Dieses Paket gibt es nicht (mehr)."}</p>`;
    return;
  }
  let paket = geladen.paket;
  const nurLesen = geladen.schreibgeschuetzt;

  // Stand sofort übernehmen, Schreiben der Reihe nach – schnelle Änderungen gehen nicht verloren
  let warteschlange = Promise.resolve();
  const speichere = (neu) => {
    paket = neu;
    warteschlange = warteschlange.then(() => speicherePaket(neu)).catch((e) => {
      console.error(e);
      toast("Speichern hat nicht geklappt.");
    });
    return warteschlange;
  };

  const zeichne = () => {
    main.innerHTML = `${zurueck}
      <div class="lk-zeile"><h1>${esc(paket.titel)}</h1>
        ${nurLesen ? "" : `<button type="button" class="lk-knopf lk-knopf--haupt" data-neue-aufgabe>+ Neue Aufgabe</button>`}</div>
      ${nurLesen ? `<div class="lk-hinweis lk-zeile"><span>Das Beispielpaket kann nicht verändert werden. Zum Bearbeiten zuerst eine eigene Kopie anlegen.</span>
        <button type="button" class="lk-knopf lk-knopf--haupt" data-duplizieren>Duplizieren</button></div>`
        : `<p class="lk-text">Reihenfolge ändern: Aufgabe am Griff ⠿ festhalten und ziehen.</p>`}
      ${paket.aufgaben.length ? `<ol class="lk-aufgaben">${paket.aufgaben.map((a) => zeile(a, nurLesen)).join("")}</ol>`
        : `<p class="lk-leer">Noch keine Aufgaben. Mit „+ Neue Aufgabe“ geht es los.</p>`}`;

    main.querySelector("[data-duplizieren]")?.addEventListener("click", async () => {
      const kopie = await dupliziereUndSpeichere(paket, await paketListe());
      toast(`„${kopie.titel}“ angelegt.`);
      location.hash = paketLink(kopie.id);
    });
    main.querySelector("[data-neue-aufgabe]")?.addEventListener("click", () => waehleTyp(paket.id, signal));
    if (nurLesen) return;

    main.querySelectorAll("[data-stufe]").forEach((s) => s.addEventListener("change", async () => {
      const wert = s.value === "alle" ? "alle" : Number(s.value);
      await speichere(aendereAufgabe(paket, s.closest("[data-id]").dataset.id, { stufe: wert }));
    }));
    main.querySelectorAll("[data-sichtbar]").forEach((c) => c.addEventListener("change", async () => {
      const li = c.closest("[data-id]");
      li.classList.toggle("lk-aufgabe--aus", !c.checked);
      await speichere(aendereAufgabe(paket, li.dataset.id, { sichtbar: c.checked }));
    }));
    const liste = main.querySelector(".lk-aufgaben");
    if (liste) ordneDurchZiehen(liste, signal, async (ids) => {
      await speichere(ordneAufgaben(paket, ids));
    });
  };
  zeichne();
}

function zeile(a, nurLesen) {
  const st = aufgabenStatus(a);
  const info = TYP_INFO[a.typ];
  const stufe = FESTE_KACHEL[a.typ]
    ? `<span class="lk-stufe-fest">Kachel „${FESTE_KACHEL[a.typ]}“</span>`
    : `<label class="lk-stufe">Stufe <select data-stufe ${nurLesen ? "disabled" : ""}>${STUFEN.map((s) =>
        `<option value="${s}" ${s === a.stufe ? "selected" : ""}>${s === "alle" ? "alle" : s}</option>`).join("")}</select></label>`;
  const warnung = st.gueltig ? "" : `<p class="lk-warnung">⚠ Wird den Kindern nicht gezeigt: ${esc(st.meldungen.join(", "))}.</p>`;
  return `<li class="lk-aufgabe ${st.sichtbar ? "" : "lk-aufgabe--aus"}" data-id="${esc(a.id)}">
    ${nurLesen ? "" : `<span class="lk-griff" aria-label="Ziehen zum Sortieren">⠿</span>`}
    <span class="lk-typ-bild">${typBild(a.typ)}</span>
    <div class="lk-aufgabe-text"><b>${esc(a.titel || info?.name || a.typ)}</b>
      <span>${esc(info?.name ?? a.typ)}</span>${warnung}</div>
    <div class="lk-aufgabe-knoepfe">${stufe}
      <label class="lk-sichtbar"><input type="checkbox" data-sichtbar ${st.sichtbar ? "checked" : ""} ${nurLesen ? "disabled" : ""}> sichtbar</label></div>
  </li>`;
}

/** Listeneinträge am Griff ziehen. Ruft `fertig(ids)` mit der neuen Reihenfolge. */
function ordneDurchZiehen(liste, signal, fertig) {
  liste.addEventListener("pointerdown", (e) => {
    const griff = e.target.closest(".lk-griff");
    if (!griff) return;
    e.preventDefault();
    const li = griff.closest("li");
    const vorher = [...liste.children].map((x) => x.dataset.id).join();
    li.classList.add("lk-aufgabe--zieht");
    // Am Fenster lauschen: Beim Umhängen im DOM ginge eine Zeiger-Bindung am Griff verloren
    const bewege = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const andere = [...liste.children].filter((x) => x !== li);
      const davor = andere.find((x) => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
      if (davor) { if (li.nextElementSibling !== davor) liste.insertBefore(li, davor); }
      else if (liste.lastElementChild !== li) liste.appendChild(li);
    };
    const los = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      removeEventListener("pointermove", bewege);
      removeEventListener("pointerup", los);
      removeEventListener("pointercancel", los);
      li.classList.remove("lk-aufgabe--zieht");
      const ids = [...liste.children].map((x) => x.dataset.id);
      if (ids.join() !== vorher) fertig(ids);
    };
    addEventListener("pointermove", bewege, { signal });
    addEventListener("pointerup", los, { signal });
    addEventListener("pointercancel", los, { signal });
  }, { signal });
}

/** Typ für eine neue Aufgabe wählen (Bild + 1 Satz Erklärung) */
async function waehleTyp(paketId, signal) {
  const inhalt = el(`<div class="lk-typen">${TYPEN.map((t) => `<button type="button" class="lk-typ" data-typ="${t}">
      <span class="lk-typ-bild">${typBild(t)}</span><span><b>${esc(TYP_INFO[t].name)}</b><br>${esc(TYP_INFO[t].satz)}</span></button>`).join("")}</div>`);
  inhalt.addEventListener("click", (e) => {
    const b = e.target.closest("[data-typ]");
    if (b) inhalt.dispatchEvent(new CustomEvent("dialog-wahl", { detail: b.dataset.typ }));
  });
  const typ = await dialog({ titel: "Neue Aufgabe", text: "Welche Art von Aufgabe?", ok: "", inhalt, signal });
  if (typeof typ === "string") location.hash = `${paketLink(paketId)}/neu/${typ}`;
}

/** Platzhalter, bis es den Editor für den Typ gibt (Issues 08/09) */
export async function zeigeNeueAufgabe(app, paketId, typ, signal) {
  const main = rahmen(app, "pakete");
  const info = istBekannterTyp(typ) ? TYP_INFO[typ] : null;
  main.innerHTML = `<a class="lk-zurueck" href="${paketLink(paketId)}">← Zurück zum Paket</a>
    <div class="lk-zeile lk-zeile--links"><span class="lk-typ-bild lk-typ-bild--gross">${typBild(typ)}</span>
      <h1>Neue Aufgabe: ${esc(info?.name ?? "unbekannter Typ")}</h1></div>
    ${info ? `<p class="lk-text">${esc(info.satz)}</p>` : ""}
    <p class="lk-hinweis">Den Editor für diese Aufgabenart gibt es noch nicht – er kommt mit der nächsten Ausbaustufe.</p>`;
}
