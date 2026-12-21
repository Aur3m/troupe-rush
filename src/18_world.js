/* ================= Décors : thèmes riches, particules, lave, pistes des rivaux ================= */
const THEMES = [
  { name: 'Prairie', skyT: 0x5fb0e8, skyB: 0xd9effb, fog: 0xcfe6f3, ground: 0x62ac43, patch: [0x57a03b, 0x74be50, 0x86c95a], road: 0xc9a375, rut: 0xb38f62, edge: 0x8b7355, hemi: [0xffffff, 0x5d7a3a], sun: 0xfff2d8,
    props: [['oak', 30], ['birch', 12], ['bush', 22], ['rock', 10], ['flowers', 26]], far: 'hills', fx: 'pollen' },
  { name: 'Dunes', skyT: 0xeab060, skyB: 0xfde6bf, fog: 0xf5d9a9, ground: 0xe4bf7a, patch: [0xd6ab64, 0xeecd8c], road: 0xc49a62, rut: 0xaf8752, edge: 0xa57c4e, hemi: [0xfff4e0, 0xa0784a], sun: 0xffe1b0,
    props: [['palm', 22], ['sandrock', 28], ['cactus', 16], ['ruin', 12], ['dune', 20]], far: 'mesa', fx: 'dust' },
  { name: 'Neiges', skyT: 0x8fbbe0, skyB: 0xeef5fb, fog: 0xe4edf6, ground: 0xf1f5f9, patch: [0xe0e9f2, 0xd3e1ed], road: 0xa89c8c, rut: 0x8f8475, edge: 0x7d8a99, hemi: [0xffffff, 0x8aa0b8], sun: 0xf0f6ff,
    props: [['pine', 34], ['snowpine', 26], ['snowrock', 22], ['ice', 14]], far: 'peaks', fx: 'snow' },
  { name: 'Bourg', skyT: 0x6fb2e4, skyB: 0xdcefff, fog: 0xd4e7f4, ground: 0x72a44a, patch: [0xc9b36a, 0x8cbc5a, 0x689840], road: 0x9a8f82, rut: 0x857a6e, edge: 0x7a6a5a, hemi: [0xffffff, 0x6a7a4a], sun: 0xfff0d0,
    props: [['house', 20], ['house2', 14], ['hay', 16], ['fence', 18], ['oak', 20], ['well', 8]], far: 'hills', fx: 'pollen' },
  { name: 'Terres brûlées', skyT: 0x241012, skyB: 0x9a4024, fog: 0x5e2a1e, ground: 0x3a2b28, patch: [0x281c1a, 0x4a3430, 0x5a2a18], road: 0x4e3e3a, rut: 0x3a2e2b, edge: 0x2a201e, hemi: [0xffb08a, 0x3a1a14], sun: 0xff9a6a,
    props: [['darkrock', 32], ['deadtree', 18], ['spike', 20], ['lavarock', 26]], far: 'volcano', fx: 'embers', lava: true },
];
CONFIG.themes.length = 0; CONFIG.themes.push(...THEMES);
const IcoG = (r, x, y, z) => new THREE.IcosahedronGeometry(r, 0).translate(x || 0, y || 0, z || 0), DodG = (r, x, y, z) => new THREE.DodecahedronGeometry(r, 0).translate(x || 0, y || 0, z || 0);
const Cone = (r, h, s, x, y, z) => new THREE.ConeGeometry(r, h, s).translate(x || 0, y || 0, z || 0);
function propGeo(k) {
  const P = [];
  switch (k) {
    case 'oak': P.push({ g: Cyl(.18, .26, 1.3, 6, 0, .65, 0), c: 0x7a5230 }, { g: IcoG(.95, 0, 1.9, 0), c: 0x3f8f35 }, { g: IcoG(.7, .55, 1.6, .2), c: 0x4fa040 }, { g: IcoG(.6, -.5, 2.2, -.1), c: 0x3a8030 }); break;
    case 'birch': P.push({ g: Cyl(.1, .13, 2, 6, 0, 1, 0), c: 0xe8e4dc }, { g: Box(.11, .05, .02, 0, .7, -.1), c: 0x333333 }, { g: Box(.11, .05, .02, 0, 1.3, .1), c: 0x333333 }, { g: IcoG(.6, 0, 2.2, 0), c: 0x8cc84e }, { g: IcoG(.45, .2, 2.7, 0), c: 0x9ad65a }); break;
    case 'bush': P.push({ g: IcoG(.55, 0, .4, 0), c: 0x3f8f35 }, { g: IcoG(.4, .45, .3, .1), c: 0x4c9c3c }, { g: IcoG(.35, -.4, .28, -.1), c: 0x46943a }); break;
    case 'rock': P.push({ g: DodG(.7, 0, .35, 0), c: 0x8d8a84 }, { g: DodG(.35, .6, .2, .2), c: 0x9b978f }); break;
    case 'flowers': P.push({ g: new THREE.CylinderGeometry(.9, .9, .04, 9).translate(0, .02, 0), c: 0x5aa83e }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .25 + (i % 3) * .22; P.push({ g: Sph(.1, 5, 4, Math.cos(a) * r, .16, Math.sin(a) * r), c: [0xff5a5a, 0xffd23a, 0xffffff, 0xb070ff][i % 4] }); } break;
    case 'palm': for (let i = 0; i < 5; i++) P.push({ g: Cyl(.13, .16, .62, 6, i * .07, .31 + i * .58, 0), c: 0x9a7448 }); for (let i = 0; i < 6; i++) P.push({ g: Box(1.4, .05, .32, .7, 0, 0).rotateZ(-.35).rotateY(i * 1.05).translate(.35, 3.05, 0), c: 0x4f9a3a }); break;
    case 'sandrock': P.push({ g: DodG(.9, 0, .5, 0).scale(1, .8, 1), c: 0xd2a066 }, { g: DodG(.5, .8, .3, .3), c: 0xc08f58 }); break;
    case 'cactus': P.push({ g: Cyl(.28, .3, 2.2, 7, 0, 1.1, 0), c: 0x4a9a4a }, { g: Cyl(.16, .16, .8, 6, .5, 1.3, 0), c: 0x4a9a4a }, { g: Cyl(.16, .16, .6, 6, -.45, 1.0, 0), c: 0x4a9a4a }); break;
    case 'ruin': P.push({ g: Box(.6, 2.6, .6, -1.1, 1.3, 0), c: 0xd8c39a }, { g: Box(.6, 1.6, .6, 1.1, .8, 0), c: 0xcbb489 }, { g: Box(1.9, .4, .7, -.4, 2.7, 0), c: 0xd8c39a }, { g: Box(.8, .4, .8, 1.4, .2, .8), c: 0xc4ad82 }); break;
    case 'dune': P.push({ g: Sph(2.2, 10, 6, 0, -.6, 0).scale(1.6, .45, 1), c: 0xe2bb74 }); break;
    case 'pine': P.push({ g: Cyl(.12, .16, .6, 6, 0, .3, 0), c: 0x6a4a2a }, { g: Cone(.95, 1.5, 7, 0, 1.1, 0), c: 0x1f5e3a }, { g: Cone(.7, 1.2, 7, 0, 1.8, 0), c: 0x256b40 }, { g: Cone(.45, .9, 7, 0, 2.4, 0), c: 0x2a7546 }); break;
    case 'snowpine': P.push({ g: Cyl(.12, .16, .6, 6, 0, .3, 0), c: 0x6a4a2a }, { g: Cone(.95, 1.5, 7, 0, 1.1, 0), c: 0x2a5e44 }, { g: Cone(.75, .5, 7, 0, 1.6, 0), c: 0xffffff }, { g: Cone(.55, 1, 7, 0, 2.1, 0), c: 0x2a5e44 }, { g: Cone(.4, .45, 7, 0, 2.5, 0), c: 0xffffff }); break;
    case 'snowrock': P.push({ g: DodG(.8, 0, .4, 0), c: 0x9aa6b0 }, { g: DodG(.55, 0, .75, 0).scale(1, .45, 1), c: 0xffffff }); break;
    case 'ice': P.push({ g: new THREE.OctahedronGeometry(.5, 0).scale(.6, 2, .6).translate(0, .9, 0), c: 0x9fd8f5 }, { g: new THREE.OctahedronGeometry(.35, 0).scale(.6, 1.6, .6).translate(.45, .55, .2), c: 0xbfe6fa }); break;
    case 'house': P.push({ g: Box(2.2, 1.6, 2.2, 0, .8, 0), c: 0xefe2c4 }, { g: Box(2.26, .12, 2.26, 0, 1.0, 0), c: 0x6a4424 }, { g: Box(.12, 1.6, .12, -1.07, .8, -1.07), c: 0x6a4424 }, { g: Box(.12, 1.6, .12, 1.07, .8, -1.07), c: 0x6a4424 }, { g: Cone(1.9, 1.3, 4, 0, 2.25, 0).rotateY(Math.PI / 4), c: 0xa8432f }, { g: Box(.5, .7, .06, 0, .35, -1.11), c: 0x5a3a1c }, { g: Box(.4, .35, .06, .6, 1.05, -1.11), c: 0xffe08a }); break;
    case 'house2': P.push({ g: Box(2.4, 1.4, 1.8, 0, .7, 0), c: 0xc8bca8 }, { g: Cone(1.75, 1.1, 4, 0, 1.95, 0).rotateY(Math.PI / 4).scale(1.1, 1, .85), c: 0x5a4a3e }, { g: Box(.35, .8, .35, .7, 2.1, .3), c: 0x8a7a6a }, { g: Box(.5, .6, .06, -.5, .3, -.91), c: 0x5a3a1c }); break;
    case 'hay': P.push({ g: Cyl(.55, .55, 1, 10, 0, .55, 0).rotateZ(Math.PI / 2).translate(0, .55, 0), c: 0xe0c060 }, { g: Cyl(.56, .56, .1, 10, 0, 0, 0).rotateZ(Math.PI / 2).translate(.5, .55, 0), c: 0xc9a84a }); break;
    case 'fence': for (let i = -1; i <= 1; i++) P.push({ g: Box(.12, .8, .12, i * 1.2, .4, 0), c: 0x8a6a48 }); P.push({ g: Box(2.6, .1, .06, 0, .6, 0), c: 0x9a7a58 }, { g: Box(2.6, .1, .06, 0, .3, 0), c: 0x9a7a58 }); break;
    case 'well': P.push({ g: Cyl(.6, .6, .6, 10, 0, .3, 0), c: 0x9a948a }, { g: Box(.1, 1.2, .1, -.5, .9, 0), c: 0x6a4424 }, { g: Box(.1, 1.2, .1, .5, .9, 0), c: 0x6a4424 }, { g: Cone(.85, .5, 4, 0, 1.7, 0).rotateY(Math.PI / 4), c: 0xa8432f }); break;
    case 'darkrock': P.push({ g: DodG(.9, 0, .45, 0), c: 0x2a2224 }, { g: DodG(.45, .7, .25, .3), c: 0x352a2a }); break;
    case 'deadtree': P.push({ g: Cyl(.12, .2, 1.8, 5, 0, .9, 0), c: 0x3a2a22 }, { g: Cyl(.05, .08, .9, 4, .3, 1.6, 0).rotateZ(-.7), c: 0x3a2a22 }, { g: Cyl(.05, .08, .8, 4, -.3, 1.3, 0).rotateZ(.8), c: 0x3a2a22 }); break;
    case 'spike': P.push({ g: Cone(.35, 1.8, 5, 0, .9, 0), c: 0x1a1418 }, { g: Cone(.25, 1.2, 5, .45, .6, .2), c: 0x241c20 }, { g: Cone(.2, .9, 5, -.35, .45, -.2), c: 0x1a1418 }); break;
    case 'lavarock': P.push({ g: DodG(.8, 0, .4, 0), c: 0x3a2420 }, { g: Box(.5, .06, .06, 0, .55, -.6).rotateY(.4), c: 0xff6a1a }, { g: Box(.4, .06, .06, .2, .3, .6).rotateY(-.6), c: 0xff8a2a }); break;
    default: P.push({ g: DodG(.8, 0, .4, 0), c: 0x777777 });
  }
  /* décor : formes volontairement de travers (troncs penchés, toits affaissés, rochers taillés) */
  return art(P, { amp: k === 'flowers' ? .02 : k === 'fence' || k === 'hay' ? .04 : k === 'house' || k === 'house2' || k === 'ruin' || k === 'well' ? .07 : .1, f: 1.3, jit: .12, ao: [.72, 1.06], seed: k.length });
}
const artFar = P => art(P, { amp: .9, f: .14, jit: .1, ao: [.75, 1.05] });
function farGeo(k) {
  if (k === 'mesa') return artFar([{ g: Cyl(9, 12, 7, 7, 0, 3.5, 0), c: 0xc78a52 }, { g: Cyl(6, 9, 4, 7, 9, 2, 4), c: 0xb97c48 }]);
  if (k === 'peaks') return artFar([{ g: Cone(12, 18, 6, 0, 9, 0), c: 0x8a9db0 }, { g: Cone(5.2, 7.6, 6, 0, 14.2, 0), c: 0xffffff }, { g: Cone(8, 12, 6, 10, 6, 3), c: 0x9aaabb }]);
  if (k === 'volcano') return artFar([{ g: Cyl(3, 14, 16, 8, 0, 8, 0), c: 0x2a1c1c }, { g: Cyl(3.2, 3.2, .6, 8, 0, 16.1, 0), c: 0xff5a14 }, { g: Cone(7, 9, 6, 12, 4.5, 4), c: 0x352424 }]);
  return artFar([{ g: Sph(12, 10, 6, 0, -3, 0).scale(1.4, .7, 1), c: 0x5f9a48 }, { g: Sph(9, 10, 6, 13, -3, 4).scale(1.3, .6, 1), c: 0x6aa850 }]);
}
const own = m => { m.userData.own = true; return m; };
const ENVX = { ims: [], pd: [], far: null, fd: [], sky: null, pts: null, pv: null, lava: null, ld: [], rut: [], gate: null, torch: null, fx: null, theme: null };
function buildEnv(theme, keep) {
  if (ENVX.old) { scene.remove(ENVX.old); ENVX.old.traverse(o => { if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); }); ENVX.old = null; }
  if (keep && ENV.group) { // transition : les objets de l'ancienne région restent en place jusqu'à ce qu'on les dépasse
    const old = new THREE.Group(); for (const o of [ENV.props, ENVX.patch, ENVX.lava]) if (o) { ENV.group.remove(o); old.add(o); } scene.add(old); ENVX.old = old; ENVX.oldUntil = G.d + 120;
  }
  if (ENV.group) { scene.remove(ENV.group); ENV.group.traverse(o => { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); if (o.material && o.material.userData.own) o.material.dispose(); }); } // libère la mémoire du décor précédent
  const T = THEMES.find(t => t.name === theme.name) || THEMES[0]; ENVX.theme = T; ENVX.zone = undefined;
  const W = new THREE.Group(); scene.add(W); ENV.group = W;
  scene.background = new THREE.Color(T.skyB); scene.fog = new THREE.Fog(T.fog, 55, 150);
  hemiL.color.setHex(T.hemi[0]); hemiL.groundColor.setHex(T.hemi[1]); sun.color.setHex(T.sun);
  // ciel en dégradé
  const sg = new THREE.SphereGeometry(210, 18, 12), cols = [], ct = new THREE.Color(T.skyT), cb = new THREE.Color(T.skyB), tmp = new THREE.Color();
  for (let i = 0; i < sg.attributes.position.count; i++) { const y = sg.attributes.position.getY(i) / 210; tmp.copy(cb).lerp(ct, Math.max(0, Math.min(1, y * 1.6 + .05))); cols.push(tmp.r, tmp.g, tmp.b); }
  sg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); ENVX.skyGeo = sg;
  ENVX.sky = new THREE.Mesh(sg, own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }))); W.add(ENVX.sky);
  ENV.ground = new THREE.Mesh(bx(340, .1, 300), own(mat(T.ground).clone())); ENV.ground.position.y = -.08; W.add(ENV.ground);
  ENV.road = new THREE.Mesh(bx(HW * 2, .1, 300), own(mat(T.road).clone())); ENV.road.position.y = -.05; W.add(ENV.road);
  ENVX.rut = [-2.7, 2.7].map(x => { const r = new THREE.Mesh(bx(.8, .02, 300), own(mat(T.rut).clone())); r.position.set(x, .005, 0); W.add(r); return r; });
  ENVX.edgeMat = own(mat(T.edge).clone()); ENV.edges = [-1, 1].map(s => { const e = new THREE.Mesh(bx(.36, .3, 300), ENVX.edgeMat); e.position.set(s * (HW + .1), .12, 0); W.add(e); return e; });
  ENV.dash = new THREE.InstancedMesh(bx(.7, .03, .9), mat(0xd9cbb0), 30); W.add(ENV.dash);
  // taches de sol
  const pm = own(new THREE.MeshLambertMaterial({ color: 0xffffff })); ENVX.patch = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2), pm, 70); W.add(ENVX.patch); ENVX.patchD = [];
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1; ENVX.patchD.push({ x: s * (HW + 2 + Math.random() * 30), d: Math.random() * ENV.span, r: 1.5 + Math.random() * 4, ry: Math.random() * 6 }); tmp.setHex(T.patch[i % T.patch.length]); ENVX.patch.setColorAt(i, tmp); }
  // décor : plusieurs sortes d'objets, côté proche et côté lointain
  const sideL = G.run === 'duel' || G.run === 'mp', sideR = G.run === 'mp';
  ENVX.ims = []; ENVX.pd = []; const tot = T.props.reduce((s, p) => s + p[1], 0), N = 150;
  ENV.props = new THREE.Group(); W.add(ENV.props);
  for (const [k, w] of T.props) {
    const n = Math.max(4, Math.round(N * w / tot)), im = new THREE.InstancedMesh(propGeo(k), vcMat, n); im.frustumCulled = false;
    for (let i = 0; i < n; i++) { const v = .82 + Math.random() * .3; tmp.setRGB(v, v, v); im.setColorAt(i, tmp); }
    ENV.props.add(im); const arr = [];
    for (let i = 0; i < n; i++) {
      const s = Math.random() < .5 ? 1 : -1, inner = (s < 0 ? sideL : sideR) ? 14.8 : HW + 2.3, far = Math.random() < .45;
      const x = s * (inner + (far ? 6 + Math.random() * 26 : Math.random() * 6)), sc = (k === 'flowers' || k === 'bush' ? .8 : .85) + Math.random() * .6;
      arr.push({ x, d: Math.random() * ENV.span, sc, r: Math.random() * 6.28 });
    }
    ENVX.ims.push(im); ENVX.pd.push(arr);
  }
  // lointain : collines, plateaux, sommets ou volcans
  ENVX.far = new THREE.InstancedMesh(farGeo(T.far), vcMat, 14); ENVX.far.frustumCulled = false; W.add(ENVX.far); ENVX.fd = [];
  for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; ENVX.fd.push({ x: s * (55 + Math.random() * 60), o: 40 + i * 22 + Math.random() * 10, sc: .8 + Math.random() * .7, r: Math.random() * 6 }); tmp.setRGB(1, 1, 1); ENVX.far.setColorAt(i, tmp); }
  // champs de lave
  ENVX.lava = null; ENVX.ld = [];
  if (T.lava) {
    ENVX.lavaMat = own(new THREE.MeshBasicMaterial({ color: 0xff5a14 })); ENVX.lava = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2), ENVX.lavaMat, 26); W.add(ENVX.lava);
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; ENVX.ld.push({ x: s * ((s < 0 ? sideL : sideR) ? 16 : HW + 3) * 1 + s * Math.random() * 22, d: Math.random() * ENV.span, r: 1.2 + Math.random() * 3.2, sx: .6 + Math.random() * .9, ry: Math.random() * 6 }); }
  }
  // particules : pollen, sable, neige, braises
  const NP = 170, pos = new Float32Array(NP * 3); ENVX.pv = [];
  for (let i = 0; i < NP; i++) { pos[i * 3] = (Math.random() - .5) * 46; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = -Math.random() * 80; ENVX.pv.push(Math.random()); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const PC = { pollen: [0xfff6c0, .16, .7], dust: [0xf0d8a8, .14, .55], snow: [0xffffff, .2, .95], embers: [0xff8a2a, .17, .95] }[T.fx];
  ENVX.pts = new THREE.Points(pg, own(new THREE.PointsMaterial({ color: PC[0], size: PC[1], transparent: true, opacity: PC[2], depthWrite: false }))); ENVX.pts.frustumCulled = false; W.add(ENVX.pts); ENVX.fx = T.fx;
  // pistes des rivaux : bordures, portes fantômes, torches
  ENVX.side = []; if (sideL) ENVX.side.push(-10.5); if (sideR) ENVX.side.push(10.5);
  ENVX.post = null; ENVX.torch = null;
  if (ENVX.side.length) {
    for (const x of ENVX.side) for (const s of [-1, 1]) { const e = new THREE.Mesh(bx(.3, .26, 300), ENVX.edgeMat); e.position.set(x + s * 3.6, .1, 0); e.userData.side = 1; W.add(e); ENV.edges.push(e); }
    ENVX.post = new THREE.InstancedMesh(merge([{ g: Box(.45, 3.2, .45, 0, 1.6, 0), c: 0xe0a01e }]), vcMat, 80); ENVX.bar = new THREE.InstancedMesh(merge([{ g: Box(7.2, .5, .45, 0, 3.3, 0), c: 0xf2b233 }]), vcMat, 40);
    ENVX.pane = new THREE.InstancedMesh(new THREE.BoxGeometry(6.4, 2.9, .05).translate(0, 1.5, 0), own(new THREE.MeshBasicMaterial({ color: 0x6fb4ff, transparent: true, opacity: .28, depthWrite: false })), 40);
    ENVX.torch = new THREE.InstancedMesh(merge([{ g: Cyl(.07, .09, 1.6, 5, 0, .8, 0), c: 0x5a3a1c }, { g: Cone(.18, .45, 6, 0, 1.85, 0), c: 0xffa030 }, { g: Cone(.1, .3, 6, 0, 1.95, 0), c: 0xfff0a0 }]), vcMat, 40);
    for (const im of [ENVX.post, ENVX.bar, ENVX.pane, ENVX.torch]) { im.frustumCulled = false; if (im.instanceColor === null && im.material === vcMat) { for (let i = 0; i < im.count; i++) im.setColorAt(i, tmp.setRGB(1, 1, 1)); } W.add(im); }
  }
  if (keep) { const ahead = p => { p.d = G.d + 70 + Math.random() * Math.max(20, ENV.span - 100); }; ENVX.pd.forEach(a => a.forEach(ahead)); ENVX.patchD.forEach(ahead); ENVX.ld.forEach(ahead); }
  ENV.lastD = -1e9;
  try { renderer.compile(scene, camera); } catch (e) { } // prépare les matériaux tout de suite, pas au moment où ils apparaissent
}
/* Course infinie : les couleurs glissent vers la région suivante sur les 140 derniers mètres */
const _cA = new THREE.Color(), _cB = new THREE.Color();
function envBlend(T, Tn, f) {
  const L = (obj, a, b) => obj.copy(_cA.setHex(a)).lerp(_cB.setHex(b), f);
  L(scene.background, T.skyB, Tn.skyB); if (scene.fog) L(scene.fog.color, T.fog, Tn.fog);
  L(hemiL.color, T.hemi[0], Tn.hemi[0]); L(hemiL.groundColor, T.hemi[1], Tn.hemi[1]); L(sun.color, T.sun, Tn.sun);
  L(ENV.ground.material.color, T.ground, Tn.ground); L(ENV.road.material.color, T.road, Tn.road); for (const r of ENVX.rut) L(r.material.color, T.rut, Tn.rut); if (ENVX.edgeMat) L(ENVX.edgeMat.color, T.edge, Tn.edge);
  if (ENVX.skyGeo && every('skyBlend', 120)) {
    const g = ENVX.skyGeo, c = g.attributes.color, cb = new THREE.Color(T.skyB).lerp(new THREE.Color(Tn.skyB), f), ct = new THREE.Color(T.skyT).lerp(new THREE.Color(Tn.skyT), f), tmp = new THREE.Color();
    for (let i = 0; i < c.count; i++) { const y = g.attributes.position.getY(i) / 210; tmp.copy(cb).lerp(ct, Math.max(0, Math.min(1, y * 1.6 + .05))); c.setXYZ(i, tmp.r, tmp.g, tmp.b); }
    c.needsUpdate = true;
  }
}
function updateEnv() {
  const z = -(G.d + 60), T = ENVX.theme;
  ENV.ground.position.z = z; ENV.road.position.z = z; for (const e of ENV.edges) e.position.z = z; for (const r of ENVX.rut) r.position.z = z;
  const hw = G.half || HW; ENV.road.scale.x = hw / HW; ENV.edges[0].position.x = -(hw + .1); ENV.edges[1].position.x = hw + .1;
  ENVX.sky.position.set(camera.position.x, 0, camera.position.z);
  const base = Math.floor(G.d / 7) * 7 - 21;
  for (let i = 0; i < 30; i++) { D.position.set(0, .01, -(base + i * 7)); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); D.updateMatrix(); ENV.dash.setMatrixAt(i, D.matrix); }
  ENV.dash.instanceMatrix.needsUpdate = true;
  updateFx();
  if (ENVX.post) ghostGates();
  if (!G.sim && every('armyHud', 300)) armyHud();
  if (G.run === 'endless' && !G.sim) {
    const i = Math.floor(G.d / 600), T = THEMES[i % THEMES.length], seg = G.d - i * 600;
    if (ENVX.theme !== T) buildEnv(T, G.d > 5); // changement de région progressif : pas de flash, l'ancien décor reste derrière
    else if (seg > 460) envBlend(T, THEMES[(i + 1) % THEMES.length], sm((seg - 460) / 140));
  }
  if (ENVX.old && G.d > ENVX.oldUntil) { scene.remove(ENVX.old); ENVX.old.traverse(o => { if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); }); ENVX.old = null; } // course infinie : toujours le même ordre de régions, en boucle
  if (Math.abs(G.d - ENV.lastD) < 1) return; ENV.lastD = G.d;
  const wrap = p => { while (p.d < G.d - 30) p.d += ENV.span; while (p.d > G.d - 30 + ENV.span) p.d -= ENV.span; };
  const spans = G.rivals.filter(r => !r.dead).map(r => [r.d0 - 6, r.d0 + r.len + 14]), clear = p => p.x > 0 && p.x < 17 && spans.some(s => p.d > s[0] && p.d < s[1]) ? 9 : 0; // le décor laisse la place aux pistes des rivaux
  ENVX.ims.forEach((im, j) => { ENVX.pd[j].forEach((p, i) => { wrap(p); D.position.set(p.x + Math.sign(p.x) * (hw - HW) + clear(p), 0, -p.d); D.rotation.set(0, p.r, 0); D.scale.set(p.sc, p.sc, p.sc); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.instanceMatrix.needsUpdate = true; });
  ENVX.patchD.forEach((p, i) => { wrap(p); D.position.set(p.x + Math.sign(p.x) * (hw - HW), -.025, -p.d); D.rotation.set(0, p.ry, 0); D.scale.set(p.r, 1, p.r * .7); D.updateMatrix(); ENVX.patch.setMatrixAt(i, D.matrix); }); ENVX.patch.instanceMatrix.needsUpdate = true;
  ENVX.fd.forEach((p, i) => { D.position.set(p.x, -1, -(G.d + p.o + (Math.floor((G.d) / 300) * 0))); D.rotation.set(0, p.r, 0); D.scale.setScalar(p.sc); D.updateMatrix(); ENVX.far.setMatrixAt(i, D.matrix); }); ENVX.far.instanceMatrix.needsUpdate = true;
  if (ENVX.lava) { ENVX.ld.forEach((p, i) => { wrap(p); D.position.set(p.x + clear(p) * 1.5, -.01, -p.d); D.rotation.set(0, p.ry, 0); D.scale.set(p.r * p.sx, 1, p.r); D.updateMatrix(); ENVX.lava.setMatrixAt(i, D.matrix); }); ENVX.lava.instanceMatrix.needsUpdate = true; }
}
function updateFx() { // particules autour de la caméra, et lave qui pulse
  const p = ENVX.pts; if (!p) return; const a = p.geometry.attributes.position.array, n = a.length / 3, t = G.time, cz = -(G.d + 30), dt = Math.min(.05, G.dtAvg || .016);
  for (let i = 0; i < n; i++) {
    const k = i * 3, v = ENVX.pv[i];
    if (ENVX.fx === 'snow') { a[k + 1] -= dt * (1.2 + v); a[k] += Math.sin(t + v * 9) * dt * .6; }
    else if (ENVX.fx === 'embers') { a[k + 1] += dt * (1 + v * 1.6); a[k] += Math.sin(t * 2 + v * 9) * dt * .5; }
    else if (ENVX.fx === 'dust') { a[k] += dt * (3 + v * 3); a[k + 1] = .2 + v * 2.2 + Math.sin(t * 3 + v * 9) * .15; }
    else { a[k] += Math.sin(t * .7 + v * 9) * dt * .5; a[k + 1] += Math.cos(t * .5 + v * 7) * dt * .25; }
    if (a[k + 1] < 0) a[k + 1] = 14; if (a[k + 1] > 14) a[k + 1] = 0; if (a[k] > 23) a[k] = -23; if (a[k] < -23) a[k] = 23;
    const rel = a[k + 2] - cz; if (rel > 40) a[k + 2] -= 80; if (rel < -40) a[k + 2] += 80;
  }
  p.geometry.attributes.position.needsUpdate = true;
  if (ENVX.lavaMat) ENVX.lavaMat.color.setRGB(1, .3 + .12 * Math.sin(t * 2.2), .06 + .05 * Math.sin(t * 3.1));
}
function ghostGates() { // pistes des rivaux : leurs portes et des torches, pour qu'elles ne soient pas vides
  let pi = 0, bi = 0, ti = 0;
  for (const g of G.gates) { if (g.d < G.d - 6 || g.d > G.d + 85) continue; for (const x of ENVX.side) { if (bi >= 40) break; for (const s of [-1, 1]) setInst(ENVX.post, pi++, x + s * 3.3, 0, -g.d, 0, 1); setInst(ENVX.bar, bi, x, 0, -g.d, 0, 1); setInst(ENVX.pane, bi++, x, 0, -g.d, 0, 1); } }
  const t0 = Math.floor(G.d / 14) * 14 - 14;
  for (let k = 0; k < 9; k++) for (const x of ENVX.side) for (const s of [-1, 1]) { if (ti >= 40) break; const fl = 1 + Math.sin(G.time * 12 + k * 3 + s) * .08; setInst(ENVX.torch, ti++, x + s * 3.9, 0, -(t0 + k * 14), 0, 1, fl); }
  ENVX.post.count = pi; ENVX.bar.count = bi; ENVX.pane.count = bi; ENVX.torch.count = ti;
  for (const im of [ENVX.post, ENVX.bar, ENVX.pane, ENVX.torch]) im.instanceMatrix.needsUpdate = true;
}
/* Ton armée, visible dans tous les modes dès qu'elle mélange plusieurs classes */
function armyHud() {
  if (!G.army || G.mode !== 'run' || ['duel', 'mp', 'army', 'master'].includes(G.run)) return;
  const mixed = CLS.filter(k => G.army[k] > 0).length > 1; $('army').classList.toggle('hide', !mixed);
  if (mixed) $('army').innerHTML = gauge(G.army);
}
function brief(stat, lines) { // présentation d'un mode : une ligne de chiffres, puis 2 ou 3 phrases courtes
  const d = document.createElement('div'); d.className = 'brief';
  d.innerHTML = (stat ? `<div class="bstat">${stat}</div>` : '') + lines.map(([icn, t]) => `<p>${ic(icn)}<span>${t}</span></p>`).join(''); return d;
}
