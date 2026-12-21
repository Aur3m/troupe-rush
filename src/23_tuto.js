/* ================= Didacticiel : une carte animée à la première rencontre de chaque mécanique, sans quitter la partie ================= */
// Le jeu passe au ralenti pendant la carte : le joueur lit et continue de jouer. « Comment jouer » (menu) rejoue toutes les cartes.
const TU = {
  gates: { t: 'Choisis ta porte', d: 'Glisse le doigt vers la porte qui grossit ton armée.' },
  classes: { t: 'Trois classes', d: 'Les épées battent les archers, les archers battent les boucliers, les boucliers battent les épées.' },
  conv: { t: 'Conversion', d: 'Cette porte change des épées en une autre classe. Passe-la avant un ×2 : les convertis doublent aussi.' },
  battle: { t: 'Combat final', d: 'Les couleurs montrent les classes de chaque armée. Prends la classe qui bat celle d’en face.' },
  duel: { t: 'Duel', d: 'Ton rival fait le même parcours sur la piste d’à côté. Vous vous battez à l’arrivée.' },
  mp: { t: 'Battle royale', d: 'Quatre armées. Les plus petites sont éliminées en route, les deux dernières s’affrontent.' },
  split: { t: 'À cheval', d: 'Vise pile le pilier entre deux portes : l’armée se coupe en deux et chaque moitié prend la sienne. Un + ne donne alors que la moitié.' },
  items: { t: 'Objets', d: 'Passe dans un coffre ?, puis touche le bouton pour lancer l’objet sur un rival.' },
};
const TU_ORDER = ['gates', 'classes', 'conv', 'battle', 'duel', 'mp', 'items', 'split'];
const TUC = { sw: '#f0a92e', ar: '#4cb860', sh: '#39a9db', red: '#c8372f' };

