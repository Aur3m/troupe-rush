/* ================= Ennemis ================= */
function updateEnemies(dt) {
  const flags = G.enemies.filter(e => e.alive && e.T.aura);
  for (const e of G.enemies) {
    if (!e.alive) continue;
    e.aura = e.type !== 'flag' && flags.some(f => (f.x - e.x) ** 2 + (f.d - e.d) ** 2 < 20);
    if (!e.moving && e.d - G.d < 30) { e.moving = true; if (e.T.champ) { e.holdT = 11; e.fireT = 1.4; e.pd = G.d; if (!G.sim) { SFX.horn(); G.shake = Math.max(G.shake, .25); floatText(T('Champion !'), e.x, 5, e.d - 6, 'bad'); } } }
    const chg = e.T.champ && e.holdT <= 0;
    const sp = e.T.spd * (e.aura ? 1.3 : 1) * dt;
    if (e.moving) {
      const keep = e.T.stopAt ? e.T.stopAt + (e.T.champ ? G.R * .8 : 0) : 0; /* le champion se tient devant le premier rang, quelle que soit la taille de l'armée */
      if (keep && e.d - G.d <= keep && !chg) {
        e.d = Math.max(e.d - sp, G.d + keep);
        e.fireT -= dt;
        if (e.T.champ) { /* boule de feu annoncée par un cercle au sol, là où l'armée sera dans 1,2 s : on l'esquive sur le côté */
          const v = clamp((G.d - e.pd) / Math.max(dt, 1e-3), 0, 14); e.pd = G.d; e.holdT -= dt;
          if (e.fireT <= 0) { e.fireT = 1.9; const T0 = 1.2, tx = clamp(G.x, -HW + 1, HW - 1), td = G.d + v * T0; G.bossFx.push({ t: 'orb', tx, td, sx: e.x, sy: 3.4, sd: e.d, T: T0, T0, ring: G.sim ? null : fxMesh(geo('oring', () => new THREE.RingGeometry(1.1, 1.45, 24).rotateX(-Math.PI / 2)), 0xff3020, .75, tx, .06, td), m: G.sim ? null : addMesh(geo('orb', () => new THREE.SphereGeometry(.45, 10, 8)), mat(0xff7a1a, { basic: 1 }), e.x, 3.4, e.d) }); SFX.warn(); }
          if (e.holdT <= 0 && !G.sim) { floatText(T('Charge !'), e.x, 5, e.d, 'bad'); SFX.warn(); }
        } else if (e.fireT <= 0) { e.fireT = 2.2; enemyShot(e.x, e.d - .5); }
      } else e.d -= sp * (chg ? 4 : 1);
      e.x = clamp(e.x + clamp(G.x - e.x, -1, 1) * e.T.steer * dt, -HW + .4, HW - .4);
    }
    if (e.ring) e.ring.position.set(e.x, .04, -e.d);
    e.flash = Math.max(0, e.flash - dt);
    const rel = e.d - G.d;
    if (rel < G.R * .75 + .35 * e.T.sc && rel > -G.R && Math.abs(e.x - G.x) < G.R * G.sq + .3 * e.T.sc) {
      e.alive = false; burst(e.x, .7, e.d, 0xe3262f, 8, 4); if (e.lab) { e.lab.remove(); e.lab = null; } if (e.ring) { G.world.remove(e.ring); e.ring = null; }
      if (protectedNow() || useShield()) continue;
      if (e.T.blast) { explode(e.x, e.d, 1, 0, false, true); killSoldiers(G.units.filter(u => (u.wx - e.x) ** 2 + (u.wd - e.d) ** 2 < e.T.blast * e.T.blast).slice(0, Math.ceil(G.units.length * .3) + 2), 'bomber'); }
      else killSoldiers(nearestUnits(e.x, e.d, Math.min(G.units.length, randRound(e.T.bite * classLossMul(eCls(e.T), G.army) * defMul() * shieldMul()))), 'enemy'); // les boucliers encaissent
      G.shake = Math.max(G.shake, e.T.sc > 1.5 ? .45 : .12);
    } else if (rel < -6) { e.alive = false; if (e.lab) { e.lab.remove(); e.lab = null; } if (e.ring) { G.world.remove(e.ring); e.ring = null; } }
  }
}
function enemyShot(x, d) {
  if (G.ebul.length >= MAXEB) return;
  const tx = G.x + (Math.random() - .5) * G.R, l = Math.hypot(tx - x, G.d - d) || 1;
  G.ebul.push({ x, d, vx: (tx - x) / l * 9, vd: (G.d - d) / l * 9, alive: true });
}
function updateEBullets(dt) {
  for (const b of G.ebul) {
    b.x += b.vx * dt; b.d += b.vd * dt;
    if (b.d <= G.d + G.R * .6 && b.d > G.d - G.R && Math.abs(b.x - G.x) < G.R * G.sq) {
      b.alive = false; burst(b.x, .6, b.d, 0xff7a1a, 6, 3);
      if (!protectedNow() && !useShield()) { const k = randRound(2 * shieldMul()); if (k > 0) killSoldiers(nearestUnits(b.x, b.d, k), 'shooter'); else burst(b.x, .8, b.d, 0x39a9db, 4, 3); }
    } else if (b.d < G.d - 4) b.alive = false;
  }
  G.ebul = G.ebul.filter(b => b.alive);
  if (G.sim) return;
  for (let i = 0; i < MAXEB; i++) { const b = G.ebul[i]; if (b) setInst(ebIM, i, b.x, .7, -b.d, 0, 1); else ebIM.setMatrixAt(i, ZERO); }
  ebIM.instanceMatrix.needsUpdate = true;
}
function updateGroups(dt) {
  for (const g of G.groups) {
    if (!g.alive || g.count <= 0) continue;
    const m = Math.min(g.count, 60); g.r = .3 * (g.count > 60 ? Math.min(1.5, Math.pow(g.count / 60, .2)) : 1) * Math.sqrt(m + .4) + .3;
    if (G.clash) continue;
    // la foule finale barre toute la route : impossible de l'éviter
    if (G.d + G.R * .6 >= g.d - g.r && G.d < g.d + g.r + 2 && (g.final || Math.abs(G.x - g.x) < G.R * G.sq + g.r - .5)) { G.clash = g; G.clashT = 0; }
  }
  const g = G.clash; if (!g) return;
  G.clashT -= dt;
  while (G.clashT <= 0 && g.alive && G.N > 0) {
    G.clashT += CONFIG.clashTick;
    const t = Math.min(Math.max(1, Math.ceil(Math.min(G.N, g.count) / 22)), G.N, g.count);
    loseTroops(Math.min(G.N, randRound(t * classLossMul(g.cls, G.army) * defMul() * shieldMul()))); const kt = Math.min(g.count, Math.round(t * swordMul())); g.count -= kt; onKill(kt); /* épées : plus de coups portés */ g.lab.set(g.cls ? clsIc(g.cls) + ' ' + g.count : g.count); g.lab.bump = .5; G.deathCause = 'clash'; G.clashLeft = g.count;
    burst(G.x + (Math.random() - .5) * G.R, .6, (G.d + G.R * .5 + g.d - g.r) / 2, Math.random() < .5 ? 0xe3262f : 0x2f7bff, 3, 3); SFX.die();
    if (g.count <= 0) groupDead(g);
  }
  buzz(12);
}
function updateRivals(dt) {
  for (const r of G.rivals) {
    if (r.dead) continue;
    if (G.d > r.d0 - 62 && r.u < 1) { // la piste se déroule, la poussière vole
      r.u = Math.min(1, r.u + dt / 1.3); const tip = r.d0 - 3 + sm(r.u) * (r.len + 6);
      if (!G.sim) { if (every('rivalDust', 50)) burst(r.rx + (Math.random() - .5) * 6, .25, tip, 0xb8a080, 4, 2.5, 2); if (!r.snd) { r.snd = 1; if (SFX.thud) SFX.thud(); } }
    }
    if (!G.sim) { r.strip.scale.z = Math.max(.001, sm(r.u)); r.ramp.visible = r.u >= 1; }
    const tip = r.d0 - 3 + sm(r.u) * (r.len + 6);
    for (const gt of r.gates) { if (tip >= gt.d) gt.pop = Math.min(1, gt.pop + dt * 3.5); if (!G.sim) { const q = gt.pop, e = q < 1 ? 1 + 1.7 * Math.pow(q - 1, 3) + .7 * Math.pow(q - 1, 2) : 1; gt.g.scale.y = Math.max(.01, e); } }
    if (!r.merging) { r.cx = lerp(24, r.rx, sm((r.u - .25) / .75)); r.rd = clamp(G.d + 14, r.d0, r.d0 + r.len); }
    for (const gt of r.gates) if (!gt.done && r.rd >= gt.d) {
      gt.done = true; gt.g.visible = false; gt.lab.hide(); r.count = applyOp(r.count, gt.op); r.lab.set(r.count); r.lab.bump = 1;
      burst(r.rx, 1.5, gt.d, 0xe3262f, 12, 4);
    }
    if (r.rd >= r.d0 + r.len && !r.merged) { // la foule emprunte la bretelle avant de rejoindre la route
      r.merging = Math.min(1, (r.merging || 0) + dt / .9); const m = sm(r.merging); r.cx = lerp(r.rx, 0, m); r.rd = lerp(r.d0 + r.len, r.d0 + 70, m);
      if (r.merging < 1) continue;
      r.merged = true; r.dead = true; G.world.remove(r.g); r.lab.remove(); for (const gt of r.gates) { G.world.remove(gt.g); gt.lab.remove(); }
      const grp_ = G.groups.find(g => g.rivalOf && g.count === 0 && g.alive); if (grp_) { grp_.count = r.count; grp_.lab.set(r.count); grp_.lab.bump = 1; }
      floatText('⚔', G.x, 3, G.d + 6, 'bad'); SFX.warn();
    }
  }
}

