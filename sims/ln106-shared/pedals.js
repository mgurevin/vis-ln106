// The LN106's pedal box and the lines that leave it, part by part (LHD: everything on the left): the firewall, toe
// board and floor as a see-through context panel; the pedal hanger bracket and the shaft the clutch and brake pedals
// share; the brake pedal with its return spring, stop cushion and stop-lamp switch; the booster operating rod, the
// vacuum booster with its check valve and the vacuum hose to the pump on the alternator; the tandem master cylinder
// with its reservoir; the front brake tubes along the frame rails and across the front crossmember, the flexible
// hoses to brackets on the front axle and the short caliper tubes; the rear tube along the left rail to the
// load-sensing proportioning valve (LSPV) with its spring to the axle, the rear hose from the crossmember to the
// axle tee and the two tubes on the axle to the wheel cylinders; the accelerator pedal, the link (bellcrank) on the
// firewall with its connecting rod, the accelerator cable to the injection pump and the cable support with the
// pump's throttle lever. The clutch pedal, master cylinder and clutch line live in clutch.js (c:) on the same shaft.
// Frame: the truck's (+x right, +y up, +z forward, ground y = 0); every part is a group tagged `k:<key>` with a base
// position and an explode vector; update(st) presses the brake pedal with st.brake and the accelerator with
// st.throttle, moving the rod, booster rod, bellcrank, cable wire and pump lever with them.
import * as THREE from 'three';
import {cylX, cylY, cylZ, helixY, ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';
import {aim, pin} from './motion.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// key, Turkish name, English name; from the firewall through the pedals and the booster to the lines at the axles
export const PEDAL_PARTS = [
  ['firewall', 'Torpido duvarı, pedal tabanı ve döşeme (bağlam)', 'Firewall, toe board & floor (context)'],
  ['pedalBracket', 'Pedal askı braketi', 'Pedal hanger bracket'],
  ['pedalShaft', 'Pedal mili (debriyaj ve fren pedalları ortak) ve burçları', 'Pedal shaft (shared by clutch & brake pedals) & bushes'],
  ['brakePedal', 'Fren pedalı ve lastiği', 'Brake pedal & pad'],
  ['brakeSpring', 'Fren pedalı geri getirme yayı ve dayanak tamponu', 'Brake pedal return spring & stop cushion'],
  ['stopSwitch', 'Fren lambası müşiri', 'Stop lamp switch'],
  ['boosterRod', 'Takviye itme çubuğu, çatalı, pimi ve körüğü', 'Booster operating rod, clevis, pin & boot'],
  ['booster', 'Fren takviyesi (vakum servo) ve çek valfi', 'Brake booster (vacuum servo) & check valve'],
  ['vacuumHose', 'Vakum hortumları: takviyeden depoya, depodan motor kapağı üzerinden vakum pompasına', 'Vacuum hoses: booster to the tank, tank over the cam cover to the vacuum pump'],
  ['vacuumTank', 'Vakum deposu (sol davlumbaz, hava filtresi ile hidrolik deposu arasında: yeri ?) ve kelepçe braketi', 'Vacuum tank (left apron between the air cleaner and the PS reservoir: location ?) & strap bracket'],
  ['brakeMaster', 'Fren merkezi (tandem ana silindir)', 'Brake master cylinder (tandem)'],
  ['brakeReservoir', 'Fren hidrolik deposu ve seviye müşirli kapağı', 'Brake fluid reservoir & level-switch cap'],
  ['frontTubes', 'Ön fren boruları ve 3 yollu bağlantılar: merkezden şasi üzerinden ön hortum braketlerine', 'Front brake tubes & 3-ways: master to the frame hose brackets'],
  ['frontHoses', 'Ön fren hortumları (esnek), 2×, şasi ve aks braketleri', 'Front brake hoses (flexible), 2×, frame & axle brackets'],
  ['caliperTubes', 'Kaliper boruları, 2×: aks braketinden kalipere', 'Caliper tubes, 2×: axle bracket to caliper'],
  ['rearTube', "Arka fren borusu: merkezden sol şasi boyunca LSPV'ye, LSPV'den arka hortuma", 'Rear brake tube: master along the left rail to the LSPV and on to the rear hose'],
  ['lspv', 'Yük algılayan oransal valf (LSPV) ve braketi', 'Load-sensing proportioning valve (LSPV) & bracket'],
  ['lspvSpring', 'LSPV kolu, yayı, zemberekleri ve aks braketi', 'LSPV lever, spring, shackles & axle bracket'],
  ['rearHose', 'Arka fren hortumu (esnek): şasiden aksa, braketi', 'Rear brake hose (flexible): frame to axle, & bracket'],
  ['axleTubes', 'Aks üstü fren boruları: tee bağlantısından sol ve sağ tekerlek silindirlerine', 'Axle brake tubes: tee to the left & right wheel cylinders'],
  ['accelPedal', 'Gaz pedalı (kol), lastiği ve askısı', 'Accelerator pedal (rod), pad & hanger'],
  ['accelLink', 'Gaz bağlantısı (torpido duvarında manivela) ve ara çubuğu', 'Accelerator link (bellcrank on the firewall) & connecting rod'],
  ['accelCable', 'Gaz teli: dış kılıf ve iç tel, manivelâdan pompaya', 'Accelerator cable: outer casing & inner wire, link to pump'],
  ['cableSupport', 'Gaz teli desteği ve pompa gaz kolu', 'Cable support & pump throttle lever'],
];

const tube = (pts, r, seg = 8) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'centripetal');
  return new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), r, seg, false);
};
const Y = new V3(0, 1, 0);

/**
 * M, HOUSE: the truck's materials (new ones are added to M); add: the truck's mesh helper; L: the truck's layout
 * (railX, railY, ZF, ZR, TR, XF, XR, blockRear); pump: the injection pump's centre; xClutch: the clutch pedal's
 * line (clutch.js puts its pedal there); yPivot / zPivot: the pedal shaft; zWall: the firewall plane; vacRoute: the
 * vacuum hose's points after the booster, the last one the vacuum pump's port (engine.js owns the pump).
 * Returns {root, parts, byKey, update}.
 */
