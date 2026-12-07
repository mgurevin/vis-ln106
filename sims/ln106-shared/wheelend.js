// One wheel end of the LN106, built from code in metres in a local frame: +x outboard, +y up, +z forward (the left
// side is this assembly mirrored). Every part is its own group with a bilingual name, an explode offset and a label
// point, so a visitor can pick a wheel, pull it apart along its axis and read each piece.
//
// Front (leaf-sprung live axle, closed knuckle): the inner axle shaft, the Birfield joint (bell, cage, six balls,
// inner race) inside the swivel ball, the kingpin trunnion bearings, the steering knuckle with its arm, the spindle,
// dust shield, oil seal, inner and outer tapered-roller wheel bearings, the hub with six studs, the ventilated brake
// disc, the fixed four-piston caliper with its pads, the hub nut and lock washer, the manual free-wheeling hub (body,
// inner hub on the axle splines, clutch ring, spring, dial), the rim, wheel nuts and tyre.
// Rear (semi-floating): the axle shaft with its flange and studs, the ball bearing pressed on it behind a retainer
// collar, the oil seal, the housing end flange, the bearing retainer plate, the brake backing plate, leading and
// trailing shoes with their linings, the wheel cylinder, return springs, the adjuster, the hand-brake lever, the
// drum, rim, nuts and tyre.
import * as THREE from 'three';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const PCD = 0.1397 / 2; // 6 × 139.7 mm

// ------------------------------------------------------------ geometry helpers (all about the x axis)
// a lathe about the x axis from (r, x) points
const latheX = (pts, seg = 48, phiStart = 0, phiLength = Math.PI * 2) => {
  const g = new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), seg, phiStart, phiLength);
  g.rotateZ(-Math.PI / 2);
  return g;
};
// a ring (tube) from rIn to rOut, w wide, centred on x = 0
const ringX = (rIn, rOut, w, seg = 48) => latheX([[rIn, -w / 2], [rOut, -w / 2], [rOut, w / 2], [rIn, w / 2], [rIn, -w / 2]], seg);
// a solid disc / cylinder along x
const cylX = (r, w, seg = 48) => {
  const g = new THREE.CylinderGeometry(r, r, w, seg);
  g.rotateZ(-Math.PI / 2);
  return g;
};
// a coil spring along x
const helixX = (r, wire, turns, len, seg = 160) => {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const a = u * turns * TAU;
    pts.push(new V3(u * len, Math.cos(a) * r, Math.sin(a) * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, wire, 8, false);
};
// a toothed ring: a ring with n teeth standing outward (out = true) or inward from it
const toothRing = (rIn, rOut, w, n, depth, out = true, seg = 48) => {
  const g = new THREE.Group();
  return {base: ringX(rIn, rOut, w, seg), teeth: (() => {
    const geos = [];
    const m = (TAU * (out ? rOut : rIn)) / n;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const b = new THREE.BoxGeometry(w * 0.9, depth, m * 0.5);
      const r = out ? rOut + depth / 2 - 0.0005 : rIn - depth / 2 + 0.0005;
      b.translate(0, r, 0);
      b.rotateX(a);
      geos.push(b);
    }
    return merge(geos);
  })(), g};
};
function merge(geos) {
  let n = 0;
  for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const idx = [];
  let o = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    const gi = g.index.array;
    for (let i = 0; i < gi.length; i++) idx.push(gi[i] + o);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setIndex(idx);
  return out;
}

// the part names, Turkish first
export const WHEEL_PARTS = {
  front: [
    ['axleInner', 'Aks mili (iç)', 'Inner axle shaft'],
    ['birfield', 'Birfield mafsalı: çan, kafes, 6 bilye, yıldız', 'Birfield joint: bell, cage, 6 balls, star'],
    ['ball', 'Aks başı küresi', 'Swivel ball (axle housing end)'],
    ['ballSeal', 'Küre keçe takımı: keçe, lastik, sac, 8 cıvata', 'Swivel ball seal set: felt, rubber, steel, 8 bolts'],
    ['knucklePlug', 'Aks başı gres tapası', 'Knuckle grease plug'],
    ['grease', 'Küre gres dolgusu', 'Swivel grease charge'],
    ['kingpin', 'Kingpin konik yatakları 17×47, üst / alt', 'Kingpin trunnion bearings 17×47'],
    ['kpShims', 'Kingpin ayar şimleri ve kapak contaları', 'Kingpin shims & cap gaskets'],
    ['knuckle', 'Aks başı (knuckle) ve rot kolu', 'Steering knuckle & steering arm'],
    ['spindle', 'Mil ucu (spindle)', 'Spindle'],
    ['spindleBush', 'Mil ucu burcu, keçesi ve basınç pulu', 'Spindle bushing, seal & thrust washer'],
    ['spindleBolts', 'Mil ucu cıvataları, 6×', 'Spindle bolts, 6×'],
    ['shield', 'Toz sacı', 'Dust shield'],
    ['seal', 'Keçe', 'Oil seal'],
    ['bearingIn', 'İç konik rulman 50×82', 'Inner tapered roller bearing 50×82'],
    ['hub', 'Poyra ve bijonlar', 'Hub & wheel studs'],
    ['disc', 'Havalı fren diski Ø302 × 20', 'Ventilated brake disc Ø302 × 20'],
    ['discBolts', 'Disk cıvataları, 6×', 'Disc bolts, 6×'],
    ['pads', 'Fren balataları', 'Brake pads'],
    ['padPins', 'Balata pimleri, yayları ve şimleri', 'Pad pins, anti-rattle springs & shims'],
    ['caliper', 'Sabit kaliper, 4 × Ø43 piston', 'Fixed caliper, 4 × Ø43 pistons'],
    ['calSeals', 'Piston keçeleri, körükler, hava alma vidası', 'Piston seals, dust boots, bleeder screw'],
    ['calBolts', 'Kaliper bağlantı cıvataları, 2×', 'Caliper mounting bolts, 2×'],
    ['bearingOut', 'Dış konik rulman 45×73', 'Outer tapered roller bearing 45×73'],
    ['hubNut', 'Ayar somunu, yıldız kilit pulu, kilit somunu', 'Adjusting nut, star lock washer, lock nut'],
    ['stub', 'Aks mili ucu (30 freze)', 'Axle stub, 30 splines'],
    ['lockInner', 'İç göbek (aks frezesinde)', 'Inner hub on the axle splines'],
    ['snapRing', 'Aks ucu segmanı', 'Axle shaft snap ring'],
    ['lockRing', 'Kavrama bileziği, dış dişli, kayar', 'Clutch ring, external teeth, slides'],
    ['lockSpring', 'Baskı yayı', 'Compression spring'],
    ['lockGasket', 'Poyra kilidi contaları: gövde ve kapak', 'Locking hub gaskets: body & cover'],
    ['lockBody', 'Kilitli poyra gövdesi, iç dişli', 'Locking hub body, internal teeth'],
    ['lockNuts', 'Gövde konik pul ve somunları, 6×', 'Body cone washers & nuts, 6×'],
    ['dial', 'Kapak ve kumanda kadranı (kam)', 'Cover & control handle (cam) FREE / LOCK'],
    ['coverBolts', 'Kapak cıvataları M6, 6×', 'Cover bolts M6, 6×'],
    ['rim', 'Jant 16×6', 'Steel rim 16×6'],
    ['nuts', 'Bijon somunları', 'Wheel nuts'],
    ['tyre', 'Lastik 205R16', 'Tyre 205R16'],
  ],
  rear: [
    ['axleShaft', 'Aks mili (yarı yüzer)', 'Semi-floating axle shaft'],
    ['seal', 'Keçe', 'Oil seal'],
    ['housing', 'Aks kovanı flanşı', 'Axle housing end flange'],
    ['bearing', 'Bilyalı rulman 40×90×23', 'Ball bearing 40×90×23, pressed on'],
    ['collar', 'Tutucu bilezik (sıkı geçme) ve segman', 'Retainer collar, interference fit, snap ring'],
    ['outerSeal', 'Dış keçe (tutucu plakada)', 'Outer oil seal (in the retainer plate)'],
    ['retainer', 'Tutucu plaka', 'Bearing retainer plate'],
    ['plateNuts', 'Tutucu plaka somunları, 4×', 'Retainer plate nuts, 4×'],
    ['bpGasket', 'Fren tablası contası', 'Backing plate gasket'],
    ['backing', 'Fren tablası', 'Brake backing plate'],
    ['shoes', 'Öncü / izleyici pabuç ve balata 295 × 50', 'Leading / trailing shoes & linings 295 × 50'],
    ['holdDown', 'Pabuç tutma pimleri, yayları ve kapakları', 'Shoe hold-down pins, springs & cups'],
    ['cylinder', 'Fren merkezi Ø22.2, çift piston', 'Wheel cylinder Ø22.2, twin piston'],
    ['wcSeals', 'Fren merkezi lastikleri, körükleri, hava alma vidası', 'Wheel cylinder cups, boots, bleeder screw'],
    ['springs', 'Geri getirme yayları', 'Return springs'],
    ['adjuster', 'Ayar çubuğu ve yıldız çarkı', 'Adjuster strut & star wheel'],
    ['handbrake', 'El freni kolu ve teli', 'Hand-brake lever & cable'],
    ['flange', 'Aks flanşı ve bijonlar', 'Axle flange & wheel studs'],
    ['drum', 'Fren kampanası Ø295', 'Brake drum Ø295'],
    ['rim', 'Jant 16×6', 'Steel rim 16×6'],
    ['nuts', 'Bijon somunları', 'Wheel nuts'],
    ['tyre', 'Lastik 205R16', 'Tyre 205R16'],
  ],
};

