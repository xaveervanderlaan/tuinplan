// Verbindt de bediening met de plattegrond, het 3D-beeld en de lijsten.
import { PLANTEN, SOORTEN, MAANDEN, bloeit, oogstbaar } from './planten.js';
import { ITEMS, ZONES, BLIKKEN, MATERIAAL, erfafstand, noordInPlan } from './ontwerp.js';
import { TEKST, TAKEN, KANTEN, FASEN, MOESTUIN, BASIS } from './teksten.js';
import { Plattegrond } from './plattegrond.js';

const $ = (s) => document.querySelector(s);
const maak = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const inKader = self !== top; // ingebed in een andere pagina: daar werken links met een eigen versie niet
const nl = (x, n = 1) => x.toFixed(n).replace('.', ',');

// ── Toestand ──
const stand = { m: 6, g: 2, uur: 15, zon: true, filter: null, filterNaam: 'alles', plant: null, item: null, zone: null, items: [] };

// Eigen verschuivingen: per plantgroep een [du, dv], bewaard in de browser of in de link.
const SLEUTEL = 'tuinplan-verschoven';
let schuif = {};
const leesSchuif = (t) => {
  const uit = {};
  for (const s of t.split(';')) {
    const r = /^([\w-]+):(-?[\d.]+),(-?[\d.]+)$/.exec(s);
    if (r && ITEMS.some((i) => i.id === r[1])) uit[r[1]] = [Number(r[2]), Number(r[3])];
  }
  return uit;
};
const schrijfSchuif = () => Object.entries(schuif).map(([k, d]) => `${k}:${d.map((x) => x.toFixed(2)).join(',')}`).join(';');
try {
  const uitLink = /^#eigen=(.+)$/.exec(location.hash);
  schuif = leesSchuif(uitLink ? decodeURIComponent(uitLink[1]) : localStorage.getItem(SLEUTEL) ?? '');
} catch { /* geen opslag beschikbaar */ }
const bewaar = () => {
  try { Object.keys(schuif).length ? localStorage.setItem(SLEUTEL, schrijfSchuif()) : localStorage.removeItem(SLEUTEL); } catch { /* idem */ }
};
const plaatsItems = () => {
  stand.items = ITEMS.map((i) => (schuif[i.id] ? { ...i, pts: i.pts.map((p) => [p[0] + schuif[i.id][0], p[1] + schuif[i.id][1]]) } : i));
};
plaatsItems();

const aantal = {};
for (const i of ITEMS) aantal[i.sp] = (aantal[i.sp] ?? 0) + i.pts.length * (PLANTEN[i.sp].per ?? 1);
const inPlan = Object.keys(PLANTEN).filter((s) => aantal[s]);
const teKopen = (s) => (PLANTEN[s].bestaand || PLANTEN[s].gekocht ? 0 : Math.max(0, aantal[s] - (PLANTEN[s].heeft ?? 0)));

// ── Plattegrond en 3D ──
const bij = {
  kiesPlant: (sp, item) => kies({ plant: sp, item }),
  kiesZone: (z) => kies({ zone: z }),
  kiesNiets: () => (stand.plant || stand.zone) && kies({}),
  tijdensSlepen: (item, d, e) => {
    const p = PLANTEN[item.sp];
    if (!e.binnen) return meld(`${p.naam} staat nu buiten de tuin.`, true);
    meld(e.ok ? `${p.naam}: ${nl(e.afstand)} m tot de erfgrens.` : `${p.naam}: ${nl(e.afstand)} m tot de erfgrens. De wettelijke afstand is ${nl(e.norm)} m.`, !e.ok);
  },
  verplaats: (item, d) => {
    const o = schuif[item.id] ?? [0, 0];
    schuif[item.id] = [o[0] + d[0], o[1] + d[1]];
    bewaar(); plaatsItems(); teken(); paneel();
    setTimeout(() => meld(null), 2500);
  },
};
const kaart = new Plattegrond($('#kaart'), bij);
let drieD = null, in3D = false;

