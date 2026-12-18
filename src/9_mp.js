/* ================= Multijoueur : course à 4 (bots pour l'instant) =================
   Tous les joueurs ont le même parcours (même graine) et les mêmes portes, dont des portes d'attaque.
   Pour du vrai multijoueur : partager la graine via un serveur et remplacer MP.apply par les effectifs reçus à chaque élément. */
const MP_NAMES = ['Léa', 'Max', 'Inès', 'Hugo', 'Nina', 'Tom', 'Jade', 'Noé', 'Lina', 'Sacha', 'Zoé', 'Malo'];
const LEAGUES = [[0, 'Bronze', '🥉'], [150, 'Argent', '🥈'], [400, 'Or', '🥇'], [800, 'Diamant', '💎'], [1300, 'Légende', '👑']];
const mpIM = makeIM(humanGeo({ body: 0xffffff, legs: 0x666666, helmC: 0xcccccc, w: 'pistol' }), vcMat, 200, true);
const MP = {
  bots: [], pi: 0, side: [], labs: [],
  league(t) { t = t === undefined ? SAVE.mp.tr : t; let l = LEAGUES[0]; for (const x of LEAGUES) if (t >= x[0]) l = x; return l; },
  lvl() { const lg = LEAGUES.indexOf(this.league()); return Math.max(4, Math.min(SAVE.level, 6 + lg * 3)); },
  init() {
    const lg = LEAGUES.indexOf(this.league()), names = MP_NAMES.slice().sort(() => Math.random() - .5);
    this.bots = [0xffb020, 0x22c08a, 0xd04dff].map((col, i) => ({ name: names[i], p: clamp(.62 + lg * .07 + (Math.random() - .5) * .16, .5, .97), N: G.N, alive: true, col, out: 0 }));
    this.pi = 0; this.out = 0; ENV.props.visible = false;
    this.side = [-10.5, 10.5].map(x => { const m = new THREE.Mesh(bx(7, .1, 300), mat(0x77808c)); m.position.set(x, -.04, 0); G.world.add(m); return m; });
    this.labs = this.bots.slice(0, 2).map(b => new Label('pill', b.name));
    if (!G.sim) $('mpBoard').classList.remove('hide');
  },
  others(who) { return [{ me: true, N: G.N }].concat(this.bots).filter(x => x !== who && (x.me ? G.N > 0 : x.alive)); },
  value(o, N, b) {
    if (o.op === 'atk') return N + this.others(b).reduce((s, x) => s + x.N, 0) * o.v / 100 * .5;
    if (o.op === 'buy') return N - UNITS[o.u].cost + UNITS[o.u].pow * .5 + 10;
    return Math.max(.1, sideValue(o, N));
  },
  apply(it) {
    for (const b of this.bots) {
      if (!b.alive) continue;
      switch (it.t) {
        case 'gate': {
          const v = it.sides.map(s => this.value(s.o, b.N, b)); let i = v.length > 1 && v[1] > v[0] ? 1 : 0;
          if (v.length > 1) { const rel = Math.min(v[0], v[1]) / Math.max(v[0], v[1]); if (Math.random() < Math.min(.5, (1 - b.p) * rel * rel * 1.6)) i = 1 - i; }
          else if (Math.random() > b.p) break;
          const o = it.sides[i].o;
          if (o.op === 'atk') this.attack(b, o.v);
          else if (o.op === 'lock') b.N = b.N >= o.req ? Math.min(CONFIG.maxTroops, b.N * 2) : Math.round(b.N * .65);
          else if (o.op === 'stat') b.N += 4;
          else if (o.op === 'buy') Duel.buy(b, o.u);
          else b.N = applyOp(b.N, o.mystery ? { op: '+', v: 10 } : o);
          break;
        }
        case 'group': b.N -= Math.round((it.count || 0) * (1.15 - b.p * .6)); break;
        case 'wave': b.N -= Math.round(b.N * (.12 - b.p * .08) + 2); break;
        case 'cage': b.N += Math.round(it.n * b.p); break;
        case 'cbarrel': if (it.c.k === 'troops') b.N += Math.round(it.c.n * b.p); break;
        case 'saw': case 'bar': case 'wall': case 'pit': case 'roller': case 'hammer': case 'bridge': case 'slider': b.N -= Math.round(b.N * (1 - b.p) * .35); break;
      }
      if (b.N <= 0) { b.N = 0; b.alive = false; b.out = ++this.out; }
    }
  },
  attack(src, v) {
    for (const b of this.bots) if (b !== src && b.alive) b.N = Math.round(b.N * (1 - v / 100));
    if (src === 'player') { floatText('⚔ Attaque : −' + v + ' % aux rivaux', G.x, 2.8, G.d + 3, 'gold'); SFX.boom(false); return; }
    const k = Math.round(G.N * v / 100);
    if (protectedNow() || useShield()) { floatText(src.name + ' attaque, bouclier !', G.x, 2.8, G.d + 3, 'good'); return; }
    loseTroops(k); G.deathCause = 'attack'; floatText('⚔ ' + src.name + ' t\u2019attaque : −' + k, G.x, 2.8, G.d + 3, 'bad'); flash('#d04dff', .3); SFX.bad();
  },
  update(dt) {
    const items = G.plan.items;
    while (this.pi < items.length && items[this.pi].d <= G.d) this.apply(items[this.pi++]);
    if (G.sim) return;
    for (const m of this.side) m.position.z = -(G.d + 60);
    let n = 0;
    this.bots.slice(0, 2).forEach((b, k) => {
      const x = k ? 10.5 : -10.5, d = G.d + 14, m = Math.min(b.N, 50), sp = .3; tmpC.setHex(b.col);
      for (let i = 0; i < m && n < 200; i++) { const r = sp * Math.sqrt(i + .4), a = i * 2.39996; setInst(mpIM, n, x + Math.cos(a) * r, Math.abs(Math.sin(G.time * 13 + i)) * .1, -(d + Math.sin(a) * r), 0, 1); mpIM.setColorAt(n++, tmpC); }
      this.labs[k].set(b.alive ? b.name + ' ' + b.N : b.name + ' ✖'); this.labs[k].place(x, 1.8, d, 1);
    });
    mpIM.count = n; mpIM.instanceMatrix.needsUpdate = true; mpIM.instanceColor.needsUpdate = true;
    if (every('mpb', 200)) {
      const rows = [{ name: 'Toi', N: G.N, me: true }].concat(this.bots).sort((a, b) => b.N - a.N);
      $('mpBoard').innerHTML = rows.map((r, i) => `<div${r.me ? ' class="me"' : ''}>${i + 1}. ${r.name} <b>${r.N || '✖'}</b></div>`).join('');
    }
  },
  finish(win) {
    if (G.mode === 'end') return; G.mode = 'end';
    const rows = [{ name: 'Toi', N: win ? G.N : 0, me: true, out: win ? 0 : ++this.out }].concat(this.bots.map(b => ({ name: b.name, N: b.N, out: b.out })))
      .sort((a, b) => b.N - a.N || (b.out || 99) - (a.out || 99));
    const rank = rows.findIndex(r => r.me) + 1, lg = LEAGUES.indexOf(this.league()), delta = [30, 12, -6, -14][rank - 1];
    const coins = Math.round([220, 140, 80, 40][rank - 1] * (1 + lg * .25) * (1 + SAVE.up.income * .15)) + G.runCoins;
    SAVE.mp.tr = Math.max(0, SAVE.mp.tr + delta); SAVE.mp.played++; if (rank === 1) SAVE.mp.wins++;
    SAVE.coins += coins; Road.addXp(rank <= 2 ? 10 : 4); if (rank === 1) Missions.ev('win'); Store.save(SAVE);
    AN.ev('mp_end', { rank }); if (rank === 1) SFX.win(); else SFX.lose();
    G.result = { win: rank === 1, coins, mp: { rank, rows, delta } };
    if (!G.sim) { $('mpBoard').classList.add('hide'); setTimeout(showEnd, 300); }
  },
};
