/* ================= Affichage des entités ================= */
function renderEntities(dt) {
  const k = Math.min(1, dt * 5), moving = (G.mode === 'run' && !G.clash && !G.bossHold) || G.mode === 'bonus', rage = G.hero.rage > 0;
  const cix = { sw: 0, ar: 0, sh: 0 };
  G.units.forEach(u => {
    u.x += (u.tx - u.x) * k; u.z += (u.tz - u.z) * k; u.s += (1 - u.s) * Math.min(1, dt * 7);
    u.wx = G.x + (G.ox || 0) + u.x * G.sq + (G.spl > .01 ? (u.x >= 0 ? 1 : -1) * .55 * G.spl : 0); u.wd = G.d + u.z; /* à cheval sur deux portes : l'armée s'ouvre en deux colonnes */
    if (G.sim) return;
    const im = CLS_IM.me[u.c], i = cix[u.c]++; if (i >= MAXU) return;
    setInst(im, i, u.wx, G.y + (moving ? Math.abs(Math.sin(G.time * 13 + u.ph)) * .1 : 0), -u.wd, 0, u.s * US[u.k]);
    const c = UCOL[u.k]; tmpC.setRGB(c[0] * (rage ? 1.6 : 1), c[1] * (rage ? .6 : 1), c[2] * (rage ? .6 : 1)); im.setColorAt(i, tmpC);
  });
  if (G.sim) return;
  soldierIM.count = 0;
  for (const c of CLS) { const im = CLS_IM.me[c]; im.count = Math.min(MAXU, cix[c]); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
  if (G.mode !== 'battle') for (const c of CLS) CLS_IM.op[c].count = 0;
  if (heroMesh) { heroMesh.visible = G.N > 0 && G.mode !== 'end'; heroMesh.position.set(G.x, G.y + (moving ? Math.abs(Math.sin(G.time * 11)) * .12 : 0), -(G.d + G.R * .9 + .7)); }
  blob.position.set(G.x + (G.ox || 0), G.y + .02, -G.d); blob.scale.set(G.R * 1.1 * G.sq + .2, G.R * 1.1 + .2, 1); blob.visible = G.N > 0;
  shieldMesh.visible = G.N > 0 && (G.P && G.P.shield > 0 || protectedNow());
  if (shieldMesh.visible) { shieldMesh.position.set(G.x, G.y + .5, -G.d); shieldMesh.scale.set(G.R + .5, (G.R + .5) * .7, G.R + .5); shieldMesh.material.opacity = .14 + .06 * Math.sin(G.time * 5); }
  let ei = 0, di = 0, si = 0, fi = 0; const emc = { sw: 0, ar: 0, sh: 0 };
  for (const e of G.enemies) {
    if (!e.alive || e.d - G.d > 85) continue;
    const bob = e.moving ? Math.abs(Math.sin(G.time * 12 + e.ph)) * .12 : 0, f = e.flash > 0 ? 2.4 : 1;
    if (e.T.fly) { if (di < 80) { setInst(droneIM, di, e.x, 2.4 + Math.sin(G.time * 4 + e.ph) * .2, -e.d, G.time * 3, 1); tmpC.setRGB(f, f, f); droneIM.setColorAt(di++, tmpC); } continue; }
    if (ei >= MAXE) continue;
    { const ec = eCls(e.T), im = ENEMY_IM[ec], k = emc[ec]++; if (k < 320) { setInst(im, k, e.x, bob, -e.d, Math.PI + (e.moving ? Math.sin(G.time * 9 + e.ph) * .24 : 0), e.T.sc); const c = e.T.col; tmpC.setRGB(c[0] * f, c[1] * f, c[2] * f); im.setColorAt(k, tmpC); } ei++; }
    if (e.shieldHp > 0 && si < 120) setInst(shieldIM, si++, e.x, bob, -e.d, Math.PI, e.T.sc);
    if (e.T.aura && fi < 40) setInst(flagIM, fi++, e.x, bob, -e.d, Math.PI, e.T.sc);
  }
  const crowd = (x, d, count, cap, cls) => {
    const m = Math.min(count, cap), sp = .3 * (count > cap ? Math.min(1.5, Math.pow(count / cap, .2)) : 1); tmpC.setRGB(1, 1, 1); const im = ENEMY_IM[cls || 'sw'];
    for (let i = 0; i < m && emc[cls || 'sw'] < 320; i++) { const r = sp * Math.sqrt(i + .4), a = i * 2.39996, k = emc[cls || 'sw']++; setInst(im, k, x + Math.cos(a) * r, Math.abs(Math.sin(G.time * 5 + i)) * .05, -(d + Math.sin(a) * r), Math.PI + Math.sin(G.time * 2.3 + i * 1.7) * .16, 1); im.setColorAt(k, tmpC); }
    return sp * Math.sqrt(m + .4) + .3;
  };
  for (const g of G.groups) { if (!g.alive || g.count <= 0) continue; if (g.d - G.d < 85) crowd(g.final ? 0 : g.x, g.d, g.count, g.final ? 90 : 60, g.cls); }
  for (const r of G.rivals) if (!r.dead) crowd(r.cx, r.rd, r.count, 40);
  enemyIM.count = 0; for (const c of CLS) { ENEMY_IM[c].count = Math.min(320, emc[c]); ENEMY_IM[c].instanceMatrix.needsUpdate = true; ENEMY_IM[c].instanceColor.needsUpdate = true; } droneIM.count = di; shieldIM.count = si; flagIM.count = fi;
  for (const im of [enemyIM, droneIM, shieldIM, flagIM]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  let ci = 0; for (const c of G.coins) { if (!c.alive || ci >= MAXC || c.d - G.d > 70) continue; setInst(coinIM, ci++, c.x, .7 + Math.sin(G.time * 4 + c.ph) * .1, -c.d, G.time * 4 + c.ph, 1); }
  coinIM.count = ci; coinIM.instanceMatrix.needsUpdate = true;
  for (const arr of [G.crates, G.cages, G.cbarrels]) for (const c of arr) if (c.alive) { c.pulse *= .8; c.g.scale.setScalar(1 + c.pulse * .07); c.g.rotation.z = Math.sin(G.time * 38) * c.pulse * .14; if (c.cr) { const f = c.hp / c.max; c.cr[0].visible = f < .7; c.cr[1].visible = f < .45; c.cr[2].visible = f < .25; } } // le baril tremble et se fissure
  for (const g of G.gates) for (const s of g.sides) if (s.pulse > .01) { s.pulse *= .8; s.panel.scale.set(1, 1 + s.pulse * .08, 1); }
  for (const p of G.perks) if (!p.done) p.panel.material.opacity = .22 + .1 * Math.sin(G.time * 4);
  if (SAVE.skins.trail === 'arcenciel') { tmpC.setHSL((G.time * .5) % 1, .9, .6); bulletMat.color.copy(tmpC); }
}
const _kv = new THREE.Vector3();
function updateCamera(dt) {
  G.Rs += (G.R - G.Rs) * Math.min(1, dt * 3);
  const R = G.Rs, wd = (G.half || HW) - HW, h = 7.6 + R * 1.15 + (G.camLift || 0) + wd * 1.3, back = 10.5 + R * 1.35 + wd * .8 + (G.boss && G.boss.active && !G.boss.dead ? 3.5 : 0);
  const hold = G.bossHold && G.boss && !G.boss.dead; G.camOff = (G.camOff || 0) + ((hold ? (G.bd || 0) * .85 : 0) - (G.camOff || 0)) * Math.min(1, dt * (hold ? 20 : 3)); const cd = G.d - G.camOff; /* pendant un boss la caméra reste presque fixe : on voit l'armée avancer et reculer */
  G.camX += (G.x * .5 - G.camX) * Math.min(1, dt * 5);
  G.camY += (G.y + h - G.camY) * Math.min(1, dt * 4);
  let sx = 0, sy = 0;
  if (G.shake > 0) { sx = (Math.random() - .5) * G.shake; sy = (Math.random() - .5) * G.shake; G.shake = Math.max(0, G.shake - dt * 1.8); }
  G.camD = cd - back;
  camera.position.set(G.camX + sx, G.camY + sy, -G.camD);
  camera.lookAt(G.camX * .7, G.y + .5 + (G.camLift || 0) * .6, -(cd + 10));
  /* sensibilité du doigt : mètres parcourus par pixel à l'endroit de l'armée. Quand la caméra recule (grande armée, route élargie), un même geste déplace l'armée d'autant plus, pour qu'elle suive toujours le doigt à l'écran. Jamais moins sensible que le réglage de base. */
  if (!G.sim) { camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); const a = _kv.set(G.x, G.y, -G.d).project(camera).x, b = _kv.set(G.x + 1, G.y, -G.d).project(camera).x, px = (b - a) / 2 * (renderer.domElement.clientWidth || VW); if (px > 1) { const k = Math.max(HW * 2.6 / VW, 1 / px); G.kx = G.kx ? G.kx + (k - G.kx) * Math.min(1, dt * 6) : k; } }
}
function updateLabels() {
  const fog = fogOn(), zoomOut = (G.kx || 0) / (HW * 2.6 / VW), next = G.gates.filter(g => !g.done && g.d > G.d - 1).sort((a, b) => a.d - b.d).slice(0, 3 + (zoomOut > 1.1) + (zoomOut > 1.28)); /* caméra reculée : on lit une ou deux rangées de plus, seulement dans ce cas */ for (const g of G.gates) for (const s of g.sides) if (!s.dead) { if ((fog && g.d - G.d > 26) || (G.smokeT > 0 && g.d - G.d > 4) || next.indexOf(g) < 0) s.lab.hide(); else s.lab.place(s.x, 3.7, g.d, next.indexOf(g) >= 3 ? .7 : next.indexOf(g) === 2 ? .8 : 1); }
  const hpb = c => `<i class="hpb"><i style="width:${Math.max(4, Math.round(c.hp / c.max * 20) * 5)}%"></i></i>`; // une barre de vie plutôt qu'un nombre
  for (const c of G.crates) if (c.alive) { c.lab.set(kegLab(c)); c.lab.place(c.x, 2.4, c.d, 1); }
  for (const c of G.cages) if (c.alive) { c.lab.set('<b>+' + c.n + '</b>' + hpb(c)); c.lab.place(c.x, 2.9, c.d, 1); }
  for (const c of G.cbarrels) if (c.alive) { c.lab.set(kegLab(c)); c.lab.place(c.x, 2.4, c.d, 1); }
  for (const p of G.powers) if (p.alive) p.lab.place(p.x, 2.2, p.d, 1);
  for (const g of G.groups) if (g.alive && g.count > 0) g.lab.place(g.x, 1.6 + g.r * .15, g.d, 1); else if (g.alive) g.lab.hide();
  for (const e of G.enemies) if (e.lab && e.alive) { e.lab.set(Math.ceil(e.hp)); e.lab.place(e.x, 1.3 + e.T.sc, e.d, 1); }
  for (const p of G.perks) if (!p.done) p.lab.place(0, 4.4, p.d, 1);
  for (const r of G.rivals) if (!r.dead) { r.lab.place(r.cx, 1.7, r.rd, 1); for (const gt of r.gates) if (!gt.done && gt.pop > .7) gt.lab.place(r.rx, 3.2, gt.d, .8); else gt.lab.hide(); }
  const E = G.end;
  if (E) {
    if (E.steps) for (const s of E.steps) { if (G.mode === 'bonus' || G.mode === 'end' || E.d - G.d < 30) { if (E.kind === 'tower') s.lab.place(3.4, s.h, E.d + 2, .9); else s.lab.place(0, s.h + .3, s.d + .2, 1); } else s.lab.hide(); }
    if (E.lab) { if (E.d - G.d < 60 && E.hp > 0) E.lab.place(0, 7.2, E.castleD, 1.2); else E.lab.hide(); }
  }
  if (G.cnt) { if (G.N > 0 && G.mode !== 'battle') G.cnt.place(G.x + (G.ox || 0), G.y + 2.1, G.d + (G.front && G.front[0] ? G.front[0].tz : G.Rs) + 1.1, .9); /* au-dessus et devant le premier rang : l'armée reste entièrement visible */ else G.cnt.hide(); }
}
const hudCache = {};
function setText(id, t) { if (hudCache[id] !== t) { hudCache[id] = t; $(id).textContent = t; } }
function updateHUD() {
  if (G.mode === 'menu' || !G.plan || G.sim) return;
  setText('lvl', G.run === 'endless' ? '♾ ' + Math.floor(G.d) + ' m' : G.run === 'challenge' ? '📅' : G.run === 'mp' ? '👑' : G.run === 'duel' ? '🤺' : G.run === 'army' ? '⚔ ' + G.L : G.run === 'master' ? (Master.opt.cg ? (Master.opt.cg === 'pure' ? '📚 Culture G' : '🧮 Mixte') : '🧠 ' + (Master.opt.daily ? 'Puzzle du jour' : Master.opt.labo ? 'Labo' : 'M' + G.L)) : '🏁 ' + G.L); setText('coins', String(SAVE.coins + G.runCoins));
  const p = G.run === 'endless' ? (G.d % 450) / 450 : clamp(G.d / G.endD, 0, 1); if (Math.abs((hudCache.prog || 0) - p) > .004) { hudCache.prog = p; $('prog').firstElementChild.style.width = (p * 100).toFixed(1) + '%'; }
  const sk = $('skill'), on = heroOn() && G.run !== 'master';
  sk.classList.toggle('hide', !on);
  if (on) { const pc = Math.floor(G.hero.charge * 100); if (pc >= 100) Tips.on('skill'); if (hudCache.sk !== pc) { hudCache.sk = pc; sk.style.setProperty('--p', pc + '%'); sk.classList.toggle('ready', pc >= 100); if (sk.dataset.h !== SAVE.hero) { sk.dataset.h = SAVE.hero; sk.innerHTML = icx(CONFIG.heroes[SAVE.hero].icon) || ic('helmet'); } } } // icône du héros, posée une seule fois
  const pw = Object.keys(G.pw).filter(k => G.pw[k] > 0).map(k => POWERS[k].icon + ' ' + Math.ceil(G.pw[k])).join('|') + (G.hero.rage > 0 ? '|🔥 ' + Math.ceil(G.hero.rage) : '');
  if (hudCache.pw !== pw) { hudCache.pw = pw; $('powers').innerHTML = pw ? pw.split('|').filter(Boolean).map(s => '<span>' + icx(s) + '</span>').join('') : ''; }
}

/* ================= Écrans ================= */
const SCREENS = ['menu', 'panel', 'perk', 'pause', 'end'];
function hideScreens() { for (const s of SCREENS) $(s).classList.add('hide'); }
function showScreen(id) { hideScreens(); $(id).classList.remove('hide'); }
const TOUCH = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
function goMenu() {
  if (G.run === 'level' && G.mode === 'end' && G.result && !G.result.win) AN.ev('quit_after_fail');
  buildLevel(SAVE.level, 'level'); G.mode = 'menu'; checkUnlocks(); Missions.ensure();
  $('hud').classList.add('hide'); $('bossbar').classList.add('hide'); $('mpBoard').classList.add('hide'); $('army').classList.add('hide'); $('quiz').classList.add('hide'); renderMenu(); showScreen('menu');
}
function renderMenu() {
  const th = G.plan.theme;
  $('mLvl').textContent = 'Niveau ' + SAVE.level + ' · ' + th.name + (G.plan.bossType ? ' · Boss' : '');
  $('mCoins').textContent = SAVE.coins; $('mKeys').textContent = '🗝 ' + SAVE.keys + '/3'; $('mKeys').classList.toggle('hide', !unlocked('chests'));
  $('mHint').textContent = TOUCH ? 'Glisse le doigt pour choisir tes portes' : 'Souris, flèches ou A/D pour diriger · Espace : compétence · Échap : pause';
  const hub = $('hub'); hub.innerHTML = '';
  for (const f in FEATURES) {
    if (!unlocked(f)) continue;
    const b = document.createElement('button'); b.className = 'hb'; const bd = badgeFor(f);
    b.innerHTML = FEATURES[f].icon + '<small>' + FEATURES[f].name + '</small>' + (bd !== '' ? '<span class="badge">' + bd + '</span>' : '');
    b.onclick = () => { SFX.init(); SFX.click(); SAVE.seen[f] = true; Store.save(SAVE); openPanel(f); };
    hub.appendChild(b);
  }
}
function startLevel(L, run) {
  SFX.init(); buildLevel(L, run || 'level');
  G.mode = 'run'; hideScreens(); $('hud').classList.remove('hide'); $('bossbar').classList.add('hide');
  refreshWeaponHud(); updatePerkTags(); G.dragged = false; $('weapon').classList.toggle('hide', G.run === 'master');
  $('hand').classList.toggle('hide', !(G.run === 'level' && L === 1));
  AN.ev('level_start', { L, run: G.run });
}
function openPanel(f, sub) {
  const body = $('pBody'); body.innerHTML = ''; $('pTitle').innerHTML = FEATURES[f] ? ic(FEATURES[f].ic || 'star') + ' ' + FEATURES[f].name : '';
  const card = (ic, title, desc, right, cls, onclick) => { const c = document.createElement('button'); c.className = 'card ' + (cls || ''); c.innerHTML = `<span class="ic">${ic}</span><span><b>${title}</b><small>${desc}</small></span><span class="lv">${right || ''}</span>`; if (onclick) c.onclick = onclick; return c; };
  const cards = () => { const d = document.createElement('div'); d.className = 'cards'; body.appendChild(d); return d; };
  const coinsTag = () => { const t = document.createElement('div'); t.className = 'coinTag'; t.textContent = SAVE.coins; body.appendChild(t); };
  const re = () => openPanel(f, sub);
  if (f === 'shop') {
    coinsTag(); const tabs = document.createElement('div'); tabs.className = 'tabs'; body.appendChild(tabs); sub = sub || 'up';
    for (const [id, n] of [['up', 'Améliorations'], ['arm', 'Armurerie'], ['prem', 'Premium']]) { const t = document.createElement('button'); t.className = 'tab' + (sub === id ? ' on' : ''); t.textContent = n; t.onclick = () => openPanel('shop', id); tabs.appendChild(t); }
    const box = cards();
    if (sub === 'up') for (const k in CONFIG.upgrades) { const u = CONFIG.upgrades[k], c = upCost(k), ok = SAVE.coins >= c; box.appendChild(card(ic(u.ic), u.name, u.desc, `Niv. ${SAVE.up[k]}<span class="pr">● ${c}</span>`, ok ? '' : 'no', () => { if (SAVE.coins < c) { SFX.bad(); return; } SAVE.coins -= c; SAVE.up[k]++; Store.save(SAVE); SFX.pick(); if (k === 'start') { G.N = CONFIG.startTroops + SAVE.up.start * 5; syncCrowd(true); } re(); })); }
    if (sub === 'arm') for (const w in CONFIG.weapons) {
      const W_ = CONFIG.weapons[w], lv = SAVE.weapons[w] || 0, eq = SAVE.equip === w, cost = weaponCost(w);
      if (SAVE.level < W_.unlock) { box.appendChild(card(W_.icon, W_.name, 'Disponible au niveau ' + W_.unlock, '🔒', 'no')); continue; }
      if (!lv) { box.appendChild(card(W_.icon, W_.name, W_.desc, `Débloquer<span class="pr">● ${cost}</span>`, SAVE.coins >= cost ? '' : 'no', () => { if (SAVE.coins < cost) { SFX.bad(); return; } SAVE.coins -= cost; SAVE.weapons[w] = 1; SAVE.equip = w; Store.save(SAVE); SFX.pick(); re(); })); continue; }
      const c = card(W_.icon, W_.name + (eq ? ' ✓' : ''), W_.desc + ' · Évolution : ' + CONFIG.evos[w].name + ' (carte ' + PERKS.find(p => p.id === CONFIG.evos[w].perk).name + ')', lv >= 10 ? 'Niv. max' : `Niv. ${lv}<span class="pr">● ${cost}</span>`, eq ? 'done' : '');
      c.onclick = () => { if (!eq) { SAVE.equip = w; Store.save(SAVE); SFX.click(); re(); return; } if (lv >= 10 || SAVE.coins < cost) { SFX.bad(); return; } SAVE.coins -= cost; SAVE.weapons[w]++; Store.save(SAVE); SFX.pick(); re(); };
      box.appendChild(c);
    }
    if (sub === 'arm') { const h = document.createElement('div'); h.className = 'hint'; h.textContent = 'Touche une arme pour l\u2019équiper, touche l\u2019arme équipée pour l\u2019améliorer (+10 % de dégâts par niveau).'; body.appendChild(h); }
    if (sub === 'prem') {
      box.appendChild(card('🚫', 'Supprimer les pubs imposées', SAVE.noAds ? 'Déjà acheté' : 'Les vidéos bonus restent au choix', SAVE.noAds ? '✓' : '2,99 €', SAVE.noAds ? 'done' : '', () => { if (SAVE.noAds) return; Platform.purchase('noads', ok => { if (ok) { SAVE.noAds = true; Store.save(SAVE); toast('Pubs imposées supprimées'); re(); } }); }));
      box.appendChild(card('🎁', 'Pack de départ', '1 500 pièces, 3 clés et un skin rare', '1,99 €', '', () => Platform.purchase('starter', ok => { if (ok) { SAVE.coins += 1500; SAVE.keys += 3; toast(grantSkin(1)); Store.save(SAVE); re(); } })));
      box.appendChild(card('🎨', 'Pack de skins', '3 skins au hasard, dont un rare', '0,99 €', '', () => Platform.purchase('skins', ok => { if (ok) { toast([grantSkin(0), grantSkin(0), grantSkin(1)].join(', ')); re(); } })));
      const h = document.createElement('div'); h.className = 'hint'; h.textContent = 'Achats simulés pour l\u2019instant : aucun paiement réel.'; body.appendChild(h);
    }
  } else if (f === 'heroes') {
    coinsTag(); const box = cards();
    for (const h in CONFIG.heroes) {
      const H_ = CONFIG.heroes[h], lv = SAVE.heroes[h] || 0, sel = SAVE.hero === h, cost = heroCost(h);
      if (!lv) { box.appendChild(card(H_.icon, H_.name, H_.skill + ' · Rejoint la troupe au niveau ' + H_.unlock, '🔒', 'no')); continue; }
      const c = card(H_.icon, H_.name + (sel ? ' ✓' : ''), `<span>${H_.skill}</span> · ${ic('bolt')} +${(lv - 1) * 20} % · ${ic('sword')} +${lv * 3} %`, lv >= 10 ? 'Niv. max' : `Niv. ${lv}<span class="pr">● ${cost}</span>`, sel ? 'done' : '');
      c.onclick = () => { if (!sel) { SAVE.hero = h; Store.save(SAVE); buildHeroMesh(); SFX.click(); re(); return; } if (lv >= 10 || SAVE.coins < cost) { SFX.bad(); return; } SAVE.coins -= cost; SAVE.heroes[h]++; Store.save(SAVE); SFX.pick(); re(); };
      box.appendChild(c);
    }
    const h = document.createElement('div'); h.className = 'hint'; h.textContent = 'Se charge en éliminant des ennemis.'; body.appendChild(h);
  } else if (f === 'quests') {
    const s = Daily.state(), cal = document.createElement('div'); cal.className = 'cal';
    DAILY.forEach((r, i) => { const d = document.createElement('div'); d.className = i < s.idx || (!s.can && i === s.idx) ? 'ok' : (s.can && i === s.idx ? 'now' : ''); d.innerHTML = 'J' + (i + 1) + '<span>' + rewardIcon(r) + '</span>' + rewardTxt(r); cal.appendChild(d); });
    body.appendChild(cal);
    if (s.can) { const b = document.createElement('button'); b.className = 'btn g s'; b.textContent = 'Récupérer le jour ' + (s.idx + 1); b.onclick = () => { Daily.claim(); re(); }; body.appendChild(b); }
    else { const t = document.createElement('div'); t.className = 'hint'; t.textContent = 'Reviens demain pour le jour ' + (s.idx + 2 > 7 ? 1 : s.idx + 2) + '. Un jour manqué fait reculer d\u2019un jour seulement.'; body.appendChild(t); }
    Missions.ensure(); const box = cards();
    for (const m of SAVE.missions.list) { const P = MISSION_POOL.find(p => p.id === m.id), done = m.prog >= m.goal; box.appendChild(card(m.claimed ? '✅' : done ? '🎁' : '📌', P.t(m.goal), m.claimed ? 'Récupérée' : `${m.prog}/${m.goal} · ${60 + SAVE.level * 5} pièces + 15 XP`, done && !m.claimed ? 'Récupérer' : '', m.claimed ? 'done' : done ? 'gold' : '', () => { Missions.claim(m); re(); })); }
    if (unlocked('road')) {
      const ci = challengeInfo(), done = SAVE.challenge.date === today();
      box.appendChild(card('🎯', ci.mod.name, done ? 'Réussi aujourd\u2019hui, reviens demain' : `+150 ${ic('coin')} · +1 ${ic('key')} · +25 XP`, done ? '✓' : 'Jouer', done ? 'done' : 'gold', () => { if (!done) startLevel(ci.L, 'challenge'); }));
    }
  } else if (f === 'chests') {
    const room = G.chestRoom;
    if (!room) {
      const t = document.createElement('div'); t.className = 'sub'; t.textContent = 'Clés : ' + SAVE.keys + '/3. 3 clés ouvrent la salle : choisis 3 coffres parmi 9.'; body.appendChild(t);
      const b = document.createElement('button'); b.className = 'btn o'; b.textContent = 'Ouvrir la salle'; b.disabled = SAVE.keys < 3; b.onclick = () => { G.chestRoom = Chests.open(); re(); }; body.appendChild(b);
    } else {
      const t = document.createElement('div'); t.className = 'sub'; t.textContent = room.picks < 3 ? 'Choisis encore ' + (3 - room.picks) + ' coffre' + (room.picks < 2 ? 's' : '') : 'Voilà ce que contenaient les autres'; body.appendChild(t);
      const grid = document.createElement('div'); grid.className = 'grid9'; body.appendChild(grid);
      room.list.forEach(r => { const b = document.createElement('button'); b.className = 'chest' + (r.open || room.picks >= 3 ? ' open' : ''); b.textContent = r.open ? r.msg : room.picks >= 3 ? (r.c ? r.c + ' 🪙' : r.k ? '🗝' : '🎨') : '🎁'; if (r.open) b.style.background = '#c8f5d0';
        b.onclick = () => { if (r.open || room.picks >= 3) return; r.open = true; room.picks++; r.msg = Chests.take(r); SFX.pick(); re(); }; grid.appendChild(b); });
      if (room.picks >= 3) { const b = document.createElement('button'); b.className = 'btn s'; b.textContent = 'Terminer'; b.onclick = () => { G.chestRoom = null; re(); }; body.appendChild(b); }
    }
  } else if (f === 'road') {
    const left = Road.season(), r = Road.reached(), t = document.createElement('div'); t.className = 'sub';
    t.textContent = `XP : ${SAVE.road.xp} · palier ${r}/30 · fin de saison dans ${left} j`; body.appendChild(t);
    const road = document.createElement('div'); road.className = 'road'; body.appendChild(road);
    Road.tiers.forEach((x, i) => { const d = document.createElement('div'), got = SAVE.road.claimed.includes(i), can = i < r && !got; d.className = got ? 'ok' : can ? 'can' : ''; d.innerHTML = `<b>${i + 1}</b><span>${rewardIcon(x)} ${x.s !== undefined ? ['Skin', 'Skin rare', 'Skin légendaire'][x.s] : rewardTxt(x)}</span><span style="margin-left:auto">${got ? '✓' : can ? 'Récupérer' : (i + 1) * Road.cost + ' XP'}</span>`; if (can) d.onclick = () => { Road.claim(i); re(); }; d.style.pointerEvents = 'auto'; road.appendChild(d); });
  } else if (f === 'album') {
    const n = SKINS.filter(s => SAVE.skins.owned[s.id]).length, t = document.createElement('div'); t.className = 'sub'; t.textContent = n + '/' + SKINS.length + ' skins · aucun effet sur la puissance'; body.appendChild(t);
    for (const [typ, name] of [['color', 'Couleurs'], ['helm', 'Couvre-chefs'], ['trail', 'Traînées de flèches']]) {
      const h = document.createElement('div'); h.className = 'sub'; h.textContent = name; body.appendChild(h);
      const grid = document.createElement('div'); grid.className = 'album'; body.appendChild(grid);
      for (const s of SKINS.filter(s => s.t === typ)) {
        const own = SAVE.skins.owned[s.id], cur = SAVE.skins[typ] === s.id, b = document.createElement('button'); b.className = (cur ? 'cur' : '') + (own ? '' : ' lock');
        const sw = s.t === 'color' ? '#' + s.c.toString(16).padStart(6, '0') : s.c ? '#' + s.c.toString(16).padStart(6, '0') : s.id === 'arcenciel' ? 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)' : '#ddd';
        b.innerHTML = `<i style="background:${sw}"></i>${s.name}${s.rare ? ' ' + '★'.repeat(s.rare) : ''}`; b.onclick = () => { if (own) { equipSkin(s); re(); } }; grid.appendChild(b);
      }
    }
  } else if (f === 'endless') {
    body.appendChild(brief(`Record ${fmtN(SAVE.endless.best)}`, [['infinity', 'Une course sans fin, de plus en plus rapide'], ['skull', 'Un mini-boss tous les 300 m'], ['flame', 'Ton armée s’use : regagne des soldats']]));
    const b = document.createElement('button'); b.className = 'btn g'; b.textContent = 'Lancer la course'; b.onclick = () => startLevel(Math.max(4, SAVE.level), 'endless'); body.appendChild(b);
    const top = SAVE.endless.top || []; if (top.length) { const l = document.createElement('div'); l.className = 'stats'; l.style.fontSize = '14px'; l.innerHTML = '<b>Classement local</b><br>' + top.map((x, i) => `${i + 1}. ${x.s} pts · ${x.m} m · ${x.d.split('-').reverse().join('/')}`).join('<br>'); body.appendChild(l); }
  } else if (f === 'master') { masterPanel(body, card, cards);
  } else if (f === 'labo') { laboPanel(body);
  } else if (f === 'duel') {
    body.appendChild(brief(`${MP.league()[1]} · ${SAVE.mp.tr} ${ic('trophy')}`, [['duel', 'Un rival fait le même parcours'], ['flag', 'À l’arrivée, vos armées s’affrontent'], ['swap', `${clsIc('sh')} › ${clsIc('sw')} › ${clsIc('ar')} › ${clsIc('sh')}`]]));
    NET.cards('duel').forEach(c => body.appendChild(c));
  } else if (f === 'mp') {
    const L = MP.league(); body.appendChild(brief(`${L[1]} · ${SAVE.mp.tr} ${ic('trophy')}`, [['crown', '4 armées sur le même parcours'], ['skull', 'Au portique rouge, le dernier sort'], ['mystery', 'Ramasse des objets et gêne tes rivaux']]));
    NET.cards('mp').forEach(c => body.appendChild(c));
  } else if (f === 'barracks') {
    const a = Barracks.amount(); body.appendChild(brief(`${ic('coin')} ${a}`, [['castle', `${Barracks.rate()} pièces par heure, même hors jeu`]]));
    const b = document.createElement('button'); b.className = 'btn g'; b.textContent = 'Récupérer'; b.disabled = a <= 0; b.onclick = () => { Barracks.claim(); re(); }; body.appendChild(b);
  }
  showScreen('panel');
}
function showEnd() {
  if (!G.result || G.mode !== 'end') return;
  const r = G.result, win = r.win, end = G.run === 'endless', mp = r.mp, ms = r.master, du = r.duel;
  $('eTitle').textContent = mp ? ['1er !', '2e', '3e', '4e'][mp.rank - 1] : end ? 'Fin de course' : win ? 'Victoire !' : 'Défaite';
  $('eNear').textContent = r.near || r.extra || '';
  const mult = win && G.bonus ? fmt(G.bonus.mult) : null;
  const chip = (i, v) => `<span class="echip">${ic(i)}${v}</span>`, row = a => '<div class="erow">' + a.join('') + '</div>'; // fin de partie : des chiffres, pas de phrases
  $('eStats').innerHTML = row([end ? chip('flag', fmtN(G.score)) + chip('crown', fmtN(SAVE.endless.best)) : win && G.bonus ? chip('coin', '×' + mult) : '', chip('skull', G.kills), chip('coin', '+' + r.coins), r.key ? chip('key', '') : '']);
  if (mp) $('eStats').innerHTML = (mp.sum ? mp.sum : '') + '<div class="rank">' + mp.rows.map((x, i) => `<div class="${x.me ? 'me' : ''}">${i + 1}. ${x.me ? 'Toi' : x.name} <b>${x.txt || fmtN(x.N)}</b>${x.army && armyN(x.army) > 0 ? '<span class="mini">' + armyChips(x.army) + '</span>' : ''}</div>`).join('') + '</div>' + row([chip('trophy', (mp.delta > 0 ? '+' : '') + mp.delta), chip('coin', '+' + r.coins)]);
  if (du) { $('eTitle').textContent = win ? 'Victoire !' : 'Défaite'; $('eNear').textContent = ''; $('eStats').innerHTML = (du.sum || '') + row([chip('trophy', win ? '+25' : '−10'), chip('coin', '+' + r.coins)]); }
  if (ms) { $('eTitle').textContent = 'Note ' + ms.grade; $('eNear').textContent = ms.rec && r.win ? 'Record !' : ''; $('eStats').innerHTML = ms.quiz ? row([chip('check', ms.quiz[0] + ' / ' + ms.quiz[1]), r.coins ? chip('coin', '+' + r.coins) : '']) : row([chip('target', Math.round(ms.pct * 100) + ' %'), chip('star', '×' + Master.maxStreak), r.coins ? chip('coin', '+' + r.coins) : '']); }
  $('eGoal').textContent = '';
  const nv = win && G.run === 'level' ? noveltyFor(SAVE.level) : ''; $('eNext').textContent = nv || '';
  $('bNext').textContent = du ? 'Rejouer' : ms ? (win && !Master.opt.labo && !Master.opt.daily ? 'Niveau suivant' : 'Rejouer') : end || mp ? 'Rejouer' : win ? (G.run === 'level' ? 'Niveau suivant' : 'Menu') : 'Réessayer';
  const ad = Platform.rewardedAvailable();
  $('bRevive').classList.toggle('hide', !(ad && !win && !G.revived && !mp && !ms && !du));
  $('bTriple').classList.toggle('hide', !(ad && (win || end) && !r.tripled && r.coins > 0));
  $('bKey').classList.toggle('hide', !(ad && win && !ms && !du && !mp && unlocked('chests') && !r.keyAd));
  $('hud').classList.add('hide'); showScreen('end'); decorateEnd(r);
}
function pauseGame() { if (G.mode !== 'run' && G.mode !== 'bonus') return; G.prevMode = G.mode; G.mode = 'pause'; showScreen('pause'); AN.flush(); }
function resumeGame() { if (G.mode !== 'pause') return; G.mode = G.prevMode || 'run'; hideScreens(); }
function setMuteIcon() { $('mute').textContent = SAVE.muted ? '🔇' : '🔊'; }

