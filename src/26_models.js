/* ================= Modèles du parcours : portes, barils, cages, pièges, fins de niveau ================= */
// Tout passe par l'atelier (2b_art.js) : pierre taillée, bois fendu, fer martelé. Aucun cube ni cylindre brut.
const STONE = 0xb9b3a4, STONED = 0x8d877a, STONEL = 0xd8d2c2, TIMB = 0x8a5a30, TIMBD = 0x5e3c1e, TIMBL = 0xa8743e, IRON = 0x6d7580, IROND = 0x444b55, REDW = 0xc8322a, GOLDM = 0xe6b63c;
const amesh = (key, make, x, y, d, parent, m) => addMesh(geo(key, make), m || vcPlain, x, y, d, parent);
const spikeR = (r, len, ang, rad, z) => { const g = AHorn(r, len, 0, 4); g.rotateZ(ang - Math.PI / 2); return g.translate(Math.cos(ang) * rad, Math.sin(ang) * rad, z || 0); };

/* ---------- Portes : piliers de pierre, linteau de bois, voile coloré ---------- */
function gateFrameGeo(w, tone) {
  const P = [], st = tone === 'charge' ? 0xe8953a : tone === 'gold' ? 0xe9c860 : 0xe9e4d6, stD = tone === 'charge' ? 0xb86a22 : tone === 'gold' ? 0xb8922e : 0xbfb8a6, wd = tone === 'gold' ? 0xd8a838 : 0xf3eee2;
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - .1);
    P.push({ g: AT(ALathe([[.15, 0], [.16, .1], [.1, .18], [.085, 2.68], [.13, 2.76], [.13, 2.84], [0, 2.86]], 6), x, 0, 0, 0, s * .4), c: st }, { g: AT(ACut(.3, .12, .3), x, .06, 0, 0, .3), c: stD },
      { g: AT(ACut(.09, .36, .04, .2), x, 2.4, .11), c: tone === 'charge' ? 0xfff0d0 : tone === 'gold' ? 0xfff3c0 : REDW });
  }
  P.push({ g: AT(ACut(w + .2, .13, .2), 0, 2.9, 0, 0, 0, .012), c: wd }, { g: AT(ABlob(.12, 0), 0, 2.9, .11, 0, 0, 0, 1, 1, .5), c: tone ? 0xfff3c0 : GOLDM });
  return art(P, { amp: .022, f: 2.6, jit: .08, ao: [.8, 1.05] });
}
makeGate = function (it) {
  const g = { d: it.d, kind: it.kind, sides: [], done: false, amp: it.amp, spd: it.spd, ph: it.ph, per: it.per };
  const n = it.sides.length, half = it.half || HW, dw = 2 * half / n; g.half = half;
  it.sides.forEach((s, i) => {
    const w = it.kind === 'moving' ? s.w || 3.6 : dw - .2, x = it.kind === 'moving' ? 0 : -half + (i + .5) * dw;
    const o = JSON.parse(JSON.stringify(s.o)), gr = grp(x, it.d), tone = o.charge ? 'charge' : isGold(o) ? 'gold' : '', wk = Math.round(w * 20) / 20;
    const panel = addMesh(bx(w - .35, 2.6, .12), gateMat(o), 0, 1.45, 0, gr);
    amesh('gfr' + wk + tone, () => gateFrameGeo(wk, tone), 0, 0, 0, gr);
    let ring = null;
    if (o.charge) {
      ring = new THREE.Group(); ring.position.set(0, 1.45, .1); gr.add(ring);
      for (const [r, c] of [[1.05, 0xffffff], [.75, 0xff3b1a], [.45, 0xffffff], [.18, 0xff3b1a]]) { const m = new THREE.Mesh(geo('ring' + r, () => new THREE.RingGeometry(r - .14, r, 28)), mat(c, { basic: 1, side: THREE.DoubleSide })); ring.add(m); }
    }
    if (o.op === 'lock') {
      const dr = amesh('gdoor' + wk, () => { const P = [], k = Math.max(3, Math.round((wk - .4) / .42)); for (let j = 0; j < k; j++) P.push({ g: AT(ABox((wk - .4) / k - .03, 2.6, .2, .04), -(wk - .4) / 2 + (j + .5) * (wk - .4) / k, 0, 0), c: j % 2 ? TIMB : TIMBL });
        P.push({ g: AT(ABox(wk - .36, .16, .26, .04), 0, .8, 0), c: IROND }, { g: AT(ABox(wk - .36, .16, .26, .04), 0, -.8, 0), c: IROND }, { g: AT(ABox(.4, .46, .3, .08), 0, 0, .04), c: GOLDM }); return art(P, { amp: .02, f: 2.5 }); }, 0, 1.45, 0, gr);
      dr.position.z = -.15; dr.name = 'door';
    }
    const lab = new Label(gateLabelCls(o), o.charge ? '🎯 ' + opText(o) : opText(o));
    g.sides.push({ x, w, o, g: gr, panel, ring, lab, pulse: 0 });
  });
  if (it.kind !== 'moving') for (let k = 1; k < n; k++) amesh('gdiv' + (k % 3), () => art([{ g: AT(ABox(.42, 1.05, 3.4, .1, .78, .97), 0, .52, 0), c: STONEL }, { g: AT(ACut(.5, .2, 1.0), 0, 1.12, 1.1, 0, .05), c: STONE }, { g: AT(ACut(.48, .18, .9), 0, 1.1, -.2, 0, -.04), c: STONED },
    { g: AT(ACut(.5, .2, .9), 0, 1.12, -1.2, 0, .03), c: STONE }, { g: AT(ABlob(.2, 0), .18, .12, 1.5, 0, 0, 0, 1, .6, 1), c: 0x7aa84a }], { amp: .05, f: 1.8, seed: k % 3, jit: .1 }), -half + k * dw, 0, it.d);
  G.gates.push(g);
};

/* ---------- Barils : douves bombées, cercles de fer, médaillon ---------- */
function kegGeo(wood, hoop, badge, sc) {
  const P = [{ g: ALathe([[.46, 0], [.6, .2], [.7, .62], [.7, .9], [.6, 1.3], [.47, 1.5], [.4, 1.5], [.36, 1.42], [0, 1.42]], 11), c: wood, jit: .2 }];
  for (const [y, r] of [[.2, .625], [.56, .715], [.96, .715], [1.3, .625]]) P.push({ g: AT(new THREE.CylinderGeometry(r, r, .09, 11, 1, true), 0, y, 0), c: hoop, amp: .008 });
  P.push({ g: AT(new THREE.CylinderGeometry(.37, .37, .07, 9), 0, .76, .69, Math.PI / 2), c: badge, amp: .01 }, { g: AT(ABlob(.07, 0), .3, 1.46, .1), c: IROND }, { g: AT(ABox(.2, .08, .14, .03), -.1, 1.47, -.15, 0, .5), c: TIMBD });
  const g = art(P, { amp: .028, f: 2.2, jit: .1, ao: [.72, 1.06] }); if (sc) g.scale(sc, sc, sc); return g;
}
makeKeg = function (g, wood, hoop, badge) {
  amesh('keg' + wood + '_' + hoop + '_' + badge, () => kegGeo(wood, hoop, badge), 0, 0, 0, g);
  const cr = []; for (const [x, y, r] of [[-.22, .95, .5], [.18, .5, -.6], [.3, 1.05, .9]]) { const k = amesh('kcr', () => art([{ g: ABox(.06, .44, .03, .012, .3), c: 0x2a1a0c }], { amp: .015, f: 6 }), x, y, 0, g); k.position.z = .72; k.rotation.z = r; k.visible = false; cr.push(k); }
  return cr;
};
makeBarrel = function (it) {
  const g = grp(it.x, it.d);
  amesh('kegx', () => { return art([{ g: ALathe([[.36, 0], [.46, .15], [.52, .5], [.46, .92], [.36, 1.05], [.3, 1.05], [.27, .99], [0, .99]], 9), c: 0xc8322a, jit: .16 }, { g: AT(new THREE.CylinderGeometry(.535, .535, .16, 9, 1, true), 0, .52, 0), c: 0xffd84a, amp: .008 },
    { g: AT(new THREE.CylinderGeometry(.44, .44, .07, 9, 1, true), 0, .13, 0), c: IROND, amp: .008 }, { g: AT(new THREE.CylinderGeometry(.44, .44, .07, 9, 1, true), 0, .93, 0), c: IROND, amp: .008 },
    { g: ASeg([.05, 1.0, 0], [.22, 1.32, .08], .035, .03, 4), c: 0xe8dcc0 }, { g: AT(ABlob(.09, 0), .24, 1.36, .09), c: 0xff9a2a, raw: 1 }, { g: AT(ABox(.26, .26, .05, .05), 0, .52, .52), c: 0x2a2420 }], { amp: .024, f: 2.4 }); }, 0, 0, 0, g);
  G.barrels.push({ d: it.d, x: it.x, g, alive: true });
};

