/* ================= Atelier : formes taillées à la main ================= */
// Règle de la maison : aucune primitive brute à l'écran. Chaque pièce est biseautée ou fuselée, déformée par un bruit stable,
// éclairée à facettes, avec des variations de teinte par face et une ombre cuite vers le bas (occlusion ambiante).
const A_fr = x => x - Math.floor(x);
const A_hash = (x, y, z) => A_fr(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
function A_noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let xf = x - xi, yf = y - yi, zf = z - zi;
  xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf); zf = zf * zf * (3 - 2 * zf);
  const h = (a, b, c) => A_hash(xi + a, yi + b, zi + c), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h(0, 0, 0), h(1, 0, 0), xf), L(h(0, 1, 0), h(1, 1, 0), xf), yf), L(L(h(0, 0, 1), h(1, 0, 1), xf), L(h(0, 1, 1), h(1, 1, 1), xf), yf), zf);
}
// Place une géométrie : échelle, rotation (x, y, z), puis position
function AT(g, x, y, z, rx, ry, rz, sx, sy, sz) {
  if (sx !== undefined) g.scale(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
  if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x || 0, y || 0, z || 0);
}
// Bloc biseauté et fuselé : bev = largeur du biseau, tx/tz = échelle du haut par rapport au bas
function ABox(w, h, d, bev, tx, tz) {
  const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, hw = w / 2, hh = h / 2, hd = d / 2;
  bev = Math.min(bev === undefined ? Math.min(w, h, d) * .18 : bev, hw * .9, hh * .9, hd * .9);
  const R = (v, m) => { const a = Math.abs(v); return a > m * .9 ? Math.sign(v) * m : Math.sign(v) * (m - bev); };
  for (let i = 0; i < p.count; i++) {
    let x = R(p.getX(i), hw), y = R(p.getY(i), hh), z = R(p.getZ(i), hd);
    const ex = Math.abs(x) > hw - 1e-6, ey = Math.abs(y) > hh - 1e-6, ez = Math.abs(z) > hd - 1e-6, n = ex + ey + ez;
    if (n >= 2) { const k = n === 3 ? .62 : .5; if (ex) x -= Math.sign(x) * bev * k; if (ey) y -= Math.sign(y) * bev * k; if (ez) z -= Math.sign(z) * bev * k; }
    const t = (y + hh) / h; p.setXYZ(i, x * lerp(1, tx === undefined ? 1 : tx, t), y, z * lerp(1, tz === undefined ? (tx === undefined ? 1 : tx) : tz, t));
  }
  return g;
}
// Bloc léger (12 triangles), fuselé : pour les petites pièces, où un biseau ne se verrait pas
function ACut(w, h, d, tx, tz) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position; if (tx === undefined) return g;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + .5; p.setXYZ(i, p.getX(i) * lerp(1, tx, t), p.getY(i), p.getZ(i) * lerp(1, tz === undefined ? tx : tz, t)); }
  return g;
}
const ABlob = (r, det) => new THREE.IcosahedronGeometry(r, det === undefined ? 1 : det);
// Membre fuselé, de y = 0 (pivot) vers le bas : r0 en haut, r1 en bas, léger renflement au milieu
function ALimb(r0, r1, len, sides, bulge) {
  const g = new THREE.CylinderGeometry(r0, r1, len, sides || 6, 2), p = g.attributes.position, b = bulge === undefined ? 1.14 : bulge;
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < len * .1) p.setXYZ(i, p.getX(i) * b, p.getY(i), p.getZ(i) * b);
  return g.translate(0, -len / 2, 0);
}
// Corne ou pique courbe, base en y = 0, pointe vers +y, courbure vers +z
function AHorn(r, len, bend, sides) {
  const g = new THREE.ConeGeometry(r, len, sides || 5, bend ? 3 : 1).translate(0, len / 2, 0), p = g.attributes.position; if (!bend) return g;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / len; p.setZ(i, p.getZ(i) + (bend || 0) * len * t * t); }
  return g;
}
// Segment fuselé entre deux points (pattes, cordes, poutres)
function ASeg(a, b, r0, r1, sides) {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(), g = new THREE.CylinderGeometry(r1, r0, L, sides || 5, 1);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()))); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
}
const ALathe = (pts, sides) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), sides || 9);
// Assemble des pièces { g, c, amp, jit, raw } en un seul maillage à facettes, couleurs par sommet.
// o : amp (déformation, en unités), f (fréquence du bruit), jit (variation de teinte par face), ao [bas, haut], seed
function art(parts, o) {
  o = o || {}; const amp0 = o.amp === undefined ? .035 : o.amp, f = o.f || 1.9, jit0 = o.jit === undefined ? .1 : o.jit, sd = o.seed || 0, ao = o.ao || [.7, 1.06];
  const pos = [], col = [], meta = []; let y0 = 1e9, y1 = -1e9;
  for (const P of parts) {
    const g = P.g.index ? P.g.toNonIndexed() : P.g, pa = g.attributes.position, amp = P.amp === undefined ? amp0 : P.amp, c = new THREE.Color(P.c);
    for (let i = 0; i < pa.count; i++) {
      let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      if (amp) { const a = x * f + sd, b = y * f + sd * 1.7, d = z * f - sd; x += (A_noise(a, b, d) - .5) * 2 * amp; y += (A_noise(a + 31.4, b + 7.7, d + 3.1) - .5) * 2 * amp; z += (A_noise(a - 11.2, b + 53.9, d + 17.3) - .5) * 2 * amp; }
      pos.push(x, y, z); if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let i = 0; i < pa.count / 3; i++) meta.push(c, P.jit === undefined ? jit0 : P.jit, P.raw ? 1 : 0);
  }
  const nor = new Float32Array(pos.length), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), dy = Math.max(1e-4, y1 - y0);
  for (let t = 0; t < pos.length / 9; t++) {
    const i = t * 9; a.set(pos[i], pos[i + 1], pos[i + 2]); b.set(pos[i + 3], pos[i + 4], pos[i + 5]); c.set(pos[i + 6], pos[i + 7], pos[i + 8]);
    n.subVectors(b, a).cross(c.sub(a)).normalize(); const base = meta[t * 3], jit = meta[t * 3 + 1], raw = meta[t * 3 + 2];
    const cy = (pos[i + 1] + pos[i + 4] + pos[i + 7]) / 3, h = A_hash(Math.round(pos[i] * 37 + pos[i + 3] * 11), Math.round(cy * 41), Math.round(pos[i + 8] * 29 + sd));
    let k = 1 + jit * (h - .5) * 2; if (!raw) { k *= lerp(ao[0], ao[1], Math.pow(clamp((cy - y0) / dy, 0, 1), .65)); if (n.y < -.35) k *= .8; else if (n.y > .6) k *= 1.07; }
    for (let v = 0; v < 3; v++) { nor[i + v * 3] = n.x; nor[i + v * 3 + 1] = n.y; nor[i + v * 3 + 2] = n.z; col.push(Math.min(1, base.r * k), Math.min(1, base.g * k), Math.min(1, base.b * k)); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere(); return g;
}
const artMesh = (parts, o, m) => new THREE.Mesh(art(parts, o), m || vcPlain);
