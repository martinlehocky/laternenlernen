(() => {
'use strict';
const { kapitel, themen } = window.INHALT;
const { icon, laterne, haus, mond, teddy, teddykopf, szene } = window.BILDER;
const app = document.getElementById('app'), nav = document.getElementById('nav'), dialog = document.getElementById('dialog');
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];

/* ---------- Hilfen ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gross = s => s[0].toUpperCase() + s.slice(1);
const mische = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const heute = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
const thema = id => themen.find(t => t.id === id);
const punkt = id => { for (const t of themen) { const p = t.punkte.find(p => p.id === id); if (p) return { t, p }; } return null; };
const weich = s => esc(s).replace('Schattenseiten', 'Schatten&shy;seiten').replace('Bildungsziele', 'Bildungs&shy;ziele'); // Trennstellen für schmale Handys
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
const leer = () => ({ fertig: {}, karten: {}, wissen: {}, lektion: null, offen: {}, training: null, probe: null, ergebnis: null });
const TAGE = [0, 1, 2, 4, 7, 14];
let speicherOk = true;
let gespeichert = null; // zuletzt gelesener oder geschriebener Stand, zum Vergleichen mit anderen Tabs
function laden() {
  let d = null;
  try { gespeichert = localStorage.getItem(KEY); d = JSON.parse(gespeichert); } catch { /* nicht lesbar: von vorn */ }
  if (!d || typeof d !== 'object') return leer();
  const neu = { ...leer(), ...d };
  for (const k of ['fertig', 'karten', 'wissen', 'offen']) if (!neu[k] || typeof neu[k] !== 'object') neu[k] = {};
  // Fortschritt aus der ersten Version übernehmen
  if (!d.wissen) for (const { id } of themen.flatMap(t => t.punkte)) {
    const k = neu.karten[id];
    if (k) neu.wissen[id] = { s: k.b >= 2 ? 3 : k.b === 1 ? 2 : 1, t: 0 };
  }
  // Lange Lektionen der ersten Version, die noch nicht begonnen waren, neu und kürzer bauen
  if (!d.wissen && neu.lektion && !neu.lektion.i) neu.lektion = null;
  return neu;
}
function sichern() {
  try { const roh = JSON.stringify(S); localStorage.setItem(KEY, roh); gespeichert = roh; speicherOk = true; } catch { speicherOk = false; }
}
let S = laden();
sichern();

/* ---------- Wissensstand ----------
   Stärke je Punkt: 0 bis 2 = noch üben, 3 = sitzt, ohne Eintrag = neu.
   Wiedererkennen reicht nur bis 2. „Sitzt“ gibt es erst, wenn der Punkt frei gewusst wurde. */
const stufe = id => !S.wissen[id] ? 'neu' : S.wissen[id].s >= 3 ? 'sitzt' : 'ueben';
const staerke = id => S.wissen[id] ? S.wissen[id].s : 0;
const STUFEN = { sitzt: 'Sitzt', ueben: 'Noch üben', neu: 'Neu' };
const allePunkte = themen.flatMap(t => t.punkte.map(p => p.id));
const zaehle = (ids, was) => ids.filter(id => stufe(id) === was).length;
function lerne(id, richtig, frei) {
  const k = S.karten[id];
  if (!id.startsWith('liste-')) {
    const alt = S.wissen[id] ? S.wissen[id].s : 0;
    const neu = !richtig ? Math.max(0, alt - 2) : frei ? 3 : Math.max(alt, Math.min(2, alt + 1));
    S.wissen[id] = { s: neu, t: Date.now() };
  }
  if (!richtig) S.karten[id] = { b: 0, d: heute() };
  else if (frei && (!k || k.d <= heute())) { const b = Math.min((k ? k.b : 0) + 1, TAGE.length - 1); S.karten[id] = { b, d: heute() + TAGE[b] }; }
  sichern();
}
/* Schwächste Punkte zuerst, danach Punkte, die zum Auffrischen fällig sind */
function dran() {
  const schwach = allePunkte.filter(id => stufe(id) === 'ueben').sort((a, b) => S.wissen[a].s - S.wissen[b].s || S.wissen[a].t - S.wissen[b].t);
  const frisch = allePunkte.filter(id => stufe(id) === 'sitzt' && S.karten[id] && S.karten[id].d <= heute()).sort((a, b) => S.karten[a].d - S.karten[b].d);
  return [...schwach, ...frisch];
}
const perlen = t => `<span class="perlen" aria-hidden="true">${t.punkte.map(p => `<i class="${stufe(p.id)}"></i>`).join('')}</span>`;
const standText = t => { const ids = t.punkte.map(p => p.id), n = zaehle(ids, 'sitzt'); return zaehle(ids, 'neu') === ids.length ? `${ids.length} ${t.einzeln ? 'Sätze' : 'Punkte'}` : `${n} von ${ids.length} ${n === 1 ? 'sitzt' : 'sitzen'}`; };
const gesamtbalken = () => {
  const n = allePunkte.length, a = zaehle(allePunkte, 'sitzt'), b = zaehle(allePunkte, 'ueben');
  return `<div class="stand"><div class="gesamt" aria-hidden="true"><i class="sitzt" style="width:${a / n * 100}%"></i><i class="ueben" style="width:${b / n * 100}%"></i></div>
  <ul><li><i class="sitzt"></i><b>${a}</b> ${a === 1 ? 'sitzt' : 'sitzen'}</li><li><i class="ueben"></i><b>${b}</b> noch üben</li><li><i class="neu"></i><b>${n - a - b}</b> neu</li></ul></div>`;
};

/* ---------- Bewegung ----------
   Nur als Antwort auf etwas, das gerade passiert ist. Bei „Bewegung reduzieren“ bleibt alles still. */
