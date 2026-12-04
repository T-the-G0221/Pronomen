// Eigene Tier-Illustrationen (flach, dicke weiche Konturen).
// Farbregel: kein Blau/Rot/Grün – Ente gelb, Schwein hellrosa.

import { eigenesBild } from "../bildcache.js";

export const K = 'stroke="#3E2A1C" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"';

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
  hase: () => `
    <ellipse cx="45" cy="26" rx="10" ry="26" transform="rotate(-8 45 26)" fill="#D2A679" ${K}/>
    <ellipse cx="75" cy="26" rx="10" ry="26" transform="rotate(8 75 26)" fill="#D2A679" ${K}/>
    <ellipse cx="45" cy="28" rx="4.5" ry="17" transform="rotate(-8 45 28)" fill="#F4C6B5"/>
    <ellipse cx="75" cy="28" rx="4.5" ry="17" transform="rotate(8 75 28)" fill="#F4C6B5"/>
    <ellipse cx="60" cy="68" rx="31" ry="29" fill="#D2A679" ${K}/>
    ${augen(62, 13)}
    <circle cx="52" cy="80" r="9" fill="#FFF3DF" ${K} stroke-width="3"/><circle cx="68" cy="80" r="9" fill="#FFF3DF" ${K} stroke-width="3"/>
    <rect x="55" y="86" width="10" height="9" rx="2" fill="#FFFDF8" ${K} stroke-width="2.5"/>
    <path d="M55 72 L65 72 L60 78 Z" fill="#E8907A" ${K} stroke-width="2.5"/>
    <path d="M30 76 L42 78 M30 84 L42 82 M90 76 L78 78 M90 84 L78 82" ${K} stroke-width="2.5"/>`,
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

  /* ---------- Winter ---------- */
  pinguin: () => `
    <ellipse cx="60" cy="62" rx="36" ry="36" fill="#45404D" ${K}/>
    <path d="M60 42 Q38 40 36 66 Q38 92 60 94 Q82 92 84 66 Q82 40 60 42 Z" fill="#FFFDF8" ${K} stroke-width="3.5"/>
    ${augen(60, 11)}
    <path d="M50 70 L70 70 L60 83 Z" fill="#F28A2E" ${K} stroke-width="3.5"/>
    ${baeckchen(78)}`,
  eisbaer: () => `
    <circle cx="30" cy="34" r="13" fill="#FFFDF8" ${K}/><circle cx="90" cy="34" r="13" fill="#FFFDF8" ${K}/>
    <circle cx="30" cy="34" r="6" fill="#E9DFD0"/><circle cx="90" cy="34" r="6" fill="#E9DFD0"/>
    <ellipse cx="60" cy="62" rx="36" ry="33" fill="#FFFDF8" ${K}/>
    <ellipse cx="60" cy="79" rx="18" ry="13" fill="#F3EBDD" ${K} stroke-width="3.5"/>
    ${augen(56, 14)}
    <ellipse cx="60" cy="73" rx="7" ry="5" fill="#3E2A1C"/>
    <path d="M60 78 Q60 85 53 85 M60 78 Q60 85 67 85" fill="none" ${K} stroke-width="3"/>`,
  fuchs: () => `
    <path d="M28 50 L30 12 L54 34 Z" fill="#E8782A" ${K}/><path d="M92 50 L90 12 L66 34 Z" fill="#E8782A" ${K}/>
    <path d="M34 40 L35 24 L46 33 Z" fill="#FFF3DF"/><path d="M86 40 L85 24 L74 33 Z" fill="#FFF3DF"/>
    <path d="M20 56 Q22 30 60 30 Q98 30 100 56 Q96 76 60 98 Q24 76 20 56 Z" fill="#E8782A" ${K}/>
    <path d="M24 62 Q44 60 54 78 L60 97 L66 78 Q76 60 96 62 Q88 82 60 97 Q32 82 24 62 Z" fill="#FFF3DF" ${K} stroke-width="3"/>
    ${augen(54, 15)}
    <ellipse cx="60" cy="92" rx="6.5" ry="5" fill="#3E2A1C"/>`,
  eule: () => `
    <path d="M30 34 L34 8 L50 28 Z M90 34 L86 8 L70 28 Z" fill="#9A6E48" ${K}/>
    <ellipse cx="60" cy="62" rx="38" ry="36" fill="#B08A5E" ${K}/>
    <circle cx="44" cy="56" r="15" fill="#FFF3DF" ${K} stroke-width="3.5"/><circle cx="76" cy="56" r="15" fill="#FFF3DF" ${K} stroke-width="3.5"/>
    <circle cx="44" cy="56" r="8.5" fill="#FFC23D"/><circle cx="76" cy="56" r="8.5" fill="#FFC23D"/>
    <circle cx="44" cy="56" r="5" fill="#3E2A1C"/><circle cx="76" cy="56" r="5" fill="#3E2A1C"/>
    <circle cx="45.6" cy="54.2" r="1.6" fill="#fff"/><circle cx="77.6" cy="54.2" r="1.6" fill="#fff"/>
    <path d="M54 70 L66 70 L60 84 Z" fill="#F28A2E" ${K} stroke-width="3"/>
    <path d="M38 86 q5 5 10 0 M52 92 q4 4 8 0 M62 92 q4 4 8 0 M74 86 q5 5 10 0" fill="none" stroke="#7A5638" stroke-width="2.5" stroke-linecap="round"/>`,
  robbe: () => `
    <ellipse cx="60" cy="60" rx="38" ry="34" fill="#A7A3AE" ${K}/>
    <circle cx="45" cy="52" r="7" fill="#3E2A1C"/><circle cx="75" cy="52" r="7" fill="#3E2A1C"/>
    <circle cx="47.5" cy="49.5" r="2.4" fill="#fff"/><circle cx="77.5" cy="49.5" r="2.4" fill="#fff"/>
    <ellipse cx="60" cy="75" rx="18" ry="12" fill="#DCD9E0" ${K} stroke-width="3.5"/>
    <ellipse cx="60" cy="68" rx="6" ry="4.5" fill="#3E2A1C"/>
    <g fill="#3E2A1C"><circle cx="51" cy="77" r="1.6"/><circle cx="55" cy="81" r="1.6"/><circle cx="65" cy="81" r="1.6"/><circle cx="69" cy="77" r="1.6"/></g>
    <path d="M22 70 L42 74 M22 80 L42 78 M98 70 L78 74 M98 80 L78 78" ${K} stroke-width="2.5"/>`,
  maus: () => `
    <circle cx="28" cy="38" r="20" fill="#B9AFA8" ${K}/><circle cx="92" cy="38" r="20" fill="#B9AFA8" ${K}/>
    <circle cx="28" cy="38" r="11" fill="#F4C6B5"/><circle cx="92" cy="38" r="11" fill="#F4C6B5"/>
    <ellipse cx="60" cy="66" rx="30" ry="28" fill="#B9AFA8" ${K}/>
    ${augen(60, 12)}
    <circle cx="60" cy="80" r="6" fill="#E8907A" ${K} stroke-width="3"/>
    <path d="M26 74 L46 78 M26 86 L46 82 M94 74 L74 78 M94 86 L74 82" ${K} stroke-width="2.5"/>`,
  rentier: () => `
    <path d="M42 34 L32 8 M34 14 L20 10 M37 22 L46 10 M78 34 L88 8 M86 14 L100 10 M83 22 L74 10" fill="none" stroke="#3E2A1C" stroke-width="10" stroke-linecap="round"/>
    <path d="M42 34 L32 8 M34 14 L20 10 M37 22 L46 10 M78 34 L88 8 M86 14 L100 10 M83 22 L74 10" fill="none" stroke="#E6BE78" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="26" cy="50" rx="14" ry="7" transform="rotate(-25 26 50)" fill="#9A6A44" ${K}/>
    <ellipse cx="94" cy="50" rx="14" ry="7" transform="rotate(25 94 50)" fill="#9A6A44" ${K}/>
    <ellipse cx="60" cy="60" rx="28" ry="36" fill="#9A6A44" ${K}/>
    <ellipse cx="60" cy="86" rx="22" ry="15" fill="#D9B48C" ${K}/>
    ${augen(54, 13)}
    <circle cx="60" cy="80" r="8" fill="#3E2A1C"/><circle cx="57" cy="77" r="2.2" fill="#fff" opacity=".7"/>`,
  reh: () => `
    <ellipse cx="28" cy="40" rx="11" ry="22" transform="rotate(-50 28 40)" fill="#B5774A" ${K}/>
    <ellipse cx="92" cy="40" rx="11" ry="22" transform="rotate(50 92 40)" fill="#B5774A" ${K}/>
    <ellipse cx="28" cy="40" rx="5" ry="13" transform="rotate(-50 28 40)" fill="#F3DDBB"/>
    <ellipse cx="92" cy="40" rx="5" ry="13" transform="rotate(50 92 40)" fill="#F3DDBB"/>
    <ellipse cx="60" cy="60" rx="28" ry="34" fill="#B5774A" ${K}/>
    <g fill="#FFF3DF"><circle cx="49" cy="36" r="3.5"/><circle cx="61" cy="31" r="3"/><circle cx="71" cy="37" r="3.5"/></g>
    <ellipse cx="60" cy="84" rx="20" ry="14" fill="#F3DDBB" ${K}/>
    ${augen(56, 13)}
    <ellipse cx="60" cy="80" rx="6" ry="4.5" fill="#3E2A1C"/>`,
  eichhoernchen: () => `
    <path d="M32 46 L34 14 L52 36 Z M88 46 L86 14 L68 36 Z" fill="#B8643A" ${K}/>
    <path d="M34 14 l-5 -7 M34 14 l1 -9 M34 14 l6 -6 M86 14 l5 -7 M86 14 l-1 -9 M86 14 l-6 -6" stroke="#B8643A" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="60" cy="64" rx="32" ry="30" fill="#B8643A" ${K}/>
    <ellipse cx="60" cy="80" rx="20" ry="13" fill="#FFF3DF" ${K} stroke-width="3.5"/>
    ${augen(58, 13)}
    <ellipse cx="60" cy="74" rx="5" ry="4" fill="#3E2A1C"/>
    <rect x="56" y="84" width="8" height="7" rx="2" fill="#FFFDF8" ${K} stroke-width="2.5"/>`,

  /* ---------- Winter: Gegenstände (gleiche Bildquelle „tier“, siehe DINGE unten) ---------- */
  schneemann: () => `
    <circle cx="60" cy="88" r="29" fill="#FFFDF8" ${K}/>
    <circle cx="60" cy="48" r="22" fill="#FFFDF8" ${K}/>
    <rect x="45" y="12" width="30" height="18" rx="3" fill="#6A52A8" ${K} stroke-width="3.5"/>
    <rect x="38" y="27" width="44" height="7" rx="3.5" fill="#6A52A8" ${K} stroke-width="3.5"/>
    <circle cx="52" cy="44" r="3.2" fill="#3E2A1C"/><circle cx="68" cy="44" r="3.2" fill="#3E2A1C"/>
    <path d="M60 50 L78 55 L60 58 Z" fill="#F28A2E" ${K} stroke-width="2.5"/>
    <path d="M50 58 q4 4 8 1 M62 59 q4 3 8 -1" fill="none" stroke="#3E2A1C" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M37 68 Q60 80 83 68 L85 78 Q60 90 35 78 Z" fill="#FFC23D" ${K} stroke-width="3.5"/>
    <circle cx="60" cy="94" r="3.4" fill="#3E2A1C"/><circle cx="60" cy="106" r="3.4" fill="#3E2A1C"/>`,
  schlitten: () => `
    <path d="M12 98 H100 Q116 98 112 78" fill="none" stroke="#3E2A1C" stroke-width="11" stroke-linecap="round"/>
    <path d="M12 98 H100 Q116 98 112 78" fill="none" stroke="#C9C2DA" stroke-width="5" stroke-linecap="round"/>
    <path d="M34 72 V94 M82 72 V94" stroke="#3E2A1C" stroke-width="6" stroke-linecap="round"/>
    <rect x="18" y="56" width="84" height="18" rx="7" fill="#A86B3C" ${K}/>
    <path d="M42 58 V72 M62 58 V72 M82 58 V72" stroke="#6B4226" stroke-width="3"/>
    <path d="M106 66 Q120 62 116 46" fill="none" stroke="#FFC23D" stroke-width="5" stroke-linecap="round"/>`,
  muetze: () => `
    <path d="M22 84 Q22 30 60 30 Q98 30 98 84 Z" fill="#8E75C9" ${K}/>
    <path d="M26 62 Q60 50 94 62" fill="none" stroke="#FFC23D" stroke-width="7" stroke-linecap="round"/>
    <rect x="14" y="78" width="92" height="24" rx="11" fill="#FFFDF8" ${K}/>
    <path d="M28 80 V100 M42 80 V100 M56 80 V100 M70 80 V100 M84 80 V100 M98 80 V100" stroke="#E8C97E" stroke-width="3"/>
    <circle cx="60" cy="22" r="14" fill="#FFC23D" ${K}/>
    <path d="M52 18 q3 -4 7 -3 M60 28 q5 1 8 -4" fill="none" stroke="#F28A2E" stroke-width="2.5" stroke-linecap="round"/>`,
  geschenk: () => `
    <rect x="16" y="52" width="88" height="58" rx="6" fill="#8E75C9" ${K}/>
    <rect x="10" y="36" width="100" height="22" rx="6" fill="#B09BDC" ${K}/>
    <rect x="50" y="36" width="20" height="74" fill="#FFC23D" ${K} stroke-width="3.5"/>
    <path d="M60 36 Q36 4 28 22 Q30 36 60 36 Z M60 36 Q84 4 92 22 Q90 36 60 36 Z" fill="#FFC23D" ${K} stroke-width="3.5"/>
    <g fill="#FFFDF8" opacity=".85"><circle cx="30" cy="76" r="3.5"/><circle cx="36" cy="94" r="3.5"/><circle cx="90" cy="78" r="3.5"/><circle cx="84" cy="96" r="3.5"/></g>`,
  kerze: () => `
    <circle cx="60" cy="30" r="24" fill="#FFE7A3" opacity=".7"/>
    <rect x="42" y="52" width="36" height="54" rx="8" fill="#FFF3DF" ${K}/>
    <path d="M42 66 Q50 80 56 66" fill="#FFFDF8" stroke="#3E2A1C" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="60" cy="106" rx="34" ry="9" fill="#E8C97E" ${K}/>
    <path d="M60 52 V44" fill="none" ${K} stroke-width="3"/>
    <path d="M60 10 Q76 28 68 40 Q60 47 52 40 Q44 28 60 10 Z" fill="#FFC23D" ${K} stroke-width="3.5"/>
    <path d="M60 26 Q67 34 63 40 Q58 43 56 38 Q56 32 60 26 Z" fill="#F28A2E"/>`,
  iglu: () => `
    <path d="M8 102 Q8 26 60 26 Q112 26 112 102 Z" fill="#FFFDF8" ${K}/>
    <path d="M14 80 H106 M24 58 H96 M40 40 H80" fill="none" stroke="#C9C2DA" stroke-width="3.5"/>
    <path d="M36 80 V102 M84 80 V102 M60 58 V80 M40 58 V40 M80 58 V40 M24 58 V80 M96 58 V80" fill="none" stroke="#C9C2DA" stroke-width="3.5"/>
    <path d="M38 102 Q38 70 60 70 Q82 70 82 102 Z" fill="#7A6250" ${K}/>
    <path d="M44 102 Q44 80 60 80 Q76 80 76 102 Z" fill="#3E2A1C"/>`,
  // Goldenes Huhn – besondere Belohnung für den Lehrerin-Stempel
  goldhuhn: () => `
    <circle cx="52" cy="32" r="8" fill="#F28A2E" ${K}/><circle cx="64" cy="28" r="9" fill="#F28A2E" ${K}/>
    <circle cx="60" cy="62" r="31" fill="#FFC23D" ${K}/>
    <path d="M40 50 Q46 40 56 40" fill="none" stroke="#FFF3DF" stroke-width="4" stroke-linecap="round" opacity=".85"/>
    ${augen(55)}
    <path d="M50 66 L70 66 L60 80 Z" fill="#F28A2E" ${K}/>
    <path d="M30 30 l-6 -6 M92 34 l8 -4 M96 70 l8 2" stroke="#FFC23D" stroke-width="4" stroke-linecap="round"/>
    ${baeckchen(68)}`,
};