/* ---------- Cage de prisonniers : charpente de bois, barreaux, cadenas ---------- */
function prisoner(c, x, z) {
  const p = new THREE.Group(); p.position.set(x, .22, z); p.rotation.y = Math.PI;
  p.add(new THREE.Mesh(TP.body[c].geometry, vcPlain)); const a = new THREE.Mesh(TP.arm[c].geometry, vcPlain); a.position.set(SHOULDER[c], .57, 0); a.rotation.x = REST[c]; p.add(a);
  const t = new THREE.Mesh(TP.team[c].geometry, mat(teamCol().getHex(), { vertexColors: true })); p.add(t);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(TP.legs.geometry, mat(teamCol().getHex(), { vertexColors: true })); l.position.set(s * .075, .27, 0); p.add(l); }
  return p;
}
makeCage = function (it) {
  const g = grp(it.x, it.d);
  amesh('cage', () => { const P = []; for (let k = 0; k < 5; k++) P.push({ g: AT(ABox(.42, .16, 2.1 + (k % 2) * .12, .04), -.86 + k * .43, .1, 0, 0, (k % 3 - 1) * .02), c: k % 2 ? TIMB : TIMBL }, { g: AT(ABox(.44, .13, 2.15 - (k % 2) * .1, .04), -.86 + k * .43, 2.2 + (k % 2) * .03, 0, 0, (k % 2 - .5) * .04), c: k % 2 ? TIMBD : TIMB });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push({ g: ASeg([sx * .95, .1, sz * .95], [sx * .9, 2.22, sz * .9], .11, .09, 5), c: TIMBD });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = .93 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); if (i % 3 === 0 && i % 6 !== 0) continue; P.push({ g: ASeg([Math.cos(a) * r, .15, Math.sin(a) * r], [Math.cos(a) * r * .98, 2.15, Math.sin(a) * r * .98], .05, .045, 4), c: IROND }); }
    for (const sz of [-1, 1]) P.push({ g: AT(ACut(2.0, .1, .1), 0, 1.25, sz * .95), c: IRON }); for (const sx of [-1, 1]) P.push({ g: AT(ACut(.1, .1, 2.0), sx * .95, 1.25, 0), c: IRON });
    P.push({ g: AT(ACut(.3, .34, .14), 0, 1.2, 1.02), c: GOLDM }, { g: AT(new THREE.TorusGeometry(.1, .03, 4, 7, Math.PI), 0, 1.4, 1.02), c: IRON });
    return art(P, { amp: .03, f: 2.2 }); }, 0, 0, 0, g);
  const cls = ['sw', 'ar', 'sh']; for (let i = 0; i < 3; i++) g.add(prisoner(cls[i], -.45 + i * .45, (i % 2) * .3 - .1));
  G.cages.push({ d: it.d, x: it.x, hp: it.hp, max: it.hp, n: it.n, g, alive: true, pulse: 0, lab: new Label('crate', '') });
};

/* ---------- Pouvoir : cristal taillé sur un socle ---------- */
makePower = function (it) {
  const g = grp(it.x, it.d);
  amesh('pwBase', () => art([{ g: ALathe([[.62, 0], [.66, .1], [.5, .2], [.42, .34], [0, .36]], 7), c: STONE }, { g: AT(ABlob(.16, 0), .4, .08, .3, 0, 0, 0, 1, .6, 1), c: 0x7aa84a }], { amp: .04, f: 2 }), 0, 0, 0, g);
  const m = amesh('pwCr', () => art([{ g: AT(new THREE.OctahedronGeometry(.5, 0), 0, 0, 0, 0, .4, 0, .8, 1.35, .8), c: 0x4fe6ff, raw: 1, jit: .22 }, { g: AT(new THREE.OctahedronGeometry(.2, 0), .38, -.2, .1, .3, 0, .5, .8, 1.3, .8), c: 0x9af4ff, raw: 1, jit: .2 },
    { g: AT(new THREE.OctahedronGeometry(.16, 0), -.36, .15, -.1, 0, 0, -.5, .8, 1.3, .8), c: 0x2bc4e8, raw: 1, jit: .2 }], { amp: .03, f: 3 }), 0, 1, 0, g, mat(0xffffff, { basic: 1, vertexColors: true, transparent: true, opacity: .88 }));
  G.powers.push({ d: it.d, x: it.x, p: it.p, g, m, alive: true, lab: new Label('icon', POWERS[it.p].icon) });
};

