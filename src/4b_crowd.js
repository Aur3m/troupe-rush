/* ================= Foule : trois classes, Vétérans (25), Colosses (125), super-troupes (1000) ================= */
const UW = [1, 2.6, 6, 14], US = [1, 1.55, 2.3, 3.4], UK = [1, 5, 12, 40];
const UCOL = [[1, 1, 1], [1.3, 1.15, .6], [.85, .88, 1], [1.6, 1.3, .45]];
const SUPER = { sw: 'CHAMPION', ar: 'GRAND ARC', sh: 'REMPART' };
function composition(N, base) {
  const f = CONFIG.fuse; base = base || f.base; let c = 0, v = 0, s = N;
  if (N > base) { c = Math.floor((N - base) / f.col); const rest = N - c * f.col; v = Math.floor(Math.max(0, rest - base) / f.vet); s = rest - v * f.vet; }
  return [s, v, c];
}
function effN() { const c = composition(Math.min(G.N, 99999)); return G.N + c[1] * CONFIG.fuse.vet * CONFIG.fuse.vetBonus + c[2] * CONFIG.fuse.col * CONFIG.fuse.colBonus; }
/* Très grandes armées : au-delà de 2 400 soldats, chaque soldat affiché en vaut plusieurs (2, 5, 10, 20…) et grossit un peu.
   L'armée garde ainsi la forme et le comportement d'une armée de 1 000 à 2 400, quel que soit son effectif réel. */