/* ================= Obstacles ================= */
function updateObstacles(dt) {
  let sqT = 1, oxT = 0, splT = 0;
  for (const o of G.obst) {
    const rel = o.d - G.d, fit = w => Math.max(.25, (w / 2 - .3) / Math.max(.3, G.R - .25));
    switch (o.t) {
      case 'saw': o.x = o.amp * Math.sin(G.time * o.spd + o.ph); o.m.position.x = o.x; o.m.rotation.z -= dt * 12; break;
      case 'bar': o.a += o.w * dt; o.m.rotation.y = o.a; break;
      case 'roller': o.x = o.amp * Math.sin(G.time * o.spd + o.ph); o.m.position.x = o.x; o.m.rotation.z -= dt * o.spd * 3 * Math.cos(G.time * o.spd + o.ph); break;
      case 'hammer': { const th = 1.15 * Math.sin(G.time * o.spd + o.ph); o.arm.rotation.z = th; o.hx = 4.5 * Math.sin(th); o.hy = 5.2 - 4.5 * Math.cos(th); break; }
      case 'slider': layoutWall(o, o.amp * Math.sin(G.time * o.spd + o.ph)); if (rel > -1 && rel < 6) sqT = Math.min(sqT, fit(o.gw)); break;
      case 'wall': if (rel > -1 && rel < 6) sqT = Math.min(sqT, fit(o.gw)); break;
      case 'pit': if (rel < 5 && rel > -o.len) sqT = Math.min(sqT, fit((HW * 2 - o.w) * .85)); break;
      case 'bridge':
        if (rel < 8 && rel > -o.len) sqT = Math.min(sqT, fit(3.6));
        for (let k = 0; k < 3; k++) { if (k === o.safe) continue; const t = o.tiles[k];
          if (rel - Math.max(0, G.R * .75 - 1.3) < 6 && !o.fallen[k]) { o.fallen[k] = true; SFX.warn(); } /* compté depuis le premier rang : même temps de réaction quelle que soit la taille de l'armée */
          if (o.fallen[k]) { t.position.y = Math.max(-6, t.position.y - dt * 9); } else if (rel < 13) t.position.y = .1 + (Math.random() - .5) * .08; }
        break;
      case 'conv':
        for (const a of o.arrows) { a.position.x = ((a.position.x + o.dir * dt * 4 + HW) % (HW * 2) + HW * 2) % (HW * 2) - HW; }
        if (o.logs) for (const l of o.logs) l.rotation.z -= o.dir * dt * 7;
        { /* la poussée monte et retombe en douceur sur 2 m à l'entrée et à la sortie */ const k = G.mode === 'run' ? clamp(Math.min(G.d - o.d + 1, o.d + o.len + 1 - G.d) / 2, 0, 1) : 0; if (k > 0) { const dx = o.dir * 3.4 * dt * k * (G.invT > 0 ? -1 : 1); G.tx += dx; } }
        break;
    }
    if (o.t === 'conv' || protectedNow() || G.mode !== 'run' || rel > G.R + 2 || rel < -(o.len || 0) - G.R - 2) continue;
    o.cd -= dt; if (o.cd > 0) continue; o.cd = .05;
    const hits = [];
    if (o.t === 'bar') var c = Math.cos(o.a), sn = Math.sin(o.a);
    for (const u of G.units) {
      const ux = u.wx, ud = u.wd;
      switch (o.t) {
        case 'saw': if (((ux - o.x) / .95) ** 2 + ((ud - o.d) / .45) ** 2 < 1) hits.push(u); break;
        case 'bar': { const px = ux - o.x, pd = ud - o.d, t = clamp(px * c + pd * sn, -2.5, 2.5), dx = px - t * c, dd = pd - t * sn; if (dx * dx + dd * dd < .12) hits.push(u); break; }
        case 'wall': case 'slider': if (Math.abs(ud - o.d) < .35 && (ux < o.gx - o.gw / 2 + .1 || ux > o.gx + o.gw / 2 - .1)) hits.push(u); break;
        case 'pit': if (ud > o.d && ud < o.d + o.len && (o.side > 0 ? ux > HW - o.w : ux < -HW + o.w)) hits.push(u); break;
        case 'roller': if (Math.abs(ux - o.x) < .8 && Math.abs(ud - o.d) < 1.6) hits.push(u); break;
        case 'hammer': if (o.hy < 1.4 && Math.abs(ux - o.hx) < 1 && Math.abs(ud - o.d) < .7) hits.push(u); break;
        case 'bridge': { if (ud > o.d && ud < o.d + o.len) { const ln = clamp(Math.floor((ux + 6) / 4), 0, 2); if (o.fallen[ln]) hits.push(u); } break; }
      }
    }
    if (hits.length) {
      if (o.t !== 'pit' && o.t !== 'bridge' && useShield()) continue;
      for (const u of hits.slice(0, 6)) burst(u.wx, o.t === 'pit' || o.t === 'bridge' ? .1 : .6, u.wd, o.t === 'pit' || o.t === 'bridge' ? 0x222222 : 0xffffff, 2, 2);
      killSoldiers(hits, 'obstacle');
      if (!o.impact && o.t !== 'pit' && o.t !== 'bridge' && G.N > 0) { // le piège frappe la foule : une part de l'armée y reste, moins avec des boucliers
        o.impact = 1; const k = Math.min(G.N, Math.max(2, Math.round(G.N * CONFIG.trapPct * shieldMul())));
        loseTroops(k); G.deathCause = 'obstacle'; G.shake = Math.max(G.shake, .35); buzz(70); SFX.bad();
        if (!G.sim) { floatText('−' + fmtN(k), G.x, 2.6, G.d + 1, 'bad'); flash('#ff3344', .18); }
      }
    }
  }
  for (const g of G.gates) { // devant une rangée de portes, l'armée se resserre à la largeur d'une porte : on n'en traverse qu'une
    if (g.done || g.kind === 'moving') continue; const rel = g.d - G.d;
    if (rel < 7 && rel > -1.5) { const w = 2 * (g.half || HW) / g.sides.length; sqT = Math.min(sqT, Math.max(.25, (w / 2 - .25) / Math.max(.3, G.R - .25))); }
    if (!G.sim && rel < 16 && rel > -1.5) { /* une seule porte est prise : la plus proche du centre de l'armée. Elle se soulève, les autres s'estompent, et l'armée s'y engouffre en entier */
      const near = g.sides.reduce((a, s) => Math.abs(G.x - s.x) < Math.abs(G.x - a.x) ? s : a), split = splitPair(g); if (split && rel < 7) splT = sm(clamp((7 - rel) / 4, 0, 1));
      for (const s of g.sides) { const on = split ? split.includes(s) : s === near, op = on ? '1' : '.62'; if (s.lab.el.style.opacity !== op) s.lab.el.style.opacity = op; s.g.scale.y += ((on ? 1.07 : .96) - s.g.scale.y) * Math.min(1, dt * 10); }
      if (rel < 7 && !split) { const room = Math.min(G.x - (near.x - near.w / 2), near.x + near.w / 2 - G.x) - .15; sqT = Math.min(sqT, Math.max(.1, room / Math.max(.3, G.R))); } /* jamais de poussée : l'armée reste sous le doigt et se resserre seulement pour tenir dans sa porte */
    }
  }
  G.sq += (sqT - G.sq) * Math.min(1, dt * 8); G.ox = (G.ox || 0) + (oxT - (G.ox || 0)) * Math.min(1, dt * 9); G.spl = (G.spl || 0) + (splT - (G.spl || 0)) * Math.min(1, dt * 9);
}

