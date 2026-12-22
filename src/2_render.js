/* ================= Rendu Three.js ================= */
const wrap = $('wrap');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
wrap.insertBefore(renderer.domElement, wrap.firstChild);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 9 / 16, .1, 230);
const hemiL = new THREE.HemisphereLight(0xffffff, 0x6b7a88, .82); scene.add(hemiL);
const sun = new THREE.DirectionalLight(0xffffff, .78); sun.position.set(-6, 14, 8); scene.add(sun);
let VW = 360, VH = 640;
function resize() {
  const w = window.innerWidth, h = window.innerHeight; let cw = w, ch = h;
  if (w / h > 9 / 16) cw = Math.round(h * 9 / 16);
  wrap.style.width = cw + 'px'; wrap.style.height = ch + 'px'; VW = cw; VH = ch;
  renderer.setSize(cw, ch, false); camera.aspect = cw / ch;
  camera.fov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(23)) / camera.aspect) * 180 / Math.PI;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// Caches de géométries et matériaux (partagés, jamais libérés)
const GC = {}, MC = {};
function geo(key, make) { return GC[key] || (GC[key] = make()); }
const bx = (w, h, d) => geo('b' + w + ',' + h + ',' + d, () => new THREE.BoxGeometry(w, h, d));
const cy = (r1, r2, h, s) => geo('c' + r1 + ',' + r2 + ',' + h + ',' + s, () => new THREE.CylinderGeometry(r1, r2, h, s));
function mat(c, o) {
  const k = c + (o ? JSON.stringify(o) : ''); if (MC[k]) return MC[k];
  let m; if (o && o.basic) { const p = Object.assign({ color: c }, o); delete p.basic; m = new THREE.MeshBasicMaterial(p); } else m = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  return (MC[k] = m);
}
const tmat = (c, op) => mat(c, { basic: 1, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });

