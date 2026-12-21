/* ================= Battle royale : objets contre les rivaux ================= */
// Des caisses « ? » apparaissent sur ta piste ; l'objet obtenu se lance sur le rival juste devant toi.
// Les bots en ramassent aussi et peuvent les lancer sur toi.
const ITEMS = {
  smoke: { name: 'Fumée', ic: 'cloud', col: 0x9a9aa4 },       // cache les portes de la cible
  tornado: { name: 'Tornade', ic: 'spiral', col: 0x6fc4ff },  // fait pivoter l'écran de la cible
  confuse: { name: 'Confusion', ic: 'swap', col: 0xc86bff },  // inverse les commandes de la cible
  fire: { name: 'Flèches de feu', ic: 'flame', col: 0xff7a1a }, // la cible perd une part de son armée
  ward: { name: 'Bouclier', ic: 'shield', col: 0x5fe0ff },    // bloque le prochain objet reçu
};
const ITEM_KEYS = Object.keys(ITEMS);
const IT = { boxes: [], nextD: 0, held: null, rollT: 0, mesh: null };
const itemBoxGeo = art([{ g: AT(ABox(.95, .55, .7, .08), 0, -.18, 0), c: 0x7a4fe0 }, { g: AT(new THREE.CylinderGeometry(.35, .35, .95, 7, 1, false, 0, Math.PI), 0, .1, 0, 0, 0, Math.PI / 2), c: 0x8a5ff0 }, { g: AT(ACut(.12, .62, .74), -.3, -.17, 0), c: 0xffd84a }, { g: AT(ACut(.12, .62, .74), .3, -.17, 0), c: 0xffd84a }, { g: AT(ACut(1.0, .08, .74), 0, .1, 0), c: 0xffd84a }, { g: AT(ABox(.2, .24, .1, .04), 0, .02, .38), c: 0xfff0a0 }, { g: AT(ABlob(.08, 0), -.4, -.42, .28), c: 0x5a3ab0 }, { g: AT(ABlob(.08, 0), .4, -.42, .28), c: 0x5a3ab0 }, { g: AT(ABlob(.08, 0), -.4, -.42, -.28), c: 0x5a3ab0 }, { g: AT(ABlob(.08, 0), .4, -.42, -.28), c: 0x5a3ab0 }], { amp: .02, f: 3 });
const itemIM = makeIM(itemBoxGeo, vcMat, 12, true);
function itemsReset() {
  for (const b of IT.boxes) if (b.lab) b.lab.remove(); IT.boxes = []; IT.nextD = 30; IT.held = null; IT.rollT = 0; itemIM.count = 0;
  G.smokeT = G.rollT = G.invT = G.wardT = 0; $('itemBtn').classList.add('hide'); $('smokeFx').classList.remove('on');
  if (MP.bots) for (const b of MP.bots) { b.itemT = 8 + Math.random() * 10; b.dazeT = 0; b.wardT = 0; b.fx = null; }
}
function itemsUpdate(dt) {
  if (G.run !== 'mp' || G.mode !== 'run') { if (G.smokeT || G.rollT || G.invT) { if (G.invT) G.tx = -G.tx; G.smokeT = G.rollT = G.invT = 0; $('smokeFx').classList.remove('on'); } return; } // effets coupés en fin de course
  while (IT.nextD < G.d + 70 && IT.nextD < (MP.cps ? G.endD - 25 : 1e9)) { IT.boxes.push({ d: IT.nextD, x: [-3, 0, 3][(Math.random() * 3) | 0], taken: false }); IT.nextD += 38 + Math.random() * 22; }
  for (const b of IT.boxes) if (!b.taken && G.d >= b.d - .5 && G.d < b.d + 1.5 && Math.abs(G.x - b.x) < G.R + .9) {
    b.taken = true; if (!G.sim) burst(b.x, 1, b.d, 0xb08aff, 16, 5);
    if (!IT.held && !IT.rollT) { IT.rollT = .9; if (!G.sim) { SFX.pick(); $('itemBtn').classList.remove('hide'); $('itemBtn').classList.add('spin'); } }
  }
  IT.boxes = IT.boxes.filter(b => !b.taken && b.d > G.d - 5);
  if (IT.rollT > 0) { // petite roulette avant de révéler l'objet
    IT.rollT -= dt; if (!G.sim && every('itemRoll', 90)) $('itemBtn').innerHTML = ic(ITEMS[ITEM_KEYS[(Math.random() * ITEM_KEYS.length) | 0]].ic);
    if (IT.rollT <= 0) { IT.rollT = 0; IT.held = ITEM_KEYS[(Math.random() * ITEM_KEYS.length) | 0]; if (G.sim) useItem(); else { $('itemBtn').classList.remove('spin'); $('itemBtn').innerHTML = ic(ITEMS[IT.held].ic); SFX.click(); } }
  }
  for (const k of ['smokeT', 'rollT', 'invT', 'wardT']) if (G[k] > 0) { G[k] = Math.max(0, G[k] - dt); if (k === 'invT' && G[k] === 0) G.tx = -G.tx; }
  if (!G.sim) $('smokeFx').classList.toggle('on', G.smokeT > 0);
  for (const b of MP.bots) { // les bots ramassent et lancent aussi
    if (!b.alive) continue; b.dazeT = Math.max(0, (b.dazeT || 0) - dt); b.wardT = Math.max(0, (b.wardT || 0) - dt);
    b.itemT = (b.itemT || 10) - dt; if (b.itemT <= 0) { b.itemT = 11 + Math.random() * 12; const k = ITEM_KEYS[(Math.random() * ITEM_KEYS.length) | 0]; if (k === 'ward') b.wardT = 10; else { const tg = Math.random() < .45 && G.N > 0 ? 'player' : MP.ahead(b); if (tg) hitWith(k, tg === 'player' || tg.me ? 'player' : tg, b); } }
  }
  if (!G.sim) { let n = 0; for (const b of IT.boxes) { if (n >= 12 || b.d - G.d > 80) continue; D.position.set(b.x, 1 + Math.sin(G.time * 3 + b.d) * .15, -b.d); D.rotation.set(.4, G.time * 2 + b.d, .3); D.scale.setScalar(1); D.updateMatrix(); itemIM.setMatrixAt(n++, D.matrix); } itemIM.count = n; itemIM.instanceMatrix.needsUpdate = true; sideFx(); }
}
function useItem() {
  const k = IT.held; if (!k || G.mode !== 'run') return; IT.held = null; if (!G.sim) { $('itemBtn').classList.add('hide'); SFX.click(); }
  if (k === 'ward') { G.wardT = 10; if (!G.sim) { floatText('🛡', G.x, 2.8, G.d + 3, 'good'); SFX.pick(); } return; }
  const t = MP.ahead('player'); if (t && !t.me) hitWith(k, t, 'player');
}
function hitWith(k, t, src) { // effet d'un objet sur sa cible (le joueur ou un bot)
  const I = ITEMS[k];
  if (t === 'player') {
    if (G.wardT > 0 || protectedNow()) { G.wardT = 0; if (!G.sim) floatText('🛡', G.x, 2.8, G.d + 3, 'good'); return; }
    if (k === 'smoke') G.smokeT = 6; if (k === 'tornado') G.rollT = 4.2;
    if (k === 'confuse') { if (!(G.invT > 0)) G.tx = -G.tx; G.invT = 5; }
    if (k === 'fire') { const n = Math.max(1, Math.round(G.N * .12)); loseTroops(n); G.deathCause = 'attack'; if (!G.sim) for (let i = 0; i < 8; i++) setTimeout(() => burst(G.x + (Math.random() - .5) * G.R * 2, .5, G.d + (Math.random() - .5) * G.R, 0xff7a1a, 6, 4), i * 60); }
    if (!G.sim) { floatText(`${ic(I.ic)} ${src.name || ''}`, G.x, 3, G.d + 4, 'bad'); flash('#' + I.col.toString(16).padStart(6, '0'), .25); SFX.bad(); }
    return;
  }
  if (t.wardT > 0) { t.wardT = 0; if (src === 'player' && !G.sim) floatText('🛡 ' + t.name, G.x, 2.8, G.d + 3, 'bad'); return; }
  if (k === 'fire') { const n = Math.round(t.N * .12); t.N -= n; loseArmy(t.army, Math.min(armyN(t.army), n)); } else t.dazeT = k === 'smoke' ? 6 : 5;
  t.fx = { k, t: k === 'fire' ? 1.2 : 5 };
  if (src === 'player' && !G.sim) { floatText(`${ic(I.ic)} ${t.name}`, G.x, 3, G.d + 4, 'gold'); SFX.boom(false); }
}
function sideFx() { // effets visibles sur la piste du rival touché
  MP.bots.slice(0, 2).forEach((b, k) => {
    if (!b.alive || !b.fx) return; b.fx.t -= G.dtAvg || .016; if (b.fx.t <= 0) { b.fx = null; return; }
    const x = k ? 10.5 : -10.5, d = G.d + 14, I = ITEMS[b.fx.k]; if (!every('sfx' + k, 70)) return;
    if (b.fx.k === 'smoke') burst(x + (Math.random() - .5) * 4, 1.2, d + (Math.random() - .5) * 3, 0xb8b8c0, 3, 1, 3);
    else if (b.fx.k === 'tornado') { const a = G.time * 8; burst(x + Math.cos(a) * 1.4, .5 + (G.time * 3 % 2.5), d + Math.sin(a) * 1.4, I.col, 2, 1.5, 2); }
    else if (b.fx.k === 'fire') burst(x + (Math.random() - .5) * 3, .6, d + (Math.random() - .5) * 3, I.col, 5, 4);
    else burst(x + (Math.random() - .5) * 2, 2.2, d, I.col, 2, 1.2, 2);
  });
}
$('itemBtn').onclick = e => { e.stopPropagation(); useItem(); };
window.addEventListener('keydown', e => { if ((e.key === 'e' || e.key === 'E') && G.run === 'mp') useItem(); });
/* Tornade : l'écran pivote presque à l'horizontale, puis revient */
const _updCamI = updateCamera;
updateCamera = function (dt) { _updCamI(dt); if (G.rollT > 0 && !G.sim) { const k = Math.min(1, (4.2 - G.rollT) / .5, G.rollT / .6); camera.rotateZ(sm(k) * 1.45 * Math.sign(Math.sin(G.L + 1) || 1)); } };
/* Pas de pause en battle royale : les autres joueurs continuent. Le bouton sert à abandonner (deux appuis). */
const _pauseGameI = pauseGame;
const LIVE = () => G.run === 'mp' || G.run === 'duel'; // modes faits pour le jeu en ligne : on ne fige pas la partie
pauseGame = function (bg) { if (LIVE() && !G.camp && NET.online && (G.mode === 'run' || G.mode === 'bonus')) return; return _pauseGameI(); }; /* contre des bots (hors ligne), la pause est permise ; en ligne, on ne fige pas la partie */
$('btnPause').onclick = () => {
  SFX.click(); if (!LIVE() || G.camp || !NET.online) return pauseGame();
  if (G.quitTap && performance.now() - G.quitTap < 2500) { G.quitTap = 0; if (G.run === 'mp') { MP.meCp = MP.ci; MP.finish(false); } else Duel.finish(false); return; }
  G.quitTap = performance.now(); toast('Touche encore pour abandonner');
};
const _mpInitI = MP.init.bind(MP);
const pauseIcon = () => { if (!G.sim) setTimeout(() => { $('btnPause').innerHTML = LIVE() && !G.camp && NET.online ? ic('flag') : 'II'; }, 0); }; /* drapeau = abandon, seulement en ligne */
MP.init = function () { _mpInitI(); itemsReset(); pauseIcon(); };
const _duelInitI = Duel.init.bind(Duel);
Duel.init = function () { const r = _duelInitI(); pauseIcon(); return r; };
const _mpUpdateI = MP.update.bind(MP);
MP.update = function (dt) { _mpUpdateI(dt); itemsUpdate(dt); };
const _buildLevelI = buildLevel;
buildLevel = function () { $('btnPause').innerHTML = 'II'; const r = _buildLevelI.apply(this, arguments); if (G.run !== 'mp') itemsReset(); return r; };

