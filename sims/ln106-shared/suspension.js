// The LN106's suspension, part by part: leaf-sprung live axles front and rear, both springs OVER the axle, as the EPC
// (group 4803 front spring & shock absorber, drawing 480328C; group 4804 rear, drawing MC G542-E; LN106-PRMRS rows,
// December 2026) and the 1993 Pickup manual's SA section draw them. Each pack: the main leaf with its two eyes on top,
// the shorter leaves nested under it (front No.2–5, rear No.2–7), silencer pads, clips and a centre bolt whose head
// seats in the perch welded on the axle tube's top; rubber bushings in the eyes; the front eye in a fixed hanger off
// the rail, the rear eye on a shackle. Two U-bolts per spring, one ahead of the tube and one behind, loop over the pack
// and clamp the spring support seat ("U-bolt seat") under the tube; the shock's lower eye is on that seat's ear, the
// shock leans up behind the axle to a bracket on the rail's side. Bump stops: a tall bumper on the pack by the U-bolts
// and a small one on the frame. No stabilizer bar on this vehicle (every bar, bush, bracket and link row reads "does
// not apply" at 1995-08 and 1997-08); instead a single torque rod from a bracket on the front axle housing back to a
// frame bracket resists axle wind-up (its side is the model's: the EPC lists one rod and no side).
// Frame: the truck's (+x right, +y up, +z forward, ground y = 0); every part is a group tagged `u:<key>` with a
// base position and an explode vector; update(st) sets the parts apart with st.explode. The springs are static:
// the model has no suspension travel, the axles stay at ride height.
import * as THREE from 'three';
import {smoother} from './gearbox.js';

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);

// key, Turkish name, English name; front then rear, frame to axle
export const SUSP_PARTS = [
  ['fMainLeaf', 'Ön ana yaprak No.1 (iki gözlü), 2×', 'Front main leaf No.1 (two eyes), 2×'],
  ['fLeaves', 'Ön alt yapraklar No.2–5, 2 takım', 'Front shorter leaves No.2–5, 2 sets'],
  ['fClips', 'Ön yaprak kelepçeleri, susturucu pedler ve merkez cıvataları', 'Front leaf clips, silencer pads & centre bolts'],
  ['fBushes', 'Ön yay göz burçları (kauçuk), 4×', 'Front spring eye bushings (rubber), 4×'],
  ['fHanger', 'Ön sabit askılar (şasi) ve pim takımları, 2×', 'Front fixed hangers (frame) & pin kits, 2×'],
  ['fShackle', 'Ön küpeler: plakalar, pimler ve burçlar, 2×', 'Front shackles: plates, pins & bushings, 2×'],
  ['fPerch', 'Ön yay oturakları (aks borusunun üstüne kaynaklı), 2×', 'Front spring perches (welded on the axle tube\'s top), 2×'],
  ['fUBolts', 'Ön U cıvatalar (paketin üstünden dolanır), 4× ve somunları', 'Front U-bolts (looping over the pack), 4× & nuts'],
  ['fPlate', 'Ön yay destek oturakları (aks borusunun altında) ve amortisör alt kulakları, 2×', 'Front spring support seats (under the axle tube) & shock lower mounts, 2×'],
  ['fShocks', 'Ön amortisörler (teleskopik), 2×', 'Front shock absorbers (telescopic), 2×'],
  ['fShockMounts', 'Ön amortisör üst braketleri (şasi), pimleri ve yastıkları, 2×', 'Front shock upper brackets (frame), pins & cushions, 2×'],
  ['fBumpStops', 'Ön takozlar: yay üstü No.1 ve şasi No.2, 2×2', 'Front bump stops: No.1 on the spring, No.2 on the frame, 2×2'],
  ['tRod', 'Tork çubuğu (aks gövdesinden şasiye) ve burçları', 'Torque rod (axle housing to frame) & bushes'],
  ['tRodBrackets', 'Tork çubuğu braketleri: aks gövdesi ve şasi, cıvataları', 'Torque rod brackets: axle housing & frame, bolts'],
  ['rMainLeaf', 'Arka ana yaprak No.1 (iki gözlü), 2×', 'Rear main leaf No.1 (two eyes), 2×'],
  ['rLeaves', 'Arka alt yapraklar No.2–7, 2 takım', 'Rear shorter leaves No.2–7, 2 sets'],
  ['rClips', 'Arka yaprak kelepçeleri, susturucu pedler ve merkez cıvataları', 'Rear leaf clips, silencer pads & centre bolts'],
  ['rBushes', 'Arka yay göz burçları (kauçuk), 4×', 'Rear spring eye bushings (rubber), 4×'],
  ['rHanger', 'Arka sabit askılar (şasi, öndeki göz) ve pim takımları, 2×', 'Rear fixed hangers (frame, front eye) & pin kits, 2×'],
  ['rShackle', 'Arka küpeler (arkadaki göz): braket No.4, plakalar, pimler ve burçlar, 2×', 'Rear shackles (rear eye): bracket No.4, plates, pins & bushings, 2×'],
  ['rSeat', 'Arka yay oturakları (aks borusunun üstüne kaynaklı), 2×', 'Rear spring seats (welded on the axle tube\'s top), 2×'],
  ['rUBolts', 'Arka U cıvatalar (paketin üstünden dolanır), 4× ve somunları', 'Rear U-bolts (looping over the pack), 4× & nuts'],
  ['rPlate', 'Arka U cıvata oturakları (aks borusunun altında) ve amortisör alt kulakları, 2×', 'Rear U-bolt seats (under the axle tube) & shock lower mounts, 2×'],
  ['rShocks', 'Arka amortisörler (teleskopik), 2×', 'Rear shock absorbers (telescopic), 2×'],
  ['rShockMounts', 'Arka amortisör üst braketleri (şasi), cıvataları ve burçları, 2×', 'Rear shock upper brackets (frame), bolts & bushings, 2×'],
  ['rBumpStops', 'Arka takozlar: yay üstü tampon ve şasi dayanağı, 2×2', 'Rear bump stops: spring bumper & frame stopper, 2×2'],
];

