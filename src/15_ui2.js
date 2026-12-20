/* ================= Interface : accueil, réglages, fins de partie, textes ================= */
// Univers médiéval : noms des armes, héros, améliorations, thèmes
Object.assign(CONFIG.weapons.pistol, { name: 'Arc court' }); Object.assign(CONFIG.weapons.assault, { name: 'Arc long' });
Object.assign(CONFIG.weapons.shotgun, { name: 'Arbalète à dispersion' }); Object.assign(CONFIG.weapons.rocket, { name: 'Baliste' });
Object.assign(CONFIG.weapons.laser, { name: 'Feu grégeois' }); Object.assign(CONFIG.weapons.minigun, { name: 'Pluie de flèches' });
Object.assign(CONFIG.heroes.sarge, { name: 'Capitaine', skill: 'Volée enflammée' }); Object.assign(CONFIG.heroes.grena, { name: 'Artificière', skill: 'Pots de feu' });
Object.assign(CONFIG.heroes.garde, { name: 'Paladin', skill: 'Aura sacrée' }); Object.assign(CONFIG.heroes.furie, { name: 'Berserker', skill: 'Fureur' });
CONFIG.upgrades = {
  dmg: { name: 'Puissance', desc: 'Dégâts de tir, et tes épées frappent plus fort', ic: 'sword', base: 50, growth: 1.45 },
  rate: { name: 'Cadence', desc: 'Tir plus rapide, et tes archers aussi', ic: 'bow', base: 50, growth: 1.45 },
  def: { name: 'Défense', desc: 'Moins de pertes, et tes boucliers tiennent mieux', ic: 'shield', base: 50, growth: 1.45 },
  start: { name: 'Recrues', desc: '+5 épées au départ', ic: 'plus', base: 40, growth: 1.45 },
  income: { name: 'Butin', desc: '+15 % de pièces', ic: 'coin', base: 60, growth: 1.5 },
};
SAVE.up.def = SAVE.up.def || 0;
const THEME_NAMES = ['Prairie', 'Dunes', 'Neiges', 'Bourg', 'Terres brûlées']; CONFIG.themes.forEach((t, i) => { t.name = THEME_NAMES[i] || t.name; });
// Améliorations au combat : jamais plus fortes qu'un bon contre (+30 % au maximum)
const upMod = () => ({ sw: 1 + Math.min(.3, .04 * (SAVE.up.dmg || 0)), ar: 1 + Math.min(.3, .04 * (SAVE.up.rate || 0)), sh: 1 + Math.min(.3, .04 * (SAVE.up.def || 0)) });
const defMul = () => 1 - Math.min(.3, .03 * (SAVE.up.def || 0));
const FT = { master: 'grid', labo: 'flask', shop: 'cart', heroes: 'helmet', quests: 'scroll', album: 'palette', chests: 'chest', endless: 'infinity', mp: 'crown', duel: 'duel', barracks: 'castle', road: 'road' };
for (const f in FT) if (FEATURES[f]) FEATURES[f].ic = FT[f];
FEATURES.shop.name = 'Armée';
// Didacticiels : une idée, six mots au plus
Object.assign(TIPS, {
  charge: 'Tire sur la porte orange', stat: 'Porte verte : arme améliorée', cyclic: 'Cette porte change de valeur', crate: 'Tire sur la caisse',
  cage: 'Libère les prisonniers en tirant', cbarrel: 'Tire sur le tonneau', power: 'Ramasse le pouvoir', group: 'Plus nombreux, tu passes',
  wave: 'Tes archers tirent avant qu\u2019ils arrivent', perk: 'Choisis un bonus', boss: 'Vise le point faible', rival: 'Une armée rivale arrive',
  bridge: 'Reste sur le pont', conv: 'Le tapis te déporte', wall: 'Passe par l\u2019ouverture', slider: 'Évite le bloc', saw: 'Évite la lame',
  bar: 'Évite la poutre', roller: 'Évite le rouleau', hammer: 'Passe entre deux coups', pit: 'Évite la fosse', barrel: 'Tire sur le baril',
  e_bomber: 'Abats les artificiers de loin', e_shield: 'Les squelettes ont un bouclier', e_shooter: 'Les gobelins tirent à distance',
  e_flyer: 'Vise les chauves-souris', e_flag: 'Abats le porte-étendard', e_mini: 'Un troll arrive', atk: 'Attaque le rival devant toi',
  gate3: 'Compare les trois portes', wide: 'La route s\u2019élargit', elim: 'Le dernier est éliminé', steal: 'Vole des soldats au rival',
  buy: 'Convertis avant de multiplier', wear: 'Ton armée s\u2019use avec le temps', skill: 'Compétence prête : touche le bouton',
  mgrid: 'Une voie de décalage par rangée', mfog: 'Brouillard : trois rangées visibles', mwall: '', mquiz: 'Bonne réponse ×2, mauvaise ÷2',
  mstreak: 'Enchaîne les choix parfaits', cls: 'Les épées battent les archers', cls2: 'Les boucliers battent les épées', cls3: 'Les archers battent les boucliers',
  combo: 'Choix parfait : le combo monte', army: 'Prépare ton armée pour la bataille',
});
/* Filet de sécurité : aucun emoji à l'écran, remplacé par une icône du jeu */
const EMO = { '💥': 'bolt', '⚡': 'bolt', '🛡': 'shield', '👥': 'plus', '🎖': 'helmet', '➕': 'plus', '🎯': 'target', '💰': 'coin', '🔫': 'bow', '🪖': 'helmet', '🚀': 'bolt', '🔦': 'flame', '⚙': 'gear', '💣': 'flame', '🔥': 'flame', '➶': 'bow', '🧲': 'swap', '💨': 'bolt', '🧠': 'grid', '🧪': 'flask', '🛒': 'cart', '📅': 'calendar', '🎨': 'palette', '🗝': 'key', '♾': 'infinity', '👑': 'crown', '🤺': 'duel', '📚': 'book', '🧮': 'grid', '✓': 'check', '✅': 'check', '✗': 'close', '✖': 'close', '🚫': 'close', '📌': 'flag', '🪙': 'coin', '★': 'star', '⚔': 'duel', '🔇': 'mute', '🔊': 'sound', '🎁': 'gift', '🔒': 'lock', '🔓': 'lock', '🏰': 'castle', '☠': 'skull', '⚠': 'info', '🥉': 'trophy', '🥈': 'trophy', '🥇': 'trophy', '💎': 'trophy', '🏁': 'flag', '👍': 'check', '👎': 'close', '❓': 'info', '✦': 'star', '✨': 'star', '🗡': 'sword', '🏹': 'bow', '▶': 'play', '💡': 'info', '👆': 'hand' };
const EMO_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u2B50\u231A-\u23FF\u25B6\uFE0F]/u, EMO_RE_G = /([\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u2B50\u231A-\u23FF\u25B6])\uFE0F?/gu;
const escH = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const icx = t => escH(t).replace(EMO_RE_G, (m, e) => EMO[e] ? ic(EMO[e]) : '').replace(/\uFE0F/g, '');
function deEmoji(root) {
  if (!root || !root.nodeType) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; let n;
  while ((n = w.nextNode())) if (EMO_RE.test(n.data)) list.push(n);
  for (const t of list) { if (!t.parentNode) continue; const sp = document.createElement('span'); sp.className = 'emo'; sp.innerHTML = icx(t.data); t.parentNode.replaceChild(sp, t); }
}
deEmoji(document.body);
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') { if (EMO_RE.test(m.target.data)) deEmoji(m.target.parentNode || document.body); } else for (const nd of m.addedNodes) { if (nd.nodeType === 3) { if (EMO_RE.test(nd.data)) deEmoji(nd.parentNode); } else if (nd.nodeType === 1) deEmoji(nd); } } })
  .observe(document.body, { subtree: true, childList: true, characterData: true });
