// The LN106's clutch, part by part, from the flywheel on the crank to the pedal in the cab: the flywheel with its
// ring gear, bolts and pilot bearing; the Ø236 disc (facings, cushion plate, splined hub, torsion springs); the
// diaphragm clutch cover (pressure plate, diaphragm spring with its fingers, cover shell, bolts); the release bearing
// on its hub; the release fork on a ball pivot with its boot; the aluminium clutch housing with its bolts and under
// cover; and the hydraulics: release (slave) cylinder with pushrod and bleeder, flexible hose, tube, master cylinder
// with reservoir and pushrod, the pedal and its return spring (LHD: the pedal line at x −0.53, the master cylinder on
// the firewall there, the pedal on the shaft pedals.js hangs from its bracket). The line runs master → tube →
// flexible hose on a frame-rail bracket → tube → release cylinder, as the EPC lists it; the release cylinder sits on a
// boss cast on the housing's left wall.
// Frame: the truck's, shifted to the crank axis (+z forward toward the engine, +y up, +x right). Every part is a
// group tagged `c:<key>` with a base position and an explode vector; update(st) turns the flywheel and cover with
// the crank, the disc with the input shaft, and moves the release train with the pedal.
import * as THREE from 'three';
import {cylX, cylY, cylZ, helixY, ringZ, smoother} from './gearbox.js';
import {STARTER} from './engine.js';
import {flowSet} from './flow.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;

// key, Turkish name, English name; from the flywheel back to the pedal
export const CLUTCH_PARTS = [
  ['flywheel', 'Volan', 'Flywheel'],
  ['ringGear', 'Marş dişlisi (volan dişlisi)', 'Starter ring gear'],
  ['flywheelBolts', 'Volan cıvataları, 8×', 'Flywheel bolts, 8×'],
  ['pilotBearing', 'Pilot (kılavuz) rulmanı', 'Pilot bearing'],
  ['facings', 'Disk balataları, 2× Ø236', 'Disc facings, 2× Ø236'],
  ['discPlate', 'Disk yastık sacı, yan sacları ve perçinleri', 'Cushion plate, side plates & rivets'],
  ['discHub', 'Disk göbeği, frezeli', 'Disc hub, splined'],
  ['torsionSprings', 'Burulma (titreşim) yayları, 6×', 'Torsion damper springs, 6×'],
  ['pressurePlate', 'Baskı plakası (dökme demir)', 'Pressure plate (cast iron)'],
  ['diaphragm', 'Diyafram yayı ve 18 parmağı', 'Diaphragm spring & its 18 fingers'],
  ['coverShell', 'Baskı kapağı sacı (kapak)', 'Clutch cover shell'],
  ['coverBolts', 'Kapak cıvataları, 6×', 'Cover bolts, 6×'],
  ['releaseBearing', 'Baskı rulmanı', 'Release bearing'],
  ['releaseHub', 'Baskı rulmanı göbeği ve kelepçeleri', 'Release bearing hub & clips'],
  ['fork', 'Debriyaj çatalı', 'Release fork'],
  ['forkSupport', 'Çatal mafsal pimi (küresel) ve yay klipsi', 'Fork ball pivot & spring clip'],
  ['forkBoot', 'Çatal körüğü', 'Fork boot'],
  ['housing', 'Debriyaj muhafazası (alüminyum)', 'Clutch housing (aluminium)'],
  ['housingBolts', 'Muhafaza cıvataları: motora 10×, şanzımana 9×', 'Housing bolts: 10× to the engine, 9× to the case'],
  ['underCover', 'Alt toz kapağı ve cıvataları', 'Housing under cover & bolts'],
  ['releaseCylinder', 'Alt merkez (debriyaj çalıştırma silindiri)', 'Release (slave) cylinder'],
  ['rcPushrod', 'Alt merkez itme çubuğu ve körüğü', 'Release cylinder pushrod & boot'],
  ['rcBleeder', 'Hava alma vidası ve kapağı', 'Bleeder plug & cap'],
  ['rcBolts', 'Alt merkez cıvataları, 2×', 'Release cylinder bolts, 2×'],
  ['hose', 'Debriyaj hortumu (esnek) ve şasi braketi', 'Clutch flexible hose & frame bracket'],
  ['tube', 'Debriyaj boruları: üst merkezden hortuma, hortumdan alt merkeze', 'Clutch tubes: master to hose, hose to release cylinder'],
  ['masterCylinder', 'Üst merkez (debriyaj merkezi)', 'Clutch master cylinder'],
  ['reservoir', 'Hidrolik deposu ve kapağı', 'Fluid reservoir & cap'],
  ['mcPushrod', 'Üst merkez itme çubuğu ve çatalı', 'Master cylinder pushrod & clevis'],
  ['pedal', 'Debriyaj pedalı ve lastiği', 'Clutch pedal & pad'],
  ['pedalSpring', 'Pedal geri getirme yayı ve burçları', 'Pedal return spring & bushings'],
];