// the leaf counts under the main leaf (the pack = these + the main leaf: front 5-leaf, rear 7-leaf per the EPC), the
// stack's thickness per leaf, the eye-to-eye lengths (the model's: not found) and the camber at ride height (loaded, nearly flat)
export const SUSP_SPEC = {front: {leaves: 4, len: 1.2, camber: 0.012}, rear: {leaves: 6, len: 1.25, camber: 0.004}, leafT: 0.008, mainT: 0.016, width: 0.06};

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
  const TM = SUSP_SPEC.mainT;
  const W = SUSP_SPEC.width;
  const rTubeF = 0.045; // the axle tubes' radius at the springs: the front housing's tubes
  const rTubeR = 0.05; // the rear housing's, thicker
  const rEye = 0.021;
  const eyeY = (yMain, camber) => yMain + camber + 0.012; // the eye's centre: the main leaf's end rolled up

  // ------------------------------------------------------------ a leaf pack at (x, yMain, z): the main leaf on top, the shorter leaves nested under it
  // on the same curve (camber ∝ length²), the lowest resting on the perch; the eyes at the main leaf's ends, two clips
  // either side of the axle, silencer pads between the leaf ends, the centre bolt through the stack
  const pack = (P, x, yMain, z, spec) => {
    const {len, camber, leaves: n} = spec;
    add(P.main, leafGeo(len, camber, TM, W), M.iron).position.set(x, yMain, z);
    const yE = eyeY(yMain, camber);
    for (const sz of [-1, 1]) cylX(P.main, rEye, W + 0.002, x, yE, z + (sz * len) / 2, M.iron, 20); // the eyes
    const halfLen = [];
    for (let i = 0; i < n; i++) {
      const l = len * (1 - (0.72 * (i + 1)) / (n + 1));
      halfLen.push(l / 2);
      add(P.leaves, leafGeo(l, camber * (l / len) ** 2, T, W), M.iron).position.set(x, yMain - T * (i + 1), z);
      if (i < n - 1) for (const sz of [-1, 1]) box(P.clips, W - 0.01, 0.003, 0.03, x, yMain - T * (i + 1) - 0.0015, z + sz * (l / 2 - 0.02), M.rubber); // the silencer pad under each leaf's end
    }
    for (const sz of [-1, 1]) {
      const zc = 0.35;
      const u = zc / len;
      const reach = halfLen.filter((h) => h >= zc).length; // the leaves long enough to be clipped here
      const top = TM * (1 - 1.6 * u * u) + camber * 4 * u * u;
      const bottom = -T * reach + camber * 4 * u * u * (reach ? 0.6 : 1);
      box(P.clips, W + 0.014, top - bottom + 0.006, 0.014, x, yMain + (top + bottom) / 2, z + sz * zc, M.steelDark);
    }
    cylY(P.clips, 0.004, TM + T * n + 0.02, x, yMain + (TM - T * n) / 2 + 0.004, z, M.steelDark, 8); // the centre bolt through the stack
    cylY(P.clips, 0.007, 0.006, x, yMain - T * n - 0.003, z, M.steelDark, 6); // its head under the pack, in the perch's hole
    cylY(P.clips, 0.006, 0.005, x, yMain + TM + 0.0025, z, M.steelDark, 6); // its nut on top
    for (const sz of [-1, 1]) cylX(P.bushes, 0.013, W + 0.006, x, yE, z + (sz * len) / 2, M.rubber, 14); // the rubber bushings in the eyes
  };
  // a fixed hanger: two plates off the rail's underside straddling the eye, the pin through them
  const hanger = (P, x, yEye, z, dx) => {
    const yBottom = yEye - 0.03;
    for (const s of [-1, 1]) box(P, 0.008, yRailBottom - yBottom, 0.08, x + s * dx, (yRailBottom + yBottom) / 2, z, M.frame);
    cylX(P, 0.009, 2 * dx + 0.016, x, yEye, z, M.frame, 12);
  };
  // a shackle: a bracket on the rail's outer face and underside carries the upper pin through the rail's web (the
  // inner side stays clear for the lines clipped along the rail's inner face), two links hugging the eye hang it
  const shackle = (P, x, sx, yEye, z, yPin) => {
    const dxLink = W / 2 + 0.004;
    box(P, 0.008, 0.09, 0.08, x + sx * 0.039, yPin + 0.02, z, M.frame); // the bracket plate on the rail's outer face
    box(P, 0.08, 0.008, 0.08, x, yRailBottom - 0.004, z, M.frame); // its foot under the rail
    for (const s of [-1, 1]) box(P, 0.006, yPin - yEye + 0.06, 0.04, x + s * dxLink, (yPin + yEye) / 2, z, M.frame);
    cylX(P, 0.009, 0.1, x + sx * 0.012, yPin, z, M.frame, 12); // the upper pin, through the web to the outer plate
    cylX(P, 0.009, 2 * dxLink + 0.02, x, yEye, z, M.frame, 12); // the lower pin through the eye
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
  // a square U-bolt over the pack at z: the bar across the top, two legs down outside the spring's sides to the seat, the nuts under it
  const uBolt = (P, x, yTop, yNut, z) => {
    const dx = W / 2 + 0.009;
    box(P, 2 * dx + 0.012, 0.012, 0.012, x, yTop, z, M.steelDark);
    for (const s of [-1, 1]) box(P, 0.012, yTop - yNut + 0.012, 0.012, x + s * dx, (yTop + yNut) / 2, z, M.steelDark);
    for (const s of [-1, 1]) cylY(P, 0.01, 0.01, x + s * dx, yNut, z, M.steelDark, 6);
  };
  // the seat under the tube the U-bolts clamp, with the ear for the shock's lower eye at its outer rear corner
  const seatUnder = (P, x, sx, ySeat, z, zEar) => {
    box(P, 2 * (W / 2 + 0.022), 0.016, 0.15, x, ySeat, z, M.iron);
    box(P, 0.05, 0.012, 0.07, sx * 0.47, ySeat, zEar + 0.02, M.iron); // the ear out and back to the shock's eye
  };
  // a bump stop on the pack (a bracket plate and a rubber block up to just under the rail) and a small one on the frame
  const bumpOnPack = (P, x, yTop, z, h) => {
    box(P, 0.07, 0.006, 0.05, x, yTop + 0.003, z, M.frame);
    box(P, 0.055, h, 0.045, x, yTop + 0.006 + h / 2, z, M.rubber);
  };
  const bumpOnFrame = (P, x, z) => {
    box(P, 0.05, 0.006, 0.05, x, yRailBottom - 0.003, z, M.frame);
    box(P, 0.04, 0.02, 0.04, x, yRailBottom - 0.016, z, M.rubber);
  };

  // ============================================================ front: spring over axle, the torque rod behind it
  {
    const S = SUSP_SPEC.front;
    const {y, z} = L.fDiff;
    const rTube = rTubeF;
    const yPerchTop = y + rTube + 0.017; // the perch: thick enough to lift the pack's lowest leaf over the tie rod ends' sleeves
    const yMain = yPerchTop + T * S.leaves; // the lowest leaf on the perch
    const yTop = yMain + TM; // the main leaf's top at the centre
    const yE = eyeY(yMain, S.camber);
    const ySeat = y - rTube - 0.008; // the spring support seat against the tube's underside
    const P = {main: part('fMainLeaf', [0, 0.22, 0.2]), leaves: part('fLeaves', [0, -0.32, 0.2]), clips: part('fClips', [0, -0.5, 0.2]), bushes: part('fBushes', [0, 0.12, 0.45])};
    const hg = part('fHanger', [0, 0.35, 0.45]);
    const sk = part('fShackle', [0, 0.35, -0.25]);
    const pe = part('fPerch', [0, -0.12, -0.3]);
    const ub = part('fUBolts', [0, 0.45, 0]);
    const pl = part('fPlate', [0, -0.55, 0]);
    const sh = part('fShocks', [0, 0.35, -0.35]);
    const sm = part('fShockMounts', [0, 0.55, -0.35]);
    const bs = part('fBumpStops', [0, 0.5, 0.1]);
    for (const sx of [-1, 1]) {
      const x = sx * railX;
      pack(P, x, yMain, z, S);
      hanger(hg, x, yE, z + S.len / 2, 0.036);
      shackle(sk, x, sx, yE, z - S.len / 2, 0.56);
      box(pe, 0.07, 0.017, 0.1, x, y + rTube + 0.0085, z, M.iron); // the perch, welded on the tube's top
      for (const dz of [-1, 1]) uBolt(ub, x, yTop + 0.012, ySeat - 0.012, z + dz * (rTube + 0.013)); // ahead of and behind the tube
      seatUnder(pl, x, sx, ySeat, z, z - 0.09);
      shock(sh, [sx * 0.47, ySeat - 0.012, z - 0.09], [sx * 0.47, 0.69, z - 0.22]); // from the seat's ear under the axle, steeply up behind it (ahead of the knuckle arm's tip) to the mount on the rail's side
      box(sm, 0.012, 0.06, 0.05, sx * (railX + 0.041), 0.665, z - 0.22, M.frame); // the upper mount: a plate on the rail's side, under the brake tube on the rail's top edge
      cylX(sm, 0.008, 0.07, sx * (railX + 0.07), 0.69, z - 0.22, M.frame, 12);
      bumpOnPack(bs, x, yTop + 0.018, z, Math.max(0.012, yRailBottom - yTop - 0.03)); // No.1 on the pack between the U-bolts, up to under the rail
      bumpOnFrame(bs, x, z - 0.3); // No.2 on the rail behind the shock bracket, clear of the tie rod ends' swing
    }
    // the torque rod: one, from a bracket on the axle housing's top just inboard of the left spring back and up to a
    // bracket on the left rail's inner face (its side and length are the model's)
    const tr = part('tRod', [0, -0.3, -0.3]);
    const tb = part('tRodBrackets', [0, 0.3, 0]);
    // its run: from a bracket on the housing's top just inboard of the left spring straight back to a bracket hanging under
    // the left rail's inner edge, inboard of the engine mount's frame bracket and above the tie rod ends' swing
    const A = [-0.3, y + rTube + 0.04, z - 0.02];
    const B = [-0.3, 0.49, z - 0.42];
    rod(tr, A, B, 0.012, M.steelDark, 14);
    for (const p of [A, B]) {
      cylX(tr, 0.022, 0.03, p[0], p[1], p[2], M.steelDark, 16); // the rod's eyes
      cylX(tr, 0.015, 0.034, p[0], p[1], p[2], M.rubber, 14); // the bushes pressed into them
    }
    box(tb, 0.05, 0.012, 0.05, A[0], y + rTube + 0.006, A[2] + 0.01, M.iron); // the housing bracket's foot, on the tube's top
    for (const s of [-1, 1]) box(tb, 0.006, 0.06, 0.06, A[0] + s * 0.02, A[1] - 0.008, A[2], M.iron); // its two ears round the eye
    box(tb, 0.14, 0.006, 0.08, -0.35, yRailBottom - 0.003, B[2], M.frame); // the frame bracket's foot: under the rail and reaching inboard past the engine mount's bracket
    for (const s of [-1, 1]) box(tb, 0.006, yRailBottom - B[1] + 0.03, 0.06, B[0] + s * 0.02, (yRailBottom + B[1]) / 2 - 0.015, B[2], M.frame); // its ears hanging round the eye
    for (const p of [A, B]) cylX(tb, 0.008, 0.06, p[0], p[1], p[2], M.steelDark, 10); // the through bolts
  }

  // ============================================================ rear: spring over axle
  {
    const S = SUSP_SPEC.rear;
    const z = L.ZR;
    const y = L.TR;
    const rTube = rTubeR;
    const ySeatTop = y + rTube + 0.012;
    const yMain = ySeatTop + T * S.leaves;
    const yTop = yMain + TM;
    const yE = eyeY(yMain, S.camber);
    const yUnder = y - rTube - 0.008; // the U-bolt seat against the tube's underside
    const P = {main: part('rMainLeaf', [0, 0.22, -0.2]), leaves: part('rLeaves', [0, -0.32, -0.2]), clips: part('rClips', [0, -0.5, -0.2]), bushes: part('rBushes', [0, 0.12, -0.45])};
    const hg = part('rHanger', [0, 0.35, 0.3]);
    const sk = part('rShackle', [0, 0.35, -0.45]);
    const seat = part('rSeat', [0, -0.12, 0.3]);
    const ub = part('rUBolts', [0, 0.45, 0]);
    const pl = part('rPlate', [0, -0.55, 0]);
    const sh = part('rShocks', [0, 0.35, -0.35]);
    const sm = part('rShockMounts', [0, 0.55, -0.35]);
    const bs = part('rBumpStops', [0, 0.5, 0.1]);
    for (const s of [-1, 1]) {
      const x = s * railX;
      pack(P, x, yMain, z, S);
      hanger(hg, x, yE, z + S.len / 2, 0.038);
      shackle(sk, x, s, yE, z - S.len / 2, 0.56);
      box(seat, 0.07, 0.012, 0.1, x, y + rTube + 0.006, z, M.iron); // the seat, welded on the tube's top
      for (const dz of [-1, 1]) uBolt(ub, x, yTop + 0.012, yUnder - 0.012, z + dz * (rTube + 0.013));
      seatUnder(pl, x, s, yUnder, z, z - 0.11);
      shock(sh, [s * 0.47, yUnder - 0.012, z - 0.11], [s * 0.47, 0.6, z - 0.3]);
      box(sm, 0.012, 0.05, 0.05, s * (railX + 0.041), 0.6, z - 0.3, M.frame); // the upper mount: a plate on the rail's side
      cylX(sm, 0.008, 0.07, s * (railX + 0.07), 0.6, z - 0.3, M.frame, 12); // its bolt through the shock's eye
      bumpOnPack(bs, x, yTop + 0.018, z, Math.max(0.012, yRailBottom - yTop - 0.03)); // the spring bumper by the U-bolts
      bumpOnFrame(bs, x, z + 0.2); // the frame-side stopper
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
