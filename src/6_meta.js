/* ================= Missions quotidiennes ================= */
const r5 = v => Math.max(5, Math.round(v / 5) * 5);
const MISSION_POOL = [
  { id: 'kill', ev: 'kill', t: n => `Éliminer ${n} ennemis`, n: L => r5(150 + L * 25) },
  { id: 'mult', ev: 'mult', t: n => `Passer ${n} portes ×`, n: L => Math.min(12, 4 + (L / 3 | 0)) },
  { id: 'win', ev: 'win', t: n => `Gagner ${n} niveaux`, n: () => 3 },
  { id: 'coin', ev: 'coin', t: n => `Ramasser ${n} pièces sur la route`, n: L => r5(60 + L * 5) },
  { id: 'skill', ev: 'skill', t: n => `Utiliser ${n} fois la compétence du héros`, n: () => 3, lvl: 4 },
  { id: 'crate', ev: 'crate', t: n => `Ouvrir ${n} caisses d'amélioration`, n: () => 5 },
  { id: 'cage', ev: 'cage', t: n => `Libérer ${n} cages d'otages`, n: () => 3, lvl: 4 },
  { id: 'combo', ev: 'combo', t: n => `Atteindre un combo ×${n}`, n: () => 5, max: true },
  { id: 'boss', ev: 'boss', t: n => `Vaincre ${n} boss`, n: () => 2, lvl: 3 },
  { id: 'rocket', ev: 'winRocket', t: () => 'Gagner un niveau au lance-roquettes', n: () => 1, need: () => SAVE.weapons.rocket > 0 },
  { id: 'evo', ev: 'evo', t: () => 'Faire évoluer ton arme', n: () => 1, lvl: 7 },
];
const Missions = {
  ensure() {
    const t = today(); if (SAVE.missions.date === t) return;
    const R = mulberry32(hashStr('m' + t)), pool = MISSION_POOL.filter(m => SAVE.level >= (m.lvl || 0) && (!m.need || m.need())), list = [];
    while (list.length < 3 && pool.length) { const m = pool.splice(Math.floor(R() * pool.length), 1)[0]; list.push({ id: m.id, goal: m.n(SAVE.level), prog: 0, claimed: false }); }
    SAVE.missions = { date: t, list };
  },
  ev(type, n) {
    if (G.sim || !unlocked('quests')) return; this.ensure();
    for (const m of SAVE.missions.list) {
      const P = MISSION_POOL.find(p => p.id === m.id); if (!P || P.ev !== type || m.prog >= m.goal) continue;
      m.prog = Math.min(m.goal, P.max ? Math.max(m.prog, n || 1) : m.prog + (n || 1));
      if (m.prog >= m.goal) toast('Mission terminée : ' + P.t(m.goal));
    }
  },
  claimable() { if (!unlocked('quests')) return 0; this.ensure(); return SAVE.missions.list.filter(m => m.prog >= m.goal && !m.claimed).length; },
  claim(m) { if (m.prog < m.goal || m.claimed) return; m.claimed = true; const c = 60 + SAVE.level * 5; SAVE.coins += c; Road.addXp(15); Store.save(SAVE); toast('+' + c + ' pièces, +15 XP de route'); },
};

/* ================= Récompense quotidienne (7 jours) ================= */
const DAILY = [{ c: 50 }, { k: 1 }, { c: 100 }, { s: 0 }, { c: 150 }, { k: 2 }, { c: 300, s: 1 }];
const Daily = {
  state() {
    const t = today(), last = SAVE.daily.last;
    if (last === t) return { can: false, idx: (SAVE.daily.streak - 1) % 7, streak: SAVE.daily.streak };
    const missed = last ? Math.max(0, dayNum(t) - dayNum(last) - 1) : 0, streak = Math.max(0, SAVE.daily.streak - missed);
    return { can: true, idx: streak % 7, streak, missed };
  },
  claim() {
    const s = this.state(); if (!s.can) return; const r = DAILY[s.idx]; let msg = [];
    if (r.c) { SAVE.coins += r.c; msg.push('+' + r.c + ' pièces'); } if (r.k) { SAVE.keys += r.k; msg.push('+' + r.k + ' clé' + (r.k > 1 ? 's' : '')); }
    if (r.s !== undefined) msg.push(grantSkin(r.s));
    SAVE.daily = { last: today(), streak: s.streak + 1 }; Store.save(SAVE); toast('Jour ' + (s.idx + 1) + ' : ' + msg.join(', ')); SFX.pick();
  },
};
function rewardIcon(r) { return r.s !== undefined ? (r.s ? '✨' : '🎨') : r.k ? '🗝' : '🪙'; }
function rewardTxt(r) { return r.s !== undefined ? (r.s ? 'Skin rare' : 'Skin') : r.k ? r.k + ' clé' + (r.k > 1 ? 's' : '') : r.c; }