/* ---------- Pièges ---------- */
function wallSectionGeo(kind, v) {
  const P = [];
  if (kind === 'wall') { /* palissade : pieux inégaux taillés en pointe, traverses clouées */
    for (let k = 0; k < 3; k++) { const h = 1.55 + A_hash(k, v, 7) * .45, x = -.34 + k * .34; P.push({ g: AT(ALimb(.15, .175, h, 6, 1.03), x, h, 0, 0, k + v), c: k % 2 ? 0xa4602e : 0x8e4e24 }, { g: AT(AHorn(.15, .34, 0, 6), x, h - .02, 0, 0, k + v), c: 0xc88a52 }); }
    P.push({ g: AT(ACut(1.04, .16, .1), 0, .55, .17, 0, 0, .03), c: TIMBD }, { g: AT(ACut(1.04, .16, .1), 0, 1.3, .17, 0, 0, -.03), c: TIMBD }, { g: AT(ABlob(.05, 0), -.3, .55, .23), c: IRON }, { g: AT(ABlob(.05, 0), .32, 1.3, .23), c: IRON });
  } else { /* herse coulissante : blocs de pierre bandés de fer */
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { const off = r % 2 ? .25 : 0; P.push({ g: AT(ABox(.5, .58, .62 - A_hash(r, k, v) * .08, .07), -.25 + k * .5 + (k ? -off : off) * .0, .3 + r * .6, 0), c: [0x6a7488, 0x5a6478, 0x7a8498][(r + k + v) % 3] }); }
    P.push({ g: AT(ACut(1.03, .12, .7), 0, 1.82, 0), c: IROND }, { g: AT(ACut(1.03, .1, .68), 0, .92, 0), c: IROND }, { g: AT(AHorn(.09, .3, 0, 4), -.25, 1.86, 0), c: IRON }, { g: AT(AHorn(.09, .3, 0, 4), .25, 1.86, 0), c: IRON });
  }
  return art(P, { amp: .028, f: 2.4, seed: v * 3, jit: .1 });
}
layoutWall = function (o, gx) {
  const l = gx - o.gw / 2, r = gx + o.gw / 2, wl = l + HW + .4, wr = HW + .4 - r;
  [[o.parts[0], wl, -1, l], [o.parts[1], wr, 1, r]].forEach(([p, w, s, edge]) => {
    const ch = p.children, n = Math.ceil(w - .001);
    for (let i = 0; i < ch.length; i++) { const m = ch[i]; if (i >= n || w <= .02) { m.visible = false; continue; } m.visible = true; const ww = i === n - 1 ? w - (n - 1) : 1; m.scale.x = Math.max(.05, ww); m.position.x = edge + s * (i + ww / 2); }
  });
  o.posts[0].position.x = l; o.posts[1].position.x = r; o.gx = gx;
};
makeObstacle = function (it) {
  const o = Object.assign({}, it, { cd: 0 }), d = it.d;
  if (it.t === 'saw') {
    amesh('sawRail', () => { const P = [{ g: AT(ABox(HW * 2, .12, .46, .04), 0, .06, 0), c: TIMBD }, { g: AT(ABox(HW * 2, .06, .14, .02), 0, .13, 0), c: IROND }]; for (let k = -4; k <= 4; k++) P.push({ g: AT(ABox(.2, .16, .62, .04), k * 1.45, .08, 0, 0, (k % 3) * .06), c: k % 2 ? TIMB : TIMBL }); return art(P, { amp: .02, f: 2.5 }); }, 0, 0, d);
    const g = grp(0, d); g.position.y = .98;
    amesh('sawBlade', () => { const P = [{ g: AT(new THREE.CylinderGeometry(.86, .86, .07, 14), 0, 0, 0, Math.PI / 2), c: 0xc9d2dc, jit: .14 }, { g: AT(new THREE.CylinderGeometry(.34, .34, .2, 7), 0, 0, 0, Math.PI / 2), c: 0x8a3a2a }, { g: AT(new THREE.CylinderGeometry(.13, .13, .28, 6), 0, 0, 0, Math.PI / 2), c: IROND }];
      for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + A_hash(k, 2, 2) * .12, t = spikeR(.2, .3 + A_hash(k, 5, 1) * .1, a + .55, .84); t.scale(1, 1, .22); P.push({ g: t, c: k % 4 === 0 ? 0xa8b0ba : 0xdfe5ea, amp: .006 }); }
      for (let k = 0; k < 3; k++) P.push({ g: AT(ABox(.14, .5, .09, .02), Math.cos(k * 2.1) * .55, Math.sin(k * 2.1) * .55, 0, 0, 0, k * 2.1 + 1.57), c: 0x9aa4ae }); return art(P, { amp: .014, f: 3, ao: [.9, 1.05] }); }, 0, 0, 0, g);
    o.m = g; o.x = 0; o.g = g;
  } else if (it.t === 'bar') {
    amesh('barPost', () => art([{ g: ALathe([[.42, 0], [.44, .14], [.3, .26], [.24, .9], [.3, 1.0], [.3, 1.12], [0, 1.14]], 7), c: STONE }, { g: AT(ABox(.9, .14, .9, .05), 0, .07, 0, 0, .4), c: STONED }], { amp: .035, f: 2.2 }), it.x, 0, d);
    const g = grp(it.x, d); g.position.y = .78;
    amesh('barArm', () => { const P = [{ g: AT(ALimb(.15, .13, 5.0, 7, 1.08), 2.5, 0, 0, 0, 0, -Math.PI / 2), c: TIMB }, { g: AT(new THREE.CylinderGeometry(.24, .24, .5, 7), 0, 0, 0), c: IROND }];
      for (const s of [-1, 1]) { P.push({ g: AT(ABlob(.3, 0), s * 2.4, 0, 0, 0, 0, 0, 1.1, 1, 1), c: IROND }, { g: AT(new THREE.CylinderGeometry(.17, .17, .4, 6), s * 1.2, 0, 0, 0, 0, Math.PI / 2), c: REDW }, { g: AT(new THREE.CylinderGeometry(.165, .165, .32, 6), s * .55, 0, 0, 0, 0, Math.PI / 2), c: 0xf3eee2 }, { g: AT(new THREE.CylinderGeometry(.165, .165, .32, 6), s * 1.85, 0, 0, 0, 0, Math.PI / 2), c: 0xf3eee2 });
        for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283, sp = AHorn(.08, .3, 0, 4); sp.rotateX(a); P.push({ g: sp.translate(s * 2.4, Math.cos(a) * .26, Math.sin(a) * .26), c: 0xdfe5ea, amp: .005 }); } P.push({ g: AT(AHorn(.09, .34, 0, 4), s * 2.62, 0, 0, 0, 0, -s * Math.PI / 2), c: 0xdfe5ea, amp: .005 }); }
      return art(P, { amp: .022, f: 2.6, ao: [.82, 1.06] }); }, 0, 0, 0, g);
    o.m = g; o.a = 0;
  } else if (it.t === 'wall' || it.t === 'slider') {
    o.g = grp(0, d); o.parts = [0, 1].map(() => { const p = new THREE.Group(); o.g.add(p); for (let i = 0; i < 10; i++) { const v = i % 3; amesh('ws' + it.t + v, () => wallSectionGeo(it.t, v), 0, 0, 0, p); } return p; });
    o.posts = [0, 1].map(k => amesh('wpost' + it.t, () => art([{ g: ALathe([[.3, 0], [.32, .16], [.2, .28], [.17, 2.1], [.25, 2.2], [.25, 2.36], [0, 2.4]], 7), c: it.t === 'slider' ? 0x7a8498 : STONEL }, { g: AT(ABlob(.16, 0), 0, 2.52, 0, 0, 0, 0, 1, 1.3, 1), c: 0xffc23a, raw: 1 }, { g: AT(ABox(.2, .5, .06, .02, .3), 0, 1.7, .2), c: 0xffd54a }], { amp: .03, f: 2.2 }), 0, 0, 0, o.g));
    if (it.t === 'wall') layoutWall(o, it.gx);
  } else if (it.t === 'pit') {
    const cx = it.side * (HW - it.w / 2), P = []; addMesh(bx(it.w, .04, it.len), mat(0x0d0d10), cx, .015, d + it.len / 2);
    const rim = (x, z, k) => P.push({ g: AT(ABlob(.26 + A_hash(k, 1, 9) * .16, 0), x, .06, z, 0, k, 0, 1.2, .5, 1), c: [STONED, 0x6e685c, STONE][k % 3] });
    let k = 0; for (let z = -it.len / 2; z <= it.len / 2 + .01; z += .62) { rim(-it.side * it.w / 2, z, k++); } for (let x = -it.w / 2; x <= it.w / 2; x += .62) { rim(x, -it.len / 2, k++); rim(x, it.len / 2, k++); }
    for (let i = 0; i < Math.round(it.len * 1.2); i++) P.push({ g: AT(AHorn(.09, .5 + A_hash(i, 4, 4) * .3, .15, 4), (A_hash(i, 8, 1) - .5) * (it.w - .7), -.12, (A_hash(i, 2, 6) - .5) * (it.len - .6), (A_hash(i, 3, 3) - .5) * .5, i), c: i % 3 ? 0x8a6a4a : 0xb8a080, amp: .01 });
    addMesh(art(P, { amp: .03, f: 2.4, ao: [.75, 1.05] }), vcPlain, cx, 0, d + it.len / 2);
  } else if (it.t === 'roller') {
    o.m = grp(0, d); o.m.position.y = .78;
    amesh('rollLog', () => { const lg = new THREE.CylinderGeometry(.72, .76, 3.1, 10, 3); lg.rotateX(Math.PI / 2); const P = [{ g: lg, c: TIMB, jit: .18 }, { g: AT(new THREE.CylinderGeometry(.5, .5, 3.14, 8), 0, 0, 0, Math.PI / 2), c: 0xd8b078 }];
      for (const z of [-1.1, 0, 1.1]) P.push({ g: AT(new THREE.CylinderGeometry(.79, .79, .2, 10, 1, true), 0, 0, z, Math.PI / 2), c: IROND, amp: .01 });
      for (let k = 0; k < 14; k++) { const a = k * 2.4, z = -1.3 + (k % 7) * .43 + (k > 6 ? .2 : 0); P.push({ g: spikeR(.1, .34, a, .72, z), c: 0xdfe5ea, amp: .006 }); } return art(P, { amp: .04, f: 2, ao: [.82, 1.06] }); }, 0, 0, 0, o.m);
    o.x = 0;
  } else if (it.t === 'hammer') {
    const f = grp(0, d);
    amesh('hamFrame', () => { const P = []; for (const s of [-1, 1]) { P.push({ g: ASeg([s * (HW + .5), 0, 0], [s * (HW + .15), 5.5, 0], .26, .2, 6), c: TIMBD }, { g: ASeg([s * (HW + .5), 0, .9], [s * (HW + .2), 3.2, 0], .14, .12, 5), c: TIMB }, { g: ASeg([s * (HW + .5), 0, -.9], [s * (HW + .2), 3.2, 0], .14, .12, 5), c: TIMB },
        { g: AT(ABox(.9, .3, 2.3, .08), s * (HW + .5), .15, 0), c: STONED }, { g: ASeg([s * (HW + .16), 5.3, 0], [s * (HW - 1.5), 5.45, 0], .1, .1, 4), c: TIMB }); }
      P.push({ g: ASeg([-HW - .6, 5.42, 0], [HW + .6, 5.5, 0], .22, .2, 6), c: TIMBD }, { g: AT(ABox(.5, .5, .6, .1), 0, 5.4, 0), c: IROND }); return art(P, { amp: .04, f: 1.8 }); }, 0, 0, 0, f);
    o.arm = new THREE.Group(); o.arm.position.set(0, 5.2, 0); f.add(o.arm);
    amesh('hamArm', () => { const P = [{ g: ASeg([0, 0, 0], [0, -4.1, 0], .1, .12, 6), c: TIMB }, { g: AT(ABox(1.75, 1.05, 1.05, .16, .92), 0, -4.5, 0), c: STONED }, { g: AT(ABox(.3, 1.14, 1.14, .05), -.5, -4.5, 0), c: IROND }, { g: AT(ABox(.3, 1.14, 1.14, .05), .5, -4.5, 0), c: IROND },
      { g: AT(ABox(.22, 1.16, 1.16, .05), 0, -4.5, 0), c: REDW }, { g: AT(ABox(.34, .34, .34, .08), 0, -3.95, 0), c: IRON }]; for (const s of [-1, 1]) for (const [y, z] of [[-4.2, .3], [-4.8, -.3], [-4.75, .32], [-4.25, -.3]]) P.push({ g: AT(AHorn(.1, .26, 0, 4), s * .87, y, z, 0, 0, -s * Math.PI / 2), c: 0xdfe5ea, amp: .005 });
      return art(P, { amp: .03, f: 2.2, ao: [.85, 1.05] }); }, 0, 0, 0, o.arm);
    o.hx = 0; o.hy = 5;
  } else if (it.t === 'bridge') {
    addMesh(bx(HW * 2, .05, it.len), mat(0x07070a), 0, .02, d + it.len / 2);
    const L = Math.round(it.len * 2) / 2;
    o.tiles = [0, 1, 2].map(k => { const safe = k === it.safe; const t = amesh('brg' + L + (safe ? 's' : 'u') + k, () => { const P = [], n = Math.round(L / .62);
        for (let j = 0; j < n; j++) { const h = A_hash(j, k, 3); P.push({ g: AT(ABox(3.75 - h * .25, .16, L / n - .05, .035), (h - .5) * .12, 0, -L / 2 + (j + .5) * L / n, 0, (h - .5) * .05), c: safe ? [0xa87440, 0x9a6b3a, 0xb07c48][j % 3] : [0x8a5b2a, 0x7c5026, 0x94622e][j % 3] }); }
        for (const s of [-1, 1]) P.push({ g: AT(ABox(.2, .2, L, .05), s * 1.6, -.1, 0), c: TIMBD }, { g: ASeg([s * 1.86, .1, -L / 2], [s * 1.86, .14, L / 2], .05, .05, 4), c: 0xc9b07a });
        if (!safe) P.push({ g: AT(ABox(.07, .2, .8, .02), .5, .03, -L * .2, 0, .5), c: 0x3a2412 }, { g: AT(ABox(.07, .2, .6, .02), -.8, .03, L * .25, 0, -.6), c: 0x3a2412 }); return art(P, { amp: .022, f: 2.4, seed: k }); }, -4 + k * 4, .1, d + it.len / 2); t.userData.y = .1; return t; });
    o.fallen = [false, false, false];
  } else if (it.t === 'conv') { /* lit de rondins qui roulent vers le côté, dans un cadre de poutres ferrées */
    const L = it.len, n = 26, w = HW * 2;
    amesh('convBed' + L, () => art([{ g: AT(ABox(w + .3, .1, L + .2, .03), 0, .0, 0), c: 0x1d1610 }, { g: AT(ABox(w + .7, .3, .3, .05), 0, .06, -L / 2 - .12), c: TIMBD }, { g: AT(ABox(w + .7, .3, .3, .05), 0, .06, L / 2 + .12), c: TIMBD },
      ...[-1, 1].flatMap(s => [-1, 0, 1].map(j => ({ g: AT(ABox(.5, .34, .36, .03), j * (w / 2 - .4), .06, s * (L / 2 + .12)), c: 0x4a4f5a })))], { amp: .02, f: 2, seed: 7 }), 0, .02, d + L / 2);
    o.logs = []; for (let k = 0; k < n; k++) o.logs.push(amesh('convLog' + L + '_' + (k % 3), () => { const s = k % 3; return art([{ g: ASeg([0, 0, -L / 2], [0, 0, L / 2], .2, .19, 7), c: [0x9a6b3a, 0x8a5b2a, 0xa87440][s] },
      { g: AT(ABox(.45, .45, .14, .02), 0, 0, -L * (.28 + s * .05)), c: 0x4a4f5a }, { g: AT(ABox(.45, .45, .14, .02), 0, 0, L * (.3 - s * .04)), c: 0x4a4f5a }, { g: AT(ABox(.08, .1, L * .45, .02), .18, 0, (s - 1) * L * .12), c: 0x5a3a1c }, { g: AT(ABox(.1, .08, L * .3, .02), -.05, -.18, (1 - s) * L * .15), c: 0x6a4424 }], { amp: .025, f: 2.2, seed: 11 + s }); }, -HW + (k + .5) * w / n, .05, d + L / 2));
    o.arrows = []; for (let k = 0; k < 6; k++) o.arrows.push(amesh('convA' + it.dir, () => { const s = it.dir || 1, sh = new THREE.Shape(); sh.moveTo(-.5 * s, .22); sh.lineTo(.1 * s, .22); sh.lineTo(.5 * s, 0); sh.lineTo(.1 * s, -.22); sh.lineTo(-.5 * s, -.22); sh.lineTo(-.2 * s, 0); const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); return g; }, 0, .3, d + 2 + k * 2.6, null, mat(0xffd54a, { basic: 1, side: THREE.DoubleSide, transparent: true, opacity: .85 })));
  }
  G.obst.push(o);
};

