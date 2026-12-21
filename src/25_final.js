/* ================= Combat final : bandeau VS, barres de vie par groupe, « Passer », panneau de fin détaillé ================= */
(() => {
  const st = document.createElement('style');
  st.textContent = `
#vsBar{position:absolute;left:50%;top:calc(56px + env(safe-area-inset-top));transform:translateX(-50%);width:min(94vw,420px);display:flex;align-items:stretch;gap:6px;pointer-events:none;z-index:4}
#vsBar .vs{flex:1;background:rgba(16,21,34,.82);border-radius:12px;padding:5px 8px;display:flex;flex-direction:column;gap:3px;min-width:0}
#vsBar .vs.me{border:2px solid #2f6fd6}#vsBar .vs.op{border:2px solid #c8372f;align-items:flex-end}
#vsBar .hd{display:flex;gap:6px;align-items:baseline;max-width:100%}#vsBar .vs.op .hd{flex-direction:row-reverse}
#vsBar .hd b{font-size:13px;font-weight:800;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vsBar .hd span{font-family:'Lilita One',sans-serif;font-size:22px;line-height:1}
#vsBar .cmp{display:flex;gap:4px;flex-wrap:wrap}#vsBar .vs.op .cmp{justify-content:flex-end}
#vsBar .cmp i{font-style:normal;display:inline-flex;align-items:center;gap:2px;font-size:12px;font-weight:900}
#vsBar .cmp .cl{width:15px;height:15px}#vsBar .cmp .cl .ic{width:10px;height:10px}
#vsBar .vsx{align-self:center;font-family:'Lilita One',sans-serif;font-size:24px;color:#ffd84a;text-shadow:0 2px 0 rgba(0,0,0,.5)}
.lbl.gbar>span{display:flex;align-items:center;gap:4px;background:none;padding:0;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}
.lbl.gbar .cl{width:14px;height:14px}.lbl.gbar .cl .ic{width:9px;height:9px}
.lbl.gbar .bar{display:inline-block;width:42px;height:7px;border-radius:4px;border:1.5px solid rgba(20,24,36,.85)}
#skipBtn{position:absolute;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);pointer-events:auto;border:0;border-radius:14px;background:rgba(16,21,34,.75);color:#fff;font:inherit;font-weight:900;font-size:15px;padding:9px 18px;cursor:pointer;z-index:6}
.fin{display:flex;gap:8px;width:100%;max-width:400px;margin:4px auto}
.fin .fcol{flex:1;background:rgba(0,0,0,.28);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:5px}
.fin .fcol.me{box-shadow:inset 0 0 0 2px #2f6fd6}.fin .fcol.op{box-shadow:inset 0 0 0 2px #c8372f}
.fin .fh{font-size:10px;opacity:.6;font-weight:700;margin-top:-3px}.fin .adv{font-size:11px;white-space:nowrap}
.fin .fcol>b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fin .frow{display:flex;align-items:center;gap:5px;font-family:'Lilita One',sans-serif;font-size:17px}
.fin .frow .cl{width:20px;height:20px}.fin .frow .cl .ic{width:13px;height:13px}
.fin .frow s{text-decoration:none;opacity:.6}.fin .frow .ar{opacity:.6;font-size:13px}
.fin .adv{margin-left:auto;display:inline-flex;align-items:center;gap:1px;color:#7be38a;font-size:14px}
.fin .adv .cl{width:16px;height:16px}.fin .adv .cl .ic{width:10px;height:10px}
body.inBattle #tip,body.inBattle #powers,body.inBattle #tuto,body.inBattle #btnPause,body.inBattle #toast{display:none!important}
#itemBtn:not(.hide) ~ #tip,body.hasItem #tip{bottom:calc(142px + env(safe-area-inset-bottom))}
.cause{margin:6px auto 2px;max-width:380px;font-size:16px;font-weight:800;text-align:center}
.rank .mini{display:inline-flex;gap:3px;margin-left:6px;vertical-align:middle}.rank .mini .chip{font-size:11px;padding:1px 5px}
.rank .mini .chip .ic{width:11px;height:11px}
`;
  document.head.appendChild(st);
})();

