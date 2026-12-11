// The LN106's propeller shafts, part by part. Rear (double cab): a two-piece shaft, the intermediate shaft from the
// transfer's rear flange to the centre support bearing hung from a crossmember, its splined end carrying the centre
// flange, then the rear shaft with its sleeve yoke (the slip joint, under a dust cover), tube and flange yoke on the
// pinion flange: three universal joints, one slip joint. Front: one shaft from the transfer's right-hand front output
// to the front pinion, the slip joint at the transfer end under the frame-mounted dust cover (guard). Every spider
// kit (cross, four bearing cups, snap rings, grease nipple) is a part of its own, as are the flange bolt sets.
// Each shaft section is built along its own local +z (from the transfer toward the axle) inside a spin group;
// parts are tagged `p:<key>` with an explode vector in their parent's frame.
import * as THREE from 'three';
import {ONE} from './motion.js';
import {cylY, cylZ, ringZ, smoother} from './gearbox.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;

// key, Turkish name, English name; the rear shaft from the transfer back, then the front shaft from the transfer forward
export const PROP_PARTS = [
  ['rFlangeYoke1', 'Arka şaft ön flanş çatalı (transfer tarafı)', 'Rear shaft front flange yoke (at the transfer)'],
  ['uj1', 'Kardan mafsalı No.1: istavroz, 4 iğneli kap, segmanlar, gresörlük', 'Universal joint No.1: spider, 4 bearing cups, snap rings, grease nipple'],
  ['iShaft', 'Ara şaft: kaynaklı çatal, boru ve frezeli mil', 'Intermediate shaft: welded yoke, tube & splined stub'],
  ['cbBearing', 'Askı yatağı rulmanı (bilyalı, kapalı)', 'Centre support bearing (sealed ball bearing)'],
  ['cbCovers', 'Askı yatağı toz kapakları, 2×', 'Centre bearing dust covers, 2×'],
  ['cbCushion', 'Askı yatağı lastiği (takoz)', 'Centre bearing rubber cushion'],
  ['cbBracket', 'Askı yatağı braketi', 'Centre bearing bracket'],
  ['cbBolts', 'Askı braketi cıvata ve somunları, 2×', 'Centre bracket bolts & nuts, 2×'],
  ['cbFlange', 'Orta flanş, pulu ve somunu (frezeli uçta)', 'Centre flange, washer & nut (on the splined stub)'],
  ['rFlangeYoke2', 'Arka şaft orta flanş çatalı', 'Rear shaft centre flange yoke'],
  ['uj2', 'Kardan mafsalı No.2 (askı yatağı arkası)', 'Universal joint No.2 (behind the centre bearing)'],
  ['sleeveYoke', 'Kayar mafsal manşonu (sleeve yoke), iç frezeli', 'Sleeve yoke (slip joint), internally splined'],
  ['slipDust', 'Kayar mafsal toz kapağı, keçesi ve gresörlüğü', 'Slip joint dust cover, seal & grease nipple'],
  ['rShaft', 'Arka şaft: frezeli mil, boru ve kaynaklı çatal', 'Rear shaft: splined stub, tube & welded yoke'],
  ['uj3', 'Kardan mafsalı No.3 (diferansiyel tarafı)', 'Universal joint No.3 (at the differential)'],
  ['rFlangeYoke3', 'Arka şaft arka flanş çatalı (mahruti flanşına)', 'Rear shaft rear flange yoke (on the pinion flange)'],
  ['rFlangeBolts', 'Flanş cıvata, pul ve somunları, 3 × 4', 'Flange bolts, washers & nuts, 3 × 4'],
  ['balanceWeights', 'Balans ağırlıkları (kaynaklı)', 'Balance weights (welded)'],
  ['fFlangeYoke1', 'Ön şaft arka flanş çatalı (transfer tarafı)', 'Front shaft rear flange yoke (at the transfer)'],
  ['fuj1', 'Ön şaft kardan mafsalı No.1', 'Front shaft universal joint No.1'],
  ['fSleeveYoke', 'Ön şaft kayar mafsal manşonu', 'Front shaft sleeve yoke (slip joint)'],
  ['fSlipDust', 'Ön şaft kayar mafsal toz kapağı ve keçesi', 'Front shaft slip joint dust cover & seal'],
  ['fShaft', 'Ön şaft: frezeli mil, boru ve kaynaklı çatal', 'Front shaft: splined stub, tube & welded yoke'],
  ['fuj2', 'Ön şaft kardan mafsalı No.2 (diferansiyel tarafı)', 'Front shaft universal joint No.2 (at the differential)'],
  ['fFlangeYoke2', 'Ön şaft ön flanş çatalı (ön mahruti flanşına)', 'Front shaft front flange yoke (on the front pinion flange)'],
  ['fFlangeBolts', 'Ön şaft flanş cıvata, pul ve somunları, 2 × 4', 'Front shaft flange bolts, washers & nuts, 2 × 4'],
  ['fGuard', 'Ön şaft toz muhafazası ve desteği (şasiye)', 'Front shaft dust cover & stay (on the frame)'],
];