// Wat slepen doet: 'draai' of 'beeld' (alleen in 3D), of 'plant' om planten te verplaatsen (in beide weergaven).
let greep = 'draai';
function zetGreep(g) {
  greep = g;
  kaart.schuiven = g === 'plant';
  $('#kaart').classList.toggle('schuift', kaart.schuiven);
  $('#klaar').hidden = !kaart.schuiven || in3D;
  document.querySelector(`[name=greep][value="${g}"]`).checked = true;
  drieD?.zetGreep(g);
}

function teken() {
  document.documentElement.dataset.seizoen = stand.m <= 2 || stand.m === 12 ? 'winter' : stand.m <= 5 ? 'lente' : stand.m <= 8 ? 'zomer' : 'herfst';
  if (in3D) drieD?.teken(stand); else kaart.teken(stand);
  // Kompas: hoek van het noorden op het scherm
  const [x, y] = kaart.richting(noordInPlan());
  $('#kompas svg').style.rotate = `${(Math.atan2(x, -y) * 180) / Math.PI}deg`;
}

let meldklok;
function meld(tekst, fout = false, even = 0) {
  const p = $('#melding');
  clearTimeout(meldklok);
  p.hidden = !tekst;
  p.textContent = tekst ?? '';
  p.classList.toggle('fout', fout);
  if (even) meldklok = setTimeout(() => (p.hidden = true), even);
}

async function naar3D(aan, blik) {
  in3D = aan;
  document.querySelector(`[name=weergave][value="${aan ? '3d' : '2d'}"]`).checked = true;
  $('#kaart').hidden = aan; $('#dried').hidden = !aan; $('#stuur3d').hidden = !aan; $('#zoom').hidden = aan; $('#kompas').hidden = aan;
  document.querySelector('.titel').hidden = aan && innerWidth > 900;
  if (aan && !drieD) {
    meld('Het 3D-beeld wordt opgebouwd…');
    try {
      const { DrieD } = await import('./drie-d.js');
      drieD = new DrieD($('#dried'), bij);
      meld(null);
    } catch (e) {
      console.error(e);
      naar3D(false);
      return meld('Deze browser kan het 3D-beeld niet tonen. De plattegrond werkt wel.', true, 6000);
    }
  }
  if (aan !== in3D) return; // intussen teruggeschakeld
  zetGreep(greep);
  teken();
  if (aan) blikAan(blik ?? 'vogel', !blik);
}
function blikAan(naam, direct) {
  drieD.kijk(naam, direct);
  for (const b of $('#blikken').children) b.setAttribute('aria-pressed', b.dataset.blik === naam);
}

// ── Kiezen ──
function kies({ plant = null, item = null, zone = null }) {
  Object.assign(stand, { plant, item, zone });
  teken(); paneel();
  $('#paneel').scrollTop = 0;
  if (zone && !in3D) { const z = ZONES.find((q) => q.id === zone); kaart.naar(z.kijk?.[0] ?? z.u, z.kijk?.[1] ?? z.v, z.kijk?.[2] ?? 2.2); }
}

const plantknop = (s) => {
  const p = PLANTEN[s];
  const kl = bloeit(p, stand.m) ? p.bloei.kl : oogstbaar(p, stand.m) && p.vrucht ? p.vrucht.kl : p.kleur;
  return `<button type="button" class="plantknop" data-plant="${s}"><span class="stip" style="background:${kl}"></span>${p.naam}</button>`;
};
const letters = [...'jfmamjjasond'].map((c) => `<span>${c}</span>`).join('');
const strook = (p) => `<span class="strook" style="--bloei:${p.bloei?.kl ?? 'transparent'}" role="img" aria-label="${[
  p.bloei && `bloeit in ${p.bloei.m.map((m) => MAANDEN[m - 1]).join(', ')}`, p.oogst && `oogst in ${p.oogst.map((m) => MAANDEN[m - 1]).join(', ')}`].filter(Boolean).join('; ') || 'geen bloei of oogst'}">${
  MAANDEN.map((_, i) => `<i class="${p.bloei?.m.includes(i + 1) ? 'b ' : ''}${p.oogst?.includes(i + 1) ? 'o ' : ''}${i + 1 === stand.m ? 'nu' : ''}"></i>`).join('')}</span>`;
