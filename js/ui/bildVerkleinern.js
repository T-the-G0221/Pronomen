// Foto/Bild aus der Dateiauswahl auf höchstens 512 px verkleinern.
// JPEG (Qualität 0,8); PNG nur, wenn das Bild durchsichtige Stellen hat.

export const MAX_KANTE = 512;

async function ladeBitmap(datei) {
  if (typeof createImageBitmap === "function") {
    try { return await createImageBitmap(datei); } catch { /* Ersatz unten */ }
  }
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** @returns {Promise<string>} Data-URL */
export async function verkleinere(datei) {
  const bild = await ladeBitmap(datei);
  const breite = bild.width, hoehe = bild.height;
  if (!breite || !hoehe) throw new Error("Das Bild konnte nicht gelesen werden.");
  const faktor = Math.min(1, MAX_KANTE / Math.max(breite, hoehe));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(breite * faktor));
  canvas.height = Math.max(1, Math.round(hoehe * faktor));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bild, 0, 0, canvas.width, canvas.height);
  bild.close?.();
  let durchsichtig = false;
  if (/png|gif|webp/.test(datei.type)) {
    const pixel = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 3; i < pixel.length; i += 4) if (pixel[i] < 250) { durchsichtig = true; break; }
  }
  return durchsichtig ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.8);
}
