/* ================= Arme : statistiques en partie ================= */
function W() {
  if (G.Wc) return G.Wc;
  const w = Object.assign({}, CONFIG.weapons[G.weapon]); if (G.evo) Object.assign(w, CONFIG.evos[G.weapon].o);
  const lv = SAVE.weapons[G.weapon] || 1, rr = G.wup.rate || 0, rf = 1 + .15 * Math.min(4, rr); // cadence : plafonnée après 4 améliorations, la suite renforce les dégâts
  w.dmg *= (1 + .1 * (lv - 1)) * (1 + .3 * G.wup.dmg) * (1 + .2 * Math.max(0, rr - 4)) * 1.4; w.interval = Math.max(.2, w.interval * 1.4 / rf); if (w.minInterval) w.minInterval = Math.max(.2, w.minInterval * 1.4 / rf); // volées plus lentes et plus lourdes
  w.range *= 1 + .2 * G.wup.range; w.extra = Math.min(3, G.wup.proj);
  return (G.Wc = w);
}
const tier = () => 1 + G.wup.dmg + G.wup.rate + G.wup.proj + G.wup.range;
function bulletColor() { const t = SKINS.find(s => s.id === SAVE.skins.trail); if (t && t.c) return t.c; return W().color; }
function weaponName() { return (G.evo ? CONFIG.evos[G.weapon].name : CONFIG.weapons[G.weapon].name) + ' ' + ROMAN[Math.min(12, tier())]; }
function refreshWeaponHud() {
  if (G.sim) return; const el = $('weapon'); el.innerHTML = ic(G.evo ? 'star' : 'bow') + ' ' + ROMAN[Math.min(12, tier())];
  el.classList.toggle('evo', G.evo); el.style.borderLeftColor = '#' + W().color.toString(16).padStart(6, '0'); bulletMat.color.setHex(bulletColor());
}
function upgradeWeapon(u, x, d) {
  G.wup[u]++; G.Wc = null; refreshWeaponHud(); SFX.pick();
  floatText(WUPS[u].icon + ' +' + WUPS[u].v + WUPS[u].u, G.x, 2.6, G.d + 2, 'gold');
  burst(x, 1, d, 0xffd84a, 12, 5);
}

