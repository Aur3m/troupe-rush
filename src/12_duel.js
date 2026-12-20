/* ================= Didacticiels progressifs : une astuce courte la première fois qu'un élément apparaît ================= */
const TIPS = {
  charge: '🎯 Tire sur la porte orange : sa valeur monte à chaque balle', stat: 'Les portes vertes améliorent ton arme', lock: '🔒 Il faut assez de soldats pour ouvrir, sinon tu en perds',
  cyclic: 'Cette porte change de valeur : passe au bon moment', crate: 'Tire sur les caisses bleues pour améliorer ton arme', cage: 'Tire sur la cage pour libérer des prisonniers',
  cbarrel: 'Les barils bleus cachent un bonus : tire dessus', power: 'Passe sur les bonus pour les ramasser', group: 'Foule ennemie : il te faut plus de soldats qu\u2019elle',
  wave: 'Les ennemis foncent sur toi : abats-les avant le contact', perk: 'Passe le portique doré pour choisir un bonus', boss: 'Vise le point jaune du boss (dégâts ×2) et esquive les zones rouges',
  rival: 'Une foule rivale grossit à côté : tu l\u2019affronteras plus loin', bridge: 'Le pont s\u2019effondre : reste sur la voie claire', conv: 'Le tapis te pousse : compense en glissant',
  wall: 'Passe par l\u2019ouverture : ta troupe se resserre', slider: 'L\u2019ouverture se déplace : suis-la', saw: 'Évite les pièges : les soldats touchés tombent', bar: 'Évite la barre qui tourne',
  roller: 'Évite le rouleau', hammer: 'Passe quand le marteau est loin', pit: 'Écarte-toi du trou', barrel: 'Tire sur le baril rouge : il explose sur les ennemis',
  e_bomber: 'Le Bombardier explose au contact : abats-le de loin', e_shield: 'Le Bouclier encaisse de face : les balles perçantes le traversent', e_shooter: 'Le Tireur tire de loin : esquive ses boules',
  e_flyer: 'Le Volant passe au-dessus des obstacles', e_flag: 'Abats le Porte-drapeau en premier : il renforce ses voisins', e_mini: 'Mini-boss : concentre ton tir',
  atk: '⚔ Porte d\u2019attaque : le rival juste devant toi perd des soldats', gate3: 'Trois portes : compare-les toutes avant de choisir', wide: 'La route s\u2019élargit : 4 ou 5 portes, glisse loin sur les côtés', elim: 'Au portique rouge, le dernier du classement est éliminé', steal: '🧲 Porte de vol : tu prends des soldats au rival juste devant', buy: 'Échange : des soldats contre des unités fortes. 🛡 Boucliers bat 🏹, 🏹 Tirailleurs bat 🗡, 🗡 Assaillants bat 🛡. Jauge en haut à droite',
  wear: '☠ En mode infini, ta troupe s\u2019use : regagne des soldats sans arrêt',
  skill: 'Compétence du héros prête : bouton en bas à droite ou Espace', mgrid: 'Tu changes d\u2019une voie au plus par rangée. Vise une porte : ce qui grise juste après ne sera plus atteignable', mfog: 'Brouillard : tu ne vois que 3 rangées devant toi', mwall: 'Mur « au moins N » : arrive avec moins de N soldats et tu en perds la moitié', mquiz: 'Question : chaque porte est une réponse. Bonne ×2, mauvaise ÷2', mstreak: 'Série parfaite : la course accélère et rapporte plus de pièces',
};
const Tips = {
  t: 0, q: [], busy: 0, pend: [],
  on(id) {
    if (G.sim || !TIPS[id]) return; SAVE.tips = SAVE.tips || {}; if (SAVE.tips[id]) return;
    if (G.mode !== 'run') { if (!this.pend.includes(id)) this.pend.push(id); return; } // décor du menu ou niveau en construction : on attend que la partie démarre
    SAVE.tips[id] = 1; Store.save(SAVE); this.q.push(TIPS[id]); if (!this.busy) this.next();
  },
  flush() { const p = this.pend; this.pend = []; for (const id of p) this.on(id); },
  next() { // file d'attente : une astuce à la fois, durée selon la longueur
    const el = $('tip'), s = this.q.shift(); clearTimeout(this.t);
    if (!s || G.mode === 'menu' || G.mode === 'end') { this.q = []; this.busy = 0; el.classList.add('hide'); return; }
    this.busy = 1; el.textContent = '💡 ' + s; el.classList.remove('hide'); this.t = setTimeout(() => this.next(), Math.min(6000, 2200 + 40 * s.length));
  },
  item(it) {
    if (it.t === 'gate' && it.sides.length > 2) this.on(it.sides.length > 3 ? 'wide' : 'gate3');
    if (it.t === 'gate') { for (const s of it.sides) { const o = s.o; this.on(o.charge ? 'charge' : o.op === 'stat' ? 'stat' : o.op === 'lock' ? 'lock' : o.op === 'atk' ? 'atk' : o.op === 'steal' ? 'steal' : o.op === 'buy' ? 'buy' : it.kind === 'cyclic' ? 'cyclic' : ''); } return; }
    if (it.t === 'wave') { for (const e of it.enemies) if (e.type !== 'basic') this.on('e_' + e.type); this.on('wave'); return; }
    if (it.t === 'mrow') { const r = Master.rows[it.i] || {}; if (it.i === 0) this.on(Master.mechs.free ? 'mquiz' : 'mgrid'); if (it.i === 1 && Master.mechs.fog) this.on('mfog'); if (r.t === 'wall') this.on('mwall'); if (r.t === 'quiz' && !r.ops) this.on('mquiz'); return; }
    this.on(it.t);
  },
};

