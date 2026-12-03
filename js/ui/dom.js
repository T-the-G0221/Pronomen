// Kleine DOM-Helfer

export const $ = (sel, wurzel = document) => wurzel.querySelector(sel);
export const $$ = (sel, wurzel = document) => [...wurzel.querySelectorAll(sel)];

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

/** HTML-String → Element (erstes Element) */
export function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const warte = (ms, signal) =>
  new Promise((ok, abbruch) => {
    const t = setTimeout(ok, ms);
    signal?.addEventListener("abort", () => { clearTimeout(t); abbruch(new DOMException("abgebrochen", "AbortError")); }, { once: true });
  });

/** Wiederholbare CSS-Animation (Klasse entfernen, neu setzen). Blockiert nichts. */
export function animiere(element, klasse) {
  if (!element) return;
  element.classList.remove(klasse);
  void element.offsetWidth;
  element.classList.add(klasse);
  element.addEventListener("animationend", () => element.classList.remove(klasse), { once: true });
}

let toastTimer;
export function toast(text, ms = 3000) {
  let t = $(".toast");
  if (!t) { t = el('<div class="toast" role="status"></div>'); document.body.appendChild(t); }
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

export const mitte = (element, fy = 0.5) => {
  const r = element.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height * fy };
};