export const BEKANNTE_TIERE = Object.freeze(Object.keys(KOPF));   // Tiere UND Gegenstände

/** Gegenstände (keine Tiere): kein Körper, kein Laut – sie stehen als ganzes Bild auf dem Boden. */
export const GEGENSTAENDE = Object.freeze(["schneemann", "schlitten", "muetze", "geschenk", "kerze", "iglu"]);

export function tierKopf(name, klasse = "") {
  const f = KOPF[name];
  if (!f) return "";
  return `<svg class="tier ${klasse}" viewBox="0 0 120 120" aria-hidden="true">${f()}</svg>`;
}

const KOERPERFARBE = {
  hund: "#C68A52", hase: "#D2A679", katze: "#F2A65A", pferd: "#A9683C", kuh: "#FFFDF8",
  schwein: "#F7BAC4", schaf: "#FFFDF8", esel: "#A49D98", ente: "#FFD34D", goldhuhn: "#FFC23D",
  pinguin: "#45404D", eisbaer: "#FFFDF8", fuchs: "#E8782A", eule: "#B08A5E", robbe: "#A7A3AE",
  maus: "#B9AFA8", rentier: "#9A6A44", reh: "#B5774A", eichhoernchen: "#B8643A",
};
const VOEGEL = ["ente", "goldhuhn", "pinguin", "eule"];

