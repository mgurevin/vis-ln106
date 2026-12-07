// The RF1A gear-driven two-speed transfer of the LN106, built part by part in metres in the transfer's own frame:
// the rear output axis (the gearbox mainshaft's line) is the z axis, +z forward toward the gearbox, +y up, +x
// right, origin on the axis at the crank height. Every part is its own group with a bilingual name and an explode
// offset, like the gearbox and the wheel ends. The part list follows the Toyota EPC groups 3609 (case & extension
// housing), 3610 (transfer gear), 3611 (lever & shift rod) and 3304 (speedometer driven gear) for LN106R-PRMRS.
//
// Front to back: the transfer input gear splined to the tail of the gearbox's output shaft, in its ball bearing in
// the front case wall, with the rear output shaft's nose piloted in its bore on needles; on the rear output shaft
// the high-low clutch hub (machined on the shaft) and sleeve, the low gear running free on needles (driven by the
// counter gear's small pinion), the centre ball bearing in the extension housing's front wall, the front-drive
// clutch hub and sleeve, the transfer drive gear running free on needles, the oil pump screw, the speedometer drive
// gear, the rear ball bearing, the oil seals and the companion flange. Beside it the one-piece counter gear (39 and
// 35 teeth, with its two anti-rattle sub-gears) on two ball bearings; below right the idler gear on its ball
// bearings and the front drive gear, a shaft and 30-tooth gear in one piece on two ball bearings, with seal and
// flange. The front case with the PTO cover, the extension housing with the plugs and 4WD switch, the gasket,
// dowels and bolts between them, the bearing retainers, the oil pipes. On top the two shift fork shafts with their
// forks, pins, shift heads, detents and interlock; the shift inner lever (a crank about a vertical pin) that the
// floor lever's tip works; the lever retainer with gasket, ball seat, cap and spring, boots, the lever and its knob.
// One lever runs the whole pattern 2H · 4H · N · 4L: the crank's pin walks through lost-motion slots in the two
// shift heads, so 2H→4H moves only the front-drive shaft and 4H→4L only the high-low shaft.
import * as THREE from 'three';
import {clamp1, cylX, cylY, cylZ, helixY, ringZ, smoother} from './gearbox.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;

// the part names, Turkish first, in the order the list shows them: front to back, then the shift mechanism and lever
export const TRANSFER_PARTS = [
  ['inputGear', 'Transfer giriş dişlisi, 23 diş (ana mil ucunda)', 'Transfer input gear, 23 teeth (on the output shaft tail)'],
  ['inputBearing', 'Giriş dişlisi bilyalı rulmanı', 'Input gear ball bearing'],
  ['inputSnap', 'Giriş dişlisi ve rulmanı segmanları', 'Input gear & bearing snap rings'],
  ['pilotNeedles', 'Çıkış mili burnu iğneli rulmanı', 'Output shaft pilot needle bearing'],
  ['hlHub', 'Yüksek-düşük kavrama göbeği (mil üzerinde)', 'High-low clutch hub (on the shaft)'],
  ['hlSleeve', 'Yüksek-düşük kavrama bileziği', 'High-low clutch sleeve'],
  ['lowGear', 'Düşük kademe (arazi) dişlisi, 47 diş', 'Low gear, 47 teeth'],
  ['needles', 'İğneli rulmanlar: arazi ve tahrik dişlileri', 'Needle roller bearings: low and drive gears'],
  ['spacers', 'Çıkış mili ara bilezikleri No.1, No.2 ve bilyaları', 'Output shaft spacers No.1, No.2 & balls'],
  ['snapRings', 'Çıkış mili segmanları', 'Output shaft snap rings'],
  ['outShaft', 'Transfer çıkış mili (arka)', 'Rear output shaft'],
  ['outBearings', 'Çıkış mili rulmanları: orta ve arka', 'Output shaft bearings: centre & rear'],
  ['fwHub', 'Ön tahrik (4WD) kavrama göbeği', 'Front drive (4WD) clutch hub'],
  ['fwSleeve', 'Ön tahrik (4WD) kavrama bileziği', 'Front drive (4WD) clutch sleeve'],
  ['driveGear', 'Transfer tahrik dişlisi, 30 diş (boşta)', 'Transfer drive gear, 30 teeth (free)'],
  ['oilScrew', 'Yağ pompası vidası ve O-ringi', 'Oil pump screw & O-ring'],
  ['speedoDrive', 'Kilometre saati tahrik dişlisi, 6 diş', 'Speedometer drive gear, 6 teeth'],
  ['speedoDriven', 'Kilometre saati sürülen dişlisi, 19 diş, ve kovanı', 'Speedometer driven gear, 19 teeth, & sleeve'],
  ['rearSeal', 'Arka çıkış keçeleri (yağ ve toz)', 'Rear output seals (oil & dust)'],
  ['rearFlange', 'Arka çıkış flanşı, somunu ve pulu', 'Rear companion flange, nut & washer'],
  ['counterGear', 'Transfer ara dişlisi: 39 ve 35 diş', 'Transfer counter gear: 39 and 35 teeth'],
  ['subGears', 'Takırtı önleyici yardımcı dişliler: No.1 ara dişlide, No.2 arazi dişlisinde', 'Anti-rattle sub-gears: No.1 on the counter, No.2 on the low gear'],
  ['counterBearings', 'Ara dişli bilyalı rulmanları: ön ve arka', 'Counter gear ball bearings: front & rear'],
  ['counterSnaps', 'Ara dişli segmanları', 'Counter gear snap rings'],
  ['idlerGear', 'Transfer ara (avara) dişlisi, 36 diş', 'Transfer idler gear, 36 teeth'],
  ['idlerBearings', 'Avara dişli rulmanları ve segmanları', 'Idler gear bearings & snap rings'],
  ['frontOutGear', 'Ön tahrik dişlisi, 30 diş, ön çıkış mili ile tek parça', 'Front drive gear, 30 teeth, one piece with the front output shaft'],
  ['frontBearings', 'Ön tahrik dişlisi rulmanları: ön ve arka', 'Front drive gear bearings: front & rear'],
  ['frontSeal', 'Ön çıkış keçeleri (yağ ve toz) ve toz sacı', 'Front output seals (oil & dust) & deflector'],
  ['frontFlange', 'Ön çıkış flanşı, somunu ve pulu', 'Front companion flange, nut & washer'],
  ['case', 'Transfer gövdesi (ön)', 'Transfer case (front)'],
  ['rearCase', 'Transfer uzatma gövdesi (arka)', 'Transfer extension housing (rear)'],
  ['caseGasket', 'Gövde contaları', 'Case gaskets'],
  ['caseBolts', 'Gövde cıvataları ve merkezleme pimleri', 'Case bolts & dowel pins'],
  ['bearingRetainers', 'Rulman tutucu plakaları ve contası', 'Bearing retainers & gasket'],
  ['caseCover', 'Gövde kapağı No.1 ve cıvataları', 'Case cover No.1 & bolts'],
  ['ptoCover', 'PTO kapağı, contası ve cıvataları', 'PTO cover plate, gasket & bolts'],
  ['oilPipes', 'Yağ besleme boruları (sağ, sol) ve yağ alıcı boru', 'Oil supply pipes (RH, LH) & oil receiver pipe'],
  ['drainPlug', 'Boşaltma tapası ve pulu', 'Drain plug & gasket'],
  ['fillPlug', 'Dolum tapası ve pulu', 'Filler plug & gasket'],
  ['breather', 'Havalık tapası (gövde üstünde)', 'Breather plug (on the case top)'],
  ['oil', 'Transfer yağı · 75W-90 GL-4/GL-5, 1.6 L', 'Transfer oil · 75W-90 GL-4/GL-5, 1.6 L'],
  ['fwSwitch', '4WD gösterge müşiri', '4WD indicator switch'],
  ['hlRail', 'Yüksek-düşük çatal mili', 'High-low shift fork shaft'],
  ['fwRail', 'Ön tahrik çatal mili', 'Front drive shift fork shaft'],
  ['hlFork', 'Vites çatalı No.2 (yüksek-düşük)', 'Shift fork No.2 (high-low)'],
  ['fwFork', 'Vites çatalı No.1 (ön tahrik)', 'Shift fork No.1 (front drive)'],
  ['forkPins', 'Çatal yarıklı yay pimleri, 2×', 'Fork slotted spring pins, 2×'],
  ['shiftHeads', 'Çatal mili başlıkları (kayıplı hareket yuvalı)', 'Fork shaft heads (with lost-motion slots)'],
  ['detents', 'Kilit bilyaları, yayları ve tapaları, 2×', 'Detent balls, springs & plugs, 2×'],
  ['interlock', 'Kilitleme pimi', 'Interlock pin'],
  ['shiftArm', 'İç vites manivelası (yön çeviren) ve pimleri', 'Shift inner lever (reversing crank) & pins'],
  ['leverRetainer', 'Transfer kolu yuvası', 'Transfer lever retainer'],
  ['leverRetGasket', 'Yuva contası ve cıvataları, 4×', 'Retainer gasket & bolts, 4×'],
  ['leverSeat', 'Kol küresel yatağı', 'Lever ball seat'],
  ['leverCap', 'Kol baskı kapağı, yayı ve segmanı', 'Lever cap, spring & snap ring'],
  ['bootInner', 'İç toz körüğü (lastik)', 'Inner dust boot'],
  ['lever', 'Transfer kolu', 'Transfer shift lever'],
  ['bootOuter', 'Konsol körüğü', 'Console boot'],
  ['knob', 'Transfer kolu topuzu', 'Transfer lever knob'],
];