/* ================= Tir ================= */
const BL = []; for (let i = 0; i < MAXB; i++) BL.push({ on: false, x: 0, y: 0, d: 0, vx: 0, vd: 0, ang: 0, life: 0, dmg: 0, pierce: 0, hits: [], sc: 1, len: 1, rocket: false, frag: false });
let bCur = 0;
function spawnBullet(x, y, d, ang, dmg, w, big) {
  for (let t = 0; t < MAXB; t++) {
    const i = (bCur + t) % MAXB, b = BL[i]; if (b.on) continue;
    bCur = (i + 1) % MAXB; b.on = true; b.x = x; b.y = y; b.d = d; b.ang = ang;
    b.vx = Math.sin(ang) * w.speed; b.vd = Math.cos(ang) * w.speed; b.life = w.range * G.P.range / w.speed;
    b.life0 = b.life; b.arc = 0; b.dmg = dmg; b.pierce = w.pierce ? 99 : G.P.pierce + (w.pierceN || 0); b.hits.length = 0; b.rocket = !!w.splash; b.frag = !!w.frag;
    b.sc = (w.splash ? 2.6 : 1) * (1 + .07 * (tier() - 1)) * (big ? 1.5 : 1); b.len = w.pierce ? (G.evo ? 7 : 4) : 1;
    return b;
  }
}
function fireVolley() {
  const w = W(), A = G.army, sh = A ? A.ar / Math.max(1, armyN(A)) : 1, shooters = (G.front || G.units).filter(u => u.c === 'ar'), n = shooters.length; if (!n || sh <= 0) return; // pas d'archers : personne ne tire
  const per0 = Math.min(3, w.pellets * (1 + w.extra)); // au plus 3 flèches par tireur : moins de traits, mêmes dégâts
  const k = Math.min(n, CONFIG.shooterCap, Math.max(4, Math.round(8 + Math.sqrt(G.N) * 1.2)), Math.max(2, Math.floor(70 / per0)));
  const total = effN() * sh * CONFIG.archerPow * w.dmg * G.P.dmg * (1 + .3 * w.extra) * (w.pellets * (1 + w.extra) / per0) * (G.hero.rage > 0 ? 1.5 : 1), per = total / (k * per0);
  const sp = Math.max(w.spread, per0 > 1 ? .035 * per0 : 0);
  const off = Math.floor(Math.random() * n), d0 = shooters[0].wd; /* les tireurs changent à chaque volée, sur tous les rangs */
  for (let j = 0; j < k; j++) {
    const u = shooters[(off + Math.floor(j * n / k)) % n]; if (!u) break; u.fireT = G.time;
    for (let p = 0; p < per0; p++) {
      const a = per0 > 1 ? (p / (per0 - 1) - .5) * 2 * sp + (Math.random() - .5) * .04 : (Math.random() - .5) * 2 * w.spread;
      const b = spawnBullet(u.wx + .15, .6 * US[u.k] + G.y, u.wd + .4, a, per, w, u.k > 0);
      if (b) { const back = Math.max(0, d0 - u.wd); b.life += back / w.speed; b.life0 = b.life; b.arc = .55 + Math.min(1.5, back * .3) + Math.random() * .25; b.arcT = Math.min(b.life0, (back + 7) / w.speed); } /* même portée utile depuis le dernier rang ; la flèche passe en cloche au-dessus des rangs de devant */
    }
  }
  SFX.shoot(G.weapon);
}
const H = [];
function targetInReach(reach) { for (let j = 0; j < H.length; j++) if (H[j].d - G.d < reach) return true; return false; }
function buildHittables() {
  H.length = 0; const lo = G.d - 1, hi = G.d + 40, h = (k, o, d, x, hw) => H.push({ k, o, d, x, hw });
  for (const e of G.enemies) if (e.alive && e.d > lo && e.d < hi) h('e', e, e.d, e.x, .42 * e.T.sc);
  for (const g of G.groups) if (g.alive && g.count > 0 && g.d - g.r < hi && g.d + g.r > lo) h('g', g, g.d - g.r * .8, g.x, g.r);
  for (const c of G.crates) if (c.alive && c.d > lo && c.d < hi) h('c', c, c.d - .75, c.x, .95);
  for (const c of G.cages) if (c.alive && c.d > lo && c.d < hi) h('cg', c, c.d - 1, c.x, 1.1);
  for (const c of G.cbarrels) if (c.alive && c.d > lo && c.d < hi) h('cb', c, c.d - .5, c.x, .7);
  for (const b of G.barrels) if (b.alive && b.d > lo && b.d < hi) h('b', b, b.d, b.x, .6);
  for (const g of G.gates) if (!g.done && g.d > lo && g.d < hi) for (const s of g.sides) if (s.o.charge && !s.dead) h('q', s, g.d, s.x, s.w / 2);
  const B = G.boss; if (B && !B.dead && B.active) h('B', B, B.d - 1.2, B.x, 2.8);
}
function updateBullets(dt) {
  for (let i = 0; i < MAXB; i++) {
    const b = BL[i]; if (!b.on) continue;
    const d0 = b.d; b.x += b.vx * dt; b.d += b.vd * dt; b.life -= dt;
    let dead = b.life <= 0;
    if (!dead) for (let j = 0; j < H.length; j++) {
      const h = H[j];
      if (h.d > d0 - .4 && h.d <= b.d + .4 && Math.abs(b.x - h.x) < h.hw && b.hits.indexOf(h.o) < 0) {
        if (b.rocket) { explode(b.x, b.d, W().splash, b.dmg, false); if (b.frag) for (let f = 0; f < 5; f++) G.strikes.push({ x: b.x + (Math.random() - .5) * 5, d: b.d + 1 + Math.random() * 4, t: .15 + f * .07, pow: b.dmg * .4, r: 1.7, small: true }); dead = true; break; }
        hitTarget(h, b);
        if (b.pierce > 0) { b.pierce--; b.hits.push(h.o); } else { dead = true; break; }
      }
    }
    if (dead) { b.on = false; bulletIM.setMatrixAt(i, ZERO); continue; }
    if (!G.sim) { let yy = b.y, pitch = 0; if (b.arc) { const q = Math.min(1, (b.life0 - b.life) / b.arcT); yy += b.arc * 4 * q * (1 - q); pitch = q < 1 ? Math.atan2(b.arc * 4 * (1 - 2 * q) / b.arcT, Math.hypot(b.vx, b.vd)) : 0; }
      D.position.set(b.x, yy, -b.d); D.rotation.set(pitch, -b.ang, 0, 'YXZ'); D.scale.set(b.sc, b.sc, b.sc * b.len); D.updateMatrix(); D.rotation.order = 'XYZ'; bulletIM.setMatrixAt(i, D.matrix); }
  }
  bulletIM.instanceMatrix.needsUpdate = true;
}
function hitTarget(h, b) {
  const o = h.o, dmg = b.dmg;
  switch (h.k) {
    case 'e': damageEnemy(o, dmg, b.pierce > 0 || b.rocket); break;
    case 'g': damageGroup(o, dmg); break;
    case 'c': o.hp -= dmg; o.pulse = 1; if (o.hp <= 0) openCrate(o); break;
    case 'cg': o.hp -= dmg; o.pulse = 1; if (o.hp <= 0) openCage(o); break;
    case 'cb': o.hp -= dmg; o.pulse = 1; if (o.hp <= 0) openCBarrel(o); break;
    case 'b': explodeBarrel(o); break;
    case 'q': o.o.v += 1; o.pulse = 1; if (o.o.v >= 0 && o.ring) { o.ring.visible = false; burst(o.x, 1.5, h.d, 0x2b8cff, 10, 4); } o.lab.set((o.o.v < 0 ? '🎯 ' : '') + opText(o.o)); o.panel.material = gateMat(o.o); break;
    case 'B': damageBoss(dmg, b.x); break;
  }
}
function onKill(n) { G.kills += n; G.hero.charge = Math.min(1, G.hero.charge + Math.min(n, 4) / 35); Missions.ev('kill', n); }
function damageEnemy(e, dmg, pierceShield) {
  if (!e.alive) return;
  if (e.aura) dmg *= .5;
  if (e.shieldHp > 0 && !pierceShield) { e.shieldHp -= dmg; e.flash = .06; if (e.shieldHp <= 0) { burst(e.x, .8, e.d - .3, 0x8aa0b8, 10, 4); SFX.hit(); } return; }
  e.hp -= dmg; e.flash = .09;
  if (e.hp <= 0) {
    e.alive = false; onKill(e.type === 'mini' || e.T.champ ? 15 : 1); burst(e.x, e.T.fly ? 2.4 : .7, e.d, e.type === 'runner' ? 0xff9a30 : e.T.fly ? 0x8a3ad8 : 0xe3262f, e.T.sc > 1.5 ? 18 : 6, 4, e.T.sc > 1.5 ? 1.6 : 1); SFX.die();
    if (e.lab) { e.lab.remove(); e.lab = null; } if (e.ring) { G.world.remove(e.ring); e.ring = null; }
    if (e.type === 'bomber') explode(e.x, e.d, 2.4, e.max * 3, false, true);
    if (e.type === 'mini') { G.runCoins += 25; floatText('+25', e.x, 3, e.d, 'gold'); }
    if (e.T.champ) { G.runCoins += 40; floatText('+40', e.x, 3.6, e.d, 'gold'); SFX.boom(false); G.shake = Math.max(G.shake, .3); G.champs = (G.champs || 0) + 1; }
  } else SFX.hit();
}
function damageGroup(g, dmg) {
  if (!g.alive || g.count <= 0) return; g.acc += dmg;
  if (g.acc >= g.unitHp) {
    const k = Math.min(g.count, Math.floor(g.acc / g.unitHp)); g.acc -= k * g.unitHp; g.count -= k; onKill(k);
    burst(g.x + (Math.random() - .5) * g.r, .6, g.d - g.r * .6, 0xe3262f, Math.min(10, 2 + k), 3); SFX.die();
    g.lab.set(g.count); g.lab.bump = .6; if (g.count <= 0) groupDead(g);
  }
}
function damageBoss(dmg, bx_) {
  const B = G.boss; if (!B || B.dead) return;
  const crit = bx_ !== undefined && Math.abs(bx_ - (B.x + B.wx)) < .8; if (crit) dmg *= 2;
  B.hp -= dmg; B.flash = .07; G.hero.charge = Math.min(1, G.hero.charge + dmg / B.max * .6);
  if (every('bdmg', 140)) floatText((crit ? 'CRITIQUE −' : '−') + Math.max(1, Math.round(dmg)), B.x + (Math.random() - .5) * 3, 5.5, B.d - 1, crit ? 'gold' : 'dmg');
  if (B.hp <= 0) bossDie();
}
function explode(x, d, r, dmg, big, enemyOnly) {
  burst(x, .8, d, 0xff8a1a, big ? 30 : 12, big ? 8 : 5, big ? 1.6 : 1.1); burst(x, .8, d, 0xffe14d, big ? 14 : 6, big ? 7 : 4);
  SFX.boom(big); G.shake = Math.max(G.shake, big ? .6 : .22);
  for (const e of G.enemies) if (e.alive && (e.x - x) ** 2 + (e.d - d) ** 2 < r * r) damageEnemy(e, dmg, true);
  for (const g of G.groups) if (g.alive && g.count > 0 && Math.hypot(g.x - x, g.d - d) < r + g.r) {
    if (big) { const k = Math.min(g.count, Math.ceil(g.count * .3) + 3, dmg > 0 ? Math.ceil(dmg * 1.5 / g.unitHp) : 1e9); g.count -= k; onKill(k); g.lab.set(g.count); g.lab.bump = 1; if (g.count <= 0) groupDead(g); }
    else damageGroup(g, dmg * 3);
  }
  if (enemyOnly) return;
  for (const c of G.crates) if (c.alive && Math.hypot(c.x - x, c.d - d) < r + .7) { c.hp -= dmg; c.pulse = 1; if (c.hp <= 0) openCrate(c); }
  for (const c of G.cages) if (c.alive && Math.hypot(c.x - x, c.d - d) < r + .8) { c.hp -= dmg; c.pulse = 1; if (c.hp <= 0) openCage(c); }
  for (const c of G.cbarrels) if (c.alive && Math.hypot(c.x - x, c.d - d) < r + .5) { c.hp -= dmg; c.pulse = 1; if (c.hp <= 0) openCBarrel(c); }
  for (const b of G.barrels) if (b.alive && Math.hypot(b.x - x, b.d - d) < r) explodeBarrel(b);
  if (G.boss && !G.boss.dead && G.boss.active && Math.abs(G.boss.d - d) < r + 1.5) damageBoss(dmg);
}
function explodeBarrel(b) {
  if (!b.alive) return; b.alive = false; b.g.visible = false;
  explode(b.x, b.d, 3.4, 6 * CONFIG.enemyHp * Math.max(8, G.N) * G.plan.hpS, true); flash('#ffb040', .25);
}
function openCrate(c) {
  if (!c.alive) return; c.alive = false; c.g.visible = false; c.lab.hide();
  barrelBoom(c, WUPS[c.u].icon); upgradeWeapon(c.u, c.x, c.d); Missions.ev('crate');
}
function openCage(c) {
  if (!c.alive) return; c.alive = false; c.g.visible = false; c.lab.hide();
  burst(c.x, 1, c.d, 0x2f7bff, 20, 6); addTroops(c.n); floatText('+' + c.n, G.x, 2.6, G.d + 2, 'good'); SFX.good(); Missions.ev('cage');
}
function openCBarrel(c) {
  if (!c.alive) return; c.alive = false; c.g.visible = false; c.lab.hide(); barrelBoom(c, c.c.k === 'troops' ? '👥' : c.c.k === 'power' ? POWERS[c.c.p].icon : WUPS[c.c.u].icon);
  if (c.c.k === 'troops') { addTroops(c.c.n); floatText('+' + c.c.n, G.x, 2.6, G.d + 2, 'good'); SFX.good(); }
  else if (c.c.k === 'power') activatePower(c.c.p);
  else upgradeWeapon(c.c.u, c.x, c.d);
}
function activatePower(p) {
  G.pw[p] = 8; if (p === 'shield') G.inv = Math.max(G.inv, 8);
  floatText(POWERS[p].icon + ' ' + POWERS[p].name, G.x, 2.8, G.d + 2, 'gold'); SFX.pick(); flash('#22d3ee', .2);
}
function groupDead(g) {
  if (!g.alive) return; g.alive = false; g.count = 0; g.lab.remove(); burst(g.x, .8, g.d, 0xe3262f, 20, 6);
  if (G.clash === g) G.clash = null;
  if (g.final) startBonus();
}

