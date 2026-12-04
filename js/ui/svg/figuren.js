// Maskottchen „der Stellvertreter“ (Vogelscheuche; im Winter als Schneemann), Pronomen-Häuser und Icons.

import { K } from "./tiere.js";

/* ---------------- Maskottchen ---------------- */
export const ZUSTAENDE = Object.freeze(["neutral", "freut", "denkt", "feiert", "erklaert"]);

const imWinter = () => typeof document !== "undefined" && document.documentElement.dataset.thema === "winter";

/**
 * Das Maskottchen: je nach Welt als Vogelscheuche oder – im Winter – als Schneemann.
 * Beide haben dieselben Zustände und Bauteile (.figur, .z-*, .hut, .zeigearm, .denkblase),
 * damit die Animationen in css/animation.css für beide gelten.
 */
export function maskottchen(zustand = "neutral", klasse = "") {
  return imWinter() ? schneemannMaskottchen(zustand, klasse) : vogelscheuche(zustand, klasse);
}

function schneemannMaskottchen(zustand, klasse) {
  // Astarme (Zweige) statt Stoffärmeln; die „Hand“ ist eine kleine Astgabel nach außen
  const hand = (x, y) => { const r = x < 100 ? -1 : 1;
    return `<path d="M${x} ${y} l${r * 11} -8 M${x} ${y} l${r * 13} 3 M${x} ${y} l${r * 9} 12" fill="none" stroke="#3E2A1C" stroke-width="8" stroke-linecap="round"/>
    <path d="M${x} ${y} l${r * 11} -8 M${x} ${y} l${r * 13} 3 M${x} ${y} l${r * 9} 12" fill="none" stroke="#8A5A33" stroke-width="4" stroke-linecap="round"/>`; };
  const arm = (d) => `<path d="${d}" fill="none" stroke="#3E2A1C" stroke-width="13" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#8A5A33" stroke-width="7" stroke-linecap="round"/>`;
  return `<svg class="maskottchen schneemann ${klasse}" data-zustand="${zustand}" viewBox="0 0 200 270" role="img" aria-label="Der Stellvertreter als Schneemann">
  <g class="figur">
    <g class="z z-denkt denkblase" fill="#FFFDF8" ${K} stroke-width="3.5">
      <circle cx="150" cy="44" r="6"/><circle cx="164" cy="28" r="9"/><circle cx="182" cy="8" r="13"/>
    </g>
    <g class="z z-neutral">${arm("M64 150 L22 152")}${arm("M136 150 L178 152")}${hand(20, 152)}${hand(180, 152)}</g>
    <g class="z z-freut">${arm("M64 150 L26 118")}${arm("M136 150 L174 118")}${hand(24, 116)}${hand(176, 116)}</g>
    <g class="z z-feiert">${arm("M64 148 L36 84")}${arm("M136 148 L164 84")}${hand(35, 80)}${hand(165, 80)}</g>
    <g class="z z-denkt">${arm("M64 150 L30 178")}${arm("M136 150 Q168 156 132 132")}${hand(28, 180)}${hand(130, 131)}</g>
    <g class="z z-erklaert">${arm("M64 150 L30 178")}${hand(28, 180)}
      <g class="zeigearm">${arm("M136 150 L184 126")}${hand(185, 125)}</g></g>
    <ellipse cx="100" cy="194" rx="58" ry="58" fill="#FFFDF8" ${K}/>
    <path d="M62 214 Q100 232 138 214" fill="none" stroke="#E4DFEE" stroke-width="4" stroke-linecap="round"/>
    <circle cx="100" cy="180" r="5.5" fill="#3E2A1C"/><circle cx="100" cy="202" r="5.5" fill="#3E2A1C"/><circle cx="100" cy="224" r="5.5" fill="#3E2A1C"/>
    <circle cx="100" cy="96" r="42" fill="#FFFDF8" ${K}/>
    <path d="M56 134 Q100 156 144 134 L146 152 Q100 174 54 152 Z" fill="#8E75C9" ${K}/>
    <path d="M72 144 l2 14 M90 150 l2 14 M108 150 l-2 14 M126 144 l-2 14" stroke="#FFC23D" stroke-width="5" stroke-linecap="round"/>
    <path d="M118 158 L132 206 L110 212 L102 166 Z" fill="#8E75C9" ${K} stroke-width="4"/>
    <path d="M106 180 L127 174 M109 194 L130 188" stroke="#FFC23D" stroke-width="5" stroke-linecap="round"/>
    <circle cx="74" cy="110" r="8" fill="#F4A36B" opacity=".5"/><circle cx="126" cy="110" r="8" fill="#F4A36B" opacity=".5"/>
    <g class="z z-neutral z-erklaert"><g class="augen-blinzeln">
      <circle cx="84" cy="90" r="7" fill="#3E2A1C"/><circle cx="116" cy="90" r="7" fill="#3E2A1C"/>
      <circle cx="86" cy="87" r="2.2" fill="#fff"/><circle cx="118" cy="87" r="2.2" fill="#fff"/></g></g>
    <g class="z z-freut z-feiert"><path d="M76 92 Q84 82 92 92 M108 92 Q116 82 124 92" fill="none" ${K} stroke-width="5"/></g>
    <g class="z z-denkt"><circle cx="88" cy="84" r="7" fill="#3E2A1C"/><circle cx="120" cy="84" r="7" fill="#3E2A1C"/>
      <circle cx="90" cy="81" r="2.2" fill="#fff"/><circle cx="122" cy="81" r="2.2" fill="#fff"/>
      <path d="M78 72 Q86 68 94 72" fill="none" ${K} stroke-width="3.5"/></g>
    <g class="z z-neutral" fill="#3E2A1C"><circle cx="82" cy="115" r="3.2"/><circle cx="88" cy="120" r="3.2"/><circle cx="96" cy="123" r="3.2"/><circle cx="104" cy="123" r="3.2"/><circle cx="112" cy="120" r="3.2"/><circle cx="118" cy="115" r="3.2"/></g>
    <g class="z z-freut"><path d="M80 112 Q100 134 120 112 Z" fill="#3E2A1C" ${K}/></g>
    <g class="z z-feiert"><ellipse cx="100" cy="120" rx="16" ry="12" fill="#3E2A1C"/></g>
    <g class="z z-denkt"><path d="M88 120 Q96 116 102 120 Q108 124 114 118" fill="none" ${K}/></g>
    <g class="z z-erklaert"><ellipse cx="100" cy="120" rx="9" ry="7" fill="#3E2A1C"/></g>
    <path d="M99 100 L130 107 L99 113 Z" fill="#F28A2E" ${K} stroke-width="3"/>
    <g class="hut">
      <rect x="73" y="14" width="54" height="44" rx="4" fill="#45404D" ${K}/>
      <rect x="73" y="38" width="54" height="11" fill="#8E75C9" ${K} stroke-width="3.5"/>
      <path d="M100 38.5 l2.2 5 l5.4 .5 l-4.1 3.6 l1.3 5.3 l-4.8 -2.9 l-4.8 2.9 l1.3 -5.3 l-4.1 -3.6 l5.4 -.5 Z" fill="#FFC23D"/>
      <ellipse cx="100" cy="58" rx="47" ry="9" fill="#45404D" ${K}/>
    </g>
  </g>
</svg>`;
}