$('bPlay').onclick = () => { SFX.init(); SFX.click(); startLevel(SAVE.level); };
$('pClose').onclick = () => { SFX.click(); G.chestRoom = null; goMenu(); };
$('bResume').onclick = () => { SFX.click(); resumeGame(); };
$('bRestart').onclick = () => { SFX.click(); startLevel(G.run === 'level' ? G.L : G.L, G.run); };
$('bQuit').onclick = () => { SFX.click(); goMenu(); };
$('btnPause').onclick = () => { SFX.click(); pauseGame(); };
$('skill').onclick = e => { e.stopPropagation(); useSkill(); };
$('bReroll').onclick = () => Platform.showRewarded(() => { dealPerks(); $('bReroll').classList.add('hide'); });
$('bNext').onclick = () => {
  SFX.click(); const r = G.result;
  if (r && r.camp) return Platform.showMidgame(() => playCampaign(r.win ? SAVE.level : r.camp));
  if (G.run === 'army') return playCampaign(r && r.win ? SAVE.level : G.L);
  if (G.run === 'master') return startMaster(r && r.win && !Master.opt.labo && !Master.opt.daily && !Master.opt.cg ? { L: G.L + 1 } : Master.opt);
  if (G.run === 'endless' || G.run === 'mp' || G.run === 'duel') return startLevel(G.run === 'endless' ? G.L : MP.lvl(), G.run);
  if (r && r.win && G.run === 'level') return Platform.showMidgame(() => playCampaign(SAVE.level));
  if (r && r.win) return goMenu();
  startLevel(G.L, G.run);
};
$('bRevive').onclick = () => Platform.showRewarded(() => revive());
$('bTriple').onclick = () => Platform.showRewarded(() => { const r = G.result; SAVE.coins += r.coins * 2; r.coins *= 3; r.tripled = true; Store.save(SAVE); showEnd(); });
$('bKey').onclick = () => Platform.showRewarded(() => { SAVE.keys++; G.result.keyAd = true; G.result.key = true; Store.save(SAVE); showEnd(); });
$('bEndMenu').onclick = () => { SFX.click(); goMenu(); };
$('mute').onclick = () => { SFX.init(); SAVE.muted = !SAVE.muted; Store.save(SAVE); SFX.setMuted(SAVE.muted); setMuteIcon(); };

