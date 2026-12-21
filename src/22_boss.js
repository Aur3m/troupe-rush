/* ================= Boss : modèles articulés et animations (marche, élan, frappe) ================= */
// Repère local : +z regarde la troupe, y vers le haut. Chaque boss a un « rig » de pivots animés.
const pivB = (p, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); p.add(o); return o; };
const mB = (p, geom, m, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(geom, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); p.add(o); return o; };
function barB(p, a, b, th, m) { // barre entre deux points (pattes, cordes)
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(), o = new THREE.Mesh(new THREE.BoxGeometry(th, L, th), m);
  o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); p.add(o); return o;
}
// Pique orientée vers l'extérieur dans le plan horizontal (angle ang), pointe légèrement relevée
function spikeB(r, len, ang, y, rad, up) { const g = AHorn(r, len, 0, 4); g.rotateZ(-Math.PI / 2 + (up || 0)); g.rotateY(-ang); return g.translate(Math.cos(ang) * rad, y, Math.sin(ang) * rad); }
// Membrane d'aile : éventail de triangles visibles des deux côtés
function fanB(c, pts) { const v = []; for (let i = 0; i < pts.length - 1; i++) { v.push(...c, ...pts[i], ...pts[i + 1], ...c, ...pts[i + 1], ...pts[i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g; }
function makeBoss(it) {
  const g = grp(0, it.d), type = it.type, main = new THREE.MeshLambertMaterial({ vertexColors: true });
  const eye = new THREE.MeshBasicMaterial({ color: 0xffe030 }), hot = new THREE.MeshBasicMaterial({ color: 0xff6a1a });
  const BN = 0xf0e6c8, IR = 0x6d7580, IRD = 0x444b55, WD = 0x8a5a30, WDD = 0x5e3c1e, LEA = 0x3b2a1e, ROPE = 0xc9b07a;
  let pi = 0; const P = (par, parts, o) => { const m = new THREE.Mesh(geo('boss_' + type + '_' + (pi++), () => art(parts, o)), main); par.add(m); return m; };
  const R = { type }; let name = 'BOSS', weakY = 2.5, weakZ = 1.2;
  if (type === 'brute') {
    name = "L'OGRE"; const sk = 0x7da645, skD = 0x5d8232, skL = 0xa3c264, cloth = 0x7a5232, clothD = 0x5a3a22;
    R.legs = [-1, 1].map(s => {
      const h = pivB(g, s * .68, 1.62, 0), toes = [-1, 0, 1].map(k => ({ g: AT(ABlob(.17, 0), k * .3, -1.4, .8, 0, 0, 0, 1, .8, 1.25), c: skL }));
      P(h, [{ g: AT(ALimb(.52, .4, 1.05, 7), 0, .12, 0), c: sk }, { g: AT(ABox(.98, .44, 1.3, .14, .78, .8), 0, -1.27, .14), c: skD },
        { g: AT(new THREE.CylinderGeometry(.47, .5, .24, 7), 0, -.78, 0), c: LEA }, { g: AT(ABlob(.2, 0), 0, -.72, .42, 0, 0, 0, 1, 1, .6), c: IR }, ...toes], { seed: s * 3, amp: .05 });
      return h;
    });
    R.body = pivB(g, 0, 0, 0);
    const teeth = [-2, -1, 0, 1, 2].map(k => ({ g: AT(AHorn(.075, .3, 0, 4), k * .3, 3.78 - Math.abs(k) * .05, 1.0 - Math.abs(k) * .09, Math.PI), c: BN, amp: .01 }));
    P(R.body, [
      { g: AT(ABlob(1.42, 2), 0, 2.5, .18, 0, 0, 0, 1.05, .95, .92), c: sk }, { g: AT(ABlob(.95, 1), 0, 2.32, .78, 0, 0, 0, 1, .92, .62), c: skL },
      { g: AT(ABlob(1.2, 2), 0, 3.45, -.05, 0, 0, 0, 1.34, .82, .97), c: sk }, { g: AT(ABlob(.7), -1.42, 3.82, 0), c: sk }, { g: AT(ABlob(.7), 1.42, 3.82, 0), c: sk },
      { g: AT(ABlob(.72), 0, 3.95, -.55, 0, 0, 0, 1.5, .7, .85), c: skD }, { g: AT(ABlob(.16, 0), .25, 2.2, 1.42), c: skD },
      { g: AT(new THREE.CylinderGeometry(1.4, 1.47, .36, 11), 0, 1.92, .16, 0, 0, 0, 1, 1, .9), c: LEA },
      { g: AT(ABlob(.27), 0, 1.92, 1.46, 0, 0, 0, 1, 1.05, .7), c: BN }, { g: Box(.09, .09, .06, -.1, 1.97, 1.64), c: 0x2a2420, amp: 0 }, { g: Box(.09, .09, .06, .1, 1.97, 1.64), c: 0x2a2420, amp: 0 },
      { g: AT(ABox(1.25, 1.05, .14, .05, .72), 0, 1.28, 1.12, -.08), c: cloth }, { g: AT(ABox(.4, .34, .05, .02), .25, 1.2, 1.2, -.08, 0, .2), c: clothD },
      { g: AT(ABox(1.3, .95, .14, .05, .75), 0, 1.3, -.98, .08), c: clothD }, { g: ASeg([-1.25, 3.95, .45], [1.1, 2.2, 1.15], .1, .1, 4), c: LEA }, ...teeth], { amp: .06, f: 1.5 });
    R.head = pivB(R.body, 0, 4.0, .42);
    const hd = [{ g: AT(ABlob(.64, 1), 0, .2, 0, 0, 0, 0, 1.06, .92, 1), c: sk }, { g: AT(ABox(1.22, .24, .42, .08), 0, .42, .42, .18), c: skD }, { g: AT(ABlob(.21, 0), 0, .12, .62, 0, 0, 0, 1.1, .9, 1), c: skD },
      { g: AT(AHorn(.2, .58, .55, 5), 0, .7, -.22, -.6), c: LEA }];
    for (const s of [-1, 1]) hd.push({ g: AT(AHorn(.2, .62, .2, 4), s * .56, .22, -.05, 0, 0, -s * 1.35, 1, 1, .45), c: skD }, { g: AT(AHorn(.11, .46, .25, 5), s * .32, .66, .02, 0, 0, -s * .35), c: BN, amp: .01 });
    P(R.head, hd, { amp: .04, ao: [.82, 1.05] });
    for (const s of [-1, 1]) mB(R.head, new THREE.BoxGeometry(.2, .1, .05), eye, s * .27, .29, .6, 0, 0, s * .3);
    R.jaw = pivB(R.head, 0, -.18, .1);
    P(R.jaw, [{ g: AT(ABox(1.1, .44, 1.0, .12, .9, .95), 0, -.18, .08), c: skD }, { g: AT(ABox(.82, .13, .2, .04), 0, .03, .56), c: skL },
      ...[-1, 1].map(s => ({ g: AT(AHorn(.1, .52, -.22, 5), s * .37, .0, .52), c: BN, amp: .01 }))], { amp: .03, ao: [.85, 1.05] });
    R.arms = [-1, 1].map(s => {
      const a = pivB(R.body, s * 1.64, 3.74, 0), kn = [-1, 0, 1].map(k => ({ g: AT(ABlob(.17, 0), k * .27, -2.62, .38), c: skL }));
      const pr = [{ g: ALimb(.48, .4, 1.2, 7), c: sk }, { g: AT(ALimb(.42, .58, 1.15, 7), 0, -1.08, 0), c: sk }, { g: AT(ABlob(.58), 0, -2.42, 0, 0, 0, 0, 1, .95, 1.05), c: skD }, ...kn,
        { g: AT(new THREE.CylinderGeometry(.58, .54, .44, 8), 0, -1.78, 0), c: LEA }, ...[0, 1, 2, 3].map(k => ({ g: spikeB(.09, .26, k * Math.PI / 2 + .6, -1.78, .5), c: IR, amp: .01 }))];
      if (s < 0) pr.push({ g: AT(ABlob(.76), 0, .22, 0, 0, 0, 0, 1.12, .62, 1.12), c: IRD }, { g: AT(AHorn(.14, .55, .2, 5), -.3, .5, .1, 0, 0, .5), c: BN, amp: .01 }, { g: AT(AHorn(.12, .45, .2, 5), .15, .6, -.25, -.3), c: BN, amp: .01 });
      P(a, pr, { seed: s * 7 + 20, amp: .05 }); return a;
    });
    const club = pivB(R.arms[1], 0, -2.42, 0); club.rotation.x = Math.PI / 2 - .3;
    P(club, [{ g: AT(ALimb(.42, .17, 3.1, 7, 1.02), 0, 2.6, 0), c: WD }, { g: AT(ABlob(.3, 0), .22, 2.1, .2), c: WDD }, { g: AT(ABlob(.22, 0), -.25, 1.5, -.12), c: WDD },
      { g: AT(new THREE.CylinderGeometry(.44, .42, .22, 8), 0, 2.3, 0), c: IRD }, { g: AT(new THREE.CylinderGeometry(.37, .35, .18, 8), 0, 1.55, 0), c: IRD },
      ...[0, 1, 2, 3, 4, 5].map(k => ({ g: spikeB(.1, .36, k * 1.05 + .3, 1.75 + (k % 3) * .32, .34, .25), c: IR, amp: .01 }))], { amp: .05, ao: [.8, 1.08] });
    R.anim = (t, dt, s) => {
      const w = s.moving ? t * 4 : 0; R.legs.forEach((l, i) => l.rotation.x = Math.sin(w + i * Math.PI) * .4); R.body.position.y = Math.abs(Math.sin(w)) * .12; R.body.rotation.z = Math.sin(w) * .035;
      R.arms[0].rotation.x = -Math.sin(w) * .35 - .1; R.arms[0].rotation.z = -.12; R.arms[1].rotation.z = .12; R.head.rotation.y = Math.sin(t * 1.3) * .2; R.jaw.rotation.x = .15 + Math.max(s.wind, s.strike) * .35 + Math.sin(t * 3) * .05;
      let a = -.15 + Math.sin(w + Math.PI) * .3; if (s.contact) a = -.2 + Math.sin(t * 8) * .9; a = lerp(a, 2.7, sm(s.wind)); if (s.strike > 0) a = lerp(-.9, 2.7, sm(s.strike * 1.8 - .8)); R.arms[1].rotation.x = a;
    };
    weakY = 2.5; weakZ = 1.45;
  } else if (type === 'tank') {
    name = 'LE BÉLIER'; const hide = 0x9a4a32, hideD = 0x7a3626, hideL = 0xb86a48;
    const planks = []; for (let k = 0; k < 6; k++) planks.push({ g: AT(ABox(.44, .2, 4.3 + (k % 3) * .22, .04), -1.2 + k * .48, 1.22 + (k % 2) * .03, (k % 2) * .1 - .05, 0, (k % 3 - 1) * .012), c: k % 2 ? WD : 0x9a6a3a });
    const frame = [{ g: AT(ABox(.3, .34, 4.7, .06), -1.38, 1.0, 0), c: WDD }, { g: AT(ABox(.3, .34, 4.7, .06), 1.38, 1.0, 0), c: WDD }, { g: AT(ABox(3.3, .3, .3, .06), 0, .98, 1.75), c: WDD }, { g: AT(ABox(3.3, .3, .3, .06), 0, .98, -1.75), c: WDD }];
    const posts = []; for (const sx of [-1, 1]) for (const sz of [-1.9, 1.9]) posts.push({ g: ASeg([sx * 1.32, 1.2, sz], [sx * 1.1, 3.85, sz * .96], .17, .13, 6), c: WD }, { g: ASeg([sx * 1.3, 1.3, sz], [sx * .2, 3.7, sz], .09, .08, 5), c: WDD });
    for (const sx of [-1, 1]) posts.push({ g: ASeg([sx * 1.12, 3.8, -2.2], [sx * 1.12, 3.8, 2.2], .13, .13, 5), c: WDD });
    posts.push({ g: ASeg([0, 4.55, -2.45], [0, 4.5, 2.5], .17, .15, 6), c: WDD });
    const roof = []; for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
      const u = .32 + r * .58, x = sx * u * .82, y = 4.5 - u * .58, z = -1.92 + k * .96 + (r % 2) * .25, hh = A_hash(k, r, sx);
      roof.push({ g: AT(ABox(.72, .07, 1.0 + hh * .12, .03), x, y + .04 * (r % 2), z, 0, 0, sx * -.62 + (hh - .5) * .08), c: hh < .25 ? hideD : hh > .8 ? hideL : hide });
    }
    const shields = []; for (const sx of [-1, 1]) for (const z of [-1.0, .25]) shields.push({ g: AT(new THREE.CylinderGeometry(.5, .5, .1, 9), sx * 1.5, 2.25, z, 0, 0, Math.PI / 2), c: sx * z > 0 ? 0xb03a2e : 0x3a5a8a }, { g: AT(ABlob(.14, 0), sx * 1.58, 2.25, z), c: IR }, { g: AT(new THREE.TorusGeometry(.48, .05, 4, 9), sx * 1.56, 2.25, z, 0, Math.PI / 2), c: IRD });
    P(g, [...planks, ...frame, ...posts, ...roof, ...shields], { amp: .035, f: 2.2 });
    R.wheels = []; for (const sx of [-1, 1]) for (const sz of [-1.4, 1.4]) {
      const w = pivB(g, sx * 1.68, .82, sz), sp = []; for (let k = 0; k < 3; k++) sp.push({ g: AT(ABox(.16, 1.42, .16, .03), 0, 0, 0, k * Math.PI / 3), c: WDD });
      P(w, [{ g: AT(new THREE.CylinderGeometry(.8, .8, .3, 11), 0, 0, 0, 0, 0, Math.PI / 2), c: WD }, { g: AT(new THREE.TorusGeometry(.8, .09, 5, 11), 0, 0, 0, 0, Math.PI / 2), c: IRD },
        { g: AT(new THREE.CylinderGeometry(.2, .24, .5, 7), 0, 0, 0, 0, 0, Math.PI / 2), c: IR }, ...sp.map(q => ({ g: q.g.translate(sx * .12, 0, 0), c: q.c }))], { amp: .03, seed: sx + sz, ao: [.8, 1.05] });
      R.wheels.push(w);
    }
    R.ram = pivB(g, 0, 3.75, 0);
    const horns = [-1, 1].map(s => ({ g: AT(new THREE.TorusGeometry(.4, .14, 5, 9, Math.PI * 1.45), s * .52, -1.28, 2.75, 0, s * Math.PI / 2 - Math.PI / 2, 0), c: BN }));
    P(R.ram, [{ g: ASeg([0, 0, -1.3], [0, -1.35, -1.25], .05, .05, 4), c: ROPE, amp: .01 }, { g: ASeg([0, 0, 1.3], [0, -1.35, 1.25], .05, .05, 4), c: ROPE, amp: .01 },
      { g: AT(ALimb(.36, .32, 5.0, 8, 1.03), 0, -1.45, 2.4, Math.PI / 2), c: WD }, { g: AT(new THREE.CylinderGeometry(.4, .4, .2, 8), 0, -1.45, -1.25, Math.PI / 2), c: IRD }, { g: AT(new THREE.CylinderGeometry(.4, .4, .2, 8), 0, -1.45, 1.25, Math.PI / 2), c: IRD },
      { g: AT(ABox(.95, .9, 1.05, .2, .78, 1), 0, -1.42, 2.75), c: IR }, { g: AT(ABox(.6, .5, .5, .12, .8), 0, -1.62, 3.3), c: IRD }, { g: AT(ABox(.5, .12, .3, .04), 0, -1.12, 3.2, .3), c: IRD }, ...horns], { amp: .04, ao: [.8, 1.06] });
    for (const s of [-1, 1]) mB(R.ram, new THREE.BoxGeometry(.18, .1, .05), eye, s * .25, -1.28, 3.29, 0, 0, s * .35);
    R.roll = 0;
    R.anim = (t, dt, s) => {
      if (s.moving) R.roll += dt * 2.4; R.wheels.forEach(w => w.rotation.x = R.roll);
      let a = Math.sin(t * 1.6) * .05; if (s.contact) a = Math.sin(t * 6) * .4; a = lerp(a, -.5, sm(s.wind)); if (s.strike > 0) a = lerp(.45, -.5, sm(s.strike * 1.8 - .8)); R.ram.rotation.x = a;
      g.rotation.z = s.moving ? Math.sin(R.roll * 2) * .015 : 0;
    };
    weakY = 1.9; weakZ = 2.5;
  } else if (type === 'helico') {
    name = 'LE DRAGON'; const sc = 0xc23a2a, scD = 0x8e2620, belly = 0xf0d49a, wingC = 0xa02a22, wingL = 0xd0563a, boneD = 0x4a2420;
    const plates = [-2, -1, 0, 1, 2].map(k => ({ g: AT(ABox(.95 - Math.abs(k) * .12, .16, .52, .05), 0, -.78 + Math.abs(k) * .07, k * .5 + .1, k * -.12), c: belly }));
    const spikes = [0, 1, 2, 3, 4].map(k => ({ g: AT(AHorn(.17, .5 + (k % 2) * .16, -.3, 4), 0, .82 - Math.abs(k - 2) * .1, -1.2 + k * .58, -.25, 0, 0, .5, 1, 1), c: BN, amp: .01 }));
    const legs = []; for (const s of [-1, 1]) for (const z of [-.75, .8]) legs.push({ g: AT(ABlob(.4, 0), s * .72, -.5, z, 0, 0, 0, .8, 1, 1.15), c: scD }, { g: AT(ALimb(.2, .13, .6, 5), s * .78, -.7, z + .1, .7), c: scD },
      ...[-1, 0, 1].map(k => ({ g: AT(AHorn(.05, .22, 0, 4), s * .78 + k * .1, -1.16, z + .52, 2.2), c: BN, amp: 0 })));
    P(g, [{ g: AT(ABlob(1.1, 2), 0, 0, 0, 0, 0, 0, 1, .86, 1.72), c: sc }, { g: AT(ABlob(.7, 1), 0, .3, .9, 0, 0, 0, 1.1, .9, 1.2), c: sc }, ...plates, ...spikes, ...legs], { amp: .06, f: 1.6 });
    R.neck = []; let p = g, z = 1.4; for (let i = 0; i < 3; i++) {
      const n = pivB(p, 0, i ? .25 : .35, i ? .55 : z);
      P(n, [{ g: AT(ALimb(.44 - i * .05, .36 - i * .05, .78, 7), 0, -.22, -.15, -(Math.PI / 2 - .5)), c: sc }, { g: AT(ABox(.4 - i * .04, .12, .5, .04), 0, -.22, .2, .5), c: belly }, { g: AT(AHorn(.11, .34, -.3, 4), 0, .42, .1, -.2), c: BN, amp: .01 }], { amp: .03, seed: i, ao: [.8, 1.05] });
      R.neck.push(n); p = n;
    }
    R.head = pivB(p, 0, .35, .5);
    const hp = [{ g: AT(ABox(.95, .66, 1.0, .16, .9, .9), 0, 0, .2), c: sc }, { g: AT(ABox(.7, .38, .9, .1, .85, .7), 0, .06, 1.0), c: sc }, { g: AT(ABox(.98, .14, .5, .05), 0, .34, .35, .2), c: scD }];
    for (const s of [-1, 1]) hp.push({ g: AT(AHorn(.13, .85, .45, 5), s * .32, .28, -.2, -1.15, 0, -s * .25), c: BN, amp: .01 }, { g: AT(AHorn(.08, .4, .3, 4), s * .44, .1, -.25, -1.3, 0, -s * .8), c: BN, amp: .01 },
      { g: AT(ABlob(.09, 0), s * .2, .25, 1.38), c: scD }, { g: AT(AHorn(.2, .5, .1, 3), s * .5, -.02, .1, -1.4, 0, -s * 1.2, 1, 1, .3), c: scD });
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) hp.push({ g: AT(AHorn(.045, .17, 0, 4), s * .26, -.13, .7 + k * .2, Math.PI), c: BN, amp: 0 });
    P(R.head, hp, { amp: .03, ao: [.82, 1.05] });
    for (const s of [-1, 1]) mB(R.head, new THREE.BoxGeometry(.05, .12, .2), eye, s * .46, .14, .5, 0, 0, s * .2);
    R.jaw = pivB(R.head, 0, -.25, .4);
    const jw = [{ g: AT(ABox(.62, .2, 1.0, .06, 1, .8), 0, -.05, .45), c: belly }]; for (let k = 0; k < 4; k++) for (const s of [-1, 1]) jw.push({ g: AT(AHorn(.04, .15, 0, 4), s * .24, .05, .3 + k * .2), c: BN, amp: 0 });
    P(R.jaw, jw, { amp: .02, ao: [.85, 1.05] });
    const wings = [-1, 1].map(s => {
      const w = new THREE.Group(); w.position.set(s * .7, .45, -.1); g.add(w);
      const el = [s * 1.5, .75, .55], t1 = [s * 3.9, 1.5, .75], t2 = [s * 3.6, .95, -.95], t3 = [s * 2.4, .4, -1.85], rr = [s * .25, 0, -1.35];
      const mid = (a, b, k) => [(a[0] + b[0]) / 2 * k, (a[1] + b[1]) / 2 - .06, (a[2] + b[2]) / 2 * (k < 1 ? .9 : 1)];
      P(w, [{ g: fanB(el, [[0, 0, .1], [s * .8, .25, .5], t1, mid(t1, t2, .86), t2, mid(t2, t3, .84), t3, mid(t3, rr, .8), rr, [0, 0, .1]]), c: wingC, amp: 0, jit: .16 },
        { g: fanB([s * 2.5, .06, -.1], [mid(t1, t2, .86), t2, mid(t2, t3, .84)]), c: wingL, amp: 0, raw: 1, jit: .05 },
        { g: ASeg([0, 0, .1], el, .16, .12, 5), c: boneD }, { g: ASeg(el, t1, .11, .04, 5), c: boneD }, { g: ASeg(el, t2, .09, .03, 4), c: boneD }, { g: ASeg(el, t3, .08, .03, 4), c: boneD },
        { g: AT(AHorn(.08, .35, .2, 4), el[0], el[1], el[2] + .05, 1.2), c: BN, amp: 0 }], { amp: .02, ao: [.85, 1.05], seed: s });
      w.userData.s = s; return w;
    });
    g.userData.rotor = { rotation: {}, wings };
    R.tail = []; p = g; for (let i = 0; i < 5; i++) {
      const n = pivB(p, 0, 0, i ? -.7 : -1.6), pr = [{ g: AT(ALimb(.4 - i * .06, .32 - i * .06, .85, 6), 0, 0, .1, -Math.PI / 2), c: sc }, { g: AT(AHorn(.1 - i * .012, .32 - i * .03, -.3, 4), 0, .3 - i * .05, -.35, -.3), c: BN, amp: .01 }];
      if (i === 4) pr.push({ g: AT(AHorn(.34, .75, 0, 4), 0, 0, -.7, -Math.PI / 2, 0, 0, 1, 1, .35), c: scD });
      P(n, pr, { amp: .03, seed: i + 9, ao: [.8, 1.05] }); R.tail.push(n); p = n;
    }
    R.anim = (t, dt, s) => {
      R.neck.forEach((n, i) => { n.rotation.y = Math.sin(t * 1.4 - i * .5) * .18; n.rotation.x = Math.sin(t * 1.1 - i * .4) * .06 + lerp(0, .25, s.wind); });
      R.tail.forEach((n, i) => { n.rotation.y = Math.sin(t * 2.2 - i * .7) * .28; n.rotation.x = Math.sin(t * 1.7 - i * .5) * .08; });
      R.jaw.rotation.x = .1 + Math.max(sm(s.wind) * .6, s.strike * .7); R.head.rotation.x = -s.strike * .35;
      if (s.strike > .2 && every('dragonFire', 40) && !G.sim) { const p2 = new THREE.Vector3(); R.jaw.getWorldPosition(p2); burst(p2.x, p2.y - .3, -p2.z + .5, Math.random() < .5 ? 0xff6a1a : 0xffd84a, 6, 6, 2); }
    };
    weakY = 0; weakZ = 1.6;
  } else if (type === 'spider') {
    name = "L'ARAIGNÉE"; const bd = 0x3a3444, bdD = 0x262230, red = 0xc8262e, legC = 0x2a2632, legL = 0x4a4258;
    R.body = pivB(g, 0, 0, 0);
    const hairs = []; for (let k = 0; k < 14; k++) { const a = A_hash(k, 1, 2) * 6.28, e = .25 + A_hash(k, 3, 4) * .9, r = 1.36; hairs.push({ g: AT(AHorn(.06, .3, .3, 3), Math.sin(e) * Math.cos(a) * r, 2.2 + Math.cos(e) * r * .85, -1.1 + Math.sin(e) * Math.sin(a) * r * 1.2, -.6, a), c: legL, amp: 0 }); }
    R.abd = P(R.body, [{ g: AT(ABlob(1.4, 2), 0, 0, 0, 0, 0, 0, 1, .85, 1.2), c: bd }, { g: AT(ABox(.42, .12, .5, .05, .3, 1), 0, 1.16, .32), c: red }, { g: AT(ABox(.42, .12, .5, .05, 1, .3).rotateY(Math.PI), 0, 1.16, -.28), c: red },
      { g: AT(ABlob(.2, 0), -.6, .95, .2, 0, 0, 0, 1, .4, 1), c: red }, { g: AT(ABlob(.2, 0), .6, .95, -.3, 0, 0, 0, 1, .4, 1), c: red }, { g: AT(AHorn(.22, .5, 0, 5), 0, -.1, -1.75, -1.9), c: bdD }], { amp: .07, f: 1.5 });
    R.abd.position.set(0, 2.2, -1.1);
    P(R.body, [...hairs, { g: AT(ABlob(.94, 1), 0, 1.95, .55, 0, 0, 0, 1, .8, 1.02), c: bd }, { g: AT(ABlob(.5, 1), 0, 2.02, 1.05, 0, 0, 0, 1.1, .8, .8), c: bdD }, { g: AT(ABlob(.4, 0), 0, 2.05, -.2, 0, 0, 0, .7, .7, 1), c: bdD },
      ...[-1, 1].map(s => ({ g: ASeg([s * .42, 1.8, 1.2], [s * .62, 1.3, 1.75], .11, .06, 5), c: legL }))], { amp: .05 });
    for (let i = 0; i < 6; i++) mB(R.body, new THREE.IcosahedronGeometry(i < 2 ? .15 : .09, 0), eye, (i % 2 ? 1 : -1) * (i < 2 ? .22 : .43), 2.22 + (i < 2 ? 0 : i < 4 ? .2 : -.08), 1.36 - (i < 2 ? 0 : .08));
    R.fangs = [-1, 1].map(s => { const f = pivB(R.body, s * .24, 1.7, 1.38); P(f, [{ g: AT(ABlob(.17, 0), 0, 0, 0, 0, 0, 0, 1, 1.3, 1), c: bdD }, { g: AT(AHorn(.1, .6, .25, 5), 0, -.1, .05, Math.PI), c: BN, amp: .01 }], { amp: .02, ao: [.9, 1.05] }); return f; });
    R.legs = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const z = .95 - i * .55, h = pivB(R.body, s * .75, 2.0, z), k1 = [s * 1.35, 1.15, z * .3], k2 = [s * 2.15, -.35, z * .5], k3 = [s * 2.4, -1.98, z * .62];
      P(h, [{ g: ASeg([0, 0, 0], k1, .2, .15, 5), c: legC }, { g: ASeg(k1, k2, .15, .11, 5), c: legC }, { g: ASeg(k2, k3, .11, .03, 5), c: legC },
        { g: AT(ABlob(.2, 0), k1[0], k1[1], k1[2]), c: red }, { g: AT(ABlob(.15, 0), k2[0], k2[1], k2[2]), c: legL }, { g: AT(AHorn(.05, .25, 0, 3), (k1[0] + k2[0]) / 2, (k1[1] + k2[1]) / 2 + .1, (k1[2] + k2[2]) / 2, 0, 0, -s * .6), c: legL, amp: 0 }], { amp: .025, seed: i * 2 + s, ao: [.75, 1.1] });
      h.userData = { s, ph: (i + (s > 0 ? 1 : 0)) % 2 ? Math.PI : 0 }; R.legs.push(h);
    }
    R.anim = (t, dt, s) => {
      const w = s.moving ? t * 8 : t * 1.5; R.legs.forEach(l => { const q = Math.sin(w + l.userData.ph); l.rotation.y = q * (s.moving ? .28 : .05); l.rotation.z = l.userData.s * Math.max(0, Math.cos(w + l.userData.ph)) * (s.moving ? .18 : .02); });
      R.abd.scale.set(1 + Math.sin(t * 3) * .04, 1 + Math.sin(t * 3) * .04, 1); R.body.position.y = Math.abs(Math.sin(w)) * .08;
      R.body.rotation.x = -sm(s.wind) * .25 + s.strike * .15; const f = .2 + sm(s.wind) * .5 - s.strike * .4 + (s.contact ? Math.sin(t * 10) * .3 : 0); R.fangs.forEach((x, i) => x.rotation.z = (i ? -1 : 1) * f);
    };
    weakY = 1.95; weakZ = 1.7;
  } else {
    name = 'LE GOLEM'; const st = 0x8d867a, stD = 0x6a645a, stL = 0xa8a294, moss = 0x6a9a3e, mossD = 0x4e7a2e;
    const rock = (r, x, y, z, sx, sy, sz, c, sd) => ({ g: AT(ABlob(r, 1).rotateY(sd || 0).rotateX((sd || 0) * .7), x, y, z, 0, 0, 0, sx, sy, sz), c: c || st });
    const tuft = (x, y, z, r) => [{ g: AT(ABlob(r, 0), x, y, z, 0, 0, 0, 1.2, .35, 1.1), c: moss }, { g: AT(ABlob(r * .6, 0), x + r * .5, y + .04, z - r * .3, 0, 0, 0, 1, .4, 1), c: mossD }];
    const cryst = (par, x, y, z, s, rz) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), hot); m.position.set(x, y, z); m.scale.set(s * .55, s * 1.5, s * .55); m.rotation.set(.2, 0, rz || 0); par.add(m); R.glow.push(m); return m; };
    R.glow = [];
    R.legs = [-1, 1].map(s => { const h = pivB(g, s * .8, 2.0, 0); P(h, [rock(.55, 0, -.5, 0, 1, 1.3, 1, stD, s), rock(.82, 0, -1.55, .15, 1, .6, 1.25, st, s * 2), ...tuft(s * .1, -1.2, .55, .3)], { amp: .1, f: 1.3, seed: s * 5, jit: .14 }); return h; });
    R.body = pivB(g, 0, 0, 0);
    P(R.body, [rock(1.4, 0, 3.5, 0, 1.1, .82, .75, st, 1), rock(.8, -.4, 2.55, .1, 1, .8, .9, stD, 2), rock(.78, .45, 2.5, -.05, 1, .8, .9, stD, 3), rock(.7, 0, 2.05, .1, 1.35, .55, .95, st, 4),
      rock(.95, -1.95, 4.3, 0, 1.1, .85, 1, st, 5), rock(.9, 1.9, 4.35, -.05, 1.1, .85, 1, st, 6), rock(.55, -.6, 4.4, -.5, 1, .8, 1, stL, 7), rock(.45, .85, 3.5, .72, 1, 1, .6, stL, 8),
      ...tuft(-1.95, 5.02, 0, .6), ...tuft(1.8, 5.05, -.1, .5), ...tuft(-.9, 3.1, .8, .3)], { amp: .13, f: 1.2, jit: .14 });
    cryst(R.body, 0, 3.45, 1.02, 1.5, 0); cryst(R.body, -.48, 3.2, 1.0, .9, .5); cryst(R.body, .45, 3.75, .95, .8, -.6); cryst(R.body, .5, 2.6, .72, .6, .3);
    R.head = pivB(R.body, 0, 4.7, .3);
    P(R.head, [rock(.85, 0, .5, 0, 1, .85, .92, st, 9), rock(.5, 0, .1, .32, 1.35, .5, .9, stD, 10), rock(.34, -.45, 1.05, -.1, 1, .6, 1, stL, 11), ...tuft(.15, 1.2, -.05, .36)], { amp: .08, f: 1.6, ao: [.8, 1.05], jit: .14 });
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.OctahedronGeometry(.13, 0), hot); e.position.set(s * .32, .58, .72); e.scale.set(1.5, .8, .5); e.rotation.z = s * .3; R.head.add(e); R.glow.push(e); }
    R.arms = [-1, 1].map(s => {
      const a = pivB(R.body, s * 2.45, 4.2, 0);
      P(a, [rock(.52, 0, -.6, 0, 1, 1.15, 1, stD, s + 12), rock(.46, s * .08, -1.4, .05, 1, 1, 1, stL, s + 14), rock(.98, s * .12, -2.5, .08, 1, 1.05, 1.05, st, s + 16), rock(.4, s * .6, -2.95, .5, 1, 1, 1, stD, s + 18), ...tuft(s * .1, -1.7, .1, .3)], { amp: .1, f: 1.3, seed: s * 3 + 40, jit: .14 });
      cryst(a, s * .3, -2.45, .98, .8, s * .4); return a;
    });
    R.anim = (t, dt, s) => {
      const w = s.moving ? t * 2.6 : 0; R.legs.forEach((l, i) => l.rotation.x = Math.sin(w + i * Math.PI) * .3); R.body.position.y = Math.abs(Math.sin(w)) * .1; R.body.rotation.z = Math.sin(w) * .04;
      const k = .6 + .4 * Math.sin(t * 4); hot.color.setRGB(1, .35 + .25 * k, .08);
      let a = Math.sin(w) * .25; if (s.contact) a = Math.sin(t * 5) * .7; a = lerp(a, 2.8, sm(s.wind)); if (s.strike > 0) a = lerp(-.5, 2.8, sm(s.strike * 1.8 - .8));
      R.arms[0].rotation.x = a; R.arms[1].rotation.x = s.contact && !s.wind && !s.strike ? -a : a; R.head.rotation.y = Math.sin(t * .9) * .15;
    };
    weakY = 2.75; weakZ = 1.45;
  }
  g.userData.rig = R;
  const weak = new THREE.Mesh(geo('weak2', () => new THREE.OctahedronGeometry(.4, 0)), new THREE.MeshBasicMaterial({ color: 0xfff15a }));
  weak.position.set(0, weakY, weakZ); g.add(weak);
  g.scale.setScalar(type === 'helico' ? 1.2 : 1.35); if (type === 'helico') g.position.y = 5.5;
  G.boss = { d: it.d, x: 0, hp: it.hp, max: it.hp, refN: it.refN, type, name, g, main, weak, active: false, dead: false, atkT: 2.2, atkN: 0, contactT: 0, flash: 0, phase: 1, wx: 0 };
}
const _updateBossX = updateBoss;
updateBoss = function (dt) {
  const B = G.boss, d0 = B ? B.d : 0; _updateBossX(dt); if (!B || G.sim) return; const R = B.g.userData.rig; if (!R || B.dead) return;
  if (B.atkN !== B._an) { B._an = B.atkN; B.strikeT = .45; if (B.type === 'brute' || B.type === 'golem') setTimeout(() => { if (G.boss === B && !B.dead) { G.shake = Math.max(G.shake, .35); burst(B.x, .3, B.d - 2.5, 0xb8a080, 16, 5, 2); if (SFX.thud) SFX.thud(); } }, 160); }
  B.strikeT = Math.max(0, (B.strikeT || 0) - dt);
  R.anim(G.time, dt, { moving: B.d !== d0 || !B.active, contact: B.active && B.type !== 'helico' && B.d - G.d <= G.R + 2.9, wind: B.active ? clamp(1 - B.atkT / .6, 0, 1) : 0, strike: B.strikeT / .45 });
};