/* ---------- Fins de niveau ---------- */
function castleGeo() {
  const P = [], st = [0xa9aeb8, 0x9aa0ab, 0xb6bbc4, 0x8d939e];
  for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) { const off = r % 2 ? .55 : 0, x = -4.4 + k * 1.1 + off - .27; if (Math.abs(x) < 1.35 && r < 4) continue; if (x > 4.6) continue; P.push({ g: AT(ABox(1.06, .78, 2.0 - A_hash(r, k, 1) * .12, .09), x, .4 + r * .8, 0), c: st[(r * 3 + k) % 4] }); }
  for (let k = -4; k <= 4; k++) if (k % 2 === 0) P.push({ g: AT(ABox(.95, .7 + A_hash(k, 7, 7) * .12, 2.05, .1), k * 1.1, 4.4, 0, 0, (A_hash(k, 2, 5) - .5) * .06), c: st[(k + 8) % 4] });
  P.push({ g: AT(ABox(10.2, .22, 2.25, .06), 0, 4.02, 0), c: 0x7d838e });
  for (const s of [-1, 1]) {
    P.push({ g: AT(ALathe([[1.5, 0], [1.42, .5], [1.25, .9], [1.2, 5.2], [1.45, 5.5], [1.5, 6.1], [1.2, 6.1], [0, 6.12]], 9), s * 5, 0, 0, 0, s), c: 0xa2a8b2, jit: .13 },
      { g: AT(ALathe([[1.75, 0], [1.25, .55], [.7, 1.35], [.22, 2.1], [0, 2.4]], 9), s * 5, 6.1, 0, 0, s * .7), c: REDW, jit: .16 }, { g: AT(ABlob(.13, 0), s * 5, 8.55, 0), c: GOLDM },
      { g: AT(ABox(.22, .7, .14, .05), s * 5, 3.6, 1.22), c: 0x2a2d35 }, { g: AT(ABox(.22, .6, .14, .05), s * 5 - s * .5, 1.9, 1.3), c: 0x2a2d35 });
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .3; P.push({ g: AT(ABox(.5, .5, .5, .08), s * 5 + Math.cos(a) * 1.3, 6.3, Math.sin(a) * 1.3, 0, -a), c: st[k % 4] }); }
  }
  /* porche : arc de pierre, portes de bois ferrées */
  for (let k = 0; k <= 6; k++) { const a = Math.PI * k / 6; P.push({ g: AT(ABox(.62, .5, .5, .09), Math.cos(a) * 1.55, 2.45 + Math.sin(a) * 1.0, 1.02, 0, 0, a - Math.PI / 2), c: k === 3 ? GOLDM : 0xcfd3da }); }
  for (const s of [-1, 1]) P.push({ g: AT(ABox(.55, 2.5, .5, .09), s * 1.58, 1.25, 1.02), c: 0xc4c8d0 });
  for (let k = 0; k < 5; k++) P.push({ g: AT(ABox(.5, 3.1 - Math.abs(k - 2) * .16, .22, .05), -1.04 + k * .52, 1.5 - Math.abs(k - 2) * .08, .95), c: k % 2 ? TIMB : TIMBD });
  P.push({ g: AT(ABox(2.6, .16, .28, .04), 0, 1.0, .98), c: IROND }, { g: AT(ABox(2.6, .16, .28, .04), 0, 2.2, .98), c: IROND }, { g: AT(new THREE.TorusGeometry(.16, .04, 4, 8), -.25, 1.55, 1.1), c: GOLDM }, { g: AT(new THREE.TorusGeometry(.16, .04, 4, 8), .25, 1.55, 1.1), c: GOLDM });
  /* bannières et lierre */
  for (const x of [-3.1, 3.1]) P.push({ g: AT(ABox(.8, 1.7, .06, .03, .7), x, 2.6, 1.05), c: REDW }, { g: AT(ABox(.3, .3, .05, .08), x, 2.9, 1.1, 0, 0, .785), c: GOLDM }, { g: AT(ABox(1.0, .1, .12, .03), x, 3.5, 1.05), c: TIMBD });
  P.push({ g: ASeg([0, 4.7, 0], [0, 7.4, 0], .07, .05, 5), c: TIMBD }, { g: AT(ABox(1.3, .75, .05, .02, .55), .7, 6.9, 0), c: REDW });
  for (let k = 0; k < 9; k++) P.push({ g: AT(ABlob(.28 + A_hash(k, 3, 8) * .2, 0), 4.0 - A_hash(k, 1, 1) * 1.6, .4 + k * .36, 1.03, 0, k, 0, 1, 1, .35), c: k % 2 ? 0x5a9a3e : 0x4a8232 });
  return art(P, { amp: .05, f: 1.6, jit: .09, ao: [.68, 1.06] });
}
/* Duel et battle royale : pas de multiplicateur de pièces à la fin, donc pas d'escaliers. Une arène marque l'arrivée :
   arche à damier sur la ligne, fanions le long du champ de bataille, tribune de pierre au fond. */
