// De plattegrond: tekent het ontwerp als SVG, met zoomen, aanwijzen en verschuiven.
import { PLANTEN, toestand, bloeit, draagt, oogstbaar, groei } from './planten.js';
import { toeval, meng, vloeiend, hoekig, omhulling, klem } from './basis.js';
import { PERCEEL, GEBOUWEN, WEGEN, VLAKKEN, BOUWSELS, ZONES, KADER, zonInPlan, erfafstand } from './ontwerp.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (naam, attrs = {}, ouder) => {
  const e = document.createElementNS(NS, naam);
  for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  ouder?.appendChild(e);
  return e;
};
const f = (v) => v.toFixed(2);
const cirkel = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;

function vlek(x, y, r, rnd, n = 9, ruw = 0.13) {
  const p = [];
  const start = rnd() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = start + (i / n) * 6.283, s = r * (1 - ruw + rnd() * ruw * 2);
    p.push([x + Math.cos(a) * s, y + Math.sin(a) * s]);
  }
  return vloeiend(p);
}
function takken(x, y, r, rnd, n) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + rnd() * 0.5, l = r * (0.7 + rnd() * 0.3), b = a + (rnd() - 0.5) * 0.5;
    const mx = x + Math.cos(a) * l * 0.5, my = y + Math.sin(a) * l * 0.5;
    d += `M${f(x)} ${f(y)}Q${f(mx)} ${f(my)} ${f(x + Math.cos(b) * l)} ${f(y + Math.sin(b) * l)}`;
    d += `M${f(mx)} ${f(my)}L${f(mx + Math.cos(a + 0.7) * l * 0.35)} ${f(my + Math.sin(a + 0.7) * l * 0.35)}`;
  }
  return d;
}
function strepen(x, y, r, rnd, n) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + rnd() * 0.4;
    d += `M${f(x + Math.cos(a) * r * 0.15)} ${f(y + Math.sin(a) * r * 0.15)}L${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)}`;
  }
  return d;
}

export class Plattegrond {
  constructor(houder, bij) {
    this.houder = houder;
    this.bij = bij; // { kiesPlant, kiesZone, verplaats }
    this.zoom = 1;
    this.mid = null;
    this.svg = el('svg', { class: 'kaart', role: 'group', 'aria-label': 'Plattegrond van de tuin' }, houder);
    this.grond = el('g', {}, this.svg);
    this.schaduw = el('g', { class: 'schaduw' }, this.svg);
    this.planten = el('g', {}, this.svg);
    this.boven = el('g', { 'pointer-events': 'none' }, this.svg);
    this.merk = el('g', {}, this.svg);
    this.#invoer();
    new ResizeObserver(() => this.#maat()).observe(houder);
    this.#maat();
  }

  // ── Van tuinmaten (u = van straat naar achter, v = van zuid naar noord) naar beeld ──
  xy([u, v]) {
    return this.staand ? [v - this.k.v0, this.k.u1 - u] : [this.k.u1 - u, this.k.v1 - v];
  }
  uv(x, y) {
    return this.staand ? [this.k.u1 - y, x + this.k.v0] : [this.k.u1 - x, this.k.v1 - y];
  }
  richting([u, v]) {
    return this.staand ? [v, -u] : [-u, -v];
  }

  #maat() {
    const w = this.houder.clientWidth, h = this.houder.clientHeight;
    if (!w || !h) return;
    const staand = w / h < 1;
    const anders = staand !== this.staand;
    this.w = w; this.h = h; this.staand = staand;
    const k = (this.k = staand ? KADER.staand : KADER.liggend);
    this.bw = staand ? k.v1 - k.v0 : k.u1 - k.u0; this.bh = staand ? k.u1 - k.u0 : k.v1 - k.v0;
    this.basis = staand ? w / this.bw : Math.min(w / k.breed, h / k.hoog);
    if (anders || !this.mid) {
      this.mid = [this.bw / 2, this.bh / 2];
      this.zoom = 1;
      if (this.stand) this.teken(this.stand);
    }
    this.#beeld();
  }

