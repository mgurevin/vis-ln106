// The LN106's air intake and exhaust, part by part: the cool-air duct behind the left headlight, the round top-loading
// air cleaner on the left inner fender with its element and the hose–pipe–hose run to the intake manifold's elbow; the
// front exhaust pipe off the manifold down the right of the bell housing and along the gearbox, its cross run behind
// the transfer case over the rear propshaft to the left (with the braided flex section) and the two-bolt flange where
// it meets the tail pipe assembly, the muffler ahead of the rear axle on the left, the tail pipe over the axle to the
// left rear corner, the flange bolts, rubber hangers and heat insulators. Frame: the truck's (+x right, +y up,
// +z forward, ground y = 0); every part is a group tagged `x:<key>` with a base position and an explode vector;
// update(st) sets the parts apart with st.explode and slides the air and exhaust-gas traces with st.time when st.flow
// is on. The route (front pipe right, crossover behind the transfer, muffler left of the propshaft, tail pipe out at
// the rear left, the tank on the right) is read from underside photographs of a JDM double-cab LN106 and the EPC
// drawings (front pipe 17410, muffler-and-tail-pipe assembly 17430); the pipe diameter is a visual estimate.
import * as THREE from 'three';
import {cylY, cylZ, ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);

// key, Turkish name, English name; the air in, then the gas out
export const EXHAUST_PARTS = [
  ['airInlet', 'Soğuk hava kanalı: filtre ağzından iç çamurluk deliğiyle çamurluk içine, sol far arkasına', "Cool-air duct: from the cleaner's snout through the inner guard into the fender, to behind the left headlight"],
  ['airCleaner', 'Hava filtresi kutusu (yuvarlak, üstten açılır), kapağı, kelebek somunu ve braketi', 'Air cleaner case (round, top-loading), cap, wing nut & bracket'],
  ['airElement', 'Hava filtresi elemanı (kağıt)', 'Air cleaner element (paper)'],
  ['airHose', 'Hava hortumu No.1, ara boru ve hortum No.2: filtre kapağından emme dirseğine, kelepçeleri', 'Air hose No.1, pipe & hose No.2: cleaner cap to the intake elbow, clamps'],
  ['frontPipe', 'Ön egzoz borusu: manifold flanşından debriyaj muhafazasının sağından aşağı, şanzıman yanından transfere, contası', 'Front exhaust pipe: manifold flange down the right of the bell housing, along the gearbox to the transfer, gasket'],
  ['crossover', 'Ön borunun çapraz kısmı: transfer arkasında şaftın üzerinden sola, örgülü esnek parça, kuyruk borusu flanşı (2 cıvata)', "Front pipe's cross run: over the propshaft behind the transfer to the left, braided flex section, tail pipe flange (2 bolts)"],
  ['muffler', 'Susturucu (kuyruk borusuyla tek parça): sol kuşak içinde, arka aksın önünde', 'Muffler (one piece with the tail pipe): inside the left rail, ahead of the rear axle'],
  ['tailPipe', 'Kuyruk borusu: aksın üzerinden sol arka köşeye', 'Tail pipe: over the axle to the left rear corner'],
  ['exhaustClamps', 'Egzoz flanş bağlantıları: manifold somunları, kuyruk borusu flanşının yaylı cıvataları', 'Exhaust flange fasteners: manifold nuts, spring-loaded bolts of the tail pipe flange'],
  ['hangers', 'Egzoz askıları (lastik halkalar) ve şasi braketleri', 'Exhaust hangers (rubber rings) & frame brackets'],
  ['heatShields', 'Egzoz ısı kalkanları: ön boru No.1 ve döşeme altı', 'Exhaust heat insulators: front pipe No.1 & under the floor'],
];

/**
 * M, HOUSE: the truck's materials; add: the truck's mesh helper; aoSkip: meshes the AO pass leaves out; L: the layout
 * (railX, railY, ZR); flange: the exhaust manifold's outlet flange (x, y, z) and the manifold log for the gas trace;
 * elbow: the intake manifold's elbow mouth the air hose fits on. Returns {root, parts, byKey, update, cleaner}.
 */
