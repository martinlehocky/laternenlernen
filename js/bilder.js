/* Alle Zeichnungen: Laternen, Dorf, Teddy und die Szenen zu den Merkbildern.
   Die Farbverläufe (#g-…) stehen einmal in index.html. */
window.BILDER = (() => {
'use strict';
const pfad = n => window.ICONS[n];
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${pfad(n)}"/></svg>`;
/* Icon innerhalb einer Zeichnung, x und y sind die Mitte */
const ic = (n, x, y, g, farbe, mehr = '') => `<path d="${pfad(n)}" fill="${farbe}" transform="translate(${x - g / 2} ${y - g / 2}) scale(${g / 24})" ${mehr}/>`;
const stern = (x, y, r, f = '#ffe9a6', kl = '') => `<path class="${kl}" fill="${f}" d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}z"/>`;

/* ---------- Laternen ---------- */
const strahlen = Array.from({ length: 12 }, (_, i) => `<path d="M43 40L50 23 57 40z" fill="${i % 2 ? '#f2802b' : '#ffc02e'}" transform="rotate(${i * 30} 50 72)"/>`).join('');
const koerper = {
  anlaesse: `<path d="M20 34Q50 8 80 34" fill="none" stroke="#5a3826" stroke-width="3"/><path fill="url(#g-papier)" d="M17 34h66v76H17z"/>
    <path fill="#d93f6a" d="M17 34h34L17 74z"/><path fill="#f39a32" d="M51 34h32v22L58 66z"/><path fill="#2a9aa8" d="M83 64v46H47z"/><path fill="#ffcf45" d="M17 82l22-16 12 22-18 22H17z"/><path fill="#8c5bb0" d="M44 60l14 6-7 18-12-18z"/>
    <path d="M17 34h66v76H17zM17 72h66M50 34v76" fill="none" stroke="#5a3826" stroke-width="1.6" opacity=".35"/><path fill="#6d4630" d="M13 30h74v7H13zM13 107h74v7H13z"/><path fill="#8a5c41" d="M13 30h74v2.4H13zM13 107h74v2.4H13z"/>`,
  bedeutung: `<path d="M24 34Q50 10 76 34" fill="none" stroke="#5a3826" stroke-width="3"/><path fill="url(#g-papier)" d="M20 36h60v72H20z"/><path fill="#1f8f9e" d="M20 36h60v13H20zM20 95h60v13H20z"/>
    <path fill="#e8536f" d="M20 72l10-15 10 15-10 15zM60 72l10-15 10 15-10 15z"/><path fill="#f6a531" d="M40 72l10-15 10 15-10 15z"/><path fill="#ffe08a" d="M24 42.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0M39 42.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0M55 42.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0M70 42.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0M24 101.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0M39 101.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0M55 101.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0M70 101.500a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/>
    <path fill="url(#g-rundung)" d="M20 36h60v72H20z"/><rect x="16" y="31" width="68" height="7" rx="3.500" fill="#6d4630"/><rect x="16" y="106" width="68" height="7" rx="3.500" fill="#6d4630"/>`,
  kinder: `${strahlen}<circle cx="50" cy="72" r="31" fill="#ef8a2a"/><circle cx="50" cy="72" r="29" fill="url(#g-sonne)"/><circle cx="33" cy="80" r="5.500" fill="#f58a5c" opacity=".7"/><circle cx="67" cy="80" r="5.500" fill="#f58a5c" opacity=".7"/>
    <path d="M36 69q4-5 8 0M56 69q4-5 8 0M38 79q12 13 24 0" fill="none" stroke="#7a3d12" stroke-width="3" stroke-linecap="round"/>`,
  schatten: `<path fill="url(#g-mond)" d="M62 28A42 42 0 1 0 84 98 40 40 0 0 1 62 28z"/><path d="M38 66q4 4 8 0M35 82q5 5 11 1" fill="none" stroke="#6b5a8e" stroke-width="2.800" stroke-linecap="round"/><circle cx="31" cy="76" r="4.500" fill="#e79aa8" opacity=".7"/>
    <circle cx="28" cy="53" r="3" fill="#c9b7e0" opacity=".7"/><circle cx="52" cy="98" r="4" fill="#c9b7e0" opacity=".6"/><path d="M78 30v26M90 30v12" stroke="#8fa9c0" stroke-width="1"/>${stern(78, 63, 8, '#ffcf45')}${stern(90, 47, 6, '#f39a32')}<path d="M62 28q14-4 28 2" fill="none" stroke="#8fa9c0" stroke-width="1"/>`,
  ritual: `<ellipse cx="50" cy="72" rx="39" ry="35" fill="url(#g-tuerkis)"/><path d="M50 37C6 37 6 107 50 107M50 37c-21 0-21 70 0 70M50 37c44 0 44 70 0 70M50 37c21 0 21 70 0 70" fill="none" stroke="#0f5f6d" stroke-width="1.500" opacity=".45"/>
    <path d="M13 62h74M11 72h78M13 82h74" stroke="#fff" stroke-width="1.200" opacity=".3"/><rect x="35" y="32" width="30" height="8" rx="3" fill="#6d4630"/><rect x="35" y="104" width="30" height="8" rx="3" fill="#6d4630"/><path d="M50 112v8M45 119v7M50 119v9M55 119v7" stroke="#e8536f" stroke-width="2.600" stroke-linecap="round"/>`,
  ritbed: `<path d="M20 44Q50 4 80 44" fill="none" stroke="#5a3826" stroke-width="3"/><path fill="#6fc3e8" d="M22 48h28v58H22z"/><path fill="#274b86" d="M50 48h28v58H50z"/><path fill="#7cbf6a" d="M22 94q14-9 28-2v14H22z"/><path fill="#2f5d62" d="M50 92q15-7 28 3v11H50z"/>
    <circle cx="36" cy="68" r="8" fill="#ffcf45"/><path d="M36 55v-3M36 84v-3M49 68h-3M26 68h-3M45 59l2-2M27 59l-2-2M45 77l2 2M27 77l-2 2" stroke="#ffcf45" stroke-width="2.200" stroke-linecap="round"/><path fill="#fff0bd" d="M67 59a9 9 0 1 0 5 15 8 8 0 0 1-5-15z"/>${stern(57, 58, 3.5)}${stern(73, 84, 3)}
    <path fill="#c94f35" d="M14 49L50 25l36 24z"/><path fill="#e06a4a" d="M14 49L50 25l4 2.600L24 49z"/><path fill="#6d4630" d="M18 47h64v5H18zM18 104h64v7H18zM48 48h4v58h-4zM18 48h5v60h-5zM77 48h5v60h-5z"/>`,
  ziele: `<path fill="#a45fb5" d="M50 26l12 27 29 3-22 20 7 30-26-16-26 16 7-30L9 56l29-3z"/><path fill="#e8709c" d="M50 26v46L38 53zM91 56L50 72l12-19zM76 106L50 72l19 4zM24 106l26-34v18zM9 56l41 16-19 4z"/><path fill="#ffd25e" d="M50 26v46l12-19zM91 56L50 72l19 4zM76 106L50 72v18zM24 106l26-34-19 4zM9 56l41 16-12-19z" opacity=".85"/><circle cx="50" cy="72" r="5" fill="#fff3c9"/>`,
  saetze: `<rect x="30" y="28" width="40" height="8" rx="3" fill="#6d4630"/>${['#f39a32', '#ffcf45', '#d9532c', '#f39a32', '#ffcf45', '#d9532c'].map((f, i) => `<rect x="${[26, 22, 19, 19, 22, 26][i]}" y="${35 + i * 12}" width="${[48, 56, 62, 62, 56, 48][i]}" height="13" rx="6.500" fill="${f}"/><path d="M${[31, 27, 24, 24, 27, 31][i]} ${38.5 + i * 12}h${[38, 46, 52, 52, 46, 38][i]}" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".45"/>`).join('')}<rect x="30" y="106" width="40" height="8" rx="3" fill="#6d4630"/><path d="M50 114v9" stroke="#6d4630" stroke-width="2"/><circle cx="50" cy="125" r="3.500" fill="#d9532c"/>`
};
const laterne = (t, an, kl = '') => `<svg class="lat ${an ? 'an' : ''} ${kl}" viewBox="0 0 100 130" aria-hidden="true"><circle class="schein" cx="50" cy="72" r="72" fill="url(#g-schein)"/><path class="draht" d="M50 0v${t.id === 'kinder' || t.id === 'schatten' || t.id === 'ziele' || t.id === 'saetze' ? 30 : 22}"/><g class="leib">${koerper[t.id]}</g><ellipse class="kern" cx="${t.id === 'schatten' ? 31 : 50}" cy="74" rx="${t.id === 'schatten' ? 17 : 32}" ry="34" fill="url(#g-licht)"/></svg>`;

/* ---------- Dorf: ein Haus je Thema, ein Fenster je Punkt ---------- */
const dach = ['M2 42L25 14 48 42z', 'M2 42l8-18h30l8 18z', 'M0 34L25 4l25 30z', 'M2 42L25 14 48 42z', 'M2 46L25 24l23 22z', 'M0 34L12 14h26l12 20z', 'M0 34L25 4l25 30z', 'M2 42L25 16 48 42z'];
const wand = ['#2d5a86', '#356591', '#28527c', '#356591', '#2d5a86', '#356591', '#28527c', '#2d5a86'];
function haus(t, nr, stufe, neu) {
  const n = t.punkte.length, hoch = n === 6, oben = hoch ? 34 : nr === 4 ? 46 : 42;
  const reihe = hoch ? [41, 60, 79] : n === 4 ? [52, 74] : [50, 74];
  const orte = n === 3 ? [[25, 47], [13, 70], [37, 70]] : reihe.flatMap(y => [[13, y], [37, y]]);
  return `<svg class="haus" viewBox="0 0 50 100"><path fill="${wand[nr]}" d="M5 ${oben - 1}h40v${102 - oben}H5z"/><path fill="#173758" d="${dach[nr]}"/><path fill="none" stroke="#4d7ba8" stroke-width="1" d="${dach[nr]}" opacity=".5"/>
  ${nr === 4 ? '<path fill="#356591" d="M18 12h14v30H18z"/><path fill="#173758" d="M15 13L25-8l10 21z"/><path d="M25-14v8M22-11h6" stroke="#ffe08a" stroke-width="1.400"/>' : nr % 3 === 0 ? '<path fill="#173758" d="M34 14h6v14h-6z"/>' : ''}
  ${t.punkte.map((p, i) => { const [x, y] = orte[i], s = stufe(p.id); return `<g class="fenster ${s} ${neu && neu.has(p.id) ? 'frisch' : ''}" style="--n:${i}"><circle cx="${x}" cy="${y + 6}" r="13" fill="url(#g-schein)"/><rect x="${x - 5.5}" y="${y}" width="11" height="13" rx="1.500"/><path d="M${x} ${y}v13M${x - 5.5} ${y + 6}h11"/></g>`; }).join('')}</svg>`;
}
const mond = `<svg class="mond" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="url(#g-schein)"/><circle cx="50" cy="50" r="27" fill="url(#g-vollmond)"/><circle cx="41" cy="43" r="5" fill="#e8d194" opacity=".6"/><circle cx="59" cy="56" r="7" fill="#e8d194" opacity=".5"/><circle cx="55" cy="36" r="3" fill="#e8d194" opacity=".6"/><circle cx="43" cy="62" r="3.500" fill="#e8d194" opacity=".5"/></svg>`;

/* ---------- Teddy ---------- */
const teile = ['zi1', 'zi2', 'zi9', 'zi4', 'zi5', 'zi3'];
const marken = { zi1: [184, 52], zi2: [153, 108], zi9: [24, 84], zi4: [154, 186], zi5: [236, 160], zi3: [52, 280] };
const gesicht = `<g class="t-ohren"><circle cx="76" cy="36" r="21" fill="url(#g-fell)"/><circle cx="164" cy="36" r="21" fill="url(#g-fell)"/><circle cx="76" cy="37" r="11.500" fill="#e9b98a"/><circle cx="164" cy="37" r="11.500" fill="#e9b98a"/></g>
  <path fill="url(#g-fell)" d="M120 20c34 0 57 24 57 55 0 33-25 54-57 54S63 108 63 75c0-31 23-55 57-55z"/><path d="M111 24q4-9 9-3 4-8 10 2" fill="none" stroke="#a9632c" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="120" cy="97" rx="28" ry="22" fill="url(#g-schnauze)"/><circle cx="82" cy="92" r="8" fill="#e58a62" opacity=".45"/><circle cx="158" cy="92" r="8" fill="#e58a62" opacity=".45"/>
  <g class="t-augen"><ellipse cx="98" cy="69" rx="6.500" ry="7.500" fill="#26150c"/><ellipse cx="142" cy="69" rx="6.500" ry="7.500" fill="#26150c"/><circle cx="100.500" cy="66" r="2.300" fill="#fff"/><circle cx="144.500" cy="66" r="2.300" fill="#fff"/></g>
  <path d="M90 54q7-5 14-1M136 53q7-4 14 1" fill="none" stroke="#7d4519" stroke-width="3" stroke-linecap="round"/>
  <path d="M109 85q11-7 22 0-3 11-11 11t-11-11z" fill="#26150c"/><ellipse cx="116" cy="86.500" rx="3.500" ry="1.600" fill="#fff" opacity=".55"/><path d="M120 96v5" stroke="#26150c" stroke-width="2.600"/>`;
const mund = '<g class="t-mund"><path d="M110 106q10 15 20 0-6 1-10-3-4 4-10 3z" fill="#8c2f2a"/><path d="M104 101q4 8 16 2 12 6 16-2" fill="none" stroke="#26150c" stroke-width="2.800" stroke-linecap="round"/></g>';
function teddy(aktiv) {
  const zahlen = teile.map((id, i) => {
    const [x, y] = marken[id], an = aktiv === id;
    if (aktiv && !an) return '';
    return `<g class="marke"><circle cx="${x}" cy="${y}" r="${an ? 16 : 13}"/><text x="${x}" y="${y + 5}">${i + 1}</text></g>`;
  }).join('');
  const fuss = (x, kl) => `<g class="${kl}"><ellipse cx="${x}" cy="262" rx="32" ry="25" fill="url(#g-fell)"/><ellipse cx="${x}" cy="266" rx="18" ry="13.500" fill="#edc299"/><circle cx="${x - 12}" cy="249" r="4" fill="#edc299"/><circle cx="${x}" cy="246" r="4" fill="#edc299"/><circle cx="${x + 12}" cy="249" r="4" fill="#edc299"/></g>`;
  return `<svg class="teddy ${aktiv ? 'zeigt-' + aktiv : ''}" viewBox="0 0 260 300" role="img" aria-label="Teddy im roten Pullover, ${aktiv ? 'ein Körperteil ist markiert' : 'sechs Körperteile sind nummeriert'}"><ellipse cx="120" cy="286" rx="92" ry="9" fill="#14283b" opacity=".13"/>
  <g class="t-arm"><path d="M76 160L42 168 40 128" fill="none" stroke="#b92823" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="150" r="15" fill="#b92823"/><path d="M47 143q8-6 14 1" fill="none" stroke="#e8685f" stroke-width="3" stroke-linecap="round"/><path d="M25 125h30" stroke="#96201c" stroke-width="8" stroke-linecap="round"/><circle cx="40" cy="103" r="19" fill="url(#g-fell)"/><path d="M31 97q3-6 8-5M40 92q6-1 8 4" fill="none" stroke="#8f5122" stroke-width="2" stroke-linecap="round"/></g>
  <g class="t-hand"><path d="M166 160L208 182" stroke="#b92823" stroke-width="31" stroke-linecap="round"/><path d="M207 168l-12 26" stroke="#96201c" stroke-width="8" stroke-linecap="round"/><circle cx="222" cy="188" r="19" fill="url(#g-fell)"/><ellipse cx="225" cy="190" rx="9" ry="8" fill="#edc299"/></g>
  <path fill="url(#g-pulli)" d="M120 124c38 0 60 30 60 68 0 36-24 60-60 60s-60-24-60-60c0-38 22-68 60-68z"/><path d="M68 222q52 30 104 0l-6 14q-46 26-92 0z" fill="#96201c"/><path d="M80 230l-3 10M94 236l-2 11M108 240v11M122 241v11M136 239l1 11M150 235l3 10" stroke="#c9423b" stroke-width="2"/><path d="M84 133q36 20 72 0" fill="none" stroke="#96201c" stroke-width="9" stroke-linecap="round"/>
  <g class="t-herz"><path fill="#ffe08a" d="M120 208c-33-19-20-44 0-29 20-15 33 10 0 29z"/><path d="M106 184q2-6 8-5" fill="none" stroke="#fff8df" stroke-width="3" stroke-linecap="round"/></g>
  ${fuss(84, 't-fuss')}${fuss(156, '')}<g class="t-kopf">${gesicht}${mund}</g>${zahlen}</svg>`;
}
const teddykopf = froh => `<svg class="kopf-teddy ${froh ? 'froh' : ''}" viewBox="50 10 140 125" aria-hidden="true">${gesicht}${froh ? mund : '<path d="M111 106q9-2 18 1" fill="none" stroke="#26150c" stroke-width="2.800" stroke-linecap="round"/>'}</svg>`;

/* ---------- Szenen zu den Merkbildern ----------
   i = Nummer des Punktes, null = Übersicht mit allem */
const rahmen = (inhalt, kl = '') => `<svg class="szene ${kl}" viewBox="0 0 340 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inhalt}</svg>`;
const medaille = (n, x, y, farbe, r = 34) => `<g class="medaille"><circle cx="${x}" cy="${y}" r="${r + 5}" fill="#fff" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>${ic(n, x, y, r * 1.15, farbe)}</g>`;
const huegel = (f, y, h = 22) => `<path fill="${f}" d="M0 ${y}q60-${h} 130-4t120-6q50-10 90 4v130H0z"/>`;
const flamme = (x, y) => `<g class="flamme"><circle cx="${x}" cy="${y}" r="17" fill="url(#g-schein)"/><path fill="#ff9d2e" d="M${x} ${y - 13}q9 10 5 17-5 6-10 0-4-7 5-17z"/><path fill="#ffe9a6" d="M${x} ${y - 4}q4 5 2 8-2 3-4 0-2-3 2-8z"/></g>`;

const szenen = {
  anlaesse(t, i) {
    const x = [122, 170, 218];
    return rahmen(`<path fill="#fbd3c3" d="M0 0h340v176H0z"/><path fill="#f9c2b0" d="M0 132h340v44H0z"/><path d="M-4 14Q84 50 170 22T344 14" fill="none" stroke="#b5566d" stroke-width="2"/>
    ${[[14, 20], [46, 30], [80, 34], [114, 32], [226, 16], [260, 20], [294, 22], [324, 18]].map(([a, b], k) => `<path d="M${a - 9} ${b - 2}h18l-9 20z" fill="${['#d93f6a', '#ffc93c', '#2a9aa8', '#f39a32'][k % 4]}"/>`).join('')}
    <ellipse cx="170" cy="154" rx="112" ry="12" fill="#d99a88" opacity=".5"/><ellipse cx="170" cy="148" rx="104" ry="11" fill="#fff"/><ellipse cx="170" cy="146" rx="92" ry="8" fill="#f1e4e6"/>
    <path fill="#a8643a" d="M88 98h164v42q-82 18-164 0z"/><path fill="#8d4f2b" d="M88 122q82 18 164 0v7q-82 18-164 0z"/><path fill="#fff3e6" d="M88 98q0-12 82-12t82 12v12q-6 12-14 2-8 14-18 3-8 16-20 2-9 14-20 1-10 16-20 1-10 14-20-1-10 14-19-2-9 10-17-4-8 12-14-2z"/><ellipse cx="170" cy="95" rx="82" ry="11" fill="#fffaf3"/>
    ${x.map((a, k) => { const an = i === null || i === k; return `<g class="${an ? 'aktiv' : 'ruht'}"><path fill="${['#d93f6a', '#2a9aa8', '#f39a32'][k]}" d="M${a - 4.5} 62h9v34h-9z"/><path d="M${a - 4.5} 72l9-5M${a - 4.5} 82l9-5M${a - 4.5} 92l9-5" stroke="#fff" stroke-width="2.500" opacity=".7"/><path d="M${a} 62v-5" stroke="#5a3826" stroke-width="1.600"/>${an ? flamme(a, 50) : ''}<circle cx="${a}" cy="125" r="14" fill="${an ? '#ffc93c' : '#e6c9b0'}" stroke="#fff" stroke-width="2.500"/><text x="${a}" y="131.500">${'GRK'[k]}</text></g>`; }).join('')}`);
  },
  bedeutung(t, i) {
    return rahmen(`<path fill="#bfe3e2" d="M0 0h340v176H0z"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${k * 42 + 4} 0v176" stroke="#fff" stroke-width="12" opacity=".28"/>`).join('')}${[0, 1, 2, 3].map(k => `<path d="M0 ${k * 46 + 18}h340" stroke="#fff" stroke-width="12" opacity=".28"/>`).join('')}
    <ellipse cx="170" cy="112" rx="156" ry="48" fill="#5f9c9d" opacity=".35"/><ellipse cx="170" cy="104" rx="154" ry="48" fill="#fff"/><ellipse cx="170" cy="102" rx="130" ry="37" fill="#edf4f3"/>
    ${[64, 135, 206, 277].map((a, k) => { const an = i === null || i === k, y = i === k ? 76 : 92; return `<g class="${i === k ? 'aktiv huepft' : an ? 'aktiv' : 'ruht'}"><ellipse cx="${a}" cy="120" rx="30" ry="7" fill="#14283b" opacity=".16"/><circle cx="${a}" cy="${y}" r="33" fill="#b8732f"/><circle cx="${a}" cy="${y - 2}" r="32" fill="#dd9a4e"/><path fill="#7d4519" d="M${a - 23} ${y - 8}a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0M${a + 15} ${y - 15}a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0M${a + 16} ${y + 10}a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0M${a - 19} ${y + 14}a3 3 0 1 0 6 0 3 3 0 1 0-6 0M${a - 4} ${y - 27}a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/><circle cx="${a}" cy="${y - 1}" r="17.500" fill="${an ? '#fff6e2' : '#ecc592'}"/><text class="gross-text" x="${a}" y="${y + 7.5}">${'EIGK'[k]}</text></g>`; }).join('')}`);
  },
  kinder(t, i) {
    const k = i === null ? 5 : i, x = 46 + k * 34, farben = ['#d93f6a', '#2a9aa8', '#f39a32', '#8c5bb0', '#d9532c', '#3f8f5d'];
    const kind = (a, f, g = 1) => `<g transform="translate(${a} ${150 - 62 * g}) scale(${g})"><path d="M-6 50v10M7 50v10" stroke="#2c3d56" stroke-width="7" stroke-linecap="round"/><path fill="${f}" d="M-15 54q-1-32 15-32t16 32z"/><path d="M13 32l15-6" stroke="${f}" stroke-width="8" stroke-linecap="round"/><circle cy="10" r="13" fill="#f6cba5"/><path fill="#fff3d6" d="M-14 7q2-17 14-17T14 7q-14-6-28 0z"/><circle cy="-11" r="4.500" fill="#ffc93c"/><path d="M-12 23q12 7 24 0" stroke="#ffc93c" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="-1" cy="11" r="1.600" fill="#26150c"/><circle cx="8" cy="11" r="1.600" fill="#26150c"/><path d="M1 16q3 3 6 0" fill="none" stroke="#26150c" stroke-width="1.500" stroke-linecap="round"/><path d="M28 26L46-14" stroke="#8a5c41" stroke-width="3" stroke-linecap="round"/></g>`;
    const lx = Math.min(x + 46, 296);
    return rahmen(`<path fill="url(#g-nacht)" d="M0 0h340v176H0z"/>${stern(30, 28, 5, '#ffe9a6', 'funkelt')}${stern(92, 16, 3.5)}${stern(262, 22, 4, '#ffe9a6', 'funkelt')}${stern(318, 48, 3)}${stern(188, 34, 3)}
    <path fill="#1b4269" d="M0 94h26V78l16-14 16 14v16h20V70l20-18 20 18v24h30V80h34v14h24V72l18-16 18 16v22h26V66l10-24 10 24v28h52v82H0z"/><path fill="#ffc93c" opacity=".75" d="M37 80h9v10h-9zM92 74h9v11h-9zM104 74h9v11h-9zM222 78h9v10h-9zM266 70h7v12h-7z"/>
    <path fill="#365f4a" d="M0 128q90-16 170-8t170-4v60H0z"/><path fill="#c9a36b" d="M0 146q90-12 170-5t170-5v26q-90-2-170 4T0 166z"/>${farben.map((f, n) => `<circle cx="${46 + n * 34}" cy="163" r="${n === k ? 6 : 4}" fill="${n <= k ? '#ffc93c' : '#8d6f45'}"/>`).join('')}
    ${i === null ? kind(60, farben[1], .85) + kind(126, farben[2], .9) + kind(190, farben[0], .95) + [[99, 85], [167, 81], [234, 76]].map(([a, b], n) => `<g class="pendelt"><circle cx="${a}" cy="${b + 8}" r="32" fill="url(#g-schein)"/><circle cx="${a}" cy="${b + 10}" r="12" fill="${['#ffcf45', '#f58a5c', '#ffe08a'][n]}"/><path d="M${a - 12} ${b + 10}h24M${a} ${b - 2}q-9 12 0 24M${a} ${b - 2}q9 12 0 24" stroke="#b5622c" fill="none" opacity=".5"/></g>`).join('')
      : `${kind(x - 10, farben[k])}<g class="pendelt"><circle cx="${lx}" cy="${80}" r="66" fill="url(#g-schein)"/>${medaille(t.punkte[i].icon + '-fill', lx, 82, farben[k], 27)}</g>`}`);
  },
  schatten(t, i) {
    const eins = (n, x, g, f) => `<g><g opacity=".42" transform="translate(${x} 128) skewX(-38) scale(1 .62)">${ic(n, 0, g / 2 - 2, g, '#4a1f3d')}</g>${ic(n, x, 128 - g / 2, g, f, 'class="ding"')}</g>`;
    return rahmen(`<path fill="#efc7cf" d="M0 0h340v112H0z"/><path fill="#d99fb0" d="M0 112h340v64H0z"/><path fill="#fff4d2" opacity=".55" d="M230 0h72L210 176H60z"/><path d="M0 112h340" stroke="#c98a9d" stroke-width="3"/>
    ${i === null ? t.punkte.map((p, k) => eins(p.icon + '-fill', 82 + k * 88, 58, ['#b92f58', '#8d3f86', '#4f4a94'][k])).join('') : eins(t.punkte[i].icon + '-fill', 170, 92, ['#b92f58', '#8d3f86', '#4f4a94'][i])}`);
  },
  ritual(t, i) {
    return rahmen(`<path fill="#31507f" d="M0 0h340v176H0z"/><path fill="#294570" d="M0 0h14v176H0zM42 0h14v176H42zM84 0h14v176H84zM126 0h14v176h-14zM168 0h14v176h-14zM210 0h14v176h-14zM252 0h14v176h-14zM294 0h14v176h-14z" opacity=".55"/><path fill="#6b4a38" d="M0 152h340v24H0z"/>
    <g><rect x="24" y="18" width="88" height="82" rx="6" fill="#e9d9bf"/><path fill="url(#g-nacht)" d="M31 25h74v68H31z"/><path fill="#fff0bd" d="M76 37a15 15 0 1 0 10 25 14 14 0 0 1-10-25z"/>${stern(46, 40, 4, '#ffe9a6', 'funkelt')}${stern(94, 78, 3.5)}${stern(42, 76, 3)}<path d="M68 25v68M31 59h74" stroke="#e9d9bf" stroke-width="4"/></g>
    <path fill="#8a5c41" d="M116 74q0-10 10-10h8v96h-18zM318 104h12v56h-12z"/><rect x="128" y="128" width="194" height="22" fill="#6d4630"/><path fill="#f4efe6" d="M134 100h184v32H134z"/><ellipse cx="168" cy="100" rx="35" ry="15" fill="#fff"/>
    <g transform="translate(130 38) scale(.52)">${gesicht.replace(/<g class="t-augen">[\s\S]*?<\/g>/, '<path d="M91 70q7 6 14 0M135 70q7 6 14 0" fill="none" stroke="#26150c" stroke-width="3.500" stroke-linecap="round"/>')}<path d="M112 104q8 5 16 0" fill="none" stroke="#26150c" stroke-width="2.800" stroke-linecap="round"/></g>
    <path fill="#2a9aa8" d="M172 108q4-12 40-12h106v42H172z"/><path fill="#ffe08a" d="M172 108q4-12 40-12h106v9H210q-26 0-38 9z"/>${[[206, 122], [238, 116], [270, 124], [300, 116]].map(([a, b]) => stern(a, b, 6, '#8fd6db')).join('')}
    ${i === null ? '' : `<circle cx="234" cy="82" r="3.500" fill="#fffaf0"/><circle cx="243" cy="71" r="5.500" fill="#fffaf0"/>${medaille(t.punkte[i].icon + '-fill', 286, 46, '#17707f', 33)}`}`);
  },
  ritbed(t, i) {
    const tag = [['#ffb37a', '#ffe3b0', '#8fbf77', '#6fa660'], ['#8fd0f0', '#e2f5fb', '#8cca73', '#6db15e'], ['#6fc1ec', '#d3effb', '#86c86c', '#66ac57'], ['#54b3ea', '#c8eafa', '#86c86c', '#66ac57'], ['#6a5aa5', '#ffa57c', '#5f8f68', '#477553'], ['#0f2746', '#2b5786', '#2c5b52', '#214a45']];
    const sonne = (x, y) => `<circle cx="${x}" cy="${y}" r="38" fill="url(#g-schein)"/><circle cx="${x}" cy="${y}" r="17" fill="#ffd23f"/>`;
    const mondchen = (x, y) => `<circle cx="${x}" cy="${y}" r="34" fill="url(#g-schein)" opacity=".7"/><path fill="#fff0bd" d="M${x + 3} ${y - 17}a17 17 0 1 0 12 28 15 15 0 0 1-12-28z"/>`;
    const haeuschen = (an, x = 262) => `<g transform="translate(${x} 84)"><path fill="#f4e6cf" d="M0 22h54v40H0z"/><path fill="#c94f35" d="M-7 24L27-4l34 28z"/><path fill="#8a5c41" d="M21 38h13v24H21z"/><path fill="${an ? '#ffc93c' : '#9fd0e6'}" d="M5 32h11v11H5zM39 32h11v11H39z"/></g>`;
    const wolke = (x, y, g = 1) => `<g class="wolke"><path fill="#fff" opacity=".85" transform="translate(${x} ${y}) scale(${g})" d="M0 20q-12 0-12-9T0 2q4-12 18-10 12 2 13 11 13-2 13 9 0 8-11 8z"/></g>`;
    if (i === null) return rahmen(`<path fill="url(#g-tag)" d="M0 0h340v176H0z"/><path d="M34 118Q170-50 306 118" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="2 8" stroke-linecap="round" opacity=".8"/>${sonne(48, 98)}${mondchen(292, 96)}${stern(268, 36, 4, '#ffe9a6', 'funkelt')}${stern(316, 48, 5, '#ffe9a6', 'funkelt')}${wolke(104, 40)}${huegel('#7fb56c', 140)}${huegel('#5d9a5b', 154, 14)}${haeuschen(false, 144)}`);
    const [o, u, h1, h2] = tag[i], x = 44 + i * 50, y = [98, 60, 38, 32, 70, 44][i];
    return rahmen(`<defs><linearGradient id="himmel${i}" x2="0" y2="1"><stop stop-color="${o}"/><stop offset="1" stop-color="${u}"/></linearGradient></defs><path fill="url(#himmel${i})" d="M0 0h340v176H0z"/>${i === 5 ? mondchen(50, 46) + stern(110, 26, 4, '#ffe9a6', 'funkelt') + stern(250, 34, 5, '#ffe9a6', 'funkelt') + stern(310, 24, 3) + stern(86, 78, 3) : sonne(i === 4 ? 46 : i === 3 ? 250 : Math.min(x, 84), y)}${i < 5 ? wolke(i === 3 ? 60 : 232, 34, .9) : ''}${huegel(h1, 138)}${huegel(h2, 152, 14)}${haeuschen(i > 3)}${medaille(t.punkte[i].icon + '-fill', 170, 82, i === 5 ? '#274b86' : '#17707f', 38)}`);
  },
  saetze(t, i) {
    return rahmen(`<path fill="#f9dfae" d="M0 0h340v176H0z"/><circle cx="170" cy="70" r="120" fill="#fff" opacity=".3"/><circle cx="170" cy="70" r="78" fill="#fff" opacity=".35"/><path fill="#c98a3a" d="M0 152h340v24H0z"/><path d="M0 152h340" stroke="#a86d24" stroke-width="3"/>
    <path fill="#8a3f2a" d="M66 106q52-12 104 8 52-20 104-8v46q-52-10-104 6-52-16-104-6z"/><path fill="#fffaf0" d="M74 98q50-10 96 10v42q-46-18-96-8zM266 98q-50-10-96 10v42q46-18 96-8z"/><path d="M86 110q36-5 72 7M86 121q36-5 72 7M86 132q36-5 72 7M254 110q-36-5-72 7M254 121q-36-5-72 7M254 132q-36-5-72 7" fill="none" stroke="#d3b98a" stroke-width="2.500" stroke-linecap="round"/><path d="M170 108v42" stroke="#d3b98a" stroke-width="2"/>
    ${i === null ? t.punkte.map((p, k) => medaille(p.icon + '-fill', 62 + k * 72, [62, 42, 42, 62][k], '#8f5b00', 25)).join('') : medaille(t.punkte[i].icon + '-fill', 170, 56, '#8f5b00', 38)}`);
  }
};
const szene = (t, i) => szenen[t.id](t, i);
return { icon, laterne, haus, mond, teddy, teddykopf, szene };
})();
