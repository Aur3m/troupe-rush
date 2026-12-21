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
function monsterGeo(c) { /* face vers -z. Orc à hachoir, gobelin archer à capuche, squelette à bouclier rond */
  const P = [], BN = 0xefe9d6, ST = 0xc0c6cc;
  if (c === 'sw') {
    const sk = 0x6fa040, skD = 0x55802e;
    P.push({ g: AT(ACut(.14, .2, .2), -.09, .1, -.01), c: 0x4a3420 }, { g: AT(ACut(.14, .2, .2), .09, .1, -.01), c: 0x4a3420 },
      { g: AT(ABlob(.26, 1), 0, .47, 0, 0, 0, 0, 1, 1.02, .84), c: 0x7a5230 }, { g: AT(ACut(.5, .09, .4), 0, .36, 0), c: 0x3a3a40 }, { g: AT(ACut(.1, .1, .04), 0, .36, -.2), c: 0xe0b040 },
      { g: AT(ABlob(.115, 0), -.25, .68, 0), c: 0x5d6570 }, { g: AT(ABlob(.115, 0), .25, .68, 0), c: 0x5d6570 }, { g: AT(AHorn(.04, .13, 0, 4), -.27, .74, 0, 0, 0, .5), c: BN }, { g: AT(AHorn(.04, .13, 0, 4), .27, .74, 0, 0, 0, -.5), c: BN },
      { g: AT(ABlob(.17, 1), 0, .87, -.02, 0, 0, 0, 1.05, .95, 1), c: sk }, { g: AT(ACut(.25, .11, .2, .9), 0, .78, -.07), c: skD }, { g: AT(ACut(.28, .05, .1), 0, .93, -.13, .2), c: skD },
      { g: AT(AHorn(.03, .11, 0, 4), -.08, .8, -.16), c: BN }, { g: AT(AHorn(.03, .11, 0, 4), .08, .8, -.16), c: BN },
      { g: Box(.05, .04, .03, -.07, .89, -.165), c: 0xffd02a, amp: 0, raw: 1 }, { g: Box(.05, .04, .03, .07, .89, -.165), c: 0xffd02a, amp: 0, raw: 1 },
      { g: AT(AHorn(.06, .2, .1, 4), -.17, .9, .02, 0, 0, 1.3, 1, 1, .5), c: skD }, { g: AT(AHorn(.06, .2, .1, 4), .17, .9, .02, 0, 0, -1.3, 1, 1, .5), c: skD },
      { g: ASeg([-.27, .64, 0], [-.3, .4, -.1], .07, .06, 5), c: sk }, { g: ASeg([.27, .64, 0], [.3, .56, -.24], .07, .065, 5), c: sk }, { g: ASeg([.3, .46, -.24], [.3, .74, -.3], .025, .025, 4), c: 0x5a3a1c },
      { g: AT(ACut(.035, .3, .17, 1, .7), .3, .84, -.35), c: ST }, { g: AT(ACut(.04, .06, .08), .3, .97, -.3), c: 0x9aa2aa });
  }
  if (c === 'ar') {
    const sk = 0x9ac048, hood = 0x3e5a2a;
    P.push({ g: AT(ACut(.1, .16, .15), -.07, .08, 0), c: 0x4b3a2a }, { g: AT(ACut(.1, .16, .15), .07, .08, 0), c: 0x4b3a2a }, { g: AT(ABlob(.18, 1), 0, .34, 0, 0, 0, 0, 1, 1.05, .85), c: 0x5a6a2c }, { g: AT(ACut(.34, .06, .28), 0, .27, 0), c: 0x3a2a1c },
      { g: AT(ABlob(.15, 1), 0, .62, -.02), c: sk }, { g: AT(AHorn(.075, .26, .1, 4), -.14, .64, .0, 0, 0, 1.25, 1, 1, .45), c: sk }, { g: AT(AHorn(.075, .26, .1, 4), .14, .64, .0, 0, 0, -1.25, 1, 1, .45), c: sk },
      { g: AT(AHorn(.17, .32, .5, 6), 0, .66, .03, -.35), c: hood }, { g: AT(ABlob(.06, 0), 0, .6, -.16, 0, 0, 0, .8, .8, 1.4), c: 0x86aa3c },
      { g: Box(.045, .04, .03, -.055, .66, -.14), c: 0xff3a2a, amp: 0, raw: 1 }, { g: Box(.045, .04, .03, .055, .66, -.14), c: 0xff3a2a, amp: 0, raw: 1 },
      { g: ASeg([-.17, .46, 0], [-.22, .44, -.16], .045, .04, 4), c: sk }, { g: ASeg([.17, .46, 0], [.08, .42, -.14], .045, .04, 4), c: sk },
      { g: AT(new THREE.TorusGeometry(.25, .022, 4, 9, Math.PI), -.22, .45, -.17, 0, 0, Math.PI / 2), c: 0x6a4424 }, { g: Box(.012, .5, .012, -.22, .45, -.17), c: 0xe8e8e8, amp: 0 },
      { g: AT(ALimb(.05, .045, .26, 5), .1, .58, .15, .3), c: 0x6a4424 }, { g: AT(ACut(.07, .06, .07), .1, .6, .17), c: 0xf4f0e6 });
  }
  if (c === 'sh') {
    P.push({ g: ASeg([-.08, .02, 0], [-.07, .3, 0], .04, .03, 4), c: BN }, { g: ASeg([.08, .02, 0], [.07, .3, 0], .04, .03, 4), c: BN }, { g: AT(ACut(.12, .05, .16), -.08, .03, -.03), c: BN }, { g: AT(ACut(.12, .05, .16), .08, .03, -.03), c: BN },
      { g: AT(ACut(.24, .1, .14), 0, .33, 0), c: 0xd8d2be }, { g: ASeg([0, .36, .02], [0, .68, .02], .035, .035, 4), c: BN }, { g: AT(ABlob(.17, 0), 0, .54, 0, 0, 0, 0, 1, 1, .75), c: 0x4a4038 });
    for (let k = 0; k < 3; k++) P.push({ g: AT(ACut(.3 - k * .03, .04, .2), 0, .6 - k * .08, -.01), c: BN });
    P.push({ g: AT(ABlob(.14, 1), 0, .83, -.01, 0, 0, 0, 1, 1.02, 1.05), c: BN }, { g: AT(ACut(.15, .07, .13, .85), 0, .72, -.05), c: 0xd8d2be },
      { g: Box(.05, .055, .03, -.05, .84, -.135), c: 0x16161a, amp: 0, raw: 1 }, { g: Box(.05, .055, .03, .05, .84, -.135), c: 0x16161a, amp: 0, raw: 1 }, { g: Box(.02, .03, .03, 0, .78, -.14), c: 0x16161a, amp: 0, raw: 1 },
      { g: AT(new THREE.SphereGeometry(.16, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), 0, .87, 0), c: 0x6a4a2e }, { g: AT(AHorn(.035, .12, 0, 4), 0, 1.02, 0), c: 0x5d6570 },
      { g: ASeg([-.17, .64, 0], [-.14, .46, -.2], .03, .025, 4), c: BN }, { g: ASeg([.17, .64, 0], [.2, .42, -.05], .03, .025, 4), c: BN }, { g: AT(ACut(.03, .34, .05, .5), .2, .58, -.12, -.5), c: ST },
      { g: AT(new THREE.CylinderGeometry(.27, .27, .05, 8), -.05, .5, -.26, Math.PI / 2), c: 0x7a2a22 }, { g: AT(new THREE.TorusGeometry(.26, .03, 4, 8), -.05, .5, -.275), c: 0x5d6570 }, { g: AT(ABlob(.07, 0), -.05, .5, -.3), c: 0xc9a23a });
  }
  return art(P, { amp: .012, f: 5, jit: .08, ao: [.78, 1.05] });
}
const ENEMY_IM = {}; for (const c of CLS) ENEMY_IM[c] = makeIM(monsterGeo(c), vcMat, 320, true);