/* ================= Portes ================= */
function sideValue(o, N) { if (o.op === 'conv') return N; if (o.op === '+' && o.cls) return N + o.v; if (o.op === 'atk' || o.op === 'steal') { const t = MP.ahead('player'); return N + (t ? t.N * o.v / 100 * (o.op === 'steal' ? 1 : .5) : 0); } return o.op === 'buy' ? N + UNITS[o.u].cost * (o.q || 1) * .5 : o.op === 'stat' ? N + 8 : o.op === 'lock' ? (N >= o.req ? N * 2 : N * .65) : o.mystery ? N + 10 : applyOp(N, o); }
/* Passage à cheval : pile sur le pilier entre deux portes simples, l'armée se coupe en deux et chaque moitié prend sa porte.
   Rentable entre deux portes additives, mauvais dès qu'il y a un ×2 ou une porte rouge : c'est un geste à calculer. */
const SPLIT_W = .04; /* 4 cm de chaque côté du pilier : 1 pixel au doigt */
function splitPair(g) {
  if (g.kind === 'moving' || g.sides.length < 2 || G.N < 4) return null;
  const ss = g.sides.filter(s => !s.dead).sort((a, b) => a.x - b.x);
  for (let i = 0; i < ss.length - 1; i++) if (Math.abs(G.x - (ss[i].x + ss[i + 1].x) / 2) < SPLIT_W) return [ss[i], ss[i + 1]]; /* deux portes voisines, quelles qu'elles soient */
  return null;
}
/* Effet d'une porte sur une moitié d'armée : rend l'effectif de cette moitié après passage. Les portes sans effet sur l'effectif (arme, attaque, vol, conversion) agissent ensuite, à demi-puissance. */
function splitHalf(s, h) {
  let o = s.o;
  if (o.mystery) { const r = Math.random(); o = r < .3 ? { op: 'x', v: 2 } : r < .55 ? { op: '+', v: 5 * Math.ceil(Math.random() * 6) } : r < .8 ? { op: '-', v: 5 * Math.ceil(Math.random() * 4) } : { op: '/', v: 2 }; }
  if (o.op === '+' && o.v > 0) o = Object.assign({}, o, { v: Math.ceil(o.v / 2) }); /* une demi-armée ne reçoit que la moitié d'une porte additive */
  s.so = o;
  if (o.op === 'lock') return h >= o.req ? applyOp(h, o.reward, capN()) : h - Math.max(3, Math.round(h * .35));
  return Math.max(0, applyOp(h, o, capN()));
}
function passSplit(g, pair) {
  const [a, b] = pair, N = G.N, h1 = Math.ceil(N / 2), h2 = N - h1, r1 = splitHalf(a, h1), r2 = splitHalf(b, h2), H = [[a, h1, r1], [b, h2, r2]];
  let lost = 0, won = 0; for (const [, h, r] of H) if (r < h) lost += h - r; else won += r - h;
  if (won < lost) lost = Math.min(lost, won + N - Math.max(1, Math.ceil(N * .03))); /* jamais d'armée rasée */
  const best = Math.max(...g.sides.map(s => sideValue(s.o, N))), val = sideValue(a.so, h1) + sideValue(b.so, h2); G.chBefore = N;
  if (lost > 0) { loseTroops(lost); G.deathCause = H.some(([s, h, r]) => s.so.op === 'lock' && r < h) ? 'lock' : 'gate'; }
  for (const [s, h, r] of H) if (r > h) { const o = s.so; if (o.op === 'x') G.armyScale = 1; if (o.op === '+' && o.cls) G.addCls = o.cls; addTroops(r - h); G.armyScale = 0; G.addCls = null; if (o.op === 'x') Missions.ev('mult'); }
  let fx = 0;
  for (const [s, h, r] of H) {
    const o = s.so; let ok = r >= h;
    if (o.op === 'stat') upgradeWeapon(o.stat, s.x, g.d);
    else if (o.op === 'atk') MP.attack('player', Math.round(o.v / 2));
    else if (o.op === 'steal') MP.steal('player', o.v / 2);
    else if (o.op === 'conv') { const t = Math.min(Math.ceil(o.v / 2), G.army[o.from]); G.army[o.from] -= t; G.army[o.to] += t; syncCrowd(true); convFx(o.to, t); ok = t > 0; }
    floatText(o.op === 'lock' ? (ok ? '🔓 ×2' : '🔒 ' + o.req) : opText(Object.assign({}, o, { hidden: false })), s.x, 2.6 + .5 * fx++, G.d + 2, ok ? 'good' : 'bad');
    burst(s.x, 1.5, g.d, ok ? 0x2b8cff : 0xff3344, 18, 6); s.ok = ok;
  }
  floatText('½ + ½', G.x, 3.9, G.d + 2, 'gold');
  const after = G.N, good = after >= N && a.ok && b.ok, goodChoice = val >= best;
  if (after > N) growFx(after / Math.max(1, N), a.so);
  flash(good ? '#ffd84a' : '#ff3344', .25); if (good) SFX.good(); else { SFX.bad(); buzz(60); }
  for (const s of g.sides) { s.g.visible = false; s.lab.hide(); s.dead = true; }
  const hadErr = G.ch && G.ch.err; choiceMade(g, sideValue(a.o, N) <= sideValue(b.o, N) ? a : b, goodChoice);
  if (!goodChoice && G.ch && G.ch.err && !hadErr) { G.ch.err.took = '½ ' + opText(a.so) + ' + ½ ' + opText(b.so); G.ch.err.gotN = after; }
  G.splits = (G.splits || 0) + 1;
}
function passGate(g) {
  g.done = true; const sp = splitPair(g); if (sp) return passSplit(g, sp); let side = null;
  if (g.kind === 'moving') { const s = g.sides[0]; if (Math.abs(G.x - s.x) < s.w / 2 + .3) side = s; }
  else side = g.sides.reduce((a, s) => Math.abs(G.x - s.x) < Math.abs(G.x - a.x) ? s : a);
  for (const s of g.sides) if (s !== side) { s.g.visible = false; s.lab.hide(); s.dead = true; }
  if (!side) { G.combo = 0; return; }
  const other = g.sides.find(s => s !== side);
  const goodChoice = g.sides.every(s => s === side || sideValue(side.o, G.N) >= sideValue(s.o, G.N)); G.chBefore = G.N;
  let o = side.o;
  if (o.mystery) { const r = Math.random(); o = r < .3 ? { op: 'x', v: 2 } : r < .55 ? { op: '+', v: 5 * Math.ceil(Math.random() * 6) } : r < .8 ? { op: '-', v: 5 * Math.ceil(Math.random() * 4) } : { op: '/', v: 2 }; }
  let good = true;
  if (o.op === 'stat') upgradeWeapon(o.stat, side.x, g.d);
  else if (o.op === 'atk') MP.attack('player', o.v);
  else if (o.op === 'steal') MP.steal('player', o.v);
  else if (o.op === 'conv') {
    const t = Math.min(o.v, G.army[o.from]); G.army[o.from] -= t; G.army[o.to] += t; syncCrowd(true); convFx(o.to, t);
    if (!t) { good = false; floatText('0 ' + clsIc(o.from), G.x, 2.6, G.d + 2, 'bad'); }
  }
  else if (o.op === 'lock') {
    if (G.N >= o.req) { const a = applyOp(G.N, o.reward); addTroops(a - G.N); floatText('🔓 ×2', G.x, 2.6, G.d + 2, 'good'); }
    else { good = false; const k = Math.max(5, Math.round(G.N * .35)); loseTroops(k); G.deathCause = 'lock'; floatText('🔒 ' + o.req, G.x, 2.6, G.d + 2, 'bad'); G.shake = .4; }
  } else {
    const before = G.N; let after = applyOp(G.N, o, capN()); if (after < before) after = Math.max(after, Math.max(1, Math.ceil(before * .03))); /* une porte ne rase jamais toute l'armée : il reste toujours une poignée de soldats */ good = after >= before;
    if (o.op === 'x' || o.op === '/') G.armyScale = 1; if (o.op === '+' && o.cls) G.addCls = o.cls;
    if (after > before) addTroops(after - before); else { loseTroops(before - after); G.deathCause = 'gate'; }
    G.armyScale = 0; G.addCls = null;
    floatText(opText(Object.assign({}, o, { hidden: false })), G.x, 2.6, G.d + 2, good ? 'good' : 'bad');
    if (o.op === 'x' && good) Missions.ev('mult');
    if (after > before) growFx(after / Math.max(1, before), o);
  }
  flash(good ? '#2b8cff' : '#ff3344', .25); if (good) SFX.good(); else { SFX.bad(); buzz(60); }
  burst(side.x, 1.5, g.d, good ? 0x2b8cff : 0xff3344, 24, 6); side.g.visible = false; side.lab.hide(); side.dead = true;
  choiceMade(g, side, goodChoice);
}
function showCombo(t) { if (G.sim) return; const el = $('combo'); setRich(el, t); el.style.opacity = 1; clearTimeout(showCombo.t); showCombo.t = setTimeout(() => el.style.opacity = 0, 1100); }
function updateGates(dt) {
  for (const g of G.gates) {
    if (g.done) continue;
    if (g.kind === 'moving') { const s = g.sides[0]; s.x = g.amp * Math.sin(G.time * g.spd + g.ph); s.g.position.x = s.x; }
    if (g.kind === 'cyclic') for (const s of g.sides) {
      const i = (Math.floor(G.time / g.per) + s.o.ph) % 3, c = s.o.cycle[i];
      if (s.o.op !== c.op || s.o.v !== c.v) { s.o.op = c.op; s.o.v = c.v; s.lab.set(opText(s.o)); s.lab.bump = .5; s.panel.material = gateMat(s.o); }
    }
    for (const s of g.sides) if (s.ring) s.ring.rotation.z += dt * 2, s.panel.material.opacity = s.o.v < 0 ? .35 + .25 * Math.abs(Math.sin(G.time * 6)) : .45;
    if (G.d >= g.d) passGate(g);
  }
}
function updatePickups(dt) {
  const rx = G.R * G.sq + .4;
  for (const p of G.powers) {
    if (!p.alive) continue; p.m.rotation.y += dt * 2; p.m.position.y = 1 + Math.sin(G.time * 3) * .2;
    if (Math.abs(p.x - G.x) < rx && Math.abs(p.d - G.d) < G.R + .5) { p.alive = false; p.g.visible = false; p.lab.hide(); activatePower(p.p); }
  }
  const mag = (G.pw.magnet || 0) > 0;
  for (const c of G.coins) {
    if (!c.alive) continue;
    const dx = G.x - c.x, dd = G.d - c.d;
    if (mag && dx * dx + dd * dd < 81) c.fly = true;
    if (c.fly) { const l = Math.hypot(dx, dd) || 1, s = Math.min(l, 24 * dt); c.x += dx / l * s; c.d += dd / l * s + CONFIG.speed * dt; }
    if (Math.abs(c.x - G.x) < rx && Math.abs(c.d - G.d) < G.R * .9 + .3) { c.alive = false; G.runCoins++; SFX.coin(); Missions.ev('coin'); }
  }
  for (const k in G.pw) if (G.pw[k] > 0) G.pw[k] = Math.max(0, G.pw[k] - dt);
}

