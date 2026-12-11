// The LN106's parking brake, part by part. The control is Toyota's under-dash pull handle (EPC 46104 "handle
// sub-assy, parking brake control", not a floor lever): a T-grip on a rod that slides rearward in a guide tube
// bracketed under the dash right of the steering column (LHD), held out by a pawl on the rod's ratchet teeth and
// released by twisting the grip (plunger pin). Cable No.1 drops from the rod's front end through the floor, wraps
// the wire pulley under the floor and runs rearward along the left rail to the intermediate lever hanging from the
// rail ahead of the rear axle;
// the equalizer on that lever, through which cable No.2 slides; cable No.2 from the left drum's guide support,
// through the equalizer and under the pinion nose to the right drum's guide support. The levers inside the drums
// are the wheel ends' (w:RL:handbrake, w:RR:handbrake). Frame: the truck's (+x right, +y up, +z forward,
// ground y = 0); every part is a group tagged `h:<key>` with a base position and an explode vector; update(st)
// pulls the handle out with st.park (the intermediate lever follows, the rear drums brake in truck.js) and sets the
// parts apart with st.explode.
import * as THREE from 'three';
import {cylY, cylZ, helixY, ringZ, smoother} from './gearbox.js';
import {aim, pin} from './motion.js';

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// key, Turkish name, English name; from the handle to the drums
export const HANDBRAKE_PARTS = [
  ['lever', 'El freni çekme kolu (torpido altı, T tutamak), çubuğu ve kilit dişleri', 'Parking brake pull handle (under the dash, T-grip), rod & ratchet teeth'],
  ['releaseButton', 'Çevirmeli bırakma: plancer pimi, O-ring burcu ve titreşim yayı', 'Twist release: plunger pin, O-ring bush & anti-rattle spring'],
  ['leverBracket', 'Kol kılavuz borusu, braketi, cıvataları ve pano alt kenarı (bağlam)', 'Handle guide tube, bracket, bolts & dash lower edge (context)'],
  ['cable1', 'El freni teli No.1: koldan döşemeden geçip makara üzerinden ara kola', 'Parking brake cable No.1: lever through the floor, over the pulley, to the intermediate lever'],
  ['pulley', 'Tel makarası, braketi ve pimi (döşeme altı)', 'Wire pulley, bracket & pin (under the floor)'],
  ['interLever', 'Ara kol, şasi braketi, pimi ve geri getirme yayı', 'Intermediate lever, frame bracket, pin & return spring'],
  ['equalizer', 'Eşitleyici (iki yarım), pimi ve burçları', 'Equalizer (two halves), pin & bushes'],
  ['adjustNuts', 'Ayar somunları ×2 (tel No.1 dişli ucunda)', 'Adjusting nuts ×2 (on the threaded end of cable No.1)'],
  ['cable2', 'El freni teli No.2: sol kampanadan eşitleyici üzerinden sağ kampanaya', 'Parking brake cable No.2: left drum through the equalizer to the right drum'],
  ['guideLevers', 'Tel kılavuz destekleri sol/sağ (fren tablalarında) ve pimleri', 'Cable guide supports L/R (on the backing plates) & pins'],
];

/**
 * M, HOUSE: the truck's materials (new ones are added to M); add: the truck's mesh helper; L: the truck's layout
 * (railX, railY, XR, TR, ZR). Returns {root, parts, byKey, update}.
 */