(() => { // styles des cartes et des petites scènes
  const st = document.createElement('style');
  st.textContent = `
#tuto{position:absolute;left:50%;top:calc(118px + env(safe-area-inset-top));transform:translateX(-50%) scale(.9);width:min(88vw,360px);z-index:7;background:var(--paper);color:var(--ink);border-radius:16px;box-shadow:0 5px 0 #d8c59b,0 10px 30px rgba(0,0,0,.35);padding:10px 12px 12px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}
#tuto.on{opacity:1;transform:translateX(-50%) scale(1)}
#tuto.off{visibility:hidden}
#tuto b{display:block;font-family:'Lilita One',inherit;font-size:21px;font-weight:400;line-height:1.1}
#tuto p{margin:4px 0 0;font-size:14px;font-weight:700;line-height:1.3}
#tuto .tbar{height:4px;border-radius:2px;background:#e4d3ad;margin-top:8px;overflow:hidden}
#tuto .tbar i{display:block;height:100%;width:0;background:var(--gold)}
#tuto button{pointer-events:auto;position:absolute;right:8px;top:8px;border:0;border-radius:10px;background:var(--ink2);color:#fff;font:inherit;font-weight:900;font-size:13px;padding:6px 10px;cursor:pointer}
.tsc{display:block;width:100%;height:96px;margin-top:6px;border-radius:10px;background:#cfe3c0}
.tuBig{width:100%;background:var(--paper);color:var(--ink);border-radius:16px;box-shadow:0 4px 0 #d8c59b;padding:12px 14px 14px;text-align:left}
.tuBig b{display:block;font-family:'Lilita One',inherit;font-size:24px;font-weight:400}
.tuBig p{margin:6px 0 0;font-size:15px;font-weight:700;line-height:1.35}
.tuBig .tsc{height:150px}
.tuDots{display:flex;gap:6px;justify-content:center}
.tuDots i{width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.4)}
.tuDots i.on{background:var(--gold);width:20px}
.tuNav{display:flex;gap:10px;width:100%;justify-content:center}
.tuNav .btn{min-width:0;flex:1}
#bHow{pointer-events:auto;display:inline-flex;align-items:center;gap:6px;margin-top:12px;border:0;border-radius:12px;background:rgba(16,21,34,.55);color:#fff;font:inherit;font-weight:800;font-size:14px;padding:8px 14px;cursor:pointer}
#bHow .ic{width:18px;height:18px}
.tsc text{font-family:'Lilita One',sans-serif;font-weight:400}
@keyframes tgMove{0%,10%{transform:translate(0,0)}55%,100%{transform:translate(-27px,-60px)}}
@keyframes tgDup{0%,52%{opacity:0}62%,100%{opacity:1}}
@keyframes tgHand{0%,10%{transform:translate(0,0);opacity:1}50%{transform:translate(-34px,0);opacity:1}60%,100%{transform:translate(-34px,0);opacity:0}}
.tg-move{animation:tgMove 3s ease-in-out infinite}.tg-dup{animation:tgDup 3s linear infinite}.tg-hand{animation:tgHand 3s ease-in-out infinite}
@keyframes tcHi{0%,30%{opacity:1;stroke-width:5}36%,100%{opacity:.22;stroke-width:3}}
.tcA{animation:tcHi 3s linear infinite}.tcA2{animation-delay:-2s}.tcA3{animation-delay:-1s}
@keyframes tvMove{0%,8%{transform:translate(0,0)}88%,100%{transform:translate(0,-66px)}}
@keyframes tvFill{0%,46%{fill:${TUC.sw}}54%,100%{fill:${TUC.ar}}}
.tv-move{animation:tvMove 3.2s linear infinite}.tv-c{animation:tvFill 3.2s linear infinite}
@keyframes tbMe{0%,10%{transform:translate(0,0)}40%,100%{transform:translate(0,-20px)}}
@keyframes tbFoe{0%,10%{transform:translate(0,0);opacity:1}40%{transform:translate(0,20px);opacity:1}80%,100%{transform:translate(0,20px);opacity:0}}
@keyframes tbHit{0%,38%{opacity:0}45%{opacity:1}75%,100%{opacity:0}}
.tb-me{animation:tbMe 3.2s ease-in-out infinite}.tb-foe{animation:tbFoe 3.2s ease-in-out infinite}.tb-hit{animation:tbHit 3.2s linear infinite}
@keyframes tdStrip{0%,5%{transform:scaleY(0)}35%,100%{transform:scaleY(1)}}
@keyframes tdMe{0%,35%{transform:translate(0,0)}85%,100%{transform:translate(0,-56px)}}
@keyframes tdRiv{0%,35%{transform:translate(0,0);opacity:0}40%{opacity:1}85%{transform:translate(0,-56px);opacity:1}100%{transform:translate(-46px,-60px);opacity:1}}
.td-strip{transform-origin:50% 0;transform-box:fill-box;animation:tdStrip 3.4s ease-out infinite}.td-me{animation:tdMe 3.4s linear infinite}.td-riv{animation:tdRiv 3.4s linear infinite}
@keyframes tmUp{0%{transform:translate(0,0)}100%{transform:translate(0,-60px)}}
@keyframes tmOut1{0%,38%{opacity:1}46%,100%{opacity:0}}
@keyframes tmOut2{0%,68%{opacity:1}76%,100%{opacity:0}}
.tm-up{animation:tmUp 3.4s linear infinite}.tm-o1{animation:tmOut1 3.4s linear infinite}.tm-o2{animation:tmOut2 3.4s linear infinite}
@keyframes tsL{0%,12%{transform:translate(0,0)}45%{transform:translate(-9px,-30px)}100%{transform:translate(-22px,-72px)}}
@keyframes tsR{0%,12%{transform:translate(0,0)}45%{transform:translate(9px,-30px)}100%{transform:translate(22px,-72px)}}
@keyframes tsP{0%,30%{opacity:.25}45%,100%{opacity:1}}
.ts-l{animation:tsL 3.2s ease-in-out infinite}.ts-r{animation:tsR 3.2s ease-in-out infinite}.ts-p{animation:tsP 3.2s linear infinite}
@keyframes tiMove{0%,5%{transform:translate(0,0)}40%,100%{transform:translate(0,-46px)}}
@keyframes tiBox{0%,30%{opacity:1}38%,100%{opacity:0}}
@keyframes tiBtn{0%,40%{transform:scale(1)}50%{transform:scale(1.25)}58%,100%{transform:scale(1)}}
@keyframes tiSmoke{0%,55%{opacity:0;transform:scale(.4)}68%,92%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}
.ti-move{animation:tiMove 3.2s ease-in-out infinite}.ti-box{animation:tiBox 3.2s linear infinite}.ti-btn{transform-box:fill-box;transform-origin:50% 50%;animation:tiBtn 3.2s ease-in-out infinite}.ti-smoke{transform-box:fill-box;transform-origin:50% 50%;animation:tiSmoke 3.2s ease-out infinite}
`;
  document.head.appendChild(st);
})();

