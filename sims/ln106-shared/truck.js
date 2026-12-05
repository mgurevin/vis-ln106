// The LN106's drivetrain, built from code in metres in the look of a clean study model: the 3L four-cylinder with its
// crank, rods and pistons in glass liners, the flywheel and clutch in a bellhousing, the G52 gearbox with every gear
// pair on its countershaft and mainshaft and three synchroniser sleeves, the RF1A transfer case with its high/low
// sleeve, low gear train and the 4WD sleeve feeding a gear train to the front output, a two-piece rear propshaft
// with a centre bearing and universal joints, the banjo rear axle with ring, pinion, differential case, spider gears
// and axle shafts, the front propshaft, the offset front differential with CV driveshafts and locking hubs, four
// 205R16 wheels, the ladder frame, torsion bars and leaf springs, and a ghost body. update(st) poses everything from
// the frame's angles and modes. Vehicle frame: x right (passenger side, LHD), y up, z forward; ground at y = 0.
import * as THREE from 'three';
import {SPEC} from './kin.js';
import {buildWheelEnd} from './wheelend.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};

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
  cbZ: -0.74, // centre bearing
  cbY: 0.52,
  rearPinionY: 0.371 - 0.03, // hypoid offset below the ring gear centre
  rearFlangeZ: -1.33,
  // the front output drops on the right (passenger side, LHD), where the front axle's differential sits
  fOut: {x: 0.17, y: 0.5, z: -0.26}, // front output flange
  fDiff: {x: 0.2, y: SPEC.tyre.r, z: SPEC.wheelbase / 2}, // front differential centre, on the axle line
  fPinionY: SPEC.tyre.r - 0.03,
  fFlangeZ: SPEC.wheelbase / 2 - 0.21,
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
// a ring (crown) gear: a flat ring with its teeth standing out of one face, the way a bevel ring reads face on
function ringGearGeo(teeth, rPitch, width, depth) {
  const g = new THREE.Group();
  return {geo: new THREE.CylinderGeometry(rPitch - 0.004, rPitch - 0.004, width, 72), teethGeo: (() => {
    const geos = [];
    const m = (2 * rPitch) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * TAU;
      const b = new THREE.BoxGeometry(m * 0.55, depth, 0.02);
      b.translate(0, 0, 0);
      b.rotateX(0);
      const mat = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, width / 2 + depth / 2, rPitch - 0.011));
      b.applyMatrix4(mat);
      geos.push(b);
    }
    return mergeGeos(geos);
  })(), g};
}
function mergeGeos(geos) {
  // merge non-indexed box geometries by concatenating attributes
  let n = 0;
  for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  let o = 0;
  const idx = [];
  for (const g of geos) {
    const p = g.attributes.position.array;
    const nn = g.attributes.normal.array;
    pos.set(p, o * 3);
    nor.set(nn, o * 3);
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
    for (const [z, y] of [[2.0, 0.59], [0.95, 0.5], [-0.32, 0.46], [L.cbZ, 0.53], [-1.1, 0.59], [-1.9, 0.59], [-2.42, 0.59]]) {
      const c = add(frame, new THREE.BoxGeometry(2 * L.railX - 0.06, 0.06, 0.07), M.frame);
      c.position.set(0, y, z);
    }
    anchor(frame, 'frame', L.railX, L.railY + 0.08, -1.0);
  }

  // ============================================================ engine
  const engine = (S.engine = new THREE.Group());
  root.add(engine);
  const E = {r: 0.048, rod: 0.155, bore: 0.096, pitch: 0.106, comp: 0.045};
  const deck = L.crankY + E.r + E.rod + E.comp + 0.02;
  const cylZ = [0, 1, 2, 3].map((i) => 1.32 + (1.5 - i) * E.pitch); // cylinders 1..4 front to rear
  {
    // block: a glass shell over the crankcase so the crank reads, a solid head and cam cover, the oil pan below
    const blockH = deck - (L.crankY - 0.06);
    const block = add(engine, new THREE.BoxGeometry(0.3, blockH, L.blockFront - L.blockRear), HOUSE.block);
    block.position.set(0, (deck + L.crankY - 0.06) / 2, (L.blockFront + L.blockRear) / 2);
    const pan = add(engine, new THREE.BoxGeometry(0.28, 0.14, 0.5), HOUSE.block);
    pan.position.set(0, L.crankY - 0.13, 1.32);
    const head = add(engine, new THREE.BoxGeometry(0.31, 0.1, L.blockFront - L.blockRear - 0.02), M.alu);
    head.position.set(0, deck + 0.05, (L.blockFront + L.blockRear) / 2);
    const cover = add(engine, new THREE.BoxGeometry(0.22, 0.06, L.blockFront - L.blockRear - 0.1), M.iron);
    cover.position.set(0, deck + 0.13, (L.blockFront + L.blockRear) / 2);
    // injection pump on the left, intake and exhaust manifolds as plain runs
    const pump = add(engine, new THREE.BoxGeometry(0.1, 0.14, 0.2), M.alu);
    pump.position.set(-0.2, L.crankY + 0.2, 1.42);
    const intake = add(engine, new THREE.BoxGeometry(0.08, 0.07, 0.42), M.alu);
    intake.position.set(0.2, deck + 0.04, 1.32);
    const exh = add(engine, new THREE.CylinderGeometry(0.025, 0.025, 0.44, 16), M.iron);
    exh.rotation.x = Math.PI / 2;
    exh.position.set(-0.19, deck - 0.02, 1.32);
    // liners, pistons, rods, crank
    const crank = new THREE.Group();
    crank.position.set(0, L.crankY, 0);
    engine.add(crank);
    const webs = [];
    const PH = [0, Math.PI, Math.PI, 0]; // flat-plane four: 1 and 4 up together
    const webSh = new THREE.Shape();
    webSh.absarc(0, 0, 0.034, 0, TAU, false);
    const webGeo = new THREE.ExtrudeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(-0.034, -0.02);
        s.absarc(0, -0.02, 0.05, Math.PI, 0, false);
        s.lineTo(0.022, E.r);
        s.absarc(0, E.r, 0.022, 0, Math.PI, false);
        s.closePath();
        return s;
      })(),
      {depth: 0.016, bevelEnabled: false},
    );
    webGeo.translate(0, 0, -0.008);
    const pistons = cylZ.map((z, i) => {
      const liner = add(engine, new THREE.CylinderGeometry(E.bore / 2 + 0.003, E.bore / 2 + 0.003, E.r * 2 + 0.1, 32, 1, true), M.glass, false);
      liner.position.set(0, deck - (E.r + 0.05), z);
      liner.renderOrder = 3;
      aoSkip.push(liner);
      const pg = new THREE.Group();
      engine.add(pg);
      pg.position.z = z;
      const body = add(pg, new THREE.CylinderGeometry(E.bore / 2 - 0.002, E.bore / 2 - 0.002, 0.07, 32), M.alu);
      body.position.y = 0.012;
      const rod = new THREE.Group();
      engine.add(rod);
      const beam = add(rod, new THREE.BoxGeometry(0.02, 1, 0.014), M.steelDark);
      const big = add(rod, new THREE.CylinderGeometry(0.03, 0.03, 0.022, 20), M.steelDark);
      big.rotation.x = Math.PI / 2;
      // the crank: two webs and the pin per throw, set at the throw's phase inside the crank group
      for (const dz of [-0.022, 0.022]) {
        const w = add(crank, webGeo, M.steel);
        w.position.z = z + dz;
        w.rotation.z = -PH[i];
        webs.push({w, i});
      }
      const pin = add(crank, new THREE.CylinderGeometry(0.024, 0.024, 0.03, 20), M.steel);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(E.r * Math.sin(PH[i]), E.r * Math.cos(PH[i]), z);
      return {pg, rod, beam, big, pin, z, ph: PH[i]};
    });
    // main journals between the throws, the nose and the pulley
    for (const z of [1.57, 1.479, 1.373, 1.267, 1.161, 1.06]) {
      const j = add(crank, new THREE.CylinderGeometry(0.03, 0.03, 0.05, 20), M.steel);
      j.rotation.x = Math.PI / 2;
      j.position.z = z;
    }
    const nose = add(crank, new THREE.CylinderGeometry(0.02, 0.02, 0.16, 16), M.steel);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = L.blockFront + 0.06;
    const pulley = add(crank, new THREE.CylinderGeometry(0.08, 0.08, 0.035, 48), M.iron);
    pulley.rotation.x = Math.PI / 2;
    pulley.position.z = L.blockFront + 0.08;
    const fanG = new THREE.Group();
    fanG.position.set(0, L.crankY + 0.08, L.blockFront + 0.2);
    engine.add(fanG);
    add(fanG, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24), M.iron).rotation.x = Math.PI / 2;
    for (let k = 0; k < 7; k++) {
      const b = add(fanG, new THREE.BoxGeometry(0.06, 0.16, 0.006), M.iron);
      const a = (k / 7) * TAU;
      b.position.set(Math.sin(a) * 0.12, Math.cos(a) * 0.12, 0);
      b.rotation.z = -a;
      b.rotation.y = 0.5;
    }
    const belt = add(engine, new THREE.BoxGeometry(0.2, 0.3, 0.025), M.iron);
    belt.position.set(0, L.crankY + 0.16, L.blockFront + 0.03);
    tag(crank, 'crank');
    for (const p of pistons) {
      tag(p.pg, 'piston');
      tag(p.rod, 'piston');
    }
    tag(fanG, 'fan');
    tag(belt, 'fan');
    for (const p of pistons) void p;
    engine.userData = {crank, webs, pistons, fanG, deck};
    anchor(engine, 'engine', 0.16, deck + 0.1, 1.3);
    anchor(engine, 'crank', 0.0, L.crankY, 1.55);
    anchor(engine, 'piston', 0.0, deck - 0.03, cylZ[0]);
  }

  // ============================================================ clutch and bellhousing
  const clutch = (S.clutch = new THREE.Group());
  root.add(clutch);
  {
    const bell = add(clutch, new THREE.CylinderGeometry(0.12, 0.21, L.blockRear - L.bellRear, 40, 1, true), HOUSE.bell);
    bell.rotation.x = Math.PI / 2;
    bell.position.set(0, L.crankY, (L.blockRear + L.bellRear) / 2);
    bell.material.side = THREE.DoubleSide;
    const fly = new THREE.Group();
    fly.position.set(0, L.crankY, L.blockRear - 0.025);
    clutch.add(fly);
    add(fly, new THREE.CylinderGeometry(0.155, 0.155, 0.03, 64), M.steelDark).rotation.x = Math.PI / 2;
    const ringG = add(fly, gearGeo(118, 0.165, 0.014, 0.156), M.steel);
    ringG.position.z = 0;
    // the disc rides on the input shaft splines, the pressure plate bolts to the flywheel
    const disc = new THREE.Group();
    disc.position.set(0, L.crankY, L.blockRear - 0.048);
    clutch.add(disc);
    add(disc, new THREE.CylinderGeometry(0.1375, 0.1375, 0.009, 64), M.clutch).rotation.x = Math.PI / 2;
    add(disc, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 24), M.steelDark).rotation.x = Math.PI / 2;
    for (let k = 0; k < 4; k++) {
      const sp = add(disc, new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), M.steel);
      const a = (k / 4) * TAU;
      sp.rotation.x = Math.PI / 2;
      sp.position.set(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0);
    }
    const pp = new THREE.Group();
    pp.position.set(0, L.crankY, L.blockRear - 0.07);
    clutch.add(pp);
    add(pp, new THREE.CylinderGeometry(0.15, 0.15, 0.012, 64), M.iron).rotation.x = Math.PI / 2;
    const cover = add(pp, new THREE.CylinderGeometry(0.1, 0.15, 0.03, 64, 1, true), M.iron);
    cover.rotation.x = Math.PI / 2;
    cover.position.z = -0.02;
    cover.material.side = THREE.DoubleSide;
    // the diaphragm fingers
    for (let k = 0; k < 18; k++) {
      const f = add(pp, new THREE.BoxGeometry(0.01, 0.07, 0.003), M.steel);
      const a = (k / 18) * TAU;
      f.position.set(Math.cos(a) * 0.055, Math.sin(a) * 0.055, -0.035);
      f.rotation.z = a + Math.PI / 2;
    }
    const bearing = add(clutch, new THREE.CylinderGeometry(0.03, 0.03, 0.03, 24), M.steel);
    bearing.rotation.x = Math.PI / 2;
    bearing.position.set(0, L.crankY, L.blockRear - 0.11);
    tag(fly, 'flywheel');
    tag(disc, 'clutch');
    tag(pp, 'pressure');
    tag(bearing, 'release');
    tag(bell, 'bell');
    clutch.userData = {fly, disc, pp, bearing};
    anchor(clutch, 'flywheel', 0.155, L.crankY + 0.02, L.blockRear - 0.025);
    anchor(clutch, 'clutch', 0.1, L.crankY - 0.07, L.blockRear - 0.048);
    anchor(clutch, 'pressure', -0.12, L.crankY + 0.08, L.blockRear - 0.085);
  }

  // ============================================================ gearbox
  const gearbox = (S.gearbox = new THREE.Group());
  root.add(gearbox);
  const GBX = {};
  {
    const y0 = L.crankY;
    const yc = L.crankY - GB.C;
    // the case: a main case over the pairs, the extension housing over 5th and reverse
    const caseM = add(gearbox, new THREE.BoxGeometry(0.26, 0.3, 0.44), HOUSE.box);
    caseM.position.set(0, y0 - 0.04, 0.5);
    const ext = add(gearbox, new THREE.CylinderGeometry(0.11, 0.13, 0.19, 32), HOUSE.box);
    ext.rotation.x = Math.PI / 2;
    ext.position.set(0, y0 - 0.03, 0.2);
    const bearingCap = add(gearbox, new THREE.CylinderGeometry(0.06, 0.06, 0.04, 32), M.alu);
    bearingCap.rotation.x = Math.PI / 2;
    bearingCap.position.set(0, y0, 0.73);
    // shafts
    const input = new THREE.Group();
    input.position.set(0, y0, 0);
    gearbox.add(input);
    const inShaft = add(input, new THREE.CylinderGeometry(0.016, 0.016, L.blockRear - 0.09 - GZ.input + 0.04, 16), M.steel);
    inShaft.rotation.x = Math.PI / 2;
    inShaft.position.z = (L.blockRear - 0.09 + GZ.input - 0.04) / 2;
    const [rIn, rCin] = radii(GB.C, GB.input[0], GB.input[1]);
    const inGear = add(input, gearGeo(GB.input[0], rIn, 0.026, 0.012, 0.3), M.gear);
    inGear.position.z = GZ.input;
    const main = new THREE.Group();
    main.position.set(0, y0, 0);
    gearbox.add(main);
    const mainShaft = add(main, new THREE.CylinderGeometry(0.018, 0.018, GZ.input - 0.03 - TZ.drive + 0.08, 16), M.steel);
    mainShaft.rotation.x = Math.PI / 2;
    mainShaft.position.z = (GZ.input - 0.03 + TZ.drive - 0.08) / 2;
    const counter = new THREE.Group();
    counter.position.set(0, yc, 0);
    gearbox.add(counter);
    const cShaft = add(counter, new THREE.CylinderGeometry(0.015, 0.015, 0.58, 16), M.steel);
    cShaft.rotation.x = Math.PI / 2;
    cShaft.position.z = 0.4;
    const cIn = add(counter, gearGeo(GB.input[1], rCin, 0.026, 0.012, -0.3), M.gear);
    cIn.position.z = GZ.input;
    // the pairs: the counter gear fixed to the countershaft, the mainshaft gear free on its shaft
    const free = {};
    for (const g of [1, 2, 3, 5, 'R']) {
      const [nc, nm] = GB.pairs[g];
      const [rc, rm] = radii(GB.C, nc, nm);
      const w = g === 1 || g === 'R' ? 0.026 : 0.024;
      const cg = add(counter, gearGeo(nc, rc, w, 0.012, g === 'R' ? 0 : -0.3), M.gear);
      cg.position.z = GZ[g];
      const fg = new THREE.Group();
      fg.position.z = GZ[g];
      main.add(fg);
      const mg = add(fg, gearGeo(nm, rm, w, 0.02, g === 'R' ? 0 : 0.3), M.gear);
      // dog teeth toward the sleeve that engages it
      const dogDir = g === 3 ? 1 : g === 2 ? -1 : g === 1 ? 1 : g === 'R' ? -1 : 1;
      const dog = add(fg, gearGeo(24, 0.035, 0.012, 0.02, 0, 0.0006), M.steel);
      dog.position.z = dogDir * (w / 2 + 0.006);
      free[g] = {fg, mg, nc, nm, rc, rm};
    }
    // the input gear's dog teeth, facing the 3-4 sleeve
    const inDog = add(input, gearGeo(24, 0.035, 0.012, 0.02, 0, 0.0006), M.steel);
    inDog.position.z = GZ.input - 0.019;
    // the reverse idler: meshes the counter R gear, reaches toward the main R gear
    const [rcR] = radii(GB.C, GB.pairs.R[0], GB.pairs.R[1]);
    const rI = 0.035;
    const dCI = rcR + rI;
    const dMI = Math.hypot(0, GB.C) - 0 + 0.012; // near the main R gear's rim
    // circle intersection in the x-y plane: centre of the counter at (0, yc), the main at (0, y0)
    const a = (dCI * dCI - dMI * dMI + GB.C * GB.C) / (2 * GB.C);
    const h = Math.sqrt(Math.max(0, dCI * dCI - a * a));
    const idler = add(gearbox, gearGeo(18, rI, 0.024, 0.01), M.gear);
    idler.position.set(h, yc + a, GZ.R);
    // synchroniser sleeves: hubs splined to the mainshaft, the sleeve slides to the gear it locks
    const sleeves = {};
    for (const [k, z] of [['s34', GZ.s34], ['s12', GZ.s12], ['s5R', GZ.s5R]]) {
      const hub = add(main, gearGeo(30, 0.042, 0.02, 0.018, 0, 0.0008), M.steelDark);
      hub.position.z = z;
      const sl = new THREE.Group();
      sl.position.z = z;
      main.add(sl);
      const ring = add(sl, new THREE.CylinderGeometry(0.052, 0.052, 0.026, 48, 1, true), M.brass);
      ring.rotation.x = Math.PI / 2;
      ring.material.side = THREE.DoubleSide;
      const flange = add(sl, new THREE.TorusGeometry(0.052, 0.004, 8, 48), M.brass);
      sleeves[k] = sl;
    }
    // the shift fork rails above the mainshaft
    const rail = add(gearbox, new THREE.CylinderGeometry(0.008, 0.008, 0.5, 12), M.steel);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(0.06, y0 + 0.075, 0.42);
    tag(input, 'input');
    tag(counter, 'counter');
    for (const g of [1, 2, 3, 5, 'R']) tag(free[g].fg, `gear:${g}`);
    for (const k in sleeves) tag(sleeves[k], 'synchro');
    tag(idler, 'idler');
    Object.assign(GBX, {input, main, counter, free, sleeves, idler, inGear, cIn});
    anchor(gearbox, 'gearbox', 0.13, y0 + 0.12, 0.5);
    anchor(gearbox, 'input', 0.0, y0 + 0.02, 0.69);
    anchor(gearbox, 'counter', 0.0, yc - 0.04, 0.46);
    anchor(gearbox, 'main', 0.0, y0 + 0.02, 0.3);
    anchor(gearbox, 'synchro', 0.05, y0 + 0.05, GZ.s12);
  }

  // ============================================================ transfer case
  const transfer = (S.transfer = new THREE.Group());
  root.add(transfer);
  const TCX = {};
  {
    const y0 = L.crankY;
    const house = add(transfer, new THREE.BoxGeometry(0.34, 0.3, L.boxRear - L.tcRear), HOUSE.tc);
    house.position.set(-0.04, y0 - 0.06, (L.boxRear + L.tcRear) / 2);
    const [rTi, rTc] = radii(TC.C, TC.input[0], TC.input[1]);
    const [rTl, rTo] = radii(TC.C, TC.low[0], TC.low[1]);
    // the input gear sits on the mainshaft's tail (it turns with the mainshaft)
    const tIn = add(GBX.main, gearGeo(TC.input[0], rTi, 0.024, 0.012, 0.25), M.gear);
    tIn.position.z = TZ.input;
    const tInDog = add(GBX.main, gearGeo(24, 0.034, 0.012, 0.02, 0, 0.0006), M.steel);
    tInDog.position.z = TZ.input - 0.018;
    // the output shaft: coaxial, behind the input; carries the low gear (free), the H/L sleeve hub, the front drive gear (free), the 4WD sleeve hub, the rear flange
    const out = new THREE.Group();
    out.position.set(0, y0, 0);
    transfer.add(out);
    const oShaft = add(out, new THREE.CylinderGeometry(0.018, 0.018, TZ.input - 0.012 - (L.tcRear - 0.03), 16), M.steel);
    oShaft.rotation.x = Math.PI / 2;
    oShaft.position.z = (TZ.input - 0.012 + L.tcRear - 0.03) / 2;
    const lowG = new THREE.Group();
    lowG.position.z = TZ.low;
    out.add(lowG);
    add(lowG, gearGeo(TC.low[1], rTo, 0.026, 0.02, -0.25), M.gear);
    const lowDog = add(lowG, gearGeo(24, 0.034, 0.012, 0.02, 0, 0.0006), M.steel);
    lowDog.position.z = 0.018;
    const hlHub = add(out, gearGeo(30, 0.042, 0.02, 0.018, 0, 0.0008), M.steelDark);
    hlHub.position.z = TZ.sHL;
    const hlSleeve = new THREE.Group();
    hlSleeve.position.z = TZ.sHL;
    out.add(hlSleeve);
    const hlRing = add(hlSleeve, new THREE.CylinderGeometry(0.052, 0.052, 0.026, 48, 1, true), M.brass);
    hlRing.rotation.x = Math.PI / 2;
    hlRing.material.side = THREE.DoubleSide;
    add(hlSleeve, new THREE.TorusGeometry(0.052, 0.004, 8, 48), M.brass);
    // the counter cluster: driven gear and low pinion
    const tCounter = new THREE.Group();
    tCounter.position.set(L.tcCounter.x, L.tcCounter.y, 0);
    transfer.add(tCounter);
    const tcShaft = add(tCounter, new THREE.CylinderGeometry(0.014, 0.014, 0.2, 16), M.steel);
    tcShaft.rotation.x = Math.PI / 2;
    tcShaft.position.z = TZ.input - 0.05;
    add(tCounter, gearGeo(TC.input[1], rTc, 0.024, 0.012, -0.25), M.gear).position.z = TZ.input;
    add(tCounter, gearGeo(TC.low[0], rTl, 0.026, 0.012, 0.25), M.gear).position.z = TZ.low;
    // the front drive train: drive gear free on the output shaft, an idler, the front output gear
    const dF = Math.hypot(L.fOut.x, L.fOut.y - y0);
    const rD = 0.045;
    const rI = (dF - 2 * rD) / 2;
    const driveG = new THREE.Group();
    driveG.position.z = TZ.drive;
    out.add(driveG);
    add(driveG, gearGeo(TC.front[0], rD, 0.026, 0.02), M.gear);
    const driveDog = add(driveG, gearGeo(24, 0.034, 0.012, 0.02, 0, 0.0006), M.steel);
    driveDog.position.z = 0.018;
    const fwHub = add(out, gearGeo(30, 0.042, 0.02, 0.018, 0, 0.0008), M.steelDark);
    fwHub.position.z = TZ.s4;
    const fwSleeve = new THREE.Group();
    fwSleeve.position.z = TZ.s4;
    out.add(fwSleeve);
    const fwRing = add(fwSleeve, new THREE.CylinderGeometry(0.052, 0.052, 0.026, 48, 1, true), M.brass);
    fwRing.rotation.x = Math.PI / 2;
    fwRing.material.side = THREE.DoubleSide;
    add(fwSleeve, new THREE.TorusGeometry(0.052, 0.004, 8, 48), M.brass);
    const fIdler = new THREE.Group();
    fIdler.position.set(L.fOut.x / 2, (L.fOut.y + y0) / 2, TZ.drive);
    transfer.add(fIdler);
    add(fIdler, gearGeo(TC.front[1], rI, 0.026, 0.012), M.gear);
    const fOut = new THREE.Group();
    fOut.position.set(L.fOut.x, L.fOut.y, 0);
    transfer.add(fOut);
    add(fOut, gearGeo(TC.front[2], rD, 0.026, 0.012), M.gear).position.z = TZ.drive;
    const foShaft = add(fOut, new THREE.CylinderGeometry(0.016, 0.016, 0.18, 16), M.steel);
    foShaft.rotation.x = Math.PI / 2;
    foShaft.position.z = TZ.drive - 0.06;
    // the rear output flange and the front output flange
    const rFl = add(out, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 32), M.steelDark);
    rFl.rotation.x = Math.PI / 2;
    rFl.position.z = L.tcRear - 0.02;
    const fFl = add(fOut, new THREE.CylinderGeometry(0.04, 0.04, 0.02, 32), M.steelDark);
    fFl.rotation.x = Math.PI / 2;
    fFl.position.z = L.fOut.z + 0.01;
    // the shift lever boss on top
    const boss = add(transfer, new THREE.CylinderGeometry(0.03, 0.04, 0.08, 20), HOUSE.tc);
    boss.position.set(-0.04, y0 + 0.12, -0.05);
    tag(lowG, 'tLow');
    tag(hlSleeve, 'tHL');
    tag(fwSleeve, 'tSleeve');
    tag(driveG, 'tFront');
    tag(fIdler, 'tFront');
    tag(fOut, 'tFront');
    tag(tCounter, 'tCounter');
    tag(out, 'tOut');
    tag(GBX.main, 'main');
    Object.assign(TCX, {out, lowG, hlSleeve, tCounter, driveG, fwSleeve, fIdler, fOut, tIn});
    anchor(transfer, 'transfer', -0.21, y0 + 0.1, -0.05);
    anchor(transfer, 'tLow', 0.0, y0 + 0.06, TZ.low);
    anchor(transfer, 'tSleeve', 0.0, y0 + 0.055, TZ.s4);
  }

  // ============================================================ propshafts
  // a universal joint: two yokes with ears and the cross between them, along the shaft's local z
  const ujoint = (parent, mat = M.steelDark) => {
    const g = new THREE.Group();
    parent.add(g);
    for (const s of [-1, 1]) {
      const y = new THREE.Group();
      y.position.z = s * 0.028;
      y.rotation.z = s > 0 ? Math.PI / 2 : 0;
      g.add(y);
      const base = add(y, new THREE.CylinderGeometry(0.04, 0.04, 0.018, 24), mat);
      base.rotation.x = Math.PI / 2;
      base.position.z = s * 0.012;
      for (const e of [-1, 1]) {
        const ear = add(y, new THREE.BoxGeometry(0.014, 0.03, 0.05), mat);
        ear.position.set(e * 0.036, 0, 0);
      }
    }
    const c1 = add(g, new THREE.CylinderGeometry(0.009, 0.009, 0.086, 12), M.steel);
    c1.rotation.z = Math.PI / 2;
    const c2 = add(g, new THREE.CylinderGeometry(0.009, 0.009, 0.086, 12), M.steel);
    return g;
  };
  // a shaft section from a to b: the tube, a joint at each end that points along it; returns the group and the length
  const shaftSection = (parent, a, b, r, slip = false) => {
    const g = new THREE.Group();
    parent.add(g);
    g.position.copy(a);
    const d = new V3().subVectors(b, a);
    const len = d.length();
    g.quaternion.setFromUnitVectors(new V3(0, 0, 1), d.clone().normalize());
    const spin = new THREE.Group();
    g.add(spin);
    const tube = add(spin, new THREE.CylinderGeometry(r, r, len - 0.17, 24), M.steel);
    tube.rotation.x = Math.PI / 2;
    tube.position.z = len / 2;
    if (slip) {
      const sl = add(spin, new THREE.CylinderGeometry(r * 0.78, r * 0.78, 0.14, 24), M.steelDark);
      sl.rotation.x = Math.PI / 2;
      sl.position.z = 0.1;
      const sp = add(spin, gearGeo(24, r * 0.72, 0.1, 0, 0, 0.0005), M.steelDark);
      sp.position.z = 0.17;
    }
    const j0 = ujoint(spin);
    j0.position.z = 0.03;
    const j1 = ujoint(spin);
    j1.position.z = len - 0.03;
    tag(j0, 'ujoint');
    tag(j1, 'ujoint');
    if (slip) for (const m of spin.children) if (m !== tube && m !== j0 && m !== j1) tag(m, 'slip');
    return {g, spin, len, j0, j1};
  };
  const rearProp = (S.rearProp = new THREE.Group());
  root.add(rearProp);
  const RP = {};
  {
    const a = new V3(0, L.crankY, L.tcRear - 0.04);
    const cb = new V3(0, L.cbY, L.cbZ);
    const b = new V3(0, L.rearPinionY, L.rearFlangeZ + 0.02);
    RP.s1 = shaftSection(rearProp, a, cb, 0.037);
    RP.s2 = shaftSection(rearProp, new V3(0, L.cbY, L.cbZ + 0.0), b, 0.037, true);
    // the centre bearing: a rubber-mounted bracket hung from the crossmember
    const br = add(rearProp, new THREE.BoxGeometry(0.16, 0.05, 0.08), M.frame);
    br.position.set(0, L.cbY + 0.07, L.cbZ);
    const ring = add(rearProp, new THREE.TorusGeometry(0.055, 0.02, 12, 32), M.rubber);
    ring.position.set(0, L.cbY, L.cbZ);
    const brg = add(rearProp, new THREE.CylinderGeometry(0.045, 0.045, 0.05, 32), M.steelDark);
    brg.rotation.x = Math.PI / 2;
    brg.position.set(0, L.cbY, L.cbZ);
    tag(br, 'centreBearing');
    tag(ring, 'centreBearing');
    tag(brg, 'centreBearing');
    tag(rearProp, 'rearProp');
    anchor(rearProp, 'rearProp', 0.04, L.crankY - 0.06, -0.55);
    anchor(rearProp, 'centreBearing', 0.06, L.cbY + 0.03, L.cbZ);
    anchor(rearProp, 'ujoint', 0.04, L.rearPinionY + 0.04, L.rearFlangeZ + 0.07);
    anchor(rearProp, 'slip', 0.04, L.cbY - 0.02, L.cbZ - 0.17);
  }
  const frontProp = (S.frontProp = new THREE.Group());
  root.add(frontProp);
  const FP = {};
  {
    const a = new V3(L.fOut.x, L.fOut.y, L.fOut.z - 0.02);
    const b = new V3(L.fDiff.x, L.fPinionY, L.fFlangeZ - 0.02);
    FP.s = shaftSection(frontProp, a, b, 0.032, true);
    tag(frontProp, 'frontProp');
    anchor(frontProp, 'frontProp', L.fOut.x + 0.04, L.fOut.y - 0.04, 0.5);
  }


  // ------------------------------------------------------------ the small parts of a differential, tagged so each can be named
  // host: the axle group; (y, z): the axle line; s: +1 when the pinion nose points forward (rear axle), -1 when aft
  // (front); rx: the ring gear's x; cx: the case's x; pin / ring: the turning groups; pre: '' for the rear, 'f' for
  // the front; px/py: the pinion axis (x, y)
  const diffDetail = ({host, y, z, s, rx, cx, pin, ring, pre, px, py}) => {
    const K = (k) => pre + (pre ? k[0].toUpperCase() + k.slice(1) : k);
    // pinion: inner and outer tapered bearings, the collapsible spacer between them, the nut on the flange
    const pb = new THREE.Group();
    pin.add(pb);
    for (const [zz, ri, ro] of [[s * 0.025, 0.021, 0.036], [s * 0.115, 0.019, 0.032]]) {
      add(pb, new THREE.CylinderGeometry(ro, ro, 0.018, 24), M.steel).rotation.x = Math.PI / 2;
      pb.children[pb.children.length - 1].position.z = zz;
      const inner = add(pb, new THREE.CylinderGeometry(ri, ri, 0.02, 20), M.steelDark);
      inner.rotation.x = Math.PI / 2;
      inner.position.z = zz;
    }
    tag(pb, K('pinBearings'));
    const cs = add(pin, new THREE.CylinderGeometry(0.023, 0.025, 0.06, 20), M.steelDark);
    cs.rotation.x = Math.PI / 2;
    cs.position.z = s * 0.07;
    tag(cs, K('crushSleeve'));
    const nut = add(pin, new THREE.CylinderGeometry(0.018, 0.018, 0.014, 6), M.steel);
    nut.rotation.x = Math.PI / 2;
    nut.position.z = s * 0.177;
    tag(nut, K('pinFlange'));
    // carrier (side) bearings on the case trunnions, their caps and bolts on the carrier, the adjusting shims
    const sbx = [cx - s * 0.075, cx + s * 0.095];
    for (const x of sbx) {
      const g = new THREE.Group();
      ring.add(g);
      const outer = add(g, new THREE.CylinderGeometry(0.046, 0.046, 0.02, 28), M.steel);
      outer.rotation.z = Math.PI / 2;
      outer.position.x = x;
      const inner = add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.024, 20), M.steelDark);
      inner.rotation.z = Math.PI / 2;
      inner.position.x = x;
      tag(g, K('sideBearings'));
      const cap = add(host, new THREE.BoxGeometry(0.03, 0.03, 0.1), M.iron);
      cap.position.set(x, y + 0.055, z);
      tag(cap, K('bearingCaps'));
      for (const dz of [-0.035, 0.035]) {
        const b = add(host, new THREE.CylinderGeometry(0.006, 0.006, 0.012, 6), M.steel);
        b.position.set(x, y + 0.076, z + dz);
        tag(b, K('bearingCaps'));
      }
      const shim = add(host, new THREE.CylinderGeometry(0.047, 0.047, 0.004, 28), M.brass);
      shim.rotation.z = Math.PI / 2;
      shim.position.set(x + (x < cx ? -0.013 : 0.013), y, z);
      tag(shim, K('sideShims'));
    }
    // ring gear bolts on the back of the ring, the cross pin's lock pin, thrust washers behind side gears and spiders
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      const b = add(ring, new THREE.CylinderGeometry(0.0065, 0.0065, 0.009, 6), M.steel);
      b.rotation.z = Math.PI / 2;
      b.position.set(rx - s * 0.02, Math.cos(a) * 0.082, Math.sin(a) * 0.082);
      tag(b, K('ringBolts'));
    }
    const lock = add(ring, new THREE.CylinderGeometry(0.003, 0.003, 0.03, 8), M.steel);
    lock.rotation.z = Math.PI / 2;
    lock.position.set(cx - s * 0.06, 0, 0.04);
    tag(lock, K('crossPin'));
    for (const sx of [-1, 1]) {
      const tw = add(ring, new THREE.CylinderGeometry(0.03, 0.03, 0.002, 20), M.brass);
      tw.rotation.z = Math.PI / 2;
      tw.position.set(cx + sx * 0.042, 0, 0);
      tag(tw, K('thrustWashers'));
      const tw2 = add(ring, new THREE.CylinderGeometry(0.02, 0.02, 0.002, 16), M.brass);
      tw2.rotation.x = Math.PI / 2;
      tw2.position.set(cx, 0, sx * 0.063);
      tag(tw2, K('thrustWashers'));
    }
    // the carrier's gasket and ten nuts where the third member meets the banjo, the plugs and breather
    const gk = add(host, new THREE.TorusGeometry(0.152, 0.0025, 6, 48), M.rubber);
    gk.rotation.x = Math.PI / 2;
    gk.position.set(px, y, z + s * 0.022);
    tag(gk, K('carrierGasket'));
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + 0.3;
      const n = add(host, new THREE.CylinderGeometry(0.006, 0.006, 0.01, 6), M.steel);
      n.rotation.x = Math.PI / 2;
      n.position.set(px + Math.cos(a) * 0.158, y + Math.sin(a) * 0.158, z + s * 0.03);
      tag(n, K('carrierGasket'));
    }
    const fill = add(host, new THREE.CylinderGeometry(0.011, 0.011, 0.012, 6), M.steel);
    fill.rotation.x = Math.PI / 2;
    fill.position.set(px + 0.11, y + 0.02, z + s * 0.12);
    tag(fill, K('plugs'));
    const drain = add(host, new THREE.CylinderGeometry(0.011, 0.011, 0.012, 6), M.steel);
    drain.position.set(px, y - 0.165, z);
    tag(drain, K('plugs'));
    const vent = add(host, new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), M.steelDark);
    vent.position.set(px + 0.3, y + 0.05, z);
    tag(vent, K('plugs'));
    void py;
  };

  // ============================================================ rear axle
  const rearAxle = (S.rearAxle = new THREE.Group());
  root.add(rearAxle);
  const RA = {};
  {
    const y = L.TR;
    const z = L.ZR;
    // the banjo: tubes, the centre bulge, the carrier dome in front with the pinion nose
    // the tubes reach the wheel ends' housing flanges; the shafts, bearings, brakes and drums are the wheel ends'
    for (const s of [-1, 1]) {
      const t = add(rearAxle, new THREE.CylinderGeometry(0.04, 0.04, 0.32, 24), HOUSE.axle);
      t.rotation.z = Math.PI / 2;
      t.position.set(s * 0.27, y, z);
    }
    const banjo = add(rearAxle, new THREE.SphereGeometry(0.17, 40, 24), HOUSE.axle);
    banjo.scale.set(0.6, 1, 1);
    banjo.position.set(0, y, z);
    const dome = add(rearAxle, new THREE.SphereGeometry(0.15, 40, 24, 0, TAU, 0, Math.PI / 2), HOUSE.axle);
    dome.rotation.x = Math.PI / 2;
    dome.position.set(0, y, z + 0.02);
    const nose = add(rearAxle, new THREE.CylinderGeometry(0.05, 0.07, 0.2, 24), HOUSE.axle);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, L.rearPinionY, z + 0.14);
    // inside: the pinion along z, the ring gear in a plane across x, the case, spiders, side gears, axle shafts
    const pin = new THREE.Group();
    pin.position.set(0, L.rearPinionY, z + 0.07);
    rearAxle.add(pin);
    const pinShaft = add(pin, new THREE.CylinderGeometry(0.02, 0.02, 0.22, 16), M.steel);
    pinShaft.rotation.x = Math.PI / 2;
    pinShaft.position.z = 0.06;
    const pinG = add(pin, new THREE.CylinderGeometry(0.03, 0.04, 0.045, 10), M.gear);
    pinG.rotation.x = Math.PI / 2;
    pinG.position.z = -0.045;
    for (let k = 0; k < SPEC.final.pinion; k++) {
      const t = add(pin, new THREE.BoxGeometry(0.012, 0.014, 0.045), M.gear);
      const a = (k / SPEC.final.pinion) * TAU;
      t.position.set(Math.cos(a) * 0.04, Math.sin(a) * 0.04, -0.045);
      t.rotation.z = a;
    }
    const fl = add(pin, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 32), M.steelDark);
    fl.rotation.x = Math.PI / 2;
    fl.position.z = 0.16;
    const pseal = add(rearAxle, new THREE.TorusGeometry(0.036, 0.004, 8, 32), M.rubber);
    pseal.position.set(0, L.rearPinionY, z + 0.215);
    tag(pseal, 'pinionSeal');
    const rRing = 0.1015; // 8 inch
    const ring = new THREE.Group();
    ring.position.set(0, y, z);
    rearAxle.add(ring);
    const ringBody = add(ring, new THREE.CylinderGeometry(rRing - 0.003, rRing - 0.003, 0.03, 72), M.gear);
    ringBody.rotation.z = Math.PI / 2;
    ringBody.position.x = 0.04;
    const rg = ringGearGeo(SPEC.final.ring, rRing, 0.03, 0.016);
    const teeth = add(ring, rg.teethGeo, M.gear);
    teeth.rotation.z = -Math.PI / 2;
    teeth.position.x = 0.04;
    // the case to the left of the ring, a drum with windows; the cross pin along z with two spiders, side gears on the shafts
    const caseG = add(ring, new THREE.CylinderGeometry(0.075, 0.075, 0.1, 32, 1, true), M.iron);
    caseG.rotation.z = Math.PI / 2;
    caseG.position.x = -0.03;
    caseG.material.side = THREE.DoubleSide;
    const cross = add(ring, new THREE.CylinderGeometry(0.008, 0.008, 0.12, 12), M.steel);
    cross.rotation.x = Math.PI / 2;
    cross.position.x = -0.03;
    const spiders = [];
    for (const s of [-1, 1]) {
      const sp = new THREE.Group();
      sp.position.set(-0.03, 0, s * 0.05);
      sp.rotation.x = s > 0 ? Math.PI : 0;
      ring.add(sp);
      add(sp, new THREE.CylinderGeometry(0.03, 0.02, 0.022, 10), M.gear).rotation.x = Math.PI / 2;
      spiders.push(sp);
    }
    const sides = [];
    for (const s of [-1, 1]) {
      const sg = new THREE.Group();
      sg.position.set(-0.03 + s * 0.028, 0, 0);
      ring.add(sg);
      const g = add(sg, new THREE.CylinderGeometry(0.036, 0.026, 0.022, 10), M.gear);
      g.rotation.z = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      sides.push(sg);
    }
    const axles = [];
    // leaf springs under the tubes (spring under axle), the pack clamped by a U-bolt plate
    const leaf = leafGeo(1.25, 0.07, 0.032, 0.06);
    for (const s of [-1, 1]) {
      const lf = tag(add(rearAxle, leaf, M.iron), 'leaf');
      lf.position.set(s * 0.5, 0.275, z);
      const pad = tag(add(rearAxle, new THREE.BoxGeometry(0.08, 0.02, 0.14), M.iron), 'leaf');
      pad.position.set(s * 0.5, 0.265, z);
      for (const dz of [-0.045, 0.045]) {
        const ub = tag(add(rearAxle, new THREE.BoxGeometry(0.012, 0.16, 0.012), M.steelDark), 'leaf');
        ub.position.set(s * 0.5 + 0.035, 0.345, z + dz);
        const ub2 = tag(add(rearAxle, new THREE.BoxGeometry(0.012, 0.16, 0.012), M.steelDark), 'leaf');
        ub2.position.set(s * 0.5 - 0.035, 0.345, z + dz);
      }
    }
    tag(fl, 'pinFlange');
    tag(cross, 'crossPin');
    diffDetail({host: rearAxle, y, z, s: 1, rx: 0.04, cx: -0.03, pin, ring, pre: '', px: 0, py: L.rearPinionY});
    tag(pin, 'pinion');
    tag(ringBody, 'ring');
    tag(teeth, 'ring');
    for (const sp of spiders) tag(sp, 'spider');
    for (const sg of sides) tag(sg, 'sideGear');
    tag(ring, 'diffCase');
    tag(rearAxle, 'housing');
    Object.assign(RA, {pin, ring, spiders, sides, axles});
    anchor(rearAxle, 'rearDiff', 0.17, y + 0.1, z + 0.08);
    anchor(rearAxle, 'ring', 0.06, y + 0.1, z - 0.02);
    anchor(rearAxle, 'pinion', 0.0, L.rearPinionY - 0.05, z + 0.08);
    anchor(rearAxle, 'spider', -0.03, y + 0.02, z + 0.06);
    anchor(rearAxle, 'sideGear', -0.06, y - 0.03, z);
    anchor(rearAxle, 'axle', 0.4, y + 0.045, z);
    anchor(rearAxle, 'housing', -0.4, y + 0.05, z);
    anchor(rearAxle, 'leaf', 0.5, 0.26, z + 0.4);
  }

  // ============================================================ front axle: a live axle on leaf springs, the differential
  // offset to the right, Birfield (CV) joints inside the steering knuckles, locking hubs at the wheels
  const frontAxle = (S.frontAxle = new THREE.Group());
  root.add(frontAxle);
  const FA = {};
  {
    const {x: dx, y, z} = L.fDiff;
    const KX = L.XF - 0.13; // knuckle ball centres
    // tubes: a long one to the left knuckle, a short one to the right; the banjo and carrier dome face the rear
    const tL = add(frontAxle, new THREE.CylinderGeometry(0.04, 0.04, KX + dx - 0.12 - 0.08, 24), HOUSE.fdiff);
    tL.rotation.z = Math.PI / 2;
    tL.position.set((dx - 0.12 + -KX + 0.08) / 2, y, z);
    const tR = add(frontAxle, new THREE.CylinderGeometry(0.04, 0.04, KX - dx - 0.12 - 0.08, 24), HOUSE.fdiff);
    tR.rotation.z = Math.PI / 2;
    tR.position.set((dx + 0.12 + KX - 0.08) / 2, y, z);
    const banjo = add(frontAxle, new THREE.SphereGeometry(0.17, 40, 24), HOUSE.fdiff);
    banjo.scale.set(0.6, 1, 1);
    banjo.position.set(dx, y, z);
    const dome = add(frontAxle, new THREE.SphereGeometry(0.15, 40, 24, 0, TAU, 0, Math.PI / 2), HOUSE.fdiff);
    dome.rotation.x = -Math.PI / 2;
    dome.position.set(dx, y, z - 0.02);
    const nose = add(frontAxle, new THREE.CylinderGeometry(0.07, 0.05, 0.2, 24), HOUSE.fdiff);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(dx, L.fPinionY, z - 0.14);
    // inside: the pinion from the rear, the ring gear across x, the case, spiders, side gears
    const pin = new THREE.Group();
    pin.position.set(dx, L.fPinionY, z - 0.07);
    frontAxle.add(pin);
    const ps = add(pin, new THREE.CylinderGeometry(0.02, 0.02, 0.22, 16), M.steel);
    ps.rotation.x = Math.PI / 2;
    ps.position.z = -0.06;
    const pg = add(pin, new THREE.CylinderGeometry(0.04, 0.03, 0.045, 10), M.gear);
    pg.rotation.x = Math.PI / 2;
    pg.position.z = 0.045;
    for (let k = 0; k < SPEC.final.pinion; k++) {
      const t = add(pin, new THREE.BoxGeometry(0.012, 0.014, 0.045), M.gear);
      const a = (k / SPEC.final.pinion) * TAU;
      t.position.set(Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.045);
      t.rotation.z = a;
    }
    const fl = add(pin, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 32), M.steelDark);
    fl.rotation.x = Math.PI / 2;
    fl.position.z = -0.16;
    const pseal = add(frontAxle, new THREE.TorusGeometry(0.036, 0.004, 8, 32), M.rubber);
    pseal.position.set(dx, L.fPinionY, z - 0.21);
    tag(pseal, 'fPinionSeal');
    const rRing = 0.1015; // 8 inch, the same gear set as the rear
    const ring = new THREE.Group();
    ring.position.set(dx, y, z);
    frontAxle.add(ring);
    const rb = add(ring, new THREE.CylinderGeometry(rRing - 0.003, rRing - 0.003, 0.03, 72), M.gear);
    rb.rotation.z = Math.PI / 2;
    rb.position.x = -0.04;
    const rg = ringGearGeo(SPEC.final.ring, rRing, 0.03, 0.016);
    const teeth = add(ring, rg.teethGeo, M.gear);
    teeth.rotation.z = Math.PI / 2;
    teeth.position.x = -0.04;
    const caseG = add(ring, new THREE.CylinderGeometry(0.075, 0.075, 0.1, 32, 1, true), M.iron);
    caseG.rotation.z = Math.PI / 2;
    caseG.position.x = 0.03;
    caseG.material.side = THREE.DoubleSide;
    const cross = add(ring, new THREE.CylinderGeometry(0.008, 0.008, 0.12, 12), M.steel);
    cross.rotation.x = Math.PI / 2;
    cross.position.x = 0.03;
    for (const sg of [-1, 1]) {
      const sp = new THREE.Group();
      sp.position.set(0.03, 0, sg * 0.05);
      sp.rotation.x = sg > 0 ? Math.PI : 0;
      ring.add(sp);
      add(sp, new THREE.CylinderGeometry(0.03, 0.02, 0.022, 10), M.gear).rotation.x = Math.PI / 2;
      tag(sp, 'fSpider');
    }
    for (const sg of [-1, 1]) {
      const g = add(ring, new THREE.CylinderGeometry(0.036, 0.026, 0.022, 10), M.gear);
      g.rotation.z = sg > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.position.set(0.03 + sg * 0.028, 0, 0);
      tag(g, 'fSideGear');
    }
    // the knuckles: a swivel ball each side with the Birfield joint inside, the outer stub to the hub, the locking hub
    // the inner axle shafts run from the differential to the swivel balls; the balls, Birfields, knuckles and
    // everything outboard belong to the wheel ends
    const axles = [-1, 1].map((sx) => {
      const g = new THREE.Group();
      frontAxle.add(g);
      const x0 = sx < 0 ? dx - 0.1 : dx + 0.1;
      const inner = add(g, new THREE.CylinderGeometry(0.016, 0.016, Math.abs(sx * (KX - 0.1) - x0), 16), M.steel);
      inner.rotation.z = Math.PI / 2;
      inner.position.set((x0 + sx * (KX - 0.1)) / 2, y, z);
      return g;
    });
    // the tie rod behind the axle, the leaf springs over the tubes, U-bolt pads
    const tie = add(frontAxle, new THREE.CylinderGeometry(0.014, 0.014, 2 * KX - 0.1, 12), M.steelDark);
    tie.rotation.z = Math.PI / 2;
    tie.position.set(0, y - 0.03, z - 0.17);
    // leaf springs over the tubes (spring over axle), clamped by U-bolts
    const leafF = leafGeo(1.2, 0.065, 0.032, 0.06);
    for (const sx of [-1, 1]) {
      const lf = tag(add(frontAxle, leafF, M.iron), 'leaf');
      lf.position.set(sx * 0.5, y + 0.05, z);
      const pad = tag(add(frontAxle, new THREE.BoxGeometry(0.08, 0.02, 0.14), M.iron), 'leaf');
      pad.position.set(sx * 0.5, y + 0.1, z);
      for (const dz of [-0.045, 0.045]) {
        for (const dx of [-0.035, 0.035]) {
          const ub = tag(add(frontAxle, new THREE.BoxGeometry(0.012, 0.16, 0.012), M.steelDark), 'leaf');
          ub.position.set(sx * 0.5 + dx, y + 0.03, z + dz);
        }
      }
    }
    tag(fl, 'fPinFlange');
    tag(cross, 'fCrossPin');
    diffDetail({host: frontAxle, y, z, s: -1, rx: -0.04, cx: 0.03, pin, ring, pre: 'f', px: dx, py: L.fPinionY});
    tag(pin, 'fPinion');
    tag(rb, 'fRing');
    tag(teeth, 'fRing');
    tag(ring, 'fDiffCase');
    for (const ax of axles) tag(ax, 'cvShaft');
    tag(tie, 'tieRod');
    tag(tL, 'fHousing');
    tag(tR, 'fHousing');
    tag(banjo, 'fHousing');
    tag(frontAxle, 'frontDiff');
    Object.assign(FA, {pin, ring, axles});
    anchor(frontAxle, 'frontDiff', dx + 0.14, y + 0.12, z - 0.04);
    anchor(frontAxle, 'cv', KX - 0.02, y - 0.09, z);
    anchor(frontAxle, 'cvShaft', dx - 0.45, y + 0.045, z);
    anchor(frontAxle, 'knuckle', -KX, y + 0.1, z + 0.02);
    anchor(frontAxle, 'fHousing', -0.1, y - 0.05, z + 0.02);
  }

  // ============================================================ wheel ends: wheel, hub, bearings, brake, lock, axle end
  const wheels = (S.wheels = new THREE.Group());
  root.add(wheels);
  const WH = [];
  for (const [name, sx, z, front] of [['FL', -1, L.ZF, true], ['FR', 1, L.ZF, true], ['RL', -1, L.ZR, false], ['RR', 1, L.ZR, false]]) {
    const we = buildWheelEnd({front, M, HOUSE});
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
    // bonnet and grille, the cab with its glasshouse (four doors), the bed and tailgate: 4.69 m over all
    gm(profile([[2.12, 0.58], [2.12, 0.98], [0.95, 1.05], [0.95, 0.58]], 1.66));
    gm(profile([[0.95, 0.58], [0.95, 1.05], [0.5, 1.6], [0.25, 1.79], [-0.78, 1.79], [-0.9, 1.1], [-0.9, 0.58]], 1.66));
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
  const SUBS = ['engine', 'clutch', 'gearbox', 'transfer', 'rearProp', 'rearAxle', 'frontProp', 'frontAxle', 'w:FL', 'w:FR', 'w:RL', 'w:RR'];
  // the power-flow glow: an emissive tint on every turning member of the active path (set per frame)
  const flowMats = [M.gear, M.steel, M.steelDark, M.brass];
  const base = new Map(flowMats.map((m) => [m, m.emissive.clone()]));

  // what a click may land on: every tagged mesh except the glass liners; grouped by key for the label points
  const pickables = [];
  const byPart = {};
  root.traverse((m) => {
    if (!m.isMesh || !m.userData.part || m.material === M.glass) return;
    pickables.push(m);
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
   *      solo (subsystem name or null), fade (0..1 how far the rest has gone), flow (0..1), explode (0..1), hubLock (0..1)}
   */
  const update = (st) => {
    for (const m of ghosted) m.material = m.userData.mat0;
    ghosted.clear();
    for (const m of litParts) m.material = m.userData.mat0;
    litParts.clear();
    const A = st.angles;
    const ex = st.explode ?? 0;
    const lay = (a) => smoother((ex - a) / 0.5);
    // explode: each subsystem leaves along its own axis, the farthest first
    S.engine.position.set(0, 0, 0.55 * lay(0.1));
    S.clutch.position.set(0, 0, 0.3 * lay(0.2));
    S.gearbox.position.set(0, 0, 0);
    S.transfer.position.set(0, 0, -0.32 * lay(0.2));
    S.rearProp.position.set(0, -0.22 * lay(0.25), -0.5 * lay(0.1));
    S.rearAxle.position.set(0, -0.0, -0.75 * lay(0));
    S.frontProp.position.set(0.35 * lay(0.3), -0.25 * lay(0.3), 0);
    S.frontAxle.position.set(0, 0, 0.75 * lay(0));
    S.frame.position.set(0, 0.55 * lay(0), 0);
    S.body.position.set(0, 0.9 * lay(0), 0);
    for (const w of WH) w.g.position.set(w.sx * ((w.front ? L.XF : L.XR) + 0.45 * lay(0.05)), L.TR, w.front ? L.ZF + 0.75 * lay(0) : L.ZR - 0.75 * lay(0));
    // the wheel ends' housings follow the glass too; the lock state is the front hubs'
    const lock = st.hubLock ?? (st.hubs === 'LOCK' ? 1 : 0);

    // ---- engine: the crank clockwise from the front, pistons from the slider-crank
    const eu = S.engine.userData;
    const th = A.crank;
    eu.crank.rotation.z = -th;
    for (const p of eu.pistons) {
      // the crank group turns by -th about z, so a pin set at phase ph sits at (r sin a, r cos a), a = th + ph
      const a = th + p.ph;
      const px = E.r * Math.sin(a);
      const py = E.r * Math.cos(a);
      const s = py + Math.sqrt(E.rod * E.rod - px * px);
      p.pg.position.set(0, L.crankY + s, p.z);
      // the rod from the crank pin to the piston pin
      p.rod.position.set(px / 2, L.crankY + (py + s) / 2, p.z);
      p.rod.rotation.z = Math.atan2(s - py, -px) - Math.PI / 2;
      const len = Math.hypot(s - py, px);
      p.beam.scale.y = len;
      p.big.position.y = -len / 2;
    }
    // the fixed webs turn with the crank group already; pins too
    eu.fanG.rotation.z = -th * 1.0;

    // ---- clutch: flywheel and pressure plate with the crank, the disc with the input shaft; released, the plate
    // backs off and the disc floats clear (the gap exaggerated so it reads)
    const cu = S.clutch.userData;
    cu.fly.rotation.z = -A.crank;
    cu.pp.rotation.z = -A.crank;
    cu.disc.rotation.z = -A.input;
    const rel = 1 - (st.clutch ?? 1);
    cu.disc.position.z = L.blockRear - 0.048 - 0.012 * rel;
    cu.pp.position.z = L.blockRear - 0.07 - 0.024 * rel;
    cu.bearing.position.z = L.blockRear - 0.11 + 0.02 * rel;

    // ---- gearbox
    GBX.input.rotation.z = -A.input;
    GBX.counter.rotation.z = -A.counter;
    GBX.main.rotation.z = -A.main;
    for (const g of [1, 2, 3, 5, 'R']) GBX.free[g].fg.rotation.z = -A.free[g] + A.main; // free gears turn at their own speed (the group is inside main)
    GBX.idler.rotation.z = A.counter * (GB.pairs.R[0] / 18);
    // sleeves: s34 forward for 4th (locks the input gear), back for 3rd; s12 forward for 2nd, back for 1st; s5R forward for R, back for 5th
    const g = st.gear;
    const sl = (k, dir) => (GBX.sleeves[k].position.z = GZ[k] + dir * 0.02);
    sl('s34', g === 4 ? 1 : g === 3 ? -1 : 0);
    sl('s12', g === 2 ? 1 : g === 1 ? -1 : 0);
    sl('s5R', g === 'R' ? 1 : g === 5 ? -1 : 0);
    for (const k in GBX.sleeves) GBX.sleeves[k].rotation.z = 0;

    // ---- transfer
    TCX.out.rotation.z = -A.out;
    TCX.lowG.rotation.z = -A.tLow + A.out;
    TCX.tCounter.rotation.z = -A.tCounter;
    TCX.driveG.rotation.z = -A.front + A.out;
    TCX.fIdler.rotation.z = -A.fIdler;
    TCX.fOut.rotation.z = -A.front;
    const low = st.range === '4L';
    TCX.hlSleeve.position.z = TZ.sHL + (low ? -0.02 : 0.02);
    const fourWD = st.range !== '2H';
    TCX.fwSleeve.position.z = TZ.s4 + (fourWD ? -0.022 : 0.0);

    // ---- propshafts
    RP.s1.spin.rotation.z = A.rearProp;
    RP.s2.spin.rotation.z = A.rearProp;
    FP.s.spin.rotation.z = A.frontProp;

    // ---- rear axle: the pinion with the shaft, the ring with the wheels, the shafts with the wheels
    RA.pin.rotation.z = A.rearProp;
    RA.ring.rotation.x = A.wheel;
    for (const ax of RA.axles) ax.rotation.x = A.wheel;
    // spiders only turn on their pins with a speed difference; straight ahead they ride with the case
    for (const sp of RA.spiders) sp.rotation.z = A.spider ?? 0;

    // ---- front axle: the pinion with the front shaft; ring, case and axle shafts with the hubs only while the
    // hubs are locked (axleF, integrated from the cascade), the wheels always
    FA.pin.rotation.z = A.frontProp;
    FA.ring.rotation.x = A.axleF ?? 0;
    for (const ax of FA.axles) ax.children.forEach((m) => (m.rotation.x = A.axleF ?? 0));

    // ---- wheel ends: spin with the wheels (the axle parts with the front axle shafts), the picked one explodes,
    // brakes, locks and lights the part asked for
    const sel = st.wheelSel ?? null;
    for (const w of WH) {
      const hl = (st.wheelParts && st.wheelParts[w.name]) || [];
      w.we.update({
        spin: w.front ? A.wheelF : A.wheel,
        axleSpin: A.axleF ?? 0,
        explode: w.name === sel ? st.wheelExplode ?? 0 : 0,
        brake: st.brake ?? 0,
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
    if (!o) return null;
    o.getWorldPosition(tmp);
    return [tmp.x, tmp.y, tmp.z];
  };
  return {root, update, at, partAt, meshesOf, keysOf, pickables, anchors, S, M, HOUSE, aoSkip, WH, GBX, TCX, RA, FA, RP, FP, E, cylZ, deck, hits: WH.map((w) => ({name: w.name, meshes: w.we.hit}))};
}
