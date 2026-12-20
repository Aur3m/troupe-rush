/* ================= Simulateur sans affichage (3 profils de joueur) ================= */
const Sim = {
  profiles: { bon: { p: .95, dodge: .95, skill: 1 }, moyen: { p: .72, dodge: .7, skill: .8 }, mauvais: { p: .4, dodge: .2, skill: .3 } },
  steer(pf) {
    const ahead = (o, a, b) => o.d - G.d > a && o.d - G.d < b, ign = o => { if (o.botI === undefined) o.botI = Math.random() > pf.dodge; return o.botI; };
    for (const f of G.bossFx) { if (ign(f)) continue; if (f.t === 'band' && Math.abs(G.x - f.x) < f.w / 2 + G.R * .6) { G.tx = f.x > 0 ? f.x - f.w / 2 - G.R : f.x + f.w / 2 + G.R; return; } if ((f.t === 'orb' || f.t === 'pool') && Math.abs(G.x - (f.tx !== undefined ? f.tx : f.x)) < 2.2) { G.tx = (f.tx !== undefined ? f.tx : f.x) > 0 ? -3.5 : 3.5; return; } }
    for (const o of G.obst) {
      if (ign(o)) continue;
      if ((o.t === 'wall' || o.t === 'slider') && ahead(o, -1, 10)) { G.tx = o.gx; return; }
      if (o.t === 'bridge' && ahead(o, -o.len, 10)) { G.tx = -4 + o.safe * 4; return; }
      if (o.t === 'pit' && ahead(o, -o.len, 9)) { G.tx = -o.side * (o.w / 2 + .3); return; }
      if (o.t === 'conv' && ahead(o, -o.len, 2)) { G.tx = -o.dir * 2.5; return; }
      if ((o.t === 'saw' || o.t === 'roller') && ahead(o, -1.5, 4)) { G.tx = o.x > 0 ? o.x - 3.6 : o.x + 3.6; return; }
      if (o.t === 'hammer' && ahead(o, -1, 3)) { G.tx = o.hx > 0 ? -3.5 : 3.5; return; }
      if (o.t === 'bar' && ahead(o, -1, 4)) { G.tx = o.x > 0 ? o.x - 3.3 : o.x + 3.3; return; }
    }
    const g = G.gates.find(g => !g.done && ahead(g, 0, 24));
    if (g) {
      if (g.kind === 'moving') { G.tx = g.sides[0].x; return; }
      if (g.botPick === undefined) { const v = g.sides.map(s => Math.max(.1, sideValue(s.o, G.N))), ord = v.map((_, k) => k).sort((a, b) => v[b] - v[a]), rel = v[ord[1]] / v[ord[0]]; g.botPick = Math.random() < Math.min(.5, (1 - pf.p) * rel * rel * 1.6) ? ord[1] : ord[0]; }
      G.tx = g.sides[g.botPick].x; return;
    }
    const tgt = [].concat(G.cages, G.crates, G.cbarrels).filter(c => c.alive && ahead(c, 0, 26)).sort((a, b) => a.d - b.d)[0];
    if (tgt) { G.tx = tgt.x; return; }
    const coin = G.coins.find(c => c.alive && ahead(c, 0, 12)); if (coin) G.tx = coin.x;
  },
  attempt(L, pf) {
    buildLevel(L, 'level'); G.mode = 'run'; const dt = 1 / 30; let t = 0;
    while ((G.mode === 'run' || G.mode === 'bonus' || G.mode === 'perk') && t < 300) {
      if (G.mode === 'perk') { const ch = G.perkChoices, evo = ch.find(p => CONFIG.evos[G.weapon].perk === p.id); choosePerk(pf.p > .9 && evo ? evo : ch[Math.floor(Math.random() * ch.length)]); }
      this.steer(pf); if (G.hero.charge >= 1 && Math.random() < pf.skill * .1) useSkill();
      updateRun(dt); renderEntities(dt); t += dt;
    }
    if (G.mode !== 'end') finishLevel(false);
    return { win: G.result && G.result.win, t: G.time };
  },
  shop() {
    for (let guard = 0; guard < 40; guard++) {
      const opts = [['dmg', upCost('dmg')], ['rate', upCost('rate')], ['start', upCost('start')], ['weapon', SAVE.weapons[SAVE.equip] < 10 ? weaponCost(SAVE.equip) : 1e9]];
      if (SAVE.heroes[SAVE.hero]) opts.push(['hero', heroCost(SAVE.hero) * 1.5]);
      opts.sort((a, b) => a[1] - b[1]); const [k, c] = opts[0]; if (SAVE.coins < c) break;
      if (k === 'weapon') { SAVE.coins -= c; SAVE.weapons[SAVE.equip]++; } else if (k === 'hero') { SAVE.coins -= Math.round(c / 1.5); SAVE.heroes[SAVE.hero]++; } else { SAVE.coins -= c; SAVE.up[k]++; }
    }
  },
  run(levels) {
    levels = levels || 30; const backup = JSON.stringify(SAVE), out = {}; G.sim = true;
    try {
      for (const name in this.profiles) {
        SAVE = Store.defaults(); const pf = this.profiles[name], rows = [];
        for (let L = 1; L <= levels; L++) {
          let tries = 0, res;
          do { tries++; res = this.attempt(L, pf); this.shop(); checkUnlocks(); } while (!res.win && tries < 8);
          rows.push({ L, tries, win: res.win, t: Math.round(res.t) });
          if (!res.win) break;
        }
        out[name] = rows;
      }
    } finally { G.sim = false; SAVE = JSON.parse(backup); }
    const ok = [], txt = [];
    for (const name in out) txt.push(name.padEnd(8) + ' ' + out[name].map(r => r.L + ':' + r.tries + (r.win ? '' : 'x') + '(' + r.t + 's)').join(' '));
    const all1 = Object.values(out).every(r => r[0] && r[0].win && r[0].tries === 1);
    const med = out.moyen, medMax = Math.max(...med.map(r => r.tries)), medReach = med.length >= levels && med[med.length - 1].win;
    const bad = out.mauvais.filter(r => r.L > 5), badFail = bad.length ? bad.reduce((s, r) => s + r.tries - 1, 0) / bad.reduce((s, r) => s + r.tries, 0) : 1;
    const durs = [].concat(...Object.values(out).map(r => r.filter(x => x.win && x.L > 1).map(x => x.t)));
    const durOk = durs.filter(t => t >= 50 && t <= 90).length / Math.max(1, durs.length);
    ok.push(['Niveau 1 gagné par tous du premier coup', all1], ['Joueur moyen : jamais plus de 2 échecs d\u2019affilée (max ' + (medMax - 1) + ')', medMax <= 3 && medReach],
      ['Mauvais joueur : perd régulièrement après N5 (' + Math.round(badFail * 100) + ' % d\u2019échecs)', badFail >= .25], ['Durée des niveaux 50 à 90 s (' + Math.round(durOk * 100) + ' %)', durOk >= .8]);
    txt.push('', ...ok.map(([t, v]) => (v ? 'OK   ' : 'ÉCHEC ') + t));
    return { out, ok, text: txt.join('\n') };
  },
};

/* ================= Démarrage ================= */
try { Platform.init(); AN.session(); } catch (e) { }
setMuteIcon(); $('loading').classList.add('hide'); if (!SAVE.played) playCampaign(1); else { goMenu(); whatsNew(); } requestAnimationFrame(frame);