const koopregel = (s) => {
  const p = PLANTEN[s], n = teKopen(s);
  if (p.bestaand) return '<em>staat er al</em>';
  if (p.gekocht) return '<em>al gekocht</em>';
  if (p.heeft && !n) return p.heeft === 1 ? '<em>hebben jullie al</em>' : `<em>${p.heeft} hebben jullie al</em>`;
  return `${n} ${n === 1 ? 'stuk' : 'stuks'}`;
};
const feiten = (s, breed) => {
  const p = PLANTEN[s];
  const r = [['Ras', p.ras], ['Eetbaar', p.eet ?? 'Nee, alleen om naar te kijken'], ['Verzorging', p.zorg], ['Grootte', `tot ${nl(p.h)} m hoog en ${nl(p.r * 2)} m breed`]];
  if (!breed) r.push(['In het plan', koopregel(s)]);
  if (p.plaats) r.push(['Plek', p.plaats]);
  if (p.grond) r.push(['Uit de pot de grond in?', p.grond]);
  if (p.let) r.push(['Let op', p.let]);
  if (p.hond) r.push(['Met een hond', p.hond]);
  return `<dl class="feiten">${r.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
};

function paneel() {
  const h = $('#paneel'), { m } = stand;
  h.classList.toggle('blad', !!(stand.plant || stand.zone));
  const terug = innerWidth <= 900 ? 'Sluit' : `Terug naar ${MAANDEN[m - 1]}`;
  if (stand.plant) {
    const p = PLANTEN[stand.plant];
    const item = stand.items.find((i) => i.id === stand.item);
    let afstand = '';
    if (item) {
      const e = erfafstand(item, [0, 0]);
      afstand = e.norm ? `<p style="margin-top:1rem">Deze staat ${nl(e.afstand)} m van de erfgrens.${e.ok ? '' : ` De wettelijke afstand is ${nl(e.norm)} m, dus overleg met de buren.`}</p>` : '';
    }
    h.innerHTML = `<button type="button" class="terug" data-terug>${terug}</button>
      <h2>${p.naam}</h2><p class="latijn">${p.latijn}</p>
      <div style="margin-top:1rem">${strook(p)}<div class="maandletters" aria-hidden="true">${letters}</div></div>
      ${p.giftig ? `<p class="waarschuwing">${p.giftig}</p>` : ''}${feiten(stand.plant)}${afstand}`;
  } else if (stand.zone) {
    const i = ZONES.findIndex((z) => z.id === stand.zone), z = ZONES[i];
    const vor = ZONES[(i - 1 + ZONES.length) % ZONES.length], vol = ZONES[(i + 1) % ZONES.length];
    h.innerHTML = `<button type="button" class="terug" data-terug>${terug}</button>
      <h2>${z.naam}</h2><p style="margin-top:.8rem">${z.tekst}</p>
      <h3>Wat hier groeit</h3><div class="plantknoppen">${z.planten.map(plantknop).join('')}</div>
      ${z.blik ? `<div class="knoppenrij"><button type="button" class="knop licht" data-blik="${z.blik}">Bekijk in 3D</button></div>` : ''}
      <div class="rondgang"><button type="button" class="knop licht" data-zone="${vor.id}">← ${vor.naam}</button><button type="button" class="knop" data-zone="${vol.id}">${vol.naam} →</button></div>`;
  } else {
    const nu = inPlan.filter((s) => bloeit(PLANTEN[s], m)), oogst = inPlan.filter((s) => oogstbaar(PLANTEN[s], m));
    const n = Object.keys(schuif).length;
    h.innerHTML = `<h2>${MAANDEN[m - 1][0].toUpperCase() + MAANDEN[m - 1].slice(1)} in de tuin</h2>
      ${oogst.length ? `<h3>Te oogsten</h3><div class="plantknoppen">${oogst.map(plantknop).join('')}</div>` : ''}
      ${nu.length ? `<h3>In bloei</h3><div class="plantknoppen">${nu.map(plantknop).join('')}</div>` : ''}
      ${!oogst.length && !nu.length ? `<p style="margin-top:.8rem">${TEKST.rust}</p>` : ''}
      <h3>Te doen</h3><ul class="taken">${TAKEN[m].taken.map((t) => `<li>${t}</li>`).join('')}</ul>
      <div class="knoppenrij"><button type="button" class="knop" data-zone="${ZONES[0].id}">Loop door de tuin</button></div>
      <div class="eigen"><h3 style="margin-top:0">Zelf schuiven</h3>
        <p>${kaart.schuiven ? 'Sleep een plant naar een andere plek. Je ziet meteen de afstand tot de erfgrens. Je versie blijft in deze browser bewaard.' : 'Staat iets op de verkeerde plek? Versleep de planten en maak je eigen versie.'}</p>
        <div class="knoppenrij" style="margin-top:.8rem"><button type="button" class="knop licht" data-schuif>${kaart.schuiven ? 'Klaar met schuiven' : 'Planten verschuiven'}</button>
        ${n ? `${inKader ? '' : '<button type="button" class="knop licht" data-deel>Kopieer link</button>'}<button type="button" class="knop licht" data-herstel>Zet alles terug</button>` : ''}</div></div>`;
  }
}

// ── Bediening ──
function zetMaand(m) {
  stand.m = m;
  $('#maand').value = m; $('#maandnaam').textContent = MAANDEN[m - 1]; $('#maand').setAttribute('aria-valuetext', MAANDEN[m - 1]);
  teken(); paneel();
  for (const [i, li] of [...$('#jaar').children].entries()) li.classList.toggle('nu', i + 1 === m);
  for (const s of document.querySelectorAll('#plantenlijst .strook')) [...s.children].forEach((c, i) => c.classList.toggle('nu', i + 1 === m));
}
let speelklok = null;
const stop = () => { clearInterval(speelklok); speelklok = null; $('#speel').textContent = '▶'; $('#speel').setAttribute('aria-label', 'Speel het jaar af'); };
$('#speel').addEventListener('click', () => {
  if (speelklok) return stop();
  $('#speel').textContent = '❚❚'; $('#speel').setAttribute('aria-label', 'Pauzeer');
  let n = 0;
  speelklok = setInterval(() => { zetMaand((stand.m % 12) + 1); if (++n === 12) stop(); }, 1100);
});
$('#maand').addEventListener('input', (e) => { stop(); zetMaand(Number(e.target.value)); });
$('#groei').addEventListener('change', (e) => { stand.g = Number(e.target.value); teken(); });
$('#zon').addEventListener('change', (e) => { stand.zon = e.target.checked; $('#uur').disabled = !stand.zon; teken(); });
let uurwacht;
$('#uur').addEventListener('input', (e) => {
  stand.uur = Number(e.target.value);
  const t = `${Math.floor(stand.uur)}:${stand.uur % 1 ? '30' : '00'}`;
  $('#uurnaam').textContent = t; e.target.setAttribute('aria-valuetext', t);
  cancelAnimationFrame(uurwacht); uurwacht = requestAnimationFrame(teken);
});
$('#weergave').addEventListener('change', (e) => naar3D(e.target.value === '3d'));
$('#greep').addEventListener('change', (e) => {
  zetGreep(e.target.value); paneel();
  meld({ draai: 'Sleep om rond te kijken.', beeld: 'Sleep om door de tuin te schuiven.', plant: 'Sleep een plant naar een andere plek. Ernaast slepen draait het beeld.' }[greep], false, 4000);
});
$('#zoom').addEventListener('click', (e) => { const z = e.target.dataset.zoom; if (z) Number(z) ? kaart.zoomen(Number(z)) : kaart.herstel(); });

const oppassen = (p) => !!(p.giftig || p.hond);
const FILTERS = {
  alles: ['Alles', null], oogst: ['Nu te oogsten', oogstbaar], bloei: ['Nu in bloei', bloeit], eetbaar: ['Eetbaar', (p) => !!p.eet],
  groen: ['Wintergroen', (p) => !!p.groen], heeft: ['Is er al', (p) => !!(p.heeft || p.bestaand)], giftig: ['Giftig', (p) => !!p.giftig],
  hond: ['Oppassen met een hond', oppassen],
};
for (const [k, [naam]] of Object.entries(FILTERS)) $('#filters').append(maak(`<button type="button" class="chip" data-filter="${k}" aria-pressed="${k === 'alles'}">${naam}</button>`));
$('#filters').addEventListener('click', (e) => {
  const k = e.target.dataset.filter;
  if (!k) return;
  stand.filter = FILTERS[k][1];
  for (const b of $('#filters').children) b.setAttribute('aria-pressed', b === e.target);
  teken();
});
for (const [k, b] of Object.entries(BLIKKEN)) if (!b.verborgen) $('#blikken').append(maak(`<button type="button" class="chip" data-blik="${k}" aria-pressed="false">${b.naam}</button>`));

const naarPlan = () => $('#plan').scrollIntoView();
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.terug != null) kies({});
  else if (d.plant) { kies({ plant: d.plant }); if (!b.closest('.plan')) naarPlan(); }
  else if (d.zone) { if (in3D && !b.closest('.paneel')) await naar3D(false); kies({ zone: d.zone }); if (in3D) { const z = ZONES.find((q) => q.id === d.zone); if (z.blik) blikAan(z.blik); } if (!b.closest('.plan')) naarPlan(); }
  else if (d.blik) { if (!b.closest('.plan')) naarPlan(); in3D ? blikAan(d.blik) : naar3D(true, d.blik); }
  else if (d.schuif != null) {
    zetGreep(kaart.schuiven ? 'draai' : 'plant'); teken(); paneel();
    if (kaart.schuiven && innerWidth <= 900) naarPlan();
    meld(kaart.schuiven ? 'Sleep een plant naar een andere plek.' : null, false, 4000);
  } else if (d.herstel != null) { schuif = {}; bewaar(); if (location.hash.startsWith('#eigen')) history.replaceState(null, '', location.pathname); plaatsItems(); teken(); paneel(); }
  else if (d.deel != null) kopieer(`${location.origin}${location.pathname}#eigen=${encodeURIComponent(schrijfSchuif())}`, 'De link naar jullie versie is gekopieerd.');
});
async function kopieer(tekst, melding, knop) {
  let gelukt = true;
  try { await navigator.clipboard.writeText(tekst); } catch { gelukt = false; }
  if (!gelukt) return inKader ? meld('Kopiëren lukt niet in deze browser.', true, 4000) : prompt('Kopieer deze tekst:', tekst);
  if (knop) { const oud = knop.textContent; knop.textContent = 'Gekopieerd'; setTimeout(() => (knop.textContent = oud), 2000); } else meld(melding, false, 3000);
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (stand.plant || stand.zone)) kies({}); });

