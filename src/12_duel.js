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

/* ================= Duel : un rival court en parallèle, combat final contre lui ================= */
// Classes (Duel et finale du Battle royale) : chacune vaut 1,5 fois son coût en soldats et écrase une autre classe
const UNITS = { // même prix pour les 3 : seules les proportions comptent
  bouc: { icon: '🛡', name: 'Bouclier', pl: 'Boucliers', cost: 10, pow: 15, beats: 'tir', col: '#5aa0ff' },
  assa: { icon: '🗡', name: 'Assaillant', pl: 'Assaillants', cost: 10, pow: 15, beats: 'bouc', col: '#ff5a4a' },
  tir: { icon: '🏹', name: 'Tirailleur', pl: 'Tirailleurs', cost: 10, pow: 15, beats: 'assa', col: '#5ad06a' },
};
const UCL = ['bouc', 'assa', 'tir'];
const RULES = '🛡 bat 🏹 · 🏹 bat 🗡 · 🗡 bat 🛡';
function gauge(x) { // jauge des proportions de l'armée (en puissance)
  const parts = [[Math.max(0, x.N), '#c9ced6', '🪖']].concat(UCL.map(k => [(x[k] || 0) * UNITS[k].pow, UNITS[k].col, UNITS[k].icon])), tot = Math.max(1, parts.reduce((s, p) => s + p[0], 0));
  return '<div class="gbar">' + parts.filter(p => p[0] > 0).map(p => { const w = p[0] / tot * 100; return `<i style="width:${w}%;background:${p[1]}">${w >= 13 ? p[2] + Math.round(w) + '%' : ''}</i>`; }).join('') + '</div>';
}
const counterOf = k => UCL.find(c => UNITS[c].beats === k);
const armyVal = x => Math.max(0, x.N) + UCL.reduce((s, k) => s + (x[k] || 0) * UNITS[k].cost, 0); // valeur en soldats, sert au classement
const armyTxt = x => '🪖' + fmtN(Math.max(0, x.N)) + UCL.map(k => x[k] ? ' ' + UNITS[k].icon + x[k] : '').join('');
function armyPow(a, e) { // puissance au combat final, contres compris
  const tot = x => Math.max(0, x.N) + UCL.reduce((s, k) => s + (x[k] || 0) * UNITS[k].pow, 0), eT = Math.max(1, tot(e)), share = k => (e[k] || 0) * UNITS[k].pow / eT;
  let P = Math.max(0, a.N); const f = {};
  for (const k of UCL) { if (!a[k]) continue; f[k] = (1 + 2 * share(UNITS[k].beats)) * (1 - .6 * share(counterOf(k))); P += a[k] * UNITS[k].pow * f[k]; }
  return { P, f };
}
const Duel = {
  bt: null,
  init() {
    const lg = LEAGUES.indexOf(MP.league());
    this.bot = { name: MP_NAMES[Math.floor(Math.random() * MP_NAMES.length)], p: clamp(.52 + lg * .09 + (Math.random() - .5) * .1, .45, .97), N: G.N, alive: true, col: 0xff5a1f, bouc: 0, assa: 0, tir: 0 };
    MP.bots = [this.bot]; MP.pi = 0; MP.out = 0; MP.cps = []; MP.cpo = []; ENV.props.visible = false; this.units();
    MP.side = [new THREE.Mesh(bx(7, .1, 300), mat(0x77808c))]; MP.side[0].position.set(-10.5, -.04, 0); G.world.add(MP.side[0]);
    MP.labs = [new Label('pill red', this.bot.name)]; if (!G.sim) $('mpBoard').classList.remove('hide');
  },
  units() { G.units_ = { bouc: 0, assa: 0, tir: 0 }; this.bt = null; if (!G.sim) $('army').classList.remove('hide'); },
  me() { return Object.assign({ me: true, name: 'Toi', N: G.N }, G.units_); },
  value(o, N, b) { // intérêt d'une porte d'échange pour un bot ; les bons bots visent ce qui contre ton armée
    const U = UNITS[o.u], can = Math.min(o.q || 1, Math.floor((N - 5) / U.cost)); if (can <= 0) return N - 1;
    let m = 1.5; if (b && b.p > .72) { const me = this.me(), t = Math.max(1, armyVal(me)), c = counterOf(o.u); m += 2 * (me[U.beats] || 0) * UNITS[U.beats].cost / t - (me[c] || 0) * UNITS[c].cost / t; }
    return N + can * U.cost * (m - 1);
  },
  buy(src, u, q) {
    const U = UNITS[u]; q = q || 1;
    if (src === 'player') {
      const can = Math.min(q, Math.floor((G.N - 3) / U.cost)); if (can <= 0) { floatText('Pas assez de soldats', G.x, 2.6, G.d + 2, 'bad'); return; }
      loseTroops(can * U.cost); G.units_[u] += can; floatText(U.icon + ' +' + can + ' ' + (can > 1 ? U.pl : U.name), G.x, 2.8, G.d + 3, 'gold'); SFX.pick();
    } else { const can = Math.min(q, Math.floor((src.N - 5) / U.cost)); if (can > 0) { src.N -= can * U.cost; src[u] = (src[u] || 0) + can; } }
  },
  update(dt) { // jauges : ton armée et celle du rival à surveiller
    if (G.sim || !every('army', 250)) return; const me = this.me(), r = G.run === 'duel' ? this.bot : MP.racers().find(x => !x.me);
    $('army').innerHTML = 'Ton armée' + gauge(me) + (r ? r.name + (G.run === 'mp' ? ' (meilleur rival)' : '') + gauge(r) : '') + '<small>' + RULES + '</small>';
  },
  // combat final : puissance avec contres, puis loi des carrés (le vainqueur garde √(P² − p²))
  battle(opp) {
    if (G.mode !== 'run') return;
    const me = this.me(), en = Object.assign({ N: opp.N }, ...UCL.map(k => ({ [k]: opp[k] || 0 }))), A = armyPow(me, en), B = armyPow(en, me), win = A.P >= B.P;
    const keep = Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(A.P, B.P) / Math.max(1, A.P, B.P), 2)));
    this.bt = { opp, me, en, A, B, win, keep, t: 0, dur: G.sim ? 0 : 3.2, n0: G.N, e0: opp.N, last: 0 };
    G.mode = 'battle'; G.clash = null; for (const e of G.enemies) e.alive = false;
    if (G.sim) return this.endBattle();
    this.olab = new Label('pill red', opp.name + ' ' + fmtN(opp.N));
    let k = 0; const say = (x, f, mine) => { for (const u in f) if (f[u] > 1.15 || f[u] < .85) floatText((mine ? '' : opp.name + ' : ') + UNITS[u].icon + ' ×' + fmt(f[u].toFixed(1)) + (f[u] > 1 ? ' contre ' + UNITS[UNITS[u].beats].icon : ''), G.x, 3.2 + .7 * k++, G.d + 5, mine === f[u] > 1 ? 'gold' : 'bad'); };
    say(me, A.f, true); say(en, B.f, false);
    $('mpBoard').innerHTML = `<div class="warn">⚔ Combat final</div><div class="me">Toi ${armyTxt(me)}</div><div>${opp.name} ${armyTxt(en)}</div>`; $('army').innerHTML = 'Ton armée' + gauge(me) + opp.name + gauge(en) + '<small>' + RULES + '</small>';
    floatText('⚔ Combat final !', G.x, 2.4, G.d + 8, 'big'); SFX.warn(); flash('#ffffff', .25);
  },
  updateBattle(dt) {
    const b = this.bt; if (!b || b.done) return; b.t += dt; const p = Math.min(1, b.t / b.dur), e = 1 - Math.pow(1 - p, 2);
    const nMe = Math.round(lerp(b.n0, b.win ? Math.max(1, b.n0 * b.keep) : 0, e)), nEn = Math.round(lerp(b.e0, b.win ? 0 : Math.max(1, b.e0 * b.keep), e));
    if (nMe !== G.N && every('btl', 90)) { G.N = nMe; syncCrowd(false); }
    const show = Math.min(120, nEn), sp = .3; tmpC.setHex(b.opp.col || 0xff5a1f);
    for (let i = 0; i < show; i++) { const r = sp * Math.sqrt(i + .4), a = i * 2.39996; setInst(mpIM, i, Math.cos(a) * r, Math.abs(Math.sin(G.time * 13 + i)) * .1, -(G.d + 10 + Math.sin(a) * r), 0, 1); mpIM.setColorAt(i, tmpC); }
    mpIM.count = show; mpIM.instanceMatrix.needsUpdate = true; mpIM.instanceColor.needsUpdate = true;
    this.olab.set(b.opp.name + ' ' + fmtN(nEn)); this.olab.place(0, 2.6, G.d + 10, 1);
    if (b.t - b.last > .14 && p < 1) { b.last = b.t; burst((Math.random() - .5) * 3, 1, G.d + 8.5, 0xffd84a, 6, 4); burst(G.x + (Math.random() - .5) * 2, 1, G.d + 1, 0xff7a3a, 5, 3); if (Math.random() < .3) SFX.boom(false); }
    if (b.t >= b.dur + .6) this.endBattle();
  },
  endBattle() {
    const b = this.bt; b.done = true; if (G.sim) G.N = b.win ? Math.max(1, Math.round(b.n0 * b.keep)) : 0;
    if (!G.sim) { mpIM.count = b.win ? 0 : mpIM.count; if (this.olab) this.olab.hide(); }
    G.mode = 'run'; if (G.run === 'duel') this.finish(b.win); else MP.finish(b.win, b.opp);
  },
  summary() { const b = this.bt; if (!b) return ''; return `Toi ${armyTxt(b.me)} · puissance <b>${Math.round(b.A.P)}</b><br>${b.opp.name} ${armyTxt(b.en)} · puissance <b>${Math.round(b.B.P)}</b><br><small>${RULES}</small>`; },
  finish(win) {
    if (G.mode === 'end') return; G.mode = 'end';
    const lg = LEAGUES.indexOf(MP.league()), coins = Math.round((win ? 200 : 50) * (1 + lg * .25) * (1 + SAVE.up.income * .15)) + G.runCoins;
    SAVE.mp.tr = Math.max(0, SAVE.mp.tr + (win ? 25 : -10)); SAVE.coins += coins; Road.addXp(win ? 10 : 3); if (win) Missions.ev('win'); Store.save(SAVE);
    AN.ev('duel_end', { win }); if (win) SFX.win(); else SFX.lose();
    G.result = { win, coins, duel: { name: this.bot.name, sum: this.summary() } };
    if (!G.sim) { $('mpBoard').classList.add('hide'); $('army').classList.add('hide'); setTimeout(showEnd, 300); }
  },
  cleanup() { if (this.olab) { this.olab.hide(); this.olab = null; } },
};