/* ================= Boss ================= */
function bossLk() { return Math.min(1, Math.max(0, (G.L - 3) / 12)); }
function updateBoss(dt) {
  const B = G.boss; if (!B) return;
  if (B.dead) {
    if (B.dieT > 0) { B.dieT -= dt; B.g.rotation.z = Math.sin(G.time * 60) * .05; if (B.dieT <= 0) { B.g.visible = false; explode(B.x, B.d - 1, 4, 0, true); burst(B.x, 3, B.d, 0x9a2020, 40, 9, 2); flash('#ffffff', .6); G.shake = 1; startBonus(); } }
    return;
  }
  if (!B.active) {
    if (G.d < B.d - 22) return;
    B.active = true; G.bossHold = true; G.bossBase = G.d; G.bd = G.btd = 0; G.bbMin = -6; for (const o of G.obst) if (o.d < G.d) G.bbMin = Math.min(0, Math.max(G.bbMin, o.d + (o.len || 2) + G.R + 2.5 - G.d)); /* on ne recule pas jusqu'à un piège déjà franchi */ if (!G.sim && (SAVE.bossHint || 0) < 3) { SAVE.bossHint = (SAVE.bossHint || 0) + 1; floatText(T('Avance et recule aussi'), G.x, 3.4, G.d + 3, 'gold'); } B.max = B.hp = B.hp * clamp(.4 + .6 * G.N / B.refN, .4, 1);
    if (!G.sim) { $('bossbar').classList.remove('hide'); $('bossName').textContent = B.name; } SFX.warn(); flash('#ff2020', .25);
  }
  const t = G.time, ph2 = B.phase === 2;
  if (B.phase === 1 && B.hp < B.max * .5) { B.phase = 2; B.main.color.multiplyScalar(1.25); flash('#ff2020', .4); SFX.warn(); floatText('PHASE 2', B.x, 6, B.d - 2, 'bad'); G.shake = .6; }
  B.flash = Math.max(0, B.flash - dt); B.main.emissive.setHex(B.flash > 0 ? 0x772222 : ph2 ? 0x2a0000 : 0x000000);
  if (B.type === 'helico') { B.x = Math.sin(t * .7) * 3.4; B.g.position.x = B.x; B.g.position.y = 5.5 + Math.sin(t * 2) * .3; B.g.userData.rotor.wings.forEach(w => { w.rotation.z = w.userData.s * Math.sin(t * 6) * .45; }), B.g.userData.rotor.rotation.y += dt * 25; B.d = Math.max(G.d + 14, B.d - dt * 1.5); }
  else {
    if (B.d - G.d > G.R + 2.8) B.d -= (B.d - G.d > 15 ? 1.6 : (G.bd || 0) < -1 ? 1.5 : .7) * dt * (ph2 ? 1.3 : 1); /* il poursuit plus vite une armée qui recule */
    else { B.contactT -= dt; if (B.contactT <= 0) { B.contactT = .3; G.shake = .3; if (!protectedNow() && !useShield()) killSoldiers(nearestUnits(G.x, G.d + G.R, 3), 'boss'); } }
    B.g.position.y = Math.abs(Math.sin(t * 3)) * .15;
  }
  B.g.position.z = -B.d;
  B.wx = Math.sin(t * 1.3) * 2.2; B.weak.position.x = B.wx / B.g.scale.x; B.weak.scale.setScalar(1 + .2 * Math.sin(t * 8));
  B.atkT -= dt * (ph2 ? 1.5 : 1);
  if (B.atkT <= 0) {
    B.atkT = 2.8 - bossLk() * .9; B.atkN++; const alt = B.atkN % 2, n = 2 + Math.round(bossLk() * 2);
    switch (B.type) {
      case 'brute': alt ? spawnBand(G.x + (Math.random() - .5) * 3, 3.4) : spawnOrbs(n); break;
      case 'tank': if (alt) for (const k of [-2.2, 0, 2.2]) spawnOrb(clamp(G.x + k, -HW + 1, HW - 1), G.d + (Math.random() - .5), 1.1, B.x, 2.2, true); else { const l = Math.floor(Math.random() * 3); for (let k = 0; k < 3; k++) if (k !== l) spawnBand(-4 + k * 4, 3.9); } break;
      case 'helico': if (alt) for (let k = 0; k < 5; k++) spawnOrb(clamp(G.x + (Math.random() - .5), -HW + 1, HW - 1), G.d - 3 + k * 1.5, 1.2 + k * .12, B.x, 5); else spawnOrbs(n); break;
      case 'spider': if (alt) spawnMinions(4 + Math.round(bossLk() * 4)); else spawnSweep(); break;
      default: if (alt) for (let k = 0; k < n + 1; k++) spawnPool(clamp(G.x + (Math.random() - .5) * G.R * 2, -HW + 1, HW - 1), G.d + (Math.random() - .5) * G.R * 1.5); else spawnBand(G.x + (Math.random() - .5) * 3, 3.4);
    }
  }
  if (!G.sim) $('bossbar').querySelector('i').style.width = (Math.max(0, B.hp) / B.max * 100) + '%';
}
function fxMesh(geom, color, op, x, y, d) { return addMesh(geom, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }), x, y, d); }
function dropMesh(m) { if (!m) return; G.world.remove(m); m.material.dispose(); }
function spawnBand(x, w) { x = clamp(x, -HW + w / 2, HW - w / 2); const len = G.R * 2 + 17, bd = (G.bossBase !== undefined ? G.bossBase : G.d) - 1; /* la bande couvre toute la zone de combat : elle s'esquive sur le côté */ G.bossFx.push({ t: 'band', x, w, d: bd, len, T: 1.15, m: G.sim ? null : fxMesh(bx(w, .06, len), 0xff2020, .35, x, .05, bd) }); SFX.warn(); }
function spawnOrb(tx, td, T, fx, fy, low) {
  G.bossFx.push({ t: 'orb', tx, td, sx: fx, sy: fy, sd: G.boss.d, T, T0: T, low, ring: G.sim ? null : fxMesh(geo('oring', () => new THREE.RingGeometry(1.1, 1.45, 24).rotateX(-Math.PI / 2)), 0xff3020, .75, tx, .06, td), m: G.sim ? null : addMesh(geo('orb', () => new THREE.SphereGeometry(.45, 10, 8)), mat(0xff7a1a, { basic: 1 }), fx, fy, G.boss.d) });
}
function spawnOrbs(n) { for (let i = 0; i < n; i++) spawnOrb(clamp(G.x + (Math.random() - .5) * G.R * 2.2, -HW + 1, HW - 1), G.d + (Math.random() - .5) * G.R * 1.6, 1.3 + i * .18, G.boss.x, 4.5); SFX.warn(); }
function spawnPool(x, d) { G.bossFx.push({ t: 'pool', x, d, r: 1.6, T: 1, dur: 3, tick: 0, m: G.sim ? null : fxMesh(geo('pool', () => new THREE.CircleGeometry(1.6, 24).rotateX(-Math.PI / 2)), 0xff5a00, .3, x, .05, d) }); SFX.warn(); }
function spawnSweep() { const bd = (G.bossBase !== undefined ? G.bossBase : G.d) - 1; G.bossFx.push({ t: 'sweep', d: bd, len: G.R * 2 + 16, T: 1, dur: 1.6, dir: Math.random() < .5 ? 1 : -1, x: 0, m: G.sim ? null : fxMesh(bx(1.3, .08, G.R * 2 + 16), 0xff2020, .25, 0, .06, bd) }); SFX.warn(); }
function spawnMinions(n) { const hp = CONFIG.enemyHp * Math.max(8, .4 * G.N) * G.plan.hpS * .6; makeWave({ d: G.boss.d - 3, hp, enemies: Array.from({ length: n }, (_, i) => ({ type: i % 3 ? 'basic' : 'runner', x: -4 + i * 8 / Math.max(1, n - 1), dOff: Math.random() })) }); }
function bossFxHit(test) {
  let hits = G.units.filter(test); hits = hits.slice(0, Math.max(3, Math.ceil(G.units.length * .16)));
  if (hits.length && !protectedNow() && !useShield()) killSoldiers(hits, 'boss');
}
function updateBossFx(dt) {
  for (let i = G.bossFx.length - 1; i >= 0; i--) {
    const f = G.bossFx[i]; f.T -= dt; let done = false;
    if (f.t === 'band') {
      if (f.m) f.m.material.opacity = .22 + .3 * Math.abs(Math.sin(G.time * 14));
      if (f.T <= 0) { bossFxHit(u => Math.abs(u.wx - f.x) < f.w / 2 && Math.abs(u.wd - f.d) < f.len / 2); for (let k = 0; k < 6; k++) burst(f.x + (Math.random() - .5) * f.w, .3, f.d + (Math.random() - .5) * f.len, 0xff5020, 4, 5); G.shake = .45; SFX.boom(false); done = true; }
    } else if (f.t === 'orb') {
      const p = 1 - f.T / f.T0;
      if (f.m) f.m.position.set(lerp(f.sx, f.tx, p), f.low ? lerp(f.sy, .4, p) : lerp(f.sy, .4, p) + Math.sin(p * Math.PI) * 6, -lerp(f.sd, f.td, p));
      if (f.ring) f.ring.material.opacity = .4 + .4 * Math.abs(Math.sin(G.time * 12));
      if (f.T <= 0) { bossFxHit(u => (u.wx - f.tx) ** 2 + (u.wd - f.td) ** 2 < 2.1); burst(f.tx, .5, f.td, 0xff7a1a, 14, 6); SFX.boom(false); G.shake = .3; done = true; }
    } else if (f.t === 'pool') {
      if (f.T > 0) { if (f.m) f.m.material.opacity = .15 + .2 * Math.abs(Math.sin(G.time * 10)); }
      else { if (f.m) f.m.material.opacity = .65; f.tick -= dt; if (f.tick <= 0) { f.tick = .3; bossFxHit(u => (u.wx - f.x) ** 2 + (u.wd - f.d) ** 2 < f.r * f.r); } if (f.T < -f.dur) done = true; }
    } else if (f.t === 'sweep') {
      if (f.T <= 0) { const p = clamp(-f.T / f.dur, 0, 1); f.x = f.dir * lerp(-HW, HW, p); if (f.m) { f.m.position.x = f.x; f.m.material.opacity = .7; } bossFxHit(u => Math.abs(u.wx - f.x) < .7 && Math.abs(u.wd - f.d) < f.len / 2); if (p >= 1) done = true; }
      else if (f.m) f.m.material.opacity = .1 + .15 * Math.abs(Math.sin(G.time * 12));
    }
    if (done) { dropMesh(f.m); dropMesh(f.ring); G.bossFx.splice(i, 1); }
  }
}
function bossDie() {
  const B = G.boss; if (B.dead) return; B.dead = true; B.dieT = .5; G.slowT = .55; onKill(10); Missions.ev('boss');
  for (const f of G.bossFx) { dropMesh(f.m); dropMesh(f.ring); } G.bossFx = [];
  if (!G.sim) $('bossbar').classList.add('hide'); SFX.boom(true);
}

