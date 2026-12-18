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
    this.pi = 0; this.out = 0; this.meCp = 0; ENV.props.visible = false;
    this.side = [-10.5, 10.5].map(x => { const m = new THREE.Mesh(bx(7, .1, 300), mat(0x77808c)); m.position.set(x, -.04, 0); G.world.add(m); return m; });
    this.labs = this.bots.slice(0, 2).map(b => new Label('pill', b.name));
    // élimination : 2 portiques ; après le 1er il reste 3 coureurs, après le 2e la finale se joue à 2
    this.cps = [Math.round(G.endD * .37), Math.round(G.endD * .7)]; this.ci = 0; this.cpo = [];
    if (!G.sim) for (const d of this.cps) {
      const g = grp(0, d), red = mat(0xe8283a), wh = mat(0xffffff);
      for (const sx of [-1, 1]) addMesh(cy(.2, .2, 4.4, 8), wh, sx * 6.5, 2.2, 0, g);
      addMesh(bx(13.4, .7, .3), red, 0, 4.4, 0, g); addMesh(bx(12.6, .06, 1.2), red, 0, .02, 0, g);
      this.cpo.push({ d, lab: new Label('pill red', '⚠ ÉLIMINATION') });
    }
    Tips.on('elim'); if (!G.sim) { $('mpBoard').classList.remove('hide'); $('emotes').classList.remove('hide'); }
  },
  racers() { // coureurs encore en course, du premier au dernier (à égalité, le joueur passe devant)
    const r = this.bots.filter(b => b.alive); if (G.N > 0 && G.mode !== 'end') r.push({ me: true, name: 'Toi', N: G.N });
    return r.sort((a, b) => b.N - a.N || (b.me ? 1 : 0) - (a.me ? 1 : 0));
  },
  ahead(src) { // cible d'une porte ⚔ : le coureur juste devant, ou le 2e si on est 1er
    const r = this.racers(), i = r.findIndex(x => src === 'player' ? x.me : x === src);
    return i < 0 ? null : r[i > 0 ? i - 1 : 1] || null;
  },
  eliminate(keep) {
    let r = this.racers();
    while (r.length > keep) {
      const last = r[r.length - 1];
      if (last.me) { floatText('Éliminé au point ' + this.ci + ' !', G.x, 2.8, G.d + 3, 'bad'); this.meCp = this.ci; return this.finish(false); }
      last.alive = false; last.N = 0; last.cp = this.ci; last.out = ++this.out;
      if (!G.sim) { floatText(last.name + ' éliminé (dernier)', G.x, 2.8, G.d + 3, 'gold'); SFX.good(); this.emote(last, Math.random() < .5 ? 'GG' : '😭'); for (const b of this.racers()) if (!b.me && Math.random() < .4) this.emote(b, '😎', .6); }
      r = this.racers();
    }
  },
  others(who) { return [{ me: true, N: G.N }].concat(this.bots).filter(x => x !== who && (x.me ? G.N > 0 : x.alive)); },
  value(o, N, b) {
    if (o.op === 'atk' || o.op === 'steal') { const t = this.ahead(b); return N + (t ? t.N * o.v / 100 * (o.op === 'steal' ? 1.2 : .8) : 0); }
    if (o.op === 'buy') return N - UNITS[o.u].cost + UNITS[o.u].pow * .5 + 10;
    return Math.max(.1, sideValue(o, N));
  },
  apply(it) {
    for (const b of this.bots) {
      if (!b.alive) continue;
      switch (it.t) {
        case 'gate': {
          const v = it.sides.map(s => this.value(s.o, b.N, b)), ord = v.map((_, k) => k).sort((x, y) => v[y] - v[x]); let i = ord[0];
          if (v.length > 1) { const rel = Math.max(0, v[ord[1]]) / Math.max(.1, v[ord[0]]); if (Math.random() < Math.min(.5, (1 - b.p) * rel * rel * 1.6)) i = ord[1]; }
          else if (Math.random() > b.p) break;
          const o = it.sides[i].o;
          if (o.op === 'atk') this.attack(b, o.v);
          else if (o.op === 'steal') this.steal(b, o.v);
          else if (o.op === 'lock') b.N = b.N >= o.req ? Math.min(capN(), b.N * 2) : Math.round(b.N * .65);
          else if (o.op === 'stat') b.N += 4;
          else if (o.op === 'buy') Duel.buy(b, o.u);
          else b.N = applyOp(b.N, o.mystery ? { op: '+', v: 10 } : o, capN());
          break;
        }
        case 'group': b.N -= Math.round((it.count || 0) * (1.15 - b.p * .6)); break;
        case 'wave': b.N -= Math.round(b.N * (.12 - b.p * .08) + 2); break;
        case 'cage': b.N += Math.round(it.n * b.p); break;
        case 'cbarrel': if (it.c.k === 'troops') b.N += Math.round(it.c.n * b.p); break;
        case 'saw': case 'bar': case 'wall': case 'pit': case 'roller': case 'hammer': case 'bridge': case 'slider': b.N -= Math.round(b.N * (1 - b.p) * .35); break;
      }
      b.N = Math.min(capN(), b.N); if (b.N <= 0) { b.N = 0; b.alive = false; b.out = ++this.out; this.emote(b, '💀'); }
    }
  },
  steal(src, v) { // vole une part des soldats du rival juste devant
    const t = this.ahead(src); if (!t) return; const k = Math.max(1, Math.round(t.N * v / 100));
    if (t.me) {
      if (protectedNow() || useShield()) { floatText(src.name + ' tente un vol, bouclier !', G.x, 2.8, G.d + 3, 'good'); this.emote(src, '😤'); return; }
      loseTroops(k); src.N += k; G.deathCause = 'attack'; floatText('🧲 ' + src.name + ' te vole ' + k, G.x, 2.8, G.d + 3, 'bad'); flash('#d04dff', .3); SFX.bad(); this.emote(src, '😈'); return;
    }
    t.N -= k; if (src === 'player') { addTroops(k); floatText('🧲 +' + k + ' volés à ' + t.name, G.x, 2.8, G.d + 3, 'gold'); this.emote(t, Math.random() < .5 ? '😡' : '😭', .8); } else src.N += k;
  },
  emote(b, e, delay) { // bulles d'emote des bots (sur leur nom et dans le classement)
    if (G.sim || !b || b === 'player') return; setTimeout(() => { b.emo = e; b.emoT = G.time + 2.2; }, (delay || 0) * 1000);
  },
  say(e) { // emote du joueur ; les bots répondent parfois
    if (G.mode !== 'run' || !every('emo', 1500)) return; floatText(e, G.x, 3.4, G.d + 1.5, 'emo'); SFX.pick();
    for (const b of this.bots) if (b.alive && Math.random() < .35) this.emote(b, { '👋': '👋', '😂': '😂', '😡': '😂', '👑': '😤' }[e] || '👍', .5 + Math.random());
  },
  attack(src, v) {
    const t = this.ahead(src); if (!t) return;
    if (!t.me) { t.N = Math.round(t.N * (1 - v / 100)); if (src === 'player') { floatText('⚔ ' + t.name + ' −' + v + ' %', G.x, 2.8, G.d + 3, 'gold'); SFX.boom(false); this.emote(t, '😡', .7); } return; }
    const k = Math.round(G.N * v / 100);
    if (protectedNow() || useShield()) { floatText(src.name + ' attaque, bouclier !', G.x, 2.8, G.d + 3, 'good'); return; }
    this.emote(src, '😈'); loseTroops(k); G.deathCause = 'attack'; floatText('⚔ ' + src.name + ' t\u2019attaque : −' + k, G.x, 2.8, G.d + 3, 'bad'); flash('#d04dff', .3); SFX.bad();
  },
  update(dt) {
    const items = G.plan.items;
    while (this.pi < items.length && items[this.pi].d <= G.d) this.apply(items[this.pi++]);
    if (G.run === 'mp' && this.ci < this.cps.length && G.d >= this.cps[this.ci]) { this.ci++; this.eliminate(4 - this.ci); if (G.mode === 'end') return; }
    if (G.sim) return;
    if (G.run === 'mp') for (const c of this.cpo) if (c.d > G.d - 2 && c.d - G.d < 95) c.lab.place(0, 5.3, c.d, 1); else c.lab.hide();
    for (const m of this.side) m.position.z = -(G.d + 60);
    let n = 0;
    this.bots.slice(0, 2).forEach((b, k) => {
      const x = k ? 10.5 : -10.5, d = G.d + 14, m = b.alive ? Math.min(b.N, 50) : 0, sp = .3; tmpC.setHex(b.col);
      for (let i = 0; i < m && n < 200; i++) { const r = sp * Math.sqrt(i + .4), a = i * 2.39996; setInst(mpIM, n, x + Math.cos(a) * r, Math.abs(Math.sin(G.time * 13 + i)) * .1, -(d + Math.sin(a) * r), 0, 1); mpIM.setColorAt(n++, tmpC); }
      const em = b.emoT > G.time ? ' ' + b.emo : ''; this.labs[k].set((b.alive ? b.name + ' ' + fmtN(b.N) : b.name + ' ✖') + em); this.labs[k].place(x, 1.8, d, 1);
    });
    mpIM.count = n; mpIM.instanceMatrix.needsUpdate = true; mpIM.instanceColor.needsUpdate = true;
    if (every('mpb', 200)) {
      const r = this.racers(), out = this.bots.filter(b => !b.alive), cp = this.cps && G.run === 'mp' ? this.cps[this.ci] : null;
      const head = G.run !== 'mp' ? '' : cp ? `<div class="warn">⚠ Élimination dans ${Math.max(0, Math.ceil(cp - G.d))} m</div>` : '<div class="warn">🏁 Finale à ' + r.length + '</div>';
      $('mpBoard').innerHTML = head + r.map((x, i) => `<div class="${x.me ? 'me' : ''}${cp && i === r.length - 1 && r.length > 4 - this.ci - 1 ? ' last' : ''}">${i + 1}. ${x.name} <b>${fmtN(x.N)}</b>${x.emoT > G.time ? ' ' + x.emo : ''}</div>`).join('') + out.map(b => `<div class="out">${b.name} ✖${b.emoT > G.time ? ' ' + b.emo : ''}</div>`).join('');
      const t = this.ahead('player'); for (const g of G.gates) for (const s of g.sides) if (s.o.op === 'atk' && s.lab) s.lab.set(t ? '⚔ −' + s.o.v + ' %\nà ' + t.name : opText(s.o)); else if (s.o.op === 'steal' && s.lab) s.lab.set(t ? '🧲 Vole ' + Math.max(1, Math.round(t.N * s.o.v / 100)) + '\nà ' + t.name : opText(s.o));
    }
  },
  finish(win) {
    if (G.mode === 'end') return; G.mode = 'end';
    const alive = this.bots.filter(b => b.alive).map(b => ({ name: b.name, N: b.N }));
    if (win) alive.push({ me: true, name: 'Toi', N: G.N }); alive.sort((a, b) => b.N - a.N || (b.me ? 1 : 0) - (a.me ? 1 : 0));
    const gone = this.bots.filter(b => !b.alive).map(b => ({ name: b.name, out: b.out, txt: b.cp ? '✖ point ' + b.cp : '✖' }));
    if (!win) gone.push({ me: true, name: 'Toi', out: ++this.out, txt: this.meCp ? '✖ point ' + this.meCp : '✖' });
    const rows = alive.concat(gone.sort((a, b) => b.out - a.out));
    const rank = rows.findIndex(r => r.me) + 1, lg = LEAGUES.indexOf(this.league()), delta = [30, 12, -6, -14][rank - 1];
    const coins = Math.round([220, 140, 80, 40][rank - 1] * (1 + lg * .25) * (1 + SAVE.up.income * .15)) + G.runCoins;
    SAVE.mp.tr = Math.max(0, SAVE.mp.tr + delta); SAVE.mp.played++; if (rank === 1) SAVE.mp.wins++;
    SAVE.coins += coins; Road.addXp(rank <= 2 ? 10 : 4); if (rank === 1) Missions.ev('win'); Store.save(SAVE);
    AN.ev('mp_end', { rank }); if (rank === 1) SFX.win(); else SFX.lose();
    G.result = { win: rank === 1, coins, mp: { rank, rows, delta } };
    if (!G.sim) { $('mpBoard').classList.add('hide'); $('emotes').classList.add('hide'); setTimeout(showEnd, 300); }
  },
};
