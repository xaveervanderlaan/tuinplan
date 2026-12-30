// Kleine hulpfuncties: kleur, toeval, vormen en zonnestand.

export const klem = (x, a, b) => Math.min(b, Math.max(a, x));

// Vast toeval: dezelfde plant ziet er altijd hetzelfde uit.
export function toeval(zaad) {
  let h = 2166136261;
  for (const c of String(zaad)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const naarRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function meng(a, b, t) {
  const x = naarRgb(a), y = naarRgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// Gesloten vloeiende lijn door punten (Catmull-Rom naar Bézier).
export function vloeiend(p, n = 2) {
  const f = (v) => v.toFixed(n);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length; i++) {
    const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length], e = p[(i + 2) % p.length];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
}
export const hoekig = (p) => 'M' + p.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('L') + 'Z';

// Dezelfde vloeiende lijn als punten, voor het 3D-beeld.
export function vloeiendePunten(p, stap = 6) {
  const uit = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length], e = p[(i + 2) % p.length];
    for (let k = 0; k < stap; k++) {
      const t = k / stap, t2 = t * t, t3 = t2 * t;
      uit.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t3)));
    }
  }
  return uit;
}

export function omhulling(punten) {
  const p = [...punten].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const kr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (rij) => {
    const h = [];
    for (const q of rij) {
      while (h.length > 1 && kr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half(p.reverse())];
}

export function afstandLijn(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = klem(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
export function binnen(p, veel) {
  let in_ = false;
  for (let i = 0, j = veel.length - 1; i < veel.length; j = i++) {
    const [xi, yi] = veel[i], [xj, yj] = veel[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) in_ = !in_;
  }
  return in_;
}

// Zonnestand op de 21e van de maand, op klokuren in Nederland.
// Geeft hoogte (radialen) en richting naar de zon als [oost, noord].
export function zonnestand(maand, uur, breedte, lengte) {
  const dag = Math.round((maand - 1) * 30.44 + 21);
  const zomertijd = maand >= 4 && maand <= 10;
  const g = (2 * Math.PI / 365) * (dag - 1 + (uur - 12) / 24);
  const tijdsv = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g);
  const zonnetijd = uur * 60 + tijdsv + 4 * lengte - 60 * (zomertijd ? 2 : 1);
  const uh = ((zonnetijd / 4 - 180) * Math.PI) / 180;
  const b = (breedte * Math.PI) / 180;
  const hoogte = Math.asin(Math.sin(b) * Math.sin(decl) + Math.cos(b) * Math.cos(decl) * Math.cos(uh));
  const oost = -Math.cos(decl) * Math.sin(uh);
  const noord = Math.sin(decl) * Math.cos(b) - Math.cos(decl) * Math.cos(uh) * Math.sin(b);
  const l = Math.hypot(oost, noord) || 1;
  return { hoogte, oost: oost / l, noord: noord / l };
}
