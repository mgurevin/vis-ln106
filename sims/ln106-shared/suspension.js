// The LN106's suspension, part by part: leaf-sprung live axles front and rear, as the 1993 Pickup / 4Runner manuals
// (SA section) draw them. Front, spring over axle: the main leaf with its two eyes rides on a perch welded to the
// axle tube's top, the shorter leaves nest under it, clips and a centre bolt hold the pack; rubber bushings in the
// eyes; the front eye in a fixed hanger off the rail, the rear eye on a shackle whose bracket straddles the rail;
// four U-bolts round the tube clamp the plate on top of the pack, the shock's lower eye on the plate's outer end;
// the shocks lean up behind the axle to brackets on the rails' sides; bump stops under the rails over the tubes;
// the stabilizer bar in rubber bushings under the rails ahead of the axle, its arms back to short links on the
// spring plates. Rear, spring under axle: the tube sits on a seat welded to its underside over the main leaf, the
// shorter leaves under it, the U-bolt plate below; hanger at the front eye, shackle at the rear; the shocks behind
// the axle; bump stops under the rails.
// Frame: the truck's (+x right, +y up, +z forward, ground y = 0); every part is a group tagged `u:<key>` with a
// base position and an explode vector; update(st) sets the parts apart with st.explode. The springs are static:
// the model has no suspension travel, the axles stay at ride height.
import * as THREE from 'three';
import {smoother} from './gearbox.js';

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);

// key, Turkish name, English name; front then rear, frame to axle
export const SUSP_PARTS = [
  ['fMainLeaf', 'Ön ana yaprak (iki gözlü), 2×', 'Front main leaf (two eyes), 2×'],
  ['fLeaves', 'Ön alt yapraklar, 2 takım', 'Front shorter leaves, 2 sets'],
  ['fClips', 'Ön yaprak kelepçeleri ve merkez cıvataları', 'Front leaf clips & centre bolts'],
  ['fBushes', 'Ön yay göz burçları (kauçuk), 4×', 'Front spring eye bushings (rubber), 4×'],
  ['fHanger', 'Ön sabit askılar (şasi) ve pimleri, 2×', 'Front fixed hangers (frame) & pins, 2×'],
  ['fShackle', 'Ön küpeler: braket, plakalar, pimler ve burçlar, 2×', 'Front shackles: bracket, plates, pins & bushings, 2×'],
  ['fPerch', 'Ön yay oturakları (aks borusuna kaynaklı), 2×', 'Front spring perches (welded to the axle tube), 2×'],
  ['fUBolts', 'Ön U cıvatalar, 4× ve somunları', 'Front U-bolts, 4× & nuts'],
  ['fPlate', 'Ön U cıvata plakaları (üstte) ve amortisör alt kulakları, 2×', 'Front U-bolt plates (on top) & shock lower mounts, 2×'],
  ['fShocks', 'Ön amortisörler (teleskopik), 2×', 'Front shock absorbers (telescopic), 2×'],
  ['fShockMounts', 'Ön amortisör üst braketleri (şasi), pimleri ve burçları, 2×', 'Front shock upper brackets (frame), pins & bushings, 2×'],
  ['fBumpStops', 'Ön takozlar ve braketleri (şasi altı), 2×', 'Front bump stops & brackets (under the rails), 2×'],
  ['stabBar', 'Ön viraj demiri (stabilizatör çubuğu)', 'Front stabilizer bar'],
  ['stabBushes', 'Viraj demiri burçları ve şasi braketleri, 2×', 'Stabilizer bar bushings & frame brackets, 2×'],
  ['stabLinks', 'Viraj demiri bağlantı çubukları, burçları ve pulları, 2×', 'Stabilizer links, bushings & washers, 2×'],
  ['rMainLeaf', 'Arka ana yaprak (iki gözlü), 2×', 'Rear main leaf (two eyes), 2×'],
  ['rLeaves', 'Arka alt yapraklar, 2 takım', 'Rear shorter leaves, 2 sets'],
  ['rClips', 'Arka yaprak kelepçeleri ve merkez cıvataları', 'Rear leaf clips & centre bolts'],
  ['rBushes', 'Arka yay göz burçları (kauçuk), 4×', 'Rear spring eye bushings (rubber), 4×'],
  ['rHanger', 'Arka sabit askılar (şasi, öndeki göz) ve pimleri, 2×', 'Rear fixed hangers (frame, front eye) & pins, 2×'],
  ['rShackle', 'Arka küpeler (arkadaki göz): braket, plakalar, pimler ve burçlar, 2×', 'Rear shackles (rear eye): bracket, plates, pins & bushings, 2×'],
  ['rSeat', 'Arka yay oturakları (aks borusunun altında), 2×', 'Rear spring seats (under the axle tube), 2×'],
  ['rUBolts', 'Arka U cıvatalar, 4× ve somunları', 'Rear U-bolts, 4× & nuts'],
  ['rPlate', 'Arka U cıvata plakaları (altta) ve amortisör alt kulakları, 2×', 'Rear U-bolt plates (below) & shock lower mounts, 2×'],
  ['rShocks', 'Arka amortisörler (teleskopik), 2×', 'Rear shock absorbers (telescopic), 2×'],
  ['rShockMounts', 'Arka amortisör üst braketleri (şasi), pimleri ve burçları, 2×', 'Rear shock upper brackets (frame), pins & bushings, 2×'],
  ['rBumpStops', 'Arka takozlar ve braketleri (şasi altı), 2×', 'Rear bump stops & brackets (under the rails), 2×'],
];