const SCALE_M = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000], US0 = US.slice();
function armyScaleStep(N) {
  let i = Math.max(0, SCALE_M.indexOf(G.scaleM || 1));
  while (i < SCALE_M.length - 1 && N / SCALE_M[i] > 2400) i++;
  while (i > 0 && N / SCALE_M[i - 1] < 1700) i--;
  const m = SCALE_M[i], up = m > (G.scaleM || 1); G.scaleM = m; const g = Math.min(1.3, 1 + .06 * i); for (let k = 0; k < 4; k++) US[k] = US0[k] * g;
  if (up && !G.sim && G.mode === 'run') { floatText(T('Soldats') + ' ×' + m, G.x, 4.2, G.d + 3, 'gold'); SFX.evo(); burst(G.x, 1.5, G.d, 0xffd84a, 26, 7); G.shake = Math.max(G.shake, .2); }
  return m;
}
function syncCrowd(pop) {
  reconcileArmy(); G.armyScale = 0; G.addCls = null;
  const A0 = G.army || newArmy(G.N), M = armyScaleStep(Math.max(1, armyN(A0))), A = {}; for (const c of CLS) A[c] = A0[c] > 0 ? Math.max(1, Math.round(A0[c] / M)) : 0;
  const N = Math.max(1, armyN(A)), want = {}, have = {};
  for (const c of CLS) {
    const n = Math.max(0, A[c]), sup = Math.floor(n / 1000), rest = n - sup * 1000;
    const cm = rest > 0 ? composition(Math.min(rest, 999), Math.max(12, Math.round(CONFIG.fuse.base * n / N))) : [0, 0, 0];
    want[c] = [cm[0], cm[1], cm[2], sup]; have[c] = [0, 0, 0, 0];
  }
  for (const u of G.units) have[u.c][u.k]++;
  for (const c of CLS) for (let k = 3; k >= 0; k--) {
    while (have[c][k] > want[c][k]) { let i = -1; for (let j = G.units.length - 1; j >= 0; j--) if (G.units[j].k === k && G.units[j].c === c) { i = j; break; } G.units.splice(i, 1); have[c][k]--; }
    if (have[c][k] < want[c][k] && k > 0 && pop && !G.sim) { if (k === 3) superFx(c); else { burst(G.x, 1, G.d, 0xffd84a, 14, 5); } }
    const par = pop && !G.sim && have[c][k] < want[c][k] ? G.units.filter(u => u.c === c && u.s > .6) : null; // les nouveaux sortent d'un soldat existant : on voit l'armée se dédoubler
    while (have[c][k] < want[c][k]) { const p = par && par.length ? par[(Math.random() * par.length) | 0] : null; G.units.push({ c, k, x: p ? p.x : (Math.random() - .5) * .3, z: p ? p.z : (Math.random() - .5) * .3, tx: 0, tz: 0, s: pop ? (p ? .6 : 0) : 1, ph: Math.random() * 6.28, wx: p ? p.wx : G.x, wd: p ? p.wd : G.d, hopT: p ? G.time + Math.random() * .12 : -9 }); have[c][k]++; }
  }
  crowdFormation();
  G.front = G.units.slice().sort((a, b) => b.tz - a.tz);
  G.peakN = Math.max(G.peakN, G.N);
  if (G.cnt) { G.cnt.set(fmtN(G.N)); G.cnt.bump = 1; }
}
function addTroops(k) { k = Math.min(k, capN() - G.N); if (k <= 0 && G.N >= capN() && every('maxTxt', 800)) floatText('MAX', G.x, 2.4, G.d + 2, 'gold'); if (k <= 0) return; G.N += k; syncCrowd(true); }
function loseTroops(k) {
  k = Math.min(k, G.N); if (k <= 0) return;
  for (let i = G.units.length - 1, c = 0; i >= 0 && c < 10; i--, c++) { const u = G.units[i]; burst(u.wx, .5, u.wd, 0x2f7bff, 2, 3); }
  G.N -= k; syncCrowd(false);
}
function killSoldiers(arr, cause) {
  if (!arr.length || G.N <= 0) return 0;
  let k = 0; for (const u of arr) k += UK[u.k] * (G.scaleM || 1); /* un soldat affiché en vaut plusieurs dans une très grande armée */
  k = Math.min(G.N, k);
  for (const u of arr) { const i = G.units.indexOf(u); if (i >= 0) { G.units.splice(i, 1); burst(u.wx, .5, u.wd, 0x2f7bff, 3, 3); } }
  G.N -= k; if (cause) G.deathCause = cause; syncCrowd(false); SFX.die(); buzz(25);
  if (every('lossTxt', 220)) floatText('−' + k, G.x, 1.6, G.d + G.R, 'bad');
  return k;
}
function nearestUnits(x, d, k) { return G.units.map(u => [u, (u.wx - x) ** 2 + (u.wd - d) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, k).map(a => a[0]); }
function protectedNow() { return G.inv > 0 || (G.pw.shield || 0) > 0; }
function useShield() {
  if (G.P.shield <= 0) return false;
  G.P.shield--; G.inv = 1; burst(G.x, 1, G.d, 0x5fe0ff, 20, 6); flash('#5fe0ff', .3); SFX.pick(); updatePerkTags(); return true;
}

/* ================= Boss (5 modèles) ================= */
function makeBoss(it) {
  const g = grp(0, it.d), type = it.type, own = c => new THREE.MeshLambertMaterial({ color: c });
  const main = own({ brute: 0x6f8a3a, tank: 0x8a5a2b, helico: 0x8e2a22, spider: 0x2a2a30, golem: 0x7a7468 }[type]);
  const dark = own(0x1e1e22), eye = new THREE.MeshBasicMaterial({ color: 0xffe030 }), hot = new THREE.MeshBasicMaterial({ color: 0xff6a1a });
  const A = (geom, m, x, y, z, rz) => { const o = addMesh(geom, m, x, y, z, g); if (rz) o.rotation.z = rz; return o; }; // z < 0 : face tournée vers la troupe
  let name = 'BOSS';
  if (type === 'brute') {
    name = "L'OGRE";
    for (const s of [-1, 1]) { A(bx(.85, 1.3, .95), dark, s * .7, .65, 0); A(bx(.75, 2, .75), main, s * 1.75, 2.3, 0); A(bx(.95, .9, .95), dark, s * 1.75, 1.05, -.1); A(new THREE.ConeGeometry(.22, .8, 6), mat(0xf0e0c0), s * .5, 4.85, 0, -s * .35); A(bx(.28, .18, .05), eye, s * .3, 4.05, -.62); }
    A(bx(2.7, 2.4, 1.7), main, 0, 2.5, 0); A(bx(1.4, 1.1, 1.2), main, 0, 4.15, 0);
  } else if (type === 'tank') {
    name = 'LE BÉLIER';
    for (const s of [-1, 1]) A(bx(.8, .9, 4), dark, s * 1.6, .45, 0);
    A(bx(2.6, 1, 3.4), main, 0, 1.2, 0); A(bx(1.8, .9, 1.8), main, 0, 2.1, .2);
    const b = A(geo('tankb', () => Cyl(.18, .18, 2.6, 10).rotateX(Math.PI / 2)), dark, 0, 2.15, -1.6); b.position.z = 1.6;
    A(bx(.5, .14, .05), eye, 0, 2.3, -1.12);
  } else if (type === 'helico') {
    name = 'LE DRAGON';
    A(bx(1.8, 1.4, 3.2), main, 0, 0, 0); A(bx(.9, .8, 1.3), main, 0, .55, -2); A(bx(.6, .3, .8), main, 0, .35, -2.8); A(bx(.5, .5, 2.8), main, 0, .1, 2.8);
    for (const s of [-1, 1]) { A(bx(.16, .14, .05), eye, s * .3, .75, -2.66); A(new THREE.ConeGeometry(.12, .5, 5), mat(0xf0e0c0), s * .3, 1.1, -1.9, -s * .4); A(bx(.25, .8, .25), dark, s * .6, -.9, -.6); A(bx(.25, .8, .25), dark, s * .6, -.9, 1); }
    const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .8, .5, 0); g.add(w); const m = new THREE.Mesh(bx(3.4, .08, 2.2), own(0xc24a32)); m.position.x = s * 1.7; w.add(m); const b = new THREE.Mesh(bx(3.4, .16, .16), dark); b.position.set(s * 1.7, .05, -1); w.add(b); w.userData.s = s; return w; });
    g.userData.rotor = { rotation: {}, wings };
  } else if (type === 'spider') {
    name = "L'ARAIGNÉE";
    A(Sph(1.3, 12, 10), main, 0, 1.9, .3); A(Sph(.8, 10, 8), main, 0, 1.9, -1);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const l = A(bx(2.6, .16, .16), dark, s * 1.6, 1.4, -1 + i * .7); l.rotation.z = s * .55; }
    for (const s of [-1, 1]) A(Sph(.16, 6, 5), eye, s * .3, 2.1, -1.7);
  } else {
    name = 'LE GOLEM';
    for (const s of [-1, 1]) { A(bx(1, 1.4, 1), main, s * .8, .7, 0); A(bx(1, 2.2, 1), main, s * 2, 2.6, 0); A(bx(.6, .15, .1), hot, s * .7, 2.8, -.86); }
    A(bx(3, 2.6, 1.8), main, 0, 2.8, 0); A(bx(1.4, 1.2, 1.3), main, 0, 4.7, 0); A(bx(.9, .18, .05), hot, 0, 4.8, -.68); A(bx(1.8, .15, .1), hot, 0, 2.2, -.92);
  }
  const weak = new THREE.Mesh(geo('weak', () => new THREE.SphereGeometry(.32, 10, 8)), new THREE.MeshBasicMaterial({ color: 0xfff15a }));
  weak.position.set(0, type === 'helico' ? 0 : 2.5, .95); g.add(weak);
  g.scale.setScalar(type === 'helico' ? 1.2 : 1.35); if (type === 'helico') g.position.y = 5.5;
  G.boss = { d: it.d, x: 0, hp: it.hp, max: it.hp, refN: it.refN, type, name, g, main, weak, active: false, dead: false, atkT: 2.2, atkN: 0, contactT: 0, flash: 0, phase: 1, wx: 0 };
}

