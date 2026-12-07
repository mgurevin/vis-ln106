// The LN106's windshield wiper and washer, part by part (LHD: the driver on the left, x negative): the wiper lever on the
// combination switch (the column's right stalk), the switch body under the column covers with its lead down to the
// junction block, the WIPER 20 A fuse there (fusebox.js draws it), the motor wire out through the cowl grommet and along the firewall top to
// the two-speed motor bolted to the passenger-side firewall under the cowl, its earth, the crank arm, the two link rods
// to the two pivot shafts in the cowl panel, the arms and blades on the glass; the washer jar and pump at the left
// front (the battery has the right front corner), the pump's wire, the hose to the two cowl nozzles. Frame: the truck's (+x right, +y up, +z forward); the
// mechanism is built in a "glass frame" GF whose axes are u = x across, v = up the windshield, n = out of the glass, so
// the pivots turn about n like the real shafts. update(st) runs the four-bar from st.driver (ign, wiper, washT): the
// crank turns at the motor's speed, the right pivot lever rocks through ~94°, the parallel rod carries the left pivot
// with it, the arms follow their shafts; switched off, the motor runs on to the park contact and stops with the arms
// down; INT fires a sweep every few seconds (the relay sits inside the switch); a wash runs the pump 1.5 s, sprays the
// nozzles and gives three sweeps after it. The electric traces (yellow) show the fuse's feed to the switch, the switch's
// +1/+2 output out to the motor, the earth and the pump's W wire while each carries current. Part numbers in
// wiper-info.js. Sweep angle, arm length and motor speeds are not published for the LN106: ~94°, 360 mm and 45/65 rpm are
// typical figures (see the cards); the blades are the catalogue's 425 mm (17 in).
import * as THREE from 'three';
import {ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';
import {JB_WIRE} from './fusebox.js';

const V3 = THREE.Vector3;
const X = new V3(1, 0, 0);
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);
const D2R = Math.PI / 180;
const TAU = Math.PI * 2;

// key, Turkish name, English name; from the lever through the wiring to the blades, then the washer
export const WIPER_PARTS = [
  ['stalk', 'Silecek kolu: kombine şalterin sağ kolu · KAPALI · ARALIKLI · YAVAŞ · HIZLI; kendine çek: yıkayıcı', 'Wiper lever: the combination switch\'s right stalk · OFF · INT · LOW · HIGH; pull toward you: washer'],
  ['combSwitch', 'Silecek-yıkayıcı şalteri (kombine şalter gövdesinde, kolon kapağı içinde) ve içindeki aralıklı silme rölesi', 'Wiper & washer switch (on the combination switch body, inside the column cover) & its built-in intermittent relay'],
  ['switchLead', 'Şalter soketi ve kablosu: kolon boyunca bağlantı bloğuna', 'Switch connector & lead: down the column to the junction block'],
  ['motorWire', 'Silecek motoru kablosu: bağlantı bloğundan geçiş lastiğiyle motor bölmesine, torpido duvarı üstünden motora', 'Wiper motor wire: junction block, out through the cowl grommet, along the firewall top to the motor'],
  ['motor', 'Silecek motoru: iki hızlı DC motor, sonsuz vidalı redüktör ve park kontağı (torpido duvarı, sağ, kaput arkası altında)', 'Wiper motor: two-speed DC motor, worm reduction gear & park contact (firewall, right, under the cowl)'],
  ['ground', 'Motor topraklaması: gövde cıvatası ve toprak kablosu (torpido duvarı, sağ)', 'Motor earth: body bolt & earth wire (firewall, right)'],
  ['crank', 'Motor krank kolu (çıkış dişlisinin milinde) ve bilyalı pimi', 'Motor crank arm (on the output gear\'s shaft) & ball stud'],
  ['linkRod1', 'Bağlantı çubuğu No.1: krank kolundan sağ mil koluna', 'Link rod No.1: crank arm to the right pivot lever'],
  ['pivotR', 'Sağ silecek mili: burç gövdesi, kolu ve pimi (kaput arkası panelde)', 'Right wiper pivot: bushing body, lever & pin (in the cowl panel)'],
  ['linkRod2', 'Bağlantı çubuğu No.2: sağ milden sol mile (paralel çubuk)', 'Link rod No.2: right pivot to the left pivot (parallel rod)'],
  ['pivotL', 'Sol silecek mili: burç gövdesi, kolu ve pimi', 'Left wiper pivot: bushing body, lever & pin'],
  ['armR', 'Sağ silecek kolu, başlık kapağı ve somunu', 'Right wiper arm, head cap & nut'],
  ['armL', 'Sol (sürücü) silecek kolu, başlık kapağı ve somunu', 'Left (driver\'s) wiper arm, head cap & nut'],
  ['bladeR', 'Sağ süpürge: çerçeve ve lastiği (425 mm)', 'Right wiper blade: frame & rubber (425 mm)'],
  ['bladeL', 'Sol süpürge: çerçeve ve lastiği (425 mm)', 'Left wiper blade: frame & rubber (425 mm)'],
  ['washerTank', 'Yıkayıcı deposu (jar), kapağı ve pompası (motor bölmesi sağ ön köşe, akünün önünde; 1995 LN106 LHD fotoğrafı)', 'Washer jar, cap & motor-pump (engine room right front corner, ahead of the battery; 1995 LN106 LHD photo)'],
  ['washerWire', 'Yıkayıcı pompası kablosu: şalterin W ucundan geçiş lastiği, torpido duvarı ve sağ çamurluk boyunca pompaya', 'Washer pump wire: from the switch\'s W terminal through the grommet, along the firewall and the right apron to the pump'],
  ['washerHose', 'Yıkayıcı hortumları ve T bağlantısı: pompadan sağ çamurluk boyunca kaput arkası memelerine', 'Washer hoses & 3-way joint: pump along the right apron to the cowl nozzles'],
  ['nozzles', 'Yıkayıcı memeleri (2, kaput arkası panelde)', 'Washer nozzles (2, on the cowl panel)'],
];
export const WIPER_MODES = ['OFF', 'INT', 'LO', 'HI'];
export const WIPER_TXT = {OFF: ['KAPALI', 'OFF'], INT: ['ARALIKLI', 'INT'], LO: ['YAVAŞ', 'LOW'], HI: ['HIZLI', 'HIGH']};
// crank rpm = sweeps/min on LO and HI, the INT pause, the pump's run and the sweeps after it, the blade and the arm
export const WIPER_SPEC = {lo: 45, hi: 65, int: 4.0, wash: 1.5, afterWash: 3, blade: 0.425, arm: 0.36};