// the leaf counts under the main leaf (the pack = these + the main leaf) and the stack's thickness per leaf
export const SUSP_SPEC = {front: {leaves: 4, len: 1.2, camber: 0.025}, rear: {leaves: 5, len: 1.25, camber: 0.07}, leafT: 0.009, width: 0.06};

/** a leaf spring: a cambered band in the y-z plane (its eyes `camber` above the centre), `width` across x */
export function leafGeo(len, camber, thick, width) {
  const sh = new THREE.Shape();
  const n = 24;
  const y = (u) => camber * 4 * u * u; // 0 at the centre, camber at the ends
  for (let i = 0; i <= n; i++) {
    const u = i / n - 0.5;
    const zz = u * len;
    i ? sh.lineTo(zz, y(u)) : sh.moveTo(zz, y(u));
  }
  for (let i = n; i >= 0; i--) {
    const u = i / n - 0.5;
    sh.lineTo(u * len, y(u) + thick * (1 - 1.6 * u * u));
  }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: width, bevelEnabled: false});
  g.rotateY(-Math.PI / 2); // shape x → z, shape y → y, depth → -x
  g.translate(width / 2, 0, 0);
  return g;
}

/**
 * M: the truck's materials; add: the truck's mesh helper; aoSkip: meshes the AO pass skips; L: the layout
 * (railX, railY, TR, ZF, ZR, fDiff). Returns {root, parts, byKey, update}.
 */