/* Petites scènes animées, en SVG */
const tuDots = (cx, cy, n, col, cls) => { let s = ''; for (let i = 0; i < n; i++) { const a = i * 2.4, r = i ? 3 + Math.sqrt(i) * 3 : 0; s += `<circle ${cls ? `class="${cls}" ` : ''}cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r * .7).toFixed(1)}" r="3.3" fill="${col}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>`; } return s; };
const tuRoad = (x0 = 120, w0 = 22, w1 = 72) => `<path d="M${x0 - w1} 110 L${x0 - w0} 0 L${x0 + w0} 0 L${x0 + w1} 110 Z" fill="#b39b72"/><path d="M${x0} 0 L${x0} 110" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="6 7"/>`;
const tuGate = (x, y, w, lab, col) => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="4" fill="${col}" fill-opacity=".9" stroke="#fff" stroke-width="2"/><text x="${x + w / 2}" y="${y + 15}" fill="#fff" font-size="14" text-anchor="middle">${lab}</text>`;
const tuIc = (n, x, y, s, col) => `<use href="#i-${n}" x="${x}" y="${y}" width="${s}" height="${s}" style="color:${col || '#fff'}" fill="${col || '#fff'}"/>`;
function tuScene(k) {
  let b = '';
  if (k === 'gates') b = tuRoad() + tuGate(72, 30, 44, '×2', TUC.ar) + tuGate(124, 30, 44, '−10', TUC.red)
    + `<g class="tg-move">${tuDots(120, 92, 6, TUC.sw)}<g class="tg-dup">${tuDots(128, 96, 6, TUC.sw)}</g></g>` + `<g class="tg-hand">${tuIc('hand', 168, 66, 30, '#1c2333')}</g>`;
  else if (k === 'classes') {
    const N = { sw: [120, 22], ar: [190, 86], sh: [50, 86] }, ar = (a, b2, c) => { const [x1, y1] = N[a], [x2, y2] = N[b2], dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; return `<line class="tcA ${c}" x1="${(x1 + ux * 22).toFixed(1)}" y1="${(y1 + uy * 22).toFixed(1)}" x2="${(x2 - ux * 25).toFixed(1)}" y2="${(y2 - uy * 25).toFixed(1)}" stroke="#1c2333" stroke-linecap="round" marker-end="url(#tuArr)"/>`; };
    b = `<defs><marker id="tuArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#1c2333"/></marker></defs>`
      + ar('sw', 'ar', '') + ar('ar', 'sh', 'tcA2') + ar('sh', 'sw', 'tcA3')
      + Object.entries(N).map(([c, [x, y]]) => `<circle cx="${x}" cy="${y}" r="18" fill="${TUC[c]}" stroke="#fff" stroke-width="3"/>` + tuIc(CL[c].ic, x - 10, y - 10, 20)).join('');
  } else if (k === 'conv') b = tuRoad() + `<g class="tv-move">${tuDots(120, 98, 3, TUC.sw)}${tuDots(127, 103, 3, TUC.sw, 'tv-c')}</g>`
    + `<rect x="92" y="44" width="56" height="20" rx="4" fill="#7a55c8" fill-opacity=".9" stroke="#fff" stroke-width="2"/>` + tuIc('sword', 100, 47, 14) + `<text x="120" y="59" fill="#fff" font-size="14" text-anchor="middle">›</text>` + tuIc('bow', 126, 47, 14);
  else if (k === 'battle') b = `<rect width="240" height="110" fill="#c9b48a"/>` + tuIc('sword', 16, 12, 20, TUC.sw) + tuIc('shield', 16, 76, 20, TUC.sh)
    + `<g class="tb-foe">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${62 + i * 17}" cy="24" r="5" fill="${TUC.sw}" stroke="rgba(0,0,0,.3)"/>`).join('')}</g>`
    + `<g class="tb-me">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${62 + i * 17}" cy="86" r="5" fill="${TUC.sh}" stroke="rgba(0,0,0,.3)"/>`).join('')}</g>`
    + `<g class="tb-hit">${[70, 110, 150, 190].map(x => `<path d="M${x} 47 l4 6 l7 -1 l-5 5 l3 7 l-6 -4 l-6 4 l2 -7 l-5 -5 l7 1 z" fill="#fff"/>`).join('')}</g>`;
  else if (k === 'duel') b = `<rect width="240" height="110" fill="#9cc58a"/>` + tuRoad(100, 20, 60) + `<rect class="td-strip" x="178" y="0" width="34" height="110" fill="#b39b72"/>`
    + `<rect x="60" y="2" width="160" height="10" rx="3" fill="#7d6a52"/>` + `<g class="td-me">${tuDots(100, 92, 6, TUC.sw)}</g><g class="td-riv">${tuDots(195, 92, 6, TUC.red)}</g>`;
  else if (k === 'mp') b = `<rect width="240" height="110" fill="#9cc58a"/>` + [36, 92, 148, 204].map(x => `<rect x="${x - 16}" y="0" width="32" height="110" fill="#b39b72"/>`).join('')
    + `<g class="tm-up"><g class="tm-o2">${tuDots(36, 100, 4, TUC.red)}</g>${tuDots(92, 100, 6, TUC.sw)}${tuDots(148, 100, 5, '#7a55c8')}<g class="tm-o1">${tuDots(204, 100, 3, TUC.sh)}</g></g>`;
  else if (k === 'split') b = tuRoad() + tuGate(72, 30, 44, '+40', TUC.ar) + tuGate(124, 30, 44, '×2', TUC.ar) + `<rect class="ts-p" x="117" y="24" width="6" height="32" rx="2" fill="#ffd84a" stroke="#fff" stroke-width="1.5"/>`
    + `<g class="ts-l">${tuDots(114, 96, 4, TUC.sw)}</g><g class="ts-r">${tuDots(126, 96, 4, TUC.sw)}</g>` + tuIc('hand', 106, 76, 28, '#1c2333');
  else if (k === 'items') b = tuRoad(90, 20, 60) + `<rect x="168" y="0" width="40" height="110" fill="#b39b72"/>`
    + `<g class="ti-box"><rect x="79" y="40" width="22" height="22" rx="4" fill="#ffd84a" stroke="#fff" stroke-width="2"/><text x="90" y="57" fill="#1c2333" font-size="16" text-anchor="middle">?</text></g>`
    + `<g class="ti-move">${tuDots(90, 96, 6, TUC.sw)}</g>${tuDots(188, 52, 5, TUC.red)}`
    + `<circle class="ti-smoke" cx="188" cy="50" r="18" fill="#9a9aa4"/>` + `<g class="ti-btn"><circle cx="214" cy="92" r="14" fill="#ffd84a" stroke="#fff" stroke-width="2"/>${tuIc('cloud', 205, 83, 18, '#1c2333')}</g>`;
  return `<svg class="tsc" viewBox="0 0 240 110" preserveAspectRatio="xMidYMid meet">${b}</svg>`;
}

/* Carte affichée pendant la partie */
const Tuto = {
  el: null, cur: null, t: 0, gap: 0, queue: [], DUR: 4.2,
  seen(k) { return !!(SAVE.tuto && SAVE.tuto[k]); },
  mark(k) { SAVE.tuto = SAVE.tuto || {}; SAVE.tuto[k] = 1; Store.save(SAVE); },
  want(k) { if (G.sim || this.seen(k) || this.cur === k || this.queue.includes(k)) return; this.queue.push(k); },
  show(k) {
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'tuto'; document.body.appendChild(this.el); }
    const c = TU[k]; this.cur = k; this.t = 0; this.mark(k);
    this.el.innerHTML = `<b>${T(c.t)}</b>${tuScene(k)}<p>${T(c.d)}</p><div class="tbar"><i></i></div><button>${T('OK')}</button>`;
    this.el.querySelector('button').onclick = e => { e.stopPropagation(); SFX.click(); this.hide(); };
    this.el.style.top = G.run === 'mp' || G.run === 'duel' ? 'calc(218px + env(safe-area-inset-top))' : ''; /* sous le classement des rivaux */
    this.el.classList.remove('off'); requestAnimationFrame(() => this.el && this.el.classList.add('on')); SFX.click();
  },
  hide() { if (!this.el || !this.cur) return; this.el.classList.remove('on'); this.cur = null; this.gap = 1.2; },
  // ce qui déclenche chaque carte
  scan() {
    const run = G.mode === 'run';
    const gates = G.gates || [];
    if (run && G.run === 'level' && G.L === 1 && gates.some(g => !g.done && g.d > G.d && g.d - G.d < 24)) this.want('gates');
    if (run) for (const g of gates) {
      if (g.done || g.d < G.d || g.d - G.d > 30) continue;
      const cls = g.sides.some(s => s.o.cls || s.o.op === 'conv'), conv = g.sides.some(s => s.o.op === 'conv');
      if (cls) this.want('classes'); if (conv && this.seen('classes')) this.want('conv');
    }
    if (run && G.run === 'army' && G.d > 8) { this.want('classes'); this.want('battle'); }
    if (G.mode === 'battle') this.want('battle');
    if (run && G.run === 'duel' && G.d > 6) this.want('duel');
    if (run && G.run === 'mp' && G.d > 6) this.want('mp');
    if (run && G.run === 'level' && G.L >= 10 && gates.some(g => !g.done && g.kind !== 'moving' && g.sides.length > 1 && g.d > G.d && g.d - G.d < 30)) this.want('split');
    if (run && G.run === 'mp' && typeof IT !== 'undefined' && (IT.held || IT.rollT > 0) && this.seen('mp')) this.want('items');
  },
  update(rdt) {
    if (G.sim) return;
    if (this.plan !== G.plan) { this.plan = G.plan; this.queue.length = 0; if (this.cur) this.hide(); } /* nouveau niveau : aucune carte en attente du précédent */
    const idle = G.mode === 'pause' || G.mode === 'perk';
    if (this.el) this.el.classList.toggle('off', idle || G.mode === 'menu' || G.mode === 'end');
    if (G.mode === 'menu' || G.mode === 'end') { if (this.cur) this.hide(); this.queue.length = 0; return; }
    if (idle) return;
    this.scan();
    if (this.cur) {
      this.t += rdt; const bar = this.el.querySelector('.tbar i'); if (bar) bar.style.width = Math.min(100, this.t / this.DUR * 100) + '%';
      if ((G.mode === 'run' || G.mode === 'bonus') && G.run !== 'mp' && G.run !== 'duel') G.slowT = Math.max(G.slowT || 0, .05); // ralenti pendant la lecture, jamais face à d'autres joueurs
      if (this.t >= this.DUR) this.hide();
    } else if (this.gap > 0) this.gap -= rdt;
    else if (this.queue.length) this.show(this.queue.shift());
  },
  reset() { SAVE.tuto = { init: 1 }; Store.save(SAVE); },
};
// joueurs qui ont déjà dépassé une mécanique : pas de carte pour elle (elles restent dans « Comment jouer »)
if (!SAVE.tuto || !SAVE.tuto.init) {
  const L = SAVE.level || 1, t = SAVE.tuto = Object.assign({}, SAVE.tuto, { init: 1 });
  if (L > 1) t.gates = 1; if (L > 6) { t.classes = 1; t.battle = 1; } if (L > 7) t.conv = 1; if (L > 8) t.duel = 1; if (L > 12) { t.mp = 1; t.items = 1; }
  Store.save(SAVE);
}
const _stepFrameTu = stepFrame;
stepFrame = function (dt) { _stepFrameTu(dt); try { Tuto.update(dt); } catch (e) { } };

/* « Comment jouer » : toutes les cartes, à son rythme */
function howToPanel(i) {
  i = Math.max(0, Math.min(TU_ORDER.length - 1, i || 0));
  const k = TU_ORDER[i], c = TU[k], body = panelShell(T('Comment jouer'), 'book');
  const card = document.createElement('div'); card.className = 'tuBig'; card.innerHTML = `<b>${T(c.t)}</b>${tuScene(k)}<p>${T(c.d)}</p>`; body.appendChild(card);
  const dots = document.createElement('div'); dots.className = 'tuDots'; dots.innerHTML = TU_ORDER.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join(''); body.appendChild(dots);
  const nav = document.createElement('div'); nav.className = 'tuNav';
  const mk = (txt, cls, fn) => { const b = document.createElement('button'); b.className = 'btn s ' + cls; b.innerHTML = txt; b.onclick = () => { SFX.click(); fn(); }; nav.appendChild(b); };
  if (i > 0) mk(T('Précédent'), 'q', () => howToPanel(i - 1));
  if (i < TU_ORDER.length - 1) mk(T('Suivant'), 'g', () => howToPanel(i + 1));
  else mk(T('Revoir en jouant'), 'g', () => { Tuto.reset(); toast(T('Les explications reviennent pendant tes parties')); playCampaign(1); });
  body.appendChild(nav);
}
(() => { // bouton sous les modes du menu
  const b = document.createElement('button'); b.id = 'bHow'; b.innerHTML = ic('book') + '<span>' + T('Comment jouer') + '</span>';
  b.onclick = () => { SFX.init(); SFX.click(); howToPanel(0); };
  const h = $('mHint'); h.parentNode.insertBefore(b, h);
})();