function merge(parts) { /* toutes les pièces passent par l'atelier : facettes, teintes par face, ombre cuite, légère irrégularité proportionnelle à la taille */
  let lo = 1e9, hi = -1e9; for (const p of parts) { p.g.computeBoundingBox(); const bb = p.g.boundingBox; lo = Math.min(lo, bb.min.x, bb.min.y, bb.min.z); hi = Math.max(hi, bb.max.x, bb.max.y, bb.max.z); }
  return art(parts, { amp: clamp((hi - lo) * .011, .003, .03), f: 3.2 / Math.max(.3, hi - lo) * 2, jit: .07, ao: [.8, 1.05] });
}
const Box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x || 0, y || 0, z || 0);
const Cyl = (r1, r2, h, s, x, y, z) => new THREE.CylinderGeometry(r1, r2, h, s).translate(x || 0, y || 0, z || 0);
const Sph = (r, a, b, x, y, z) => new THREE.SphereGeometry(r, a, b).translate(x || 0, y || 0, z || 0);
function gunParts(w) {
  const P = [];
  switch (w) {
    case 'pistol': P.push({ g: Box(.07, .1, .26, .15, .5, -.18), c: 0x30343c }); break;
    case 'assault': P.push({ g: Box(.07, .1, .6, .15, .5, -.27), c: 0x2e4a2a }, { g: Box(.05, .14, .08, .15, .42, -.2), c: 0x222222 }); break;
    case 'shotgun': P.push({ g: Box(.09, .11, .55, .15, .5, -.25), c: 0x6b4423 }, { g: Box(.05, .05, .25, .15, .57, -.43), c: 0x333333 }); break;
    case 'rocket': P.push({ g: Cyl(.08, .08, .75, 8).rotateX(Math.PI / 2).translate(.15, .62, -.2), c: 0x55692f }, { g: Cyl(.05, .09, .1, 8).rotateX(Math.PI / 2).translate(.15, .62, -.6), c: 0xff4040 }); break;
    case 'laser': P.push({ g: Box(.08, .1, .55, .15, .5, -.25), c: 0xe8eeff }, { g: Box(.06, .06, .1, .15, .5, -.56), c: 0x40f0ff }); break;
    case 'minigun': P.push({ g: Cyl(.09, .09, .7, 8).rotateX(Math.PI / 2).translate(.15, .5, -.3), c: 0x26282c }, { g: Box(.12, .12, .14, .15, .5, -.68), c: 0x777777 }); break;
  }
  return P;
}
function helmParts(kind, c) {
  if (kind === 'beret') return [{ g: Cyl(.17, .15, .07, 10, 0, .9, 0).rotateZ(.15), c: 0xc0272d }];
  if (kind === 'cornes') return [{ g: Sph(.16, 8, 4, 0, .83, 0), c }, { g: new THREE.ConeGeometry(.05, .2, 6).rotateZ(.6).translate(-.16, .97, 0), c: 0xf0e0c0 }, { g: new THREE.ConeGeometry(.05, .2, 6).rotateZ(-.6).translate(.16, .97, 0), c: 0xf0e0c0 }];
  if (kind === 'couronne') return [{ g: Cyl(.15, .15, .14, 8, 0, .97, 0), c: 0xffc83a }, { g: Cyl(.155, .155, .03, 8, 0, .9, 0), c: 0xff3b3b }];
  return [{ g: new THREE.SphereGeometry(.16, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, .83, 0), c }];
}
function humanGeo(o) {
  const P = [{ g: Box(.3, .24, .17, 0, .12, 0), c: o.legs }, { g: Cyl(.16, .2, .44, 7, 0, .45, 0), c: o.body }, { g: Sph(.14, 8, 6, 0, .8, 0), c: o.skin || 0xf2c9a0 }];
  P.push(...helmParts(o.helm || 'casque', o.helmC));
  if (o.enemy) P.push({ g: Box(.06, .06, .03, -.05, .82, -.13), c: 0x220000 }, { g: Box(.06, .06, .03, .05, .82, -.13), c: 0x220000 }, { g: Box(.08, .3, .08, .22, .55, -.12).rotateX(-.6), c: o.body }, { g: Box(.08, .3, .08, -.22, .55, -.12).rotateX(-.6), c: o.body });
  if (o.cape) P.push({ g: Box(.4, .5, .05, 0, .5, .16), c: o.cape });
  if (o.w) P.push(...gunParts(o.w));
  return merge(P);
}
const vcMat = new THREE.MeshLambertMaterial({ vertexColors: true }), vcPlain = new THREE.MeshLambertMaterial({ vertexColors: true }); // vcMat : maillages instanciés avec couleur, vcPlain : maillages simples
let soldierGeo = {};
function buildSoldierGeos() {
  const sk = SKINS.find(s => s.id === SAVE.skins.color) || SKINS[0];
  for (const k in soldierGeo) soldierGeo[k].dispose();
  soldierGeo = {}; for (const k in CONFIG.weapons) soldierGeo[k] = humanGeo({ body: sk.c, legs: sk.l, helmC: sk.h, helm: SAVE.skins.helm, w: k });
  if (IM_READY) soldierIM.geometry = soldierGeo[G.weapon || 'pistol'];
  if (window.ARMY_READY) buildClassGeos();
}
let IM_READY = false;
buildSoldierGeos();
function makeIM(geom, m, n, colors, parent) {
  const im = new THREE.InstancedMesh(geom, m, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false;
  if (colors) { const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) im.setColorAt(i, c); im.instanceColor.setUsage(THREE.DynamicDrawUsage); }
  im.count = 0; (parent || scene).add(im); return im;
}
const MAXU = 420, MAXE = 460, MAXB = 900, MAXP = 700, MAXEB = 60, MAXC = 260;
const soldierIM = makeIM(soldierGeo.pistol, vcMat, MAXU, true);
IM_READY = true;
const enemyIM = makeIM(humanGeo({ enemy: 1, body: 0xe0302a, legs: 0x6a1a1a, helmC: 0x7a1010, skin: 0xf0b8a0 }), vcMat, MAXE, true);
const A_wing = s => { const v = [], c = [0, .05, 0], pts = [[s * .2, .1, -.25], [s * .75, .3, -.2], [s * .62, .12, .02], [s * .7, .22, .28], [s * .42, .06, .22], [s * .3, .1, .42], [s * .12, 0, .2]]; for (let i = 0; i < pts.length - 1; i++) v.push(...c, ...pts[i], ...pts[i + 1], ...c, ...pts[i + 1], ...pts[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g; };
const droneIM = makeIM(art([{ g: AT(ABlob(.22, 1), 0, 0, 0, 0, 0, 0, .9, .9, 1.3), c: 0x5a3a7a }, { g: AT(ABlob(.15, 0), 0, .06, -.26), c: 0x6a4a8a }, { g: AT(AHorn(.06, .2, 0, 4), -.09, .14, -.26, 0, 0, .3), c: 0x4a2a6a }, { g: AT(AHorn(.06, .2, 0, 4), .09, .14, -.26, 0, 0, -.3), c: 0x4a2a6a },
  { g: Box(.05, .04, .03, -.06, .08, -.4), c: 0xff3030, amp: 0, raw: 1 }, { g: Box(.05, .04, .03, .06, .08, -.4), c: 0xff3030, amp: 0, raw: 1 }, { g: A_wing(-1), c: 0x7a3a8a, amp: 0, jit: .18 }, { g: A_wing(1), c: 0x7a3a8a, amp: 0, jit: .18 },
  { g: AT(AHorn(.03, .12, 0, 3), -.06, -.2, 0, Math.PI), c: 0xe8e2d0 }, { g: AT(AHorn(.03, .12, 0, 3), .06, -.2, 0, Math.PI), c: 0xe8e2d0 }], { amp: .015, f: 4, ao: [.85, 1.05] }), vcMat, 80, true);
const shieldIM = makeIM(art([{ g: AT(ACut(.78, .9, .08, .82), 0, .5, .34), c: 0x7a8ea4 }, { g: AT(ACut(.84, .1, .1), 0, .9, .34), c: 0x5d6570 }, { g: AT(ACut(.1, .8, .1), 0, .5, .37), c: 0xe0b040 }, { g: AT(ACut(.5, .09, .1), 0, .62, .37), c: 0xe0b040 }, { g: AT(ABlob(.08, 0), 0, .62, .42), c: 0x5d6570 }], { amp: .015, f: 4 }), vcMat, 120, true);
const flagIM = makeIM(art([{ g: ASeg([-.25, .3, 0], [-.27, 1.95, 0], .035, .028, 5), c: 0x5e3c1e }, { g: AT(AHorn(.05, .14, 0, 4), -.27, 1.95, 0), c: 0xe0b040 }, { g: AT(ACut(.56, .42, .03, .55), .03, 1.66, 0), c: 0xd8281e }, { g: AT(ABlob(.07, 0), .02, 1.68, 0, 0, 0, 0, 1, 1, .5), c: 0xf4f0e6 }], { amp: .012, f: 4 }), vcMat, 40, true);
const bulletMat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide });
const arrowGeo = (() => { /* hampe, pointe, empennage ; pointe vers -z */
  const fl = (rz) => { const g = new THREE.BufferGeometry(), a = [0, 0, .2, 0, .09, .36, 0, 0, .36, 0, 0, .2, 0, 0, .36, 0, .09, .36, 0, 0, .2, 0, -.09, .36, 0, 0, .36, 0, 0, .2, 0, 0, .36, 0, -.09, .36]; g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); return g.rotateZ(rz); };
  return art([{ g: new THREE.BoxGeometry(.045, .045, .72), c: 0xb08a5a, raw: 1 }, { g: new THREE.ConeGeometry(.075, .2, 3, 1).rotateX(-Math.PI / 2).translate(0, 0, -.44), c: 0xffffff, raw: 1 }, { g: fl(0), c: 0xffffff, raw: 1 }, { g: fl(Math.PI / 2), c: 0xff6a4a, raw: 1 }], { amp: 0, jit: 0, ao: [1, 1] }).scale(1.35, 1.35, 1.35);
})();
const bulletIM = makeIM(arrowGeo, bulletMat, MAXB); bulletIM.count = MAXB;
const ebIM = makeIM(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7a1a }), MAXEB); ebIM.count = MAXEB;
const partIM = makeIM(new THREE.TetrahedronGeometry(.11, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAXP, true); partIM.count = MAXP;
const coinIM = makeIM(new THREE.CylinderGeometry(.28, .28, .07, 14).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffc400, emissive: 0x553300 }), MAXC);
const D = new THREE.Object3D(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
for (let i = 0; i < MAXB; i++) bulletIM.setMatrixAt(i, ZERO);
for (let i = 0; i < MAXP; i++) partIM.setMatrixAt(i, ZERO);
for (let i = 0; i < MAXEB; i++) ebIM.setMatrixAt(i, ZERO);
function setInst(im, i, x, y, z, ry, s, sy) { D.position.set(x, y, z); D.rotation.set(0, ry || 0, 0); D.scale.set(s, sy || s, s); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
const tmpC = new THREE.Color();
const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .22, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; scene.add(blob);
const shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x5fe0ff, transparent: true, opacity: .18, depthWrite: false }));
shieldMesh.visible = false; scene.add(shieldMesh);
let heroMesh = null;
function buildHeroMesh() {
  if (heroMesh) { scene.remove(heroMesh); heroMesh.geometry.dispose(); heroMesh = null; }
  const h = CONFIG.heroes[SAVE.hero]; if (!h || !SAVE.heroes[SAVE.hero]) return;
  heroMesh = new THREE.Mesh(humanGeo({ body: h.color, legs: 0x222222, helmC: 0x111111, helm: SAVE.hero === 'furie' ? 'cornes' : SAVE.hero === 'grena' ? 'beret' : 'casque', cape: 0xc0272d, w: 'assault' }), vcPlain);
  heroMesh.scale.setScalar(1.7); scene.add(heroMesh);
}