const FIN = { el: null, labs: [], t: 0, init: null };
const nm = a => ({ sw: Math.max(0, Math.round(a.sw || 0)), ar: Math.max(0, Math.round(a.ar || 0)), sh: Math.max(0, Math.round(a.sh || 0)) });
const cmpHtml = a => CLS.filter(c => a[c] > 0).map(c => `<i>${clsIc(c)}${fmtN(a[c])}</i>`).join('');
function finShow(b) {
  if (G.sim) return;
  const hud = $('hud'); if (!FIN.el) { FIN.el = document.createElement('div'); FIN.el.id = 'vsBar'; hud.appendChild(FIN.el); }
  FIN.el.classList.remove('hide'); $('battle').classList.add('hide'); document.body.classList.add('inBattle'); /* pendant le combat : rien d'autre ne gêne la lecture */ FIN.init = { A: nm(b.A), B: nm(b.B) }; FIN.t = 0;
  FIN.el.innerHTML = `<div class="vs me"><div class="hd"><b>${T('Toi')}</b><span class="n">${fmtN(armyN(b.A))}</span></div><div class="cmp">${cmpHtml(nm(b.A))}</div></div><div class="vsx">VS</div><div class="vs op"><div class="hd"><b>${escH(b.opp.name)}</b><span class="n">${fmtN(armyN(b.B))}</span></div><div class="cmp">${cmpHtml(nm(b.B))}</div></div>`;
  FIN.labs.forEach(l => l.remove()); FIN.labs = [];
  for (const side of ['me', 'op']) for (const c of CLS) if (FIN.init[side === 'me' ? 'A' : 'B'][c] > 0) { const l = new Label(side === 'me' ? 'pill' : 'pill red', ''); l.side = side; l.c = c; FIN.labs.push(l); }
  if (!$('skipBtn')) { const s = document.createElement('button'); s.id = 'skipBtn'; s.onclick = () => { SFX.click(); const bt = Duel.bt; if (bt && !bt.done) bt.t = 1e3; }; hud.appendChild(s); }
  $('skipBtn').textContent = T('Passer') + ' ›'; $('skipBtn').classList.remove('hide');
}
function finUpdate(ma, mb) {
  if (G.sim || !FIN.el || !FIN.init) return;
  const A = nm(ma), B = nm(mb);
  if (every('vsBar', 120)) {
    const ns = FIN.el.querySelectorAll('.n'), cm = FIN.el.querySelectorAll('.cmp');
    ns[0].textContent = fmtN(armyN(A)); ns[1].textContent = fmtN(armyN(B)); cm[0].innerHTML = cmpHtml(A); cm[1].innerHTML = cmpHtml(B);
  }
  for (const l of FIN.labs) { // une barre de vie au-dessus de chaque groupe de classe
    const cur = (l.side === 'me' ? A : B)[l.c], max = FIN.init[l.side === 'me' ? 'A' : 'B'][l.c], f = max > 0 ? cur / max : 0;
    if (cur <= 0) { l.hide(); continue; }
    let x = 0, d = 0, n = 0;
    if (l.side === 'me') { for (const u of G.units) if (u.c === l.c) { x += u.wx; d += u.wd; n++; } }
    else for (const u of BT.units) if (u.c === l.c) { x += BT.cx + u.x; d += BT.front + u.z; n++; }
    if (!n) { l.hide(); continue; }
    l.set(`${clsIc(l.c)} ${fmtN(cur)}`); l.place(x / n, 2.3, d / n, .85); // effectif restant de chaque groupe, aux couleurs du camp
  }
}
function finHide() { document.body.classList.remove('inBattle'); if (FIN.el) FIN.el.classList.add('hide'); FIN.labs.forEach(l => l.remove()); FIN.labs = []; if ($('skipBtn')) $('skipBtn').classList.add('hide'); }
const _dBattleF = Duel.battle.bind(Duel), _dEndF = Duel.endBattle.bind(Duel), _dCleanF = Duel.cleanup.bind(Duel);
Duel.battle = function (opp) { _dBattleF(opp); const b = this.bt; if (b && !b.done && !G.sim) finShow(b); };
Duel.endBattle = function () { finHide(); return _dEndF(); };
Duel.cleanup = function () { finHide(); return _dCleanF(); };

/* Petit gel d'image au choc des lignes */
const _stepFrameF = stepFrame;
stepFrame = function (dt) { if (G.hitStop > 0) { G.hitStop -= dt; return _stepFrameF(0); } return _stepFrameF(dt); };