const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
function bewege(el, bilder, dauer = 400) {
  if (el && el.animate && !ruhig.matches) el.animate(bilder, { duration: dauer, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
const FUNKENFARBEN = ['#ffc93c', '#f39a32', '#e8536f', '#2ba2b3', '#a45fb5'];
function funken(el, n = 14, weite = 90) {
  if (!el || !el.animate || ruhig.matches) return;
  const r = el.getBoundingClientRect(), feld = document.createElement('div');
  feld.className = 'funken'; feld.setAttribute('aria-hidden', 'true');
  document.body.append(feld);
  for (let i = 0; i < n; i++) {
    const f = document.createElement('i'), w = Math.PI * 2 * (i + Math.random() * .6) / n, d = weite * (.55 + Math.random() * .6);
    const x = r.left + r.width / 2, y = r.top + r.height / 2, g = 7 + Math.random() * 9;
    f.style.cssText = `left:${x}px;top:${y}px;width:${g}px;height:${g}px;background:${FUNKENFARBEN[i % 5]}`;
    feld.append(f);
    f.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
      { transform: `translate(${Math.cos(w) * d}px,${Math.sin(w) * d}px) scale(1) rotate(160deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${Math.cos(w) * d * 1.15}px,${Math.sin(w) * d * 1.15 + 46}px) scale(.2) rotate(300deg)`, opacity: 0 }],
    { duration: 750 + Math.random() * 350, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => feld.remove(), 1200);
}
/* Neues ins Bild holen, falls es unter der Fußleiste läge (Abstand: scroll-margin im CSS) */
const zeigHer = el => el && el.scrollIntoView({ block: 'nearest', behavior: ruhig.matches ? 'auto' : 'smooth' });
let balkenAlt = 0, serie = 0, fensterAlt = null;
const merkbild = (t, p) => `<div class="merkbild ${t.teddy ? 'mit-teddy' : ''}">${t.teddy ? teddy(p.id) : szene(t, t.punkte.indexOf(p))}<p>${esc(p.bild)}</p></div>`;
function dorf() {
  const jetzt = new Set(allePunkte.filter(id => stufe(id) === 'sitzt'));
  const neu = fensterAlt && new Set([...jetzt].filter(id => !fensterAlt.has(id)));
  fensterAlt = jetzt;
  return `<div class="dorf" aria-hidden="true">${themen.map((t, i) => haus(t, i, stufe, neu)).join('')}</div>`;
}

/* ---------- Navigation ---------- */
const menue = [['start', 'home-5', 'Lernen'], ['ueben', 'focus-3', 'Üben'], ['probe', 'quill-pen', 'Probe'], ['spickzettel', 'book-open', 'Spickzettel']];
let ansicht = 'start';
let verdeckt = false;  // Spickzettel: Stichworte verdeckt
let nurOffen = false;  // Spickzettel: nur Punkte, die noch nicht sitzen

function geh(ziel) {
  if (location.hash.slice(1) !== ziel) location.hash = ziel;
  zeige(ziel); // sofort, damit keine Taste der alten Ansicht mehr reagieren kann
}
let gezeigt = null;
function zeige(ziel) {
  gezeigt = ziel;
  if (dialog.open) dialog.close();
  const roh = ziel === 'karten' ? 'ueben' : ziel || 'start';
  const id = roh.startsWith('thema-') ? roh.slice(6) : null;
  ansicht = id && thema(id) ? roh : roh === 'runde' ? (S.training ? 'runde' : 'ueben') : menue.some(m => m[0] === roh) ? roh : 'start';
  L = {};
  if (ansicht.startsWith('thema-')) lektionOeffnen(ansicht.slice(6));
  rendern(true);
}
const ansichten = { start: startseite, ueben: uebenseite, runde: lektion, probe: probeseite, spickzettel };
function rendern(neu) {
  const lernt = ansicht.startsWith('thema-');
  const fokus = lernt || ansicht === 'runde' || (ansicht === 'probe' && S.probe);
  document.body.classList.toggle('fokus', !!fokus);
  app.innerHTML = (lernt ? lektion : ansichten[ansicht])();
  const n = dran().length;
  nav.innerHTML = menue.map(([id, ic, name]) => `<a href="#${id}" ${id === ansicht ? 'aria-current="page"' : ''}>${icon(ic + (id === ansicht ? '-fill' : '-line'))}<span>${name}</span>${id === 'ueben' && n ? `<b aria-label="${mz(n, 'Punkt', 'Punkte')} zu üben">${n}</b>` : ''}</a>`).join('');
  const b = $('.oben .balken i', app);
  if (b) {
    const breite = parseFloat(b.style.width);
    if (neu && breite >= balkenAlt) bewege(b, [{ width: balkenAlt + '%' }, { width: breite + '%' }], 500);
    balkenAlt = breite;
  } else balkenAlt = 0;
  app.classList.toggle('auftritt', !!neu);
  if (neu) { window.scrollTo(0, 0); ($('[data-fokus]', app) || app).focus({ preventScroll: true }); }
}

/* ---------- Startseite ---------- */
const stand = t => S.fertig[t.id] ? 'an' : (S.lektion && S.lektion.id === t.id && S.lektion.i) || (S.offen[t.id] && S.offen[t.id].i) ? 'halb' : 'aus';
function naechstes() {
  return (S.lektion && S.lektion.i && thema(S.lektion.id)) || themen.find(t => !S.fertig[t.id]) || null;
}
function startseite() {
  const n = themen.filter(t => S.fertig[t.id]).length, w = naechstes(), f = dran().length, sitzt = zaehle(allePunkte, 'sitzt');
  const schnur = teil => `<div class="schnur"><svg class="seil" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 62 100 2"/></svg>${teil.map(t =>
    `<a class="haengt k-${t.kapitel}" href="#thema-${t.id}" aria-label="${esc(t.name)}${S.fertig[t.id] ? ', leuchtet' : ''}"><div class="pendelt">${laterne(t, S.fertig[t.id])}</div><span>${weich(t.name)}</span></a>`).join('')}</div>`;
  const text = n === 0 && !sitzt ? 'Jedes Thema ist eine Laterne, jeder Punkt ein Fenster im Dorf. Was du lernst, leuchtet.'
    : `${n === themen.length ? 'Alle Laternen leuchten.' : `${n} von ${themen.length} Laternen ${n === 1 ? 'leuchtet' : 'leuchten'}.`} ${sitzt === allePunkte.length ? 'Das ganze Dorf ist hell: Alle Punkte sitzen.' : `${sitzt} von ${allePunkte.length} Punkten ${sitzt === 1 ? 'sitzt' : 'sitzen'}.`}`;
  const haupt = w
    ? `<a class="knopf licht" href="#thema-${w.id}">${stand(w) === 'halb' ? 'Weiterlernen' : n ? 'Nächstes Thema' : 'Anfangen'}: ${esc(w.name)}</a>`
    : f ? `<button type="button" class="knopf licht" data-a="runde-schwach">Schwache Punkte üben</button>`
    : `<a class="knopf licht" href="#probe">Probearbeit schreiben</a>`;
  return `<header class="nacht himmel">${mond}<i class="st"></i><i class="st"></i><i class="st"></i><i class="st"></i><div class="innen"><div class="kopf"><h1 data-fokus tabindex="-1">Feste, Rituale, Bildungsziele</h1><p>${text}</p></div>
  <div class="schnuere">${schnur(themen.slice(0, 4))}${schnur(themen.slice(4))}</div>${haupt}</div>${dorf()}</header>
  <div class="innen inhalt">
  ${speicherOk ? '' : '<p class="warnung" role="alert">Dieser Browser speichert deinen Fortschritt gerade nicht. Öffne die Seite in einem normalen Fenster, nicht im privaten Modus.</p>'}
  ${f && w ? `<button type="button" class="hinweis" data-a="runde-schwach">${icon('focus-3-fill')}<span><strong>${mz(f, 'Punkt', 'Punkte')} noch üben</strong>Kurze Runde nur mit dem, was noch nicht sitzt.</span>${icon('arrow-right-s-line')}</button>` : ''}
  <div class="kapitelgitter">${kapitel.map(k => `<section class="k-${k.id}"><h2>${esc(k.name)}</h2><p class="klein">${esc(k.seite)}</p><ul class="liste">${themen.filter(t => t.kapitel === k.id).map(t => {
    const s = stand(t);
    return `<li><a href="#thema-${t.id}">${laterne(t, s === 'an')}<span><strong>${weich(t.name)}</strong>${standText(t)}${s === 'halb' ? ', angefangen' : ''}</span>${perlen(t)}${icon('arrow-right-s-line')}</a></li>`;
  }).join('')}</ul></section>`).join('')}</div>
  <section class="plan"><h2>So lernst du am besten</h2>
  <p>Geh die Laternen der Reihe nach durch. Was du schon kannst, überspringst du mit „Direkt abfragen“. Danach übst du in kurzen Runden nur noch das, was nicht sitzt. Zum Schluss schreibst du die Probearbeit, ohne nachzuschauen.</p><p class="klein">Jedes Haus im Dorf ist ein Thema, jedes Fenster ein Punkt. Es leuchtet, sobald der Punkt sitzt.</p>
  ${n || S.lektion || Object.keys(S.wissen).length || S.ergebnis || S.probe ? `<button type="button" class="textknopf" data-a="dialog-auf">${icon('delete-bin-line')}Fortschritt löschen</button>` : ''}</section></div>`;
}

/* ---------- Lektion ---------- */
function auswahl(t, p) {
  return mische([p.id, ...mische(t.punkte.filter(x => x !== p)).slice(0, 3).map(x => x.id)]);
}
const bauMc = (t, p, art) => ({ typ: 'mc', art, p: p.id, opt: auswahl(t, p) });
const bauLuecke = p => ({ typ: 'luecke', p: p.id, opt: mische(p.luecke.slice(1)) });
/* Kurz gehalten: ansehen, zuordnen, zwei oder drei Fragen, dann frei aufsagen */
function baueSchritte(t) {
  const s = [{ typ: 'merk' }, ...t.punkte.map(p => ({ typ: 'karte', p: p.id }))];
  const halb = t.punkte.length > 4 ? [t.punkte.slice(0, 3), t.punkte.slice(3)] : [t.punkte];
  halb.forEach(g => s.push({ typ: 'paare', links: mische(g.map(p => p.id)), rechts: mische(g.map(p => p.id)) }));
  if (t.einzeln) return [...s, ...mische(t.punkte).map(p => ({ typ: 'selbst', p: p.id }))];
  const m = mische(t.punkte).slice(0, Math.ceil(t.punkte.length / 2));
  s.push(...m.map((p, i) => i % 2 ? bauLuecke(p) : bauMc(t, p, 'bsp')));
  return [...s, { typ: 'frei', da: [], hilfe: [], tipp: [] }];
}
const lauf = () => ansicht === 'runde' ? S.training : S.lektion;
const schritt = () => { const l = lauf(); return l.schritte[l.i]; };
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
  const l = lauf();
  if (delta > 0) {
    schritt().gesehen = true;
    if (ansicht !== 'runde' && l.i === l.schritte.length - 1) { abschliessen(); return; }
  }
  gehZu(Math.max(0, l.i + delta));
}
function gehZu(i) {
  const l = lauf(), s = l.schritte[l.i];
  if (s && i < l.i && s.typ === 'frei') s.gespickt = true; // Nachgeschaut: zählt nicht mehr als frei gewusst
  l.i = i; L = {}; sichern(); rendern(true);
}
/* Falsch beantwortet: Die Aufgabe kommt genau einmal wieder. */
function nochmal(s) {
  if (s.wdh) return;
  const l = lauf(), a = l.schritte, neu = { ...s, wdh: true };
  delete neu.wahl; delete neu.note; delete neu.gesehen;
  if (neu.opt) neu.opt = mische(neu.opt);
  const ende = ansicht === 'runde' ? Math.min(l.i + 4, a.length)
    : s.typ === 'selbst' ? a.length : a.findIndex(x => x.typ === 'frei' || x.typ === 'selbst');
  a.splice(ende < 0 ? a.length : ende, 0, neu);
}
const balken = (teil, name) => `<div class="balken" role="progressbar" aria-label="${name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(teil * 100)}"><i style="width:${teil * 100}%"></i></div>`;
const buehne = (klasse, teil, inhalt, fuss, zu = 'start', zurueck = '', teileKnopf = false) => `<div class="buehne ${klasse}"><div class="oben">${zurueck ? `<button type="button" class="rund" data-a="${zurueck}" aria-label="Zurück">${icon('arrow-left-line')}</button>` : ''}${balken(teil, 'Fortschritt')}${teileKnopf ? `<button type="button" class="rund" data-a="teile" aria-label="Teile der Lektion" aria-haspopup="dialog">${icon('list-check-2')}</button>` : ''}<a class="rund" href="#${zu}" ${zu === 'probe' ? 'data-a="probe-zu"' : ''} aria-label="Schließen">${icon('close-line')}</a></div><div class="mitte">${inhalt}</div><div class="fuss">${fuss}</div></div>`;
const knopf = (a, text, kl = '') => `<button type="button" class="knopf ${kl}" data-a="${a}">${text}</button>`;
const titel = t => `<h1 data-fokus tabindex="-1">${t}</h1>`;
const merkliste = (t) => `<ol class="merk ${t.merk.weg ? 'weg' : ''}">${t.punkte.map((p, i) => `<li><span class="bild">${t.teddy ? i + 1 : icon(p.icon + '-fill')}</span><span><em>${esc(p.bild)}</em><strong>${esc(p.kw)}</strong></span></li>`).join('')}</ol>`;

function lektion() {
  const l = lauf(), s = l.schritte[l.i], runde = ansicht === 'runde';
  if (!s) return runde ? rundeFertig() : fertigseite(thema(l.id));
  const liste = !!s.p && s.p.startsWith('liste-');
  const t = liste ? thema(s.p.slice(6)) : runde ? punkt(s.p).t : thema(l.id), kl = 'k-' + t.kapitel;
  const q = s.p && !liste ? punkt(s.p).p : null, teil = l.i / l.schritte.length;
  // Schon beantwortet (nach „Zurück“ oder Neuladen): Antwort wieder zeigen, nicht neu abfragen
  if (s.wahl) L.wahl = s.wahl;
  if ('note' in s) L.auf = true;
  let inhalt, fuss = '';
  if (s.typ === 'merk') {
    inhalt = `${titel(esc(t.merk.titel))}<p class="gross">${esc(t.merk.text)}</p>${t.teddy ? '' : `<div class="merkbild">${szene(t, null)}</div>`}<div class="${t.teddy ? 'mitteddy' : ''}">${t.teddy ? teddy() : ''}${merkliste(t)}</div><p class="klein">Die Merkbilder sind eine Lernhilfe. In der Klassenarbeit schreibst du nur die Stichworte und Erklärungen.</p>`;
    fuss = knopf('direkt', 'Direkt abfragen', 'leise') + knopf('weiter', 'Punkte anschauen');
  } else if (s.typ === 'karte') {
    const nr = t.punkte.indexOf(q) + 1;
    inhalt = `${merkbild(t, q)}
    ${titel(esc(q.kw))}<p class="klein">${t.einzeln ? 'Satz' : 'Punkt'} ${nr} von ${t.punkte.length}${q.nr ? `, auf dem Blatt Nummer ${q.nr}` : ''}</p><p class="gross">${esc(q.einfach)}</p>
    <div class="blatt"><h2>So steht es auf dem Blatt</h2><p>${esc(q.voll)}</p></div>`;
    fuss = knopf('weiter', 'Weiter');
  } else if (s.typ === 'mc') {
    inhalt = s.art === 'bild'
      ? `${titel(t.einzeln ? 'Welcher Begriff gehört zu diesem Merkbild?' : 'Welcher Punkt gehört zu diesem Merkbild?')}${merkbild(t, q)}`
      : `${titel(t.einzeln ? 'Welcher Begriff passt?' : 'Welcher Punkt passt zu diesem Beispiel?')}<p class="beispiel">${esc(q.bsp)}</p>`;
    inhalt += optionen(s.opt.map(id => [id, punkt(id).p.kw]), q.id);
    inhalt += rueckmeldung(q.id, q.kw, q, s);
    fuss = L.wahl ? knopf('weiter', 'Weiter') : '';
  } else if (s.typ === 'luecke') {
    const [vor, nach] = q.luecke[0].split('___'), r = q.luecke[1];
    inhalt = `${titel('Welches Wort fehlt?')}<p class="beispiel">${esc(vor)}<span class="luecke ${L.wahl ? 'voll' : ''}">${L.wahl ? esc(r) : '<span class="nurvor">Lücke</span>'}</span>${esc(nach)}</p>${optionen(s.opt.map(o => [o, o]), r)}`;
    inhalt += rueckmeldung(r, r, q, s);
    fuss = L.wahl ? knopf('weiter', 'Weiter') : '';
  } else if (s.typ === 'paare') {
    L.weg = s.weg = s.weg || [];
    const sp = (seite, ids) => `<div>${ids.map(id => { const weg = L.weg.includes(id); return `<button type="button" class="option paar ${weg ? 'richtig' : ''}" data-a="paar" data-seite="${seite}" data-id="${id}" aria-pressed="${L[seite] === id}" ${weg ? 'disabled' : ''}>${esc(seite === 'l' ? punkt(id).p.kw : gross(punkt(id).p.kurz))}</button>`; }).join('')}</div>`;
    inhalt = `${titel('Was gehört zusammen?')}<p class="klein">Tipp links ein Stichwort an und dann rechts die passende Erklärung.</p><div class="paare">${sp('l', s.links)}${sp('r', s.rechts)}</div><p class="meldung" role="status">${L.text || ''}</p>`;
    fuss = L.weg.length === s.links.length ? knopf('weiter', 'Weiter') : '';
  } else if (s.typ === 'frei') {
    const voll = s.da.length + s.hilfe.length === t.punkte.length;
    inhalt = `${titel(esc(t.frage))}<p class="klein">${voll ? `${s.da.length} von ${t.punkte.length} ohne Aufdecken gewusst.` : s.gespickt ? 'Du hast nachgeschaut. Darum kommen diese Punkte beim Üben noch einmal dran.' : 'Tipp die Stichworte aus dem Kopf ein. Reihenfolge und kleine Tippfehler sind egal.'}</p>
    ${voll ? '' : `<div class="eingabe"><label class="nurvor" for="frei">Stichwort</label><input id="frei" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Stichwort"><button type="button" class="knopf" data-a="pruefen">Prüfen</button></div>`}
    <p class="meldung" role="status">${L.text || ''}</p>
    <ol class="tafel">${t.punkte.map(p => {
      const da = s.da.includes(p.id), auf = s.hilfe.includes(p.id), tipp = (s.tipp || []).includes(p.id);
      return da || auf ? `<li class="${da ? 'da' : 'auf'}" data-p="${p.id}">${icon(da ? 'check-line' : 'eye-line')}<span><strong>${esc(p.kw)}</strong>${esc(gross(p.kurz))}</span></li>`
        : `<li><button type="button" data-a="tipp" data-id="${p.id}">${icon('lightbulb-flash-line')}<span>${tipp ? `<strong>${esc(p.bild)}</strong>Noch einmal tippen zum Aufdecken` : 'Merkbild zeigen'}</span></button></li>`;
    }).join('')}</ol>`;
    fuss = voll ? (s.hilfe.length ? knopf('frei-neu', 'Noch einmal versuchen', 'leise') : '') + knopf('abschluss', 'Laterne anzünden') : '';
  } else {
    const bild = liste || t.einzeln ? '' : merkbild(t, q);
    const antwort = liste
      ? `<ol class="loesung">${t.punkte.map(p => `<li><strong>${esc(p.kw)}</strong>${esc(gross(p.kurz))}</li>`).join('')}</ol>`
      : t.einzeln ? `<div class="blatt"><p class="gross">${esc(q.voll)}</p></div>`
      : `<div class="blatt"><h2>${esc(q.kw)}</h2><p>${esc(q.einfach)}</p><p class="klein">${esc(q.voll)}</p></div>`;
    inhalt = `${runde ? `<p class="klein">${esc(t.name)}</p>` : ''}${bild}${titel(liste ? esc(t.frage) : t.einzeln ? esc(q.frage) : 'Welcher Punkt ist das? Erklär ihn kurz.')}${L.auf ? antwort : '<p class="klein">Sag die Antwort laut oder in Gedanken auf. Deck sie erst danach auf.</p>'}`;
    if ('note' in s) inhalt += `<p class="meldung">Deine Antwort: ${s.note ? 'Gewusst' : 'Noch nicht'}</p>`;
    fuss = 'note' in s ? knopf('weiter', 'Weiter') : L.auf ? knopf('selbst-nein', 'Noch nicht', 'leise') + knopf('selbst-ja', 'Gewusst') : knopf('aufdecken', 'Antwort zeigen');
  }
  return buehne(kl, teil, inhalt, fuss, runde ? 'ueben' : 'start', l.i ? 'zurueck' : '', !runde);
}
const optionen = (liste, r) => `<div class="optionen">${liste.map(([id, text]) => {
  const kl = !L.wahl ? '' : id === r ? 'richtig' : id === L.wahl ? 'falsch' : 'blass';
  return `<button type="button" class="option ${kl}" data-a="wahl" data-id="${esc(id)}" ${L.wahl ? 'disabled' : ''}>${esc(text)}${kl === 'richtig' ? icon('check-line') : kl === 'falsch' ? icon('close-line') : ''}</button>`;
}).join('')}</div>`;
const rueckmeldung = (r, loesung, p, s) => !L.wahl ? '' : `<div class="antwort ${L.wahl === r ? 'gut' : 'schlecht'}" role="status">${teddykopf(L.wahl === r)}<div><strong>${L.wahl === r ? (L.neu && serie > 2 ? `Richtig, ${serie} in Folge` : 'Richtig') : `Richtig ist: ${esc(loesung)}`}</strong><span>${esc(p.einfach)}${L.wahl === r || s.wdh || !L.neu ? '' : ' Die Frage kommt gleich noch einmal.'}</span></div></div>`;

const offenListe = ids => ids.length ? `<div class="rest"><h2>Das übst du noch</h2><ul>${ids.map(id => `<li>${esc(punkt(id).p.kw)}</li>`).join('')}</ul></div>` : '';
const TEILE = [['Merkbild', ['merk']], ['Punkte ansehen', ['karte']], ['Zuordnen', ['paare']], ['Fragen', ['mc', 'luecke']], ['Aus dem Kopf aufsagen', ['frei', 'selbst']]];
const erledigt = s => s.gesehen || (s.typ === 'frei' && s.da.length + s.hilfe.length === thema(S.lektion.id).punkte.length);
function zeigeTeile() {
  const l = S.lektion, t = thema(l.id), jetzt = schritt().typ;
  const zeilen = TEILE.map(([name, typen]) => {
    const ids = l.schritte.map((s, i) => i).filter(i => typen.includes(l.schritte[i].typ));
    if (!ids.length) return '';
    const hier = typen.includes(jetzt), fertig = ids.every(i => erledigt(l.schritte[i]));
    return `<li><button type="button" data-a="springe" data-i="${ids[0]}" ${hier ? 'aria-current="step"' : ''}><span>${name}</span><small>${hier ? 'Hier bist du' : fertig ? 'Erledigt' : ''}</small>${icon(fertig && !hier ? 'check-line' : 'arrow-right-s-line')}</button></li>`;
  }).join('');
  oeffne(`<h2 id="dialog-titel" tabindex="-1" autofocus>${esc(t.name)}</h2><ul class="teile">${zeilen}</ul>
    ${hatStand(t) ? `<button type="button" class="textknopf" data-a="laterne-frage" data-id="${t.id}">${icon('restart-line')}Laterne zurücksetzen</button>` : ''}
    <button type="button" class="knopf leise" data-a="dialog-zu">Schließen</button>`, 'unten');
}
/* ---------- Dialog und Meldung ---------- */
function oeffne(html, klasse = '') {
  if (dialog.open) dialog.close();
  dialog.className = klasse; dialog.innerHTML = html; dialog.showModal();
}
const rueckfrage = (titel, text, aktion, id = '') => oeffne(`<h2 id="dialog-titel" tabindex="-1" autofocus>${titel}</h2><p>${text}</p><div class="reihe"><button type="button" class="knopf leise" data-a="dialog-zu">Behalten</button><button type="button" class="knopf gefahr" data-a="${aktion}" data-id="${id}">${aktion === 'loeschen' ? 'Löschen' : 'Zurücksetzen'}</button></div>`);
let meldungUhr;
function melde(text) {
  const m = document.getElementById('toast');
  m.textContent = text; m.classList.add('da');
  clearTimeout(meldungUhr); meldungUhr = setTimeout(() => m.classList.remove('da'), 3200);
}
const hatStand = t => !!(S.fertig[t.id] || S.offen[t.id] || (S.lektion && S.lektion.id === t.id && S.lektion.i) || t.punkte.some(p => S.wissen[p.id]));
function setzeZurueck(t) {
  const ids = [...t.punkte.map(p => p.id), 'liste-' + t.id];
  ids.forEach(id => { delete S.wissen[id]; delete S.karten[id]; });
  delete S.fertig[t.id]; delete S.offen[t.id];
  if (S.lektion && S.lektion.id === t.id) S.lektion = null;
  if (S.training && S.training.ids.some(id => ids.includes(id))) S.training = null;
  sichern();
}
function fertigseite(t) {
  const n = themen.find(x => !S.fertig[x.id]), ids = t.punkte.map(p => p.id), offen = ids.filter(id => stufe(id) !== 'sitzt');
  return `<div class="buehne nacht himmel schluss k-${t.kapitel}"><div class="mitte">${laterne(t, true, 'zuendet')}${titel('Die Laterne leuchtet')}<p>${offen.length ? `${ids.length - offen.length} von ${ids.length} aus „${esc(t.name)}“ sitzen schon.` : `Alles aus „${esc(t.name)}“ sitzt.`}</p>${offenListe(offen)}</div>
  <div class="fuss">${n ? `<a class="knopf licht" href="#thema-${n.id}">Weiter: ${esc(n.name)}</a>` : dran().length ? '<button type="button" class="knopf licht" data-a="runde-schwach">Schwache Punkte üben</button>' : `<a class="knopf licht" href="#probe">Probearbeit schreiben</a>`}<a class="knopf umriss" href="#start">Zu allen Laternen</a></div></div>`;
}
function abschliessen() {
  const t = thema(S.lektion.id);
  S.fertig[t.id] = true;
  S.lektion = null; sichern();
  // Browser bitten, den Fortschritt nicht von sich aus zu löschen
  try { navigator.storage.persist().catch(() => {}); } catch { /* nicht unterstützt */ }
  document.body.classList.add('fokus');
  app.classList.remove('auftritt');
  app.innerHTML = fertigseite(t);
  window.scrollTo(0, 0); $('[data-fokus]', app).focus({ preventScroll: true });
  const lat = $('.zuendet', app);
  setTimeout(() => { if (lat && lat.isConnected) funken(lat, 22, 150); }, 750);
}

/* ---------- Üben ---------- */
const RUNDE = 8;
function uebenseite() {
  const d = dran(), neu = zaehle(allePunkte, 'neu'), w = naechstes(), l = S.training;
  const weiterGeht = l && l.i > 0 && l.i < l.schritte.length;
  const text = d.length ? (d.length > RUNDE ? `${d.length} Punkte sind dran. Eine Runde nimmt die ${RUNDE} wichtigsten, die schwächsten zuerst.` : `${mz(d.length, 'Punkt ist', 'Punkte sind')} dran. Das schaffst du in einer Runde.`)
    : neu === allePunkte.length ? 'Lern zuerst ein Thema. Danach siehst du hier, was sitzt und was nicht.'
    : neu ? 'Alles, was du gelernt hast, sitzt. Weiter mit dem nächsten Thema.' : 'Alles sitzt. Schreib jetzt die Probearbeit.';
  return `<div class="innen inhalt seite">${titel('Üben')}${gesamtbalken()}<p class="gross">${text}</p>
  <div class="reihe">${weiterGeht ? '<a class="knopf" href="#runde">Runde fortsetzen</a>' : ''}${d.length ? knopf('runde-schwach', weiterGeht ? 'Neue Runde' : 'Schwache Punkte üben', weiterGeht ? 'leise' : '') : w ? `<a class="knopf" href="#thema-${w.id}">${esc(w.name)} lernen</a>` : '<a class="knopf" href="#probe">Zur Probearbeit</a>'}</div>
  <h2>Dein Stand</h2><div class="themen">${themen.map(t => `<details class="k-${t.kapitel}" data-t="${t.id}"><summary><span><strong>${weich(t.name)}</strong>${standText(t)}</span>${perlen(t)}${icon('arrow-right-s-line')}</summary>
    <ul>${t.punkte.map(p => `<li><span>${esc(p.kw)}</span><span class="marke-${stufe(p.id)}">${stufe(p.id) === 'sitzt' ? icon('check-line') : ''}${STUFEN[stufe(p.id)]}</span></li>`).join('')}</ul>
    ${zaehle(t.punkte.map(p => p.id), 'neu') === t.punkte.length ? `<a class="knopf leise" href="#thema-${t.id}">Thema lernen</a>` : `<button type="button" class="knopf leise" data-a="runde" data-id="${t.id}">Dieses Thema üben</button>`}${hatStand(t) ? `<button type="button" class="textknopf" data-a="laterne-frage" data-id="${t.id}">${icon('restart-line')}Laterne zurücksetzen</button>` : ''}</details>`).join('')}</div>
  <p class="klein">„Sitzt“ heißt: Du hast den Punkt ohne Hilfe gewusst. Nach einem Tag fragt die App kurz nach, danach immer seltener. Dein Stand wird auf diesem Gerät gespeichert.</p></div>`;
}
/* Unsichere Punkte zuerst wiedererkennen, fast sichere gleich frei abfragen */
function baueFrage(id) {
  if (id.startsWith('liste-') || (S.wissen[id] && S.wissen[id].s >= 2)) return { typ: 'selbst', p: id };
  const { t, p } = punkt(id);
  return Math.random() < .5 ? bauLuecke(p) : bauMc(t, p, 'bsp');
}
function rundeStart(ids) {
  if (!ids.length) { geh('ueben'); return; }
  S.training = { i: 0, ids, falsch: [], schritte: mische(ids).map(baueFrage) };
  sichern(); geh('runde');
}
function rundeFertig() {
  const l = S.training, pk = l.ids.filter(id => !id.startsWith('liste-')), offen = pk.filter(id => stufe(id) !== 'sitzt'), noch = dran().length, gut = l.ids.length - l.falsch.length;
  return `<div class="buehne nacht himmel schluss"><div class="mitte"><div class="rundenteddy">${teddykopf(true)}</div>${titel('Runde geschafft')}<p>${gut} von ${l.ids.length} auf Anhieb gewusst.${offen.length ? '' : ' Alles aus dieser Runde sitzt.'}</p>${offenListe(offen)}</div>
  <div class="fuss">${noch ? '<button type="button" class="knopf licht" data-a="runde-schwach">Noch eine Runde</button><a class="knopf umriss" href="#ueben">Fertig</a>' : '<a class="knopf licht" href="#ueben">Fertig</a>'}</div></div>`;
}
function antworte(richtig, frei) {
  const s = schritt();
  serie = richtig ? serie + 1 : 0;
  lerne(s.p, richtig, frei && !s.wdh);
  if (!richtig) {
    if (ansicht === 'runde' && !S.training.falsch.includes(s.p)) S.training.falsch.push(s.p);
    nochmal(s);
  }
  sichern();
}

/* ---------- Probearbeit ---------- */
const fragen = themen.filter(t => !t.einzeln);
const anteil = t => zaehle(t.punkte.map(p => p.id), 'sitzt') / t.punkte.length;
function probeseite() {
  const x = S.probe;
  if (!x) {
    const e = S.ergebnis;
    return `<div class="innen inhalt seite">${titel('Probearbeit')}<p class="gross">Schreib wie in der Klassenarbeit: offene Fragen, keine Auswahl, keine Hilfe. Danach vergleichst du deine Antworten mit der Lösung.</p>
    ${e ? `<div class="ergebnis"><strong>${e.p} von ${e.g} Punkten</strong><span>Deine letzte Probearbeit</span></div>` : ''}
    <div class="reihe">${knopf('probe-ganz', `Ganze Probe, ${fragen.length} Fragen`)}${knopf('probe-kurz', 'Kurze Probe, 3 Fragen', 'leise')}</div><p class="klein">Wenig Zeit? Die kurze Probe nimmt die drei Themen, die am wenigsten sitzen. Das Ergebnis fließt in deinen Stand ein.</p></div>`;
  }
  const n = x.q.length, t = thema(x.q[x.i]);
  if (x.phase === 'schreiben') {
    return buehne('k-' + t.kapitel, x.i / n, `<p class="klein">Frage ${x.i + 1} von ${n}</p>${titel(esc(t.frage))}<label class="nurvor" for="text">Deine Antwort</label><textarea id="text" rows="9" placeholder="Stichworte oder ganze Sätze">${esc(x.a[t.id] || '')}</textarea>`,
      knopf('probe-weiter', x.i === n - 1 ? 'Abgeben und vergleichen' : 'Nächste Frage'), 'probe', x.i ? 'probe-zurueck' : '');
  }
  if (x.phase === 'pruefen') {
    return buehne('k-' + t.kapitel, x.i / n, `<p class="klein">Vergleich ${x.i + 1} von ${n}</p>${titel(esc(t.frage))}
    <div class="blatt"><h2>Deine Antwort</h2><p class="eigene">${x.a[t.id] && x.a[t.id].trim() ? esc(x.a[t.id]) : 'Keine Antwort'}</p></div>
    <fieldset class="haken"><legend>Was davon hast du genannt?</legend><p class="klein">Erkannte Stichworte sind schon angehakt. Prüf selbst nach und ändere, was nicht stimmt.</p>${t.punkte.map(p => `<label><input type="checkbox" data-haken="${p.id}" ${x.h[p.id] ? 'checked' : ''}><span><strong>${esc(p.kw)}</strong>${esc(p.einfach)}</span></label>`).join('')}</fieldset>
    ${t.weitere ? '<p class="klein">Hast du eines der vier anderen Ziele vom Blatt genannt? Dann zählt es genauso. Hak dafür einen fehlenden Punkt ab.</p>' : ''}`,
      knopf('probe-weiter', x.i === n - 1 ? 'Ergebnis zeigen' : 'Weiter'), 'probe', x.i ? 'probe-zurueck' : '');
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
    // Ausgelassene Fragen verändern den Stand nicht
    x.q.map(thema).filter(t => (x.a[t.id] || '').trim() || t.punkte.some(p => x.h[p.id]))
      .forEach(t => t.punkte.forEach(p => lerne(p.id, !!x.h[p.id], true)));
    S.ergebnis = { p: ps.filter(p => x.h[p.id]).length, g: ps.length };
  }
  sichern(); rendern(true);
  if (x.phase === 'fertig' && S.ergebnis.p / S.ergebnis.g >= .7) funken($('h1', app), 26, 150);
}

/* ---------- Spickzettel ---------- */
function spickzettel() {
  return `<div class="innen inhalt seite spick">${titel('Spickzettel')}<p class="gross">Der ganze Stoff auf einen Blick. Verdeck die Stichworte und frag dich selbst ab.</p>
  <div class="reihe"><button type="button" class="knopf leise" data-a="verdecken" aria-pressed="${verdeckt}">${icon(verdeckt ? 'eye-line' : 'eye-off-line')}${verdeckt ? 'Stichworte zeigen' : 'Stichworte verdecken'}</button>
  ${zaehle(allePunkte, 'sitzt') ? `<button type="button" class="knopf leise" data-a="nur-offen" aria-pressed="${nurOffen}">${icon('focus-3-line')}${nurOffen ? 'Alles zeigen' : 'Nur, was nicht sitzt'}</button>` : ''}</div>
  ${nurOffen && zaehle(allePunkte, 'sitzt') === allePunkte.length ? '<p class="gross">Alles sitzt. Hier gibt es nichts mehr zu üben.</p>' : ''}
  ${themen.filter(t => !nurOffen || t.punkte.some(p => stufe(p.id) !== 'sitzt')).map(t => `<section class="k-${t.kapitel}"><h2>${esc(t.name)}</h2><p class="klein">Merkhilfe: ${esc(t.merk.titel)}</p><ol>${t.punkte.filter(p => !nurOffen || stufe(p.id) !== 'sitzt').map(p => `<li><h3>${verdeckt ? `<button type="button" class="zu" data-a="zeig" data-id="${p.id}">Antippen zum Zeigen</button>` : esc(p.kw)}</h3><p>${esc(p.einfach)}</p><p class="klein">Merkbild: ${esc(p.bild)}</p><details><summary>Wortlaut vom Blatt</summary><p>${esc(p.voll)}</p></details></li>`).join('')}</ol>
  ${t.weitere ? `<details class="mehr"><summary>Die vier anderen Ziele vom Blatt</summary><p>Für die Klassenarbeit brauchst du nur sechs. Diese vier kannst du weglassen.</p><ul>${t.weitere.map(w => `<li>Nummer ${w.nr}: ${esc(w.text)}</li>`).join('')}</ul></details>` : ''}</section>`).join('')}</div>`;
}

/* ---------- Aktionen ---------- */
const fokusFuss = () => { const b = $('.fuss .knopf:last-child', app); if (b) b.focus({ preventScroll: true }); };
function selbst(ok) {
  const knopfJa = ok && $('[data-a="selbst-ja"]', app);
  if (knopfJa) funken(knopfJa, 10, 70);
  schritt().note = ok;
  antworte(ok, true);
  weiter();
}
const aktionen = {
  inhalt: () => app.focus(),
  weiter: () => weiter(), zurueck: () => weiter(-1),
  wahl(b) {
    if (L.wahl) return;
    const s = schritt(), q = punkt(s.p).p, r = s.typ === 'luecke' ? q.luecke[1] : q.id;
    L.wahl = s.wahl = b.dataset.id; L.neu = true;
    antworte(L.wahl === r, false);
    rendern(); fokusFuss(); zeigHer($('.antwort', app));
    if (L.wahl === r) funken($('.option.richtig', app), 12, 80);
  },
  paar(b) {
    const { seite, id } = b.dataset, s = schritt();
    L.patzer = L.patzer || [];
    L[seite] = L[seite] === id ? null : id; L.text = '';
    let falsch = null, paar = null;
    if (L.l && L.r) {
      if (L.l === L.r) { paar = L.l; L.weg.push(L.l); if (!L.patzer.includes(L.l)) lerne(L.l, true, false); L.text = L.weg.length === s.links.length ? 'Alles richtig zugeordnet.' : 'Passt.'; }
      else { falsch = [L.l, L.r]; if (!L.patzer.includes(L.l)) { L.patzer.push(L.l); lerne(L.l, false); } L.text = 'Das passt nicht zusammen. Versuch es noch einmal.'; }
      L.l = L.r = null;
    }
    sichern(); rendern();
    if (falsch) ['l', 'r'].forEach((x, i) => $(`[data-seite="${x}"][data-id="${falsch[i]}"]`, app).classList.add('wackelt'));
    if (paar) $$(`.paar[data-id="${paar}"]`, app).forEach(x => { x.classList.add('frisch'); funken(x, 7, 60); });
    if (L.weg.length === s.links.length) fokusFuss();
    else { const z = $(`[data-seite="${seite}"][data-id="${id}"]:not(:disabled)`, app) || $('.paar:not(:disabled)', app); if (z) z.focus({ preventScroll: true }); }
  },
  pruefen: () => pruefen(),
  tipp(b) {
    const s = schritt(), id = b.dataset.id;
    s.tipp = s.tipp || []; L.text = '';
    if (s.tipp.includes(id)) { s.hilfe.push(id); lerne(id, false); } else s.tipp.push(id);
    sichern();
    const wert = $('#frei', app)?.value || '';
    rendern();
    if ($('#frei', app)) $('#frei', app).value = wert;
    const z = $(`[data-a="tipp"][data-id="${id}"]`, app); if (z) z.focus({ preventScroll: true }); else if (!$('#frei', app)) fokusFuss();
  },
  'frei-neu'() { const s = schritt(); s.da = []; s.hilfe = []; s.tipp = []; s.wdh = true; L = {}; sichern(); rendern(true); },
  abschluss: abschliessen,
  aufdecken() { L.auf = true; rendern(); fokusFuss(); const a = $('.mitte > :last-child', app); a.classList.add('klappt'); zeigHer(a); },
  'selbst-ja': () => selbst(true), 'selbst-nein': () => selbst(false),
  direkt() {
    gehZu(S.lektion.schritte.findIndex(x => x.typ === 'frei' || x.typ === 'selbst'));
  },
  'runde-schwach': () => rundeStart(dran().slice(0, RUNDE)),
  runde(b) {
    const t = thema(b.dataset.id), offen = t.punkte.map(p => p.id).filter(id => stufe(id) !== 'sitzt');
    rundeStart([...(offen.length ? offen : t.punkte.map(p => p.id)), ...(t.einzeln ? [] : ['liste-' + t.id])]);
  },
  'probe-zu'(b, e) {
    e.preventDefault();
    // Noch nichts geschrieben: Probe verwerfen, damit man neu wählen kann
    if (S.probe.phase === 'fertig' || (S.probe.phase === 'schreiben' && !Object.values(S.probe.a).some(x => x.trim()))) { S.probe = null; sichern(); rendern(true); } else geh('start');
  },
  'nur-offen'() { nurOffen = !nurOffen; rendern(); $('[data-a="nur-offen"]', app)?.focus({ preventScroll: true }); },
  'probe-ganz': () => probeStart(fragen), 'probe-kurz': () => probeStart(mische(fragen).sort((a, b) => anteil(a) - anteil(b)).slice(0, 3)),
  'probe-weiter': probeWeiter,
  'probe-zurueck'() { S.probe.i--; sichern(); rendern(true); },
  'probe-ende'() { S.probe = null; sichern(); rendern(true); },
  'probe-ueben'() {
    const ids = S.probe.q.flatMap(id => thema(id).punkte).filter(p => !S.probe.h[p.id]).map(p => p.id);
    S.probe = null; sichern();
    rundeStart(ids.sort((a, b) => staerke(a) - staerke(b)).slice(0, RUNDE));
  },
  verdecken() { verdeckt = !verdeckt; const y = window.scrollY; rendern(); window.scrollTo(0, y); $('[data-a="verdecken"]', app).focus({ preventScroll: true }); },
  zeig(b) { const h = b.parentElement; h.textContent = punkt(b.dataset.id).p.kw; h.tabIndex = -1; h.focus({ preventScroll: true }); },
  teile: zeigeTeile,
  springe(b) { dialog.close(); gehZu(+b.dataset.i); },
  'laterne-frage'(b) {
    const t = thema(b.dataset.id);
    rueckfrage('Laterne zurücksetzen?', `„${esc(t.name)}“ geht aus und alle ${t.punkte.length} ${t.einzeln ? 'Sätze' : 'Punkte'} sind wieder neu. Die anderen Laternen bleiben, wie sie sind.`, 'laterne-weg', t.id);
  },
  'laterne-weg'(b) {
    const t = thema(b.dataset.id);
    setzeZurueck(t); dialog.close();
    if (ansicht.startsWith('thema-')) zeige(ansicht);
    else { const y = window.scrollY; rendern(); const d = $(`details[data-t="${t.id}"]`, app); if (d) d.open = true; window.scrollTo(0, y); $('summary', d || app)?.focus({ preventScroll: true }); }
    melde(`„${t.name}“ ist zurückgesetzt.`);
  },
  'dialog-auf': () => rueckfrage('Fortschritt löschen?', 'Alle Laternen gehen aus und dein ganzer Lernstand ist weg. Das lässt sich nicht rückgängig machen.', 'loeschen'), 'dialog-zu': () => dialog.close(),
  loeschen() { fensterAlt = null; S = leer(); nurOffen = false; sichern(); dialog.close(); ansicht = 'start'; geh('start'); }
};
document.addEventListener('click', e => {
  if (e.target === dialog) { dialog.close(); return; } // neben das Fenster getippt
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
  const s = schritt(), t = thema(S.lektion.id), feld = $('#frei', app), wert = feld.value;
  if (!wert.trim()) { feld.focus(); return; }
  const alle = erkenne(t, wert), neu = alle.filter(id => !s.da.includes(id) && !s.hilfe.includes(id));
  s.da.push(...neu);
  neu.forEach(id => lerne(id, true, !s.wdh && !s.gespickt && !(s.tipp || []).includes(id)));
  L.text = neu.length ? `Richtig: ${neu.map(id => esc(punkt(id).p.kw)).join(', ')}.`
    : alle.length ? 'Das steht schon auf der Tafel.' : `„${esc(wert.trim())}“ passt noch nicht. Versuch ein anderes Stichwort oder schau dir ein Merkbild an.`;
  sichern(); rendern();
  if ($('#frei', app)) $('#frei', app).focus({ preventScroll: true }); else fokusFuss();
  if (neu.length) neu.forEach(id => { const z = $(`.tafel [data-p="${id}"]`, app); z.classList.add('frisch'); funken($('.i', z), 10, 60); });
  else bewege($('.eingabe', app), [0, -7, 7, -4, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), 320);
}
document.addEventListener('input', e => {
  if (e.target.id === 'text' && S.probe) { S.probe.a[S.probe.q[S.probe.i]] = e.target.value; sichern(); }
});
document.addEventListener('change', e => {
  const id = e.target.dataset && e.target.dataset.haken;
  if (id && S.probe) { S.probe.h[id] = e.target.checked; sichern(); }
});
document.addEventListener('keydown', e => { if (!e.target.matches('input, textarea') || e.key === 'Tab') document.documentElement.classList.add('tastatur'); }, true);
document.addEventListener('pointerdown', () => document.documentElement.classList.remove('tastatur'), true);
/* In einem anderen Tab gelernt: Stand übernehmen, statt ihn später zu überschreiben.
   Hier wird bewusst nicht gespeichert, sonst würden sich zwei Tabs endlos gegenseitig wecken. */
function uebernehmen() {
  let roh = null;
  try { roh = localStorage.getItem(KEY); } catch { return; }
  if (roh === gespeichert) return;
  const { lektion, training, probe } = S;
  S = laden();
  if (ansicht.startsWith('thema-') && lektion) {
    // Die hier offene Lektion bleibt offen, die des anderen Tabs wartet
    if (S.lektion && S.lektion.id !== lektion.id) S.offen[S.lektion.id] = S.lektion;
    delete S.offen[lektion.id];
    S.lektion = lektion;
  } else if (ansicht === 'runde' && training) S.training = training;
  else if (ansicht === 'probe' && probe) S.probe = probe;
  else if (!ansicht.startsWith('thema-')) rendern();
}
window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) uebernehmen(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) uebernehmen(); });
window.addEventListener('pageshow', e => { if (e.persisted) uebernehmen(); });
window.addEventListener('hashchange', () => { const ziel = location.hash.slice(1); if (ziel !== gezeigt) zeige(ziel); });
zeige(location.hash.slice(1));
})();