export function buildHandbrake({M, HOUSE, add, L}) {
  const names = Object.fromEntries(HANDBRAKE_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.kPanel ||= new THREE.MeshStandardMaterial({color: '#b3bac3', roughness: 0.9, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide});
  M.clSpring ||= new THREE.MeshStandardMaterial({color: '#6f7fa6', roughness: 0.4, metalness: 0.9});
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
  const bar = (parent, a, b, r, mat = M.steelDark, seg = 12) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    return m;
  };
  const tube = (parent, pts, r, mat, seg = 8) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), r, seg, false), mat);
  };
  const spring = (parent, a, b, r, wire, turns) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const s = add(parent, helixY(r, wire, turns, d.length()), M.clSpring, false);
    s.position.copy(A);
    s.quaternion.setFromUnitVectors(Y, d.normalize());
    return s;
  };
  const hexZ = (parent, r, len) => add(parent, cylZ(r, len, r, 6), M.steelDark);

  // ============================================================ the geometry that places everything
  const yFloor = 0.58;
  const HX = -0.16; // the handle's axis: right of the steering column (x -0.45), left of the tunnel's crown
  const HY = 0.94; // just under the dash's lower edge, about level with the gear lever boots' tops (the 1990 pickup cab photo shows the grip up at the dash edge, left-front of the levers)
  const ZG = 0.5; // the T-grip at rest (the wheel is at z 0.40); the rod runs forward to ZE
  const ZE = 0.78; // the rod's front end, where cable No.1 hangs from
  const PULL = 0.09; // how far the handle comes out when parked
  const FG = new V3(-0.18, yFloor, 0.72); // the floor grommet cable No.1 drops through
  const PU = new V3(-0.3, 0.5, 0.6); // the wire pulley's centre, under the floor, bracketed to the left rail
  const RP = 0.028; // its radius
  const T = new V3(-0.37, 0.53, -1.0); // the intermediate lever's pivot, under the left rail ahead of the rear axle
  const E = new V3(-0.357, 0.4, -1.0); // the equalizer: cable No.2 passes here
  const B = new V3(-0.37, 0.33, -1.0); // the intermediate lever's bottom: cable No.1's threaded end
  const GL = new V3(-(L.XR - 0.045), L.TR - 0.11, L.ZR - 0.08); // the cable guides on the backing plates, inner face, low and aft
  const GR = new V3(L.XR - 0.045, L.TR - 0.11, L.ZR - 0.08);

  // ============================================================ the pull handle in its guide tube under the dash
  let levG;
  let btnG;
  {
    const lb = part('leverBracket', root, [0.25, 0.3, 0], [HX, 0.97, 0.73]);
    place(add(lb, cylZ(0.013, 0.1, 0.013, 20), M.steelDark), HX, HY, 0.73); // the guide tube, z 0.68..0.78
    for (const z of [0.68, 0.78]) place(add(lb, ringZ(0.0095, 0.016, 0.006, 20), M.steel), HX, HY, z); // its mouths
    place(add(lb, new THREE.BoxGeometry(0.008, 0.012, 0.012), M.steelDark), HX, HY + 0.016, 0.675); // the pawl at the rear mouth
    for (const z of [0.7, 0.77]) {
      place(add(lb, new THREE.BoxGeometry(0.004, 1.0 - HY, 0.03), M.kFrame), HX - 0.015, (HY + 1.0) / 2, z); // the straps up to the dash reinforcement
      place(add(lb, cylY(0.005, 0.006, 0.005, 6), M.steelDark), HX, 0.956, z); // the bolts
    }
    place(add(lb, new THREE.BoxGeometry(0.05, 0.004, 0.1), M.kFrame), HX - 0.005, 0.952, 0.735); // the top flange
    // the dash's lower edge right of the column: see-through context, with an edge frame like the pedals' panels
    const DX0 = -0.31;
    const DX1 = -0.01;
    const DZ0 = 0.49;
    const DZ1 = 0.75;
    const DY = 1.0;
    place(add(lb, new THREE.BoxGeometry(DX1 - DX0, 0.004, DZ1 - DZ0), M.kPanel, false), (DX0 + DX1) / 2, DY, (DZ0 + DZ1) / 2);
    bar(lb, [DX0, DY, DZ0], [DX1, DY, DZ0], 0.003, M.kFrame);
    bar(lb, [DX0, DY, DZ1], [DX1, DY, DZ1], 0.003, M.kFrame);
    bar(lb, [DX0, DY, DZ0], [DX0, DY, DZ1], 0.003, M.kFrame);
    bar(lb, [DX1, DY, DZ0], [DX1, DY, DZ1], 0.003, M.kFrame);

    const lv = part('lever', root, [0, 0.25, -0.3], [HX, HY + 0.05, 0.6]);
    levG = new THREE.Group(); // slides in -z when parked
    lv.add(levG);
    bar(levG, [HX, HY, ZG + 0.03], [HX, HY, ZE], 0.007, M.steel, 14); // the rod
    place(add(levG, cylZ(0.012, 0.045, 0.012, 20), M.gbPlastic), HX, HY, ZG + 0.022); // the grip's neck
    place(add(levG, new THREE.BoxGeometry(0.1, 0.038, 0.022), M.rubber), HX, HY, ZG); // the flat rubber paddle grip (the photo: not a round T)
    place(add(levG, new THREE.BoxGeometry(0.106, 0.028, 0.016), M.rubber), HX, HY, ZG); // its rounded edge, read as a second slab
    for (let i = 0; i < 7; i++) place(add(levG, new THREE.BoxGeometry(0.006, 0.005, 0.006), M.steelDark), HX, HY + 0.008, 0.56 + i * 0.016); // the ratchet teeth behind the tube
    const rb = part('releaseButton', root, [0, 0.35, -0.4], [HX, HY + 0.05, 0.46]);
    btnG = new THREE.Group(); // moves with the rod
    rb.add(btnG);
    bar(btnG, [HX, HY, ZG - 0.004], [HX, HY, ZE + 0.03], 0.0025, M.steel, 8); // the plunger pin, through the grip and the rod, out of its front end
    place(add(btnG, ringZ(0.0028, 0.0085, 0.004, 14), M.rubber), HX, HY, ZE + 0.004); // the O-ring bush at the rod's front end
    spring(btnG, [HX, HY, ZE + 0.008], [HX, HY, ZE + 0.028], 0.0045, 0.0011, 6); // the anti-rattle spring on the pin
  }

  // ============================================================ cable No.1 over the pulley to the intermediate lever
  let drop;
  {
    const c1 = part('cable1', root, [-0.3, 0, 0], [-0.36, 0.47, -0.1]);
    // the drop from the rod's front end to the floor grommet moves with the handle: a unit bar re-aimed in update
    drop = bar(c1, [0, 0, 0], [0, 1, 0], 0.0025, M.steel, 6);
    place(add(c1, ringZ(0.004, 0.012, 0.01, 16), M.rubber), FG.x, FG.y, FG.z).rotation.x = Math.PI / 2; // the floor grommet
    // bare wire under the floor: down and outboard to the pulley's front, round its underside and rearward
    const wire = [FG.toArray(), [FG.x - 0.02, FG.y - 0.025, FG.z - 0.02], [PU.x + 0.02, PU.y + 0.03, PU.z + RP + 0.03], [PU.x, PU.y + 0.004, PU.z + RP], [PU.x, PU.y - RP * 0.72, PU.z + RP * 0.72], [PU.x, PU.y - RP, PU.z], [PU.x - 0.005, PU.y - RP - 0.003, PU.z - 0.08]];
    tube(c1, wire, 0.0025, M.steel, 6);
    // the sheathed run rearward along the rail, the wire out of its end to the lever's threaded clevis
    const sheath = [wire[wire.length - 1], [-0.36, 0.465, 0.3], [-0.36, 0.455, -0.1], [-0.365, 0.415, -0.24], [-0.365, 0.415, -0.4], [-0.37, 0.43, -0.6], [-0.37, 0.39, -0.85], [-0.37, 0.345, -0.94]]; // dips under the transfer crossmember at z −0.32
    tube(c1, sheath, 0.0055, M.kHose);
    bar(c1, [-0.37, 0.345, -0.94], [B.x, B.y, B.z + 0.03], 0.0025, M.steel, 6);
    for (const [z, y] of [[0.3, 0.455], [0.0, 0.452], [-0.45, 0.418], [-0.6, 0.43], [-0.85, 0.38]]) place(add(c1, new THREE.BoxGeometry(0.008, 0.016, 0.01), M.kFrame), -0.378, y, z); // clips to the rail
    const pu = part('pulley', root, [-0.3, -0.2, 0.2], [PU.x, PU.y, PU.z]);
    const disc = add(pu, new THREE.CylinderGeometry(RP, RP, 0.012, 32), M.steel);
    disc.rotation.z = Math.PI / 2;
    disc.position.copy(PU);
    const groove = add(pu, new THREE.CylinderGeometry(RP - 0.004, RP - 0.004, 0.014, 32), M.steelDark);
    groove.rotation.z = Math.PI / 2;
    groove.position.copy(PU);
    bar(pu, [PU.x - 0.012, PU.y, PU.z], [PU.x - 0.03, PU.y, PU.z], 0.005, M.steel, 10); // the pin
    place(add(pu, new THREE.BoxGeometry(0.004, 0.07, 0.1), M.kFrame), PU.x - 0.016, PU.y + 0.015, PU.z); // the bracket plate
    place(add(pu, new THREE.BoxGeometry(-L.railX + 0.035 - (PU.x - 0.016), 0.02, 0.03), M.kFrame), (-L.railX + 0.035 + PU.x - 0.016) / 2, 0.54, PU.z); // its arm to the rail's inner face
  }

  // ============================================================ the intermediate lever, the equalizer and the adjusting nuts
  let ilG;
  let eqG;
  {
    const il = part('interLever', root, [-0.3, -0.25, 0], [T.x, T.y - 0.1, T.z]);
    place(add(il, new THREE.BoxGeometry(0.004, 0.05, 0.06), M.kFrame), -L.railX + 0.035 + 0.002, T.y - 0.03, T.z); // the bracket on the rail's inner face
    place(add(il, new THREE.BoxGeometry(0.03, 0.004, 0.06), M.kFrame), -L.railX + 0.035 + 0.015, L.railY - 0.077, T.z); // its foot under the rail
    bar(il, [-L.railX + 0.035, T.y, T.z], [T.x + 0.012, T.y, T.z], 0.005, M.steel, 10); // the pivot pin
    ilG = new THREE.Group();
    ilG.position.copy(T);
    il.add(ilG);
    place(add(ilG, new THREE.BoxGeometry(0.008, 0.22, 0.03), M.steelDark), 0, -0.11, 0); // the lever hangs from the pin
    place(add(ilG, new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16), M.steelDark), 0, 0, 0).rotation.z = Math.PI / 2; // its boss
    // the return spring, from the lever's foot up to a hook on the crossmember behind
    spring(il, [T.x, B.y + 0.01, T.z - 0.012], [T.x + 0.01, L.railY - 0.035, -1.085], 0.007, 0.0014, 14);
    place(add(il, cylY(0.004, 0.03, 0.004, 8), M.steelDark), T.x + 0.01, L.railY - 0.03, -1.085); // the hook stub
    const eq = part('equalizer', root, [-0.3, -0.45, 0], [E.x + 0.03, E.y, E.z]);
    eqG = new THREE.Group();
    eqG.position.copy(T);
    eq.add(eqG);
    const ey = E.y - T.y;
    const ex = E.x - T.x;
    for (const dz of [-0.014, 0.014]) place(add(eqG, new THREE.BoxGeometry(0.03, 0.036, 0.004), M.steelDark), ex + 0.012, ey, dz); // the two halves, astride cable No.2
    place(add(eqG, new THREE.BoxGeometry(0.03, 0.006, 0.032), M.steelDark), ex + 0.012, ey - 0.018, 0); // the saddle the cable rides in
    bar(eqG, [-0.006, ey, 0], [ex + 0.03, ey, 0], 0.004, M.steel, 8); // the pin through the lever
    for (const dx of [0.0, 0.02]) place(add(eqG, ringZ(0.004, 0.0065, 0.006, 12), M.brass), ex + dx, ey, 0).rotation.y = Math.PI / 2; // bushes
    const an = part('adjustNuts', root, [-0.3, -0.4, -0.15], [B.x, B.y - 0.02, B.z - 0.03]);
    bar(an, [B.x, B.y, B.z + 0.03], [B.x, B.y, B.z - 0.045], 0.003, M.steel, 8); // the threaded end through the lever
    for (const dz of [-0.022, -0.034]) hexZ(an, 0.008, 0.01).position.set(B.x, B.y, B.z + dz);
  }

  const HALVES = []; // the cable's two halves, equalizer to drum
  let glG = null;
  // ============================================================ cable No.2, drum to drum through the equalizer
  {
    const c2 = part('cable2', root, [0, -0.3, 0.3], [0.0, 0.26, L.ZR + 0.2]);
    const path = [
      GL.toArray(),
      [GL.x + 0.035, GL.y + 0.015, GL.z + 0.045],
      [GL.x + 0.075, GL.y + 0.03, GL.z + 0.09],
      [-0.5, 0.38, L.ZR + 0.14],
      [-0.42, 0.4, L.ZR + 0.3],
      E.toArray(),
      [-0.3, 0.3, L.ZR + 0.33], // under the muffler's outboard edge
      [-0.05, 0.245, L.ZR + 0.22],
      [0.2, 0.25, L.ZR + 0.16],
      [0.42, 0.33, L.ZR + 0.12],
      [0.52, 0.37, L.ZR + 0.12],
      [GR.x - 0.075, GR.y + 0.03, GR.z + 0.09],
      [GR.x - 0.035, GR.y + 0.015, GR.z + 0.045],
      GR.toArray(),
    ];
    // in two halves from the equalizer: each turns and stretches from the equalizer to its drum as the axle moves
    const iE = path.findIndex((q) => q[0] === E.x && q[1] === E.y && q[2] === E.z);
    for (const [pts, G] of [[path.slice(0, iE + 1).reverse(), GL], [path.slice(iE), GR]]) {
      const half = new THREE.Group();
      c2.add(half);
      tube(half, pts, 0.0055, M.kHose);
      place(add(half, new THREE.BoxGeometry(0.012, 0.012, 0.03), M.steelDark), G.x, G.y, G.z - 0.01); // the end clevis at the drum
      HALVES.push({g: half, a0: E.clone(), b0: G.clone()});
    }
    const gl = part('guideLevers', root, [0, -0.3, 0.6], [GR.x - 0.02, GR.y + 0.03, GR.z]);
    glG = gl;
    for (const [G, s] of [[GL, 1], [GR, -1]]) {
      place(add(gl, new THREE.BoxGeometry(0.012, 0.04, 0.06), M.kFrame), G.x + s * 0.048, G.y + 0.007, G.z + 0.045); // on the backing plate's back, under the housing's end flange, where the cable comes through
      bar(gl, [G.x + s * 0.042, G.y + 0.015, G.z + 0.045], [G.x + s * 0.058, G.y + 0.015, G.z + 0.045], 0.004, M.steel, 8); // the pin
    }
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `h:${p.key}`;
    });
  }
  const tmp = new V3();
  const tmpB = new V3();
  /** st: {park 0..1, explode 0..1, D: {f, r} (the axles' motion, motion.js)} */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
    if (st.D) {
      // the motion: the guide supports ride the rear axle, the cable halves reach from the equalizer to them
      pin(glG, st.D.r, root);
      for (const h of HALVES) aim(h.g, h.a0, h.b0, h.a0, tmpB.copy(h.b0).applyMatrix4(st.D.r), true);
    }
    const park = clamp01(st.park ?? 0);
    levG.position.z = -PULL * park; // the handle comes out toward the driver
    btnG.position.z = -PULL * park;
    // the cable's drop follows the rod's front end down to the floor grommet
    tmp.set(HX, HY, ZE - PULL * park).sub(FG);
    drop.scale.y = tmp.length();
    drop.position.copy(FG).addScaledVector(tmp, 0.5);
    drop.quaternion.setFromUnitVectors(Y, tmp.normalize());
    ilG.rotation.x = -0.14 * park; // the intermediate lever swings its foot forward
    eqG.rotation.x = -0.14 * park;
  };
  return {root, parts, byKey, update};
}