/* Pourquoi ce résultat : une phrase courte, tirée parmi quelques tournures */
const BEAT_TXT = { // [vainqueur, vaincu] : [tes X ont battu ses Y, ses X ont battu tes Y]
  sw: [['Tes épées ont taillé ses archers en pièces.', 'Tes épées ont fondu sur ses archers.'], ['Ses épées ont taillé tes archers en pièces.', 'Ses épées ont fondu sur tes archers.'],
       ['Your swords cut through his archers.', 'Your swords fell on his archers.'], ['His swords cut through your archers.', 'His swords fell on your archers.']],
  ar: [['Tes archers ont percé ses boucliers.', 'Tes flèches ont eu raison de ses boucliers.'], ['Ses archers ont percé tes boucliers.', 'Ses flèches ont eu raison de tes boucliers.'],
       ['Your archers pierced his shields.', 'Your arrows wore down his shields.'], ['His archers pierced your shields.', 'His arrows wore down your shields.']],
  sh: [['Tes boucliers ont arrêté ses épées.', 'Ses épées se sont brisées sur tes boucliers.'], ['Ses boucliers ont arrêté tes épées.', 'Tes épées se sont brisées sur ses boucliers.'],
       ['Your shields stopped his swords.', 'His swords broke on your shields.'], ['His shields stopped your swords.', 'Your swords broke on his shields.']],
};
const pickT = a => a[(Math.random() * a.length) | 0];
function battleCause(A, B, L, win) {
  const en = LANG() === 'en', nA = armyN(A), nB = armyN(B), left = Math.max(1, Math.round(armyN(win ? L[0] : L[1])));
  const W = win ? A : B, Lz = win ? B : A, nW = win ? nA : nB, nL = win ? nB : nA;
  if (left / Math.max(1, nW) < .15) return win ? pickT(en ? [`Won by a hair: you had ${left} soldiers left.`, `It came down to ${left} soldiers.`] : [`Gagné de justesse : il te restait ${left} soldats.`, `Ça s'est joué à ${left} soldats.`])
    : pickT(en ? [`Lost by a hair: he had ${left} soldiers left.`, `So close: he only had ${left} soldiers left.`] : [`Perdu de peu : il lui restait ${left} soldats.`, `Presque : il ne lui restait que ${left} soldats.`]);
  // l'avantage de classe le plus fort du vainqueur
  let best = null, bv = 0; for (const c of CLS) { const v = W[c] / Math.max(1, nW) * (Lz[CL[c].beats] / Math.max(1, nL)); if (v > bv) { bv = v; best = c; } }
  const r = nW / Math.max(1, nL);
  if (r >= 1.6) { const k = r >= 2.6 ? (en ? 'three times' : 'trois fois') : r >= 1.85 ? (en ? 'twice' : 'deux fois') : (en ? 'almost twice' : 'presque deux fois');
    return win ? pickT(en ? [`You had ${k} as many soldiers.`, `Your numbers made the difference.`] : [`Tu avais ${k} plus de soldats.`, `Ton nombre a fait la différence.`]) : pickT(en ? [`He had ${k} as many soldiers.`, `His numbers made the difference.`] : [`Il avait ${k} plus de soldats.`, `Son nombre a fait la différence.`]); }
  if (best && bv > .06) { const t = BEAT_TXT[best]; const s = pickT(t[(en ? 2 : 0) + (win ? 0 : 1)]); return r < .95 ? (en ? (win ? 'Fewer, but better built. ' : 'More numerous, but badly built. ') : (win ? 'Moins nombreux, mais mieux composé. ' : 'Plus nombreux, mais mal composé. ')) + s : s; }
  return win ? pickT(en ? ['Your army was better balanced.', 'Your mix held firm.'] : ['Ton armée était mieux équilibrée.', 'Ton mélange de classes a tenu.']) : pickT(en ? ['His army was better balanced.', 'His mix held firm.'] : ['Son armée était mieux équilibrée.', 'Son mélange de classes a tenu.']);
}
/* Panneau de fin : qui avait quoi, qui a survécu, quels avantages, et pourquoi */
Duel.summary = function () {
  const b = this.bt; if (!b) return '';
  const A = nm(b.A), B = nm(b.B), L = b.S.last, LA = nm(L[0]), LB = nm(L[1]);
  const adv = (me, op) => { const opN = Math.max(1, armyN(op)); return c => { const t = CL[c].beats; return op[t] / opN >= .2 && me[c] > 0 ? `<span class="adv">${T('bat')} ${clsIc(t)}</span>` : ''; }; };
  const col = (cls, name, S, E, av) => `<div class="fcol ${cls}"><b>${name}</b><small class="fh">${T('départ › reste')}</small>` + CLS.filter(c => S[c] > 0).map(c => `<div class="frow">${clsIc(c)}<s>${fmtN(S[c])}</s><span class="ar">›</span>${fmtN(E[c])}${av(c)}</div>`).join('') + '</div>';
  return `<div class="fin">${col('me', T('Toi'), A, LA, adv(A, B))}${col('op', escH(b.opp.name), B, LB, adv(B, A))}</div><p class="cause">${battleCause(A, B, L, b.S.win)}</p>` + (b.miss ? `<b>${missTxt(b.miss)}</b>` : '');
};

/* Le bouton d'objet de battle royale réserve sa place : l'astuce passe au-dessus */
let _hasItem = false; const _stepFrameI = stepFrame;
stepFrame = function (dt) { const r = _stepFrameI(dt); const b = $('itemBtn'), on = !!(b && !b.classList.contains('hide') && G.run === 'mp' && G.mode === 'run'); if (on !== _hasItem) { _hasItem = on; document.body.classList.toggle('hasItem', on); } return r; };
