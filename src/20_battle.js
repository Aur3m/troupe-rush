/* ================= Combat final : deux armées en ligne, charge, mêlée, volées de flèches ================= */
var BT = { on: false };
const ORDB = { sh: 0, sw: 1, ar: 2 };
const arrow2IM = makeIM(merge([{ g: Box(.03, .03, .8, 0, 0, 0), c: 0x8a5a2b }, { g: new THREE.ConeGeometry(.045, .14, 4).rotateX(-Math.PI / 2).translate(0, 0, -.46), c: 0xd8dde2 }, { g: Box(.13, .02, .14, 0, 0, .34), c: 0xf4f4f4 }]), vcMat, 240, true);
const _aq = new THREE.Quaternion(), _az = new THREE.Vector3(0, 0, -1), _ad = new THREE.Vector3(), _ap = new THREE.Vector3(), _as = new THREE.Vector3(1, 1, 1), _am = new THREE.Matrix4();
function opLayout() { // armée adverse : boucliers devant, épées derrière, archers en retrait
  let row = 0; const per = 12, sp = .56;
  for (const c of ['sh', 'sw', 'ar']) {
    const us = BT.units.filter(u => u.c === c); if (!us.length) continue; if (c === 'ar') row += 2.4;
    us.forEach((u, i) => { const r = Math.floor(i / per), n = Math.min(per, us.length - r * per), col = i % per, R = row + r; u.tx = (col - (n - 1) / 2) * sp + (R % 2 ? sp * .25 : 0); u.tz = R * .54; u.front = c !== 'ar' && R < 2; });
    row += Math.ceil(us.length / per);
  }
}
function myLayout() { // ton armée en lignes face à l'ennemi
  const us = G.units.slice().sort((a, b) => ORDB[a.c] - ORDB[b.c] || b.k - a.k), sq = G.sq || 1; let z = 0, w = 0, d = 0, row = [], rows = 0, last = null;
  const flush = () => { if (!row.length) return; let x = -w / 2; for (const u of row) { const uw = .56 * US[u.k]; u.tx = (x + uw / 2) / sq; u.bz = -z - .27 * US[u.k]; u.front = u.c !== 'ar' && rows < 2; x += uw; } z += d; rows++; row = []; w = 0; d = 0; };
  for (const u of us) { if (last && u.c !== last && (u.c === 'ar' || last === 'ar')) { flush(); z += 1.4; } last = u.c; const uw = .56 * US[u.k]; if (w + uw > 6.6) flush(); row.push(u); w += uw; d = Math.max(d, .54 * US[u.k]); }
  flush();
}
const _dBattle = Duel.battle.bind(Duel), _dEnd = Duel.endBattle.bind(Duel), _dClean = Duel.cleanup.bind(Duel);
Duel.battle = function (opp) {
  _dBattle(opp); const b = this.bt; if (!b || G.sim || b.done) return;
  b.dur = 8; const nB0 = Math.max(1, armyN(b.B)), show = Math.min(140, Math.max(1, Math.round(nB0)));
  BT = { on: true, opp, rep: nB0 / show, units: [], cx: G.x, front: G.d + 22, adv: 0, march: true, melee: false, cheer: false, win: b.S.win, volT: [.5, .8], arrows: [], team: new THREE.Color(opp.col || 0xc8372f), look: new THREE.Vector3(G.camX * .7, (G.y || 0) + .5, -(G.d + 10)), fxT: 0 };
  for (const c of ['sh', 'sw', 'ar']) { const n = Math.round(show * (b.B[c] || 0) / nB0); for (let i = 0; i < n; i++) BT.units.push({ c, ph: Math.random() * 6.28, x: 0, z: 0, tx: 0, tz: 0 }); }
  opLayout(); for (const u of BT.units) { u.x = u.tx; u.z = u.tz; } myLayout(); if (SFX.horn) SFX.horn();
};
Duel.updateBattle = function (dt) {
  const b = this.bt; if (!b || b.done) return;
  const charge = 1.7, fight = b.dur - charge;
  let sp = b.fast && G.tapFast ? 2.2 : 1; if (b.close && b.prog > .86 && b.prog < 1) sp *= .4; // léger ralenti seulement à la fin d'un combat serré
  b.sp += (sp - b.sp) * Math.min(1, dt * 6); const dts = dt * b.sp; b.t += dts;
  const p = clamp((b.t - charge) / fight, 0, 1); b.prog = p;
  const [ma, mb] = this.frame(p), nA = armyN(ma), nB = armyN(mb);
  b.syncT -= dt; if (b.syncT <= 0) { b.syncT = .1; G.army = { sw: Math.round(ma.sw), ar: Math.round(ma.ar), sh: Math.round(ma.sh) }; G.N = armyN(G.army); syncCrowd(false); myLayout(); }
  if (G.sim) { if (b.t >= b.dur + 1) this.endBattle(); return; }
  const ca = sm(b.t / charge); BT.adv = lerp(0, 1.7, ca); BT.march = b.t < charge * .95; BT.melee = b.t >= charge * .9 && p < 1;
  for (const u of G.units) u.tz = (u.bz || 0) + (u.c === 'ar' ? 0 : BT.adv);
  const myFront = G.d + BT.adv + .35; BT.front = lerp(G.d + 22, myFront + .95, ca);
  if (b.t > charge * .88 && !BT.hit) { BT.hit = 1; G.shake = .45; SFX.boom(); for (let i = 0; i < 10; i++) burst(BT.cx + (Math.random() - .5) * 6, .4, myFront + .4, 0xb8a080, 5, 3, 2); } // choc des deux lignes
  for (const c of CLS) { // pertes adverses : le premier rang tombe, les suivants avancent
    const want = Math.round((mb[c] || 0) / BT.rep); let have = BT.units.filter(u => u.c === c);
    while (have.length > want) { const u = have.reduce((a, q) => a.tz < q.tz ? a : q); addDead(c, BT.cx + u.x, BT.front + u.z, 1, Math.PI, BT.team.getHex()); BT.units.splice(BT.units.indexOf(u), 1); have = have.filter(x => x !== u); BT.dirty = 1; }
  }
  if (BT.dirty) { opLayout(); BT.dirty = 0; }
  const k = Math.min(1, dt * 6); for (const u of BT.units) { u.x += (u.tx - u.x) * k; u.z += (u.tz - u.z) * k; }
  if (BT.melee) { // étincelles, poussière, fracas des lames
    BT.fxT -= dts; if (BT.fxT <= 0) { BT.fxT = .055; const x = BT.cx + (Math.random() - .5) * 6.2, d = myFront + .45 + (Math.random() - .5) * .4; burst(x, .7 + Math.random() * .4, d, Math.random() < .6 ? 0xffe08a : 0xffffff, 3, 3.5); if (Math.random() < .25) burst(x, .3, d, 0xb09a7a, 3, 1.5, 2); SFX.die(); if (SFX.clang && Math.random() < .5) SFX.clang(); }
  }
  for (let s = 0; s < 2; s++) { // volées de flèches en cloche, des deux côtés
    BT.volT[s] -= dts; if (BT.volT[s] > 0 || b.t < .4 || p >= 1) continue; BT.volT[s] = .8 + Math.random() * .25;
    const src = s ? BT.units.filter(u => u.c === 'ar') : G.units.filter(u => u.c === 'ar'), dst = s ? G.units : BT.units; if (!src.length || !dst.length) continue;
    const n = clamp(Math.round(src.length * .6), 2, 18);
    for (let i = 0; i < n && BT.arrows.length < 230; i++) {
      const a = src[(Math.random() * src.length) | 0], t = dst[(Math.random() * dst.length) | 0];
      const x0 = s ? BT.cx + a.x : a.wx, d0 = s ? BT.front + a.z : a.wd, x1 = s ? t.wx : BT.cx + t.x, d1 = s ? t.wd : BT.front + t.z;
      BT.arrows.push({ x0, d0, x1: x1 + (Math.random() - .5) * .6, d1: d1 + (Math.random() - .5) * .6, t: -i * .025, dur: .85 + Math.random() * .2, h: 2.2 + Math.abs(d1 - d0) * .09 });
    }
    if (SFX.volley) SFX.volley();
  }
  let ai = 0;
  for (let i = BT.arrows.length - 1; i >= 0; i--) {
    const a = BT.arrows[i]; a.t += dts / a.dur; if (a.t < 0) continue;
    if (a.t >= 1) { burst(a.x1, .15, a.d1, 0xa08a6a, 2, 1.2, 2); BT.arrows.splice(i, 1); continue; }
    const x = lerp(a.x0, a.x1, a.t), d = lerp(a.d0, a.d1, a.t), y = lerp(1.1, .4, a.t) + Math.sin(a.t * Math.PI) * a.h;
    _ad.set(a.x1 - a.x0, -.7 + Math.cos(a.t * Math.PI) * Math.PI * a.h, -(a.d1 - a.d0)).normalize(); _aq.setFromUnitVectors(_az, _ad);
    arrow2IM.setMatrixAt(ai++, _am.compose(_ap.set(x, y, -d), _aq, _as));
  }
  arrow2IM.count = ai; arrow2IM.instanceMatrix.needsUpdate = true;
  this.olab.set(b.opp.name + ' ' + fmtN(Math.round(nB))); this.olab.place(BT.cx, 2.4, BT.front + 2.2, 1);
  $('battleFill').style.width = (nA / Math.max(1, nA + nB) * 100).toFixed(1) + '%';
  if (p >= 1 && !b.endFx) { b.endFx = 1; BT.cheer = true; G.shake = .3; flash('#ffffff', .2); burst(BT.cx, 1.2, b.S.win ? BT.front + 1 : G.d, 0xffd84a, 34, 7); SFX.boom(true); setTimeout(() => (b.S.win ? SFX.win : SFX.lose)(), 250); }
  if (b.t >= charge + fight + 1.2) this.endBattle();
};
Duel.endBattle = function () { BT.on = false; arrow2IM.count = 0; return _dEnd(); };
Duel.cleanup = function () { BT.on = false; arrow2IM.count = 0; return _dClean(); };
function drawFoe(dt) {
  const t = G.time;
  for (const u of BT.units) {
    let arm = REST[u.c], walk = 0, lunge = 0, y = 0;
    if (BT.march) { const w = t * 13 + u.ph; walk = Math.sin(w) * .6; y = Math.abs(Math.sin(w)) * .05; }
    if (BT.cheer && !BT.win) { arm = 2.9; y += Math.abs(Math.sin(t * 9 + u.ph)) * .25; }
    else if (BT.melee && u.front) { const q = attackPose(u.c, t, u.ph); arm = q[0]; lunge = q[1]; walk = .15; }
    else if (u.c === 'ar' && (BT.melee || BT.march)) arm = attackPose('ar', t, u.ph)[0];
    troop(u.c, BT.cx + u.x, y, -(BT.front + u.z), Math.PI, 1, arm, walk, lunge, 0, BT.team, null);
  }
}
/* Caméra : elle recule et tourne doucement autour de la mêlée */
const _updCamB = updateCamera;
updateCamera = function (dt) {
  if (!(G.mode === 'battle' && BT.on) || G.sim) return _updCamB(dt);
  const b = Duel.bt, mid = (G.d + BT.front) / 2 - .5, R = G.Rs || G.R || 1, k = Math.min(1, dt * 2.4);
  const a = .08 + .3 * sm(b.t / 2.2) + b.t * .02, r = 11.5 + R * .6; // léger travelling, sans sortir de la route
  _ap.set(BT.cx * .6 + clamp(Math.sin(a) * r * .55, -3.5, 3.5), 7.4 + R * .45, -(mid - Math.cos(a) * r)); camera.position.lerp(_ap, k);
  if (G.shake > 0) { camera.position.x += (Math.random() - .5) * G.shake; camera.position.y += (Math.random() - .5) * G.shake; G.shake = Math.max(0, G.shake - dt * 1.8); }
  BT.look.lerp(_ad.set(BT.cx, .7, -mid), k); camera.lookAt(BT.look);
};
