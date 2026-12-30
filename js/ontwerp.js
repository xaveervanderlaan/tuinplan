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
    ramen: [[-8.42, -1.7, 0.7, 0.06, 1.8, 1.5], [-8.42, 1.4, 0.7, 0.06, 1.3, 1.5], [3.22, -1, 0.1, 0.06, 3, 2.2], [-6, -3.22, 0.9, 1.2, 0.06, 1.2], [-1, -3.22, 0.9, 1.6, 0.06, 1.2], [-5.15, 2.82, 0.9, 1, 0.06, 1.2],
      [-2.9, 3.62, 0.05, 1, 0.06, 2.1, '#2F4B3C']] /* de laatste is de voordeur */ },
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
  { id: 'oprit', soort: 'oprit', pts: [[-12.6, 5.1], [-9.3, 4.9], [-9.3, 2.8], [-4.3, 2.8], [-4.3, 3.6], [-1.7, 3.6], [-1.7, 4.3], [3.05, 4.3], [3.05, 2.7], [7.3, 2.7], [7.3, 2.45], [10.35, 2.45], [10.35, 3.7], [15.5, 2.9], [19.5, 1.7], [21.95, -0.4], [22.4, 4.9], [21.9, 5.35], [11.4, noordgrens(11.4) - 0.85], [11.4, noordgrens(11.4) - 0.05], [-12.6, 9.75]] },
  // Het groen onder de bloesemboom naast het huis
  { id: 'bloesembed', soort: 'border', pts: [[-9.3, 2.8], [-6.15, 2.8], [-6.15, 4.6], [-6.7, 5.15], [-9.3, 5.15]] },
  { id: 'rand-klim', soort: 'border', pts: [[11.4, 6.41], [21.9, 5.32], [21.9, 6.12], [11.4, 7.21]] },
  { id: 'voortuin', soort: 'border', pts: [[-12.3, -5.5], [-9.3, -5.5], [-9.3, 4.9], [-12.3, 5.05]] },
  { id: 'pad-huis', soort: 'schors', pts: [[-9.3, -5.45], [10.3, -5.75], [10.3, -4.75], [-8.45, -4.55], [-8.45, 2.8], [-9.3, 2.8]] },
  { id: 'bessenbed', soort: 'dennenschors', pts: [[-8.4, -4.55], [2.4, -4.65], [2.4, -3.25], [-8.4, -3.2]] },
  { id: 'terras', soort: 'terras', pts: [[3.05, -4.7], [10.3, -4.75], [10.3, 2.5], [7.3, 2.5], [7.3, 2.8], [3.05, 2.8]] },
  { id: 'terrasrand', soort: 'border', pts: [[10.3, -1.7], [10.75, -1.7], [10.75, 3.58], [10.3, 3.65]] },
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
  { id: 'auto', soort: 'auto', u: 8.35, v: 0, b: 1.8, d: 4.4 },
  // Voor de schuurdeuren, schuin zoals de oprit loopt (draai in graden)
  { id: 'auto-2', soort: 'auto', u: 19.45, v: 2.85, b: 4.4, d: 1.8, draai: -20, kleur: '#C3C8C6' },
  { id: 'hangmat', soort: 'hangmat', u: 16.6, v: -1, b: 3, d: 0.7 },
  // Staan er al: de schutting achteraan, de haag van de buren in het midden (zie ITEMS), hun lage hekje vooraan en de poort (hoogtes geschat)
  { id: 'schutting', soort: 'schutting', van: [36.9, noordgrens(36.9)], naar: [15, noordgrens(15)], h: 1.8, naam: 'schutting', label: [25.8, noordgrens(25.8) + 0.65] },
  { id: 'hekje', soort: 'schutting', laag: true, van: [-3.2, noordgrens(-3.2) + 0.45], naar: [-12, noordgrens(-12) + 0.45], h: 0.9 },
  { id: 'poort', soort: 'poort', van: [3.15, 4.35], naar: [3.15, noordgrens(3.15) - 0.05], h: 1.5, naam: 'poort', label: [0.1, 6.7] },
  { id: 'pot-1', soort: 'pot', u: -3.85, v: 3.95, b: 0.45, d: 0.45 },
  { id: 'pot-2', soort: 'pot', u: -1.98, v: 4.6, b: 0.45, d: 0.45 },
  { id: 'pot-3', soort: 'pot', u: -4.6, v: 3.1, b: 0.38, d: 0.38 },
  ...[[10.9, -2.5], [11.6, -2.35], [12.4, -2.2], [13.2, -2.15], [14, -2.1], [14.9, -2.05], [15.8, -2.05], [16.7, -2.15], [17.6, -2.25], [18.5, -2.3], [19.4, -2.35], [20.3, -2.5], [21.1, -2.8]].map(([u, v], i) => ({ id: 'stap-' + i, soort: 'stap', u, v, b: 0.44, d: 0.44 })),
];