// ── Lijsten onder het plan ──
for (const [k, v] of Object.entries(TEKST)) { const h = document.getElementById(k); if (h) h.textContent = v; }
for (const z of ZONES) $('#plekkenlijst').append(maak(`<li><button type="button" data-zone="${z.id}"><span class="bol">${z.nr}</span><h3>${z.naam}</h3></button><p>${z.tekst}</p></li>`));

const LIJST = { alles: ['Alles', () => true], wens: ['Jullie wensenlijst', (s) => PLANTEN[s].wens], koop: ['Nog te kopen', (s) => teKopen(s) > 0], extra: ['Door mij toegevoegd', (s) => !PLANTEN[s].wens && !PLANTEN[s].heeft && !PLANTEN[s].bestaand], giftig: ['Giftig', (s) => PLANTEN[s].giftig], hond: ['Oppassen met een hond', (s) => oppassen(PLANTEN[s])] };
function lijst(k) {
  const h = $('#plantenlijst');
  h.replaceChildren();
  for (const [so, titel] of Object.entries(SOORTEN)) {
    const rij = inPlan.filter((s) => PLANTEN[s].soort === so && LIJST[k][1](s));
    if (!rij.length) continue;
    const d = maak(`<div class="soort"><div><h3>${titel}</h3><div class="maandletters" aria-hidden="true">${letters}</div></div></div>`);
    for (const s of rij) {
      const p = PLANTEN[s];
      d.append(maak(`<details class="rij"><summary><span class="stip" style="background:${p.bloei?.kl ?? p.vrucht?.kl ?? p.kleur}"></span><span class="plantnaam">${p.naam}<small>${p.naam === p.latijn ? '' : p.latijn}</small></span>${strook(p)}<span class="aantal">${koopregel(s)}</span></summary>
        <div class="meer">${feiten(s, true)}<div>${p.giftig ? `<p class="waarschuwing">${p.giftig}</p>` : ''}<button type="button" class="knop licht" data-plant="${s}">Toon in het plan</button></div></div></details>`));
    }
    h.append(d);
  }
}
for (const [k, [naam]] of Object.entries(LIJST)) $('#lijstfilters').append(maak(`<button type="button" class="chip" data-lijst="${k}" aria-pressed="${k === 'alles'}">${naam}</button>`));
$('#lijstfilters').addEventListener('click', (e) => {
  if (!e.target.dataset.lijst) return;
  for (const b of $('#lijstfilters').children) b.setAttribute('aria-pressed', b === e.target);
  lijst(e.target.dataset.lijst);
});
$('#kopieer').addEventListener('click', (e) => {
  const regels = Object.entries(SOORTEN).map(([so, t]) => {
    const r = inPlan.filter((s) => PLANTEN[s].soort === so && teKopen(s));
    return r.length ? `${t.toUpperCase()}\n${r.map((s) => `${teKopen(s)} × ${PLANTEN[s].naam} (${PLANTEN[s].latijn}): ${PLANTEN[s].ras}`).join('\n')}` : '';
  }).filter(Boolean);
  regels.push(`VERDER NODIG\n${MATERIAAL.join('\n')}`);
  kopieer(regels.join('\n\n'), '', e.target);
});

