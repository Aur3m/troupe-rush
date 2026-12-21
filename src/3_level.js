/* ================= Génération procédurale ================= */
const STATS = WUPS;
function applyOp(N, o, cap) {
  cap = cap || CONFIG.maxTroops;
  switch (o.op) {
    case '+': return clamp(N + o.v, 0, Math.max(N, cap));
    case '-': return Math.max(0, N - o.v);
    case 'x': return Math.min(cap, N * o.v);
    case '/': return Math.ceil(N / o.v);
  }
  return N;
}
function opText(o) {
  if (o.mystery || o.hidden) return '?';
  if (o.op === 'stat') return STATS[o.stat].icon + ' +' + o.v + STATS[o.stat].u;
  if (o.op === 'conv') return `${o.v} ${clsIc(o.from)}<span class="arr">›</span>${clsIc(o.to)}`;
  if (o.op === '+' && o.cls) return `+${o.v} ${clsIc(o.cls)}`;
  if (o.op === 'atk') return '⚔ −' + o.v + ' %';
  if (o.op === 'steal') return '🧲 ' + o.v + ' %';
  if (o.op === '+') return o.v < 0 ? '−' + (-o.v) : '+' + o.v;
  if (o.op === '-') return '−' + o.v;
  if (o.op === 'x') return '×' + o.v;
  return '÷' + o.v;
}
const opGood = o => !o.mystery && !o.hidden && (o.op === 'stat' || o.op === 'lock' || o.op === 'atk' || o.op === 'steal' || o.op === 'conv' || (o.op === '+' && o.cls) || (o.op === '+' && o.v >= 0) || o.op === 'x');
const BOSS_ORDER = ['brute', 'tank', 'helico', 'spider', 'golem'];