// ── Planten ──
const reeks = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / (n - 1), a[1] + ((b[1] - a[1]) * i) / (n - 1)]);
const plek = (id, sp, ...pts) => ({ id, sp, pts });
const extra = (item, meer) => ({ ...item, ...meer });

export const ITEMS = [
  // Hagen en bomen die er al staan
  plek('haag-straat', 'beuk', ...reeks([-12.55, -5.5], [-12.55, 4.7], 21)),
  plek('haag-zuid', 'beuk', ...Array.from({ length: 97 }, (_, i) => [-12 + i * 0.5, zuidgrens(-12 + i * 0.5) + 0.35])),
  plek('haag-achter', 'beuk', ...reeks([36.05, -5.9], [36.6, 4.3], 21)),
  plek('haag-buren', 'haagburen', ...Array.from({ length: 36 }, (_, i) => [-2.8 + i * 0.5, noordgrens(-2.8 + i * 0.5) + 0.42])),
  plek('bloesemboom', 'bloesemboom', [-7.1, 4.15]),
  plek('oude-boom', 'oudeboom', [13.8, 1.75]),

  // 1 · Kijktuin
  plek('rodo-1', 'rododendron', [-11.2, -4.35]),
  plek('rodo-2', 'rododendron', [-11.3, -2.35]),
  plek('rodo-3', 'rododendron', [-11.3, 1.95]),
  plek('rodo-4', 'rododendron', [-11.1, 3.85]),
  plek('magnolia', 'magnolia', [-10.75, -0.25]),
  plek('pioen-1', 'pioen', [-9.85, -4.5], [-9.8, -3.55], [-9.85, -2.6]),
  plek('pioen-2', 'pioen', [-9.85, 2.9], [-9.8, 3.8], [-9.8, 1.9]),
  plek('iris-2', 'iris', [-9.65, -1.95], [-9.7, -1.4], [-10.1, -1.75]),
  // Onderlaag in groepjes. Daslook staat bewust ver van de narcissen: hun blad is giftig en lijkt erop
  plek('ger-voor-b', 'geranium', [-9.65, 2.4], [-10.4, 1.75], [-9.75, 3.35]),
  plek('vossenbes', 'vossenbes', [-11.85, -3.35], [-10.4, -3.9], [-10.45, -3.1], [-11.9, 2.9], [-10.35, 3.1], [-10.45, 2.45], [-11.85, 1.1]),
  plek('daslook', 'daslook', [-11.75, -1.15], [-11.4, -0.75], [-11.8, -0.45], [-11.45, -0.1], [-11.8, 0.25], [-11.4, 0.5]),
  plek('daglelie', 'daglelie', [-9.75, -0.75], [-9.7, 0], [-9.75, 0.75]),
  plek('longkruid', 'longkruid', [-10.15, 0.4], [-10.2, -0.6], [-10.15, 1.2]),
  plek('viooltje', 'viooltje', [-9.75, 1.35], [-10.35, -2.2], [-9.75, -2.95], [-9.7, -4.05]),
  plek('vrouwenmantel', 'vrouwenmantel', [-9.8, -5.15], [-10.4, -5.05], [-10.95, -5.2]),
  plek('rabarber', 'rabarber', [-10, 4.45]),
  plek('narcis-1-b', 'narcis', ...[[-11.9, -3.3], [-11.7, -3.4], [-11.9, -4.95], [-11.65, -5.15], [-10.7, 4.7], [-11.1, 4.8], [-11.5, 4.75], [-10.5, 3.75], [-10, -5.25], [-10.6, -5.2], [-11, -5.3], [-10.8, 2.9]]),
  plek('narcis-2-b', 'narcis', ...[[-8.9, 3.3], [-8.6, 3.5], [-8.95, 4.1], [-8.5, 4.6], [-8.1, 4.85], [-7.7, 4.75], [-7.9, 3.3], [-7.3, 3.2], [-6.6, 3.3], [-6.4, 3.9], [-6.45, 4.5], [-7, 4.95]]),
  plek('longkruid-2', 'longkruid', [-8.7, 3.95], [-8, 4], [-7.9, 4.45]),
  plek('viooltje-2', 'viooltje', [-6.6, 4.75], [-7.6, 3.55], [-6.5, 3.6]),
  plek('tulp-1', 'tulp', ...[[-9.5, -4.95], [-9.55, -4], [-9.5, -3.05], [-9.45, -2.2], [-9.5, -1], [-9.45, -0.35], [-9.5, 0.4], [-9.45, 1.0], [-9.5, 2.5], [-9.45, 3.35], [-9.5, 4.0], [-9.55, 1.75]]),
  extra(plek('ranonkel-c', 'ranonkel', [-3.85, 3.95], [-1.98, 4.6], [-4.6, 3.1]), { y: 0.4 }),

  // 2 · Groene oprit
  // De stoofpeer en de honingbessen staan er al: van het huis naar de garage eerst de bessen, dan de peer
  extra(plek('honingbes-b', 'honingbes', [12.75, noordgrens(12.75) - 0.5], [14.1, noordgrens(14.1) - 0.5]), { staat: true }),
  extra(plek('peer-b', 'peer', [19.3, noordgrens(19.3) - 0.5]), { staat: true }),
  plek('iris-1-c', 'iris', ...[11.8, 15, 16.55].map((u) => [u, noordgrens(u) - 0.6])),
  extra(plek('jasmijn-1-b', 'jasmijn', [15.75, noordgrens(15.75) - 0.5]), { leun: 0.32 }),
  extra(plek('clematis-1-b', 'clematis', [17.35, noordgrens(17.35) - 0.5]), { leun: 0.32 }),
  extra(plek('kiwibes', 'kiwibes', [21.2, noordgrens(21.2) - 0.5]), { leun: 0.32 }),
  plek('ger-oprit-c', 'geranium', ...[18.2, 20.2].map((u) => [u, noordgrens(u) - 0.62])),

  // 3 · Bessenpad
  plek('blauwebes-b', 'blauwebes', ...[-7.5, -5.85, -4.2, -2.55, -0.9, 0.75].map((u) => [u, -3.95])),
  plek('aardbei-pad', 'bosaardbei', ...reeks([-8.1, -4.5], [2, -4.6], 15)),

  // 4 · Parkeerplek
  plek('lavendel', 'lavendel', ...reeks([10.52, -1.4], [10.52, 2.25], 9)),
  extra(plek('munt', 'munt', [9.55, -4.45], [9.95, -4.45], [9.55, -4.05], [9.95, -4.05]), { y: 0.42 }),

  // 5 · Pluktuin
  // De pruim staat het verst van de overkapping: gevallen pruimen trekken wespen
  plek('nashi-b', 'nashi', [12.4, -4]),
  plek('appel-1-b', 'appel', [15.2, -4.05]),
  plek('appel-2-b', 'appel', [18, -4.1]),
  plek('pruim-b', 'pruim', [20.85, -4.15]),
  plek('handpeer', 'handpeer', [18.7, -0.8]),
  extra(plek('salie', 'salie', [12.3, 0.35], [12.55, 0.7], [12, 0.75]), { y: 0.55 }),
  extra(plek('bieslook', 'bieslook', [11.6, 0.1], [11.55, 0.5], [11.75, -0.25], [12.1, -0.45], [12.5, -0.45]), { y: 0.25 }),
  plek('melisse', 'melisse', [11.4, 1.9], [12.1, 2.1], [12.8, 1.95]),
  plek('vlinder', 'vlinderstruik', [16, 1.75], [17.7, 1.4]),
  plek('ger-vlinder', 'geranium', ...[[14.6, 2.3], [15.4, 2.5], [16.3, 2.45], [18.3, 1.8], [19.9, 0.7], [20.6, 0.1], [21.3, -0.35], [14.6, 1.5]]),
  plek('echinacea-b', 'echinacea', [15.05, 0.8], [15.4, 1.1], [14.75, 1.05], [16.85, 0.75], [18.6, 1.45], [18.95, 1.15], [19.6, 0.75], [19.3, 0.35], [20, 0.4]),
  extra(plek('dahlia-rood', 'dahlia', [13.62, -0.5], [14.42, 0.45], [13.57, 0.35]), { kl: '#C9203A' }),
  extra(plek('dahlia-roze', 'dahlia', [14, 0], [14, 0.72]), { kl: '#EE7FA8' }),
  plek('calendula-1-b', 'calendula', [11.1, -0.7], [11.4, -0.95], [11, 2.5], [11.6, 2.75], [12.4, 2.75]),
  plek('aardbei-boom', 'bosaardbei', ...[[11.9, -5], [12.9, -5.05], [13.7, -4.6], [13.9, -3.6], [14.3, -5.1], [15.4, -5.15], [16.4, -4.9], [16.6, -3.6], [17.3, -5.2], [18.4, -5.2], [19.3, -4.8], [19.5, -3.7], [20.2, -5.2], [21.3, -5.3], [22, -4.9], [12.4, -3.1], [15.2, -3.05], [18, -3.15]]),
  plek('heemst', 'heemst', [20.75, -1.4], [21.25, -1.15], [21.3, -1.65]),

  // 6 · Snoeptunnel
  ...[[23.2, -4.15], [25, -4.15], [23.2, -2.35], [25, -2.35]].map((p, i) => extra(plek('wijnbes-' + (i + 1), 'wijnbes', p), { muur: 'u', boog: [p[1] < -3.25 ? 1 : -1, 0.85] })),
  plek('hibiscus-b', 'hibiscus', [22.95, -1.85], [24.5, -1.9]),
  plek('stokroos', 'stokroos', [26, -2.05], [26.5, -2.2], [27, -2.05], [25.5, -1.9], [27.45, -2.25]),
  plek('vijg', 'vijg', [28.6, -2.85]),
  plek('kruisbes', 'kruisbes', [23.2, -5.15], [24.7, -5.15]),
  plek('aalbes', 'aalbes', [26.2, -5.15], [27.7, -5.2]),
  plek('zwartebes', 'zwartebes', [29.25, -5.2]),
  plek('aardbei-haag-b', 'bosaardbei', ...reeks([22.8, -4.5], [29.8, -4.65], 11)),

  // 7 · Kas en moestuin
  plek('oost-1', 'oostindische', [31.65, -2.2], [33.25, -2.2], [34.85, -2.2]),
  plek('calendula-2', 'calendula', [31.2, 0.5], [32.1, 0.5], [32.8, 0.5], [33.7, 0.5], [34.4, 0.5]),

  // 8 · Avondbank
  plek('framboos', 'framboos', ...reeks([30.85, 4.62], [33.35, 4.36], 7)),
  plek('krent', 'krent', [34.55, 2.65]),
  plek('moerbei-b', 'moerbei', [32.2, 1.6]), // zo houdt de bank zijn avondzon
];

