// Het ontwerp op ware maat, in meters.
//
// u loopt van de straat (min) naar achteren (plus), v van zuid (min) naar noord (plus).
// Alle maten zijn afgerond en bij benadering.
import { zonnestand, afstandLijn, binnen } from './basis.js';
import { PLANTEN } from './planten.js';

// ── Oriëntatie ──
const NAAR_ACHTER = [-0.9205, -0.3907]; // richting van u in [oost, noord]
const NAAR_NOORD = [-0.3907, 0.9205]; // richting van v in [oost, noord]
const draai = (oost, noord) => [oost * NAAR_ACHTER[0] + noord * NAAR_ACHTER[1], oost * NAAR_NOORD[0] + noord * NAAR_NOORD[1]];
export const noordInPlan = () => draai(0, 1);
export function zonInPlan(maand, uur) {
  const z = zonnestand(maand, uur, 52.2, 5.5); // midden van Nederland
  const [u, v] = draai(z.oost, z.noord);
  return { hoogte: z.hoogte, u, v };
}

// ── Perceel ──
export const PERCEEL = [[-12.6, -5.9], [36.3, -6.6], [37, 4.6], [-12.6, 9.8]];
const noordgrens = (u) => 9.8 - 0.105 * (u + 12.6);
const zuidgrens = (u) => -5.9 - 0.0143 * (u + 12.6);

export const KADER = {
  liggend: { u0: -13, u1: 37, v0: -6.6, v1: 9.8, breed: 52.5, hoog: 21 },
  staand: { u0: -17.5, u1: 39, v0: -9, v1: 11.5 },
};

export const GEBOUWEN = [
  { id: 'huis', naam: 'huis', eigen: true, goot: 3, h: 6.6, label: [-2.6, -1.8], muur: '#A8644F', dak: '#454B4F',
    pts: [[-8.4, -3.2], [3.2, -3.2], [3.1, 4.3], [-1.7, 4.3], [-1.7, 3.6], [-4.3, 3.6], [-4.3, 2.8], [-8.4, 2.8]],
    dakvlak: [[-8.4, -3.2], [3.2, -3.2], [3.2, 2.9], [-8.4, 2.9]], nok: [[-8.4, -0.15], [3.2, -0.15]],
    plat: [[-4.3, 2.8], [3.12, 2.8], [3.1, 4.3], [-1.7, 4.3], [-1.7, 3.6], [-4.3, 3.6]],
    ramen: [[-8.42, -1.7, 0.7, 0.06, 1.8, 1.5], [-8.42, 1.4, 0.7, 0.06, 1.3, 1.5], [3.22, -1, 0.1, 0.06, 3, 2.2], [-6, -3.22, 0.9, 1.2, 0.06, 1.2], [-1, -3.22, 0.9, 1.6, 0.06, 1.2], [-6.6, 2.82, 0.05, 1, 0.06, 2.1, '#2F4B3C']] },
  { id: 'overkapping', eigen: true, open: true, goot: 2.7, h: 2.7, pts: [[3.2, -3.3], [7.2, -3.3], [7.2, 2.8], [3.2, 2.8]], dak: '#7C8488' },
  { id: 'garage', naam: 'garage', eigen: true, goot: 2.6, h: 4.3, label: [26, 0.7], pts: [[21.9, -1.1], [29.6, -1.8], [30.1, 4.2], [22.4, 4.9]], nok: [[22.15, 1.9], [29.85, 1.2]], muur: '#A8644F', dak: '#4B5256',
    ramen: [[21.98, 1.5, 0, 0.1, 2.6, 2.2, '#5C666B']] },
  { id: 'buur-zuid', naam: 'buren', goot: 3.2, h: 7, pts: [[-8.1, -17.2], [5.3, -17.2], [5.3, -10.05], [-8.1, -10.05]], nok: [[-8.1, -13.6], [5.3, -13.6]] },
  { id: 'buur-zuid-schuur', goot: 2.6, h: 4.4, pts: [[11.6, -17.1], [18.4, -17.1], [18.4, -12.1], [11.6, -12.1]], nok: [[11.6, -14.6], [18.4, -14.6]] },
  { id: 'buur-noord', naam: 'buren', goot: 3, h: 6.5, pts: [[-8.4, 17.8], [2.4, 17.6], [2.4, 24.1], [-8.4, 24]], nok: [[-8.4, 21], [2.4, 20.9]], dak: '#B0714F' },
  { id: 'buur-noord-schuur', goot: 2.6, h: 4.6, pts: [[7.2, 15.7], [17.4, 16.2], [17, 24.1], [6.8, 23.6]], nok: [[7, 19.7], [17.2, 20.1]] },
  { id: 'buur-achter', goot: 2.2, h: 3.4, pts: [[38, -7], [42.9, -7], [42.3, 0.6], [38.3, 0.6]], nok: [[40.4, -7], [40.3, 0.6]] },
];

