// A Toyota 8-inch live axle, part by part: the drop-in third member (carrier) with its 9-tooth hypoid pinion on two
// opposed tapered bearings, collapsible spacer and depth washer, oil slinger, seal, dust deflector and 4-bolt companion
// flange; the 41-tooth ring gear on the two-pinion differential case (side gears, pinion mate gears, thrust washers,
// cross shaft and lock pin) between 45 mm side bearings set by threaded adjusting nuts under two caps; the carrier's
// gasket, studs and nuts; the banjo housing with its tubes, breather, filler and drain plugs. The front axle is the
// same third member turned round (pinion to the rear, ring gear on the other side) in an offset housing, with the
// long left and short right inner shafts and their tube seals. The EPC lists one carrier number for both ends.
// Frame: the truck's, moved to the differential centre on the axle line. The carrier is built in the rear's
// orientation (+z toward the pinion flange, ring gear on +x) and rotated half a turn about y for the front.
// Parts are tagged `r:<key>` (rear) or `f:<key>` (front) with an explode vector in their parent's frame.
import * as THREE from 'three';
import {cylX, cylY, cylZ, ringZ, smoother} from './gearbox.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;

const CARRIER = [
  ['pinFlange', 'Mahruti flanşı (kardan flanşı), 4 cıvatalı', 'Pinion companion flange, 4-bolt'],
  ['pinNut', 'Flanş somunu ve pulu', 'Flange nut & washer'],
  ['deflector', 'Toz kapağı (flanş üzerinde)', 'Dust deflector (on the flange)'],
  ['pinSeal', 'Mahruti keçesi, 38 mm', 'Pinion oil seal, 38 mm'],
  ['slinger', 'Mahruti yağ sıyırıcısı (slinger)', 'Pinion oil slinger'],
  ['pinBearingF', 'Ön (flanş tarafı) konik rulman, 30 mm', 'Front (flange-side) tapered bearing, 30 mm'],
  ['spacer', 'Ezilen mesafe burcu (ön yük)', 'Collapsible spacer (preload)'],
  ['pinBearingR', 'Arka (dişli tarafı) konik rulman, 35 mm', 'Rear (head) tapered bearing, 35 mm'],
  ['pinShim', 'Mahruti derinlik ayar pulu, Ø47 (seçmeli)', 'Pinion depth washer, Ø47 (selective)'],
  ['pinion', 'Mahruti (pinyon), 9 diş, hipoid', 'Drive pinion, 9 teeth, hypoid'],
  ['ring', 'Ayna dişli, 41 diş (41:9 = 4.556)', 'Ring gear, 41 teeth (41:9 = 4.556)'],
  ['ringBolts', 'Ayna dişli cıvataları, 10× ve kilit plakaları, 5×', 'Ring gear bolts, 10× & lock plates, 5×'],
  ['diffCase', 'Diferansiyel kafesi, iki istavrozlu, açık', 'Differential case, two-pinion, open'],
  ['sideGears', 'Aks dişlileri, 2× (16 diş)', 'Side gears, 2× (16 teeth)'],
  ['sideWashers', 'Aks dişlisi basınç pulları, 2× (1.6 / 1.7 / 1.8)', 'Side gear thrust washers, 2× (1.6 / 1.7 / 1.8)'],
  ['spiderGears', 'İstavroz (pinyon) dişlileri, 2× (10 diş)', 'Pinion mate (spider) gears, 2× (10 teeth)'],
  ['spiderWashers', 'İstavroz basınç pulları, 2× (küresel)', 'Spider thrust washers, 2× (spherical)'],
  ['crossPin', 'İstavroz mili (tek çapraz mil)', 'Pinion shaft (single cross shaft)'],
  ['lockPin', 'İstavroz mili kilit pimi, 6 mm', 'Pinion shaft lock pin, 6 mm'],
  ['sideBearings', 'Kafes konik rulmanları, 2×, 45 mm', 'Side (carrier) bearings, 2×, 45 mm'],
  ['adjNuts', 'Rulman ayar somunları (dişli), 2×', 'Threaded bearing adjusting nuts, 2×'],
  ['nutLocks', 'Ayar somunu kilitleri, cıvata ve pulları, 2×', 'Adjusting nut locks, bolts & washers, 2×'],
  ['bearingCaps', 'Rulman kepleri, 2× ve M12 cıvataları, 4×', 'Bearing caps, 2× & M12 bolts, 4×'],
  ['carrier', 'Diferansiyel taşıyıcısı (üçüncü parça, dökme)', 'Differential carrier (third member, cast)'],
  ['carrierGasket', 'Taşıyıcı contası', 'Carrier gasket'],
  ['carrierNuts', 'Taşıyıcı saplamaları (8 kısa + 2 uzun), somun ve pulları, 10×', 'Carrier studs (8 short + 2 long), nuts & washers, 10×'],
];
// key, Turkish name, English name; from the flange inward, then the housing
/** the third member alone: the rows the ARKA DİF / ÖN DİF close views list (flange to carrier nuts) */
export const CARRIER_PARTS = CARRIER;
// the tooth counts that set the spiders' spin: the side gear's 16 (Motive Gear TOYSG listing for the 4-cyl 8-inch
// open unit) and the pinion mate's 10 (counted from the stock 2-pinion gear; no Toyota figure found)
export const SIDE_TEETH = 16;
export const SPIDER_TEETH = 10;
export const AXLE_PARTS = {
  rear: [
    ...CARRIER,
    ['housing', 'Arka aks kovanı (banjo), boruları ve yağ saptırıcıları', 'Rear axle housing (banjo), tubes & oil deflectors'],
    ['breather', 'Havalık tapası', 'Breather plug'],
    ['fillPlug', 'Dolum tapası ve contası, 18 mm', 'Filler plug & gasket, 18 mm'],
    ['drainPlug', 'Boşaltma tapası ve contası, 18 mm', 'Drain plug & gasket, 18 mm'],
    ['oil', 'Diferansiyel yağı · hipoid SAE 90 GL-5', 'Hypoid gear oil · SAE 90 GL-5'],
  ],
  front: [
    ...CARRIER,
    ['housing', 'Ön aks kovanı ve boruları (diferansiyel sağda)', 'Front axle housing & tubes (differential offset right)'],
    ['shaftL', 'Sol iç aks mili (uzun) ve segmanları', 'Left inner axle shaft (long) & snap rings'],
    ['shaftR', 'Sağ iç aks mili (kısa) ve segmanları', 'Right inner axle shaft (short) & snap rings'],
    ['innerSeals', 'İç aks mili keçeleri, 2×, 33 mm (boru uçlarında)', 'Inner axle shaft oil seals, 2×, 33 mm (at the tube ends)'],
    ['breather', 'Havalık tapası', 'Breather plug'],
    ['fillPlug', 'Dolum tapası ve contası, 18 mm', 'Filler plug & gasket, 18 mm'],
    ['drainPlug', 'Boşaltma tapası ve contası, 18 mm', 'Drain plug & gasket, 18 mm'],
    ['oil', 'Diferansiyel yağı · hipoid SAE 90 GL-5', 'Hypoid gear oil · SAE 90 GL-5'],
  ],
};