/* ================= Fins de niveau (escalier, château, tour) ================= */
function startBonus() {
  if (G.mode !== 'run') return;
  if (G.run === 'mp') { const o = MP.bots.find(b => b.alive); return o ? Duel.battle(o) : MP.finish(true); }
  if (G.run === 'duel') return Duel.battle(Duel.bot);
  if (G.run === 'endless') return;
  G.mode = 'bonus'; G.bonus = { kind: G.end.kind, start: G.N, i: 0, mult: 1, done: false, wait: 0, t: 0 }; G.clash = null; G.bossHold = false; G.yT = 0; G.camLift = 0;
  for (const e of G.enemies) if (e.alive) { e.alive = false; if (e.lab) { e.lab.remove(); e.lab = null; } }
  if (!G.sim) $('bossbar').classList.add('hide');
}
function updateBonus(dt) {
  const B = G.bonus, E = G.end;
  G.y += (G.yT - G.y) * Math.min(1, dt * 10);
  if (B.done) { B.wait -= dt; if (B.wait <= 0) finishLevel(true); return; }
  G.tx = 0;
  if (B.kind === 'stairs') {
    G.d += CONFIG.speed * .85 * dt; const s = E.steps[B.i];
    if (!s) { B.done = true; B.wait = 1; return; }
    if (G.d + G.R * .5 >= s.d) {
      if (G.N > s.cost) { loseTroops(s.cost); B.mult = s.mult; B.i++; SFX.step(B.i); s.lab.bump = 1; G.yT = s.h; floatText('×' + fmt(s.mult), 0, s.h + 2.4, s.d + 1, 'gold'); burst(0, s.h + .4, s.d + 1, 0xffd84a, 12, 4); if (B.i >= E.steps.length) { B.done = true; B.wait = 1.3; SFX.win(); flash('#ffd84a', .35); } }
      else { B.done = true; B.wait = 1.1; SFX.win(); }
    }
  } else if (B.kind === 'castle') {
    const stop = E.castleD - 6 - G.R;
    if (G.d < stop) { G.d = Math.min(stop, G.d + CONFIG.speed * dt); return; }
    B.t -= dt;
    while (B.t <= 0 && G.N > 0 && E.hp > 0) {
      B.t += .05; const k = Math.min(G.N, E.hp, Math.max(1, Math.ceil(G.N / 30)));
      G.N -= k; E.hp -= k; syncCrowd(false); burst((Math.random() - .5) * 4, 2 + Math.random() * 2, E.castleD - 1.5, Math.random() < .5 ? 0x2f7bff : 0x9aa0ab, 3, 4); SFX.hit();
      E.g.position.x = (Math.random() - .5) * .15; E.lab.set('🏰 ' + Math.max(0, Math.ceil(E.hp)));
    }
    if (E.hp <= 0) { B.mult = 3; B.done = true; B.wait = 1.6; E.g.scale.y = .25; explode(0, E.castleD, 5, 0, true); flash('#ffd84a', .5); SFX.win(); B.castle = true; floatText('🏰 ×3', 0, 5, E.castleD - 2, 'gold big'); }
    else if (G.N <= 0) { B.mult = Math.round((1 + 2 * (1 - E.hp / E.max)) * 10) / 10; B.done = true; B.wait = 1.2; floatText('×' + fmt(B.mult), 0, 5, E.castleD - 2, 'gold big'); }
  } else {
    const stop = E.d - 1 - G.R;
    if (G.d < stop) { G.d = Math.min(stop, G.d + CONFIG.speed * dt); return; }
    B.t -= dt; if (B.t > 0) return; B.t = .32;
    const s = E.steps[B.i];
    if (!s || G.N <= s.cost) { B.done = true; B.wait = 1.3; SFX.win(); return; }
    loseTroops(s.cost); B.mult = s.mult; B.i++; SFX.step(B.i); s.lab.bump = 1; G.camLift = s.h * .8;
    if (!G.sim) for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(soldierGeo[G.weapon], vcPlain); m.position.set(-.35 + k * .7, s.h - 1.1, -(E.d + 2)); m.rotation.y = Math.PI; G.world.add(m); }
    floatText('×' + fmt(s.mult), 0, s.h + 1, E.d + 2, 'gold');
  }
}
function nearMissText() {
  const c = G.deathCause;
  if (c === 'clash' && G.clashLeft > 0) return 'Il te manquait ' + G.clashLeft + ' soldats';
  if (c === 'boss' && G.boss) return 'Il restait ' + Math.max(1, Math.round(G.boss.hp / G.boss.max * 100)) + ' % de vie au boss';
  if (G.run === 'endless') return 'Distance : ' + Math.floor(G.d) + ' m';
  return 'Tu as atteint ' + Math.min(99, Math.round(G.d / G.endD * 100)) + ' % du niveau';
}
function finishLevel(win) {
  if (G.mode === 'end') return;
  if (G.run === 'mp') return MP.finish(win);
  if (G.run === 'duel') return Duel.finish(win);
  if (G.run === 'master') return Master.finish();
  G.mode = 'end'; const inc = 1 + SAVE.up.income * .15; let coins, key = false, xp = 0, extra = '';
  if (G.run === 'endless') {
    const score = Math.floor(G.d) + G.kills; coins = Math.round(score / 8 * inc) + G.runCoins; G.score = score;
    if (score > SAVE.endless.best) { SAVE.endless.best = score; extra = 'Nouveau record !'; }
    SAVE.endless.top = (SAVE.endless.top || []).concat({ s: score, m: Math.floor(G.d), d: today() }).sort((a, b) => b.s - a.s).slice(0, 10); xp = 8; AN.ev('endless_end', { score });
  } else if (win) {
    const bn = G.bonus || { start: G.N, mult: 1 }; coins = Math.round((10 + 5 * G.L + G.kills * .05 + bn.start * .08) * bn.mult * inc) + G.runCoins; xp = 10;
    if (G.run === 'level' || G.run === 'army') {
      G.stars = campWin(G.L, G.run === 'army' ? campStars('battle', G.battleKeep || 0) : campStars('choices', G.ch));
      if (SAVE.level >= FEATURES.chests.lvl && (Math.random() < CONFIG.keyChance || (G.bonus && G.bonus.castle))) { SAVE.keys++; key = true; }
      AN.ev('level_done', { L: G.L, t: Math.round(G.time) });
    } else if (G.run === 'challenge' && SAVE.challenge.date !== today()) { SAVE.challenge = { date: today(), done: true }; coins += 150; SAVE.keys++; key = true; xp += 25; extra = 'Défi du jour réussi !'; }
    Missions.ev('win'); if (G.weapon === 'rocket') Missions.ev('winRocket');
    SFX.win();
  } else {
    coins = Math.round((4 + 2 * G.L + G.kills * .03) * inc) + Math.round(G.runCoins * .5); xp = 3;
    if (G.run === 'level' || G.run === 'army') { if (SAVE.fails.level === G.L) SAVE.fails.count++; else SAVE.fails = { level: G.L, count: 1 }; AN.ev('level_fail', { L: G.L, at: Math.round(G.d / G.endD * 100), cause: G.deathCause }); }
    SFX.lose(); flash('#ff2020', .45); buzz(200);
  }
  SAVE.coins += coins; Road.addXp(xp); Store.save(SAVE);
  G.result = { win, coins, key, extra, near: win ? '' : nearMissText(), stars: win ? G.stars : 0, err: G.ch ? errText(G.ch.err) : '', prec: G.ch && G.ch.n ? G.ch.ok / G.ch.n : null, sansFaute: G.ch && G.ch.sansFaute, miss: Duel.bt && Duel.bt.miss ? missTxt(Duel.bt.miss) : '' };
  if (G.sim) return;
  setTimeout(() => showEnd(), win ? 200 : 650);
}
function revive() {
  G.revived = true; G.N = Math.max(10, Math.round(G.peakN * .5)); syncCrowd(true); G.inv = 2.5; G.clash = null;
  for (const e of G.enemies) if (e.alive && e.d - G.d < 20) { e.alive = false; if (e.lab) { e.lab.remove(); e.lab = null; } burst(e.x, .7, e.d, 0xe3262f, 5, 4); }
  for (const g of G.groups) if (g.alive && Math.abs(g.d - G.d) < 8) { g.d = G.d + 10; }
  G.mode = 'run'; G.result = null; hideScreens(); $('hud').classList.remove('hide'); flash('#7dff8a', .4); SFX.good();
}