/* ================= Étiquettes DOM ================= */
const labelsEl = $('labels'), fxEl = $('fx');
const _v = new THREE.Vector3();
function project(x, y, d) { _v.set(x, y, -d).project(camera); return _v; }
class Label {
  constructor(cls, text) {
    this.el = document.createElement('div'); this.el.className = 'lbl ' + cls;
    this.sp = document.createElement('span'); this.text = String(text); if (this.text.includes('<')) this.sp.innerHTML = this.text.replace(/\n/g, '<br>'); else this.sp.textContent = this.text;
    this.el.appendChild(this.sp); labelsEl.appendChild(this.el); this.vis = true; this.bump = 0;
  }
  set(t) { t = String(t); if (t !== this.text) { this.text = t; if (t.includes('<')) this.sp.innerHTML = t.replace(/\n/g, '<br>'); else this.sp.textContent = t; } }
  cls(c) { this.el.className = 'lbl ' + c; }
  place(x, y, d, k) {
    if (G.sim) return;
    const dist = d - G.camD, p = project(x, y, d);
    const isGate = this.el.className.indexOf('gate') >= 0; /* les valeurs des portes se lisent dès que la porte apparaît */
    if (p.z > 1 || dist > (isGate ? 120 * Math.max(1, (G.kx || 0) / (HW * 2.6 / VW)) : 80) || dist < 1 || (/crate|gate/.test(this.el.className) && (d < G.d - 1 || G.mode === 'battle'))) { this.hide(); return; } // pas d'étiquette pour un objet déjà dépassé
    if (!this.vis) { this.el.style.display = ''; this.vis = true; }
    const s = (isGate ? clamp(22 / dist, .55, 1.25) : clamp(14 / dist, .3, 1.25)) * (k || 1) * (1 + this.bump * .35); this.bump *= .85;
    this.el.style.transform = `translate3d(${((p.x + 1) / 2 * VW) | 0}px,${((1 - p.y) / 2 * VH) | 0}px,0) scale(${s.toFixed(3)})`;
  }
  hide() { if (this.vis) { this.el.style.display = 'none'; this.vis = false; } }
  remove() { this.el.remove(); }
}
function setRich(e, t) { t = String(t); if (t.includes('<')) e.innerHTML = t.replace(/\n/g, '<br>'); else e.textContent = t; } // icônes SVG rendues, jamais affichées en texte brut
function floatText(txt, x, y, d, cls) {
  if (G.sim || fxEl.childElementCount > 7) return; // jamais plus de quelques textes à la fois
  const now = performance.now(); floatText.last = floatText.last || {}; if (now - (floatText.last[txt] || 0) < 700 || (/big/.test(cls) && now - (floatText.big || 0) < 1200)) return; floatText.last[txt] = now; if (/big/.test(cls)) floatText.big = now;
  const p = project(x, y, d); if (p.z > 1) return;
  const e = document.createElement('div'); e.className = 'ft ' + (cls || ''); setRich(e, txt);
  e.style.left = ((p.x + 1) / 2 * VW) + 'px'; e.style.top = ((1 - p.y) / 2 * VH) + 'px';
  fxEl.appendChild(e); setTimeout(() => e.remove(), 950);
}
const flashEl = $('flash');
function flash(color, op) {
  if (G.sim) return;
  flashEl.style.transition = 'none'; flashEl.style.background = color; flashEl.style.opacity = op || .35;
  requestAnimationFrame(() => { flashEl.style.transition = 'opacity .35s'; flashEl.style.opacity = 0; });
}
let toastT = 0;
function toast(msg, ms) { if (G.sim) return; const t = $('toast'); setRich(t, msg); t.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), ms || 2600); }

