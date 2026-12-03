/* Pronomen-Bauernhof – gemeinsame Mockup-Bausteine (klassisches Script, damit die
   Mockups auch per Doppelklick über file:// laufen). In der echten App werden das
   ES-Module unter /js. */
(function () {
  "use strict";

  const K = 'stroke="#3E2A1C" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"';

  // Artikel → Pronomen (die EINZIGE Quelle; Pronomen wird nie separat eingegeben)
  const GRAMMATIK = {
    der: { pronomen: "er", klasse: "g-er", symbol: "▲" },
    die: { pronomen: "sie", klasse: "g-sie", symbol: "●" },
    das: { pronomen: "es", klasse: "g-es", symbol: "■" },
  };

  const TIERE = {
    hund:    { wort: "Hund",    artikel: "der", laut: "Wau wau!" },
    hahn:    { wort: "Hahn",    artikel: "der", laut: "Kikeriki!" },
    esel:    { wort: "Esel",    artikel: "der", laut: "I-aah!" },
    katze:   { wort: "Katze",   artikel: "die", laut: "Miau!" },
    kuh:     { wort: "Kuh",     artikel: "die", laut: "Muuh!" },
    ente:    { wort: "Ente",    artikel: "die", laut: "Quak quak!" },
    pferd:   { wort: "Pferd",   artikel: "das", laut: "Wieher!" },
    schwein: { wort: "Schwein", artikel: "das", laut: "Oink oink!" },
    schaf:   { wort: "Schaf",   artikel: "das", laut: "Mäh!" },
  };

  /* ---------------- SVG: Tierköpfe (viewBox 0 0 120 120) ---------------- */
  const augen = (y = 56, dx = 12) =>
    `<circle cx="${60 - dx}" cy="${y}" r="5" fill="#3E2A1C"/><circle cx="${60 + dx}" cy="${y}" r="5" fill="#3E2A1C"/>` +
    `<circle cx="${60 - dx + 1.6}" cy="${y - 1.8}" r="1.6" fill="#fff"/><circle cx="${60 + dx + 1.6}" cy="${y - 1.8}" r="1.6" fill="#fff"/>`;
  const baeckchen = (y = 70) =>
    `<circle cx="38" cy="${y}" r="6" fill="#F4A36B" opacity=".45"/><circle cx="82" cy="${y}" r="6" fill="#F4A36B" opacity=".45"/>`;

  const KOPF = {
    hund: () => `
      <ellipse cx="28" cy="58" rx="13" ry="27" transform="rotate(18 28 58)" fill="#7A4A28" ${K}/>
      <ellipse cx="92" cy="58" rx="13" ry="27" transform="rotate(-18 92 58)" fill="#7A4A28" ${K}/>
      <ellipse cx="60" cy="60" rx="33" ry="32" fill="#C68A52" ${K}/>
      <ellipse cx="60" cy="80" rx="20" ry="14" fill="#F3DDBB" ${K}/>
      ${augen(55)}
      <ellipse cx="60" cy="72" rx="8" ry="6" fill="#3E2A1C"/>
      <path d="M60 78 Q60 86 52 86 M60 78 Q60 86 68 86" fill="none" ${K} stroke-width="3.5"/>`,
    katze: () => `
      <path d="M30 52 L34 16 L58 36 Z" fill="#F2A65A" ${K}/><path d="M90 52 L86 16 L62 36 Z" fill="#F2A65A" ${K}/>
      <path d="M37 40 L38 26 L48 35 Z" fill="#F9D2A8"/><path d="M83 40 L82 26 L72 35 Z" fill="#F9D2A8"/>
      <ellipse cx="60" cy="64" rx="35" ry="30" fill="#F2A65A" ${K}/>
      <path d="M52 38 L54 46 M60 36 L60 45 M68 38 L66 46" fill="none" stroke="#C9772F" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="47" cy="61" rx="5" ry="6.5" fill="#3E2A1C"/><ellipse cx="73" cy="61" rx="5" ry="6.5" fill="#3E2A1C"/>
      <circle cx="48.5" cy="59" r="1.7" fill="#fff"/><circle cx="74.5" cy="59" r="1.7" fill="#fff"/>
      <path d="M55 72 L65 72 L60 78 Z" fill="#E8907A" ${K} stroke-width="3"/>
      <path d="M60 78 Q56 84 51 82 M60 78 Q64 84 69 82" fill="none" ${K} stroke-width="3"/>
      <path d="M28 70 L44 73 M28 79 L44 77 M92 70 L76 73 M92 79 L76 77" ${K} stroke-width="2.5"/>`,
    pferd: () => `
      <path d="M40 30 L44 8 L54 24 Z M80 30 L76 8 L66 24 Z" fill="#A9683C" ${K}/>
      <ellipse cx="60" cy="56" rx="27" ry="40" fill="#A9683C" ${K}/>
      <path d="M44 22 Q60 6 76 22 Q70 30 60 26 Q50 32 44 22 Z" fill="#5A3520" ${K} stroke-width="3.5"/>
      <path d="M57 32 L63 32 L64 70 L56 70 Z" fill="#FFF3DF"/>
      <ellipse cx="60" cy="88" rx="24" ry="18" fill="#D9A577" ${K}/>
      ${augen(50, 15)}
      <ellipse cx="51" cy="90" rx="3.5" ry="5" fill="#3E2A1C"/><ellipse cx="69" cy="90" rx="3.5" ry="5" fill="#3E2A1C"/>`,
    hahn: (gold) => {
      const kopf = gold ? "#FFC23D" : "#FFF3DF";
      const kamm = gold ? "#F28A2E" : "#F07A3A";
      return `
      <circle cx="46" cy="32" r="10" fill="${kamm}" ${K}/><circle cx="60" cy="27" r="11" fill="${kamm}" ${K}/><circle cx="74" cy="32" r="10" fill="${kamm}" ${K}/>
      <circle cx="60" cy="62" r="31" fill="${kopf}" ${K}/>
      ${gold ? '<path d="M40 50 Q46 40 56 40" fill="none" stroke="#FFF3DF" stroke-width="4" stroke-linecap="round" opacity=".8"/>' : ""}
      ${augen(55)}
      <ellipse cx="60" cy="88" rx="6" ry="9" fill="${kamm}" ${K} stroke-width="3.5"/>
      <path d="M50 66 L70 66 L60 80 Z" fill="#FFC23D" ${K}/>
      ${baeckchen(68)}`;
    },
    kuh: () => `
      <path d="M34 34 Q24 22 30 12 M86 34 Q96 22 90 12" fill="none" stroke="#3E2A1C" stroke-width="10" stroke-linecap="round"/>
      <path d="M34 34 Q24 22 30 12 M86 34 Q96 22 90 12" fill="none" stroke="#F6E3B4" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="22" cy="48" rx="15" ry="8" transform="rotate(-20 22 48)" fill="#FFFDF8" ${K}/>
      <ellipse cx="98" cy="48" rx="15" ry="8" transform="rotate(20 98 48)" fill="#FFFDF8" ${K}/>
      <ellipse cx="60" cy="56" rx="32" ry="32" fill="#FFFDF8" ${K}/>
      <path d="M38 34 Q50 30 52 42 Q46 52 36 46 Q32 40 38 34 Z" fill="#6B4226"/>
      <path d="M78 54 Q88 50 90 60 Q84 68 78 62 Z" fill="#6B4226"/>
      ${augen(52)}
      <ellipse cx="60" cy="84" rx="27" ry="17" fill="#F6C3A8" ${K}/>
      <ellipse cx="50" cy="84" rx="4" ry="5.5" fill="#3E2A1C"/><ellipse cx="70" cy="84" rx="4" ry="5.5" fill="#3E2A1C"/>`,
    ente: () => `
      <path d="M60 26 Q56 14 64 12" fill="none" ${K}/>
      <circle cx="60" cy="58" r="33" fill="#FFD34D" ${K}/>
      ${augen(50)}
      <ellipse cx="60" cy="78" rx="23" ry="10" fill="#F28A2E" ${K}/>
      <path d="M42 78 Q60 84 78 78" fill="none" ${K} stroke-width="3"/>
      ${baeckchen(64)}`,
    schwein: () => `
      <path d="M30 44 L28 18 L52 32 Z M90 44 L92 18 L68 32 Z" fill="#E99AA8" ${K}/>
      <ellipse cx="60" cy="62" rx="35" ry="31" fill="#F7BAC4" ${K}/>
      ${augen(52, 14)}
      <ellipse cx="60" cy="74" rx="16" ry="12" fill="#EE9FAE" ${K}/>
      <ellipse cx="54" cy="74" rx="3" ry="4.5" fill="#3E2A1C"/><ellipse cx="66" cy="74" rx="3" ry="4.5" fill="#3E2A1C"/>
      <path d="M50 88 Q60 94 70 88" fill="none" ${K} stroke-width="3"/>`,
    schaf: () => `
      <g fill="#FFFDF8" ${K}>
        <circle cx="34" cy="40" r="16"/><circle cx="60" cy="30" r="18"/><circle cx="86" cy="40" r="16"/>
        <circle cx="28" cy="66" r="15"/><circle cx="92" cy="66" r="15"/><circle cx="40" cy="88" r="15"/><circle cx="80" cy="88" r="15"/>
      </g>
      <ellipse cx="60" cy="62" rx="40" ry="34" fill="#FFFDF8"/>
      <ellipse cx="30" cy="58" rx="13" ry="7" transform="rotate(-25 30 58)" fill="#5A4636" ${K}/>
      <ellipse cx="90" cy="58" rx="13" ry="7" transform="rotate(25 90 58)" fill="#5A4636" ${K}/>
      <ellipse cx="60" cy="68" rx="20" ry="26" fill="#5A4636" ${K}/>
      <g fill="#FFFDF8" ${K} stroke-width="3.5"><circle cx="50" cy="44" r="8"/><circle cx="60" cy="40" r="9"/><circle cx="70" cy="44" r="8"/></g>
      <circle cx="51" cy="64" r="5.5" fill="#FFFDF8"/><circle cx="69" cy="64" r="5.5" fill="#FFFDF8"/>
      <circle cx="52" cy="65" r="3" fill="#3E2A1C"/><circle cx="70" cy="65" r="3" fill="#3E2A1C"/>
      <path d="M54 84 Q60 89 66 84" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>`,
    esel: () => `
      <ellipse cx="40" cy="24" rx="9" ry="24" transform="rotate(-14 40 24)" fill="#A49D98" ${K}/>
      <ellipse cx="80" cy="24" rx="9" ry="24" transform="rotate(14 80 24)" fill="#A49D98" ${K}/>
      <ellipse cx="40" cy="24" rx="4" ry="15" transform="rotate(-14 40 24)" fill="#D9D3CF"/>
      <ellipse cx="80" cy="24" rx="4" ry="15" transform="rotate(14 80 24)" fill="#D9D3CF"/>
      <ellipse cx="60" cy="60" rx="27" ry="34" fill="#A49D98" ${K}/>
      <path d="M50 30 Q60 20 70 30 Q60 36 50 30 Z" fill="#5A4E48" ${K} stroke-width="3"/>
      ${augen(54, 13)}
      <ellipse cx="60" cy="88" rx="23" ry="16" fill="#E6E0DB" ${K}/>
      <ellipse cx="51" cy="88" rx="3.5" ry="5" fill="#3E2A1C"/><ellipse cx="69" cy="88" rx="3.5" ry="5" fill="#3E2A1C"/>`,
  };

  function tierKopf(name, extraClass = "") {
    const gold = name === "goldhuhn";
    const inhalt = gold ? KOPF.hahn(true) : KOPF[name]();
    return `<svg class="tier ${extraClass}" viewBox="0 0 120 120" aria-hidden="true">${inhalt}</svg>`;
  }

  // Ganzes Tier (Körper + Kopf) für den Bauernhof, viewBox 0 0 170 170
  function tierGanz(name) {
    const vogel = ["hahn", "ente", "goldhuhn"].includes(name);
    const farben = {
      hund: "#C68A52", katze: "#F2A65A", pferd: "#A9683C", kuh: "#FFFDF8", schwein: "#F7BAC4",
      schaf: "#FFFDF8", esel: "#A49D98", hahn: "#FFF3DF", ente: "#FFD34D", goldhuhn: "#FFC23D",
    };
    const f = farben[name];
    const beine = vogel
      ? `<path d="M88 140 L84 162 M108 140 L112 162" stroke="#F28A2E" stroke-width="6" stroke-linecap="round"/>`
      : `<g fill="${f}" ${K}><rect x="66" y="128" width="14" height="32" rx="6"/><rect x="88" y="130" width="14" height="30" rx="6"/><rect x="112" y="130" width="14" height="30" rx="6"/><rect x="132" y="126" width="14" height="34" rx="6"/></g>`;
    const koerper = name === "schaf"
      ? `<g fill="#FFFDF8" ${K}><circle cx="82" cy="112" r="22"/><circle cx="108" cy="104" r="24"/><circle cx="134" cy="114" r="22"/><circle cx="110" cy="126" r="22"/></g>`
      : `<ellipse cx="108" cy="${vogel ? 116 : 114}" rx="${vogel ? 34 : 46}" ry="${vogel ? 30 : 28}" fill="${f}" ${K}/>`;
    const schwanz = vogel
      ? (name === "ente" ? "" : `<path d="M134 104 Q160 80 150 120 Q146 100 136 118 Z" fill="${name === "goldhuhn" ? "#F28A2E" : "#C9661A"}" ${K}/>`)
      : `<path d="M152 104 Q166 96 162 86" fill="none" ${K} stroke-width="6"/>`;
    const gold = name === "goldhuhn";
    return `<svg class="tier tier-ganz" viewBox="0 0 170 170" aria-hidden="true">
      ${schwanz}${beine}${koerper}
      <g transform="translate(6 18) scale(.9)">${gold ? KOPF.hahn(true) : KOPF[name]()}</g>
    </svg>`;
  }

  /* ---------------- SVG: Maskottchen „Stellvertreter“ (Vogelscheuche) ---------------- */
  function maskottchen(zustand = "neutral", extraClass = "") {
    const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#FFC23D" ${K}/>
      <path d="M${x - 9} ${y + 8} l-6 8 M${x} ${y + 11} l0 9 M${x + 9} ${y + 8} l6 8" stroke="#E8C97E" stroke-width="4" stroke-linecap="round"/>`;
    const arm = (d) => `<path d="${d}" fill="none" stroke="#3E2A1C" stroke-width="27" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#8E75C9" stroke-width="19" stroke-linecap="round"/>`;
    return `<svg class="maskottchen ${extraClass}" data-zustand="${zustand}" viewBox="0 0 200 270" role="img" aria-label="Maskottchen Stellvertreter">
  <g class="figur">
    <!-- Pfahl -->
    <rect x="93" y="160" width="14" height="104" rx="6" fill="#A86B3C" ${K}/>
    <!-- Denkblase -->
    <g class="z z-denkt denkblase" fill="#FFFDF8" ${K} stroke-width="3.5">
      <circle cx="150" cy="44" r="6"/><circle cx="164" cy="28" r="9"/><circle cx="182" cy="8" r="13"/>
    </g>
    <!-- Arme (je Zustand) -->
    <g class="z z-neutral">${arm("M64 150 L22 152")}${arm("M136 150 L178 152")}${hand(18, 152)}${hand(182, 152)}</g>
    <g class="z z-freut">${arm("M64 150 L26 118")}${arm("M136 150 L174 118")}${hand(22, 114)}${hand(178, 114)}</g>
    <g class="z z-feiert">${arm("M64 148 L36 84")}${arm("M136 148 L164 84")}${hand(34, 78)}${hand(166, 78)}</g>
    <g class="z z-denkt">${arm("M64 150 L30 178")}${arm("M136 150 Q168 156 132 132")}${hand(26, 182)}${hand(128, 130)}</g>
    <g class="z z-erklaert">${arm("M64 150 L30 178")}${hand(26, 182)}
      <g class="zeigearm">${arm("M136 150 L184 126")}
        <rect x="186" y="112" width="22" height="10" rx="5" transform="rotate(-26 186 112)" fill="#FFC23D" ${K} stroke-width="3.5"/>
        ${hand(186, 124)}</g></g>
    <!-- Hemd -->
    <path d="M60 138 Q100 126 140 138 L134 214 Q100 222 66 214 Z" fill="#8E75C9" ${K}/>
    <rect x="76" y="168" width="22" height="20" rx="3" transform="rotate(-8 87 178)" fill="#F28A2E" ${K} stroke-width="3.5"/>
    <path d="M80 172 l4 4 M90 170 l4 4" stroke="#3E2A1C" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="116" cy="160" r="4" fill="#FFC23D" ${K} stroke-width="2.5"/>
    <circle cx="114" cy="184" r="4" fill="#FFC23D" ${K} stroke-width="2.5"/>
    <path d="M70 212 l-6 16 M82 216 l-2 16 M100 218 l0 16 M118 216 l2 16 M130 212 l6 16" stroke="#E8C97E" stroke-width="5" stroke-linecap="round"/>
    <!-- Kopf -->
    <path d="M60 86 l-8 10 M62 104 l-10 6 M140 86 l8 10 M138 104 l10 6" stroke="#E8C97E" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="96" r="42" fill="#EBC88E" ${K}/>
    <path d="M70 124 Q100 140 130 124" fill="none" stroke="#C9A066" stroke-width="3" stroke-dasharray="5 5"/>
    <circle cx="74" cy="110" r="8" fill="#F4A36B" opacity=".55"/><circle cx="126" cy="110" r="8" fill="#F4A36B" opacity=".55"/>
    <!-- Augen -->
    <g class="z z-neutral z-erklaert"><g class="augen-blinzeln">
      <circle cx="84" cy="92" r="7" fill="#3E2A1C"/><circle cx="116" cy="92" r="7" fill="#3E2A1C"/>
      <circle cx="86" cy="89" r="2.2" fill="#fff"/><circle cx="118" cy="89" r="2.2" fill="#fff"/></g></g>
    <g class="z z-freut z-feiert"><path d="M76 94 Q84 84 92 94 M108 94 Q116 84 124 94" fill="none" ${K} stroke-width="5"/></g>
    <g class="z z-denkt"><circle cx="88" cy="86" r="7" fill="#3E2A1C"/><circle cx="120" cy="86" r="7" fill="#3E2A1C"/>
      <circle cx="90" cy="83" r="2.2" fill="#fff"/><circle cx="122" cy="83" r="2.2" fill="#fff"/>
      <path d="M78 74 Q86 70 94 74" fill="none" ${K} stroke-width="3.5"/></g>
    <!-- Mund -->
    <g class="z z-neutral"><path d="M84 112 Q100 124 116 112" fill="none" ${K}/>
      <path d="M88 112 l2 5 M100 117 l0 5 M112 112 l-2 5" stroke="#3E2A1C" stroke-width="2.5" stroke-linecap="round"/></g>
    <g class="z z-freut"><path d="M80 108 Q100 132 120 108 Z" fill="#3E2A1C" ${K}/><path d="M90 120 Q100 116 110 120 Q100 128 90 120 Z" fill="#F28A2E"/></g>
    <g class="z z-feiert"><ellipse cx="100" cy="116" rx="17" ry="13" fill="#3E2A1C"/><path d="M89 122 Q100 115 111 122 Q100 130 89 122 Z" fill="#F28A2E"/></g>
    <g class="z z-denkt"><path d="M90 116 Q96 112 102 116 Q108 120 112 114" fill="none" ${K}/></g>
    <g class="z z-erklaert"><ellipse cx="100" cy="114" rx="10" ry="8" fill="#3E2A1C"/></g>
    <!-- Hut -->
    <g class="hut">
      <path d="M68 58 Q70 22 100 20 Q130 22 132 58 Z" fill="#FFC23D" ${K}/>
      <path d="M69 50 Q100 42 131 50 L132 58 Q100 50 68 58 Z" fill="#F28A2E" ${K} stroke-width="3.5"/>
      <ellipse cx="100" cy="60" rx="64" ry="13" fill="#FFC23D" ${K}/>
      <path d="M50 62 l-6 6 M150 62 l6 6 M80 70 l-2 8 M120 70 l2 8" stroke="#E8C97E" stroke-width="4" stroke-linecap="round"/>
    </g>
  </g>
</svg>`;
  }

  function setZustand(svgOderContainer, zustand, zurueckNachMs) {
    const el = svgOderContainer.matches?.(".maskottchen") ? svgOderContainer : svgOderContainer.querySelector(".maskottchen");
    if (!el) return;
    el.setAttribute("data-zustand", zustand);
    clearTimeout(el._t);
    if (zurueckNachMs) el._t = setTimeout(() => el.setAttribute("data-zustand", "neutral"), zurueckNachMs);
  }

  /* ---------------- SVG: Pronomen-Haus (viewBox 0 0 160 150) ---------------- */
  function haus(pronomen) {
    const farbe = { er: "var(--er)", sie: "var(--sie)", es: "var(--es)" }[pronomen];
    const sym = {
      er: `<path d="M80 30 L92 52 L68 52 Z" fill="#FFFDF8"/>`,
      sie: `<circle cx="80" cy="44" r="10" fill="#FFFDF8"/>`,
      es: `<rect x="70" y="34" width="20" height="20" rx="2" fill="#FFFDF8"/>`,
    }[pronomen];
    return `<svg class="haus-svg" viewBox="0 0 160 150" aria-hidden="true">
      <rect x="24" y="62" width="112" height="82" rx="10" fill="#FFFDF8" ${K}/>
      <rect class="fenster" x="34" y="76" width="30" height="28" rx="8" fill="#FFE7A3" ${K}/>
      <rect x="96" y="76" width="30" height="28" rx="8" fill="#FFE7A3" ${K}/>
      <path d="M96 90 L126 90 M111 76 L111 104" stroke="#3E2A1C" stroke-width="3"/>
      <rect x="66" y="98" width="28" height="46" rx="13" fill="#A86B3C" ${K}/>
      <circle cx="87" cy="122" r="2.5" fill="#3E2A1C"/>
      <path class="dach" d="M8 72 L80 12 L152 72 Z" style="fill:${farbe}" ${K} stroke-width="5"/>
      ${sym}
    </svg>`;
  }

  /* ---------------- Kleine Icons ---------------- */
  const ICON = {
    lautsprecher: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18 H16 L27 9 V39 L16 30 H8 Z" fill="#FFC23D" ${K} stroke-width="3.5"/><path d="M33 17 Q38 24 33 31 M38 12 Q46 24 38 36" fill="none" ${K} stroke-width="3.5"/></svg>`,
    tonAus: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18 H16 L27 9 V39 L16 30 H8 Z" fill="#E8C97E" ${K} stroke-width="3.5"/><path d="M34 18 L44 30 M44 18 L34 30" ${K} stroke-width="3.5"/></svg>`,
    hilfe: `<svg viewBox="0 0 48 48" aria-hidden="true"><text x="24" y="35" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="34" fill="#3E2A1C">?</text></svg>`,
    heim: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24 L24 10 L40 24" fill="none" ${K} stroke-width="4"/><path d="M13 22 V38 H35 V22" fill="#FFE7A3" ${K} stroke-width="3.5"/><rect x="20" y="28" width="8" height="10" fill="#A86B3C" ${K} stroke-width="3"/></svg>`,
    stern: (aktiv = true) => `<svg class="stern" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 L29.5 17.5 L43 18.8 L32.8 27.8 L35.8 41 L24 34 L12.2 41 L15.2 27.8 L5 18.8 L18.5 17.5 Z" fill="${aktiv ? "#FFC23D" : "#F6E3B4"}" ${K} stroke-width="3.5"/></svg>`,
    schloss: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 22 V16 a8 8 0 0 1 16 0 V22" fill="none" stroke="#7A6250" stroke-width="4"/><rect x="11" y="22" width="26" height="18" rx="4" fill="#E8C97E" stroke="#7A6250" stroke-width="3.5"/></svg>`,
    qr: `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" ${K} stroke-width="3.5"><rect x="7" y="7" width="13" height="13" rx="2"/><rect x="28" y="7" width="13" height="13" rx="2"/><rect x="7" y="28" width="13" height="13" rx="2"/></g><g fill="#3E2A1C"><rect x="11.5" y="11.5" width="4" height="4"/><rect x="32.5" y="11.5" width="4" height="4"/><rect x="11.5" y="32.5" width="4" height="4"/><rect x="28" y="28" width="5" height="5"/><rect x="36" y="28" width="5" height="5"/><rect x="32" y="33" width="5" height="5"/><rect x="28" y="37" width="5" height="4"/><rect x="36" y="37" width="5" height="4"/></g></svg>`,
    scheune: `<svg viewBox="0 0 120 110" aria-hidden="true">
      <path d="M10 52 L60 12 L110 52 Z" fill="#F28A2E" ${K}/>
      <rect x="20" y="48" width="80" height="56" rx="4" fill="#A86B3C" ${K}/>
      <path d="M28 60 V100 M40 60 V100 M80 60 V100 M92 60 V100" stroke="#6B4226" stroke-width="3"/>
      <rect x="44" y="64" width="32" height="40" fill="#FFE7A3" ${K} stroke-width="4"/>
      <path d="M44 64 L76 104 M76 64 L44 104" ${K} stroke-width="4"/>
      <circle cx="60" cy="36" r="7" fill="#FFE7A3" ${K} stroke-width="3.5"/></svg>`,
    hand: `<svg class="zeigehand" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M26 6 Q32 4 33 10 L34 28 Q40 24 44 28 Q50 26 52 32 Q58 32 58 40 L56 50 Q52 60 40 60 L30 60 Q20 58 16 48 L10 36 Q8 30 14 30 Q18 30 22 36 L24 10 Q24 6 26 6 Z" fill="#FFFDF8" ${K} stroke-width="3.5"/>
      <path d="M34 28 L34 38 M44 28 L44 38" ${K} stroke-width="3"/></svg>`,
  };

  /* ---------------- Vorlesen (Web Speech API) ---------------- */
  let stimme = null;
  function waehleStimme() {
    if (!("speechSynthesis" in window)) return;
    const alle = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith("de"));
    // bevorzugt: lokale, „natürliche“ Stimmen (Anna/Petra/Helena …)
    stimme = alle.find((v) => /anna|petra|helena|katja|marlene/i.test(v.name)) || alle.find((v) => v.localService) || alle[0] || null;
  }
  if ("speechSynthesis" in window) {
    waehleStimme();
    speechSynthesis.onvoiceschanged = waehleStimme;
  }
  function sprich(text, { rate = 0.85, abbrechen = true } = {}) {
    if (!("speechSynthesis" in window)) return;
    if (abbrechen) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = rate;
    if (stimme) u.voice = stimme;
    speechSynthesis.speak(u);
  }

  /* ---------------- Töne (WebAudio, weich & leise) ---------------- */
  let audioCtx = null;
  let tonAn = true;
  function ton(art = "richtig") {
    if (!tonAn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = audioCtx.currentTime;
      const noten = { richtig: [660, 880], fertig: [523, 659, 784, 1047], tipp: [520], hmm: [330, 294] }[art] || [600];
      noten.forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        const s = t0 + i * 0.09;
        g.gain.setValueAtTime(0, s);
        g.gain.linearRampToValueAtTime(0.06, s + 0.02);   // leise Standard-Lautstärke
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.25);
        o.connect(g).connect(audioCtx.destination);
        o.start(s);
        o.stop(s + 0.3);
      });
    } catch (e) { /* ohne Ton weiter */ }
  }

  /* ---------------- Funkenregen (transform/opacity, nicht blockierend) ---------------- */
  function funken(x, y, farbe, anzahl = 14) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: `translate(${Math.cos(w) * d}px, ${Math.sin(w) * d + 20}px) scale(.3)`, opacity: 0 },
        ],
        { duration: 650, easing: "cubic-bezier(.2,.7,.4,1)" }
      ).onfinish = () => f.remove();
    }
  }

  /* Konfetti nur in Gelb/Orange/Creme (keine Grammatik-Farben!) */
  function konfetti(dauer = 2200) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
        [
          { transform: "translateY(0) rotate(0)", opacity: 1 },
          { transform: `translate(${(Math.random() - 0.5) * 160}px, ${innerHeight + 40}px) rotate(${Math.random() * 720}deg)`, opacity: 0.9 },
        ],
        { duration: dauer * (0.6 + Math.random() * 0.4), delay: Math.random() * 300, easing: "cubic-bezier(.3,.6,.6,1)" }
      ).onfinish = () => c.remove();
    }
  }

  function animiere(el, klasse) {
    el.classList.remove(klasse);
    void el.offsetWidth;
    el.classList.add(klasse);
    el.addEventListener("animationend", () => el.classList.remove(klasse), { once: true });
  }

  window.BH = {
    GRAMMATIK, TIERE, tierKopf, tierGanz, maskottchen, setZustand, haus, ICON,
    sprich, ton, funken, konfetti, animiere,
    setTon(an) { tonAn = an; }, get tonAn() { return tonAn; },
  };
})();