/* ================= Skins ================= */
function grantSkin(rarity) {
  const pool = SKINS.filter(s => !SAVE.skins.owned[s.id] && (s.rare || 0) <= rarity && (s.rare || 0) >= Math.max(0, rarity - 1));
  if (!pool.length) { SAVE.coins += 200; return '+200 pièces (album complet)'; }
  const s = pool[Math.floor(Math.random() * pool.length)]; SAVE.skins.owned[s.id] = 1; Store.save(SAVE); return 'skin « ' + s.name + ' »';
}
function equipSkin(s) {
  if (!SAVE.skins.owned[s.id]) return;
  if (s.t === 'color') SAVE.skins.color = s.id; else if (s.t === 'helm') SAVE.skins.helm = s.id; else SAVE.skins.trail = s.id;
  Store.save(SAVE); buildSoldierGeos(); SFX.click();
}

/* ================= Coffres ================= */
const Chests = {
  open() {
    if (SAVE.keys < 3) return null; SAVE.keys -= 3;
    const L = SAVE.level, base = 30 + L * 8, list = [];
    for (let i = 0; i < 6; i++) list.push({ c: Math.round(base * (.6 + Math.random() * 1.4)) });
    list.push({ c: base * 5, big: 1 }, { s: Math.random() < .25 ? 1 : 0 }, { k: 1 });
    list.sort(() => Math.random() - .5); Store.save(SAVE);
    return { list, picks: 0 };
  },
  take(r) { let m = ''; if (r.c) { SAVE.coins += r.c; m = '+' + r.c + ' 🪙'; } if (r.k) { SAVE.keys += r.k; m = '+1 🗝'; } if (r.s !== undefined) m = '🎨 ' + grantSkin(r.s); Store.save(SAVE); return m; },
};

/* ================= Route des récompenses (saison de 28 jours) ================= */
const Road = {
  tiers: Array.from({ length: 30 }, (_, i) => i === 29 ? { s: 2 } : i % 5 === 4 ? { s: i > 15 ? 1 : 0 } : i % 3 === 2 ? { k: 1 } : { c: 80 + i * 10 }),
  cost: 60,
  season() {
    const t = dayNum(today());
    if (!SAVE.road.start || t - SAVE.road.start >= 28) SAVE.road = { start: t, xp: 0, claimed: [] };
    return 28 - (t - SAVE.road.start);
  },
  addXp(x) { if (G.sim || !unlocked('road')) return; this.season(); SAVE.road.xp += x; },
  reached() { this.season(); return Math.min(30, Math.floor(SAVE.road.xp / this.cost)); },
  claimable() { if (!unlocked('road')) return 0; const r = this.reached(); let n = 0; for (let i = 0; i < r; i++) if (!SAVE.road.claimed.includes(i)) n++; return n; },
  claim(i) { if (i >= this.reached() || SAVE.road.claimed.includes(i)) return; SAVE.road.claimed.push(i); const r = this.tiers[i]; let m = '';
    if (r.c) { SAVE.coins += r.c; m = '+' + r.c + ' pièces'; } if (r.k) { SAVE.keys += r.k; m = '+1 clé'; } if (r.s !== undefined) m = grantSkin(r.s); Store.save(SAVE); toast('Palier ' + (i + 1) + ' : ' + m); SFX.pick(); },
};

