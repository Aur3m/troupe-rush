/* ================= Foule : soldats, Vétérans, Colosses ================= */
const UW = [1, 2.6, 6], US = [1, 1.55, 2.3], UK = [1, 5, 12];
const UCOL = [[1, 1, 1], [1.35, 1.15, .5], [.72, .76, .9]];
function composition(N) {
  const f = CONFIG.fuse; let c = 0, v = 0, s = N;
  if (N > f.base) { c = Math.floor((N - f.base) / f.col); const rest = N - c * f.col; v = Math.floor(Math.max(0, rest - f.base) / f.vet); s = rest - v * f.vet; }
  return [s, v, c];
}
function effN() { const c = composition(G.N); return G.N + c[1] * CONFIG.fuse.vet * CONFIG.fuse.vetBonus + c[2] * CONFIG.fuse.col * CONFIG.fuse.colBonus; }
function syncCrowd(pop) {
  const want = composition(Math.min(CONFIG.maxTroops, Math.max(0, G.N))), have = [0, 0, 0]; // au-delà de 999, l'affichage reste plein et le compteur fait foi
  for (const u of G.units) have[u.k]++;
  for (let k = 2; k >= 0; k--) {
    while (have[k] > want[k]) { let i = -1; for (let j = G.units.length - 1; j >= 0; j--) if (G.units[j].k === k) { i = j; break; } G.units.splice(i, 1); have[k]--; }
    if (have[k] < want[k] && k > 0 && pop && !G.sim) { floatText(k === 2 ? 'COLOSSE !' : 'VÉTÉRAN !', G.x, 2.8, G.d + 1, 'gold'); burst(G.x, 1, G.d, 0xffd84a, 14, 5); }
    while (have[k] < want[k]) { G.units.push({ k, x: (Math.random() - .5) * .3, z: (Math.random() - .5) * .3, tx: 0, tz: 0, s: pop ? 0 : 1, ph: Math.random() * 6.28, wx: G.x, wd: G.d }); have[k]++; }
  }
  G.units.sort((a, b) => b.k - a.k);
  const sp = CONFIG.spacing; let cum = 0;
  G.units.forEach((u, i) => { const r = sp * Math.sqrt(cum + UW[u.k] * .5), a = i * 2.39996; u.tx = Math.cos(a) * r; u.tz = Math.sin(a) * r; cum += UW[u.k]; });
  G.R = sp * Math.sqrt(cum + .4) + .25;
  G.front = G.units.slice().sort((a, b) => b.tz - a.tz);
  G.peakN = Math.max(G.peakN, G.N);
  if (G.cnt) { G.cnt.set(fmtN(G.N) + (G.N >= CONFIG.maxTroops && G.run !== 'master' ? ' MAX' : '')); G.cnt.bump = 1; }
}
function addTroops(k) { k = Math.min(k, capN() - G.N); if (k <= 0 && G.N >= CONFIG.maxTroops && every('maxTxt', 800)) floatText('MAX', G.x, 2.4, G.d + 2, 'gold'); if (k <= 0) return; G.N += k; syncCrowd(true); }
function loseTroops(k) {
  k = Math.min(k, G.N); if (k <= 0) return;
  for (let i = G.units.length - 1, c = 0; i >= 0 && c < 10; i--, c++) { const u = G.units[i]; burst(u.wx, .5, u.wd, 0x2f7bff, 2, 3); }
  G.N -= k; syncCrowd(false);
}
function killSoldiers(arr, cause) {
  if (!arr.length || G.N <= 0) return 0;
  let k = 0; for (const u of arr) k += UK[u.k];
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
  const main = own({ brute: 0x9a2020, tank: 0x4a5a2a, helico: 0x2a3550, spider: 0x2a2a30, golem: 0x5a3a2a }[type]);
  const dark = own(0x1e1e22), eye = new THREE.MeshBasicMaterial({ color: 0xffe030 }), hot = new THREE.MeshBasicMaterial({ color: 0xff6a1a });
  const A = (geom, m, x, y, z, rz) => { const o = addMesh(geom, m, x, y, z, g); if (rz) o.rotation.z = rz; return o; }; // z < 0 : face tournée vers la troupe
  let name = 'BOSS';
  if (type === 'brute') {
    name = 'LA BRUTE';
    for (const s of [-1, 1]) { A(bx(.85, 1.3, .95), dark, s * .7, .65, 0); A(bx(.75, 2, .75), main, s * 1.75, 2.3, 0); A(bx(.95, .9, .95), dark, s * 1.75, 1.05, -.1); A(new THREE.ConeGeometry(.22, .8, 6), mat(0xf0e0c0), s * .5, 4.85, 0, -s * .35); A(bx(.28, .18, .05), eye, s * .3, 4.05, -.62); }
    A(bx(2.7, 2.4, 1.7), main, 0, 2.5, 0); A(bx(1.4, 1.1, 1.2), main, 0, 4.15, 0);
  } else if (type === 'tank') {
    name = 'LE CHAR';
    for (const s of [-1, 1]) A(bx(.8, .9, 4), dark, s * 1.6, .45, 0);
    A(bx(2.6, 1, 3.4), main, 0, 1.2, 0); A(bx(1.8, .9, 1.8), main, 0, 2.1, .2);
    const b = A(geo('tankb', () => Cyl(.18, .18, 2.6, 10).rotateX(Math.PI / 2)), dark, 0, 2.15, -1.6); b.position.z = 1.6;
    A(bx(.5, .14, .05), eye, 0, 2.3, -1.12);
  } else if (type === 'helico') {
    name = "L'HÉLICO";
    A(bx(2, 1.4, 3.2), main, 0, 0, 0); A(bx(.5, .5, 2.6), main, 0, .2, 2.6); A(bx(1.6, .6, .1), eye, 0, .1, -1.62);
    const rot = new THREE.Group(); rot.position.set(0, .95, 0); g.add(rot); rot.add(new THREE.Mesh(bx(6, .06, .35), dark)); rot.add(new THREE.Mesh(bx(.35, .06, 6), dark)); g.userData.rotor = rot;
    for (const s of [-1, 1]) A(bx(.12, .5, 2.2), dark, s * .9, -.95, 0);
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
