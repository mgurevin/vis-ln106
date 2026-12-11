// The LN106's steering, part by part (LHD: the wheel, column and gear on the left): the steering wheel with its horn
// pad and nut; the main shaft in the column tube with its covers, the upper bracket and the hole cover where the
// column passes the firewall; the intermediate shaft No.2 with its two universal joints down to the power steering
// gear bolted to the left frame rail (recirculating ball: housing, control valve with the ball nut, sector shaft
// with side cover and adjusting screw); the pitman arm hanging below the gear; the drag link rearward to the left
// knuckle arm; the tie rod with its two ends and clamps between the knuckle arms behind the axle; the steering
// damper between the axle housing and the tie rod; the vane pump on the LEFT of the engine (EPC belt diagram MAB777C) with its
// pulley and V-belt, the reservoir on the left inner fender with its fluid, the suction hose, the pressure line to the gear
// and the return line back to the reservoir; and the speedometer cable from the transfer's driven-gear sleeve
// through the firewall to the combination meter behind the wheel. Frame: the truck's (+x right, +y up, +z forward,
// ground y = 0); every part is a group tagged `s:<key>` with a base position and an explode vector; update(st)
// sets the parts apart with st.explode and poses the whole chain from st.steer (kin.js turnOf): the wheel, main
// shaft, intermediate shaft and worm turn by the steering wheel's angle; the pitman arm swings on the sector shaft
// by the angle the drag link's length demands once the left knuckle has turned; the tie rod carries the left
// knuckle arm's swing to the right knuckle, whose angle the tie rod's length solves (the Ackermann trapezoid).
// The left knuckle's angle is the input (the truck's turn); update returns {dL, dR, alpha, wheel} for the wheel ends.
import * as THREE from 'three';
import {cylY, cylZ, ringZ, smoother} from './gearbox.js';
import {KNUCKLE} from './wheelend.js';
import {flowSet} from './flow.js';
import {pin} from './motion.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const X = new V3(1, 0, 0);
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);
/** p swung about the vertical axis through kp by d (+ right turn), into out */
const swingY = (p, kp, d, out) => {
  const x = p.x - kp.x;
  const z = p.z - kp.z;
  const c = Math.cos(d);
  const sn = Math.sin(d);
  return out.set(kp.x + x * c + z * sn, p.y, kp.z - x * sn + z * c);
};
/** p swung about the x axis through c by a, into out */
const swingX = (p, c, a, out) => {
  const y = p.y - c.y;
  const z = p.z - c.z;
  const co = Math.cos(a);
  const sn = Math.sin(a);
  return out.set(p.x, c.y + y * co - z * sn, c.z + y * sn + z * co);
};

// key, Turkish name, English name; from the wheel down the column to the gear, out to the linkage, then the pump side
export const STEERING_PARTS = [
  ['wheel', 'Direksiyon simidi Ø380', 'Steering wheel Ø380'],
  ['pad', 'Direksiyon göbek pedi (korna), kontak yayı ve simit somunu', 'Steering wheel pad (horn), contact & wheel nut'],
  ['mainShaft', 'Direksiyon ana mili, üst yatağı ve burcu', 'Steering main shaft, upper bearing & bush'],
  ['columnTube', 'Direksiyon kolonu borusu ve alt yatak yuvası', 'Steering column tube & lower bearing housing'],
  ['columnCovers', 'Kolon kapakları, üst ve alt', 'Column covers, upper & lower'],
  ['columnBracket', 'Kolon üst bağlantı braketi (gösterge paneli taşıyıcısına)', 'Column upper mounting bracket (to the dash brace)'],
  ['holeCover', 'Kolon deliği kapağı ve lastiği (torpido duvarı)', 'Column hole cover & seal (firewall)'],
  ['interShaft', 'Ara mil No.2, iki kardan mafsalı ve koruyucusu', 'Intermediate shaft No.2, two universal joints & protector'],
  ['gearBox', 'Hidrolik direksiyon kutusu gövdesi (dolaşan bilyeli)', 'Power steering gear housing (recirculating ball)'],
  ['valveBody', 'Kontrol valfi gövdesi ve bilyeli somun (güç pistonu)', 'Control valve body & ball nut (power piston)'],
  ['sectorShaft', 'Sektör (çapraz) mili, yan kapak ve ayar vidası', 'Sector (cross) shaft, side cover & adjusting screw'],
  ['gearBracket', 'Direksiyon kutusu braketi (sol şasi kuşağına) ve cıvataları', 'Steering gear bracket (to the left rail) & bolts'],
  ['pitmanArm', 'Pitman kolu ve sektör mili somunu', 'Pitman arm & sector shaft nut'],
  ['dragLink', 'Rot (çekme kolu): bilye yuvaları, yayları, tapaları ve toz keçeleri', 'Drag link: ball seats, springs, plugs & dust seals'],
  ['tieRod', 'Rot mili (ara rot borusu)', 'Tie rod (rod)'],
  ['tieRodEnds', 'Rot başları sol/sağ, kelepçeleri ve kale somunları', 'Tie rod ends L/R, clamps & castle nuts'],
  ['damper', 'Direksiyon amortisörü, lastikleri, pulları ve somunları', 'Steering damper, cushions, retainers & nuts'],
  ['psPump', 'Hidrolik direksiyon pompası (kanatlı) ve braketi', 'Power steering vane pump & bracket'],
  ['psPulley', 'Pompa kasnağı, kaması ve V kayışı (krank kasnağından)', 'Pump pulley, key & V-belt (from the crank pulley)'],
  ['psReservoir', 'Hidrolik direksiyon yağ deposu, kapağı ve lastik takozları', 'Power steering reservoir, cap & cushions'],
  ['psFluid', 'Hidrolik direksiyon yağı (ATF Dexron II) · depoda', 'Power steering fluid (ATF Dexron II) · in the reservoir'],
  ['suctionHose', 'Emiş hortumu: depodan pompaya, ve kelepçeleri', 'Suction hose: reservoir to pump, & clamps'],
  ['pressureLine', 'Basınç hattı: pompadan kutuya, hortum + boru, rakorları', 'Pressure line: pump to gear, hose + tube, unions'],
  ['returnLine', 'Dönüş hattı: kutudan depoya, boru + hortumlar, kelepçeleri', 'Return line: gear to reservoir, tube + hoses, clamps'],
  ['speedoCable', 'Kilometre saati teli: transfer kovanından göstergeye', 'Speedometer cable: transfer sleeve to the meter'],
];

