// The G52 five-speed of the LN106, built part by part in metres in the gearbox's own frame: the mainshaft axis is
// the z axis (+z forward, toward the clutch), +y up, +x right, origin on the axis at the crank height. Every part is
// its own group with a bilingual name and an explode offset, so a visitor can pick the gearbox, pull it apart along
// its shafts and read each piece, the way the wheel ends work.
//
// The layout follows the real G52 (Toyota EPC, LN106R): in the main case the input shaft (18-tooth gear, 4th-gear
// cone) on its ball bearing with the pilot needles in its bore; the output shaft with the 3-4 hub and sleeve, 3rd,
// 2nd, the 1-2 hub and sleeve, 1st, each free gear on needle rollers between thrust washers and snap rings, brass
// synchroniser rings, shifting keys and springs; the one-piece counter gear (30-31-25-14 teeth and the 13-tooth
// reverse teeth); the reverse idler that slides along its shaft into the reverse teeth cut on the 1-2 sleeve; the
// centre ball bearings in the case's back wall under their retainer plate. Behind the wall, in the transfer adapter,
// the 5th set the G52 added to the four-speed: the 24-tooth 5th gear pressed on the output shaft and, on the
// countershaft, the free 47-tooth counter 5th gear with its needles, the splined hub (spline piece No.5), the No.3
// sleeve and its one brass ring. The aluminium case and adapter, sealed with FIPG, with bolts, drain and filler
// plugs, back-up light switch and mount. On top, the shift fork shafts with their forks, pins, shift heads, detent
// balls and springs, interlock pins, the reverse shift head and the reverse arm; the shift lever retainer with its
// gasket and breather, the lever's ball seat, cap and spring, the inner dust boot, the lever, the console boot and
// the knob. The lever, the fork shaft it sits in, that shaft's fork and the fork's sleeve move as one on every shift,
// and the reverse arm swings the idler into mesh when the 5-R shaft goes forward.
import * as THREE from 'three';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;

// the part names, Turkish first, in the order the list shows them: front to back, then the shift mechanism and lever
export const GEARBOX_PARTS = [
  ['retainer', 'Ön rulman kapağı', 'Front bearing retainer'],
  ['retainerGasket', 'Ön kapak contası', 'Front retainer gasket'],
  ['frontSeal', 'Giriş mili keçesi', 'Input shaft oil seal'],
  ['retainerBolts', 'Ön kapak cıvataları, 4×', 'Front retainer bolts, 4×'],
  ['input', 'Giriş mili, 18 dişli sabit dişli ve 4. vites konisi', 'Input shaft with its 18-tooth gear and 4th-gear cone'],
  ['inputBearing', 'Giriş mili bilyalı rulmanı', 'Input shaft ball bearing'],
  ['inputSnap', 'Giriş rulmanı segmanları', 'Input bearing snap rings'],
  ['pilotBearing', 'Pilot iğneli rulman, 13 iğne', 'Pilot needle rollers, 13×'],
  ['ring34', '3-4 senkromeç halkaları (pirinç), 2×', '3-4 synchroniser rings (brass), 2×'],
  ['hub34', '3-4 senkromeç göbeği (No.2)', '3-4 clutch hub No.2'],
  ['sleeve34', '3-4 kavrama bileziği (No.2)', '3-4 hub sleeve No.2'],
  ['gear3', '3. vites dişlisi, 27 diş', '3rd gear, 27 teeth'],
  ['gear2', '2. vites dişlisi, 35 diş', '2nd gear, 35 teeth'],
  ['ring12', '1-2 senkromeç halkaları (pirinç), 2×', '1-2 synchroniser rings (brass), 2×'],
  ['hub12', '1-2 senkromeç göbeği (No.1)', '1-2 clutch hub No.1'],
  ['sleeve12', '1-2 kavrama bileziği (No.1) ve geri vites dişlisi, 37 diş', '1-2 hub sleeve No.1 with the reverse gear teeth, 37'],
  ['gear1', '1. vites dişlisi, 33 diş', '1st gear, 33 teeth'],
  ['keys', 'Senkromeç kamaları (shifting key), 3× her göbekte', 'Shifting keys, 3 per hub'],
  ['keySprings', 'Kama yayları, 2× her göbekte', 'Key springs, 2 per hub'],
  ['needles', 'İğneli rulmanlar: 1., 2., 3. ve ara mil 5. dişlisi', 'Needle roller bearings: 1st, 2nd, 3rd and counter 5th'],
  ['thrustWashers', 'Baskı pulları ve iç bilezikler', 'Thrust washers & inner races'],
  ['snapRings', 'Mil segmanları (seçmeli kalınlık)', 'Shaft snap rings (selective)'],
  ['main', 'Ana (çıkış) mili', 'Output (main) shaft'],
  ['rearBearing', 'Ana mil orta bilyalı rulmanı', 'Output shaft centre ball bearing'],
  ['bearingPlate', 'Arka rulman tespit plakası ve cıvataları', 'Rear bearing retainer plate & bolts'],
  ['gear5', '5. vites dişlisi, 24 diş (ana mile pres)', '5th gear, 24 teeth (pressed on the output shaft)'],
  ['counter', 'Ara mil dişli bloğu: 30-31-25-14 diş ve 13 dişli geri vites', 'Counter gear: 30-31-25-14 teeth and the 13-tooth reverse'],
  ['counter5', 'Ara mil 5. vites dişlisi, 47 diş (boşta)', 'Counter 5th gear, 47 teeth (free)'],
  ['hub5', '5. vites senkromeç göbeği (freze parçası No.5, ara milde)', '5th clutch hub (spline piece No.5, on the countershaft)'],
  ['sleeve5', '5. vites kavrama bileziği (No.3)', '5th hub sleeve No.3'],
  ['ring5', '5. vites senkromeç halkası (pirinç)', '5th synchroniser ring (brass)'],
  ['counterBearings', 'Ara mil rulmanları: ön ve orta', 'Countershaft bearings: front & centre'],
  ['idler', 'Geri vites ara dişlisi, 18 diş (kayar)', 'Reverse idler gear, 18 teeth (sliding)'],
  ['idlerShaft', 'Ara dişli mili ve tespit plakası', 'Idler shaft & stopper'],
  ['case', 'Şanzıman gövdesi (alüminyum)', 'Transmission case (aluminium)'],
  ['adapter', 'Transfer ara gövdesi (uzatma)', 'Transfer adapter housing'],
  ['caseGasket', 'Sızdırmazlık: gövde-ara gövde FIPG, transfer contası', 'Sealing: case-to-adapter FIPG, transfer gasket'],
  ['caseBolts', 'Ara gövde cıvataları', 'Adapter bolts'],
  ['drainPlug', 'Boşaltma tapası ve pulu', 'Drain plug & gasket'],
  ['fillPlug', 'Dolum tapası', 'Filler plug'],
  ['breather', 'Havalandırma tapası (kol yuvasında)', 'Breather plug (on the lever retainer)'],
  ['oil', 'Şanzıman yağı · 75W-90 GL-4/GL-5', 'Gear oil · 75W-90 GL-4/GL-5'],
  ['backupSwitch', 'Geri vites lamba müşiri', 'Back-up light switch'],
  ['mount', 'Şanzıman takozu ve braketi', 'Transmission mount & bracket'],
  ['rail12', '1-2 çatal mili (No.1)', '1-2 shift fork shaft No.1'],
  ['rail34', '3-4 çatal mili (No.2)', '3-4 shift fork shaft No.2'],
  ['rail5R', '5-R çatal mili (No.3 / geri)', '5-R shift fork shaft (No.3 / reverse)'],
  ['fork12', '1-2 vites çatalı (No.1)', '1-2 shift fork No.1'],
  ['fork34', '3-4 vites çatalı (No.2)', '3-4 shift fork No.2'],
  ['fork5', '5. vites çatalı (No.3)', '5th shift fork No.3'],
  ['forkPins', 'Çatal tespit pimleri (yaylı), 3×', 'Fork slotted spring pins, 3×'],
  ['shiftHeads', 'Çatal başlıkları (kol yuvaları)', 'Shift heads'],
  ['detents', 'Kilit bilyaları, yayları ve tapaları', 'Detent balls, springs & plugs'],
  ['interlock', 'Kilitleme pimleri ve bilyası', 'Interlock pins & ball'],
  ['revHead', 'Geri vites çatal başlığı ve pimi', 'Reverse shift head & pin'],
  ['revArm', 'Geri vites kolu, pabucu ve braketi', 'Reverse shift arm, shoe & bracket'],
  ['leverRetainer', 'Vites kolu yuvası (kontrol muhafazası)', 'Shift lever retainer'],
  ['leverRetGasket', 'Yuva contası ve cıvataları, 4×', 'Retainer gasket & bolts, 4×'],
  ['leverSeat', 'Kol küresel yatağı (plastik)', 'Shift lever ball seat'],
  ['leverCap', 'Kol baskı kapağı ve yayı', 'Shift lever cap & spring'],
  ['bootInner', 'İç toz körüğü (lastik)', 'Inner dust boot'],
  ['lever', 'Vites kolu', 'Gear shift lever'],
  ['bootOuter', 'Konsol körüğü', 'Console shift boot'],
  ['knob', 'Vites topuzu', 'Gear shift knob'],
];