/* ================= Fins de niveau ================= */
function makeEnd(it) {
  const E = { kind: it.kind, d: it.d, base: it.base, hp: it.hp, max: it.hp, steps: [], g: grp(0, it.d), labs: [] };
  if (it.kind === 'stairs') {
    CONFIG.stairs.forEach((mult, i) => {
      const h = (i + 1) * .4, d = it.d + i * 3; tmpC.setHSL(.6 - i * .055, .75, .55);
      addMesh(bx(HW * 2 - 1, h, 3), mat(tmpC.getHex()), 0, h / 2, d + 1.5);
      E.steps.push({ d, h, mult, cost: Math.max(1, Math.round(it.base * (1 + i * .35))), lab: new Label('step', '×' + fmt(mult)) });
    });
  } else if (it.kind === 'castle') {
    const c = E.g, stone = mat(0x9aa0ab), dark = mat(0x5a606b), roof = mat(0xc0272d);
    addMesh(bx(10, 4, 2), stone, 0, 2, -8, c).position.z = -8;
    for (const s of [-1, 1]) { const t = addMesh(cy(1.2, 1.3, 6, 10), stone, s * 5, 3, 0, c); t.position.z = -8; const r = addMesh(new THREE.ConeGeometry(1.5, 1.8, 10), roof, s * 5, 6.9, 0, c); r.position.z = -8; }
    const gate = addMesh(bx(2.6, 3, .3), dark, 0, 1.5, 0, c); gate.position.z = -6.9;
    for (let k = -2; k <= 2; k++) { const b = addMesh(bx(1, .7, 2), stone, k * 2, 4.35, 0, c); b.position.z = -8; }
    const fl = addMesh(bx(1.2, .7, .05), roof, .6, 6.6, 0, c); fl.position.z = -8; addMesh(cy(.05, .05, 2.4, 5), dark, 0, 5.4, 0, c).position.z = -8;
    E.lab = new Label('pill red', '🏰 ' + it.hp); E.castleD = it.d + 8;
  } else {
    addMesh(bx(4, .3, 4), mat(0x5a6478), 0, .15, it.d + 2);
    const pole = addMesh(bx(.25, 12, .25), mat(0xffd54a), 2.6, 6, it.d + 2);
    CONFIG.stairs.forEach((mult, i) => { E.steps.push({ d: it.d, h: (i + 1) * 1.1, mult, cost: Math.max(1, Math.round(it.base * (1 + i * .35))), lab: new Label('step', '×' + fmt(mult)) }); });
    E.stack = [];
  }
  G.end = E;
}