/* ================= Contrôles ================= */
let drag = null;
wrap.addEventListener('pointerdown', e => {
  if (G.mode === 'battle') { G.tapFast = 1; return; }
  if (e.target.closest('button') || e.target.closest('#debug')) return;
  SFX.init(); drag = { x: e.clientX, id: e.pointerId };
  if (G.mode === 'run' && !G.dragged) { G.dragged = true; $('hand').classList.add('hide'); }
});
window.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return;
  if (G.bossHold && G.mode === 'run') { if (!drag.boss) { drag.boss = true; drag.y = e.clientY; drag.bt = G.btd || 0; } G.btd = drag.bt + (drag.y - e.clientY) / VW * HW * 2.6; } else drag.boss = false;
  /* déplacement relatif, pas à pas : l'armée suit le mouvement du doigt d'où qu'il parte. Tout ce qui déplace l'armée par ailleurs (commandes inversées, rouleaux, bords de route) s'ajoute sans jamais la faire sauter vers le doigt. */
  G.tx = clamp(G.tx + (e.clientX - drag.x) * (G.kx || HW * 2.6 / VW), -G.half + .8, G.half - .8); drag.x = e.clientX; });
const endDrag = () => { drag = null; };
window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a' || k === 'q') { keys.l = true; e.preventDefault(); if (!G.dragged) { G.dragged = true; $('hand').classList.add('hide'); } }
  else if (k === 'arrowright' || k === 'd' && !e.shiftKey) { keys.r = true; e.preventDefault(); }
  else if (k === 'arrowup') { keys.u = true; e.preventDefault(); } else if (k === 'arrowdown') { keys.dn = true; e.preventDefault(); }
  else if (k === ' ' || k === 'e') { if (G.mode === 'run') { e.preventDefault(); useSkill(); } else if (G.mode === 'menu' && !$('menu').classList.contains('hide')) { e.preventDefault(); $('bPlay').click(); } }
  else if (k === 'escape' || k === 'p') { if (G.mode === 'pause') resumeGame(); else pauseGame(); }
  else if (k === 'd' && e.shiftKey || k === 'f9') toggleDebug();
});
window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a' || k === 'q') keys.l = false; else if (k === 'arrowright' || k === 'd') keys.r = false; else if (k === 'arrowup') keys.u = false; else if (k === 'arrowdown') keys.dn = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.l = keys.r = false; pauseGame(true); AN.flush(); } });
window.addEventListener('blur', () => { keys.l = keys.r = false; });
let titleTaps = 0; $('title').addEventListener('click', () => { if (++titleTaps >= 5) { titleTaps = 0; toggleDebug(); } });