function makeGen(o) {
  const R = mulberry32(o.seed), rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)];
  const fm = o.fm || 1, st = { d: 24, Nb: o.N0 || CONFIG.startTroops, Nw: o.N0 || CONFIG.startTroops, Nm: o.N0 || CONFIG.startTroops, cycle: 0, last: '', items: [], rivalDone: false, miniDone: false, nextMini: 450 };
  const Lx = () => o.endless ? o.L + st.d / 120 : o.L;
  const threat = () => 30 * Math.pow(1 + st.d / 150, 1.3); // infini : menace absolue qui ne suit plus la taille de la troupe
  const ramp = () => o.endless ? 1 + st.d / 1500 : 1; // infini : ennemis de plus en plus nombreux
  const U = f => Lx() >= INTRO[f] && !(o.mod === 'noWeapons' && (f === 'crate' || f === 'cbarrel'));
  const hpS = () => Math.pow(CONFIG.hpGrowth, Lx() - 1);
  const ne = () => Math.max(8, .4 * st.Nb);
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  // Élastique : une taille d'armée visée qui monte le long du niveau. Sous la cible, gros gains et ×2 fréquents ; au-dessus, petits gains et pertes plus lourdes.
  const Tpk = () => o.endless ? Math.min(900, 150 + st.d * .35) : clamp(160 + 16 * o.L, 180, 650);
  const tgt = () => o.endless ? Tpk() : 12 + (Tpk() - 12) * clamp(st.d / ((o.len || 500) * .7), 0, 1);
  const q = () => st.Nb / Math.max(10, tgt()); // un bon joueur suit le meilleur chemin : c'est lui qu'on garde dans la bande
  const plus = N => { const Q = q(), [lo, hi] = Q < .7 ? [.6, 1] : Q < 1.15 ? [.3, .55] : [.1, .25]; return { op: '+', v: clamp(r5(rr(lo, hi) * Math.max(N, 10)), 5, Math.max(20, r5(tgt() * .45))) }; };
  const minus = N => { const Q = q(); return { op: '-', v: clamp(r5((Q > 1.2 ? rr(.34, .54) : rr(.24, .44)) * Math.max(N, 10)), 5, 400) }; }; /* moins de ×2 : les mauvaises portes pèsent plus lourd */
  const noMul = () => st.Nb > 600 || R() < (q() < .6 ? 0 : q() < .9 ? .5 : q() < 1.2 ? .85 : 1); // ×2 rares quand l'armée grossit, jamais au-delà de 600
  const mul = N => { const Q = q(), m = { op: 'x', v: (Q < .4 && R() < .35) ? 3 : 2 }; if (Q >= .6) m.gold = true; return m; }; // un ×2 sur une grosse armée devient une porte dorée
  const div = () => ({ op: '/', v: R() < .75 ? 2 : 3 });
  const stat = () => { const k = pick(Object.keys(STATS)); return { op: 'stat', stat: k, v: STATS[k].v }; };
  const push = it => { if (o.mod === 'hidden' && it.t === 'gate') it.sides.forEach(s => s.o.hidden = true); st.items.push(it); return it; };
  function pair() {
    const N = st.Nb, r = R(), big = noMul(); let a, b;
    if (r < .28) { a = plus(N); b = minus(N); }
    else if (r < .48) { a = big ? plus(N) : mul(N); b = plus(N); }
    else if (r < .62) { a = big ? plus(N) : mul(N); b = div(); }
    else if (r < .78) { a = plus(N); b = div(); }
    else { a = big ? plus(N) : mul(N); b = minus(N); }
    if (U('stat') && R() < .25) b = stat();
    if ((o.mod === 'mp' || o.mod === 'duel') && R() < .2) b = o.mod === 'mp' && R() < .5 ? { op: 'steal', v: pick([10, 15, 20]) } : { op: 'atk', v: pick([20, 25, 30]) };
    if (classes() && R() < (o.mod === 'duel' || o.mod === 'mp' ? .35 : .2)) { b = clsOp(); if (b.cls === 'sw') b = plus(st.Nb); }
    if (a.op === b.op && a.v === b.v) b = minus(N);
    return R() < .5 ? [a, b] : [b, a];
  }
  const clsOp = () => { const to = pick(['ar', 'sh']); if (R() < .5) return { op: 'conv', from: 'sw', to, v: Math.max(5, Math.round(st.Nm * pick([.2, .3, .4]) / 5) * 5) }; return { op: '+', cls: pick(['ar', 'sh', 'ar', 'sh', 'sw']), v: Math.max(5, Math.round(plus(st.Nb).v * .6 / 5) * 5) }; };
  const classes = () => U('classes') || o.mod === 'duel' || o.mod === 'mp' || o.mod === 'army';
  const doors = () => { const x = R(), n = U('gate5') && x < .07 ? 5 : U('gate4') && x < .17 ? 4 : U('gate3') && x < .35 ? 3 : 2; return o.mod === 'duel' || o.mod === 'mp' ? Math.min(3, n) : n; }; // en duel et battle royale, la route ne s'élargit pas sur les pistes rivales
  function multi(n) { // n portes distinctes, au moins une bonne et une mauvaise
    const N = st.Nb, out = [], seen = {}, add = o => { const k = o.op + o.v; if (!seen[k]) { seen[k] = 1; out.push(o); } };
    add(plus(N)); add(noMul() ? plus(N) : mul(N)); add(R() < .5 ? minus(N) : div());
    for (let t = 0; out.length < n && t < 30; t++) add([plus, noMul() ? plus : mul, minus, div][Math.floor(R() * 4)](N));
    for (let v = 5; out.length < n; v += 5) add({ op: '+', v });
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  const best = ops => Math.max(...ops.map(x => x.op === 'stat' ? st.Nb : applyOp(st.Nb, x)));
  const worst = ops => Math.min(...ops.map(x => x.op === 'stat' ? st.Nw : applyOp(st.Nw, x)));
  // Nm : effectif attendu d'un joueur moyen (bon choix 72 % du temps), sert à dimensionner les ennemis
  function gate() { const b0 = st.Nb, w0 = Math.max(1, st.Nw); gate0(); st.Nm = clamp(st.Nm * Math.pow(st.Nb / Math.max(1, b0), .72) * Math.pow(Math.max(.05, st.Nw / w0), .28), 1, Math.max(1, st.Nb)); }
  function gate0() {
    const r = R();
    if (U('moving') && r < .08) {
      const g = R() < .5 ? mul(st.Nb) : plus(st.Nb);
      push({ t: 'gate', kind: 'moving', d: st.d, sides: [{ o: g }], amp: rr(2.6, 4), spd: rr(1.1, 1.8), ph: rr(0, 6) }); st.Nb = applyOp(st.Nb, g);
    } else if (U('charge') && r < .17) {
      const start = -clamp(Math.round(st.Nm * 1.1 + 15), 15, 300), other = R() < .5 ? plus(st.Nb) : mul(st.Nb);
      const sides = [{ o: { op: '+', v: start, charge: true } }, { o: other }]; if (R() < .5) sides.reverse();
      push({ t: 'gate', kind: 'pair', d: st.d, sides }); st.Nb = applyOp(st.Nb, other); st.Nw = applyOp(st.Nw, { op: '+', v: start });
    } else if (U('cyclic') && r < .27) {
      const mk = () => [plus(st.Nb), mul(st.Nb), minus(st.Nb)];
      const sides = [{ o: Object.assign({}, mk()[0], { cycle: mk(), ph: 0 }) }, { o: Object.assign({}, mk()[1], { cycle: mk(), ph: 1 }) }];
      sides.forEach(s => { s.o.op = s.o.cycle[s.o.ph].op; s.o.v = s.o.cycle[s.o.ph].v; delete s.o.gold; s.o.cycle.forEach(c => delete c.gold); }); /* une porte qui change de valeur n'est jamais dorée : sinon elle restait dorée en passant au négatif */
      push({ t: 'gate', kind: 'cyclic', d: st.d, sides, per: 1.2 });
      const all = sides[0].o.cycle.concat(sides[1].o.cycle); st.Nb = best(all); st.Nw = worst(all);
    } else if (false && r < .36) {
      const req = Math.min(600, r5(st.Nm * rr(.75, 1.1))), other = plus(st.Nm);
      const sides = [{ o: { op: 'lock', req, reward: { op: 'x', v: 2 } } }, { o: other }]; if (R() < .5) sides.reverse();
      push({ t: 'gate', kind: 'pair', d: st.d, sides });
      st.Nb = Math.max(st.Nb >= req ? applyOp(st.Nb, { op: 'x', v: 2 }) : 0, applyOp(st.Nb, other)); st.Nw = Math.min(Math.round(st.Nw * .65), applyOp(st.Nw, other));
    } else if (U('mystery') && r < .43) {
      const other = pair()[0], sides = [{ o: { op: '+', v: 0, mystery: true } }, { o: other }]; if (R() < .5) sides.reverse();
      push({ t: 'gate', kind: 'pair', d: st.d, sides }); st.Nb = Math.max(best([other]), st.Nb + 10); st.Nw = Math.min(worst([other]), Math.ceil(st.Nw / 2));
    } else {
      const n = doors(), trade = classes() && R() < (o.mod === 'duel' || o.mod === 'mp' ? .2 : .1);
      if (trade) { const p = plus(st.Nb), small = Math.max(5, Math.round(p.v * .6 / 5) * 5), ops = [p, { op: '+', cls: 'ar', v: small }, { op: '+', cls: 'sh', v: small }].sort(() => R() - .5); push({ t: 'gate', kind: 'multi', d: st.d, sides: ops.map(x => ({ o: x })) }); st.Nb += p.v; st.Nw += small; }
      else if (n > 2) { const ops = multi(n); push({ t: 'gate', kind: 'multi', d: st.d, sides: ops.map(o => ({ o })), half: n > 3 ? HW + (n - 3) * 2.2 : HW }); st.Nb = best(ops); st.Nw = worst(ops); }
      else if ((o.L >= INTRO.twin || o.endless || o.mod === 'duel' || o.mod === 'mp') && R() < .24) { /* deux bonnes portes : la meilleure vaut un bonus normal, pour ne pas appauvrir l'armée du niveau (à cheval, chaque + ne donne que sa moitié) */
        const p = plus(st.Nb).v, x = Math.max(10, p), y = Math.max(5, Math.min(x - 5, Math.round(p * .8 / 5) * 5)), ops = R() < .5 ? [{ op: '+', v: x }, { op: '+', v: y }] : [{ op: '+', v: y }, { op: '+', v: x }];
        push({ t: 'gate', kind: 'pair', d: st.d, sides: ops.map(o => ({ o })) }); st.Nb += x; /* l'armée « faible » de référence ne monte pas : sinon les ennemis suivants seraient taillés trop gros */
      }
      else {
        const [a, b] = pair(), gi = a.gold ? 0 : b.gold ? 1 : -1;
        if (gi >= 0 && st.d > 60) { const M = Math.max(6, Math.round(.28 * st.Nb)); push({ t: 'group', d: st.d - 9, x: gi ? 3 : -3, count: M, unitHp: enemyHp() * .8, cls: classes() ? pick(CLS) : undefined }); } // la porte dorée se mérite
        push({ t: 'gate', kind: 'pair', d: st.d, sides: [{ o: a }, { o: b }] }); st.Nb = best([a, b]); st.Nw = worst([a, b]);
      }
    }
  }
  const enemyHp = () => o.endless ? Math.max(2, .9 * threat()) : Math.max(2, CONFIG.enemyHp * ne() * hpS());
  function group(final) {
    const f = Math.min(CONFIG.groupFracMax, CONFIG.groupFrac + CONFIG.groupFracPerLvl * (Lx() - 1)) * rr(.85, 1.15) * fm * ramp();
    const M = Math.max(4, Math.round(Math.min(final ? .85 : o.endless ? 1.1 : .75, f * (final ? 1.25 : 1)) * Math.min(st.Nb, Math.max(st.Nm * 1.15, st.Nb * .45)))); // les foules ennemies suivent l'armée
    const Mx = o.endless ? Math.max(Math.round(threat() * rr(.75, 1.2)), M) : M;
    push({ t: 'group', d: st.d + 6, x: final ? 0 : rr(-2, 2), count: Mx, unitHp: enemyHp() * .8, final: !!final, cls: classes() ? pick(CLS) : undefined });
    st.Nb -= M; st.Nw -= M; st.Nm = Math.max(1, st.Nm - M);
  }
  function wave() {
    const E = Math.round(Math.min(CONFIG.waveMax, (CONFIG.waveBase + CONFIG.wavePerLvl * (Lx() - 1)) * (o.endless ? 1 : 1 + clamp(st.Nb / 300, 0, .9))) * rr(.85, 1.15) * Math.min(1.3, fm) * ramp()); // plus l'armée est grosse, plus la vague est fournie
    const types = ['basic', 'basic'].concat(U('runner') ? ['runner'] : [], U('bomber') ? ['bomber'] : [], U('shield') ? ['shield'] : [], U('shooter') ? ['shooter'] : [], U('flyer') ? ['flyer'] : []);
    const en = []; let flag = false;
    for (let i = 0; i < E; i++) {
      let type = pick(types); if (type === 'shooter' && en.filter(e => e.type === 'shooter').length >= 3) type = 'basic';
      en.push({ type, x: rr(-HW + 1, HW - 1), dOff: Math.floor(i / 5) * 2.2 + rr(0, 1.2) });
    }
    if (!o.endless && st.d < 110) en.length = Math.min(en.length, Math.max(6, Math.round(Math.min(st.Nm * .9, Math.max(1, st.Nw) * 1.5)))); // début de niveau : une vague ne balaie pas une petite armée en quelques secondes (tirages inchangés pour la suite)
    if (U('tank')) { const nt = 1 + (Lx() >= 12 ? 1 : 0); for (let i = 0; i < nt; i++) en.push({ type: 'tank', x: rr(-3, 3), dOff: rr(4, 9) }); }
    if (U('flag') && R() < .6) { en.push({ type: 'flag', x: rr(-3, 3), dOff: rr(3, 6) }); flag = true; }
    push({ t: 'wave', d: st.d + 8, hp: enemyHp(), enemies: en });
    if (U('xbarrel') && R() < .5) push({ t: 'barrel', d: st.d + 5, x: rr(-4, 4) });
    st.Nb -= Math.round((.06 + (flag ? .03 : 0)) * st.Nb + 1); st.Nw -= Math.round(.25 * st.Nw + 2); st.Nm = Math.max(1, st.Nm * .88);
  }
  function crate() {
    const ks = Object.keys(WUPS), hp = CONFIG.crateHp * ne() * hpS();
    if (R() < .6) { const u1 = pick(ks); let u2 = pick(ks); if (u2 === u1) u2 = ks[(ks.indexOf(u1) + 1) % ks.length]; push({ t: 'crate', d: st.d + 4, x: -3, u: u1, hp }); push({ t: 'crate', d: st.d + 4, x: 3, u: u2, hp }); }
    else push({ t: 'crate', d: st.d + 4, x: rr(-3.5, 3.5), u: pick(ks), hp: hp * .8 });
  }
  function obstacle() {
    const ks = ['saw', 'bar', 'wall', 'pit', 'roller', 'hammer', 'bridge', 'conv', 'slider'].filter(U);
    const k = pick(ks.length ? ks : ['saw']), d = st.d + 4;
    if (k === 'saw') push({ t: 'saw', d, amp: rr(2.5, 4.5), spd: rr(1.3, 2.2), ph: rr(0, 6) });
    if (k === 'bar') push({ t: 'bar', d, x: pick([-2.6, 0, 2.6]), w: rr(1.4, 2.4) * (R() < .5 ? -1 : 1) });
    if (k === 'wall') push({ t: 'wall', d, gx: rr(-3.5, 3.5), gw: Math.max(2.4, 4.2 - Lx() * .06) });
    if (k === 'pit') push({ t: 'pit', d: d - 2, side: R() < .5 ? -1 : 1, len: rr(14, 22), w: rr(1.8, 2.8) });
    if (k === 'roller') push({ t: 'roller', d, amp: rr(3, 4.5), spd: rr(1, 1.7), ph: rr(0, 6) });
    if (k === 'hammer') push({ t: 'hammer', d, spd: rr(1.5, 2.2), ph: rr(0, 6) });
    if (k === 'bridge') push({ t: 'bridge', d, len: 14, safe: Math.floor(R() * 3) });
    if (k === 'conv') { const dir = R() < .5 ? -1 : 1; push({ t: 'conv', d: d - 4, len: 18, dir }); push({ t: 'pit', d: d + 2, side: dir, len: 12, w: 2.2 }); }
    if (k === 'slider') push({ t: 'slider', d, gw: 3.8, amp: rr(2, 3.2), spd: rr(.9, 1.5), ph: rr(0, 6) });
    st.Nb -= Math.round(.05 * st.Nb + 1); st.Nw -= Math.round(.2 * st.Nw + 2); st.Nm = Math.max(1, st.Nm * .9);
  }
  function rival() {
    st.rivalDone = true; const d0 = st.d;
    st.d = d0 + 12; gate(); st.d = d0 + 34; gate(); push({ t: 'coins', d: d0 + 44, x0: -3, x1: 3, n: 8 });
    const f = Math.min(CONFIG.groupFracMax, CONFIG.groupFrac + CONFIG.groupFracPerLvl * (Lx() - 1)) * fm;
    const M = o.endless ? Math.round(threat() * 1.1) : Math.max(10, Math.round(Math.min(.7, f * 1.1) * Math.min(st.Nb, st.Nm * 1.15))), a = r5(M * .15), b = r5(M * .2);
    push({ t: 'rival', d: d0, len: 64, ops: [{ op: '+', v: a }, { op: 'x', v: 2 }, { op: '+', v: b }], count0: Math.max(4, Math.round((M - b) / 2 - a)) });
    push({ t: 'group', d: d0 + 70, x: 0, count: 0, rivalOf: true, unitHp: enemyHp() * .8 });
    st.Nb -= M; st.Nw -= M; st.Nm = Math.max(1, st.Nm - M); st.d = d0 + 70;
  }
  function extras() {
    if (R() < .6) { const x0 = rr(-4, 4); push({ t: 'coins', d: st.d + 6, x0, x1: clamp(x0 + rr(-4, 4), -4.5, 4.5), n: 5 + Math.floor(R() * 4) }); }
    if (U('power') && R() < .22) push({ t: 'power', d: st.d + 9, x: rr(-4, 4), p: pick(Object.keys(POWERS)) });
    if (U('cage') && R() < .3 / ramp()) { const n = Math.round(clamp(.25 * st.Nb, 5, 60)); push({ t: 'cage', d: st.d + 11, x: R() < .5 ? -3.6 : 3.6, hp: CONFIG.crateHp * .6 * ne() * hpS(), n }); st.Nb += n; st.Nm += n * .7; }
    if (U('cbarrel') && R() < .25 / ramp()) {
      const c = R() < .5 ? { k: 'troops', n: Math.round(clamp(.3 * st.Nb, 6, 80)) } : R() < .5 ? { k: 'power', p: pick(Object.keys(POWERS)) } : { k: 'wup', u: pick(Object.keys(WUPS)) };
      push({ t: 'cbarrel', d: st.d + 12, x: rr(-4, 4), hp: CONFIG.crateHp * .5 * ne() * hpS(), c }); if (c.k === 'troops') { st.Nb += c.n; st.Nm += c.n * .7; }
    }
  }
  return {
    st, hpS, Lx,
    until(dEnd, perkFr, len) {
      while (st.d < dEnd) {
        const nG = st.cycle === 0 ? 2 : (R() < .55 ? 1 : 2);
        if (U('chain') && R() < .15) { for (let k = 0; k < 3; k++) { gate(); st.d += 7; } st.d += 10; }
        else for (let g = 0; g < nG && st.d < dEnd; g++) { gate(); extras(); st.d += rr(17, 22); }
        if (st.d >= dEnd) break;
        if (perkFr && perkFr.length && st.d / len >= perkFr[0] && U('perk')) { perkFr.shift(); push({ t: 'perk', d: st.d }); st.d += 16; }
        if ((o.endless && st.d > st.nextMini) || (!o.endless && U('mini') && !st.miniDone && st.d / len > .55)) { /* course infinie : un champion tous les 350 m à partir de 450 m, quel que soit le niveau du joueur */
          st.miniDone = true; st.nextMini += 350; push({ t: 'wave', d: st.d + 8, hp: enemyHp(), enemies: [{ type: o.endless ? 'champ' : 'mini', x: 0, dOff: 0 }] });
          st.Nb -= Math.round(.1 * st.Nb); st.Nw -= Math.round(.3 * st.Nw); st.d += 28; continue;
        }
        const opts = (o.endless ? ['group', 'group', 'wave'] : ['group', 'wave']).concat(U('crate') ? ['crate'] : [], ['saw', 'bar', 'wall', 'pit', 'roller', 'hammer', 'bridge', 'conv', 'slider'].some(U) ? ['obst', 'obst'] : [], U('rival') && !st.rivalDone && (o.endless || st.d / len > .3) ? ['rival', 'rival'] : []).filter(x => x !== st.last);
        const c = st.cycle === 1 && U('crate') && o.L <= 3 ? 'crate' : pick(opts); st.last = c;
        if (c === 'group') group(); else if (c === 'wave') wave(); else if (c === 'crate') crate(); else if (c === 'rival') rival(); else obstacle();
        st.d += rr(22, 28); st.cycle++; st.Nb = Math.max(1, st.Nb);
        if (o.endless && st.cycle % 6 === 0) st.rivalDone = false;
      }
    },
    finish(L) {
      let endD, bossHp = 0, bossType = null;
      if (U('boss') && o.mod !== 'mp' && o.mod !== 'duel' && o.mod !== 'army') {
        endD = st.d + 14; bossType = BOSS_ORDER[(L - 3) % BOSS_ORDER.length];
        bossHp = 2.6 * ne() * CONFIG.bossTime * hpS() * fm * (o.mod === 'bossOnly' ? 1.6 : 1);
        push({ t: 'boss', d: endD, hp: bossHp, refN: Math.max(10, st.Nb), type: bossType });
        st.Nb -= Math.round(.15 * st.Nb); st.Nw -= Math.round(.4 * Math.max(st.Nw, 0) + 5);
      } else if (o.mod === 'mp' || o.mod === 'duel' || o.mod === 'army') endD = st.d + 6; // le combat final remplace la dernière foule
      else { group(true); endD = st.items[st.items.length - 1].d; }
      const kinds = ['stairs'].concat(L >= INTRO.castle ? ['castle'] : [], L >= INTRO.tower ? ['tower'] : []);
      const kind = L === INTRO.castle ? 'castle' : L === INTRO.tower ? 'tower' : kinds[L % kinds.length];
      push({ t: 'end', kind, d: endD + 12, base: Math.max(1, Math.round(Math.max(st.Nb, 8) / 16)), hp: Math.max(12, Math.round(Math.max(st.Nb, 10) * .7)) });
      return { endD, bossType, kind };
    },
  };
}
// Niveau 1 calibré : plus de 100 soldats avant 20 s, impossible à perdre
function level1Plan() {
  const g = (d, a, b) => ({ t: 'gate', kind: 'pair', d, sides: [{ o: a }, { o: b }] }), P = v => ({ op: '+', v }), X = v => ({ op: 'x', v });
  const items = [
    g(22, P(20), P(10)), { t: 'coins', d: 30, x0: -3, x1: 3, n: 6 }, g(42, X(2), P(15)), g(62, P(20), X(2)),
    { t: 'coins', d: 72, x0: 3, x1: -3, n: 7 }, { t: 'group', d: 92, x: 0, count: 12, unitHp: 4 }, g(112, X(2), P(30)),
    { t: 'wave', d: 140, hp: 5, enemies: [0, 1, 2, 3, 4, 5].map(i => ({ type: 'basic', x: -4 + i * 1.6, dOff: (i % 2) * 1.5 })) },
    g(168, P(40), X(2)), { t: 'coins', d: 180, x0: -4, x1: 4, n: 8 }, { t: 'group', d: 205, x: 1, count: 35, unitHp: 6 },
    g(232, X(2), P(50)), { t: 'coins', d: 245, x0: 2, x1: -2, n: 6 }, { t: 'group', d: 275, x: 0, count: 60, unitHp: 8, final: true },
    { t: 'end', kind: 'stairs', d: 287, base: 6, hp: 30 },
  ];
  return { L: 1, len: 275, items, endD: 275, hpS: 1, theme: CONFIG.themes[0], bossType: null, endKind: 'stairs', bestEnd: 100, worstEnd: 40 };
}
// Ajuste la difficulté : meilleure suite de choix => victoire avec marge, pire suite => défaite
function genLevel(L, opt) {
  opt = opt || {};
  if (L === 1 && !opt.mod) return level1Plan();
  const seed = opt.seed || L * 7919 + 17;
  const len = opt.mod === 'bossOnly' ? 160 : Math.min(CONFIG.levelMaxLen, CONFIG.levelBaseLen + L * CONFIG.levelLenPerLvl);
  let fm = 1, plan = null;
  for (let a = 0; a < 16; a++) {
    const gen = makeGen({ L, seed, fm, mod: opt.mod, N0: opt.N0, len });
    gen.until(len, L >= 4 ? [.33, .68] : L >= 3 ? [.5] : [], len);
    const f = gen.finish(L);
    plan = { L, len, items: gen.st.items.sort((a, b) => a.d - b.d), endD: f.endD, hpS: gen.hpS(), bossType: f.bossType, endKind: f.kind, bestEnd: gen.st.Nb, worstEnd: gen.st.Nw, medEnd: gen.st.Nm, mod: opt.mod,
      theme: CONFIG.themes[(opt.seed ? opt.seed % 5 : L - 1) % CONFIG.themes.length] }; // un décor différent à chaque niveau
    if (plan.bestEnd < 8) fm *= .88; else if (plan.worstEnd > 0) fm *= 1.12; else break;
  }
  return plan;
}
function endlessPlan() {
  const gen = makeGen({ L: Math.max(6, SAVE.level), seed: (Math.random() * 1e9) | 0, fm: 1, endless: true });
  gen.until(600);
  return { L: 0, endless: true, gen, len: 1e9, items: gen.st.items.sort((a, b) => a.d - b.d), endD: 1e9, hpS: 1, theme: CONFIG.themes[Math.floor(Math.random() * 5)], bossType: null, endKind: null };
}
const CHALLENGE_MODS = [{ id: 'hidden', name: 'Portes cachées' }, { id: 'bossOnly', name: 'Boss express' }, { id: 'noWeapons', name: 'Sans améliorations d\u2019arme, dégâts +25 %' }];
function challengeInfo() { const d = today(), h = hashStr(d); return { date: d, seed: h % 100000 + 7, mod: CHALLENGE_MODS[h % CHALLENGE_MODS.length], L: Math.max(6, SAVE.level) }; }
