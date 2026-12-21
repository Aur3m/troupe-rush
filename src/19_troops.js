/* ================= Troupes : modèles articulés, couleurs de classe, animations ================= */
// La tunique porte la couleur de la classe (épées orange, archers verts, boucliers bleus) : la composition se lit sur l'armée elle-même.
// Le pantalon et le plumet portent la couleur de l'équipe.
const SKINC = 0xf2c9a0, STEELC = 0xc9d2dc, IRONC = 0x5d6570, LEATHC = 0x5a3a1c, GOLDC = 0xe0b040;
const clsHex = c => parseInt(CL[c].col.slice(1), 16), shadeHex = (h, k) => new THREE.Color(h).multiplyScalar(k).getHex();
const SHOULDER = { sw: .21, sh: -.21, ar: -.2 }, REST = { sw: .45, sh: .3, ar: 1.42 };
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
function troopBody(c) {
  const col = clsHex(c), dk = shadeHex(col, .7), P = [
    { g: AT(ALimb(.145, .195, .34, 7, 1.06), 0, .6, 0), c: col }, { g: AT(ACut(.2, .16, .03), 0, .5, -.165), c: dk },
    { g: AT(ACut(.35, .055, .27), 0, .36, 0), c: LEATHC }, { g: Box(.06, .05, .02, 0, .36, -.14), c: GOLDC }, { g: AT(ABlob(.122, 1), 0, .72, 0), c: SKINC }];
  if (c !== 'ar') { const f = c === 'sw' ? -.21 : .21; P.push({ g: AT(ALimb(.045, .038, .25, 5), f, .595, 0), c: col }, { g: AT(ABlob(.045, 0), f, .33, 0), c: SKINC }); }
  if (c === 'sw') P.push({ g: new THREE.SphereGeometry(.135, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, .75, 0), c: STEELC }, { g: Cyl(.175, .175, .02, 10, 0, .75, 0), c: STEELC }, { g: Box(.022, .08, .02, 0, .71, -.125), c: STEELC },
    { g: new THREE.BoxGeometry(.04, .3, .04).rotateX(.5).translate(-.13, .3, .08), c: LEATHC });
  if (c === 'sh') P.push({ g: Cyl(.14, .14, .2, 8, 0, .79, 0), c: STEELC }, { g: Cyl(.15, .14, .03, 8, 0, .895, 0), c: IRONC }, { g: Box(.2, .025, .02, 0, .79, -.14), c: 0x1e2228 }, { g: Box(.03, .1, .02, 0, .75, -.14), c: 0x1e2228 },
    { g: Box(.06, .26, .06, .23, .38, -.08), c: 0x6a4a2a }, { g: Sph(.06, 6, 4, .23, .52, -.08), c: IRONC });
  if (c === 'ar') P.push({ g: new THREE.ConeGeometry(.16, .32, 8).translate(0, .88, .02), c: dk }, { g: Cyl(.15, .13, .13, 8, 0, .73, .03), c: dk },
    { g: Box(.07, .07, .22, .17, .55, -.08), c: col }, { g: Sph(.04, 6, 4, .15, .56, -.2), c: SKINC },
    { g: new THREE.CylinderGeometry(.055, .05, .34, 6).rotateX(.3).translate(.09, .56, .17), c: 0x6a4424 }, { g: Box(.09, .07, .07, .1, .74, .23), c: 0xf4f0e6 });
  return merge(P);
}
function troopArm(c) {
  const col = clsHex(c), P = [{ g: ALimb(.048, .04, .25, 5), c: col }, { g: AT(ABlob(.048, 0), 0, -.26, 0), c: SKINC }];
  if (c === 'sw') P.push({ g: Box(.035, .035, .11, 0, -.26, .03), c: LEATHC }, { g: Box(.15, .03, .035, 0, -.26, -.04), c: GOLDC }, { g: AT(ACut(.058, .46, .022, .3, 1), 0, -.26, -.28, -Math.PI / 2), c: 0xeef3f8 }, { g: Box(.018, .026, .36, 0, -.26, -.25), c: 0xb8c2cc });
  if (c === 'sh') P.push({ g: AT(ACut(.46, .64, .05, 1.22, 1), .15, -.14, -.2), c: col }, { g: AT(ACut(.5, .68, .03, 1.22, 1), .15, -.14, -.175), c: STEELC }, { g: Box(.06, .42, .02, .15, -.14, -.23), c: GOLDC }, { g: Box(.3, .06, .02, .15, -.08, -.23), c: GOLDC }, { g: Sph(.055, 6, 4, .15, -.14, -.24), c: STEELC });
  if (c === 'ar') P.push({ g: new THREE.TorusGeometry(.3, .018, 4, 12, Math.PI).rotateZ(Math.PI).rotateY(-Math.PI / 2).translate(0, -.26, 0), c: 0x7a4e26 }, { g: Box(.008, .008, .6, 0, -.25, 0), c: 0xf0f0f0 });
  return merge(P);
}
const troopLeg = () => merge([{ g: AT(ACut(.1, .2, .11, 1.1), 0, -.1, 0), c: 0xffffff }, { g: AT(ACut(.115, .09, .17, .85), 0, -.235, -.025), c: 0x6a5a4a }]);
const PLUME = { sw: [0, .86, 0, 0], sh: [0, .905, 0, 0], ar: [.08, .9, .02, -.6] };
function troopTeam(c) { // épaulières et plumet aux couleurs de l'équipe : on distingue les camps sans cacher la classe
  const p = PLUME[c], pl = AHorn(.05, .2, .55, 4).rotateZ(p[3]).translate(p[0], p[1], p[2] - .02);
  return merge([{ g: AT(ACut(.3, .07, .22), 0, .6, 0), c: 0xffffff }, { g: AT(ABlob(.09, 0), -.19, .585, 0, 0, 0, 0, 1.15, .78, 1.3), c: 0xe8e8e8 }, { g: AT(ABlob(.09, 0), .19, .585, 0, 0, 0, 0, 1.15, .78, 1.3), c: 0xe8e8e8 }, { g: pl, c: 0xffffff }]);
}
const NTB = MAXU + 300, TP = { body: {}, arm: {}, team: {}, legs: makeIM(troopLeg(), vcMat, NTB * 3 * 2, true) };
for (const c of CLS) { TP.body[c] = makeIM(troopBody(c), vcMat, NTB, true); TP.arm[c] = makeIM(troopArm(c), vcMat, NTB, true); TP.team[c] = makeIM(troopTeam(c), vcMat, NTB, true); }
const TD = { b: { sw: 0, ar: 0, sh: 0 }, l: 0, p: 0 }, _bm = new THREE.Matrix4(), _pm = new THREE.Matrix4(), _fm = new THREE.Matrix4(), _q = new THREE.Quaternion(), _eu = new THREE.Euler(), _v3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
const _tc = new THREE.Color(), _wc = new THREE.Color();
function troopBegin() { TD.b.sw = TD.b.ar = TD.b.sh = 0; TD.l = 0; }
function partAt(im, i, px, py, pz, rx, rz) { _pm.makeRotationFromEuler(_eu.set(rx || 0, 0, rz || 0)); _pm.setPosition(px, py, pz); im.setMatrixAt(i, _fm.multiplyMatrices(_bm, _pm)); }
// Un soldat : position, orientation, taille, angle du bras armé, pas, fente vers l'avant, chute (corps), couleur d'équipe, teinte
function troop(c, x, y, z, ry, s, arm, walk, lunge, tip, team, tint) {
  const i = TD.b[c]; if (i >= NTB || TD.l + 2 > NTB * 6) return; TD.b[c]++;
  if (lunge) { x -= Math.sin(ry) * lunge * s; z -= Math.cos(ry) * lunge * s; }
  _q.setFromEuler(_eu.set(tip || 0, ry, 0, 'YXZ')); _bm.compose(_v3.set(x, y, z), _q, _s3.set(s, s, s));
  const b = TP.body[c], a = TP.arm[c]; b.setMatrixAt(i, _bm); partAt(a, i, SHOULDER[c], .57, 0, arm, 0);
  b.setColorAt(i, tint || _wc); a.setColorAt(i, tint || _wc);
  partAt(TP.legs, TD.l, -.075, .27, 0, walk, 0); TP.legs.setColorAt(TD.l++, team); partAt(TP.legs, TD.l, .075, .27, 0, -walk, 0); TP.legs.setColorAt(TD.l++, team);
  TP.team[c].setMatrixAt(i, _bm); TP.team[c].setColorAt(i, team);
}
function troopEnd() {
  for (const c of CLS) for (const im of [TP.body[c], TP.arm[c], TP.team[c]]) { im.count = TD.b[c]; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
  TP.legs.count = TD.l; for (const im of [TP.legs]) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
}
// Gestes de combat : l'épée frappe, le bouclier cogne, l'archer vise
function attackPose(c, t, ph) {
  if (c === 'sw') { const k = (t * 1.8 + ph * .16) % 1; const a = k < .42 ? lerp(.4, 2.8, sm(k / .42)) : k < .56 ? lerp(2.8, .1, (k - .42) / .14) : lerp(.1, .4, (k - .56) / .44); return [a, k > .42 && k < .62 ? .1 : 0]; }
  if (c === 'sh') { const k = (t * 1.3 + ph * .16) % 1, p = k < .16 ? sm(k / .16) : k < .28 ? 1 : Math.max(0, 1 - (k - .28) / .4); return [.3 + .55 * p, .32 * p]; }
  const k = (t * 1.1 + ph * .16) % 1; return [1.72 - (k < .12 ? .3 * (1 - k / .12) : 0), 0];
}
const teamCol = () => _tc.setHex((SKINS.find(s => s.id === SAVE.skins.color) || SKINS[0]).c);
UCOL.splice(0, 4, [1, 1, 1], [1.07, 1.07, 1.07], [1.12, 1.12, 1.12], [1.22, 1.12, .9]); // les grades grandissent sans perdre la couleur de leur classe
/* Corps qui tombent quand des soldats meurent */
const DEAD = [];
function addDead(c, x, d, s, ry, team) { if (!G.sim) burst(x, .5, d, 0xd8cdb8, 3, 2.2); } // plus de corps au sol : un petit nuage de poussière
function drawDead(dt) {
  for (let i = DEAD.length - 1; i >= 0; i--) {
    const o = DEAD[i]; o.t += dt; if (o.t > 1.7) { DEAD.splice(i, 1); continue; }
    const tip = 1.45 * sm(o.t / .4), y = (G.y || 0) - Math.max(0, o.t - 1) * .7 * o.s;
    _tc.setRGB(.8, .8, .8); troop(o.c, o.x, y, -o.d, o.ry + o.side, o.s, 2.4, .2, 0, tip, o.team, _tc);
  }
}
/* Rendu : le joueur, les rivaux sur leurs pistes, les corps */
const _renderEntitiesT = renderEntities;
renderEntities = function (dt) {
  _renderEntitiesT(dt); if (G.sim) return;
  for (const c of CLS) { CLS_IM.me[c].count = 0; CLS_IM.op[c].count = 0; } if (window.mpIM) mpIM.visible = false;
  troopBegin(); drawMine(); drawSideArmies(); if (G.mode === 'battle' && window.BT && BT.on) drawFoe(dt); drawDead(G.mode === 'pause' || G.mode === 'perk' ? 0 : dt); troopEnd();
};
function engagedNow() {
  if (G.mode === 'battle') return false;
  if (G.clash) return true; const lim = G.d + G.R + 1.8;
  for (const e of G.enemies) if (e.alive && !e.T.fly && e.d < lim && e.d > G.d - 1) return true;
  return !!(G.boss && G.boss.active && !G.boss.dead && G.boss.type !== 'helico' && G.boss.d - G.d < G.R + 4);
}
function drawMine() {
  const t = G.time, moving = (G.mode === 'run' && !G.clash && !G.bossHold) || G.mode === 'bonus', fight = engagedNow(), team = new THREE.Color().copy(teamCol()), rage = G.hero.rage > 0;
  const shot = t - (G.shotT || -9) < .22, bt = G.mode === 'battle' && window.BT && BT.on ? BT : null, cheer = bt && bt.cheer && bt.win;
  if (fight && every('clashFx', 110)) { burst(G.x + (Math.random() - .5) * G.R * 1.6, .8, G.d + G.R * .9, Math.random() < .5 ? 0xffe08a : 0xffffff, 3, 3); if (Math.random() < .4) SFX.die(); }
  for (const u of G.units) {
    const c = u.c, s = u.s * US[u.k] * (c === 'ar' ? .84 : 1), hp = t - (u.hopT || -9); /* archers plus petits */ let arm = REST[c], walk = 0, lunge = 0, y = (G.y || 0) + (hp > 0 && hp < .42 ? Math.sin(hp / .42 * Math.PI) * .6 : 0); // petit saut à la naissance
    if (moving || (bt && bt.march)) { const w = t * 13 + u.ph; walk = Math.sin(w) * .6; y += Math.abs(Math.sin(w)) * .05; arm += c === 'sw' ? Math.sin(w + 1.6) * .22 : 0; }
    if (cheer) { arm = 2.9; y += Math.abs(Math.sin(t * 9 + u.ph)) * .25; }
    else if ((fight && !bt && u.tz > G.R * .2 && c !== 'ar') || (bt && bt.melee && u.front)) { const p = attackPose(c, bt ? t : t * .7, u.ph); arm = p[0]; lunge = bt ? p[1] : 0; walk = bt ? .15 : 0; } // en course : on reste en place et on frappe
    else if (c === 'ar' && (fight || (bt && bt.melee) || shot)) arm = attackPose('ar', t, u.ph)[0] + (shot ? .2 : 0);
    let tint = null; if (rage || u.k > 0) { const k = UCOL[u.k]; tint = _tc.setRGB(k[0] * (rage ? 1.5 : 1), k[1] * (rage ? .7 : 1), k[2] * (rage ? .7 : 1)).clone(); }
    if (c === 'ar' && !cheer) { const ft = t - (u.fireT || -9); if (ft >= 0 && ft < .32) { const q = 1 - ft / .32; arm = attackPose('ar', t, u.ph)[0] + .55 * q; lunge = -.1 * q; y += .05 * q; } } /* l'archer qui vient de tirer : bras levé puis recul */
    troop(c, u.wx, y, -u.wd, 0, s, arm, walk, lunge, 0, team, tint);
  }
}
function drawSideArmies() { // rivaux du duel et de la battle royale : on voit leur composition à leurs couleurs
  if (!(G.run === 'duel' || G.run === 'mp') || !MP.bots) return; const t = G.time;
  MP.bots.slice(0, 2).forEach((b, k) => {
    if (!b.alive || (window.BT && BT.on && BT.opp === b)) return;
    const x = G.run === 'duel' ? -10.5 : k ? 10.5 : -10.5, d = G.d + 14, m = Math.min(Math.round(b.N), 46), a = b.army || newArmy(b.N), tot = Math.max(1, armyN(a)), team = new THREE.Color(b.col || 0xc8372f);
    const list = []; for (const c of ['sh', 'sw', 'ar']) { const n = Math.round(m * (a[c] || 0) / tot); for (let i = 0; i < n; i++) list.push(c); }
    const pos = list.map((_, i) => { const r = .32 * Math.sqrt(i + .4), an = i * 2.39996; return [Math.cos(an) * r, Math.sin(an) * r]; }).sort((p, q) => q[1] - p[1]);
    list.forEach((c, i) => { const w = t * 13 + i * 1.3; troop(c, x + pos[i][0], Math.abs(Math.sin(w)) * .05, -(d + pos[i][1]), 0, 1, REST[c] + (c === 'sw' ? Math.sin(w + 1.6) * .22 : 0), Math.sin(w) * .6, 0, 0, team, null); });
  });
}
/* Pertes : les soldats retirés tombent au lieu de disparaître */
const _syncCrowdT = syncCrowd;
syncCrowd = function (pop) {
  if (G.sim) return _syncCrowdT.apply(this, arguments);
  const before = G.units.slice(), w0 = before.reduce((s, u) => s + UK[u.k], 0), r = _syncCrowdT.apply(this, arguments);
  const w1 = G.units.reduce((s, u) => s + UK[u.k], 0);
  /* les corps ne restent qu'au combat final : en course, l'armée ne sème plus de soldats derrière elle */
  if (w1 < w0 && G.mode === 'battle') { const now = new Set(G.units), team = teamCol().getHex(); let n = 0; for (const u of before) if (!now.has(u) && n++ < 14) addDead(u.c, u.wx, u.wd, u.s * US[u.k], 0, team); }
  return r;
};
/* Les flèches partent des archers ; sans archers, elles passent au-dessus des rangs depuis l'arrière */
const _fireVolleyT = fireVolley;
fireVolley = function () {
  G.shotT = G.time; const f = G.front;
  G.front = G.units.filter(u => u.c === 'ar').sort((a, b) => b.z - a.z); try { return _fireVolleyT(); } finally { G.front = f; }
};
