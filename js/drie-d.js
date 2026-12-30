// Het 3D-beeld: dezelfde tuin, opgebouwd uit eenvoudige vormen.
import * as THREE from '../vendor/three.js';
import { OrbitControls } from '../vendor/three.js';
import { PLANTEN, toestand, bloeit, draagt, groei } from './planten.js';
import { toeval, meng, vloeiendePunten, klem } from './basis.js';
import { PERCEEL, GEBOUWEN, WEGEN, VLAKKEN, BOUWSELS, BLIKKEN, KADER, zonInPlan, erfafstand } from './ontwerp.js';

// Tuinmaten naar 3D: straat rechts (x), noord van de kijker af (-z).
const W = (u, v, y = 0) => new THREE.Vector3(-u, y, -v);
const vlakVorm = (pts) => new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(-u, v)));

export class DrieD {
  constructor(houder, bij) {
    this.houder = houder;
    this.bij = bij; // { tijdensSlepen, verplaats }
    const r = (this.r = new THREE.WebGLRenderer({ antialias: true }));
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.domElement.className = 'drie-d';
    r.domElement.setAttribute('aria-label', 'De tuin in 3D');
    r.domElement.setAttribute('role', 'img');
    houder.appendChild(r.domElement);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
    this.stuur = new OrbitControls(this.cam, r.domElement);
    this.stuur.enableDamping = false;
    this.stuur.maxPolarAngle = Math.PI / 2 - 0.02;
    this.stuur.minDistance = 0.5;
    this.stuur.maxDistance = 90;
    this.stuur.enableZoom = true;
    this.stuur.screenSpacePanning = false; // schuiven gaat over de grond, niet omhoog
    this.stuur.addEventListener('start', () => cancelAnimationFrame(this.raf));
    this.stuur.addEventListener('change', () => { this.#binnenKader(); this.beeld(); });
    this.hemel = new THREE.HemisphereLight(0xffffff, 0x8a9a6a, 1.6);
    this.zon = new THREE.DirectionalLight(0xfff2d8, 3);
    this.zon.castShadow = true;
    this.zon.shadow.mapSize.set(2048, 2048);
    Object.assign(this.zon.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 160 });
    this.zon.shadow.bias = -0.0006;
    this.zon.shadow.normalBias = 0.05;
    this.scene.add(this.hemel, this.zon, this.zon.target);
    this.vast = new THREE.Group();
    this.groen = new THREE.Group();
    this.ringen = new THREE.Group();
    this.scene.add(this.vast, this.groen, this.ringen);
    this.#vormen();
    this.#invoer();
    this.ro = new ResizeObserver(() => this.#maat());
    this.ro.observe(houder);
    this.#maat();
    this.kijk('vogel', true);
  }

  #vormen() {
    const bol = new THREE.IcosahedronGeometry(1, 2);
    const pos = bol.attributes.position, rnd = toeval('blad'), al = new Map();
    for (let i = 0; i < pos.count; i++) {
      const s = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((x) => x.toFixed(3)).join();
      if (!al.has(s)) al.set(s, 0.84 + rnd() * 0.3);
      const k = al.get(s);
      pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
    }
    bol.computeVertexNormals();
    const tak = new THREE.CylinderGeometry(0.6, 1, 1, 6); tak.translate(0, 0.5, 0);
    const spriet = new THREE.ConeGeometry(1, 1, 4); spriet.translate(0, 0.5, 0);
    this.vorm = { bol, tak, spriet, stip: new THREE.IcosahedronGeometry(1, 0), blok: new THREE.BoxGeometry(1, 1, 1) };
    this.mat = {
      bol: new THREE.MeshLambertMaterial({ flatShading: true }), tak: new THREE.MeshLambertMaterial(),
      spriet: new THREE.MeshLambertMaterial({ flatShading: true }), stip: new THREE.MeshLambertMaterial(),
      blok: new THREE.MeshLambertMaterial(),
    };
    this.vorm.ring = new THREE.RingGeometry(0.84, 1, 40).rotateX(-Math.PI / 2);
    this.mat.ring = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false });
  }

  // ── Slepen: het beeld draaien, het beeld verschuiven of planten verplaatsen ──
  zetGreep(greep) {
    const { MOUSE, TOUCH } = THREE, schuif = greep === 'beeld';
    this.greep = greep;
    this.stuur.mouseButtons = { LEFT: schuif ? MOUSE.PAN : MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: schuif ? MOUSE.ROTATE : MOUSE.PAN };
    this.stuur.touches = { ONE: schuif ? TOUCH.PAN : TOUCH.ROTATE, TWO: schuif ? TOUCH.DOLLY_ROTATE : TOUCH.DOLLY_PAN };
    this.#omring(null);
  }

  // Het punt waar de camera om draait blijft in de buurt van de tuin.
  #binnenKader() {
    const t = this.stuur.target, oud = t.clone(), { u0, u1, v0, v1 } = KADER.staand;
    t.x = klem(t.x, -u1, -u0); t.z = klem(t.z, -v1, -v0);
    this.cam.position.add(t.clone().sub(oud));
  }

  #straal([x, y]) {
    const r = (this.kijker ??= new THREE.Raycaster());
    r.setFromCamera(new THREE.Vector2((x / this.houder.clientWidth) * 2 - 1, 1 - (y / this.houder.clientHeight) * 2), this.cam);
    return r;
  }
  #opScherm(p) {
    const q = p.clone().project(this.cam);
    return q.z < 1 ? [((q.x + 1) / 2) * this.houder.clientWidth, ((1 - q.y) / 2) * this.houder.clientHeight] : null;
  }
  // De plant onder de aanwijzer, of anders de dichtstbijzijnde op de grond binnen `marge` beeldpunten.
  #plantBij(p, marge) {
    this.scene.updateMatrixWorld();
    const raak = this.#straal(p).intersectObjects([this.vast, this.groen], true).find((h) => !h.object.material.transparent);
    const { items } = this.stand;
    let nr = raak?.object.userData.wie?.[raak.instanceId] ?? -1;
    if (nr < 0 && raak?.point.y < 0.5) {
      let best = marge;
      for (const i of this.getekend) for (const q of items[i].pts) {
        const voet = W(...q), s = voet.distanceTo(raak.point) < 1.5 && this.#opScherm(voet);
        const d = s ? Math.hypot(s[0] - p[0], s[1] - p[1]) : Infinity;
        if (d < best) { best = d; nr = i; }
      }
    }
    if (nr < 0) return null;
    // Sleep aan de voet van de plant die het dichtst bij het aangeraakte punt staat.
    const voet = items[nr].pts.map((q) => W(...q)).sort((a, b) => Math.hypot(a.x - raak.point.x, a.z - raak.point.z) - Math.hypot(b.x - raak.point.x, b.z - raak.point.z))[0];
    const opScherm = this.#opScherm(voet);
    return opScherm && { nr, item: items[nr], voet, opScherm };
  }

  // Ringen op de grond laten zien welke groep je vastpakt; rood betekent te dicht op de erfgrens.
  #omring(item, d = [0, 0], fout = false) {
    if (!item && !this.ringen.children.length) return;
    for (const o of [...this.ringen.children]) { this.ringen.remove(o); o.dispose(); }
    if (item) {
      const p = PLANTEN[item.sp], r = Math.max(0.45, p.vorm === 'klim' ? 0 : p.r * groei(p, this.stand.g) + 0.1), O = new THREE.Object3D();
      const o = new THREE.InstancedMesh(this.vorm.ring, this.mat.ring, item.pts.length);
      item.pts.forEach((q, i) => { O.position.copy(W(q[0] + d[0], q[1] + d[1], 0.05)); O.scale.setScalar(r); O.updateMatrix(); o.setMatrixAt(i, O.matrix); });
      this.mat.ring.color.set(fout ? '#E0182D' : '#FFFFFF');
      o.renderOrder = 9; o.frustumCulled = false;
      this.ringen.add(o);
    }
    this.beeld();
  }

  #verzet(delen, [du, dv]) {
    const mx = this.vorm.bol.userData.mx ??= new THREE.Object3D().matrix;
    for (const { o, i, m } of delen) {
      mx.copy(m); mx.elements[12] -= du; mx.elements[14] -= dv;
      o.setMatrixAt(i, mx); o.instanceMatrix.needsUpdate = true;
    }
    this.beeld();
  }

  #invoer() {
    const h = this.houder;
    let sleep = null, wijst = 0;
    const plek = (e) => { const r = h.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const los = () => {
      h.releasePointerCapture?.(sleep.id);
      h.classList.remove('sleept');
      this.stuur.enabled = true;
      this.#omring(null);
      sleep = null;
    };
    // Luister eerder dan OrbitControls: wie een plant vastpakt, draait het beeld niet.
    h.addEventListener('pointerdown', (e) => {
      if (sleep) {
        // Een tweede vinger: zet de plant terug en laat beide vingers het beeld bedienen.
        const { id, p, delen } = sleep, r = h.getBoundingClientRect();
        this.#verzet(delen, [0, 0]); los();
        this.r.domElement.dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, pointerType: e.pointerType, clientX: p[0] + r.left, clientY: p[1] + r.top }));
        return;
      }
      if (this.greep !== 'plant' || e.button || !e.isPrimary || !this.stand) return;
      const p = plek(e), g = this.#plantBij(p, e.pointerType === 'mouse' ? 10 : 24);
      if (!g) return;
      e.stopPropagation();
      cancelAnimationFrame(this.raf);
      this.stuur.enabled = false;
      const delen = [];
      for (const o of this.groen.children) o.userData.wie.forEach((nr, i) => {
        if (nr !== g.nr) return;
        const m = new THREE.Object3D().matrix; o.getMatrixAt(i, m); delen.push({ o, i, m });
      });
      sleep = { ...g, id: e.pointerId, begin: p, p, delen, d: null };
      h.setPointerCapture(e.pointerId);
      h.classList.add('sleept');
      this.#omring(g.item);
    }, true);
    h.addEventListener('pointermove', (e) => {
      const p = plek(e);
      if (!sleep) {
        // Met een muis zie je vooraf welke groep je vastpakt.
        if (this.greep !== 'plant' || e.pointerType !== 'mouse' || e.buttons) return;
        cancelAnimationFrame(wijst);
        wijst = requestAnimationFrame(() => {
          if (sleep || this.greep !== 'plant') return;
          const g = this.#plantBij(p, 10);
          h.classList.toggle('pakbaar', !!g);
          this.#omring(g?.item ?? null);
        });
        return;
      }
      if (e.pointerId !== sleep.id) return;
      sleep.p = p;
      const dx = p[0] - sleep.begin[0], dy = p[1] - sleep.begin[1];
      if (!sleep.d && Math.hypot(dx, dy) < 5) return;
      const { origin: o, direction: r } = this.#straal([sleep.opScherm[0] + dx, sleep.opScherm[1] + dy]).ray;
      if (r.y > -0.02) return; // boven de horizon ligt geen grond
      const t = -o.y / r.y, { u0, u1, v0, v1 } = KADER.staand;
      const u = klem(-(o.x + r.x * t), u0, u1), v = klem(-(o.z + r.z * t), v0, v1);
      sleep.d = [u + sleep.voet.x, v + sleep.voet.z];
      const erf = erfafstand(sleep.item, sleep.d);
      this.#verzet(sleep.delen, sleep.d);
      this.#omring(sleep.item, sleep.d, !erf.ok);
      this.bij.tijdensSlepen(sleep.item, sleep.d, erf);
    });
    const klaar = (e) => {
      if (e.pointerId !== sleep?.id) return;
      const { item, d, delen } = sleep;
      los();
      if (d && e.type === 'pointerup') this.bij.verplaats(item, d);
      else this.#verzet(delen, [0, 0]);
    };
    h.addEventListener('pointerup', klaar);
    h.addEventListener('pointercancel', klaar);
    h.addEventListener('pointerleave', () => { if (!sleep) { cancelAnimationFrame(wijst); h.classList.remove('pakbaar'); this.#omring(null); } });
  }

  #maat() {
    const w = this.houder.clientWidth, h = this.houder.clientHeight;
    if (!w || !h) return;
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.fov = w / h < 1 ? 68 : 50;
    this.cam.updateProjectionMatrix();
    this.beeld();
  }
  beeld() {
    if (this.wacht || this.uit) return;
    this.wacht = true;
    requestAnimationFrame(() => { this.wacht = false; this.r.render(this.scene, this.cam); });
  }

  kijk(naam, direct) {
    const b = BLIKKEN[naam];
    const smal = this.cam.aspect < 1 && b.smal;
    const van = W(...(smal ? b.smal : b).van), naar = W(...(smal ? b.smal : b).naar);
    cancelAnimationFrame(this.raf);
    if (direct || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.cam.position.copy(van); this.stuur.target.copy(naar); this.stuur.update(); this.beeld(); return;
    }
    const p0 = this.cam.position.clone(), t0 = this.stuur.target.clone(), begin = performance.now();
    const stap = (t) => {
      const k = klem((t - begin) / 1400, 0, 1), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      this.cam.position.lerpVectors(p0, van, e);
      this.stuur.target.lerpVectors(t0, naar, e);
      this.stuur.update(); this.beeld();
      if (k < 1) this.raf = requestAnimationFrame(stap);
    };
    this.raf = requestAnimationFrame(stap);
  }

  teken(stand) {
    this.stand = stand;
    this.#licht();
    this.#omgeving();
    this.#planten();
    this.beeld();
  }

  #licht() {
    const { m, uur, zon } = this.stand;
    const z = zon ? zonInPlan(m, uur) : { hoogte: 0.95, u: 0.45, v: -0.89 };
    const mu = BLIKKEN.vogel.naar[0], mv = BLIKKEN.vogel.naar[1];
    const op = Math.max(z.hoogte, 0.02);
    this.zon.position.copy(W(mu + z.u * Math.cos(op) * 70, mv + z.v * Math.cos(op) * 70, Math.sin(op) * 70));
    this.zon.target.position.copy(W(mu, mv));
    const dag = klem(z.hoogte / 0.35, 0, 1);
    this.zon.intensity = z.hoogte <= 0 ? 0 : 0.5 + 2.6 * dag;
    this.zon.color.set(meng('#FFB36B', '#FFF4DF', dag));
    this.hemel.intensity = 0.7 + 1.1 * klem((z.hoogte + 0.1) / 0.4, 0, 1);
    const lucht = meng(z.hoogte < 0 ? '#5C6E93' : '#F3C9A2', m === 12 || m <= 2 ? '#D5E0E8' : '#BFE0F0', z.hoogte < 0 ? klem(1 + z.hoogte * 6, 0, 0.4) : dag);
    this.scene.background = new THREE.Color(lucht);
    this.scene.fog = new THREE.Fog(lucht, 60, 190);
  }

  #plat(pts, y, kleur, groep = this.vast) {
    const g = new THREE.ShapeGeometry(vlakVorm(pts));
    g.rotateX(-Math.PI / 2);
    const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: kleur, side: THREE.DoubleSide }));
    o.position.y = y; o.receiveShadow = true;
    groep.add(o);
    return o;
  }
  #blok(u, v, y, bu, bv, h, kleur, extra = {}) {
    const o = new THREE.Mesh(this.vorm.blok, new THREE.MeshLambertMaterial({ color: kleur, ...extra }));
    o.scale.set(bu, h, bv); o.position.copy(W(u, v, y + h / 2));
    o.castShadow = !extra.transparent; o.receiveShadow = true;
    this.vast.add(o);
    return o;
  }

  #omgeving() {
    const { m } = this.stand;
    const sleutel = `${m}-${this.stand.g}`;
    if (this.vastSleutel === sleutel) return;
    this.vastSleutel = sleutel;
    this.vast.traverse((o) => { if (o.isMesh && o.geometry !== this.vorm.blok) o.geometry.dispose(); o.material?.dispose?.(); if (o.isInstancedMesh) o.dispose(); });
    this.vast.clear();
    const winter = m === 12 || m <= 2;
    const gras = winter ? '#93A77E' : m >= 10 ? '#98B073' : '#8DBB66';
    this.#plat([[-160, -160], [200, -160], [200, 160], [-160, 160]], -0.06, meng(gras, '#B9C7A0', 0.45));
    for (const w of WEGEN) {
      const p = w.pts, l = [], r = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const n = [(-(b[1] - a[1]) / k) * (w.breed / 2), ((b[0] - a[0]) / k) * (w.breed / 2)];
        l.push([p[i][0] + n[0], p[i][1] + n[1]]); r.unshift([p[i][0] - n[0], p[i][1] - n[1]]);
      }
      this.#plat([...l, ...r], -0.03, { rijweg: '#75797C', fietspad: '#A8695A', erf: '#BDB8AE' }[w.soort]);
    }
    this.#plat(PERCEEL, 0, gras);
    VLAKKEN.forEach((v, i) => {
      const kl = { gazon: meng(gras, '#A9CC7C', winter ? 0.1 : 0.5), border: meng('#6E5440', '#5B8246', winter ? 0.2 : [0.1, 0.55, 0.75][this.stand.g]), klaver: meng(gras, '#6FA850', 0.4), dennenschors: '#7F573D', schors: '#A98360', pad: '#D8C6A0', terras: '#CBBFAD', oprit: '#BDB6AA', wadi: '#6F9C86', bak: '#6B4830' }[v.soort];
      this.#plat(v.rond ? vloeiendePunten(v.pts) : v.pts, 0.012 + i * 0.004, kl);
    });
    for (const b of GEBOUWEN) this.#gebouw(b);
    for (const b of BOUWSELS) this.#bouwsel(b);
  }

  #gebouw(b) {
    if (b.open) {
      // Overkapping: een plat dak op palen
      const [a, c] = [b.pts[0], b.pts[2]];
      this.#blok((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, b.goot - 0.15, c[0] - a[0], c[1] - a[1] + 0.2, 0.15, b.dak);
      for (const v of [a[1] + 0.1, c[1] - 0.1]) this.#blok(c[0] - 0.1, v, 0, 0.14, 0.14, b.goot - 0.15, '#EDEBE6');
      return;
    }
    const g = new THREE.ExtrudeGeometry(vlakVorm(b.pts), { depth: b.goot, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    if (b.plat) this.#plat(b.plat, b.goot + 0.02, b.dak);
    const muur = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: b.muur ?? '#E3DDD2' }));
    muur.castShadow = muur.receiveShadow = true;
    this.vast.add(muur);
    // Zadeldak over de vier hoeken: de noklijn ligt tussen de korte kanten
    const q = b.dakvlak ?? b.pts;
    const m = [0, 1].map((i) => q.reduce((s, p) => s + p[i], 0) / 4);
    const uit = (p, y) => W(p[0] + Math.sign(p[0] - m[0]) * 0.3, p[1] + Math.sign(p[1] - m[1]) * 0.3, y);
    const langsU = Math.abs(b.nok[0][0] - b.nok[1][0]) > Math.abs(b.nok[0][1] - b.nok[1][1]);
    const [A, B, C, D] = (langsU ? [q[0], q[1], q[2], q[3]] : [q[1], q[2], q[3], q[0]]).map((p) => uit(p, b.goot - 0.12));
    const rek = (p, z) => W(p[0] + (langsU ? z * 0.3 : 0), p[1] + (langsU ? 0 : z * 0.3), b.h);
    const N0 = rek(b.nok[0], -1), N1 = rek(b.nok[1], 1);
    const maak = (d, kleur) => {
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(d.flatMap((p) => p.toArray())), 3));
      dg.computeVertexNormals();
      const o = new THREE.Mesh(dg, new THREE.MeshLambertMaterial({ color: kleur, side: THREE.DoubleSide }));
      o.castShadow = true;
      this.vast.add(o);
    };
    maak([A, B, N1, A, N1, N0, D, N0, N1, D, N1, C], b.dak ?? '#8C8781');
    // Topgevels: van de muur tot vlak onder het dak
    const half = Math.abs(langsU ? q[0][1] - q[3][1] : q[0][0] - q[1][0]) / 2;
    const rand = b.goot - 0.12 + (0.3 * (b.h - b.goot + 0.12)) / (half + 0.3) - 0.02;
    const gevel = (p, r, n) => {
      const [k, l, m, o, t] = [W(...p, b.goot - 0.05), W(...r, b.goot - 0.05), W(...r, rand), W(...n, b.h - 0.02), W(...p, rand)];
      return [k, l, m, k, m, t, t, m, o];
    };
    maak([...(langsU ? gevel(q[0], q[3], b.nok[0]) : gevel(q[0], q[1], b.nok[0])), ...(langsU ? gevel(q[1], q[2], b.nok[1]) : gevel(q[3], q[2], b.nok[1]))], b.muur ?? '#E3DDD2');
    for (const r of b.ramen ?? []) this.#blok(r[0], r[1], r[2], r[3], r[4], r[5], r[6] ?? '#4D6470');
  }

  #bouwsel(b) {
    const hout = '#9B7450';
    const paal = (u, v, h, d = 0.1) => this.#blok(u, v, 0, d, d, h, hout);
    if (b.soort === 'kas') {
      const glas = { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide };
      this.#blok(b.u, b.v, 0, b.b, b.d, 0.4, '#8E5B47');
      this.#blok(b.u, b.v, 0.4, b.b, b.d, 1.4, '#D7F0EE', glas);
      const langsU = b.b >= b.d, n = 6;
      for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
        const u = langsU ? b.u - b.b / 2 + (i * b.b) / n : b.u + (s * b.b) / 2, v = langsU ? b.v + (s * b.d) / 2 : b.v - b.d / 2 + (i * b.d) / n;
        this.#blok(u, v, 0.4, 0.045, 0.045, 1.4, '#F4F6F2');
        const half = (langsU ? b.d : b.b) / 2, st = this.#blok(langsU ? u : b.u + (s * half) / 2, langsU ? b.v + (s * half) / 2 : v, 0, 0.045, 0.045, 1, '#F4F6F2');
        const l = Math.hypot(half, 0.75);
        st.scale.set(langsU ? 0.045 : l, 0.045, langsU ? l : 0.045); st.position.y = 1.8 + 0.375;
        if (langsU) st.rotation.x = -s * Math.atan2(0.75, half); else st.rotation.z = s * Math.atan2(0.75, half);
      }
      this.#blok(b.u, b.v, 2.53, langsU ? b.b : 0.06, langsU ? 0.06 : b.d, 0.06, '#F4F6F2');
      const half = (langsU ? b.d : b.b) / 2, l = Math.hypot(half, 0.75);
      for (const s of [-1, 1]) {
        const p = this.#blok(langsU ? b.u : b.u + (s * half) / 2, langsU ? b.v + (s * half) / 2 : b.v, 0, 1, 1, 1, '#D7F0EE', glas);
        p.scale.set(langsU ? b.b : l, 0.02, langsU ? l : b.d); p.position.y = 2.175;
        if (langsU) p.rotation.x = -s * Math.atan2(0.75, half); else p.rotation.z = s * Math.atan2(0.75, half);
      }
    } else if (b.soort === 'pergola') {
      const h = 2.35;
      for (const s of [-1, 1]) for (const t of [-1, 1]) paal(b.u + (s * b.b) / 2, b.v + (t * b.d) / 2, h, 0.12);
      for (const s of [-1, 1]) this.#blok(b.u + (s * b.b) / 2, b.v, h, 0.08, b.d + 0.3, 0.14, hout);
      const n = Math.round(b.d / 0.55);
      for (let i = 0; i <= n; i++) this.#blok(b.u, b.v - b.d / 2 + (i * b.d) / n, h + 0.14, b.b + 0.4, 0.05, 0.1, hout);
    } else if (b.soort === 'boog') {
      const langsU = b.langs === 'u', half = (langsU ? b.d : b.b) / 2, diep = langsU ? b.b : b.d, n = Math.max(2, Math.round(diep / 0.9) + 1);
      for (let i = 0; i < n; i++) {
        const t = -diep / 2 + (i * diep) / (n - 1);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(half, 0.03, 6, 18, Math.PI), new THREE.MeshLambertMaterial({ color: '#4B5A48' }));
        ring.position.copy(langsU ? W(b.u + t, b.v, 1.35) : W(b.u, b.v + t, 1.35));
        if (langsU) ring.rotation.y = Math.PI / 2;
        ring.castShadow = true;
        this.vast.add(ring);
        for (const s of [-1, 1]) this.#blok(langsU ? b.u + t : b.u + s * half, langsU ? b.v + s * half : b.v + t, 0, 0.05, 0.05, 1.35, '#4B5A48');
      }
    } else if (b.soort === 'schutting' || b.soort === 'poort') this.#hek(b);
    else if (b.soort === 'bak') {
      this.#blok(b.u, b.v, 0, b.b, b.d, 0.42, '#8A6242');
      this.#blok(b.u, b.v, 0.42, b.b - 0.14, b.d - 0.14, 0.02, '#4E3826');
    } else if (b.soort === 'spiraal') {
      for (let i = 0; i < 46; i++) {
        const t = i / 45, a = t * 11, r = (b.b / 2) * (1 - t * 0.85);
        this.#blok(b.u + Math.cos(a) * r, b.v + Math.sin(a) * r, 0, 0.2, 0.2, 0.18 + t * 0.6, i % 3 ? '#9C968C' : '#B0A99C');
      }
    } else if (b.soort === 'vuurschaal') {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.35, 14), new THREE.MeshLambertMaterial({ color: '#4A3F3A' }));
      s.position.copy(W(b.u, b.v, 0.18)); s.castShadow = true; this.vast.add(s);
    } else if (b.soort === 'tafel') {
      this.#blok(b.u, b.v, 0.7, b.b, b.d, 0.05, '#B08B62');
      for (const s of [-1, 1]) for (const t of [-1, 1]) this.#blok(b.u + s * (b.b / 2 - 0.1), b.v + t * (b.d / 2 - 0.1), 0, 0.07, 0.07, 0.7, '#B08B62');
      const lang = b.b > b.d;
      for (const s of [-1, 1]) for (const t of [-0.3, 0, 0.3]) {
        const u = lang ? b.u + t * b.b : b.u + s * (b.b / 2 + 0.35), v = lang ? b.v + s * (b.d / 2 + 0.35) : b.v + t * b.d;
        this.#blok(u, v, 0, 0.42, 0.42, 0.45, '#5E7F6B');
        this.#blok(lang ? u : u + s * 0.2, lang ? v + s * 0.2 : v, 0.45, lang ? 0.42 : 0.05, lang ? 0.05 : 0.42, 0.4, '#5E7F6B');
      }
    } else if (b.soort === 'bank') {
      this.#blok(b.u, b.v, 0, b.b, b.d, 0.45, '#A47D56');
    } else if (b.soort === 'hangmat') {
      const a = W(b.u - b.b / 2, b.v - b.d / 2, 1.5), c = W(b.u + b.b / 2, b.v + b.d / 2, 1.5);
      for (const p of [a, c]) { const o = this.#blok(0, 0, 0, 0.12, 0.12, 1.7, hout); o.position.set(p.x, 0.85, p.z); }
      const pts = [], n = 14, dwars = new THREE.Vector3().subVectors(c, a).setY(0).normalize().cross(new THREE.Vector3(0, 1, 0));
      const punt = (i, s) => { const t = i / n, q = new THREE.Vector3().lerpVectors(a, c, t); q.y = 1.5 - Math.sin(t * Math.PI) * 0.85 + Math.abs(s) * 0.12; return q.addScaledVector(dwars, s * 0.55 * Math.sin(t * Math.PI) ** 0.6); };
      for (let i = 0; i < n; i++) for (const [s, t] of [[-1, 0], [0, 1]]) pts.push(punt(i, s), punt(i + 1, s), punt(i, t), punt(i + 1, s), punt(i + 1, t), punt(i, t));
      const g = new THREE.BufferGeometry().setFromPoints(pts); g.computeVertexNormals();
      const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#E46A4A', side: THREE.DoubleSide })); o.castShadow = true; this.vast.add(o);
    } else if (b.soort === 'ton' || b.soort === 'pot') {
      const h = b.soort === 'ton' ? 0.95 : 0.4;
      const o = new THREE.Mesh(new THREE.CylinderGeometry(b.b / 2, b.b / 2.5, h, 14), new THREE.MeshLambertMaterial({ color: b.soort === 'ton' ? '#7B5B40' : '#C4693F' }));
      o.position.copy(W(b.u, b.v, h / 2)); o.castShadow = true; this.vast.add(o);
    } else if (b.soort === 'stap') {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(b.b / 2, b.b / 2, 0.05, 9), new THREE.MeshLambertMaterial({ color: '#B7B2A6' }));
      o.position.copy(W(b.u, b.v, 0.05)); o.receiveShadow = true; this.vast.add(o);
    } else if (b.soort === 'auto') {
      // Met de lange kant langs u of v
      const langsU = b.b > b.d, l = Math.max(b.b, b.d), br = Math.min(b.b, b.d);
      const hoek = ((b.draai ?? 0) * Math.PI) / 180, c = Math.cos(hoek), s = Math.sin(hoek);
      const deel = (x, y, z, lx, ly, h, kl) => {
        const [p, q] = langsU ? [x, y] : [y, x];
        this.#blok(b.u + p * c - q * s, b.v + p * s + q * c, z, langsU ? lx : ly, langsU ? ly : lx, h, kl).rotation.y = -hoek;
      };
      deel(0, 0, 0.25, l, br, 0.55, b.kleur ?? '#8FA3AD'); deel(0.2, 0, 0.8, l * 0.55, br * 0.86, 0.6, '#4B5B63');
      for (const a of [-1, 1]) for (const t of [-1, 1]) deel(a * l * 0.31, t * (br / 2 - 0.1), 0, 0.62, 0.22, 0.6, '#2B3034');
    } else if (b.soort === 'compost') this.#blok(b.u, b.v, 0, b.b, b.d, 0.9, '#7A5B41');
  }

  // Schutting of poort: planken tussen palen, in één keer getekend. De poort heeft open kieren en twee vleugels.
  #hek({ van, naar, h, soort, laag }) {
    const du = naar[0] - van[0], dv = naar[1] - van[1], l = Math.hypot(du, dv), poort = soort === 'poort';
    const n = poort ? 2 : Math.round(l / 1.85), rijen = laag ? 2 : poort ? 7 : 9, stuk = l / n, hoek = Math.atan2(dv, -du);
    const O = new THREE.Object3D(), delen = [], kleur = new THREE.Color();
    const zet = (t, y, lang, hoog, dik, k) => {
      O.position.copy(W(van[0] + du * t, van[1] + dv * t, y)); O.rotation.set(0, hoek, 0); O.scale.set(lang, hoog, dik); O.updateMatrix();
      delen.push([O.matrix.clone(), k]);
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < rijen; j++) {
      const r = (h - 0.12) / rijen;
      zet((i + 0.5) / n, 0.06 + r * (j + 0.5), stuk - (poort ? 0.12 : 0.04), r * (laag ? 0.3 : poort ? 0.62 : 0.93), 0.03, (i + j) % 2 ? '#A98A66' : '#B39470');
    }
    for (let i = 0; i <= n; i++) if (!poort || i !== 1) zet(i / n, (h + 0.05) / 2, 0.1, h + 0.05, 0.1, '#8A6A49');
    if (poort) for (const t of [0.04, 0.48, 0.52, 0.96]) zet(t, h / 2 + 0.02, 0.07, h - 0.06, 0.06, '#8A6A49');
    const o = new THREE.InstancedMesh(this.vorm.blok, new THREE.MeshLambertMaterial(), delen.length);
    delen.forEach(([mx, k], i) => { o.setMatrixAt(i, mx); o.setColorAt(i, kleur.set(k)); });
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
    this.vast.add(o);
  }

  #planten() {
    const { items, m, g, filter, plant } = this.stand;
    for (const o of [...this.groen.children]) { this.groen.remove(o); o.dispose(); }
    const zak = { bol: [], tak: [], spriet: [], stip: [] };
    let nr = -1; // bij welke plantgroep een vorm hoort, zodat je hem kunt aanwijzen en slepen
    const O = new THREE.Object3D(), op = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
    const zet = (soort, x, y, z, sx, sy, sz, kleur, rx = 0, ry = 0, rz = 0) => {
      O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix();
      zak[soort].push([O.matrix.clone(), kleur, nr]);
    };
    const tak = (a, b, dik, kleur) => {
      dir.subVectors(b, a); const l = dir.length();
      O.position.copy(a); O.quaternion.setFromUnitVectors(op, dir.normalize()); O.scale.set(dik, l, dik); O.updateMatrix();
      zak.tak.push([O.matrix.clone(), kleur, nr]);
    };
    for (const it of items) {
      nr++;
      const p = PLANTEN[it.sp], staat = toestand(p, m), gf = groei(p, g), rnd = toeval(it.id + '3');
      const dof = (filter && !filter(p, m)) || (plant && plant !== it.sp);
      const verf = (k) => (dof ? meng(k, '#C9D3C4', 0.78) : k);
      const basis = { lente: meng(p.kleur, '#C5E07A', 0.45), zomer: p.kleur, herfst: p.herfst, winterblad: p.houdtBlad, kaal: '#7B6653', weg: '#7B6653' }[staat];
      const kl = () => verf(meng(basis, rnd() < 0.5 ? '#16301C' : '#F2F0A8', rnd() * 0.26));
      const bast = verf('#6F5846');
      for (const q of it.pts) {
        const b = W(q[0], q[1], it.y ?? 0), h = p.h * gf * (0.92 + rnd() * 0.16), r = p.r * gf;
        const kroon = []; // plekken waar bloei en vrucht op komen: [x,y,z,straal]
        const vol = staat !== 'kaal' && staat !== 'weg';
        if (p.vorm === 'boom' || p.vorm === 'meerstam') {
          const stammen = p.vorm === 'boom' ? 1 : 4, sh = h * (p.vorm === 'boom' ? 0.42 : 0.5);
          for (let s = 0; s < stammen; s++) {
            const a = (s / stammen) * 6.28 + rnd(), uit = stammen > 1 ? r * 0.35 : 0;
            const top = new THREE.Vector3(b.x + Math.cos(a) * uit, sh, b.z + Math.sin(a) * uit);
            tak(b, top, (p.vorm === 'boom' ? 0.055 : 0.035) * (0.5 + gf * 0.6), bast);
            const nt = p.vorm === 'boom' ? 7 : 3;
            for (let i = 0; i < nt; i++) {
              const c = a + (i / nt) * 6.28 + rnd() * 0.6, e = new THREE.Vector3(b.x + Math.cos(c) * r * 0.75, sh + (h - sh) * (0.35 + rnd() * 0.55), b.z + Math.sin(c) * r * 0.75);
              tak(top, e, 0.025, bast);
              if (!vol) for (let k = 0; k < 3; k++) tak(new THREE.Vector3().lerpVectors(top, e, 0.4 + k * 0.2), new THREE.Vector3(e.x + (rnd() - 0.5) * r * 0.7, e.y + rnd() * h * 0.18, e.z + (rnd() - 0.5) * r * 0.7), 0.01, bast);
            }
          }
          const n = 18, my = (sh * 0.85 + h) / 2, hy = (h - sh * 0.85) / 2;
          for (let i = 0; i < n; i++) {
            const a = i * 2.4 + rnd() * 0.5, yy = (i + 0.5) / n * 2 - 1, rr = Math.sqrt(1 - yy * yy) * r * 0.64, s = r * (0.33 + rnd() * 0.13);
            const c = [b.x + Math.cos(a) * rr, my + yy * hy * 0.68, b.z + Math.sin(a) * rr, s];
            kroon.push(c);
            if (vol) zet('bol', c[0], c[1], c[2], s, s * 0.85, s, kl(), 0, rnd() * 6);
          }
        } else if (p.vorm === 'struik' || p.vorm === 'haag') {
          const n = p.vorm === 'haag' ? 4 : 11;
          for (let i = 0; i < n; i++) {
            const a = i * 2.4 + rnd(), rr = r * 0.62 * Math.sqrt((i + 0.3) / n), s = r * (p.vorm === 'haag' ? 0.85 : 0.4 + rnd() * 0.14);
            const y = p.vorm === 'haag' ? h * (0.14 + (i / n) * 0.86) - (i === n - 1 ? h * 0.02 : 0) : h * (0.3 + rnd() * 0.18 + 0.34 * (1 - i / n)), sy = p.vorm === 'haag' ? h * 0.2 : h * 0.25;
            const c = [b.x + Math.cos(a) * (p.vorm === 'haag' ? 0 : rr), y, b.z + Math.sin(a) * (p.vorm === 'haag' ? 0 : rr), s, sy];
            kroon.push(c);
            if (vol) zet('bol', c[0], c[1], c[2], s, sy, s, kl(), 0, rnd() * 6);
          }
          if (!vol) for (let i = 0; i < 11; i++) { const a = rnd() * 6.28, rr = r * (0.3 + rnd() * 0.6); tak(b, new THREE.Vector3(b.x + Math.cos(a) * rr, h * (0.6 + rnd() * 0.4), b.z + Math.sin(a) * rr), 0.014, bast); }
        } else if (p.vorm === 'klim') {
          // Klimmers volgen de schutting of een boog: it.muur = richting van het vlak ('u' of 'v'), it.leun = afstand tot de schutting
          const langsU = it.muur !== 'v', leun = it.leun ?? 0;
          const n = it.boog ? 20 : 12;
          for (let i = 0; i < n; i++) {
            const t = (rnd() - 0.5) * 2 * r, y = h * ((i + 0.5) / n), s = 0.26 + rnd() * 0.14;
            const c = [b.x + (langsU ? t : 0), y, b.z - leun * Math.min(1, y / 0.5) + (langsU ? 0 : t), s];
            if (it.boog && y > 1.35) {
              // Buig mee over de boog: it.boog = [richting in v, halve breedte]
              const [kant, half] = it.boog, hoek = ((y - 1.35) / (p.h - 1.35)) * 1.5;
              c[1] = 1.35 + Math.sin(hoek) * half; c[2] -= kant * half * (1 - Math.cos(hoek));
            }
            kroon.push(c);
            if (vol) zet('bol', c[0], c[1], c[2], langsU ? s * 1.3 : s * 0.55, s, langsU ? s * 0.55 : s * 1.3, kl(), 0, 0);
            else tak(b, new THREE.Vector3(c[0], c[1], c[2]), 0.01, it.sp === 'wijnbes' ? verf('#A2503F') : bast);
          }
        } else if (staat === 'weg') {
          if (p.vorm !== 'bol') for (let i = 0; i < 3; i++) zet('spriet', b.x + (rnd() - 0.5) * r * 0.5, b.y, b.z + (rnd() - 0.5) * r * 0.5, 0.02, 0.08, 0.02, verf('#8A7350'));
        } else if (p.vorm === 'bodem') {
          for (let i = 0; i < 3; i++) {
            const c = [b.x + (rnd() - 0.5) * r, b.y + h * 0.4, b.z + (rnd() - 0.5) * r, r * 0.75, h * 0.6];
            kroon.push(c); zet('bol', c[0], c[1], c[2], c[3], c[4], c[3], kl(), 0, rnd() * 6);
          }
        } else if (staat === 'kaal') {
          for (let i = 0; i < 5; i++) tak(b, new THREE.Vector3(b.x + (rnd() - 0.5) * r, h * 0.9, b.z + (rnd() - 0.5) * r), 0.012, bast);
        } else {
          // Vaste planten, kruiden, bollen, frambozenstokken: pollen van sprieten
          const slank = p.vorm === 'bol' || ['bieslook', 'iris', 'lavendel'].includes(it.sp), n = slank ? 9 : 7;
          const lh = p.vorm === 'spits' ? h * 0.35 : slank ? h * 0.85 : h * 0.7;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.28 + rnd() * 0.5, hel = 0.15 + rnd() * 0.4;
            zet('spriet', b.x + Math.cos(a) * r * 0.25, b.y, b.z + Math.sin(a) * r * 0.25, slank ? 0.02 : r * 0.28, lh * (0.8 + rnd() * 0.3), slank ? 0.02 : r * 0.28, kl(), Math.sin(a) * hel, 0, -Math.cos(a) * hel);
          }
          if (!slank && p.vorm !== 'spits') zet('bol', b.x, b.y + h * 0.35, b.z, r * 0.7, h * 0.32, r * 0.7, kl(), 0, rnd() * 6);
          if (p.vorm === 'spits' && m >= 6) {
            for (let s = 0; s < 2; s++) { const x = b.x + (rnd() - 0.5) * r, z = b.z + (rnd() - 0.5) * r; tak(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, h, z), 0.018, verf('#7FA557')); if (bloeit(p, m)) for (let i = 0; i < 9; i++) { const a = rnd() * 6; zet('stip', x + Math.cos(a) * 0.07, h * (0.4 + i * 0.065), z + Math.sin(a) * 0.07, 0.07, 0.06, 0.07, verf(rnd() < 0.5 ? p.bloei.kl : '#F3B6C6')); } }
          }
          if (p.vorm !== 'spits') kroon.push([b.x, b.y + h * 0.72, b.z, r * 0.85, h * 0.28]);
        }
        const strooi = (aantal, maat, kleur, onder) => {
          if (!kroon.length) return;
          for (let i = 0; i < aantal; i++) {
            const c = kroon[Math.floor(rnd() * kroon.length)], a = rnd() * 6.283, y = onder ? -rnd() * 0.8 : rnd() * 1.5 - 0.5, k = Math.sqrt(Math.max(0, 1 - y * y));
            zet('stip', c[0] + Math.cos(a) * k * c[3], c[1] + y * (c[4] ?? c[3]), c[2] + Math.sin(a) * k * c[3], maat, maat, maat, verf(kleur));
          }
        };
        const boomachtig = p.vorm === 'boom' || p.vorm === 'meerstam';
        const opp = klem(r * h, 0.05, 6);
        const grootBloem = { magnolia: 0.12, rododendron: 0.13, pioen: 0.1, dahlia: 0.09, hibiscus: 0.08, clematis: 0.08, daglelie: 0.08, vlinderstruik: 0.09 }[it.sp] ?? (boomachtig ? 0.06 : 0.04);
        if (bloeit(p, m) && p.vorm !== 'spits') strooi(klem(Math.round((grootBloem > 0.07 ? 22 : boomachtig ? 90 : 34) * opp * p.bloei.d), 5, 420), grootBloem, it.kl ?? p.bloei.kl);
        if (draagt(p, m)) strooi(klem(Math.round(9 * opp), 5, 40), { appel: 0.075, peer: 0.07, handpeer: 0.07, nashi: 0.08, pruim: 0.05, vijg: 0.055 }[it.sp] ?? 0.032, p.vrucht.kl, true);
      }
    }
    nr = -1;
    // Groente in de bakken
    if (m >= 4 && m <= 10) for (const b of BOUWSELS) {
      if (b.soort !== 'bak' || b.leeg) continue;
      const rnd = toeval(b.id), vol = [0, 0, 0, 0, 0.35, 0.6, 0.9, 1, 1, 0.85, 0.5][m];
      for (let u = -b.b / 2 + 0.22; u < b.b / 2 - 0.1; u += 0.3) for (let v = -b.d / 2 + 0.22; v < b.d / 2 - 0.1; v += 0.3) {
        const s = 0.15 * vol; zet('bol', -(b.u + u), 0.44 + s * 0.7, -(b.v + v), s, s * (0.8 + rnd()), s, meng(['#6BA84A', '#8FBF52', '#4E8F55'][Math.floor(rnd() * 3)], '#16301C', rnd() * 0.2), 0, rnd() * 6);
      }
    }
    const kleur = new THREE.Color();
    for (const s in zak) {
      if (!zak[s].length) continue;
      const o = new THREE.InstancedMesh(this.vorm[s], this.mat[s], zak[s].length);
      zak[s].forEach(([mx, k], i) => { o.setMatrixAt(i, mx); o.setColorAt(i, kleur.set(k)); });
      o.castShadow = s !== 'stip'; o.receiveShadow = true; o.frustumCulled = false;
      o.userData.wie = zak[s].map((z) => z[2]);
      this.groen.add(o);
    }
    this.getekend = new Set(this.groen.children.flatMap((o) => o.userData.wie).filter((i) => i >= 0));
  }
}