/** Ganzes Tier (Körper + Kopf) für „Mein Bauernhof“ / „Mein Winterland“, viewBox 0 0 170 170 */
export function tierGanz(name) {
  if (!KOPF[name]) return "";
  if (GEGENSTAENDE.includes(name)) {
    return `<svg class="tier tier-ganz" viewBox="0 0 170 170" aria-hidden="true">
      <ellipse cx="85" cy="156" rx="50" ry="8" fill="#3E2A1C" opacity=".14"/>
      <g transform="translate(14 18) scale(1.1)">${KOPF[name]()}</g></svg>`;
  }
  const vogel = VOEGEL.includes(name);
  const f = KOERPERFARBE[name];
  let beine = vogel
    ? `<path d="M96 140 L92 162 M116 140 L120 162" stroke="#F28A2E" stroke-width="6" stroke-linecap="round"/>`
    : `<g fill="${f}" ${K}><rect x="66" y="128" width="14" height="32" rx="6"/><rect x="88" y="130" width="14" height="30" rx="6"/><rect x="112" y="130" width="14" height="30" rx="6"/><rect x="132" y="126" width="14" height="34" rx="6"/></g>`;
  if (name === "robbe") beine = `<path d="M88 132 L74 158 L102 150 Z" fill="${f}" ${K}/>`;
  if (name === "maus") beine = `<g fill="#F4C6B5" ${K} stroke-width="3.5"><ellipse cx="88" cy="146" rx="9" ry="6"/><ellipse cx="126" cy="146" rx="9" ry="6"/></g>`;
  let koerper = `<ellipse cx="108" cy="${vogel ? 116 : 114}" rx="${vogel ? 36 : 46}" ry="${vogel ? 30 : 28}" fill="${f}" ${K}/>`;
  if (name === "schaf") koerper = `<g fill="#FFFDF8" ${K}><circle cx="82" cy="112" r="22"/><circle cx="108" cy="104" r="24"/><circle cx="134" cy="114" r="22"/><circle cx="110" cy="126" r="22"/></g>`;
  if (name === "pinguin") koerper = `<ellipse cx="104" cy="114" rx="34" ry="32" fill="${f}" ${K}/><ellipse cx="98" cy="120" rx="20" ry="22" fill="#FFFDF8"/>`;
  if (name === "eule") koerper += `<path d="M92 112 q5 5 10 0 M106 120 q5 5 10 0 M120 112 q5 5 10 0" fill="none" stroke="#7A5638" stroke-width="3" stroke-linecap="round"/>`;
  if (name === "robbe") koerper = `<path d="M60 112 Q70 90 110 98 Q150 106 160 134 Q120 146 70 140 Q56 130 60 112 Z" fill="${f}" ${K}/>`;
  if (name === "maus") koerper = `<ellipse cx="108" cy="124" rx="36" ry="24" fill="${f}" ${K}/>`;
  let schwanz = `<path d="M152 104 Q166 96 162 86" fill="none" ${K} stroke-width="6"/>`;
  if (name === "hase") schwanz = `<circle cx="154" cy="108" r="11" fill="#FFFDF8" ${K} stroke-width="3.5"/>`;
  if (name === "schwein") schwanz = `<path d="M152 106 q10 -6 6 -12 q-6 -4 -6 4" fill="none" ${K} stroke-width="4"/>`;
  if (name === "goldhuhn") schwanz = `<path d="M136 104 Q160 80 150 120 Q146 100 138 118 Z" fill="#F28A2E" ${K}/>`;
  if (name === "ente") schwanz = `<path d="M140 108 L156 96 L150 118 Z" fill="#FFD34D" ${K}/>`;
  if (name === "pinguin" || name === "eule") schwanz = `<path d="M132 124 L156 132 L134 140 Z" fill="${f}" ${K}/>`;
  if (name === "eisbaer" || name === "reh" || name === "rentier") schwanz = `<ellipse cx="154" cy="104" rx="8" ry="10" fill="${name === "eisbaer" ? f : "#FFF3DF"}" ${K} stroke-width="3.5"/>`;
  if (name === "robbe") schwanz = `<path d="M156 132 L168 116 L170 146 Z" fill="${f}" ${K}/>`;
  if (name === "maus") schwanz = `<path d="M142 128 Q164 128 160 104 Q158 92 166 88" fill="none" stroke="#F4C6B5" stroke-width="5" stroke-linecap="round"/>`;
  if (name === "fuchs") schwanz = `<path d="M146 108 Q172 92 166 64 Q150 70 140 100 Z" fill="${f}" ${K}/><path d="M166 64 Q162 74 156 76 Q156 66 166 64 Z" fill="#FFF3DF" ${K} stroke-width="3"/>`;
  if (name === "eichhoernchen") schwanz = `<path d="M140 120 Q176 116 168 70 Q160 34 128 48 Q150 56 148 80 Q146 100 128 104 Z" fill="${f}" ${K}/>`;
  return `<svg class="tier tier-ganz" viewBox="0 0 170 170" aria-hidden="true">
    ${schwanz}${beine}${koerper}
    <g transform="translate(6 18) scale(.9)">${KOPF[name]()}</g>
  </svg>`;
}