export const WEGEN = [
  { soort: 'rijweg', breed: 7, pts: [[-24.5, -45], [-24.7, 0], [-25, 45]] },
  { soort: 'fietspad', breed: 3, pts: [[-16.3, -45], [-16.2, 0], [-14.6, 14], [-12.4, 30], [-12.2, 45]] },
  { soort: 'erf', breed: 4.2, pts: [[-14.6, -8.3], [8, -8.6], [20, -9.6], [27, -11]] },
];

// ── Ondergrond ──
export const VLAKKEN = [
  { id: 'oprit', soort: 'oprit', pts: [[-12.6, 5.1], [-9.3, 4.9], [-9.3, 2.8], [-4.3, 2.8], [-4.3, 3.6], [-1.7, 3.6], [-1.7, 4.3], [3.05, 4.3], [3.05, 2.7], [7.3, 2.7], [7.3, 3.8], [10.4, 3.7], [15.5, 2.9], [19.5, 1.7], [21.95, -0.4], [22.4, 4.9], [21.9, 5.35], [7.6, noordgrens(7.6) - 0.85], [7.6, noordgrens(7.6) - 0.05], [-3, noordgrens(-3) - 0.05], [-3, 7.55], [-9.9, 8.3], [-9.9, noordgrens(-9.9) - 0.05], [-12.6, 9.7]] },
  { id: 'rand-olijfwilg', soort: 'border', pts: [[-9.9, 8.3], [-3, 7.55], [-3, 8.7], [-9.9, 9.42]] },
  { id: 'rand-klim', soort: 'border', pts: [[7.6, 6.8], [21.9, 5.32], [21.9, 6.12], [7.6, 7.6]] },
  { id: 'voortuin', soort: 'border', pts: [[-12.3, -5.5], [-9.3, -5.5], [-9.3, 4.9], [-12.3, 5.05]] },
  { id: 'pad-huis', soort: 'schors', pts: [[-9.3, -5.45], [10.3, -5.75], [10.3, -4.75], [-8.45, -4.55], [-8.45, 2.8], [-9.3, 2.8]] },
  { id: 'bessenbed', soort: 'dennenschors', pts: [[-8.4, -4.55], [2.4, -4.65], [2.4, -3.25], [-8.4, -3.2]] },
  { id: 'terras', soort: 'terras', pts: [[3.05, -4.7], [10.3, -4.75], [10.3, 2.5], [7.3, 2.5], [7.3, 2.8], [3.05, 2.8]] },
  { id: 'terrasrand', soort: 'border', pts: [[7.35, 2.5], [10.75, 2.5], [10.75, -1.7], [10.3, -1.7], [10.3, 3.65], [7.35, 3.75]] },
  { id: 'vlinderrand', soort: 'border', pts: [[10.3, 3.65], [15.5, 2.85], [19.5, 1.65], [21.9, -0.4], [21.9, -1.1], [20.2, -0.2], [18, 0.4], [15, 0.7], [13.6, -0.9], [12.4, -1.35], [10.75, -1.1], [10.3, -0.5]] },
  { id: 'boomrand', soort: 'klaver', pts: [[10.35, -5.75], [22.4, -5.9], [22.4, -4.2], [20.6, -3.1], [18, -2.85], [15, -2.75], [12.6, -2.85], [11.8, -4.2], [10.35, -4.4]] },
  { id: 'gazon', soort: 'gazon', rond: true, pts: [[10.7, -1.75], [12.4, -1.5], [13.8, -1], [15.2, 0.55], [18, 0.25], [20.2, -0.4], [21.3, -1.5], [21.6, -2.6], [20.4, -2.95], [18, -2.7], [15, -2.6], [12.6, -2.7], [11.2, -3.6], [10.5, -2.9]] },
  { id: 'wadi', soort: 'wadi', rond: true, pts: [[21.7, -1.35], [21.3, -0.85], [20.6, -0.9], [20.35, -1.45], [20.8, -1.95], [21.5, -1.9]] },
  { id: 'tunnelpad', soort: 'schors', pts: [[22, -4], [30.4, -4.4], [30.4, -2.9], [27.2, -2.75], [22, -2.4]] },
  { id: 'muurbed', soort: 'border', pts: [[22.2, -1.2], [29.65, -1.85], [29.9, -3.1], [27.2, -2.75], [22, -2.4]] },
  { id: 'haagbed', soort: 'klaver', pts: [[22.4, -5.9], [30.2, -6], [30.2, -4.4], [22.4, -4.05]] },
  { id: 'achterhof', soort: 'schors', pts: [[29.75, -1.85], [29.95, 1.3], [36.15, 1.3], [35.95, -5.95], [30.2, -6], [30.2, -2.5]] },
  { id: 'achtergras', soort: 'gazon', pts: [[29.95, 1.3], [30.1, 4.2], [30.2, noordgrens(30.2) - 0.15], [36.3, noordgrens(36.3) - 0.15], [36.15, 1.3]] },
  { id: 'frambozenbed', soort: 'border', pts: [[30.6, 5.05], [33.6, 4.75], [33.6, 4], [30.6, 4.3]] },
  { id: 'krentenbed', soort: 'klaver', rond: true, pts: [[33.7, 4.4], [35.4, 4.3], [35.8, 2.9], [35.4, 1.5], [33.9, 1.5], [33.4, 2.9]] },
];

