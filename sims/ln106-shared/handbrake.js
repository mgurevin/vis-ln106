// The LN106's parking brake, part by part (LHD: the lever on the left of the tunnel): the floor lever with its grip,
// ratchet and release button on a base bracket; cable No.1 down through the floor, over the wire pulley under the
// floor and rearward along the left rail to the intermediate lever hanging from the rail ahead of the rear axle;
// the equalizer on that lever, through which cable No.2 slides; cable No.2 from the left drum's guide support,
// through the equalizer and under the pinion nose to the right drum's guide support. The levers inside the drums
// are the wheel ends' (w:RL:handbrake, w:RR:handbrake). Frame: the truck's (+x right, +y up, +z forward,
// ground y = 0); every part is a group tagged `h:<key>` with a base position and an explode vector; update(st)
// pulls the lever up with st.park (the intermediate lever follows, the rear drums brake in truck.js) and sets the
// parts apart with st.explode.
import * as THREE from 'three';
import {cylY, cylZ, helixY, ringZ, smoother} from './gearbox.js';

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// key, Turkish name, English name; from the lever to the drums
export const HANDBRAKE_PARTS = [
  ['lever', 'El freni kolu, tutamağı ve mandal (kilit) dişlisi', 'Parking brake lever, grip & ratchet'],
  ['releaseButton', 'Bırakma düğmesi, basma pimi, burcu ve titreşim yayı', 'Release button, plunger pin, bush & anti-rattle spring'],
  ['leverBracket', 'Kol taban braketi, pivot pimi, cıvataları ve döşeme (bağlam)', 'Lever base bracket, pivot pin, bolts & floor (context)'],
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
  const PV = new V3(-0.31, 0.65, -0.14); // the lever's pivot, on the floor left of the tunnel
  const PU = new V3(-0.34, 0.5, 0.08); // the wire pulley's centre, under the floor
  const RP = 0.028; // its radius
  const T = new V3(-0.37, 0.53, -1.0); // the intermediate lever's pivot, under the left rail ahead of the rear axle
  const E = new V3(-0.357, 0.4, -1.0); // the equalizer: cable No.2 passes here
  const B = new V3(-0.37, 0.33, -1.0); // the intermediate lever's bottom: cable No.1's threaded end
  const GL = new V3(-(L.XR - 0.045), L.TR - 0.11, L.ZR - 0.08); // the cable guides on the backing plates, inner face, low and aft
  const GR = new V3(L.XR - 0.045, L.TR - 0.11, L.ZR - 0.08);

  // ============================================================ the lever on its bracket
  let levG;
  let btnG;
  {
    const lb = part('leverBracket', root, [0, -0.3, 0], [PV.x, yFloor + 0.02, PV.z]);
    place(add(lb, new THREE.BoxGeometry(0.07, 0.004, 0.13), M.kFrame), PV.x, yFloor + 0.002, PV.z + 0.01);
    for (const sx of [-1, 1]) place(add(lb, new THREE.BoxGeometry(0.004, 0.09, 0.09), M.kFrame), PV.x + sx * 0.016, yFloor + 0.049, PV.z + 0.01);
    for (const dz of [-0.045, 0.045]) place(add(lb, cylY(0.005, 0.006, 0.005, 6), M.steelDark), PV.x, yFloor + 0.007, PV.z + 0.01 + dz);
    bar(lb, [PV.x - 0.025, PV.y, PV.z], [PV.x + 0.025, PV.y, PV.z], 0.007, M.steel, 12); // the pivot pin
    place(add(lb, new THREE.BoxGeometry(0.24, 0.004, 0.56), M.kPanel, false), -0.34, yFloor, -0.04); // the floor beside the tunnel (context)
    const lv = part('lever', root, [0, 0.35, 0], [PV.x, PV.y + 0.12, PV.z + 0.22]);
    // the ratchet plate stands still on the bracket; the lever turns about the pivot
    const rat = add(lv, new THREE.CylinderGeometry(0.042, 0.042, 0.005, 24, 1, false, Math.PI * 0.95, Math.PI * 0.6), M.steelDark);
    rat.rotation.z = Math.PI / 2;
    rat.position.set(PV.x + 0.011, PV.y, PV.z);
    levG = new THREE.Group();
    levG.position.copy(PV);
    lv.add(levG);
    bar(levG, [0, 0, 0], [0, 0.04, 0.3], 0.011, M.steelDark, 12); // the arm forward
    add(levG, new THREE.SphereGeometry(0.014, 16, 12), M.steelDark); // the boss at the pivot
    bar(levG, [0, 0, 0], [0, -0.045, -0.03], 0.008, M.steelDark, 10); // the short arm the cable pulls
    bar(levG, [0, 0.04, 0.3], [0, 0.052, 0.41], 0.016, M.rubber, 16); // the grip
    const rb = part('releaseButton', root, [0, 0.45, 0.1], [PV.x, PV.y + 0.07, PV.z + 0.43]);
    btnG = new THREE.Group();
    btnG.position.copy(PV);
    rb.add(btnG);
    place(add(btnG, new THREE.SphereGeometry(0.01, 16, 12), M.gbPlastic), 0, 0.054, 0.418); // the button
    bar(btnG, [0, 0.046, 0.4], [0, 0.012, 0.04], 0.003, M.steel, 8); // the plunger pin inside the lever
    place(add(btnG, cylZ(0.006, 0.012, 0.006, 12), M.brass), 0, 0.014, 0.05); // its bush
    spring(btnG, [0, 0.03, 0.2], [0, 0.034, 0.24], 0.005, 0.0012, 6); // the anti-rattle spring
  }

  // ============================================================ cable No.1 over the pulley to the intermediate lever
  {
    const A1 = [PV.x, PV.y - 0.045, PV.z - 0.03];
    const c1 = part('cable1', root, [-0.3, 0, 0], [-0.36, 0.47, -0.4]);
    // bare wire from the lever down through the floor and round the pulley
    const wire = [A1, [PV.x - 0.005, yFloor + 0.005, -0.1], [PV.x - 0.012, yFloor - 0.01, -0.04], [PU.x, PU.y + RP + 0.012, PU.z - 0.03], [PU.x, PU.y + RP, PU.z], [PU.x, PU.y, PU.z + RP], [PU.x, PU.y - RP, PU.z], [PU.x - 0.008, PU.y - RP - 0.004, PU.z - 0.08]];
    tube(c1, wire, 0.0025, M.steel, 6);
    place(add(c1, ringZ(0.004, 0.012, 0.01, 16), M.rubber), PV.x - 0.012, yFloor, -0.045).rotation.x = Math.PI / 2; // the floor grommet
    // the sheathed run rearward along the rail, the wire out of its end to the lever's threaded clevis
    const sheath = [wire[wire.length - 1], [-0.36, 0.46, -0.3], [-0.37, 0.44, -0.6], [-0.37, 0.39, -0.85], [-0.37, 0.345, -0.94]];
    tube(c1, sheath, 0.0055, M.kHose);
    bar(c1, [-0.37, 0.345, -0.94], [B.x, B.y, B.z + 0.03], 0.0025, M.steel, 6);
    for (const z of [-0.3, -0.6, -0.85]) place(add(c1, new THREE.BoxGeometry(0.008, 0.016, 0.01), M.kFrame), -0.378, 0.46 - 0.07 * ((-0.3 - z) / 0.55) - 0.01, z); // clips to the rail
    const pu = part('pulley', root, [-0.3, -0.2, 0.2], [PU.x, PU.y, PU.z]);
    const disc = add(pu, new THREE.CylinderGeometry(RP, RP, 0.012, 32), M.steel);
    disc.rotation.z = Math.PI / 2;
    disc.position.copy(PU);
    const groove = add(pu, new THREE.CylinderGeometry(RP - 0.004, RP - 0.004, 0.014, 32), M.steelDark);
    groove.rotation.z = Math.PI / 2;
    groove.position.copy(PU);
    bar(pu, [PU.x - 0.012, PU.y, PU.z], [PU.x - 0.03, PU.y, PU.z], 0.005, M.steel, 10); // the pin
    place(add(pu, new THREE.BoxGeometry(0.004, 0.07, 0.1), M.kFrame), PU.x - 0.016, PU.y + 0.015, PU.z); // the bracket plate
    place(add(pu, new THREE.BoxGeometry(0.03, 0.02, 0.03), M.kFrame), -L.railX + 0.035 + 0.016, 0.53, PU.z); // to the rail's inner face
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

  // ============================================================ cable No.2, drum to drum through the equalizer
  {
    const c2 = part('cable2', root, [0, -0.3, 0.3], [0.0, 0.26, L.ZR + 0.2]);
    const path = [
      GL.toArray(),
      [GL.x + 0.035, GL.y + 0.025, GL.z + 0.05],
      [GL.x + 0.075, GL.y + 0.05, GL.z + 0.1],
      [-0.5, 0.38, L.ZR + 0.14],
      [-0.42, 0.4, L.ZR + 0.3],
      E.toArray(),
      [-0.25, 0.34, L.ZR + 0.34],
      [-0.05, 0.245, L.ZR + 0.22],
      [0.2, 0.25, L.ZR + 0.16],
      [0.42, 0.33, L.ZR + 0.12],
      [0.52, 0.37, L.ZR + 0.12],
      [GR.x - 0.075, GR.y + 0.05, GR.z + 0.1],
      [GR.x - 0.035, GR.y + 0.025, GR.z + 0.05],
      GR.toArray(),
    ];
    tube(c2, path, 0.0055, M.kHose);
    for (const G of [GL, GR]) place(add(c2, new THREE.BoxGeometry(0.012, 0.012, 0.03), M.steelDark), G.x, G.y, G.z - 0.01); // the end clevises at the drums
    const gl = part('guideLevers', root, [0, -0.3, 0.6], [GR.x - 0.02, GR.y + 0.03, GR.z]);
    for (const [G, s] of [[GL, 1], [GR, -1]]) {
      place(add(gl, new THREE.BoxGeometry(0.012, 0.04, 0.06), M.kFrame), G.x + s * 0.012, G.y + 0.02, G.z + 0.01);
      bar(gl, [G.x + s * 0.004, G.y, G.z - 0.022], [G.x + s * 0.02, G.y, G.z - 0.022], 0.004, M.steel, 8); // the pin
    }
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `h:${p.key}`;
    });
  }
  const tmp = new V3();
  /** st: {park 0..1, explode 0..1} */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
    const park = clamp01(st.park ?? 0);
    levG.rotation.x = -0.66 * park; // the grip rises 38°
    btnG.rotation.x = -0.66 * park;
    ilG.rotation.x = -0.14 * park; // the intermediate lever swings its foot forward
    eqG.rotation.x = -0.14 * park;
  };
  return {root, parts, byKey, update};
}
