(() => {
'use strict';
const { kapitel, themen } = window.INHALT;
const app = document.getElementById('app'), nav = document.getElementById('nav'), dialog = document.getElementById('dialog');
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];

/* ---------- Hilfen ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gross = s => s[0].toUpperCase() + s.slice(1);
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${window.ICONS[n]}"/></svg>`;
const mische = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const heute = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
const thema = id => themen.find(t => t.id === id);
const punkt = id => { for (const t of themen) { const p = t.punkte.find(p => p.id === id); if (p) return { t, p }; } return null; };
const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function abstand(a, b) {
  let v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const n = [i];
    for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    v = n;
  }
  return v[b.length];
}
/* Welche Punkte eines Themas kommen in der getippten Antwort vor? Kleine Tippfehler zählen. */
function erkenne(t, text) {
  const n = norm(text);
  if (!n) return [];
  const worte = n.split(' ');
  return t.punkte.filter(p => p.rx && (p.rx.test(n) ||
    p.fz.some(f => f.length >= 6 && worte.some(w => w.length >= 5 && abstand(w, f) <= (f.length >= 10 ? 2 : 1))))).map(p => p.id);
}

/* ---------- Speicher ---------- */
const KEY = 'laternenlernen-1';
const leer = () => ({ fertig: {}, karten: {}, lektion: null, offen: {}, probe: null, ergebnis: null });
let S = leer();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d && typeof d === 'object') S = { ...leer(), ...d };
} catch { /* ohne Speicher läuft alles weiter, nur ohne Merken */ }
const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* s. o. */ } };

/* ---------- Bilder ---------- */
function laterne(t, an) {
  const f = {
    wuerfel: '<path class="l0" d="M10 22h40v44H10z"/><path class="l1" d="M10 22h24L10 48z"/><path class="l2" d="M50 34v32H24z"/><path class="l3" d="M34 22h16v12L38 45 27 30z"/>',
    rund: '<ellipse class="l0" cx="30" cy="45" rx="26" ry="23"/><path class="l1" d="M30 22c-34 0-34 46 0 46-16-8-16-38 0-46z"/><path class="l2" d="M30 22c34 0 34 46 0 46 16-8 16-38 0-46z"/><path class="lk" d="M20 19h20v5H20zM20 66h20v5H20z"/>',
    stern: '<path class="l0" d="M30 17l8 18 20 2-15 13 5 20-18-11-18 11 5-20L2 37l20-2z"/><path class="l1" d="M30 17v30l-8-12zM2 37l28 10-13 3zM12 70l18-23v12z"/><path class="l2" d="M58 37L30 47l8-12zM48 70L30 47l13 3z"/>',
    rolle: '<path class="l0" d="M14 24h32v42H14z"/><path class="l1" d="M14 24h32v9H14zM14 42h32v6H14z"/><path class="l2" d="M14 57h32v9H14z"/><path class="lk" d="M12 20h36v5H12zM12 65h36v5H12z"/>'
  }[t.form];
  return `<svg class="lat ${an ? 'an' : ''}" viewBox="0 0 60 76" aria-hidden="true"><path class="draht" d="M30 0v20"/>${f}</svg>`;
}

const teile = ['zi1', 'zi2', 'zi9', 'zi4', 'zi5', 'zi3'];
const marken = { zi1: [164, 62], zi2: [150, 106], zi9: [36, 102], zi4: [151, 180], zi5: [226, 176], zi3: [88, 266] };
function teddy(aktiv) {
  const m = teile.map((id, i) => {
    const [x, y] = marken[id], an = aktiv === id;
    if (aktiv && !an) return '';
    return `<g class="marke"><circle cx="${x}" cy="${y}" r="${an ? 17 : 13}"/><text x="${x}" y="${y + 5}">${i + 1}</text></g>`;
  }).join('');
  return `<svg class="teddy" viewBox="0 0 250 290" role="img" aria-label="Teddy im roten Pullover, ${aktiv ? 'ein Körperteil ist markiert' : 'sechs Körperteile sind nummeriert'}">
  <g class="fell"><circle cx="78" cy="36" r="20"/><circle cx="162" cy="36" r="20"/><circle cx="120" cy="76" r="54"/><circle cx="36" cy="104" r="19"/><circle cx="222" cy="178" r="20"/><ellipse cx="86" cy="262" rx="30" ry="24"/><ellipse cx="154" cy="262" rx="30" ry="24"/></g>
  <g class="pulli"><ellipse cx="120" cy="188" rx="58" ry="62"/><path d="M78 154L42 162 38 128M164 152l42 22"/></g><circle class="pulli2" cx="50" cy="146" r="17"/>
  <g class="hell"><circle cx="78" cy="36" r="10"/><circle cx="162" cy="36" r="10"/><ellipse cx="120" cy="96" rx="25" ry="19"/><ellipse cx="86" cy="265" rx="17" ry="14"/><ellipse cx="154" cy="265" rx="17" ry="14"/></g>
  <g class="dunkel"><circle cx="99" cy="68" r="6"/><circle cx="141" cy="68" r="6"/><ellipse cx="120" cy="87" rx="8" ry="6"/></g><path class="mund" d="M111 102q9 9 18 0"/>
  <path class="herz" d="M120 196c-30-18-18-40 0-27 18-13 30 9 0 27z"/>${m}</svg>`;
}