export function buildSuspension({M, add, aoSkip, L}) {
  const names = Object.fromEntries(SUSP_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.suShock ||= new THREE.MeshStandardMaterial({color: '#2f3237', roughness: 0.5, metalness: 0.6});
  M.suRod ||= new THREE.MeshStandardMaterial({color: '#c9ccd1', roughness: 0.25, metalness: 0.9});
  M.suStab ||= new THREE.MeshStandardMaterial({color: '#3a3d42', roughness: 0.55, metalness: 0.5});
  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  const part = (key, ex) => {
    const g = new THREE.Group();
    root.add(g);
    const p = {key, g, ex: new V3(...ex), base: new V3(), tr: names[key].tr, en: names[key].en};
    parts.push(p);
    byKey[key] = p;
    return g;
  };
  const place = (m, x, y, z) => {
    m.position.set(x, y, z);
    return m;
  };
  /** a cylinder from a to b */
  const rod = (parent, a, b, r, mat, seg = 16) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    return m;
  };
  const cylX = (parent, r, len, x, y, z, mat, seg = 16) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat);
    m.rotation.z = Math.PI / 2;
    return place(m, x, y, z);
  };
  const cylY = (parent, r, len, x, y, z, mat, seg = 16) => place(add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat), x, y, z);
  const box = (parent, w, h, d, x, y, z, mat) => place(add(parent, new THREE.BoxGeometry(w, h, d), mat), x, y, z);

  const railX = L.railX;
  const yRailBottom = L.railY - 0.075;
  const T = SUSP_SPEC.leafT;
  const W = SUSP_SPEC.width;

  // ------------------------------------------------------------ a leaf pack at (x, yMain, z): the main leaf, the shorter leaves nested under it on the
  // same curve (camber ∝ length²), the eyes at the main leaf's ends, two clips either side of the axle, the centre bolt
  const pack = (P, x, yMain, z, spec) => {
    const {len, camber, leaves: n} = spec;
    add(P.main, leafGeo(len, camber, 0.032, W), M.iron).position.set(x, yMain, z);
    for (const sz of [-1, 1]) cylX(P.main, 0.021, W + 0.002, x, yMain + camber + 0.01, z + (sz * len) / 2, M.iron, 20); // the eyes
    for (let i = 0; i < n; i++) {
      const l = len * (1 - (0.72 * (i + 1)) / (n + 1));
      add(P.leaves, leafGeo(l, camber * (l / len) ** 2, T, W), M.iron).position.set(x, yMain - T * (i + 1), z);
    }
    for (const sz of [-1, 1]) {
      const u = 0.35 / len;
      const top = 0.032 * (1 - 1.6 * u * u);
      box(P.clips, W + 0.014, top + T * n + 0.006, 0.012, x, yMain + camber * 4 * u * u + (top - T * n) / 2, z + sz * 0.35, M.steelDark);
    }
    cylY(P.clips, 0.004, 0.032 + T * n + 0.016, x, yMain + 0.016 - (T * n) / 2, z, M.steelDark, 8); // the centre bolt through the stack
    cylY(P.clips, 0.007, 0.006, x, yMain - T * n - 0.005, z, M.steelDark, 6); // its head under the pack
    for (const sz of [-1, 1]) cylX(P.bushes, 0.013, W + 0.006, x, yMain + camber + 0.01, z + (sz * len) / 2, M.rubber, 14); // the rubber bushings in the eyes
  };
  // a fixed hanger: two plates off the rail's underside straddling the eye, the pin through them
  const hanger = (P, x, yEye, z, dx, yBottom) => {
    for (const s of [-1, 1]) box(P, 0.008, yRailBottom - yBottom, 0.08, x + s * dx, (yRailBottom + yBottom) / 2, z, M.frame);
    cylX(P, 0.009, 2 * dx + 0.016, x, yEye, z, M.frame, 12);
  };
  // a shackle: a bracket on the rail carries the upper pin, two links hang the eye from it
  const shackle = (P, x, yEye, z, yPin, dxBracket, dxLink) => {
    const onSide = yPin > yRailBottom - 0.03; // the pin level with the rail: the bracket plates bolt to its sides
    for (const s of [-1, 1]) {
      box(P, 0.008, onSide ? 0.06 : yRailBottom - yPin + 0.03, 0.08, x + s * dxBracket, onSide ? yPin : (yRailBottom + yPin) / 2 - 0.015, z, M.frame);
      box(P, 0.006, yPin - yEye + 0.06, 0.04, x + s * dxLink, (yPin + yEye) / 2, z, M.frame);
    }
    for (const yy of [yEye, yPin]) cylX(P, 0.009, 2 * dxBracket + 0.02, x, yy, z, M.frame, 12);
    cylX(P, 0.013, 2 * dxLink - 0.008, x, yPin, z, M.rubber, 12); // the upper bushing between the links
  };
  // a telescopic shock between two eyes: the cup and body from the lower eye, the rod up to the upper
  const shock = (P, lo, hi) => {
    const a = new V3(...lo);
    const b = new V3(...hi);
    const d = new V3().subVectors(b, a);
    const len = d.length();
    const at = (t) => a.clone().addScaledVector(d, t / len).toArray();
    const lb = Math.min(0.3, len * 0.55); // the body ends a little past half way, the rod runs on to just short of the upper eye
    rod(P, at(0.03), at(0.065), 0.016, M.suShock, 20);
    rod(P, at(0.065), at(lb), 0.022, M.suShock, 24);
    rod(P, at(lb - 0.01), at(lb + 0.04), 0.018, M.suShock, 20); // the dust cap
    rod(P, at(lb), at(len - 0.025), 0.006, M.suRod, 12);
    for (const p of [a, b]) cylX(P, 0.016, 0.03, p.x, p.y, p.z, M.rubber, 16); // the eye bushings
  };
  const bumpStop = (P, x, z, h = 0.036) => {
    box(P, 0.07, 0.012, 0.06, x, yRailBottom - 0.006, z, M.frame);
    box(P, 0.06, h, 0.05, x, yRailBottom - 0.012 - h / 2, z, M.rubber);
  };
  // a U-bolt round a tube of radius rT at (x, yT, z): two legs dz apart and the bend over (dir +1) or under (dir −1) the tube,
  // the nuts at yNut
  const uBolt = (P, x, yT, z, rT, legTop, legBottom, dir, yNut) => {
    for (const dz of [-rT, rT]) box(P, 0.012, legTop - legBottom, 0.012, x, (legTop + legBottom) / 2, z + dz, M.steelDark);
    const g = new THREE.TorusGeometry(rT, 0.006, 8, 18, Math.PI);
    if (dir < 0) g.rotateZ(Math.PI);
    g.rotateY(Math.PI / 2);
    place(add(P, g, M.steelDark), x, yT, z);
    for (const dz of [-rT, rT]) cylY(P, 0.009, 0.008, x, yNut, z + dz, M.steelDark, 6);
  };
  const rTube = 0.045; // the axle tubes' radius, where the U-bolts wrap them

  // ============================================================ rear: spring under axle
  {
    const S = SUSP_SPEC.rear;
    const z = L.ZR;
    const yMain = 0.275;
    const P = {main: part('rMainLeaf', [0, -0.2, -0.2]), leaves: part('rLeaves', [0, -0.38, -0.2]), clips: part('rClips', [0, -0.52, -0.2]), bushes: part('rBushes', [0, 0.1, -0.45])};
    const hg = part('rHanger', [0, 0.35, 0.3]);
    const sk = part('rShackle', [0, 0.35, -0.45]);
    const seat = part('rSeat', [0, -0.1, 0.3]);
    const ub = part('rUBolts', [0, 0.4, 0]);
    const pl = part('rPlate', [0, -0.7, 0]);
    const sh = part('rShocks', [0, 0.35, -0.35]);
    const sm = part('rShockMounts', [0, 0.55, -0.35]);
    const bs = part('rBumpStops', [0, 0.35, 0.1]);
    for (const s of [-1, 1]) {
      const x = s * railX;
      pack(P, x, yMain, z, S);
      hanger(hg, x, 0.355, z + 0.625, 0.038, 0.325);
      shackle(sk, x, 0.355, z - 0.625, 0.455, 0.044, 0.036);
      box(seat, 0.08, 0.02, 0.14, x, L.TR - rTube + 0.004 - 0.005, z, M.iron); // the seat between the tube's underside and the main leaf
      const yPlate = yMain - T * S.leaves - 0.008;
      for (const dx of [-0.035, 0.035]) uBolt(ub, x + dx, L.TR, z, rTube, L.TR, yPlate - 0.014, +1, yPlate - 0.011);
      box(pl, 0.16, 0.014, 0.14, x + s * 0.03, yPlate, z, M.iron); // the plate under the pack
      box(pl, 0.03, 0.006, 0.03, s * 0.5, yPlate + 0.01, z - 0.06, M.iron); // the shock eye's seat on its outer end
      shock(sh, [s * 0.5, yPlate + 0.028, z - 0.06], [s * 0.49, 0.6, z - 0.3]);
      box(sm, 0.012, 0.05, 0.05, s * (railX + 0.041), 0.6, z - 0.3, M.frame); // the upper mount: a plate on the rail's side
      cylX(sm, 0.008, 0.056, s * (railX + 0.071), 0.6, z - 0.3, M.frame, 12); // its pin through the shock's eye
      bumpStop(bs, x, z);
    }
  }

  // ============================================================ front: spring over axle, the stabilizer bar ahead of it
  {
    const S = SUSP_SPEC.front;
    const {y, z} = L.fDiff;
    const yMain = y + 0.08; // the pack 22 mm above the tube's top on the perch, so the tie rod (hung under the knuckle arms) passes under it
    const P = {main: part('fMainLeaf', [0, -0.18, 0.2]), leaves: part('fLeaves', [0, -0.36, 0.2]), clips: part('fClips', [0, -0.5, 0.2]), bushes: part('fBushes', [0, 0.12, 0.45])};
    const hg = part('fHanger', [0, 0.35, 0.45]);
    const sk = part('fShackle', [0, 0.35, -0.25]);
    const pe = part('fPerch', [0, -0.05, -0.35]);
    const ub = part('fUBolts', [0, 0.4, 0]);
    const pl = part('fPlate', [0, 0.22, 0]);
    const sh = part('fShocks', [0, 0.35, -0.35]);
    const sm = part('fShockMounts', [0, 0.55, -0.35]);
    const bs = part('fBumpStops', [0, 0.35, 0.1]);
    const yPlate = yMain + 0.032 + 0.01; // the plate on the main leaf's top
    for (const sx of [-1, 1]) {
      const x = sx * railX;
      pack(P, x, yMain, z, S);
      hanger(hg, x, yMain + 0.035, z + 0.6, 0.036, 0.435);
      shackle(sk, x, yMain + 0.035, z - 0.6, 0.585, 0.052, 0.045);
      box(pe, 0.08, 0.024, 0.14, x, y + 0.05, z, M.iron); // the perch, welded on the tube's top
      for (const dx of [-0.035, 0.035]) uBolt(ub, x + dx, y, z, rTube, yPlate + 0.024, y - rTube, -1, yPlate + 0.014);
      box(pl, 0.16, 0.02, 0.14, x + sx * 0.03, yPlate, z, M.iron); // the plate on the pack
      box(pl, 0.03, 0.006, 0.03, sx * 0.5, yPlate - 0.012, z - 0.075, M.iron); // the shock eye's seat off the plate's rear edge
      shock(sh, [sx * 0.5, yPlate + 0.008, z - 0.09], [sx * 0.49, 0.7, z - 0.28]); // behind the plate's end, under the knuckle arm's end; up to the mount on the rail's side
      box(sm, 0.012, 0.08, 0.05, sx * (railX + 0.041), 0.68, z - 0.28, M.frame); // the upper mount: a plate on the rail's side, under the steering shaft
      cylX(sm, 0.008, 0.056, sx * (railX + 0.071), 0.7, z - 0.28, M.frame, 12);
      bumpStop(bs, x, z + 0.12, 0.016); // a short block: the main leaf's top runs 20 mm under the rail here
    }
    // the stabilizer bar: Ø24 across under the rails ahead of the axle, its arms sweeping back and down to the links on
    // the spring plates' outer ends (the bar's run and the links' length are the model's: the manual's figure shows the
    // bushings on the frame and the links to the spring seats, not the dimensions)
    const sb = part('stabBar', [0, -0.3, 0.45]);
    const su = part('stabBushes', [0, 0.05, 0.6]);
    const sl = part('stabLinks', [0, -0.35, 0.25]);
    const zB = z + 0.36;
    const yB = yRailBottom - 0.026;
    const END = (s) => [s * 0.53, yPlate - 0.1, z + 0.12];
    const path = [END(-1), [-0.53, yB - 0.02, zB - 0.12], [-0.5, yB, zB - 0.04], [-0.44, yB, zB], [0.44, yB, zB], [0.5, yB, zB - 0.04], [0.53, yB - 0.02, zB - 0.12], END(1)];
    const curve = new THREE.CatmullRomCurve3(path.map((p) => new V3(...p)), false, 'centripetal');
    add(sb, new THREE.TubeGeometry(curve, 96, 0.012, 12, false), M.suStab);
    for (const s of [-1, 1]) {
      const e = END(s);
      cylX(sb, 0.014, 0.02, e[0], e[1], e[2], M.suStab, 12); // the flattened eye at each end
      cylX(su, 0.026, 0.044, s * railX, yB, zB, M.rubber, 16); // the bushing round the bar under the rail
      box(su, 0.05, 0.004, 0.064, s * railX, yRailBottom - 0.002, zB, M.frame); // the bracket plate against the rail's underside
      for (const dz of [-0.032, 0.032]) box(su, 0.05, 0.03, 0.004, s * railX, yB, zB + dz, M.frame); // its straps down round the bushing
      const top = [s * 0.53, yPlate - 0.012, z + 0.12];
      rod(sl, e, top, 0.006, M.steelDark, 10); // the link, up to the plate's outer end
      for (const [p, dy] of [[e, 0.012], [e, -0.012], [top, 0.012], [top, -0.012]]) cylY(sl, 0.011, 0.008, p[0], p[1] + dy, p[2], M.rubber, 12); // the bushings and washers either side of each eye
      cylY(sl, 0.007, 0.006, top[0], top[1] + 0.022, top[2], M.steelDark, 6); // the nut on top
    }
  }

  // every mesh carries its part's key; the parts remember where they stand
  for (const p of parts) {
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `u:${p.key}`;
    });
    p.base.copy(p.g.position);
  }

  /** st: {explode 0..1} */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) p.g.position.copy(p.base).addScaledVector(p.ex, k);
  };
  return {root, parts, byKey, update};
}