// ── Bouwsels ── (b = maat in de u-richting, d = maat in de v-richting)
export const BOUWSELS = [
  { id: 'tafel', soort: 'tafel', u: 5.3, v: -0.3, b: 1, d: 2.2 },
  { id: 'spiraal', soort: 'spiraal', u: 12.3, v: 0.35, b: 2.1, d: 2.1 },
  { id: 'theebak', soort: 'bak', leeg: true, u: 9.75, v: -4.25, b: 0.9, d: 0.9 },
  { id: 'kas', soort: 'kas', u: 33.45, v: -4.2, b: 3.8, d: 2.5 },
  { id: 'bak-1', soort: 'bak', u: 31.65, v: -0.85, b: 1.1, d: 2.2 },
  { id: 'bak-2', soort: 'bak', u: 33.25, v: -0.85, b: 1.1, d: 2.2 },
  { id: 'bak-3', soort: 'bak', u: 34.85, v: -0.85, b: 1.1, d: 2.2 },
  { id: 'avondbank', soort: 'bank', u: 30.4, v: 2.7, b: 0.5, d: 1.9 },
  { id: 'ton-achter', soort: 'ton', u: 30.15, v: -2.35, b: 0.6, d: 0.6 },
  { id: 'ton-terras', soort: 'ton', u: 2.75, v: -3.75, b: 0.6, d: 0.6 },
  { id: 'compost', soort: 'compost', u: 35.75, v: 0.95, b: 0.8, d: 0.9 },
  { id: 'tunnel', soort: 'boog', langs: 'u', u: 24.1, v: -3.25, b: 2.8, d: 1.7 },
  { id: 'hangmat', soort: 'hangmat', u: 16.6, v: -1, b: 3, d: 0.7 },
  // Staan er al: de schutting op de noordgrens en de poort bij de hoek van huis en overkapping (hoogtes geschat)
  { id: 'schutting', soort: 'schutting', van: [36.9, noordgrens(36.9)], naar: [-3, noordgrens(-3)], h: 1.8, naam: 'schutting', label: [25.8, noordgrens(25.8) + 0.65] },
  { id: 'poort', soort: 'poort', van: [3.15, 4.35], naar: [3.15, noordgrens(3.15) - 0.05], h: 1.5, naam: 'poort', label: [0.1, 6.7] },
  { id: 'pot-1', soort: 'pot', u: -8, v: 3.15, b: 0.45, d: 0.45 },
  { id: 'pot-2', soort: 'pot', u: -5.5, v: 3.15, b: 0.45, d: 0.45 },
  { id: 'pot-3', soort: 'pot', u: -4.8, v: 3.2, b: 0.38, d: 0.38 },
  ...[[10.9, -2.5], [11.6, -2.35], [12.4, -2.2], [13.2, -2.15], [14, -2.1], [14.9, -2.05], [15.8, -2.05], [16.7, -2.15], [17.6, -2.25], [18.5, -2.3], [19.4, -2.35], [20.3, -2.5], [21.1, -2.8]].map(([u, v], i) => ({ id: 'stap-' + i, soort: 'stap', u, v, b: 0.44, d: 0.44 })),
];