/**
 * M: the truck's materials (new ones are added); add: the truck's mesh helper; aoSkip: meshes the AO pass leaves out;
 * L: the layout. Returns {root, parts, byKey, update, state}.
 */
export function buildWiper({M, add, aoSkip, L}) {
  const names = Object.fromEntries(WIPER_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.enWire ||= new THREE.MeshStandardMaterial({color: '#3a3b3f', roughness: 0.85, metalness: 0});
  M.enBatt ||= new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.55, metalness: 0.05});
  M.wpArm ||= new THREE.MeshStandardMaterial({color: '#1a1b1e', roughness: 0.55, metalness: 0.35}); // black painted arms and blade frames
  M.wpRubber ||= new THREE.MeshStandardMaterial({color: '#0c0c0e', roughness: 0.95, metalness: 0});
  M.wpTank ||= new THREE.MeshStandardMaterial({color: '#e3e9ec', roughness: 0.5, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false});
  M.wpFluid ||= new THREE.MeshStandardMaterial({color: '#2f9ae0', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.6, depthWrite: false});
  M.wpFuse ||= new THREE.MeshStandardMaterial({color: '#e9c21e', roughness: 0.5, metalness: 0}); // a 20 A blade fuse is yellow
  M.wpHose ||= new THREE.MeshStandardMaterial({color: '#3e4046', roughness: 0.9, metalness: 0});

  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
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
  const box = (parent, w, h, d, mat, x, y, z, cast = true) => place(add(parent, new THREE.BoxGeometry(w, h, d), mat, cast), x, y, z);
  const bar = (parent, a, b, r, mat = M.steelDark, seg = 12) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    return m;
  };
  const tube = (parent, pts, r, mat = M.enWire, seg = 8) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, Math.max(32, pts.length * 12), r, seg, false), mat);
  };
  const ringAt = (parent, p, dir, r, w, t = 0.004, mat = M.steelDark) => {
    const m = add(parent, ringZ(r, r + t, w, 24), mat);
    m.position.set(...p);
    m.quaternion.setFromUnitVectors(Z, new V3(...dir).normalize());
    return m;
  };
  // cylinders along a group's local axes: cz along z (the glass normal in GF), cx along x
  const cz = (parent, r, len, mat, x, y, z, seg = 16) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat);
    m.rotation.x = Math.PI / 2;
    return place(m, x, y, z);
  };
  const cx = (parent, r, len, mat, x, y, z, seg = 20) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat);
    m.rotation.z = Math.PI / 2;
    return place(m, x, y, z);
  };
  const hex = (parent, r, len, mat, x, y, z) => cz(parent, r, len, mat, x, y, z, 6);
  // a rod whose ends move: set(a, b) re-aims a unit cylinder between two points of the parent's frame
  const link = (parent, r, mat) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, 1, 10), mat);
    const A = new V3();
    const d = new V3();
    return {
      m,
      set(a, b) {
        A.set(...a);
        d.set(...b).sub(A);
        m.position.copy(A).addScaledVector(d, 0.5);
        m.scale.set(1, d.length(), 1);
        m.quaternion.setFromUnitVectors(Y, d.normalize());
      },
    };
  };

  // ============================================================ the geometry that places everything
  // the column (steering.js / dash.js): the wheel's centre, the firewall end, a point along it
  const W = new V3(-0.45, 1.05, 0.4);
  const F = new V3(-0.45, 0.8, 0.95);
  const U = F.clone().sub(W).normalize();
  const along = (s) => W.clone().addScaledVector(U, s);
  const theta = Math.atan2(-U.y, U.z); // the column's pitch about x
  const J = new V3(...JB_WIRE); // junction block No.1's connectors at the left kick panel (fusebox.js)
  const G = new V3(-0.58, 1.12, 0.95); // the cowl grommet (dash.js)
  // the glass frame: origin at the windshield's base line on the centreline (truck.js's cab profile: the cowl at the
  // dash deck's height, the glass up to the roof at z 0.5, y 1.6), u across, v up the glass, n out of it
  const B0 = new V3(0, 1.17, 0.95);
  const VV = new V3(0, 0.43, -0.45).normalize();
  const NN = new V3(0, 0.45, 0.43).normalize();
  const GF = new THREE.Group();
  GF.position.copy(B0);
  GF.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, VV, NN));
  root.add(GF);
  const gw = (u, v, n) => B0.clone().addScaledVector(X, u).addScaledVector(VV, v).addScaledVector(NN, n).toArray(); // glass → truck
  // the mechanism, in glass coordinates: the pivots just under the glass base in the cowl panel, the motor's output
  // shaft on the right under the cowl, the lever plane behind the cowl skin
  const PV = -0.05; // the pivots' v: in the cowl panel, just below the glass
  const PR = {x: 0.2, y: PV}; // the right (passenger) pivot
  const PL = {x: -0.44, y: PV}; // the left (driver's) pivot
  const MC = {x: 0.5, y: -0.11}; // the motor's output shaft
  const LEV = 0.055; // the pivot levers
  const CR = 0.04; // the crank's throw
  const NL = -0.02; // the levers' and the crank's plane (n)
  const N1 = -0.03; // link rod No.1's plane
  const N2 = -0.01; // link rod No.2's plane
  const LAM_PARK = -135 * D2R; // the right lever at park: hanging down-left, the crank and rod No.1 in line
  const QP = {x: PR.x + LEV * Math.cos(LAM_PARK), y: PR.y + LEV * Math.sin(LAM_PARK)};
  const CPL = Math.hypot(QP.x - MC.x, QP.y - MC.y) - CR; // rod No.1: the crank pin points at the lever pin at park
  const PHI_PARK = Math.atan2(QP.y - MC.y, QP.x - MC.x);
  const ALPHA_PARK = 6 * D2R; // the arms' angle above the base line at park
  const ARM = WIPER_SPEC.arm;
  const BLADE = WIPER_SPEC.blade;
  const NA = 0.048; // the arms' plane over the glass
  const NB = 0.024; // the blades'
  // the crank-rocker: the crank pin at phi, the right lever's angle and pin
  const solve = (phi) => {
    const cxp = MC.x + CR * Math.cos(phi);
    const cyp = MC.y + CR * Math.sin(phi);
    const dx = cxp - PR.x;
    const dy = cyp - PR.y;
    const d = Math.hypot(dx, dy);
    const x = (LEV * LEV - CPL * CPL + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, LEV * LEV - x * x));
    const ex = dx / d;
    const ey = dy / d;
    const qx = PR.x + x * ex + h * ey; // of the two crossings, the lower: the lever hangs below the line to the crank
    const qy = PR.y + x * ey - h * ex;
    return {cx: cxp, cy: cyp, qx, qy, lam: Math.atan2(qy - PR.y, qx - PR.x)};
  };

  // ============================================================ the lever and the switch on the column
  const SB = along(0.09).add(new V3(0.03, 0.032, 0)); // the stalk's root on the cover's upper right flank
  const SD = new V3(0.93, 0.12, -0.35).normalize(); // out to the right and back toward the driver
  let stalkG;
  let SW_LEAD;
  {
    const sp = part('stalk', root, [0.25, 0.15, 0], [...SB.clone().addScaledVector(SD, 0.08).toArray()]);
    sp.position.copy(SB);
    stalkG = new THREE.Group();
    sp.add(stalkG);
    bar(stalkG, [0, 0, 0], SD.clone().multiplyScalar(0.11).toArray(), 0.0065, M.gbPlastic, 14); // the lever
    bar(stalkG, SD.clone().multiplyScalar(-0.004).toArray(), SD.clone().multiplyScalar(0.022).toArray(), 0.011, M.gbPlastic, 14); // its root boss out of the cover
    place(add(stalkG, new THREE.SphereGeometry(0.012, 18, 12), M.gbPlastic), ...SD.clone().multiplyScalar(0.112).toArray()); // the knob
    const sw = part('combSwitch', root, [0.15, 0.25, 0], [...along(0.095).add(new V3(0, 0.03, 0)).toArray()]);
    const sb = box(sw, 0.044, 0.024, 0.03, M.gbPlastic, 0, 0, 0); // the switch body on the column, under the cover
    sb.position.copy(along(0.095)).add(new V3(0, 0.028, 0));
    sb.rotation.x = theta;
    const ry = box(sw, 0.02, 0.012, 0.016, M.enBatt, 0, 0, 0); // the intermittent relay's can on its back
    ry.position.copy(along(0.118)).add(new V3(0.012, 0.03, 0));
    ry.rotation.x = theta;
    const SC = along(0.12).add(new V3(-0.012, 0.03, 0)); // the connector
    const sl = part('switchLead', root, [-0.2, 0.3, 0], [-0.5, 1.09, 0.63]);
    const cn = box(sl, 0.02, 0.012, 0.016, M.gbPlastic, 0, 0, 0);
    cn.position.copy(SC);
    cn.rotation.x = theta;
    SW_LEAD = [SC.toArray(), along(0.2).add(new V3(-0.02, 0.05, 0)).toArray(), [-0.5, 1.08, 0.63], [-0.6, 1.05, 0.7], [-0.67, 1.065, 0.76], J.toArray()]; // the lead down the column's upper left to the block
    tube(sl, SW_LEAD, 0.0045);
  }

  // ============================================================ the fuse at the junction block, the motor wire, the earth
  const MW = [J.toArray(), [-0.69, 1.095, 0.86], [-0.625, 1.115, 0.925], [-0.58, 1.124, 0.953], [-0.57, 1.132, 0.962], [-0.5, 1.116, 0.967], [-0.44, 1.108, 0.967], [-0.3, 1.104, 0.976], [-0.21, 1.077, 1.0], [-0.1, 1.107, 0.975], [0.2, 1.107, 0.97], [0.42, 1.1, 0.975], gw(0.47, -0.068, -0.024)]; // to the connector on the gear housing's front
  const GB = [0.56, 1.04, 0.955]; // the earth bolt on the firewall
  const GND = [gw(0.5, -0.16, -0.03), [0.55, 1.03, 1.04], [0.555, 1.0, 1.0], [0.56, 1.02, 0.962], [GB[0], GB[1], GB[2] + 0.004]]; // from the gear housing's lower lug, under the can, up to the bolt
  {
    const mw = part('motorWire', root, [0, 0.4, 0.1], [0.05, 1.12, 0.975]);
    tube(mw, MW, 0.004);
    for (const [p, dir] of [[[-0.4, 1.127, 0.977], [1, 0.05, -0.1]], [[0.05, 1.107, 0.972], [1, 0, 0]], [[0.33, 1.1, 0.973], [1, -0.1, 0]]]) ringAt(mw, p, dir, 0.005, 0.005, 0.0025, M.kFrame); // clips to the harness
    const gd = part('ground', root, [0.25, -0.1, 0.1], [0.56, 0.945, 0.98]);
    tube(gd, GND, 0.0035);
    hex(gd, 0.005, 0.006, M.steelDark, GB[0], GB[1], GB[2] + 0.006); // the bolt's head
    ringAt(gd, [GB[0], GB[1], GB[2] + 0.003], [0, 0, 1], 0.0045, 0.0025, 0.0035, M.steel); // the eyelet under it
  }

  // ============================================================ the motor, crank and rods, in the glass frame
  const rod1 = {};
  const rod2 = {};
  let crankG;
  {
    const mo = part('motor', GF, [0.25, -0.2, 0.1], [MC.x + 0.06, MC.y, -0.02]);
    cz(mo, 0.042, 0.028, M.enBatt, MC.x, MC.y, -0.044, 28); // the round gear housing
    for (const a of [1.0, 3.1, 5.2]) box(mo, 0.016, 0.012, 0.006, M.enBatt, MC.x + Math.cos(a) * 0.05, MC.y + Math.sin(a) * 0.05, -0.058); // its three mounting lugs
    cz(mo, 0.03, 0.006, M.enBatt, MC.x, MC.y, -0.031, 24); // its round cover
    cz(mo, 0.01, 0.01, M.steelDark, MC.x, MC.y, -0.027); // the output shaft's boss
    cx(mo, 0.031, 0.075, M.gbPlastic, MC.x + 0.075, MC.y, -0.044, 24); // the motor can
    cx(mo, 0.024, 0.012, M.enBatt, MC.x + 0.118, MC.y, -0.044, 20); // its end cap
    box(mo, 0.1, 0.085, 0.004, M.kFrame, MC.x + 0.01, MC.y, -0.061); // the bracket plate to the firewall
    for (const [bx, by] of [[-0.035, 0.035], [0.055, 0.035], [-0.035, -0.035], [0.055, -0.035]]) hex(mo, 0.004, 0.006, M.steelDark, MC.x + 0.01 + bx, MC.y + by, -0.056);
    box(mo, 0.018, 0.014, 0.012, M.gbPlastic, 0.47, MC.y + 0.03, -0.024); // the connector on the housing's front
    const ck = part('crank', GF, [0.12, -0.25, 0], [MC.x, MC.y, -0.005]);
    crankG = new THREE.Group();
    crankG.position.set(MC.x, MC.y, NL);
    ck.add(crankG);
    box(crankG, CR, 0.012, 0.004, M.steelDark, CR / 2, 0, 0); // the crank arm
    hex(crankG, 0.006, 0.006, M.steelDark, 0, 0, 0.004); // its nut on the shaft
    cz(crankG, 0.005, 0.028, M.steel, CR, 0, 0, 12); // the ball stud
    place(add(crankG, new THREE.SphereGeometry(0.0055, 12, 8), M.steel), CR, 0, N1 - NL);
    const r1 = part('linkRod1', GF, [0, -0.3, -0.05], [(MC.x + PR.x) / 2, -0.07, N1]);
    rod1.l = link(r1, 0.0045, M.steelDark);
    const r2 = part('linkRod2', GF, [0, -0.35, 0.05], [(PR.x + PL.x) / 2, -0.07, N2]);
    rod2.l = link(r2, 0.0045, M.steelDark);
  }

  // ============================================================ the pivots, arms and blades
  const levers = {};
  const arms = {};
  const blades = {};
  const pivot = (key, P, side) => {
    const pv = part(key, GF, [0, -0.15, 0.15], [P.x, P.y, 0.03]);
    cz(pv, 0.006, 0.077, M.steel, P.x, P.y, 0.0115); // the shaft, from the nut under the lever through the cowl to the arm head
    cz(pv, 0.014, 0.034, M.iron, P.x, P.y, 0.003, 20); // the bushing body
    box(pv, 0.05, 0.026, 0.003, M.kFrame, P.x, P.y, 0.02); // its flange under the cowl skin
    ringAt(pv, [P.x, P.y, 0.033], [0, 0, 1], 0.009, 0.005, 0.004, M.rubber); // the grommet in the skin
    const lv = new THREE.Group();
    lv.position.set(P.x, P.y, NL);
    pv.add(lv);
    box(lv, LEV, 0.012, 0.004, M.steelDark, LEV / 2, 0, 0); // the lever
    cz(lv, 0.005, side === 'L' ? 0.016 : 0.028, M.steel, LEV, 0, side === 'L' ? 0.006 : 0, 12); // its pin: through both rod planes on the right, only up to rod No.2's on the left (the booster is just below)
    hex(lv, 0.007, 0.005, M.steelDark, 0, 0, -0.004); // the nut on the shaft's end
    levers[side] = lv;
    const am = part(`arm${side}`, GF, [0, 0.1, 0.3], [P.x + 0.18, P.y + 0.02, NA]);
    const ag = new THREE.Group();
    ag.position.set(P.x, P.y, NA);
    am.add(ag);
    cz(ag, 0.013, 0.02, M.wpArm, 0, 0, 0, 16); // the head cap over the nut
    hex(ag, 0.007, 0.006, M.steelDark, 0, 0, 0.012);
    box(ag, 0.3, 0.012, 0.005, M.wpArm, 0.17, 0, -0.004); // the arm's main section
    box(ag, 0.09, 0.008, 0.004, M.wpArm, 0.335, 0, -0.009); // the retainer section, thinner
    box(ag, 0.022, 0.009, 0.016, M.wpArm, ARM + 0.005, 0, -0.016); // the hook down to the blade
    arms[side] = ag;
    const bl = part(`blade${side}`, GF, [0, 0.2, 0.45], [P.x + ARM, P.y + 0.02, NB]);
    const bg = new THREE.Group();
    bg.position.set(P.x, P.y, NB);
    bl.add(bg);
    box(bg, BLADE, 0.01, 0.005, M.wpArm, ARM, 0, 0); // the frame
    for (const dx of [-0.11, 0.11]) box(bg, 0.03, 0.012, 0.006, M.wpArm, ARM + dx, 0, -0.003); // the claws
    box(bg, BLADE, 0.0035, 0.012, M.wpRubber, ARM, 0, -0.008); // the rubber
    blades[side] = bg;
  };
  pivot('pivotR', PR, 'R');
  pivot('pivotL', PL, 'L');

  // ============================================================ the washer: jar and pump, wire, hoses, nozzles
  const PUMP = [0.6, 0.855, 1.967]; // the jar at the right front corner ahead of the battery (engine.js), as the 1995 LN106 LHD and the RHD photos show
  const WW = [J.toArray(), [-0.69, 1.09, 0.86], [-0.625, 1.11, 0.925], [-0.58, 1.12, 0.953], [-0.57, 1.128, 0.962], [-0.5, 1.112, 0.966], [-0.44, 1.104, 0.966], [-0.3, 1.1, 0.976], [-0.1, 1.099, 0.975], [0.2, 1.099, 0.97], [0.4, 1.113, 0.966], [0.48, 1.133, 0.963], [0.6, 1.133, 0.963], [0.63, 1.103, 0.983], [0.645, 1.023, 1.098], [0.67, 0.994, 1.2], [0.69, 0.955, 1.45], [0.69, 0.945, 1.7], [0.67, 0.91, 1.88], [0.625, 0.885, 1.98]]; // with the cowl wire to the grommet, along the firewall with the main wire, forward along the right apron outboard of the battery
  const HOSE = [[0.644, 0.85, 1.975], [0.67, 0.86, 1.97], [0.705, 0.9, 1.87], [0.725, 0.95, 1.6], [0.725, 0.985, 1.3], [0.71, 1.02, 1.08], [0.65, 1.09, 1.03], [0.5, 1.13, 1.02], [0, 1.13, 1.02]];
  const TJ = [0, 1.13, 1.02]; // the 3-way joint under the cowl
  const NZ = [-0.3, 0.3].map((u) => ({u, w: gw(u, PV - 0.03, 0.033)})); // ahead of the parked arms
  {
    const wt = part('washerTank', root, [0.3, 0.2, 0.3], [0.62, 0.98, 1.9]);
    box(wt, 0.09, 0.19, 0.1, M.wpTank, 0.62, 0.935, 1.9, false); // the jar, tall and narrow
    box(wt, 0.08, 0.14, 0.09, M.wpFluid, 0.62, 0.9, 1.9, false); // the fluid in it
    place(add(wt, new THREE.CylinderGeometry(0.016, 0.016, 0.012, 20), M.wpTank), 0.64, 1.036, 1.87); // the neck
    place(add(wt, new THREE.CylinderGeometry(0.02, 0.02, 0.008, 20), M.gbPlastic), 0.64, 1.046, 1.87); // the cap
    const pm = add(wt, new THREE.CylinderGeometry(0.013, 0.013, 0.034, 16), M.gbPlastic); // the motor-pump on the jar's front
    pm.rotation.x = Math.PI / 2;
    pm.position.set(...PUMP);
    bar(wt, [0.612, 0.85, 1.975], [0.646, 0.85, 1.975], 0.004, M.gbPlastic, 10); // its outlet nipple
    box(wt, 0.014, 0.01, 0.012, M.gbPlastic, 0.625, 0.874, 1.982); // its connector
    const ww = part('washerWire', root, [0.1, 0.45, 0.2], [0.68, 1.0, 1.5]);
    tube(ww, WW, 0.003);
    const wh = part('washerHose', root, [0.15, 0.3, 0.3], [0.72, 0.97, 1.4]);
    tube(wh, HOSE, 0.0035, M.wpHose);
    tube(wh, [TJ, [0.3, 1.13, 1.02], NZ[1].w], 0.0035, M.wpHose); // the branch under the cowl to the right nozzle
    tube(wh, [TJ, [-0.3, 1.13, 1.02], NZ[0].w], 0.0035, M.wpHose); // and to the left one
    box(wh, 0.012, 0.012, 0.012, M.gbPlastic, ...TJ); // the 3-way joint
    const nz = part('nozzles', GF, [0, 0.12, 0.25], [0.3, PV + 0.01, 0.05]);
    for (const {u} of NZ) {
      box(nz, 0.016, 0.01, 0.008, M.gbPlastic, u, PV - 0.03, 0.035);
      box(nz, 0.006, 0.004, 0.004, M.steelDark, u, PV - 0.027, 0.04);
    }
  }
  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `v:${p.key}`;
    });
  }

  // ============================================================ the traces: the fuse's feed, the motor's +1/+2, the earth, the pump's W
  const flows = flowSet(root, M, aoSkip);
  const live = []; // {f, on(s) → 0..1}
  const trace = (pts, opts, on) => live.push({f: flows.add('elec', pts, opts), on});
  const rev = (a) => [...a].reverse();
  trace(rev(SW_LEAD), {n: 24, r: 0.0045, speed: 0.3}, (s) => (s.live && (s.running || s.washing) ? 1 : 0)); // fuse → switch
  trace([...SW_LEAD, ...MW.slice(1)], {n: 110, r: 0.0045, speed: 0.3}, (s) => (s.running && !s.hi ? 1 : 0)); // +1: low
  trace([...SW_LEAD, ...MW.slice(1)], {n: 110, r: 0.0045, speed: 0.55}, (s) => (s.running && s.hi ? 1 : 0)); // +2: high
  trace(GND, {n: 10, r: 0.004, speed: 0.3}, (s) => (s.running ? 1 : 0)); // the earth
  trace([...SW_LEAD, ...WW.slice(1)], {n: 130, r: 0.004, speed: 0.4}, (s) => (s.washing ? 1 : 0)); // W: the pump
  // the spray, in the glass frame
  const sprays = flowSet(GF, M, aoSkip);
  const jets = NZ.map(({u}) => {
    const s = Math.sign(u);
    return sprays.add('air', [[u, PV + 0.005, 0.04], [u + s * 0.02, 0.08, 0.1], [u + s * 0.045, 0.24, 0.07], [u + s * 0.06, 0.38, 0.015]], {n: 9, r: 0.0035, speed: 1.6});
  });

  // ============================================================ update
  const tmp = new V3();
  const S = {phi: PHI_PARK, running: false, intNext: 0, runUntil: -99, mode: 'OFF', rpm: 0, alpha: ALPHA_PARK, washing: false, sweeps: 0};
  const ease = {stalk: 0, pull: 0};
  let lastT = null;
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
    const t = st.time ?? 0;
    const dt = lastT == null ? 0.05 : Math.min(0.1, Math.max(0, t - lastT));
    lastT = t;
    const d = st.driver || {};
    const ign = d.ign || 'ON';
    const lv = ign === 'ON' || ign === 'START'; // the WIPER fuse is on IG1: live at ON and START, not at LOCK or ACC
    const mode = WIPER_MODES.includes(d.wiper) ? d.wiper : 'OFF';
    // the washer: the lever pulled (d.wash held, as the cycle does) or a press at d.washT runs the pump WIPER_SPEC.wash s;
    // the wipers run with it and for three sweeps after
    const sinceWash = t - (d.washT ?? -99);
    const washing = lv && (d.wash === true || (sinceWash >= 0 && sinceWash < WIPER_SPEC.wash));
    if (washing) S.runUntil = t + (WIPER_SPEC.afterWash * 60) / WIPER_SPEC.lo;
    const washRun = lv && (washing || t < S.runUntil);
    const hi = lv && mode === 'HI';
    const rpm = hi ? WIPER_SPEC.hi : WIPER_SPEC.lo;
    const w = (rpm / 60) * TAU;
    const rPark = ((S.phi - PHI_PARK) % TAU + TAU) % TAU;
    const atPark = Math.min(rPark, TAU - rPark) < 1e-6; // either side of the rounding error a full turn leaves
    const start = () => {
      S.running = true;
      if (atPark) S.phi = PHI_PARK + TAU * Math.round((S.phi - PHI_PARK) / TAU) + 0.002; // off the park contact, so one full turn follows
    };
    // what wants the motor: LOW or HIGH, the sweeps after a wash, the intermittent relay's pulse; off, it parks
    const wantRun = lv && (mode === 'LO' || mode === 'HI' || washRun);
    if (lv && mode === 'INT') {
      if (!S.running && t >= S.intNext) {
        start();
        S.intNext = t + WIPER_SPEC.int;
      }
    } else S.intNext = t; // entering INT, the first sweep comes at once
    if (wantRun && !S.running) start();
    if (lv && !S.running && !atPark) S.running = true; // the park contact runs the motor to park whenever the key is on
    if (!lv) S.running = false; // key off mid-sweep: the arms stop where they are
    if (S.running) {
      if (wantRun) S.phi += w * dt;
      else {
        const rem = ((PHI_PARK - S.phi) % TAU + TAU) % TAU;
        if (rem <= w * dt + 1e-9) {
          S.phi += rem; // onto the park contact: it opens, the motor stops
          S.running = false;
        } else S.phi += w * dt;
      }
    }
    S.sweeps = Math.floor((S.phi - PHI_PARK + 1e-6) / TAU);
    // the four-bar: crank → rod No.1 → right lever; rod No.2 carries the left lever in parallel; the arms follow
    const q = solve(S.phi);
    const alpha = q.lam - LAM_PARK + ALPHA_PARK;
    crankG.rotation.z = S.phi;
    levers.R.rotation.z = q.lam;
    levers.L.rotation.z = q.lam;
    for (const side of ['R', 'L']) {
      arms[side].rotation.z = alpha;
      blades[side].rotation.z = alpha;
    }
    rod1.l.set([q.cx, q.cy, N1], [q.qx, q.qy, N1]);
    rod2.l.set([q.qx, q.qy, N2], [PL.x + LEV * Math.cos(q.lam), PL.y + LEV * Math.sin(q.lam), N2]);
    // the stalk: a notch down per position, pulled toward the driver for the washer
    const kk = 1 - Math.exp(-dt / 0.08);
    ease.stalk += (WIPER_MODES.indexOf(mode) * -9 - ease.stalk) * kk;
    ease.pull += ((washing ? 1 : 0) - ease.pull) * kk;
    stalkG.quaternion.setFromAxisAngle(U, ease.stalk * D2R);
    stalkG.position.set(0, 0, -0.012 * ease.pull);
    Object.assign(S, {mode: lv ? mode : 'OFF', rpm: S.running ? rpm : 0, alpha, washing, live: lv});
    // the traces, gated by what carries current, faded with the set-apart
    const s = {live: lv, running: S.running, hi, washing};
    const on = (st.eflow ?? st.flow ?? 0) * (1 - k);
    for (const x of live) x.f.update(t, on * x.on(s), st.k ?? 1);
    for (const j of jets) j.update(t, (washing ? 1 : 0) * (1 - k), 1);
  };
  let state = () => ({mode: S.mode, running: S.running, rpm: S.rpm, alpha: S.alpha, washing: S.washing, sweeps: S.sweeps, live: S.live, sweep: 0});
  // the sweep the geometry gives: the lever's two extremes
  {
    let lo = 1e9;
    let hi = -1e9;
    for (let i = 0; i < 360; i++) {
      const a = solve(PHI_PARK + i * D2R).lam;
      lo = Math.min(lo, a);
      hi = Math.max(hi, a);
    }
    const sweep = hi - lo;
    const st0 = state;
    state = () => ({...st0(), sweep});
  }
  return {root, parts, byKey, update, state};
}
