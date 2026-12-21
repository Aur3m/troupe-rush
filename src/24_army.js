/* ================= Nouvelle armée : rôles des classes, barils, effets de croissance ================= */
// Archers : seuls à tirer. Épées : frappent au contact (ennemis, barils). Boucliers : réduisent les pertes.
const armyShare = c => { const A = G.army, s = A ? armyN(A) : 0; return s > 0 ? A[c] / s : 0; };
function shieldMul() { return 1 - .45 * armyShare('sh'); }
function swordMul() { return 1 + .5 * armyShare('sw'); }
const LIVE_RUN = () => G.run === 'mp' || G.run === 'duel'; // en duel et battle royale : effets courts, ni ralenti ni caméra qui bouge

/* Soldats affichés selon la qualité : au-delà, ils fusionnent en vétérans et colosses */
const FUSE_Q = { low: 110, mid: 190, high: 300 };
function fuseSync() { CONFIG.fuse.base = FUSE_Q[Quality.level()] || 190; }
fuseSync();
const _qApplyA = Quality.apply.bind(Quality);
Quality.apply = function () { const r = _qApplyA(); fuseSync(); try { if (G.units && G.mode !== 'menu' && !G.sim) syncCrowd(false); } catch (e) { } return r; };

(() => {
  const st = document.createElement('style');
  st.textContent = `
.lbl.crate>span{display:flex;align-items:center;gap:6px;padding:3px 10px 3px 3px;border-radius:24px;border:2px solid #ffd54a;background:rgba(25,25,30,.88)}
.lbl .bub{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:conic-gradient(#ffd84a calc(var(--p) * 1%),rgba(255,255,255,.18) 0)}
.lbl .bub .bi{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#1c2333}
.lbl .bub .ic{width:17px;height:17px}
.lbl .kv{display:flex;flex-direction:column;align-items:flex-start;line-height:1.05}
.lbl .kv b{font-size:17px}.lbl .kv small{font-size:11px;font-weight:800;opacity:.85}
.flyic{position:absolute;left:0;top:0;z-index:4;pointer-events:none;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#ffd84a;display:grid;place-items:center;box-shadow:0 0 14px #ffd84a;transition:transform .5s cubic-bezier(.5,-.3,.7,1),opacity .5s}
.flyic .ic{width:20px;height:20px;color:#1c2333}
@keyframes trA{0%{transform:translate(0,0);opacity:0}10%{opacity:1}70%{transform:translate(0,-52px);opacity:1}80%,100%{transform:translate(0,-58px);opacity:0}}
@keyframes trE{0%,10%{transform:translate(0,0);opacity:1}50%{transform:translate(0,20px);opacity:1}60%,100%{transform:translate(0,20px);opacity:0}}
@keyframes trS{0%,46%{opacity:0}54%{opacity:1}76%,100%{opacity:0}}
@keyframes trB{0%,10%{transform:translate(0,0);opacity:1}45%{transform:translate(0,22px);opacity:1}80%{transform:translate(24px,-6px);opacity:0}100%{opacity:0}}
.tr-a{animation:trA 1.2s linear infinite}.tr-a2{animation-delay:-.4s}.tr-a3{animation-delay:-.8s}
.tr-e{animation:trE 1.8s ease-in infinite}.tr-s{animation:trS 1.8s linear infinite}.tr-b{animation:trB 1.8s ease-in infinite}
`;
  document.head.appendChild(st);
})();

/* Barils : bulle avec l'icône du bonus et une jauge circulaire, la valeur et son nom */
const KEG_IC = { dmg: 'flame', rate: 'bolt', proj: 'plus', range: 'target' };
function kegLab(c) {
  const p = Math.max(0, Math.round(c.hp / c.max * 20) * 5), k = c.c ? c.c.k : 'up', u = c.u || (c.c && c.c.u);
  const icn = k === 'troops' ? ic('helmet') : k === 'power' ? (icx(c.icon) || ic('bolt')) : ic(KEG_IC[u] || 'bolt');
  const name = k === 'troops' ? 'Renforts' : k === 'power' ? POWERS[c.c.p].name : WUPS[u].t, val = k === 'troops' ? '+' + c.c.n : k === 'power' ? '' : '+' + WUPS[u].v + WUPS[u].u;
  return `<span class="bub" style="--p:${p}"><span class="bi">${icn}</span></span><span class="kv">${val ? '<b>' + val + '</b>' : ''}<small>${T(name)}</small></span>`;
}
function barrelBoom(c) {
  burst(c.x, 1, c.d, 0x8a5524, 16, 7, 1.2); burst(c.x, 1, c.d, 0xff8a1a, 10, 5); burst(c.x, 1.3, c.d, 0xffe14d, 8, 6);
  if (G.sim) return;
  SFX.boom(false); flash('#ffd84a', .15); if (!LIVE_RUN()) G.shake = Math.max(G.shake, .18);
  try { // l'icône du bonus vole jusqu'à l'armée
    const k = c.c ? c.c.k : 'up', u = c.u || (c.c && c.c.u), el = document.createElement('div'); el.className = 'flyic';
    el.innerHTML = k === 'troops' ? ic('helmet') : k === 'power' ? (icx(c.icon) || ic('bolt')) : ic(KEG_IC[u] || 'bolt');
    const a = project(c.x, 1.2, c.d), b = project(G.x, 1.4, G.d), sx = v => ((v.x + 1) / 2 * VW) | 0, sy = v => ((1 - v.y) / 2 * VH) | 0;
    el.style.transform = `translate(${sx(a)}px,${sy(a)}px) scale(1.2)`; labelsEl.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transform = `translate(${sx(b)}px,${sy(b)}px) scale(.5)`; el.style.opacity = .2; }));
    setTimeout(() => { el.remove(); if (G.cnt) G.cnt.bump = 1; }, 520);
  } catch (e) { }
}
function slashFx(x, d) { if (G.sim) return; burst(x, 1, d, 0xffe08a, 8, 5); burst(x, 1, d, 0xffffff, 5, 4); if (SFX.clang) SFX.clang(); }

