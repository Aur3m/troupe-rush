'use strict';
/* ================= CONFIG : équilibrage ================= */
const PLATFORM = 'web';      // 'web' | 'crazygames' | 'android'
const TEST_ADS = true;       // simule les vidéos tant qu'aucun réseau n'est branché
const CONFIG = {
  roadHalf: 6, speed: 7.5, steerSpeed: 12,
  startTroops: 10, maxTroops: 2500, archerPow: 2.1, meleePow: 1.1, trapPct: .118,
  spacing: 0.235,
  fuse: { base: 120, vet: 25, col: 125, vetBonus: .1, colBonus: .25 }, // fusion Vétérans / Colosses
  levelBaseLen: 410, levelLenPerLvl: 10, levelMaxLen: 540,
  hpGrowth: 1.10,
  groupFrac: 0.40, groupFracPerLvl: 0.02, groupFracMax: 0.68,
  waveBase: 6, wavePerLvl: 1.4, waveMax: 44,
  enemyHp: 0.75, crateHp: 4.0, bossTime: 10, clashTick: 0.04, shooterCap: 12,
  stairs: [1.2, 1.4, 1.6, 1.8, 2, 2.5, 3, 3.5, 4, 5],
  keyChance: .4, offlineCap: 8, midgameGap: 180,
  upgrades: {
    start:  { name: 'Effectif de départ', desc: '+5 soldats au départ', icon: '👥', base: 40, growth: 1.45 },
    dmg:    { name: 'Dégâts',             desc: '+10 % de dégâts',       icon: '💥', base: 50, growth: 1.45 },
    rate:   { name: 'Cadence',            desc: '+8 % de cadence',       icon: '⚡', base: 50, growth: 1.45 },
    income: { name: 'Revenus',            desc: '+15 % de pièces',       icon: '💰', base: 60, growth: 1.5 },
  },
  weapons: {
    pistol:  { name: 'Pistolet',        icon: '🔫', interval: .42, dmg: 1.0,  speed: 42, range: 26, pellets: 1, spread: 0,   color: 0xf0dcb0, unlock: 1, cost: 0, desc: 'Équilibré' },
    assault: { name: "Fusil d'assaut",  icon: '🪖', interval: .16, dmg: .46,  speed: 52, range: 28, pellets: 1, spread: .03, color: 0xf0dcb0, unlock: 2, cost: 80, desc: 'Cadence élevée, dégâts faibles' },
    shotgun: { name: 'Fusil à pompe',   icon: '💥', interval: .70, dmg: 2.3,  speed: 34, range: 16, pellets: 5, spread: .34, color: 0xff7a30, unlock: 2, cost: 80, desc: 'Éventail de 5 plombs, courte portée' },
    rocket:  { name: 'Lance-roquettes', icon: '🚀', interval: 1.1, dmg: 3.3,  speed: 22, range: 30, pellets: 1, spread: 0,   color: 0xff4040, splash: 2.6, unlock: 3, cost: 150, desc: 'Lent, explosion de zone' },
    laser:   { name: 'Laser',           icon: '🔦', interval: .50, dmg: 1.45, speed: 80, range: 32, pellets: 1, spread: 0,   color: 0xff7a1a, pierce: true, unlock: 4, cost: 250, desc: 'Traverse les ennemis' },
    minigun: { name: 'Minigun',         icon: '⚙', interval: .30, dmg: .36,  speed: 56, range: 26, pellets: 1, spread: .05, color: 0xf0dcb0, minInterval: .06, spin: 1.5, unlock: 5, cost: 350, desc: 'Cadence extrême après chauffe' },
  },
  // Évolutions : arme + carte = arme évoluée
  evos: {
    pistol:  { perk: 'dmg',     name: "Arc d'or",       o: { dmg: 2.0, color: 0xffd700, pierceN: 1 } },
    assault: { perk: 'recruit', name: "Arc des maîtres",    o: { interval: .12, dmg: .5, pellets: 2, spread: .06 } },
    shotgun: { perk: 'pierce',  name: 'Arbalète à fléchettes',  o: { pellets: 8, range: 21, pierceN: 2, spread: .4 } },
    rocket:  { perk: 'dmg',     name: 'Baliste à éclats',       o: { splash: 3.6, frag: true, dmg: 3.8 } },
    laser:   { perk: 'rate',    name: 'Souffle de dragon',       o: { interval: .12, dmg: .45, color: 0x9ff8ff } },
    minigun: { perk: 'range',   name: 'Tempête de flèches',      o: { minInterval: .045, range: 34, dmg: .42 } },
  },
  heroes: {
    sarge: { name: 'Sergent',    icon: '🎖', skill: 'Frappe aérienne',  unlock: 4,  color: 0x3f7f2c },
    grena: { name: 'Grenadière', icon: '💣', skill: 'Grenades',         unlock: 12, color: 0xd9822b },
    garde: { name: 'Gardien',    icon: '🛡', skill: 'Mur de boucliers', unlock: 16, color: 0x6a7f99 },
    furie: { name: 'Furie',      icon: '🔥', skill: 'Rage',             unlock: 20, color: 0xc0272d },
  },
  themes: [
    { name: 'Prairie', sky: 0x9fd8f5, ground: 0x6cb24a, road: 0xc2a074, prop: 'tree' },
    { name: 'Désert',  sky: 0xffdcae, ground: 0xe6c27e, road: 0xc49a62, prop: 'rock' },
    { name: 'Neige',   sky: 0xd8e9f7, ground: 0xf2f6fa, road: 0xa89c8c, prop: 'pine' },
    { name: 'Ville',   sky: 0xb7d3ea, ground: 0x7aa050, road: 0x9a8f82, prop: 'building' },
    { name: 'Volcan',  sky: 0x6a2c26, ground: 0x3b2b29, road: 0x4b3b38, prop: 'rock' },
  ],
};
const HW = CONFIG.roadHalf;
// Améliorations d'arme en partie (caisses et portes de statistiques)
const WUPS = { dmg: { icon: '💥', t: 'Dégâts', v: 30, u: ' %' }, rate: { icon: '⚡', t: 'Cadence', v: 20, u: ' %' }, proj: { icon: '➕', t: 'Projectile', v: 1, u: '' }, range: { icon: '🎯', t: 'Portée', v: 20, u: ' %' } };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const PERKS = [
  { id: 'dmg',     icon: '💥', name: 'Puissance',        desc: '+20 % de dégâts' },
  { id: 'rate',    icon: '⚡', name: 'Tir rapide',  desc: '+25 % de cadence' },
  { id: 'pierce',  icon: '➶',  name: 'Flèches perçantes', desc: 'Traverse une cible de plus' },
  { id: 'recruit', icon: '➕', name: 'Recrutement',      desc: '+1 soldat toutes les 2 s' },
  { id: 'shield',  icon: '🛡', name: 'Bouclier',         desc: 'Absorbe le prochain contact' },
  { id: 'reinf',   icon: '👥', name: 'Renforts',         desc: '+30 % de soldats tout de suite' },
  { id: 'range',   icon: '🎯', name: 'Longue portée',    desc: '+30 % de portée' },
];
const POWERS = {
  double: { icon: '⚡', name: 'Tir double' }, magnet: { icon: '🧲', name: 'Aimant' },
  shield: { icon: '🛡', name: 'Bouclier' }, speed: { icon: '💨', name: 'Vitesse' },
};
// Skins : aucun effet sur les statistiques
const SKINS = [
  { id: 'bleu', t: 'color', name: 'Bleu', c: 0x2f7bff, h: 0x24508f, l: 0x1d3f8a },
  { id: 'vert', t: 'color', name: 'Forêt', c: 0x3f8f3a, h: 0x2a5a26, l: 0x23451f },
  { id: 'orange', t: 'color', name: 'Orange', c: 0xff8a1f, h: 0xb85a10, l: 0x7a3a08 },
  { id: 'violet', t: 'color', name: 'Violet', c: 0x8a4cff, h: 0x5a2aa8, l: 0x3a1a70 },
  { id: 'rose', t: 'color', name: 'Rose', c: 0xff5fa8, h: 0xc0306f, l: 0x80204a },
  { id: 'noir', t: 'color', name: 'Ombre', c: 0x2a2d35, h: 0x111318, l: 0x16181d, rare: 1 },
  { id: 'arctique', t: 'color', name: 'Arctique', c: 0xeaf4ff, h: 0x9fc4e8, l: 0x7e9ab8, rare: 1 },
  { id: 'or', t: 'color', name: 'Or', c: 0xffc83a, h: 0xb88a10, l: 0x8a6400, rare: 2 },
  { id: 'casque', t: 'helm', name: 'Casque' },
  { id: 'beret', t: 'helm', name: 'Béret' },
  { id: 'cornes', t: 'helm', name: 'Cornes', rare: 1 },
  { id: 'couronne', t: 'helm', name: 'Couronne', rare: 2 },
  { id: 'defaut', t: 'trail', name: 'Standard' },
  { id: 'bleue', t: 'trail', name: 'Traînée bleue', c: 0x5fd0ff },
  { id: 'verte', t: 'trail', name: 'Traînée verte', c: 0x6bff7a },
  { id: 'rose2', t: 'trail', name: 'Traînée rose', c: 0xff7ad0 },
  { id: 'arcenciel', t: 'trail', name: 'Arc-en-ciel', rare: 2 },
];
// Nouveautés annoncées (niveau => texte), calendrier de déblocage des fonctions du menu
const NOVELTY = {
  2: 'Caisses et tonneaux', 3: 'Premier boss : l\u2019ogre', 4: 'Première grille : une voie par rangée', 5: 'Portes vertes et prisonniers',
  6: 'Bataille : épées, archers, boucliers', 7: 'Trois portes', 8: 'Premier duel', 9: 'Gobelins archers', 10: 'Armées rivales',
  11: 'Chauves-souris et marteaux', 12: 'Battle royale et quatre portes', 13: 'Porte-étendards et ponts', 14: 'Trolls', 15: 'Brouillard', 18: 'Cinq portes',
};
const FEATURES = {
  master: { lvl: 1,  icon: '🧠', name: 'Maîtrise' }, labo: { lvl: 1, icon: '🧪', name: 'Labo' },
  shop: { lvl: 1,  icon: '🛒', name: 'Boutique' }, heroes: { lvl: 1, icon: '🎖', name: 'Héros' },
  quests: { lvl: 1,  icon: '📅', name: 'Quêtes' },   album: { lvl: 1, icon: '🎨', name: 'Album' },
  chests: { lvl: 1,  icon: '🗝', name: 'Coffres' },  endless: { lvl: 1, icon: '♾', name: 'Infini' },
  mp: { lvl: 1,  icon: '👑', name: 'Battle royale' }, duel: { lvl: 1, icon: '🤺', name: 'Duel' },
  barracks: { lvl: 1,  icon: '🏰', name: 'Caserne' },  road: { lvl: 1, icon: '🏁', name: 'Route' },
};
const INTRO = { // niveau d'apparition des éléments de partie
  gate3: 7, gate4: 12, gate5: 18, classes: 6,
  crate: 2, xbarrel: 2, perk: 3, boss: 3, runner: 3, charge: 3, cage: 4, stat: 5, cbarrel: 5, saw: 5, mystery: 5,
  bomber: 6, cyclic: 6, bar: 6, power: 7, tank: 7, moving: 7, shield: 8, wall: 8, castle: 8, shooter: 9, lock: 9, pit: 9,
  rival: 10, flyer: 11, roller: 11, hammer: 11, tower: 12, flag: 13, bridge: 13, mini: 14, conv: 14, chain: 15, slider: 15,
  twin: 4, /* rangées « deux bonnes portes », pour le passage à cheval : jamais expliquées, à découvrir */
};