// ── Planten ──
const reeks = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / (n - 1), a[1] + ((b[1] - a[1]) * i) / (n - 1)]);
const plek = (id, sp, ...pts) => ({ id, sp, pts });
const extra = (item, meer) => ({ ...item, ...meer });

export const ITEMS = [
  // Hagen die er al staan
  plek('haag-straat', 'beuk', ...reeks([-12.55, -5.5], [-12.55, 4.7], 21)),
  plek('haag-zuid', 'beuk', ...Array.from({ length: 97 }, (_, i) => [-12 + i * 0.5, zuidgrens(-12 + i * 0.5) + 0.35])),
  plek('haag-achter', 'beuk', ...reeks([36.05, -5.9], [36.6, 4.3], 21)),

  // 1 · Kijktuin
  plek('rodo-1', 'rododendron', [-11.2, -4.35]),
  plek('rodo-2', 'rododendron', [-11.3, -2.35]),
  plek('rodo-3', 'rododendron', [-11.3, 1.95]),
  plek('rodo-4', 'rododendron', [-11.1, 3.85]),
  plek('magnolia', 'magnolia', [-10.75, -0.25]),
  plek('pioen-1', 'pioen', [-9.85, -4.5], [-9.8, -3.55], [-9.85, -2.6]),
  plek('pioen-2', 'pioen', [-9.85, 2.9], [-9.8, 3.8], [-9.8, 1.9]),
  plek('iris-2', 'iris', [-9.65, -1.95], [-9.7, -1.4], [-10.1, -1.75]),
  plek('ger-voor', 'geranium', ...[[-10.3, -3.95], [-10.45, -3.1], [-10.35, -5], [-9.75, -0.7], [-9.7, 0.05], [-9.75, 0.75], [-10.4, 0.6], [-10.35, 3.3], [-10.3, 4.4], [-10.4, 2.6], [-11.7, 0.65], [-11.75, -1.05], [-10.4, -1.75], [-11.8, -3.35], [-11.85, 2.9], [-9.7, 4.5], [-9.75, -5.1], [-11.9, 4.75]]),
  plek('narcis-1', 'narcis', ...[[-11.9, -3.3], [-11.7, -3.4], [-11.95, 0.1], [-11.7, -0.1], [-11.9, 0.35], [-10.9, 0.75], [-10.6, 0.9], [-11.2, 0.95], [-10, -5.25], [-10.6, -5.2], [-11, -5.3], [-10.8, 2.9]]),
  plek('narcis-2', 'narcis', ...reeks([-9.5, 8.52], [-3.4, 7.9], 12)),
  plek('tulp-1', 'tulp', ...[[-9.5, -4.95], [-9.55, -4], [-9.5, -3.05], [-9.45, -2.2], [-9.5, -1], [-9.45, -0.35], [-9.5, 0.4], [-9.45, 1.0], [-9.5, 2.5], [-9.45, 3.35], [-9.5, 4.25], [-9.9, 4.55]]),
  extra(plek('ranonkel', 'ranonkel', [-8, 3.15], [-5.5, 3.15], [-4.8, 3.2]), { y: 0.4 }),

  // 2 · Groene oprit
  plek('iris-1', 'iris', ...[-9.1, -7.9, -6.7, -5.5, -4.3].map((u) => [u, noordgrens(u) - 0.98])),
  plek('olijfwilg', 'olijfwilg', ...Array.from({ length: 13 }, (_, i) => [-9.5 + i * 0.5, noordgrens(-9.5 + i * 0.5) - 0.5])),
  extra(plek('jasmijn-1', 'jasmijn', [8.6, noordgrens(8.6) - 0.5]), { leun: 0.32 }),
  extra(plek('clematis-1', 'clematis', [10.5, noordgrens(10.5) - 0.5]), { leun: 0.32 }),
  extra(plek('jasmijn-2', 'jasmijn', [12.4, noordgrens(12.4) - 0.5]), { leun: 0.32 }),
  extra(plek('clematis-2', 'clematis', [14.3, noordgrens(14.3) - 0.5]), { leun: 0.32 }),
  extra(plek('jasmijn-3', 'jasmijn', [16.2, noordgrens(16.2) - 0.5]), { leun: 0.32 }),
  extra(plek('clematis-3', 'clematis', [18.1, noordgrens(18.1) - 0.5]), { leun: 0.32 }),
  extra(plek('jasmijn-4', 'jasmijn', [20, noordgrens(20) - 0.5]), { leun: 0.32 }),
  plek('ger-oprit', 'geranium', ...[9.5, 11.4, 13.3, 15.2, 17.1, 19].map((u) => [u, noordgrens(u) - 0.62])),

  // 3 · Bessenpad
  plek('honingbes', 'honingbes', [-7.6, -3.95], [-6.1, -3.95]),
  plek('blauwebes', 'blauwebes', [-4.6, -3.95], [-3.25, -3.95], [-1.9, -3.95], [-0.55, -3.95], [0.8, -3.95]),
  plek('aardbei-pad', 'bosaardbei', ...reeks([-8.1, -4.5], [2, -4.6], 15)),

  // 4 · Terras
  plek('hibiscus', 'hibiscus', [8.15, 3.05], [9.7, 3.05]),
  plek('lavendel', 'lavendel', ...reeks([10.52, -1.4], [10.52, 2.25], 9)),
  extra(plek('munt', 'munt', [9.55, -4.45], [9.95, -4.45], [9.55, -4.05], [9.95, -4.05]), { y: 0.42 }),

  // 5 · Pluktuin
  plek('peer', 'peer', [12.4, -4]),
  plek('nashi', 'nashi', [15.2, -4.05]),
  plek('appel-1', 'appel', [18, -4.1]),
  plek('appel-2', 'appel', [20.85, -4.15]),
  plek('pruim', 'pruim', [15.3, 1.5]),
  plek('moerbei', 'moerbei', [18.7, -0.75]),
  extra(plek('salie', 'salie', [12.3, 0.35], [12.55, 0.7], [12, 0.75]), { y: 0.55 }),
  extra(plek('bieslook', 'bieslook', [11.6, 0.1], [11.55, 0.5], [11.75, -0.25], [12.1, -0.45], [12.5, -0.45]), { y: 0.25 }),
  plek('melisse', 'melisse', [11.4, 1.9], [12.1, 2.1], [12.8, 1.95]),
  plek('vlinder-1', 'vlinderstruik', [13.6, 2.15]),
  plek('vlinder-2', 'vlinderstruik', [17.5, 1.3]),
  plek('ger-vlinder', 'geranium', ...[[14.6, 2.3], [15.4, 2.5], [16.3, 2.45], [18.3, 1.8], [19.9, 0.7], [20.6, 0.1], [21.3, -0.35], [14.6, 1.5]]),
  plek('echinacea', 'echinacea', [13.8, 0.55], [14.1, 1], [13.5, 1], [16.5, 1], [16.7, 1.6], [16.2, 1.95], [18.5, 1.1], [18.8, 1.55], [19.2, 1.1]),
  plek('calendula-1', 'calendula', [13.3, -0.45], [13.7, -0.1], [13.4, 0.2], [14.3, 0.45], [11.1, -0.7], [11.4, -0.95], [11, 2.5], [11.6, 2.75], [12.4, 2.75]),
  plek('aardbei-boom', 'bosaardbei', ...[[11.9, -5], [12.9, -5.05], [13.7, -4.6], [13.9, -3.6], [14.3, -5.1], [15.4, -5.15], [16.4, -4.9], [16.6, -3.6], [17.3, -5.2], [18.4, -5.2], [19.3, -4.8], [19.5, -3.7], [20.2, -5.2], [21.3, -5.3], [22, -4.9], [12.4, -3.1], [15.2, -3.05], [18, -3.15]]),
  plek('heemst', 'heemst', [20.75, -1.4], [21.25, -1.15], [21.3, -1.65]),

  // 6 · Snoeptunnel
  ...[[23.2, -4.15], [25, -4.15], [23.2, -2.35], [25, -2.35]].map((p, i) => extra(plek('wijnbes-' + (i + 1), 'wijnbes', p), { muur: 'u', boog: [p[1] < -3.25 ? 1 : -1, 0.85] })),
  plek('stokroos', 'stokroos', [26, -2.05], [26.5, -2.2], [27, -2.05], [25.5, -1.9], [27.45, -2.25]),
  plek('vijg', 'vijg', [28.6, -2.85]),
  plek('aardbei-haag', 'bosaardbei', ...reeks([23, -4.85], [29.8, -5], 11)),

  // 7 · Kas en moestuin
  plek('oost-1', 'oostindische', [31.65, -2.2], [33.25, -2.2], [34.85, -2.2]),
  plek('calendula-2', 'calendula', [31.2, 0.5], [32.1, 0.5], [32.8, 0.5], [33.7, 0.5], [34.4, 0.5]),

  // 8 · Avondbank
  plek('framboos', 'framboos', ...reeks([30.85, 4.62], [33.35, 4.36], 7)),
  plek('krent', 'krent', [34.55, 2.65]),
];