/**
 * front: true for a front wheel end; M: the truck's materials; HOUSE: the housing materials (glass in the x-ray).
 * Returns {root, parts, byKey, hit, update}. The caller places root at the wheel centre and mirrors the left side
 * with scale.x = -1.
 */
/**
 * the front knuckle's geometry the steering linkage (steering.js) builds on, in a wheel end's own frame (+x
 * outboard, +z forward, metres from the wheel centre): BX the swivel (kingpin axis) x; the knuckle arm's tie-rod
 * ball a inboard and b behind the kingpin axis, h above the axle centre. a/b set the Ackermann trapezoid (see
 * SPEC.steer.trapezoid in kin.js). The left arm has a second branch for the drag link: its boss ad inboard and bd
 * behind the kingpin, hd above the axle centre (it rises over the spring plate and U-bolts), the ball drag above
 * that. Pointing mostly inboard (68° off the tie-rod arm's line), this branch keeps a lever for the fore-aft drag
 * link at both locks instead of running toward a dead centre on one of them.
 */
export const KNUCKLE = {BX: -0.13, a: 0.075, b: 0.2, h: 0.075, ad: 0.075, bd: 0.05, hd: 0.155, drag: 0.065}; // h: the arms' bosses sit high enough for the tie rod (hung under them) to pass over the differential's pinion nose