/* ================= Utilitaires ================= */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const $ = id => document.getElementById(id);
const lastCall = {};
function every(key, ms) { const t = performance.now(); if (lastCall[key] && t - lastCall[key] < ms) return false; lastCall[key] = t; return true; }
function buzz(ms) { if (G.sim || !SAVE.vib) return; if (every('vib', 140)) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } } }
const fmt = n => String(n).replace('.', ',');
// compteur lisible : 1 250, puis 12,5 k
const fmtN = n => n < 10000 ? Math.round(n).toLocaleString('fr-FR') : (Math.round(n / 100) / 10).toString().replace('.', ',') + ' k';
const capN = () => 99999;
function dayStr(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function dayNum(s) { const [y, m, d] = s.split('-').map(Number); return Math.round(new Date(y, m - 1, d).getTime() / 86400000); }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ================= Sauvegarde v2 (reprend la v1) ================= */
const Store = (() => {
  const K = 'troupeRush_v1'; let mem = null;
  function defaults() {
    return {
      v: 2, level: 1, coins: 0, keys: 0, up: { start: 0, dmg: 0, rate: 0, income: 0, def: 0 },
      played: 0, stars: {}, seenBattle: 0, tips: {}, lang: '', quality: 'auto', lastVer: '', errLog: [], master: { lvl: 1, best: {}, daily: {} },
      weapons: { pistol: 1, assault: 0, shotgun: 0, rocket: 0, laser: 0, minigun: 0 }, equip: 'pistol',
      heroes: { sarge: 0, grena: 0, garde: 0, furie: 0 }, hero: 'sarge',
      skins: { owned: { bleu: 1, casque: 1, defaut: 1 }, color: 'bleu', helm: 'casque', trail: 'defaut' },
      muted: false, vib: true, daily: { last: null, streak: 0 }, missions: { date: null, list: [] },
      challenge: { date: null, done: false }, endless: { best: 0 }, road: { start: null, xp: 0, claimed: [] },
      barracks: { last: Date.now() }, seen: {}, tuto: {}, fails: { level: 0, count: 0 }, wins: 0, noAds: false, lastClock: 0, lastMid: 0, mp: { tr: 0, played: 0, wins: 0 },
      an: { sessions: 0, days: {}, started: 0, failed: 0, done: 0, rewarded: 0, midgame: 0, time: 0, unlocks: {}, log: [] },
    };
  }
  function migrate(d) {
    const s = defaults();
    if (!d) return s;
    if (d.v !== 2) { s.level = d.level || 1; s.coins = d.coins || 0; s.up = Object.assign(s.up, d.up || {}); s.muted = !!d.muted; return s; }
    for (const k in s) if (d[k] !== undefined) s[k] = (typeof s[k] === 'object' && s[k] && !Array.isArray(s[k])) ? Object.assign(s[k], d[k]) : d[k];
    return s;
  }
  function load() { let d = null; try { d = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { d = null; } return migrate(d || mem); }
  function save(d) { if (typeof G !== 'undefined' && G.sim) return; mem = JSON.parse(JSON.stringify(d)); const j = JSON.stringify(d); try { localStorage.setItem(K, j); } catch (e) { } if (typeof NativeSave !== 'undefined') NativeSave.put(j); }
  const key = K;
  return { load, save, defaults, key };
})();
let SAVE = Store.load();
// Horloge : ignore un retour en arrière de l'heure système
function now() { const t = Date.now(); if (t < SAVE.lastClock - 60000) return SAVE.lastClock; if (t > SAVE.lastClock) SAVE.lastClock = t; return t; }
function today() { return dayStr(now()); }
function upCost(k) { const u = CONFIG.upgrades[k]; return Math.round(u.base * Math.pow(u.growth, SAVE.up[k])); }
const unlocked = f => SAVE.level >= FEATURES[f].lvl;

/* ================= Son (Web Audio, synthétisé) ================= */
/* Sons : tout est synthétisé (aucun fichier). Chaque son a plusieurs couches (corps, attaque, brillance), une petite variation de hauteur à chaque fois, et passe par une réverbération courte et un compresseur. */
const SFX = (() => {
  let live = null, cur = null;
  function graph(c) {
    const out = c.createGain(); out.gain.value = SAVE.muted ? 0 : .7;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .18;
    out.connect(comp); comp.connect(c.destination);
    const len = Math.floor(c.sampleRate * .6), nb = c.createBuffer(1, len, c.sampleRate), ch = nb.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    /* réverbération : bruit qui s'éteint en 1,2 s, adouci dans les aigus */
    const rl = Math.floor(c.sampleRate * 1.2), ib = c.createBuffer(1, rl, c.sampleRate), ic = ib.getChannelData(0); let p = 0;
    for (let i = 0; i < rl; i++) { p = p * .55 + (Math.random() * 2 - 1) * .45; ic[i] = p * Math.pow(1 - i / rl, 2.8); }
    const cv = c.createConvolver(); cv.buffer = ib; const rev = c.createGain(); rev.gain.value = .5; rev.connect(cv); cv.connect(out);
    return { c, out, rev, nb };
  }
  function init() {
    /* retour d'arrière-plan : sur iPhone le contexte audio revient « interrompu », ou annoncé actif mais muet. Au premier appui après le retour, on en ouvre un neuf. */
    if (live && (stale || live.c.state === 'closed')) { try { live.c.close(); } catch (e) { } live = cur = null; S._cg = null; S._cv = S._cl = undefined; }
    stale = false;
    if (live) { if (live.c.state !== 'running') { try { live.c.resume(); } catch (e) { } } return; }
    try { live = cur = graph(new (window.AudioContext || window.webkitAudioContext)()); if (live.c.state !== 'running') live.c.resume(); } catch (e) { live = cur = null; }
  }
  let stale = false;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (live) stale = true; } else if (live && !stale && live.c.state !== 'running') { try { live.c.resume(); } catch (e) { } } });
  window.addEventListener('pagehide', () => { if (live) stale = true; });
  for (const ev of ['pointerdown', 'touchend']) window.addEventListener(ev, () => { if (live && (stale || live.c.state !== 'running')) init(); }, true);
  const ok = () => cur && !(typeof G !== 'undefined' && G.sim), jit = k => 1 + (Math.random() - .5) * (k || .05);
  /* sortie d'une voix : enveloppe (attaque, extinction), filtre et part de réverbération en option */
  function env(src, t, dur, vol, o) {
    const c = cur.c, g = c.createGain(), a = o.a || .004; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0006, t + Math.max(dur, a + .01));
    let n = src; if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, t + dur); n.connect(f); n = f; }
    n.connect(g); g.connect(cur.out); if (o.rv) { const r = c.createGain(); r.gain.value = o.rv; g.connect(r); r.connect(cur.rev); }
  }
  function tone(f, dur, type, vol, f2, delay, o) {
    if (!ok()) return; o = o || {}; const c = cur.c, t = c.currentTime + (delay || 0), mix = c.createGain();
    for (const d of o.det ? [0, o.det, -o.det] : [0]) { const os = c.createOscillator(); os.type = type || 'triangle'; os.detune.value = d; os.frequency.setValueAtTime(f, t); if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + dur); os.connect(mix); os.start(t); os.stop(t + dur + .05); }
    mix.gain.value = o.det ? .45 : 1; env(mix, t, dur, vol || .1, o);
  }
  function noise(dur, vol, freq, delay, o) {
    if (!ok()) return; o = o || {}; const c = cur.c, t = c.currentTime + (delay || 0), s = c.createBufferSource(); s.buffer = cur.nb; s.loop = dur > .55; s.playbackRate.value = jit(.3);
    const fl = c.createBiquadFilter(); fl.type = o.type || 'lowpass'; fl.Q.value = o.q || .8; fl.frequency.setValueAtTime(freq, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    s.connect(fl); s.start(t, Math.random() * .3); s.stop(t + dur + .05); env(fl, t, dur, vol, o);
  }
  /* cloche ou métal : une onde en module une autre, la modulation s'éteint plus vite que le son */
  function bell(f, ratio, idx, dur, vol, delay, o) {
    if (!ok()) return; o = o || {}; const c = cur.c, t = c.currentTime + (delay || 0), car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain();
    car.frequency.setValueAtTime(f, t); mod.frequency.setValueAtTime(f * ratio, t); mg.gain.setValueAtTime(f * idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, f * idx * .04), t + dur * .7);
    mod.connect(mg); mg.connect(car.frequency); car.start(t); mod.start(t); car.stop(t + dur + .05); mod.stop(t + dur + .05); env(car, t, dur, vol, o);
  }
  const brass = (f, dur, vol, delay, lp) => tone(f, dur, 'sawtooth', vol, null, delay, { det: 7, a: .025, lp: lp || 1900, lp2: (lp || 1900) * .45, rv: .5 });
  const S = {
    init, setMuted(m) { if (live) live.out.gain.value = m ? 0 : .7; },
    /* rumeur de public : bruit filtré sur trois bandes de voix, volume qui ondule ; v = 0 coupe */
    crowd(v) {
      if (!ok() || cur !== live) return; const ctx = live.c, t = ctx.currentTime;
      if (!this._cg) {
        if (!v) return; const g = this._cg = ctx.createGain(); g.gain.value = 0; g.connect(live.out);
        for (const [f, q, k] of [[520, 1.1, 1], [1150, 1.4, .7], [2300, 1.8, .35]]) {
          const s = ctx.createBufferSource(); s.buffer = live.nb; s.loop = true; s.playbackRate.value = .8 + Math.random() * .4; const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
          const gg = ctx.createGain(); gg.gain.value = k; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .6 + Math.random() * 1.4; lg.gain.value = k * .45; lfo.connect(lg); lg.connect(gg.gain); lfo.start();
          s.connect(fl); fl.connect(gg); gg.connect(g); s.start();
        }
      }
      if (this._cv !== v) { this._cv = v; this._cg.gain.setTargetAtTime(v, t, v > (this._cl || 0) ? .12 : .5); this._cl = v; }
    },
    /* corde d'arc et sifflement */
    shoot(w) {
      if (!every('shot', w === 'minigun' || w === 'assault' ? 60 : 80)) return;
      tone(260 * jit(.2), .07, 'triangle', .06, 170); noise(.09, .055, 1800, .01, { type: 'bandpass', f2: 4200, q: 1.5 });
      if (w === 'rocket') tone(120, .3, 'triangle', .06, 60);
    },
    good() { const d = jit(.04); [523, 659, 784].forEach((f, i) => bell(f * d, 2, 1.1, .3, .06, i * .055, { rv: .35 })); bell(1046 * d, 2, .8, .45, .04, .17, { rv: .5 }); noise(.16, .012, 7000, .15, { type: 'highpass' }); },
    mult(n) { const b = 392 * jit(.03), k = 3 + n; for (let i = 0; i < k; i++) bell(b * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(i, 7)] / 12), 2, 1.2, .22, .05, i * .05, { rv: .3 }); [1, 1.25, 1.5].forEach(m => bell(b * 2 * m, 2, .7, .6, .035, k * .05, { rv: .6 })); noise(.4, .014, 3000, k * .05, { type: 'highpass', f2: 9000, a: .1 }); },
    combo(n) { const f = 440 * Math.pow(2, Math.min(n, 14) / 12); tone(f, .16, 'triangle', .06, null, 0, { det: 6, rv: .25 }); bell(f * 2, 3, .6, .14, .025, .05, { rv: .3 }); },
    bad() { const d = jit(.04); tone(233 * d, .2, 'sawtooth', .06, 196 * d, 0, { det: 9, lp: 1100, lp2: 400 }); tone(185 * d, .32, 'sawtooth', .06, 147 * d, .12, { det: 9, lp: 900, lp2: 300, rv: .3 }); tone(90, .16, 'sine', .1, 48); noise(.1, .05, 600); },
    boom(big) {
      if (!every('boom', 70)) return; const L = big ? 1 : .45;
      noise(.9 * L, big ? .5 : .28, big ? 1400 : 1900, 0, { f2: 110, rv: .5 }); tone((big ? 85 : 120) * jit(.1), .75 * L, 'sine', big ? .4 : .22, 30); noise(.05, .2, 5000, 0, { type: 'highpass' });
      for (let i = 0; i < (big ? 5 : 2); i++) noise(.06, .05, 1200 + Math.random() * 2500, .12 + Math.random() * .5 * L, { type: 'bandpass', q: 2 }); // retombées
    },
    /* choc de lames */
    die() { if (!every('die', 50)) return; bell((1500 + Math.random() * 1100), 3.7, 1.6, .09, .03); noise(.035, .06, 5200, 0, { type: 'highpass' }); },
    hit() { if (!every('hit', 45)) return; tone(170 * jit(.2), .06, 'sine', .06, 85); noise(.03, .035, 900, 0, { type: 'bandpass', q: 1.2 }); },
    coin() { if (!every('coin', 40)) return; const f = 1568 * jit(.08); bell(f, 2.76, .9, .16, .035); bell(f * 1.335, 2.76, .7, .22, .028, .045, { rv: .2 }); },
    pick() { const d = jit(.03); [660, 880, 1320].forEach((f, i) => bell(f * d, 2, 1, .24, .07, i * .055, { rv: .4 })); noise(.2, .012, 6000, .1, { type: 'highpass' }); },
    step(i) { const f = 400 + i * 70; tone(f, .16, 'sine', .1); tone(f * 4, .05, 'sine', .03); noise(.02, .03, 2500, 0, { type: 'bandpass', q: 2 }); },
    win() {
      [523, 659, 784].forEach((f, i) => brass(f, .2, .075, i * .12)); [523, 659, 784, 1046].forEach(f => brass(f, .95, .05, .38, 2400));
      tone(98, .5, 'sine', .16, 55, .38); noise(.9, .018, 5000, .38, { type: 'highpass', f2: 9000, a: .05, rv: .5 }); [1568, 2093, 2637].forEach((f, i) => bell(f, 2, .6, .5, .02, .5 + i * .09, { rv: .6 }));
    },
    lose() { [392, 349, 311, 233].forEach((f, i) => brass(f, i === 3 ? .8 : .3, .06, i * .2, 1000)); tone(70, .7, 'sine', .14, 38, .6); },
    click() { noise(.02, .09, 2400, 0, { type: 'bandpass', q: 2.5 }); tone(560 * jit(.06), .05, 'sine', .1, 400); },
    warn() { if (!every('warn', 250)) return; tone(330, .11, 'square', .035, null, 0, { lp: 1300 }); tone(277, .16, 'square', .035, null, .12, { lp: 1300, rv: .2 }); },
    /* cor de guerre */
    horn() { for (const [f, v] of [[147, .06], [220, .04], [294, .018]]) tone(f * .97, 1.3, 'sawtooth', v, f, 0, { det: 8, a: .14, lp: 620, lp2: 900, rv: .7 }); noise(.7, .02, 700, .05, { a: .2 }); },
    /* volée de flèches : cordes puis souffle qui monte */
    volley() { if (!every('volley', 200)) return; tone(230 * jit(.15), .08, 'triangle', .035, 160); noise(.45, .06, 1100, .02, { type: 'bandpass', f2: 4600, q: 1.3, a: .1, rv: .25 }); },
    clang() { if (!every('clang', 80)) return; bell(820 * jit(.3), 2.41, 2.6, .24, .03, 0, { rv: .3 }); noise(.03, .045, 5200, 0, { type: 'highpass' }); },
    thud() { if (!every('thud', 90)) return; tone(110 * jit(.15), .2, 'sine', .14, 42); noise(.09, .07, 520); },
    evo() { [392, 523, 659, 784, 1046].forEach((f, i) => bell(f, 2, 1.3, .26, .055, i * .07, { rv: .4 })); [1046, 1318, 1568].forEach(f => bell(f, 2, .7, .9, .035, .36, { rv: .7 })); noise(.6, .02, 1500, 0, { type: 'bandpass', f2: 8000, q: 1, a: .3 }); },
    /* la route s'élargit (ou se resserre) : dalles de pierre qui glissent, choc sourd à l'arrivée */
    widen(out) { if (!every('widen', 300)) return; noise(.5, out ? .16 : .09, out ? 260 : 700, 0, { f2: out ? 900 : 240, a: .06, rv: .3 }); tone(out ? 62 : 80, .45, 'sine', out ? .2 : .1, out ? 44 : 60, 0, { a: .03 }); tone(96, .22, 'sine', out ? .22 : .1, 40, .32); noise(.08, out ? .1 : .05, 900, .32, { rv: .4 }); if (out) [392, 523].forEach((f, i) => bell(f, 2, .9, .3, .03, .3 + i * .06, { rv: .5 })); },
    /* contrôle hors ligne : rend chaque son dans un contexte muet et mesure son niveau (aucune écoute possible côté outil) */
    async _mesure() {
      const res = {}, keep = cur, list = { click: [], good: [], mult: [1], combo: [5], bad: [], boom: [true], die: [], hit: [], coin: [], pick: [], step: [2], win: [], lose: [], warn: [], horn: [], volley: [], clang: [], thud: [], evo: [], shoot: ['pistol'], widen: [true] };
      for (const k in list) {
        const oc = new OfflineAudioContext(1, 44100 * 3, 44100); cur = graph(oc); cur.out.gain.value = .7; for (const key in lastCall) delete lastCall[key]; S[k](...list[k]); cur = keep;
        const d = (await oc.startRendering()).getChannelData(0); let pk = 0, sq = 0, last = 0, nan = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v !== v) nan++; if (v > pk) pk = v; sq += v * v; if (v > .003) last = i; }
        res[k] = { pic: +pk.toFixed(3), duree: +(last / 44100).toFixed(2), rms: +Math.sqrt(sq / Math.max(1, last)).toFixed(4), nan };
      }
      return res;
    },
  };
  return S;
})();

