/* ================= État du jeu ================= */
const G = {
  mode: 'loading', run: 'level', sim: false, L: 1, d: 0, x: 0, tx: 0, y: 0, yT: 0, N: 10, peakN: 10, units: [], front: [], R: 1, Rs: 1, sq: 1,
  weapon: 'pistol', wup: { dmg: 0, rate: 0, proj: 0, range: 0 }, evo: false, Wc: null, time: 0, slowT: 0, camD: -12, camX: 0, camY: 10, shake: 0,
  kills: 0, runCoins: 0, P: null, fireT: 0, spin: 0, clash: null, clashT: 0, bossHold: false, inv: 0, recT: 0, plan: null, pi: 0, endD: 0,
  gates: [], crates: [], cages: [], cbarrels: [], groups: [], enemies: [], barrels: [], obst: [], perks: [], powers: [], coins: [], rivals: [],
  boss: null, bossFx: [], end: null, ebul: [], strikes: [], camLift: 0, pw: {}, combo: 0, hero: { charge: 0, rage: 0 }, revived: false, bonus: null, result: null, world: null, cnt: null, deathCause: '',
};
function clearLevel() {
  Tips.pend = [];
  if (G.world) scene.remove(G.world);
  G.world = new THREE.Group(); scene.add(G.world);
  labelsEl.innerHTML = ''; fxEl.innerHTML = '';
  for (let i = 0; i < MAXB; i++) { BL[i].on = false; bulletIM.setMatrixAt(i, ZERO); }
  for (let i = 0; i < MAXP; i++) { PS[i].on = false; partIM.setMatrixAt(i, ZERO); }
  for (let i = 0; i < MAXEB; i++) ebIM.setMatrixAt(i, ZERO);
  for (const k of ['gates', 'crates', 'cages', 'cbarrels', 'groups', 'enemies', 'barrels', 'obst', 'perks', 'powers', 'coins', 'rivals', 'bossFx', 'ebul', 'strikes']) G[k] = [];
  G.boss = null; G.end = null; Duel.cleanup();
}
function addMesh(geom, m, x, y, d, parent) { const o = new THREE.Mesh(geom, m); o.position.set(x, y, -d); (parent || G.world).add(o); return o; }
function grp(x, d) { const g = new THREE.Group(); g.position.set(x, 0, -d); G.world.add(g); return g; }