// ── Plekken ──
export const ZONES = [
  { id: 'kijktuin', nr: 1, naam: 'Kijktuin', u: -10.9, v: -3.3, kijk: [-9.5, -0.2, 2.6], blik: 'raam',
    planten: ['rododendron', 'magnolia', 'pioen', 'iris', 'daglelie', 'narcis', 'tulp', 'ranonkel', 'vossenbes', 'daslook', 'longkruid', 'viooltje', 'vrouwenmantel', 'rabarber', 'geranium'],
    tekst: 'Vier rododendrons en een magnolia vormen een groene muur achter de beukenhaag. Daaronder groeit van alles in kleine groepjes, dus er is bijna altijd iets te zien. Veel ervan kun je ook eten: vossenbessen, daslook, rabarber en de bloemen van viooltje en daglelie. Bijna al het giftige staat hier en langs de oprit, zodat je achter onbezorgd kunt plukken.' },
  { id: 'oprit', nr: 2, naam: 'Groene oprit', u: 5, v: 6.6, kijk: [5, 5, 2.2], blik: 'oprit',
    planten: ['peer', 'honingbes', 'kiwibes', 'jasmijn', 'clematis', 'iris', 'bloesemboom', 'narcis', 'longkruid', 'viooltje', 'geranium', 'haagburen'],
    tekst: 'De oprit en de poort blijven zoals ze zijn. De border langs de schutting begint pas voorbij de tegels, zodat je met de auto de ruimte houdt om te draaien. Voor de schuurdeuren is plek voor een tweede auto. Daar staan jullie honingbessen en stoofpeer. Er komen irissen, clematis, jasmijn en een kiwibes bij, tegen jullie eigen schutting in de volle zon. Naast het huis blijft de bloesemboom staan, met narcissen, longkruid en viooltjes eronder. De haag van de buren blijft ook.' },
  { id: 'bessenpad', nr: 3, naam: 'Bessenpad', u: -3, v: -5, kijk: [-1.5, -3.5, 2.8], blik: 'bessen',
    planten: ['blauwebes', 'bosaardbei'],
    tekst: 'De smalle strook langs het huis wordt een snoeproute van voor naar achter. Zes blauwe bessen van drie rassen geven van juli tot september fruit, met bosaardbeien eronder. Op de grond ligt schors, dus je loopt er het hele jaar droog.' },
  { id: 'terras', nr: 4, naam: 'Parkeerplek', u: 8.6, v: -3.1, kijk: [8, -0.5, 2.6], blik: 'terras',
    planten: ['lavendel', 'munt'],
    tekst: 'Op de tegels staat de auto, met de lange kant langs het huis. Onder de overkapping blijft plek om droog te zitten. Lavendel trekt een geurende lijn tussen de tegels en de pluktuin. De munt staat in een bak, zodat hij niet kan woekeren. Gebruiken jullie de tegels later toch als terras, dan hoeft er niets anders te worden aangelegd.' },
  { id: 'pluktuin', nr: 5, naam: 'Pluktuin', u: 14.6, v: -1.15, kijk: [16, -1, 2.2], blik: 'pluktuin',
    planten: ['nashi', 'appel', 'pruim', 'handpeer', 'oudeboom', 'salie', 'bieslook', 'melisse', 'dahlia', 'echinacea', 'calendula', 'vlinderstruik', 'geranium', 'bosaardbei', 'heemst'],
    tekst: 'Vijf fruitbomen rond een klein klavergazon, met stapstenen en een hangmat ertussen. De boom die al langs de oprit staat, blijft. Ook onder de bomen groeit klaver met bosaardbei: dat blijft groen, voedt de grond en houdt onkruid weg. Vier bomen staan in een rij langs de zuidhaag en schermen zo de buren af. Op het gazon komt een gewone peer, die samen met jullie stoofpeer voor meer vruchten zorgt. Bij de tegels ligt een kruidenspiraal, met ernaast de dahlia’s op een van de zonnigste plekken van de tuin. Regenwater van het garagedak loopt naar een ondiepe kuil, waar de heemst zijn vochtige grond krijgt.' },
  { id: 'tunnel', nr: 6, naam: 'Snoeptunnel', u: 25.9, v: -3.35, kijk: [25.5, -2.5, 2.8], blik: 'tunnel',
    planten: ['wijnbes', 'vijg', 'hibiscus', 'stokroos', 'kruisbes', 'aalbes', 'zwartebes', 'bosaardbei'],
    tekst: 'Naast de garage loop je onder een boog vol wijnbessen door. Pas daarachter zie je de moestuin. De garagemuur ligt op het zuiden, krijgt in juni zo’n 12 uur zon en houdt warmte vast. Daar staan jullie vijg, twee hibiscussen en stokrozen. Aan de andere kant, langs de haag, staan kruisbessen, aalbessen en een zwarte bes. Die groeien ook goed met een halve dag zon.' },
  { id: 'kas', nr: 7, naam: 'Kas en moestuin', u: 33.25, v: -2.45, kijk: [33, -2.2, 2.8], blik: 'kas',
    planten: ['oostindische', 'calendula'],
    tekst: 'Op de plek van de blokhut komt een kas van 2,5 bij 3,8 meter. Als de vloer van de blokhut goed is, kan de kas daarop staan. Drie hoge bakken geven samen ruim 7 m² moestuin. Wat je erin zaait, staat bij Moestuin. Oost-Indische kers en goudsbloem lokken bestuivers en zijn zelf ook eetbaar.' },
  { id: 'avondbank', nr: 8, naam: 'Avondbank', u: 31.3, v: 1.95, kijk: [32.5, 1, 2.8], blik: 'bank',
    planten: ['framboos', 'moerbei', 'krent'],
    tekst: 'Een bank tegen de achtermuur van de garage, met frambozen binnen handbereik. In juni schijnt de zon hier ’s avonds tot ongeveer acht uur. Naast de bank komt jullie moerbei in de grond. Dat is een dwergsoort van ongeveer 2 meter hoog. Hij staat net opzij, zodat de avondzon op de bank blijft vallen. Het krentenboompje vult de hoek die open kwam te liggen toen het bosje van de buren verdween.' },
];