function arenaGeo() {
  const P = [], W = HW + .5, CK = [0xf4f0e6, 0x26262c];
  for (const s of [-1, 1]) P.push({ g: AT(ALathe([[.5, 0], [.52, .3], [.36, .5], [.3, 4.6], [.42, 4.8], [.42, 5.1], [0, 5.14]], 7), s * W, 0, 0, 0, s * .5), c: STONEL }, { g: AT(ABox(1.1, .3, 1.1, .08), s * W, .15, 0, 0, .3), c: STONED }, { g: AT(AHorn(.3, .9, 0, 6), s * W, 5.1, 0), c: REDW }, { g: AT(ABlob(.12, 0), s * W, 6.05, 0), c: GOLDM });
  P.push({ g: ASeg([-W, 4.85, 0], [W, 4.85, 0], .14, .14, 6), c: TIMBD });
  const n = 12, cw = 2 * (W - .4) / n; for (let k = 0; k < n; k++) for (let r = 0; r < 2; r++) P.push({ g: AT(ACut(cw, .45, .06), -W + .4 + (k + .5) * cw, 4.5 - r * .45, 0), c: CK[(k + r) % 2], amp: .008, jit: .03 });
  for (let k = 0; k < n; k += 2) P.push({ g: AT(AHorn(cw * .5, .4, 0, 3), -W + .4 + (k + .5) * cw, 3.82, 0, Math.PI, 0, 0, 1, 1, .1), c: k % 4 ? REDW : GOLDM, amp: .008 });
  /* fanions le long du champ de bataille */
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const z = -24 - k * 7, x = s * (HW + .9); P.push({ g: ASeg([x, 0, z], [x + s * .05, 3.0, z], .07, .05, 5), c: TIMB }, { g: AT(ABox(.9, .55, .05, .02, .35), x - s * .48, 2.65, z), c: (k + (s > 0)) % 2 ? REDW : 0x2f6fd0 }, { g: AT(ABlob(.2, 0), x, .1, z, 0, k, 0, 1.3, .6, 1.3), c: STONED }); }
  /* tribune de pierre au fond */
  for (let k = -4; k <= 4; k++) P.push({ g: AT(ABox(1.25, 1.5 + (k % 2 ? .5 : 0), 1.2, .1), k * 1.3, .75 + (k % 2 ? .25 : 0), -64), c: k % 2 ? STONE : STONEL });
  for (const s of [-1, 1]) P.push({ g: AT(ABox(1.1, 2.4, .06, .03, .6), s * 3.2, 3.2, -63.4), c: s > 0 ? REDW : 0x2f6fd0 }, { g: ASeg([s * 3.2, 1.8, -63.5], [s * 3.2, 4.6, -63.5], .07, .06, 5), c: TIMBD });
  P.push({ g: AT(ABlob(.5, 0), 0, 2.9, -64, 0, 0, 0, 1, 1, .5), c: GOLDM });
  return art(P, { amp: .035, f: 1.8, jit: .08, ao: [.75, 1.05] });
}
/* Public : deux rangs de spectateurs de chaque côté du champ de bataille, en deux groupes qui sautent en décalé */
function publicGeo(par) {
  const P = [], COL = [0xc8503c, 0x3c78c8, 0xe0b040, 0x5aa050, 0x9a5ab0, 0xe8e2d0, 0x7a5a3c], SK = [0xf2c9a0, 0xd9a878, 0x9a6a48];
  for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let k = 0; k < 50; k++) {
    if ((k + r + (s > 0)) % 2 !== par) continue; const h = A_hash(k, r, s + 2), x = s * (HW + 1.05 + r * .85 + (h - .5) * .2), y = r * .45, z = -23 - k * .7 - h * .2, sc = .85 + h * .3;
    P.push({ g: AT(ACut(.36, .55, .26, .7), x, y + .42 * sc, z, 0, 0, 0, sc), c: COL[(k * 3 + r + (s > 0)) % 7], amp: .015 }, { g: AT(ABlob(.14, 0), x, y + .86 * sc, z, 0, k, 0, sc), c: SK[(k + r) % 3], amp: .01 });
    if (h > .55) P.push({ g: AT(ACut(.07, .34, .07), x + (h > .8 ? .2 : -.2) * sc, y + .92 * sc, z, 0, 0, h > .8 ? -.4 : .4, sc), c: SK[(k + r) % 3], amp: 0 }); /* bras levé */
  }
  return art(P, { amp: .01, f: 4, jit: .1, ao: [.8, 1.05] });
}
function standsGeo() { const P = []; for (const s of [-1, 1]) { P.push({ g: AT(ABox(.8, .45, 36, .08), s * (HW + 1.9), .22, -40.5), c: STONE }, { g: ASeg([s * (HW + .55), .7, -22.5], [s * (HW + .55), .7, -58.5], .04, .04, 4), c: 0xc9b07a }); for (let k = 0; k < 7; k++) P.push({ g: ASeg([s * (HW + .55), 0, -22.5 - k * 6], [s * (HW + .55), .78, -22.5 - k * 6], .06, .05, 4), c: TIMBD }); } return art(P, { amp: .03, f: 2 }); }
function makeArena(it) {
  const E = { kind: 'arena', d: it.d, base: it.base, hp: 0, max: 1, steps: [], g: grp(0, it.d - 34), labs: [] }; /* l'arche est franchie 20 m avant le combat : elle ne masque pas les armées */
  amesh('arena', arenaGeo, 0, 0, 0, E.g); amesh('stands', standsGeo, 0, 0, 0, E.g);
  E.pub = [0, 1].map(par => amesh('public' + par, () => publicGeo(par), 0, 0, 0, E.g)); G.end = E;
}
/* Le public saute et gronde : calme à l'approche, plus fort pendant le combat, ovation au choc et à la fin */
let _pubV = 0; const _stepFramePub = stepFrame;
stepFrame = function (dt) {
  const r = _stepFramePub(dt); if (G.sim) return r; const E = G.end, live = E && E.pub && (G.run === 'duel' || G.run === 'mp') && (G.mode === 'run' || G.mode === 'battle') && E.d - 34 - G.d < 45;
  let v = 0;
  if (live) { const bt = G.mode === 'battle'; if (bt && BT && BT.hit && BT.hitT === undefined) BT.hitT = G.time; const ov = bt && BT && (BT.cheer || (BT.hitT !== undefined && G.time - BT.hitT < 1.4));
    v = ov ? .2 : bt ? .09 : .045; const amp = ov ? .3 : bt ? .14 : .06, sp = ov ? 11 : 7; E.pub.forEach((m, i) => m.position.y = Math.abs(Math.sin(G.time * sp + i * 1.57)) * amp); }
  if (v !== _pubV) { _pubV = v; if (SFX.crowd) SFX.crowd(v); }
  return r;
};
makeEnd = function (it) {
  if (G.run === 'duel' || G.run === 'mp') return makeArena(it);
  const E = { kind: it.kind, d: it.d, base: it.base, hp: it.hp, max: it.hp, steps: [], g: grp(0, it.d), labs: [] };
  if (it.kind === 'stairs') {
    CONFIG.stairs.forEach((mult, i) => {
      const h = (i + 1) * .4, d = it.d + i * 3; tmpC.setHSL(.6 - i * .055, .62, .56); const hex = tmpC.getHex(), dk = tmpC.clone().multiplyScalar(.72).getHex();
      amesh('stair' + i, () => { const P = [{ g: AT(ABox(HW * 2 - 1, h, 3, .1), 0, h / 2, 0), c: hex }, { g: AT(ABox(HW * 2 - .7, .14, .5, .04), 0, h + .02, 1.3), c: STONEL }];
        for (const s of [-1, 1]) P.push({ g: AT(ABox(.5, h + .7, 3.05, .1, .85, 1), s * (HW - .3), (h + .7) / 2, 0), c: dk }, { g: AT(ABlob(.26, 0), s * (HW - .3), h + .86, .9, 0, i, 0), c: i % 2 ? GOLDM : STONEL });
        return art(P, { amp: .04, f: 1.7, seed: i, jit: .08, ao: [.8, 1.05] }); }, 0, 0, d + 1.5);
      E.steps.push({ d, h, mult, cost: Math.max(1, Math.round(it.base * (1 + i * .35))), lab: new Label('step', ic('coin') + ' ×' + fmt(mult)) });
    });
  } else if (it.kind === 'castle') {
    const m = amesh('castle', castleGeo, 0, 0, 0, E.g); m.position.z = -8;
    E.lab = new Label('pill red', '🏰 ' + it.hp); E.castleD = it.d + 8;
  } else {
    amesh('twBase', () => art([{ g: ALathe([[2.7, 0], [2.75, .16], [2.4, .3], [2.3, .42], [0, .44]], 9), c: STONE, jit: .14 }, { g: AT(ABox(.9, .36, .9, .1), 2.6, .5, 0, 0, .3), c: STONED }], { amp: .05, f: 1.6 }), 0, 0, it.d + 2);
    amesh('twPole', () => { const P = [{ g: ASeg([0, 0, 0], [.06, 12.2, 0], .17, .1, 6), c: TIMB }, { g: AT(ABlob(.2, 0), .06, 12.35, 0), c: GOLDM }, { g: AT(ABox(1.5, .85, .05, .02, .5), .85, 11.6, 0), c: REDW }];
      for (let k = 1; k < 11; k++) P.push({ g: AT(ABox(.5, .07, .09, .02), 0, k * 1.1, 0, 0, 0, (k % 2 - .5) * .1), c: k % 2 ? GOLDM : TIMBD }); return art(P, { amp: .03, f: 2 }); }, 2.6, .4, it.d + 2);
    CONFIG.stairs.forEach((mult, i) => { E.steps.push({ d: it.d, h: (i + 1) * 1.1, mult, cost: Math.max(1, Math.round(it.base * (1 + i * .35))), lab: new Label('step', ic('coin') + ' ×' + fmt(mult)) }); });
    E.stack = [];
  }
  G.end = E;
};