/* ---------- Navigation ---------- */
const menue = [['start', 'home-5', 'Lernen'], ['karten', 'stack', 'Karten'], ['probe', 'quill-pen', 'Probe'], ['spickzettel', 'book-open', 'Spickzettel']];
let ansicht = 'start';
let K = null;          // laufende Kartenrunde
let verdeckt = false;  // Spickzettel: Stichworte verdeckt

function geh(ziel) {
  if (location.hash.slice(1) === ziel) zeige(ziel);
  else location.hash = ziel;
}
function zeige(ziel) {
  const roh = ziel || 'start';
  const id = roh.startsWith('thema-') ? roh.slice(6) : null;
  ansicht = id && thema(id) ? roh : menue.some(m => m[0] === roh) ? roh : 'start';
  if (ansicht !== 'karten') K = null;
  if (ansicht.startsWith('thema-')) lektionOeffnen(ansicht.slice(6));
  rendern(true);
}
const ansichten = { start: startseite, karten: kartenseite, probe: probeseite, spickzettel };
function rendern(neu) {
  const lernt = ansicht.startsWith('thema-');
  const fokus = lernt || (ansicht === 'karten' && K) || (ansicht === 'probe' && S.probe);
  document.body.classList.toggle('fokus', !!fokus);
  app.innerHTML = (lernt ? lektion : ansichten[ansicht])();
  const n = faellig().length;
  nav.innerHTML = menue.map(([id, ic, name]) => `<a href="#${id}" ${id === ansicht ? 'aria-current="page"' : ''}>${icon(ic + (id === ansicht ? '-fill' : '-line'))}<span>${name}</span>${id === 'karten' && n ? `<b aria-label="${mz(n, 'Karte fällig', 'Karten fällig')}">${n}</b>` : ''}</a>`).join('');
  if (neu) { window.scrollTo(0, 0); ($('[data-fokus]', app) || app).focus({ preventScroll: true }); }
}

/* ---------- Startseite ---------- */
const stand = t => S.fertig[t.id] ? 'an' : (S.lektion && S.lektion.id === t.id && S.lektion.i) || (S.offen[t.id] && S.offen[t.id].i) ? 'halb' : 'aus';
function naechstes() {
  return (S.lektion && S.lektion.i && thema(S.lektion.id)) || themen.find(t => !S.fertig[t.id]) || null;
}
function startseite() {
  const n = themen.filter(t => S.fertig[t.id]).length, w = naechstes(), f = faellig().length;
  const schnur = teil => `<div class="schnur"><svg class="seil" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 62 100 2"/></svg>${teil.map(t =>
    `<a class="haengt k-${t.kapitel}" href="#thema-${t.id}" aria-label="${esc(t.name)}${S.fertig[t.id] ? ', leuchtet' : ''}">${laterne(t, S.fertig[t.id])}<span>${esc(t.name).replace('Schattenseiten', 'Schatten&shy;seiten')}</span></a>`).join('')}</div>`;
  const text = n === 0 ? 'Jedes Thema ist eine Laterne. Lern es, und sie leuchtet.'
    : n === themen.length ? 'Alle Laternen leuchten. Jetzt lohnt sich die Probearbeit.'
    : `${n} von ${themen.length} Laternen ${n === 1 ? 'leuchtet' : 'leuchten'}.`;
  const haupt = w
    ? `<a class="knopf licht" href="#thema-${w.id}">${stand(w) === 'halb' ? 'Weiterlernen' : n ? 'Nächstes Thema' : 'Anfangen'}: ${esc(w.name)}</a>`
    : `<a class="knopf licht" href="#probe">Probearbeit schreiben</a>`;
  return `<header class="nacht"><div class="innen"><div class="kopf"><h1 data-fokus tabindex="-1">Feste, Rituale, Bildungsziele</h1><p>${text}</p></div>
  <div class="schnuere">${schnur(themen.slice(0, 4))}${schnur(themen.slice(4))}</div>${haupt}</div></header>
  <div class="innen inhalt">
  ${f ? `<a class="hinweis" href="#karten">${icon('stack-fill')}<span><strong>${mz(f, 'Karte', 'Karten')} zum Wiederholen</strong>Ein paar Minuten reichen, damit der Stoff hängen bleibt.</span>${icon('arrow-right-s-line')}</a>` : ''}
  <div class="kapitelgitter">${kapitel.map(k => `<section class="k-${k.id}"><h2>${esc(k.name)}</h2><p class="klein">${esc(k.seite)}</p><ul class="liste">${themen.filter(t => t.kapitel === k.id).map(t => {
    const s = stand(t);
    return `<li><a href="#thema-${t.id}">${laterne(t, s === 'an')}<span><strong>${esc(t.name)}</strong>${t.punkte.length} ${t.einzeln ? 'Sätze' : 'Punkte'}${s === 'an' ? ', gelernt' : s === 'halb' ? ', angefangen' : ''}</span>${icon(s === 'an' ? 'check-line' : 'arrow-right-s-line')}</a></li>`;
  }).join('')}</ul></section>`).join('')}</div>
  <section class="plan"><h2>So lernst du am besten</h2>
  <p>Geh die Laternen der Reihe nach durch. Wiederhol am nächsten Tag die fälligen Karten. Schreib zum Schluss die Probearbeit, ohne nachzuschauen: Sich selbst abzufragen hilft mehr, als den Text noch einmal zu lesen.</p>
  ${n || S.lektion || Object.keys(S.karten).length || S.ergebnis || S.probe ? `<button type="button" class="textknopf" data-a="dialog-auf">${icon('delete-bin-line')}Fortschritt löschen</button>` : ''}</section></div>`;
}