const latheZ = (pts, seg = 48) => {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return g;
};
const hex = (r, len) => cylZ(r, len, r, 6);

/**
 * M: the truck's materials; gearGeo, add: its helpers; rear: {a, cb, b, crossY} the transfer flange face, the centre
 * bearing's centre, the rear pinion flange face and the crossmember's underside (y); front: {a, b} the transfer's
 * front flange face and the front pinion flange face. Returns {rear, front (groups), parts, byKey, update}.
 */
export function buildPropshafts({M, gearGeo, add, rear, front}) {
  const names = Object.fromEntries(PROP_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbBoot ||= new THREE.MeshStandardMaterial({color: '#17181a', roughness: 0.95, metalness: 0});
  M.gbSeal ||= new THREE.MeshStandardMaterial({color: '#4b3331', roughness: 0.85, metalness: 0.05});
  M.psTube ||= new THREE.MeshStandardMaterial({color: '#4e5259', roughness: 0.55, metalness: 0.6});
  const rearG = new THREE.Group();
  const frontG = new THREE.Group();
  const parts = [];
  const byKey = {};
  // a key may be used by more than one group (the flange bolts of both rear sections share one list row)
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
  const ZAXIS = new V3(0, 0, 1);
  // a shaft section: a group at `a` with local +z toward `b`, holding a spin group
  const section = (parent, a, b) => {
    const g = new THREE.Group();
    parent.add(g);
    g.position.copy(a);
    const d = new V3().subVectors(b, a);
    const len = d.length();
    g.quaternion.setFromUnitVectors(ZAXIS, d.clone().normalize());
    const spin = new THREE.Group();
    g.add(spin);
    return {g, spin, len, dir: d.normalize()};
  };
  // a world-aligned group at a flange face, with a spin group: the mating flange's axis is the world z; flip turns it
  // about x so local +z points rearward, like the rear sections (which also turn about x)
  const endGroup = (parent, pt, flip) => {
    const g = new THREE.Group();
    parent.add(g);
    g.position.copy(pt);
    if (flip) g.rotation.x = Math.PI;
    const spin = new THREE.Group();
    g.add(spin);
    return {g, spin};
  };
  // an explode offset given in the frame of gFrom's parent, expressed in the frame of gTo's parent
  const exIn = (ex, gFrom, gTo) => new V3(...ex).applyQuaternion(gFrom.parent.quaternion).applyQuaternion(gTo.parent.quaternion.clone().invert()).toArray();
  const UJ = 0.045; // a flange face to its universal joint's centre
  const spins = [];

  // ------------------------------------------------------------ joint pieces
  const EAR = 0.034; // the yoke ears' centre offset from the axis
  // a flange yoke: the flange face at z0, the ears (on the x axis) reaching toward dir to the joint at z0 + dir·0.045
  const flangeYoke = (g, z0, dir) => {
    place(add(g, ringZ(0.0225, 0.047, 0.012), M.steelDark), 0, 0, z0 + dir * 0.006);
    place(add(g, cylZ(0.03, 0.012), M.steelDark), 0, 0, z0 + dir * 0.022); // the hub, leaving the recess for the mating nut
    for (const s of [-1, 1]) place(add(g, new THREE.BoxGeometry(0.014, 0.03, 0.048), M.steelDark), s * EAR, 0, z0 + dir * 0.036);
  };
  // a welded shaft yoke round the joint at zc, its ears on the y axis, its base toward dir where the tube starts
  const shaftYoke = (g, zc, dir) => {
    for (const s of [-1, 1]) place(add(g, new THREE.BoxGeometry(0.03, 0.014, 0.053), M.steelDark), 0, s * EAR, zc + dir * 0.0115);
    place(add(g, cylZ(0.04, 0.012), M.steelDark), 0, 0, zc + dir * 0.044);
  };
  // a spider kit: the cross, four cups in the ears, their snap rings, the grease nipple. The arm on x (in the flange
  // yoke's ears) goes in g at zc; the arm on y (in the shaft yoke's ears) in g2 at zc2 when the two yokes turn about
  // different axes, so each arm stays in its own yoke whatever the joint angle
  const ujKit = (key, g, zc, ex, g2 = null, zc2 = zc) => {
    const k = part(key, g, ex, [0.04, 0.04, zc]);
    const k2 = g2 ? part(key, g2, exIn(ex, g, g2), [0.04, 0.04, zc2]) : k;
    for (const ax of ['x', 'y']) {
      const host = ax === 'x' ? k : k2;
      const z = ax === 'x' ? zc : zc2;
      const cross = add(host, new THREE.CylinderGeometry(0.0085, 0.0085, 0.082, 12), M.steel);
      cross.position.z = z;
      cross.rotation.z = ax === 'x' ? Math.PI / 2 : 0;
      for (const s of [-1, 1]) {
        const cup = add(host, new THREE.CylinderGeometry(0.0145, 0.0145, 0.02, 20), M.steelDark);
        const ring = add(host, new THREE.CylinderGeometry(0.017, 0.017, 0.0015, 20), M.steel);
        if (ax === 'x') {
          cup.rotation.z = Math.PI / 2;
          cup.position.set(s * 0.031, 0, z);
          ring.rotation.z = Math.PI / 2;
          ring.position.set(s * 0.0415, 0, z);
        } else {
          cup.position.set(0, s * 0.031, z);
          ring.position.set(0, s * 0.0415, z);
        }
      }
    }
    const nip = add(k, new THREE.CylinderGeometry(0.0025, 0.0025, 0.012, 8), M.brass);
    nip.position.set(0.009, 0.009, zc - 0.004);
    nip.rotation.z = -Math.PI / 4;
    return k;
  };
  // four bolts through a flange pair whose mating face is at zf: heads on the yoke side (toward dir), nuts beyond
  const flangeBolts = (g, zf, dir) => {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + TAU / 8;
      const x = Math.cos(a) * 0.036;
      const y = Math.sin(a) * 0.036;
      place(add(g, cylZ(0.005, 0.04), M.steel), x, y, zf);
      place(add(g, hex(0.007, 0.007), M.steel), x, y, zf + dir * 0.0155);
      place(add(g, hex(0.007, 0.007), M.steelDark), x, y, zf - dir * 0.0155);
      place(add(g, ringZ(0.0055, 0.0095, 0.002), M.steelDark), x, y, zf - dir * 0.013);
    }
  };
  const tubeOf = (g, z0, z1, r) => {
    place(add(g, cylZ(r, z1 - z0 - 0.04), M.psTube), 0, 0, (z0 + z1) / 2);
    place(add(g, cylZ(r - 0.007, 0.02, r), M.psTube), 0, 0, z0 + 0.01);
    place(add(g, cylZ(r, 0.02, r - 0.007), M.psTube), 0, 0, z1 - 0.01);
  };
  const weight = (g, z, a, r) => place(add(g, new THREE.BoxGeometry(0.026, 0.0035, 0.03), M.steel), Math.cos(a) * (r + 0.001), Math.sin(a) * (r + 0.001), z).rotation.z = a + Math.PI / 2;

  // ============================================================ rear: the intermediate shaft to the centre bearing
  // Each flange yoke sits flat on its mating flange, on that flange's horizontal axis; the tilted shaft sections run
  // from joint centre to joint centre, so the universal joints take the whole angle.
  const a1 = new V3(...rear.a);
  const cb = new V3(...rear.cb);
  const b2 = new V3(...rear.b);
  const J1 = a1.clone().setZ(a1.z - UJ); // joint No.1, behind the transfer's flange face
  const J3 = b2.clone().setZ(b2.z + UJ); // joint No.3, ahead of the pinion's flange face
  const e1 = endGroup(rearG, a1, true);
  spins.push([e1.spin, 1]);
  const s1 = section(rearG, J1, cb);
  spins.push([s1.spin, 1]);
  const len1 = s1.len; // the bearing's centre
  {
    const fy = part('rFlangeYoke1', e1.spin, [0, 0, -0.16], [0.047, 0.02, 0.006]);
    flangeYoke(fy, 0, 1);
    const fb0 = part('rFlangeBolts', e1.spin, [0, -0.2, 0], [0.036, -0.036, 0]);
    flangeBolts(fb0, 0, 1);
    ujKit('uj1', e1.spin, UJ, [0, 0.18, -0.06], s1.spin, 0);
    const sh = part('iShaft', s1.spin, [0, 0, 0], [0.0325, 0.04, len1 / 2]);
    shaftYoke(sh, 0, 1);
    tubeOf(sh, 0.056, len1 - 0.09, 0.0325);
    place(add(sh, cylZ(0.026, 0.074), M.steel), 0, 0, len1 - 0.053); // the shoulder up to the bearing seat
    place(add(sh, cylZ(0.0195, 0.144), M.steel), 0, 0, len1 - 0.008); // the stub through the bearing, ending at the flange nut
    place(add(sh, gearGeo(24, 0.0185, 0.034, 0.015, 0, 0.0004), M.steel), 0, 0, len1 + 0.033); // the splines for the flange
    const fb = part('rFlangeBolts', s1.spin, [0, -0.2, 0], [0.036, -0.036, len1 + 0.05]);
    flangeBolts(fb, len1 + 0.05, 1);
    const bw = part('balanceWeights', s1.spin, [0, 0.14, 0], [0.0, 0.04, 0.26]);
    weight(bw, 0.26, 0.4, 0.0325);
    weight(bw, len1 - 0.2, 2.2, 0.0325);
    // the centre flange on the splines, its nut in the recess of the mating yoke
    const cf = part('cbFlange', s1.spin, [0, 0, 0.14], [0.047, 0.03, len1 + 0.04]);
    place(add(cf, cylZ(0.03, 0.034), M.steelDark), 0, 0, len1 + 0.033);
    place(add(cf, ringZ(0.0225, 0.047, 0.012), M.steelDark), 0, 0, len1 + 0.044);
    place(add(cf, ringZ(0.017, 0.0215, 0.003), M.steel), 0, 0, len1 + 0.0515);
    place(add(cf, hex(0.015, 0.012), M.steel), 0, 0, len1 + 0.059);
    const fy2 = part('rFlangeYoke2', s1.spin, [0, 0, 0.22], [0.047, 0.03, len1 + 0.06]);
    flangeYoke(fy2, len1 + 0.05, 1);
  }
  // the centre support bearing: in a world-aligned group at the bearing's centre; the bearing and cushion take the shaft's axis
  {
    const cbG = new THREE.Group();
    cbG.position.copy(cb);
    rearG.add(cbG);
    const along = (m) => {
      m.quaternion.copy(s1.g.quaternion);
      return m;
    };
    const br = part('cbBearing', cbG, [0, -0.13, 0], [0.0, -0.04, 0]);
    along(add(br, ringZ(0.0205, 0.0375, 0.023), M.steel));
    along(add(br, ringZ(0.0255, 0.032, 0.024), M.steelDark));
    const cv = part('cbCovers', cbG, [0, -0.2, 0], [0.04, -0.03, 0.03]);
    for (const s of [-1, 1]) {
      const c = along(add(cv, latheZ([[0.022, 0], [0.042, 0], [0.042, 0.004], [0.03, 0.004], [0.03, 0.012], [0.022, 0.012]]), M.steelDark));
      c.position.copy(s1.dir).multiplyScalar(s * 0.0125);
      if (s < 0) c.rotateX(Math.PI);
    }
    const cu = part('cbCushion', cbG, [0, -0.27, 0], [0.06, -0.06, 0]);
    along(add(cu, new THREE.TorusGeometry(0.052, 0.016, 12, 40), M.rubber));
    along(add(cu, ringZ(0.0375, 0.045, 0.024), M.rubber));
    const yTop = rear.crossY - cb.y; // the crossmember's underside, in the group
    const bk = part('cbBracket', cbG, [0, 0.14, 0], [0.075, 0.03, 0]);
    along(add(bk, ringZ(0.066, 0.072, 0.03), M.steelDark));
    for (const s of [-1, 1]) place(add(bk, new THREE.BoxGeometry(0.008, yTop - 0.02, 0.05), M.steelDark), s * 0.068, (yTop + 0.02) / 2, 0);
    place(add(bk, new THREE.BoxGeometry(0.19, 0.006, 0.07), M.steelDark), 0, yTop - 0.003, 0);
    const bb = part('cbBolts', cbG, [0, 0.26, 0], [0.085, yTop, 0.02]);
    for (const s of [-1, 1]) {
      place(add(bb, cylY(0.005, 0.03), M.steel), s * 0.085, yTop + 0.008, 0);
      place(add(bb, cylY(0.0075, 0.007, 0.0075, 6), M.steel), s * 0.085, yTop - 0.0095, 0);
    }
  }
  // the rear shaft from universal joint No.2 to No.3, its flange yoke flat on the pinion flange
  const p2 = new V3().copy(J1).addScaledVector(s1.dir, len1 + 0.095);
  const s2 = section(rearG, p2, J3);
  spins.push([s2.spin, 1]);
  const len2 = s2.len;
  const e3 = endGroup(rearG, b2, true);
  spins.push([e3.spin, 1]);
  ujKit('uj2', s1.spin, len1 + 0.095, [0, 0.18, 0.12], s2.spin, 0);
  {
    const sy = part('sleeveYoke', s2.spin, [0, 0, 0.1], [0.034, 0.04, 0.1]);
    shaftYoke(sy, 0, 1);
    place(add(sy, cylZ(0.034, 0.1), M.steel), 0, 0, 0.1);
    const sd = part('slipDust', s2.spin, [0, 0.16, 0.14], [0.04, 0.04, 0.158]);
    place(add(sd, latheZ([[0.028, 0], [0.04, 0], [0.04, 0.006], [0.034, 0.016], [0.028, 0.016]]), M.steelDark), 0, 0, 0.15);
    place(add(sd, ringZ(0.0275, 0.034, 0.004), M.gbSeal), 0, 0, 0.163);
    const nip = add(sd, new THREE.CylinderGeometry(0.0025, 0.0025, 0.012, 8), M.brass);
    nip.position.set(0, 0.038, 0.09);
    const sh = part('rShaft', s2.spin, [0, 0, 0.26], [0.0325, 0.04, len2 / 2 + 0.05]);
    place(add(sh, gearGeo(24, 0.019, 0.09, 0.014, 0, 0.0004), M.steel), 0, 0, 0.135); // the splines, sliding in the sleeve
    place(add(sh, cylZ(0.0325, 0.02, 0.021), M.steel), 0, 0, 0.185);
    tubeOf(sh, 0.195, len2 - 0.055, 0.0325);
    shaftYoke(sh, len2, -1);
    ujKit('uj3', e3.spin, -UJ, [0, 0.18, 0.32], s2.spin, len2);
    const fy3 = part('rFlangeYoke3', e3.spin, [0, 0, 0.44], [0.047, 0.03, -0.006]);
    flangeYoke(fy3, 0, -1);
    const fb = part('rFlangeBolts', e3.spin, [0, -0.2, 0.1], [0.036, -0.036, 0]);
    flangeBolts(fb, 0, -1);
    const bw = part('balanceWeights', s2.spin, [0, 0.14, 0.05], [0.0, 0.04, len2 - 0.095]);
    weight(bw, len2 - 0.095, 2.6, 0.0325);
  }

  // ============================================================ front: one shaft, the slip joint at the transfer end
  const fa = new V3(...front.a);
  const fb2 = new V3(...front.b);
  const Ja = fa.clone().setZ(fa.z + UJ); // the joint ahead of the transfer's front flange
  const Jb = fb2.clone().setZ(fb2.z - UJ); // the joint behind the front pinion's flange
  const ea = endGroup(frontG, fa, false);
  spins.push([ea.spin, -1]);
  const sf = section(frontG, Ja, Jb);
  spins.push([sf.spin, -1]);
  const eb = endGroup(frontG, fb2, false);
  spins.push([eb.spin, -1]);
  const lenF = sf.len;
  {
    const fy = part('fFlangeYoke1', ea.spin, [0, 0, -0.16], [0.047, 0.02, 0.006]);
    flangeYoke(fy, 0, 1);
    ujKit('fuj1', ea.spin, UJ, [0, 0.18, -0.06], sf.spin, 0);
    const sy = part('fSleeveYoke', sf.spin, [0, 0, 0.0], [0.03, 0.04, 0.115]);
    shaftYoke(sy, 0, 1);
    place(add(sy, cylZ(0.03, 0.12), M.steel), 0, 0, 0.116);
    const sd = part('fSlipDust', sf.spin, [0, 0.16, 0.08], [0.036, 0.04, 0.185]);
    place(add(sd, latheZ([[0.0245, 0], [0.036, 0], [0.036, 0.006], [0.03, 0.016], [0.0245, 0.016]]), M.steelDark), 0, 0, 0.176);
    place(add(sd, ringZ(0.024, 0.03, 0.004), M.gbSeal), 0, 0, 0.189);
    const nip = add(sd, new THREE.CylinderGeometry(0.0025, 0.0025, 0.012, 8), M.brass);
    nip.position.set(0, 0.034, 0.105);
    const sh = part('fShaft', sf.spin, [0, 0, 0.28], [0.032, 0.04, lenF / 2 + 0.1]);
    place(add(sh, gearGeo(22, 0.016, 0.12, 0.011, 0, 0.0004), M.steel), 0, 0, 0.155);
    place(add(sh, cylZ(0.026, 0.02, 0.018), M.steel), 0, 0, 0.225);
    tubeOf(sh, 0.235, lenF - 0.055, 0.026);
    shaftYoke(sh, lenF, -1);
    ujKit('fuj2', eb.spin, -UJ, [0, 0.18, 0.34], sf.spin, lenF);
    const fy2 = part('fFlangeYoke2', eb.spin, [0, 0, 0.46], [0.047, 0.03, -0.006]);
    flangeYoke(fy2, 0, -1);
    const bolts = part('fFlangeBolts', ea.spin, [0, -0.2, 0], [0.036, -0.036, 0]);
    flangeBolts(bolts, 0, 1);
    const bolts2 = part('fFlangeBolts', eb.spin, [0, -0.2, 0], [0.036, -0.036, 0]);
    flangeBolts(bolts2, 0, -1);
    const bw = part('balanceWeights', sf.spin, [0, 0.14, 0], [0.0, 0.035, 0.555]);
    weight(bw, 0.555, 1.1, 0.026);
    // the dust cover over the slip joint, hung from a stay on the frame (the right rail is above and outboard)
    const gd = part('fGuard', sf.g, [0, 0.3, 0], [-0.02, 0.07, 0.115]);
    const shell = add(gd, new THREE.CylinderGeometry(0.056, 0.056, 0.2, 24, 1, true, Math.PI * 0.75, Math.PI * 1.1), M.steelDark);
    shell.material = M.steelDark.clone();
    shell.material.side = THREE.DoubleSide;
    M.psGuard ||= shell.material;
    shell.rotation.x = Math.PI / 2;
    shell.position.set(0, 0, 0.125);
    place(add(gd, new THREE.BoxGeometry(0.15, 0.004, 0.03), M.steelDark), 0.105, 0.08, 0.055); // the stay out over the shaft toward the right rail's inner face, above the fuel tube
    place(add(gd, new THREE.BoxGeometry(0.004, 0.034, 0.03), M.steelDark), 0.032, 0.063, 0.055); // the riser off the shell's top
    place(add(gd, new THREE.BoxGeometry(0.004, 0.07, 0.08), M.steelDark), 0.182, 0.045, 0.055); // its pad, a rubber's width off the rail
  }

  // ------------------------------------------------------------ keys on every mesh, base positions
  for (const p of [...parts].reverse()) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `p:${p.key}`;
    });
  }
  const tmp = new V3();
  const explodeK = (p, ex) => {
    const far = Math.min(1, p.ex.length() / 0.4);
    return smoother((ex * 1.25 - 0.25 * (1 - far)) / 0.9);
  };

  /**
   * st: {angles: {rearProp, frontProp}, explode 0..1}. A member's world turn is −angle; the rear sections' local +z
   * points rearward, so they spin by +angle, the front section (local +z forward) by −angle.
   */
  const QFLIP = new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), Math.PI);
  const QID = new THREE.Quaternion();
  const jNow = new V3();
  /** an end group's pose with the axle's motion: Dm·T(pt)·R(flip) */
  const endAt = (e, pt, flip, Dm) => {
    e.g.matrixAutoUpdate = false;
    e.g.matrix.compose(pt, flip ? QFLIP : QID, ONE).premultiply(Dm);
    e.g.matrixWorldNeedsUpdate = true;
  };
  const update = (st) => {
    const A = st.angles;
    for (const [sp, sgn] of spins) sp.rotation.z = sgn * (sgn > 0 ? A.rearProp : A.frontProp);
    // the motion: the pinion flanges ride the axles (st.D: D⁻¹ per axle, in this module's frame), so the rear shaft re-aims
    // from joint No.2 to joint No.3 and the front shaft from its slip joint to the joint at the front pinion (the slip
    // joints take the length)
    if (st.D) {
      jNow.copy(J3).applyMatrix4(st.D.r).sub(p2).normalize();
      s2.g.quaternion.setFromUnitVectors(ZAXIS, jNow);
      endAt(e3, b2, true, st.D.r);
      jNow.copy(Jb).applyMatrix4(st.D.f).sub(Ja).normalize();
      sf.g.quaternion.setFromUnitVectors(ZAXIS, jNow);
      endAt(eb, fb2, false, st.D.f);
    }
    const ex = st.explode ?? 0;
    for (const p of parts) {
      tmp.copy(p.ex);
      const par = p.g.parent;
      const spin = spins.find(([sp]) => sp === par);
      if (spin && (tmp.x || tmp.y)) tmp.applyAxisAngle(ZAXIS, -par.rotation.z);
      p.g.position.copy(p.base).addScaledVector(tmp, explodeK(p, ex));
    }
  };
  return {rear: rearG, front: frontG, parts, byKey, update};
}