/* À chaque pas de course : contact avec les barils, mêlée des épées */
function armyTick(dt) {
  if (G.mode !== 'run' || G.N <= 0 || !G.army) return;
  const A = G.army, sw = A.sw, half = G.R * (G.sq || 1) + .9;
  for (const arr of [G.crates, G.cbarrels, G.cages]) for (const c of arr) {
    if (!c.alive) continue; const rel = c.d - G.d;
    if (rel > G.R * .75 + .7 || rel < -1 || Math.abs(c.x - G.x) > half - .2) continue;
    if (sw > 0) { // les épées cassent le baril : bonus gagné, mais quelques éclats
      (arr === G.crates ? openCrate : arr === G.cages ? openCage : openCBarrel)(c); slashFx(c.x, c.d);
      if (arr !== G.cages) { const k = Math.min(G.N - 1, Math.max(1, Math.round(G.N * .04 * shieldMul()))); if (k > 0) { loseTroops(k); if (!G.sim) floatText('−' + k, G.x, 2.4, G.d + 1, 'bad'); } }
    } else { c.alive = false; c.g.visible = false; c.lab.hide(); burst(c.x, .8, c.d, 0x8a5524, 12, 5); } // sans épées, le baril est perdu
  }
  if (sw <= 0 || !G.enemies.length) return;
  const w = W(), reach = G.R * .75 + 1.6, tg = [];
  for (const e of G.enemies) { if (!e.alive || e.T.fly) continue; const rel = e.d - G.d; if (rel < reach && rel > -.5 && Math.abs(e.x - G.x) < half) tg.push(e); }
  if (!tg.length) return;
  const dps = effN() * (sw / Math.max(1, armyN(A))) * CONFIG.meleePow * w.dmg * G.P.dmg / Math.max(.15, w.interval || .5);
  tg.sort((a, b) => a.d - b.d); const n = Math.min(4, tg.length);
  for (let i = 0; i < n; i++) damageEnemy(tg[i], dps * dt / n, false);
  G.meleeT = G.time;
  if (!G.sim && every('meleeFx', 110)) { const e = tg[0]; burst(e.x, .9, e.d - .3, Math.random() < .5 ? 0xffe08a : 0xffffff, 3, 3); if (SFX.clang && Math.random() < .35) SFX.clang(); }
}
const _updateRunA = updateRun;
updateRun = function (dt) { _updateRunA(dt); try { armyTick(dt); } catch (e) { if (!G.sim) console.error(e); } };

/* Croissance : on voit et on entend l'armée doubler */
function growFx(r) {
  if (G.sim || r < 1.3) return;
  const n = r >= 2.6 ? 3 : r >= 1.9 ? 2 : 1, live = LIVE_RUN();
  if (r >= 1.45) {
    if (SFX.mult) SFX.mult(n);
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; burst(G.x + Math.cos(a) * (G.R + .5), .35, G.d + Math.sin(a) * (G.R + .5), i % 2 ? 0xffd84a : 0xffffff, 2, 2.6); }
    if (!live) { G.camPunch = Math.min(.55, .2 * n + .1); G.slowT = Math.max(G.slowT || 0, .05 * n); }
  }
  if (G.cnt) G.cnt.bump = live ? 1 : 1.8;
}
const _updCamA = updateCamera;
updateCamera = function (dt) {
  _updCamA(dt);
  if (G.camPunch > 0 && !G.sim) { camera.position.y += G.camPunch * 1.3; camera.position.z += G.camPunch * 2; G.camPunch = Math.max(0, G.camPunch - dt * 1.2); }
};

