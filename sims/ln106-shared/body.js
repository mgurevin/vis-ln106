// The LN106's body (kaporta), panel by panel, as the Toyota EPC lists it for LN106L-PRMRS (body code TW1 "double cab
// truck (standard)", GEN, 08.1988–08.1997): the front end (hood, grille, bumper with its valance, the two bolt-on
// fenders, the fender aprons and the radiator support), the cowl with its louver and the windshield, the cab (roof,
// four doors with their frames and glass, the A/B/C pillars, the rocker panels, the floor pan, the back panel with
// its sliding back window, the door mirrors) on its eight rubber mounts, and the separate rear body (header board,
// floor on its cross sills, the two side panels with the wheel houses, the tailgate on two hinges with chains and
// stays, the rear bumper, the mud guards) on its own mounts. The lamps stay in lights.js and the fuel filler lid in
// fluids.js. Dimensions: 1690 wide, 1805 tall (the sprung mass at rest, suspension.js), 2840 wheelbase; the panels
// follow the ghost shell truck.js has always drawn, so the silhouette is the same one — the shell fades out as the
// panels fade in. The panels show only in the KAPORTA view (st.show): anywhere else the body would hide the
// drivetrain the simulator is about. Sources: the EPC groups 5252–5355, 5553, 6151–6153, 6552–6553, 6751–6755 (the
// PNC base numbers; the five-character suffixes are paywalled, so the cards print "?"), the two Wikimedia double cab
// photo sets (body-info.js), carsales/ADAC dimension sheets. Frame: the truck's (+x right, +y up, +z forward); the
// group sits in the sprung mass, so the wheel centres are REST_RISE below L.TR here.
import * as THREE from 'three';
import {smoother} from './gearbox.js';
import {REST_RISE} from './suspension.js';

const V3 = THREE.Vector3;

