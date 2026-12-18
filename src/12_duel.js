/* ================= Didacticiels progressifs : une astuce courte la première fois qu'un élément apparaît ================= */
const TIPS = {
  charge: '🎯 Tire sur la porte orange : sa valeur monte à chaque balle', stat: 'Les portes vertes améliorent ton arme', lock: '🔒 Il faut assez de soldats pour ouvrir, sinon tu en perds',
  cyclic: 'Cette porte change de valeur : passe au bon moment', crate: 'Tire sur les caisses bleues pour améliorer ton arme', cage: 'Tire sur la cage pour libérer des otages',
  cbarrel: 'Les barils bleus cachent un bonus : tire dessus', power: 'Passe sur les bonus pour les ramasser', group: 'Foule ennemie : il te faut plus de soldats qu\u2019elle',
  wave: 'Les ennemis foncent sur toi : abats-les avant le contact', perk: 'Passe le portique doré pour choisir un bonus', boss: 'Vise le point jaune du boss (dégâts ×2) et esquive les zones rouges',
  rival: 'Une foule rivale grossit à côté : tu l\u2019affronteras plus loin', bridge: 'Le pont s\u2019effondre : reste sur la voie claire', conv: 'Le tapis te pousse : compense en glissant',
  wall: 'Passe par l\u2019ouverture : ta troupe se resserre', slider: 'L\u2019ouverture se déplace : suis-la', saw: 'Évite les pièges : les soldats touchés tombent', bar: 'Évite la barre qui tourne',
  roller: 'Évite le rouleau', hammer: 'Passe quand le marteau est loin', pit: 'Écarte-toi du trou', barrel: 'Tire sur le baril rouge : il explose sur les ennemis',
  e_bomber: 'Le Bombardier explose au contact : abats-le de loin', e_shield: 'Le Bouclier encaisse de face : les balles perçantes le traversent', e_shooter: 'Le Tireur tire de loin : esquive ses boules',
  e_flyer: 'Le Volant passe au-dessus des obstacles', e_flag: 'Abats le Porte-drapeau en premier : il renforce ses voisins', e_mini: 'Mini-boss : concentre ton tir',
  atk: '⚔ Porte d\u2019attaque : le rival juste devant toi perd des soldats', gate3: 'Trois portes : compare-les toutes avant de choisir', wide: 'La route s\u2019élargit : 4 ou 5 portes, glisse loin sur les côtés', elim: 'Au portique rouge, le dernier du classement est éliminé', steal: '🧲 Porte de vol : tu prends des soldats au rival juste devant', buy: 'Échange : sacrifie des soldats contre une unité qui compte au combat final',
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

/* ================= Duel : un rival court en parallèle, combat final contre lui ================= */
const UNITS = { char: { icon: '🛡', name: 'Char', cost: 25, pow: 45, desc: 'encaisse 45 au combat final' }, arti: { icon: '💥', name: 'Artillerie', cost: 15, pow: 0, desc: 'détruit 15 % du rival au début du combat' } };
const Duel = {
  bot: null, finalSet: false, meshes: [],
  init() {
    const lg = LEAGUES.indexOf(MP.league());
    this.bot = { name: MP_NAMES[Math.floor(Math.random() * MP_NAMES.length)], p: clamp(.64 + lg * .07 + (Math.random() - .5) * .1, .5, .97), N: G.N, alive: true, col: 0xff5a1f, char: 0, arti: 0 };
    MP.bots = [this.bot]; MP.pi = 0; MP.out = 0; ENV.props.visible = false;
    MP.side = [new THREE.Mesh(bx(7, .1, 300), mat(0x77808c))]; MP.side[0].position.set(-10.5, -.04, 0); G.world.add(MP.side[0]);
    MP.labs = [new Label('pill red', this.bot.name)]; G.units_ = { char: 0, arti: 0 }; this.finalSet = false; this.meshes = []; if (!G.sim) $('mpBoard').classList.remove('hide');
  },
  buy(src, u) {
    const U = UNITS[u];
    if (src === 'player') {
      if (G.N <= U.cost + 2) { floatText('Pas assez de soldats', G.x, 2.6, G.d + 2, 'bad'); return; }
      loseTroops(U.cost); G.units_[u]++; floatText(U.icon + ' ' + U.name + ' recruté', G.x, 2.8, G.d + 3, 'gold'); SFX.pick();
      if (u === 'char' && !G.sim) { const m = new THREE.Mesh(geo('dtank', () => merge([{ g: Box(1.4, .6, 1.8, 0, .4, 0), c: 0x3f7f2c }, { g: Box(.8, .4, .8, 0, .9, 0), c: 0x2f5f20 }, { g: Box(.15, .15, 1.1, 0, .95, -.7), c: 0x222222 }])), vcPlain); scene.add(m); this.meshes.push(m); }
    } else if (src.N > U.cost * 2.5 && Math.random() < src.p) { src.N -= U.cost; src[u]++; }
  },
  update(dt) {
    this.meshes.forEach((m, i) => m.position.set(G.x + (i % 2 ? 1 : -1) * (G.R + .9), G.y, -(G.d - G.R * .3 - (i >> 1) * 2)));
    if (this.finalSet) return;
    const fg = G.groups.find(g => g.final && g.alive);
    if (fg && fg.d - G.d < 34) {
      const b = this.bot; let n = Math.max(5, Math.round(b.N + b.char * UNITS.char.pow));
      n = Math.round(n * Math.pow(.85, G.units_.arti)); fg.count = n; fg.lab.set(n); this.finalSet = true; MP.bots = []; MP.labs[0].hide();
      floatText(b.name + ' t\u2019attend : ' + n, G.x, 3, G.d + 8, 'bad'); SFX.warn();
      if (G.units_.arti) { for (let i = 0; i < G.units_.arti; i++) G.strikes.push({ x: fg.x + (Math.random() - .5) * 3, d: fg.d, t: .3 + i * .2, pow: 0, r: 2, fall: true }); floatText('💥 Artillerie : −' + Math.round((1 - Math.pow(.85, G.units_.arti)) * 100) + ' %', G.x, 2.4, G.d + 6, 'gold'); }
    }
  },
  // pendant le combat final, un char encaisse à la place des soldats
  absorb() { if (G.run !== 'duel' || !G.units_ || G.units_.char <= 0) return false; G.units_.char--; G.N += UNITS.char.pow; syncCrowd(false); const m = this.meshes.pop(); if (m) { burst(m.position.x, 1, -m.position.z, 0x3f7f2c, 16, 5); scene.remove(m); } floatText('🛡 Le char encaisse', G.x, 2.6, G.d + 2, 'gold'); return true; },
  finish(win) {
    if (G.mode === 'end') return; G.mode = 'end';
    const lg = LEAGUES.indexOf(MP.league()), coins = Math.round((win ? 200 : 50) * (1 + lg * .25) * (1 + SAVE.up.income * .15)) + G.runCoins;
    SAVE.mp.tr = Math.max(0, SAVE.mp.tr + (win ? 25 : -10)); SAVE.coins += coins; Road.addXp(win ? 10 : 3); if (win) Missions.ev('win'); Store.save(SAVE);
    AN.ev('duel_end', { win }); if (win) SFX.win(); else SFX.lose();
    G.result = { win, coins, duel: { name: this.bot.name } };
    if (!G.sim) { $('mpBoard').classList.add('hide'); setTimeout(showEnd, 300); }
  },
  cleanup() { for (const m of this.meshes) scene.remove(m); this.meshes = []; },
};
