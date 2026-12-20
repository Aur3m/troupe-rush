/* ================= Campagne : l'introduction de tout le jeu ================= */
// Niveaux spéciaux : grille (règle des voies), bataille contre une armée, duel, battle royale
const CAMP_SPECIAL = { 4: 'grid', 6: 'army', 8: 'duel', 12: 'mp', 15: 'grid' };
const CAMP_NAMES = { grid: 'Grille', army: 'Bataille', duel: 'Duel', mp: 'Battle royale', level: '' };
function campType(L) { if (CAMP_SPECIAL[L]) return CAMP_SPECIAL[L]; if (L > 15 && L % 5 === 0) return ['grid', 'duel', 'army', 'mp'][(L / 5) % 4]; return 'level'; }
function gridRank(L) { let n = 0; for (let l = 1; l <= L; l++) if (campType(l) === 'grid') n++; return n; }
const FOE_NAMES = ['Les orcs du Val Noir', 'La horde de Grisemoux', 'Les squelettes de Morteaux', 'Les gobelins des Ronces', 'La garde du Roi Pâle'];
function playCampaign(L) {
  L = L || SAVE.level; SAVE.played = 1; Store.save(SAVE);
  const t = campType(L);
  if (t === 'grid') { const n = gridRank(L); return startMaster({ L: Math.min(10, 1 + n * 2), camp: L, mechs: { feedback: 1, streak: n >= 2 ? 1 : 0, fog: n >= 2 ? 1 : 0 } }); }
  if (t === 'level') return startLevel(L, 'level');
  startLevel(L, t); G.camp = L;
}
function foeFor(plan, L) { // armée adverse d'un niveau Bataille, visible dès le départ pour s'y préparer
  const n = Math.max(20, Math.round((plan.medEnd || plan.bestEnd * .6) * .85)), dom = CLS[(L * 7) % 3], a = { sw: 0, ar: 0, sh: 0 };
  a[dom] = Math.round(n * .6); const o = CLS.filter(c => c !== dom); a[o[0]] = Math.round(n * .2); a[o[1]] = n - a[dom] - a[o[0]];
  return { name: FOE_NAMES[L % FOE_NAMES.length], N: n, army: a, alive: true, col: 0xc8372f };
}
function campStars(kind, v) { // ★ finir, ★★ bien jouer, ★★★ parfait
  if (kind === 'choices') return v.n === 0 ? 3 : 1 + (v.ok / v.n >= .75 ? 1 : 0) + (v.ok === v.n ? 1 : 0);
  if (kind === 'pct') return v >= .98 ? 3 : v >= .85 ? 2 : 1;
  if (kind === 'battle') return v >= .5 ? 3 : v >= .2 ? 2 : 1;
  if (kind === 'rank') return v === 1 ? 3 : 2;
  return 1;
}
function campWin(L, stars) { // niveau de campagne réussi
  SAVE.stars = SAVE.stars || {}; SAVE.stars[L] = Math.max(SAVE.stars[L] || 0, stars);
  if (L >= SAVE.level) { SAVE.level = L + 1; SAVE.wins++; SAVE.fails = { level: 0, count: 0 }; }
  Store.save(SAVE); return stars;
}
const totalStars = () => Object.values(SAVE.stars || {}).reduce((s, x) => s + x, 0);
/* Choix optimaux, combo et « sans faute » */
const countable = g => g.kind !== 'moving' && g.sides.length > 1 && g.sides.every(s => !s.o.mystery && !s.o.hidden && ['+', '-', 'x', '/'].includes(s.o.op) && !s.o.cls);
function initChoices(plan) { G.ch = { n: 0, ok: 0, total: plan.items.filter(it => it.t === 'gate' && it.kind !== 'moving' && it.sides.length > 1 && it.sides.every(s => !s.o.mystery && !s.o.hidden && ['+', '-', 'x', '/'].includes(s.o.op) && !s.o.cls)).length, err: null, sansFaute: false }; G.combo = 0; }
const COMBO_BONUS = { 3: .05, 5: .08, 10: .12, 15: .12, 20: .15 };
function choiceMade(g, side, goodChoice) {
  if (!G.ch || !countable(g)) return;
  G.ch.n++;
  if (goodChoice) {
    G.ch.ok++; G.combo++; Missions.ev('combo', G.combo);
    const b = COMBO_BONUS[G.combo]; if (b) { const k = Math.max(2, Math.round(G.N * b)); addTroops(k); showCombo(`Combo ${G.combo} · +${k}`); SFX.combo(G.combo); }
    else if (G.combo >= 2 && !G.sim) SFX.combo(G.combo);
  } else {
    if (!G.ch.err) { const best = g.sides.reduce((a, s) => sideValue(s.o, G.chBefore) > sideValue(a.o, G.chBefore) ? s : a); G.ch.err = { i: G.ch.n, took: opText(side.o), best: opText(best.o), bestN: Math.round(sideValue(best.o, G.chBefore)), gotN: Math.round(sideValue(side.o, G.chBefore)) }; }
    if (G.combo >= 3) showCombo('Combo perdu'); G.combo = 0;
  }
  if (G.ch.n === G.ch.total && G.ch.ok === G.ch.n && G.ch.total >= 3 && !G.ch.sansFaute) { G.ch.sansFaute = true; const k = Math.round(G.N * .15); addTroops(k); showCombo(`Sans faute · +${k}`); if (!G.sim) { flash('#ffe9a8', .3); burst(G.x, 2, G.d + 2, 0xffd84a, 40, 7); } }
}
const comboSpeed = () => 1 + Math.min(.25, (G.combo || 0) * .02);
const errText = e => e ? `Porte ${e.i} : ${e.best.replace(/\n.*/, '')} donnait ${fmtN(e.bestN)}, tu as pris ${e.took.replace(/\n.*/, '')} (${fmtN(e.gotN)})` : '';
const fogOn = () => (G.run === 'level' && G.L >= 15 && G.L % 3 === 0) || (G.run === 'endless' && G.d > 1200);