// the lever's fore-aft angle in each range (2H forward, 4L back; N lies between 4H and 4L); the tip's travel through
// the 1:1 inner lever moves the pin ±0.031 m, and the two shift heads take their shares of it
const TIP_LEN = 0.1;
const PHI = {'2H': 0.315, '4H': 0.09, N: -0.11, '4L': -0.315};
const HL_THROW = 0.02; // high-low sleeve travel, forward for high
const FW_THROW = 0.022; // front-drive sleeve travel, back to engage
/** the two fork shafts' offsets for a pin position p (metres along z) */
export const railsAt = (p) => ({hl: Math.max(-HL_THROW, Math.min(HL_THROW, p + 0.011)), fw: Math.max(-FW_THROW, Math.min(0, p - 0.031))});

/**
 * M, HOUSE: the truck's materials; TC: SPEC.transfer; gearGeo, radii, add: the truck's helpers; zIn: the input
 * gear's z; zFront: the adapter's rear face (the case's front); zRear: the extension housing's back face; counter:
 * {x, y} of the counter gear axis; fOut: {x, y, z} of the front output axis and its flange. The input gear turns
 * with the gearbox's output shaft (angles.main) though it lives in the transfer.
 */
export function buildTransfer({M, HOUSE, TC, gearGeo, radii, add, zIn, zFront, zRear, counter: cPos, fOut}) {
  const names = Object.fromEntries(TRANSFER_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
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
  const owned = (mesh, key) => {
    mesh.userData.part = `t:${key}`;
    return mesh;
  };
  const place = (m, x, y, z) => {
    m.position.set(x, y, z);
    return m;
  };
  const helixZ = (r, wire, turns, len) => {
    const g = helixY(r, wire, turns, len);
    g.rotateX(Math.PI / 2); // y → +z
    return g;
  };

  // ------------------------------------------------------------ stations and axes
  const zSplit = -0.05; // the joint between the case and the extension housing
  const zHL = zIn - 0.05; // high-low hub
  const zLow = zIn - 0.1; // low gear
  const zMid = -0.068; // the centre bearing, in the extension housing's front wall
  const z4 = -0.095; // front-drive hub
  const zDrive = -0.135; // transfer drive gear, idler and front drive gear
  const zSpeedo = -0.18;
  const zRearBrg = -0.2;
  const zOil = -0.219; // the oil pump screw, behind the rear bearing in the extension housing
  const C = TC.C;
  const [rTi, rTc] = radii(C, TC.input[0], TC.input[1]);
  const [rTl, rTo] = radii(C, TC.low[0], TC.low[1]);
  const dF = Math.hypot(fOut.x, fOut.y);
  const rD = 0.045; // the 30-tooth drive and front drive gears
  const rI = (dF - 2 * rD) / 2; // the idler fills the gap
  const iPos = [fOut.x / 2, fOut.y / 2];
  const zStack = (z) => (z + 0.07) * 1.4; // the output stack fans out from its middle

  // the turning groups
  const inG = new THREE.Group(); // the input gear, with the gearbox's output shaft
  const out = new THREE.Group();
  const counter = new THREE.Group();
  counter.position.set(cPos.x, cPos.y, 0);
  const idlerG = new THREE.Group();
  idlerG.position.set(iPos[0], iPos[1], 0);
  const frontOut = new THREE.Group();
  frontOut.position.set(fOut.x, fOut.y, 0);
  root.add(inG, out, counter, idlerG, frontOut);

  // ============================================================ cases, sealing, plugs, switch
  const yTop = 0.09; // the front case's top
  const xLever = 0.0;
  const zLever = 0.15; // the lever retainer sits on the gearbox adapter's top, over the fork shafts' front ends
  // a box whose rear half (z < 0) tapers toward (cx, cy): the extension housing narrows toward its rear bearing
  const taperBox = (w, h, d, kx, ky, cx, cy) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (p.getZ(i) < 0) {
        p.setX(i, cx + (p.getX(i) - cx) * kx);
        p.setY(i, cy + (p.getY(i) - cy) * ky);
      }
    }
    g.computeVertexNormals();
    return g;
  };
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
  {
    const cs = part('case', root, [0, 0.45, 0.12], [0.15, 0.06, 0.04]);
    place(add(cs, roundRectZ(0.44, 0.3, 0.05, zFront - zSplit - 0.00125), HOUSE.tc), 0, -0.06, zSplit + 0.000625);
    for (const sx of [-1, 1]) for (const z of [-0.035, 0.1]) place(add(cs, new THREE.BoxGeometry(0.012, 0.2, 0.016), HOUSE.tc), sx * 0.224, -0.06, z); // the side ribs
    place(add(cs, cylZ(0.062, zFront - zSplit - 0.00125), HOUSE.tc), fOut.x, fOut.y, (zFront + zSplit) / 2); // the front output's bearing boss, bulging out of the right side
    const rc = part('rearCase', root, [0, -0.3, -0.3], [0.15, -0.1, -0.16]);
    // the extension housing narrows toward its rear bearing (the photo: a pear-shaped casting, the output boss at its
    // rear with the round bearing retainer flange and its seven bolts)
    place(add(rc, taperBox(0.44, 0.28, zSplit - zRear - 0.00125, 0.78, 0.9, -0.02, 0), HOUSE.tc), 0, -0.06, (zSplit + zRear) / 2 - 0.000625);
    place(add(rc, cylZ(0.062, zSplit + 0.168), HOUSE.tc), fOut.x, fOut.y, (zSplit - 0.168) / 2); // the boss runs back over the front drive gear
    place(add(rc, ringZ(0.042, 0.07, 0.006), HOUSE.tc), 0, 0, zRear - 0.003); // the rear bearing retainer's flange
    for (let k = 0; k < 7; k++) place(add(rc, cylZ(0.0045, 0.012, 0.0045, 6), M.steelDark), Math.cos((k / 7) * TAU + 0.3) * 0.058, Math.sin((k / 7) * TAU + 0.3) * 0.058, zRear - 0.009);
    place(add(rc, ringZ(0.042, 0.055, 0.02), HOUSE.tc), 0, 0, zRear - 0.016); // the rear output boss around the seal
    const cg = part('caseGasket', root, [0, 0.2, -0.02], [0.2, 0.08, zSplit]);
    for (const [w, h, x, y] of [[0.44, 0.025, 0, 0.0775], [0.44, 0.025, 0, -0.1975], [0.025, 0.25, -0.2075, -0.06], [0.025, 0.25, 0.2075, -0.06]]) place(add(cg, new THREE.BoxGeometry(w, h, 0.0025), M.gbGasket), x, y, zSplit);
    const cb = part('caseBolts', root, [0, 0.1, -0.2], [0.2, 0.09, zSplit - 0.02]);
    const boltAt = [];
    for (const x of [-0.19, -0.095, 0, 0.095, 0.19]) boltAt.push([x, 0.078], [x, -0.198]);
    for (const y of [-0.01, -0.12]) boltAt.push([-0.208, y], [0.208, y]);
    for (const [x, y] of boltAt) place(add(cb, cylZ(0.006, 0.02, 0.006, 6), M.steelDark), x, y, zSplit - 0.012);
    for (const [x, y] of [[-0.15, 0.078], [0.15, -0.198]]) place(add(cb, cylZ(0.004, 0.03), M.steel), x, y, zSplit); // the dowels
    // the bearing retainers: a plate over the centre bearing's front, a bolted plate over the front output's rear bearing
    const brt = part('bearingRetainers', root, [0.2, 0.15, -0.05], [0.055, 0.03, zMid + 0.013]);
    place(add(brt, ringZ(0.04, 0.056, 0.004), M.steelDark), 0, 0, zMid + 0.013);
    for (let k = 0; k < 3; k++) place(add(brt, cylZ(0.004, 0.01, 0.004, 6), M.steelDark), Math.cos((k / 3) * TAU + 0.6) * 0.05, Math.sin((k / 3) * TAU + 0.6) * 0.05, zMid + 0.02);
    place(add(brt, ringZ(0.028, 0.05, 0.012), M.aluDark), fOut.x, fOut.y, zFront + 0.006); // the front output's bearing retainer on the front face
    place(add(brt, ringZ(0.028, 0.05, 0.002), M.gbGasket), fOut.x, fOut.y, zFront - 0.001);
    for (let k = 0; k < 4; k++) place(add(brt, cylZ(0.004, 0.012, 0.004, 6), M.steelDark), fOut.x + Math.cos((k / 4) * TAU + 0.5) * 0.042, fOut.y + Math.sin((k / 4) * TAU + 0.5) * 0.042, zFront + 0.016);
    const cc = part('caseCover', root, [-0.1, 0.45, 0.1], [-0.13, yTop + 0.01, 0.045]);
    place(add(cc, new THREE.BoxGeometry(0.07, 0.004, 0.09), M.steelDark), -0.13, yTop + 0.002, 0.045);
    place(add(cc, new THREE.BoxGeometry(0.07, 0.0015, 0.09), M.gbGasket), -0.13, yTop - 0.0005, 0.045);
    for (const [dx, dz] of [[-0.028, -0.038], [0.028, -0.038], [-0.028, 0.038], [0.028, 0.038]]) place(add(cc, cylY(0.004, 0.01, 0.004, 6), M.steelDark), -0.13 + dx, yTop + 0.008, 0.045 + dz);
    const pto = part('ptoCover', root, [-0.3, 0, 0], [-0.22, -0.06, 0.035]);
    place(add(pto, new THREE.BoxGeometry(0.006, 0.1, 0.12), M.steelDark), -0.223, -0.06, 0.035);
    place(add(pto, new THREE.BoxGeometry(0.002, 0.1, 0.12), M.gbGasket), -0.219, -0.06, 0.035);
    for (const [y, z] of [[-0.02, -0.01], [-0.02, 0.08], [-0.1, -0.01], [-0.1, 0.08], [-0.06, -0.015], [-0.06, 0.085]]) place(add(pto, cylX(0.004, 0.012, 6), M.steelDark), -0.229, y, z);
    // the oil supply pipes along the case's inner walls, from the pump screw forward to the bearings; the receiver below
    const op = part('oilPipes', root, [0, 0.25, -0.15], [0.1, 0.06, -0.08]);
    for (const x of [-0.1, 0.1]) {
      place(add(op, cylZ(0.0035, 0.25), M.steel), x, 0.055, -0.075);
      place(add(op, cylY(0.0035, 0.05), M.steel), x, 0.03, zOil + 0.012);
    }
    place(add(op, cylY(0.0035, 0.04), M.steel), -0.03, 0.035, zOil + 0.012);
    place(add(op, cylX(0.0035, 0.07), M.steel), -0.065, 0.055, zOil + 0.012);
    const dp = part('drainPlug', root, [0, -0.45, 0], [0.02, -0.22, -0.12]);
    place(add(dp, cylY(0.0135, 0.02, 0.0135, 6), M.steelDark), 0, -0.204, -0.12);
    place(add(dp, cylY(0.016, 0.002, 0.016, 24), M.gbGasket), 0, -0.1955, -0.12);
    const fp = part('fillPlug', root, [0.3, 0, 0], [0.23, -0.02, -0.1]);
    place(add(fp, cylX(0.0135, 0.02, 6), M.steelDark), 0.2145, -0.02, -0.1);
    place(add(fp, cylX(0.016, 0.002, 24), M.gbGasket), 0.206, -0.02, -0.1);
    const br = part('breather', root, [0, 0.4, 0], [-0.04, yTop + 0.03, -0.025]);
    place(add(br, cylY(0.0055, 0.016, 0.004), M.steelDark), -0.04, yTop + 0.008, -0.025);
    place(add(br, cylY(0.009, 0.006), M.steelDark), -0.04, yTop + 0.019, -0.025);
    // the oil in both cases up to the filler hole; a body only the glass shows
    const oil = part('oil', root, [0, 0, 0], [0, -0.11, 0.1]);
    place(add(oil, new THREE.BoxGeometry(0.42, 0.185, zFront - zSplit - 0.02), M.oil, false), 0, -0.1125, (zFront + zSplit) / 2).userData.noPick = true;
    place(add(oil, taperBox(0.42, 0.175, zSplit - zRear - 0.02, 0.78, 0.9, -0.02, 0.0475), M.oil, false), 0, -0.1075, (zSplit + zRear) / 2).userData.noPick = true;
    // the 4WD indicator switch screws down into the extension housing's top over the front-drive fork shaft, whose
    // groove lets its plunger drop in 4H and 4L
    const sw = part('fwSwitch', root, [0, 0.4, 0], [-0.065, 0.11, -0.07]);
    place(add(sw, cylY(0.004, 0.014), M.steel), -0.065, 0.083, -0.07);
    place(add(sw, cylY(0.008, 0.028, 0.008, 6), M.steelDark), -0.065, 0.104, -0.07);
    place(add(sw, new THREE.BoxGeometry(0.013, 0.016, 0.013), M.gbPlastic), -0.065, 0.126, -0.07);
  }

  // ============================================================ input gear on the gearbox's output shaft
  {
    const ig = part('inputGear', inG, [0, 0, zStack(zIn)], [rTi, 0.0, zIn]);
    place(add(ig, gearGeo(TC.input[0], rTi, 0.024, 0.012, 0.25), M.gear), 0, 0, zIn);
    place(add(ig, gearGeo(24, 0.034, 0.012, 0.02, 0, 0.0006), M.steel), 0, 0, zIn - 0.018);
    place(add(ig, cylZ(0.02, 0.075), M.steel), 0, 0, zIn + 0.0125); // the hub through the bearing, splined to the mainshaft
    place(add(part('inputBearing', root, [0, 0, zStack(zIn + 0.04)], [0.042, 0.04, zIn + 0.04]), ringZ(0.0205, 0.042, 0.02), M.steel), 0, 0, zIn + 0.04);
    const sn = part('inputSnap', root, [0, 0, zStack(zIn + 0.06)], [0.045, 0.03, zIn + 0.05]);
    place(add(sn, ringZ(0.042, 0.0475, 0.002), M.steelDark), 0, 0, zIn + 0.029);
    place(add(sn, ringZ(0.02, 0.025, 0.002), M.steelDark), 0, 0, zIn + 0.051);
    place(add(part('pilotNeedles', out, [0, 0, zStack(zIn)], [0.014, 0.014, zIn]), ringZ(0.0115, 0.0145, 0.02), M.gbNeedle), 0, 0, zIn - 0.002);
  }

  // ============================================================ the rear output shaft and everything on it
  const sleeves = {};
  let lowG;
  let driveG;
  let speedoDrivenG;
  {
    const os = part('outShaft', out, [0, 0, 0], [0.0, 0.03, -0.1]);
    place(add(os, cylZ(0.018, 0.3), M.steel), 0, 0, zIn - 0.02 - 0.15);
    place(add(os, cylZ(0.011, 0.035), M.steel), 0, 0, zIn - 0.0025); // the nose in the input gear
    const needles = part('needles', out, [0, -0.07, 0], [0.025, -0.03, zLow]);
    const spacers = part('spacers', out, [0, 0.07, 0], [0.03, 0.03, zLow]);
    const snaps = part('snapRings', out, [0, 0.1, 0], [0.023, 0.03, zLow]);
    // the free gears: low behind the high-low hub, the drive gear behind the 4WD hub, dog teeth toward their hubs
    const freeGear = (key, n, r, z, ex, w = 0.026) => {
      const g = part(key, out, [0, 0, ex], [r, 0.0, z]);
      g.position.z = z;
      add(g, gearGeo(n, r, w, 0.024, key === 'lowGear' ? -0.25 : 0), M.gear);
      place(add(g, gearGeo(24, 0.034, 0.012, 0.024, 0, 0.0006), M.steel), 0, 0, w / 2 + 0.006);
      place(add(needles, ringZ(0.0185, 0.0235, w - 0.004), M.gbNeedle), 0, 0, z);
      place(add(spacers, ringZ(0.0185, 0.031, 0.0025), M.steelDark), 0, 0, z - w / 2 - 0.0025);
      place(add(spacers, new THREE.SphereGeometry(0.003, 10, 8), M.steel), 0.019, 0, z - w / 2 - 0.0025);
      place(add(snaps, ringZ(0.018, 0.0225, 0.0016), M.steelDark), 0, 0, z - w / 2 - 0.006);
      return g;
    };
    // the hubs and sleeves: plain dog clutches, no synchronisers in the transfer; the high-low hub is part of the shaft
    const hubSleeve = (hk, sk, z, ex) => {
      const hub = part(hk, out, [0, 0, ex], [0.042, 0.0, z]);
      place(add(hub, gearGeo(30, 0.042, 0.02, 0.018, 0, 0.0008), M.steelDark), 0, 0, z);
      const sl = part(sk, out, [0, 0, ex + 0.05 * Math.sign(ex || 1)], [0.058, 0.0, z]);
      sl.position.z = z;
      add(sl, gearGeo(36, 0.054, 0.026, 0.0435, 0, 0.0006), M.steel);
      place(add(sl, ringZ(0.0435, 0.058, 0.005), M.steelDark), 0, 0, 0);
      sleeves[sk] = sl;
    };
    hubSleeve('hlHub', 'hlSleeve', zHL, zStack(zHL));
    lowG = freeGear('lowGear', TC.low[1], rTo, zLow, zStack(zLow));
    owned(place(add(lowG, gearGeo(TC.low[1], rTo, 0.005, 0.03, -0.25), M.steel), 0, 0, -0.0165), 'subGears'); // sub-gear No.2
    owned(place(add(lowG, ringZ(0.028, 0.032, 0.002), M.steel), 0, 0, -0.0205), 'subGears'); // its thrust spring
    owned(place(add(lowG, ringZ(0.026, 0.0295, 0.0015), M.steelDark), 0, 0, -0.023), 'subGears'); // spacer and snap ring
    const ob = part('outBearings', root, [0, 0, -0.05], [0.04, 0.04, zMid]);
    place(add(ob, ringZ(0.0185, 0.04, 0.02), M.steel), 0, 0, zMid);
    place(add(ob, ringZ(0.0185, 0.038, 0.02), M.steel), 0, 0, zRearBrg);
    hubSleeve('fwHub', 'fwSleeve', z4, zStack(z4));
    driveG = freeGear('driveGear', TC.front[0], rD, zDrive, zStack(zDrive));
    const osc = part('oilScrew', out, [0, 0, zStack(zOil)], [0.024, 0.0, zOil]);
    place(add(osc, helixZ(0.021, 0.0025, 3, 0.015), M.steel), 0, 0, zOil - 0.0075);
    place(add(osc, ringZ(0.018, 0.0205, 0.0025), M.gbSeal), 0, 0, zOil + 0.0095); // the O-ring
    const sd = part('speedoDrive', out, [0, 0, zStack(zSpeedo)], [0.022, 0.0, zSpeedo]);
    place(add(sd, gearGeo(6, 0.022, 0.012, 0.018, 0.6), M.steel), 0, 0, zSpeedo);
    const sv = part('speedoDriven', root, [0.1, 0.3, 0], [0.0, 0.1, zSpeedo]);
    const dg = gearGeo(19, 0.016, 0.008, 0.004, -0.6);
    dg.rotateX(Math.PI / 2);
    speedoDrivenG = place(add(sv, dg, M.steel), 0, 0.04, zSpeedo);
    place(add(sv, cylY(0.0095, 0.05), M.alu), 0, 0.078, zSpeedo);
    place(add(sv, cylY(0.012, 0.01, 0.012, 6), M.steelDark), 0, 0.108, zSpeedo);
    place(add(sv, new THREE.BoxGeometry(0.03, 0.003, 0.012), M.steelDark), 0.012, 0.1, zSpeedo); // the lock plate
    const rs = part('rearSeal', root, [0, 0, -0.3], [0.03, 0.03, zRear - 0.012]);
    place(add(rs, ringZ(0.0185, 0.03, 0.008), M.gbSeal), 0, 0, zRear - 0.012);
    place(add(rs, ringZ(0.03, 0.036, 0.003), M.gbSeal), 0, 0, zRear - 0.0205); // the V-type dust seal and its retainer
    place(add(rs, ringZ(0.036, 0.04, 0.003), M.steelDark), 0, 0, zRear - 0.0205);
    const rf = part('rearFlange', out, [0, 0, -0.4], [0.045, 0.0, zRear - 0.035]);
    place(add(rf, ringZ(0.03, 0.045, 0.004), M.steelDark), 0, 0, zRear - 0.022);
    place(add(rf, cylZ(0.028, 0.02), M.steelDark), 0, 0, zRear - 0.025);
    place(add(rf, cylZ(0.045, 0.014), M.steelDark), 0, 0, zRear - 0.032);
    place(add(rf, ringZ(0.012, 0.02, 0.003), M.steelDark), 0, 0, zRear - 0.0405);
    place(add(rf, cylZ(0.016, 0.012, 0.016, 6), M.steelDark), 0, 0, zRear - 0.047);
  }

  // ============================================================ the counter gear on its two ball bearings
  {
    const cg = part('counterGear', counter, [-0.2, -0.15, 0], [rTc, cPos.y, zIn]);
    place(add(cg, gearGeo(TC.input[1], rTc, 0.024, 0.014, -0.25), M.gear), 0, 0, zIn);
    place(add(cg, gearGeo(TC.low[0], rTl, 0.026, 0.014, 0.25), M.gear), 0, 0, zLow);
    place(add(cg, cylZ(0.022, zIn - zLow - 0.024), M.steel), 0, 0, (zIn + zLow) / 2);
    place(add(cg, cylZ(0.015, zIn - zLow + 0.1), M.steel), 0, 0, (zIn + zLow) / 2); // the journals
    // sub-gear No.1: a thin spring-loaded twin beside the big wheel that takes up the backlash so the idling cluster is
    // quiet (No.2 sits on the low gear, see above)
    const sg = part('subGears', counter, [-0.28, -0.2, 0], [rTc, cPos.y + 0.01, zIn - 0.02]);
    place(add(sg, gearGeo(TC.input[1], rTc, 0.006, 0.03, -0.25), M.steel), 0, 0, zIn - 0.016);
    place(add(sg, ringZ(0.026, 0.03, 0.002), M.steel), 0, 0, zIn - 0.021);
    place(add(sg, ringZ(0.024, 0.028, 0.0015), M.steelDark), 0, 0, zIn - 0.0235);
    const cbr = part('counterBearings', root, [-0.2, -0.25, 0], [cPos.x + 0.03, cPos.y, zLow - 0.036]);
    place(add(cbr, ringZ(0.0155, 0.03, 0.016), M.steel), cPos.x, cPos.y, zIn + 0.036);
    place(add(cbr, ringZ(0.0155, 0.03, 0.016), M.steel), cPos.x, cPos.y, zLow - 0.036);
    const csn = part('counterSnaps', root, [-0.2, -0.15, 0.2], [cPos.x + 0.02, cPos.y + 0.02, zIn + 0.046]);
    place(add(csn, ringZ(0.014, 0.0185, 0.002), M.steelDark), cPos.x, cPos.y, zIn + 0.046);
    place(add(csn, ringZ(0.03, 0.034, 0.002), M.steelDark), cPos.x, cPos.y, zLow - 0.046);
  }

  // ============================================================ the front drive train: idler and front drive gear
  {
    const idg = part('idlerGear', idlerG, [0.05, -0.28, 0], [iPos[0] + rI, iPos[1], zDrive]);
    place(add(idg, gearGeo(TC.front[1], rI, 0.026, 0.014), M.gear), 0, 0, zDrive);
    place(add(idg, cylZ(0.0125, 0.09), M.steel), 0, 0, zDrive); // the journals
    const ib = part('idlerBearings', root, [0.05, -0.28, 0.12], [iPos[0], iPos[1] + 0.02, zDrive + 0.03]);
    for (const s of [-1, 1]) {
      place(add(ib, ringZ(0.013, 0.026, 0.014), M.steel), iPos[0], iPos[1], zDrive + s * 0.026);
      place(add(ib, ringZ(0.0125, 0.016, 0.002), M.steelDark), iPos[0], iPos[1], zDrive + s * 0.036);
    }
    const fg = part('frontOutGear', frontOut, [0.3, 0, 0.1], [fOut.x + rD, fOut.y, zDrive]);
    place(add(fg, gearGeo(TC.front[2], rD, 0.026, 0.016), M.gear), 0, 0, zDrive);
    place(add(fg, cylZ(0.022, 0.008), M.steel), 0, 0, zDrive + 0.017);
    place(add(fg, cylZ(0.016, 0.31), M.steel), 0, 0, zDrive + 0.145); // the shaft, one piece with the gear, forward through the case to the flange at the front face
    const fb = part('frontBearings', root, [0.3, 0, -0.08], [fOut.x + 0.036, fOut.y + 0.036, zDrive + 0.03]);
    place(add(fb, ringZ(0.0165, 0.036, 0.018), M.steel), fOut.x, fOut.y, zDrive + 0.03);
    place(add(fb, ringZ(0.0165, 0.036, 0.018), M.steel), fOut.x, fOut.y, zFront - 0.03); // the front bearing in the front wall
    place(add(fb, ringZ(0.016, 0.02, 0.002), M.steelDark), fOut.x, fOut.y, zDrive + 0.042);
    const fsl = part('frontSeal', root, [0.3, 0, 0.16], [fOut.x + 0.03, fOut.y + 0.03, zFront + 0.012]);
    place(add(fsl, ringZ(0.0165, 0.028, 0.008), M.gbSeal), fOut.x, fOut.y, zFront + 0.012);
    place(add(fsl, ringZ(0.026, 0.032, 0.003), M.gbSeal), fOut.x, fOut.y, zFront + 0.0195);
    place(add(fsl, ringZ(0.016, 0.034, 0.0015), M.steelDark), fOut.x, fOut.y, zFront + 0.0225); // the deflector
    const ff = part('frontFlange', frontOut, [0.3, 0, 0.26], [fOut.x + 0.04, fOut.y, fOut.z]);
    place(add(ff, ringZ(0.028, 0.04, 0.004), M.steelDark), 0, 0, zFront + 0.026); // the slinger behind the hub
    place(add(ff, cylZ(0.026, 0.024), M.steelDark), 0, 0, zFront + 0.034); // the hub through the seal to the disc
    place(add(ff, cylZ(0.04, 0.014), M.steelDark), 0, 0, fOut.z - 0.007); // the disc, its face at fOut.z
    place(add(ff, ringZ(0.011, 0.019, 0.003), M.steelDark), 0, 0, fOut.z + 0.0015); // the washer and nut ahead, inside the yoke
    place(add(ff, cylZ(0.015, 0.012, 0.015, 6), M.steelDark), 0, 0, fOut.z + 0.009);
  }

  // ============================================================ the shift mechanism: two fork shafts, forks, heads, crank
  const yRail = 0.068;
  const rails = {};
  const forks = {};
  let crankG;
  const aCrank = 0.025; // the crank's arms, lever tip side and pin side
  {
    const forkPins = part('forkPins', root, [0, 0.4, 0], [-0.05, yRail + 0.02, zHL]);
    const heads = part('shiftHeads', root, [0, 0.3, 0], [-0.05, yRail, zLever]);
    const zDet = -0.045; // the detents and the interlock, behind the shift heads
    const detents = part('detents', root, [0, 0.36, 0], [-0.05, yRail + 0.04, zDet]);
    const interlock = part('interlock', root, [0, 0.3, 0], [-0.05, yRail, zDet]);
    for (const [rk, fk, sk, x, z, hy] of [
      ['hlRail', 'hlFork', 'hlSleeve', -0.035, zHL, -0.004],
      ['fwRail', 'fwFork', 'fwSleeve', -0.065, z4, 0.009],
    ]) {
      const rail = part(rk, root, [0, rk === 'hlRail' ? 0.28 : 0.34, 0], [x, yRail + 0.01, 0.06]);
      rail.position.set(x, yRail, 0);
      place(add(rail, cylZ(0.0065, 0.34, 0.0065, 14), M.steel), 0, 0, 0); // through the front wall into the adapter, to the shift heads, ending short of the 5th fork's boss
      // the shift head: a block reaching in to the crank's pin, slotted for the lost motion
      owned(place(add(rail, new THREE.BoxGeometry(0.024, 0.012, 0.024), M.steelDark), -0.05 - x, hy, zLever), 'shiftHeads');
      rails[rk] = rail;
      const fork = part(fk, root, [0, 0.22, 0], [x / 2, 0.06, z]);
      fork.position.set(x, yRail, z);
      add(fork, cylZ(0.012, 0.03, 0.012, 20), M.steelDark);
      place(add(fork, new THREE.BoxGeometry(-x + 0.012, 0.009, 0.012), M.steelDark), -x / 2, -0.008, 0);
      const arc = add(fork, new THREE.TorusGeometry(0.056, 0.0045, 8, 28, Math.PI), M.steelDark);
      arc.position.set(-x, -yRail, 0);
      owned(add(fork, cylX(0.0025, 0.03, 8), M.steel), 'forkPins');
      forks[fk] = {g: fork, sleeve: sk, rail: rk, z};
      place(add(detents, new THREE.SphereGeometry(0.004, 16, 12), M.steel), x, yRail + 0.0105, zDet);
      place(add(detents, helixY(0.0032, 0.0007, 5, 0.0165), M.steel, false), x, yRail + 0.015, zDet);
      place(add(detents, cylY(0.0055, 0.004, 0.0055, 6), M.steelDark), x, yRail + 0.034, zDet);
    }
    place(add(interlock, cylX(0.003, 0.0308, 10), M.steel), -0.05, yRail, zDet);
    void forkPins;
    void heads;
    // the inner lever: a crank about a vertical pin under the case top; the floor lever's tip sits in the slot at
    // one end, the pin at the other walks the shift heads the opposite way
    const sa = part('shiftArm', root, [0.1, 0.3, 0], [-0.025, 0.1, zLever]);
    sa.position.set(-0.025, 0.085, zLever);
    crankG = new THREE.Group();
    sa.add(crankG);
    add(crankG, cylY(0.005, 0.03), M.steel);
    add(crankG, new THREE.BoxGeometry(2 * aCrank + 0.01, 0.008, 0.012), M.steelDark);
    place(add(crankG, new THREE.BoxGeometry(0.014, 0.012, 0.022), M.steelDark), aCrank, 0, 0); // the slot for the lever's tip
    place(add(crankG, cylY(0.004, 0.04), M.steel), -aCrank, -0.016, 0); // the pin through the shift heads
  }

  // ============================================================ the lever: retainer, seat, cap, boots, lever, knob
  const yPivot = 0.185;
  let leverG;
  let leverPts; // the lever's centreline, sampled, for the console boot to follow
  let bootP; // the console boot's part record
  const yBootPlate = yPivot + 0.14; // the tunnel's top, where the console boot's plate sits
  const yCollar = 0.195; // the boot collar's height over the ball
  {
    // the retainer: a rectangular casting on the adapter's second boss, a round neck up to the ball seat
    const lr = part('leverRetainer', root, [0, 0.3, 0], [xLever + 0.05, 0.15, zLever]);
    place(add(lr, new THREE.BoxGeometry(0.09, 0.035, 0.08), M.aluDark), xLever, 0.1245, zLever);
    place(add(lr, cylY(0.03, 0.05, 0.03, 32), M.aluDark), xLever, 0.167, zLever);
    const lg = part('leverRetGasket', root, [0, 0.24, 0], [xLever + 0.05, 0.12, zLever]);
    place(add(lg, new THREE.BoxGeometry(0.09, 0.002, 0.08), M.gbGasket), xLever, 0.106, zLever);
    for (const [dx, dz] of [[-0.035, -0.03], [0.035, -0.03], [-0.035, 0.03], [0.035, 0.03]]) place(add(lg, cylY(0.004, 0.012, 0.004, 6), M.steelDark), xLever + dx, 0.148, zLever + dz);
    const seat = part('leverSeat', root, [0, 0.36, 0], [xLever + 0.025, yPivot, zLever]);
    place(add(seat, new THREE.LatheGeometry([new THREE.Vector2(0.012, -0.007), new THREE.Vector2(0.02, -0.007), new THREE.Vector2(0.02, 0.005), new THREE.Vector2(0.012, 0.005), new THREE.Vector2(0.012, -0.007)], 32), M.gbPlastic), xLever, yPivot, zLever);
    const cap = part('leverCap', root, [0, 0.42, 0], [xLever + 0.03, yPivot + 0.03, zLever]);
    place(add(cap, new THREE.LatheGeometry([new THREE.Vector2(0.01, 0), new THREE.Vector2(0.027, 0), new THREE.Vector2(0.027, 0.004), new THREE.Vector2(0.014, 0.008), new THREE.Vector2(0.01, 0.008)], 32), M.steelDark), xLever, yPivot + 0.005, zLever);
    place(add(cap, helixY(0.01, 0.0011, 6, 0.032), M.steel, false), xLever, yPivot + 0.013, zLever);
    place(add(cap, cylY(0.034, 0.002, 0.034, 32), M.steelDark), xLever, yPivot + 0.047, zLever); // the hole snap ring
    leverG = part('lever', root, [0, 0.5, 0], [xLever, 0.3, zLever]);
    leverG.position.set(xLever, yPivot, zLever);
    add(leverG, new THREE.SphereGeometry(0.014, 24, 16), M.steel);
    place(add(leverG, cylY(0.006, TIP_LEN), M.steel), 0, -TIP_LEN / 2, 0);
    place(add(leverG, new THREE.SphereGeometry(0.007, 16, 12), M.steel), 0, -TIP_LEN, 0);
    // the lever rises from the ball on the adapter, behind the gear lever, and leans back and to the passenger side
    // (the 1990 pickup photo: the two boots touch, the transfer knob sits lower, behind and to the side of the gear
    // knob in 2H); in 4L it swings further back
    const curve = new THREE.CatmullRomCurve3([new V3(0, 0, 0), new V3(0, 0.05, 0), new V3(-0.012, 0.12, -0.02), new V3(-0.028, 0.21, -0.05), new V3(-0.038, 0.3, -0.075), new V3(-0.04, 0.36, -0.09)]); // leans back enough that the gear lever clears it in 2nd/4th/R
    add(leverG, new THREE.TubeGeometry(curve, 28, 0.007, 10, false), M.steelDark);
    leverPts = Array.from({length: 49}, (_, i) => curve.getPoint(i / 48));
    const bi = part('bootInner', leverG, [0, 0.12, 0], [0.03, 0.07, 0]);
    place(add(bi, cylY(0.03, 0.045, 0.011, 32), M.gbBoot), 0, 0.062, 0);
    // the console boot stands on the tunnel, not on the lever: update() slides it to where the lever passes through
    const bo = part('bootOuter', root, [0, 0.2, 0], [xLever + 0.02, yBootPlate + 0.03, zLever - 0.04]);
    bo.position.set(xLever - 0.03, yBootPlate, zLever - 0.04);
    place(add(bo, cylY(0.038, 0.055, 0.011, 32), M.gbBoot), 0, 0.0295, 0);
    place(add(bo, new THREE.BoxGeometry(0.09, 0.004, 0.09), M.gbPlastic), 0, 0, 0);
    bootP = parts[parts.length - 1];
    const kn = part('knob', leverG, [0, 0.28, 0], [-0.015, 0.4, 0.03]);
    const end = curve.getPoint(1);
    const tan = curve.getTangent(1).normalize();
    const ball = add(kn, new THREE.SphereGeometry(0.02, 24, 16), M.gbPlastic);
    ball.position.copy(end).addScaledVector(tan, 0.022);
    ball.scale.set(1, 0.85, 1);
    const collar = add(kn, cylY(0.009, 0.012, 0.011, 20), M.gbPlastic);
    collar.position.copy(end).addScaledVector(tan, 0.005);
    collar.quaternion.setFromUnitVectors(new V3(0, 1, 0), tan);
  }

  // ------------------------------------------------------------ keys on every mesh, base positions
  for (const p of [...parts].reverse()) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `t:${p.key}`;
    });
  }
  const tmp = new V3();
  const ZAXIS = new V3(0, 0, 1);
  const explodeK = (p, ex) => {
    const far = Math.min(1, p.ex.length() / 0.4);
    return smoother((ex * 1.25 - 0.25 * (1 - far)) / 0.9);
  };
  let phi = PHI['4H'];

  /**
   * st: {angles: {main, out, tLow, tCounter, front, fIdler}, range: '2H' | '4H' | '4L' | 'N', explode 0..1}.
   * Angles as kin.js gives them: a member's world turn is −angle; the low and drive gears carry their own
   * output-sense angles, so inside the output group they turn by −own + out.
   */
  const update = (st) => {
    const A = st.angles;
    inG.rotation.z = -A.main;
    out.rotation.z = -A.out;
    lowG.rotation.z = -A.tLow + A.out;
    counter.rotation.z = -A.tCounter;
    driveG.rotation.z = -A.front + A.out;
    idlerG.rotation.z = -A.fIdler;
    frontOut.rotation.z = -A.front;
    speedoDrivenG.rotation.y = (A.out * 6) / 19;
    const ex = st.explode ?? 0;
    for (const p of parts) {
      tmp.copy(p.ex);
      const par = p.g.parent;
      const spin = par === out || par === inG || par === counter || par === frontOut || par === idlerG ? par.rotation.z : 0;
      if (spin && (tmp.x || tmp.y)) tmp.applyAxisAngle(ZAXIS, -spin);
      p.g.position.copy(p.base).addScaledVector(tmp, explodeK(p, ex));
    }
    // the lever eases to its range; its tip drives the crank, the crank's pin the two shift heads
    const target = PHI[st.range] ?? PHI['4H'];
    phi += (target - phi) * (st.snap ? 1 : 0.12);
    leverG.rotation.x = phi;
    // the console boot follows the lever along the tunnel: where the leaning centreline crosses the collar's height
    {
      const c = Math.cos(phi);
      const s = Math.sin(phi);
      let ay = leverPts[0].y;
      let az = leverPts[0].z;
      for (let i = 1; i < leverPts.length; i++) {
        const b = leverPts[i];
        const by = b.y * c - b.z * s;
        const bz = b.y * s + b.z * c;
        if ((ay - yCollar) * (by - yCollar) <= 0 && by !== ay) {
          const t = (yCollar - ay) / (by - ay);
          const a = leverPts[i - 1];
          bootP.g.position.set(xLever + a.x + (b.x - a.x) * t, yBootPlate, zLever + az + (bz - az) * t);
          break;
        }
        ay = by;
        az = bz;
      }
      bootP.g.position.addScaledVector(tmp.copy(bootP.ex), explodeK(bootP, ex));
    }
    const zTip = -TIP_LEN * Math.sin(phi);
    const psi = Math.asin(clamp1(-zTip / aCrank));
    crankG.rotation.y = psi;
    const pin = aCrank * Math.sin(psi); // = −zTip: the pin goes the other way
    const r = railsAt(pin);
    for (const fk in forks) {
      const f = forks[fk];
      const dz = f.rail === 'hlRail' ? r.hl : r.fw;
      rails[f.rail].position.z += dz;
      f.g.position.z += dz;
      sleeves[f.sleeve].position.z += dz;
      sleeves[f.sleeve].rotation.z = 0;
    }
  };
  return {root, parts, byKey, inG, out, counter, frontOut, update};
}