/* ---------- Héros : chevalier en armure, cape et tabard à ses couleurs ---------- */
buildHeroMesh = function () {
  if (heroMesh) { scene.remove(heroMesh); heroMesh.geometry.dispose(); heroMesh = null; }
  const h = CONFIG.heroes[SAVE.hero]; if (!h || !SAVE.heroes[SAVE.hero]) return;
  const col = h.color, dk = shadeHex(col, .62), ST = 0xc9d2dc, STD = 0x8a94a0, BN = 0xf0e6c8;
  const P = [{ g: AT(ACut(.13, .22, .2), -.09, .11, -.01), c: 0x3a2a1e }, { g: AT(ACut(.13, .22, .2), .09, .11, -.01), c: 0x3a2a1e }, { g: AT(ALimb(.08, .07, .2, 5), -.09, .42, 0), c: STD }, { g: AT(ALimb(.08, .07, .2, 5), .09, .42, 0), c: STD },
    { g: AT(ABlob(.22, 1), 0, .55, 0, 0, 0, 0, 1, 1.1, .82), c: ST }, { g: AT(ACut(.24, .34, .05, 1, 1), 0, .5, -.17), c: col }, { g: AT(ACut(.1, .1, .03), 0, .56, -.2, 0, 0, .785), c: GOLDM }, { g: AT(ACut(.4, .07, .34), 0, .4, 0), c: 0x5a3a1c },
    { g: AT(ABlob(.13, 0), -.25, .7, 0, 0, 0, 0, 1.1, .8, 1.1), c: ST }, { g: AT(ABlob(.13, 0), .25, .7, 0, 0, 0, 0, 1.1, .8, 1.1), c: ST }, { g: AT(ACut(.5, .62, .05, .6), 0, .42, .2, .12), c: dk }, { g: AT(ACut(.44, .1, .1), 0, .72, .14), c: col },
    { g: AT(ABlob(.14, 1), 0, .86, 0), c: ST }, { g: Box(.2, .03, .04, 0, .87, -.13), c: 0x1e2228, amp: 0, raw: 1 }, { g: Box(.03, .12, .04, 0, .82, -.13), c: 0x1e2228, amp: 0, raw: 1 },
    { g: ASeg([.27, .66, 0], [.33, .5, -.16], .06, .055, 5), c: STD }, { g: ASeg([.33, .42, -.16], [.33, .62, -.16], .025, .025, 4), c: 0x5a3a1c }, { g: AT(ACut(.2, .04, .05), .33, .63, -.16), c: GOLDM }, { g: AT(ACut(.07, .62, .025, .25), .33, .95, -.16), c: 0xeef3f8 },
    { g: ASeg([-.27, .66, 0], [-.3, .48, -.14], .06, .055, 5), c: STD }, { g: AT(ACut(.36, .5, .05, 1.25), -.32, .5, -.22, 0, .25), c: col }, { g: AT(ACut(.07, .4, .03), -.32, .5, -.25, 0, .25), c: GOLDM }, { g: AT(ACut(.26, .07, .03), -.32, .56, -.25, 0, .25), c: GOLDM }];
  if (SAVE.hero === 'furie') P.push({ g: AT(AHorn(.05, .26, .3, 5), -.12, .93, 0, 0, 0, .9), c: BN }, { g: AT(AHorn(.05, .26, .3, 5), .12, .93, 0, 0, 0, -.9), c: BN });
  else P.push({ g: AT(ACut(.05, .16, .3, .6), 0, 1.04, .03), c: col }, { g: AT(new THREE.TorusGeometry(.14, .025, 4, 8), 0, .93, 0, Math.PI / 2), c: GOLDM });
  heroMesh = new THREE.Mesh(art(P, { amp: .012, f: 5, jit: .07, ao: [.78, 1.05] }), vcPlain); heroMesh.scale.setScalar(1.7); scene.add(heroMesh);
};
buildHeroMesh();