// ── Moestuin ──
const maandrij = (r) => r.map((m) => MAANDEN[m - 1]).join(', ');
const zaaistrook = (g) => `<span class="strook" style="--bloei:#3F8FA3" role="img" aria-label="zaaien in ${maandrij(g.zaai)}${g.oogst.length ? `; oogst in ${maandrij(g.oogst)}` : ''}">${
  MAANDEN.map((_, i) => `<i class="${g.zaai.includes(i + 1) ? 'b ' : ''}${g.oogst.includes(i + 1) ? 'o' : ''}"></i>`).join('')}</span>`;
for (const b of MOESTUIN) {
  const d = maak(`<div class="soort"><div><h3>${b.bak}</h3><div class="maandletters" aria-hidden="true">${letters}</div></div></div>`);
  for (const g of b.gewas) d.append(maak(`<details class="rij"><summary><span class="stip" style="background:${g.kl}"></span><span class="plantnaam">${g.naam}${g.kern ? ' <span class="kernzaad" role="img" aria-label="goed om mee te beginnen">★</span>' : ''}<small>${g.ras}</small></span>${zaaistrook(g)}<span class="aantal">${g.start}</span></summary><div class="meer"><p>${g.hoe}</p></div></details>`));
  $('#zaailijst').append(d);
}
for (const t of BASIS) $('#basis').append(maak(`<li>${t}</li>`));
$('#kopieer-zaad').addEventListener('click', (e) => kopieer(`ZADEN (★ = om mee te beginnen)\n${MOESTUIN.map((b) => `\n${b.bak}\n${b.gewas.map((g) => `${g.kern ? '★ ' : ''}${g.naam}: ${g.ras}, zaaien ${g.start}`).join('\n')}`).join('\n')}`, '', e.target));

