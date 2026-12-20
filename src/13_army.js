/* ================= Armée : épées, archers, boucliers ================= */
// Triangle : les épées battent les archers, les boucliers battent les épées, les archers battent les boucliers (tirs en cloche)
var ARMY_READY = false;
const CLS = ['sw', 'ar', 'sh'];
const CL = {
  sw: { name: 'Épées', one: 'épée', ic: 'sword', col: '#f0a92e', beats: 'ar' },
  ar: { name: 'Archers', one: 'archer', ic: 'bow', col: '#4cb860', beats: 'sh' },
  sh: { name: 'Boucliers', one: 'bouclier', ic: 'shield', col: '#39a9db', beats: 'sw' },
};
const BEAT_X = 2, WEAK_X = .5; // face à face : dégâts ×2 contre la classe battue, ×0,5 contre celle qui bat
const mClass = (c, d) => CL[c].beats === d ? BEAT_X : CL[d].beats === c ? WEAK_X : 1;
const armyN = a => a.sw + a.ar + a.sh;
const newArmy = n => { n = Math.max(0, Math.round(n)); const ar = Math.round(n * .4); return { sw: n - ar, ar, sh: 0 }; }; // départ mixte : les archers tirent, les épées frappent
const ic = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}"><use href="#i-${n}"/></svg>`;
const clsIc = c => `<span class="cl cl-${c}">${ic(CL[c].ic)}</span>`;
function scaleArmy(a, N) { // multiplication : chaque classe garde sa proportion
  const s = armyN(a); if (s <= 0) { a.sw = N; a.ar = a.sh = 0; return; }
  const f = N / s; let acc = 0; for (const k of CLS) { a[k] = Math.floor(a[k] * f); acc += a[k]; }
  const big = CLS.reduce((m, k) => a[k] > a[m] ? k : m, 'sw'); a[big] += N - acc;
}
function loseArmy(a, k) { // pertes réparties au prorata (plus grand reste)
  k = Math.min(Math.round(k), armyN(a)); const s = armyN(a); if (k <= 0 || s <= 0) return;
  const take = CLS.map(c => a[c] * k / s), fl = take.map(Math.floor); let r = k - fl.reduce((x, y) => x + y, 0);
  for (const i of [0, 1, 2].sort((i, j) => (take[j] - fl[j]) - (take[i] - fl[i]))) if (r > 0 && a[CLS[i]] - fl[i] > 0) { fl[i]++; r--; }
  CLS.forEach((c, i) => { a[c] = Math.max(0, a[c] - fl[i]); });
}
function reconcileArmy() { // à chaque changement d'effectif, G.army suit G.N
  const A = G.army; if (!A) return; const N = Math.max(0, Math.round(G.N)), s = armyN(A);
  if (s === N) return;
  if (G.armyScale) { scaleArmy(A, N); return; }
  if (N > s) { if (G.addCls || s <= 0) A[G.addCls || 'sw'] += N - s; else scaleArmy(A, N); return; } // renforts : la composition est conservée
  loseArmy(A, s - N);
}
function classLossMul(c, a) { // monstres de classe c contre l'armée a : effet modéré (environ 25 %)
  const s = a ? armyN(a) : 0; if (!c || s <= 0) return 1; let m = 0;
  for (const k of CLS) m += a[k] / s * (1 + (mClass(c, k) - 1) * .25);
  return m;
}
const randRound = x => Math.floor(x + Math.random());
const eCls = T => T.shield ? 'sh' : T.stopAt ? 'ar' : 'sw'; // gobelins archers, chevaliers squelettes à bouclier, orcs à épée
/* Combat final : simulé pas à pas avec la matrice des contres, les retournements sont réels */
function simBattle(A0, B0, mA, mB) {
  mA = mA || { sw: 1, ar: 1, sh: 1 }; mB = mB || { sw: 1, ar: 1, sh: 1 };
  const A = { sw: A0.sw, ar: A0.ar, sh: A0.sh }, B = { sw: B0.sw, ar: B0.ar, sh: B0.sh }, tl = [[{ ...A }, { ...B }]]; let i = 0;
  while (armyN(A) > .5 && armyN(B) > .5 && i < 30000) {
    const dA = { sw: 0, ar: 0, sh: 0 }, dB = { sw: 0, ar: 0, sh: 0 }, tA = armyN(A), tB = armyN(B);
    for (const c of CLS) for (const d of CLS) { dB[d] += A[c] * .01 * mA[c] * (B[d] / tB) * mClass(c, d); dA[d] += B[c] * .01 * mB[c] * (A[d] / tA) * mClass(c, d); }
    for (const k of CLS) { A[k] = Math.max(0, A[k] - dA[k]); B[k] = Math.max(0, B[k] - dB[k]); }
    if (++i % 3 === 0) tl.push([{ ...A }, { ...B }]);
  }
  tl.push([{ ...A }, { ...B }]);
  const win = armyN(A) >= armyN(B), left = Math.max(1, Math.round(Math.max(armyN(A), armyN(B))));
  return { tl, win, left, last: tl[tl.length - 1] };
}
function shortfall(A, B, mA, mB) { // « Il te manquait 12 boucliers » : la classe qui contre l'armée adverse, en quantité minimale
  const dom = CLS.reduce((m, k) => B[k] > B[m] ? k : m, 'sw'), c = CLS.find(k => CL[k].beats === dom);
  const ok = n => { const A2 = { ...A }; A2[c] += n; return simBattle(A2, B, mA, mB).win; };
  let hi = 1; while (hi < 5000 && !ok(hi)) hi *= 2; if (hi >= 5000) return null;
  let lo = hi >> 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ok(m)) hi = m; else lo = m; }
  return { n: hi, c };
}
const missTxt = m => m ? `Il te manquait ${m.n} ${m.n > 1 ? CL[m.c].name.toLowerCase() : CL[m.c].one}` : '';
/* Jauge des proportions (puissance brute) */
function gauge(a) {
  const s = Math.max(1, armyN(a));
  return '<div class="gbar">' + CLS.filter(k => a[k] > 0).map(k => { const w = a[k] / s * 100; return `<i class="cl-${k}" style="width:${w}%">${w >= 14 ? ic(CL[k].ic) : ''}</i>`; }).join('') + '</div>';
}
const armyChips = a => CLS.filter(k => a[k] > 0).map(k => `<span class="chip cl-${k}">${ic(CL[k].ic)}${fmtN(Math.round(a[k]))}</span>`).join('');
/* Modèles des trois classes (joueur en bleu, adversaire en rouge) */
const CLS_GEO = { me: {}, op: {} };
function classGeo(c, team) {
  const sk = team === 'me' ? (SKINS.find(s => s.id === SAVE.skins.color) || SKINS[0]) : { c: 0xc8372f, l: 0x5a1f1c, h: 0x7a2a24 };
  const steel = 0xc9d2dc, dark = 0x3a3f47, wood = 0x8a5a2b, accent = parseInt(CL[c].col.slice(1), 16);
  const P = [{ g: Box(.28, .22, .17, 0, .11, 0), c: sk.l }, { g: Cyl(.15, .21, .44, 7, 0, .44, 0), c: sk.c }, { g: Box(.34, .06, .2, 0, .34, 0), c: 0x5a3a1c }, { g: Sph(.135, 8, 6, 0, .79, 0), c: 0xf2c9a0 }];
  if (c === 'sw') P.push({ g: new THREE.SphereGeometry(.155, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, .82, 0), c: steel }, { g: Cyl(.2, .2, .02, 10, 0, .82, 0), c: steel },
    { g: Box(.05, .5, .02, .22, .78, -.12).rotateX(-.25), c: 0xe8eef4 }, { g: Box(.18, .035, .05, .22, .53, -.06), c: accent }, { g: Box(.04, .12, .04, .22, .46, -.04), c: wood });
  if (c === 'ar') P.push({ g: new THREE.ConeGeometry(.17, .3, 7).translate(0, .92, .02), c: accent }, { g: new THREE.TorusGeometry(.3, .022, 4, 12, Math.PI).rotateZ(Math.PI / 2).translate(-.22, .62, -.1), c: wood },
    { g: Box(.012, .6, .012, -.22, .62, -.1), c: 0xeeeeee }, { g: Cyl(.06, .06, .36, 6, .1, .62, .16).rotateX(.25), c: 0x6a4424 });
  if (c === 'sh') P.push({ g: Cyl(.155, .155, .22, 8, 0, .83, 0), c: steel }, { g: Box(.2, .03, .04, 0, .81, -.15), c: dark }, { g: Box(.04, .14, .1, 0, .98, 0), c: accent },
    { g: Box(.46, .58, .06, 0, .52, -.24), c: accent }, { g: Box(.5, .62, .03, 0, .52, -.215), c: steel }, { g: Sph(.06, 6, 4, 0, .54, -.28), c: steel });
  return merge(P);
}
function buildClassGeos() {
  for (const t of ['me', 'op']) for (const c of CLS) { if (CLS_GEO[t][c]) CLS_GEO[t][c].dispose(); CLS_GEO[t][c] = classGeo(c, t); }
  if (ARMY_READY) for (const t of ['me', 'op']) for (const c of CLS) CLS_IM[t][c].geometry = CLS_GEO[t][c];
}
buildClassGeos();
const CLS_IM = { me: {}, op: {} };
for (const c of CLS) { CLS_IM.me[c] = makeIM(CLS_GEO.me[c], vcMat, MAXU, true); CLS_IM.op[c] = makeIM(CLS_GEO.op[c], vcMat, 170, true); }
const arrowIM = makeIM(merge([{ g: Box(.03, .03, .7, 0, 0, 0), c: 0x8a5a2b }, { g: Box(.08, .02, .1, 0, 0, -.35), c: 0xdddddd }]), vcMat, 90, true);
ARMY_READY = true;
function drawArmy(team, a, d0, x0, dir, t) { // formation : boucliers devant, épées au milieu, archers derrière
  const s = Math.max(0, armyN(a)), cap = 150, show = Math.min(cap, Math.round(s)), cnt = {}; let row = 0, col = 0;
  for (const c of CLS) { CLS_IM[team][c].count = 0; cnt[c] = 0; }
  if (s <= 0) return;
  const per = 13, sp = .5, order = ['sh', 'sw', 'ar'];
  for (const c of order) {
    const n = Math.round(show * a[c] / s);
    for (let i = 0; i < n; i++) {
      const x = x0 + (col - (per - 1) / 2) * sp + (row % 2 ? sp / 2 : 0), d = d0 + dir * row * sp * .9;
      setInst(CLS_IM[team][c], cnt[c]++, x, Math.abs(Math.sin(t * 9 + i * 1.7)) * .08, -d, dir > 0 ? Math.PI : 0, 1);
      if (++col >= per) { col = 0; row++; }
    }
  }
  for (const c of CLS) { CLS_IM[team][c].count = cnt[c]; CLS_IM[team][c].instanceMatrix.needsUpdate = true; }
}
function setInstR(im, i, x, y, z, rx) { D.position.set(x, y, z); D.rotation.set(rx, 0, 0); D.scale.set(1, 1, 1); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }
function monsterGeo(c) {
  const P = [];
  if (c === 'sw') P.push({ g: Box(.32, .24, .2, 0, .12, 0), c: 0x4a3420 }, { g: Cyl(.19, .25, .48, 7, 0, .48, 0), c: 0x6b4a2a }, { g: Box(.42, .08, .28, 0, .66, 0), c: 0x3a3a40 }, { g: Sph(.16, 8, 6, 0, .86, 0), c: 0x6fa040 },
    { g: Box(.05, .07, .03, -.06, .9, -.15), c: 0xffd02a }, { g: Box(.05, .07, .03, .06, .9, -.15), c: 0xffd02a }, { g: new THREE.ConeGeometry(.03, .1, 4).translate(-.07, .78, -.14), c: 0xf4f0e0 }, { g: new THREE.ConeGeometry(.03, .1, 4).translate(.07, .78, -.14), c: 0xf4f0e0 },
    { g: Box(.08, .32, .08, .26, .56, -.12).rotateX(-.6), c: 0x6fa040 }, { g: Box(.16, .4, .03, .27, .72, -.3).rotateX(-.3), c: 0xc0c6cc });
  if (c === 'ar') P.push({ g: Box(.24, .18, .15, 0, .09, 0), c: 0x4b5a2a }, { g: Cyl(.13, .18, .34, 7, 0, .34, 0), c: 0x5a6a2c }, { g: Sph(.15, 8, 6, 0, .62, 0), c: 0x9ac048 },
    { g: new THREE.ConeGeometry(.07, .22, 4).rotateZ(1.3).translate(-.2, .66, 0), c: 0x9ac048 }, { g: new THREE.ConeGeometry(.07, .22, 4).rotateZ(-1.3).translate(.2, .66, 0), c: 0x9ac048 },
    { g: Box(.05, .05, .03, -.05, .66, -.14), c: 0xff3a2a }, { g: Box(.05, .05, .03, .05, .66, -.14), c: 0xff3a2a },
    { g: new THREE.TorusGeometry(.24, .02, 4, 10, Math.PI).rotateZ(Math.PI / 2).translate(-.2, .45, -.12), c: 0x6a4424 }, { g: Box(.01, .48, .01, -.2, .45, -.12), c: 0xdddddd });
  if (c === 'sh') P.push({ g: Box(.08, .26, .08, -.08, .13, 0), c: 0xe8e2d0 }, { g: Box(.08, .26, .08, .08, .13, 0), c: 0xe8e2d0 }, { g: Cyl(.15, .17, .42, 6, 0, .47, 0), c: 0x5a5f68 },
    { g: Box(.26, .04, .08, 0, .5, -.13), c: 0xe8e2d0 }, { g: Box(.26, .04, .08, 0, .4, -.13), c: 0xe8e2d0 }, { g: Sph(.14, 8, 6, 0, .82, 0), c: 0xefe9d6 },
    { g: Box(.05, .05, .03, -.05, .84, -.13), c: 0x111111 }, { g: Box(.05, .05, .03, .05, .84, -.13), c: 0x111111 }, { g: Cyl(.15, .16, .12, 8, 0, .93, 0), c: 0x7a5a3a },
    { g: Box(.46, .56, .06, 0, .5, -.25), c: 0x6a1f1f }, { g: Box(.08, .5, .065, 0, .5, -.255), c: 0xc9a23a });
  return merge(P);
}
const ENEMY_IM = {}; for (const c of CLS) ENEMY_IM[c] = makeIM(monsterGeo(c), vcMat, 320, true);
