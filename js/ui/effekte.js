// Funkenregen und Konfetti – nur transform/opacity, nicht blockierend.

import { einstellungen } from "../einstellungen.js";

const wenigBewegung = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Funken in der Pronomen-Farbe an einer Bildschirm-Position */
export function funken(x, y, farbe, anzahl = 14) {
  if (wenigBewegung()) return;
  for (let i = 0; i < anzahl; i++) {
    const f = document.createElement("div");
    f.className = "funke";
    f.style.left = x - 7 + "px";
    f.style.top = y - 7 + "px";
    f.style.background = farbe;
    document.body.appendChild(f);
    const w = (Math.PI * 2 * i) / anzahl + Math.random() * 0.4;
    const d = 50 + Math.random() * 60;
    f.animate(
      [{ transform: "translate(0,0) scale(1)", opacity: 1 },
       { transform: `translate(${Math.cos(w) * d}px, ${Math.sin(w) * d + 20}px) scale(.3)`, opacity: 0 }],
      { duration: 650, easing: "cubic-bezier(.2,.7,.4,1)" }
    ).onfinish = () => f.remove();
  }
}

/** Funken in der Farbe eines Elements mit Grammatik-Klasse */
export function funkenAn(element, fy = 0.5) {
  if (!element) return;
  const r = element.getBoundingClientRect();
  const farbe = getComputedStyle(element).getPropertyValue("--g").trim() || "#FFC23D";
  funken(r.left + r.width / 2, r.top + r.height * fy, farbe);
}

/** Konfetti nur in Gelb/Orange/Creme (keine Grammatik-Farben). Aus im ruhigen Modus. */
export function konfetti(dauer = 2200) {
  if (wenigBewegung() || einstellungen().ruhig) return;
  const farben = ["#FFC23D", "#F28A2E", "#FFE7A3", "#FFFDF8", "#C9661A"];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement("div");
    c.className = "funke";
    c.style.borderRadius = i % 3 ? "3px" : "50%";
    c.style.width = 10 + Math.random() * 8 + "px";
    c.style.height = 8 + Math.random() * 10 + "px";
    c.style.left = Math.random() * innerWidth + "px";
    c.style.top = "-20px";
    c.style.background = farben[i % farben.length];
    document.body.appendChild(c);
    c.animate(
      [{ transform: "translateY(0) rotate(0)", opacity: 1 },
       { transform: `translate(${(Math.random() - 0.5) * 160}px, ${innerHeight + 40}px) rotate(${Math.random() * 720}deg)`, opacity: 0.9 }],
      { duration: dauer * (0.6 + Math.random() * 0.4), delay: Math.random() * 300, easing: "cubic-bezier(.3,.6,.6,1)" }
    ).onfinish = () => c.remove();
  }
}