/* ================= Cartes bonus et évolutions ================= */
const evoUnlocked = () => SAVE.level >= INTRO.power || G.run !== 'level';
function openPerk() {
  G.mode = 'perk'; G.rerolled = false; dealPerks(); if (G.sim) return; showScreen('perk'); SFX.good();
  $('bReroll').classList.toggle('hide', !Platform.rewardedAvailable());
}
function dealPerks() {
  const pool = PERKS.filter(p => !(p.id === 'shield' && G.P.shield >= 2)), pick = [];
  const evoPerk = evoUnlocked() && !G.evo ? CONFIG.evos[G.weapon].perk : null;
  if (evoPerk && Math.random() < .6) pick.push(pool.splice(pool.findIndex(p => p.id === evoPerk), 1)[0]);
  while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  G.perkChoices = pick;
  if (G.sim) return;
  const box = $('perkCards'); box.innerHTML = '';
  for (const p of pick.sort(() => Math.random() - .5)) {
    const evo = p.id === evoPerk, c = document.createElement('button'); c.className = 'card' + (evo ? ' gold' : '');
    c.innerHTML = `<span class="ic">${p.icon}</span><span><b>${p.name}</b><small>${p.desc}${evo ? '<br>★ Fait évoluer ton arme : ' + CONFIG.evos[G.weapon].name : ''}</small></span>`;
    c.onclick = () => choosePerk(p);
    box.appendChild(c);
  }
}
function choosePerk(p) { applyPerk(p); hideScreens(); G.mode = 'run'; SFX.pick(); }
function applyPerk(p) {
  const P = G.P;
  if (p.id === 'dmg') P.dmg *= 1.2; else if (p.id === 'rate') P.rate *= 1.25; else if (p.id === 'pierce') P.pierce++;
  else if (p.id === 'recruit') P.recruit++; else if (p.id === 'shield') P.shield++; else if (p.id === 'range') P.range *= 1.3;
  else if (p.id === 'reinf') { const k = Math.max(5, Math.round(G.N * .3)); addTroops(k); floatText('+' + k, G.x, 2.6, G.d + 2, 'good'); }
  P.list.push(p.icon); P.ids.push(p.id); updatePerkTags();
  if (evoUnlocked() && !G.evo && CONFIG.evos[G.weapon].perk === p.id) evolve();
}
function evolve() {
  G.evo = true; G.Wc = null; refreshWeaponHud(); SFX.evo(); flash('#ffd84a', .5); Missions.ev('evo');
  if (G.sim) return; $('evoName').textContent = CONFIG.evos[G.weapon].name; $('evo').classList.remove('hide');
  clearTimeout(evolve.t); evolve.t = setTimeout(() => $('evo').classList.add('hide'), 1800);
}
function updatePerkTags() {
  if (G.sim) return; const el = $('perkTags'); el.innerHTML = '';
  const counts = {}; for (const i of G.P.list) counts[i] = (counts[i] || 0) + 1;
  for (const i in counts) { const s = document.createElement('span'); s.textContent = i + (counts[i] > 1 ? '×' + counts[i] : ''); el.appendChild(s); }
  if (G.P.shield > 0) { const s = document.createElement('span'); s.textContent = '🛡 ' + G.P.shield; s.style.background = 'rgba(40,140,200,.7)'; el.appendChild(s); }
}