/* ================= Particules ================= */
const PS = []; for (let i = 0; i < MAXP; i++) PS.push({ on: false, x: 0, y: 0, d: 0, vx: 0, vy: 0, vd: 0, life: 0, s: 1, r: 0 });
let pCur = 0;
function burst(x, y, d, color, n, pow, size) {
  if (G.sim) return;
  tmpC.setHex(color);
  for (let k = 0; k < n; k++) {
    const p = PS[pCur], i = pCur; pCur = (pCur + 1) % MAXP;
    const a = Math.random() * 6.283, sp = (pow || 4) * (.4 + Math.random() * .8);
    p.on = true; p.x = x; p.y = y; p.d = d; p.vx = Math.cos(a) * sp; p.vd = Math.sin(a) * sp; p.vy = (pow || 4) * (.6 + Math.random());
    p.life = .5 + Math.random() * .35; p.s = Math.min(1.15, size || 1) * (.7 + Math.random() * .6); /* pas de grosses boîtes plates à l'écran */ p.r = Math.random() * 6;
    partIM.setColorAt(i, tmpC);
  }
  partIM.instanceColor.needsUpdate = true;
}
function updateParticles(dt) {
  for (let i = 0; i < MAXP; i++) {
    const p = PS[i]; if (!p.on) continue;
    p.life -= dt; if (p.life <= 0) { p.on = false; partIM.setMatrixAt(i, ZERO); continue; }
    p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.d += p.vd * dt; if (p.y < .05) { p.y = .05; p.vy *= -.3; p.vx *= .7; p.vd *= .7; }
    p.r += dt * 8; D.position.set(p.x, p.y, -p.d); D.rotation.set(p.r, p.r * .7, 0); const s = p.s * Math.min(1, p.life * 3); D.scale.set(s, s, s); D.updateMatrix(); partIM.setMatrixAt(i, D.matrix);
  }
  partIM.instanceMatrix.needsUpdate = true;
}