function vogelscheuche(zustand, klasse) {
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#FFC23D" ${K}/>
    <path d="M${x - 9} ${y + 8} l-6 8 M${x} ${y + 11} l0 9 M${x + 9} ${y + 8} l6 8" stroke="#E8C97E" stroke-width="4" stroke-linecap="round"/>`;
  const arm = (d) => `<path d="${d}" fill="none" stroke="#3E2A1C" stroke-width="27" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#8E75C9" stroke-width="19" stroke-linecap="round"/>`;
  return `<svg class="maskottchen ${klasse}" data-zustand="${zustand}" viewBox="0 0 200 270" role="img" aria-label="Der Stellvertreter">
  <g class="figur">
    <rect x="93" y="160" width="14" height="104" rx="6" fill="#A86B3C" ${K}/>
    <g class="z z-denkt denkblase" fill="#FFFDF8" ${K} stroke-width="3.5">
      <circle cx="150" cy="44" r="6"/><circle cx="164" cy="28" r="9"/><circle cx="182" cy="8" r="13"/>
    </g>
    <g class="z z-neutral">${arm("M64 150 L22 152")}${arm("M136 150 L178 152")}${hand(18, 152)}${hand(182, 152)}</g>
    <g class="z z-freut">${arm("M64 150 L26 118")}${arm("M136 150 L174 118")}${hand(22, 114)}${hand(178, 114)}</g>
    <g class="z z-feiert">${arm("M64 148 L36 84")}${arm("M136 148 L164 84")}${hand(34, 78)}${hand(166, 78)}</g>
    <g class="z z-denkt">${arm("M64 150 L30 178")}${arm("M136 150 Q168 156 132 132")}${hand(26, 182)}${hand(128, 130)}</g>
    <g class="z z-erklaert">${arm("M64 150 L30 178")}${hand(26, 182)}
      <g class="zeigearm">${arm("M136 150 L184 126")}
        <rect x="186" y="112" width="22" height="10" rx="5" transform="rotate(-26 186 112)" fill="#FFC23D" ${K} stroke-width="3.5"/>
        ${hand(186, 124)}</g></g>
    <path d="M60 138 Q100 126 140 138 L134 214 Q100 222 66 214 Z" fill="#8E75C9" ${K}/>
    <rect x="76" y="168" width="22" height="20" rx="3" transform="rotate(-8 87 178)" fill="#F28A2E" ${K} stroke-width="3.5"/>
    <path d="M80 172 l4 4 M90 170 l4 4" stroke="#3E2A1C" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="116" cy="160" r="4" fill="#FFC23D" ${K} stroke-width="2.5"/>
    <circle cx="114" cy="184" r="4" fill="#FFC23D" ${K} stroke-width="2.5"/>
    <path d="M70 212 l-6 16 M82 216 l-2 16 M100 218 l0 16 M118 216 l2 16 M130 212 l6 16" stroke="#E8C97E" stroke-width="5" stroke-linecap="round"/>
    <path d="M60 86 l-8 10 M62 104 l-10 6 M140 86 l8 10 M138 104 l10 6" stroke="#E8C97E" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="96" r="42" fill="#EBC88E" ${K}/>
    <path d="M70 124 Q100 140 130 124" fill="none" stroke="#C9A066" stroke-width="3" stroke-dasharray="5 5"/>
    <circle cx="74" cy="110" r="8" fill="#F4A36B" opacity=".55"/><circle cx="126" cy="110" r="8" fill="#F4A36B" opacity=".55"/>
    <g class="z z-neutral z-erklaert"><g class="augen-blinzeln">
      <circle cx="84" cy="92" r="7" fill="#3E2A1C"/><circle cx="116" cy="92" r="7" fill="#3E2A1C"/>
      <circle cx="86" cy="89" r="2.2" fill="#fff"/><circle cx="118" cy="89" r="2.2" fill="#fff"/></g></g>
    <g class="z z-freut z-feiert"><path d="M76 94 Q84 84 92 94 M108 94 Q116 84 124 94" fill="none" ${K} stroke-width="5"/></g>
    <g class="z z-denkt"><circle cx="88" cy="86" r="7" fill="#3E2A1C"/><circle cx="120" cy="86" r="7" fill="#3E2A1C"/>
      <circle cx="90" cy="83" r="2.2" fill="#fff"/><circle cx="122" cy="83" r="2.2" fill="#fff"/>
      <path d="M78 74 Q86 70 94 74" fill="none" ${K} stroke-width="3.5"/></g>
    <g class="z z-neutral"><path d="M84 112 Q100 124 116 112" fill="none" ${K}/>
      <path d="M88 112 l2 5 M100 117 l0 5 M112 112 l-2 5" stroke="#3E2A1C" stroke-width="2.5" stroke-linecap="round"/></g>
    <g class="z z-freut"><path d="M80 108 Q100 132 120 108 Z" fill="#3E2A1C" ${K}/><path d="M90 120 Q100 116 110 120 Q100 128 90 120 Z" fill="#F28A2E"/></g>
    <g class="z z-feiert"><ellipse cx="100" cy="116" rx="17" ry="13" fill="#3E2A1C"/><path d="M89 122 Q100 115 111 122 Q100 130 89 122 Z" fill="#F28A2E"/></g>
    <g class="z z-denkt"><path d="M90 116 Q96 112 102 116 Q108 120 112 114" fill="none" ${K}/></g>
    <g class="z z-erklaert"><ellipse cx="100" cy="114" rx="10" ry="8" fill="#3E2A1C"/></g>
    <g class="hut">
      <path d="M68 58 Q70 22 100 20 Q130 22 132 58 Z" fill="#FFC23D" ${K}/>
      <path d="M69 50 Q100 42 131 50 L132 58 Q100 50 68 58 Z" fill="#F28A2E" ${K} stroke-width="3.5"/>
      <ellipse cx="100" cy="60" rx="64" ry="13" fill="#FFC23D" ${K}/>
      <path d="M50 62 l-6 6 M150 62 l6 6 M80 70 l-2 8 M120 70 l2 8" stroke="#E8C97E" stroke-width="4" stroke-linecap="round"/>
    </g>
  </g>
</svg>`;
}