/* ================= Héros ================= */
const heroOn = () => (SAVE.heroes[SAVE.hero] || 0) > 0 && G.run !== undefined;
function useSkill() {
  if (!heroOn() || G.hero.charge < 1 || G.mode !== 'run') return;
  G.hero.charge = 0; G.hero.uses++; Missions.ev('skill');
  const lvl = SAVE.heroes[SAVE.hero], pow = Math.max(8, effN()) * 2.6 * G.P.dmg * W().dmg * (1 + .2 * (lvl - 1)) * (G.plan.hpS > 1 ? 1 : 1);
  flash('#ffd84a', .25); SFX.evo();
  if (SAVE.hero === 'sarge') {
    const T = []; for (const g of G.groups) if (g.alive && g.count > 0 && g.d - G.d > 4 && g.d - G.d < 36) T.push([g.x, g.d]);
    for (const e of G.enemies) if (e.alive && e.d - G.d > 4 && e.d - G.d < 36) T.push([e.x, e.d]);
    if (G.boss && G.boss.active && !G.boss.dead) T.push([G.boss.x, G.boss.d - 1], [G.boss.x, G.boss.d - 1]);
    while (T.length < 5) T.push([(Math.random() - .5) * 8, G.d + 10 + Math.random() * 18]);
    T.sort(() => Math.random() - .5).slice(0, 5).forEach((t, i) => G.strikes.push({ x: t[0], d: t[1], t: .35 + i * .14, pow, r: 3.2, fall: true }));
  } else if (SAVE.hero === 'grena') {
    for (let i = 0; i < 10; i++) G.strikes.push({ x: -5 + i * 1.1, d: G.d + 10 + Math.random() * 12, t: .4 + Math.random() * .4, pow: pow * .55, r: 2.6, fall: true });
  } else if (SAVE.hero === 'garde') {
    G.inv = Math.max(G.inv, 6 + lvl * .3); for (const e of G.enemies) if (e.alive && e.d - G.d < 8) e.d += 6; flash('#5fe0ff', .4);
  } else { G.hero.rage = 6 + lvl * .3; flash('#ff3b30', .35); }
}
function updateStrikes(dt) {
  for (let i = G.strikes.length - 1; i >= 0; i--) {
    const s = G.strikes[i]; s.t -= dt;
    if (s.fall && !s.m && !G.sim) s.m = addMesh(geo('missile', () => new THREE.ConeGeometry(.25, .9, 8).rotateX(Math.PI)), mat(0xd8281e), s.x, 12, s.d);
    if (s.m) s.m.position.y = Math.max(.3, s.t * 25);
    if (s.t <= 0) { if (s.m) G.world.remove(s.m); explode(s.x, s.d, s.r, s.pow, !s.small); G.strikes.splice(i, 1); }
  }
}

function convFx(c, t) { // conversion : les unités changent d'arme en vague
  if (G.sim || !t) return; floatText('+' + t + ' ' + clsIc(c), G.x, 2.8, G.d + 2, 'good');
  const col = parseInt(CL[c].col.slice(1), 16); G.units.filter(u => u.c === c).slice(0, 40).forEach((u, i) => { u.s = .35; setTimeout(() => burst(u.wx, 1, u.wd, col, 2, 2.5), i * 18); });
}