/* ---------- Route : pavés épars et pierres de bordure, pour casser les lignes droites ---------- */
const ROADX = { cob: null, curb: null, cd: [] };
const _buildEnvM = buildEnv;
buildEnv = function (theme, keep) {
  _buildEnvM(theme, keep); const T = ENVX.theme, W = ENV.group, c = new THREE.Color(), road = new THREE.Color(T.road), edge = new THREE.Color(T.edge);
  ROADX.cob = new THREE.InstancedMesh(geo('cobble', () => art([{ g: AT(ABlob(.5, 0), 0, 0, 0, 0, 0, 0, 1, .05, .8), c: 0xffffff }], { amp: .09, f: 2.2, jit: .05, ao: [1, 1] })), vcMat, 80); ROADX.cob.frustumCulled = false; W.add(ROADX.cob); ROADX.cd = [];
  for (let i = 0; i < 80; i++) { const v = (i % 3 ? .9 : 1.07) + Math.random() * .05; c.copy(road).multiplyScalar(v); ROADX.cob.setColorAt(i, c); ROADX.cd.push({ u: Math.random() * 2 - 1, d: Math.random() * ENV.span, r: Math.random() * 6.28, s: .5 + Math.random() * .9 }); }
  ROADX.curb = new THREE.InstancedMesh(geo('curb', () => art([{ g: AT(ABlob(.34, 0), 0, .1, 0, 0, 0, 0, 1, .7, 1.25), c: 0xffffff }], { amp: .08, f: 2.4, jit: .08, ao: [.8, 1.05] })), vcMat, 120); ROADX.curb.frustumCulled = false; W.add(ROADX.curb);
  for (let i = 0; i < 120; i++) { c.copy(edge).multiplyScalar(.92 + A_hash(i, 5, 2) * .3); ROADX.curb.setColorAt(i, c); }
  ROADX.lastD = -99;
};
const _updateEnvM = updateEnv;
updateEnv = function () {
  _updateEnvM(); if (G.sim || !ROADX.cob || Math.abs(G.d - ROADX.lastD) < 1) return; ROADX.lastD = G.d; const hw = G.half || HW;
  ROADX.cd.forEach((p, i) => { while (p.d < G.d - 30) p.d += ENV.span; while (p.d > G.d - 30 + ENV.span) p.d -= ENV.span; D.position.set(p.u * (hw - .9), .004, -p.d); D.rotation.set(0, p.r, 0); D.scale.set(p.s, 1, p.s); D.updateMatrix(); ROADX.cob.setMatrixAt(i, D.matrix); });
  ROADX.cob.instanceMatrix.needsUpdate = true;
  const base = Math.floor(G.d / 2.4) - 10;
  for (let i = 0; i < 60; i++) for (let s = 0; s < 2; s++) { const k = base + i, slot = ((k % 60) + 60) % 60, h = A_hash(k, s, 3), sc = .55 + h * .75; /* chaque pierre garde sa case, donc sa teinte : sinon les couleurs glissaient d'une pierre à l'autre et les bordures clignotaient */ D.position.set((s ? 1 : -1) * (hw + .12 + (h - .5) * .16), .12, -(k * 2.4 + h)); D.rotation.set(0, h * 6.28, 0); D.scale.set(sc, sc, sc); D.updateMatrix(); ROADX.curb.setMatrixAt(slot * 2 + s, D.matrix); }
  ROADX.curb.instanceMatrix.needsUpdate = true;
};

/* ---------- Préparation : les modèles lourds du niveau sont taillés au chargement, pas en pleine course ---------- */
function warmModels(P) {
  if (G.sim || !P || !P.items) return; const w = G.world, b = G.boss, ob = G.obst, seen = {}; G.world = new THREE.Group(); G.obst = [];
  const list = P.items.slice(); if (G.run === 'endless') { for (const type of ['brute', 'tank', 'helico', 'spider', 'golem']) list.push({ t: 'boss', type }); for (const t of ['saw', 'bar', 'roller', 'hammer']) list.push({ t, d: 0, x: 0 }); list.push({ t: 'wall', d: 0, gx: 0, gw: 3 }, { t: 'slider', d: 0, gx: 0, gw: 3 }); }
  for (const it of list) {
    const k = it.t + (it.type || it.kind || '') + (it.t === 'bridge' ? it.len : ''); if (seen[k]) continue; seen[k] = 1;
    try {
      if (it.t === 'boss') makeBoss({ type: it.type, d: 0, hp: 1, refN: 1 });
      else if (it.t === 'end' && it.kind === 'castle') geo('castle', castleGeo);
      else if (['saw', 'bar', 'wall', 'slider', 'roller', 'hammer', 'bridge'].includes(it.t)) makeObstacle(it);
    } catch (e) { }
  }
  G.world = w; G.boss = b; G.obst = ob;
}
const _buildLevelM = buildLevel;
buildLevel = function () { const r = _buildLevelM.apply(this, arguments); warmModels(G.plan); return r; };

/* ---------- Écran de fin : les étiquettes du parcours (×2, ×3, compteur) ne restent plus affichées par-dessus ---------- */
const _stepFrameLab = stepFrame;
stepFrame = function (dt) { const r = _stepFrameLab(dt); const hide = G.mode === 'end' && !$('end').classList.contains('hide'); if (labelsEl.dataset.h !== (hide ? '1' : '0')) { labelsEl.dataset.h = hide ? '1' : '0'; labelsEl.style.visibility = hide ? 'hidden' : ''; } return r; };