export function buildWheelEnd({front, M, HOUSE, dragArm = false}) {
  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  const names = Object.fromEntries(WHEEL_PARTS[front ? 'front' : 'rear'].map(([k, tr, en]) => [k, {tr, en}]));
  const part = (key, ex, at, spin = 'none', parent = root) => {
    const g = new THREE.Group();
    parent.add(g);
    const p = {key, g, ex: new V3(...ex), at: new V3(...at), spin, tr: names[key].tr, en: names[key].en, base: new V3()};
    parts.push(p);
    byKey[key] ||= p; // a key may own two groups (the Birfield's halves): the first names the label point
    return g;
  };
  const add = (parent, geo, mat, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const pad = new THREE.MeshStandardMaterial({color: '#6b5240', roughness: 0.9, metalness: 0.05});
  const padPlate = new THREE.MeshStandardMaterial({color: '#4a4e55', roughness: 0.6, metalness: 0.4});
  const lining = new THREE.MeshStandardMaterial({color: '#8a7a66', roughness: 0.95, metalness: 0});
  const seal = new THREE.MeshStandardMaterial({color: '#2a2c30', roughness: 0.8, metalness: 0.1});
  const drumMat = new THREE.MeshStandardMaterial({color: '#3d4046', roughness: 0.6, metalness: 0.35});
  const casting = new THREE.MeshStandardMaterial({color: '#9fa3a9', roughness: 0.55, metalness: 0.6, envMapIntensity: 0.5});
  const tyreMat = M.rubber.clone();
  const rimMat = M.rim.clone();
  const glassy = [drumMat, casting, tyreMat, rimMat]; // go to glass in the x-ray so the insides read
  for (const m of glassy) m.userData.solid = {opacity: 1};

  // ------------------------------------------------------------ the wheel, shared by both ends
  // rim: barrel, bead flanges, dished centre plate; the mounting face sits at x = 0.007 against the hub flange
  const RIM_C = -0.018;
  const wheel = {};
  const rimG = part('rim', [0.8, 0, 0], [0.03, 0.12, 0.12], 'wheel');
  const barrel = add(rimG, ringX(0.196, 0.204, 0.152), rimMat);
  barrel.position.x = RIM_C;
  for (const dx of [-0.071, 0.071]) add(rimG, ringX(0.2, 0.217, 0.01), rimMat).position.x = RIM_C + dx;
  const plate = add(rimG, latheX([[0.064, 0.02], [0.1, 0.02], [0.196, 0.05], [0.196, 0.038], [0.1, 0.008], [0.064, 0.008], [0.064, 0.02]], 48), rimMat); // hub-centric bore Ø128, the dish starts at r 100 so the caliper's outer half clears it
  // hand holes read as darker recesses
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + Math.PI / 6;
    const h = add(rimG, cylX(0.022, 0.004, 20), M.iron, false);
    h.position.set(0.015, Math.cos(a) * 0.105, Math.sin(a) * 0.105);
  }
  const tyreG = part('tyre', [0.97, 0, 0], [0.0, 0.3, 0.0], 'wheel');
  const tyre = add(tyreG, latheX([[0.205, -0.0925], [0.3, -0.1025], [0.345, -0.095], [0.365, -0.075], [0.3675, -0.05], [0.3675, 0.05], [0.365, 0.075], [0.345, 0.095], [0.3, 0.1025], [0.205, 0.0925]], 56), tyreMat);
  tyre.position.x = RIM_C;
  for (const dx of [-0.028, 0, 0.028]) {
    const groove = add(tyreG, ringX(0.3665, 0.3695, 0.005, 56), tyreMat, false);
    groove.position.x = RIM_C + dx;
  }
  wheel.hit = [tyre, barrel, plate]; // what a click on the wheel may land on
  const nutsG = part('nuts', [0.67, 0, 0], [0.04, 0.085, 0.0], 'wheel');
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    const n = add(nutsG, new THREE.CylinderGeometry(0.011, 0.011, 0.014, 6), M.steel);
    n.rotation.z = Math.PI / 2;
    n.position.set(0.027, Math.cos(a) * PCD, Math.sin(a) * PCD);
  }

  if (front) {
    // ------------------------------------------------------------ axle, Birfield, swivel ball, kingpins, knuckle
    const BX = KNUCKLE.BX; // the swivel centre
    // the knuckle swivels about the kingpin axis (vertical through the swivel centre): steerG turns by the steer
    // angle, and the offset group inside keeps every part's coordinates in the wheel end's frame
    const steerG = new THREE.Group();
    steerG.position.set(BX, 0, 0);
    root.add(steerG);
    const steered = new THREE.Group();
    steered.position.set(-BX, 0, 0);
    steerG.add(steered);
    wheel.steerG = steerG;
    wheel.steered = steered;
    const ax = part('axleInner', [-0.3, 0, 0], [-0.24, 0.03, 0], 'axle');
    add(ax, cylX(0.016, 0.14, 16), M.steel).position.x = BX - 0.1;
    // the Birfield in two halves: the inner race with its cage and balls stays on the inner shaft's axis; the bell
    // (and the stub out of it) swings with the knuckle — the joint takes the steer angle at the swivel centre
    const bf = part('birfield', [-0.19, 0, 0], [BX, -0.07, 0.0], 'axle');
    wheel.bfInner = bf;
    const bfb = part('birfield', [-0.19, 0, 0], [BX, -0.07, 0.0], 'axle', steered);
    const bell = add(bfb, latheX([[0.0, -0.06], [0.03, -0.06], [0.046, -0.03], [0.05, 0.0], [0.046, 0.025], [0.0, 0.025]], 32), M.steelDark);
    bell.position.x = BX;
    // the cage and the six balls, the inner race on the stub
    add(bf, ringX(0.03, 0.036, 0.03, 32), M.steel).position.x = BX + 0.005;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const b = add(bf, new THREE.SphereGeometry(0.0095, 14, 10), M.steel);
      b.position.set(BX + 0.005, Math.cos(a) * 0.03, Math.sin(a) * 0.03);
    }
    add(bf, cylX(0.024, 0.03, 20), M.steel).position.x = BX + 0.005;
    const ballG = part('ball', [0, 0, 0], [BX, 0.06, 0.08]);
    const ball = add(ballG, new THREE.SphereGeometry(0.078, 32, 20, 0, TAU, 0, Math.PI), casting); // Ø 156 swivel ball
    ball.position.x = BX;
    const bs = part('ballSeal', [-0.06, 0, 0], [BX - 0.09, -0.06, 0.0]);
    add(bs, latheX([[0.05, -0.012], [0.085, -0.012], [0.085, -0.004], [0.05, -0.004], [0.05, -0.012]], 40), seal).position.x = BX - 0.058;
    add(bs, ringX(0.052, 0.087, 0.003), M.steelDark).position.x = BX - 0.072;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      const b = add(bs, new THREE.CylinderGeometry(0.0045, 0.0045, 0.005, 6), M.steel);
      b.rotation.z = Math.PI / 2;
      b.position.set(BX - 0.076, Math.cos(a) * 0.07, Math.sin(a) * 0.07);
    }
    // the grease plug on the knuckle's crown, ahead of the kingpin cap; the grease charge the swivel is packed with
    const kpl = part('knucklePlug', [0, 0.18, 0], [BX, 0.125, 0.05]);
    add(kpl, new THREE.CylinderGeometry(0.0075, 0.0075, 0.014, 12), M.steelDark).position.set(BX, 0.077, 0.05);
    add(kpl, new THREE.BoxGeometry(0.011, 0.008, 0.011), M.steelDark).position.set(BX, 0.088, 0.05);
    const gr = part('grease', [0, 0, 0], [BX, -0.05, 0.0]);
    {
      const rG = 0.072;
      const lvl = 0.02;
      const th0 = Math.acos(lvl / rG);
      add(gr, new THREE.SphereGeometry(rG, 32, 16, 0, TAU, th0, Math.PI - th0), M.grease, false).position.x = BX;
      const top = add(gr, new THREE.CircleGeometry(Math.sqrt(rG * rG - lvl * lvl), 32), M.grease, false);
      top.rotation.x = -Math.PI / 2;
      top.position.set(BX, lvl, 0);
      gr.traverse((m) => {
        if (m.isMesh) m.userData.noPick = true;
      });
    }
    const kp = part('kingpin', [0, 0.14, 0], [BX, 0.135, 0.0]);
    for (const sy of [-1, 1]) {
      const cap = add(kp, new THREE.CylinderGeometry(0.032, 0.032, 0.02, 24), M.steelDark);
      cap.position.set(BX, sy * 0.102, 0);
      const cone = add(kp, new THREE.CylinderGeometry(0.02, 0.026, 0.022, 20), M.steel);
      cone.position.set(BX, sy * 0.068, 0);
    }
    const ks = part('kpShims', [0, 0.2, 0], [BX + 0.02, 0.12, 0.0]);
    for (const sy of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const sh = add(ks, new THREE.CylinderGeometry(0.03, 0.03, 0.0012, 24), i === 1 ? seal : M.steel);
        sh.position.set(BX, sy * (0.0865 + i * 0.0025), 0);
      }
    }
    const kn = part('knuckle', [0, 0, 0], [-0.07, -0.1, 0.08]);
    // the knuckle wraps the outboard half of the ball and carries the spindle flange, the arm and the caliper ears
    const shell = add(kn, latheX([[0.05, -0.062], [0.084, -0.04], [0.086, 0.0], [0.072, 0.035], [0.05, 0.062], [0.05, -0.062]], 40), casting);
    shell.position.x = BX;
    add(kn, ringX(0.025, 0.08, 0.016), casting).position.x = -0.06; // the end wall the spindle bolts to
    // the knuckle arm: from the knuckle's crown rearward and inboard to the tie-rod ball (a inboard, b behind the
    // kingpin), a boss at its end with the taper eye for the tie-rod end's stud (the left arm's boss also carries
    // the drag link's ball on top). The angle sets the Ackermann split between the two wheels in a turn
    const {a: KA, b: KB, h: KH} = KNUCKLE;
    const A0 = new THREE.Vector3(BX - 0.01, 0.1325, -0.01); // from the top of the upper kingpin cap (the arm bolts on over it; its base 0.5 mm above the cap's face), sloping down to the boss
    const B0 = new THREE.Vector3(BX - KA, KH + 0.01, -KB); // down and back to the boss
    const d0 = B0.clone().sub(A0);
    const arm = add(kn, new THREE.BoxGeometry(0.04, 0.04, d0.length() + 0.03), M.iron);
    arm.position.copy(A0).lerp(B0, 0.5);
    arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(A0, B0, new THREE.Vector3(0, 1, 0))); // its section upright (a bare axis-to-axis rotation rolls the square section 45°, dropping a corner into the kingpin cap)
    const boss = add(kn, new THREE.CylinderGeometry(0.024, 0.024, 0.052, 20), M.iron);
    boss.position.set(BX - KA, KH + 0.01, -KB);
    if (dragArm) {
      // the left arm's second branch: from the arm's root it rises inboard over the spring plate to the drag
      // link's boss (ad inboard, bd behind the kingpin, hd up); the drag link's stud comes down into this boss
      const {ad, bd, hd} = KNUCKLE;
      const A = new THREE.Vector3(BX - 0.012, 0.1275, -0.012); // from the same base over the kingpin cap
      const B = new THREE.Vector3(BX - ad, hd, -bd);
      const dir = B.clone().sub(A);
      const br = add(kn, new THREE.BoxGeometry(0.036, 0.03, dir.length() + 0.03), M.iron);
      br.position.copy(A).lerp(B, 0.5);
      br.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(A, B, new THREE.Vector3(0, 1, 0)));
      const boss2 = add(kn, new THREE.CylinderGeometry(0.024, 0.024, 0.052, 20), M.iron);
      boss2.position.set(BX - ad, hd + 0.01, -bd);
    }
    for (const sy of [-1, 1]) {
      const ear = add(kn, new THREE.BoxGeometry(0.02, 0.03, 0.06), casting); // the caliper ears, inboard of the caliper's inner half (the bridge straddles the disc from there)
      ear.position.set(-0.102, sy * 0.04 + 0.03, -0.1);
    }
    // ------------------------------------------------------------ spindle, shield, seal, bearings, hub, disc, brake
    const sp = part('spindle', [0, 0, 0], [0.0, -0.045, 0.0]);
    add(sp, latheX([[0.03, -0.04], [0.032, -0.04], [0.025, -0.028], [0.025, 0.0], [0.0226, 0.0], [0.0226, 0.06], [0.0205, 0.06], [0.0205, -0.04], [0.03, -0.04]], 32), M.steel);
    add(sp, ringX(0.03, 0.078, 0.012), casting).position.x = -0.046;
    const sb = part('spindleBolts', [-0.09, 0, 0], [-0.056, 0.075, 0.03]);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.3;
      const b = add(sb, new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 6), M.steel);
      b.rotation.z = Math.PI / 2;
      b.position.set(-0.056, Math.cos(a) * 0.064, Math.sin(a) * 0.064);
    }
    const sbush = part('spindleBush', [-0.12, 0, 0], [-0.02, 0.03, 0.0]);
    add(sbush, ringX(0.0175, 0.0205, 0.03), M.brass).position.x = 0.04;
    add(sbush, ringX(0.018, 0.024, 0.004), seal).position.x = -0.034;
    add(sbush, ringX(0.018, 0.028, 0.002), M.steelDark).position.x = -0.03;
    const sh = part('shield', [-0.055, 0, 0], [-0.05, 0.15, 0.0]);
    add(sh, latheX([[0.082, -0.067], [0.16, -0.067], [0.16, -0.055], [0.165, -0.055], [0.165, -0.065], [0.082, -0.065], [0.082, -0.067]], 64, 3.997, 5.166), M.aluDark, false); // against the knuckle's face round the spindle flange, its lip short of the disc, notched round the caliper
    const se = part('seal', [0.0, 0, 0], [-0.034, 0.055, 0.0]);
    add(se, ringX(0.035, 0.052, 0.008), seal).position.x = -0.036;
    const bearing = (rIn, rOut, w, x, key, ex, at) => {
      const g = part(key, ex, at, 'wheel');
      add(g, ringX(rIn, rIn + 0.006, w), M.steel).position.x = x;
      add(g, ringX(rOut - 0.006, rOut, w), M.steel).position.x = x;
      const rm = (rIn + rOut) / 2;
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU;
        const r = add(g, new THREE.CylinderGeometry((rOut - rIn) / 2 - 0.004, (rOut - rIn) / 2 - 0.006, w * 0.8, 10), M.steel);
        r.rotation.z = Math.PI / 2;
        r.position.set(x, Math.cos(a) * rm, Math.sin(a) * rm);
      }
      return g;
    };
    bearing(0.025, 0.041, 0.0215, -0.016, 'bearingIn', [0.036, 0, 0], [-0.016, 0.045, 0.0]);
    bearing(0.0226, 0.0367, 0.0196, 0.032, 'bearingOut', [0.22, 0, 0], [0.032, 0.04, 0.0]);
    const hub = part('hub', [0.17, 0, 0], [0.0, 0.09, -0.02], 'wheel');
    add(hub, latheX([[0.042, -0.03], [0.062, -0.03], [0.062, -0.005], [0.088, -0.005], [0.088, 0.007], [0.062, 0.007], [0.062, 0.03], [0.066, 0.03], [0.066, 0.053], [0.048, 0.053], [0.048, 0.07], [0.044, 0.07], [0.044, 0.03], [0.042, 0.02], [0.042, -0.03]], 48), M.alu); // the bore widens past the nut, the shoulder the hub body bolts to at x 0.053
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const st = add(hub, cylX(0.006, 0.05, 10), M.steel);
      st.position.set(0.028, Math.cos(a) * PCD, Math.sin(a) * PCD);
      const stud = add(hub, cylX(0.004, 0.038, 8), M.steel); // the six studs for the locking hub body
      stud.position.set(0.072, Math.cos(a + 0.5) * 0.059, Math.sin(a + 0.5) * 0.059);
    }
    const DX = -0.04; // the disc's mid plane: a deep hat puts the friction ring 4 cm inboard of the hub flange, so the caliper's outer half clears the wheel's centre disc
    const RD = 0.151; // 302 mm rotor
    const disc = part('disc', [0.1, 0, 0], [DX, -RD + 0.01, 0.0], 'wheel');
    for (const dx of [-0.0065, 0.0065]) add(disc, ringX(0.088, RD, 0.007), M.steelDark).position.x = DX + dx;
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU;
      const v = add(disc, new THREE.BoxGeometry(0.006, 0.05, 0.004), M.steelDark, false);
      v.position.set(DX, Math.cos(a) * 0.112, Math.sin(a) * 0.112);
      v.rotation.x = -a;
    }
    add(disc, latheX([[0.085, -0.0465], [0.09, -0.0465], [0.09, -0.006], [0.066, -0.006], [0.066, -0.011], [0.085, -0.011], [0.085, -0.0465]], 40), M.steelDark); // the hat: a 5 mm flange plate 1 mm off the hub flange's inboard face, a thin wall out to the friction ring; its bore 4 mm clear of the hub's boss, the wall 7 mm clear of the spindle flange
    const db = part('discBolts', [0.07, 0, 0], [-0.016, 0.078, 0.02], 'wheel');
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.52;
      const b = add(db, new THREE.CylinderGeometry(0.005, 0.005, 0.007, 6), M.steel);
      b.rotation.z = Math.PI / 2;
      b.position.set(-0.015, Math.cos(a) * 0.076, Math.sin(a) * 0.076); // the heads against the hat's flange plate
    }
    // the caliper, behind the axle, lifted a little above the horizontal
    const PHI = 0.3;
    const calG = part('caliper', [0, 0.05 * Math.sin(PHI), -0.16], [DX, 0.17 * Math.sin(PHI), -0.17 * Math.cos(PHI)]);
    calG.rotation.x = PHI;
    const padG = part('pads', [0, 0.03 * Math.sin(PHI), -0.08], [DX, 0.13 * Math.sin(PHI), -0.125 * Math.cos(PHI)]);
    padG.rotation.x = PHI;
    const RC = 0.125; // the pads' mean radius, in -z of the caliper frame
    const body = (x, t, xp, lp) => { // a half: its casting t thick about x, the two pistons lp long about xp (their mouths just short of the released pad plate)
      const b = add(calG, new THREE.BoxGeometry(t, 0.1, 0.06), casting);
      b.position.set(x, 0, -RC);
      for (const dy of [-0.026, 0.026]) {
        const pi = add(calG, cylX(0.0215, lp, 20), M.steelDark);
        pi.position.set(xp, dy, -RC);
      }
    };
    body(DX - 0.042, 0.02, DX - 0.038, 0.018); // the inboard half, 7 mm off its pad's plate, outside the knuckle's shell
    body(DX + 0.038, 0.014, DX + 0.034, 0.012); // the outboard half, thin: the wheel's centre disc is 3 mm beyond its face
    const bridge = add(calG, new THREE.BoxGeometry(0.097, 0.095, 0.025), casting);
    bridge.position.set(DX - 0.0035, 0, -(RD + 0.016));
    const cb = part('calBolts', [0, 0.05 * Math.sin(PHI), -0.22], [-0.06, 0.08 * Math.sin(PHI) + 0.07, -0.12]);
    cb.rotation.x = PHI;
    for (const dy of [-0.045, 0.045]) {
      const b = add(cb, new THREE.CylinderGeometry(0.007, 0.007, 0.014, 6), M.steel);
      b.rotation.x = Math.PI / 2;
      b.position.set(DX - 0.062, dy + 0.03, -0.132); // in the knuckle's ears
    }
    const pp2 = part('padPins', [0, 0.03 * Math.sin(PHI), -0.11], [DX, 0.15 * Math.sin(PHI) + 0.06, -0.125 * Math.cos(PHI)]);
    pp2.rotation.x = PHI;
    for (const dy of [-0.04, 0.04]) {
      const pin = add(pp2, new THREE.CylinderGeometry(0.0035, 0.0035, 0.1, 8), M.steel);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(DX - 0.0035, dy, -(RC + 0.03));
    }
    const spr = add(pp2, new THREE.BoxGeometry(0.06, 0.02, 0.002), M.steelDark);
    spr.position.set(DX - 0.0035, 0, -(RC + 0.034));
    const cs = part('calSeals', [0, 0.06 * Math.sin(PHI), -0.26], [DX, 0.2 * Math.sin(PHI) + 0.05, -0.2 * Math.cos(PHI)]);
    cs.rotation.x = PHI;
    for (const [xFace, sx] of [[DX - 0.032, 1], [DX + 0.031, -1]]) { // the halves' faces toward the disc: the boots just outside them, the square seals in the bores
      for (const dy of [-0.026, 0.026]) {
        add(cs, ringX(0.0215, 0.0245, 0.003), seal).position.set(xFace + sx * 0.0015, dy, -RC);
        add(cs, ringX(0.0205, 0.0255, 0.005), seal).position.set(xFace - sx * 0.006, dy, -RC);
      }
    }
    const bleed = add(cs, new THREE.CylinderGeometry(0.004, 0.004, 0.018, 8), M.steel);
    bleed.position.set(DX - 0.042, 0.045, -(RC + 0.03));
    const padMeshes = [];
    for (const s of [-1, 1]) {
      const plate = add(padG, new THREE.BoxGeometry(0.004, 0.1, 0.05), padPlate);
      plate.position.set(DX + s * 0.0235, 0, -RC);
      const fric = add(padG, new THREE.BoxGeometry(0.01, 0.094, 0.046), pad);
      fric.position.set(DX + s * 0.0165, 0, -RC);
      padMeshes.push({s, plate, fric});
    }
    // ------------------------------------------------------------ hub nut, stub, the locking hub
    const hn = part('hubNut', [0.25, 0, 0], [0.05, 0.04, 0.0]);
    add(hn, new THREE.CylinderGeometry(0.036, 0.036, 0.01, 6), M.steel).rotation.z = Math.PI / 2;
    hn.children[0].position.x = 0.047;
    add(hn, ringX(0.028, 0.042, 0.002), M.steelDark).position.x = 0.054;
    const n2 = add(hn, new THREE.CylinderGeometry(0.036, 0.036, 0.008, 6), M.steel);
    n2.rotation.z = Math.PI / 2;
    n2.position.x = 0.06;
    const stub = part('stub', [-0.19, 0, 0], [0.09, -0.02, 0.0], 'axle');
    add(stub, cylX(0.017, 0.24, 16), M.steel).position.x = -0.01;
    const spl = toothRing(0.017, 0.02, 0.05, 30, 0.003, true, 30);
    add(stub, spl.base, M.steel).position.x = 0.095;
    add(stub, spl.teeth, M.steel).position.x = 0.095;
    const li = part('lockInner', [0.275, 0, 0], [0.085, 0.03, 0.0], 'axle');
    const liT = toothRing(0.022, 0.03, 0.02, 24, 0.004, true, 24);
    add(li, liT.base, M.steelDark).position.x = 0.085;
    add(li, liT.teeth, M.steelDark).position.x = 0.085;
    const sr = part('snapRing', [0.305, 0, 0], [0.098, 0.04, 0.0], 'axle');
    add(sr, ringX(0.019, 0.03, 0.0025), M.steel).position.x = 0.0975;
    const lr = part('lockRing', [0.31, 0, 0], [0.112, 0.045, 0.0], 'wheel');
    const lrT = toothRing(0.034, 0.042, 0.022, 24, 0.004, false, 24);
    const lrOut = toothRing(0.034, 0.042, 0.022, 30, 0.004, true, 30);
    const LRX = 0.112; // FREE; LOCK slides it 14 mm inboard onto the inner hub's teeth
    add(lr, lrT.base, M.brass).position.x = LRX;
    add(lr, lrT.teeth, M.brass).position.x = LRX;
    add(lr, lrOut.teeth, M.brass).position.x = LRX;
    const ls = part('lockSpring', [0.35, 0, 0], [0.13, 0.05, 0.0], 'wheel');
    add(ls, helixX(0.044, 0.0018, 5, 0.016), M.steel, false).position.x = 0.124;
    const lg = part('lockGasket', [0.44, 0, 0], [0.07, 0.066, 0.0], 'wheel');
    add(lg, ringX(0.045, 0.066, 0.0015), seal).position.x = 0.054; // body to hub
    add(lg, ringX(0.047, 0.054, 0.0015), seal).position.x = 0.1165; // cover to body
    const lb = part('lockBody', [0.465, 0, 0], [0.09, 0.07, 0.0], 'wheel');
    add(lb, latheX([[0.049, -0.02], [0.066, -0.02], [0.066, 0.0], [0.054, 0.0], [0.054, 0.041], [0.047, 0.041], [0.047, -0.008], [0.049, -0.008], [0.049, -0.02]], 40), casting).position.x = 0.075; // the flange round the hub's nose, the barrel beyond it
    const lbT = toothRing(0.047, 0.052, 0.038, 30, 0.003, false, 30);
    add(lb, lbT.teeth, casting).position.x = 0.097;
    const ln = part('lockNuts', [0.5, 0, 0], [0.084, 0.064, 0.0], 'wheel');
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.5;
      const b = add(ln, new THREE.CylinderGeometry(0.0055, 0.0055, 0.007, 6), M.steel);
      b.rotation.z = Math.PI / 2;
      b.position.set(0.0825, Math.cos(a) * 0.059, Math.sin(a) * 0.059); // on the hub's six studs
      const cw = add(ln, new THREE.CylinderGeometry(0.0075, 0.005, 0.004, 12), M.steelDark);
      cw.rotation.z = Math.PI / 2;
      cw.position.set(0.077, Math.cos(a) * 0.059, Math.sin(a) * 0.059);
    }
    const di = part('dial', [0.49, 0, 0], [0.135, 0.02, 0.0], 'wheel');
    // the cover with its six M6 bolts, the dial in its centre
    add(di, latheX([[0.0465, -0.001], [0.054, -0.001], [0.054, 0.004], [0.048, 0.004], [0.048, 0.02], [0.03, 0.02], [0.03, 0.017], [0.0465, 0.017], [0.0465, -0.001]], 40), casting).position.x = 0.118; // a cup: flange on the body, thin wall round the lock ring, end plate under the dial
    const cbolts = part('coverBolts', [0.53, 0, 0], [0.136, 0.06, 0.0], 'wheel');
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const b = add(cbolts, new THREE.CylinderGeometry(0.004, 0.004, 0.005, 6), M.steel);
      b.rotation.z = Math.PI / 2;
      b.position.set(0.1245, Math.cos(a) * 0.0505, Math.sin(a) * 0.0505);
    }
    add(di, latheX([[0.0, 0.0], [0.03, 0.0], [0.03, 0.012], [0.022, 0.018], [0.0, 0.018], [0.0, 0.0]], 40), M.alu).position.x = 0.136;
    const bar = add(di, new THREE.BoxGeometry(0.006, 0.062, 0.014), M.iron);
    bar.position.x = 0.148;
    const followers = [];
    for (const a of [0, Math.PI]) {
      const f = add(di, new THREE.BoxGeometry(0.008, 0.012, 0.012), M.steel);
      f.position.set(0.122, Math.cos(a) * 0.032, Math.sin(a) * 0.032);
      followers.push(f);
    }
    Object.assign(wheel, {padMeshes});
    void lr;
    void ls;
    void followers;
  } else {
    // ------------------------------------------------------------ rear: housing end, shaft, bearing, retainer, backing plate, brake, drum
    const hs = part('housing', [0, 0, 0], [-0.14, 0.075, 0.0]);
    add(hs, cylX(0.04, 0.2, 24), HOUSE.axle).position.x = -0.2;
    add(hs, ringX(0.04, 0.078, 0.012), HOUSE.axle).position.x = -0.102;
    const shaft = part('axleShaft', [0.3, 0, 0], [-0.3, 0.03, 0.0], 'wheel');
    add(shaft, cylX(0.017, 0.655, 16), M.steel).position.x = -0.3575; // to the side gear, 20 mm short of the axle centre
    const fl = part('flange', [0.3, 0, 0], [-0.005, 0.085, -0.02], 'wheel');
    add(fl, latheX([[0.017, -0.03], [0.03, -0.03], [0.03, -0.014], [0.076, -0.014], [0.076, 0.0], [0.062, 0.0], [0.062, 0.009], [0.017, 0.009], [0.017, -0.03]], 40), M.steel); // the pilot through the drum into the rim's bore
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const st = add(fl, cylX(0.006, 0.05, 10), M.steel);
      st.position.set(0.02, Math.cos(a) * PCD, Math.sin(a) * PCD);
    }
    const seG = part('seal', [0.0, 0, 0], [-0.1, 0.045, 0.0]);
    add(seG, ringX(0.019, 0.038, 0.008), seal).position.x = -0.135;
    const br = part('bearing', [0.22, 0, 0], [-0.102, 0.052, 0.0], 'wheel');
    add(br, ringX(0.02, 0.027, 0.023), M.steel).position.x = -0.102;
    add(br, ringX(0.038, 0.045, 0.023), M.steel).position.x = -0.102;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      const b = add(br, new THREE.SphereGeometry(0.0085, 12, 8), M.steel);
      b.position.set(-0.102, Math.cos(a) * 0.0325, Math.sin(a) * 0.0325);
    }
    const col = part('collar', [0.18, 0, 0], [-0.122, 0.03, 0.0], 'wheel');
    add(col, ringX(0.017, 0.028, 0.014), M.steelDark).position.x = -0.122;
    add(col, ringX(0.016, 0.024, 0.002), M.steel).position.x = -0.132;
    const rt = part('retainer', [0.1, 0, 0], [-0.092, 0.08, 0.0]);
    add(rt, ringX(0.047, 0.08, 0.008), M.steelDark).position.x = -0.092;
    const pnuts = part('plateNuts', [0.13, 0, 0], [-0.045, 0.066, 0.03]);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + Math.PI / 4;
      const n = add(pnuts, new THREE.CylinderGeometry(0.0065, 0.0065, 0.009, 6), M.steel);
      n.rotation.z = Math.PI / 2;
      n.position.set(-0.084, Math.cos(a) * 0.066, Math.sin(a) * 0.066);
    }
    const os = part('outerSeal', [0.115, 0, 0], [-0.05, 0.04, 0.0]);
    add(os, ringX(0.028, 0.046, 0.006), seal).position.x = -0.09;
    const bg = part('bpGasket', [0.07, 0, 0], [-0.049, 0.07, 0.03]);
    add(bg, ringX(0.046, 0.082, 0.0015), seal).position.x = -0.0885;
    const bk = part('backing', [0.045, 0, 0], [-0.045, 0.15, 0.0]);
    add(bk, latheX([[0.05, -0.086], [0.166, -0.086], [0.166, -0.062], [0.161, -0.062], [0.161, -0.08], [0.05, -0.08], [0.05, -0.086]], 48), M.aluDark); // the lip wraps outside the drum's rim
    // shoes: two arcs, leading (forward) and trailing (aft), the lining on the outside; the web in the middle
    const RL = 0.147; // 295 mm drum
    const shoesG = part('shoes', [0.045, 0, 0], [-0.055, 0.0, 0.135]);
    const shoeMeshes = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      shoesG.add(g);
      // arc from 25° to 155° off the top, on the +z (leading) or -z (trailing) side
      const a0 = (25 * Math.PI) / 180;
      const a1 = (155 * Math.PI) / 180;
      const sh = new THREE.Shape();
      const ro = RL - 0.004;
      const ri = ro - 0.006;
      for (let i = 0; i <= 24; i++) {
        const a = a0 + (a1 - a0) * (i / 24);
        const y = Math.cos(a) * ro;
        const z = s * Math.sin(a) * ro;
        i ? sh.lineTo(z, y) : sh.moveTo(z, y);
      }
      for (let i = 24; i >= 0; i--) {
        const a = a0 + (a1 - a0) * (i / 24);
        sh.lineTo(s * Math.sin(a) * ri, Math.cos(a) * ri);
      }
      sh.closePath();
      const lin = new THREE.ExtrudeGeometry(sh, {depth: 0.05, bevelEnabled: false});
      lin.rotateY(-Math.PI / 2); // shape (z,y) plane → extrude along -x
      lin.translate(-0.03, 0, 0);
      add(g, lin, lining);
      const rim = new THREE.Shape();
      for (let i = 0; i <= 24; i++) {
        const a = a0 + (a1 - a0) * (i / 24);
        rim[i ? 'lineTo' : 'moveTo'](s * Math.sin(a) * (ri + 0.001), Math.cos(a) * (ri + 0.001));
      }
      for (let i = 24; i >= 0; i--) {
        const a = a0 + (a1 - a0) * (i / 24);
        rim.lineTo(s * Math.sin(a) * (ri - 0.004), Math.cos(a) * (ri - 0.004));
      }
      rim.closePath();
      const rimG2 = new THREE.ExtrudeGeometry(rim, {depth: 0.05, bevelEnabled: false});
      rimG2.rotateY(-Math.PI / 2);
      rimG2.translate(-0.03, 0, 0);
      add(g, rimG2, M.steelDark);
      // the web: a flat plate on the shoe's mid plane
      const web = new THREE.Shape();
      for (let i = 0; i <= 24; i++) {
        const a = a0 + (a1 - a0) * (i / 24);
        web[i ? 'lineTo' : 'moveTo'](s * Math.sin(a) * (ri - 0.004), Math.cos(a) * (ri - 0.004));
      }
      for (let i = 24; i >= 0; i--) {
        const a = a0 + (a1 - a0) * (i / 24);
        web.lineTo(s * Math.sin(a) * (ri - 0.03), Math.cos(a) * (ri - 0.03));
      }
      web.closePath();
      const webG = new THREE.ExtrudeGeometry(web, {depth: 0.005, bevelEnabled: false});
      webG.rotateY(-Math.PI / 2);
      webG.translate(-0.0575, 0, 0);
      add(g, webG, M.steelDark);
      shoeMeshes.push({s, g});
    }
    const hd = part('holdDown', [0.045, 0, 0], [-0.015, 0.0, -0.09]);
    for (const sz of [-1, 1]) {
      const pin = add(hd, new THREE.CylinderGeometry(0.003, 0.003, 0.05, 8), M.steel);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(-0.06, 0.0, sz * 0.095);
      const cup = add(hd, new THREE.CylinderGeometry(0.008, 0.008, 0.004, 12), M.steelDark);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(-0.04, 0.0, sz * 0.095);
      const hs = add(hd, helixX(0.006, 0.0008, 5, 0.02), M.steel, false);
      hs.position.set(-0.056, 0.0, sz * 0.095);
    }
    const cyl = part('cylinder', [0.045, 0, 0], [-0.02, 0.11, 0.0]);
    const wc = add(cyl, new THREE.CylinderGeometry(0.0135, 0.0135, 0.07, 20), M.alu);
    wc.rotation.x = Math.PI / 2;
    wc.position.set(-0.06, 0.112, 0);
    for (const s of [-1, 1]) {
      const pin = add(cyl, new THREE.CylinderGeometry(0.006, 0.006, 0.02, 10), M.steel);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(-0.06, 0.112, s * 0.044);
    }
    const ws = part('wcSeals', [0.045, 0.03, 0], [-0.02, 0.13, 0.0]);
    for (const sz of [-1, 1]) {
      const boot = add(ws, new THREE.CylinderGeometry(0.015, 0.012, 0.012, 16), seal);
      boot.rotation.x = Math.PI / 2;
      boot.position.set(-0.06, 0.112, sz * 0.04);
      const cup = add(ws, new THREE.CylinderGeometry(0.0125, 0.0125, 0.004, 16), seal);
      cup.rotation.x = Math.PI / 2;
      cup.position.set(-0.06, 0.112, sz * 0.022);
    }
    const wb = add(ws, new THREE.CylinderGeometry(0.0035, 0.0035, 0.016, 8), M.steel);
    wb.position.set(-0.06, 0.134, 0);
    const sprG = part('springs', [0.045, 0, 0], [-0.02, 0.07, 0.04]);
    for (const [y, r] of [[0.075, 0.006], [-0.08, 0.005]]) {
      const sp = add(sprG, helixX(r, 0.0012, 9, 0.11), M.steel, false);
      sp.rotation.y = Math.PI / 2; // helix along x → along -z
      sp.position.set(-0.06, y, 0.055);
    }
    // the adjuster strut sits just under the wheel cylinder between the shoes' upper ends; the anchor block at the
    // bottom takes their lower ends (the leading-trailing layout of the FSM figure)
    const adj = part('adjuster', [0.045, 0, 0], [-0.06, 0.085, 0.0]);
    const star = add(adj, new THREE.CylinderGeometry(0.009, 0.009, 0.014, 12), M.brass);
    star.rotation.x = Math.PI / 2;
    star.position.set(-0.06, 0.082, 0);
    const rod = add(adj, new THREE.CylinderGeometry(0.004, 0.004, 0.07, 8), M.steel);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(-0.06, 0.082, 0);
    add(adj, new THREE.BoxGeometry(0.022, 0.028, 0.07), M.steelDark).position.set(-0.06, -0.125, 0); // the anchor block
    const hb = part('handbrake', [0.045, 0, 0], [-0.01, -0.03, -0.1]);
    const lever = add(hb, new THREE.BoxGeometry(0.004, 0.14, 0.014), M.steelDark); // pinned at the trailing shoe's top, down its web
    lever.position.set(-0.052, 0.0, -0.1);
    const c0 = new V3(-0.052, -0.07, -0.1);
    const c1 = new V3(-0.086, -0.095, -0.035); // the cable's hole in the backing plate, low and aft (handbrake.js brings cable No.2 there)
    const cable = add(hb, new THREE.CylinderGeometry(0.003, 0.003, c0.distanceTo(c1), 8), seal);
    cable.position.copy(c0).add(c1).multiplyScalar(0.5);
    cable.quaternion.setFromUnitVectors(new V3(0, 1, 0), c1.clone().sub(c0).normalize());
    const dr = part('drum', [0.5, 0, 0], [0.0, 0.16, 0.0], 'wheel');
    add(dr, latheX([[0.063, 0.0], [0.148, 0.0], [0.148, -0.078], [0.16, -0.078], [0.16, 0.004], [0.158, 0.008], [0.063, 0.008], [0.063, 0.0]], 56), drumMat); // 295 × 78 deep, its face on the flange
    Object.assign(wheel, {shoeMeshes, drumMat});
  }

  // ------------------------------------------------------------ highlight twins and the base positions
  for (const p of parts) p.base.copy(p.g.position);
  const HL = new Map();
  root.traverse((m) => {
    if (!m.isMesh) return;
    m.userData.mat0 = m.material;
    if (!HL.has(m.material)) {
      const h = m.material.clone();
      h.emissive = new THREE.Color('#d6182b');
      h.emissiveIntensity = 0.55;
      HL.set(m.material, h);
    }
  });
  const lit = new Set();
  const smoother = (x) => {
    const u = Math.min(1, Math.max(0, x));
    return u * u * u * (u * (u * 6 - 15) + 10);
  };
  const dialRest = Math.PI / 4;

  /** st: {spin, axleSpin, explode 0..1, brake 0..1, lock 0..1, glass 0..1, highlight key|null} */
  // the front knuckle and everything outboard of the swivel ball ride on the steered group; the inner shaft, the
  // Birfield's inner half, the ball and its grease stay on the axle
  if (front) {
    const FIXED = new Set(['axleInner', 'ball', 'grease']);
    for (const p of parts) if (!FIXED.has(p.key) && p.g !== wheel.bfInner && p.g.parent === root) wheel.steered.add(p.g);
  }
  const update = (st) => {
    for (const m of lit) m.material = m.userData.mat0;
    lit.clear();
    if (front) wheel.steerG.rotation.y = st.steer ?? 0;
    const ex = st.explode ?? 0;
    for (const p of parts) {
      // each part leaves on its own stretch so the ones farther out go first
      const k = smoother((ex * 1.3 - Math.max(0, 0.5 - Math.abs(p.ex.x) * 0.5)) / 0.9);
      p.g.position.copy(p.base).addScaledVector(p.ex, k * (st.explodeScale ?? 1));
      if (p.spin === 'wheel') p.g.rotation.x = st.spin ?? 0;
      else if (p.spin === 'axle') p.g.rotation.x = st.axleSpin ?? 0;
      if (p.key === 'caliper' || p.key === 'pads' || p.key === 'calBolts') p.g.rotation.x = 0.3; // the caliper keeps its station
    }
    const br = st.brake ?? 0;
    if (front) {
      // the pads close the 3 mm gap, the clutch ring slides inboard to LOCK, the dial turns a quarter
      for (const {s, plate, fric} of wheel.padMeshes) {
        const gap = 0.003 * (1 - br);
        plate.position.x = -0.04 + s * (0.0235 + gap); // about the disc's mid plane DX (-0.04)
        fric.position.x = -0.04 + s * (0.0165 + gap);
      }
      const lock = st.lock ?? 0;
      byKey.lockRing.g.position.x -= 0.014 * lock;
      byKey.lockSpring.g.position.x -= 0.014 * lock;
      byKey.dial.g.rotation.x = (st.spin ?? 0) + dialRest * (1 - lock);
    } else {
      // the shoes move out to the drum
      for (const {g} of wheel.shoeMeshes) g.scale.set(1, 1 + 0.02 * br, 1 + 0.02 * br);
    }
    // glass: the drum, the knuckle ball, the locking hub body and the caliper go clear so the insides read
    const gl = st.glass ?? 0;
    for (const m of glassy) {
      m.transparent = gl > 0.01;
      m.opacity = 1 - gl * (m === tyreMat || m === rimMat ? 0.9 : 0.82);
      m.depthWrite = gl < 0.5;
      if (m.userData.wasGlass !== m.transparent) m.needsUpdate = true;
      m.userData.wasGlass = m.transparent;
    }
    const hl = Array.isArray(st.highlight) ? st.highlight : st.highlight ? [st.highlight] : [];
    for (const k of hl) {
      for (const p of parts) {
        if (p.key !== k) continue;
        p.g.traverse((m) => {
          if (m.isMesh && HL.has(m.userData.mat0)) {
            m.material = HL.get(m.userData.mat0);
            lit.add(m);
          }
        });
      }
    }
  };
  const tmp = new V3();
  /** world position of a part's label point (follows the explode) */
  const at = (key) => {
    const p = byKey[key];
    if (!p) return null;
    tmp.copy(p.at).sub(p.base).add(p.g.position);
    p.g.parent.localToWorld(tmp);
    return [tmp.x, tmp.y, tmp.z];
  };
  return {root, parts, byKey, hit: wheel.hit, update, at, front};
}