/* ---------------- Pronomen-Haus (viewBox 0 0 160 150) ---------------- */
export function haus(pronomen) {
  const sym = {
    er: `<path d="M80 30 L92 52 L68 52 Z" fill="#FFFDF8"/>`,
    sie: `<circle cx="80" cy="44" r="10" fill="#FFFDF8"/>`,
    es: `<rect x="70" y="34" width="20" height="20" rx="2" fill="#FFFDF8"/>`,
  }[pronomen];
  return `<svg class="haus-svg" viewBox="0 0 160 150" aria-hidden="true">
    <rect x="24" y="62" width="112" height="82" rx="10" fill="#FFFDF8" ${K}/>
    <rect x="34" y="76" width="30" height="28" rx="8" fill="#FFE7A3" ${K}/>
    <rect x="96" y="76" width="30" height="28" rx="8" fill="#FFE7A3" ${K}/>
    <path d="M96 90 L126 90 M111 76 L111 104" stroke="#3E2A1C" stroke-width="3"/>
    <rect x="66" y="98" width="28" height="46" rx="13" fill="#A86B3C" ${K}/>
    <circle cx="87" cy="122" r="2.5" fill="#3E2A1C"/>
    <path class="dach" d="M8 72 L80 12 L152 72 Z" style="fill: var(--${pronomen})" ${K} stroke-width="5"/>
    ${sym}
  </svg>`;
}