// ── Kijkpunten in 3D ── [u, v, hoogte]
export const BLIKKEN = {
  vogel: { naam: 'Vogelvlucht', van: [12.8, -27, 33], naar: [12.3, 0.4, 0], smal: { van: [45, 1, 27], naar: [20, 1, 0] } },
  weg: { naam: 'Vanaf de weg', van: [-19.5, -7, 1.7], naar: [-8, 0.5, 1.5] },
  terras: { naam: 'Vanaf de parkeerplek', van: [9.5, -2.9, 1.65], naar: [16, -1.6, 1.1] },
  pluktuin: { naam: 'In de pluktuin', van: [21.6, -2.2, 1.7], naar: [13, -0.6, 0.9] },
  tunnel: { naam: 'Snoeptunnel', van: [21.7, -3.2, 1.6], naar: [27, -3.45, 1.35] },
  kas: { naam: 'Kas en moestuin', van: [30.7, 3.4, 2], naar: [33.6, -2.6, 0.6] },
  buren: { naam: 'Vanaf de buren', van: [12.5, 12.6, 1.7], naar: [14.5, 0, 1.4] },
  raam: { naam: 'Kijktuin', verborgen: true, van: [-8.9, 4.4, 1.7], naar: [-11, -2, 0.8] },
  oprit: { naam: 'Oprit', verborgen: true, van: [-13.5, 6.6, 1.7], naar: [6, 5.6, 1.2] },
  bessen: { naam: 'Bessenpad', verborgen: true, van: [-9.2, -4.9, 1.7], naar: [-2, -4.3, 0.9] },
  bank: { naam: 'Avondbank', verborgen: true, van: [31, -1.1, 1.7], naar: [31, 3, 0.8] },
};

// ── Afstand tot de buren ── (Burgerlijk Wetboek 5:42; aan de straatkant geldt geen afstand)
const NORM = { boom: 2, meerstam: 2, struik: 0.5, haag: 0.5, klim: 0.5, stok: 0.5 };
export function erfafstand(item, d = [0, 0]) {
  const p = PLANTEN[item.sp], norm = p.bestaand || item.staat ? 0 : NORM[p.vorm] ?? 0;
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
  'Spandraad en schroefogen voor klimplanten langs ongeveer 7 meter schutting',
  `${BOUWSELS.filter((b) => b.soort === 'bak' && !b.leeg).length} moestuinbakken van 110 bij 220 cm en 1 bak van 90 bij 90 cm voor munt`,
  'Kas van 2,5 bij 3,8 m', 'Rozenbogen voor een tunnel van 2,8 m lang en 1,7 m breed',
  `${BOUWSELS.filter((b) => b.soort === 'stap').length} stapstenen, 2 regentonnen, compost en kalk`,
];