function setMuteIcon() { $('mute').innerHTML = ic(SAVE.muted ? 'mute' : 'sound'); }
/* Accueil : un gros bouton Jouer, le reste en tuiles */
const TILES = [['endless', 'Infini', 'infinity'], ['duel', 'Duel', 'duel'], ['mp', 'Battle royale', 'crown'], ['culture', 'Culture G', 'book'],
  ['daily', 'Quotidien', 'calendar'], ['shop', 'Armée', 'cart'], ['heroes', 'Héros', 'helmet'], ['more', 'Plus', 'chest']];
function renderMenu() {
  const L = SAVE.level, t = campType(L);
  $('mLvl').innerHTML = `${ic('star')} ${totalStars()}`;
  $('bPlay').innerHTML = `Jouer<small>Niveau ${L}${CAMP_NAMES[t] ? ' · ' + CAMP_NAMES[t] : ''}</small>`;
  $('mCoins').textContent = fmtN(SAVE.coins); $('mKeys').innerHTML = ic('key') + ' ' + SAVE.keys + '/3';
  $('mHint').textContent = SAVE.level > 3 ? '' : TOUCH ? 'Glisse le doigt pour choisir tes portes' : 'Souris ou flèches pour diriger · Espace : compétence'; // l'aide disparaît une fois le jeu appris
  const hub = $('hub'); hub.innerHTML = '';
  for (const [f, name, icn] of TILES) {
    const b = document.createElement('button'); b.className = 'hb'; const bd = FEATURES[f] ? badgeFor(f) : (f === 'daily' ? badgeFor('quests') : '');
    b.innerHTML = ic(icn) + '<small>' + name + '</small>' + (bd !== '' && bd !== undefined ? '<span class="badge">' + bd + '</span>' : '');
    b.onclick = () => { SFX.init(); SFX.click(); if (FEATURES[f]) { SAVE.seen[f] = true; Store.save(SAVE); } openPanel2(f); };
    hub.appendChild(b);
  }
}
$('bPlay').onclick = () => { SFX.init(); SFX.click(); playCampaign(); };
$('bSettings').onclick = () => { SFX.init(); SFX.click(); openPanel2('settings'); };
function panelShell(title, icn) { const body = $('pBody'); body.innerHTML = ''; $('pTitle').innerHTML = (icn ? ic(icn) + ' ' : '') + title; showScreen('panel'); return body; }
function cardEl(icn, title, desc, btn, cls, fn) {
  const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<div class="ci">${ic(icn)}</div><div style="flex:1"><b class="tTitle">${title}</b><br><small>${desc}</small></div>`;
  if (btn) { const b = document.createElement('button'); b.className = 'btn s ' + (cls || ''); b.innerHTML = btn; b.onclick = () => { SFX.click(); fn(); }; c.appendChild(b); }
  return c;
}
function openPanel2(f) {
  if (f === 'culture') {
    const body = panelShell('Culture générale', 'book'), box = document.createElement('div'); box.className = 'cards';
    const best = k => { const v = (SAVE.master && SAVE.master.best || {})[k]; return v === undefined ? '' : ' · record ' + Math.round(v * 100) + ' %'; };
    box.appendChild(cardEl('book', 'Questions', '10 questions de plus en plus dures. Bonne réponse ×2, mauvaise ÷2' + best('cgpure'), 'Jouer', '', () => startMaster({ L: 8, cg: 'pure', mechs: { quizOnly: 1, free: 1, feedback: 1 } })));
    box.appendChild(cardEl('grid', 'Mixte', 'Une rangée sur deux est une question, avec la règle des voies' + best('cgmix'), 'Jouer', '', () => startMaster({ L: 7, cg: 'mix', mechs: { quiz: 1, mix: 1, feedback: 1, streak: 1 } })));
    body.appendChild(box); catToggles(body); return;
  }
  if (f === 'daily') {
    openPanel('quests'); $('pTitle').innerHTML = ic('calendar') + ' Quotidien';
    const t = today(), d = SAVE.master && SAVE.master.daily && SAVE.master.daily[t];
    const c = cardEl('grid', 'Puzzle du jour', d === undefined ? 'Le même pour tout le monde aujourd\u2019hui' : 'Fait aujourd\u2019hui : ' + Math.round(d * 100) + ' %', 'Jouer', '', () => startMaster({ L: 6, daily: 1, mechs: { feedback: 1, streak: 1, daily: 1 } }));
    $('pBody').insertBefore(c, $('pBody').firstChild); return;
  }
  if (f === 'more') {
    const body = panelShell('Plus', 'chest'), box = document.createElement('div'); box.className = 'cards';
    for (const [k, d] of [['quests', 'Missions du jour et récompenses'], ['chests', 'Ouvre tes coffres avec des clés'], ['album', 'Couleurs et casques de ton armée'], ['road', 'Route de la saison'], ['barracks', 'Recrues produites hors ligne']])
      box.appendChild(cardEl(FEATURES[k].ic, FEATURES[k].name, d, 'Ouvrir', 'q', () => openPanel(k)));
    body.appendChild(box); return;
  }
  if (f === 'settings') return settingsPanel();
  openPanel(f);
}
function catToggles(body) {
  if (typeof QCAT === 'undefined') return; SAVE.master = SAVE.master || { lvl: 1, best: {}, daily: {} }; const on = SAVE.master.cats || Object.keys(QCAT);
  const h = document.createElement('div'); h.className = 'hint'; h.textContent = 'Catégories'; body.appendChild(h);
  const row = document.createElement('div'); row.className = 'tabs'; row.style.flexWrap = 'wrap';
  for (const k in QCAT) { const b = document.createElement('button'); b.className = 'tab' + (on.includes(k) ? ' on' : ''); b.textContent = QCAT[k]; b.onclick = () => { let cur = SAVE.master.cats || Object.keys(QCAT); cur = cur.includes(k) ? cur.filter(x => x !== k) : cur.concat(k); if (!cur.length) cur = [k]; SAVE.master.cats = cur; Store.save(SAVE); openPanel2('culture'); }; row.appendChild(b); }
  body.appendChild(row);
}
function settingsPanel() {
  const body = panelShell('Réglages', 'gear'), box = document.createElement('div'); box.className = 'cards';
  const tog = (icn, name, get, set) => box.appendChild(cardEl(icn, name, get() ? 'Activé' : 'Désactivé', get() ? 'Couper' : 'Activer', 'q', () => { set(!get()); Store.save(SAVE); settingsPanel(); }));
  tog('sound', 'Son', () => !SAVE.muted, v => { SAVE.muted = !v; SFX.setMuted(SAVE.muted); setMuteIcon(); });
  tog('vibrate', 'Vibrations', () => SAVE.vib !== false, v => { SAVE.vib = v; });
  box.appendChild(cardEl('refresh', 'Recommencer', 'Efface toute la progression', 'Effacer', 'r', () => { if (confirm('Effacer toute ta progression ?')) { try { localStorage.clear(); } catch (e) { } location.reload(); } }));
  body.appendChild(box);
  const v = document.createElement('div'); v.className = 'hint'; v.textContent = 'The game from the Ads · version ' + GAME_VERSION; body.appendChild(v);
}
var GAME_VERSION = '0.3.0';
/* Fin de partie : étoiles, la leçon à retenir, Revanche */
function decorateEnd(r) {
  let st = $('eStars'); if (!st) { st = document.createElement('div'); st.id = 'eStars'; st.className = 'stars'; $('eTitle').after(st); }
  st.innerHTML = r.stars ? [1, 2, 3].map(i => `<span class="${i <= r.stars ? 'on' : ''}">${ic('starF')}</span>`).join('') : '';
  let ls = $('eLesson'); if (!ls) { ls = document.createElement('div'); ls.id = 'eLesson'; ls.className = 'lesson'; $('eStats').after(ls); }
  const prec = r.prec !== null && r.prec !== undefined && G.run === 'endless' ? `${ic('target')} ${Math.round(r.prec * 100)} %` : '';
  const txt = r.miss || r.err || (r.sansFaute ? ic('starF') + ' Sans faute' : '') || prec;
  ls.innerHTML = txt ? txt : ''; ls.style.display = txt ? '' : 'none';
  if ((G.run === 'duel' || G.run === 'mp') && !r.win && !r.camp) $('bNext').innerHTML = ic('refresh') + 'Revanche';
  if (r.camp || G.run === 'level' || G.run === 'army') { if (r.win) $('bNext').innerHTML = 'Continuer'; else $('bNext').innerHTML = ic('refresh') + 'Réessayer'; }
}