const latheX = (pts, seg = 48) => {
  const g = new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), seg);
  g.rotateZ(-Math.PI / 2); // lathe axis y → +x
  return g;
};
const ringX = (rIn, rOut, w, seg = 48) => latheX([[rIn, -w / 2], [rOut, -w / 2], [rOut, w / 2], [rIn, w / 2], [rIn, -w / 2]], seg);
const latheZ = (pts, seg = 48) => {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return g;
};
// a half ring about x (the upper half when rotation is 0): rIn..rOut, width w
const halfRingX = (rIn, rOut, w, seg = 24) => {
  const sh = new THREE.Shape();
  sh.absarc(0, 0, rOut, 0, Math.PI, false);
  sh.absarc(0, 0, rIn, Math.PI, 0, true);
  const g = new THREE.ExtrudeGeometry(sh, {depth: w, bevelEnabled: false, curveSegments: seg});
  g.translate(0, 0, -w / 2);
  g.rotateY(Math.PI / 2); // extrusion z → x; the arc stays in the y-z plane
  return g;
};
// a tapered bevel gear head along z: body plus straight teeth on its cone, r0 at z0, r1 at z1
const bevelHead = (add, g, M, teeth, r0, r1, z0, z1) => {
  const len = z1 - z0;
  add(g, cylZ(r0 - 0.004, len, r1 - 0.004), M.gear).position.z = (z0 + z1) / 2;
  const slope = Math.atan2(r1 - r0, len);
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * TAU;
    const t = add(g, new THREE.BoxGeometry(0.0085, 0.009, len), M.gear);
    const rm = (r0 + r1) / 2 - 0.002;
    t.position.set(Math.cos(a) * rm, Math.sin(a) * rm, (z0 + z1) / 2);
    t.rotation.z = a;
    t.rotateY(-slope);
  }
};