// key, Turkish name, English name; front to back
export const BODY_PARTS = [
  ['hood', 'Kaput (motor kaputu), menteşeleri, kilidi ve destek çubuğu', 'Hood (bonnet), its hinges, lock & prop rod'],
  ['grille', 'Radyatör ızgarası (GEN: kaplamalı) ve Toyota amblemi', 'Radiator grille (GEN: plated) & the Toyota emblem'],
  ['frontBumper', 'Ön tampon: kaplamalı çubuk, uç parçaları, şasiye kolları ve alt etek', 'Front bumper: plated bar, end extensions, arms to the frame & the lower valance'],
  ['fenderR', 'Sağ ön çamurluk (cıvatalı), davlumbazı ve çamurluk contası', 'Right front fender (bolt-on), its liner & apron seal'],
  ['fenderL', 'Sol ön çamurluk (cıvatalı), davlumbazı ve çamurluk contası; anten deliği seçeneği', 'Left front fender (bolt-on), its liner & apron seal; radio antenna hole option'],
  ['apronR', 'Sağ çamurluk iç paneli (apron): akü tablası ve röle bloğu buraya', 'Right fender apron (inner fender): the battery tray & relay block mount here'],
  ['apronL', 'Sol çamurluk iç paneli (apron): yıkayıcı deposu yok, hava filtresi ve fren merkezi buraya', 'Left fender apron (inner fender): air cleaner & brake master mount here'],
  ['radSupport', 'Radyatör destek panelleri (sağ/sol) ve ön travers: radyatör, kaput kilidi desteği ve kornalar', 'Radiator support panels (RH/LH) & front cross member: radiator, hood lock brace & horns'],
  ['cowl', 'Kaput arkası (cowl) paneli, yan panelleri ve havalandırma ızgarası (louver); kaput–cowl contası', 'Cowl panel, cowl top sides & the ventilator louver; hood-to-cowl seal'],
  ['windshield', 'Ön cam (lamine) ve lastiği', 'Windshield (laminated) & its weatherstrip'],
  ['roof', 'Tavan paneli, ön cam üst traversi ve tavan yan rayları', 'Roof panel, windshield header & roof side rails'],
  ['doorFR', 'Sağ ön kapı: iç gövde, dış sac, cam çerçevesi, 3,5 mm camı, kolu ve kapı kontrolü', 'Right front door: shell, outer skin, window frame, 3.5 mm glass, handle & door check'],
  ['doorFL', 'Sol ön kapı (sürücü): iç gövde, dış sac, cam çerçevesi, camı, kolu ve kapı kontrolü', 'Left front door (driver): shell, outer skin, window frame, glass, handle & door check'],
  ['doorRR', 'Sağ arka kapı (çift kabin parçası): gövde, dış sac, camı, kolu', 'Right rear door (double cab part): shell, outer skin, glass, handle'],
  ['doorRL', 'Sol arka kapı (çift kabin parçası): gövde, dış sac, camı, kolu', 'Left rear door (double cab part): shell, outer skin, glass, handle'],
  ['pillars', 'Direkler: A (ön), B (orta, çift kabin), C (çeyrek kilit) direkleri ve cowl yan panelleri', 'Pillars: A (front), B (centre, double cab), C (quarter lock) pillars & the cowl side panels'],
  ['rockers', 'Marşpiyel (rocker) dış panelleri ve takviyeleri', 'Rocker (sill) outer panels & reinforcements'],
  ['floorPan', 'Kabin tabanı ve şanzıman tüneli (parça grubu okunamadı ?)', 'Cab floor pan & the transmission tunnel (group not read ?)'],
  ['backPanel', 'Kabin arka paneli ve arka cam üst çerçevesi', 'Cab back panel & the back window upper frame'],
  ['backWindow', 'Arka cam: iki sabit köşe camı, ortada iki sürgülü cam (3,5 mm temperli) ve kilidi', 'Back window: two fixed corner glasses, two sliding centre glasses (3.5 mm tempered) & lock'],
  ['mirrors', 'Dış dikiz aynaları (sağ/sol, kapı üstü, boyasız siyah), kapakları ve contaları', 'Outer mirrors (RH/LH, door-mounted, unpainted black), covers & gaskets'],
  ['cabMounts', 'Kabin takozları: No.1–No.4 üst ve alt lastik yastıklar, her biri 2 adet — 8 bağlantı noktası', 'Cab mounts: No.1–No.4 upper & lower rubber cushions, two of each — 8 mount points'],
  ['headerBoard', 'Kasa ön paneli (header board): kabin arkasında, kasanın öne bakan duvarı', 'Bed header board: the bed\'s front wall behind the cab'],
  ['bedFloor', 'Kasa tabanı (orta taban paneli), arka taban takviyeleri ve enine kirişler', 'Bed floor (centre floor panel), rear floor reinforcements & cross sills'],
  ['bedSideR', 'Sağ kasa yan paneli (tek parça dış duvar), üst rayı ve köşe uç paneli', 'Right bed side panel (one-piece outer wall), its top rail & corner panel end'],
  ['bedSideL', 'Sol kasa yan paneli (tek parça dış duvar), üst rayı ve köşe uç paneli; yakıt dolum kapağı burada (y:)', 'Left bed side panel (one-piece outer wall), its top rail & corner panel end; the fuel filler lid is here (y:)'],
  ['wheelHouses', 'Kasa içi tekerlek davlumbazları (sağ/sol)', 'Rear wheel house plates (RH/LH) inside the bed'],
  ['tailgate', 'Bagaj kapağı: iki menteşe, iki mandal, zincirler ve askı telleri, sağ/sol kilitler, orta kol, üst ray', 'Tailgate: two hinges, two latches, chains & stays, RH/LH locks, centre handle, top rail'],
  ['rearBumper', 'Arka tampon ve şasiye kolları; plaka lambaları üst kenarında (a:)', 'Rear bumper & its arms to the frame; the licence lamps on its top edge (a:)'],
  ['mudguards', 'Çamurluklar (paçalık): ön çamurlukların ve kasanın arkasında, braketleri', 'Mud guards (flaps): behind the front fenders & the bed, with brackets'],
  ['bedMounts', 'Kasa takozları: enine kirişler altında şasiye lastik yastıklar ve braketler (sayı ?)', 'Bed mounts: rubber cushions & brackets from the cross sills to the frame (count ?)'],
];

