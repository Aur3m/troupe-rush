/* ================= Mode Maîtrise : grille de chemins, score contre l'optimal =================
   Note de conception. Retenu : grille à 3 voies où l'on ne change que d'une voie par rangée (planifier un chemin, l'ordre
   des opérations compte), score contre le chemin optimal avec retour à chaque rangée, série de choix parfaits qui accélère,
   visibilité limitée, murs-contraintes, portes de culture générale, puzzle du jour. Écarté : séparer la troupe en deux
   (casse la lecture en une seconde), classement en ligne et fantôme (nécessitent un serveur). */
const MECHS = { fog: 'Visibilité limitée (3 rangées)', feedback: 'Retour «\u00a0Parfait\u00a0» / écart à l\u2019optimal', streak: 'Série parfaite qui accélère', walls: 'Murs-contraintes (« au moins N »)', quiz: 'Portes de culture générale', quizmix: 'Culture générale combinée au calcul (la bonne réponse vaut +15, une fausse ×3)', daily: 'Puzzle du jour (même pour tous)' };
const LANES = [-4, 0, 4], ROWGAP = 28;
const Master = {
  opt: {}, rows: [], objs: [], ri: 0, lane: -1, streak: 0, maxStreak: 0, best: 0, qShown: null,
  mechsFor(L) { const m = { feedback: 1 }; if (L >= 2) m.streak = 1; if (L >= 3) m.fog = 1; if (L >= 5) m.quiz = 1; return m; },
  applyRow(row, l, N) {
    if (row.t === 'wall') return N >= row.req ? N : Math.ceil(N / 2);
    if (row.t === 'quiz' && row.ops) return applyOp(N, row.ops[l], 99999);
    if (row.t === 'quiz') return l === row.right ? Math.min(99999, N * 2) : Math.ceil(N / 2);
    return applyOp(N, row.ops[l], 99999);
  },
  reach(lane) { return lane < 0 || (this.mechs && this.mechs.free) ? [0, 1, 2] : [lane - 1, lane, lane + 1].filter(l => l >= 0 && l < 3); },
  memo: new WeakMap(),
  bestFrom(rows, i, lane, N) { // programmation dynamique sur (rangée, voie, effectif), effectif plafonné à 999
    if (i >= rows.length) return N;
    let m = this.memo.get(rows); if (!m) this.memo.set(rows, m = new Map());
    const key = (i * 4 + lane + 1) * 100000 + N; const c = m.get(key); if (c !== undefined) return c;
    const row = rows[i]; let b = 0;
    if (row.t === 'wall') b = this.bestFrom(rows, i + 1, lane, this.applyRow(row, lane, N));
    else for (const l of this.reach(lane)) b = Math.max(b, this.bestFrom(rows, i + 1, l, this.applyRow(row, l, N)));
    m.set(key, b); return b;
  },
  greedy(rows, N0) { let N = N0, lane = -1; for (const r of rows) { if (r.t === 'wall') { N = this.applyRow(r, lane, N); continue; } let bl = -1, bv = -1; for (const l of this.reach(lane)) { const v = this.applyRow(r, l, N); if (v > bv) { bv = v; bl = l; } } N = bv; lane = bl; } return N; },
  genRows(seed, mechs, L, depth) {
    const R = mulberry32(seed), rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)], n = mechs.quizOnly ? 10 : Math.min(11, 6 + L);
    const p5 = (a, b) => 5 * Math.round(rr(a, b) / 5);
    const op = () => { const r = R(); return r < .45 ? { op: '+', v: p5(5, 20) } : r < .63 ? { op: 'x', v: R() < .85 ? 2 : 3 } : r < .88 ? { op: '-', v: p5(5, 20) } : { op: '/', v: 2 }; };
    const seen = SAVE.quizSeen || [], cats = !mechs.daily && SAVE.master && SAVE.master.cats, qs = QUIZ.filter(q => q.d <= Math.min(3, 1 + (L >> 2)) && (!cats || cats[q.c] !== false));
    let bestC = null;
    for (let tries = 0; tries < 80; tries++) {
      const rows = [];
      for (let i = 0; i < n; i++) {
        if (mechs.quizOnly || ((mechs.quiz || mechs.quizmix) && (mechs.mix ? i % 2 === 1 : i % 4 === 2))) { const dd = mechs.quizOnly ? (i < 4 ? 1 : i < 7 ? 2 : 3) : 0, used = rows.filter(r => r.q).map(r => r.q.id);
          let pool = (mechs.daily ? qs : qs.filter(q => !seen.includes(q.id))).filter(q => (!dd || q.d === dd) && !used.includes(q.id)); if (!pool.length) pool = qs.filter(q => !used.includes(q.id)); const q = pick(pool.length ? pool : qs), ans = [q.r, ...q.w].sort(() => R() - .5), row = { t: 'quiz', q, ans, right: ans.indexOf(q.r) };
          if (mechs.quizmix) { const wr = [{ op: 'x', v: 3 }, { op: '-', v: 10 }].sort(() => R() - .5); let k = 0; row.ops = ans.map((a, j) => j === row.right ? { op: '+', v: 15 } : wr[k++]); }
          rows.push(row); continue; }
        let ops = [op(), op(), op()]; if (!ops.some(o => o.op === '+')) ops[Math.floor(R() * 3)] = { op: '+', v: p5(10, 40) }; if (!ops.some(o => o.op === 'x')) ops[Math.floor(R() * 3)] = { op: 'x', v: 2 };
        rows.push({ t: 'ops', ops });
        if (mechs.walls && i === n - 3) rows.push({ t: 'wall', req: 0 });
      }
      const N0 = 10;
      if (mechs.quizOnly) { const o2 = N0 * Math.pow(2, rows.length); return { rows, opt: o2, greedy: o2, r: 1 }; } // pur savoir : pas de calcul à optimiser
      const w = rows.findIndex(r => r.t === 'wall'); if (w >= 0) { const pre = rows.slice(0, w), op_ = this.bestFrom(pre, 0, -1, N0), gp = this.greedy(pre, N0); rows[w].req = Math.max(5, 5 * Math.round((op_ > gp * 1.15 ? (gp + op_) / 2 : op_ * rr(.55, .8)) / 5)); } // le mur sanctionne le joueur qui ne planifie pas
      const g = this.greedy(rows, N0), opt2 = this.bestFrom(rows, 0, -1, N0);
      const c = { rows, opt: opt2, greedy: g, r: g / opt2 }, okN = opt2 >= 30 && opt2 <= 20000;
      if (okN && (L <= 1 ? c.r >= .6 && c.r <= .95 : c.r <= (mechs.mix ? .92 : .85))) return c;
      if (okN && (!bestC || c.r < bestC.r)) bestC = c;
    }
    if (bestC && (bestC.r <= .88 || depth >= 12)) return bestC;
    return this.genRows(seed + 7, mechs, L, (depth || 0) + 1) || bestC;
  },
  plan(opt) {
    this.opt = opt; const L = opt.L, mechs = opt.mechs || this.mechsFor(L);
    const seed = opt.daily ? hashStr('puzzle' + today()) : opt.labo || opt.cg ? (Math.random() * 1e9) | 0 : L * 104729 + 7;
    this.mechs = mechs; const g = this.genRows(seed, mechs, L); this.rows = g.rows; this.opt.optN = g.opt; this.opt.greedyN = g.greedy;
    const items = g.rows.map((r, i) => ({ t: 'mrow', d: 30 + i * ROWGAP, i }));
    const endD = 30 + g.rows.length * ROWGAP + 6;
    return { L, len: endD, items, endD, hpS: 1, theme: CONFIG.themes[(L + 2) % 5], bossType: null, endKind: null, master: true };
  },
  pathKey() { return this.opt.daily ? 'daily' + today() : this.opt.labo || this.opt.cg ? null : 'M' + this.opt.L; },
  start() {
    this.path = []; const P = SAVE.master && SAVE.master.paths, k = this.pathKey(); this.ghostPath = P && k && P[k];
    if (this.ghost) scene.remove(this.ghost); this.ghost = null;
    if (this.ghostPath && !G.sim) { this.ghost = new THREE.Mesh(soldierGeo.pistol, new THREE.MeshBasicMaterial({ color: 0x7dd3ff, transparent: true, opacity: .55 })); this.ghost.scale.setScalar(2.2); scene.add(this.ghost); }
    if (!G.sim) { this.lines = [-2, 2].map(x => { const m = new THREE.Mesh(bx(.12, .03, 160), mat(0xffffff, { basic: 1, transparent: true, opacity: .55 })); m.position.set(x, .03, 0); G.world.add(m); return m; }); }
    this.objs = []; this.ri = 0; this.lane = -1; this.streak = 0; this.maxStreak = 0; this.perfect = 0; this.qRight = 0; this.qTot = 0; G.N = 10; G.peakN = 10; syncCrowd(false); G.cnt.set(10); ENV.props.visible = true; },
  spawn(it) {
    const row = this.rows[it.i], o = { d: it.d, i: it.i, row, gates: [], labs: [] };
    if (row.t === 'wall') {
      o.g = grp(0, it.d); addMesh(bx(HW * 2, 2, .5), mat(0x5a6478), 0, 1, 0, o.g);
      o.labs.push(new Label('gate stat', 'Mur\nau moins ' + row.req));
    } else for (let l = 0; l < 3; l++) {
      const gr = grp(LANES[l], it.d), oo = row.t === 'quiz' ? { op: 'quiz' } : row.ops[l];
      const m = row.t === 'quiz' ? mysMat.clone() : gateMat(oo).clone(); m.userData.op = m.opacity;
      addMesh(bx(3.6, 2.6, .12), m, 0, 1.45, 0, gr); addMesh(bx(3.9, .2, .2), whiteMat, 0, 2.9, 0, gr);
      o.gates.push({ g: gr, m }); o.labs.push(new Label(row.t === 'quiz' ? 'quizA' : 'gate', row.t === 'quiz' ? row.ans[l] + (row.ops ? '\n' + opText(row.ops[l]) : '') : opText(oo)));
    }
    this.objs.push(o);
  },
  speedMul() { return (this.qPending ? .6 : 1) * (this.mechs.streak ? 1 + .06 * Math.min(10, this.streak) : 1); }, // ralenti pendant une question, le temps de lire
  update(dt) {
    if (this.ghost) { const gl = this.ghostPath[Math.min(this.ri, this.ghostPath.length - 1)]; this.gx = lerp(this.gx || 0, LANES[gl === undefined ? 1 : gl], Math.min(1, dt * 3)); this.ghost.position.set(this.gx, 0, -(G.d + G.R + 1.8)); }
    const reach = this.reach(this.lane), lo = LANES[reach[0]] - 1.6, hi = LANES[reach[reach.length - 1]] + 1.6;
    this.aim = reach.reduce((a, b) => Math.abs(LANES[b] - G.x) < Math.abs(LANES[a] - G.x) ? b : a, reach[0]);
    this.nextI = this.rows.findIndex((r, i) => i > this.ri && r.t !== 'wall');
    if (!G.sim && this.lines) for (const m of this.lines) m.position.z = -(G.d + 40);
    G.tx = clamp(G.tx, lo, hi); G.x = clamp(G.x, lo, hi);
    for (const o of this.objs) {
      if (o.done) continue;
      const vis = !this.mechs.fog || o.d - G.d < ROWGAP * 3 + 2;
      { const far = clamp((o.d - G.d - 22) / 40, 0, 1), k = 1 - .2 * far; o.labs.forEach((lb, l) => { if (vis) lb.place(o.row.t === 'wall' ? 0 : LANES[l], 3.7, o.d, (o.row.t === 'quiz' ? .8 : 1) * k); else lb.hide(); }); } /* rangées lointaines un peu plus petites : moins de chevauchement */
      if (o.g) o.g.visible = vis;
      // rangée en cours : voies inaccessibles éteintes ; rangée d'après : aperçu des voies atteignables depuis la voie visée
      o.gates.forEach((gt, l) => { gt.g.visible = vis; const ok = o.i === this.ri ? reach.includes(l) : o.i === this.nextI ? this.reach(this.aim).includes(l) : true; gt.m.opacity = ok ? gt.m.userData.op : (o.i === this.ri ? .06 : .16); o.labs[l].el.style.opacity = ok ? 1 : (o.i === this.ri ? .2 : .35); });
      if (G.d >= o.d) this.pass(o);
    }
    const qi = this.rows.findIndex((r, i) => r.t === 'quiz' && i >= this.ri && (30 + i * ROWGAP) - G.d < 34), q = this.rows[qi];
    this.qPending = !!q;
    if (!G.sim) {
      const el = $('quiz'), sp = el.querySelectorAll('.ans span');
      if (q && q !== this.qShown) {
        this.qShown = q; this.qAns = false; el.querySelector('.q').textContent = '❓ ' + q.q.q + (q.ops ? '' : '  (bonne réponse ×2, mauvaise ÷2)');
        q.ans.forEach((a, l) => { setRich(sp[l], a + (q.ops ? ' (' + opText(q.ops[l]) + ')' : '')); sp[l].className = ''; });
        el.classList.remove('hide'); $('toast').classList.add('hide');
      }
      if (q && !this.qAns) { const rq = qi === this.ri ? reach : [0, 1, 2]; sp.forEach((s, l) => s.classList.toggle('off', !rq.includes(l))); }
      if (!q && this.qShown && !this.qAns) el.classList.add('hide');
    }
  },
  pass(o) {
    o.done = true; for (const gt of o.gates) gt.g.visible = false; if (o.g) o.g.visible = false; o.labs.forEach(l => l.hide());
    const row = o.row, N = G.N;
    if (row.t === 'wall') {
      const after = this.applyRow(row, this.lane, N);
      this.path.push(this.lane < 0 ? 1 : this.lane);
      if (after < N) { loseTroops(N - after); floatText('🔒 ' + row.req, G.x, 2.6, G.d + 2, 'bad'); SFX.bad(); } else { floatText('✓', G.x, 2.6, G.d + 2, 'good'); SFX.good(); }
      this.ri++; return;
    }
    const reach = this.reach(this.lane), l = reach.reduce((a, b) => Math.abs(LANES[b] - G.x) < Math.abs(LANES[a] - G.x) ? b : a, reach[0]);
    const vals = reach.map(k => this.bestFrom(this.rows, o.i + 1, k, this.applyRow(row, k, N))), best = Math.max(...vals), mine = vals[reach.indexOf(l)];
    const after = this.applyRow(row, l, N); if (after > N) addTroops(after - N); else loseTroops(N - after);
    this.lane = l; this.ri = o.i + 1; this.path.push(l);
    if (row.t === 'quiz') {
      const ok = l === row.right; this.qTot++; if (ok) this.qRight++; if (!G.sim) { const el = $('quiz'), sp = el.querySelectorAll('.ans span'); this.qAns = true; sp.forEach((s, k) => { s.classList.remove('off'); s.className = k === row.right ? 'ok' : k === l ? 'ko' : 'off'; }); el.querySelector('.q').textContent = (ok ? '✓ Bonne réponse : ' : '✗ La réponse était : ') + row.q.r; clearTimeout(this.qT); this.qT = setTimeout(() => { el.classList.add('hide'); this.qAns = false; this.qShown = null; }, 1600); }
      if (!this.opt.daily) { SAVE.quizSeen = (SAVE.quizSeen || []).concat(row.q.id); const cat = QUIZ.filter(x => x.c === row.q.c); if (cat.every(x => SAVE.quizSeen.includes(x.id))) SAVE.quizSeen = SAVE.quizSeen.filter(id => QUIZ[id].c !== row.q.c); }
    }
    if (mine >= best) { this.streak++; this.perfect++; this.maxStreak = Math.max(this.maxStreak, this.streak); if (this.mechs.streak && this.streak === 2) Tips.on('mstreak'); if (this.mechs.feedback) floatText(this.streak >= 3 ? '★ ×' + this.streak : '★', G.x, 2.8, G.d + 3, 'gold'); SFX.good(); }
    else { this.streak = 0; if (this.mechs.feedback) floatText('−' + (best - mine), G.x, 2.8, G.d + 3, 'bad'); SFX.bad(); }
    flash(after >= N ? '#2b8cff' : '#ff3344', .2);
  },
  finish() {
    if (G.mode === 'end') return; G.mode = 'end';
    const pure = this.opt.cg === 'pure', opt = this.opt.optN, pct = pure ? this.qRight / Math.max(1, this.qTot) : Math.min(1, G.N / opt), grade = pct >= .99 ? 'S' : pct >= (pure ? .9 : .95) ? 'A' : pct >= (pure ? .7 : .85) ? 'B' : 'C';
    SAVE.master = SAVE.master || { lvl: 1, best: {}, daily: {} };
    const key = this.opt.daily ? 'daily' : this.opt.labo ? null : this.opt.cg ? 'cg' + this.opt.cg : this.opt.L; let rec = false;
    if (key === 'daily') { const t = today(); if (!SAVE.master.daily[t] || pct > SAVE.master.daily[t]) { SAVE.master.daily = { [t]: pct }; rec = true; } }
    else if (key) { if (!SAVE.master.best[key] || pct > SAVE.master.best[key]) { SAVE.master.best[key] = pct; rec = true; } if (typeof key === 'number' && grade !== 'C' && key >= SAVE.master.lvl) SAVE.master.lvl = key + 1; }
    if (rec && this.pathKey()) { SAVE.master.paths = SAVE.master.paths || {}; if (this.opt.daily) for (const k in SAVE.master.paths) if (k.startsWith('daily')) delete SAVE.master.paths[k]; SAVE.master.paths[this.pathKey()] = this.path; }
    if (this.ghost) { scene.remove(this.ghost); this.ghost = null; }
    const coins = this.opt.labo ? 0 : Math.round(20 + 60 * pct * pct + 5 * this.maxStreak); SAVE.coins += coins; Store.save(SAVE);
    AN.ev('master_end', { L: this.opt.L, pct: Math.round(pct * 100), labo: !!this.opt.labo });
    /* campagne : il faut un minimum pour passer. 2 étoiles tolèrent un ×2 raté (50 %), sauf sur les derniers niveaux de maîtrise */
    const late = (this.opt.L || 1) >= 7, th = pure ? [.34, .85, .98] : late ? [.25, .85, .98] : [.12, .5, .98], pass = pct >= th[0];
    if (this.opt.camp && pass) G.stars = campWin(this.opt.camp, pct >= th[2] ? 3 : pct >= th[1] ? 2 : 1);
    G.result = { win: this.opt.camp ? pass : grade !== 'C', coins, stars: this.opt.camp && pass ? G.stars : 0, camp: this.opt.camp, master: { th, pct, grade, opt, greedy: this.opt.greedyN, rec, quiz: pure ? [this.qRight, this.qTot] : null } };
    if (!G.sim) { $('quiz').classList.add('hide'); setTimeout(showEnd, 300); }
  },
};
function startMaster(opt) { Master.opt = opt; startLevel(opt.L, 'master'); }

