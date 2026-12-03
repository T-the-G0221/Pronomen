// Rundenlogik innerhalb einer Aufgabe (Karten, Sätze, Rätsel …).
// - Nach dem 2. Fehlversuch: Farb-Hinweis.
// - Falsch beantwortete Einträge kommen am Ende der Runde noch EINMAL.
// - Erfolg im 2. Versuch zählt genauso wie im ersten.

export const HINWEIS_AB = 2;

export function neueRunde(ids) {
  let zaehler = 0;
  const eintrag = (id, wiederholung = false) => ({ eid: `e${zaehler++}`, id, wiederholung });
  return {
    offen: ids.map((id) => eintrag(id)),
    fehler: {},          // eid → Anzahl Fehlversuche
    erledigt: 0,
    gesamt: ids.length,
    _neu: eintrag,
  };
}

/** Nächster Eintrag, der noch nicht angezeigt wird. */
export function naechsterFreier(runde, belegt = new Set()) {
  return runde.offen.find((e) => !belegt.has(e.eid)) ?? null;
}

export function meldeFalsch(runde, eid) {
  runde.fehler[eid] = (runde.fehler[eid] ?? 0) + 1;
  return { versuche: runde.fehler[eid], hinweis: runde.fehler[eid] >= HINWEIS_AB };
}

export function meldeRichtig(runde, eid) {
  const i = runde.offen.findIndex((e) => e.eid === eid);
  if (i < 0) return { wiederholung: false };
  const [e] = runde.offen.splice(i, 1);
  runde.erledigt++;
  let wiederholung = false;
  if ((runde.fehler[eid] ?? 0) > 0 && !e.wiederholung) {
    runde.offen.push(runde._neu(e.id, true));
    runde.gesamt++;
    wiederholung = true;
  }
  return { wiederholung };
}

export function istFertig(runde) {
  return runde.offen.length === 0;
}