export function buildPedals({M, HOUSE, add, aoSkip = null, L, pump, vacRoute = null, xClutch = -0.53, xBrake = -0.4, xAccel = -0.23, yPivot = 1.1, zPivot = 0.875, zWall = 0.95}) {
  const names = Object.fromEntries(PEDAL_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbBoot ||= new THREE.MeshStandardMaterial({color: '#17181a', roughness: 0.95, metalness: 0});
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.clSpring ||= new THREE.MeshStandardMaterial({color: '#6f7fa6', roughness: 0.4, metalness: 0.9});
  M.clFluid ||= new THREE.MeshStandardMaterial({color: '#d9d3b8', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.75});
  M.kPanel ||= new THREE.MeshStandardMaterial({color: '#b3bac3', roughness: 0.9, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  const ROUTES = {}; // the tubes' and hoses' centrelines, for the traces
  // the motion's registers (motion.js): groups pinned to an axle, spans reaching from the frame to an axle
  const PINS = {f: [], r: []};
  const SPANS = []; // {g, a0 (the frame end), b0 (the axle end), side}
  const sub = (parent) => {
    const g = new THREE.Group();
    parent.add(g);
    return g;
  };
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
  /** a straight bar from a to b (a thin box or rod) */
  const bar = (parent, a, b, r, mat) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    return m;
  };
  /** a coil spring from a to b */
  const spring = (parent, a, b, r, wire, turns) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const s = add(parent, helixY(r, wire, turns, d.length()), M.clSpring, false);
    s.position.copy(A);
    s.quaternion.setFromUnitVectors(Y, d.normalize());
    return s;
  };
  const hex = (parent, r, len, axis = 'z') => add(parent, axis === 'z' ? cylZ(r, len, r, 6) : axis === 'y' ? cylY(r, len, r, 6) : cylX(r, len, 6), M.steelDark);
  const clamp = (parent, x, y, z) => place(add(parent, new THREE.BoxGeometry(0.012, 0.012, 0.004), M.steelDark), x, y, z);

  const railX = L.railX;
  const railTop = L.railY + 0.075;
  const railTopAt = (z) => (L.railYAt ? L.railYAt(z) : L.railY) + 0.075; // the rails rise over the rear axle
  const yMc = yPivot - 0.13; // the booster's and the master cylinders' axis, the pedals' clevises: the 9" booster's rim then clears the cowl harness and the wiper pivot's crank
  const yTunnel = L.crankY ?? 0.6;
  const rTunnel = 0.25;

  // ============================================================ the firewall, toe board and floor: see-through context
  {
    const fw = part('firewall', root, [0, 0.45, 0], [-0.7, 1.1, zWall]);
    const xL = -0.8;
    const yTop = 1.16;
    const yBot = 0.70;
    const xEdge = -0.05;
    const yEdge = yTunnel + Math.sqrt(rTunnel * rTunnel - xEdge * xEdge);
    const xBot = -Math.sqrt(rTunnel * rTunnel - (yBot - yTunnel) * (yBot - yTunnel));
    const sh = new THREE.Shape();
    sh.moveTo(xL, yBot);
    sh.lineTo(xL, yTop);
    sh.lineTo(xEdge, yTop);
    sh.lineTo(xEdge, yEdge);
    sh.absarc(0, yTunnel, rTunnel, Math.atan2(yEdge - yTunnel, xEdge), Math.atan2(yBot - yTunnel, xBot), false);
    sh.closePath();
    const plate = new THREE.ExtrudeGeometry(sh, {depth: 0.004, bevelEnabled: false});
    plate.translate(0, 0, zWall - 0.002);
    add(fw, plate, M.kPanel, false);
    // the edge frame: thin bars round the panel and along the tunnel arc
    bar(fw, [xL, yBot, zWall], [xL, yTop, zWall], 0.003, M.kFrame);
    bar(fw, [xL, yTop, zWall], [xEdge, yTop, zWall], 0.003, M.kFrame);
    bar(fw, [xEdge, yTop, zWall], [xEdge, yEdge, zWall], 0.003, M.kFrame);
    bar(fw, [xL, yBot, zWall], [xBot, yBot, zWall], 0.003, M.kFrame);
    const a0 = Math.atan2(yEdge - yTunnel, xEdge);
    const a1 = Math.atan2(yBot - yTunnel, xBot);
    const arc = add(fw, new THREE.TorusGeometry(rTunnel, 0.003, 6, 32, a1 - a0), M.kFrame);
    arc.position.set(0, yTunnel, zWall);
    arc.rotation.z = a0;
    // the toe board slopes from the wall's foot down to the floor; the floor runs back under the pedals
    const zToe = 0.78;
    const yFloor = 0.58;
    const xMid = (xL + xBot) / 2;
    const w = xBot - xL;
    const toe = add(fw, new THREE.BoxGeometry(w, 0.004, Math.hypot(zWall - zToe, yBot - yFloor)), M.kPanel, false);
    toe.position.set(xMid, (yBot + yFloor) / 2, (zWall + zToe) / 2);
    toe.rotation.x = -Math.atan2(yBot - yFloor, zWall - zToe);
    const fl = add(fw, new THREE.BoxGeometry(w, 0.004, 0.3), M.kPanel, false);
    fl.position.set(xMid, yFloor, zToe - 0.15);
    for (const x of [xL, xBot]) {
      bar(fw, [x, yBot, zWall], [x, yFloor, zToe], 0.003, M.kFrame);
      bar(fw, [x, yFloor, zToe], [x, yFloor, zToe - 0.3], 0.003, M.kFrame);
    }
    bar(fw, [xL, yFloor, zToe], [xBot, yFloor, zToe], 0.003, M.kFrame);
    bar(fw, [xL, yFloor, zToe - 0.3], [xBot, yFloor, zToe - 0.3], 0.003, M.kFrame);
  }

  // ============================================================ the pedal hanger bracket and the shared shaft
  const xBL = xClutch - 0.045; // the bracket's side plates
  const xBR = xBrake + 0.065;
  {
    const br = part('pedalBracket', root, [0, 0.3, -0.15], [(xBL + xBR) / 2, yPivot + 0.08, zPivot]);
    const zc = zPivot + 0.015;
    for (const x of [xBL, xBR]) place(add(br, new THREE.BoxGeometry(0.004, 0.13, 0.12), M.steelDark), x, yPivot, zc);
    place(add(br, new THREE.BoxGeometry(xBR - xBL, 0.004, 0.12), M.steelDark), (xBL + xBR) / 2, yPivot + 0.067, zc); // the top plate
    place(add(br, new THREE.BoxGeometry(xBR - xBL + 0.006, 0.14, 0.004), M.steelDark), (xBL + xBR) / 2, yPivot, zWall - 0.004); // the flange on the firewall
    for (const x of [xBL + 0.02, xBR - 0.02]) for (const dy of [-0.055, 0.055]) place(hex(br, 0.005, 0.006, 'z'), x, yPivot + dy, zWall - 0.009); // the bolts through the wall
    // the stop cushion the brake pedal rests on, on a tab behind the arm
    const sh = part('pedalShaft', root, [-0.3, 0.2, -0.1], [xBL - 0.02, yPivot, zPivot]);
    place(add(sh, cylX(0.008, xBR - xBL + 0.03), M.steel), (xBL + xBR) / 2, yPivot, zPivot);
    for (const x of [xBL - 0.012, xBR + 0.012]) place(add(sh, cylX(0.011, 0.004, 6), M.steelDark), x, yPivot, zPivot); // the nuts
    for (const x of [xBrake - 0.021, xBrake + 0.021]) place(add(sh, cylX(0.011, 0.006), M.gbPlastic), x, yPivot, zPivot); // the brake pedal's bushes
  }

  // ============================================================ the brake pedal, its spring, stop cushion and switch
  const pedalB = new THREE.Group();
  pedalB.position.set(xBrake, yPivot, zPivot);
  root.add(pedalB);
  const armTilt = Math.atan2(0.08, 0.29); // the arm leans back from the pivot to the pad
  const armZ = (dy) => -0.04 + ((0.145 - dy) / Math.cos(armTilt)) * Math.sin(armTilt); // the arm's centreline, dy below the pivot
  const rodB = new THREE.Group();
  rodB.position.set(xBrake, yMc, 0);
  root.add(rodB);
  {
    const pd = part('brakePedal', pedalB, [0, -0.1, -0.35], [xBrake, yPivot - 0.2, zPivot - 0.03]);
    place(add(pd, cylX(0.014, 0.034), M.steelDark), 0, 0, 0); // the pivot boss
    const arm = add(pd, new THREE.BoxGeometry(0.018, 0.3, 0.012), M.steelDark);
    arm.position.set(0, -0.145, -0.04);
    arm.rotation.x = armTilt;
    place(add(pd, new THREE.BoxGeometry(0.016, 0.02, 0.03), M.steelDark), 0, -0.1, armZ(0.1)); // the clevis boss
    const pad = add(pd, new THREE.BoxGeometry(0.095, 0.055, 0.012), M.gbBoot);
    pad.position.set(0, -0.29, -0.084);
    pad.rotation.x = -0.35;
    place(add(pd, new THREE.BoxGeometry(0.016, 0.03, 0.006), M.steelDark), 0, 0.03, 0.004); // the tab for the stop-lamp switch
    const sp = part('brakeSpring', root, [0.1, 0.1, -0.25], [xBrake + 0.045, yPivot + 0.02, zPivot - 0.03]);
    const s = add(sp, helixY(0.012, 0.0018, 6, 0.045), M.clSpring, false);
    s.position.set(xBrake + 0.02, yPivot - 0.012, zPivot - 0.02);
    s.rotation.z = Math.PI / 2;
    place(add(sp, cylZ(0.008, 0.012), M.gbBoot), xBrake, yPivot - 0.03, zPivot - 0.03); // the stop cushion behind the arm
    place(add(sp, new THREE.BoxGeometry(0.03, 0.004, 0.02), M.steelDark), xBrake, yPivot - 0.038, zPivot - 0.033); // its tab off the bracket
    const sw = part('stopSwitch', root, [0, 0.25, -0.2], [xBrake, yPivot + 0.06, zPivot + 0.05]);
    place(add(sw, cylZ(0.008, 0.028), M.gbPlastic), xBrake, yPivot + 0.035, zWall - 0.018);
    place(add(sw, cylZ(0.003, 0.03), M.steel), xBrake, yPivot + 0.035, zWall - 0.047); // the plunger on the tab
    place(hex(sw, 0.011, 0.005, 'z'), xBrake, yPivot + 0.035, zWall - 0.0075); // the lock nut on the flange
    place(add(sw, new THREE.BoxGeometry(0.006, 0.003, 0.02), M.steelDark), xBrake, yPivot + 0.048, zWall - 0.018); // the wires' tab
  }

  // ============================================================ booster rod, booster, check valve, vacuum hose, pump
  const zBoost = zWall + 0.005; // the booster's rear plate on the wall
  {
    const zClev = zPivot + armZ(0.1); // the brake pedal's clevis, 100 mm below the pivot
    const rd = part('boosterRod', rodB, [0, -0.15, -0.3], [xBrake, yMc - 0.02, zClev + 0.04]);
    place(add(rd, cylZ(0.005, zBoost - zClev), M.steel), 0, 0, (zBoost + zClev) / 2);
    place(add(rd, new THREE.BoxGeometry(0.012, 0.026, 0.018), M.steelDark), 0, 0, zClev); // the clevis on the arm
    place(add(rd, cylX(0.004, 0.022), M.steel), 0, 0, zClev); // the pin
    place(add(rd, cylZ(0.009, 0.016, 0.015), M.gbBoot), 0, 0, zBoost - 0.012); // the boot at the booster
    const bs = part('booster', root, [-0.15, 0.1, 0.2], [xBrake - 0.06, yMc + 0.07, zBoost + 0.06]);
    place(add(bs, new THREE.BoxGeometry(0.09, 0.09, 0.006), M.steelDark), xBrake, yMc, zBoost + 0.003); // the rear plate on the wall
    for (const dx of [-0.032, 0.032]) for (const dy of [-0.032, 0.032]) place(add(bs, cylZ(0.0045, 0.03), M.steel), xBrake + dx, yMc + dy, zBoost - 0.012); // the studs through the wall
    // a 9" single-diaphragm booster: the rear shell flares out from the wall plate, the seam ring round the middle,
    // the front shell dishes in to the master cylinder's seat
    place(add(bs, cylZ(0.115, 0.03, 0.085), M.steelDark), xBrake, yMc, zBoost + 0.021);
    place(add(bs, cylZ(0.115, 0.07), M.steelDark), xBrake, yMc, zBoost + 0.071); // the shell
    place(add(bs, ringZ(0.115, 0.123, 0.005), M.steelDark), xBrake, yMc, zBoost + 0.106); // the crimped seam
    place(add(bs, cylZ(0.05, 0.04, 0.115), M.steelDark), xBrake, yMc, zBoost + 0.126);
    place(add(bs, new THREE.BoxGeometry(0.07, 0.07, 0.008), M.steelDark), xBrake, yMc, zBoost + 0.148); // the master cylinder's seat
    for (const dy of [-0.025, 0.025]) place(add(bs, cylZ(0.0045, 0.02), M.steel), xBrake, yMc + dy, zBoost + 0.16); // the master's studs
    place(add(bs, cylY(0.009, 0.022), M.gbPlastic), xBrake, yMc + 0.123, zBoost + 0.075); // the check valve on top
    // the vacuum tank: a canister standing on the left apron between the air cleaner and the power steering reservoir
    // (the EPC lists 44704-35070; where it sits on the LN106 was not found, so the place is the model's), the hose
    // from the booster's check valve over the air cleaner to its top port, a second from its side port to the pump
    const VT = [-0.6, 0.88, 1.48];
    const vt = part('vacuumTank', root, [-0.3, 0.35, 0.2], [VT[0], VT[1] + 0.12, VT[2]]);
    place(add(vt, cylY(0.04, 0.16, 0.04, 28), M.steelDark), VT[0], VT[1], VT[2]);
    for (const dy of [-0.08, 0.08]) place(add(vt, cylY(0.034, 0.006, 0.034, 28), M.steelDark), VT[0], VT[1] + dy, VT[2]); // the domed ends' rims
    place(add(vt, cylY(0.006, 0.014, 0.006, 10), M.steelDark), VT[0], VT[1] + 0.087, VT[2]); // the top port, to the booster
    place(add(vt, cylX(0.006, 0.014, 10), M.steelDark), VT[0] + 0.044, VT[1] + 0.02, VT[2]); // the side port, to the pump
    place(add(vt, new THREE.BoxGeometry(0.004, 0.1, 0.03), M.kFrame), VT[0] - 0.044, VT[1] - 0.02, VT[2]); // the strap bracket's leg on the apron
    place(add(vt, ringZ(0.04, 0.046, 0.016), M.kFrame), VT[0], VT[1] - 0.03, VT[2]).rotation.x = Math.PI / 2; // the strap round the canister
    const vh = part('vacuumHose', root, [-0.3, 0.3, 0.3], [-0.1, 1.17, 1.3]);
    const P0 = [xBrake, yMc + 0.135, zBoost + 0.075];
    const route = vacRoute || [[pump.x - 0.1, pump.y - 0.04, pump.z + 0.02], [pump.x - 0.08, pump.y - 0.12, pump.z + 0.085]];
    const P1 = route[route.length - 1];
    ROUTES.vh = [P0, [xBrake - 0.01, yMc + 0.16, zBoost + 0.1], [xBrake - 0.05, yMc + 0.17, zBoost + 0.16], [-0.5, 1.1, 1.22], [-0.6, 1.08, 1.4], [VT[0], VT[1] + 0.094, VT[2]]]; // up off the booster's seam, over the air cleaner's cap, down to the tank's top port
    ROUTES.vh2 = [[VT[0] + 0.051, VT[1] + 0.02, VT[2]], [-0.47, 1.0, 1.45], [-0.3, 1.1, 1.36], ...route.slice(1)]; // from its side port over the cam cover to the pump
    add(vh, tube(ROUTES.vh, 0.006), M.kHose);
    add(vh, tube(ROUTES.vh2, 0.006), M.kHose);
    place(add(vh, ringZ(0.006, 0.009, 0.008), M.steelDark), P0[0], P0[1], P0[2]).rotation.x = Math.PI / 2; // the hose clips
    place(add(vh, ringZ(0.006, 0.009, 0.008), M.steelDark), P1[0], P1[1] + 0.006, P1[2]).rotation.x = Math.PI / 2;
  }

  // ============================================================ the master cylinder and reservoir
  const zMc = zBoost + 0.152;
  {
    const mc = part('brakeMaster', root, [-0.2, 0.15, 0.45], [xBrake - 0.03, yMc - 0.03, zMc + 0.06]);
    place(add(mc, new THREE.BoxGeometry(0.07, 0.07, 0.008), M.alu), xBrake, yMc, zMc + 0.004); // the flange on the booster
    for (const dy of [-0.025, 0.025]) place(hex(mc, 0.006, 0.006, 'z'), xBrake, yMc + dy, zMc - 0.003); // the nuts
    place(add(mc, cylZ(0.018, 0.12), M.alu), xBrake, yMc, zMc + 0.068);
    for (const dz of [0.03, 0.09]) {
      place(add(mc, cylX(0.0045, 0.014), M.alu), xBrake - 0.023, yMc - 0.004, zMc + dz); // the two outlets, front and rear circuits
      place(hex(mc, 0.006, 0.006, 'x'), xBrake - 0.031, yMc - 0.004, zMc + dz); // the tube nuts
    }
    const rv = part('brakeReservoir', root, [-0.2, 0.35, 0.45], [xBrake, yMc + 0.1, zMc + 0.06]);
    place(add(rv, new THREE.BoxGeometry(0.06, 0.07, 0.11), M.clFluid), xBrake, yMc + 0.06, zMc + 0.065);
    for (const dz of [0.035, 0.095]) place(add(rv, cylY(0.007, 0.012), M.gbPlastic), xBrake, yMc + 0.02, zMc + dz); // the feed necks
    place(add(rv, cylY(0.022, 0.014), M.gbPlastic), xBrake, yMc + 0.102, zMc + 0.05); // the cap with the level switch
    place(add(rv, new THREE.BoxGeometry(0.004, 0.003, 0.03), M.steelDark), xBrake, yMc + 0.11, zMc + 0.07); // its wires' tab
  }

  // ============================================================ front brake tubes, hoses, caliper tubes
  const xOut = xBrake - 0.035; // where the tubes leave the master's outlets
  const fOut = [xOut, yMc - 0.004, zMc + 0.09];
  const rOut = [xOut, yMc - 0.004, zMc + 0.03];
  const zX = 2.0 - 0.038; // the front crossmember's rear face, where the crossover tube runs
  {
    const ft = part('frontTubes', root, [-0.2, -0.2, 0], [-railX, railTop + 0.01, 1.6]);
    const W3 = [-railX, railTop + 0.009, 1.22]; // the 3-way on the left rail's top
    ROUTES.ft0 = [fOut, [xOut - 0.02, yMc - 0.08, zMc + 0.1], [-railX - 0.04, 0.8, 1.2], [-railX - 0.03, railTop + 0.03, 1.21], W3];
    add(ft, tube(ROUTES.ft0, 0.0025), M.steel);
    place(add(ft, new THREE.BoxGeometry(0.022, 0.014, 0.022), M.steelDark), W3[0], W3[1], W3[2]); // the 3-way
    place(hex(ft, 0.004, 0.006, 'y'), W3[0], W3[1] + 0.01, W3[2]); // its bolt
    const BL = [-railX - 0.037, railTop - 0.035, 1.36]; // the LH hose bracket on the rail's outer face
    const BR = [railX + 0.037, railTop - 0.035, 1.36]; // the RH
    ROUTES.ft1 = [W3, [-railX - 0.02, railTop + 0.007, 1.3], [-railX - 0.045, railTop + 0.007, 1.335], [-railX - 0.052, railTop - 0.01, 1.35], [BL[0] - 0.014, BL[1] + 0.012, BL[2]]];
    add(ft, tube(ROUTES.ft1, 0.0025), M.steel); // No.1 over the rail's outer edge and down to the union on the left bracket
    ROUTES.ft2 = [W3, [-railX, railTop + 0.007, 1.4], [-railX, railTop + 0.007, 1.86], [-railX + 0.02, railTop + 0.007, 1.9], [-railX + 0.05, railTop + 0.007, zX - 0.045], [-railX + 0.055, railTop - 0.02, zX - 0.045], [-railX + 0.055, 0.5, zX - 0.045], [-railX + 0.052, 0.475, zX - 0.045], [-railX + 0.03, 0.475, zX - 0.045], [0, 0.475, zX - 0.045], [railX - 0.03, 0.475, zX - 0.045], [railX - 0.052, 0.475, zX - 0.045], [railX - 0.055, 0.5, zX - 0.045], [railX - 0.055, railTop - 0.02, zX - 0.045], [railX - 0.05, railTop + 0.007, zX - 0.045], [railX - 0.02, railTop + 0.007, 1.9], [railX, railTop + 0.007, 1.86], [railX, railTop + 0.007, 1.42], [railX + 0.02, railTop + 0.007, 1.37], [railX + 0.045, railTop + 0.007, 1.345], [railX + 0.052, railTop - 0.01, 1.352], [BR[0] + 0.014, BR[1] + 0.012, BR[2]]];
    add(
      ft,
      tube(ROUTES.ft2, 0.0025),
      M.steel,
    ); // No.2 down the rails' inner faces and under the front crossmember (below the fan shroud and the radiator's outlet) to the right bracket
    for (const [x, y, z] of [[-railX, railTop + 0.007, 1.6], [-railX, railTop + 0.007, 1.85], [0, 0.475, zX - 0.041], [railX, railTop + 0.007, 1.85], [railX, railTop + 0.007, 1.6], [-railX + 0.048, railTop - 0.025, 0.4], [-railX + 0.048, railTop - 0.025, -0.4], [-railX + 0.048, railTop - 0.025, -0.8]]) clamp(ft, x, y, z); // the rear tube's clips on the rail's inner web // the clamps round the tubes on the rails' tops and under the crossmember
    const fh = part('frontHoses', root, [-0.1, -0.3, 0], [-railX - 0.1, railTop - 0.12, 1.37]);
    for (const [s, B] of [[-1, BL], [1, BR]]) {
      place(add(fh, new THREE.BoxGeometry(0.004, 0.034, 0.03), M.steelDark), B[0] + s * 0.003, B[1], B[2]); // the frame bracket
      place(hex(fh, 0.007, 0.012, 'x'), B[0] + s * 0.01, B[1], B[2]); // the hose end on it
      const A = [s * (railX + 0.056), L.TR + 0.06, L.ZF - 0.02]; // the bracket on the axle tube's top, between the U-bolt and the housing's end flange
      const fhA = sub(fh); // the axle bracket rides the front axle
      PINS.f.push(fhA);
      place(add(fhA, new THREE.BoxGeometry(0.024, 0.004, 0.03), M.steelDark), A[0], A[1] - 0.004, A[2]);
      place(add(fhA, new THREE.BoxGeometry(0.004, 0.013, 0.03), M.steelDark), A[0] - s * 0.01, A[1] - 0.0125, A[2]); // the bracket's tab, standing on the tube's top
      place(hex(fhA, 0.007, 0.012, 'y'), A[0], A[1] + 0.004, A[2]);
      ROUTES[s < 0 ? 'fhL' : 'fhR'] = [[B[0] + s * 0.016, B[1], B[2]], [s * (railX + 0.049), 0.6, 1.345], [s * (railX + 0.05), 0.5, 1.34], [s * (railX + 0.052), L.TR + 0.088, 1.342], [s * (railX + 0.06), L.TR + 0.085, 1.375], [A[0], A[1] + 0.02, A[2]]];
      const fhS = sub(fh); // the hose: from the frame bracket (its anchor) to the axle bracket, stretching with the travel
      add(fhS, tube(ROUTES[s < 0 ? 'fhL' : 'fhR'], 0.0055), M.kHose); // straight down behind the spring plate, between the U-bolt and the shock's lower eye, then forward under the plate to the bracket
      SPANS.push({g: fhS, a0: new V3(...ROUTES[s < 0 ? 'fhL' : 'fhR'][0]), b0: new V3(...ROUTES[s < 0 ? 'fhL' : 'fhR'].at(-1)), side: 'f'});
    }
    const ct = part('caliperTubes', root, [0, -0.3, 0.1], [-railX - 0.18, L.TR + 0.07, L.ZF - 0.1]);
    PINS.f.push(ct); // on the axle: the tubes ride with it
    for (const s of [-1, 1]) {
      const A = [s * (railX + 0.056), L.TR + 0.054, L.ZF - 0.02];
      const C = [s * (L.XF - 0.094), L.TR + 0.03, L.ZF - 0.12]; // the caliper's inboard half, its inner face
      ROUTES[s < 0 ? 'ctL' : 'ctR'] = [A, [s * (railX + 0.08), L.TR + 0.013, L.ZF - 0.09], [s * (railX + 0.095), L.TR - 0.012, L.ZF - 0.11], [s * (L.XF - 0.125), L.TR + 0.003, L.ZF - 0.12], C];
      add(ct, tube(ROUTES[s < 0 ? 'ctL' : 'ctR'], 0.0025), M.steel); // under the steering arm, outside the swivel seal and the knuckle's shell
      place(hex(ct, 0.005, 0.008, 'x'), C[0] - s * 0.004, C[1], C[2]); // the fitting on the caliper
    }
  }

  // ============================================================ rear tube, LSPV, spring, rear hose, axle tubes
  {
    const rt = part('rearTube', root, [-0.2, -0.2, 0], [-railX, railTop + 0.01, -0.6]);
    const zV = L.ZR + 0.22; // the LSPV, on the left rail's inner face ahead of the axle
    const V = [-railX + 0.062, railTopAt(zV) - 0.065, zV]; // the valve body's centre, on the rail's ramp up to the axle
    const inlet = [V[0], V[1] + 0.05, V[2] + 0.01];
    const outlet = [V[0], V[1] - 0.05, V[2] + 0.02];
    ROUTES.rt1 = [rOut, [xOut - 0.02, yMc - 0.09, zMc + 0.055], [-railX - 0.04, 0.8, zMc + 0.06], [-railX - 0.015, railTop + 0.03, 1.15], [-railX + 0.03, railTop + 0.012, 1.1], [-railX + 0.048, railTop - 0.025, 1.04], [-railX + 0.048, railTop - 0.025, 0.0], [-railX + 0.048, railTop - 0.025, -1.0], [-railX + 0.048, railTop - 0.025, -1.08], [-railX + 0.058, railTop + 0.065, -1.15], [V[0], V[1] + 0.083, V[2] + 0.005], inlet]; // along the rail's inner web (the cab and bed mounts sit on its top), over the crossmembers, up over the LSPV into its inlet
    add(rt, tube(ROUTES.rt1, 0.0025), M.steel); // No.1-3: master to the LSPV
    const HB = [-0.25, L.railY - 0.042, L.cbZ - 0.44]; // the rear hose bracket under the crossmember at z −1.1
    ROUTES.rt4 = [outlet, [V[0] + 0.02, V[1] - 0.07, zV + 0.06], [HB[0] - 0.03, HB[1] + 0.002, HB[2] - 0.035], HB];
    add(rt, tube(ROUTES.rt4, 0.0025), M.steel); // No.4: LSPV to the hose, under the crossmember
    const lv = part('lspv', root, [-0.35, 0, 0], [V[0], V[1] + 0.07, V[2]]);
    place(add(lv, new THREE.BoxGeometry(0.05, 0.09, 0.06), M.alu), V[0], V[1], V[2]);
    place(add(lv, new THREE.BoxGeometry(0.004, 0.1, 0.09), M.steelDark), -railX + 0.037, V[1], V[2]); // the bracket on the rail
    for (const dz of [-0.035, 0.035]) place(hex(lv, 0.005, 0.006, 'x'), -railX + 0.042, V[1], V[2] + dz); // its bolts' heads on the bracket's inner face
    place(add(lv, cylY(0.006, 0.01), M.alu), inlet[0], inlet[1] - 0.004, inlet[2]); // the inlet union
    place(add(lv, cylY(0.006, 0.01), M.alu), outlet[0], outlet[1] + 0.004, outlet[2]); // the outlet union
    place(hex(lv, 0.0035, 0.012, 'y'), V[0] - 0.015, V[1] + 0.05, V[2] - 0.015); // the bleeder
    place(add(lv, cylY(0.005, 0.006), M.gbBoot), V[0] - 0.015, V[1] + 0.059, V[2] - 0.015); // its cap
    const ls = part('lspvSpring', root, [-0.35, -0.1, 0], [V[0], V[1] - 0.1, V[2] - 0.08]);
    const pivot = [V[0], V[1] - 0.01, V[2] - 0.034];
    const tip = [V[0], V[1] - 0.075, V[2] - 0.06];
    place(add(ls, cylX(0.006, 0.014), M.steel), pivot[0], pivot[1], pivot[2]); // the lever's pin
    bar(ls, pivot, tip, 0.005, M.steelDark); // the lever
    const AB = [V[0], L.TR + 0.042, L.ZR + 0.012]; // the bracket on the axle tube
    const lsAB = sub(ls); // the axle bracket rides the rear axle
    PINS.r.push(lsAB);
    place(add(lsAB, new THREE.BoxGeometry(0.03, 0.03, 0.004), M.steelDark), AB[0], AB[1] + 0.01, AB[2]);
    place(add(lsAB, new THREE.BoxGeometry(0.03, 0.004, 0.03), M.steelDark), AB[0], AB[1] - 0.003, AB[2] + 0.013);
    const sTop = [tip[0], tip[1] - 0.012, tip[2] - 0.006];
    const sBot = [AB[0], AB[1] + 0.03, AB[2] - 0.006];
    const lsS = sub(ls); // the spring and its shackles: from the lever's tip to the axle bracket, stretching with the travel (the valve reads it)
    SPANS.push({g: lsS, a0: new V3(...sTop), b0: new V3(...sBot), side: 'r'});
    spring(lsS, sTop, sBot, 0.009, 0.0015, 11);
    for (const [p, q] of [[tip, sTop], [[AB[0], AB[1] + 0.02, AB[2]], sBot]]) {
      const ring = add(lsS, new THREE.TorusGeometry(0.007, 0.0015, 6, 18), M.steel); // the shackles at both ends
      ring.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
      ring.rotation.y = Math.PI / 2;
    }
    const rh = part('rearHose', root, [0, -0.15, 0.2], [HB[0] - 0.03, HB[1] - 0.06, HB[2] - 0.15]);
    place(add(rh, new THREE.BoxGeometry(0.03, 0.004, 0.034), M.steelDark), HB[0], HB[1] + 0.009, HB[2]); // the bracket under the crossmember
    place(hex(rh, 0.007, 0.012, 'y'), HB[0], HB[1] - 0.006, HB[2]);
    const T = [-0.3, L.TR + 0.046, L.ZR - 0.02]; // the tee on the axle tube's top
    ROUTES.rh = [[HB[0], HB[1] - 0.012, HB[2]], [HB[0] - 0.02, HB[1] - 0.09, HB[2] - 0.1], [T[0] + 0.01, T[1] + 0.025, T[2] + 0.08], [T[0], T[1] + 0.012, T[2]]];
    const rhS = sub(rh); // the hose: from the crossmember bracket (its anchor) to the tee on the axle, stretching with the travel
    add(rhS, tube(ROUTES.rh, 0.0055), M.kHose); // drops early, under the tail pipe's run over the axle
    SPANS.push({g: rhS, a0: new V3(...ROUTES.rh[0]), b0: new V3(...ROUTES.rh.at(-1)), side: 'r'});
    const rhT = sub(rh); // its end on the tee rides the rear axle
    PINS.r.push(rhT);
    place(hex(rhT, 0.007, 0.012, 'y'), T[0], T[1] + 0.012, T[2]);
    const at = part('axleTubes', root, [0, 0.25, -0.25], [0.2, L.TR + 0.15, L.ZR - 0.1]);
    PINS.r.push(at); // on the axle: the tee and tubes ride with it
    place(add(at, new THREE.BoxGeometry(0.03, 0.016, 0.022), M.steelDark), T[0], T[1], T[2]); // the tee
    const zA = L.ZR - 0.085; // behind the axle tubes, clear of the rear U-bolts' legs (the springs sit on the tubes)
    const yA = L.TR + 0.02;
    const wc = (s) => [s * (L.XR - 0.077), L.TR + 0.112, L.ZR]; // the wheel cylinder's inlet, just behind the backing plate
    ROUTES.atL = [[T[0] - 0.015, T[1], T[2]], [T[0] - 0.05, yA, zA], [-0.34, yA, zA], [-0.365, yA, zA - 0.014], [-0.38, yA, zA - 0.016], [-0.46, yA, zA - 0.016], [-0.475, yA, zA - 0.014], [-0.5, yA, zA], [-(L.XR - 0.125), yA + 0.01, zA], [-(L.XR - 0.125), L.TR + 0.1, L.ZR - 0.03], [-(L.XR - 0.1), L.TR + 0.112, L.ZR - 0.015], wc(-1)];
    add(at, tube(ROUTES.atL, 0.0025), M.steel); // No.4, left: up inboard of the housing's end flange, over it to the cylinder
    ROUTES.atR = [[T[0] + 0.015, T[1], T[2]], [T[0] + 0.05, yA + 0.02, zA - 0.02], [-0.16, L.TR + 0.1, L.ZR - 0.13], [0, L.TR + 0.19, L.ZR - 0.15], [0.16, L.TR + 0.1, L.ZR - 0.13], [0.3, yA + 0.02, zA - 0.02], [0.38, yA, zA - 0.016], [0.46, yA, zA - 0.016], [0.475, yA, zA - 0.014], [0.5, yA, zA], [L.XR - 0.125, yA + 0.01, zA], [L.XR - 0.125, L.TR + 0.1, L.ZR - 0.03], [L.XR - 0.1, L.TR + 0.112, L.ZR - 0.015], wc(1)];
    add(
      at,
      tube(ROUTES.atR, 0.0025),
      M.steel,
    ); // No.5, right, over the banjo's dome
    for (const s of [-1, 1]) place(hex(at, 0.005, 0.008, 'x'), s * (L.XR - 0.05), L.TR + 0.112, L.ZR - 0.012); // the fittings at the cylinders
    for (const x of [-0.5, 0.5, -0.16, 0.16]) clamp(at, x, Math.abs(x) > 0.3 ? yA - 0.004 : L.TR + 0.096, Math.abs(x) > 0.3 ? zA : L.ZR - 0.134); // the clamps on the housing
  }

  // ============================================================ accelerator pedal, link, cable, support, pump lever
  const yA0 = yPivot - 0.11; // the accelerator pedal's pivot
  const zA0 = zWall - 0.02;
  const pedalA = new THREE.Group();
  pedalA.position.set(xAccel, yA0, zA0);
  root.add(pedalA);
  const rodA = new THREE.Group();
  rodA.position.set(xAccel, yA0 - 0.06, 0);
  root.add(rodA);
  const crankA = new THREE.Group();
  const yCr = yA0 - 0.025; // the bellcrank's pivot on the firewall's engine side
  const zCr = zWall + 0.04;
  crankA.position.set(xAccel, yCr, zCr);
  root.add(crankA);
  const leverP = new THREE.Group();
  const PL = [pump.x - 0.07, pump.y + 0.02, pump.z]; // the pump's throttle lever pivot, on its left face
  leverP.position.set(...PL);
  root.add(leverP);
  const zCase0 = zCr + 0.05; // the cable casing's end at the link
  const zCase1 = pump.z - 0.06; // the casing's end at the support on the pump
  let wireA;
  let wireP;
  const tiltA = Math.atan2(0.075, 0.25);
  const armZA = (dy) => -0.0375 + ((0.125 - dy) / Math.cos(tiltA)) * Math.sin(tiltA);
  {
    const ap = part('accelPedal', pedalA, [0.1, -0.1, -0.3], [xAccel, yA0 - 0.2, zA0 - 0.06]);
    place(add(ap, cylX(0.006, 0.036), M.steel), 0, 0, 0); // the pivot pin
    const arm = add(ap, new THREE.BoxGeometry(0.014, 0.26, 0.008), M.steelDark);
    arm.position.set(0, -0.125, -0.0375);
    arm.rotation.x = tiltA;
    const pad = add(ap, new THREE.BoxGeometry(0.05, 0.11, 0.01), M.gbBoot);
    pad.position.set(0, -0.26, -0.085);
    pad.rotation.x = -0.3;
    place(add(ap, new THREE.BoxGeometry(0.012, 0.016, 0.02), M.steelDark), 0, -0.06, armZA(0.06)); // the rod's ball seat
    // the hanger on the firewall: a plate and two ears round the pin (fixed, so in the root)
    const hg = part('accelPedal', root, [0.1, -0.1, -0.3]);
    place(add(hg, new THREE.BoxGeometry(0.034, 0.06, 0.004), M.steelDark), xAccel, yA0 + 0.01, zWall - 0.004);
    for (const dx of [-0.013, 0.013]) place(add(hg, new THREE.BoxGeometry(0.004, 0.03, 0.022), M.steelDark), xAccel + dx, yA0, zA0 + 0.009);
    const zBall = zA0 + armZA(0.06);
    const lk = part('accelLink', rodA, [0.15, 0.1, 0.1], [xAccel, yA0 - 0.06, zWall]);
    place(add(lk, cylZ(0.0035, zCr - zBall), M.steel), 0, 0, (zCr + zBall) / 2); // the connecting rod through the wall
    for (const z of [zBall, zCr]) place(add(lk, new THREE.SphereGeometry(0.006, 14, 10), M.steelDark), 0, 0, z); // the ball ends
    const lk2 = part('accelLink', root, [0.15, 0.1, 0.1]);
    place(add(lk2, ringZ(0.0055, 0.012, 0.008), M.gbBoot), xAccel, yA0 - 0.06, zWall); // the grommet in the wall
    place(add(lk2, new THREE.BoxGeometry(0.04, 0.05, 0.004), M.steelDark), xAccel, yCr + 0.005, zWall + 0.004); // the link's bracket on the engine side
    place(add(lk2, new THREE.BoxGeometry(0.004, 0.02, zCr - zWall), M.steelDark), xAccel + 0.016, yCr, (zWall + zCr) / 2); // its ear
    place(add(lk2, cylX(0.004, 0.036), M.steel), xAccel, yCr, zCr); // the pivot pin
    const lk3 = part('accelLink', crankA, [0.15, 0.1, 0.1]);
    place(add(lk3, new THREE.BoxGeometry(0.006, 0.04, 0.008), M.steelDark), 0, -0.0175, 0); // the lower lever, to the rod
    place(add(lk3, new THREE.BoxGeometry(0.006, 0.055, 0.008), M.steelDark), 0, 0.025, 0); // the upper lever, to the cable
    place(add(lk3, cylX(0.007, 0.012), M.steelDark), 0, 0, 0); // the hub on the pin
    const yTip = yCr + 0.05;
    const cb = part('accelCable', root, [0.1, 0.35, 0.3], [xAccel - 0.03, yTip + 0.05, zCase0 + 0.15]);
    wireA = place(add(cb, cylZ(0.0012, 0.05), M.steel), xAccel, yTip, zCr + 0.025); // the inner wire, lever to casing
    place(add(cb, new THREE.BoxGeometry(0.004, 0.03, 0.02), M.steelDark), xAccel + 0.012, yTip, zCase0); // the casing's anchor on the link bracket
    place(add(cb, new THREE.BoxGeometry(0.03, 0.004, 0.02), M.steelDark), xAccel, yTip - 0.015, zCase0);
    place(hex(cb, 0.006, 0.03, 'z'), xAccel, yTip, zCase0 + 0.005); // the adjusting nuts
    const C1 = [PL[0], PL[1] + 0.045, zCase1]; // the casing's end at the support
    add(cb, tube([[xAccel, yTip, zCase0 + 0.02], [xAccel + 0.033, yTip + 0.025, zCase0 + 0.08], [xAccel + 0.033, yTip + 0.025, zCase0 + 0.15], [PL[0], yTip + 0.005, pump.z - 0.14], [PL[0] - 0.03, yTip - 0.045, pump.z - 0.08], [C1[0] - 0.02, C1[1] + 0.035, C1[2] - 0.025], [C1[0], C1[1] + 0.01, C1[2] - 0.02], C1], 0.004), M.kHose); // the casing: inboard of the intake's inlet elbow at the manifold's rear end, then out and down to the support
    place(hex(cb, 0.006, 0.03, 'z'), C1[0], C1[1], C1[2] + 0.005);
    wireP = place(add(cb, cylZ(0.0012, 0.05), M.steel), C1[0], C1[1], C1[2] + 0.04); // the inner wire, support to the pump lever
    const cs = part('cableSupport', root, [-0.2, 0.1, 0.2], [PL[0] - 0.02, PL[1] + 0.07, PL[2] - 0.08]);
    place(add(cs, new THREE.BoxGeometry(0.004, 0.05, 0.03), M.steelDark), pump.x - 0.07, PL[1] + 0.03, zCase1 + 0.02); // the support's plate on the pump's left face
    place(add(cs, new THREE.BoxGeometry(0.03, 0.03, 0.004), M.steelDark), PL[0] - 0.03, PL[1] + 0.045, zCase1 + 0.012); // its ear holding the casing
    place(add(cs, cylX(0.005, 0.04), M.steel), PL[0] + 0.01, PL[1], PL[2]); // the lever's pin out of the pump
    const lv = part('cableSupport', leverP, [-0.2, 0.1, 0.2]);
    place(add(lv, new THREE.BoxGeometry(0.005, 0.045, 0.008), M.steelDark), 0, 0.0225, -0.01); // the pump's throttle lever
    place(add(lv, cylX(0.008, 0.01), M.steelDark), 0, 0, 0);
  }

  // ------------------------------------------------------------ keys on every mesh, base positions
  for (const p of [...parts].reverse()) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `k:${p.key}`;
    });
  }
  const tmp = new V3();
  // ============================================================ the traces (AKIŞ): brake fluid from the master out to the wheels while the pedal is
  // down (the fluid barely moves: it carries the pressure, so the dots creep), and the air drawn out of the booster to
  // the vacuum pump on the alternator while the engine runs
  const flows = flowSet(root, M, aoSkip);
  const brakeF = [];
  const bf = (pts, n) => brakeF.push(flows.add('brake', pts, {n, r: 0.0042, speed: 0.05}));
  bf([...ROUTES.ft0, ...ROUTES.ft1.slice(1), ...ROUTES.fhL.slice(1), ...ROUTES.ctL.slice(1)], 36);
  bf([...ROUTES.ft0, ...ROUTES.ft2.slice(1), ...ROUTES.fhR.slice(1), ...ROUTES.ctR.slice(1)], 64);
  bf([...ROUTES.rt1, ...ROUTES.rt4, ...ROUTES.rh.slice(1), ...ROUTES.atL.slice(1)], 72);
  bf([...ROUTES.rt1, ...ROUTES.rt4, ...ROUTES.rh.slice(1), ...ROUTES.atR.slice(1)], 84);
  const vacF = flows.add('vac', ROUTES.vh, {n: 12, r: 0.0038, speed: 0.22});
  const vacF2 = flows.add('vac', ROUTES.vh2, {n: 14, r: 0.0038, speed: 0.22});

  const explodeK = (p, ex) => {
    const far = Math.min(1, p.ex.length() / 0.4);
    return smoother((ex * 1.25 - 0.25 * (1 - far)) / 0.9);
  };
  const yTipA = yCr + 0.05;

  /** st: {brake 0..1, throttle 0..1, explode 0..1, engineOn, flow 0..1, time, k} */
  const tmpB = new V3();
  const update = (st) => {
    const ex = st.explode ?? 0;
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, explodeK(p, ex));
    }
    // the motion (st.D: D⁻¹ per axle in this frame, motion.js): what bolts to an axle rides it, the hoses and the LSPV spring stretch to it
    if (st.D) {
      for (const side of ['f', 'r']) for (const g of PINS[side]) pin(g, st.D[side], root);
      for (const sp of SPANS) aim(sp.g, sp.a0, sp.b0, sp.a0, tmpB.copy(sp.b0).applyMatrix4(st.D[sp.side]), true);
    }
    const b = clamp01(st.brake ?? 0);
    pedalB.rotation.x = -0.3 * b;
    const fl = st.flow ?? 0;
    for (const f of brakeF) f.update(st.time ?? 0, b > 0.05 ? fl : 0, 0.6 + b);
    vacF.update(st.time ?? 0, st.engineOn ? fl : 0, st.k ?? 1);
    vacF2.update(st.time ?? 0, st.engineOn ? fl : 0, st.k ?? 1);
    rodB.position.z = 0.1 * Math.sin(0.3 * b); // the clevis, 100 mm below the pivot, goes forward into the booster
    const t = clamp01(st.throttle ?? 0);
    pedalA.rotation.x = -0.35 * t;
    const dz = 0.06 * Math.sin(0.35 * t); // the rod's ball, 60 mm below the pivot
    rodA.position.z = dz;
    crankA.rotation.x = -Math.atan2(dz, 0.035); // the lower lever follows the rod, the upper pulls the wire back
    const zTipA = zCr + 0.05 * Math.sin(crankA.rotation.x);
    wireA.position.set(xAccel, yTipA, (zTipA + zCase0) / 2);
    wireA.scale.z = (zCase0 - zTipA) / 0.05;
    leverP.rotation.x = -0.6 * t;
    const zTipP = PL[2] - 0.01 * Math.cos(leverP.rotation.x) + 0.045 * Math.sin(leverP.rotation.x);
    wireP.position.z = (zCase1 + zTipP) / 2;
    wireP.scale.z = Math.max(0.05, zTipP - zCase1) / 0.05;
  };
  return {root, parts, byKey, update};
}