/* ================= Écrans Maîtrise et Labo ================= */
function masterPanel(body, card, cards) {
  SAVE.master = SAVE.master || { lvl: 1, best: {}, daily: {} };
  const t = document.createElement('div'); t.className = 'howto';
  t.innerHTML = '<p><b>But :</b> finir avec le plus de soldats possible. Ta note compare ton total au meilleur total possible sur la même grille.</p>'
    + '<p><b>Règle :</b> 3 voies. À chaque rangée, tu restes dans ta voie ou tu passes à la voisine, jamais deux d\u2019un coup. Chaque porte choisie décide donc des portes que tu pourras prendre ensuite.</p>'
    + '<p><b>Le piège :</b> la plus grosse porte tout de suite n\u2019est pas toujours la bonne. Avec 10 soldats, +20 puis ×3 donne 90, mais ×3 puis +20 donne 50. Ajoute avant de multiplier.</p>'
    + '<p><b>Aide :</b> quand tu vises une porte, celles de la rangée suivante qui deviennent inaccessibles passent en gris. Après chaque rangée : «\u00a0Parfait\u00a0» ou ce que ton choix t\u2019a coûté.</p>'
    + '<p><b>Notes :</b> S\u00a0≥\u00a099\u00a0% · A\u00a0≥\u00a095\u00a0% · B\u00a0≥\u00a085\u00a0% · sinon C. Le fantôme bleu rejoue ton meilleur chemin.</p>'
    + '<p><b>Ce qui s\u2019ajoute :</b><br>M2 · série parfaite : la course accélère et rapporte plus<br>M3 · brouillard : 3 rangées visibles<br>M4 · murs «\u00a0au moins N\u00a0» : en dessous, tu perds la moitié<br>M5 · culture générale : bonne réponse ×2, mauvaise ÷2</p>'; body.appendChild(t);
  const cw = document.createElement('div'); cw.className = 'row'; SAVE.master.cats = SAVE.master.cats || {};
  for (const c in QCAT) { const b = document.createElement('button'); b.className = 'tab' + (SAVE.master.cats[c] !== false ? ' on' : ''); b.textContent = QCAT[c]; b.onclick = () => { SAVE.master.cats[c] = SAVE.master.cats[c] === false; if (Object.values(SAVE.master.cats).filter(v => v !== false).length === 0 && Object.keys(QCAT).every(k => SAVE.master.cats[k] === false)) SAVE.master.cats[c] = true; Store.save(SAVE); openPanel('master'); }; cw.appendChild(b); }
  const ch = document.createElement('div'); ch.className = 'hint'; ch.textContent = 'Catégories de culture générale (à partir de M5)'; body.appendChild(ch); body.appendChild(cw);
  const box = cards(), d = SAVE.master.daily[today()];
  box.appendChild(card('📅', 'Puzzle du jour', 'Le même pour tout le monde aujourd\u2019hui' + (d ? ' · ton record : ' + Math.round(d * 100) + ' %' : ''), 'Jouer', 'gold', () => startMaster({ L: 6, daily: 1, mechs: Object.assign(Master.mechsFor(6), { daily: 1 }) })));
  const cgb = k => { const v = SAVE.master.best[k]; return v === undefined ? '' : ' · record ' + Math.round(v * 100) + ' %'; };
  box.appendChild(card('📚', 'Culture générale', '10 questions de plus en plus dures. Voies libres. Bonne réponse ×2, mauvaise ÷2' + cgb('cgpure'), 'Jouer', 'gold', () => startMaster({ L: 8, cg: 'pure', mechs: { quizOnly: 1, free: 1, feedback: 1 } })));
  box.appendChild(card('🧮', 'Mixte', 'Une rangée sur deux est une question, avec la règle des voies : calcul et savoir' + cgb('cgmix'), 'Jouer', 'gold', () => startMaster({ L: 7, cg: 'mix', mechs: { quiz: 1, mix: 1, feedback: 1, streak: 1 } })));
  const teach = ['Apprendre la grille', 'Série parfaite', 'Brouillard', 'Murs-contraintes', 'Culture générale'];
  for (let L = 1; L <= SAVE.master.lvl; L++) {
    const b = SAVE.master.best[L], gr = b === undefined ? '' : b >= .99 ? 'S' : b >= .95 ? 'A' : b >= .85 ? 'B' : 'C';
    box.appendChild(card('🧠', 'Niveau M' + L + (teach[L - 1] ? ' : ' + teach[L - 1] : ''), b === undefined ? 'Pas encore joué' : 'Record ' + Math.round(b * 100) + ' %', gr ? '<b style="font-size:22px">' + gr + '</b>' : 'Jouer', b !== undefined ? 'done' : '', () => startMaster({ L })));
  }
}
function laboPanel(body) {
  SAVE.labo = SAVE.labo || { votes: {}, notes: {}, sel: {} };
  const t = document.createElement('div'); t.className = 'sub'; t.textContent = 'Teste chaque mécanique seule ou combinées, puis note-la.'; body.appendChild(t);
  const box = document.createElement('div'); box.className = 'cards'; body.appendChild(box);
  const all = Object.assign({ mp: 'Battle royale : 3 bots, éliminations, vols et emotes', duel: 'Duel avec échanges de soldats' }, MECHS);
  for (const k in all) {
    const c = document.createElement('div'); c.className = 'card'; c.style.flexDirection = 'column'; c.style.alignItems = 'stretch';
    const v = SAVE.labo.votes[k];
    c.innerHTML = `<b>${all[k]}</b><div class="row" style="justify-content:flex-start;gap:6px">
      ${k === 'mp' || k === 'duel' ? '' : `<label style="font-size:13px"><input type="checkbox" ${SAVE.labo.sel[k] ? 'checked' : ''}> combiner</label>`}
      <button class="tab" style="background:#3fa0ff" data-a="test">Tester</button>
      <button class="tab" style="background:${v === 1 ? '#22a845' : '#999'}" data-a="up">👍</button><button class="tab" style="background:${v === -1 ? '#d92b2b' : '#999'}" data-a="down">👎</button></div>
      <input type="text" placeholder="Commentaire" style="font-size:14px;padding:6px;border-radius:8px;border:1px solid #ccc;user-select:text;-webkit-user-select:text" value="${(SAVE.labo.notes[k] || '').replace(/"/g, '&quot;')}">`;
    const cb = c.querySelector('input[type=checkbox]'); if (cb) cb.onchange = () => { SAVE.labo.sel[k] = cb.checked; Store.save(SAVE); };
    c.querySelector('input[type=text]').onchange = e => { SAVE.labo.notes[k] = e.target.value.slice(0, 300); Store.save(SAVE); };
    c.querySelectorAll('button').forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'test') { if (k === 'mp' || k === 'duel') return startLevel(MP.lvl(), k); return startMaster({ L: 4, labo: 1, mechs: k === 'daily' ? Object.assign(Master.mechsFor(5), { daily: 1 }) : { feedback: k === 'feedback' ? 1 : 0, [k]: 1 }, short: 1 }); }
      SAVE.labo.votes[k] = a === 'up' ? 1 : -1; Store.save(SAVE); openPanel('labo');
    });
    box.appendChild(c);
  }
  const b = document.createElement('button'); b.className = 'btn g s'; b.textContent = 'Tester la combinaison cochée';
  b.onclick = () => { const m = { feedback: 1 }; for (const k in SAVE.labo.sel) if (SAVE.labo.sel[k]) m[k] = 1; startMaster({ L: 5, labo: 1, mechs: m }); }; body.appendChild(b);
  const rec = document.createElement('div'); rec.className = 'stats'; rec.style.fontSize = '14px';
  rec.innerHTML = '<b>Récapitulatif</b><br>' + Object.keys(all).map(k => `${SAVE.labo.votes[k] === 1 ? '👍' : SAVE.labo.votes[k] === -1 ? '👎' : '·'} ${all[k]}${SAVE.labo.notes[k] ? ' : « ' + SAVE.labo.notes[k].replace(/</g, '&lt;') + ' »' : ''}`).join('<br>');
  body.appendChild(rec);
}
// Test automatique : un bot glouton doit faire nettement moins bien que le chemin optimal
Master.test = function () { const out = []; for (let L = 1; L <= 10; L++) { const g = this.genRows(L * 104729 + 7, this.mechsFor(L), L); out.push('M' + L + ' optimal ' + g.opt + ', glouton ' + g.greedy + ' (' + Math.round(g.greedy / g.opt * 100) + ' %)'); } return out.join('\n'); };
