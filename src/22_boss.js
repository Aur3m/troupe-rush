/* ================= Boss : modèles articulés et animations (marche, élan, frappe) ================= */
// Repère local : +z regarde la troupe, y vers le haut. Chaque boss a un « rig » de pivots animés.
const pivB = (p, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); p.add(o); return o; };
const mB = (p, geom, m, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(geom, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); p.add(o); return o; };
function barB(p, a, b, th, m) { // barre entre deux points (pattes, cordes)
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(), o = new THREE.Mesh(new THREE.BoxGeometry(th, L, th), m);
  o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); p.add(o); return o;
}
function makeBoss(it) {
  const g = grp(0, it.d), type = it.type, L = c => new THREE.MeshLambertMaterial({ color: c });
  const main = L({ brute: 0x6f9a3e, tank: 0x8a5a2b, helico: 0xb8342a, spider: 0x2c2a34, golem: 0x7d776c }[type]);
  const dark = L(0x2a2420), iron = L(0x5d6570), bone = L(0xf0e6c8), wood = L(0x7a4e26), eye = new THREE.MeshBasicMaterial({ color: 0xffe030 }), hot = new THREE.MeshBasicMaterial({ color: 0xff6a1a });
  const R = { type }; let name = 'BOSS', weakY = 2.5, weakZ = 1.2;
  if (type === 'brute') {
    name = "L'OGRE"; const skin = main, skinD = L(0x557a2e), cloth = L(0x6a4a30);
    R.legs = [-1, 1].map(s => { const h = pivB(g, s * .62, 1.55, 0); mB(h, new THREE.BoxGeometry(.78, 1.0, .82), cloth, 0, -.45, 0); mB(h, new THREE.BoxGeometry(.86, .55, 1.05), dark, 0, -1.25, .12); return h; });
    R.body = pivB(g, 0, 0, 0);
    mB(R.body, new THREE.SphereGeometry(1.35, 14, 10), skin, 0, 2.55, .1).scale.set(1, .95, .85); mB(R.body, new THREE.BoxGeometry(2.5, 1.2, 1.4), skin, 0, 3.35, 0);
    mB(R.body, new THREE.BoxGeometry(2.25, .28, 1.5), dark, 0, 1.95, .05); mB(R.body, new THREE.BoxGeometry(.4, .3, .1), L(0xe0b040), 0, 1.95, .8); mB(R.body, new THREE.BoxGeometry(1.6, .8, .2), cloth, 0, 1.45, .75);
    R.head = pivB(R.body, 0, 4.05, .25); mB(R.head, new THREE.BoxGeometry(1.1, .95, 1.0), skin, 0, .1, 0); R.jaw = pivB(R.head, 0, -.3, .1); mB(R.jaw, new THREE.BoxGeometry(1.05, .38, .95), skinD, 0, -.15, .05);
    for (const s of [-1, 1]) { mB(R.jaw, new THREE.ConeGeometry(.09, .4, 5), bone, s * .32, .15, .5); mB(R.head, new THREE.BoxGeometry(.22, .14, .05), eye, s * .25, .22, .51); mB(R.head, new THREE.ConeGeometry(.12, .55, 6), bone, s * .55, .7, -.05, 0, 0, -s * .7); }
    mB(R.head, new THREE.BoxGeometry(1.15, .16, .25), skinD, 0, .38, .45);
    R.arms = [-1, 1].map(s => { const a = pivB(R.body, s * 1.5, 3.6, 0); mB(a, new THREE.BoxGeometry(.7, 1.1, .7), skin, 0, -.5, 0); mB(a, new THREE.BoxGeometry(.75, 1.0, .75), skin, 0, -1.45, 0); mB(a, new THREE.BoxGeometry(.85, .7, .85), skinD, 0, -2.15, 0); mB(a, new THREE.BoxGeometry(.8, .25, .8), iron, 0, -1.0, 0); return a; });
    const club = pivB(R.arms[1], 0, -2.2, 0); mB(club, new THREE.CylinderGeometry(.18, .34, 2.6, 8), wood, 0, 0, .9, Math.PI / 2 - .3); for (let i = 0; i < 4; i++) mB(club, new THREE.ConeGeometry(.1, .25, 4), iron, Math.cos(i * 1.6) * .3, Math.sin(i * 1.6) * .3, 1.7 + i * .15, Math.PI / 2);
    R.anim = (t, dt, s) => {
      const w = s.moving ? t * 4 : 0; R.legs.forEach((l, i) => l.rotation.x = Math.sin(w + i * Math.PI) * .4); R.body.position.y = Math.abs(Math.sin(w)) * .12;
      R.arms[0].rotation.x = -Math.sin(w) * .35 - .1; R.head.rotation.y = Math.sin(t * 1.3) * .2; R.jaw.rotation.x = .15 + Math.max(s.wind, s.strike) * .35 + Math.sin(t * 3) * .05;
      let a = -.15 + Math.sin(w + Math.PI) * .3; if (s.contact) a = -.2 + Math.sin(t * 8) * .9; a = lerp(a, 2.7, sm(s.wind)); if (s.strike > 0) a = lerp(-.9, 2.7, sm(s.strike * 1.8 - .8)); R.arms[1].rotation.x = a;
    };
    weakY = 2.5; weakZ = 1.35;
  } else if (type === 'tank') {
    name = 'LE BÉLIER'; const hide = L(0x8a3a2a);
    mB(g, new THREE.BoxGeometry(2.8, .5, 4.4), wood, 0, 1.15, 0);
    R.wheels = []; for (const sx of [-1, 1]) for (const sz of [-1.4, 1.4]) { const w = pivB(g, sx * 1.6, .8, sz); mB(w, new THREE.CylinderGeometry(.78, .78, .32, 12), wood, 0, 0, 0, 0, 0, Math.PI / 2); mB(w, new THREE.TorusGeometry(.75, .07, 4, 14), iron, 0, 0, 0, 0, Math.PI / 2); mB(w, new THREE.BoxGeometry(.34, 1.4, .14), dark, 0, 0, 0); R.wheels.push(w); }
    for (const sx of [-1, 1]) for (const sz of [-1.9, 1.9]) mB(g, new THREE.BoxGeometry(.25, 2.4, .25), wood, sx * 1.25, 2.5, sz);
    for (const sx of [-1, 1]) mB(g, new THREE.BoxGeometry(1.75, .14, 4.6), hide, sx * .75, 3.95, 0, 0, 0, sx * -.62); mB(g, new THREE.BoxGeometry(.3, .3, 4.7), wood, 0, 4.5, 0);
    R.ram = pivB(g, 0, 3.4, 0); for (const z of [-1.2, 1.2]) barB(R.ram, [0, 0, z], [0, -1.05, z], .06, L(0xc9b07a));
    mB(R.ram, new THREE.CylinderGeometry(.34, .34, 4.8, 10), wood, 0, -1.15, 0, Math.PI / 2); mB(R.ram, new THREE.BoxGeometry(.95, .85, .9), iron, 0, -1.15, 2.6);
    for (const s of [-1, 1]) { mB(R.ram, new THREE.TorusGeometry(.32, .1, 5, 10, Math.PI * 1.3), iron, s * .45, -.95, 2.55, 0, Math.PI / 2, 0); mB(R.ram, new THREE.BoxGeometry(.18, .12, .05), eye, s * .22, -1.0, 3.06); }
    R.roll = 0;
    R.anim = (t, dt, s) => {
      if (s.moving) R.roll += dt * 2.4; R.wheels.forEach(w => w.rotation.x = R.roll);
      let a = Math.sin(t * 1.6) * .05; if (s.contact) a = Math.sin(t * 6) * .45; a = lerp(a, -.55, sm(s.wind)); if (s.strike > 0) a = lerp(.5, -.55, sm(s.strike * 1.8 - .8)); R.ram.rotation.x = a;
      g.rotation.z = s.moving ? Math.sin(R.roll * 2) * .015 : 0;
    };
    weakY = 1.8; weakZ = 2.4;
  } else if (type === 'helico') {
    name = 'LE DRAGON'; const belly = L(0xf0d8a0), wingM = L(0x8a2420);
    mB(g, new THREE.SphereGeometry(1.1, 14, 10), main, 0, 0, 0).scale.set(1, .85, 1.7); mB(g, new THREE.BoxGeometry(1.1, .25, 2.6), belly, 0, -.72, .1);
    for (let i = 0; i < 4; i++) mB(g, new THREE.ConeGeometry(.16, .45, 4), bone, 0, .95, -1.1 + i * .6);
    R.neck = []; let p = g, z = 1.4; for (let i = 0; i < 3; i++) { const n = pivB(p, 0, i ? .25 : .35, i ? .55 : z); mB(n, new THREE.CylinderGeometry(.36 - i * .05, .44 - i * .05, .7, 8), main, 0, .1, .2, Math.PI / 2 - .5); R.neck.push(n); p = n; }
    R.head = pivB(p, 0, .35, .5); mB(R.head, new THREE.BoxGeometry(.9, .62, 1.0), main, 0, 0, .2); mB(R.head, new THREE.BoxGeometry(.66, .36, .8), main, 0, .05, .95);
    R.jaw = pivB(R.head, 0, -.25, .4); mB(R.jaw, new THREE.BoxGeometry(.6, .18, .95), belly, 0, -.05, .45);
    for (const s of [-1, 1]) { mB(R.head, new THREE.BoxGeometry(.16, .12, .05), eye, s * .3, .2, .71); mB(R.head, new THREE.ConeGeometry(.1, .55, 5), bone, s * .3, .45, -.2, -.9); }
    const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .7, .45, -.1); g.add(w); mB(w, new THREE.BoxGeometry(3.4, .14, .14), dark, s * 1.7, .05, .7); mB(w, new THREE.BoxGeometry(3.4, .05, 2.0), wingM, s * 1.7, 0, -.25); for (let k = 0; k < 3; k++) mB(w, new THREE.BoxGeometry(.07, .08, 2.0), dark, s * (1 + k * 1.05), .03, -.25); w.userData.s = s; return w; });
    g.userData.rotor = { rotation: {}, wings };
    R.tail = []; p = g; for (let i = 0; i < 5; i++) { const n = pivB(p, 0, 0, i ? -.7 : -1.6); mB(n, new THREE.CylinderGeometry(.34 - i * .06, .4 - i * .06, .8, 7), main, 0, 0, -.35, Math.PI / 2); R.tail.push(n); p = n; } mB(p, new THREE.ConeGeometry(.3, .6, 4), bone, 0, 0, -.9, -Math.PI / 2);
    for (const s of [-1, 1]) for (const z of [-.6, .7]) mB(g, new THREE.BoxGeometry(.25, .7, .3), dark, s * .6, -.85, z, .4);
    R.anim = (t, dt, s) => {
      R.neck.forEach((n, i) => { n.rotation.y = Math.sin(t * 1.4 - i * .5) * .18; n.rotation.x = Math.sin(t * 1.1 - i * .4) * .06 + lerp(0, .25, s.wind); });
      R.tail.forEach((n, i) => { n.rotation.y = Math.sin(t * 2.2 - i * .7) * .28; n.rotation.x = Math.sin(t * 1.7 - i * .5) * .08; });
      R.jaw.rotation.x = .1 + Math.max(sm(s.wind) * .6, s.strike * .7); R.head.rotation.x = -s.strike * .35;
      if (s.strike > .2 && every('dragonFire', 40) && !G.sim) { const p2 = new THREE.Vector3(); R.jaw.getWorldPosition(p2); burst(p2.x, p2.y - .3, -p2.z + .5, Math.random() < .5 ? 0xff6a1a : 0xffd84a, 6, 6, 2); }
    };
    weakY = 0; weakZ = 1.6;
  } else if (type === 'spider') {
    name = "L'ARAIGNÉE"; const red = L(0xc0202a), legM = L(0x1e1c24);
    R.body = pivB(g, 0, 0, 0);
    R.abd = mB(R.body, new THREE.SphereGeometry(1.4, 14, 10), main, 0, 2.2, -1.1); R.abd.scale.set(1, .85, 1.2);
    mB(R.body, new THREE.BoxGeometry(.35, .1, .8), red, 0, 3.4, -1.1); mB(R.body, new THREE.BoxGeometry(.8, .1, .3), red, 0, 3.4, -1.1);
    mB(R.body, new THREE.SphereGeometry(.92, 12, 9), main, 0, 1.95, .55).scale.set(1, .8, 1);
    for (let i = 0; i < 6; i++) mB(R.body, new THREE.SphereGeometry(i < 2 ? .14 : .09, 6, 5), eye, (i % 2 ? 1 : -1) * (i < 2 ? .22 : .42), 2.2 + (i < 2 ? 0 : i < 4 ? .18 : -.1), 1.32);
    R.fangs = [-1, 1].map(s => { const f = pivB(R.body, s * .24, 1.65, 1.3); mB(f, new THREE.ConeGeometry(.1, .55, 5), bone, 0, -.25, .05, Math.PI); return f; });
    R.legs = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const z = .9 - i * .55, h = pivB(R.body, s * .75, 2.0, z); barB(h, [0, 0, 0], [s * 1.3, 1.0, z * .3], .17, legM); barB(h, [s * 1.3, 1.0, z * .3], [s * 2.3, -1.95, z * .6], .14, legM);
      h.userData = { s, ph: (i + (s > 0 ? 1 : 0)) % 2 ? Math.PI : 0 }; R.legs.push(h);
    }
    R.anim = (t, dt, s) => {
      const w = s.moving ? t * 8 : t * 1.5; R.legs.forEach(l => { const q = Math.sin(w + l.userData.ph); l.rotation.y = q * (s.moving ? .28 : .05); l.rotation.z = l.userData.s * Math.max(0, Math.cos(w + l.userData.ph)) * (s.moving ? .18 : .02); });
      R.abd.scale.set(1 + Math.sin(t * 3) * .04, .85 + Math.sin(t * 3) * .04, 1.2); R.body.position.y = Math.abs(Math.sin(w)) * .08;
      R.body.rotation.x = -sm(s.wind) * .25 + s.strike * .15; const f = .2 + sm(s.wind) * .5 - s.strike * .4 + (s.contact ? Math.sin(t * 10) * .3 : 0); R.fangs.forEach((x, i) => x.rotation.z = (i ? -1 : 1) * f);
    };
    weakY = 1.95; weakZ = 1.6;
  } else {
    name = 'LE GOLEM'; const stoneD = L(0x5e5850), moss = L(0x5a8a3a);
    R.legs = [-1, 1].map(s => { const h = pivB(g, s * .8, 1.6, 0); mB(h, new THREE.BoxGeometry(1.0, 1.2, 1.0), stoneD, 0, -.55, 0); mB(h, new THREE.BoxGeometry(1.2, .5, 1.3), main, 0, -1.35, .12); return h; });
    R.body = pivB(g, 0, 0, 0);
    mB(R.body, new THREE.BoxGeometry(3.0, 2.4, 1.8), main, 0, 3.0, 0); mB(R.body, new THREE.BoxGeometry(2.2, .9, 1.4), stoneD, 0, 1.75, 0);
    R.glow = []; for (const [x, y, w, h2] of [[0, 3.1, 1.9, .14], [-.5, 2.6, .14, .8], [.6, 3.5, .14, .7]]) R.glow.push(mB(R.body, new THREE.BoxGeometry(w, h2, .08), hot, x, y, .92));
    for (const s of [-1, 1]) { mB(R.body, new THREE.DodecahedronGeometry(.95, 0), main, s * 1.75, 4.05, 0); mB(R.body, new THREE.BoxGeometry(.9, .25, .9), moss, s * 1.75, 4.85, 0); }
    R.head = pivB(R.body, 0, 4.55, .25); mB(R.head, new THREE.BoxGeometry(1.2, 1.0, 1.1), main, 0, .3, 0); R.glow.push(mB(R.head, new THREE.BoxGeometry(.85, .16, .05), hot, 0, .35, .56));
    R.arms = [-1, 1].map(s => { const a = pivB(R.body, s * 2.05, 3.9, 0); mB(a, new THREE.BoxGeometry(1.0, 1.3, 1.0), stoneD, 0, -.7, 0); mB(a, new THREE.BoxGeometry(1.3, 1.6, 1.3), main, 0, -2.05, .05); R.glow.push(mB(a, new THREE.BoxGeometry(.12, 1.0, .08), hot, s * .3, -2.0, .7)); return a; });
    R.anim = (t, dt, s) => {
      const w = s.moving ? t * 2.6 : 0; R.legs.forEach((l, i) => l.rotation.x = Math.sin(w + i * Math.PI) * .3); R.body.position.y = Math.abs(Math.sin(w)) * .1; R.body.rotation.z = Math.sin(w) * .04;
      const k = .6 + .4 * Math.sin(t * 4); for (const m of R.glow) m.material.color.setRGB(1, .35 + .25 * k, .08);
      let a = Math.sin(w) * .25; if (s.contact) a = Math.sin(t * 5) * .7; a = lerp(a, 2.8, sm(s.wind)); if (s.strike > 0) a = lerp(-.5, 2.8, sm(s.strike * 1.8 - .8));
      R.arms[0].rotation.x = a; R.arms[1].rotation.x = s.contact && !s.wind && !s.strike ? -a : a; R.head.rotation.y = Math.sin(t * .9) * .15;
    };
    weakY = 2.9; weakZ = 1.1;
  }
  g.userData.rig = R;
  const weak = new THREE.Mesh(geo('weak', () => new THREE.SphereGeometry(.32, 10, 8)), new THREE.MeshBasicMaterial({ color: 0xfff15a }));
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