/* Compteur qui défile pendant que l'armée grossit (les pertes s'affichent tout de suite) */
const CR = { lab: null, v: 0 };
const _syncCrowdA = syncCrowd;
syncCrowd = function (pop) {
  const r = _syncCrowdA(pop);
  if (G.cnt && !G.sim) { if (G.cnt !== CR.lab) { CR.lab = G.cnt; CR.v = G.N; } if (!pop || G.N <= CR.v) CR.v = G.N; else G.cnt.set(fmtN(Math.round(CR.v))); }
  return r;
};
const _stepFrameA = stepFrame;
stepFrame = function (dt) {
  _stepFrameA(dt);
  if (G.cnt && CR.lab === G.cnt && CR.v < G.N && !G.sim) { CR.v = Math.min(G.N, CR.v + Math.max(1, (G.N - CR.v) * Math.min(1, dt * 6))); G.cnt.set(fmtN(Math.round(CR.v))); }
};

/* Didacticiel : le rôle de chaque classe */
TU.roles = { t: 'Chacun son rôle', d: 'Les archers tirent de loin. Les épées frappent au contact. Les boucliers réduisent les pertes.' };
TU_ORDER.splice(1, 0, 'roles');
const _tuSceneA = tuScene;
tuScene = function (k) {
  if (k !== 'roles') return _tuSceneA(k);
  const col = (x, c, n) => `<circle cx="${x}" cy="82" r="17" fill="${TUC[c]}" stroke="#fff" stroke-width="3"/>` + tuIc(n, x - 10, 72, 20);
  const b = `<rect width="240" height="110" fill="#cfe3c0"/>`
    + col(40, 'ar', 'bow') + [0, 1, 2].map(i => `<g class="tr-a ${i ? 'tr-a' + (i + 1) : ''}"><path d="M${34 + i * 6} 62 l0 -12 m-3 3 l3 -3 l3 3" stroke="#1c2333" stroke-width="2" fill="none" stroke-linecap="round"/></g>`).join('')
    + col(120, 'sw', 'sword') + `<circle class="tr-e" cx="120" cy="38" r="7" fill="${TUC.red}"/><g class="tr-s"><path d="M120 50 l4 6 l7 -1 l-5 5 l3 7 l-6 -4 l-6 4 l2 -7 l-5 -5 l7 1 z" fill="#ffe08a" stroke="#fff"/></g>`
    + col(200, 'sh', 'shield') + `<g class="tr-b"><path d="M200 30 l0 14 m-3 -3 l3 3 l3 -3" stroke="${TUC.red}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
  return `<svg class="tsc" viewBox="0 0 240 110" preserveAspectRatio="xMidYMid meet">${b}</svg>`;
};
const _tuScanA = Tuto.scan.bind(Tuto);
Tuto.scan = function () { _tuScanA(); if (G.mode === 'run' && (G.run === 'level' || G.run === 'army' || G.run === 'endless') && G.d > 34 && this.seen('gates')) this.want('roles'); };

/* Classement général : la place est prête, il ouvrira avec le jeu en ligne (serveur qui valide les scores) */
const _openPanel2A = openPanel2;
openPanel2 = function (f) {
  const r = _openPanel2A(f);
  if (f === 'more') { const box = $('pBody').querySelector('.cards'); if (box) box.appendChild(Object.assign(cardEl('trophy', T('Classement général'), T('Les meilleurs joueurs de chaque saison'), ic('lock') + ' ' + T('Bientôt'), 'q', () => toast(T('Bientôt disponible'))), { className: 'card locked' })); }
  return r;
};

/* ---------- Course infinie : une foule ennemie ne dépasse jamais une part de l'armée réelle ---------- */
// La suite du parcours est écrite à l'avance pour un joueur parfait ; sans ce plafond, un joueur moyen croisait des foules deux fois plus grosses que lui.
// La part (en pertes attendues) monte avec la distance : 50 % au départ, 100 % vers 1 750 m, 110 % au plus.
function endlessCap(g) { /* plafond exprimé en pertes attendues : la composition de l'armée compte */ const ratio = classLossMul(g.cls, G.army) * defMul() * shieldMul() / Math.max(.3, swordMul()); return Math.max(6, Math.round(G.N * Math.min(1.1, .5 + G.d / 3500) / Math.max(.4, ratio))); }
const _updateRunCap = updateRun;
updateRun = function (dt) {
  if (G.run === 'endless') for (const g of G.groups) if (g.alive && !g.capped && g.count > 0 && g.d - G.d < 34) { g.capped = true; const c = Math.round(endlessCap(g) * (g.rivalOf ? 1.2 : 1)); /* le rival reste le plus dangereux */ if (g.count > c) { g.count = c; if (g.lab) g.lab.set(g.cls ? clsIc(g.cls) + ' ' + c : c); } }
  return _updateRunCap(dt);
};
