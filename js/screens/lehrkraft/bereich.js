// Lehrkraft-Bereich: Unterseiten. Der Router ruft das erst nach richtiger PIN auf.

import { zeigePakete } from "./pakete.js";
import { zeigePaket } from "./paket.js";
import { zeigeEditor, legeAufgabeAn } from "./editor/editor.js";
import { zeigeEinstellungen } from "./einstellungen.js";
import { zeigeTest } from "./testen.js";

const UNTERSEITEN = [
  [/^\/paket\/([^/]+)\/neu\/([A-Za-z]+)$/, (app, m, s) => legeAufgabeAn(app, decodeURIComponent(m[1]), m[2], s)],
  [/^\/paket\/([^/]+)\/aufgabe\/([^/]+)$/, (app, m, s) => zeigeEditor(app, decodeURIComponent(m[1]), decodeURIComponent(m[2]), s)],
  [/^\/paket\/([^/]+)$/, (app, m, s) => zeigePaket(app, decodeURIComponent(m[1]), s)],
  [/^\/test\/([^/]+)\/([^/]+?)(\/editor)?$/, (app, m, s) => zeigeTest(app, decodeURIComponent(m[1]), decodeURIComponent(m[2]), !!m[3], s)],
  [/^\/einstellungen$/, (app, m, s) => zeigeEinstellungen(app, s)],
  [/.*/, (app, m, s) => zeigePakete(app, s)],
];

export function zeigeLehrkraft(app, pfad, signal) {
  for (const [muster, screen] of UNTERSEITEN) {
    const m = pfad.match(muster);
    if (m) return screen(app, m, signal);
  }
}