/* ================= Boucle de mise à jour ================= */
const keys = { l: false, r: false };
function updateRun(dt) {
  if (Tips.pend.length && G.mode === 'run') Tips.flush();
  G.time += dt; G.inv = Math.max(0, G.inv - dt); G.hero.rage = Math.max(0, G.hero.rage - dt);
  if (keys.l) G.tx -= CONFIG.steerSpeed * dt; if (keys.r) G.tx += CONFIG.steerSpeed * dt;
  let hT = HW; for (const g of G.gates) if (g.half > HW && g.d - G.d < 48 && G.d - g.d < 8) hT = Math.max(hT, g.half); // route élargie autour des rangées de 4-5 portes
  if (G.halfT === undefined) G.halfT = hT;
  if (hT !== G.halfT) { /* la route change de largeur : on le fait sentir (grondement de pierre, petite secousse, poussière aux bords), sinon ça ressemble à un bug */
    const out = hT > G.halfT; G.halfT = hT;
    if (!G.sim) { SFX.widen(out); G.shake = Math.max(G.shake, out ? .22 : .1); buzz(out ? 30 : 15); for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) burst(sd * (G.half + .2), .3, G.d + 2 + i * 5, 0xd9c7a0, out ? 7 : 3, 3.5); }
  }
  G.halfV = ((G.halfV || 0) + (hT - G.half) * 70 * dt) * Math.max(0, 1 - 9 * dt); G.half += G.halfV * dt; if (G.sim) { G.half += (hT - G.half) * Math.min(1, dt * 2.5) - G.halfV * dt; G.halfV = 0; } /* ressort : léger dépassement puis retour */ const H = G.half;
  G.tx = clamp(G.tx, -H + .8, H - .8); G.x += ((G.invT > 0 ? -G.tx : G.tx) - G.x) * Math.min(1, dt * 22); /* l'armée colle au doigt ; commandes inversées par l'objet Confusion */ G.x = clamp(G.x, -H + .5, H - .5);
  if (G.mode === 'run' && G.run === 'master') {
    G.d += CONFIG.speed * .75 * Master.speedMul() * dt; spawnAhead(); Master.update(dt);
    if (G.N <= 0) finishLevel(false); else if (G.d > G.endD) Master.finish();
    return;
  }
  if (G.mode === 'run') {
    const spd = CONFIG.speed * ((G.pw.speed || 0) > 0 ? 1.45 : 1) * (G.run === 'endless' ? 1 + Math.min(.4, G.d / 9000) : 1);
    if (!G.clash && !G.bossHold) G.d += spd * comboSpeed() * dt;
    else if (G.bossHold && G.boss && !G.boss.dead && G.bossBase !== undefined) { /* combat de boss : l'armée bouge aussi en profondeur, de 6 m en arrière à 4 m en avant */
      if (keys.u) G.btd += 7 * dt; if (keys.dn) G.btd -= 7 * dt;
      const B = G.boss, mx = B.type === 'helico' ? 4 : Math.max(0, Math.min(4, B.d - (G.R + 2.2) - G.bossBase));
      G.btd = clamp(G.btd, G.bbMin, mx); G.bd += (G.btd - G.bd) * Math.min(1, dt * 16); G.d = G.bossBase + G.bd;
    }
    spawnAhead();
    const w = W(); let iv = w.interval;
    if (w.spin) { G.spin = Math.min(1, G.spin + dt / w.spin); iv = lerp(w.interval, w.minInterval, G.spin); }
    iv /= G.P.rate * ((G.pw.double || 0) > 0 ? 2 : 1) * (G.hero.rage > 0 ? 2.5 : 1); G.fireT -= dt;
    const reach = w.range * G.P.range + 6 + (G.Rs || 0); const tgt = targetInReach(reach); /* rien à portée : les archers ne tirent pas */
    for (let n = 0; G.fireT <= 0 && n < 3; n++) { if (tgt) fireVolley(); G.fireT += iv; } /* même cadence qu'avant, la volée est simplement retenue */
    if (G.fireT < 0) G.fireT = iv * .5;
    if (heroOn()) G.hero.charge = Math.min(1, G.hero.charge + dt * .025);
    buildHittables(); updateGates(dt); updatePickups(dt);
    for (const p of G.perks) if (!p.done && G.d >= p.d) { p.done = true; p.lab.hide(); p.g.visible = false; openPerk(); return; }
    if (G.run === 'endless' && G.d > 250) { Tips.on('wear'); // usure : la troupe s'épuise, il faut sans cesse regagner des soldats
      G.wearT = (G.wearT || 0) + dt; if (G.wearT >= 2) { G.wearT = 0; const k = Math.ceil(G.N * Math.min(.06, .02 + G.d / 40000)); loseTroops(k); G.deathCause = 'wear'; if (every('wear', 6000)) floatText('−' + k, G.x, 2.4, G.d + 2, 'bad'); }
    }
    if (G.P.recruit > 0) { G.recT += dt * G.P.recruit; while (G.recT >= 2) { G.recT -= 2; addTroops(1); } }
    if (G.run === 'mp' || G.run === 'duel') { MP.update(dt); Duel.update(dt); if (G.mode === 'run' && G.d >= G.endD) startBonus(); }
    else if (G.run === 'army') { Duel.update(dt); if (G.mode === 'run' && G.d >= G.endD) Duel.battle(G.foe); }
    updateEnemies(dt); updateGroups(dt); updateRivals(dt); updateObstacles(dt); updateBoss(dt); updateBossFx(dt); updateEBullets(dt); updateStrikes(dt);
    if (G.N <= 0 && G.mode === 'run') { G.N = 0; finishLevel(false); }
  } else if (G.mode === 'bonus') { updateBoss(dt); updateBonus(dt); updateStrikes(dt); }
  updateBullets(dt);
  if ((G.frame = (G.frame || 0) + 1) % 30 === 0) despawn();
}