/** Bild zu einem Nomen: eingebautes Tier, Emoji oder eigenes Foto (vorher mit ladeBilder() geladen). */
export function nomenBild(nomen, klasse = "") {
  const b = nomen?.bild;
  if (b?.quelle === "eigen") {
    const daten = eigenesBild(b.wert);
    if (daten && /^data:image\/(jpeg|png);base64,/.test(daten)) return `<img class="emoji-bild eigen-bild ${klasse}" src="${daten}" alt="" draggable="false">`;
  }
  if (b?.quelle === "tier" && KOPF[b.wert]) return tierKopf(b.wert, klasse);
  if (b?.quelle === "emoji" && b.wert) return `<span class="emoji-bild ${klasse}" aria-hidden="true">${b.wert}</span>`;
  const schluessel = String(nomen?.wort ?? "").toLowerCase();
  if (KOPF[schluessel]) return tierKopf(schluessel, klasse);
  return `<span class="emoji-bild ${klasse}" aria-hidden="true">❓</span>`;
}

/** Tier-Schlüssel eines Nomens (für Hof/Geräusche), sonst null */
export function tierSchluessel(nomen) {
  if (nomen?.bild?.quelle === "tier" && KOPF[nomen.bild.wert]) return nomen.bild.wert;
  const s = String(nomen?.wort ?? "").toLowerCase();
  return KOPF[s] ? s : null;
}