export function buildBody({M, add, aoSkip, L}) {
  const names = Object.fromEntries(BODY_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  // the paint: the owner's truck is orange, a respray by every colour list read (no factory orange 1989–97;
  // body-info.js); the inner panels the same colour as a body-colour primer
  M.bdPaint ||= new THREE.MeshStandardMaterial({color: '#d2601a', roughness: 0.32, metalness: 0.12, transparent: true, opacity: 1});
  M.bdInner ||= new THREE.MeshStandardMaterial({color: '#b8551a', roughness: 0.7, metalness: 0.05, transparent: true, opacity: 1, side: THREE.DoubleSide});
  M.bdChrome ||= new THREE.MeshStandardMaterial({color: '#e2e5e9', roughness: 0.18, metalness: 1, transparent: true, opacity: 1});
  M.bdBlack ||= new THREE.MeshStandardMaterial({color: '#1e1f22', roughness: 0.6, metalness: 0.05, transparent: true, opacity: 1});
  M.bdRubber ||= new THREE.MeshStandardMaterial({color: '#141517', roughness: 0.95, metalness: 0, transparent: true, opacity: 1});
  M.bdGlass ||= new THREE.MeshPhysicalMaterial({color: '#a9cfe4', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.1});
  const MATS = [M.bdPaint, M.bdInner, M.bdChrome, M.bdBlack, M.bdRubber];
  const GLASS_A = 0.38;

  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  const part = (key, ex, at = [0, 0, 0]) => {
    const g = new THREE.Group();
    root.add(g);
    const p = {key, g, ex: new V3(...ex), at: new V3(...at), base: new V3(), tr: names[key].tr, en: names[key].en};
    parts.push(p);
    byKey[key] ||= p;
    return g;
  };
  const box = (parent, w, h, d, mat, x, y, z) => {
    const m = add(parent, new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    return m;
  };
  /** a plate along the segment (z0,y0)→(z1,y1) in the side profile, spanning x0..x1, thickness t */
  const plate = (parent, [z0, y0], [z1, y1], x0, x1, t, mat) => {
    const dz = z1 - z0;
    const dy = y1 - y0;
    const m = add(parent, new THREE.BoxGeometry(x1 - x0, t, Math.hypot(dz, dy)), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.rotation.x = -Math.atan2(dy, dz);
    return m;
  };
  /** a side panel from a (z, y) outline, optionally with a wheel arch cut up from its bottom edge, extruded w thick
   *  about x = 0 (place it at the skin's x); pts run front-top → back-top → back-bottom → front-bottom */
  const sidePanel = (parent, pts, arch, w, mat, x) => {
    const sh = new THREE.Shape();
    pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
    if (arch) {
      // the outline's last point is the back-bottom corner; walk forward along the bottom, over the arch, to the front-bottom corner
      const [za, ya, r, yBot, zFront] = arch;
      const dz = Math.sqrt(Math.max(0, r * r - (yBot - ya) * (yBot - ya)));
      const a = Math.atan2(yBot - ya, dz);
      sh.lineTo(za - dz, yBot);
      sh.absarc(za, ya, r, Math.PI - a, a, true);
      sh.lineTo(zFront, yBot);
    }
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: w, bevelEnabled: false, curveSegments: 24});
    g.rotateY(-Math.PI / 2); // shape x (z) → z, shape y → y, depth → -x
    g.translate(w / 2, 0, 0);
    const m = add(parent, g, mat);
    m.position.x = x;
    return m;
  };
  const glass = (parent, pts, x, t = 0.006) => {
    const sh = new THREE.Shape();
    pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: t, bevelEnabled: false});
    g.rotateY(-Math.PI / 2);
    g.translate(t / 2, 0, 0);
    const m = add(parent, g, M.bdGlass);
    m.position.x = x;
    m.renderOrder = 5;
    aoSkip.push(m);
    return m;
  };
  const bar = (parent, a, b, r, mat) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    return m;
  };

  // ---- the frame of reference: the ghost shell's lines (truck.js): the hood from the front face to the cowl, the
  // windshield to the header, the roof, the back panel, the bed; wheel centres REST_RISE below the tyre radius here
  const YW = L.TR - REST_RISE; // 0.2875
  const ZFRONT = 2.1; // the front panel's face (the headlamp lenses at 2.113 sit 5 mm proud, lights.js)
  // the hood line, front to its rear edge over the cowl: 9 cm above the ghost shell's, over the radiator cap, the upper
  // timing cover and the harness the engine bay was built with (the shell's line was drawn before them); the cowl's
  // louver sits a step below the hood's rear edge so the wiper pivots and arms (v:) stay on top of it
  const HOOD = [[ZFRONT, 1.115], [1.3, 1.165], [1.1, 1.185]];
  const hoodY = (z) => (z >= 1.3 ? HOOD[0][1] + ((HOOD[1][1] - HOOD[0][1]) * (ZFRONT - z)) / (ZFRONT - 1.3) : HOOD[1][1] + ((HOOD[2][1] - HOOD[1][1]) * (1.3 - z)) / (1.3 - 1.1));
  const WS0 = [0.965, 1.185]; // the windshield's base: above the cowl's rear edge, ahead of and above the dash's top (d:dashPanel 1.17 at z 0.953)
  const WS1 = [0.47, 1.65]; // its top
  const RF0 = [0.25, 1.79]; // the roof's front edge (the header curves up from the windshield's top)
  const RF1 = [-0.78, 1.79]; // the roof's back edge
  const BK = [-0.9, 1.1]; // where the sloping back meets the vertical back panel
  const XC = 0.83; // the cab's outer skin
  const XB = 0.84; // the bed's outer skin
  const XA = 0.78; // the fender aprons (the inner fenders)
  const Y_SILL = 0.72; // the cab floor (the rails' top 0.665 + the cab mounts)
  const Y_BELT = 1.28; // the doors' belt line
  const Y_RAIL = 1.72; // the door frames' top at the roof rail
  const Y_BED = 0.8; // the bed floor (on its cross sills, over the rails' kick-up at 0.735)
  const Y_BEDTOP = 1.3;
  const Z_BEDF = -0.95; // the header board
  const Z_BEDB = -2.5; // the tailgate's face
  const ZB_LAMP = -2.44; // the bed sides end ahead of the rear lamps' housings (lights.js, z −2.46…−2.52)

  // ============================================================ the front end
  {
    const hd = part('hood', [0, 0.45, 0.3], [0, 1.15, 1.6]);
    plate(hd, HOOD[0], HOOD[1], -0.76, 0.76, 0.02, M.bdPaint);
    plate(hd, HOOD[1], HOOD[2], -0.76, 0.76, 0.02, M.bdPaint);
    for (const sx of [-1, 1]) box(hd, 0.04, 0.03, 0.08, M.bdInner, sx * 0.6, 1.16, 1.06); // the hinges over the cowl
    box(hd, 0.08, 0.03, 0.03, M.bdInner, 0, 1.045, 2.0); // the lock striker over the radiator support
    bar(hd, [0.7, 1.06, 1.95], [0.7, 1.13, 1.2], 0.006, M.bdInner); // the prop rod, stowed along the right fender flange

    const gr = part('grille', [0, 0, 0.45], [0, 0.95, 2.2]);
    box(gr, 0.86, 0.23, 0.02, M.bdBlack, 0, 0.835, ZFRONT); // the grille's black ground
    for (let i = 0; i < 4; i++) box(gr, 0.86, 0.012, 0.012, M.bdChrome, 0, 0.75 + 0.055 * i, ZFRONT + 0.01); // the plated bars
    box(gr, 0.09, 0.07, 0.015, M.bdChrome, 0, 0.835, ZFRONT + 0.014); // the emblem

    const fb = part('frontBumper', [0, -0.12, 0.55], [0, 0.4, 2.35]);
    box(fb, 1.0, 0.13, 0.08, M.bdChrome, 0, 0.52, 2.2); // the bar between the turn lamps (lights.js, x ±0.6)
    for (const sx of [-1, 1]) {
      box(fb, 0.26, 0.13, 0.08, M.bdChrome, sx * 0.76, 0.52, 2.19); // the end extensions, past the turn lamps, round the corner
      box(fb, 0.04, 0.08, 0.15, M.bdInner, sx * 0.42, 0.6, 2.125); // the arms to the rails' noses, above the front spring hangers
    }
    box(fb, 1.6, 0.1, 0.02, M.bdBlack, 0, 0.4, 2.15); // the valance under the bar
  }
  // the fenders: the outer skin with the wheel arch, the top flange along the hood line, the liner is the apron's arch
  for (const sx of [-1, 1]) {
    const fe = part(sx > 0 ? 'fenderR' : 'fenderL', [sx * 0.55, 0.15, 0.1], [sx * 0.9, 0.9, 1.6]);
    sidePanel(fe, [[ZFRONT, HOOD[0][1]], [1.3, HOOD[1][1]], [1.1, HOOD[2][1]], [0.95, 1.17], [0.62, 1.17], [0.62, 0.62]], [L.ZF, YW, 0.47, 0.62, ZFRONT], 0.012, M.bdPaint, sx * (XC - 0.006));
    plate(fe, [ZFRONT, HOOD[0][1] - 0.015], [1.3, HOOD[1][1] - 0.015], sx > 0 ? XA : -XC, sx > 0 ? XC : -XA, 0.012, M.bdPaint); // the top flange, the hood's edge rests on it
    plate(fe, [1.3, HOOD[1][1] - 0.015], [1.1, HOOD[2][1] - 0.015], sx > 0 ? XA : -XC, sx > 0 ? XC : -XA, 0.012, M.bdPaint);
    // the front panel beside the grille: above and below the headlamp and clearance lamp (lights.js: lens 0.22 × 0.12 at x 0.56, y 0.83; the clearance lamp at 0.75)
    box(fe, 0.4, HOOD[0][1] - 0.93, 0.015, M.bdPaint, sx * 0.63, (HOOD[0][1] + 0.93) / 2, ZFRONT);
    box(fe, 0.4, 0.08, 0.015, M.bdPaint, sx * 0.63, 0.655, ZFRONT); // between the lamp wires' run across (0.703) and the ground wire down to the bumper lamp (0.611)
    const ap = part(sx > 0 ? 'apronR' : 'apronL', [sx * 0.3, 0.3, 0], [sx * 0.75, 1.05, 1.5]);
    sidePanel(ap, [[2.0, hoodY(2.0) - 0.03], [1.3, hoodY(1.3) - 0.03], [1.1, hoodY(1.1) - 0.03], [1.0, 1.14], [1.0, 0.5]], [L.ZF, YW, 0.5, 0.5, 2.0], 0.01, M.bdInner, sx * XA);
    plate(ap, [2.0, hoodY(2.0) - 0.03], [1.3, hoodY(1.3) - 0.03], sx > 0 ? XA - 0.08 : -XA, sx > 0 ? XA : -XA + 0.08, 0.012, M.bdInner); // the top flange the fender bolts to, inboard
    plate(ap, [1.3, hoodY(1.3) - 0.03], [1.1, hoodY(1.1) - 0.03], sx > 0 ? XA - 0.08 : -XA, sx > 0 ? XA : -XA + 0.08, 0.012, M.bdInner);
  }
  {
    const rs = part('radSupport', [0, 0.3, 0.4], [0, 1.05, 2.0]);
    const ZS = 1.972; // the support's plane: the front ground bolts on its rear face (lights.js z 1.956 at x ±0.7, y 0.99), the horns on its front
    for (const sx of [-1, 1]) {
      box(rs, 0.05, 0.085, 0.03, M.bdInner, sx * 0.7, 0.7375, ZS); // the side panels, outboard of the washer jar, with the opening the harness and the grounds pass
      box(rs, 0.05, 0.11, 0.03, M.bdInner, sx * 0.7, 1.03, ZS);
    }
    box(rs, 1.45, 0.025, 0.03, M.bdInner, 0, 1.072, ZS); // the upper member over the radiator's top tank and hose, under the hood
    box(rs, 0.88, 0.024, 0.03, M.bdInner, 0, 0.695, ZS); // the lower member over the rails' noses, split round the steering gear's bracket (steering.js x 0.451–0.466, up to 0.714)
    for (const sx of [-1, 1]) box(rs, 0.235, 0.024, 0.03, M.bdInner, sx * 0.6075, 0.695, ZS);
    box(rs, 0.06, 0.05, 0.03, M.bdInner, 0, 1.04, ZS); // the lock brace
  }

  // ============================================================ the cowl, the windshield, the roof
  {
    const cw = part('cowl', [0, 0.35, 0], [0, 1.2, 1.05]);
    // the cowl top at the wiper pivots' skin level (wiper.js: the grommets at 1.15, the arms' heads from 1.154), a step under
    // the hood's rear edge; the louver's slots read as the darker strip; a sloping rear section up to the windshield's base
    box(cw, 1.56, 0.012, 0.1, M.bdPaint, 0, 1.142, 1.05); // the vacuum switch (dash.js, top 1.136) and the booster hose (pedals.js, 1.15) just under it
    box(cw, 1.1, 0.002, 0.07, M.bdBlack, 0, 1.149, 1.045);
    plate(cw, [1.0, 1.142], [0.965, 1.168], -0.78, 0.78, 0.012, M.bdPaint);
    box(cw, 1.56, 0.026, 0.012, M.bdPaint, 0, 1.163, 1.1); // the lip under the hood's rear edge (its seal in the gap)
    const ws = part('windshield', [0, 0.3, 0.3], [0, 1.45, 0.72]);
    plate(ws, [WS0[0] - 0.005, WS0[1] + 0.012], [WS1[0] + 0.01, WS1[1] - 0.015], -0.74, 0.74, 0.006, M.bdGlass).renderOrder = 5;
    aoSkip.push(ws.children[ws.children.length - 1]);
    plate(ws, [WS0[0], WS0[1]], [WS1[0], WS1[1]], -0.76, -0.74, 0.03, M.bdRubber); // the weatherstrip's sides
    plate(ws, [WS0[0], WS0[1]], [WS1[0], WS1[1]], 0.74, 0.76, 0.03, M.bdRubber);
    plate(ws, [WS0[0] - 0.008, WS0[1] - 0.002], [WS0[0] + 0.015, WS0[1] + 0.02], -0.76, 0.76, 0.016, M.bdRubber); // its bottom, on the cowl's rear edge, over the dash's top
    const rf = part('roof', [0, 0.5, 0], [0, 1.85, -0.3]);
    plate(rf, WS1, RF0, -0.8, 0.8, 0.02, M.bdPaint); // the header, curving up from the windshield
    plate(rf, RF0, RF1, -0.8, 0.8, 0.02, M.bdPaint); // the roof panel
    for (const sx of [-1, 1]) box(rf, 0.04, 0.05, RF0[0] - RF1[0], M.bdPaint, sx * 0.81, 1.755, (RF0[0] + RF1[0]) / 2); // the roof side rails (drip rails)
  }

  // ============================================================ the cab: doors, pillars, rockers, floor, back, mirrors
  const door = (key, sx, zF, zB, ex, slantTop) => {
    const d = part(key, ex, [sx * 0.95, 1.1, (zF + zB) / 2]);
    const x = sx * (XC + 0.007); // the shell's inner face 5 mm outboard of the dash's ends (heater.js 0.822), the skin a little proud of the fenders
    box(d, 0.02, Y_BELT - Y_SILL, zF - zB, M.bdPaint, x, (Y_BELT + Y_SILL) / 2, (zF + zB) / 2); // the shell with its outer skin
    box(d, 0.02, 0.03, 0.12, M.bdChrome, sx * (XC + 0.022), 1.05, zB + 0.12); // the outside handle, at the back edge
    // the window frame: the top along the roof rail, the front edge (slanted on a front door, along the A pillar), the back edge
    const zTopF = slantTop ? zF - (Y_RAIL - Y_BELT) * 0.6 : zF;
    box(d, 0.02, 0.03, zTopF - zB, M.bdPaint, x, Y_RAIL - 0.015, (zTopF + zB) / 2);
    bar(d, [x, Y_BELT, zF], [x, Y_RAIL, zTopF], 0.015, M.bdPaint);
    bar(d, [x, Y_BELT, zB], [x, Y_RAIL, zB], 0.015, M.bdPaint);
    glass(d, [[zF - 0.01, Y_BELT], [zTopF - 0.012, Y_RAIL - 0.03], [zB + 0.012, Y_RAIL - 0.03], [zB + 0.012, Y_BELT]], x);
    return d;
  };
  for (const sx of [-1, 1]) {
    door(sx > 0 ? 'doorFR' : 'doorFL', sx, 0.6, -0.17, [sx * 0.75, 0, 0.12], true);
    door(sx > 0 ? 'doorRR' : 'doorRL', sx, -0.21, -0.86, [sx * 0.75, 0, -0.12], false);
  }
  {
    const pl = part('pillars', [0, 0.25, 0], [-0.86, 1.5, -0.19]);
    for (const sx of [-1, 1]) {
      const x = sx * 0.8;
      bar(pl, [x, 1.17, 0.95], [x, 1.74, 0.32], 0.028, M.bdPaint); // the A pillar, along the windshield's edge
      box(pl, 0.05, Y_RAIL - Y_SILL, 0.04, M.bdPaint, sx * 0.795, (Y_RAIL + Y_SILL) / 2, -0.19); // the B pillar, inboard of the door shells
      box(pl, 0.05, Y_RAIL - Y_SILL, 0.04, M.bdPaint, sx * 0.795, (Y_RAIL + Y_SILL) / 2, -0.88); // the C (quarter lock) pillar
      box(pl, 0.006, 1.17 - Y_SILL, 0.33, M.bdPaint, sx * 0.829, (1.17 + Y_SILL) / 2, 0.785); // the cowl side, between the fender and the door, outboard of the dash's end
    }
    const rk = part('rockers', [0, -0.25, 0], [-0.85, 0.62, -0.1]);
    for (const sx of [-1, 1]) box(rk, 0.05, 0.1, 1.5, M.bdPaint, sx * 0.8, 0.67, -0.13);
    const fp = part('floorPan', [0, 0.15, 0], [0.4, 0.78, 0.2]);
    for (const sx of [-1, 1]) box(fp, 0.55, 0.015, 1.85, M.bdInner, sx * 0.525, Y_SILL + 0.008, 0.025); // the floor either side of the tunnel, cowl to back panel
    box(fp, 0.5, 0.015, 1.56, M.bdInner, 0, 0.898, -0.12); // the tunnel's top over the gearbox and transfer, under the shift boots and the handbrake's bracket; it stops short of the heater and the firewall's linkages
    for (const sx of [-1, 1]) box(fp, 0.015, 0.176, 1.56, M.bdInner, sx * 0.25, 0.808, -0.12); // its sides
    const bp = part('backPanel', [0, 0.1, -0.4], [0, 1.0, -0.95]);
    box(bp, 1.6, Y_BELT + 0.04 - Y_SILL, 0.02, M.bdPaint, 0, (Y_BELT + 0.04 + Y_SILL) / 2, -0.9); // the lower back
    plate(bp, BK, RF1, -0.8, -0.58, 0.02, M.bdPaint); // the window's side frames up the slope
    plate(bp, BK, RF1, 0.58, 0.8, 0.02, M.bdPaint);
    plate(bp, [-0.8, 1.68], RF1, -0.58, 0.58, 0.02, M.bdPaint); // the upper frame
    plate(bp, BK, [-0.88, 1.22], -0.58, 0.58, 0.02, M.bdPaint); // the lower frame
    const bw = part('backWindow', [0, 0.25, -0.55], [0, 1.5, -0.95]);
    const m = plate(bw, [-0.88, 1.22], [-0.8, 1.68], -0.58, 0.58, 0.006, M.bdGlass);
    m.renderOrder = 5;
    aoSkip.push(m);
    for (const x of [-0.2, 0.2]) plate(bw, [-0.885, 1.22], [-0.805, 1.68], x - 0.01, x + 0.01, 0.012, M.bdBlack); // the sliding glasses' channels
    plate(bw, [-0.885, 1.22], [-0.805, 1.68], -0.01, 0.01, 0.012, M.bdBlack); // and the centre meeting rail with its lock
    const mr = part('mirrors', [0, 0.25, 0.25], [-0.95, 1.4, 0.45]);
    for (const sx of [-1, 1]) {
      bar(mr, [sx * (XC - 0.01), 1.3, 0.5], [sx * (XC + 0.08), 1.36, 0.47], 0.01, M.bdBlack); // the arm off the door's front top corner
      box(mr, 0.05, 0.12, 0.16, M.bdBlack, sx * (XC + 0.1), 1.37, 0.45); // the head
      box(mr, 0.004, 0.1, 0.14, M.bdChrome, sx * (XC + 0.076), 1.37, 0.45); // the glass
    }
    const cm = part('cabMounts', [0, -0.25, 0], [-0.42, 0.66, 0.9]);
    // on outriggers off the rails' outer faces (0.455): the brake tube and the harness run on the rails' inner webs
    const XM = L.railX + 0.08;
    for (const sx of [-1, 1]) for (const z of [0.9, 0.3, -0.3, -0.85]) {
      box(cm, 0.085, 0.06, 0.09, M.bdInner, sx * (L.railX + 0.0775), 0.635, z); // the outrigger bracket, its top level with the rail's
      box(cm, 0.09, 0.028, 0.09, M.bdRubber, sx * XM, 0.679, z); // the upper cushion
      box(cm, 0.09, 0.022, 0.09, M.bdRubber, sx * XM, 0.704, z); // the lower one under the floor's bracket
      box(cm, 0.11, 0.004, 0.11, M.bdInner, sx * XM, 0.717, z); // the floor's mount plate
    }
  }

  // ============================================================ the rear body: header, floor, sides, wheel houses, tailgate, bumper, flaps, mounts
  {
    const hb = part('headerBoard', [0, 0.45, 0], [0, 1.1, -1.0]);
    box(hb, 1.6, Y_BEDTOP - Y_BED, 0.02, M.bdPaint, 0, (Y_BEDTOP + Y_BED) / 2, Z_BEDF);
    const bf = part('bedFloor', [0, 0.28, 0], [0, 0.85, -1.9]);
    box(bf, 1.56, 0.015, Z_BEDF - Z_BEDB, M.bdInner, 0, Y_BED - 0.008, (Z_BEDF + Z_BEDB) / 2);
    for (const z of [-0.92, -1.75, -2.2]) box(bf, 1.5, 0.04, 0.05, M.bdInner, 0, Y_BED - 0.036, z); // the cross sills under the floor (the first ahead of the tank's breather over the right rail)
    box(bf, 1.0, 0.04, 0.05, M.bdInner, 0, Y_BED - 0.036, Z_BEDB + 0.13); // the rear cross sill, short and ahead of the rear crossmember: the lamp harness climbs behind it
    for (const sx of [-1, 1]) {
      const bs = part(sx > 0 ? 'bedSideR' : 'bedSideL', [sx * 0.6, 0.1, 0], [sx * 0.9, 1.0, -1.9]);
      // the outer skin, from the header to the lamps' housings, with the rear arch; the lamps fill the rear corner (lights.js)
      sidePanel(bs, [[Z_BEDF, Y_BEDTOP], [ZB_LAMP, Y_BEDTOP], [ZB_LAMP, 0.6]], [L.ZR, YW, 0.49, 0.6, Z_BEDF], 0.012, M.bdPaint, sx * (XB - 0.006));
      box(bs, 0.012, 0.3, Z_BEDF - ZB_LAMP, M.bdInner, sx * (XB - 0.08), Y_BEDTOP - 0.15, (Z_BEDF + ZB_LAMP) / 2); // the inner wall down to the wheel house
      box(bs, 0.08, 0.03, Z_BEDF - ZB_LAMP, M.bdPaint, sx * (XB - 0.04), Y_BEDTOP + 0.015, (Z_BEDF + ZB_LAMP) / 2); // the top rail
      box(bs, 0.012, 0.3, 0.06, M.bdPaint, sx * (XB - 0.006), 0.75, Z_BEDB + 0.03); // the corner panel end below the lamp
      box(bs, 0.012, 0.08, 0.06, M.bdPaint, sx * (XB - 0.006), 1.26, Z_BEDB + 0.03); // and above it
    }
    const wh = part('wheelHouses', [0, 0.35, 0], [-0.7, 0.9, -1.42]);
    // the tubs over the rear tyres: ~22 cm above the bed floor, ~1.1 m between them (the tyre's inner face at 0.6, the
    // tub's inner wall 5 cm inboard of it); boxes rather than an arch so the clash scan sees the shell, not a solid drum
    for (const sx of [-1, 1]) {
      const xi = sx * 0.55, xo = sx * (XB - 0.01), xm = (xi + xo) / 2, w = Math.abs(xo - xi);
      box(wh, 0.01, 0.22, 0.95, M.bdInner, xi, Y_BED + 0.11, L.ZR); // the inner wall
      box(wh, w, 0.01, 0.95, M.bdInner, xm, Y_BED + 0.22, L.ZR); // the top
      for (const dz of [-0.475, 0.475]) box(wh, w, 0.22, 0.01, M.bdInner, xm, Y_BED + 0.11, L.ZR + dz); // the ends
    }
    const tg = part('tailgate', [0, 0.1, -0.55], [0, 1.1, -2.6]);
    // 1.46 wide, between the corner posts that carry the lamps (lights.js x 0.735–0.835)
    box(tg, 1.46, Y_BEDTOP - Y_BED, 0.03, M.bdPaint, 0, (Y_BEDTOP + Y_BED) / 2, Z_BEDB);
    box(tg, 1.46, 0.03, 0.06, M.bdPaint, 0, Y_BEDTOP + 0.015, Z_BEDB); // the top rail
    for (const sx of [-1, 1]) {
      box(tg, 0.06, 0.03, 0.06, M.bdInner, sx * 0.68, Y_BED + 0.02, Z_BEDB); // the hinges at the bottom corners
      box(tg, 0.02, 0.06, 0.03, M.bdInner, sx * 0.72, 1.18, Z_BEDB); // the latches on the side edges, their strikers on the posts
      bar(tg, [sx * 0.715, 1.26, Z_BEDB], [sx * 0.74, 1.2, -2.4], 0.005, M.bdChrome); // the stays (06.1992→) and chains, to the sides' inner walls
    }
    box(tg, 0.12, 0.04, 0.02, M.bdChrome, 0, 1.2, Z_BEDB - 0.03); // the centre handle (06.1992→)
    const rb = part('rearBumper', [0, -0.15, -0.6], [0, 0.45, -2.7]);
    box(rb, 1.7, 0.12, 0.08, M.bdChrome, 0, 0.5, -2.56);
    for (const sx of [-1, 1]) box(rb, 0.04, 0.08, 0.26, M.bdInner, sx * L.railX, 0.5, -2.39); // the arms to the rails
    const mg = part('mudguards', [0, -0.3, 0], [-0.75, 0.45, -1.95]);
    for (const sx of [-1, 1]) {
      box(mg, 0.26, 0.24, 0.01, M.bdRubber, sx * 0.74, 0.5, 0.97); // behind the front wheels, off the fenders' back edge
      box(mg, 0.26, 0.26, 0.01, M.bdRubber, sx * 0.74, 0.47, L.ZR - 0.51); // behind the rear wheels, off the bed sides
    }
    const bm = part('bedMounts', [0, -0.3, 0], [0.42, 0.72, -1.05]);
    for (const sx of [-1, 1]) {
      box(bm, 0.09, 0.03, 0.09, M.bdRubber, sx * L.railX, 0.68, -0.92); // ahead of the kick-up: the rail's top 0.665, a bracket up to the sill
      box(bm, 0.06, 0.06, 0.06, M.bdInner, sx * L.railX, 0.727, -0.92);
      for (const z of [-1.75, -2.2]) box(bm, 0.09, 0.02, 0.09, M.bdRubber, sx * L.railX, 0.746, z); // behind it: the rail's top 0.735 under the sills
    }
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `o:${p.key}`;
    });
  }

  const tmp = new V3();
  /** st.explode 0..1 lifts the panels off; st.show 0..1 fades the whole body in (the KAPORTA view) and out */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) p.g.position.copy(p.base).addScaledVector(tmp.copy(p.ex), k);
    const s = Math.min(1, Math.max(0, st.show ?? 0));
    root.visible = s > 0.01;
    for (const m of MATS) {
      m.opacity = s;
      m.transparent = s < 0.995;
      m.depthWrite = s >= 0.5;
    }
    M.bdGlass.opacity = GLASS_A * s;
  };
  return {root, parts, byKey, update};
}