// ── Plekken ──
export const ZONES = [
  { id: 'kijktuin', nr: 1, naam: 'Kijktuin', u: -10.9, v: -3.3, kijk: [-9.5, -0.2, 2.6], blik: 'raam',
    planten: ['rododendron', 'magnolia', 'pioen', 'iris', 'narcis', 'tulp', 'ranonkel', 'geranium'],
    tekst: 'Vier rododendrons en een magnolia vormen een groene muur achter de beukenhaag. De rododendrons houden ook in de winter hun blad en passen bij jullie zure zandgrond. Bollen openen het jaar, daarna volgen irissen, pioenen en de geranium. Al het giftige van de lijst staat hier en langs de oprit, zodat je achter onbezorgd kunt plukken.' },
  { id: 'oprit', nr: 2, naam: 'Groene oprit', u: 5, v: 6.6, kijk: [5, 5, 2.2], blik: 'oprit',
    planten: ['jasmijn', 'clematis', 'olijfwilg', 'iris', 'narcis', 'geranium'],
    tekst: 'De oprit blijft ruim 3 meter breed en ook de poort blijft. Voorbij de poort klimmen jasmijn en clematis tegen de schutting, vanuit een smalle strook grond. Die ligt vol in de zon en dat houdt de jasmijn in leven. Vooraan sluit een haag van olijfwilg het gat naar de weg, met irissen en narcissen aan de voet.' },
  { id: 'bessenpad', nr: 3, naam: 'Bessenpad', u: -3, v: -5, kijk: [-1.5, -3.5, 2.8], blik: 'bessen',
    planten: ['honingbes', 'blauwebes', 'bosaardbei'],
    tekst: 'De smalle strook langs het huis wordt een snoeproute van voor naar achter. Jullie twee honingbessen beginnen in mei, de blauwe bessen gaan door tot september. Op de grond ligt schors, dus je loopt er het hele jaar droog.' },
  { id: 'terras', nr: 4, naam: 'Terras', u: 8.6, v: 0.6, kijk: [8, -0.5, 2.6], blik: 'terras',
    planten: ['hibiscus', 'lavendel', 'munt'],
    tekst: 'Het overdekte terras blijft zoals het is. Lavendel trekt een geurende lijn langs de rand en twee hibiscussen houden de auto uit zicht. De munt staat in een bak naast de deur, zodat hij niet kan woekeren.' },
  { id: 'pluktuin', nr: 5, naam: 'Pluktuin', u: 14.6, v: -1.15, kijk: [16, -1, 2.2], blik: 'pluktuin',
    planten: ['peer', 'nashi', 'appel', 'pruim', 'moerbei', 'salie', 'bieslook', 'melisse', 'echinacea', 'calendula', 'vlinderstruik', 'geranium', 'bosaardbei', 'heemst'],
    tekst: 'Zes fruitbomen rond een klein klavergazon, met stapstenen en een hangmat ertussen. Ook onder de bomen groeit klaver met bosaardbei: dat blijft groen, voedt de grond en houdt onkruid weg. De bomen staan in een rij langs de zuidhaag en schermen zo de buren af. Bij het terras ligt een kruidenspiraal. Regenwater van het garagedak loopt naar een ondiepe kuil, waar de heemst zijn vochtige grond krijgt.' },
  { id: 'tunnel', nr: 6, naam: 'Snoeptunnel', u: 25.9, v: -3.35, kijk: [25.5, -2.5, 2.8], blik: 'tunnel',
    planten: ['wijnbes', 'stokroos', 'vijg', 'bosaardbei'],
    tekst: 'Naast de garage loop je onder een boog vol wijnbessen door. Pas daarachter zie je de moestuin. De garagemuur ligt op het zuiden, krijgt in juni zo’n 12 uur zon en houdt warmte vast: de beste plek van de tuin voor jullie vijg, met stokrozen ernaast.' },
  { id: 'kas', nr: 7, naam: 'Kas en moestuin', u: 33.25, v: -2.45, kijk: [33, -2.2, 2.8], blik: 'kas',
    planten: ['oostindische', 'calendula'],
    tekst: 'Op de plek van de blokhut komt een kas van 2,5 bij 3,8 meter. Als de vloer van de blokhut goed is, kan de kas daarop staan. Drie hoge bakken geven samen ruim 7 m² moestuin. Oost-Indische kers en goudsbloem lokken bestuivers en zijn zelf ook eetbaar.' },
  { id: 'avondbank', nr: 8, naam: 'Avondbank', u: 31.3, v: 1.95, kijk: [32.5, 1, 2.8], blik: 'bank',
    planten: ['framboos', 'krent'],
    tekst: 'Een bank tegen de achtermuur van de garage, met frambozen binnen handbereik. In juni schijnt de zon hier tot ongeveer negen uur ’s avonds. Het krentenboompje vult de hoek die open kwam te liggen toen het bosje van de buren verdween.' },
];