const latheZ = (pts, seg = 64) => {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2); // lathe axis y → z
  return g;
};
const latheX = (pts, seg = 48) => {
  const g = new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), seg);
  g.rotateZ(-Math.PI / 2); // lathe axis y → +x
  return g;
};
const tube = (pts, r, seg = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), 24, r, seg, false);

/**
 * M, HOUSE: the truck's materials (new ones are added to M); gearGeo, add: the truck's helpers; zFace: the crank's
 * rear face where the flywheel bolts on; zRear: the housing's rear face (the gearbox case's front); rFront / rRear:
 * the housing's radii at those faces. Returns {root, parts, byKey, update}.
 */
export function buildClutch({M, HOUSE, gearGeo, add, aoSkip = null, zFace, zRear, rFront = 0.21, rRear = 0.12}) {
  const names = Object.fromEntries(CLUTCH_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbGasket ||= new THREE.MeshStandardMaterial({color: '#b9a57c', roughness: 0.95, metalness: 0});
  M.gbSeal ||= new THREE.MeshStandardMaterial({color: '#4b3331', roughness: 0.85, metalness: 0.05});
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.gbBoot ||= new THREE.MeshStandardMaterial({color: '#17181a', roughness: 0.95, metalness: 0});
  M.clSpring ||= new THREE.MeshStandardMaterial({color: '#6f7fa6', roughness: 0.4, metalness: 0.9});
  M.clFluid ||= new THREE.MeshStandardMaterial({color: '#d9d3b8', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.75});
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
  const place = (m, x, y, z) => {
    m.position.set(x, y, z);
    return m;
  };
  const zF = zFace;
  const zFric = zF - 0.03; // the friction face
  const zDisc = zFric - 0.0045; // the disc's mid plane
  const zPP = zFric - 0.009 - 0.006; // the pressure plate's mid plane (12 thick)
  const xSide = -0.24; // the release cylinder's axis, outside the housing's left wall, on the fork's line
  const zFork = zF - 0.1;
  const yCyl = 0; // the release cylinder's axis, level with the fork
  const zCyl = zF - 0.05; // the release cylinder's body centre

  // the turning groups: flywheel and cover with the crank, the disc with the input shaft
  const fly = new THREE.Group();
  const cover = new THREE.Group();
  const disc = new THREE.Group();
  root.add(fly, cover, disc);

  // ============================================================ flywheel, ring gear, bolts, pilot bearing
  {
    const fw = part('flywheel', fly, [0, 0, 0], [0.155, 0.04, zF - 0.015]);
    // the rim carries the friction face and the cover's mounting rim; the centre is recessed for the bolt heads
    place(add(fw, latheZ([[0.021, 0], [0.155, 0], [0.155, -0.03], [0.06, -0.03], [0.06, -0.014], [0.021, -0.014], [0.021, 0]]), M.steelDark), 0, 0, zF);
    place(add(fw, ringZ(0.0225, 0.028, 0.004), M.steelDark), 0, 0, zF - 0.012); // the pilot bearing's seat
    const rg = part('ringGear', fly, [0, 0.3, 0], [0.165, -0.02, zF - 0.009]);
    place(add(rg, gearGeo(118, 0.165, 0.014, 0.1555), M.steel), 0, 0, zF - 0.009);
    const fb = part('flywheelBolts', fly, [0, -0.3, -0.05], [0.042, -0.04, zF - 0.02]);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      place(add(fb, cylZ(0.0075, 0.009, 0.0075, 6), M.steel), Math.cos(a) * 0.042, Math.sin(a) * 0.042, zF - 0.0185);
      place(add(fb, ringZ(0.0055, 0.011, 0.002), M.steelDark), Math.cos(a) * 0.042, Math.sin(a) * 0.042, zF - 0.015); // the plate washer
    }
    const pb = part('pilotBearing', fly, [0, 0, -0.1], [0.02, 0.02, zF - 0.007]);
    place(add(pb, ringZ(0.0125, 0.0215, 0.014), M.steel), 0, 0, zF - 0.007);
    place(add(pb, ringZ(0.0145, 0.0195, 0.0145), M.steelDark), 0, 0, zF - 0.007);
  }

  // ============================================================ the disc: facings, cushion and side plates, hub, springs
  {
    const fc = part('facings', disc, [0, 0, -0.06], [0.118, 0.0, zDisc]);
    for (const dz of [-0.00275, 0.00275]) place(add(fc, ringZ(0.075, 0.118, 0.0035), M.clutch), 0, 0, zDisc + dz);
    const dp = part('discPlate', disc, [0, 0, -0.11], [0.09, 0.05, zDisc]);
    place(add(dp, ringZ(0.07, 0.12, 0.0015), M.steelDark), 0, 0, zDisc); // the cushion (segment) plate
    for (const dz of [-0.006, 0.006]) place(add(dp, ringZ(0.031, 0.068, 0.0015), M.steelDark), 0, 0, zDisc + dz); // the damper side plates
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU + 0.1;
      place(add(dp, cylZ(0.0022, 0.005), M.steel), Math.cos(a) * 0.085, Math.sin(a) * 0.085, zDisc); // facing rivets
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + TAU / 8;
      place(add(dp, cylZ(0.003, 0.015), M.steel), Math.cos(a) * 0.04, Math.sin(a) * 0.04, zDisc); // stop pins through the plates
    }
    const dh = part('discHub', disc, [0, 0, -0.17], [0.03, -0.03, zDisc]);
    place(add(dh, ringZ(0.0163, 0.026, 0.036), M.steel), 0, 0, zDisc); // the hub, splined inside, on the input shaft's 21 splines
    place(add(dh, ringZ(0.025, 0.058, 0.003), M.steel), 0, 0, zDisc); // the hub flange between the side plates
    const ts = part('torsionSprings', disc, [0, 0, -0.14], [0.05, 0.05, zDisc]);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + TAU / 12;
      const s = add(ts, helixY(0.0045, 0.0009, 7, 0.022), M.clSpring, false);
      s.position.set(Math.cos(a) * 0.048, Math.sin(a) * 0.048, zDisc);
      s.rotation.z = a + Math.PI / 2; // the spring lies along the tangent
      s.position.add(new V3(Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2), 0).multiplyScalar(-0.011));
    }
  }

  // ============================================================ the cover assembly: pressure plate, diaphragm, shell, bolts
  const ppG = new THREE.Group();
  cover.add(ppG);
  const fingers = [];
  {
    const pp = part('pressurePlate', ppG, [0, 0, -0.22], [0.123, -0.02, zPP]);
    place(add(pp, ringZ(0.075, 0.123, 0.012), M.iron), 0, 0, zPP);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + 0.5;
      place(add(pp, new THREE.BoxGeometry(0.02, 0.014, 0.01), M.iron), Math.cos(a) * 0.112, Math.sin(a) * 0.112, zPP - 0.01).rotation.z = a; // the drive lugs
    }
    const df = part('diaphragm', cover, [0, 0, -0.28], [0.06, 0.06, zPP - 0.016]);
    const zCone = zPP - 0.006 - 0.0035; // the cone's outer edge rests on the plate's lugs
    place(add(df, latheZ([[0.07, -0.006], [0.1, 0], [0.1, -0.0025], [0.07, -0.0085], [0.07, -0.006]]), M.clSpring), 0, 0, zCone);
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * TAU;
      const fg = new THREE.Group();
      fg.rotation.z = a;
      df.add(fg);
      const pv = new THREE.Group();
      pv.position.set(0.07, 0, zCone - 0.006);
      fg.add(pv);
      place(add(pv, new THREE.BoxGeometry(0.035, 0.011, 0.0025), M.clSpring), -0.0175, 0, 0);
      fingers.push(pv);
    }
    const sh = part('coverShell', cover, [0, 0, -0.34], [0.133, 0.0, zPP - 0.02]);
    place(add(sh, latheZ([[0.124, 0], [0.134, 0], [0.134, -0.0445], [0.07, -0.0445], [0.07, -0.042], [0.131, -0.042], [0.131, -0.004], [0.124, -0.004], [0.124, 0]]), M.iron), 0, 0, zFric);
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU + 0.2;
      place(add(sh, cylZ(0.003, 0.006), M.steel), Math.cos(a) * 0.093, Math.sin(a) * 0.093, zFric - 0.042); // the fulcrum rivets
    }
    const cb = part('coverBolts', cover, [0, 0, -0.4], [0.129, -0.06, zFric - 0.006]);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + TAU / 12;
      place(add(cb, cylZ(0.0065, 0.009, 0.0065, 6), M.steelDark), Math.cos(a) * 0.129, Math.sin(a) * 0.129, zFric - 0.0085);
    }
  }

  // ============================================================ release bearing and hub, fork, pivot, boot
  const release = new THREE.Group(); // slides on the retainer's quill
  root.add(release);
  const forkG = new THREE.Group();
  const xPivot = -0.08;
  forkG.position.set(xPivot, 0, zFork);
  root.add(forkG);
  const zBrg = zFric - 0.009 - 0.0445 - 0.013; // the bearing's mid plane, 2 mm behind the fingertips
  {
    const rb = part('releaseBearing', release, [0, 0, -0.46], [0.038, 0.03, zBrg]);
    place(add(rb, ringZ(0.0255, 0.039, 0.018), M.steel), 0, 0, zBrg);
    place(add(rb, ringZ(0.028, 0.036, 0.019), M.steelDark), 0, 0, zBrg);
    const rh = part('releaseHub', release, [0, 0, -0.52], [0.03, -0.04, zBrg - 0.03]);
    place(add(rh, ringZ(0.0245, 0.0265, 0.064), M.steelDark), 0, 0, zBrg - 0.028); // the sleeve on the quill
    place(add(rh, ringZ(0.0245, 0.036, 0.004), M.steelDark), 0, 0, zBrg - 0.011); // the bearing's shoulder
    for (const s of [-1, 1]) {
      place(add(rh, new THREE.BoxGeometry(0.014, 0.008, 0.014), M.steelDark), 0, s * 0.03, zFork); // the fork pads
      const clip = add(rh, new THREE.TorusGeometry(0.03, 0.0012, 6, 24, Math.PI), M.steel);
      clip.position.set(0, 0, zFork + s * 0.006);
      clip.rotation.z = s > 0 ? 0 : Math.PI;
    }
    const fk = part('fork', forkG, [-0.05, 0, -0.5], [-0.04, 0.045, zFork]);
    // the stem from the outer end to the pivot, then the two prongs round the hub, all in one stamped lever
    place(add(fk, new THREE.BoxGeometry(0.17, 0.03, 0.006), M.steelDark), -0.08, 0, 0);
    place(add(fk, new THREE.BoxGeometry(0.03, 0.05, 0.006), M.steelDark), 0, 0, 0);
    for (const s of [-1, 1]) {
      place(add(fk, new THREE.BoxGeometry(0.1, 0.012, 0.006), M.steelDark), 0.035, s * 0.034, 0); // the prongs
      place(add(fk, new THREE.BoxGeometry(0.012, 0.016, 0.008), M.steelDark), 0.08, s * 0.027, 0); // the pads on the hub
    }
    place(add(fk, new THREE.SphereGeometry(0.0125, 20, 14), M.steelDark), 0, 0, 0.004); // the socket over the ball
    place(add(fk, new THREE.BoxGeometry(0.016, 0.03, 0.008), M.steelDark), xSide - xPivot, 0, 0); // the pad the pushrod meets, outside the housing
    const fs = part('forkSupport', root, [-0.1, 0, -0.5], [xPivot - 0.05, 0.02, zFork]);
    place(add(fs, cylX(0.011, 0.11), HOUSE.bell), xPivot - 0.06, 0, zFork); // the boss cast on the housing wall
    place(add(fs, cylX(0.006, 0.012), M.steel), xPivot - 0.006, 0, zFork);
    place(add(fs, new THREE.SphereGeometry(0.0095, 20, 14), M.steel), xPivot, 0, zFork);
    const sc = add(fs, new THREE.TorusGeometry(0.013, 0.0012, 6, 24, Math.PI * 1.4), M.steel);
    sc.position.set(xPivot + 0.004, 0, zFork + 0.004);
    sc.rotation.y = Math.PI / 2;
    const bt = part('forkBoot', root, [-0.2, 0, -0.5], [-0.19, 0.03, zFork]);
    place(add(bt, latheX([[0.012, -0.034], [0.02, -0.034], [0.03, -0.012], [0.03, 0], [0.012, 0], [0.012, -0.034]]), M.gbBoot), -0.18, 0, zFork);
  }

  // ============================================================ housing, bolts, under cover
  {
    const hs = part('housing', root, [0, 0.5, 0], [0.19, 0.12, zF - 0.1]);
    const wall = 0.008;
    place(
      // a bell, not a cone: it closes in fast behind the flywheel, then runs nearly straight to the gearbox's face
      add(hs, latheZ([[0.235, 0], [rFront + 0.005, 0], [rFront - 0.035, -0.08], [rRear + 0.015, -0.19], [rRear + 0.005, -(zF - zRear) + 0.015], [0.16, -(zF - zRear) + 0.015], [0.16, -(zF - zRear)], [0.092, -(zF - zRear)], [0.092, -(zF - zRear) + 0.015], [rRear + 0.005 - wall, -(zF - zRear) + 0.015], [rRear + 0.015 - wall, -0.19], [rFront - 0.035 - wall, -0.08], [rFront + 0.005 - wall, -0.012], [0.235, -0.012], [0.235, 0]], 56), HOUSE.bell),
      0,
      0,
      zF,
    );
    // the boss cast on the left wall that the release cylinder bolts to: from inside the wall out to the flange
    place(add(hs, new THREE.BoxGeometry(0.04, 0.064, 0.05), HOUSE.bell), -0.195, yCyl, zCyl - 0.03);
    // the boss low on the left wall the starter's drive housing sits in: its clutch gear and pinion pass through the
    // bore to the ring gear (engine.js STARTER.P is the clutch shaft's axis in the truck's frame; the root sits on the crank axis)
    place(add(hs, ringZ(0.035, 0.048, 0.05, 32), HOUSE.bell), STARTER.P.x, STARTER.P.y - STARTER.CY, 0.963);
    const hb = part('housingBolts', root, [0, 0.6, 0.12], [0.2, 0.2, zF - 0.02]);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + 0.15;
      place(add(hb, cylZ(0.0075, 0.012, 0.0075, 6), M.steelDark), Math.cos(a) * 0.223, Math.sin(a) * 0.223, zF - 0.018);
    }
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU + 0.35;
      place(add(hb, cylZ(0.0075, 0.012, 0.0075, 6), M.steelDark), Math.cos(a) * 0.14, Math.sin(a) * 0.14, zRear + 0.021);
    }
    const uc = part('underCover', root, [0, -0.45, 0], [0.0, -0.2, zF - 0.1]);
    const yUnder = -Math.sqrt(0.185 * 0.185 - 0.07 * 0.07) + 0.002;
    place(add(uc, new THREE.BoxGeometry(0.14, 0.004, 0.14), M.steelDark), 0, yUnder, zF - 0.1);
    for (const [dx, dz] of [[-0.055, -0.055], [0.055, 0.055]]) place(add(uc, cylY(0.005, 0.01, 0.005, 6), M.steelDark), dx, yUnder - 0.005, zF - 0.1 + dz);
  }

  // ============================================================ hydraulics: release cylinder, tubes, hose, master cylinder, reservoir
  const xPed0 = -0.53; // the pedal and master cylinder line (LHD: left of the steering column, pedals.js puts the brake at −0.37)
  const yMc0 = 0.4; // the master cylinder's axis, on the firewall
  const flows = flowSet(root, M, aoSkip);
  const CLF = [];
  const rodG = new THREE.Group();
  {
    const rc = part('releaseCylinder', root, [-0.3, -0.1, 0], [xSide - 0.02, yCyl - 0.02, zCyl]);
    place(add(rc, cylZ(0.02, 0.08), M.alu), xSide, yCyl, zCyl + 0.007); // the body, its open end toward the fork
    place(add(rc, new THREE.BoxGeometry(0.016, 0.07, 0.026), M.alu), xSide + 0.018, yCyl, zCyl - 0.03); // the mounting flange at the open end
    place(add(rc, cylY(0.006, 0.014), M.alu), xSide, yCyl + 0.024, zCyl + 0.02); // the inlet union at the closed end
    rodG.position.set(xSide, yCyl, zCyl - 0.033);
    root.add(rodG);
    const pr = part('rcPushrod', rodG, [-0.3, -0.1, -0.12], [xSide, yCyl - 0.02, zCyl - 0.045]);
    place(add(pr, cylZ(0.004, 0.042), M.steel), 0, 0, 0); // from the piston to the fork pad's back
    place(add(pr, latheZ([[0.006, 0], [0.014, 0], [0.019, 0.012], [0.019, 0.016], [0.006, 0.016], [0.006, 0]]), M.gbBoot), 0, 0, -0.016);
    const bl = part('rcBleeder', root, [-0.3, 0.12, 0], [xSide, yCyl + 0.04, zCyl + 0.02]);
    place(add(bl, cylY(0.0035, 0.016, 0.0035, 6), M.steel), xSide, yCyl + 0.027, zCyl + 0.036);
    place(add(bl, cylY(0.005, 0.008), M.gbBoot), xSide, yCyl + 0.038, zCyl + 0.036);
    const rb = part('rcBolts', root, [-0.35, 0, 0.1], [xSide + 0.02, yCyl + 0.03, zCyl + 0.01]);
    for (const dy of [-0.026, 0.026]) {
      place(add(rb, cylX(0.0055, 0.008, 6), M.steelDark), xSide + 0.006, yCyl + dy, zCyl - 0.03); // the heads, outside the flange
      place(add(rb, cylX(0.004, 0.03), M.steel), xSide + 0.025, yCyl + dy, zCyl - 0.03); // the shanks into the boss
    }
    // the line: tube No.2 from the cylinder's union up the housing wall to the hose; the hose across to a bracket on the
    // frame rail's top; tube No.1 up the firewall to the master cylinder's outlet
    const J = [xSide - 0.035, 0.1, zCyl + 0.02]; // where tube No.2 meets the hose
    const B = [-0.43, 0.073, zF - 0.03]; // the hose bracket on the left rail's top (rail x −0.455…−0.385, top at 0.065)
    const hz = part('hose', root, [-0.3, 0.15, 0], [(J[0] + B[0]) / 2, 0.14, J[2]]);
    add(hz, tube([J, [xSide - 0.05, 0.14, zCyl + 0.03], [-0.36, 0.12, zCyl + 0.025], B], 0.0055), M.gbBoot);
    for (const [p, dir] of [[J, 1], [B, -1]]) place(add(hz, cylZ(0.008, 0.012, 0.008, 6), M.steelDark), p[0] + dir * 0.006, p[1], p[2]).rotation.y = Math.PI / 2; // the end fittings
    place(add(hz, new THREE.BoxGeometry(0.03, 0.004, 0.03), M.steelDark), B[0], B[1] - 0.004, B[2]); // the bracket on the rail's top
    const tb = part('tube', root, [-0.3, 0.25, 0], [-0.37, 0.25, zF - 0.02]);
    const HZ = [J, [xSide - 0.05, 0.14, zCyl + 0.03], [-0.36, 0.12, zCyl + 0.025], B];
    const T2 = [[xSide, yCyl + 0.031, zCyl + 0.02], [xSide - 0.01, 0.06, zCyl + 0.02], [xSide - 0.03, 0.09, zCyl + 0.02], J];
    add(tb, tube(T2, 0.0025), M.steel); // No.2, on the housing
    const zW = zF - 0.07; // the firewall
    const T1 = [B, [B[0] - 0.02, 0.1, B[2] - 0.01], [-0.47, 0.17, zW + 0.03], [xPed0 + 0.02, 0.3, zW + 0.025], [xPed0, yMc0 - 0.06, zW + 0.025], [xPed0, yMc0 - 0.026, zW + 0.025]];
    add(tb, tube(T1, 0.0025), M.steel); // No.1, up the firewall to the master's outlet
    for (const [x, y, z] of [[xSide - 0.018, 0.075, zCyl], [-0.47, 0.17, zW + 0.03], [xPed0 + 0.02, 0.3, zW + 0.025]]) place(add(tb, new THREE.BoxGeometry(0.012, 0.012, 0.004), M.steelDark), x, y, z); // the clamps
    // the fluid (AKIŞ): from the master cylinder's outlet down tube No.1, the hose and tube No.2 to the release
    // cylinder, creeping while the pedal is down (it carries the pressure)
    CLF.push(flows.add('brake', [...[...T1].reverse(), ...[...HZ].reverse().slice(1), ...[...T2].reverse().slice(1)], {n: 40, r: 0.0042, speed: 0.05}));
  }
  const xPed = xPed0;
  const yMc = yMc0;
  const zWall = zF - 0.07; // the firewall
  const pedalG = new THREE.Group();
  const mcRod = new THREE.Group();
  {
    const mc = part('masterCylinder', root, [-0.3, 0.2, 0.25], [xPed - 0.03, yMc - 0.03, zWall + 0.06]);
    place(add(mc, cylZ(0.016, 0.11), M.alu), xPed, yMc, zWall + 0.055);
    place(add(mc, new THREE.BoxGeometry(0.06, 0.07, 0.008), M.alu), xPed, yMc, zWall + 0.004); // the mounting flange on the firewall
    for (const dy of [-0.025, 0.025]) place(add(mc, cylZ(0.004, 0.01, 0.004, 6), M.steelDark), xPed, yMc + dy, zWall - 0.004);
    place(add(mc, cylY(0.005, 0.012), M.alu), xPed, yMc - 0.02, zWall + 0.025); // the outlet union to the tube
    const rv = part('reservoir', root, [-0.3, 0.35, 0.25], [xPed, yMc + 0.08, zWall + 0.07]);
    place(add(rv, cylY(0.022, 0.06), M.clFluid), xPed, yMc + 0.05, zWall + 0.07);
    place(add(rv, cylY(0.02, 0.012), M.gbPlastic), xPed, yMc + 0.086, zWall + 0.07);
    place(add(rv, cylY(0.006, 0.02), M.gbPlastic), xPed, yMc + 0.025, zWall + 0.07);
    mcRod.position.set(xPed, yMc, zWall);
    root.add(mcRod);
    const mr = part('mcPushrod', mcRod, [-0.3, 0.2, 0.1], [xPed, yMc - 0.02, zWall - 0.04]);
    place(add(mr, cylZ(0.004, 0.105), M.steel), 0, 0, -0.0525); // through the wall to the clevis on the arm, 100 mm below the pivot
    place(add(mr, new THREE.BoxGeometry(0.012, 0.026, 0.018), M.steelDark), 0, 0, -0.103); // the clevis on the pedal arm
    place(add(mr, cylX(0.004, 0.022), M.steel), 0, 0, -0.103); // the clevis pin
    place(add(mr, latheZ([[0.005, 0], [0.012, 0], [0.016, 0.01], [0.016, 0.014], [0.005, 0.014], [0.005, 0]]), M.gbBoot), 0, 0, -0.014);
  }
  const yPivot = yMc + 0.1;
  const zPivot = zWall - 0.075;
  {
    pedalG.position.set(xPed, yPivot, zPivot);
    root.add(pedalG);
    const pd = part('pedal', pedalG, [-0.3, 0.1, -0.2], [xPed, yPivot - 0.2, zPivot - 0.03]);
    // the arm from the pivot down and forward to the pad; the clevis boss 60 mm below the pivot
    const arm = add(pd, new THREE.BoxGeometry(0.016, 0.3, 0.012), M.steelDark);
    arm.position.set(0, -0.145, -0.04);
    arm.rotation.x = Math.atan2(0.08, 0.29);
    place(add(pd, cylX(0.014, 0.03), M.steelDark), 0, 0, 0); // the pivot boss
    place(add(pd, new THREE.BoxGeometry(0.014, 0.02, 0.03), M.steelDark), 0, -0.1, -0.0276); // the clevis boss, on the arm's line 100 mm below the pivot
    const pad = add(pd, new THREE.BoxGeometry(0.07, 0.05, 0.012), M.gbBoot);
    pad.position.set(0, -0.29, -0.084);
    pad.rotation.x = -0.35;
    const ps = part('pedalSpring', root, [-0.4, 0.2, -0.2], [xPed + 0.04, yPivot + 0.02, zPivot - 0.03]);
    const sp = add(ps, helixY(0.012, 0.0018, 6, 0.045), M.clSpring, false);
    sp.position.set(xPed + 0.02, yPivot - 0.012, zPivot - 0.02);
    sp.rotation.z = Math.PI / 2; // along x, beside the pivot
    for (const dx of [-0.021, 0.021]) place(add(ps, cylX(0.011, 0.006), M.gbPlastic), xPed + dx, yPivot, zPivot); // the bushes on the shared shaft (pedals.js)
  }

  // ------------------------------------------------------------ keys on every mesh, base positions
  for (const p of [...parts].reverse()) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `c:${p.key}`;
    });
  }
  const tmp = new V3();
  const ZAXIS = new V3(0, 0, 1);
  const explodeK = (p, ex) => {
    const far = Math.min(1, p.ex.length() / 0.4);
    return smoother((ex * 1.25 - 0.25 * (1 - far)) / 0.9);
  };
  let rel = 0;

  /**
   * st: {angles: {crank, input}, clutch: 1 engaged .. 0 released, explode 0..1}. Angles as kin.js gives them: a
   * member's world turn is −angle. The release travel is exaggerated so it reads: 14 mm at the bearing.
   */
  const update = (st) => {
    const A = st.angles;
    fly.rotation.z = -A.crank;
    cover.rotation.z = -A.crank;
    disc.rotation.z = -A.input;
    const target = 1 - Math.min(1, Math.max(0, st.clutch ?? 1));
    rel += (target - rel) * (st.snap ? 1 : 0.2);
    const travel = 0.014 * rel;
    const ex = st.explode ?? 0;
    for (const p of parts) {
      tmp.copy(p.ex);
      const par = p.g.parent;
      const spin = par === fly || par === cover || par === disc || par === ppG ? par.rotation.z + (par === ppG ? cover.rotation.z : 0) : 0;
      if (spin && (tmp.x || tmp.y)) tmp.applyAxisAngle(ZAXIS, -spin);
      p.g.position.copy(p.base).addScaledVector(tmp, explodeK(p, ex));
    }
    // released: the fingers tilt forward, the plate backs off, the disc floats, the bearing and hub come forward
    for (const f of fingers) f.rotation.y = -0.172 + 0.403 * rel;
    ppG.position.z = -0.004 * rel;
    disc.position.z = -0.002 * rel;
    release.position.z = travel;
    // the fork turns on its ball: the prongs go forward, the outer end back onto the pushrod; the pedal goes down
    forkG.rotation.y = -Math.asin(travel / 0.08);
    rodG.position.z = zCyl - 0.033 - travel * ((xPivot - xSide) / 0.08); // the fork's outer end, by its lever ratio
    pedalG.rotation.x = -0.4 * rel;
    mcRod.position.z = zWall + 0.1 * Math.sin(0.4 * rel); // the clevis, 100 mm below the pivot
    for (const f of CLF) f.update(st.time ?? 0, (st.flow ?? 0) * (rel > 0.04 ? 1 : 0) * (1 - Math.min(1, ex)), (st.k ?? 1) * (0.5 + rel));
  };
  return {root, parts, byKey, fly, cover, disc, update};
}