function superFx(c) { // fusion en super-troupe : lumière, son, texte
  G.superSeen = G.superSeen || {}; if (!G.superSeen[c]) { G.superSeen[c] = 1; floatText(SUPER[c], G.x, 3.2, G.d + 1, 'big'); } burst(G.x, 1.4, G.d, 0xffd84a, 40, 8); burst(G.x, 1.4, G.d, parseInt(CL[c].col.slice(1), 16), 30, 6); flash('#fff2c0', .35); SFX.win && SFX.good(); G.shake = .25;
}

/* Formation : un bloc par classe. Boucliers en ligne devant, épées au milieu, archers derrière, plus espacés.
   Les vétérans, colosses et super-troupes mènent leur bloc, au premier rang et au centre. */
const FCS = { sh: .44, sw: .42, ar: .47 }, FRS = { sh: .44, sw: .4, ar: .52 }, FGAP = .28;
function crowdFormation() {
  const n = G.units.length; if (!n) { G.R = .5; return; }
  if (G.mode === 'battle' && window.BT && BT.on) return; // combat final : les lignes sont posées une fois pour toutes
  const maxW = HW * 2 * .74, g0 = US[0], C = clamp(Math.ceil(Math.sqrt(n * 1.15) * 1.3), 4, Math.floor(maxW / (.42 * g0))), rowW = C * .42 * g0;
  const groups = []; let z = 0, halfW = .3;
  for (const c of ['sh', 'sw', 'ar']) {
    let any = false;
    for (let k = 3; k >= 0; k--) {
      const us = G.units.filter(u => u.c === c && u.k === k); if (!us.length) continue; any = true;
      const cw = FCS[c] * (k ? US[k] * 1.12 : g0), rw = FRS[c] * (k ? US[k] * .95 : g0), per = Math.max(1, Math.floor(rowW / cw)), slots = [];
      for (let i = 0, row = 0; i < us.length; row++) {
        const m = Math.min(per, us.length - i), off = (m === per && row % 2 && !k) ? cw * .25 : 0; // rangs légèrement décalés : moins raide qu'une grille
        for (let j = 0; j < m; j++, i++) { const x = (j - (m - 1) / 2) * cw + off; slots.push([x, z - rw / 2 - .03 * x * x]); halfW = Math.max(halfW, Math.abs(x) + cw / 2); } // front légèrement arrondi
        z -= rw;
      }
      groups.push([us, slots]);
    }
    if (any) z -= FGAP;
  }
  const D = -z - FGAP, mid = D / 2;
  for (const [us, slots] of groups) { // chaque soldat prend la place libre la plus proche : la formation ne se mélange pas quand quelqu'un tombe
    for (const p of slots) p[1] += mid;
    us.sort((a, b) => b.z - a.z);
    for (const u of us) { if (u.jx === undefined) { u.jx = (Math.random() - .5) * .09; u.jz = (Math.random() - .5) * .09; } let bi = 0, bd = 1e9; for (let j = 0; j < slots.length; j++) { const dx = slots[j][0] - u.x, dz = slots[j][1] - u.z, dd = dx * dx + dz * dz; if (dd < bd) { bd = dd; bi = j; } } const p = slots.splice(bi, 1)[0]; u.tx = p[0] + u.jx; u.tz = p[1] + u.jz; } // un peu de désordre : pas une grille parfaite
  }
  G.R = Math.max(halfW, mid * .85) + .2;
}