// ── Kijkpunten in 3D ── [u, v, hoogte]
export const BLIKKEN = {
  vogel: { naam: 'Vogelvlucht', van: [12.8, -27, 33], naar: [12.3, 0.4, 0], smal: { van: [45, 1, 27], naar: [20, 1, 0] } },
  weg: { naam: 'Vanaf de weg', van: [-19.5, -7, 1.7], naar: [-8, 0.5, 1.5] },
  terras: { naam: 'Vanaf het terras', van: [7.4, -0.6, 1.65], naar: [16, -1.6, 1.1] },
  pluktuin: { naam: 'In de pluktuin', van: [21.6, -2.2, 1.7], naar: [13, -0.6, 0.9] },
  tunnel: { naam: 'Snoeptunnel', van: [21.7, -3.2, 1.6], naar: [27, -3.45, 1.35] },
  kas: { naam: 'Kas en moestuin', van: [30.7, 3.4, 2], naar: [33.6, -2.6, 0.6] },
  buren: { naam: 'Vanaf de buren', van: [12.5, 12.6, 1.7], naar: [14.5, 0, 1.4] },
  raam: { naam: 'Kijktuin', verborgen: true, van: [-8.9, 4.4, 1.7], naar: [-11, -2, 0.8] },
  oprit: { naam: 'Oprit', verborgen: true, van: [-13.5, 6.6, 1.7], naar: [6, 5.6, 1.2] },
  bessen: { naam: 'Bessenpad', verborgen: true, van: [-9.2, -4.9, 1.7], naar: [-2, -4.3, 0.9] },
  bank: { naam: 'Avondbank', verborgen: true, van: [35.3, 0.2, 1.8], naar: [30.6, 2.9, 0.8] },
};