export function buildExhaust({M, HOUSE, add, aoSkip, L, flange = [0.225, 0.775, 1.207], manifold = {front: [0.215, 0.9, 1.5], rear: [0.215, 0.9, 1.207], down: [0.225, 0.84, 1.207]}, elbow = [-0.3, 1.06, 1.15], elbowIn = [-0.235, 0.98, 1.16]}) {
  const names = Object.fromEntries(EXHAUST_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kPanel ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide}); // a section of the inner guard, translucent
  M.exPipe ||= new THREE.MeshStandardMaterial({color: '#6b6560', roughness: 0.75, metalness: 0.45});
  M.exFlex ||= new THREE.MeshStandardMaterial({color: '#8f8a84', roughness: 0.5, metalness: 0.7});
  M.exMuffler ||= new THREE.MeshStandardMaterial({color: '#8a857f', roughness: 0.65, metalness: 0.5});
  M.exShield ||= new THREE.MeshStandardMaterial({color: '#a8acb1', roughness: 0.55, metalness: 0.6, side: THREE.DoubleSide});
  M.exPaper ||= new THREE.MeshStandardMaterial({color: '#e6dcb8', roughness: 0.95, metalness: 0});
  HOUSE.airCleaner ||= new THREE.MeshStandardMaterial({color: '#232529', roughness: 0.7, metalness: 0.3});
  HOUSE.airCleaner.userData.solid ||= {color: HOUSE.airCleaner.color.clone(), opacity: 1};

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
  const tube = (parent, pts, r, mat, seg = 12) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, Math.max(32, pts.length * 12), r, seg, false), mat);
  };
  const ringAt = (parent, p, dir, r, w, t = 0.004, mat = M.steelDark) => {
    const m = add(parent, ringZ(r, r + t, w, 24), mat);
    m.position.set(...p);
    m.quaternion.setFromUnitVectors(Z, new V3(...dir).normalize());
    return m;
  };
  const ringsAlong = (parent, pts, n, r, w, t, mat, u0 = 0, u1 = 1) => {
    // n - 1 rings spaced evenly over the path's u0..u1 (the whole path by default)
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'centripetal');
    for (let i = 1; i < n; i++) {
      const u = u0 + ((u1 - u0) * i) / n;
      const p = c.getPointAt(u);
      const d = c.getTangentAt(u);
      ringAt(parent, [p.x, p.y, p.z], [d.x, d.y, d.z], r, w, t, mat);
    }
  };
  const hexY = (parent, r, len) => add(parent, cylY(r, len, r, 6), M.steelDark);

  // ============================================================ the air: cool-air duct, cleaner, element, hose–pipe–hose
  const AC = new V3(-0.6, 0.93, 1.26); // the cleaner's centre, left inner fender, ahead of the booster and the master cylinders
  const AR = 0.135;
  const AH = 0.17;
  const LID = AC.y + AH / 2 + 0.014; // the cap's top face
  const OUT = [AC.x + AR + 0.07, AC.y + 0.02, AC.z + 0.04]; // the outlet stub's mouth: on the lower case's side toward the engine (EPC 171019-A: the cap is a plain lid)
  const XP = -0.766; // the left inner guard (the apron wall) the cleaner hangs on; the inlet duct passes through it into the fender cavity (the Safari SS106HF snorkel guide: the hole 70 mm below the inner wall's top edge)
  const IN = [-0.752, 0.9, 1.32]; // the inlet snout's mouth: off the case's outboard side, pointing at the inner guard
  {
    const ai = part('airInlet', root, [-0.3, -0.2, 0.3], [-0.8, 0.86, 1.6]);
    const H3 = [[IN[0] + 0.024, IN[1], IN[2]], IN, [-0.78, 0.9, 1.328], [-0.8, 0.897, 1.352], [-0.804, 0.892, 1.39], [-0.804, 0.89, 1.41]]; // hose No.3: over the snout, through the inner guard, turning forward in the fender cavity
    tube(ai, H3, 0.024, M.kHose);
    tube(ai, [[-0.804, 0.89, 1.39], [-0.804, 0.84, 1.86]], 0.022, M.gbPlastic); // the inlet pipe forward over the wheel well, inside the fender (the hoses slide over its ends)
    tube(ai, [[-0.804, 0.842, 1.84], [-0.804, 0.835, 1.9], [-0.802, 0.8, 1.945], [-0.8, 0.745, 1.96]], 0.024, M.kHose); // the cool-air hose down to the duct behind the headlight
    place(add(ai, cylY(0.03, 0.03, 0.025, 20), M.gbPlastic), -0.798, 0.73, 1.96); // the duct's connector, turned down (its exact place is a guess)
    box(ai, 0.05, 0.012, 0.08, M.gbPlastic, -0.798, 0.712, 1.965); // the duct's mouth over the wheel well, behind the left headlight
    ringAt(ai, [-0.738, 0.9, 1.32], [1, 0, 0], 0.025, 0.008); // the three clamps: hose No.3 on the snout, the hoses on the pipe's ends
    ringAt(ai, [-0.804, 0.89, 1.405], [0, -0.1, 1], 0.025, 0.008);
    ringAt(ai, [-0.804, 0.841, 1.848], [0, -0.1, 1], 0.025, 0.008);
    box(ai, 0.002, 0.15, 0.32, M.kPanel, XP, 0.895, 1.33, false); // the inner guard around the hole, as a translucent section
    ringAt(ai, [XP, 0.9, 1.326], [1, 0, 0.12], 0.0245, 0.014, 0.008, M.rubber); // the rubber grommet in the hole
    box(ai, 0.016, 0.03, 0.02, M.kFrame, XP - 0.008, 0.878, 1.5); // the pipe's clips to the inner guard's outer face
    box(ai, 0.016, 0.03, 0.02, M.kFrame, XP - 0.008, 0.86, 1.7);
    const ac = part('airCleaner', root, [-0.35, 0.25, 0], [AC.x, AC.y, AC.z]);
    place(add(ac, cylY(AR, AH, AR, 48), HOUSE.airCleaner), AC.x, AC.y, AC.z); // the case
    place(add(ac, cylY(AR + 0.004, 0.012, AR + 0.004, 48), M.steelDark), AC.x, AC.y + AH / 2 + 0.004, AC.z); // the cap's rim
    place(add(ac, cylY(AR - 0.02, 0.01, AR + 0.002, 48), M.steelDark), AC.x, AC.y + AH / 2 + 0.014, AC.z); // the domed cap
    place(add(ac, cylY(0.008, 0.012, 0.008, 12), M.steelDark), AC.x, LID + 0.011, AC.z); // the centre stud
    box(ac, 0.03, 0.006, 0.01, M.steelDark, AC.x, LID + 0.02, AC.z); // the wing nut
    for (const a of [0.3, 2.4, 4.5]) box(ac, 0.016, 0.03, 0.008, M.steelDark, AC.x + (AR + 0.004) * Math.sin(a), AC.y + AH / 2 - 0.01, AC.z + (AR + 0.004) * Math.cos(a)); // the spring clips
    bar(ac, [AC.x + AR - 0.02, AC.y + 0.01, AC.z + 0.02], OUT, 0.03, HOUSE.airCleaner, 24); // the outlet stub off the case's side, toward the engine (hose No.1 slides over it)
    bar(ac, [AC.x - 0.04, IN[1], IN[2]], IN, 0.021, HOUSE.airCleaner, 20); // the inlet snout off the case's outboard side, toward the inner guard (hose No.3 slides over it)
    box(ac, 0.06, 0.04, 0.2, M.kFrame, AC.x - 0.1, AC.y - 0.06, AC.z); // the bracket to the inner fender
    bar(ac, [AC.x - 0.1, AC.y - 0.04, AC.z - 0.08], [AC.x - 0.1, AC.y - 0.04, AC.z + 0.08], 0.006, M.kFrame, 8);
    const ae = part('airElement', root, [-0.35, 0.55, 0], [AC.x, AC.y, AC.z]);
    place(add(ae, ringZ(0.07, AR - 0.012, AH - 0.03, 48), M.exPaper), AC.x, AC.y, AC.z).rotation.x = Math.PI / 2; // the pleated ring
    for (const dy of [-1, 1]) place(add(ae, ringZ(0.068, AR - 0.01, 0.003, 48), M.rubber), AC.x, AC.y + dy * (AH / 2 - 0.016), AC.z).rotation.x = Math.PI / 2; // the end seals
    const ah = part('airHose', root, [-0.2, 0.5, 0.1], [-0.4, 1.09, 1.4]);
    const HA = [[OUT[0] - 0.025, OUT[1] - 0.003, OUT[2] + 0.006], OUT, [-0.37, 1.0, 1.29], [-0.335, 1.04, 1.27], [-0.33, 1.05, 1.26]]; // hose No.1: over the case's stub, up and in ahead of the brake master cylinder, then BACK toward the manifold's rear end, over the pipe's end
    const HB = [[-0.33, 1.05, 1.26], [-0.315, 1.06, 1.21]]; // the air cleaner pipe, the hoses over its ends
    const HC = [[-0.32, 1.057, 1.225], [-0.315, 1.06, 1.21], [-0.305, 1.062, 1.18], elbow, [elbow[0] + 0.02, elbow[1], elbow[2] - 0.005]]; // hose No.2 over the pipe's end and the elbow's spigot at the manifold's rear end (LN1xx bay photographs: the corrugated hose comes forward from the cleaner to the elbow in the rear half)
    tube(ah, HA, 0.035, M.kHose, 16);
    tube(ah, HB, 0.03, M.gbPlastic, 16);
    tube(ah, HC, 0.035, M.kHose, 16); // wider: it slides over the elbow's spigot and its retaining bead
    ringsAlong(ah, HA, 9, 0.035, 0.006, 0.003, M.kHose, 0.42, 0.8); // the bellows section in the hose's middle: the moulded elbow off the stub and the straight end stay smooth (an LN106 hose photograph: eBay 177385998771)
    ringAt(ah, [OUT[0] - 0.012, OUT[1] - 0.001, OUT[2] + 0.003], [1, 0.1, -0.2], 0.036, 0.008); // the four clamps, each over a hose end on its stub, pipe or spigot
    ringAt(ah, [-0.329, 1.051, 1.253], [0.3, 0.2, -1], 0.036, 0.008);
    ringAt(ah, [-0.317, 1.06, 1.217], [0.3, 0.05, -1], 0.036, 0.008);
    ringAt(ah, [elbow[0] + 0.012, elbow[1] - 0.004, elbow[2]], [1, -0.2, 0], 0.036, 0.008);
  }

  // ============================================================ the gas: front pipe, cross run with the flex, muffler, tail pipe, fasteners, hangers, shields
  const R = 0.024; // the pipes' radius (≈ 48 mm, a visual estimate)
  const F0 = flange;
  const XL = -0.18; // the line inside the left rail the assembly hangs on
  const MZ0 = -0.66; // the muffler, z MZ0..MZ1
  const MZ1 = -1.14; // the oval can is ≈480 long
  const MY = 0.4;
  const FJ = [XL, MY, -0.585]; // the two-bolt flange: front pipe to the tail pipe assembly, left of the propshaft
  const XT = -0.56; // the tail pipe's exit, inboard of the left rear corner
  const ZT = L.ZR - 0.66;
  const FP = [F0, [0.25, 0.7, 1.1], [0.3, 0.56, 1.0], [0.32, 0.45, 0.85], [0.31, 0.41, 0.62], [0.3, 0.41, 0.3], [0.29, 0.42, 0.0], [0.3, 0.45, -0.05]]; // down the right of the housing, along the gearbox
  const XO = [[0.3, 0.45, -0.05], [0.3, 0.46, -0.19], [0.22, 0.53, -0.3], [0.15, 0.6, -0.4], [-0.05, 0.64, -0.46], [XL, 0.5, -0.52], FJ]; // outboard of the transfer's front output boss, behind it over the propshaft, to the flange
  const FX = [[0.22, 0.53, -0.3], [0.15, 0.6, -0.4], [0.0, 0.64, -0.455]]; // the braided flex section in the cross run
  // over the axle inboard of the left spring, then down and out UNDER the spring's rear half; the pack rides the axle,
  // REST_RISE (suspension.js) under the drawn rail at rest, so the dip is drawn that much lower than the rail would suggest
  const TP = [[XL, MY, MZ1 - 0.02], [XL - 0.05, MY + 0.02, MZ1 - 0.12], [-0.3, 0.52, L.ZR - 0.02], [-0.34, 0.4, L.ZR - 0.22], [-0.41, 0.315, L.ZR - 0.4], [-0.49, 0.31, L.ZR - 0.54], [XT, 0.34, ZT]];
  {
    const fp = part('frontPipe', root, [0.4, -0.25, 0], [0.3, 0.55, 1.0]);
    tube(fp, FP, R, M.exPipe);
    box(fp, 0.09, 0.006, 0.07, M.exPipe, F0[0], F0[1] - 0.003, F0[2]); // the flange under the manifold's
    box(fp, 0.09, 0.003, 0.07, M.enGasket || M.steelDark, F0[0], F0[1] + 0.0015, F0[2]); // its gasket
    const xo = part('crossover', root, [0, -0.35, -0.2], [0.05, 0.55, -0.3]);
    tube(xo, XO, R, M.exPipe);
    tube(xo, FX, R + 0.004, M.exFlex, 16); // the flex section's braid
    ringsAlong(xo, FX, 14, R + 0.004, 0.004, 0.0025, M.exFlex);
    ringAt(xo, FJ, [0, 0, 1], R, 0.006, 0.021, M.exPipe); // the flange on the front pipe's end
    ringAt(xo, [FJ[0], FJ[1], FJ[2] - 0.008], [0, 0, 1], R, 0.006, 0.021, M.exPipe); // the mating flange on the tail pipe assembly
    ringAt(xo, [FJ[0], FJ[1], FJ[2] - 0.004], [0, 0, 1], R, 0.002, 0.02, M.enGasket || M.steelDark); // the ring gasket between them
    const mf = part('muffler', root, [-0.45, -0.3, 0], [XL, MY, (MZ0 + MZ1) / 2]);
    bar(mf, [FJ[0], FJ[1], FJ[2] - 0.01], [XL, MY, MZ0 - 0.01], R, M.exPipe, 20); // the inlet pipe from the flange into the muffler
    const shell = add(mf, new THREE.CylinderGeometry(0.1, 0.1, MZ0 - MZ1, 32), M.exMuffler);
    shell.scale.x = 1.25;
    shell.scale.z = 0.8;
    shell.rotation.x = Math.PI / 2;
    shell.position.set(XL, MY, (MZ0 + MZ1) / 2);
    for (const z of [MZ0, MZ1]) {
      const cap = add(mf, new THREE.CylinderGeometry(0.102, 0.102, 0.008, 32), M.exMuffler);
      cap.scale.x = 1.25;
      cap.scale.z = 0.8;
      cap.rotation.x = Math.PI / 2;
      cap.position.set(XL, MY, z);
    }
    for (const z of [MZ0 - 0.1, (MZ0 + MZ1) / 2, MZ1 + 0.1]) {
      const b = add(mf, new THREE.TorusGeometry(0.1, 0.004, 8, 32), M.exMuffler);
      b.scale.x = 1.25;
      b.scale.y = 0.8;
      b.position.set(XL, MY, z);
    } // the seam beads
    bar(mf, [XL, MY, MZ1 + 0.01], [XL, MY, MZ1 - 0.03], R + 0.002, M.exPipe, 20); // the outlet neck, welded to the tail pipe
    const tp = part('tailPipe', root, [-0.3, -0.3, -0.4], [-0.35, 0.48, L.ZR - 0.3]);
    tube(tp, TP, R, M.exPipe);
    bar(tp, [XT, MY, ZT], [XT - 0.04, MY - 0.01, ZT - 0.08], R + 0.003, M.exPipe, 20); // the cut end, turned out
    const cl = part('exhaustClamps', root, [0, -0.5, 0], [XL, MY - 0.05, FJ[2]]);
    for (const [x, y] of [[-0.036, 0.0], [0.036, 0.0]]) {
      bar(cl, [FJ[0] + x, FJ[1] + y, FJ[2] - 0.03], [FJ[0] + x, FJ[1] + y, FJ[2] + 0.035], 0.005, M.steel, 8); // the two flange bolts
      place(add(cl, cylZ(0.009, 0.02, 0.009, 8), M.steel), FJ[0] + x, FJ[1] + y, FJ[2] + 0.024); // their springs, read as sleeves
      place(add(cl, cylZ(0.008, 0.005, 0.008, 6), M.steelDark), FJ[0] + x, FJ[1] + y, FJ[2] - 0.028); // the nuts
    }
    for (const [dx, dz] of [[-0.035, 0.02], [0.035, 0.02], [0, -0.028]]) place(hexY(cl, 0.007, 0.006), F0[0] + dx, F0[1] - 0.009, F0[2] + dz); // the manifold flange nuts on the three studs
    // the hangers: a rubber ring between a bracket on the frame and a pin on the pipe
    const hg = part('hangers', root, [0, -0.65, 0], [XL, 0.5, -0.6]);
    const hanger = (p, railX, yRB = null) => {
      const h = yRB == null ? 0.05 : yRB - (p[1] + 0.05) + 0.004; // the bracket off the rail (up to the raised rail's underside at the tail)
      box(hg, 0.006, h, 0.025, M.kFrame, railX, p[1] + 0.05 + h / 2, p[2]);
      bar(hg, [railX, p[1] + 0.05, p[2]], [p[0] + (railX > p[0] ? 0.03 : -0.03), p[1] + 0.05, p[2]], 0.005, M.kFrame, 8);
      const ring = add(hg, new THREE.TorusGeometry(0.02, 0.007, 8, 20), M.rubber);
      ring.position.set(p[0] + (railX > p[0] ? 0.03 : -0.03), p[1] + 0.03, p[2]);
      bar(hg, [p[0], p[1] + R, p[2]], [p[0] + (railX > p[0] ? 0.03 : -0.03), p[1] + 0.012, p[2]], 0.005, M.steelDark, 8); // the pin welded to the pipe
    };
    hanger([XL, MY, -0.62], -L.railX + 0.035); // the tail pipe assembly's front hanger, behind the flange
    hanger([XL, MY, MZ1 - 0.06], -L.railX + 0.035); // behind the muffler
    hanger([-0.5, 0.385, L.ZR - 0.56], -L.railX + 0.035, (L.railYAt ? L.railYAt(L.ZR - 0.56) : L.railY) - 0.075); // at the tail pipe, past the spring, off the raised rail
    hanger([0.3, 0.41, 0.3], L.railX - 0.035); // the front pipe's bracket beside the gearbox
    const hs = part('heatShields', root, [0, 0.5, 0], [XL, 0.56, -0.85]);
    box(hs, 0.26, 0.003, MZ0 - MZ1 + 0.08, M.exShield, XL, MY + 0.11, (MZ0 + MZ1) / 2); // over the muffler, under the floor
    // the front pipe's insulator No.1: two stamped half shells following the pipe's slope down the right of the clutch housing
    // (FP[1]..FP[2]..FP[3]), round its inboard side, open toward the frame, 11 mm off the pipe (the housing's flange passes 13 mm inboard)
    for (const [A, B] of [[FP[1], FP[2]], [FP[2], FP[3]]]) {
      const fa = new THREE.Vector3(...A);
      const fb = new THREE.Vector3(...B);
      const len = fa.distanceTo(fb) + 0.02;
      const fsG = new THREE.CylinderGeometry(R + 0.011, R + 0.011, len, 16, 1, true, 0, Math.PI);
      fsG.rotateY(Math.PI); // the covered half on −x (inboard)
      const fs = add(hs, fsG, M.exShield, false);
      fs.position.copy(fa).add(fb).multiplyScalar(0.5);
      fs.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fb.clone().sub(fa).normalize());
      fs.translateX(0.004); // a touch outboard of the pipe's axis, clear of the housing's flange
    }
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `x:${p.key}`;
    });
  }

  // ============================================================ the flow traces: air in, gas out
  const flows = flowSet(root, M, aoSkip);
  flows.add('air', [[-0.798, 0.7, 1.965], [-0.8, 0.745, 1.96], [-0.804, 0.8, 1.945], [-0.804, 0.84, 1.86], [-0.804, 0.89, 1.41], [-0.79, 0.9, 1.335], IN, [AC.x - 0.1, 0.9, 1.32], [AC.x, AC.y - 0.03, AC.z + 0.06], [AC.x - 0.1, AC.y - 0.02, AC.z], [AC.x, AC.y + 0.03, AC.z], [AC.x + 0.04, AC.y + 0.075, AC.z + 0.04], OUT, [-0.37, 1.0, 1.29], [-0.315, 1.06, 1.21], elbow, elbowIn, [elbowIn[0], elbowIn[1] - 0.045, elbowIn[2] + 0.05], [elbowIn[0], elbowIn[1] - 0.045, 1.5]], {n: 32, r: 0.007, speed: 0.22});
  flows.add('gas', [manifold.front, manifold.rear, manifold.down, ...FP.slice(1), ...XO.slice(1), [XL, MY, (MZ0 + MZ1) / 2], ...TP, [XT - 0.06, MY - 0.02, ZT - 0.12], [XT - 0.12, MY - 0.04, ZT - 0.24]], {n: 110, r: 0.008, speed: 0.11, gas: true});

  const tmp = new V3();
  /** st: {explode 0..1, flow 0..1, time s, k speed factor} */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
    flows.update(st.time ?? 0, (st.flow ?? 0) * (1 - k), st.k ?? 1);
  };
  return {root, parts, byKey, update, cleaner: {x: AC.x, y: AC.y, z: AC.z}};
}
