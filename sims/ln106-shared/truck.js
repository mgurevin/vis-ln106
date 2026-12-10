// The LN106's drivetrain, built from code in metres in the look of a clean study model: the 3L four-cylinder part by
// part (engine.js), the clutch part by part from the flywheel to the pedal (clutch.js), the G52
// gearbox part by part (gearbox.js), the RF1A transfer case part by part (transfer.js), the two-piece rear propshaft
// with its centre bearing and the front propshaft part by part (propshaft.js), the rear and front 8-inch third members
// in their banjo housings part by part with the front inner shafts (axle.js), four wheel ends part by part
// (wheelend.js), the steering (steering.js), the parking brake (handbrake.js), the fuel and cooling systems
// (fluids.js), the air intake and exhaust (exhaust.js), the ladder frame and leaf springs, and a ghost body. update(st) poses everything from the
// frame's angles and modes. Vehicle frame: x right (passenger side, LHD), y up, z forward; ground at y = 0. three.js
// renders a right-handed world where, with +z forward and +y up, +x is the truck's LEFT, so the root is mirrored in x
// (scale.x = −1) and update() negates the angles of the members that turn about z, keeping the crank clockwise from
// the front; film.js mirrors the cameras the same way. Everything in the code stays in the vehicle frame.
import * as THREE from 'three';
import {SPEC, turnOf} from './kin.js';
import {buildWheelEnd} from './wheelend.js';
import {buildGearbox} from './gearbox.js';
import {buildTransfer} from './transfer.js';
import {buildClutch} from './clutch.js';
import {buildPropshafts} from './propshaft.js';
import {buildAxle} from './axle.js';
import {buildPedals} from './pedals.js';
import {buildSteering} from './steering.js';
import {buildHandbrake} from './handbrake.js';
import {buildFluids} from './fluids.js';
import {buildEngine} from './engine.js';
import {buildExhaust} from './exhaust.js';
import {buildDash} from './dash.js';
import {buildWiper} from './wiper.js';
import {buildLights} from './lights.js';
import {buildHeater} from './heater.js';
import {buildFuseBox} from './fusebox.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
// the angle members that turn about z (the wheels, axle shafts and hubs turn about x and keep their sign)
const Z_MEMBERS = ['crank', 'input', 'counter', 'f1', 'f2', 'f3', 'f5', 'fR', 'main', 'tCounter', 'tLow', 'out', 'front', 'fIdler', 'rearProp', 'frontProp'];

// ------------------------------------------------------------ layout (metres)
export const L = {
  ZF: SPEC.wheelbase / 2, // front axle
  ZR: -SPEC.wheelbase / 2, // rear axle
  TR: SPEC.tyre.r, // tyre radius, also the wheel centre height
  XF: SPEC.track.f / 2,
  XR: SPEC.track.r / 2,
  crankY: 0.6, // crank, input shaft, mainshaft, transfer input: one line
  railX: 0.42,
  railY: 0.59,
  blockFront: 1.62,
  blockRear: 1.02, // the flywheel face
  bellRear: 0.72,
  boxRear: 0.12,
  tcRear: -0.22,
  cbZ: -0.66, // centre bearing, under the crossmember there
  cbY: 0.485, // on the line from the transfer flange to the pinion flange: both joints at the same angle
  rearPinionY: SPEC.tyre.r - 0.03, // hypoid offset below the ring gear centre
  rearFlangeZ: -SPEC.wheelbase / 2 + 0.3, // the rear pinion's companion flange face
  // the front output drops on the right (passenger side, LHD), where the front axle's differential sits
  fOut: {x: 0.19, y: 0.5, z: 0.165}, // the front output's companion flange face: ahead of the transfer's front face, the shaft forward through the case
  fDiff: {x: 0.2, y: SPEC.tyre.r, z: SPEC.wheelbase / 2}, // front differential centre, on the axle line, offset right (the pan's shallow section is relieved over it)
  fPinionY: SPEC.tyre.r - 0.03,
  fFlangeZ: SPEC.wheelbase / 2 - 0.3, // the front pinion's companion flange face (the pinion points rearward)
  tcCounter: {x: -0.06, y: 0.555},
};
const GB = SPEC.gearbox;
const TC = SPEC.transfer;
// gear pitch radii from tooth counts and the centre distance
const radii = (C, a, b) => [(C * a) / (a + b), (C * b) / (a + b)];
// the gearbox: z of each gear pair along the mainshaft (front = +z)
export const GZ = {input: 0.66, 3: 0.56, s34: 0.61, 2: 0.43, 1: 0.33, s12: 0.38, R: 0.25, 5: 0.17, s5R: 0.21};
// the transfer: z of its members
export const TZ = {input: 0.06, low: -0.04, sHL: 0.01, drive: -0.13, s4: -0.085};