/* ---------------- Icons ---------------- */
export const ICON = {
  lautsprecher: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18 H16 L27 9 V39 L16 30 H8 Z" fill="#FFC23D" ${K} stroke-width="3.5"/><path d="M33 17 Q38 24 33 31 M38 12 Q46 24 38 36" fill="none" ${K} stroke-width="3.5"/></svg>`,
  tonAus: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18 H16 L27 9 V39 L16 30 H8 Z" fill="#E8C97E" ${K} stroke-width="3.5"/><path d="M34 18 L44 30 M44 18 L34 30" ${K} stroke-width="3.5"/></svg>`,
  hilfe: `<svg viewBox="0 0 48 48" aria-hidden="true"><text x="24" y="35" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="34" fill="#3E2A1C">?</text></svg>`,
  heim: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24 L24 10 L40 24" fill="none" ${K} stroke-width="4"/><path d="M13 22 V38 H35 V22" fill="#FFE7A3" ${K} stroke-width="3.5"/><rect x="20" y="28" width="8" height="10" fill="#A86B3C" ${K} stroke-width="3"/></svg>`,
  weiter: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 10 L36 24 L14 38 Z" fill="#3E2A1C" stroke="#3E2A1C" stroke-width="3" stroke-linejoin="round"/></svg>`,
  nochmal: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M36 16 A14 14 0 1 0 38 30" fill="none" ${K} stroke-width="4.5"/><path d="M38 6 L38 18 L26 18" fill="none" ${K} stroke-width="4.5"/></svg>`,
  stern: (aktiv = true) => `<svg class="stern" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 L29.5 17.5 L43 18.8 L32.8 27.8 L35.8 41 L24 34 L12.2 41 L15.2 27.8 L5 18.8 L18.5 17.5 Z" fill="${aktiv ? "#FFC23D" : "#F6E3B4"}" ${K} stroke-width="3.5"/></svg>`,
  schloss: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 22 V16 a8 8 0 0 1 16 0 V22" fill="none" stroke="#7A6250" stroke-width="4"/><rect x="11" y="22" width="26" height="18" rx="4" fill="#E8C97E" stroke="#7A6250" stroke-width="3.5"/></svg>`,
  scheune: `<svg viewBox="0 0 120 110" aria-hidden="true">
    <path d="M10 52 L60 12 L110 52 Z" fill="#F28A2E" ${K}/>
    <rect x="20" y="48" width="80" height="56" rx="4" fill="#A86B3C" ${K}/>
    <path d="M28 60 V100 M40 60 V100 M80 60 V100 M92 60 V100" stroke="#6B4226" stroke-width="3"/>
    <rect x="44" y="64" width="32" height="40" fill="#FFE7A3" ${K} stroke-width="4"/>
    <path d="M44 64 L76 104 M76 64 L44 104" ${K} stroke-width="4"/>
    <circle cx="60" cy="36" r="7" fill="#FFE7A3" ${K} stroke-width="3.5"/></svg>`,
  huette: `<svg viewBox="0 0 120 110" aria-hidden="true">
    <rect x="80" y="16" width="12" height="26" fill="#6B4226" ${K} stroke-width="3.5"/>
    <rect x="22" y="50" width="76" height="54" rx="4" fill="#A86B3C" ${K}/>
    <path d="M22 66 H98 M22 80 H98 M22 94 H98" stroke="#6B4226" stroke-width="3"/>
    <rect x="34" y="70" width="24" height="34" fill="#6B4226" ${K} stroke-width="3.5"/>
    <rect x="70" y="68" width="18" height="16" fill="#FFE7A3" ${K} stroke-width="3.5"/>
    <path d="M6 56 L60 14 L114 56 Q108 66 100 60 Q92 68 84 60 Q76 68 68 60 Q60 68 52 60 Q44 68 36 60 Q28 68 20 60 Q12 66 6 56 Z" fill="#FFFDF8" ${K}/>
    <path d="M78 16 Q86 8 94 16" fill="#FFFDF8" ${K} stroke-width="3"/></svg>`,
  tanne: `<svg viewBox="0 0 80 124" aria-hidden="true"><g transform="translate(0 14)">
    <rect x="34" y="86" width="12" height="20" fill="#6B4226" ${K} stroke-width="3.5"/>
    <path d="M40 6 L66 44 H54 L74 72 H58 L78 92 H2 L22 72 H6 L26 44 H14 Z" fill="#8A8496" ${K}/>
    <path d="M40 6 L52 24 Q46 28 40 24 Q34 28 28 24 Z M26 44 Q40 52 54 44 L60 52 Q40 58 20 52 Z M22 72 Q40 80 58 72 L64 80 Q40 86 16 80 Z" fill="#FFFDF8"/>
    <g stroke="#3E2A1C" stroke-width="1.6"><circle cx="31" cy="42" r="3.4" fill="#FFC23D"/><circle cx="50" cy="60" r="3.4" fill="#F28A2E"/><circle cx="23" cy="66" r="3.4" fill="#F7BAC4"/>
      <circle cx="44" cy="82" r="3.4" fill="#FFC23D"/><circle cx="14" cy="86" r="3.4" fill="#B09BDC"/><circle cx="62" cy="84" r="3.4" fill="#F28A2E"/><circle cx="40" cy="30" r="3.2" fill="#B09BDC"/></g>
    <path d="M40 -8 l3.4 7.6 l8.2 .8 l-6.2 5.4 l1.9 8 l-7.3 -4.2 l-7.3 4.2 l1.9 -8 l-6.2 -5.4 l8.2 -.8 Z" fill="#FFC23D" ${K} stroke-width="2.6"/></g></svg>`,
  hand: `<svg class="zeigehand" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M26 6 Q32 4 33 10 L34 28 Q40 24 44 28 Q50 26 52 32 Q58 32 58 40 L56 50 Q52 60 40 60 L30 60 Q20 58 16 48 L10 36 Q8 30 14 30 Q18 30 22 36 L24 10 Q24 6 26 6 Z" fill="#FFFDF8" ${K} stroke-width="3.5"/>
    <path d="M34 28 L34 38 M44 28 L44 38" ${K} stroke-width="3"/></svg>`,
  luecke: `<svg viewBox="0 0 130 100" aria-hidden="true">
    <rect x="8" y="12" width="114" height="76" rx="12" fill="#FFFDF8" ${K}/>
    <path d="M22 34 H74 M22 66 H44 M86 66 H108" stroke="#3E2A1C" stroke-width="6" stroke-linecap="round"/>
    <rect x="50" y="54" width="30" height="24" rx="8" fill="#FFE7A3" stroke="#3E2A1C" stroke-width="3.5" stroke-dasharray="6 5"/></svg>`,
  raetsel: `<svg viewBox="0 0 130 100" aria-hidden="true">
    <circle cx="65" cy="52" r="42" fill="#FFE7A3" ${K}/>
    <text x="65" y="76" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="70" fill="#6A52A8">?</text></svg>`,
  stift: `<svg viewBox="0 0 130 100" aria-hidden="true">
    <rect x="14" y="20" width="76" height="70" rx="8" fill="#FFFDF8" ${K}/>
    <path d="M26 40 H76 M26 56 H70 M26 72 H58" stroke="#E8C97E" stroke-width="5" stroke-linecap="round"/>
    <g transform="rotate(35 92 46)">
      <rect x="82" y="2" width="20" height="66" rx="4" fill="#FFC23D" ${K}/>
      <rect x="82" y="2" width="20" height="12" rx="4" fill="#F28A2E" ${K}/>
      <path d="M82 68 L92 86 L102 68 Z" fill="#F6E3B4" ${K}/>
    </g></svg>`,
};