/* ---------- Étoiles en direct : on voit pendant la partie ce qu'on est en train de gagner, et pourquoi on en perd une ---------- */
// Règle de la campagne : 1 étoile pour finir, 2 avec au moins 75 % de bonnes portes, 3 sans aucune mauvaise porte.
(function () {
  const st = document.createElement('style'); st.textContent = '#starHud{display:none;align-items:center;gap:1px;background:rgba(0,0,0,.45);padding:5px 7px;border-radius:10px;font-size:13px;white-space:nowrap}#starHud .ic{width:14px;height:14px;color:#ffd84a}#starHud .off .ic{color:rgba(255,255,255,.28)}#starHud small{margin-left:4px;font-size:12px}#starHud.drop{animation:sdrop .5s}@keyframes sdrop{30%{transform:scale(1.25) rotate(-6deg);background:#c8372f}}#eStarRule{font-size:13px;opacity:.9;margin:0 0 4px;text-align:center}#eStarRule b{color:#ffd84a}';
  document.head.appendChild(st); const el = document.createElement('div'); el.id = 'starHud'; $('lvl').after(el);
  let key = '', last = 3;
  const live = () => { const c = G.ch; return !c || c.n === 0 ? 3 : campStars('choices', c); };
  const _sf = stepFrame;
  stepFrame = function (dt) {
    const r = _sf(dt); if (G.sim) return r;
    const on = G.run === 'level' && G.ch && G.ch.total > 0 && (G.mode === 'run' || G.mode === 'bonus' || G.mode === 'perk'), k = on ? live() + ':' + G.ch.ok + '/' + G.ch.n : 'off';
    if (k !== key) {
      key = k; el.style.display = on ? 'flex' : 'none';
      if (on) { const s = live(); el.innerHTML = [1, 2, 3].map(i => `<span class="${i <= s ? '' : 'off'}">${ic('starF')}</span>`).join('') + `<small>${G.ch.ok}/${G.ch.n}</small>`;
        if (s < last && G.ch.n > 0) { el.classList.remove('drop'); void el.offsetWidth; el.classList.add('drop'); floatText('−' + ic('starF'), G.x, 3.4, G.d + 2, 'bad'); } last = s; } else last = 3;
    }
    return r;
  };
  const _de = decorateEnd;
  decorateEnd = function (r) {
    _de(r); let e = $('eStarRule'); if (!e) { e = document.createElement('div'); e.id = 'eStarRule'; $('eStars').after(e); }
    let t = ''; const S = n => ic('starF').repeat(n), pc = v => Math.round(v * 100) + ' %';
    if (r.master && r.camp) { const th = r.master.th || [0, .85, .98]; t = `${T('Score')} <b>${pc(r.master.pct)}</b> · ${T('minimum')} ${pc(th[0])} · ${S(2)} ${pc(th[1])} · ${S(3)} ${pc(th[2])}`; }
    if (r.master && !r.master.quiz && r.master.opt) /* le pourcentage seul ne dit rien : on montre l'armée obtenue et celle du meilleur chemin */
      t = `${T('Ton armée')} <b>${fmtN(G.N)}</b> · ${T('meilleur chemin')} <b>${fmtN(Math.round(r.master.opt))}</b>` + (t ? '<br>' + t : '');
    if (r.stars && !(r.master && r.camp)) {
      if (G.run === 'army') t = `${T('Survivants')} <b>${pc(G.battleKeep || 0)}</b> · ${S(2)} 20 % · ${S(3)} 50 %`;
      else if (G.run === 'level' && G.ch && G.ch.n) t = `${T('Bonnes portes')} <b>${G.ch.ok}/${G.ch.n}</b> · ${S(2)} 75 % · ${S(3)} ${T('toutes')}`;
    }
    e.innerHTML = t; e.style.display = t ? '' : 'none';
  };
})();

/* ---------- Battle royale : chaque sort est annoncé, et la fumée gêne vraiment ---------- */
(function () {
  const st = document.createElement('style');
  st.textContent = '#smokeFx{background:radial-gradient(ellipse 46% 26% at 50% 70%,rgba(190,190,198,.3) 30%,rgba(176,176,186,.88) 100%),radial-gradient(circle at 30% 30%,rgba(230,230,236,.5),transparent 45%),radial-gradient(circle at 72% 42%,rgba(215,215,224,.5),transparent 40%)!important;background-size:100% 100%,160% 160%,170% 170%!important}#smokeFx.on{animation:smk 3s ease-in-out infinite alternate}@keyframes smk{from{background-position:0 0,0% 0%,100% 20%}to{background-position:0 0,60% 40%,20% 70%}}'
    + '#spells{position:absolute;left:50%;bottom:calc(100% - 326px - env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column-reverse;align-items:center;gap:5px;pointer-events:none;z-index:6}.spell{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 13px 7px;border-radius:12px;background:rgba(18,22,34,.9);border:2px solid #c86bff;font-family:"Lilita One","Nunito",sans-serif;font-size:16px;color:#fff;white-space:nowrap;animation:spin1 .3s}.spell.mine{border-color:#ffd84a}.spell small{font-family:"Nunito",sans-serif;font-weight:800;font-size:11px;opacity:.85}.spell .ic{width:1.05em;height:1.05em;vertical-align:-.16em;margin-right:5px}.spell i{display:block;height:4px;border-radius:2px;background:#c86bff;align-self:stretch;transform-origin:0 50%}.spell.mine i{background:#ffd84a}@keyframes spin1{from{transform:scale(.5);opacity:0}60%{transform:scale(1.1)}}';
  document.head.appendChild(st); const box = document.createElement('div'); box.id = 'spells'; $('hud').appendChild(box);
  const TXT = { smoke: 'Fumée : portes cachées', tornado: 'Tornade : l’écran tourne', confuse: 'Commandes inversées', fire: 'Flèches de feu : −12 % de soldats', ward: 'Bouclier : sort bloqué' };
  const DUR = { smoke: 6, tornado: 4.2, confuse: 5, fire: 2, ward: 1.6 };
  const live = []; /* plusieurs sorts en même temps : un bandeau chacun, le plus récent au-dessus */
  const show = (k, who, mine) => {
    if (G.sim) return; const id = k + (mine ? 'm' : ''); let e = live.find(x => x.id === id);
    if (!e) { e = { id, el: document.createElement('div') }; live.push(e); box.appendChild(e.el); }
    e.total = DUR[k] || 2; e.until = G.time + e.total; e.el.className = 'spell' + (mine ? ' mine' : ''); e.el.innerHTML = `<span>${ic(ITEMS[k].ic)}${T(TXT[k])}</span><small>${who}</small><i></i>`;
  };
  const _hw = hitWith;
  hitWith = function (k, t, src) {
    const me = t === 'player', blocked = me ? (G.wardT > 0 || protectedNow()) : t.wardT > 0;
    if (me) show(blocked ? 'ward' : k, blocked ? T('Tu es protégé') : T('lancé par') + ' ' + (src && src.name || '?'), blocked);
    else if (src === 'player') show(blocked ? 'ward' : k, blocked ? t.name + ' ' + T('était protégé') : T('sur') + ' ' + t.name, true);
    return _hw(k, t, src);
  };
  const _sf = stepFrame;
  stepFrame = function (dt) {
    const r = _sf(dt);
    for (let i = live.length - 1; i >= 0; i--) { const e = live[i], left = e.until - G.time; if (left <= 0 || G.mode === 'end' || G.run !== 'mp') { e.el.remove(); live.splice(i, 1); } else e.el.lastElementChild.style.transform = 'scaleX(' + (left / e.total).toFixed(3) + ')'; }
    return r;
  };
})();

/* ---------- Pause en duel et battle royale hors ligne : Reprendre ou Abandonner ---------- */
(function () {
  const b = document.createElement('button'); b.id = 'bGiveUp'; b.className = 'btn r s'; b.innerHTML = ic('flag') + 'Abandonner'; $('bQuit').after(b);
  b.onclick = () => { SFX.click(); resumeGame(); if (G.run === 'mp') { MP.meCp = MP.ci; MP.finish(false); } else if (G.run === 'duel') Duel.finish(false); };
  const _pg = pauseGame;
  pauseGame = function (bg) { const r = _pg(bg); const live = (G.run === 'mp' || G.run === 'duel') && !G.camp; b.style.display = live ? '' : 'none'; $('bRestart').style.display = live ? 'none' : ''; $('bQuit').style.display = live ? 'none' : ''; return r; }; /* recommencer ou quitter effacerait la défaite : en duel et battle royale, sortir d'une partie, c'est abandonner */
})();
