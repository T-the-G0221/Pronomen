// Eigene Bilder (Fotos der Lehrkraft) im Arbeitsspeicher, damit nomenBild() sie
// synchron zeichnen kann. Gefüllt von speicher/bilder.js → ladeBilder().

const cache = new Map();
export const eigenesBild = (id) => cache.get(id) ?? null;
export const merkeBild = (id, daten) => { cache.set(id, daten); };