function newRunState() {
  Object.assign(G, { scaleM: 1, camOff: 0, bd: 0, btd: 0, half: HW, halfT: HW, halfV: 0, d: 0, x: 0, tx: 0, y: 0, yT: 0, time: 0, kills: 0, runCoins: 0, fireT: 0, spin: 0, clash: null, bossHold: false, inv: 0, recT: 0, sq: 1, slowT: 0,
    bonus: null, result: null, combo: 0, revived: false, camLift: 0, clashLeft: 0, evo: false, Wc: null, pw: {}, deathCause: '', wup: { dmg: 0, rate: 0, proj: 0, range: 0 } });
  G.hero = { charge: 0, rage: 0, uses: 0 };
  G.weapon = SAVE.weapons[SAVE.equip] ? SAVE.equip : 'pistol';
  const hl = SAVE.heroes[SAVE.hero] || 0;
  G.P = { dmg: (1 + SAVE.up.dmg * .1) * (1 + hl * .03) * (G.plan && G.plan.mod === 'noWeapons' ? 1.25 : 1), rate: 1 + SAVE.up.rate * .08, pierce: 0, recruit: 0, shield: 0, range: 1, list: [], ids: [] };
  let n0 = CONFIG.startTroops + SAVE.up.start * 5;
  if (G.run === 'level' && SAVE.fails.level === G.L) n0 = Math.round(n0 * (SAVE.fails.count >= 3 ? 1.3 : SAVE.fails.count >= 2 ? 1.15 : 1));
  G.N = n0; G.peakN = n0; G.units = []; G.army = newArmy(n0); G.armyScale = 0; G.addCls = null; syncCrowd(false); for (const u of G.units) { u.x = u.tx; u.z = u.tz; }
  soldierIM.geometry = soldierGeo[G.weapon]; G.Wc = null; bulletMat.color.setHex(bulletColor());
}
function buildLevel(L, run, opt) { G.superSeen = {};
  G.run = run || 'level'; G.L = L;
  clearLevel();
  let plan;
  if (G.run === 'endless') plan = endlessPlan();
  else if (G.run === 'challenge') { const c = challengeInfo(); plan = genLevel(c.L, { seed: c.seed, mod: c.mod.id }); plan.L = c.L; G.L = c.L; }
  else if (G.run === 'master') plan = Master.plan(Master.opt);
  else if (G.run === 'duel') plan = genLevel(L, { seed: (Math.random() * 1e9) | 0, mod: 'duel' });
  else if (G.run === 'mp') plan = genLevel(L, { seed: (Math.random() * 1e9) | 0, mod: 'mp' });
  else if (G.run === 'army') plan = genLevel(L, { seed: L * 7919 + 3, mod: 'army' });
  else plan = genLevel(L);
  G.plan = plan; G.pi = 0; G.endD = plan.endD;
  buildEnv(plan.theme);
  newRunState();
  G.cnt = new Label('pill', G.N);
  if (G.run === 'mp') MP.init(); if (G.run === 'master') Master.start(); if (G.run === 'duel') Duel.init();
  G.camp = 0; if (G.run === 'army') { G.foe = foeFor(plan, L); Duel.units(); } if (G.run !== 'master') initChoices(plan);
  buildHeroMesh();
  G.camX = 0; G.camD = -12; G.camY = 10;
  spawnAhead();
}
// Les éléments du niveau sont créés à l'approche et retirés une fois dépassés
function spawnAhead() {
  const P = G.plan;
  if (P.endless && P.items.length - G.pi < 12) { const st = P.gen.st; st.Nb = Math.max(10, G.N); st.Nm = Math.max(5, Math.round(G.N * .8)); st.Nw = Math.max(1, Math.round(G.N * .4)); P.gen.until(st.d + 500); /* la suite se règle sur l'armée réelle */ const rest = P.gen.st.items.slice(P.items.length).sort((a, b) => a.d - b.d); P.items.push(...rest); }
  while (G.pi < P.items.length && P.items[G.pi].d < G.d + 140) spawnItem(P.items[G.pi++]);
}
function spawnItem(it) {
  Tips.item(it);
  switch (it.t) {
    case 'gate': return makeGate(it);
    case 'crate': return makeCrate(it);
    case 'cage': return makeCage(it);
    case 'cbarrel': return makeCBarrel(it);
    case 'barrel': return makeBarrel(it);
    case 'power': return makePower(it);
    case 'coins': return makeCoins(it);
    case 'group': return G.groups.push({ d: it.d, x: it.x, count: it.count, unitHp: it.unitHp, acc: 0, final: it.final, rivalOf: it.rivalOf, alive: true, r: 1, cls: it.cls, lab: new Label('pill red' + (it.cls ? ' cls' : ''), it.cls ? clsIc(it.cls) + ' ' + it.count : it.count) });
    case 'wave': return makeWave(it);
    case 'perk': return makePerk(it);
    case 'boss': return makeBoss(it);
    case 'end': return makeEnd(it);
    case 'rival': return makeRival(it);
    case 'mrow': return Master.spawn(it);
    default: return makeObstacle(it);
  }
}
function despawn() {
  const lim = G.d - 30, drop = e => { if (e.g) G.world.remove(e.g); if (e.lab) e.lab.remove(); };
  const f = (arr, test) => arr.filter(e => { if (test(e)) { drop(e); return false; } return true; });
  G.gates = f(G.gates, e => e.d < lim); G.crates = f(G.crates, e => e.d < lim || !e.alive); G.cages = f(G.cages, e => e.d < lim || !e.alive);
  G.cbarrels = f(G.cbarrels, e => e.d < lim || !e.alive); G.barrels = f(G.barrels, e => e.d < lim || !e.alive); G.powers = f(G.powers, e => e.d < lim || !e.alive);
  G.coins = G.coins.filter(c => c.alive && c.d > lim); G.enemies = f(G.enemies, e => !e.alive);
  G.groups = f(G.groups, e => !e.alive || (e.d < lim && !e.rivalOf)); G.perks = f(G.perks, e => e.d < lim);
  G.obst = f(G.obst, e => e.d + (e.len || 0) < lim); G.rivals = f(G.rivals, e => e.dead);
}