/* ---------- Lektion ---------- */
function auswahl(t, p) {
  return mische([p.id, ...mische(t.punkte.filter(x => x !== p)).slice(0, 3).map(x => x.id)]);
}
const bauMc = (t, p, art) => ({ typ: 'mc', art, p: p.id, opt: auswahl(t, p) });
function baueSchritte(t) {
  const s = [{ typ: 'merk' }];
  t.punkte.forEach((p, i) => {
    s.push({ typ: 'karte', p: p.id });
    if (i % 2 === 1 && i < t.punkte.length) s.push(bauMc(t, t.punkte[i - 1], 'bild'));
  });
  const halb = t.punkte.length > 4 ? [t.punkte.slice(0, 3), t.punkte.slice(3)] : [t.punkte];
  halb.forEach(g => s.push({ typ: 'paare', links: mische(g.map(p => p.id)), rechts: mische(g.map(p => p.id)) }));
  const m = mische(t.punkte), h = Math.ceil(m.length / 2);
  s.push(...mische([
    ...m.slice(0, h).map(p => bauMc(t, p, 'bsp')),
    ...m.slice(h).concat(m.slice(0, 1)).map(p => ({ typ: 'luecke', p: p.id, opt: mische(p.luecke.slice(1)) }))
  ]));
  if (t.einzeln) mische(t.punkte).forEach(p => s.push({ typ: 'selbst', p: p.id }));
  else s.push({ typ: 'frei', da: [], hilfe: [] });
  return s;
}
let L = {}; // flüchtiger Zustand des aktuellen Schritts
function lektionOeffnen(id) {
  if (!S.lektion || S.lektion.id !== id || !Array.isArray(S.lektion.schritte)) {
    if (S.lektion) S.offen[S.lektion.id] = S.lektion;
    S.lektion = S.offen[id] || { id, i: 0, schritte: baueSchritte(thema(id)) };
    delete S.offen[id];
    sichern();
  }
  L = {};
}
function weiter(delta = 1) {
  S.lektion.i = Math.max(0, S.lektion.i + delta); L = {}; sichern(); rendern(true);
}
/* Falsch beantwortet: Die Aufgabe kommt vor dem freien Aufsagen noch einmal. */
function nochmal(schritt) {
  const a = S.lektion.schritte, neu = { ...schritt };
  if (neu.opt) neu.opt = mische(neu.opt);
  const ende = schritt.typ === 'selbst' ? a.length : a.findIndex(x => x.typ === 'frei' || x.typ === 'selbst');
  a.splice(ende < 0 ? a.length : ende, 0, neu);
}
const balken = (teil, name) => `<div class="balken" role="progressbar" aria-label="${name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(teil * 100)}"><i style="width:${teil * 100}%"></i></div>`;
const buehne = (klasse, teil, inhalt, fuss, zu = 'start') => `<div class="buehne ${klasse}"><div class="oben"><a class="rund" href="#${zu}" ${zu === 'start' ? '' : 'data-a="runde-zu"'} aria-label="Schließen">${icon('close-line')}</a>${balken(teil, 'Fortschritt')}</div><div class="mitte">${inhalt}</div><div class="fuss">${fuss}</div></div>`;
const knopf = (a, text, kl = '') => `<button type="button" class="knopf ${kl}" data-a="${a}">${text}</button>`;
const titel = t => `<h1 data-fokus tabindex="-1">${t}</h1>`;
const merkliste = (t) => `<ol class="merk ${t.merk.weg ? 'weg' : ''}">${t.punkte.map((p, i) => `<li><span class="bild">${t.teddy ? i + 1 : icon(p.icon + '-fill')}</span><span><em>${esc(p.bild)}</em><strong>${esc(p.kw)}</strong></span></li>`).join('')}</ol>`;

