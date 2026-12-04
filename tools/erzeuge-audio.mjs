// Erzeugt die Vorlese-Aufnahmen (MP3) mit einer neuronalen Stimme.
// Läuft nur beim Entwickeln, nie in der App: Die App spielt danach nur die fertigen Dateien
// ab (offline, keine Daten verlassen das Gerät).
//
// Anbieter (ANBIETER=…):
//  piper  (Standard) freie Stimmen, laufen lokal, kein Konto/Schlüssel. Braucht Python mit
//         `pip install piper-tts` und ffmpeg. Die Stimme (CC0) wird beim ersten Mal von
//         huggingface.co nach ~/.cache/piper-stimmen geladen. STIMME=de_DE-kerstin-medium,
//         TEMPO=1.12 (größer = langsamer).
//  openai gpt-4o-mini-tts, braucht OPENAI_API_KEY. STIMME=coral (alloy, ash, ballad, coral, echo,
//         fable, nova, onyx, sage, shimmer, verse).
//
//   npm run audio                                 fehlende Sätze erzeugen, alte Dateien löschen
//   npm run audio -- --probe 5                    nur 5 Sätze (Hörprobe)
//   npm run audio -- --trocken                    nur anzeigen, was erzeugt würde
//   npm run audio -- --neu                        alles neu
//   ANBIETER=openai OPENAI_API_KEY=sk-… npm run audio    (Stimmwechsel → automatisch alles neu)
//
// Schreibt audio/<hash>.mp3, audio/index.json und die Audio-Liste + VERSION in sw.js.
// Danach: npm test, committen.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { homedir, tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { dateiname } from "../js/kern/aufnahmen.js";
import { sammleVorlesetexte, ladeBeispielpaket } from "./vorlesetexte.mjs";

// Hinter einem HTTPS-Proxy: Nodes fetch nutzt ihn nur mit NODE_USE_ENV_PROXY=1 → neu starten.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const WURZEL = fileURLToPath(new URL("..", import.meta.url));
const ORDNER = join(WURZEL, "audio");
const INDEX = join(ORDNER, "index.json");
const SW = join(WURZEL, "sw.js");

const ANBIETER = process.env.ANBIETER ?? "piper";
if (!["piper", "openai"].includes(ANBIETER)) throw new Error(`Unbekannter ANBIETER „${ANBIETER}“ (piper oder openai)`);
const MODELL = ANBIETER === "piper" ? "piper" : process.env.MODELL ?? "gpt-4o-mini-tts";
const STIMME = process.env.STIMME ?? (ANBIETER === "piper" ? "de_DE-kerstin-medium" : "coral");
const TEMPO = Number(process.env.TEMPO ?? 1.12);
const ANWEISUNG = ANBIETER === "piper" ? `length_scale ${TEMPO}, Gedankenstrich als Komma` : process.env.ANWEISUNG ?? [
  "Sprich Hochdeutsch (Deutschland), ohne Akzent.",
  "Du bist eine warme, freundliche Begleitfigur in einer Lern-App für Kinder der 2. Klasse.",
  "Sprich ruhig, etwas langsamer als normal und sehr deutlich, fröhlich, aber nicht übertrieben.",
  "Lies genau den Text, ohne etwas wegzulassen oder hinzuzufügen.",
  "Bei „…“ mach eine kurze Pause, als ob dort ein Wort fehlt.",
  "Die Wörter er, sie und es deutlich aussprechen. Tierlaute (z. B. Miau!, Wau wau!) spielerisch nachmachen.",
].join(" ");

const args = process.argv.slice(2);
const trocken = args.includes("--trocken");
const neu = args.includes("--neu");
const probe = args.includes("--probe") ? Number(args[args.indexOf("--probe") + 1] || 5) : Infinity;

function ladeIndex() {
  try { return JSON.parse(readFileSync(INDEX, "utf8")); } catch { return { dateien: {} }; }
}

async function erzeugeOpenAI(satz, ziel, versuch = 1) {
  const antwort = await fetch(process.env.OPENAI_URL ?? "https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      // In der Cloud-Umgebung setzt der Proxy den echten Schlüssel ein.
      Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? "vom-proxy"}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: MODELL, voice: STIMME, input: satz, instructions: ANWEISUNG, response_format: "mp3" }),
  });
  if (!antwort.ok) {
    const text = await antwort.text();
    if ((antwort.status === 429 || antwort.status >= 500) && versuch < 5) {
      await new Promise((ok) => setTimeout(ok, 2000 * versuch));
      return erzeugeOpenAI(satz, ziel, versuch + 1);
    }
    throw new Error(`OpenAI ${antwort.status}: ${text.slice(0, 300)}`);
  }
  writeFileSync(ziel, Buffer.from(await antwort.arrayBuffer()));
}

/* ---------------- Piper ---------------- */

/** Lädt die Stimme einmal nach ~/.cache/piper-stimmen und gibt den Pfad der .onnx-Datei zurück. */
async function piperStimme() {
  const ordner = join(homedir(), ".cache", "piper-stimmen");
  const onnx = join(ordner, `${STIMME}.onnx`);
  if (existsSync(onnx) && existsSync(`${onnx}.json`)) return onnx;
  const m = /^([a-z]{2})_([A-Z]{2})-(.+)-(x_low|low|medium|high)$/.exec(STIMME);
  if (!m) throw new Error(`STIMME „${STIMME}“ sieht nicht wie eine Piper-Stimme aus (z. B. de_DE-kerstin-medium)`);
  const url = `https://huggingface.co/rhasspy/piper-voices/resolve/main/${m[1]}/${m[1]}_${m[2]}/${m[3]}/${m[4]}/${STIMME}.onnx`;
  mkdirSync(ordner, { recursive: true });
  for (const [von, nach] of [[url, onnx], [`${url}.json`, `${onnx}.json`]]) {
    console.log(`Lade ${von} …`);
    const r = await fetch(von);
    if (!r.ok) throw new Error(`Download fehlgeschlagen (${r.status}): ${von}`);
    writeFileSync(nach, Buffer.from(await r.arrayBuffer()));
  }
  return onnx;
}