// ------------------------------------------------------------ geometry helpers
function gearGeo(teeth, rPitch, width, holeR = 0, helix = 0, bevel = 0.0012) {
  const m = (2 * rPitch) / teeth; // module
  const rOut = rPitch + 0.95 * m;
  const rRoot = rPitch - 1.15 * m;
  const sh = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * TAU;
    const da = TAU / teeth;
    const pts = [
      [rRoot, a0],
      [rRoot, a0 + da * 0.2],
      [rOut, a0 + da * 0.34],
      [rOut, a0 + da * 0.62],
      [rRoot, a0 + da * 0.76],
    ];
    pts.forEach(([r, a], k) => (i === 0 && k === 0 ? sh.moveTo(r * Math.cos(a), r * Math.sin(a)) : sh.lineTo(r * Math.cos(a), r * Math.sin(a))));
  }
  sh.closePath();
  if (holeR) {
    const h = new THREE.Path();
    h.absarc(0, 0, holeR, 0, TAU, true);
    sh.holes.push(h);
  }
  const g = new THREE.ExtrudeGeometry(sh, {depth: width, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 1, curveSegments: 3});
  g.translate(0, 0, -width / 2);
  if (helix) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = (p.getZ(i) / width) * helix;
      const x = p.getX(i);
      const y = p.getY(i);
      p.setXY(i, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a));
    }
  }
  g.computeVertexNormals();
  return g;
}
const lathe = (prof, seg = 48) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), seg);
// a leaf spring pack: a cambered band in the y-z plane (its eyes `camber` above the centre), `width` across x
function leafGeo(len, camber, thick, width) {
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
// a tube along z between two points, with an optional taper
function tubeBetween(a, b, r, mat, seg = 24, r2 = r) {
  const d = new V3().subVectors(b, a);
  const len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, seg), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function buildTruck() {
  const root = new THREE.Group();
  root.scale.x = -1; // the vehicle frame (x right) into three.js's world (see the header)
  const M = {
    iron: new THREE.MeshStandardMaterial({color: '#3b3e44', roughness: 0.62, metalness: 0.35}),
    alu: new THREE.MeshStandardMaterial({color: '#c6c9ce', roughness: 0.48, metalness: 0.7, envMapIntensity: 0.6}),
    aluDark: new THREE.MeshStandardMaterial({color: '#9a9ea5', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.5}),
    steel: new THREE.MeshStandardMaterial({color: '#d8dbdf', roughness: 0.3, metalness: 1, envMapIntensity: 0.7}),
    steelDark: new THREE.MeshStandardMaterial({color: '#7d8289', roughness: 0.35, metalness: 1, envMapIntensity: 0.6}),
    gear: new THREE.MeshStandardMaterial({color: '#cfd3d8', roughness: 0.34, metalness: 1, envMapIntensity: 0.6}),
    frame: new THREE.MeshStandardMaterial({color: '#2b2d31', roughness: 0.7, metalness: 0.2}),
    rubber: new THREE.MeshStandardMaterial({color: '#1c1d1f', roughness: 0.9, metalness: 0}),
    rim: new THREE.MeshStandardMaterial({color: '#e6e7e9', roughness: 0.45, metalness: 0.6, envMapIntensity: 0.5}),
    clutch: new THREE.MeshStandardMaterial({color: '#8d5a3b', roughness: 0.8, metalness: 0.05}),
    brass: new THREE.MeshStandardMaterial({color: '#b9955a', roughness: 0.35, metalness: 0.9}),
    red: new THREE.MeshBasicMaterial({color: '#d6182b', transparent: true, opacity: 0.92, depthWrite: false}),
    oil: new THREE.MeshPhysicalMaterial({color: '#c98b1e', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false}),
    grease: new THREE.MeshStandardMaterial({color: '#d9c585', roughness: 0.65, metalness: 0, transparent: true, opacity: 0.8, depthWrite: false}),
    hose: new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0}),
    glass: new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2}),
    ghost: null,
  };
  // the housings: solid cast parts that go to glass in the x-ray; one material per look so the fade is one uniform
  const HOUSE = {
    block: new THREE.MeshStandardMaterial({color: '#4a4e55', roughness: 0.6, metalness: 0.35}),
    bell: new THREE.MeshStandardMaterial({color: '#b9bcc2', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55}),
    box: new THREE.MeshStandardMaterial({color: '#c0c3c8', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55}),
    tc: new THREE.MeshStandardMaterial({color: '#b4b7bd', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55}),
    axle: new THREE.MeshStandardMaterial({color: '#33363b', roughness: 0.65, metalness: 0.3}),
    fdiff: new THREE.MeshStandardMaterial({color: '#aeb1b7', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55}),
    tank: new THREE.MeshStandardMaterial({color: '#4a4f57', roughness: 0.65, metalness: 0.35}),
    radiator: new THREE.MeshStandardMaterial({color: '#2b2e33', roughness: 0.85, metalness: 0.2}),
  };
  for (const m of Object.values(HOUSE)) {
    m.userData.solid = {color: m.color.clone(), opacity: 1};
  }
  const add = (parent, geo, mat, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const anchors = {};
  const anchor = (parent, name, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors[name] = o;
    return o;
  };
  const aoSkip = [];
  const S = {}; // subsystem groups
  // every mesh carries the key of the part it belongs to, so a click can name it; finer keys are set first and kept
  const tag = (obj, key) => {
    obj.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = key;
    });
    return obj;
  };

  // ============================================================ frame
  const frame = (S.frame = new THREE.Group());
  root.add(frame);
  {
    const railLen = 4.5;
    for (const sx of [-1, 1]) {
      const r = add(frame, new THREE.BoxGeometry(0.07, 0.15, railLen), M.frame);
      r.position.set(sx * L.railX, L.railY, -0.2);
    }
    // No.1 under the radiator (dropped under the shroud), the gearbox mount member behind the transfer, the centre bearing's, three under the bed; none under the clutch: the solid front axle needs the room
    for (const [z, y] of [[2.0, 0.34], [-0.32, 0.46], [L.cbZ, 0.59], [-1.1, 0.59], [-1.9, 0.59], [-2.42, 0.59]]) {
      const c = add(frame, new THREE.BoxGeometry(2 * L.railX - 0.06, 0.06, 0.07), M.frame);
      c.position.set(0, y, z);
    }
    for (const sx of [-1, 1]) {
      const dp = add(frame, new THREE.BoxGeometry(0.05, 0.2, 0.07), M.frame); // the No.1 member's drop plates off the rails' undersides, the radiator's cushions sit on the member
      dp.position.set(sx * (L.railX - 0.065), 0.415, 2.0);
    }
    anchor(frame, 'frame', L.railX, L.railY + 0.08, -1.0);
  }

  // ============================================================ suspension: leaf packs, hangers, shackles, shocks, bump stops
  // the shorter leaves nest under the main leaf on the same curve (camber ∝ length²); the eyes at the main leaf's ends;
  // two clips hold the pack together either side of the axle
  const leafPack = (grp, x, yMain, z, len, camber, n) => {
    for (let i = 0; i < n; i++) {
      const l = [0.9, 0.65, 0.4][i];
      const m = tag(add(grp, leafGeo(l, camber * (l / len) ** 2, 0.009, 0.06), M.iron), 'leaf');
      m.position.set(x, yMain - 0.009 * (i + 1), z);
    }
    for (const sz of [-1, 1]) {
      const e = tag(add(grp, new THREE.CylinderGeometry(0.021, 0.021, 0.062, 20), M.iron), 'leaf');
      e.rotation.z = Math.PI / 2;
      e.position.set(x, yMain + camber + 0.01, z + (sz * len) / 2);
      const u = 0.35 / len;
      const top = 0.032 * (1 - 1.6 * u * u);
      const c = tag(add(grp, new THREE.BoxGeometry(0.074, top + 0.009 * n + 0.006, 0.012), M.steelDark), 'leaf');
      c.position.set(x, yMain + camber * 4 * u * u + (top - 0.009 * n) / 2, z + sz * 0.35);
    }
  };
  const yRailBottom = L.railY - 0.075;
  // a fixed hanger: two plates off the rail's underside straddling the eye, the pin through them
  const hanger = (x, yEye, z, dx, yBottom) => {
    for (const s of [-1, 1]) add(frame, new THREE.BoxGeometry(0.008, yRailBottom - yBottom, 0.08), M.frame).position.set(x + s * dx, (yRailBottom + yBottom) / 2, z);
    const pin = add(frame, new THREE.CylinderGeometry(0.009, 0.009, 2 * dx + 0.016, 12), M.frame);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(x, yEye, z);
  };
  // a shackle: a bracket on the rail carries the upper pin, two links hang the eye from it
  const shackle = (x, yEye, z, yPin, dxBracket, dxLink) => {
    for (const s of [-1, 1]) {
      const onSide = yPin > yRailBottom - 0.03; // the pin level with the rail: the bracket plates bolt to its sides
      add(frame, new THREE.BoxGeometry(0.008, onSide ? 0.06 : yRailBottom - yPin + 0.03, 0.08), M.frame).position.set(x + s * dxBracket, onSide ? yPin : (yRailBottom + yPin - 0.03) / 2, z);
      add(frame, new THREE.BoxGeometry(0.006, yPin - yEye + 0.06, 0.04), M.frame).position.set(x + s * dxLink, (yPin + yEye) / 2, z);
    }
    for (const yy of [yEye, yPin]) {
      const pin = add(frame, new THREE.CylinderGeometry(0.009, 0.009, 2 * dxBracket + 0.02, 12), M.frame);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(x, yy, z);
    }
  };
  // a telescopic shock between two eyes: the cup and body from the lower eye, the rod up to the upper
  const shock = (grp, lo, hi) => {
    const a = new V3(...lo);
    const b = new V3(...hi);
    const d = new V3().subVectors(b, a);
    const len = d.length();
    const at = (t) => a.clone().addScaledVector(d, t / len);
    const lb = Math.min(0.3, len * 0.55); // the body ends a little past half way, the rod runs on to just short of the upper eye
    for (const m of [tubeBetween(at(0.03), at(0.06), 0.012, M.steelDark, 24, 0.022), tubeBetween(at(0.06), at(lb), 0.022, M.steelDark), tubeBetween(at(lb), at(len - 0.025), 0.008, M.steel)]) {
      grp.add(m);
      tag(m, 'leaf');
    }
    for (const p of [a, b]) {
      const e = tag(add(grp, new THREE.CylinderGeometry(0.016, 0.016, 0.03, 16), M.rubber), 'leaf');
      e.rotation.z = Math.PI / 2;
      e.position.copy(p);
    }
  };
  const bumpStop = (x, z, h = 0.036) => {
    add(frame, new THREE.BoxGeometry(0.07, 0.012, 0.06), M.frame).position.set(x, yRailBottom - 0.006, z);
    add(frame, new THREE.BoxGeometry(0.06, h, 0.05), M.rubber).position.set(x, yRailBottom - 0.012 - h / 2, z);
  };

  // ============================================================ engine (engine.js: every part, pan to fan)
  const engine = (S.engine = new THREE.Group());
  root.add(engine);
  const E = {r: 0.048, rod: 0.155, bore: 0.096, pitch: 0.106, comp: 0.045};
  const deck = L.crankY + E.r + E.rod + E.comp + 0.02; // the block's top face
  const cylZ = [0, 1, 2, 3].map((i) => 1.32 + (1.5 - i) * E.pitch); // cylinders 1..4 front to rear
  const enx = buildEngine({M, HOUSE, add, gearGeo, aoSkip, L, E, cylZ, deck});
  engine.add(enx.root);
  const ENX = {en: enx};
  anchor(engine, 'engine', 0.16, deck + 0.1, 1.3);

  // ============================================================ clutch and housing (clutch.js: every part, flywheel to pedal)
  const clutch = (S.clutch = new THREE.Group());
  root.add(clutch);
  const clx = buildClutch({M, HOUSE, gearGeo, add, zFace: L.blockRear, zRear: L.bellRear});
  clx.root.position.set(0, L.crankY, 0);
  clutch.add(clx.root);
  const CLX = {cl: clx};
  anchor(clutch, 'clutch', 0.0, L.crankY + 0.24, (L.blockRear + L.bellRear) / 2);

  // ============================================================ pedals (pedals.js: firewall, bracket, brake and accelerator pedals, booster, brake lines, LSPV, throttle cable)
  const pedals = (S.pedals = new THREE.Group());
  root.add(pedals);
  // the vacuum hose crosses over the cam cover to the vacuum pump on the alternator's back, right and low
  const pdx = buildPedals({M, HOUSE, add, L, pump: {x: -0.2, y: L.crankY + 0.2, z: 1.42}, vacRoute: [[-0.3, 1.16, 1.2], [-0.12, 1.15, 1.42], [0.12, 1.08, 1.5], [0.24, 0.97, 1.52], [0.31, 0.86, 1.5], [0.34, 0.78, 1.52], enx.vacPort], xClutch: -0.53, yPivot: L.crankY + 0.5, zPivot: L.blockRear - 0.145, zWall: L.blockRear - 0.07});
  pedals.add(pdx.root);
  const PDX = {pd: pdx};
  anchor(pedals, 'pedals', -0.4, L.crankY + 0.5, L.blockRear - 0.1);

  // ============================================================ gearbox (gearbox.js: every part, the shift lever included)
  const gearbox = (S.gearbox = new THREE.Group());
  root.add(gearbox);
  const gbx = buildGearbox({M, HOUSE, GB, GZ, gearGeo, radii, add, zFront: L.bellRear, zRear: L.boxRear, shaftTail: TZ.input - 0.02, noseZ: L.blockRear - 0.002, quillTo: L.blockRear - 0.12});
  gbx.root.position.set(0, L.crankY, 0);
  gearbox.add(gbx.root);
  const GBX = {input: gbx.input, main: gbx.main, counter: gbx.counter, gb: gbx};
  anchor(gearbox, 'gearbox', 0.13, L.crankY + 0.12, 0.5);
  anchor(gearbox, 'input', 0.0, L.crankY + 0.02, 0.69);
  anchor(gearbox, 'counter', 0.0, L.crankY - GB.C - 0.04, 0.46);
  anchor(gearbox, 'main', 0.0, L.crankY + 0.02, 0.3);
  anchor(gearbox, 'synchro', 0.05, L.crankY + 0.05, GZ.s12);

  // ============================================================ transfer case (transfer.js: every part, the lever included)
  const transfer = (S.transfer = new THREE.Group());
  root.add(transfer);
  const tcx = buildTransfer({M, HOUSE, TC, gearGeo, radii, add, zIn: TZ.input, zFront: L.boxRear, zRear: L.tcRear, counter: {x: L.tcCounter.x, y: L.tcCounter.y - L.crankY}, fOut: {x: L.fOut.x, y: L.fOut.y - L.crankY, z: L.fOut.z}});
  tcx.root.position.set(0, L.crankY, 0);
  transfer.add(tcx.root);
  tag(GBX.main, 'main');
  const TCX = {tc: tcx, out: tcx.out};
  anchor(transfer, 'transfer', -0.21, L.crankY + 0.1, -0.05);

  // ============================================================ propeller shafts (propshaft.js: every part, flange to flange)
  // the rear shaft from the transfer's rear flange face over the centre bearing to the rear pinion flange face; the
  // front shaft from the front output flange face to the front pinion flange face
  const rearProp = (S.rearProp = new THREE.Group());
  const frontProp = (S.frontProp = new THREE.Group());
  root.add(rearProp, frontProp);
  const psx = buildPropshafts({
    M,
    gearGeo,
    add,
    rear: {a: [0, L.crankY, L.tcRear - 0.053], cb: [0, L.cbY, L.cbZ], b: [0, L.rearPinionY, L.rearFlangeZ], crossY: 0.56},
    front: {a: [L.fOut.x, L.fOut.y, L.fOut.z], b: [L.fDiff.x, L.fPinionY, L.fFlangeZ]},
  });
  rearProp.add(psx.rear);
  frontProp.add(psx.front);
  const PSX = {ps: psx};
  anchor(rearProp, 'rearProp', 0.05, L.crankY - 0.12, -0.5);
  anchor(frontProp, 'frontProp', L.fOut.x + 0.05, 0.42, 0.5);

  // ============================================================ rear axle (axle.js: the third member part by part, the banjo); the leaf springs
  const rearAxle = (S.rearAxle = new THREE.Group());
  root.add(rearAxle);
  const rax = buildAxle({front: false, M, HOUSE, SPEC, gearGeo, add, pinionDrop: L.TR - L.rearPinionY, tubes: {left: -0.42, right: 0.42}});
  rax.root.position.set(0, L.TR, L.ZR);
  rearAxle.add(rax.root);
  const RAX = {ax: rax};
  {
    const z = L.ZR;
    // leaf springs under the tubes (spring under axle): the main leaf with its eyes, three shorter leaves nested under
    // it, the U-bolt plate below with the shock's lower mount on its outer end; the front eye in a fixed hanger, the
    // rear on a shackle; the shocks behind the axle up to brackets on the rails' outer faces (the photos: both behind,
    // the stagger unconfirmed); the bump stops under the rails over the tubes
    const leaf = leafGeo(1.25, 0.07, 0.032, 0.06);
    for (const s of [-1, 1]) {
      const x = s * L.railX;
      const lf = tag(add(rearAxle, leaf, M.iron), 'leaf');
      lf.position.set(x, 0.275, z);
      leafPack(rearAxle, x, 0.275, z, 1.25, 0.07, 3);
      const pad = tag(add(rearAxle, new THREE.BoxGeometry(0.16, 0.014, 0.14), M.iron), 'leaf');
      pad.position.set(x + s * 0.03, 0.241, z);
      for (const dz of [-0.045, 0.045]) {
        for (const dx of [-0.035, 0.035]) {
          const ub = tag(add(rearAxle, new THREE.BoxGeometry(0.012, 0.19, 0.012), M.steelDark), 'leaf');
          ub.position.set(x + dx, 0.33, z + dz);
          tag(add(rearAxle, new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6), M.steelDark), 'leaf').position.set(x + dx, 0.23, z + dz);
        }
      }
      hanger(x, 0.355, z + 0.625, 0.038, 0.325);
      shackle(x, 0.355, z - 0.625, 0.455, 0.044, 0.036);
      shock(rearAxle, [s * 0.5, 0.26, z - 0.06], [s * 0.49, 0.6, z - 0.3]);
      add(frame, new THREE.BoxGeometry(0.012, 0.05, 0.05), M.frame).position.set(s * (L.railX + 0.041), 0.6, z - 0.3); // the upper mount: a plate on the rail's side
      const rsp = add(frame, new THREE.CylinderGeometry(0.008, 0.008, 0.056, 12), M.frame); // its pin through the shock's eye
      rsp.rotation.z = Math.PI / 2;
      rsp.position.set(s * (L.railX + 0.071), 0.6, z - 0.3);
      bumpStop(x, z);
    }
    anchor(rearAxle, 'rearDiff', 0.17, L.TR + 0.1, z + 0.08);
    anchor(rearAxle, 'leaf', 0.5, 0.26, z + 0.4);
  }

  // ============================================================ front axle (axle.js: the same third member turned round in the offset housing,
  // the inner shafts to the swivel balls); the tie rod and the leaf springs. Balls, Birfields, knuckles and hubs are the wheel ends'
  const frontAxle = (S.frontAxle = new THREE.Group());
  root.add(frontAxle);
  const KX = L.XF - 0.13; // the swivel ball centres
  const fax = buildAxle({
    front: true,
    M,
    HOUSE,
    SPEC,
    gearGeo,
    add,
    pinionDrop: L.TR - L.fPinionY,
    tubes: {left: -(KX - 0.08) - L.fDiff.x, right: KX - 0.08 - L.fDiff.x},
    swivel: {left: -(KX - 0.17) - L.fDiff.x, right: KX - 0.17 - L.fDiff.x},
  });
  fax.root.position.set(L.fDiff.x, L.fDiff.y, L.fDiff.z);
  frontAxle.add(fax.root);
  const FAX = {ax: fax};
  {
    const {y, z} = L.fDiff;
    // the tie rod is the steering module's (s:tieRod), on the knuckle arms behind the axle
    // leaf springs over the tubes (spring over axle): the main leaf on a perch welded to the tube, two shorter leaves
    // under it, the U-bolt plate on top carrying the shock's lower mount; the front eye in a fixed hanger, the rear on
    // a shackle whose bracket straddles the rail; the shocks behind the axle up to brackets standing on the rails
    const leafF = leafGeo(1.2, 0.025, 0.032, 0.06); // a flat-ish loaded spring: its eyes 25 mm above the centre
    for (const sx of [-1, 1]) {
      const x = sx * L.railX;
      const lf = tag(add(frontAxle, leafF, M.iron), 'leaf');
      lf.position.set(x, y + 0.08, z); // the pack 22 mm above the tube's top on the perch, so the tie rod (hung under the knuckle arms) passes under it
      leafPack(frontAxle, x, y + 0.08, z, 1.2, 0.025, 2);
      tag(add(frontAxle, new THREE.BoxGeometry(0.08, 0.024, 0.14), M.iron), 'leaf').position.set(x, y + 0.05, z); // the perch, welded on the tube's top
      const pad = tag(add(frontAxle, new THREE.BoxGeometry(0.16, 0.02, 0.14), M.iron), 'leaf');
      pad.position.set(x + sx * 0.03, y + 0.122, z);
      for (const dz of [-0.045, 0.045]) {
        for (const dx of [-0.035, 0.035]) {
          const ub = tag(add(frontAxle, new THREE.BoxGeometry(0.012, 0.19, 0.012), M.steelDark), 'leaf');
          ub.position.set(x + dx, y + 0.05, z + dz);
          tag(add(frontAxle, new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6), M.steelDark), 'leaf').position.set(x + dx, y + 0.136, z + dz);
        }
      }
      hanger(x, y + 0.115, z + 0.6, 0.036, 0.435);
      shackle(x, y + 0.115, z - 0.6, 0.585, 0.052, 0.045);
      shock(frontAxle, [sx * 0.5, y + 0.13, z - 0.09], [sx * 0.49, 0.7, z - 0.28]); // the lower eye behind the plate's end, under the knuckle arm's end; the upper eye 8 mm off the mount plate on its pin
      tag(add(frontAxle, new THREE.BoxGeometry(0.03, 0.006, 0.03), M.iron), 'leaf').position.set(sx * 0.5, y + 0.11, z - 0.075); // the eye's seat off the plate's rear edge
      add(frame, new THREE.BoxGeometry(0.012, 0.08, 0.05), M.frame).position.set(sx * (L.railX + 0.041), 0.68, z - 0.28); // the upper mount: a plate on the rail's side, under the steering shaft
      const fsp = add(frame, new THREE.CylinderGeometry(0.008, 0.008, 0.056, 12), M.frame); // its pin through the shock's eye
      fsp.rotation.z = Math.PI / 2;
      fsp.position.set(sx * (L.railX + 0.071), 0.7, z - 0.28);
      bumpStop(x, z + 0.12, 0.016); // a short block: the main leaf's top runs 20 mm under the rail here
    }
    anchor(frontAxle, 'frontDiff', L.fDiff.x + 0.14, y + 0.12, z - 0.04);
    anchor(frontAxle, 'cv', KX - 0.02, y - 0.09, z);
    anchor(frontAxle, 'knuckle', -KX, y + 0.1, z + 0.02);
  }

  // ============================================================ steering (steering.js: wheel to tie rod, pump to gear, speedometer cable)
  const steering = (S.steering = new THREE.Group());
  root.add(steering);
  const stx = buildSteering({M, HOUSE, add, L, speedo: {x: 0, y: L.crankY + 0.115, z: -0.18}, pulley: {x: 0, y: L.crankY, z: L.blockFront + 0.115, r: 0.08}}); // the crank pulley's rear groove
  steering.add(stx.root);
  const STX = {st: stx};
  anchor(steering, 'steering', -0.45, 1.0, 0.6);

  // ============================================================ parking brake (handbrake.js: lever, cables, equalizer to the drums)
  const handbrake = (S.handbrake = new THREE.Group());
  root.add(handbrake);
  const hbx = buildHandbrake({M, HOUSE, add, L});
  handbrake.add(hbx.root);
  const HBX = {hb: hbx};
  anchor(handbrake, 'handbrake', -0.31, 0.8, -0.1);

  // ============================================================ fuel and cooling (fluids.js: tank, lines, filter; radiator, hoses, reserve tank)
  const fluids = (S.fluids = new THREE.Group());
  root.add(fluids);
  const flx = buildFluids({M, HOUSE, add, L, aoSkip, pump: {inlet: [-0.27, 0.83, 1.3], ret: [-0.27, 0.85, 1.33]}, headFront: [-0.185, deck + 0.082, L.blockFront - 0.01], pumpInlet: [-0.245, 0.62, L.blockFront + 0.026], fanY: enx.fan.y});
  fluids.add(flx.root);
  const FLX = {fl: flx};
  anchor(fluids, 'fluids', 0.26, 0.45, -0.88);

  // ============================================================ air intake and exhaust (exhaust.js: inlet, cleaner, hose; front, centre and tail pipes, muffler)
  const exhaust = (S.exhaust = new THREE.Group());
  root.add(exhaust);
  const exx = buildExhaust({M, HOUSE, add, aoSkip, L, flange: enx.exhaustFlange, manifold: enx.manifoldTrace, elbow: enx.intakeElbow, elbowIn: enx.intakeMouth});
  exhaust.add(exx.root);
  const EXX = {ex: exx};
  anchor(exhaust, 'exhaust', -0.18, 0.5, -0.87);

  // ============================================================ dash and ignition (dash.js: key, switch, starter circuit, glow timer, meter, senders' and switches' wires)
  const dash = (S.dash = new THREE.Group());
  root.add(dash);
  const dsx = buildDash({M, add, aoSkip, L, deck});
  dash.add(dsx.root);
  const DSX = {ds: dsx};
  anchor(dash, 'dash', -0.45, 1.17, 0.6);

  // ============================================================ wiper and washer (wiper.js: the stalk, the switch, fuse and wires, the motor, linkage, arms and blades, the washer)
  const wiper = (S.wiper = new THREE.Group());
  root.add(wiper);
  const wpx = buildWiper({M, add, aoSkip, L});
  wiper.add(wpx.root);
  const WPX = {wp: wpx};
  anchor(wiper, 'wiper', -0.1, 1.3, 0.75);

  // ============================================================ lighting and signals (lights.js: the left stalk, the switches, fuses, flasher and relays, the harnesses to the lamps, the grounds)
  const lights = (S.lights = new THREE.Group());
  root.add(lights);
  const ltx = buildLights({M, add, aoSkip, L});
  lights.add(ltx.root);
  const LTX = {lt: ltx};
  anchor(lights, 'lights', 0, 0.9, 0);

  // ============================================================ fuse and relay blocks (fusebox.js: relay block No.2's fuses, links and relays on the right apron, junction block No.1 at the left kick panel, relay block No.3 at the dash's right end)
  const fusebox = (S.fusebox = new THREE.Group());
  root.add(fusebox);
  const fbx = buildFuseBox({M, add, aoSkip, L});
  fusebox.add(fbx.root);
  const FBX = {fb: fbx};
  anchor(fusebox, 'fusebox', 0.6, 0.98, 1.46);

  // ============================================================ heater and ventilation (heater.js: the control and its cables, the blower, the heater unit, the ducts and registers, the heater circuit)
  const heater = (S.heater = new THREE.Group());
  root.add(heater);
  const hvx = buildHeater({M, add, aoSkip, L});
  heater.add(hvx.root);
  const HVX = {hv: hvx};
  anchor(heater, 'heater', 0.3, 1.0, 0.75);

  // ============================================================ wheel ends: wheel, hub, bearings, brake, lock, axle end
  const wheels = (S.wheels = new THREE.Group());
  root.add(wheels);
  const WH = [];
  for (const [name, sx, z, front] of [['FL', -1, L.ZF, true], ['FR', 1, L.ZF, true], ['RL', -1, L.ZR, false], ['RR', 1, L.ZR, false]]) {
    const we = buildWheelEnd({front, M, HOUSE, dragArm: name === 'FL'}); // the left knuckle arm carries the drag link's boss
    we.root.position.set(sx * (front ? L.XF : L.XR), L.TR, z);
    we.root.scale.x = sx; // the left side is the mirror of the right
    wheels.add(we.root);
    S[`w:${name}`] = we.root;
    for (const p of we.parts) tag(p.g, `w:${name}:${p.key}`);
    WH.push({name, g: we.root, we, front, sx});
  }
  tag(S.engine, 'engine');
  tag(S.gearbox, 'gearbox');
  tag(S.transfer, 'transfer');
  tag(S.frame, 'frame');
  anchor(wheels, 'tyre', L.XR + 0.1, L.TR + 0.2, L.ZR);
  anchor(wheels, 'hub', -L.XF - 0.12, L.TR, L.ZF + 0.02);

  // ============================================================ the ghost body: cab, bonnet, bed, as a fresnel shell
  const GHOST_VERT = /* glsl */ `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
  const GHOST_FRAG = /* glsl */ `uniform vec3 uCol; uniform float uA; varying vec3 vN; varying vec3 vV;
    void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.0); gl_FragColor = vec4(uCol, uA * (0.018 + 0.5 * f)); }`;
  const ghostMat = new THREE.ShaderMaterial({vertexShader: GHOST_VERT, fragmentShader: GHOST_FRAG, uniforms: {uCol: {value: new THREE.Color('#3a4350')}, uA: {value: 0}}, transparent: true, depthWrite: false, side: THREE.DoubleSide});
  const body = (S.body = new THREE.Group());
  root.add(body);
  {
    // side-profile shapes in (z, y), extruded across the width; the fresnel shell reads at the silhouette only
    // each shell gets its silhouette drawn as lines too, so the body reads at any angle
    const edgeMat = new THREE.LineBasicMaterial({color: '#5d6675', transparent: true, opacity: 0});
    const gm = (geo, f) => {
      const m = new THREE.Mesh(geo, ghostMat);
      m.renderOrder = 6;
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), edgeMat);
      e.renderOrder = 7;
      if (f) {
        f(m);
        f(e);
      }
      body.add(m, e);
      aoSkip.push(m, e);
      return m;
    };
    body.userData.edgeMat = edgeMat;
    const profile = (pts, w) => {
      const sh = new THREE.Shape();
      pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, {depth: w, bevelEnabled: false});
      g.rotateY(-Math.PI / 2); // shape x (z) → world z, shape y → y, depth → -x
      g.translate(w / 2, 0, 0);
      return g;
    };
    // bonnet and grille (rising to the cowl at the dash deck's height, dash.js), the cab with its glasshouse (four doors),
    // the bed and tailgate: 4.69 m over all; the windshield runs from the cowl (z 0.95, y 1.17) to the roof (z 0.5, y 1.6)
    gm(profile([[2.12, 0.58], [2.12, 0.98], [1.3, 1.07], [0.95, 1.17], [0.95, 0.58]], 1.66));
    gm(profile([[0.95, 0.58], [0.95, 1.17], [0.5, 1.6], [0.25, 1.79], [-0.78, 1.79], [-0.9, 1.1], [-0.9, 0.58]], 1.66));
    gm(profile([[-0.9, 0.58], [-0.9, 1.3], [-2.5, 1.3], [-2.5, 0.58]], 1.68));
    // bumpers
    gm(new THREE.BoxGeometry(1.7, 0.14, 0.08), (m) => m.position.set(0, 0.52, 2.2));
    gm(new THREE.BoxGeometry(1.7, 0.12, 0.08), (m) => m.position.set(0, 0.5, -2.56));
  }

  // ------------------------------------------------------------ ghost twins for the isolate fade, housing glass
  const ALL_M = [...Object.values(M).filter((m) => m && m !== M.red && m !== M.glass), ...Object.values(HOUSE)];
  const GHOST = new Map(
    ALL_M.map((m) => {
      const g = m.clone();
      g.transparent = true;
      g.depthWrite = false;
      return [m, g];
    }),
  );
  root.traverse((m) => m.isMesh && (m.userData.mat0 = m.material));
  const ghosted = new Set();
  const SUBS = ['engine', 'clutch', 'pedals', 'steering', 'handbrake', 'fluids', 'exhaust', 'dash', 'wiper', 'lights', 'heater', 'gearbox', 'transfer', 'rearProp', 'rearAxle', 'frontProp', 'frontAxle', 'w:FL', 'w:FR', 'w:RL', 'w:RR'];
  // the power-flow glow: an emissive tint on every turning member of the active path (set per frame)
  const flowMats = [M.gear, M.steel, M.steelDark, M.brass];
  const base = new Map(flowMats.map((m) => [m, m.emissive.clone()]));

  // what a click may land on: every tagged mesh except the glass liners; grouped by key for the label points
  const pickables = [];
  const byPart = {};
  root.traverse((m) => {
    if (!m.isMesh || !m.userData.part || m.material === M.glass) return;
    if (!m.userData.noPick) pickables.push(m); // oil and grease bodies are named from the lists, never hit by a click through them
    (byPart[m.userData.part] ||= []).push(m);
  });
  // the lit part: a red-emissive twin of every material
  const HLT = new Map(
    ALL_M.map((m) => {
      const h = m.clone();
      h.emissive = new THREE.Color('#d6182b');
      h.emissiveIntensity = 0.5;
      return [m, h];
    }),
  );
  const litParts = new Set();
  const box = new THREE.Box3();
  const bx = new THREE.Box3();

  const tmp = new V3();
  /**
   * st: {angles: {crank, input, counter, main, free: {1,2,3,5,R}, tCounter, out, tLow, front, fIdler, frontProp, rearProp, wheel, wheelF},
   *      gear, range, hubs, clutch (0..1 engaged), glass (0..1 housings to glass), body (0..1 ghost), frame (0..1),
   *      solo (subsystem name or null), fade (0..1 how far the rest has gone), flow (0..1), explode (0..1), hubLock (0..1),
   *      enExplode, gbExplode, tcExplode, clExplode, pdExplode, stExplode, hbExplode, flExplode, exExplode, psExplode, raExplode, faExplode (0..1 each
   *      module's own set-apart), park (0..1 the parking brake lever pulled; the rear drums brake with it), flow (0..1 the fuel,
   *      coolant, oil, air and exhaust traces shown), time (s, slides the traces)}
   */
  // the steering linkage's last solve: the knuckle angles (dL, dR, + right), the pitman arm's swing, the steering
  // wheel's angle and the turn geometry — read by the console's readouts
  const LINK = {dL: 0, dR: 0, alpha: 0, wheel: 0, turn: turnOf(0)};
  const update = (st) => {
    for (const m of ghosted) m.material = m.userData.mat0;
    ghosted.clear();
    for (const m of litParts) m.material = m.userData.mat0;
    litParts.clear();
    // the members that turn about z get their angles negated: the mirror in x reverses a z-rotation's sense
    const A0 = st.angles;
    const A = {...A0, free: {...(A0.free || {})}};
    for (const k of Z_MEMBERS) if (A[k] != null) A[k] = -A[k];
    for (const g in A.free) A.free[g] = -A.free[g];
    const ex = st.explode ?? 0;
    const lay = (a) => smoother((ex - a) / 0.5);
    // explode: each subsystem leaves along its own axis, the farthest first
    S.engine.position.set(0, 0, 0.55 * lay(0.1));
    S.clutch.position.set(0, 0, 0.3 * lay(0.2));
    S.pedals.position.set(0, 0, 0.3 * lay(0.2)); // the pedal box keeps the clutch pedal on its shaft
    S.gearbox.position.set(0, 0, 0);
    S.transfer.position.set(0, 0, -0.32 * lay(0.2));
    S.rearProp.position.set(0, -0.22 * lay(0.25), -0.5 * lay(0.1));
    S.rearAxle.position.set(0, -0.0, -0.75 * lay(0));
    S.frontProp.position.set(0.35 * lay(0.3), -0.25 * lay(0.3), 0);
    S.frontAxle.position.set(0, 0, 0.75 * lay(0));
    S.frame.position.set(0, 0.55 * lay(0), 0);
    S.body.position.set(0, 0.9 * lay(0), 0);
    S.steering.position.set(0, 0.45 * lay(0.15), 0.2 * lay(0.15)); // the steering rises with the body, a little forward
    S.dash.position.set(0, 0.45 * lay(0.15), 0.2 * lay(0.15)); // the dash with it
    S.wiper.position.set(0, 0.45 * lay(0.15), 0.2 * lay(0.15)); // and the wiper on the cowl and column
    S.heater.position.set(0, 0.45 * lay(0.15), 0.2 * lay(0.15)); // and the heater under the dash
    S.lights.position.set(0, 0.6 * lay(0.1), 0); // the lamps and harnesses rise between the body and the dash
    S.handbrake.position.set(0, -0.3 * lay(0.2), 0); // the parking brake drops below the frame
    S.fluids.position.set(0.3 * lay(0.15), 0.3 * lay(0.15), 0); // the tank and radiator leave up and to the right
    S.exhaust.position.set(0, -0.4 * lay(0.12), 0); // the air cleaner and the exhaust drop below the frame
    for (const w of WH) w.g.position.set(w.sx * ((w.front ? L.XF : L.XR) + 0.45 * lay(0.05)), L.TR, w.front ? L.ZF + 0.75 * lay(0) : L.ZR - 0.75 * lay(0));
    // the wheel ends' housings follow the glass too; the lock state is the front hubs'
    const lock = st.hubLock ?? (st.hubs === 'LOCK' ? 1 : 0);

    // ---- the flow traces (AKIŞ): on with st.flow, sliding with st.time at a pace that follows the rpm
    const rpm = st.driver && st.driver.rpm != null ? st.driver.rpm : SPEC.engine.idle;
    // eflow: the same overlay for the electric traces, which the page gates to the electrical views (st.eflow 0..1)
    const FL = {flow: st.flow ?? 0, eflow: (st.flow ?? 0) * (st.eflow ?? 1), time: st.time ?? 0, k: 0.45 + (0.55 * rpm) / 3000};

    // ---- engine: crank, rods and pistons, cam and valves, pulleys and fan from the crank angle; its own set-apart
    ENX.en.update({angles: A, explode: st.enExplode ?? 0, sub: {alternator: st.alExplode ?? 0, starter: st.srExplode ?? 0}, driver: st.driver, ...FL});

    // ---- clutch: flywheel and cover with the crank, the disc with the input shaft; the release train from the pedal
    CLX.cl.update({angles: A, clutch: st.clutch, explode: st.clExplode ?? 0});

    // ---- pedals: the brake pedal and booster rod with the brake, the accelerator, link, cable and pump lever with the throttle
    const throttle = Math.min(1, Math.max(0, (rpm - SPEC.engine.idle) / (SPEC.engine.max - SPEC.engine.idle)));
    PDX.pd.update({brake: st.brake ?? 0, throttle, explode: st.pdExplode ?? 0});

    // ---- steering, parking brake (the lever with st.park), fuel and cooling: static linkages, each with its own set-apart
    // ---- steering: the input turns the wheel, the column and the gear; the linkage solves the pitman arm, the drag
    // link, the left knuckle, the tie rod and the right knuckle, and the wheel ends swivel to what it gives
    {
      const turn = turnOf(st.steer ?? 0);
      const lk = STX.st.update({explode: st.stExplode ?? 0, steer: turn});
      Object.assign(LINK, lk, {turn});
    }
    HBX.hb.update({park: st.park ?? 0, explode: st.hbExplode ?? 0});
    FLX.fl.update({explode: st.flExplode ?? 0, ...FL});
    EXX.ex.update({explode: st.exExplode ?? 0, ...FL});
    // ---- lights: the stalk, the lamps and the flasher from the driver's switches, the stop lamps from the pedal, the back-up lamps from the gear; the live wires' traces
    LTX.lt.update({driver: st.driver, gear: st.gear, brake: st.brake ?? 0, explode: st.ltExplode ?? 0, ...FL});
    const LS = ltx.state();
    // ---- fuse blocks: the lid and the kick panel cover lift in the SİGORTA and BLOK views; a dot stands over every fuse that carries voltage from the key and the lamp relays
    FBX.fb.update({explode: Math.max(st.fbExplode ?? 0, st.jbExplode ?? 0), lid: st.lid ?? 0, driver: st.driver, lights: LS, ...FL});
    // ---- dash: the key, lamps and needles from the driver's ignition state (the turn and beam lamps from the lights); the live wires' traces
    DSX.ds.update({driver: st.driver, gear: st.gear, range: st.range, park: st.park ?? 0, brake: st.brake ?? 0, explode: st.dsExplode ?? 0, lights: LS, ...FL});
    // ---- wiper: the stalk, the motor and linkage, the arms, the pump and spray from the driver's lever; the live wires' traces
    WPX.wp.update({driver: st.driver, explode: st.wpExplode ?? 0, ...FL});
    // ---- heater: the control, doors, wheel and air from the driver's fan, temperature, mode and inlet; the illumination from the lights; the live wires' traces
    HVX.hv.update({driver: st.driver, explode: st.hvExplode ?? 0, lights: LS, ...FL});

    // ---- gearbox: shafts and gears from the cascade; sleeves, forks, shafts and the lever from the gear and the shift
    GBX.gb.update({angles: A, gear: st.gear, shift: st.driver ? st.driver.shift : null, explode: st.gbExplode ?? 0});

    // ---- transfer: shafts and gears from the cascade; the lever, crank, fork shafts and sleeves from the range
    TCX.tc.update({angles: A, range: st.range, explode: st.tcExplode ?? 0});

    // ---- propshafts: the rear sections turn with the rear shaft, the front with the front shaft
    PSX.ps.update({angles: A, explode: st.psExplode ?? 0});

    // ---- rear axle: the pinion with the shaft, ring, case and side gears with the wheels
    RAX.ax.update({angles: {pinion: A.rearProp, axle: A.wheel, dL: A.dRL ?? 0, dR: A.dRR ?? 0}, explode: st.raExplode ?? 0, sub: st.rdExplode ?? 0});

    // ---- front axle: the pinion with the front shaft; ring, case and inner shafts with the hubs only while the
    // hubs are locked (axleF, integrated from the cascade)
    FAX.ax.update({angles: {pinion: A.frontProp, axle: A.axleF ?? 0, dL: A.dFLa ?? 0, dR: A.dFRa ?? 0}, explode: st.faExplode ?? 0, sub: st.fdExplode ?? 0});

    // ---- wheel ends: spin with the wheels (the axle parts with the front axle shafts), the picked one explodes,
    // brakes, locks and lights the part asked for
    const sel = st.wheelSel ?? null;
    for (const w of WH) {
      const hl = (st.wheelParts && st.wheelParts[w.name]) || [];
      w.we.update({
        spin: (w.front ? A.wheelF : A.wheel) + (A[`d${w.name}`] ?? 0), // its own turn through the curve
        axleSpin: (A.axleF ?? 0) + (w.front ? A[`d${w.name}a`] ?? 0 : 0),
        steer: w.front ? w.sx * (w.name === 'FL' ? LINK.dL : LINK.dR) : 0, // in the wheel end's own frame (the left is mirrored)
        explode: w.name === sel ? st.wheelExplode ?? 0 : 0,
        brake: Math.max(st.brake ?? 0, w.front ? 0 : st.park ?? 0), // the parking brake spreads the rear shoes
        lock,
        glass: st.glass ?? 0,
        highlight: hl.length ? hl : w.name === sel && st.wheelPart ? [st.wheelPart] : [],
      });
    }

    // ---- looks: housings to glass, the body ghost, flow glow, isolate
    const glass = st.glass ?? 0;
    for (const m of Object.values(HOUSE)) {
      m.transparent = glass > 0.01;
      m.opacity = 1 - glass * 0.86;
      m.depthWrite = glass < 0.5;
      m.needsUpdate = m.userData.wasGlass !== m.transparent;
      m.userData.wasGlass = m.transparent;
    }
    ghostMat.uniforms.uA.value = (st.body ?? 0) * 0.7;
    S.body.userData.edgeMat.opacity = (st.body ?? 0) * 0.55;
    for (const o of S.body.children) o.userData.on = (st.body ?? 0) > 0.01;
    S.body.visible = (st.body ?? 0) > 0.01;
    const fo = st.frame ?? 1;
    S.frame.visible = fo > 0.01;
    for (const m of flowMats) m.emissive.copy(base.get(m));

    const solo = st.solo ?? null;
    const aRest = solo ? 1 - Math.min(1, Math.max(0, st.fade ?? 1)) : 1;
    for (const k of SUBS) S[k].visible = true;
    if (solo) {
      const keep = new Set(Array.isArray(solo) ? solo : [solo]);
      for (const k of SUBS) {
        if (keep.has(k)) continue;
        if (aRest <= 0.001) {
          S[k].visible = false;
          continue;
        }
        for (const [m, gm] of GHOST) gm.opacity = (m.transparent ? m.opacity : 1) * aRest;
        S[k].traverse((m) => {
          if (m.isMesh && GHOST.has(m.userData.mat0)) {
            m.material = GHOST.get(m.userData.mat0);
            ghosted.add(m);
          }
        });
      }
      S.frame.visible = S.frame.visible && aRest > 0.001;
      if (S.frame.visible) {
        // while the rest fades, the rails fade with it (and never above a close view's ghost level)
        const gf = GHOST.get(M.frame);
        gf.opacity = Math.min(fo, aRest);
        S.frame.traverse((m) => {
          if (m.isMesh && m.userData.mat0 === M.frame) {
            m.material = gf;
            ghosted.add(m);
          }
        });
      }
    } else if (fo < 0.98 && S.frame.visible) {
      // a close view: the rails step back to a ghost so they do not cross the mechanism
      const gf = GHOST.get(M.frame);
      gf.opacity = fo;
      S.frame.traverse((m) => {
        if (m.isMesh && m.userData.mat0 === M.frame) {
          m.material = gf;
          ghosted.add(m);
        }
      });
    }
    // a set of full keys to keep solid (the TESİSAT view: every electrical part): the rest of the truck steps back to a faint ghost
    const only = st.only ?? null;
    const onlyK = only ? Math.min(1, Math.max(0, st.onlyK ?? 1)) : 0;
    if (only && onlyK > 0.01) {
      for (const [m, gm] of GHOST) gm.opacity = (m.transparent ? m.opacity : 1) * (1 - 0.88 * onlyK);
      root.traverse((m) => {
        if (!m.isMesh || !GHOST.has(m.userData.mat0)) return;
        const pk = m.userData.part;
        if (pk ? only.has(pk) : m.userData.mat0 !== M.frame) return;
        m.material = GHOST.get(m.userData.mat0);
        ghosted.add(m);
      });
    }
    // the clicked drivetrain parts glow red (wheel-end parts light inside their own wheel end)
    const pks = st.parts ?? (st.part ? [st.part] : []);
    for (const pk of pks) {
      if (!byPart[pk]) continue;
      for (const m of byPart[pk]) {
        const h = HLT.get(m.userData.mat0);
        if (h) {
          m.material = h;
          litParts.add(m);
        }
      }
    }
  };
  /** every part key found under the named subsystem groups, in first-seen order */
  const keysOf = (names) => {
    const out = [];
    for (const n of names) {
      const g = S[n];
      if (!g) continue;
      g.traverse((m) => {
        if (m.isMesh && m.userData.part && !out.includes(m.userData.part) && m.material !== M.glass) out.push(m.userData.part);
      });
    }
    return out;
  };
  /** the meshes of a part, by its full key */
  const meshesOf = (key) => {
    if (!key) return [];
    if (key.startsWith('w:')) {
      const [, wn, k] = key.split(':');
      const w = WH.find((x) => x.name === wn);
      const p = w && w.we.byKey[k];
      if (!p) return [];
      const out = [];
      p.g.traverse((m) => m.isMesh && out.push(m));
      return out;
    }
    return byPart[key] || [];
  };
  /** world centre of a part's meshes (a wheel-end key goes to its wheel end) */
  const partAt = (key) => {
    if (!key) return null;
    if (key.startsWith('w:')) return at(key);
    const list = byPart[key];
    if (!list) return at(key);
    box.makeEmpty();
    for (const m of list) {
      if (!m.visible) continue;
      bx.setFromObject(m);
      if (!bx.isEmpty()) box.union(bx);
    }
    if (box.isEmpty()) return null;
    box.getCenter(tmp);
    return [tmp.x, tmp.y, tmp.z];
  };

  /** world position of a named anchor */
  const at = (name) => {
    if (name.startsWith('w:')) {
      const [, wn, key] = name.split(':');
      const w = WH.find((x) => x.name === wn);
      return w ? w.we.at(key) : null;
    }
    const o = anchors[name];
    if (!o) return byPart[name] ? partAt(name) : null;
    o.getWorldPosition(tmp);
    return [tmp.x, tmp.y, tmp.z];
  };
  return {root, update, link: LINK, at, partAt, meshesOf, keysOf, pickables, anchors, S, M, HOUSE, aoSkip, WH, ENX, GBX, TCX, CLX, PDX, STX, HBX, FLX, EXX, DSX, WPX, LTX, FBX, HVX, PSX, RAX, FAX, E, cylZ, deck, wiperState: wpx.state, heaterState: hvx.state, lightsState: ltx.state, fuseState: fbx.state, hits: WH.map((w) => ({name: w.name, meshes: w.we.hit}))};
}