function lektion() {
  const l = S.lektion, t = thema(l.id), s = l.schritte[l.i], kl = 'k-' + t.kapitel;
  if (!s) return fertigseite(t);
  const q = s.p ? punkt(s.p).p : null, teil = l.i / l.schritte.length;
  let inhalt, fuss = '';
  if (s.typ === 'merk') {
    inhalt = `${titel(esc(t.merk.titel))}<p class="gross">${esc(t.merk.text)}</p><div class="${t.teddy ? 'mitteddy' : ''}">${t.teddy ? teddy() : ''}${merkliste(t)}</div><p class="klein">Die Merkbilder sind eine Lernhilfe. In der Klassenarbeit schreibst du nur die Stichworte und Erklärungen.</p>`;
    fuss = knopf('weiter', 'Punkte anschauen');
  } else if (s.typ === 'karte') {
    const nr = t.punkte.indexOf(q) + 1;
    inhalt = `<div class="merkbild">${t.teddy ? teddy(q.id) : `<span class="bild riesig">${icon(q.icon + '-fill')}</span>`}<p>${esc(q.bild)}</p></div>
    ${titel(esc(q.kw))}<p class="klein">${t.einzeln ? 'Satz' : 'Punkt'} ${nr} von ${t.punkte.length}${q.nr ? `, auf dem Blatt Nummer ${q.nr}` : ''}</p><p class="gross">${esc(q.einfach)}</p>
    <div class="blatt"><h2>So steht es auf dem Blatt</h2><p>${esc(q.voll)}</p></div>`;
    fuss = `<button type="button" class="knopf leise schmal" data-a="zurueck" aria-label="Zurück">${icon('arrow-left-line')}</button>` + knopf('weiter', 'Weiter');
  } else if (s.typ === 'mc') {
    inhalt = s.art === 'bild'
      ? `${titel(t.einzeln ? 'Welcher Begriff gehört zu diesem Merkbild?' : 'Welcher Punkt gehört zu diesem Merkbild?')}<div class="merkbild">${t.teddy ? teddy(q.id) : `<span class="bild riesig">${icon(q.icon + '-fill')}</span>`}<p>${esc(q.bild)}</p></div>`
      : `${titel(t.einzeln ? 'Welcher Begriff passt?' : 'Welcher Punkt passt zu diesem Beispiel?')}<p class="beispiel">${esc(q.bsp)}</p>`;
    inhalt += optionen(s.opt.map(id => [id, punkt(id).p.kw]), q.id);
    fuss = rueckmeldung(q.id, q.kw, q);
  } else if (s.typ === 'luecke') {
    const [vor, nach] = q.luecke[0].split('___'), r = q.luecke[1];
    inhalt = `${titel('Welches Wort fehlt?')}<p class="beispiel">${esc(vor)}<span class="luecke ${L.wahl ? 'voll' : ''}">${L.wahl ? esc(r) : '<span class="nurvor">Lücke</span>'}</span>${esc(nach)}</p>${optionen(s.opt.map(o => [o, o]), r)}`;
    fuss = rueckmeldung(r, r, q);
  } else if (s.typ === 'paare') {
    L.weg = L.weg || [];
    const sp = (seite, ids) => `<div>${ids.map(id => { const weg = L.weg.includes(id); return `<button type="button" class="option paar ${weg ? 'richtig' : ''}" data-a="paar" data-seite="${seite}" data-id="${id}" aria-pressed="${L[seite] === id}" ${weg ? 'disabled' : ''}>${esc(seite === 'l' ? punkt(id).p.kw : gross(punkt(id).p.kurz))}</button>`; }).join('')}</div>`;
    inhalt = `${titel('Was gehört zusammen?')}<p class="klein">Tipp links ein Stichwort an und dann rechts die passende Erklärung.</p><div class="paare">${sp('l', s.links)}${sp('r', s.rechts)}</div><p class="meldung" role="status">${L.text || ''}</p>`;
    fuss = L.weg.length === s.links.length ? knopf('weiter', 'Weiter') : '';
  } else if (s.typ === 'frei') {
    const voll = s.da.length + s.hilfe.length === t.punkte.length;
    inhalt = `${titel(esc(t.frage))}<p class="klein">${voll ? `${s.da.length} von ${t.punkte.length} ohne Aufdecken gewusst.` : 'Tipp die Stichworte aus dem Kopf ein. Die Reihenfolge ist egal, kleine Tippfehler sind egal.'}</p>
    ${voll ? '' : `<div class="eingabe"><label class="nurvor" for="frei">Stichwort</label><input id="frei" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Stichwort"><button type="button" class="knopf" data-a="pruefen">Prüfen</button></div>`}
    <p class="meldung" role="status">${L.text || ''}</p>
    <ol class="tafel">${t.punkte.map(p => {
      const da = s.da.includes(p.id), auf = s.hilfe.includes(p.id), tipp = (L.tipp || []).includes(p.id);
      return da || auf ? `<li class="${da ? 'da' : 'auf'}">${icon(da ? 'check-line' : 'eye-line')}<span><strong>${esc(p.kw)}</strong>${esc(gross(p.kurz))}</span></li>`
        : `<li><button type="button" data-a="tipp" data-id="${p.id}">${icon('lightbulb-flash-line')}<span>${tipp ? `<strong>${esc(p.bild)}</strong>Noch einmal tippen zum Aufdecken` : 'Merkbild zeigen'}</span></button></li>`;
    }).join('')}</ol>`;
    fuss = voll ? (s.hilfe.length ? knopf('frei-neu', 'Noch einmal versuchen', 'leise') : '') + knopf('abschluss', 'Laterne anzünden') : '';
  } else {
    inhalt = `${titel(esc(q.frage))}<p class="klein">Sag die Antwort laut oder in Gedanken auf. Deck sie erst danach auf.</p>${L.auf ? `<div class="blatt"><p class="gross">${esc(q.voll)}</p></div>` : ''}`;
    fuss = L.auf ? knopf('selbst-nein', 'Noch nicht', 'leise') + knopf('selbst-ja', 'Gewusst') : knopf('aufdecken', 'Antwort zeigen');
  }
  return buehne(kl, teil, inhalt, fuss);
}
const optionen = (liste, r) => `<div class="optionen">${liste.map(([id, text]) => {
  const kl = !L.wahl ? '' : id === r ? 'richtig' : id === L.wahl ? 'falsch' : 'blass';
  return `<button type="button" class="option ${kl}" data-a="wahl" data-id="${esc(id)}" ${L.wahl ? 'disabled' : ''}>${esc(text)}${kl === 'richtig' ? icon('check-line') : kl === 'falsch' ? icon('close-line') : ''}</button>`;
}).join('')}</div>`;
const rueckmeldung = (r, loesung, p) => !L.wahl ? '' : `<div class="antwort ${L.wahl === r ? 'gut' : 'schlecht'}" role="status"><strong>${L.wahl === r ? 'Richtig' : `Richtig ist: ${esc(loesung)}`}</strong><span>${esc(p.einfach)}${L.wahl === r ? '' : ' Die Frage kommt gleich noch einmal.'}</span></div>${knopf('weiter', 'Weiter')}`;

function fertigseite(t) {
  const n = themen.find(x => !S.fertig[x.id]);
  return `<div class="buehne nacht schluss k-${t.kapitel}"><div class="mitte">${laterne(t, true)}${titel('Die Laterne leuchtet')}<p>Du hast „${esc(t.name)}“ gelernt. Morgen liegen die Karten dazu zum Wiederholen bereit.</p></div>
  <div class="fuss">${n ? `<a class="knopf licht" href="#thema-${n.id}">Weiter: ${esc(n.name)}</a>` : `<a class="knopf licht" href="#probe">Probearbeit schreiben</a>`}<a class="knopf umriss" href="#start">Zu allen Laternen</a></div></div>`;
}
function abschliessen() {
  const t = thema(S.lektion.id);
  S.fertig[t.id] = true;
  kartenVon(t).forEach(id => { if (!S.karten[id]) S.karten[id] = { b: 1, d: heute() + 1 }; });
  S.lektion = null; sichern();
  document.body.classList.add('fokus');
  app.innerHTML = fertigseite(t);
  window.scrollTo(0, 0); $('[data-fokus]', app).focus({ preventScroll: true });
}

/* ---------- Karteikarten ---------- */
const TAGE = [0, 1, 2, 4, 7, 14];
const kartenVon = t => [...t.punkte.map(p => p.id), ...(t.einzeln ? [] : ['liste-' + t.id])];
const alleKarten = themen.flatMap(kartenVon);
const faellig = () => alleKarten.filter(id => S.karten[id] && S.karten[id].d <= heute());
function kartenseite() {
  if (!K) {
    const f = faellig().length, hat = Object.keys(S.karten).length;
    const naechste = hat ? Math.min(...Object.values(S.karten).map(k => k.d)) - heute() : 0;
    return `<div class="innen inhalt seite">${titel('Karteikarten')}
    <p class="gross">${f ? `${mz(f, 'Karte ist', 'Karten sind')} heute dran.` : hat ? `Für heute bist du durch. Die nächsten Karten kommen ${naechste === 1 ? 'morgen' : `in ${naechste} Tagen`}.` : 'Nach jeder Lektion landen ihre Karten hier. Du kannst auch sofort üben.'}</p>
    ${f ? knopf('runde-faellig', 'Fällige Karten üben') : ''}
    <h2>Frei üben</h2><ul class="liste zwei">${themen.map(t => `<li class="k-${t.kapitel}"><button type="button" data-a="runde" data-id="${t.id}">${laterne(t, S.fertig[t.id])}<span><strong>${esc(t.name)}</strong>${kartenVon(t).length} Karten</span>${icon('arrow-right-s-line')}</button></li>`).join('')}</ul>
    ${knopf('runde-alle', 'Alle Themen gemischt', 'leise')}
    <p class="klein">Was du weißt, kommt in immer größeren Abständen wieder: nach 1, 2, 4, 7 und 14 Tagen. Was du nicht weißt, kommt sofort noch einmal.</p></div>`;
  }
  if (!K.rest.length) {
    return `<div class="buehne nacht schluss"><div class="mitte">${titel('Runde geschafft')}<p>${K.sofort} von ${mz(K.gesamt, 'Karte', 'Karten')} auf Anhieb gewusst.</p></div><div class="fuss"><button type="button" class="knopf licht" data-a="runde-zu">Fertig</button></div></div>`;
  }
  const id = K.rest[0], liste = id.startsWith('liste-');
  const { t, p } = liste ? { t: thema(id.slice(6)), p: null } : punkt(id);
  let vorn, hinten;
  if (liste) {
    vorn = titel(esc(t.frage));
    hinten = `<ol class="loesung">${t.punkte.map(p => `<li><strong>${esc(p.kw)}</strong>${esc(gross(p.kurz))}</li>`).join('')}</ol>`;
  } else {
    vorn = t.einzeln ? titel(esc(p.frage)) : `<div class="merkbild">${t.teddy ? teddy(p.id) : `<span class="bild riesig">${icon(p.icon + '-fill')}</span>`}<p>${esc(p.bild)}</p></div>${titel('Welcher Punkt ist das? Erklär ihn kurz.')}`;
    hinten = `<div class="blatt"><h2>${esc(p.kw)}</h2><p>${esc(t.einzeln ? p.voll : p.einfach)}</p>${t.einzeln ? '' : `<p class="klein">${esc(p.voll)}</p>`}</div>`;
  }
  return buehne('k-' + t.kapitel, 1 - K.rest.length / Math.max(K.rest.length, K.gesamt), `<p class="klein">${esc(t.name)}</p>${vorn}${K.auf ? hinten : ''}`,
    K.auf ? knopf('karte-nein', 'Noch nicht', 'leise') + knopf('karte-ja', 'Gewusst') : knopf('karte-auf', 'Antwort zeigen'), 'karten');
}
function rundeStart(ids) {
  K = { rest: mische(ids), gesamt: ids.length, falsch: [], sofort: 0, auf: false };
  rendern(true);
}
function bewerte(gewusst) {
  const id = K.rest.shift(), k = S.karten[id];
  if (gewusst) {
    if (!K.falsch.includes(id)) K.sofort++;
    if (!k || k.d <= heute()) { const b = Math.min((k ? k.b : 0) + 1, TAGE.length - 1); S.karten[id] = { b, d: heute() + TAGE[b] }; }
  } else {
    if (!K.falsch.includes(id)) K.falsch.push(id);
    S.karten[id] = { b: 0, d: heute() };
    K.rest.splice(Math.min(3, K.rest.length), 0, id);
  }
  K.auf = false; sichern(); rendern(true);
}

/* ---------- Probearbeit ---------- */
const fragen = themen.filter(t => !t.einzeln);
function probeseite() {
  const x = S.probe;
  if (!x) {
    const e = S.ergebnis;
    return `<div class="innen inhalt seite">${titel('Probearbeit')}<p class="gross">Schreib wie in der Klassenarbeit: offene Fragen, keine Auswahl, keine Hilfe. Danach vergleichst du deine Antworten mit der Lösung.</p>
    ${e ? `<div class="ergebnis"><strong>${e.p} von ${e.g} Punkten</strong><span>Deine letzte Probearbeit</span></div>` : ''}
    <div class="reihe">${knopf('probe-ganz', `Ganze Probe, ${fragen.length} Fragen`)}${knopf('probe-kurz', 'Kurze Probe, 3 Fragen', 'leise')}</div></div>`;
  }
  const n = x.q.length, t = thema(x.q[x.i]);
  if (x.phase === 'schreiben') {
    return buehne('k-' + t.kapitel, x.i / n, `<p class="klein">Frage ${x.i + 1} von ${n}</p>${titel(esc(t.frage))}<label class="nurvor" for="text">Deine Antwort</label><textarea id="text" rows="9" placeholder="Stichworte oder ganze Sätze">${esc(x.a[t.id] || '')}</textarea>`,
      (x.i ? `<button type="button" class="knopf leise schmal" data-a="probe-zurueck" aria-label="Zurück">${icon('arrow-left-line')}</button>` : '') + knopf('probe-weiter', x.i === n - 1 ? 'Abgeben und vergleichen' : 'Nächste Frage'), 'probe');
  }
  if (x.phase === 'pruefen') {
    return buehne('k-' + t.kapitel, x.i / n, `<p class="klein">Vergleich ${x.i + 1} von ${n}</p>${titel(esc(t.frage))}
    <div class="blatt"><h2>Deine Antwort</h2><p class="eigene">${x.a[t.id] && x.a[t.id].trim() ? esc(x.a[t.id]) : 'Keine Antwort'}</p></div>
    <fieldset class="haken"><legend>Was davon hast du genannt?</legend><p class="klein">Erkannte Stichworte sind schon angehakt. Prüf selbst nach und ändere, was nicht stimmt.</p>${t.punkte.map(p => `<label><input type="checkbox" data-haken="${p.id}" ${x.h[p.id] ? 'checked' : ''}><span><strong>${esc(p.kw)}</strong>${esc(p.einfach)}</span></label>`).join('')}</fieldset>
    ${t.weitere ? '<p class="klein">Hast du eines der vier anderen Ziele vom Blatt genannt? Dann zählt es genauso. Hak dafür einen fehlenden Punkt ab.</p>' : ''}`,
      (x.i ? `<button type="button" class="knopf leise schmal" data-a="probe-zurueck" aria-label="Zurück">${icon('arrow-left-line')}</button>` : '') + knopf('probe-weiter', x.i === n - 1 ? 'Ergebnis zeigen' : 'Weiter'), 'probe');
  }
  const zeilen = x.q.map(id => { const t = thema(id); return { t, p: t.punkte.filter(p => x.h[p.id]).length, g: t.punkte.length }; });
  const p = zeilen.reduce((s, z) => s + z.p, 0), g = zeilen.reduce((s, z) => s + z.g, 0), offen = zeilen.filter(z => z.p < z.g).sort((a, b) => a.p / a.g - b.p / b.g);
  return buehne('', 1, `${titel(`${p} von ${g} Punkten`)}<p class="gross">${offen.length ? `Übe als Nächstes „${esc(offen[0].t.name)}“. Da fehlt noch am meisten.` : 'Alle Punkte genannt. Du bist bereit für die Klassenarbeit.'}</p>
  <ul class="werte">${zeilen.map(z => `<li class="k-${z.t.kapitel}"><span>${esc(z.t.name)}</span><b>${z.p} von ${z.g}</b><div class="balken"><i style="width:${z.p / z.g * 100}%"></i></div></li>`).join('')}</ul>`,
    (offen.length ? knopf('probe-ueben', 'Fehlende Punkte üben', 'leise') : '') + knopf('probe-ende', 'Fertig'), 'probe');
}
function probeStart(q) {
  S.probe = { q: q.map(t => t.id), a: {}, h: {}, i: 0, phase: 'schreiben' }; sichern(); rendern(true);
}
function probeWeiter() {
  const x = S.probe;
  if (x.i < x.q.length - 1) x.i++;
  else if (x.phase === 'schreiben') {
    x.phase = 'pruefen'; x.i = 0;
    x.q.forEach(id => erkenne(thema(id), x.a[id] || '').forEach(p => { x.h[p] = true; }));
  } else {
    x.phase = 'fertig';
    const ps = x.q.flatMap(id => thema(id).punkte);
    S.ergebnis = { p: ps.filter(p => x.h[p.id]).length, g: ps.length };
  }
  sichern(); rendern(true);
}

/* ---------- Spickzettel ---------- */
function spickzettel() {
  return `<div class="innen inhalt seite spick">${titel('Spickzettel')}<p class="gross">Der ganze Stoff auf einen Blick. Verdeck die Stichworte und frag dich selbst ab.</p>
  <button type="button" class="knopf leise" data-a="verdecken" aria-pressed="${verdeckt}">${icon(verdeckt ? 'eye-line' : 'eye-off-line')}${verdeckt ? 'Stichworte zeigen' : 'Stichworte verdecken'}</button>
  ${themen.map(t => `<section class="k-${t.kapitel}"><h2>${esc(t.name)}</h2><p class="klein">Merkhilfe: ${esc(t.merk.titel)}</p><ol>${t.punkte.map(p => `<li><h3>${verdeckt ? `<button type="button" class="zu" data-a="zeig" data-id="${p.id}">Antippen zum Zeigen</button>` : esc(p.kw)}</h3><p>${esc(p.einfach)}</p><p class="klein">Merkbild: ${esc(p.bild)}</p><details><summary>Wortlaut vom Blatt</summary><p>${esc(p.voll)}</p></details></li>`).join('')}</ol>
  ${t.weitere ? `<details class="mehr"><summary>Die vier anderen Ziele vom Blatt</summary><p>Für die Klassenarbeit brauchst du nur sechs. Diese vier kannst du weglassen.</p><ul>${t.weitere.map(w => `<li>Nummer ${w.nr}: ${esc(w.text)}</li>`).join('')}</ul></details>` : ''}</section>`).join('')}</div>`;
}

/* ---------- Aktionen ---------- */
const fokusFuss = () => { const b = $('.fuss .knopf:last-child', app); if (b) b.focus({ preventScroll: true }); };
const aktionen = {
  inhalt: () => app.focus(),
  weiter: () => weiter(), zurueck: () => weiter(-1),
  wahl(b) {
    if (L.wahl) return;
    const s = S.lektion.schritte[S.lektion.i], q = punkt(s.p).p, r = s.typ === 'luecke' ? q.luecke[1] : q.id;
    L.wahl = b.dataset.id;
    if (L.wahl !== r) { nochmal(s); }
    rendern(); fokusFuss();
  },
  paar(b) {
    const { seite, id } = b.dataset, s = S.lektion.schritte[S.lektion.i];
    L[seite] = L[seite] === id ? null : id; L.text = '';
    let falsch = null;
    if (L.l && L.r) {
      if (L.l === L.r) { L.weg.push(L.l); L.text = L.weg.length === s.links.length ? 'Alles richtig zugeordnet.' : 'Passt.'; }
      else { falsch = [L.l, L.r]; L.text = 'Das passt nicht zusammen. Versuch es noch einmal.'; }
      L.l = L.r = null;
    }
    rendern();
    if (falsch) ['l', 'r'].forEach((x, i) => $(`[data-seite="${x}"][data-id="${falsch[i]}"]`, app).classList.add('wackelt'));
    if (L.weg.length === s.links.length) fokusFuss();
    else { const z = $(`[data-seite="${seite}"][data-id="${id}"]:not(:disabled)`, app) || $('.paar:not(:disabled)', app); if (z) z.focus({ preventScroll: true }); }
  },
  pruefen: () => pruefen(),
  tipp(b) {
    const s = S.lektion.schritte[S.lektion.i], id = b.dataset.id;
    L.tipp = L.tipp || []; L.text = '';
    if (L.tipp.includes(id)) { s.hilfe.push(id); sichern(); } else L.tipp.push(id);
    const wert = $('#frei', app)?.value || '';
    rendern();
    if ($('#frei', app)) $('#frei', app).value = wert;
    const z = $(`[data-a="tipp"][data-id="${id}"]`, app); if (z) z.focus({ preventScroll: true }); else if (!$('#frei', app)) fokusFuss();
  },
  'frei-neu'() { const s = S.lektion.schritte[S.lektion.i]; s.da = []; s.hilfe = []; L = {}; sichern(); rendern(true); },
  abschluss: abschliessen,
  aufdecken() { L.auf = true; rendern(); fokusFuss(); },
  'selbst-ja'() { if (S.lektion.i === S.lektion.schritte.length - 1) abschliessen(); else weiter(); },
  'selbst-nein'() { nochmal(S.lektion.schritte[S.lektion.i]); weiter(); },
  'runde-faellig': () => rundeStart(faellig()),
  runde: b => rundeStart(kartenVon(thema(b.dataset.id))),
  'runde-alle': () => rundeStart(alleKarten),
  'runde-zu'(b, e) { e.preventDefault(); if (ansicht === 'probe') {
      // Noch nichts geschrieben: Probe verwerfen, damit man neu wählen kann
      if (S.probe.phase === 'fertig' || (S.probe.phase === 'schreiben' && !Object.values(S.probe.a).some(x => x.trim()))) { S.probe = null; sichern(); rendern(true); } else geh('start');
    } else { K = null; rendern(true); } },
  'karte-auf'() { K.auf = true; rendern(); fokusFuss(); },
  'karte-ja': () => bewerte(true), 'karte-nein': () => bewerte(false),
  'probe-ganz': () => probeStart(fragen), 'probe-kurz': () => probeStart(mische(fragen).slice(0, 3)),
  'probe-weiter': probeWeiter,
  'probe-zurueck'() { S.probe.i--; sichern(); rendern(true); },
  'probe-ende'() { S.probe = null; sichern(); rendern(true); },
  'probe-ueben'() {
    const ids = S.probe.q.flatMap(id => thema(id).punkte).filter(p => !S.probe.h[p.id]).map(p => p.id);
    S.probe = null; sichern();
    K = { rest: mische(ids), gesamt: ids.length, falsch: [], sofort: 0, auf: false };
    geh('karten');
  },
  verdecken() { verdeckt = !verdeckt; const y = window.scrollY; rendern(); window.scrollTo(0, y); $('[data-a="verdecken"]', app).focus({ preventScroll: true }); },
  zeig(b) { const h = b.parentElement; h.textContent = punkt(b.dataset.id).p.kw; h.tabIndex = -1; h.focus({ preventScroll: true }); },
  'dialog-auf': () => dialog.showModal(), 'dialog-zu': () => dialog.close(),
  loeschen() { S = leer(); K = null; sichern(); dialog.close(); rendern(true); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b && aktionen[b.dataset.a]) { if (b.matches('.sprung')) e.preventDefault(); aktionen[b.dataset.a](b, e); return; }
  const a = e.target.closest('a[href^="#"]');
  if (a) { e.preventDefault(); geh(a.getAttribute('href').slice(1)); }
});
/* Ohne <form>: In streng abgeschotteten Rahmen kommt das submit-Ereignis nicht an. */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'frei' && !e.isComposing) { e.preventDefault(); pruefen(); }
});
function pruefen() {
  const s = S.lektion.schritte[S.lektion.i], t = thema(S.lektion.id), feld = $('#frei', app), wert = feld.value;
  if (!wert.trim()) { feld.focus(); return; }
  const alle = erkenne(t, wert), neu = alle.filter(id => !s.da.includes(id) && !s.hilfe.includes(id));
  s.da.push(...neu);
  L.text = neu.length ? `Richtig: ${neu.map(id => esc(punkt(id).p.kw)).join(', ')}.`
    : alle.length ? 'Das steht schon auf der Tafel.' : `„${esc(wert.trim())}“ passt noch nicht. Versuch ein anderes Stichwort oder schau dir ein Merkbild an.`;
  sichern(); rendern();
  if ($('#frei', app)) $('#frei', app).focus({ preventScroll: true }); else fokusFuss();
}
document.addEventListener('input', e => {
  if (e.target.id === 'text' && S.probe) { S.probe.a[S.probe.q[S.probe.i]] = e.target.value; sichern(); }
});
document.addEventListener('change', e => {
  const id = e.target.dataset && e.target.dataset.haken;
  if (id && S.probe) { S.probe.h[id] = e.target.checked; sichern(); }
});
window.addEventListener('hashchange', () => zeige(location.hash.slice(1)));
zeige(location.hash.slice(1));
})();