/* ================= Duel : un rival fait le même parcours, puis combat final ================= */
const Duel = {
  bt: null, arrows: [],
  init() {
    const lg = LEAGUES.indexOf(MP.league());
    this.bot = { name: MP_NAMES[Math.floor(Math.random() * MP_NAMES.length)], p: clamp(.52 + lg * .09 + (Math.random() - .5) * .1, .45, .97), N: G.N, alive: true, col: 0xc8372f, army: newArmy(G.N) };
    MP.bots = [this.bot]; MP.pi = 0; MP.out = 0; MP.cps = []; MP.cpo = []; ENV.props.visible = false; this.units();
    MP.side = [new THREE.Mesh(bx(7, .1, 300), mat(0x8a7a62))]; MP.side[0].position.set(-10.5, -.04, 0); G.world.add(MP.side[0]);
    MP.labs = [new Label('pill red', this.bot.name)]; if (!G.sim) $('mpBoard').classList.remove('hide');
  },
  units() { this.bt = null; this.arrows = []; if (!G.sim) $('army').classList.remove('hide'); },
  me() { return Object.assign({ me: true, name: 'Toi', N: G.N }, G.army); },
  gain(c, b) { // intérêt d'une classe contre l'armée du joueur : seuls les bons bots en tiennent compte
    if (!c || b.p < .7) return .1 + Math.random() * .3;
    const s = Math.max(1, G.N), A = G.army; return 1.2 * (A[CL[c].beats] || 0) / s - .6 * (A[CLS.find(k => CL[k].beats === c)] || 0) / s;
  },
  value(o, N, b) {
    if (o.op === 'conv') { const t = Math.min(o.v, b.army[o.from] || 0); return N + t * (this.gain(o.to, b) - (b.p > .7 ? this.gain(o.from, b) : 0)); }
    return N + o.v * (1 + (o.cls === 'sw' ? 0 : this.gain(o.cls, b) * .5));
  },
  update(dt) { // jauges : ton armée et celle du rival à surveiller
    if (G.sim || !every('army', 250)) return; const r = G.run === 'duel' ? this.bot : G.run === 'army' ? G.foe : MP.racers().find(x => !x.me);
    $('army').innerHTML = '<b>Ton armée</b>' + gauge(G.army) + (r ? '<b>' + r.name + '</b>' + gauge(r.army) : '') + `<small>${clsIc('sh')} bat ${clsIc('sw')} · ${clsIc('sw')} bat ${clsIc('ar')} · ${clsIc('ar')} bat ${clsIc('sh')}</small>`;
  },
  battle(opp) {
    if (G.mode !== 'run') return;
    const A = { ...G.army }, B = { ...opp.army }, s = armyN(B); if (s !== opp.N && s > 0) scaleArmy(B, opp.N); else if (s <= 0) Object.assign(B, newArmy(opp.N));
    const mA = upMod(), lg = LEAGUES.indexOf(MP.league()), bm = 1 + Math.min(.3, lg * .06), mB = G.run === 'army' ? { sw: 1 + Math.min(.3, G.L * .01), ar: 1 + Math.min(.3, G.L * .01), sh: 1 + Math.min(.3, G.L * .01) } : { sw: bm, ar: bm, sh: bm };
    const S = simBattle(A, B, mA, mB), close = S.left < .3 * (S.win ? armyN(A) : armyN(B));
    this.bt = { opp, A, B, S, close, mA, mB, t: 0, prog: 0, dur: G.sim ? 0 : 6.5, last: 0, syncT: 0, fast: SAVE.seenBattle ? 1 : 0, sp: 1 };
    G.mode = 'battle'; G.tapFast = 0; G.clash = null; for (const e of G.enemies) e.alive = false;
    if (G.sim) return this.endBattle();
    SAVE.seenBattle = 1; Store.save(SAVE);
    this.olab = new Label('pill red', opp.name + ' ' + fmtN(opp.N)); $('battle').classList.remove('hide');
    $('mpBoard').innerHTML = `<div class="warn">Combat final</div><div class="me">Toi ${armyChips(A)}</div><div>${opp.name} ${armyChips(B)}</div>`;
    $('army').innerHTML = '<b>Ton armée</b>' + gauge(A) + '<b>' + opp.name + '</b>' + gauge(B);
    floatText('Combat final', G.x, 2.6, G.d + 8, 'big'); SFX.warn();
  },
  frame(p) { // armées à l'instant p (0 → 1) de la chronologie
    const tl = this.bt.S.tl, f = p * (tl.length - 1), i = Math.floor(f), j = Math.min(tl.length - 1, i + 1), w = f - i;
    const mix = (a, b) => ({ sw: a.sw + (b.sw - a.sw) * w, ar: a.ar + (b.ar - a.ar) * w, sh: a.sh + (b.sh - a.sh) * w });
    return [mix(tl[i][0], tl[j][0]), mix(tl[i][1], tl[j][1])];
  },
  updateBattle(dt) {
    const b = this.bt; if (!b || b.done) return;
    const charge = .9, fight = b.dur - charge;
    let sp = b.fast && G.tapFast ? 2 : 1; if (b.close && b.prog > .86 && b.prog < 1) sp *= .4; // léger ralenti, seulement à la fin d'un combat serré
    b.sp += (sp - b.sp) * Math.min(1, dt * 6); b.t += dt * b.sp;
    const p = clamp((b.t - charge) / fight, 0, 1); b.prog = p;
    const [ma, mb] = this.frame(p), nA = armyN(ma), nB = armyN(mb);
    b.syncT -= dt; if (b.syncT <= 0) { b.syncT = .08; G.army = { sw: Math.round(ma.sw), ar: Math.round(ma.ar), sh: Math.round(ma.sh) }; G.N = armyN(G.army); syncCrowd(false); }
    const gap = lerp(16, G.R + 3.2, clamp(b.t / charge, 0, 1)), front = G.d + gap;
    drawArmy('op', mb, front, 0, 1, G.time);
    this.olab.set(b.opp.name + ' ' + fmtN(Math.round(nB))); this.olab.place(0, 3.2, front + 3, 1);
    const share = nA / Math.max(1, nA + nB); $('battleFill').style.width = (share * 100).toFixed(1) + '%';
    if (b.t > charge && p < 1 && b.t - b.last > .12) { // mêlée au contact, volées de flèches en cloche
      b.last = b.t; burst((Math.random() - .5) * 4, .9, G.d + G.R + 1.4, Math.random() < .5 ? 0xffd84a : 0xffffff, 4, 3); if (Math.random() < .25) SFX.die();
      if (ma.ar > .5 && Math.random() < .7) this.arrows.push({ x0: G.x + (Math.random() - .5) * 2, d0: G.d - G.R * .5, x1: (Math.random() - .5) * 5, d1: front + 1 + Math.random() * 3, t: 0 });
      if (mb.ar > .5 && Math.random() < .7) this.arrows.push({ x0: (Math.random() - .5) * 5, d0: front + 3, x1: G.x + (Math.random() - .5) * 2, d1: G.d, t: 0 });
    }
    let ai = 0; this.arrows = this.arrows.filter(a => (a.t += dt * 1.6 * b.sp) < 1);
    for (const a of this.arrows) { if (ai >= 90) break; const x = lerp(a.x0, a.x1, a.t), d = lerp(a.d0, a.d1, a.t), y = 1 + Math.sin(a.t * Math.PI) * 3.2, rx = Math.atan2(-Math.cos(a.t * Math.PI) * 3.2 * Math.PI, (a.d1 - a.d0)); setInstR(arrowIM, ai++, x, y, -d, rx); }
    arrowIM.count = ai; arrowIM.instanceMatrix.needsUpdate = true;
    if (p >= 1 && !b.endFx) { b.endFx = 1; G.shake = .3; flash('#ffffff', .2); burst(0, 1, b.S.win ? front + 1 : G.d, 0xffd84a, 30, 7); SFX.boom(true); }
    if (b.t >= charge + fight + .9) this.endBattle();
  },
  endBattle() {
    const b = this.bt; b.done = true; const L = b.S.last;
    if (b.S.win) { const a = { sw: Math.round(L[0].sw), ar: Math.round(L[0].ar), sh: Math.round(L[0].sh) }; if (armyN(a) < 1) a.sw = 1; G.army = a; G.N = armyN(a); }
    else { G.army = newArmy(0); G.N = 0; b.miss = shortfall(b.A, b.B, b.mA, b.mB); }
    if (!G.sim) { syncCrowd(false); for (const c of CLS) CLS_IM.op[c].count = 0; arrowIM.count = 0; if (this.olab) this.olab.hide(); $('battle').classList.add('hide'); }
    G.battleKeep = b.S.win ? armyN(G.army) / Math.max(1, armyN(b.A)) : 0;
    G.mode = 'run'; if (G.run === 'duel') this.finish(b.S.win); else if (G.run === 'army') finishLevel(b.S.win); else MP.finish(b.S.win, b.opp);
  },
  summary() { const b = this.bt; if (!b) return ''; return `Toi ${armyChips(b.A)}<br>${b.opp.name} ${armyChips(b.B)}` + (b.miss ? `<br><b>${missTxt(b.miss)}</b>` : ''); },
  finish(win) {
    if (G.mode === 'end') return; G.mode = 'end';
    const lg = LEAGUES.indexOf(MP.league()), coins = Math.round((win ? 200 : 50) * (1 + lg * .25) * (1 + SAVE.up.income * .15)) + G.runCoins;
    if (G.camp) { if (win) G.stars = campWin(G.camp, campStars('battle', G.battleKeep || 0)); } else SAVE.mp.tr = Math.max(0, SAVE.mp.tr + (win ? 25 : -10)); SAVE.coins += coins; Road.addXp(win ? 10 : 3); if (win) Missions.ev('win'); Store.save(SAVE);
    AN.ev('duel_end', { win }); if (win) SFX.win(); else SFX.lose();
    G.result = { win, coins, stars: win && G.camp ? G.stars : 0, camp: G.camp, duel: { name: this.bot.name, sum: this.summary() } };
    if (!G.sim) { $('mpBoard').classList.add('hide'); $('army').classList.add('hide'); setTimeout(showEnd, 300); }
  },
  cleanup() { if (this.olab) { this.olab.hide(); this.olab = null; } this.arrows = []; if (window.ARMY_READY) { for (const c of CLS) CLS_IM.op[c].count = 0; arrowIM.count = 0; } if ($('battle')) $('battle').classList.add('hide'); },
};
