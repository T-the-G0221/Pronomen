// Mini-Webserver für Entwicklung und Tests (ohne Pakete).
// Aufruf: node tools/server.mjs [port]   → http://localhost:8080

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 8080);
const TYPEN = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg", ".m4a": "audio/mp4",
};

createServer(async (req, res) => {
  try {
    let pfad = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (pfad.endsWith("/")) pfad += "index.html";
    const datei = normalize(join(WURZEL, pfad));
    if (!datei.startsWith(WURZEL)) { res.writeHead(403).end(); return; }
    const info = await stat(datei);
    if (!info.isFile()) throw new Error("kein File");
    res.writeHead(200, {
      "Content-Type": TYPEN[extname(datei).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(await readFile(datei));
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Nicht gefunden");
  }
}).listen(PORT, () => console.log(`Pronomen-Bauernhof läuft auf http://localhost:${PORT}`));