// ------------------------------------------------------------ geometry helpers (about the z axis unless named)
// a lathe about the z axis from (r, z) points
export const latheZ = (pts, seg = 48) => {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2); // lathe axis y → z (profile height becomes +z)
  return g;
};
// a ring (tube) from rIn to rOut, w wide, centred on z = 0
export const ringZ = (rIn, rOut, w, seg = 48) => latheZ([[rIn, -w / 2], [rOut, -w / 2], [rOut, w / 2], [rIn, w / 2], [rIn, -w / 2]], seg);
// a solid cylinder along z; r0 at -z, r1 at +z
export const cylZ = (r0, len, r1 = r0, seg = 40) => {
  const g = new THREE.CylinderGeometry(r1, r0, len, seg);
  g.rotateX(Math.PI / 2);
  return g;
};
// a solid cylinder along y (r0 at the bottom)
export const cylY = (r0, len, r1 = r0, seg = 32) => new THREE.CylinderGeometry(r1, r0, len, seg);
// a solid cylinder along x
export const cylX = (r, len, seg = 24) => {
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  g.rotateZ(Math.PI / 2);
  return g;
};
// a coil spring along y from 0 to len
export const helixY = (r, wire, turns, len, seg = 120) => {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const a = u * turns * TAU;
    pts.push(new V3(Math.cos(a) * r, u * len, Math.sin(a) * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, wire, 6, false);
};
// a brass blocker ring: a short cone with teeth read as a rim; the cone opens toward +z when dir = 1
const blockerRing = (dir) => latheZ([[0.031, -0.0045 * dir], [0.042, -0.0045 * dir], [0.046, 0.0045 * dir], [0.036, 0.0045 * dir], [0.031, -0.0045 * dir]], 48);
export const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const ss = (a, b, t) => smoother((t - a) / (b - a));
export const clamp1 = (x) => Math.max(-1, Math.min(1, x));

// the shift pattern: which fork shaft each gear lives on, and which way the shaft (and the sleeve) moves for it.
// Knob forward = shaft back (−z): 1st, 3rd, 5th; knob back = shaft forward (+z): 2nd, 4th, R. Gates: 1-2 left,
// 3-4 centre, 5-R right (the lever's tip moves opposite the knob, so the 1-2 shaft sits to the right of the centre).
const RAIL_OF = {1: 'rail12', 2: 'rail12', 3: 'rail34', 4: 'rail34', 5: 'rail5R', R: 'rail5R', N: 'rail34'};
const DIR_OF = {1: -1, 2: 1, 3: -1, 4: 1, 5: -1, R: 1, N: 0};
const RAIL_X = {rail12: 0.022, rail34: 0, rail5R: -0.022};
const THROW = 0.02; // the sleeve's travel to a gear
/** where the three shafts and the lever's gate are for a gear, or across a shift {from, to, k} */
export const shiftPose = (gear, shift) => {
  const off = {rail12: 0, rail34: 0, rail5R: 0};
  if (!shift || !(shift.k < 1)) {
    off[RAIL_OF[gear] || 'rail34'] = DIR_OF[gear] ?? 0;
    return {gateX: RAIL_X[RAIL_OF[gear] || 'rail34'], off};
  }
  // out of the old gear, across the gate, into the new one
  const a = ss(0, 0.36, shift.k);
  const b = ss(0.36, 0.64, shift.k);
  const c = ss(0.64, 1, shift.k);
  const rf = RAIL_OF[shift.from] || 'rail34';
  const rt = RAIL_OF[shift.to] || 'rail34';
  off[rf] += (DIR_OF[shift.from] ?? 0) * (1 - a);
  off[rt] += (DIR_OF[shift.to] ?? 0) * c;
  return {gateX: RAIL_X[rf] + (RAIL_X[rt] - RAIL_X[rf]) * b, off};
};

/**
 * M, HOUSE: the truck's materials (new ones are added to M so the truck's ghost and highlight twins cover them);
 * GB: SPEC.gearbox; GZ: the z of every station; gearGeo, radii, add: the truck's helpers; zFront: the clutch
 * housing's rear face (the case's front); zRear: the adapter's rear face (the transfer's front); shaftTail: the
 * mainshaft's rearmost z (it carries the transfer input gear); noseZ: where the input shaft's nose ends (in the pilot
 * bearing); quillTo: where the retainer's quill, which the release bearing hub slides on, ends.
 */
export function buildGearbox({M, HOUSE, GB, GZ, gearGeo, radii, add, zFront, zRear, shaftTail, noseZ = zFront + 0.21, quillTo = zFront + 0.035}) {
  const C = GB.C;
  M.gbGasket ||= new THREE.MeshStandardMaterial({color: '#b9a57c', roughness: 0.95, metalness: 0});
  M.gbSeal ||= new THREE.MeshStandardMaterial({color: '#4b3331', roughness: 0.85, metalness: 0.05});
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.gbBoot ||= new THREE.MeshStandardMaterial({color: '#17181a', roughness: 0.95, metalness: 0});
  M.gbNeedle ||= new THREE.MeshStandardMaterial({color: '#aeb3ba', roughness: 0.4, metalness: 0.9});
  const names = Object.fromEntries(GEARBOX_PARTS.map(([k, tr, en]) => [k, {tr, en}]));

  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  const part = (key, parent, ex, at = [0, 0, 0]) => {
    const g = new THREE.Group();
    parent.add(g);
    const p = {key, g, ex: new V3(...ex), at: new V3(...at), base: new V3(), tr: names[key].tr, en: names[key].en};
    parts.push(p);
    byKey[key] = p;
    return g;
  };
  // a mesh that belongs to a part but lives inside another group (so it rides with that group)
  const owned = (mesh, key) => {
    mesh.userData.part = `g:${key}`;
    return mesh;
  };
  const place = (m, x, y, z) => {
    m.position.set(x, y, z);
    return m;
  };

  // the shaft groups: everything on a shaft is a child and turns with it
  const input = new THREE.Group();
  const main = new THREE.Group();
  const counter = new THREE.Group();
  counter.position.y = -C;
  root.add(input, main, counter);

  const zCaseRear = 0.29; // the case's back wall, where the centre bearings sit
  const zStack = (z) => (z - 0.4) * 1.1; // the mainshaft stack fans out from its middle
  const yAd = -0.03; // the adapter's axis sits below the mainshaft so it covers the countershaft's 5th set
  const yRail = 0.078; // the fork shafts' height
  const yPivot = 0.182; // the lever's ball
  const zPivot = 0.245;

  // a rounded-rectangle prism along +z from 0 to d, centred on the shape's origin (the cast cases have no sharp corners)
  const roundRectZ = (w, h, r, d) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false);
    s.lineTo(w / 2, h / 2 - r);
    s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false);
    s.lineTo(-w / 2 + r, h / 2);
    s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-w / 2, -h / 2 + r);
    s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, 1.5 * Math.PI, false);
    return new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false});
  };

  // ============================================================ case, adapter, sealing, retainer, plugs, switch, mount
  {
    const cs = part('case', root, [0, 0.42, 0], [0.13, 0.08, 0.5]);
    place(add(cs, roundRectZ(0.25, 0.29, 0.035, zFront - zCaseRear), HOUSE.box), 0, -0.045, zCaseRear);
    place(add(cs, new THREE.BoxGeometry(0.2, 0.04, 0.3), HOUSE.box), 0, -0.205, 0.5);
    for (const x of [-0.06, 0, 0.06]) place(add(cs, new THREE.BoxGeometry(0.014, 0.012, 0.36), HOUSE.box), x, 0.105, 0.5);
    const ad = part('adapter', root, [0, -0.22, -0.38], [0.12, 0.02, 0.2]);
    const zFl = zCaseRear - 0.008; // the adapter's front flange, on the FIPG bead
    // the adapter (extension housing): a boxy ribbed casting between the case and the transfer, both lever bosses on
    // its top (the photo: the gear lever's retainer ahead, the transfer lever's behind it)
    place(add(ad, new THREE.BoxGeometry(0.24, 0.26, zFl - 0.006 - zRear), HOUSE.box), 0, -0.035, (zFl - 0.006 + zRear) / 2);
    place(add(ad, new THREE.BoxGeometry(0.28, 0.31, 0.012), HOUSE.box), 0, -0.045, zFl); // the front flange on the case
    place(add(ad, new THREE.BoxGeometry(0.26, 0.29, 0.01), HOUSE.box), 0, -0.035, zRear + 0.005); // the rear flange on the transfer
    for (const sx of [-1, 1]) for (const z of [0.16, 0.22]) place(add(ad, new THREE.BoxGeometry(0.01, 0.2, 0.012), HOUSE.box), sx * 0.124, -0.035, z); // the side ribs
    place(add(ad, new THREE.BoxGeometry(0.14, 0.01, 0.088), HOUSE.box), 0, 0.1, zPivot); // the gear lever's boss
    place(add(ad, new THREE.BoxGeometry(0.1, 0.01, 0.09), HOUSE.box), 0, 0.1, 0.15); // the transfer lever's boss
    const cg = part('caseGasket', root, [0, 0.2, -0.1], [0.13, 0.1, zCaseRear]);
    for (const [w, h, x, y] of [[0.28, 0.02, 0, 0.1], [0.28, 0.02, 0, -0.19], [0.02, 0.31, -0.13, -0.045], [0.02, 0.31, 0.13, -0.045]]) place(add(cg, new THREE.BoxGeometry(w, h, 0.0025), M.gbGasket), x, y, zCaseRear - 0.00125); // the FIPG bead on the flange face
    for (const [w, h, x, y] of [[0.26, 0.02, 0, 0.1], [0.26, 0.02, 0, -0.17], [0.02, 0.29, -0.12, -0.035], [0.02, 0.29, 0.12, -0.035]]) place(add(cg, new THREE.BoxGeometry(w, h, 0.0025), M.gbGasket), x, y, zRear - 0.00125);
    const cb = part('caseBolts', root, [0, 0.12, -0.22], [0.14, 0.08, 0.26]);
    for (const [x, y] of [[-0.127, 0.102], [0.127, 0.102], [-0.127, -0.035], [0.127, -0.035], [-0.127, -0.172], [0.127, -0.172], [-0.08, 0.102], [0.08, 0.102], [-0.08, -0.172], [0.08, -0.172], [0, -0.172]]) place(add(cb, cylZ(0.006, 0.022, 0.006, 6), M.steelDark), x, y, zFl - 0.017);
    const rt = part('retainer', root, [0, 0, 0.3], [0.09, 0.0, 0.73]);
    place(add(rt, cylZ(0.06, 0.035), M.alu), 0, 0, zFront + 0.0175);
    if (quillTo > zFront + 0.04) place(add(rt, cylZ(0.023, quillTo - zFront - 0.035), M.alu), 0, 0, (zFront + 0.035 + quillTo) / 2); // the quill the release hub rides on
    place(add(rt, cylZ(0.088, 0.01), M.alu), 0, 0, zFront + 0.005);
    place(add(part('retainerGasket', root, [0, 0, 0.26], [0.09, 0.03, zFront]), ringZ(0.045, 0.088, 0.002), M.gbGasket), 0, 0, zFront - 0.001);
    place(add(part('frontSeal', root, [0, 0, 0.34], [0.03, 0.03, zFront + 0.032]), ringZ(0.0165, 0.03, 0.008), M.gbSeal), 0, 0, zFront + 0.032);
    const rb = part('retainerBolts', root, [0, 0, 0.38], [0.075, 0.075, zFront + 0.01]);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + TAU / 8;
      place(add(rb, cylZ(0.005, 0.018, 0.005, 6), M.steelDark), Math.cos(a) * 0.074, Math.sin(a) * 0.074, zFront + 0.012);
    }
    const dp = part('drainPlug', root, [0, -0.3, 0], [0.02, -0.24, 0.45]);
    place(add(dp, cylY(0.0135, 0.02, 0.0135, 6), M.steelDark), 0, -0.233, 0.45);
    place(add(dp, cylY(0.016, 0.002, 0.016, 24), M.gbGasket), 0, -0.2255, 0.45);
    const fp = part('fillPlug', root, [0.3, 0, 0], [0.15, -0.06, 0.42]);
    place(add(fp, cylX(0.0135, 0.02, 6), M.steelDark), 0.134, -0.06, 0.42);
    place(add(fp, cylX(0.016, 0.002, 24), M.gbGasket), 0.1255, -0.06, 0.42);
    // the breather stands on the shoulder of the shift lever retainer, the highest point of the oil space
    const br = part('breather', root, [0.14, 0.26, 0], [0.03, 0.2, zPivot - 0.03]);
    place(add(br, cylY(0.005, 0.02), M.steelDark), 0.024, 0.185, zPivot - 0.024);
    place(add(br, cylY(0.009, 0.006), M.steelDark), 0.024, 0.198, zPivot - 0.024);
    // the oil: it stands at the filler hole's bottom edge, the gears dip into it; a body only the glass shows
    const oil = part('oil', root, [0, 0, 0], [0, -0.12, 0.6]);
    place(add(oil, new THREE.BoxGeometry(0.236, 0.125, zFront - zCaseRear - 0.012), M.oil, false), 0, -0.1225, (zFront + zCaseRear) / 2).userData.noPick = true;
    const bs = part('backupSwitch', root, [-0.3, 0, 0], [-0.165, 0.05, 0.2]);
    place(add(bs, cylX(0.009, 0.03, 6), M.steelDark), -0.125, 0.05, 0.195); // its thread in the adapter's wall, the hex outside
    place(add(bs, new THREE.BoxGeometry(0.016, 0.013, 0.013), M.gbPlastic), -0.147, 0.05, 0.195);
    const mt = part('mount', root, [0, -0.3, 0], [0.09, -0.19, 0.2]);
    place(add(mt, new THREE.BoxGeometry(0.14, 0.01, 0.09), M.steelDark), 0, -0.171, 0.2); // the upper plate on the adapter's underside
    place(add(mt, new THREE.BoxGeometry(0.12, 0.034, 0.07), M.rubber), 0, -0.193, 0.2);
    place(add(mt, new THREE.BoxGeometry(0.17, 0.012, 0.09), M.steelDark), 0, -0.216, 0.2);
  }

  // ============================================================ input shaft
  const [rIn, rCin] = radii(C, GB.input[0], GB.input[1]);
  {
    const inp = part('input', input, [0, 0, 0.22], [0.0, 0.03, 0.8]);
    place(add(inp, cylZ(0.016, noseZ - 0.0505 - (GZ.input - 0.02)), M.steel), 0, 0, (noseZ - 0.0505 + GZ.input - 0.02) / 2);
    place(add(inp, gearGeo(21, 0.0149, 0.036, 0.012, 0, 0.0004), M.steel), 0, 0, noseZ - 0.0325); // the 21 splines the clutch disc's hub rides
    place(add(inp, cylZ(0.0118, 0.032), M.steel), 0, 0, noseZ - 0.016); // the nose, in the crank's pilot bearing
    place(add(inp, cylZ(0.009, 0.05), M.steel), 0, 0, GZ.input - 0.045);
    place(add(inp, gearGeo(GB.input[0], rIn, 0.026, 0.012, 0.3), M.gear), 0, 0, GZ.input);
    place(add(inp, gearGeo(24, 0.035, 0.012, 0.02, 0, 0.0006), M.steel), 0, 0, GZ.input - 0.019);
    place(add(inp, cylZ(0.03, 0.01, 0.038), M.steel), 0, 0, GZ.input - 0.03); // the 4th cone narrows toward the hub
    place(add(part('inputBearing', root, [0, 0, 0.17], [0.04, 0.04, 0.7]), ringZ(0.0165, 0.04, 0.021), M.steel), 0, 0, 0.7);
    const sn = part('inputSnap', root, [0, 0, 0.13], [0.045, 0.03, 0.688]);
    place(add(sn, ringZ(0.04, 0.0455, 0.002), M.steelDark), 0, 0, 0.688);
    place(add(sn, ringZ(0.016, 0.021, 0.002), M.steelDark), 0, 0, 0.712);
    const pb = part('pilotBearing', main, [0, 0, 0.1], [0.014, 0.014, GZ.input - 0.045]);
    for (let k = 0; k < 13; k++) {
      const a = (k / 13) * TAU;
      place(add(pb, cylZ(0.0019, 0.016, 0.0019, 8), M.gbNeedle), Math.cos(a) * 0.0105, Math.sin(a) * 0.0105, GZ.input - 0.045);
    }
  }

  // ============================================================ mainshaft: the shaft, free gears, hubs, sleeves, rings, keys
  const free = {};
  const sleeves = {};
  const [rc5, rm5] = radii(C, GB.pairs[5][0], GB.pairs[5][1]);
  // the reverse train: counter teeth, idler and the teeth on the 1-2 sleeve share one module
  const mR = 0.0028;
  const rcR = (mR * GB.pairs.R[0]) / 2;
  const rIdl = (mR * 18) / 2;
  const rRim = (mR * GB.pairs.R[1]) / 2;
  let counter5G;
  {
    const ms = part('main', main, [0, 0, 0], [0.0, 0.03, 0.45]);
    place(add(ms, cylZ(0.018, GZ.input - 0.03 - shaftTail), M.steel), 0, 0, (GZ.input - 0.03 + shaftTail) / 2);
    place(add(ms, cylZ(0.0085, 0.03), M.steel), 0, 0, GZ.input - 0.045);
    const needles = part('needles', main, [0, -0.07, 0], [0.025, -0.03, 0.4]);
    const washers = part('thrustWashers', main, [0, 0.07, 0], [0.03, 0.03, 0.4]);
    const snaps = part('snapRings', main, [0, 0.1, 0], [0.023, 0.03, 0.46]);
    const keys = part('keys', main, [0, 0.08, 0], [0.045, 0.045, GZ.s12]);
    const kSprings = part('keySprings', main, [0, 0.11, 0], [0.044, 0.044, GZ.s34]);
    // the free gears: the mainshaft gear of each pair, its dog teeth and cone toward the sleeve, on needle rollers
    for (const g of [1, 2, 3]) {
      const [nc, nm] = GB.pairs[g];
      const [rc, rm] = radii(C, nc, nm);
      const w = g === 1 ? 0.026 : 0.024;
      const fg = part(`gear${g}`, main, [0, 0, zStack(GZ[g])], [rm, 0.0, GZ[g]]);
      fg.position.z = GZ[g];
      add(fg, gearGeo(nm, rm, w, 0.024, 0.3), M.gear);
      const dogDir = g === 2 ? -1 : 1; // toward the hub that locks it
      place(add(fg, gearGeo(24, 0.035, 0.012, 0.024, 0, 0.0006), M.steel), 0, 0, dogDir * (w / 2 + 0.006));
      place(add(fg, cylZ(dogDir > 0 ? 0.038 : 0.03, 0.009, dogDir > 0 ? 0.03 : 0.038), M.steel), 0, 0, dogDir * (w / 2 + 0.0165)); // the cone narrows toward the hub
      place(add(needles, ringZ(0.0185, 0.0235, w - 0.004), M.gbNeedle), 0, 0, GZ[g]);
      free[g] = {g: fg, rc, rm, nc, nm, w};
      // a thrust washer on the far side of each gear, a snap ring beyond it
      const far = -dogDir;
      place(add(washers, ringZ(0.0185, 0.031, 0.0025), M.steelDark), 0, 0, GZ[g] + far * (w / 2 + 0.0025));
      place(add(snaps, ringZ(0.018, 0.0225, 0.0016), M.steelDark), 0, 0, GZ[g] + far * (w / 2 + 0.006));
    }
    // 4th: the thrust washer behind the input gear's cone
    place(add(washers, ringZ(0.0185, 0.031, 0.0025), M.steelDark), 0, 0, GZ.s34 + 0.0245);
    // 5th gear is pressed on the output shaft behind the centre bearing: it turns with the shaft, always
    const g5 = part('gear5', main, [0, 0, zStack(GZ[5])], [rm5, 0.0, GZ[5]]);
    g5.position.z = GZ[5];
    add(g5, gearGeo(GB.pairs[5][1], rm5, 0.024, 0.018, 0.3), M.gear);
    place(add(g5, cylZ(0.024, 0.008), M.steel), 0, 0, 0.016);
    // the hubs, splined to their shaft; the sleeves slide over them; brass rings on each cone; keys and springs between.
    // The 3-4 and 1-2 hubs are on the output shaft, the 5th hub on the countershaft behind the case wall.
    for (const [hk, sk, rk, z, sides, shaft, rHole] of [
      ['hub34', 'sleeve34', 'ring34', GZ.s34, [1, -1], main, 0.018],
      ['hub12', 'sleeve12', 'ring12', GZ.s12, [1, -1], main, 0.018],
      ['hub5', 'sleeve5', 'ring5', GZ.s5R, [-1], counter, 0.016],
    ]) {
      const yS = shaft === counter ? -C : 0;
      const hub = part(hk, shaft, [0, 0, zStack(z)], [0.042, yS, z]);
      place(add(hub, gearGeo(30, 0.042, 0.02, rHole, 0, 0.0008), M.steelDark), 0, 0, z);
      const sl = part(sk, shaft, [0, 0, zStack(z) + 0.05], [0.058, yS, z]);
      sl.position.z = z;
      if (sk === 'sleeve12') {
        // the 1-2 sleeve doubles as the reverse gear: 37 teeth on its rear half for the idler to slide into
        add(sl, ringZ(0.0435, 0.047, 0.026), M.steel);
        place(add(sl, gearGeo(GB.pairs.R[1], rRim, 0.01, 0.0435, 0), M.gear), 0, 0, -0.008);
        place(add(sl, ringZ(0.0435, 0.052, 0.005), M.steelDark), 0, 0, 0);
      } else {
        add(sl, gearGeo(36, 0.054, 0.026, 0.0435, 0, 0.0006), M.steel);
        place(add(sl, ringZ(0.0435, 0.058, 0.005), M.steelDark), 0, 0, 0);
      }
      sleeves[sk] = sl;
      const rg = part(rk, shaft, [0, 0, zStack(z) + 0.02], [0.044, yS + 0.02, z]);
      for (const s of sides) place(add(rg, blockerRing(s), M.brass), 0, 0, z + s * 0.0155);
      const kParent = shaft === main ? keys : counter;
      const sParent = shaft === main ? kSprings : counter;
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU + (z * 7) % TAU;
        const key = add(kParent, new THREE.BoxGeometry(0.006, 0.005, 0.022), M.steel);
        key.position.set(Math.cos(a) * 0.0415, Math.sin(a) * 0.0415, z);
        key.rotation.z = a;
        if (kParent === counter) owned(key, 'keys');
      }
      for (const s of [-1, 1]) {
        const spr = place(add(sParent, new THREE.TorusGeometry(0.038, 0.0009, 6, 40), M.steel), 0, 0, z + s * 0.009);
        if (sParent === counter) owned(spr, 'keySprings');
      }
    }
    place(add(part('rearBearing', root, [0, 0, zStack(zCaseRear)], [0.04, 0.04, zCaseRear]), ringZ(0.0185, 0.04, 0.02), M.steel), 0, 0, zCaseRear - 0.004);
    const bp = part('bearingPlate', root, [0, 0, zStack(zCaseRear) - 0.02], [0.05, 0.05, zCaseRear - 0.018]);
    place(add(bp, new THREE.BoxGeometry(0.1, C + 0.09, 0.004), M.steelDark), 0, -C / 2, zCaseRear - 0.017); // one plate over both rear bearings
    for (const [x, y] of [[0.038, 0.038], [-0.038, 0.038], [0.038, -C - 0.038], [-0.038, -C - 0.038]]) place(add(bp, cylZ(0.004, 0.012, 0.004, 6), M.steelDark), x, y, zCaseRear - 0.025);
  }

  // ============================================================ countershaft, the 5th set on it, the reverse idler
  let idler;
  let armG;
  let revHeadG;
  const zCR = 0.3895; // the counter reverse teeth: wide enough to stay in mesh with the idler in both its places
  const zPark = zCR + 0.0175; // the idler out of reverse, forward of the sleeve's teeth
  const zArm = zPark - 0.0105; // the plane of the reverse shift head and arm (the idler's groove)
  const yPiv = 0.0205; // the reverse arm's pivot
  let aTop;
  let bShoe;
  {
    const ct = part('counter', counter, [0, -0.3, 0], [0.0, -C - 0.045, 0.45]);
    place(add(ct, cylZ(0.015, 0.59), M.steel), 0, 0, 0.4);
    place(add(ct, gearGeo(GB.input[1], rCin, 0.026, 0.012, -0.3), M.gear), 0, 0, GZ.input);
    for (const g of [1, 2, 3]) place(add(ct, gearGeo(free[g].nc, free[g].rc, free[g].w, 0.012, -0.3), M.gear), 0, 0, GZ[g]);
    place(add(ct, gearGeo(GB.pairs.R[0], rcR, 0.047, 0.012, 0), M.gear), 0, 0, zCR);
    // the counter 5th gear runs free on needles, its dog teeth and cone toward the hub behind it
    const c5 = part('counter5', counter, [0, -0.3, -0.16], [rc5, -C, GZ[5]]);
    c5.position.z = GZ[5];
    add(c5, gearGeo(GB.pairs[5][0], rc5, 0.024, 0.024, -0.3), M.gear);
    place(add(c5, gearGeo(24, 0.035, 0.012, 0.024, 0, 0.0006), M.steel), 0, 0, 0.018);
    place(add(c5, cylZ(0.038, 0.009, 0.03), M.steel), 0, 0, 0.0285);
    counter5G = c5;
    owned(place(add(counter, ringZ(0.0155, 0.0235, 0.02), M.gbNeedle), 0, 0, GZ[5]), 'needles');
    owned(place(add(counter, ringZ(0.0155, 0.031, 0.0025), M.steelDark), 0, 0, GZ[5] - 0.0145), 'thrustWashers');
    owned(place(add(counter, ringZ(0.015, 0.0195, 0.0016), M.steelDark), 0, 0, GZ[5] - 0.018), 'snapRings');
    const cbr = part('counterBearings', root, [0, -0.37, 0], [0.035, -C + 0.035, 0.7]);
    place(add(cbr, ringZ(0.0155, 0.034, 0.018), M.steel), 0, -C, 0.705);
    place(add(cbr, ringZ(0.0155, 0.034, 0.018), M.steel), 0, -C, zCaseRear - 0.004);
    // the idler: always in the counter reverse teeth, it slides back into the sleeve's teeth for reverse.
    // Its centre is where the two pitch circles meet (circle intersection in x-y), on the left of the box.
    const dCI = rcR + rIdl;
    const dMI = rRim + rIdl;
    const a = (dCI * dCI - dMI * dMI + C * C) / (2 * C);
    const h = Math.sqrt(Math.max(0, dCI * dCI - a * a));
    const ic = [-h, -C + a, zPark];
    idler = part('idler', root, [-0.22, -0.08, 0], [ic[0] - rIdl, ic[1], ic[2]]);
    idler.position.set(...ic);
    add(idler, gearGeo(18, rIdl, 0.012, 0.009), M.gear);
    place(add(idler, cylZ(0.0105, 0.012), M.steel), 0, 0, -0.012); // the neck the arm's shoe rides in
    place(add(idler, cylZ(0.014, 0.003), M.steel), 0, 0, -0.0165);
    const is = part('idlerShaft', root, [-0.22, -0.08, 0.1], [ic[0], ic[1] + 0.02, ic[2] + 0.04]);
    place(add(is, cylZ(0.0085, 0.085), M.steel), ic[0], ic[1], 0.3875);
    place(add(is, new THREE.BoxGeometry(0.024, 0.01, 0.005), M.steelDark), ic[0], ic[1] + 0.012, 0.4325); // the stopper plate
    place(add(is, cylZ(0.0035, 0.01, 0.0035, 6), M.steelDark), ic[0] - 0.008, ic[1] + 0.012, 0.44);
    aTop = yRail - 0.006 - yPiv; // the arm from its pivot up to the head's pin
    bShoe = yPiv - ic[1]; // and down to the shoe in the idler's groove
  }

  // ============================================================ the shift mechanism: shafts, forks, heads, detents
  const rails = {};
  const forks = {};
  {
    const zHead = 0.245;
    const forkPins = part('forkPins', root, [0, 0.3, 0], [0.03, yRail + 0.02, GZ.s34]);
    const heads = part('shiftHeads', root, [0, 0.22, 0], [0.03, yRail + 0.03, zHead]);
    const detents = part('detents', root, [0, 0.32, 0], [0.03, yRail + 0.04, 0.5]);
    const interlock = part('interlock', root, [0, 0.28, 0], [0.012, yRail, 0.52]);
    for (const [rk, fk, sk, z, len] of [
      ['rail12', 'fork12', 'sleeve12', GZ.s12, 0.47],
      ['rail34', 'fork34', 'sleeve34', GZ.s34, 0.47],
      ['rail5R', 'fork5', 'sleeve5', GZ.s5R, 0.51], // reaches back into the adapter to the 5th fork
    ]) {
      const x = RAIL_X[rk];
      const rail = part(rk, root, [0, 0.26, 0], [x, yRail + 0.01, 0.6]);
      rail.position.set(x, yRail, 0);
      place(add(rail, cylZ(0.0065, len, 0.0065, 14), M.steel), 0, 0, 0.7 - len / 2);
      // the shift head at the shaft's rear end: a block with a slot the lever's tip sits in
      owned(place(add(rail, new THREE.BoxGeometry(0.018, 0.022, 0.024), M.steelDark), 0, 0.0, zHead), 'shiftHeads');
      owned(place(add(rail, new THREE.BoxGeometry(0.02, 0.012, 0.01), M.iron), 0, 0.012, zHead), 'shiftHeads');
      rails[rk] = rail;
      const fork = part(fk, root, [0, 0.2, 0], [x, 0.06, z]);
      fork.position.set(x, yRail, z);
      add(fork, cylZ(0.012, 0.03, 0.012, 20), M.steelDark);
      if (fk === 'fork5') {
        // the 5th fork reaches down past the output shaft to the sleeve on the countershaft
        place(add(fork, new THREE.BoxGeometry(0.009, 0.106, 0.012), M.steelDark), -0.006, -0.065, 0);
        const arc = add(fork, new THREE.TorusGeometry(0.056, 0.0045, 8, 28, Math.PI), M.steelDark);
        arc.position.set(-x, -yRail - C, 0);
      } else {
        place(add(fork, new THREE.BoxGeometry(0.009, 0.024, 0.012), M.steelDark), 0, -0.0162, 0);
        const arc = add(fork, new THREE.TorusGeometry(0.056, 0.0045, 8, 28, Math.PI), M.steelDark);
        arc.position.set(-x, -yRail, 0);
      }
      owned(add(fork, cylX(0.0025, 0.03, 8), M.steel), 'forkPins');
      forks[fk] = {g: fork, sleeve: sk, rail: rk, z};
      // the detent: a ball in the shaft's notch, its spring above, a plug over it in the case
      place(add(detents, new THREE.SphereGeometry(0.0045, 16, 12), M.steel), x, yRail + 0.0105, 0.5);
      place(add(detents, helixY(0.0032, 0.0007, 6, 0.016), M.steel, false), x, yRail + 0.015, 0.5);
      place(add(detents, cylY(0.0055, 0.004, 0.0055, 6), M.steelDark), x, yRail + 0.034, 0.5);
    }
    for (const x of [-0.011, 0.011]) place(add(interlock, cylX(0.003, 0.0155, 10), M.steel), x, yRail, 0.52);
    place(add(interlock, new THREE.SphereGeometry(0.0032, 12, 8), M.steel), 0, yRail - 0.0082, 0.52);
    void forkPins;
    void heads;
    // the reverse shift head rides on the 5-R shaft; its pin works the reverse arm beside the gear train
    revHeadG = part('revHead', root, [-0.1, 0.3, 0], [-0.045, yRail, zArm]);
    revHeadG.position.set(RAIL_X.rail5R, yRail, zArm);
    add(revHeadG, new THREE.BoxGeometry(0.014, 0.018, 0.012), M.steelDark);
    place(add(revHeadG, new THREE.BoxGeometry(0.046, 0.008, 0.01), M.steelDark), -0.023, -0.006, 0);
    place(add(revHeadG, cylX(0.0028, 0.014, 10), M.steel), -0.049, -0.006, 0);
    // the reverse arm pivots on a pin in a bracket on the case wall: the head's pin pushes its top forward, its
    // shoe pulls the idler back into the sleeve's teeth
    const ra = part('revArm', root, [-0.2, 0.1, 0], [-0.09, yPiv, zArm]);
    ra.position.set(-0.072, yPiv, zArm);
    place(add(ra, new THREE.BoxGeometry(0.046, 0.02, 0.016), M.aluDark), -0.03, 0, 0);
    armG = new THREE.Group();
    ra.add(armG);
    add(armG, cylX(0.004, 0.02, 10), M.steel);
    place(add(armG, new THREE.BoxGeometry(0.008, aTop + bShoe + 0.012, 0.008), M.steelDark), 0, (aTop - bShoe) / 2, 0);
    place(add(armG, new THREE.BoxGeometry(0.019, 0.01, 0.008), M.steelDark), 0.0115, -bShoe, 0);
    place(add(armG, new THREE.BoxGeometry(0.008, 0.016, 0.014), M.steelDark), 0, aTop, 0);
  }

  // ============================================================ the lever: retainer, seat, cap, boots, lever, knob
  const tipLen = yPivot - yRail; // the lever's tip reaches the shift heads
  let leverG;
  {
    // the retainer: a rectangular four-bolt casting on the adapter's boss, a round neck up to the ball seat
    const lr = part('leverRetainer', root, [0, 0.28, 0], [0.05, 0.15, zPivot]);
    place(add(lr, new THREE.BoxGeometry(0.13, 0.045, 0.09), M.aluDark), 0, 0.1295, zPivot);
    place(add(lr, cylY(0.036, 0.024, 0.036, 32), M.aluDark), 0, 0.164, zPivot);
    const lg = part('leverRetGasket', root, [0, 0.22, 0], [0.058, 0.11, zPivot]);
    place(add(lg, new THREE.BoxGeometry(0.13, 0.002, 0.09), M.gbGasket), 0, 0.106, zPivot);
    for (const [dx, dz] of [[-0.055, -0.035], [0.055, -0.035], [-0.055, 0.035], [0.055, 0.035]]) place(add(lg, cylY(0.004, 0.012, 0.004, 6), M.steelDark), dx, 0.158, zPivot + dz);
    const seat = part('leverSeat', root, [0, 0.33, 0], [0.025, yPivot, zPivot]);
    place(add(seat, new THREE.LatheGeometry([new THREE.Vector2(0.014, -0.008), new THREE.Vector2(0.023, -0.008), new THREE.Vector2(0.023, 0.006), new THREE.Vector2(0.014, 0.006), new THREE.Vector2(0.014, -0.008)], 32), M.gbPlastic), 0, yPivot, zPivot);
    const cap = part('leverCap', root, [0, 0.38, 0], [0.03, yPivot + 0.03, zPivot]);
    place(add(cap, new THREE.LatheGeometry([new THREE.Vector2(0.012, 0), new THREE.Vector2(0.03, 0), new THREE.Vector2(0.03, 0.004), new THREE.Vector2(0.016, 0.009), new THREE.Vector2(0.012, 0.009)], 32), M.steelDark), 0, yPivot + 0.006, zPivot);
    place(add(cap, helixY(0.012, 0.0012, 7, 0.038), M.steel, false), 0, yPivot + 0.015, zPivot);
    // the lever group pivots at the ball; its children ride with it
    leverG = part('lever', root, [0, 0.45, 0], [0.0, 0.3, zPivot]);
    leverG.position.set(0, yPivot, zPivot);
    add(leverG, new THREE.SphereGeometry(0.017, 24, 16), M.steel);
    place(add(leverG, cylY(0.007, tipLen), M.steel), 0, -tipLen / 2, 0);
    place(add(leverG, new THREE.SphereGeometry(0.0085, 16, 12), M.steel), 0, -tipLen, 0);
    // nearly upright, a slight lean back and toward the driver (the 1990 pickup photo); the transfer lever's knob sits
    // lower, to the passenger side and a little behind this one
    const curve = new THREE.CatmullRomCurve3([new V3(0, 0, 0), new V3(0, 0.13, 0), new V3(-0.01, 0.25, -0.012), new V3(-0.034, 0.37, -0.034), new V3(-0.055, 0.46, -0.05)]);
    add(leverG, new THREE.TubeGeometry(curve, 24, 0.0085, 12, false), M.steelDark);
    const bi = part('bootInner', leverG, [0, 0.12, 0], [0.035, 0.08, 0]);
    place(add(bi, cylY(0.034, 0.05, 0.012, 32), M.gbBoot), 0, 0.075, 0);
    const bo = part('bootOuter', leverG, [0, 0.2, 0], [0.06, 0.19, 0]);
    place(add(bo, cylY(0.046, 0.065, 0.013, 32), M.gbBoot), 0, 0.1825, -0.004);
    place(add(bo, new THREE.BoxGeometry(0.11, 0.004, 0.11), M.gbPlastic), 0, 0.15, -0.004);
    const kn = part('knob', leverG, [0, 0.28, 0], [-0.03, 0.5, -0.055]);
    const end = curve.getPoint(1);
    const tan = curve.getTangent(1).normalize();
    const kc = end.clone().addScaledVector(tan, 0.028);
    const ball = add(kn, new THREE.SphereGeometry(0.024, 28, 20), M.gbPlastic);
    ball.position.copy(kc);
    ball.scale.set(1, 0.86, 1);
    const collar = add(kn, cylY(0.011, 0.016, 0.013, 20), M.gbPlastic);
    collar.position.copy(end).addScaledVector(tan, 0.006);
    collar.quaternion.setFromUnitVectors(new V3(0, 1, 0), tan);
  }

  // ------------------------------------------------------------ keys on every mesh, base positions
  // nested parts (the boots and knob inside the lever) take their keys before the lever claims the rest
  for (const p of [...parts].reverse()) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `g:${p.key}`;
    });
  }
  const tmp = new V3();
  const ZAXIS = new V3(0, 0, 1);
  const explodeK = (p, ex) => {
    const far = Math.min(1, p.ex.length() / 0.4);
    return smoother((ex * 1.25 - 0.25 * (1 - far)) / 0.9);
  };

  /**
   * st: {angles: {input, counter, main, free: {1,2,3}}, gear, shift {from, to, k} | null, explode 0..1}.
   * Angles follow kin.js: a shaft's world turn is −angle; a free gear's own angle is −(the mainshaft angle it
   * would give), so inside the mainshaft group it turns by free + main.
   */
  const update = (st) => {
    const A = st.angles;
    input.rotation.z = -A.input;
    counter.rotation.z = -A.counter;
    main.rotation.z = -A.main;
    for (const g of [1, 2, 3]) free[g].g.rotation.z = A.free[g] + A.main;
    // the counter 5th gear is driven by the 5th gear on the output shaft, the other way round
    counter5G.rotation.z = A.main * (GB.pairs[5][1] / GB.pairs[5][0]) + A.counter;
    // the idler turns with the counter reverse teeth all the time
    idler.rotation.z = A.counter * (GB.pairs.R[0] / 18);
    const ex = st.explode ?? 0;
    for (const p of parts) {
      // a radial offset inside a spinning shaft group is counter-rotated so it keeps its direction in the world
      tmp.copy(p.ex);
      const spin = p.g.parent === input ? input.rotation.z : p.g.parent === main ? main.rotation.z : p.g.parent === counter ? counter.rotation.z : 0;
      if (spin && (tmp.x || tmp.y)) tmp.applyAxisAngle(ZAXIS, -spin);
      p.g.position.copy(p.base).addScaledVector(tmp, explodeK(p, ex));
    }
    // the shift: sleeves, forks and fork shafts move together; the lever follows the shaft it sits in
    const sp = shiftPose(st.gear, st.shift);
    for (const fk in forks) {
      const f = forks[fk];
      const dz = sp.off[f.rail] * THROW;
      rails[f.rail].position.z += dz;
      // the 5th fork only follows its shaft back into 5th; forward, for reverse, the shaft slides through it
      const dzFork = fk === 'fork5' ? Math.min(0, dz) : dz;
      f.g.position.z += dzFork;
      sleeves[f.sleeve].position.z += dzFork;
      sleeves[f.sleeve].rotation.z = 0;
    }
    // reverse: the 5-R shaft goes forward, the head's pin tips the arm, the shoe slides the idler back into mesh
    revHeadG.position.z += sp.off.rail5R * THROW;
    const rev = Math.max(0, Math.min(1, sp.off.rail5R));
    const th = Math.asin(Math.min(1, (THROW * rev) / aTop));
    armG.rotation.x = th;
    idler.position.z -= bShoe * Math.sin(th);
    const railAtGate = Object.keys(RAIL_X).reduce((b, k) => (Math.abs(RAIL_X[k] - sp.gateX) < Math.abs(RAIL_X[b] - sp.gateX) ? k : b), 'rail34');
    const dzTip = sp.off[railAtGate] * THROW;
    const phi = Math.asin(clamp1(sp.gateX / tipLen));
    leverG.rotation.z = phi;
    leverG.rotation.x = -Math.asin(clamp1(dzTip / (tipLen * Math.cos(phi))));
  };
  return {root, parts, byKey, input, main, counter, update};
}
