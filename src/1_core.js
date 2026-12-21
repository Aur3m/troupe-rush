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
  twin: 20, /* rangées « deux bonnes portes », pour le passage à cheval : technique avancée, après tous les autres éléments */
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
const SFX = (() => {
  let ctx = null, master = null, nb = null;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = SAVE.muted ? 0 : .45; master.connect(ctx.destination);
      const len = ctx.sampleRate * .6; nb = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = nb.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }
  const ok = () => ctx && !(typeof G !== 'undefined' && G.sim);
  function tone(f, dur, type, vol, f2, delay) {
    if (!ok()) return; const t = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'square';
    o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
  }
  function noise(dur, vol, freq, delay) {
    if (!ok()) return; const t = ctx.currentTime + (delay || 0);
    const s = ctx.createBufferSource(); s.buffer = nb; const fl = ctx.createBiquadFilter(); fl.type = 'lowpass';
    fl.frequency.setValueAtTime(freq, t); const g = ctx.createGain(); g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .03);
  }
  const shot = { pistol: [1100, .06, .10], assault: [1700, .04, .07], shotgun: [600, .14, .18], rocket: [300, .28, .16], minigun: [2000, .03, .05] };
  return {
    init, setMuted(m) { if (master) master.gain.value = m ? 0 : .45; },
    /* rumeur de public : bruit filtré sur trois bandes de voix, volume qui ondule ; v = 0 coupe */
    crowd(v) {
      if (!ok()) return; const t = ctx.currentTime;
      if (!this._cg) {
        if (!v) return; const g = this._cg = ctx.createGain(); g.gain.value = 0; g.connect(master);
        for (const [f, q, k] of [[520, 1.1, 1], [1150, 1.4, .7], [2300, 1.8, .35]]) {
          const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = .8 + Math.random() * .4; const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
          const gg = ctx.createGain(); gg.gain.value = k; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .6 + Math.random() * 1.4; lg.gain.value = k * .45; lfo.connect(lg); lg.connect(gg.gain); lfo.start();
          s.connect(fl); fl.connect(gg); gg.connect(g); s.start();
        }
      }
      if (this._cv !== v) { this._cv = v; this._cg.gain.setTargetAtTime(v, t, v > (this._cl || 0) ? .12 : .5); this._cl = v; }
    },
    shoot(w) {
      if (!every('shot', w === 'minigun' || w === 'assault' ? 60 : 80)) return;
      if (w === 'laser') { tone(1800, .12, 'sawtooth', .035, 500); return; }
      const c = shot[w]; noise(c[1] * .8, c[2] * .55, c[0] * 1.6 + Math.random() * 300); tone(900 + Math.random() * 120, .05, 'sine', .02, 500); if (w === 'rocket') tone(120, .3, 'triangle', .06, 60); // corde d'arc et sifflement
    },
    good() { const d = 1 + (Math.random() - .5) * .04; [523, 659, 784].forEach((f, i) => tone(f * d, .16, 'triangle', .08, null, i * .05)); tone(1046 * d, .22, 'sine', .05, null, .15); },
    mult(n) { const b = 392; for (let i = 0; i < 3 + n; i++) tone(b * Math.pow(2, i * 4 / 12), .12, 'triangle', .06, null, i * .045); tone(b * 4, .3, 'sine', .045, null, (3 + n) * .045); },
    combo(n) { const f = 440 * Math.pow(2, Math.min(n, 14) / 12); tone(f, .14, 'triangle', .07); tone(f * 1.5, .12, 'triangle', .04, null, .06); },
    bad() { [330, 262, 196].forEach((f, i) => tone(f, .18, 'triangle', .08, null, i * .07)); noise(.12, .05, 500); },
    boom(big) { if (!every('boom', 70)) return; noise(big ? .9 : .35, big ? .55 : .3, big ? 350 : 700); tone(big ? 70 : 110, big ? .7 : .3, 'sine', .3, 30); },
    die() { if (!every('die', 50)) return; noise(.05, .05, 2600 + Math.random() * 1500); tone(1800 + Math.random() * 600, .05, 'sine', .015, 900); }, // choc de lames
    hit() { if (!every('hit', 45)) return; tone(180, .04, 'square', .03, 120); },
    coin() { if (!every('coin', 40)) return; tone(1320 + Math.random() * 200, .06, 'triangle', .05, 1900); },
    pick() { [660, 880, 1320].forEach((f, i) => tone(f, .1, 'triangle', .12, null, i * .05)); },
    step(i) { tone(400 + i * 70, .12, 'triangle', .12); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .2, 'triangle', .13, null, i * .1)); },
    lose() { [440, 392, 349, 262].forEach((f, i) => tone(f, .28, 'triangle', .12, null, i * .15)); },
    click() { tone(660, .05, 'triangle', .06); tone(990, .04, 'sine', .03, null, .02); },
    warn() { if (!every('warn', 250)) return; tone(220, .22, 'square', .05, 170); },
    horn() { tone(196, 1.1, 'sawtooth', .045, 185); tone(294, 1.1, 'sawtooth', .03, 282, .06); noise(.5, .04, 900, .05); },
    volley() { if (!every('volley', 200)) return; noise(.4, .07, 3400); tone(700, .3, 'sine', .012, 300); },
    clang() { if (!every('clang', 80)) return; tone(2300 + Math.random() * 900, .1, 'triangle', .022, 1500); noise(.04, .05, 5200); },
    thud() { if (!every('thud', 90)) return; tone(95, .14, 'sine', .09, 45); noise(.07, .07, 700); },
    evo() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .16, 'sawtooth', .07, null, i * .07)); },
  };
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