/* ================= Caserne : pièces en ton absence ================= */
const Barracks = {
  rate() { return 20 + 4 * SAVE.level; },
  amount() { if (!unlocked('barracks')) { SAVE.barracks.last = now(); return 0; } const h = Math.min(CONFIG.offlineCap, Math.max(0, now() - SAVE.barracks.last) / 3600000); return Math.floor(h * this.rate()); },
  claim() { const a = this.amount(); if (a <= 0) return; SAVE.coins += a; SAVE.barracks.last = now(); Store.save(SAVE); toast('Caserne : +' + a + ' pièces'); SFX.coin(); },
};

/* ================= Héros et armurerie ================= */
const heroCost = h => Math.round(120 * Math.pow(1.55, (SAVE.heroes[h] || 1) - 1));
const weaponCost = w => SAVE.weapons[w] ? Math.round(60 * Math.pow(1.5, SAVE.weapons[w] - 1)) : CONFIG.weapons[w].cost;
function checkUnlocks() {
  const msgs = [];
  for (const h in CONFIG.heroes) if (SAVE.level >= CONFIG.heroes[h].unlock && !SAVE.heroes[h]) { SAVE.heroes[h] = 1; if (h === 'sarge' || !SAVE.heroes[SAVE.hero]) SAVE.hero = h; msgs.push('Nouveau héros : ' + CONFIG.heroes[h].name); SAVE.seen.heroes = false; }
  for (const f in FEATURES) if (unlocked(f) && SAVE.seen[f] === undefined) { SAVE.seen[f] = false; msgs.push('Débloqué : ' + FEATURES[f].name); AN.ev('unlock', { f }); }
  if (msgs.length) { Store.save(SAVE); toast(msgs.slice(0, 3).join(' · ') + (msgs.length > 3 ? ' · …' : ''), 3500); }
}
function badgeFor(f) {
  if (SAVE.seen[f] === false) return 'Nouveau';
  if (f === 'quests') { const n = Missions.claimable() + (Daily.state().can ? 1 : 0) + (unlocked('road') && SAVE.challenge.date !== today() ? 1 : 0); return n || ''; }
  if (f === 'chests') return SAVE.keys >= 3 ? '!' : '';
  if (f === 'road') return Road.claimable() || '';
  if (f === 'barracks') return Barracks.amount() >= Barracks.rate() ? '!' : '';
  if (f === 'shop') { const can = Object.keys(CONFIG.upgrades).some(k => SAVE.coins >= upCost(k)); return can ? '!' : ''; }
  return '';
}
// Objectif le plus proche à montrer en fin de niveau
function nextGoal() {
  const g = [];
  if (unlocked('chests')) g.push([SAVE.keys % 3 / 3, `🗝 Coffres : ${SAVE.keys}/3 clés`]);
  if (unlocked('quests')) { Missions.ensure(); for (const m of SAVE.missions.list) if (!m.claimed) { const P = MISSION_POOL.find(p => p.id === m.id); g.push([m.prog / m.goal, `📅 ${P.t(m.goal)} : ${m.prog}/${m.goal}`]); } }
  if (unlocked('road')) { const x = SAVE.road.xp % Road.cost; g.push([x / Road.cost, `🏁 Route : palier ${Road.reached() + 1}, ${x}/${Road.cost} XP`]); }
  const up = Object.keys(CONFIG.upgrades).map(k => SAVE.coins >= upCost(k) ? [.995, `🛒 Amélioration disponible : ${CONFIG.upgrades[k].name}`] : [SAVE.coins / upCost(k), `🛒 ${CONFIG.upgrades[k].name} : ${SAVE.coins}/${upCost(k)} pièces`]);
  if (unlocked('shop')) g.push(up.sort((a, b) => b[0] - a[0])[0]);
  const open = g.filter(x => x[0] < 1).sort((a, b) => b[0] - a[0]);
  return open.length ? open[0][1] : '';
}
function noveltyFor(L) {
  let t = NOVELTY[L] || '';
  if (!t && L >= 3 && L <= 7) t = 'Nouveau boss';
  return t;
}