/** Erzeugt alle Sätze in einem Python-Lauf (Stimme nur einmal laden), dann ffmpeg → MP3. */
async function erzeugePiper(auftraege) {
  const onnx = await piperStimme();
  const tmp = mkdtempSync(join(tmpdir(), "piper-"));
  try {
    // Piper überspringt „ – “ oft ohne Pause („der – er.“) → als Komma sprechen
    const liste = auftraege.map(([d, s], i) => ({ text: s, sprich: s.replace(/\s+[–—]\s+/g, ", "), wav: join(tmp, `${i}.wav`), mp3: join(ORDNER, d) }));
    const py = spawnSync("python3", [join(WURZEL, "tools", "piper-stapel.py"), onnx, String(TEMPO)],
      { input: liste.map((x) => JSON.stringify(x)).join("\n"), stdio: ["pipe", "inherit", "inherit"] });
    if (py.status !== 0) throw new Error("Piper ist fehlgeschlagen (pip install piper-tts?)");
    for (const [i, x] of liste.entries()) {
      const ff = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-i", x.wav, "-ac", "1", "-ar", "22050", "-b:a", "48k", x.mp3]);
      if (ff.status !== 0) throw new Error(`ffmpeg ist fehlgeschlagen: ${ff.stderr}`);
      console.log(`  ${i + 1}/${liste.length}  ${x.text}`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Audio-Liste in sw.js ersetzen und VERSION erhöhen (sonst laden Geräte die neuen Dateien nie). */
function aktualisiereServiceWorker(dateien) {
  let sw = readFileSync(SW, "utf8");
  const liste = ["audio/index.json", ...dateien.map((d) => `audio/${d}`)].map((d) => `  "${d}",`).join("\n");
  sw = sw.replace(/( *\/\/ AUDIO-ANFANG[^\n]*\n)[\s\S]*?( *\/\/ AUDIO-ENDE)/, `$1${liste}\n$2`);
  sw = sw.replace(/const VERSION = "([^"]*?)(\d+)";/, (_, vor, n) => `const VERSION = "${vor}${Number(n) + 1}";`);
  writeFileSync(SW, sw);
}

const saetze = sammleVorlesetexte(ladeBeispielpaket());
const alt = ladeIndex();
const gleicheStimme = alt.modell === MODELL && alt.stimme === STIMME && alt.anweisung === ANWEISUNG;
const behalten = neu || !gleicheStimme ? {} : alt.dateien ?? {};
const soll = new Map(saetze.map((s) => [dateiname(s), s]));
const fehlend = [...soll].filter(([d]) => !(d in behalten) || !existsSync(join(ORDNER, d))).slice(0, probe);

console.log(`${saetze.length} Sätze, davon ${fehlend.length} zu erzeugen (${fehlend.reduce((n, [, s]) => n + s.length, 0)} Zeichen).`);
console.log(`${ANBIETER}: Modell ${MODELL}, Stimme ${STIMME}${!gleicheStimme && alt.stimme ? ` (vorher: ${alt.modell}/${alt.stimme} → alles neu)` : ""}`);
if (trocken) {
  for (const [, s] of fehlend) console.log("  " + s);
  process.exit(0);
}

mkdirSync(ORDNER, { recursive: true });
const fertig = { ...behalten };
let fehler = null;
if (ANBIETER === "piper") {
  try {
    await erzeugePiper(fehlend);
    for (const [d, s] of fehlend) fertig[d] = s;
  } catch (e) { fehler = e; }
} else {
  let n = 0;
  const warteschlange = [...fehlend];
  const arbeiter = async () => {
    for (let job = warteschlange.shift(); job; job = warteschlange.shift()) {
      const [d, s] = job;
      await erzeugeOpenAI(s, join(ORDNER, d));
      fertig[d] = s;
      console.log(`  ${++n}/${fehlend.length}  ${s}`);
    }
  };
  await Promise.all(Array.from({ length: 4 }, () => arbeiter().catch((e) => { fehler ??= e; warteschlange.length = 0; })));
}

// Nur behalten, was gebraucht wird (bei --probe nichts löschen)
const dateien = {};
for (const [d, s] of Object.entries(fertig)) if (soll.has(d) && existsSync(join(ORDNER, d))) dateien[d] = s;
if (probe === Infinity && !fehler) {
  for (const d of readdirSync(ORDNER)) if (d.endsWith(".mp3") && !(d in dateien)) unlinkSync(join(ORDNER, d));
}
const sortiert = Object.fromEntries(Object.entries(dateien).sort(([, a], [, b]) => a.localeCompare(b, "de")));
writeFileSync(INDEX, JSON.stringify({ modell: MODELL, stimme: STIMME, anweisung: ANWEISUNG, dateien: sortiert }, null, 1) + "\n");
aktualisiereServiceWorker(Object.keys(sortiert).sort());
console.log(`\n${Object.keys(sortiert).length} von ${saetze.length} Sätzen haben eine Aufnahme. sw.js aktualisiert.`);
if (fehler) { console.error(`\nAbgebrochen: ${fehler.message}`); process.exit(1); }