/* ================= Analytics local ================= */
const AN = {
  t0: Date.now(),
  ev(e, d) {
    if (typeof G !== 'undefined' && G.sim) return;
    const a = SAVE.an; a.log.push(Object.assign({ t: Date.now(), e }, d || {})); if (a.log.length > 250) a.log.splice(0, a.log.length - 250);
    if (e === 'level_start') a.started++; else if (e === 'level_fail') a.failed++; else if (e === 'level_done') a.done++;
    else if (e === 'rewarded') a.rewarded++; else if (e === 'midgame') a.midgame++; else if (e === 'unlock') a.unlocks[d.f] = SAVE.level;
    Platform.track(e, d);
  },
  session() { const a = SAVE.an, d = today(); a.sessions++; a.days[d] = (a.days[d] || 0) + 1; const ks = Object.keys(a.days).sort(); while (ks.length > 40) delete a.days[ks.shift()]; this.t0 = Date.now(); },
  flush() { SAVE.an.time += Math.round((Date.now() - this.t0) / 1000); this.t0 = Date.now(); Store.save(SAVE); },
};

/* ================= Adaptateur de plateforme (pubs, achats) ================= */
const Platform = (() => {
  let adBusy = false;
  function simulate(done, label) {
    const ov = $('adov'); ov.classList.remove('hide'); $('adov').firstElementChild.textContent = label || 'Publicité (simulée)';
    let n = 3; $('adCount').textContent = n;
    const it = setInterval(() => { n--; $('adCount').textContent = n; if (n <= 0) { clearInterval(it); ov.classList.add('hide'); adBusy = false; done(true); } }, 700);
  }
  const sdk = () => window.CrazyGames && window.CrazyGames.SDK;
  return {
    init() {
      if (PLATFORM === 'crazygames' && !sdk()) { const s = document.createElement('script'); s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'; s.onload = () => { try { sdk().init(); } catch (e) { } }; document.head.appendChild(s); }
    },
    rewardedAvailable() { return PLATFORM !== 'web' || TEST_ADS; },
    showRewarded(onReward, onFail) {
      if (adBusy) return; adBusy = true; const fail = () => { adBusy = false; onFail && onFail(); };
      const ok = () => { adBusy = false; AN.ev('rewarded'); onReward(); };
      if (PLATFORM === 'crazygames' && sdk()) { SFX.setMuted(true); sdk().ad.requestAd('rewarded', { adFinished: () => { SFX.setMuted(SAVE.muted); ok(); }, adError: () => { SFX.setMuted(SAVE.muted); fail(); } }); return; }
      if (PLATFORM === 'android' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) { /* branchement AdMob : prepareRewardVideoAd puis showRewardVideoAd */ fail(); return; }
      if (TEST_ADS) simulate(ok); else fail();
    },
    // Vidéo imposée : jamais avant le niveau 4, ni plus d'une toutes les 3 min, ni après une défaite
    showMidgame(done) {
      const t = Date.now();
      if (SAVE.noAds || SAVE.level < 4 || t - SAVE.lastMid < CONFIG.midgameGap * 1000 || (PLATFORM === 'web' && !TEST_ADS)) { done(); return; }
      SAVE.lastMid = t; AN.ev('midgame');
      if (PLATFORM === 'crazygames' && sdk()) { sdk().ad.requestAd('midgame', { adFinished: done, adError: done }); return; }
      done(); /* pas de fausse publicité imposée tant qu'aucun réseau n'est branché : elle ne rapportait rien et affichait un texte de développement */
    },
    purchase(id, onDone) { if (TEST_ADS || PLATFORM === 'web') simulate(() => onDone(true), 'Achat simulé'); else onDone(false); },
    track(e, d) { /* point de branchement vers les statistiques de la plateforme */ },
  };
})();
