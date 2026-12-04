// PIN für den Lehrkraft-Bereich: 4 Ziffern, gespeichert als gesalzener SHA-256-Hash.
// Nur eine Kinder-Sperre, kein Datenschutz. Reine Logik ohne DOM.

export const PIN_LAENGE = 4;

/** Genau 4 Ziffern? */
export const istGueltigePin = (pin) => typeof pin === "string" && /^\d{4}$/.test(pin);

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

export function erzeugeSalz() {
  const b = new Uint8Array(16);
  globalThis.crypto.getRandomValues(b);
  return hex(b);
}

/** SHA-256 als Hex. Nutzt crypto.subtle; ohne sichere Verbindung (http im WLAN) die JS-Variante. */
export async function sha256(text) {
  const daten = new TextEncoder().encode(text);
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    try { return hex(new Uint8Array(await subtle.digest("SHA-256", daten))); } catch { /* JS-Variante */ }
  }
  return sha256Js(daten);
}

export const hashePin = (pin, salz) => sha256(`${salz}:${pin}`);

/** Neue PIN → { salz, hash } zum Speichern in den Einstellungen */
export async function legePinFest(pin) {
  if (!istGueltigePin(pin)) throw new Error("Die PIN muss aus 4 Ziffern bestehen.");
  const salz = erzeugeSalz();
  return { salz, hash: await hashePin(pin, salz) };
}

/** Passt die eingegebene PIN zur gespeicherten { salz, hash }? */
export async function pruefePin(pin, gespeichert) {
  if (!istGueltigePin(pin) || !istPinGespeichert(gespeichert)) return false;
  return (await hashePin(pin, gespeichert.salz)) === gespeichert.hash;
}

export const istPinGespeichert = (p) =>
  !!p && typeof p.salz === "string" && typeof p.hash === "string" && /^[0-9a-f]{64}$/.test(p.hash);

/* ---------- SHA-256 in reinem JS (Ersatz, wenn crypto.subtle fehlt) ---------- */
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256Js(daten) {
  const laenge = daten.length;
  const bloecke = Math.ceil((laenge + 9) / 64);
  const puffer = new Uint8Array(bloecke * 64);
  puffer.set(daten);
  puffer[laenge] = 0x80;
  const sicht = new DataView(puffer.buffer);
  sicht.setUint32(puffer.length - 8, Math.floor(laenge / 0x20000000));
  sicht.setUint32(puffer.length - 4, (laenge * 8) >>> 0);
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let b = 0; b < bloecke; b++) {
    for (let i = 0; i < 16; i++) w[i] = sicht.getUint32(b * 64 + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = w[i - 16] + s0 + w[i - 7] + s1;
    }
    let [a, bb, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i];
      const t2 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c));
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = bb; bb = a; a = (t1 + t2) >>> 0;
    }
    h[0] += a; h[1] += bb; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  return [...h].map((x) => x.toString(16).padStart(8, "0")).join("");
}