for (const k of KANTEN) {
  const top = 2.6;
  $('#kanten').append(maak(`<article class="kant"><h3>${k.naam}</h3><p>${k.tekst}</p>
    <div class="hoogtes">${['bij aanplant', 'na 3 jaar', 'volgroeid'].map((t, i) => `<div><i style="height:${Math.round((k.h[i] / top) * 84)}px"></i><b>${nl(k.h[i])} m</b>${t}</div>`).join('')}</div>
    ${k.blik ? `<button type="button" class="knop" data-blik="${k.blik}">${k.knop}</button>` : ''}</article>`));
}
for (let m = 1; m <= 12; m++) $('#jaar').append(maak(`<li><h3>${MAANDEN[m - 1]}<span>${TAKEN[m].uur}</span></h3><ul class="taken">${TAKEN[m].taken.map((t) => `<li>${t}</li>`).join('')}</ul></li>`));
for (const f of FASEN) $('#fasen').append(maak(`<li><span class="wanneer">${f.wanneer}</span><div><h3>${f.naam}</h3><p>${f.tekst}</p><ul>${f.punten.map((p) => `<li>${p}</li>`).join('')}</ul></div></li>`));

lijst('alles');
zetMaand(6);
if (Object.keys(schuif).length && location.hash.startsWith('#eigen')) meld('Je bekijkt een aangepaste versie van het plan.', false, 4000);