/* ================= Décor qui suit la troupe ================= */
function propGeo(kind) {
  switch (kind) {
    case 'tree': return merge([{ g: Cyl(.15, .2, 1, 6, 0, .5, 0), c: 0x7a5230 }, { g: new THREE.IcosahedronGeometry(.9, 0).translate(0, 1.6, 0), c: 0x3f9a3a }]);
    case 'cactus': return merge([{ g: Cyl(.28, .3, 2.2, 7, 0, 1.1, 0), c: 0x3f9a4a }, { g: Cyl(.16, .16, .8, 6, .5, 1.3, 0), c: 0x3f9a4a }, { g: Cyl(.16, .16, .6, 6, -.45, 1.0, 0), c: 0x3f9a4a }]);
    case 'pine': return merge([{ g: Cyl(.12, .16, .6, 6, 0, .3, 0), c: 0x6a4a2a }, { g: new THREE.ConeGeometry(.9, 1.6, 7).translate(0, 1.2, 0), c: 0x1f5e3a }, { g: new THREE.ConeGeometry(.55, .9, 7).translate(0, 2.1, 0), c: 0xffffff }]);
    case 'building': return merge([{ g: Box(2.2, 1.6, 2.2, 0, .8, 0), c: 0xefe2c4 }, { g: Box(2.26, .12, 2.26, 0, 1.0, 0), c: 0x6a4424 }, { g: Box(.12, 1.6, .12, -1.07, .8, -1.07), c: 0x6a4424 }, { g: Box(.12, 1.6, .12, 1.07, .8, -1.07), c: 0x6a4424 }, { g: new THREE.ConeGeometry(1.9, 1.3, 4).rotateY(Math.PI / 4).translate(0, 2.25, 0), c: 0xa8432f }, { g: Box(.5, .7, .06, 0, .35, -1.11), c: 0x5a3a1c }]);
    default: return merge([{ g: new THREE.DodecahedronGeometry(.9, 0).translate(0, .5, 0), c: 0x3a2c28 }, { g: new THREE.OctahedronGeometry(.3, 0).translate(.4, .3, .5), c: 0xff5a1a }]);
  }
}
const ENV = { group: null, ground: null, road: null, edges: [], dash: null, props: null, pd: [], span: 170 };
function buildEnv(theme) {
  if (ENV.group) { scene.remove(ENV.group); ENV.props && ENV.props.geometry.dispose(); }
  const W = new THREE.Group(); scene.add(W); ENV.group = W;
  scene.background = new THREE.Color(theme.sky); scene.fog = new THREE.Fog(theme.sky, 48, 125);
  ENV.ground = new THREE.Mesh(bx(340, .1, 300), mat(theme.ground)); ENV.ground.position.y = -.08; W.add(ENV.ground);
  ENV.road = new THREE.Mesh(bx(HW * 2, .1, 300), mat(theme.road)); ENV.road.position.y = -.05; W.add(ENV.road);
  ENV.edges = [-1, 1].map(s => { const e = new THREE.Mesh(bx(.34, .26, 300), mat(0x8a6a48)); e.position.set(s * (HW + .1), .1, 0); W.add(e); return e; }); // bordure de pierres et de bois
  ENV.dash = new THREE.InstancedMesh(bx(.7, .03, .9), mat(0xd9cbb0), 30); W.add(ENV.dash); // pavés au centre du chemin
  const n = 90; ENV.props = new THREE.InstancedMesh(propGeo(theme.prop), new THREE.MeshLambertMaterial({ vertexColors: true }), n); W.add(ENV.props);
  ENV.pd = [];
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, x = s > 0 ? 15.5 + Math.random() * 7 : -(8.2 + Math.random() * 6), sc = .8 + Math.random() * .8;
    ENV.pd.push({ x, d: -30 + (i / n) * ENV.span + Math.random() * 2, sc, sy: theme.prop === 'building' ? 2 + Math.random() * 6 : sc, r: Math.random() * 6.28 });
    const v = .8 + Math.random() * .35; tmpC.setRGB(v, v, v); ENV.props.setColorAt(i, tmpC);
  }
  ENV.lastD = -1e9;
}
function updateEnv() {
  const z = -(G.d + 60); ENV.ground.position.z = z; ENV.road.position.z = z; for (const e of ENV.edges) e.position.z = z;
  const hw = G.half || HW; ENV.road.scale.x = hw / HW; ENV.edges[0].position.x = -(hw + .1); ENV.edges[1].position.x = hw + .1;
  const base = Math.floor(G.d / 7) * 7 - 21;
  for (let i = 0; i < 30; i++) { D.position.set(0, .01, -(base + i * 7)); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); D.updateMatrix(); ENV.dash.setMatrixAt(i, D.matrix); }
  ENV.dash.instanceMatrix.needsUpdate = true;
  if (Math.abs(G.d - ENV.lastD) < 1) return; ENV.lastD = G.d;
  ENV.pd.forEach((p, i) => {
    while (p.d < G.d - 30) p.d += ENV.span; while (p.d > G.d - 30 + ENV.span) p.d -= ENV.span;
    D.position.set(p.x + Math.sign(p.x) * (hw - HW), 0, -p.d); D.rotation.set(0, p.r, 0); D.scale.set(p.sc, p.sy, p.sc); D.updateMatrix(); ENV.props.setMatrixAt(i, D.matrix);
  });
  ENV.props.instanceMatrix.needsUpdate = true;
}
const goodMat = tmat(0x2b8cff, .45), badMat = tmat(0xff3344, .45), mysMat = tmat(0xa040ff, .45), statMat = tmat(0x17c48a, .45), lockMat = tmat(0x9a9aa8, .55);
const whiteMat = mat(0xffffff);