  #beeld() {
    const s = this.basis * this.zoom, bw = this.w / s, bh = this.h / s;
    // Uitgezoomd staat de hele tuin in het midden; daarna blijft het midden binnen de tuin.
    this.mid = this.zoom <= 1.02 ? [this.bw / 2, this.bh / 2] : [klem(this.mid[0], 0, this.bw), klem(this.mid[1], 0, this.bh)];
    this.svg.setAttribute('viewBox', `${this.mid[0] - bw / 2} ${this.mid[1] - bh / 2} ${bw} ${bh}`);
    this.houder.style.touchAction = this.zoom > 1.02 ? 'none' : 'pan-y';
    this.houder.parentElement.classList.toggle('dichtbij', this.zoom > 1.02);
    const k = 1 / s;
    for (const g of this.merk.children) g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${k})`);
    this.svg.classList.toggle('ver', s < 27);
  }

  zoomen(factor, px, py) {
    const oud = this.basis * this.zoom;
    const z = klem(this.zoom * factor, 1, 7);
    const nieuw = this.basis * z;
    if (px != null) {
      const dx = px - this.w / 2, dy = py - this.h / 2;
      this.mid = [this.mid[0] + dx / oud - dx / nieuw, this.mid[1] + dy / oud - dy / nieuw];
    }
    this.zoom = z;
    this.#beeld();
  }
  herstel() {
    this.mid = null;
    this.#maat();
  }
  naar(u, v, zoom) {
    const doel = this.xy([u, v]), van = this.mid, z0 = this.zoom, z1 = zoom;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.mid = doel; this.zoom = z1; this.#beeld(); return;
    }
    const t0 = performance.now();
    cancelAnimationFrame(this.raf);
    const stap = (t) => {
      const k = klem((t - t0) / 600, 0, 1), e = 1 - (1 - k) ** 3;
      this.zoom = z0 + (z1 - z0) * e;
      this.mid = [van[0] + (doel[0] - van[0]) * e, van[1] + (doel[1] - van[1]) * e];
      this.#beeld();
      if (k < 1) this.raf = requestAnimationFrame(stap);
    };
    this.raf = requestAnimationFrame(stap);
  }

  // ── Aanraken, slepen, knijpen ──
  #invoer() {
    const vinger = new Map();
    let sleep = null, begin = null, knijp = 0;
    const plek = (e) => {
      const r = this.houder.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const h = this.houder;
    h.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button,a,input')) return;
      vinger.set(e.pointerId, plek(e));
      begin = { p: plek(e), mid: [...this.mid], bewoog: false, doel: e.target.closest('[data-item],[data-zone]') };
      cancelAnimationFrame(this.raf);
      const g = begin.doel?.closest('[data-item]');
      if (this.schuiven && g) {
        sleep = { g, item: this.stand.items.find((i) => i.id === g.dataset.item), van: plek(e) };
        h.setPointerCapture(e.pointerId);
      }
      if (vinger.size === 2) {
        const [a, b] = [...vinger.values()];
        knijp = Math.hypot(a[0] - b[0], a[1] - b[1]);
      }
    });
    h.addEventListener('pointermove', (e) => {
      if (!vinger.has(e.pointerId)) return;
      const p = plek(e);
      vinger.set(e.pointerId, p);
      if (vinger.size === 2) {
        const [a, b] = [...vinger.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        this.zoomen(d / (knijp || d), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        knijp = d; begin.bewoog = true;
        return;
      }
      if (!begin) return;
      const dx = p[0] - begin.p[0], dy = p[1] - begin.p[1];
      if (!begin.bewoog && Math.hypot(dx, dy) < 5) return;
      begin.bewoog = true;
      const s = this.basis * this.zoom;
      if (sleep) {
        sleep.d = [dx / s, dy / s];
        sleep.g.setAttribute('transform', `translate(${sleep.d})`);
        const n = this.#verschoven(sleep);
        this.bij.tijdensSlepen(sleep.item, n, erfafstand(sleep.item, n));
      } else if (e.pointerType === 'mouse' || this.zoom > 1.02) {
        if (!h.hasPointerCapture(e.pointerId)) h.setPointerCapture(e.pointerId);
        h.classList.add('sleept');
        this.mid = [begin.mid[0] - dx / s, begin.mid[1] - dy / s];
        this.#beeld();
      }
    });
    const klaar = (e) => {
      if (!vinger.delete(e.pointerId)) return;
      h.classList.remove('sleept');
      if (sleep?.d && e.type === 'pointerup') this.bij.verplaats(sleep.item, this.#verschoven(sleep));
      else if (begin && !begin.bewoog && e.type === 'pointerup') {
        const d = begin.doel;
        if (d?.dataset.item) this.bij.kiesPlant(d.dataset.sp, d.dataset.item);
        else if (d?.dataset.zone) this.bij.kiesZone(d.dataset.zone);
        else this.bij.kiesNiets();
      }
      sleep = null;
      if (!vinger.size) begin = null;
      else begin = { p: [...vinger.values()][0], mid: [...this.mid], bewoog: true };
    };
    h.addEventListener('pointerup', klaar);
    h.addEventListener('pointercancel', klaar);
    h.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      this.zoomen(Math.exp(-e.deltaY * 0.004), ...plek(e));
    }, { passive: false });
    this.svg.addEventListener('keydown', (e) => {
      const g = e.target.closest?.('[data-zone]');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.bij.kiesZone(g.dataset.zone); }
    });
  }
  #verschoven({ d }) {
    const nul = this.uv(0, 0), n = this.uv(d[0], d[1]);
    return [n[0] - nul[0], n[1] - nul[1]];
  }

  // ── Tekenen ──
  teken(stand) {
    this.stand = stand;
    if (this.staand == null) return;
    this.#ondergrond();
    this.#planten();
    this.#schaduwen();
    this.#zones();
    this.#beeld();
  }

  #ondergrond() {
    const { m, g: leeftijd } = this.stand;
    const g = this.grond;
    g.replaceChildren(); this.boven.replaceChildren();
    const winter = m <= 2 || m === 12, herfst = m === 10 || m === 11;
    const gras = winter ? '#A9BC93' : herfst ? '#A5BC7E' : m === 3 ? '#AFCB8C' : '#A3CC7A';
    const P = (pts) => pts.map((p) => this.xy(p));
    for (const w of WEGEN) {
      el('path', { d: 'M' + P(w.pts).map((q) => q.map(f).join(' ')).join('L'), class: 'weg ' + w.soort, 'stroke-width': w.breed }, g);
      if (w.soort === 'rijweg') el('path', { d: 'M' + P(w.pts).map((q) => q.map(f).join(' ')).join('L'), class: 'wegstreep' }, g);
    }
    el('path', { d: hoekig(P(PERCEEL)), class: 'perceel', fill: gras }, g);
    for (const v of VLAKKEN) {
      const p = P(v.pts), d = v.rond ? vloeiend(p) : hoekig(p);
      // Bedden groeien dicht: bruin bij aanplant, groen als de bodembedekkers het overnemen.
      const dicht = (winter ? 0.25 : m === 3 || m === 11 ? 0.5 : 1) * [0.12, 0.62, 0.8][leeftijd];
      const kl = { gazon: meng(gras, '#C6E495', winter ? 0.15 : 0.55), klaver: meng('#8A6B4E', meng(gras, '#6FA850', 0.45), winter ? 0.6 : [0.7, 0.95, 1][leeftijd]), border: meng('#80624A', '#5E8C4A', dicht), dennenschors: '#9A6B4C', schors: '#BD9670', pad: '#E4D3AE', terras: '#D9CDBB', oprit: '#CFC8BC', wadi: winter ? '#7FA9B8' : '#8DBE9A', bak: '#7A5236' }[v.soort];
      el('path', { d, fill: kl, class: 'vlak ' + v.soort }, g);
      const rnd = toeval(v.id);
      if (v.soort === 'pad' || v.soort === 'schors' || v.soort === 'dennenschors' || v.soort === 'terras' || v.soort === 'oprit') this.#korrel(g, v, rnd);
      if ((v.soort === 'gazon' || v.soort === 'klaver') && !winter) this.#gazon(g, v, rnd, m);
    }
    for (const b of GEBOUWEN) this.#gebouw(g, b);
    for (const b of BOUWSELS) this.#bouwsel(b);
  }

  #strooi(v, rnd, dichtheid, doe) {
    const us = v.pts.map((p) => p[0]), vs = v.pts.map((p) => p[1]);
    const [a, b, c, d] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
    const n = (b - a) * (d - c) * dichtheid;
    let uit = '';
    for (let i = 0; i < n; i++) {
      const p = this.xy([a + rnd() * (b - a), c + rnd() * (d - c)]);
      uit += doe(p[0], p[1], rnd);
    }
    return uit;
  }
  #korrel(g, v, rnd) {
    const id = 'k-' + v.id;
    const c = el('clipPath', { id }, g);
    const p = v.pts.map((q) => this.xy(q));
    el('path', { d: v.rond ? vloeiend(p) : hoekig(p) }, c);
    const d = v.soort === 'terras' || v.soort === 'oprit'
      ? this.#tegels(v)
      : this.#strooi(v, rnd, v.soort !== 'pad' ? 12 : 9, (x, y, r) => v.soort !== 'pad'
        ? `M${f(x)} ${f(y)}l${f((r() - 0.5) * 0.3)} ${f((r() - 0.5) * 0.3)}` : cirkel(x, y, 0.02 + r() * 0.03));
    el('path', { d, 'clip-path': `url(#${id})`, class: 'korrel ' + v.soort }, g);
  }
  #tegels(v) {
    const us = v.pts.map((p) => p[0]), vs = v.pts.map((p) => p[1]);
    const a = Math.min(...us), b = Math.max(...us), c = Math.min(...vs), d = Math.max(...vs);
    const lijn = (p, q) => { const [x, y] = this.xy(p), [s, t] = this.xy(q); return `M${f(x)} ${f(y)}L${f(s)} ${f(t)}`; };
    let uit = '';
    for (let u = a, i = 0; u <= b; u += 0.6, i++) {
      uit += lijn([u, c], [u, d]);
      for (let w = c + (i % 2) * 0.3; w <= d; w += 0.6) uit += lijn([u, w], [u + 0.6, w]);
    }
    return uit;
  }
  #gazon(g, v, rnd, m) {
    const id = 'g-' + v.id;
    const c = el('clipPath', { id }, g);
    el('path', { d: (v.rond ? vloeiend : hoekig)(v.pts.map((q) => this.xy(q))) }, c);
    const h = el('g', { 'clip-path': `url(#${id})` }, g);
    el('path', { d: this.#strooi(v, rnd, 9, (x, y, r) => `M${f(x)} ${f(y)}l${f((r() - 0.5) * 0.1)} -0.14`), class: 'spriet' }, h);
    if (m >= 5 && m <= 9) el('path', { d: this.#strooi(v, rnd, v.soort === 'klaver' ? 3.5 : 2.2, (x, y) => cirkel(x, y, 0.045)), fill: '#FFF' }, h);
  }

  #gebouw(g, b) {
    const p = b.pts.map((q) => this.xy(q));
    el('path', { d: hoekig(p), class: b.open ? 'overkapping' : b.eigen ? 'huis' : 'buurhuis' }, g);
    if (b.nok) {
      const [a, c] = b.nok.map((q) => this.xy(q));
      if (b.eigen) {
        const vol = omhulling(p);
        const id = 'dak-' + b.id;
        const cp = el('clipPath', { id }, g);
        el('path', { d: hoekig(p) }, cp);
        const kant = vol.filter((q) => (c[0] - a[0]) * (q[1] - a[1]) - (c[1] - a[1]) * (q[0] - a[0]) > 0);
        el('path', { d: hoekig(omhulling([a, c, ...kant])), 'clip-path': `url(#${id})`, class: 'dakdonker' }, g);
      }
      el('path', { d: `M${a.map(f).join(' ')}L${c.map(f).join(' ')}`, class: 'nok' }, g);
    }
    const mu = b.pts.reduce((s, q) => s + q[0], 0) / b.pts.length, mv = b.pts.reduce((s, q) => s + q[1], 0) / b.pts.length;
    if (b.naam) {
      const [x, y] = this.xy(b.label ?? [mu, mv]);
      el('text', { x, y, class: b.eigen ? 'huisnaam' : 'buurnaam' }, g).textContent = b.naam;
    }
  }

  // Schutting: een lijn met palen. Poort: twee vleugels met de draaicirkel naar de straat.
  #hek(b) {
    const a = this.xy(b.van), c = this.xy(b.naar), l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const g = el('g', { class: 'bouwsel hek' }, this.grond), punt = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
    const M = (p, q) => `M${p.map(f).join(' ')}L${q.map(f).join(' ')}`;
    if (b.soort === 'poort') {
      const [sx, sy] = this.richting([-l / 2, 0]), m = punt(0.5);
      for (const p of [a, c]) {
        const open = [p[0] + sx, p[1] + sy], kruis = (m[0] - p[0]) * sy - (m[1] - p[1]) * sx > 0 ? 1 : 0;
        el('path', { d: `M${m.map(f).join(' ')}A${f(l / 2)} ${f(l / 2)} 0 0 ${kruis} ${open.map(f).join(' ')}`, class: 'draai' }, g);
      }
      el('path', { d: M(a, punt(0.49)) + M(punt(0.51), c), class: 'vleugel' }, g);
    } else el('path', { d: M(a, c), class: b.laag ? 'planken laag' : 'planken' }, g);
    const n = b.soort === 'poort' ? 1 : Math.round(l / 1.85);
    el('path', { d: Array.from({ length: n + 1 }, (_, i) => cirkel(...punt(i / n), 0.11)).join(''), class: 'paal' }, g);
    if (b.naam) {
      const [x, y] = this.xy(b.label);
      const schuin = b.soort === 'poort' ? 0 : (Math.atan2(c[1] - a[1], c[0] - a[0]) * 180) / Math.PI;
      el('text', { x: f(x), y: f(y), transform: `rotate(${f(schuin)} ${f(x)} ${f(y)})`, class: 'heknaam' }, g).textContent = b.naam;
    }
  }

  #bouwsel(b) {
    if (b.van) return this.#hek(b);
    const [x, y] = this.xy([b.u, b.v]);
    // b.b = maat in de u-richting, b.d = maat in de v-richting
    const w = this.staand ? b.d : b.b, h = this.staand ? b.b : b.d;
    const g = el('g', { transform: `translate(${f(x)} ${f(y)})${b.draai ? ` rotate(${b.draai})` : ''}`, class: 'bouwsel ' + b.soort }, ['boog', 'pergola', 'hangmat'].includes(b.soort) ? this.boven : this.grond);
    const R = (a) => el('rect', a, g);
    if (b.soort === 'kas') {
      R({ x: -w / 2, y: -h / 2, width: w, height: h, class: 'glas' });
      const lang = w > h;
      let d = lang ? `M${-w / 2} 0H${w / 2}` : `M0 ${-h / 2}V${h / 2}`;
      const n = Math.round((lang ? w : h) / 0.62);
      for (let i = 1; i < n; i++) d += lang ? `M${f(-w / 2 + (i * w) / n)} ${-h / 2}v${h}` : `M${-w / 2} ${f(-h / 2 + (i * h) / n)}h${w}`;
      el('path', { d, class: 'spant' }, g);
    } else if (b.soort === 'pergola') {
      let d = '';
      const lang = w > h, n = Math.round((lang ? w : h) / 0.55);
      for (let i = 0; i <= n; i++) d += lang ? `M${f(-w / 2 + (i * w) / n)} ${-h / 2 - 0.15}v${h + 0.3}` : `M${-w / 2 - 0.15} ${f(-h / 2 + (i * h) / n)}h${w + 0.3}`;
      el('path', { d, class: 'lat' }, g);
      R({ x: -w / 2, y: -h / 2, width: w, height: h, class: 'balk' });
    } else if (b.soort === 'boog') {
      R({ x: -w / 2, y: -h / 2, width: w, height: h, class: 'balk' });
    } else if (b.soort === 'bak') {
      R({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 0.05, class: 'rand' });
      R({ x: -w / 2 + 0.08, y: -h / 2 + 0.08, width: w - 0.16, height: h - 0.16, class: 'aarde' });
      this.#gewas(g, w - 0.3, h - 0.3, b);
    } else if (b.soort === 'spiraal') {
      let d = '';
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, a = t * 11, r = (b.b / 2) * (1 - t * 0.85);
        d += `${i ? 'L' : 'M'}${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}`;
      }
      el('circle', { r: b.b / 2, class: 'aarde' }, g);
      el('path', { d, class: 'steen' }, g);
    } else if (b.soort === 'vuurschaal') {
      el('circle', { r: 0.45, class: 'schaal' }, g);
      el('circle', { r: 0.28, class: 'gloed' }, g);
    } else if (b.soort === 'tafel') {
      R({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 0.08, class: 'hout' });
      const lang = w > h;
      for (const s of [-1, 1]) for (const t of [-0.3, 0, 0.3]) {
        el('rect', lang ? { x: t * w - 0.22, y: s * (h / 2 + 0.3) - 0.2, width: 0.44, height: 0.4, rx: 0.08, class: 'stoel' } : { x: s * (w / 2 + 0.3) - 0.2, y: t * h - 0.22, width: 0.4, height: 0.44, rx: 0.08, class: 'stoel' }, g);
      }
    } else if (b.soort === 'hangmat') {
      const [ax, ay] = this.richting([b.b / 2, b.d / 2]);
      el('path', { d: `M${f(-ax)} ${f(-ay)}L${f(ax)} ${f(ay)}`, class: 'touw' }, g);
      el('path', { d: `M${f(-ax * 0.62)} ${f(-ay * 0.62)}Q${f(-ay * 0.3)} ${f(ax * 0.3)} ${f(ax * 0.62)} ${f(ay * 0.62)}Q${f(ay * 0.3)} ${f(-ax * 0.3)} ${f(-ax * 0.62)} ${f(-ay * 0.62)}Z`, class: 'doek' }, g);
    } else if (b.soort === 'ton') {
      el('circle', { r: b.b / 2, class: 'hout' }, g); el('circle', { r: b.b / 2 - 0.1, class: 'water' }, g);
    } else if (b.soort === 'pot') {
      el('circle', { r: b.b / 2, class: 'terracotta' }, g); el('circle', { r: b.b / 2 - 0.06, class: 'aarde' }, g);
    } else if (b.soort === 'auto') {
      const lak = b.kleur ? { style: `fill:${b.kleur}` } : {};
      R({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 0.45, class: 'auto', ...lak });
      const lang = w > h, a = lang ? w : h, c = lang ? h : w;
      const ruit = (t, l) => (lang ? { x: t * a, y: -c * 0.39, width: l * a, height: c * 0.78, rx: 0.2 } : { x: -c * 0.39, y: t * a, width: c * 0.78, height: l * a, rx: 0.2 });
      R({ ...ruit(-0.3, 0.58), class: 'ruit' }); R({ ...ruit(-0.17, 0.32), class: 'auto', ...lak });
    } else if (b.soort === 'stap') {
      el('path', { d: vlek(0, 0, b.b / 2, toeval(b.u + 'x' + b.v), 7, 0.08), class: 'stapsteen' }, g);
    } else {
      R({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 0.05, class: 'hout' });
    }
  }
  #gewas(g, w, h, b) {
    const { m } = this.stand;
    if (m < 4 || m > 10) return;
    const lang = w > h, n = Math.round((lang ? w : h) / 0.28), k = Math.max(2, Math.round((lang ? h : w) / 0.28));
    const vol = [0, 0, 0, 0, 0.45, 0.7, 0.95, 1, 1, 0.9, 0.6][m];
    const kleuren = ['#6BA84A', '#8FBF52', '#4E8F55', '#A4C25A'];
    const rnd = toeval(b.id);
    for (let j = 0; j < k; j++) {
      let d = '';
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) / n - 0.5, c = (j + 0.5) / k - 0.5;
        d += vlek(lang ? a * w : c * w, lang ? c * h : a * h, 0.14 * vol, rnd, 6, 0.25);
      }
      el('path', { d, fill: kleuren[(j + b.id.length + b.id.charCodeAt(b.id.length - 1)) % 4] }, g);
    }
  }

  #planten() {
    const { items, m, g, filter, plant } = this.stand;
    this.planten.replaceChildren();
    const volgorde = [...items].sort((a, b) => PLANTEN[a.sp].h * 1 - PLANTEN[b.sp].h);
    for (const it of volgorde) {
      const p = PLANTEN[it.sp];
      const G = el('g', { 'data-item': it.id, 'data-sp': it.sp, class: 'plant' }, this.planten);
      if (filter && !filter(p, m)) G.classList.add('dof');
      if (plant === it.sp) G.classList.add('gekozen');
      this.#plant(G, it, p, m, groei(p, g));
    }
  }

  #plant(G, it, p, m, gf) {
    const staat = toestand(p, m), rnd = toeval(it.id);
    const r = p.r * gf;
    const pts = it.pts.map((q) => this.xy(q));
    // Onzichtbaar vlak, zodat kleine en kale planten goed aan te wijzen zijn.
    el('path', { d: pts.map(([x, y]) => cirkel(x, y, Math.max(r, 0.22))).join(''), class: 'raak' }, G);
    if (staat === 'weg') {
      if (p.vorm !== 'bol') el('path', { d: pts.map(([x, y]) => strepen(x, y, 0.1, rnd, 5)).join(''), class: 'stoppel' }, G);
      return;
    }
    // Klimplanten volgen hun schutting of boog: smal en lang in plaats van rond.
    if (p.vorm === 'klim') {
      const n = 7;
      pts.splice(0, pts.length, ...it.pts.flatMap((q) => Array.from({ length: n }, (_, i) => {
        const t = ((i + 0.5) / n - 0.5) * 2 * r;
        return this.xy(it.muur === 'v' ? [q[0], q[1] + t] : [q[0] + t, q[1] + (it.leun ?? 0)]);
      })));
    }
    const rk = p.vorm === 'klim' ? 0.17 + 0.13 * gf : r;
    const basis = { lente: meng(p.kleur, '#C5E07A', 0.45), zomer: p.kleur, herfst: p.herfst, winterblad: p.houdtBlad, kaal: '#7B6653' }[staat];
    const donker = meng(basis, '#16301C', 0.28), licht = meng(basis, '#F6F3B0', 0.28);
    const boomachtig = ['boom', 'meerstam', 'struik'].includes(p.vorm);
    const groot = boomachtig || p.vorm === 'haag' || p.vorm === 'klim';
    const bloem = bloeit(p, m), vrucht = draagt(p, m);

    if (staat === 'kaal') {
      if (p.vorm === 'haag' || p.vorm === 'klim' || p.vorm === 'stok') {
        el('path', { d: pts.map(([x, y]) => strepen(x, y, rk * 0.8, rnd, 6)).join(''), class: 'takjes' }, G);
      } else {
        el('path', { d: pts.map(([x, y]) => vlek(x, y, rk, rnd)).join(''), class: 'kaalkroon' }, G);
        el('path', { d: pts.map(([x, y]) => takken(x, y, rk, rnd, 8)).join(''), class: 'tak' }, G);
      }
    } else if (groot) {
      let laag = '', top = '', blad = '';
      for (const [x, y] of pts) {
        laag += vlek(x, y, rk, rnd, 11, 0.1);
        const n = Math.max(3, Math.round(rk * 5));
        for (let i = 0; i < n; i++) {
          const a = rnd() * 6.283, s = rk * 0.62 * Math.sqrt(rnd());
          top += vlek(x + Math.cos(a) * s - rk * 0.06, y + Math.sin(a) * s - rk * 0.06, rk * (0.2 + rnd() * 0.14), rnd, 7, 0.2);
        }
        for (let i = 0; i < rk * rk * 26; i++) {
          const a = rnd() * 6.283, s = rk * 0.92 * Math.sqrt(rnd());
          const bx = x + Math.cos(a) * s, by = y + Math.sin(a) * s;
          blad += `M${f(bx)} ${f(by)}q.05 -.07 .12 -.03q-.04 .07 -.12 .03`;
        }
      }
      const dicht = p.vorm === 'boom' || p.vorm === 'meerstam' ? 0.93 : 1;
      el('path', { d: laag, fill: donker, opacity: dicht }, G);
      el('path', { d: top, fill: basis }, G);
      el('path', { d: blad, fill: licht }, G);
    } else {
      const lang = p.vorm === 'bol' || it.sp === 'bieslook' || it.sp === 'iris' || it.sp === 'stok';
      if (lang) {
        el('path', { d: pts.map(([x, y]) => strepen(x, y, rk * 1.15, rnd, 9)).join(''), stroke: basis, class: 'halm' }, G);
      } else {
        el('path', { d: pts.map(([x, y]) => vlek(x, y, rk, rnd, 8, 0.2)).join(''), fill: donker }, G);
        el('path', { d: pts.map(([x, y]) => vlek(x - rk * 0.1, y - rk * 0.1, rk * 0.66, rnd, 7, 0.28)).join(''), fill: basis }, G);
        el('path', { d: pts.map(([x, y]) => strepen(x, y, rk * 0.72, rnd, 6)).join(''), stroke: licht, class: 'nerf' }, G);
      }
    }

    const stip = (dicht, maat) => {
      let d = '', hart = '';
      for (const [x, y] of pts) {
        const n = klem(Math.round(rk * rk * 34 * dicht), 2, 190);
        for (let i = 0; i < n; i++) {
          const a = rnd() * 6.283, s = rk * 0.9 * Math.sqrt(rnd());
          const bx = x + Math.cos(a) * s, by = y + Math.sin(a) * s;
          if (maat > 0.075) {
            const st = rnd() * 6;
            for (let k = 0; k < 5; k++) d += cirkel(bx + Math.cos(st + k * 1.257) * maat * 0.55, by + Math.sin(st + k * 1.257) * maat * 0.55, maat * 0.5);
            hart += cirkel(bx, by, maat * 0.3);
          } else d += cirkel(bx, by, maat);
        }
      }
      return [d, hart];
    };
    if (bloem) {
      const maat = { dahlia: 0.15, rododendron: 0.2, magnolia: 0.17, pioen: 0.17, hibiscus: 0.14, echinacea: 0.12, stokroos: 0.12, calendula: 0.11, clematis: 0.13, tulp: 0.08, narcis: 0.08, iris: 0.09, ranonkel: 0.1, daglelie: 0.13, geranium: 0.085, heemst: 0.09, vlinderstruik: 0.12, oostindische: 0.09 }[it.sp] ?? (boomachtig ? 0.08 : 0.05);
      const [d, hart] = stip(p.bloei.d * (maat > 0.13 ? 0.35 : boomachtig ? 1.5 : 1), maat);
      el('path', { d, fill: it.kl ?? p.bloei.kl, class: 'bloesem' }, G);
      if (hart) el('path', { d: hart, fill: { echinacea: '#7A3B1D', narcis: '#F08C1A', hibiscus: '#8E1F4C', geranium: '#F4F2FF', calendula: '#B5531A' }[it.sp] ?? meng(it.kl ?? p.bloei.kl, '#F2C53D', 0.55) }, G);
    }
    if (vrucht) {
      const maat = { appel: 0.11, peer: 0.1, handpeer: 0.1, nashi: 0.11, pruim: 0.085, vijg: 0.09 }[it.sp] ?? 0.05;
      const [d] = stip(boomachtig && maat > 0.08 ? 0.32 : 0.7, Math.min(maat, 0.074));
      el('path', { d, fill: p.vrucht.kl, class: 'vrucht', 'stroke-width': maat > 0.08 ? 0.06 : 0.02, stroke: p.vrucht.kl }, G);
    }
  }

  // Schaduw volgt de echte zonnestand voor de gekozen maand en het gekozen uur.
  #schaduwen() {
    const { items, m, uur, g, zon } = this.stand;
    this.schaduw.replaceChildren();
    if (!zon) return;
    const z = zonInPlan(m, uur);
    if (z.hoogte < 0.035) {
      el('rect', { x: -90, y: -90, width: this.bw + 180, height: this.bh + 180, class: 'nacht' }, this.schaduw);
      return;
    }
    const lang = Math.min(1 / Math.tan(z.hoogte), 6);
    const [dx, dy] = this.richting([-z.u * lang, -z.v * lang]);
    let d = '';
    for (const b of GEBOUWEN) {
      const p = b.pts.map((q) => this.xy(q));
      const ver = p.map(([x, y]) => [x + dx * b.goot, y + dy * b.goot]);
      if (b.open) { d += hoekig(ver); continue; }
      const nok = (b.nok ?? []).map((q) => this.xy(q)).map(([x, y]) => [x + dx * b.h, y + dy * b.h]);
      d += hoekig(omhulling([...p, ...ver, ...nok]));
    }
    for (const b of BOUWSELS) {
      if (!b.van) continue;
      const p = [this.xy(b.van), this.xy(b.naar)];
      d += hoekig(omhulling([...p, ...p.map(([x, y]) => [x + dx * b.h, y + dy * b.h])]));
    }
    for (const it of items) {
      const p = PLANTEN[it.sp];
      if (p.h < 0.6) continue;
      const staat = toestand(p, m);
      if (staat === 'weg' || staat === 'kaal') continue;
      const gf = groei(p, g), r = p.vorm === 'klim' ? 0.35 : p.r * gf, h = p.h * gf, onder = p.vorm === 'boom' ? h * 0.35 : 0;
      for (const q of it.pts) {
        const [x, y] = this.xy(q);
        const ring = [];
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * 6.283, cx = Math.cos(a) * r, cy = Math.sin(a) * r;
          ring.push([x + cx + dx * onder, y + cy + dy * onder], [x + cx * 0.75 + dx * h * 0.92, y + cy * 0.75 + dy * h * 0.92]);
        }
        d += hoekig(omhulling(ring));
      }
    }
    el('path', { d, fill: '#12262E' }, this.schaduw);
  }

  #zones() {
    this.merk.replaceChildren();
    for (const it of this.stand.items) {
      const p = PLANTEN[it.sp];
      if (!['boom', 'meerstam', 'struik', 'stok'].includes(p.vorm)) continue;
      const q = it.pts[Math.floor(it.pts.length / 2)], [x, y] = this.xy(q);
      const g = el('g', { 'data-x': x, 'data-y': y, class: 'plantlabel' }, this.merk);
      el('text', {}, g).textContent = p.kort ?? p.naam;
    }
    for (const z of ZONES) {
      const [x, y] = this.xy([z.u, z.v]);
      const g = el('g', { 'data-zone': z.id, 'data-x': x, 'data-y': y, class: 'merk' + (this.stand.zone === z.id ? ' aan' : ''), tabindex: 0, role: 'button', 'aria-label': `Plek ${z.nr}: ${z.naam}` }, this.merk);
      const b = z.naam.length * 7.4 + 38;
      el('rect', { x: -14, y: -14, width: b, height: 28, rx: 14, class: 'naamvlak' }, g);
      el('circle', { r: 14 }, g);
      el('text', { y: 1, class: 'nr' }, g).textContent = z.nr;
      el('text', { x: 20, y: 1, class: 'zonenaam' }, g).textContent = z.naam;
    }
  }
}