/* ================= Panneau de debug (Maj+D, F9 ou 5 taps sur le titre) ================= */
function toggleDebug() { const el = $('debug'); if (!el.classList.contains('hide')) { el.classList.add('hide'); return; } renderDebug(); el.classList.remove('hide'); }
function renderDebug(extra) {
  const a = SAVE.an, days = Object.keys(a.days).length || 1, el = $('debug');
  const fps = Math.round(1 / Math.max(.001, G.dtAvg || .016));
  el.innerHTML = `<b>Debug Troupe Rush</b> · plateforme ${PLATFORM} · pubs test ${TEST_ADS} · ${fps} fps<pre>Sessions : ${a.sessions} (${(a.sessions / days).toFixed(1)} par jour actif, ${days} jours)
Durée moyenne de session : ${Math.round(a.time / Math.max(1, a.sessions))} s
Niveaux : ${a.started} lancés, ${a.done} réussis, ${a.failed} ratés
Vidéos récompensées : ${a.rewarded} · imposées : ${a.midgame}
Fonctions débloquées : ${Object.entries(a.unlocks).map(([f, l]) => f + '@' + l).join(', ') || 'aucune'}
Sauvegarde : niveau ${SAVE.level}, ${SAVE.coins} pièces, ${SAVE.keys} clés
Derniers événements :
${a.log.slice(-8).map(l => new Date(l.t).toLocaleTimeString() + ' ' + l.e + ' ' + JSON.stringify(Object.assign({}, l, { t: undefined, e: undefined }))).join('\n')}</pre>${extra || ''}`;
  const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; el.appendChild(b); };
  btn('+1000 pièces', () => { SAVE.coins += 1000; Store.save(SAVE); renderDebug(); });
  btn('+3 clés', () => { SAVE.keys += 3; Store.save(SAVE); renderDebug(); });
  btn('Niveau +1', () => { SAVE.level++; Store.save(SAVE); renderDebug(); });
  btn('Niveau 20', () => { SAVE.level = 20; checkUnlocks(); Store.save(SAVE); renderDebug(); });
  btn('Lancer le simulateur', () => { el.querySelector('pre').textContent = 'Simulation en cours…'; setTimeout(() => { const rep = Sim.run(); renderDebug('<pre>' + rep.text + '</pre>'); }, 50); });
  btn('Effacer la sauvegarde', () => { if (!btn.c) { btn.c = 1; toast('Appuie encore pour confirmer'); return; } SAVE = Store.defaults(); Store.save(SAVE); location.reload(); });
  btn('Fermer', () => { el.classList.add('hide'); goMenu(); });
}

/* ================= Boucle principale ================= */
let lastT = performance.now();
function frame(t) { requestAnimationFrame(frame); let dt = Math.min(.05, Math.max(0, (t - lastT) / 1000)); lastT = t; G.dtAvg = lerp(G.dtAvg || dt, dt, .05); stepFrame(dt); }
function stepFrame(dt) {
  if (G.slowT > 0) { G.slowT -= dt; dt *= .25; }
  if (G.mode === 'run' || G.mode === 'bonus') updateRun(dt);
  else if (G.mode === 'battle') { G.time += dt; Duel.updateBattle(dt); }
  else if (G.mode === 'end') { G.time += dt; updateBullets(dt); updateStrikes(dt); }
  else if (G.mode === 'menu') G.time += dt;
  if (G.mode !== 'pause' && G.mode !== 'perk') updateParticles(dt);
  renderEntities(G.mode === 'pause' || G.mode === 'perk' ? 0 : dt); updateEnv(); updateCamera(dt); updateLabels(); updateHUD();
  renderer.render(scene, camera);
}