/* ================= Jeu en ligne : base posée, modes encore fermés ================= */
// Occasionnel et classé partageront le même parcours (même graine) entre 4 vrais joueurs.
// Il faudra un serveur qui : 1) forme les salons, 2) envoie la graine, 3) relaie à chaque porte les effectifs et les objets lancés,
// 4) valide le classement final. Le mode contre des bots reste jouable hors ligne.
const RANKS = ['Bois', 'Fer', 'Bronze', 'Argent', 'Or', 'Diamant', 'Maître'];
const NET = {
  online: false,
  modes: [ // mêmes trois modes pour le duel et la battle royale
    { id: 'bots', name: 'Contre des bots', ic: 'crown', desc: 'Hors ligne, trophées et ligues', open: true },
    { id: 'casual', name: 'Occasionnel', ic: 'globe', desc: 'En ligne, sans enjeu', open: false },
    { id: 'ranked', name: 'Classé', ic: 'trophy', desc: RANKS.slice(0, 4).join(' · ') + ' …', open: false },
  ],
  cards(run) { return this.modes.map(m => m.open ? cardEl(run === 'duel' && m.id === 'bots' ? 'duel' : m.ic, m.name, m.desc, 'Jouer', 'g', () => startLevel(MP.lvl(), run)) : Object.assign(cardEl(m.ic, m.name, m.desc, ic('lock') + ' Bientôt', '', () => toast('Bientôt disponible')), { className: 'card locked' })); },
  rankOf(rp) { const i = Math.min(RANKS.length - 1, Math.floor((rp || 0) / 100)); return RANKS[i] + (i < RANKS.length - 1 ? ' ' + ['III', 'II', 'I'][Math.min(2, Math.floor(((rp || 0) % 100) / 34))] : ''); },
  queue(mode) { toast('Bientôt disponible'); return false; },
};