/* ================= Fabrication des éléments ================= */
function gateLabelCls(o) { return (o.op === 'stat' || o.op === 'atk' || o.op === 'steal' || o.op === 'buy' ? 'gate stat' : 'gate') + (isGold(o) ? ' gold' : ''); }
function isGold(o) { return !!o.gold && o.op === 'x' && !o.mystery && !o.hidden; } /* dorée seulement si c'est bien un ×2 visible */
const goldMat = tmat(0xffc23a, .55);
function gateMat(o) { return isGold(o) ? goldMat : o.op === 'buy' ? statMat : o.mystery || o.hidden ? mysMat : o.op === 'stat' ? statMat : o.op === 'lock' ? lockMat : o.op === 'atk' || o.op === 'steal' ? atkMat : o.charge ? (o.v >= 0 ? goodMat : chargeMat) : opGood(o) ? goodMat : badMat; }
const chargeMat = tmat(0xff8a1a, .5), atkMat = tmat(0xff4fc0, .55);
function makeGate(it) {
  const g = { d: it.d, kind: it.kind, sides: [], done: false, amp: it.amp, spd: it.spd, ph: it.ph, per: it.per };
  const n = it.sides.length, half = it.half || HW, dw = 2 * half / n; g.half = half; // 2 à 5 portes ; au-delà de 3, la route s'élargit
  it.sides.forEach((s, i) => {
    const w = it.kind === 'moving' ? s.w || 3.6 : dw - .2, x = it.kind === 'moving' ? 0 : -half + (i + .5) * dw;
    const o = JSON.parse(JSON.stringify(s.o)), gr = grp(x, it.d);
    const panel = addMesh(bx(w - .35, 2.6, .12), gateMat(o), 0, 1.45, 0, gr);
    for (const sx of [-1, 1]) addMesh(cy(.13, .13, 3, 8), o.charge ? mat(0xff8a1a) : whiteMat, sx * (w / 2 - .1), 1.5, 0, gr);
    addMesh(bx(w, .22, .22), o.charge ? mat(0xff8a1a) : whiteMat, 0, 2.9, 0, gr);
    let ring = null;
    if (o.charge) { // cible bien visible : la porte se charge au tir
      ring = new THREE.Group(); ring.position.set(0, 1.45, .1); gr.add(ring);
      for (const [r, c] of [[1.05, 0xffffff], [.75, 0xff3b1a], [.45, 0xffffff], [.18, 0xff3b1a]]) { const m = new THREE.Mesh(geo('ring' + r, () => new THREE.RingGeometry(r - .14, r, 28)), mat(c, { basic: 1, side: THREE.DoubleSide })); ring.add(m); }
    }
    if (o.op === 'lock') { addMesh(bx(w - .4, 2.6, .25), mat(0x6b6f7a), 0, 1.45, -.15, gr).name = 'door'; }
    const lab = new Label(gateLabelCls(o), o.charge ? '🎯 ' + opText(o) : opText(o));
    g.sides.push({ x, w, o, g: gr, panel, ring, lab, pulse: 0 });
  });
  if (it.kind !== 'moving') for (let k = 1; k < n; k++) addMesh(bx(.35, 1.3, 3.4), mat(0xe8e8e8), -half + k * dw, .65, it.d);
  G.gates.push(g);
}
function makeKeg(g, wood, hoop, badge) { // baril rond : corps bombé, cercles de métal, médaillon face à la caméra, fissures qui apparaissent sous les coups
  addMesh(cy(.6, .6, 1.5, 14), mat(wood), 0, .75, 0, g); addMesh(cy(.7, .7, .8, 14), mat(wood), 0, .75, 0, g);
  for (const y of [.18, .55, .95, 1.32]) addMesh(cy(y === .55 || y === .95 ? .73 : .64, y === .55 || y === .95 ? .73 : .64, .1, 14), mat(hoop), 0, y, 0, g);
  addMesh(cy(.56, .56, .06, 14), mat(0x7a4a1e), 0, 1.5, 0, g);
  const m = addMesh(cy(.36, .36, .06, 16), mat(badge), 0, .75, .7, g); m.rotation.x = Math.PI / 2;
  const cr = []; for (const [x, y, r] of [[-.22, .95, .5], [.18, .5, -.6], [.3, 1.05, .9]]) { const k = addMesh(bx(.05, .42, .03), mat(0x2a1a0c), x, y, .73, g); k.rotation.z = r; k.visible = false; cr.push(k); }
  return cr;
}
function makeCrate(it) {
  const g = grp(it.x, it.d), U = WUPS[it.u], cr = makeKeg(g, 0xb0702e, 0xffd54a, 0xffd84a); // baril d'armurerie : bois, cerclage doré
  G.crates.push({ d: it.d, x: it.x, hp: it.hp, max: it.hp, u: it.u, g, cr, lab: new Label('crate', ''), alive: true, pulse: 0, name: U.icon + ' ' + U.t + ' +' + U.v + U.u, icon: U.icon, val: '+' + U.v + U.u });
}
function makeCage(it) {
  const g = grp(it.x, it.d);
  addMesh(bx(2, .2, 2), mat(0x555b66), 0, .1, 0, g); addMesh(bx(2, .15, 2), mat(0x555b66), 0, 2.1, 0, g);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; addMesh(cy(.06, .06, 2, 5), mat(0x2a2d35), Math.cos(a) * .9, 1.1, Math.sin(a) * .9, g); }
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(soldierGeo.pistol, vcPlain); m.position.set(-.45 + i * .45, .2, (i % 2) * .3 - .1); m.rotation.y = Math.PI; g.add(m); }
  G.cages.push({ d: it.d, x: it.x, hp: it.hp, max: it.hp, n: it.n, g, alive: true, pulse: 0, lab: new Label('crate', '') });
}
function makeCBarrel(it) {
  const g = grp(it.x, it.d), c = it.c, cr = makeKeg(g, c.k === 'troops' ? 0x2f78c4 : c.k === 'power' ? 0x1aa3b8 : 0xb0702e, 0xf2f2f2, 0xffffff); // baril de renforts (bleu) ou de pouvoir (turquoise)
  const icon = c.k === 'troops' ? '👥' : c.k === 'power' ? POWERS[c.p].icon : WUPS[c.u].icon, val = c.k === 'troops' ? '+' + c.n : c.k === 'power' ? POWERS[c.p].name : WUPS[c.u].t;
  G.cbarrels.push({ d: it.d, x: it.x, hp: it.hp, max: it.hp, c, g, cr, alive: true, pulse: 0, icon, val, txt: icon + ' ' + val, lab: new Label('crate', '') });
}
function makeBarrel(it) {
  const g = grp(it.x, it.d);
  addMesh(cy(.45, .45, 1.05, 12), mat(0xd8281e), 0, .53, 0, g); addMesh(cy(.47, .47, .16, 12), mat(0xffe14d), 0, .6, 0, g);
  G.barrels.push({ d: it.d, x: it.x, g, alive: true });
}
function makePower(it) {
  const g = grp(it.x, it.d); const m = addMesh(bx(.8, .8, .8), mat(0x22d3ee, { basic: 1, transparent: true, opacity: .75 }), 0, 1, 0, g);
  G.powers.push({ d: it.d, x: it.x, p: it.p, g, m, alive: true, lab: new Label('icon', POWERS[it.p].icon) });
}
function makeCoins(it) {
  for (let i = 0; i < it.n; i++) { const t = it.n > 1 ? i / (it.n - 1) : 0; G.coins.push({ x: lerp(it.x0, it.x1, t), d: it.d + i * 1.6, alive: true, fly: false, ph: i * .5 }); }
}
const ETYPES = {
  basic:   { hp: 1,   spd: 3.2, sc: 1,   bite: 2, steer: .5, col: [1, 1, 1] },
  runner:  { hp: .45, spd: 6.8, sc: .85, bite: 1, steer: 1.5, col: [1.08, 1.08, 1.08] },
  tank:    { hp: 9,   spd: 1.6, sc: 1.9, bite: 8, steer: .3, col: [.75, .8, .75], label: true },
  bomber:  { hp: .6,  spd: 5.4, sc: .95, bite: 0, steer: 1.1, col: [1.35, 1.05, .7], blast: 2.3 },
  shield:  { hp: 1.2, spd: 2.6, sc: 1.05, bite: 2, steer: .4, col: [1, 1, 1], shield: 3 },
  shooter: { hp: 1.3, spd: 2.6, sc: 1,   bite: 2, steer: .3, col: [1, 1, 1], stopAt: 15 },
  flyer:   { hp: .8,  spd: 4,   sc: 1,   bite: 1, steer: 1.2, fly: true },
  flag:    { hp: 2.5, spd: 1.3, sc: 1.1, bite: 2, steer: .2, col: [1.2, 1.2, 1.2], aura: 4.5 },
  mini:    { hp: 25,  spd: 1.2, sc: 2.7, bite: 12, steer: .4, col: [.6, .7, .6], label: true },
  /* champion (course infinie) : recule devant l'armée en lançant des boules de feu, puis charge s'il n'est pas tombé à temps */
  champ:   { hp: 45,  spd: 2,   sc: 3.2, bite: 18, steer: .9, col: [.62, .5, .85], label: true, stopAt: 13, champ: true },
};
function makeWave(it) {
  for (const e of it.enemies) {
    const T = ETYPES[e.type], hp = it.hp * T.hp;
    const en = { x: e.x, d: it.d + e.dOff, hp, max: hp, type: e.type, T, moving: false, alive: true, flash: 0, ph: Math.random() * 6, shieldHp: T.shield ? hp * T.shield : 0, fireT: 1 + Math.random(), lab: T.label ? new Label('small', '') : null };
    if (T.champ && !G.sim) en.ring = addMesh(geo('champRing', () => new THREE.RingGeometry(1.5, 1.8, 28).rotateX(-Math.PI / 2)), mat(0xb040ff, { basic: 1, transparent: true, opacity: .7 }), e.x, .04, en.d);
    if (T.aura) { en.ring = addMesh(geo('aura', () => new THREE.RingGeometry(4.2, 4.5, 32).rotateX(-Math.PI / 2)), mat(0xff3b3b, { basic: 1, transparent: true, opacity: .45 }), e.x, .04, en.d); }
    G.enemies.push(en);
  }
}
function makePerk(it) {
  const g = grp(0, it.d), gold = mat(0xffc83a);
  for (const s of [-1, 1]) addMesh(bx(.5, 3.6, .5), gold, s * (HW - .1), 1.8, 0, g);
  addMesh(bx(HW * 2 + .5, .5, .5), gold, 0, 3.6, 0, g);
  const panel = addMesh(bx(HW * 2 - .5, 3.3, .08), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: .28, depthWrite: false }), 0, 1.7, 0, g);
  G.perks.push({ d: it.d, g, panel, done: false, lab: new Label('perk', '✦ BONUS ✦') });
}
const RIVAL_X = HW + 3.4; // piste du rival collée à la route, pour qu'on la voie
function makeRival(it) { // piste du rival : elle se déroule sous nos yeux puis rejoint la route principale par une bretelle
  /* si une rangée de 4 ou 5 portes élargit la route le long de cette piste, la piste s'écarte d'autant : les deux grilles ne se chevauchent plus */
  let wide = 0; for (const q of (G.plan && G.plan.items) || []) if (q.t === 'gate' && q.half && q.d > it.d - 25 && q.d < it.d + it.len + 25) wide = Math.max(wide, q.half - HW); const RX = RIVAL_X + wide;
  const g = grp(RX, it.d), len = it.len + 6, T = ENVX.theme || THEMES[0], strip = new THREE.Group(); strip.position.z = 3; strip.scale.z = .001; g.add(strip);
  const road = new THREE.Mesh(new THREE.BoxGeometry(5.6, .1, len).translate(0, 0, -len / 2), mat(T.road)); road.position.y = -.04; strip.add(road);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.3, .26, len).translate(0, 0, -len / 2), mat(T.edge)); e.position.set(s * 2.95, .1, 0); strip.add(e); }
  for (let z = 5; z < len - 2; z += 7) { const m = new THREE.Mesh(bx(.6, .03, .9), mat(0xd9cbb0)); m.position.set(0, .02, -z); strip.add(m); }
  const dx = RX - (HW - .8), dz = 8, L2 = Math.hypot(dx, dz), ramp = new THREE.Mesh(bx(5, .1, L2 + 2), mat(T.road)); ramp.position.set(-dx / 2, -.05, -(it.len - 2 + dz / 2)); ramp.rotation.y = Math.atan2(dx, dz); ramp.visible = false; g.add(ramp);
  const gates = it.ops.map((op, i) => {
    const d = it.d + 12 + i * 20, gg = grp(RX, d); gg.scale.y = .01;
    addMesh(bx(5.2, 2.4, .12), op.op === 'x' || op.v >= 0 ? goodMat : badMat, 0, 1.3, 0, gg);
    for (const s of [-1, 1]) addMesh(bx(.3, 2.9, .3), mat(0xe0a01e), s * 2.75, 1.45, 0, gg);
    return { d, op, g: gg, done: false, pop: 0, lab: new Label('gate', opText(op)) };
  });
  G.rivals.push({ rx: RX, d0: it.d, len: it.len, count: it.count0, ops: it.ops, gates, rd: it.d, g, strip, ramp, u: 0, cx: 24, lab: new Label('pill red', it.count0), dead: false, merged: false });
}
function makeObstacle(it) {
  const o = Object.assign({}, it, { cd: 0 }), d = it.d;
  if (it.t === 'saw') {
    addMesh(bx(HW * 2, .1, .3), mat(0x555b66), 0, .05, d);
    const g = grp(0, d); g.position.y = .95; addMesh(geo('sawb', () => Cyl(.95, .95, .08, 16).rotateX(Math.PI / 2)), mat(0xd4dae2), 0, 0, 0, g);
    addMesh(geo('sawh', () => Cyl(.3, .3, .14, 10).rotateX(Math.PI / 2)), mat(0xd8281e), 0, 0, 0, g);
    for (let k = 0; k < 8; k++) { const t = addMesh(bx(.2, .2, .07), mat(0xa0a8b2), Math.cos(k * .785) * .98, Math.sin(k * .785) * .98, 0, g); t.rotation.z = k * .785 + .785; }
    o.m = g; o.x = 0; o.g = g;
  } else if (it.t === 'bar') {
    addMesh(cy(.22, .3, 1.1, 10), mat(0x444a55), it.x, .55, d);
    const g = grp(it.x, d); g.position.y = .75; for (let k = -2; k < 3; k++) addMesh(bx(1, .26, .26), mat(k % 2 ? 0xffffff : 0xe8221a), k, 0, 0, g);
    o.m = g; o.a = 0;
  } else if (it.t === 'wall' || it.t === 'slider') {
    o.g = grp(0, d); o.parts = [];
    const m = mat(it.t === 'slider' ? 0x5a6478 : 0xa4532e);
    for (let k = 0; k < 2; k++) o.parts.push(addMesh(bx(1, 1.8, .6), m, 0, .9, 0, o.g));
    o.posts = [0, 1].map(() => addMesh(bx(.25, 2.2, .7), mat(0xffd54a), 0, 1.1, 0, o.g));
    if (it.t === 'wall') layoutWall(o, it.gx);
  } else if (it.t === 'pit') {
    addMesh(bx(it.w, .04, it.len), mat(0x0d0d10), it.side * (HW - it.w / 2), .015, d + it.len / 2);
    addMesh(bx(.18, .06, it.len), mat(0xff8a1a), it.side * (HW - it.w), .03, d + it.len / 2);
  } else if (it.t === 'roller') {
    o.m = grp(0, d); o.m.position.y = .75; addMesh(geo('roll', () => Cyl(.75, .75, 3, 14).rotateX(Math.PI / 2)), mat(0x8b5a2b), 0, 0, 0, o.m);
    for (let k = 0; k < 4; k++) { const s = addMesh(bx(.15, 1.6, .15), mat(0x333333), 0, 0, -1.2 + k * .8, o.m); s.rotation.z = k * .8; }
    o.x = 0;
  } else if (it.t === 'hammer') {
    const f = grp(0, d), dark = mat(0x3a3f4a);
    for (const s of [-1, 1]) addMesh(bx(.4, 5.6, .4), dark, s * (HW + .3), 2.8, 0, f);
    addMesh(bx(HW * 2 + 1, .4, .4), dark, 0, 5.4, 0, f);
    o.arm = new THREE.Group(); o.arm.position.set(0, 5.2, 0); f.add(o.arm);
    addMesh(bx(.18, 4.4, .18), mat(0x888888), 0, -2.2, 0, o.arm); addMesh(bx(1.6, 1, 1), mat(0xc0272d), 0, -4.5, 0, o.arm);
    o.hx = 0; o.hy = 5;
  } else if (it.t === 'bridge') {
    addMesh(bx(HW * 2, .05, it.len), mat(0x07070a), 0, .02, d + it.len / 2);
    o.tiles = [0, 1, 2].map(k => { const t = addMesh(bx(3.9, .2, it.len), mat(k === it.safe ? 0x9a6b3a : 0x8a5b2a), -4 + k * 4, .1, d + it.len / 2); t.userData.y = .1; return t; });
    o.fallen = [false, false, false];
  } else if (it.t === 'conv') {
    addMesh(bx(HW * 2, .03, it.len), mat(0x2a2d35), 0, .02, d + it.len / 2);
    o.arrows = []; for (let k = 0; k < 6; k++) o.arrows.push(addMesh(bx(.9, .04, .35), mat(0xffd54a, { basic: 1 }), 0, .05, d + 2 + k * 2.6));
  }
  G.obst.push(o);
}
function layoutWall(o, gx) {
  const l = gx - o.gw / 2, r = gx + o.gw / 2, wl = l + HW + .4, wr = HW + .4 - r;
  o.parts[0].scale.x = Math.max(.01, wl); o.parts[0].position.x = -HW - .4 + wl / 2;
  o.parts[1].scale.x = Math.max(.01, wr); o.parts[1].position.x = r + wr / 2;
  o.posts[0].position.x = l; o.posts[1].position.x = r; o.gx = gx;
}