// ── Afstand tot de buren ── (Burgerlijk Wetboek 5:42; aan de straatkant geldt geen afstand)
const NORM = { boom: 2, meerstam: 2, struik: 0.5, haag: 0.5, klim: 0.5, stok: 0.5 };
export function erfafstand(item, d = [0, 0]) {
  const p = PLANTEN[item.sp], norm = p.bestaand ? 0 : NORM[p.vorm] ?? 0;
  let afstand = Infinity, in_ = true;
  for (const q of item.pts) {
    const x = [q[0] + d[0], q[1] + d[1]];
    if (!binnen(x, PERCEEL)) in_ = false;
    for (let i = 0; i < 3; i++) afstand = Math.min(afstand, afstandLijn(x, PERCEEL[i], PERCEEL[i + 1]));
  }
  return { afstand, norm, ok: in_ && afstand >= norm - 0.005, binnen: in_ };
}

// ── Wat er naast planten nodig is ──
const oppervlak = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const som = (...soorten) => Math.round(VLAKKEN.filter((v) => soorten.includes(v.soort)).reduce((s, v) => s + oppervlak(v.pts), 0));
export const MATERIAAL = [
  `Klaverzaad (witte klaver en microklaver) voor ongeveer ${som('gazon', 'klaver')} m²`,
  `Boomschors voor ongeveer ${som('schors')} m² pad, laag van 7 cm`,
  `Dennenschors voor ongeveer ${som('dennenschors')} m² bij de blauwe bessen`,
  'Spandraad en schroefogen voor klimplanten langs ongeveer 13 meter schutting',
  `${BOUWSELS.filter((b) => b.soort === 'bak' && !b.leeg).length} moestuinbakken van 110 bij 220 cm en 1 bak van 90 bij 90 cm voor munt`,
  'Kas van 2,5 bij 3,8 m', 'Rozenbogen voor een tunnel van 2,8 m lang en 1,7 m breed',
  `${BOUWSELS.filter((b) => b.soort === 'stap').length} stapstenen, 2 regentonnen, compost en kalk`,
];
