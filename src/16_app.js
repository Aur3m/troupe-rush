/* ================= Application Android (Capacitor) : retour, arrière-plan, vibrations, sauvegarde, qualité, erreurs ================= */
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const plug = n => { try { return CAP && ((CAP.Plugins && CAP.Plugins[n]) || (CAP.registerPlugin && CAP.registerPlugin(n))); } catch (e) { return null; } };
const PApp = NATIVE ? plug('App') : null, PHap = NATIVE ? plug('Haptics') : null, PPref = NATIVE ? plug('Preferences') : null;
var NativeSave = { t: 0, put(j) { if (!PPref) return; clearTimeout(this.t); this.t = setTimeout(() => { try { PPref.set({ key: 'save', value: j }); } catch (e) { } }, 400); } };
const CONTACT_EMAIL = ''; // à remplir : adresse qui reçoit les avis des testeurs (voir docs/BETA.md)
const SITE = 'https://aur3m.github.io/troupe-rush/';
const ADS_ON = !NATIVE; // bêta Android : aucune publicité, les boutons vidéo sont masqués
if (!ADS_ON) document.body.classList.add('noads');
const RELEASE_NOTES = ['Tous les modèles refaits : boss, ennemis, soldats, pièges, portes, château', 'Une formation par classe : boucliers devant, épées au milieu, archers derrière', 'Combat final refait, avec bandeau VS et bouton Passer', 'Fin de combat détaillée : qui avait quoi, et pourquoi', 'Portes dorées ×2, rares et gardées', 'Étoiles visibles pendant la partie', 'Passage à cheval : vise le pilier pour couper l’armée entre deux portes'];
if (PPref) PPref.get({ key: 'save' }).then(r => { // si le stockage web a été vidé, la copie native reprend le relais
  try { const v = r && r.value; if (v && !localStorage.getItem(Store.key)) { localStorage.setItem(Store.key, v); location.reload(); } } catch (e) { }
}).catch(() => { });
function buzz(ms) {
  if (G.sim || SAVE.vib === false || !every('vib', 140)) return;
  if (PHap) { try { PHap.impact({ style: ms > 100 ? 'HEAVY' : ms > 40 ? 'MEDIUM' : 'LIGHT' }); } catch (e) { } return; }
  try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { }
}
if (PApp) {
  PApp.addListener('backButton', () => { // bouton retour : panneau, puis pause, puis quitter
    const vis = id => $(id) && !$(id).classList.contains('hide');
    if (vis('panel')) return $('pClose').click();
    if ((G.mode === 'run' || G.mode === 'bonus') && (G.run === 'mp' || G.run === 'duel') && !G.camp) return $('btnPause').onclick();
    if (G.mode === 'run' || G.mode === 'bonus') return pauseGame();
    if (G.mode === 'pause') return $('bResume').click();
    if (G.mode === 'end') return goMenu();
    if (G.mode === 'menu' && confirm(T('Quitter le jeu ?'))) PApp.exitApp();
  });
  PApp.addListener('pause', () => { pauseGame(true); SFX.setMuted(true); AN.flush(); });
  PApp.addListener('resume', () => { SFX.setMuted(SAVE.muted); });
}
/* Qualité : réglée automatiquement sur les premières secondes de jeu, modifiable dans les réglages */
const Quality = {
  smp: [], decided: SAVE.quality !== 'auto',
  apply() {
    const q = this.level(); renderer.setPixelRatio(q === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, q === 'high' ? 2.5 : 1.75)); resize();
  },
  level() { return SAVE.quality === 'auto' ? (SAVE.qAuto || 'mid') : SAVE.quality; },
  sample(dt) {
    if (this.decided || G.mode !== 'run') return; this.smp.push(dt);
    if (this.smp.length >= 150) { const s = this.smp.slice(30).sort((a, b) => a - b), med = s[s.length >> 1]; SAVE.qAuto = med > 1 / 40 ? 'low' : med < 1 / 55 ? 'high' : 'mid'; this.decided = true; Store.save(SAVE); this.apply(); }
  },
};
Quality.apply();
let lastFrameT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  if (Quality.level() === 'low' && SAVE.eco && t - lastFrameT < 30) return; // mode économie : 30 images par seconde
  let dt = Math.min(.05, Math.max(0, (t - lastT) / 1000)); lastT = t; lastFrameT = t; G.dtAvg = lerp(G.dtAvg || dt, dt, .05); Quality.sample(dt); stepFrame(dt);
}
/* Erreurs : enregistrées sur l'appareil ; si elles s'enchaînent, retour à l'accueil plutôt qu'un écran figé */
const ERR = { n: 0, t: 0 };
function logErr(m) {
  try { SAVE.errLog = (SAVE.errLog || []).concat({ m: String(m && m.message || m).slice(0, 200), v: GAME_VERSION, d: Date.now(), mode: G.mode }).slice(-20); Store.save(SAVE); } catch (e) { }
  const n = Date.now(); if (n - ERR.t > 5000) ERR.n = 0; ERR.t = n;
  if (++ERR.n >= 3 && G.mode !== 'menu') { ERR.n = 0; try { goMenu(); toast(T('Un problème est survenu, retour à l\u2019accueil'), 2500); } catch (e) { } }
}
window.addEventListener('error', e => logErr(e.message || e)); window.addEventListener('unhandledrejection', e => logErr(e.reason));
/* Nouveautés : une fois par version */
function whatsNew() {
  if (!SAVE.played || SAVE.lastVer === GAME_VERSION) { SAVE.lastVer = GAME_VERSION; Store.save(SAVE); return; }
  SAVE.lastVer = GAME_VERSION; Store.save(SAVE);
  const body = panelShell(T('Nouveautés'), 'star'), box = document.createElement('div'); box.className = 'cards';
  for (const n of RELEASE_NOTES) { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<div class="ci">${ic('check')}</div><b>${T(n)}</b>`; box.appendChild(c); }
  body.appendChild(box);
}
function feedback() {
  if (!CONTACT_EMAIL) return;
  const b = `\n\n---\n${T('Version')} ${GAME_VERSION} · ${navigator.userAgent} · ${T('Niveau')} ${SAVE.level}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('The game from the Ads ' + GAME_VERSION)}&body=${encodeURIComponent(b)}`;
}
/* Réglages complets */
function settingsPanel() {
  const body = panelShell(T('Réglages'), 'gear'), box = document.createElement('div'); box.className = 'cards';
  const row = (icn, name, val, btn, cls, fn) => box.appendChild(cardEl(icn, T(name), val, T(btn), cls, () => { fn(); Store.save(SAVE); settingsPanel(); }));
  row(SAVE.muted ? 'mute' : 'sound', 'Son', T(SAVE.muted ? 'Coupé' : 'Activé'), SAVE.muted ? 'Activer' : 'Couper', 'q', () => { SAVE.muted = !SAVE.muted; SFX.setMuted(SAVE.muted); setMuteIcon(); });
  row('vibrate', 'Vibrations', T(SAVE.vib === false ? 'Coupées' : 'Activées'), SAVE.vib === false ? 'Activer' : 'Couper', 'q', () => { SAVE.vib = SAVE.vib === false; });
  const QN = { auto: 'Automatique', high: 'Haute', mid: 'Moyenne', low: 'Économie' }, QO = ['auto', 'high', 'mid', 'low'];
  row('eye', 'Qualité', T(QN[SAVE.quality] || 'Automatique'), 'Changer', 'q', () => { SAVE.quality = QO[(QO.indexOf(SAVE.quality) + 1) % QO.length]; SAVE.eco = SAVE.quality === 'low'; Quality.decided = SAVE.quality !== 'auto'; Quality.apply(); });
  row('globe', 'Langue', LANG() === 'en' ? 'English' : 'Français', 'Changer', 'q', () => { SAVE.lang = LANG() === 'en' ? 'fr' : 'en'; Store.save(SAVE); location.reload(); });
  if (CONTACT_EMAIL) row('mail', 'Donner mon avis', T('Un e-mail avec la version du jeu'), 'Écrire', '', feedback);
  row('info', 'Confidentialité', T('Aucune donnée personnelle collectée'), 'Lire', 'q', () => window.open(SITE + 'privacy.html', '_blank'));
  row('refresh', 'Recommencer', T('Efface toute la progression'), 'Effacer', 'r', () => { if (confirm(T('Effacer toute ta progression ?'))) { try { localStorage.clear(); if (PPref) PPref.clear(); } catch (e) { } setTimeout(() => location.reload(), 200); } });
  body.appendChild(box);
  const v = document.createElement('div'); v.className = 'hint'; v.textContent = 'The game from the Ads · ' + T('version') + ' ' + GAME_VERSION; body.appendChild(v);
}