/**
 * front: the front axle (pinion to the rear, ring gear on the left, offset housing with inner shafts); M, HOUSE,
 * SPEC, gearGeo, add: the truck's; pinionDrop: how far the pinion axis sits below the axle line (hypoid offset);
 * tubes: {left, right} the x where each housing tube ends (toward the wheel ends), relative to the differential
 * centre; swivel: for the front, the x of each swivel centre relative to the differential centre {left, right}.
 * Returns {root, parts, byKey, pin, ring, update}; the caller places root at the differential centre.
 */
export function buildAxle({front, M, HOUSE, SPEC, gearGeo, add, pinionDrop = 0.03, tubes, swivel}) {
  const pre = front ? 'f' : 'r';
  const list = AXLE_PARTS[front ? 'front' : 'rear'];
  const names = Object.fromEntries(list.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbGasket ||= new THREE.MeshStandardMaterial({color: '#b9a57c', roughness: 0.95, metalness: 0});
  M.gbSeal ||= new THREE.MeshStandardMaterial({color: '#4b3331', roughness: 0.85, metalness: 0.05});
  const CAST = front ? HOUSE.fdiff : HOUSE.axle;
  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  // a key may be used by more than one group (left and right of a symmetric pair share one list row)
  const part = (key, parent, ex, at = [0, 0, 0]) => {
    const g = new THREE.Group();
    parent.add(g);
    const p = {key, g, ex: new V3(...ex), at: new V3(...at), base: new V3(), tr: names[key].tr, en: names[key].en};
    parts.push(p);
    byKey[key] ||= p;
    return g;
  };
  const place = (m, x, y, z) => {
    m.position.set(x, y, z);
    return m;
  };
  const hexZ = (r, len) => cylZ(r, len, r, 6);
  const hexX = (r, len) => cylX(r, len, 6);

  // ------------------------------------------------------------ the carrier frame: rear orientation, turned for the front
  const carrier = new THREE.Group();
  if (front) carrier.rotation.y = Math.PI;
  root.add(carrier);
  const pin = new THREE.Group(); // the pinion and everything on it, turning about z
  pin.position.set(0, -pinionDrop, 0);
  carrier.add(pin);
  const ring = new THREE.Group(); // the ring gear, case and internals, turning about x
  carrier.add(ring);
  const rRing = 0.1015; // the 8-inch ring gear's pitch radius
  const nRing = SPEC.final.ring;
  const nPin = SPEC.final.pinion;
  const zMesh = Math.sqrt(rRing * rRing - pinionDrop * pinionDrop); // where the ring's rim crosses the pinion axis
  const zFace = 0.3; // the companion flange's face
  const xRing = 0.059; // the ring gear body's centre on x; its teeth face −x, toward the pinion
  const xc = -0.01; // the cross shaft
  const sides = []; // the two side gear groups (local −x, +x) and the spiders' pivots: the differential action
  const spiders = [];

  // ============================================================ the pinion stack, flange outward
  {
    const fl = part('pinFlange', pin, [0, 0, 0.5], [0.05, 0.05, zFace - 0.01]);
    place(add(fl, cylZ(0.0215, 0.05), M.steelDark), 0, 0, zFace - 0.027);
    place(add(fl, ringZ(0.022, 0.05, 0.012), M.steelDark), 0, 0, zFace - 0.006);
    const nt = part('pinNut', pin, [0, 0, 0.58], [0.016, 0.03, zFace + 0.006]);
    place(add(nt, hexZ(0.016, 0.012), M.steel), 0, 0, zFace + 0.006); // outside the flange face, in the yoke's recess
    place(add(nt, ringZ(0.0105, 0.0195, 0.003), M.steel), 0, 0, zFace + 0.0015);
    const df = part('deflector', pin, [0, 0, 0.44], [0.04, 0.04, zFace - 0.045]);
    place(add(df, latheZ([[0.0215, 0], [0.028, 0], [0.04, -0.006], [0.04, -0.008], [0.027, -0.0025], [0.0215, -0.0025], [0.0215, 0]]), M.steelDark), 0, 0, zFace - 0.044);
    const sl = part('pinSeal', pin, [0, 0, 0.38], [0.034, 0.034, 0.242]);
    place(add(sl, ringZ(0.0195, 0.0335, 0.008), M.gbSeal), 0, 0, 0.242);
    const sg = part('slinger', pin, [0, 0, 0.34], [0.034, -0.03, 0.233]);
    place(add(sg, ringZ(0.019, 0.033, 0.002), M.steelDark), 0, 0, 0.233);
    const bf = part('pinBearingF', pin, [0, 0, 0.3], [0.037, 0.037, 0.22]);
    place(add(bf, ringZ(0.0155, 0.025, 0.02), M.steelDark), 0, 0, 0.22);
    place(add(bf, ringZ(0.025, 0.037, 0.018), M.steel), 0, 0, 0.22);
    const sp = part('spacer', pin, [0, 0, 0.25], [0.0235, -0.03, 0.18]);
    place(add(sp, ringZ(0.019, 0.0235, 0.055), M.steelDark), 0, 0, 0.18);
    const br = part('pinBearingR', pin, [0, 0, 0.2], [0.042, 0.042, 0.137]);
    place(add(br, ringZ(0.0175, 0.028, 0.024), M.steelDark), 0, 0, 0.137);
    place(add(br, ringZ(0.028, 0.042, 0.022), M.steel), 0, 0, 0.137);
    const sh = part('pinShim', pin, [0, 0, 0.16], [0.0235, -0.03, 0.123]);
    place(add(sh, ringZ(0.019, 0.0235, 0.002), M.brass), 0, 0, 0.1235);
    const pg = part('pinion', pin, [0, 0, 0.1], [0.0, -0.05, zMesh]);
    bevelHead(add, pg, M, nPin, 0.03, 0.042, zMesh - 0.022, zMesh + 0.024);
    place(add(pg, cylZ(0.018, zFace - 0.012 - (zMesh + 0.024)), M.steel), 0, 0, (zMesh + 0.024 + zFace - 0.012) / 2);
    place(add(pg, gearGeo(24, 0.0175, 0.04, 0.012, 0, 0.0004), M.steel), 0, 0, zFace - 0.03); // the flange splines
    place(add(pg, cylZ(0.011, 0.024), M.steel), 0, 0, zFace); // the threaded end, through the flange into the nut
  }

  // ============================================================ ring gear, case and internals
  {
    const rg = part('ring', ring, [0.3, 0, 0], [xRing, 0.1, 0]);
    place(add(rg, ringX(0.065, rRing - 0.005, 0.026), M.gear), xRing, 0, 0);
    const m = (2 * rRing) / nRing;
    for (let k = 0; k < nRing; k++) {
      const a = (k / nRing) * TAU;
      const t = add(rg, new THREE.BoxGeometry(0.014, 0.0165, m * 0.55), M.gear);
      const rm = rRing - 0.0085;
      t.position.set(xRing - 0.02, Math.cos(a) * rm, Math.sin(a) * rm);
      t.rotation.x = -a;
      t.rotateY(0.45); // the spiral
    }
    const rb = part('ringBolts', ring, [0.36, 0, 0], [0.09, 0.08, 0]);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      place(add(rb, hexX(0.0065, 0.008), M.steel), xRing + 0.027, Math.cos(a) * 0.08, Math.sin(a) * 0.08);
    }
    for (let k = 0; k < 5; k++) {
      const a = ((k + 0.5) / 5) * TAU;
      const pl = add(rb, new THREE.BoxGeometry(0.003, 0.012, 0.055), M.steelDark);
      pl.position.set(xRing + 0.0325, Math.cos(a) * 0.08, Math.sin(a) * 0.08);
      pl.rotation.x = -a;
    }
    const dc = part('diffCase', ring, [0, -0.32, 0], [-0.04, -0.075, 0]);
    // the case is a housing: its look goes to glass in the x-ray so the side and spider gears inside read
    if (!HOUSE.diffCase) {
      HOUSE.diffCase = Object.assign(M.iron.clone(), {side: THREE.DoubleSide});
      HOUSE.diffCase.userData.solid = {color: HOUSE.diffCase.color.clone(), opacity: 1};
    }
    const CASE = HOUSE.diffCase;
    // the barrel with two windows, the flange the ring gear bolts to, the hub through the ring's bore, two trunnions
    for (const th of [0.35, Math.PI + 0.35]) {
      const seg = add(dc, new THREE.CylinderGeometry(0.075, 0.075, 0.12, 24, 1, true, th, Math.PI - 0.7), CASE);
      seg.rotation.z = Math.PI / 2;
      seg.position.set(-0.025, 0, 0);
    }
    place(add(dc, ringX(0.045, 0.075, 0.012), CASE), -0.085, 0, 0); // the left end wall
    place(add(dc, ringX(0.045, 0.062, 0.03), CASE), xRing - 0.01, 0, 0); // the hub inside the ring gear
    place(add(dc, ringX(0.062, 0.086, 0.01), CASE), xRing + 0.018, 0, 0); // the flange on the ring's back
    place(add(dc, cylX(0.0245, 0.03), M.iron), -0.1, 0, 0); // the left trunnion
    place(add(dc, cylX(0.0245, 0.03), M.iron), 0.1, 0, 0); // the right trunnion
    const sgL = part('sideGears', ring, [-0.22, 0, 0], [-0.04, -0.04, 0]);
    const sgR = part('sideGears', ring, [0.26, 0, 0], [0.02, -0.04, 0]);
    for (const [g, s] of [[sgL, -1], [sgR, 1]]) {
      const x = xc + s * 0.03;
      const gear = add(g, cylX(0.034, 0.02), M.gear);
      gear.position.x = x;
      for (let k = 0; k < SIDE_TEETH; k++) {
        const a = (k / SIDE_TEETH) * TAU;
        const t = add(g, new THREE.BoxGeometry(0.014, 0.0065, 0.006), M.gear);
        t.position.set(x - s * 0.004, Math.cos(a) * 0.031, Math.sin(a) * 0.031);
        t.rotation.x = -a;
      }
      place(add(g, gearGeo(30, 0.017, 0.03, 0.0, 0, 0.0004), M.steel), x + s * 0.012, 0, 0).rotation.y = Math.PI / 2; // the splined bore boss
    }
    const swL = part('sideWashers', ring, [-0.29, 0, 0], [-0.06, -0.03, 0]);
    const swR = part('sideWashers', ring, [0.33, 0, 0], [0.04, -0.03, 0]);
    place(add(swL, ringX(0.019, 0.034, 0.0017), M.brass), xc - 0.0415, 0, 0);
    place(add(swR, ringX(0.019, 0.034, 0.0017), M.brass), xc + 0.0415, 0, 0);
    const spF = part('spiderGears', ring, [0, 0, 0.24], [xc, 0.03, 0.045]);
    const spB = part('spiderGears', ring, [0, 0, -0.24], [xc, 0.03, -0.045]);
    // each spider on its own pivot on the cross pin's axis, so it can spin when the two sides turn at different speeds
    for (const [g, s] of [[spF, 1], [spB, -1]]) {
      const pv = new THREE.Group();
      pv.position.set(xc, 0, 0);
      g.add(pv);
      spiders.push({pv, s});
      const z = s * 0.045;
      place(add(pv, cylZ(0.03, 0.02, 0.022), M.gear), 0, 0, z).rotation.y = s > 0 ? 0 : Math.PI;
      for (let k = 0; k < SPIDER_TEETH; k++) {
        const a = (k / SPIDER_TEETH) * TAU;
        const t = add(pv, new THREE.BoxGeometry(0.007, 0.006, 0.014), M.gear);
        t.position.set(Math.cos(a) * 0.027, Math.sin(a) * 0.027, z - s * 0.004);
        t.rotation.z = a;
      }
    }
    sides.push(sgL, sgR);
    const wF = part('spiderWashers', ring, [0, 0, 0.3], [xc, 0.03, 0.058]);
    const wB = part('spiderWashers', ring, [0, 0, -0.3], [xc, 0.03, -0.058]);
    place(add(wF, ringZ(0.009, 0.03, 0.002), M.brass), xc, 0, 0.0575);
    place(add(wB, ringZ(0.009, 0.03, 0.002), M.brass), xc, 0, -0.0575);
    const cp = part('crossPin', ring, [0, 0.28, 0], [xc, 0.01, 0.06]);
    place(add(cp, cylZ(0.008, 0.15), M.steel), xc, 0, 0);
    const lp = part('lockPin', ring, [0, 0.34, 0.04], [xc + 0.02, 0.0, 0.055]);
    place(add(lp, cylX(0.003, 0.03), M.steel), xc + 0.012, 0.0, 0.058);
    const sbL = part('sideBearings', ring, [-0.38, 0, 0], [-0.1, -0.05, 0]);
    const sbR = part('sideBearings', ring, [0.42, 0, 0], [0.1, -0.05, 0]);
    for (const [g, x] of [[sbL, -0.1], [sbR, 0.1]]) {
      place(add(g, ringX(0.0225, 0.032, 0.02), M.steelDark), x, 0, 0);
      place(add(g, ringX(0.032, 0.045, 0.018), M.steel), x, 0, 0);
    }
  }

  // ============================================================ carrier, caps, adjusting nuts, gasket, studs
  {
    const anL = part('adjNuts', carrier, [-0.46, 0, 0], [-0.118, -0.05, 0]);
    const anR = part('adjNuts', carrier, [0.5, 0, 0], [0.118, -0.05, 0]);
    for (const [g, x] of [[anL, -0.118], [anR, 0.118]]) {
      place(add(g, ringX(0.033, 0.0475, 0.008), M.steelDark), x, 0, 0);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        const n = add(g, new THREE.BoxGeometry(0.008, 0.006, 0.006), M.steelDark);
        n.position.set(x, Math.cos(a) * 0.048, Math.sin(a) * 0.048); // the notches the tool and the lock engage
        n.rotation.x = -a;
      }
    }
    const nlL = part('nutLocks', carrier, [-0.3, 0.3, 0], [-0.125, 0.06, 0.0]);
    const nlR = part('nutLocks', carrier, [0.3, 0.3, 0], [0.125, 0.06, 0.0]);
    for (const [g, x] of [[nlL, -0.1255], [nlR, 0.1255]]) {
      place(add(g, new THREE.BoxGeometry(0.003, 0.012, 0.03), M.steelDark), x, 0.0, -0.04);
      place(add(g, hexX(0.004, 0.007), M.steel), x - Math.sign(x) * 0.005, 0.0, -0.05);
    }
    // the caps come off toward the ring gear: their two bolts run along the pinion axis into the carrier (the
    // Toyota 8" third member's saddles are split across the pinion, not top to bottom)
    const bc = part('bearingCaps', carrier, [0, 0, -0.36], [0.0, 0.0, -0.08]);
    for (const x of [-0.1, 0.1]) {
      place(add(bc, halfRingX(0.045, 0.062, 0.028), CAST), x, 0, 0).rotation.x = -Math.PI / 2;
      place(add(bc, new THREE.BoxGeometry(0.028, 0.1, 0.018), CAST), x, 0, -0.062);
      for (const dy of [-0.038, 0.038]) place(add(bc, cylZ(0.006, 0.012, 0.006, 6), M.steelDark), x, dy, -0.075);
    }
    const cr = part('carrier', carrier, [0, 0.45, 0.3], [0.1, 0.1, 0.12]);
    // the mouth flange on the banjo, the dome round the ring gear, the lower halves of the bearing saddles, the nose
    place(add(cr, ringZ(0.132, 0.166, 0.012), CAST), 0, 0, 0.052);
    place(add(cr, latheZ([[0.132, 0], [0.128, 0.03], [0.112, 0.06], [0.085, 0.082], [0.05, 0.09], [0.05, 0.1], [0.0, 0.1], [0.0, 0.092], [0.045, 0.085], [0.08, 0.07], [0.105, 0.045], [0.122, 0.0], [0.132, 0]]), CAST), 0, 0, 0.058);
    for (const x of [-0.1, 0.1]) {
      const low = add(cr, halfRingX(0.045, 0.062, 0.028), CAST);
      low.position.set(x, 0, 0);
      low.rotation.x = Math.PI / 2; // the saddle half, on the dome's side
      place(add(cr, new THREE.BoxGeometry(0.028, 0.09, 0.04), CAST), x, 0, 0.03); // the saddle's web into the dome
    }
    const nose = add(cr, latheZ([[0.034, 0], [0.05, 0], [0.066, -0.08], [0.066, -0.17], [0.034, -0.17], [0.034, 0]]), CAST);
    nose.position.set(0, -pinionDrop, 0.262);
    const gk = part('carrierGasket', carrier, [0, 0.35, 0.2], [0.15, 0.1, 0.045]);
    place(add(gk, ringZ(0.132, 0.164, 0.002), M.gbGasket), 0, 0, 0.045);
    const cn = part('carrierNuts', carrier, [0, 0.42, 0.3], [0.152, 0.15, 0.06]);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + 0.3;
      const x = Math.cos(a) * 0.152;
      const y = Math.sin(a) * 0.152;
      place(add(cn, cylZ(0.004, 0.038), M.steel), x, y, 0.048); // the stud, from inside the banjo through the flange
      place(add(cn, ringZ(0.0045, 0.009, 0.002), M.steelDark), x, y, 0.059);
      place(add(cn, hexZ(0.0065, 0.007), M.steelDark), x, y, 0.0635);
    }
  }

  // ============================================================ housing: banjo, tubes, plugs; the front's inner shafts
  const shafts = [];
  {
    const dirZ = front ? -1 : 1; // which way the carrier mouth faces
    const hs = part('housing', root, [0, 0, -0.5 * dirZ], [-0.2, 0.05, 0]);
    const banjo = add(hs, new THREE.SphereGeometry(0.16, 40, 24), CAST);
    banjo.scale.set(1, 1, 0.7); // the pumpkin: round seen along the pinion (Ø 0.32), shallow front to back, deep enough for the ring gear
    place(add(hs, ringZ(0.1, 0.166, 0.03), CAST), 0, 0, dirZ * 0.03); // the mouth, its face meeting the carrier flange
    const [xl, xr] = [tubes.left, tubes.right];
    place(add(hs, cylX(0.04, Math.abs(xl) - 0.1), CAST), (xl - 0.1) / 2, 0, 0);
    place(add(hs, cylX(0.04, Math.abs(xr) - 0.1), CAST), (xr + 0.1) / 2, 0, 0);
    for (const x of [xl, xr]) place(add(hs, ringX(0.04, 0.052, 0.012), CAST), x + (x < 0 ? 0.006 : -0.006), 0, 0); // the tube ends
    const br = part('breather', root, [0, 0.3, 0], [0.17, 0.08, 0]);
    place(add(br, cylY(0.006, 0.018, 0.004), M.steelDark), front ? -0.17 : 0.17, 0.047, 0);
    place(add(br, cylY(0.0045, 0.012), M.gbBoot || M.rubber), front ? -0.17 : 0.17, 0.062, 0);
    const fp = part('fillPlug', root, [0.0, 0.0, -0.35 * dirZ], [0.09, 0.02, -0.1 * dirZ]);
    place(add(fp, hexZ(0.0135, 0.014), M.steelDark), 0.09, 0.02, -dirZ * 0.097); // on the bowl's back face, beside the ring gear
    place(add(fp, ringZ(0.011, 0.016, 0.002), M.gbGasket), 0.09, 0.02, -dirZ * 0.0915);
    const dp = part('drainPlug', root, [0, -0.4, 0], [0.0, -0.17, 0]);
    place(add(dp, cylY(0.0135, 0.014, 0.0135, 6), M.steelDark), 0, -0.167, 0);
    place(add(dp, cylY(0.016, 0.002), M.gbGasket), 0, -0.1595, 0);
    // the oil: the banjo filled to the filler hole's bottom edge, a little lying in each tube; a body only the glass shows
    const oil = part('oil', root, [0, 0, 0], [0, -0.1, 0]);
    {
      const lvl = -0.012;
      const rO = 0.152;
      const th0 = Math.acos(lvl / rO);
      const bowl = add(oil, new THREE.SphereGeometry(rO, 40, 20, 0, TAU, th0, Math.PI - th0), M.oil, false);
      bowl.scale.set(1, 1, 0.7);
      const top = add(oil, new THREE.CircleGeometry(Math.sqrt(rO * rO - lvl * lvl), 40), M.oil, false);
      top.rotation.x = -Math.PI / 2;
      top.scale.set(1, 1, 0.7);
      top.position.y = lvl;
      for (const x of [xl, xr]) place(add(oil, new THREE.BoxGeometry(Math.abs(x) - 0.1, 0.024, 0.04), M.oil, false), x < 0 ? (x - 0.1) / 2 : (x + 0.1) / 2, -0.024, 0);
      oil.traverse((m) => {
        if (m.isMesh) m.userData.noPick = true;
      });
    }
    if (front) {
      // the inner shafts: from the side gears (the ring gear is now on the left) to the swivel balls
      const xSideR = -(xc - 0.03); // the carrier is turned: local −x is world +x
      const xSideL = -(xc + 0.03);
      const mk = (key, x0, x1, ex) => {
        const g = part(key, root, ex, [(x0 + x1) / 2, 0.04, 0]);
        const len = Math.abs(x1 - x0);
        place(add(g, cylX(0.0165, len - 0.07), M.steel), (x0 + x1) / 2, 0, 0);
        for (const [x, s] of [[x0, Math.sign(x1 - x0)], [x1, -Math.sign(x1 - x0)]]) {
          place(add(g, gearGeo(26, 0.016, 0.04, 0.0, 0, 0.0004), M.steel), x + s * 0.02, 0, 0).rotation.y = Math.PI / 2; // the splines
          place(add(g, ringX(0.0135, 0.0175, 0.0015), M.steelDark), x + s * 0.003, 0, 0); // the snap ring
        }
        shafts.push(g);
        return g;
      };
      mk('shaftL', xSideL + 0.01, swivel.left, [-0.3, 0, 0]); // into the side gear's hub
      mk('shaftR', xSideR - 0.01, swivel.right, [0.3, 0, 0]);
      const seL = part('innerSeals', root, [-0.42, 0, 0], [xl, 0.04, 0]);
      const seR = part('innerSeals', root, [0.42, 0, 0], [xr, 0.04, 0]);
      place(add(seL, ringX(0.017, 0.031, 0.008), M.gbSeal), xl + 0.012, 0, 0);
      place(add(seR, ringX(0.017, 0.031, 0.008), M.gbSeal), xr - 0.012, 0, 0);
    }
  }

  // ------------------------------------------------------------ keys on every mesh, base positions
  for (const p of [...parts].reverse()) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `${pre}:${p.key}`;
    });
  }
  const tmp = new V3();
  const XAXIS = new V3(1, 0, 0);
  const ZAXIS = new V3(0, 0, 1);
  const explodeK = (p, ex) => {
    const far = Math.min(1, p.ex.length() / 0.4);
    return smoother((ex * 1.25 - 0.25 * (1 - far)) / 0.9);
  };

  /**
   * st: {angles: {pinion, axle, dL, dR}, explode 0..1, sub 0..1}: the pinion's angle as kin.js gives it (its world
   * turn is −angle), the axle's mean (world turn +angle about x, forward) and each side's turn beyond that mean
   * (truck left / right) — the differential action: the side gears turn by dL, dR in the case and the spiders spin
   * by their half-difference times the tooth ratio. In the rear's frame the pinion turns by −pinion and the ring
   * by +axle; the front carrier is turned about y, which flips both and swaps the sides. explode sets the whole
   * axle apart; sub only the third member (the ARKA DİF / ÖN DİF close views).
   */
  const update = (st) => {
    const A = st.angles;
    const s = front ? -1 : 1;
    pin.rotation.z = -s * A.pinion;
    ring.rotation.x = s * A.axle;
    const dL = A.dL ?? 0;
    const dR = A.dR ?? 0;
    const [aL, aR] = front ? [-dR, -dL] : [dL, dR]; // in the carrier's own frame
    sides[0].rotation.x = aL;
    sides[1].rotation.x = aR;
    const spin = ((aL - aR) / 2) * (SIDE_TEETH / SPIDER_TEETH);
    for (const {pv, s: side} of spiders) pv.rotation.z = side * spin;
    if (shafts.length) {
      shafts[0].rotation.x = A.axle + dL;
      shafts[1].rotation.x = A.axle + dR;
    }
    const ex = st.explode ?? 0;
    const sub = st.sub ?? 0; // the third member alone, on shorter stretches: the close views keep every part in frame
    for (const p of parts) {
      tmp.copy(p.ex);
      const par = p.g.parent;
      if (par === pin && (tmp.x || tmp.y)) tmp.applyAxisAngle(ZAXIS, -pin.rotation.z);
      if (par === ring && (tmp.y || tmp.z)) tmp.applyAxisAngle(XAXIS, -ring.rotation.x);
      const k = par === root ? explodeK(p, ex) : Math.max(explodeK(p, ex), 0.42 * explodeK(p, sub));
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
  };
  return {root, parts, byKey, carrier, pin, ring, sides, spiders, update};
}
