// Querschnitts-Prüfungen: Offline-Liste, keine externen Requests, Farbregel.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = fileURLToPath(new URL("../..", import.meta.url));
const APP_ORDNER = ["css", "js", "fonts", "img", "vendor", "audio"];

function dateien(ordner) {
  const voll = join(WURZEL, ordner);
  if (!existsSync(voll)) return [];
  return readdirSync(voll).flatMap((n) => {
    const p = join(voll, n);
    return statSync(p).isDirectory() ? dateien(join(ordner, n)) : [relative(WURZEL, p).split(sep).join("/")];
  });
}
const appDateien = APP_ORDNER.flatMap(dateien).filter((d) => !/(^|\/)(LICENSE|OFL)[^/]*$/i.test(d) && !d.endsWith(".md"));

test("Service Worker: Precache-Liste ist vollständig und zeigt nur auf vorhandene Dateien", () => {
  const sw = readFileSync(join(WURZEL, "sw.js"), "utf8");
  const liste = [...sw.matchAll(/^\s*"([^"]+)",?$/gm)].map((m) => m[1]).filter((x) => x !== "./");
  for (const d of appDateien) assert.ok(liste.includes(d), `fehlt in sw.js: ${d}`);
  for (const d of liste) assert.ok(existsSync(join(WURZEL, d)), `existiert nicht: ${d}`);
  for (const d of ["index.html", "manifest.json", "beispielpaket.json"]) assert.ok(liste.includes(d), d);
});

test("Keine externen Requests (keine http(s)-Adressen im App-Code)", () => {
  const pruefen = ["index.html", "manifest.json", "sw.js", ...appDateien.filter((d) => /\.(js|css|html|json)$/.test(d))];
  for (const d of pruefen) {
    const inhalt = readFileSync(join(WURZEL, d), "utf8");
    const treffer = inhalt.match(/https?:\/\/[^\s"'`)]+/g)?.filter((u) => !u.startsWith("http://www.w3.org/")) ?? [];
    assert.deepEqual(treffer, [], `${d} enthält externe Adresse(n)`);
  }
});

/* ---------- Farbregel ---------- */
function hsl(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let hue = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: hue * 60, s, l };
}
export function istGrammatikFarbe(hex) {
  const { h, s, l } = hsl(hex);
  if (s < 0.35 || l > 0.8 || l < 0.15) return false;     // grau, sehr hell (Pastell), sehr dunkel
  const blau = h >= 195 && h <= 255;
  const gruen = h >= 85 && h <= 165;
  const rot = (h < 10 || h > 345) && l < 0.7;
  return blau || gruen || rot;
}

test("Farbregel: Blau/Rot/Grün nur in tokens.css (Grammatik)", () => {
  assert.ok(istGrammatikFarbe("#2563D6") && istGrammatikFarbe("#D7322E") && istGrammatikFarbe("#1E8A47"));
  assert.ok(!istGrammatikFarbe("#F28A2E") && !istGrammatikFarbe("#8E75C9") && !istGrammatikFarbe("#F7BAC4"));
  const pruefen = ["index.html", "manifest.json", ...appDateien.filter((d) => /\.(js|css)$/.test(d) && d !== "css/tokens.css")];
  for (const d of pruefen) {
    const inhalt = readFileSync(join(WURZEL, d), "utf8");
    for (const [hex] of inhalt.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) {
      assert.ok(!istGrammatikFarbe(hex), `${d}: Farbe ${hex} sieht nach Grammatik-Farbe aus`);
    }
    assert.ok(!/\b(blue|red|green|lime|navy|teal)\b\s*[;"')]/i.test(inhalt), `${d}: benannte Grammatik-Farbe`);
  }
});