/**
 * M, HOUSE: the truck's materials (new ones are added to M); add: the truck's mesh helper; L: the truck's layout
 * (XF, TR, ZF, railX, railY, crankY, blockFront); speedo: the top of the transfer's speedometer driven-gear sleeve;
 * pulley: the crank pulley's centre and radius (the V-belt runs from it).
 * Returns {root, parts, byKey, update}.
 */
export function buildSteering({M, HOUSE, add, aoSkip = null, L, speedo = {x: 0, y: 0.72, z: -0.18}, pulley = {x: 0, y: 0.6, z: 1.7, r: 0.08}}) {
  const names = Object.fromEntries(STEERING_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.stPlastic ||= new THREE.MeshStandardMaterial({color: '#dcdad2', roughness: 0.55, metalness: 0, transparent: true, opacity: 0.6, depthWrite: false});
  M.atf ||= new THREE.MeshPhysicalMaterial({color: '#c0392b', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.6, depthWrite: false});
  M.stBelt ||= new THREE.MeshStandardMaterial({color: '#141516', roughness: 0.95, metalness: 0});
  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  const MOV = {}; // the groups the steering input moves
  const flows = flowSet(root, M, aoSkip);
  const PSF = []; // the power steering fluid traces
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
  /** a cylinder from a to b */
  const bar = (parent, a, b, r, mat = M.steelDark, seg = 12, r2 = r) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r2, r, d.length(), seg), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    return m;
  };
  /** a smooth tube through the points */
  const tube = (parent, pts, r, mat, seg = 8, closed = false) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), closed, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), r, seg, closed), mat);
  };
  /** a hose clamp: a short ring round the hose at p, its axis along the tangent */
  const clamp = (parent, p, dir, r) => {
    const m = add(parent, ringZ(r, r + 0.003, 0.008, 24), M.steelDark);
    m.position.set(...p);
    m.quaternion.setFromUnitVectors(Z, new V3(...dir).normalize());
    return m;
  };
  const hexY = (parent, r, len) => add(parent, cylY(r, len, r, 6), M.steelDark);
  /** a group that turns about the point Q: build in its `inner` with the truck's coordinates */
  const pivotAt = (parent, Q) => {
    const g = new THREE.Group();
    g.position.copy(Q);
    parent.add(g);
    const inner = new THREE.Group();
    inner.position.copy(Q).negate();
    g.add(inner);
    return {g, inner};
  };
  /** a universal joint yoke's two ears at c, reaching along `axis` from the joint's centre, astride `perp` */
  const ears = (parent, c, axis, perp, len = 0.034) => {
    const ax = axis.clone().normalize();
    const pp = perp.clone().normalize();
    const third = new V3().crossVectors(ax, pp).normalize();
    const m = new THREE.Matrix4().makeBasis(pp, third, ax);
    for (const s of [-1, 1]) {
      const e = add(parent, new THREE.BoxGeometry(0.008, 0.024, len), M.steelDark);
      e.position.copy(c).addScaledVector(pp, s * 0.017).addScaledVector(ax, len / 2 - 0.004);
      e.quaternion.setFromRotationMatrix(m);
    }
  };
  /** the joint's cross: two short pins through the centre, one in each yoke's ears */
  const cross = (parent, c, p1, p2) => {
    for (const dir of [p1, p2]) bar(parent, c.clone().addScaledVector(dir, -0.022).toArray(), c.clone().addScaledVector(dir, 0.022).toArray(), 0.0045, M.steel, 10);
    place(add(parent, new THREE.SphereGeometry(0.014, 18, 12), M.steel), ...c.toArray());
  };
  /** a ball socket (the housing a sphere, the stud a short cylinder) */
  const socket = (parent, c, r, stud = null, mat = M.steelDark) => {
    place(add(parent, new THREE.SphereGeometry(r, 24, 16), mat), ...c);
    if (stud) bar(parent, c, stud, r * 0.35, M.steel, 10);
  };

  // ============================================================ the geometry that places everything
  const W = new V3(-0.45, 1.05, 0.4); // wheel centre, between the clutch and brake pedal lines
  const F = new V3(-0.45, 0.8, 0.95); // where the column passes the firewall
  const d = F.clone().sub(W).normalize(); // down the column, forward
  const along = (t) => W.clone().addScaledVector(d, t);
  const colLen = F.distanceTo(W);
  const C = new V3(-0.525, 0.64, 1.9); // the gear housing's centre, outboard of the left rail, ahead of the tyre's sweep at full lock
  const I = new V3(-0.525, 0.7, 1.775); // the worm shaft's input, at the valve body's rear face
  // the knuckle arms (wheelend.js KNUCKLE): the tie-rod balls a inboard and b behind the kingpin axes, h above the
  // axle centre; the drag link's ball on the boss of the left arm's inboard branch (ad, bd, hd), over the spring plate
  const KPX = L.XF + KNUCKLE.BX; // the kingpin axes' x, each side
  const KPL = new V3(-KPX, L.TR, L.ZF);
  const KPR = new V3(KPX, L.TR, L.ZF);
  // the tie-rod ends hang under the arms' bosses (studs up), so the rod runs behind the axle at the tube's height, under the springs and the pan
  const KL = new V3(-(KPX - KNUCKLE.a), L.TR + KNUCKLE.h - 0.037, L.ZF - KNUCKLE.b); // the left knuckle arm's ball
  const KR = new V3(KPX - KNUCKLE.a, L.TR + KNUCKLE.h - 0.037, L.ZF - KNUCKLE.b);
  const DL = new V3(-(KPX - KNUCKLE.ad), L.TR + KNUCKLE.hd + KNUCKLE.drag - 0.003, L.ZF - KNUCKLE.bd); // the drag link's socket, on the boss of the left arm's inboard branch
  const SY = C.y - 0.035; // the sector shaft's axis: across the housing, low, under the worm
  const S = new V3(C.x - 0.075, SY, C.z); // the pitman arm's hub on the sector shaft's outboard end, inboard of the tyre
  const P = new V3(DL.x, 0.5, C.z + 0.04); // the pitman arm's ball: the arm hangs down and cranks inboard so the drag link runs straight back over the spring
  const LD = P.distanceTo(DL); // the drag link's length, ball to ball
  const LT = KL.distanceTo(KR); // the tie rod's

  // ============================================================ wheel, pad, main shaft
  {
    const wg = part('wheel', root, [0, 0.3, -0.35], [W.x, W.y + 0.1, W.z]);
    const wheelG = new THREE.Group();
    wheelG.position.copy(W);
    wheelG.quaternion.setFromUnitVectors(Z, d.clone().negate()); // local z toward the driver
    wg.add(wheelG);
    const wheel = new THREE.Group(); // spins about the column
    wheelG.add(wheel);
    MOV.wheel = wheel;
    const rim = add(wheel, new THREE.TorusGeometry(0.19, 0.015, 14, 56), M.gbPlastic);
    rim.position.z = 0.0;
    const hub = add(wheel, cylZ(0.03, 0.03, 0.03, 24), M.steelDark);
    hub.position.z = -0.005;
    // two spokes, dropping to the rim at about 25° below the horizontal (the LN106 wheel: a wide pad, the spokes low)
    for (const sx of [-1, 1]) {
      const a = (25 * Math.PI) / 180;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.012), M.gbPlastic);
      spoke.castShadow = true;
      spoke.position.set(sx * 0.1 * Math.cos(a), -0.1 * Math.sin(a), 0.004);
      spoke.rotation.z = -sx * a;
      wheel.add(spoke);
    }
    const pg = part('pad', root, [0, 0.4, -0.5], [W.x, W.y, W.z - 0.05]);
    const padG0 = new THREE.Group();
    padG0.position.copy(W);
    padG0.quaternion.copy(wheelG.quaternion);
    pg.add(padG0);
    const padG = new THREE.Group();
    padG0.add(padG);
    MOV.pad = padG;
    // the horn pad: a rounded trapezoid over the hub, wider at the top between the spokes
    const ps = new THREE.Shape();
    ps.moveTo(-0.06, 0.048);
    ps.lineTo(0.06, 0.048);
    ps.lineTo(0.05, -0.045);
    ps.lineTo(-0.05, -0.045);
    ps.closePath();
    const pad = add(padG, new THREE.ExtrudeGeometry(ps, {depth: 0.018, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 4}), M.gbPlastic);
    pad.position.z = 0.019; // its back on the hub and the spokes
    place(add(padG, cylZ(0.009, 0.012, 0.009, 6), M.steel), 0, 0, 0.012); // the wheel nut, under the pad
    const msP = part('mainShaft', root, [0, 0.25, -0.15], [...along(0.3).toArray()]);
    const msv = pivotAt(msP, W); // turns about the column's axis
    MOV.main = msv.g;
    const ms = msv.inner;
    bar(ms, along(-0.01).toArray(), along(colLen + 0.03).toArray(), 0.009, M.steel, 14);
    place(add(ms, ringZ(0.011, 0.02, 0.012, 24), M.steel), ...along(0.075).toArray()).quaternion.setFromUnitVectors(Z, d); // the upper bearing
    place(add(ms, ringZ(0.011, 0.016, 0.02, 24), M.brass), ...along(colLen - 0.1).toArray()).quaternion.setFromUnitVectors(Z, d); // the lower bush
    ears(ms, along(colLen + 0.03), d.clone().negate(), X); // the lower yoke, at the first joint
  }

  // ============================================================ column tube, covers, bracket, hole cover
  {
    const ct = part('columnTube', root, [-0.32, 0.12, 0], [...along(0.35).toArray()]);
    bar(ct, along(0.065).toArray(), along(colLen - 0.075).toArray(), 0.024, M.steelDark, 24);
    bar(ct, along(colLen - 0.12).toArray(), along(colLen - 0.075).toArray(), 0.031, M.iron, 24); // the lower bearing housing
    const cc = part('columnCovers', root, [-0.32, 0.32, -0.1], [...along(0.14).toArray()]);
    bar(cc, along(0.055).toArray(), along(0.2).toArray(), 0.046, M.gbPlastic, 28, 0.04);
    const cb = part('columnBracket', root, [0, 0.35, 0], [...along(0.27).addScaledVector(Y, 0.05).toArray()]);
    const bp = along(0.27);
    place(add(cb, new THREE.BoxGeometry(0.1, 0.012, 0.05), M.kFrame), bp.x, bp.y + 0.04, bp.z);
    bar(cb, [bp.x - 0.035, bp.y, bp.z], [bp.x - 0.035, bp.y + 0.04, bp.z], 0.006, M.kFrame, 10); // the clamp halves
    bar(cb, [bp.x + 0.035, bp.y, bp.z], [bp.x + 0.035, bp.y + 0.04, bp.z], 0.006, M.kFrame, 10);
    place(add(cb, new THREE.BoxGeometry(0.1, 0.012, 0.012), M.kFrame), bp.x, bp.y + 0.052, bp.z - 0.015); // the dash brace stub
    const hc = part('holeCover', root, [0, 0.3, 0.2], [F.x, F.y + 0.06, F.z]);
    place(add(hc, new THREE.BoxGeometry(0.11, 0.11, 0.004), M.kFrame), F.x, F.y, F.z + 0.004);
    place(add(hc, ringZ(0.028, 0.045, 0.014, 24), M.rubber), F.x, F.y, F.z + 0.004);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) place(add(hc, cylZ(0.004, 0.006, 0.004, 6), M.steelDark), F.x + sx * 0.045, F.y + sy * 0.045, F.z + 0.009);
  }

  // ============================================================ intermediate shaft with its two joints
  {
    const F2 = along(colLen + 0.03); // the upper joint, just ahead of the firewall
    const isP = part('interShaft', root, [-0.4, 0.05, 0], [...F2.clone().lerp(I, 0.5).toArray()]);
    const v = I.clone().sub(F2).normalize();
    const isv = pivotAt(isP, F2); // turns about its own axis, F2 toward I
    MOV.inter = {g: isv.g, axis: v};
    const is = isv.inner;
    const perp = new V3().crossVectors(v, X).normalize(); // its yokes' ears, 90° from the mating yokes'
    ears(is, F2, v, perp);
    cross(is, F2, X, perp);
    ears(is, I, v.clone().negate(), perp);
    cross(is, I, X, perp);
    bar(is, F2.clone().addScaledVector(v, 0.03).toArray(), I.clone().addScaledVector(v, -0.03).toArray(), 0.011, M.steel, 14);
    // the protector: a rubber sleeve over the shaft near the firewall
    bar(is, F2.clone().addScaledVector(v, 0.05).toArray(), F2.clone().addScaledVector(v, 0.17).toArray(), 0.02, M.rubber, 20);
  }

  // ============================================================ the power steering gear on the left rail
  {
    const gb = part('gearBox', root, [-0.35, 0.3, 0], [C.x - 0.06, C.y + 0.05, C.z]);
    place(add(gb, new THREE.BoxGeometry(0.11, 0.13, 0.17), M.iron), C.x, C.y, C.z);
    place(add(gb, cylZ(0.052, 0.06, 0.052, 32), M.iron), C.x, C.y + 0.06, C.z - 0.11); // the worm tube toward the valve
    const vb = part('valveBody', root, [-0.35, 0.3, -0.25], [C.x - 0.03, C.y + 0.09, C.z - 0.125]);
    place(add(vb, cylZ(0.036, 0.06, 0.036, 32), M.aluDark), I.x, I.y, I.z + 0.03);
    const wmv = pivotAt(vb, I); // the worm's input shaft turns with the column
    MOV.worm = wmv.g;
    place(add(wmv.inner, cylZ(0.012, 0.03, 0.012, 16), M.steel), I.x, I.y, I.z - 0.014); // the input shaft stub, into the joint
    ears(wmv.inner, I, Z, X); // its yoke at the lower joint
    // the ball nut inside the housing (shown when the housing is set apart): it travels along the worm as the wheel
    // turns and its rack swings the sector
    MOV.nut = place(add(vb, new THREE.BoxGeometry(0.05, 0.05, 0.07), M.steel), C.x, C.y + 0.035, C.z);
    MOV.nutZ = C.z;
    for (const dz of [0.0, 0.025]) place(add(vb, ringZ(0.004, 0.006, 0.006, 12), M.brass), C.x - 0.04, C.y + 0.07, I.z + 0.015 + dz); // the two ports
    const ssP = part('sectorShaft', root, [-0.35, -0.2, 0], [C.x - 0.02, SY - 0.06, C.z]);
    const ssv = pivotAt(ssP, S); // the sector shaft turns with the pitman arm
    MOV.sector = ssv.g;
    bar(ssv.inner, [C.x + 0.04, SY, C.z], [S.x - 0.004, SY, C.z], 0.016, M.steel, 20); // across the housing, out to the arm
    place(add(ssv.inner, cylZ(0.03, 0.03, 0.03, 20), M.steel), C.x, SY + 0.012, C.z).rotation.y = Math.PI / 2; // the sector's teeth, up into the nut's rack
    place(add(ssP, ringZ(0.0, 0.045, 0.005, 32), M.aluDark), C.x + 0.0565, SY, C.z).rotation.y = Math.PI / 2; // the side cover on the inner face, in the gap to the frame bracket
    place(add(ssP, cylY(0.006, 0.006, 0.006, 6), M.steelDark), C.x + 0.0595, SY, C.z).rotation.z = Math.PI / 2; // the adjusting screw
    const gk = part('gearBracket', root, [0, 0.35, 0.1], [C.x + 0.07, C.y + 0.02, C.z]);
    place(add(gk, new THREE.BoxGeometry(0.006, 0.14, 0.19), M.kFrame), -L.railX - 0.038, C.y, C.z); // the plate on the rail's outer face
    place(add(gk, new THREE.BoxGeometry(0.009, 0.03, 0.15), M.kFrame), -L.railX - 0.0455, C.y + 0.045, C.z); // the spacer to the housing's upper lug
    for (const dz of [-0.065, 0.065]) for (const dy of [-0.045, 0.045]) place(add(gk, cylY(0.006, 0.006, 0.006, 6), M.steelDark), -L.railX - 0.0465, C.y + dy, C.z + dz).rotation.z = Math.PI / 2; // the bolts' heads between the plate and the housing
    const paP = part('pitmanArm', root, [-0.4, -0.35, 0], [P.x - 0.05, P.y + 0.08, P.z]);
    const pav = pivotAt(paP, S); // swings about the sector shaft's axis
    MOV.pitman = pav.g;
    const pa = pav.inner;
    bar(pa, [S.x + 0.014, SY, C.z], [S.x - 0.018, SY, C.z], 0.026, M.iron, 20); // the splined hub on the shaft's end
    const nut = hexY(pa, 0.015, 0.014); // the sector shaft nut on the arm's outer face
    nut.rotation.z = Math.PI / 2;
    nut.position.set(S.x - 0.027, SY, C.z);
    const MID = new V3(S.x, SY - 0.1, C.z + 0.02);
    bar(pa, [S.x, SY - 0.012, C.z], MID.toArray(), 0.014, M.iron, 12, 0.02); // down from the hub
    bar(pa, MID.toArray(), P.toArray(), 0.012, M.iron, 12, 0.014); // the crank inboard to the ball
  }

  // ============================================================ drag link, tie rod with its ends, damper
  {
    const dlv = pivotAt(root, P); // the drag link follows the pitman ball and points at the knuckle arm's
    MOV.drag = dlv.g;
    const dl = part('dragLink', dlv.inner, [-0.45, -0.3, 0], [...P.clone().lerp(DL, 0.5).toArray()]);
    const v = DL.clone().sub(P).normalize();
    MOV.dragDir = v.clone();
    bar(dl, P.clone().addScaledVector(v, 0.03).toArray(), DL.clone().addScaledVector(v, -0.03).toArray(), 0.013, M.steelDark, 16);
    socket(dl, P.toArray(), 0.024, [P.x, P.y + 0.06, P.z]); // the pitman end, stud up into the arm
    socket(dl, DL.toArray(), 0.024, [DL.x, DL.y - 0.07, DL.z]); // the knuckle end, stud down into the arm
    for (const [c, s, o] of [[P, 1, 0.022], [DL, -1, 0.0235]]) place(add(dl, ringZ(0.012, 0.026, 0.004, 20), M.rubber), c.x, c.y + s * o, c.z).rotation.x = Math.PI / 2; // the dust seals' lips, pinched between the housings and the arms
    for (const [c, s] of [[P, -1], [DL, 1]]) place(add(dl, cylZ(0.016, 0.01, 0.016, 6), M.steelDark), c.x, c.y, c.z + s * 0.028); // the screw plugs (ball seat and spring behind)
    const trv = pivotAt(root, KL); // the tie rod rides on the left knuckle arm's ball and reaches the right's
    MOV.tie = trv.g;
    const tr = part('tieRod', trv.inner, [0, -0.3, -0.3], [0, KL.y - 0.03, KL.z]);
    bar(tr, [KL.x + 0.11, KL.y, KL.z], [KR.x - 0.11, KR.y, KR.z], 0.013, M.steelDark, 16);
    const te = part('tieRodEnds', trv.inner, [0, -0.3, -0.5], [KR.x - 0.08, KR.y - 0.03, KR.z]);
    for (const [K, s] of [[KL, 1], [KR, -1]]) {
      socket(te, K.toArray(), 0.019, [K.x, K.y + 0.088, K.z]); // the Ø38 housing under the arm's boss, the stud up through the boss' taper eye and its nut
      place(add(te, ringZ(0.011, 0.022, 0.006, 20), M.gbBoot || M.rubber), K.x, K.y + 0.0175, K.z).rotation.x = Math.PI / 2; // the dust boot's lip round the stud's base
      bar(te, [K.x + s * 0.012, K.y, K.z], [K.x + s * 0.13, K.y, K.z], 0.009, M.steel, 12); // the threaded shank into the rod
      place(add(te, ringZ(0.013, 0.02, 0.02, 20), M.steelDark), K.x + s * 0.12, K.y, K.z).rotation.y = Math.PI / 2; // the clamp
      place(add(te, cylZ(0.004, 0.03, 0.004, 6), M.steelDark), K.x + s * 0.12, K.y + 0.02, K.z); // its bolt
      hexY(te, 0.01, 0.01).position.set(K.x, K.y + 0.0785, K.z); // the castle nut on top of the arm's eye boss (the stud points up)
    }
    const dm = part('damper', root, [0, -0.3, -0.6], [-0.25, KL.y - 0.05, KL.z - 0.04]);
    const A = [-0.04, 0.32, L.ZF - 0.25]; // the damper lies behind and a little under the tie rod, its bracket plate on the axle tube's lower front face
    const B = [-0.26, 0.345, L.ZF - 0.245];
    const E = [-0.36, 0.346, L.ZF - 0.242]; // its rod end clamps the tie rod's tube inboard of the left end's adjusting sleeve
    bar(dm, A, B, 0.02, M.iron, 20); // the body, on the axle housing
    MOV.rod = bar(dm, B, E, 0.007, M.steel, 12); // the rod: strokes as the tie rod moves
    MOV.rodB = new V3(...B);
    MOV.rodE = new V3(...E);
    MOV.rodLen = MOV.rodB.distanceTo(MOV.rodE);
    MOV.damperBody = dm; // on the axle housing: rides the front axle
    bar(dm, A, [A[0], A[1], L.ZF - 0.035], 0.008, M.kFrame, 10); // the bracket to the axle housing
    place(add(dm, new THREE.BoxGeometry(0.03, 0.03, 0.01), M.kFrame), A[0], A[1], L.ZF - 0.035);
    const dmT = part('damper', trv.inner, [0, -0.3, -0.6], [-0.25, KL.y - 0.05, KL.z - 0.04]); // the rod end's bracket, on the tie rod
    bar(dmT, E, [E[0], KL.y, KL.z], 0.008, M.kFrame, 10); // the bracket up to the tie rod
    place(add(dmT, ringZ(0.013, 0.02, 0.016, 20), M.kFrame), E[0], KL.y, KL.z).rotation.y = Math.PI / 2;
    for (const [g, c] of [[dm, A], [dmT, E]]) {
      place(add(g, ringZ(0.008, 0.016, 0.008, 16), M.rubber), c[0], c[1] + 0.012, c[2]).rotation.x = Math.PI / 2; // cushions
      place(add(g, ringZ(0.008, 0.016, 0.008, 16), M.rubber), c[0], c[1] - 0.012, c[2]).rotation.x = Math.PI / 2;
      hexY(g, 0.007, 0.008).position.set(c[0], c[1] - 0.022, c[2]);
    }
  }

  // ============================================================ the pump side: pump, pulley and belt, reservoir, fluid, hoses
  const PC = new V3(-0.3, 0.6, 1.57); // the pump's centre: left of the timing cover at the crank's height (EPC belt diagram MAB777C: VP on the left, level with CK; the 3L front photographs)
  const RC = new V3(-0.56, 0.95, 1.62); // the reservoir's centre: on the left apron ahead of the air cleaner (the RHD LN1xx bay photographs; the 1995 LHD photo was read as the right apron: ?)
  {
    const pp = part('psPump', root, [0.4, 0.1, 0], [PC.x + 0.06, PC.y, PC.z]);
    place(add(pp, cylZ(0.045, 0.1, 0.045, 32), M.aluDark), PC.x, PC.y, PC.z);
    place(add(pp, cylZ(0.052, 0.012, 0.052, 32), M.alu), PC.x, PC.y, PC.z - 0.05); // the rear cover flange
    place(add(pp, cylZ(0.0095, 0.02, 0.0095, 16), M.brass), PC.x - 0.02, PC.y + 0.045, PC.z - 0.015); // the suction union (up, outboard)
    place(add(pp, cylZ(0.008, 0.02, 0.008, 16), M.brass), PC.x - 0.02, PC.y - 0.045, PC.z - 0.03).rotation.x = Math.PI / 2; // the pressure union (down)
    place(add(pp, new THREE.BoxGeometry(0.1, 0.1, 0.08), M.kFrame), PC.x + 0.095, PC.y + 0.01, PC.z - 0.01); // the bracket inboard to the block's left face, over the oil pan's flange
    for (const dy of [-0.035, 0.035]) place(add(pp, cylY(0.006, 0.006, 0.006, 6), M.steelDark), PC.x + 0.05, PC.y + 0.01 + dy, PC.z - 0.01).rotation.z = Math.PI / 2;
    const pl = part('psPulley', root, [0.4, 0.1, 0.3], [PC.x, PC.y + 0.07, pulley.z]);
    place(add(pl, cylZ(0.058, 0.03, 0.058, 40), M.steel), PC.x, PC.y, pulley.z);
    place(add(pl, cylZ(0.046, 0.034, 0.046, 32), M.steelDark), PC.x, PC.y, pulley.z); // the groove hub
    bar(pl, [PC.x, PC.y, PC.z + 0.05], [PC.x, PC.y, pulley.z + 0.02], 0.011, M.steel, 12); // the pump shaft
    // the V-belt round the crank pulley and the pump pulley, in the pulley plane
    const c1 = new THREE.Vector2(pulley.x, pulley.y);
    const c2 = new THREE.Vector2(PC.x, PC.y);
    const r1 = pulley.r + 0.004;
    const r2 = 0.058 + 0.004;
    const dd = c2.clone().sub(c1);
    const th = Math.atan2(dd.y, dd.x);
    const al = Math.acos((r1 - r2) / dd.length());
    const pts = [];
    const arc = (c, r, a0, a1, n) => {
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n;
        pts.push([c.x + r * Math.cos(a), c.y + r * Math.sin(a), pulley.z]);
      }
    };
    arc(c1, r1, th + al, th + TAU - al, 26); // round the crank pulley, the long way
    arc(c2, r2, th - al, th + al, 12); // round the pump pulley
    tube(pl, pts, 0.0045, M.stBelt, 6, true);
    const rs = part('psReservoir', root, [0.3, 0.4, 0], [RC.x, RC.y + 0.1, RC.z]);
    place(add(rs, cylY(0.045, 0.14, 0.045, 32), M.stPlastic), RC.x, RC.y, RC.z);
    place(add(rs, cylY(0.046, 0.004, 0.046, 32), M.gbPlastic), RC.x, RC.y - 0.07, RC.z); // the base
    place(add(rs, cylY(0.03, 0.014, 0.034, 24), M.gbPlastic), RC.x, RC.y + 0.077, RC.z); // the cap
    place(add(rs, cylY(0.009, 0.012, 0.009, 16), M.gbPlastic), RC.x, RC.y + 0.072, RC.z + 0.0); // the filler neck
    place(add(rs, cylZ(0.008, 0.02, 0.008, 12), M.gbPlastic), RC.x + 0.02, RC.y - 0.015, RC.z + 0.045); // the return inlet
    place(add(rs, new THREE.BoxGeometry(0.1, 0.02, 0.05), M.kFrame), RC.x - 0.06, RC.y - 0.05, RC.z); // the bracket, to the inner fender
    for (const dy of [-0.045, 0.045]) place(add(rs, ringZ(0.045, 0.05, 0.014, 32), M.rubber), RC.x, RC.y + dy, RC.z).rotation.x = Math.PI / 2; // the cushions
    const fl = part('psFluid', root, [0.3, 0.6, 0], [RC.x, RC.y, RC.z]);
    const body = place(add(fl, cylY(0.042, 0.09, 0.042, 32), M.atf, false), RC.x, RC.y - 0.023, RC.z);
    body.userData.noPick = true; // named from the list, never hit by a click
    const sh = part('suctionHose', root, [0.45, 0.25, 0], [RC.x - 0.1, RC.y - 0.13, RC.z]);
    const SP = [[RC.x, RC.y - 0.075, RC.z], [RC.x - 0.01, RC.y - 0.12, RC.z], [RC.x + 0.1, RC.y - 0.2, RC.z - 0.02], [PC.x - 0.03, PC.y + 0.09, PC.z - 0.015], [PC.x - 0.02, PC.y + 0.06, PC.z - 0.015]];
    tube(sh, SP, 0.0095, M.kHose);
    clamp(sh, [RC.x - 0.004, RC.y - 0.09, RC.z], [0, -1, 0], 0.0095);
    clamp(sh, [PC.x - 0.023, PC.y + 0.072, PC.z - 0.015], [0, 1, 0], 0.0095);
    // the pressure line: a hose from the pump's union, then a steel tube along the front crossmember to the valve body's upper port
    const PV = [C.x - 0.04, C.y + 0.07, I.z + 0.015]; // the valve's ports (on the housing's outer side)
    const RV = [C.x - 0.04, C.y + 0.07, I.z + 0.04];
    const pr = part('pressureLine', root, [-0.3, -0.35, 0.3], [-0.5, 0.45, 1.8]);
    const H1 = [[PC.x - 0.02, PC.y - 0.05, PC.z - 0.03], [PC.x - 0.04, PC.y - 0.1, PC.z - 0.01], [PC.x - 0.05, PC.y - 0.16, PC.z + 0.05], [PC.x - 0.05, 0.4, 1.75], [-0.4, 0.4, 1.9]]; // down inboard of the left leaf spring, under the frame rail, forward to the front crossmemberer radiator hose its way
    tube(pr, H1, 0.009, M.kHose);
    const T1 = [H1[4], [-0.45, 0.4, 1.93], [-0.57, 0.46, 1.89], [-0.62, 0.6, 1.76], [-0.62, 0.71, 1.66], PV]; // the steel tube under the rail ahead of the spring's eye and up outside the gear to the valve's upper port
    tube(pr, T1, 0.005, M.steel);
    place(add(pr, cylZ(0.0075, 0.014, 0.0075, 6), M.brass), ...H1[3]); // the hose-to-tube union
    place(add(pr, cylZ(0.0075, 0.014, 0.0075, 6), M.brass), ...PV).rotation.y = Math.PI / 2;
    // the return line: a tube from the valve's lower port, parallel and a little lower, then hoses up to the reservoir inlet
    const rt = part('returnLine', root, [-0.3, -0.45, 0.4], [-0.6, 0.8, 1.78]);
    const T2 = [RV, [-0.6, 0.72, 1.84], [-0.61, 0.78, 1.8], [-0.59, 0.84, 1.74], [-0.56, 0.88, 1.72]]; // the tube from the valve's lower port, up beside the gear toward the reservoir
    tube(rt, T2, 0.005, M.steel);
    const H2 = [T2[T2.length - 1], [RC.x + 0.03, RC.y - 0.035, RC.z + 0.09], [RC.x + 0.014, RC.y - 0.015, RC.z + 0.043]]; // the hose to the reservoir's front inlet
    tube(rt, H2, 0.009, M.kHose);
    place(add(rt, cylZ(0.0075, 0.014, 0.0075, 6), M.brass), ...RV).rotation.y = Math.PI / 2;
    clamp(rt, T2[T2.length - 1], [0, 1, 0], 0.009);
    clamp(rt, [RC.x + 0.02, RC.y - 0.015, RC.z + 0.056], [0, 0, 1], 0.009);
    // the fluid (AKIŞ), while the engine turns the pump: drawn from the reservoir, pressed to the valve's upper port,
    // the return from the lower port back to the reservoir
    PSF.push(flows.add('atf', SP, {n: 10, r: 0.0042, speed: 0.12}));
    PSF.push(flows.add('atf', [...H1, ...T1.slice(1)], {n: 26, r: 0.0042, speed: 0.12}));
    PSF.push(flows.add('atf', [...T2, ...H2.slice(1)], {n: 14, r: 0.0042, speed: 0.12}));
  }

  // ============================================================ the speedometer cable to the meter (dash.js)
  {
    const MC = new V3(-0.45, 1.17, 0.6); // the combination meter's centre, behind the wheel
    const sc = part('speedoCable', root, [0.3, 0.3, 0], [-0.1, 1.0, 0.9]);
    const S = [speedo.x, speedo.y, speedo.z];
    const SC = [S, [S[0] + 0.02, S[1] + 0.05, S[2] + 0.06], [0.2, 0.74, 0.1], [0.14, 0.84, 0.55], [-0.08, 0.92, 0.88], [-0.14, 0.96, 0.95], [-0.2, 1.02, 0.92], [-0.32, 1.1, 0.8], [-0.44, 1.16, 0.68], [MC.x, MC.y, MC.z + 0.04]];
    tube(sc, SC, 0.0045, M.kHose);
    place(add(sc, cylY(0.0085, 0.016, 0.0085, 12), M.steel), S[0], S[1] + 0.008, S[2]); // the knurled nut on the sleeve
    place(add(sc, ringZ(0.006, 0.02, 0.01, 20), M.rubber), -0.14, 0.96, 0.95); // the firewall grommet
    place(add(sc, cylZ(0.0085, 0.016, 0.0085, 12), M.steel), MC.x, MC.y, MC.z + 0.038); // the nut at the meter (dash.js draws the meter)
  }

  // remember the base positions (all parts are built in place, so the groups rest at the origin)
  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `s:${p.key}`;
    });
  }
  const tmp = new V3();
  const tipL = new V3();
  const tipR = new V3();
  const dlNow = new V3();
  const pNow = new V3();
  const eNow = new V3();
  const dirNow = new V3();
  const tieDir0 = KR.clone().sub(KL).normalize();
  const q = new THREE.Quaternion();
  /** the right knuckle's angle for the left's: the tie rod's length between the two arms' balls */
  const solveRight = (dL) => {
    let lo = dL - 1.0;
    let hi = dL + 1.0;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (swingY(KR, KPR, m, tipR).distanceTo(tipL) > LT) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  /** the pitman arm's swing for the drag link's far ball: the link's length */
  const solvePitman = () => {
    let lo = -1.2;
    let hi = 1.2;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (swingX(P, S, m, pNow).distanceTo(dlNow) > LD) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  /**
   * st: {explode 0..1, steer: turnOf(k) (kin.js) or null}. Poses the chain and returns {dL, dR, alpha, wheel}: the
   * two knuckles' angles (+ right), the pitman arm's swing and the steering wheel's angle, radians. The wheel and
   * the shafts turn by the mirror's negative: the truck is reflected in x, which reverses a turn about an axis in
   * the y-z plane.
   */
  const dlNowD = new V3();
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
    for (const f of PSF) f.update(st.time ?? 0, (st.flow ?? 0) * (st.engineOn ? 1 : 0) * (1 - k), st.k ?? 1);
    const T = st.steer || null;
    const dL = T ? T.dL : 0;
    const theta = T ? T.wheel : 0;
    // the linkage: the left knuckle arm swings its two balls; the tie rod sets the right knuckle; the drag link's
    // length sets the pitman arm
    swingY(KL, KPL, dL, tipL);
    swingY(DL, KPL, dL, dlNow);
    const dR = solveRight(dL);
    swingY(KR, KPR, dR, tipR);
    const alpha = solvePitman();
    swingX(P, S, alpha, pNow);
    MOV.pitman.rotation.x = alpha;
    MOV.sector.rotation.x = alpha;
    MOV.nut.position.z = MOV.nutZ + alpha * 0.035; // the rack on the nut rolls the sector
    // the motion (st.D.f: the front axle's D⁻¹ in this frame): the knuckle balls, the tie rod and the damper ride the axle;
    // the drag link reaches from the pitman arm (sprung) to the moved ball
    const Dm = st.D ? st.D.f : null;
    if (Dm) dlNowD.copy(dlNow).applyMatrix4(Dm);
    else dlNowD.copy(dlNow);
    MOV.drag.position.copy(pNow);
    MOV.drag.quaternion.setFromUnitVectors(MOV.dragDir, dirNow.copy(dlNowD).sub(pNow).normalize());
    MOV.tie.position.copy(tipL);
    MOV.tie.quaternion.setFromUnitVectors(tieDir0, dirNow.copy(tipR).sub(tipL).normalize());
    // the damper's rod strokes to its bracket on the tie rod
    eNow.copy(MOV.rodE).sub(KL).applyQuaternion(MOV.tie.quaternion).add(tipL);
    if (Dm) {
      MOV.tie.updateMatrix();
      MOV.tie.matrixAutoUpdate = false;
      MOV.tie.matrix.premultiply(Dm);
      MOV.tie.matrixWorldNeedsUpdate = true;
      pin(MOV.damperBody, Dm, root); // the rod inside it is set in the rest frame: the body and the tie rod ride the same axle
    }
    dirNow.copy(eNow).sub(MOV.rodB);
    const len = dirNow.length();
    MOV.rod.position.copy(MOV.rodB).addScaledVector(dirNow, 0.5);
    MOV.rod.quaternion.setFromUnitVectors(Y, dirNow.normalize());
    MOV.rod.scale.y = len / MOV.rodLen;
    // the wheel, the main shaft, the intermediate shaft and the worm's input turn together (the joints are 1:1 on average)
    MOV.wheel.rotation.z = theta;
    MOV.pad.rotation.z = theta;
    MOV.main.quaternion.setFromAxisAngle(d, -theta);
    MOV.inter.g.quaternion.setFromAxisAngle(MOV.inter.axis, -theta);
    MOV.worm.rotation.z = -theta;
    return {dL, dR, alpha, wheel: theta};
  };
  return {root, parts, byKey, update, geom: {KL, KR, KPL, KPR, DL, P, S, LD, LT}};
}
