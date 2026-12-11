// The LN106's heater and ventilation, part by part (LHD: the driver on the left, x negative; manual, cable-operated,
// no air conditioner): the control panel in the centre stack under the two centre registers and over the radio, with
// its three slide levers (temperature and mode on the left, air inlet short at the centre), the rotary fan switch
// OFF · LO · M1 · M2 · HI, the blank window where the A/C switch would sit and the illumination bulb; the four control
// cables (air inlet, air mix, water valve, mode); the blower unit at the dash's right end below the glove box (the
// scroll case in two halves, the sirocco wheel on the motor's shaft, the motor hanging below, the resistor screwed into
// the lower case's side) with the upper case's air inlet box on top (fresh air from the cowl plenum through the opening
// in the wall, recirculated air through the grille facing the cab, one flap between them); the joining case to the
// heater unit; the heater unit at the dash's centre on the firewall (case halves, the core standing in a vertical plane
// with its two formed pipes straight back through the wall to the hoses engine.js draws, the air-mix door ahead of the
// core, the mode doors for the defroster, face and foot outlets, the lower duct); the defroster nozzle with its two
// windshield slots (no side demisters on this market's truck), the duct to the centre registers and the long cross
// ducts to the side registers at the dash ends, the foot outlets; the HEATER 30 A circuit from relay block No.3 to the motor,
// then motor → resistor → switch → the right kick panel ground (the switch on the earth side, FSM AC-34).
// Frame: the truck's (+x right, +y up, +z forward, ground y = 0; the firewall at z 0.95, the fascia at z 0.55).
// update(st) poses everything from st.driver (ign, fan, temp, hmode, inlet): the wheel spins at the step's speed, the
// doors swing, the knob and levers follow, the blue / orange air particles run from the inlet to the open outlets, the
// yellow traces show the live wires. Sources: 1993 Toyota Pickup FSM AC-34…37 and BO-32…37, the 1989–95 4Runner FSM
// AC-7…10 (same cab), the Toyota EPC for LN106L-PRMRS GEN 1996 (87-12, 87-15, 87-16); the exact places, duct runs and
// sizes are the model's where no figure was read (heater-info.js says which).
import * as THREE from 'three';
import {ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';
import {RB3_POS} from './fusebox.js';

const V3 = THREE.Vector3;
const X = new V3(1, 0, 0);
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);
const D2R = Math.PI / 180;
const TAU = Math.PI * 2;

// key, Turkish name, English name; from the control through the blower and the heater unit to the outlets
export const HEATER_PARTS = [
  ['ctrlPanel', 'Kalorifer kumanda paneli: ön plaka, kaydırma kolları (ISI · MOD solda, HAVA GİRİŞİ ortada), fan düğmesi, kör klima penceresi (orta konsol, ızgaraların altı, radyonun üstü)', 'Heater control panel: face plate, slide levers (TEMP · MODE left, AIR INLET centre), fan knob, blank A/C window (centre stack, under the registers, over the radio)'],
  ['fanSwitch', 'Fan şalteri: döner, KAPALI · LO · M1 · M2 · HI; motorun toprak hattında, LO–M2 direnç üzerinden, HI doğrudan', 'Blower switch: rotary, OFF · LO · M1 · M2 · HI; on the motor\'s earth side, LO–M2 through the resistor, HI direct'],
  ['ctrlBulb', 'Kumanda aydınlatma ampulü ve duyu (TAIL sigortasından, park ışığıyla yanar)', 'Control illumination bulb & socket (TAIL fuse, lit with the tail lamps)'],
  ['inletCable', 'Hava giriş kumanda teli: koldan fan üst gövdesindeki TAZE / İÇ kapağının koluna', 'Air inlet control cable: lever to the FRESH / RECIRC door\'s lever on the blower\'s upper case'],
  ['tempCable', 'Hava karışım kumanda teli: ısı kolundan kalorifer ünitesinin karışım kapağı koluna', 'Air-mix control cable: temperature lever to the heater unit\'s mix door lever'],
  ['valveCable', 'Su vanası kumanda teli: aynı ısı kolundan torpido duvarındaki su vanasına (e: kalorifer hortumları)', 'Water valve control cable: the same temperature lever to the water valve on the firewall (e: heater hoses)'],
  ['modeCable', 'Mod kumanda teli: mod kolundan kalorifer ünitesinin mod kapakları koluna', 'Mode control cable: mode lever to the heater unit\'s mode door lever'],
  ['heaterLead', 'Kalorifer tesisatı: R/B No.3\'ten fan motoruna besleme; motordan dirence, pano desteği boyunca şaltere ve sağ diz paneli toprağına (IF)', 'Heater wiring: feed from R/B No.3 to the blower motor; motor to the resistor, along the dash brace to the switch & to the right kick panel ground (IF)'],
  ['cowlPlenum', 'Kaput arkası hava kutusu ve ızgarası: ön camın dibindeki ızgaradan giren taze hava torpido duvarının üst sağındaki ağızdan fan üst gövdesine geçer', 'Cowl plenum & grille: fresh air through the grille at the windshield\'s base passes the opening in the firewall\'s upper right into the blower\'s upper case'],
  ['inletBox', 'Fan ünitesi üst gövdesi (hava giriş kutusu): arkada taze hava ağzı (duvardan), önde kabine bakan ızgaralı iç hava ağzı', 'Blower upper case (air inlet box): the fresh opening at the back (from the wall), the grilled recirc opening facing the cab'],
  ['inletDoor', 'Taze / iç hava kapağı, mili ve kolu (telle kumanda; ayar TAZE\'de)', 'Fresh / recirc air door, its shaft & lever (cable-operated; set at FRESH)'],
  ['blowerCase', 'Fan ünitesi gövdesi (salyangoz; alt gövde ve üst gövdenin alt yarısı): torpido gözünün altı, sağ uç; çıkış ağzı sola', 'Blower unit case (scroll; the lower case & the upper case\'s lower half): under the glove box, right end; outlet to the left'],
  ['blowerWheel', 'Fan çarkı (sirocco: çok kanatlı radyal çark, motor miline geçme; hava üstten girer)', 'Blower wheel (sirocco: multi-blade radial wheel on the motor shaft; air enters from above)'],
  ['blowerMotor', 'Fan motoru: DC, aşağı sarkar, üç vidayla gövdeye; soğutma hortumu ve soketi', 'Blower motor: DC, hanging down, three screws to the case; its cooling tube & connector'],
  ['resistor', 'Fan hız direnci: alt gövdenin yanına vidalı, üç seri sarım hava akımının içinde; LO · M1 · M2 (HI atlar)', 'Blower resistor: screwed into the lower case\'s side, three series coils in the air stream; LO · M1 · M2 (HI bypasses)'],
  ['linkDuct', 'Fan ünitesi – kalorifer ünitesi birleştirme gövdesi (klimasız araç, soldan direksiyon parçası; köpük contalı)', 'Blower-to-heater joining case (no-A/C, LHD part; foam-sealed)'],
  ['heaterCase', 'Kalorifer ünitesi gövdesi: alt ve üst yarım, orta konsolun arkası, torpido duvarına üç cıvata; giriş sağdan, çıkışlar üstte (buğu, yüz) ve altta (ayak kanalı)', 'Heater unit case: lower & upper halves, behind the centre stack, three bolts to the firewall; inlet on the right, outlets on top (def, face) & below (foot duct)'],
  ['heaterCore', 'Kalorifer radyatörü: dik duran kanatlı petek, iki depo (öndeki ve duvara bakan), tutma yayı; ≈219 × 143 × 32 mm', 'Heater core: finned matrix standing vertically, two tanks (front & wall side), retaining spring; ≈219 × 143 × 32 mm'],
  ['corePipes', 'Kalorifer radyatörü boruları (iki şekilli boru, duvara bakan depodan), kelepçeler ve duvardaki lastik geçişler: motor tarafındaki hortumlara', 'Heater core pipes (two formed pipes off the wall-side tank), clamps & the grommets in the wall: to the hoses on the engine side'],
  ['mixDoor', 'Hava karışım kapağı, mili ve kolu: radyatörün önünde; SOĞUK\'ta radyatör yüzünü kapatıp havayı üstteki baypastan geçirir, SICAK\'ta baypası kapatır (ayar SOĞUK\'ta)', 'Air-mix door, shaft & lever: ahead of the core; COLD shuts the core\'s face & passes the air through the by-pass above, HOT shuts the by-pass (set at COLD)'],
  ['modeDoors', 'Mod kapakları: yüz, buğu ve ayak çıkışlarının kapakları, milleri, sol yüzdeki kol ve bağlantı çubukları (ayar BUĞU\'da)', 'Mode doors: the face, defroster & foot outlet flaps, their shafts, the lever on the left face & the link rods (set at DEF)'],
  ['defDuct', 'Buğu çözücü ağzı: ünitenin arka üst çıkışından ön camın dibindeki iki yarığa (bu pazarda yan buğu ağzı yok)', 'Defroster nozzle: from the unit\'s rear top outlet to the two slots at the windshield\'s base (no side demisters on this market)'],
  ['centerDuct', 'Kalorifer – orta ızgara kanalı: ünitenin ön üst çıkışından orta ızgaraların dağıtıcısına', 'Heater-to-centre-register duct: from the unit\'s front top outlet to the centre registers\' manifold'],
  ['centerRegisters', 'Orta havalandırma ızgaraları No.3 (2 adet, gösterge kaplama panelinde) ve yönlendirme kanatları', 'Centre registers No.3 (2, in the cluster finish panel) & their directional fins'],
  ['sideDucts', 'Yan ızgara kanalları No.1–5: dağıtıcıdan uzun çapraz kanal ve uç kanallarla sol (sürücü) ve sağ (yolcu) pano ucuna; her modda açık', 'Side register ducts No.1–5: the long cross duct & the end ducts from the manifold to the left (driver) & right (passenger) dash ends; open in every mode'],
  ['sideRegisters', 'Yan havalandırma ızgaraları No.1 (sürücü) ve No.2 (yolcu), pano uçları', 'Side registers No.1 (driver) & No.2 (passenger), dash ends'],
  ['footDucts', 'Ayak kanalı (ünitenin altı): sola sürücünün, sağa yolcunun ayaklarına; ağızları', 'Foot duct (under the unit): left to the driver\'s, right to the passenger\'s feet; its mouths'],
  ['dashRight', 'Sağ pano, torpido gözü kapağı, radyo yuvası ve pano desteği (bağlam, saydam)', 'Right dash, glove box lid, radio opening & dash brace (context, see-through)'],
];
export const FAN_MODES = ['OFF', 'LO', 'M1', 'M2', 'HI'];
export const FAN_TXT = {OFF: ['KAPALI', 'OFF'], LO: ['LO', 'LO'], M1: ['M1', 'M1'], M2: ['M2', 'M2'], HI: ['HI', 'HI']};
export const TEMP_MODES = ['COLD', 'WARM', 'HOT'];
export const TEMP_VAL = {COLD: 0, WARM: 0.5, HOT: 1};
export const TEMP_TXT = {COLD: ['SOĞUK', 'COLD'], WARM: ['ILIK', 'WARM'], HOT: ['SICAK', 'HOT']};
export const HMODES = ['FACE', 'BILEVEL', 'FOOT', 'FOOTDEF', 'DEF'];
export const HMODE_TXT = {FACE: ['YÜZ', 'FACE'], BILEVEL: ['İKİ YÖN', 'BI-LEVEL'], FOOT: ['AYAK', 'FOOT'], FOOTDEF: ['AYAK·BUĞU', 'FOOT·DEF'], DEF: ['BUĞU', 'DEF']};
export const INLETS = ['FRESH', 'RECIRC'];
export const INLET_TXT = {FRESH: ['TAZE', 'FRESH'], RECIRC: ['İÇ', 'RECIRC']};
// the wheel's speed per step (rpm: typical of the era's four-step Toyota blowers; Toyota publishes none for the LN106),
// the air per step (0..1), the door openings per mode: face, defroster, foot (FSM AC-35; the side registers are open in
// every mode, FOOT bleeds a little to the defroster)
export const HEATER_SPEC = {rpm: {OFF: 0, LO: 1000, M1: 1600, M2: 2300, HI: 3000}, air: {OFF: 0, LO: 0.4, M1: 0.6, M2: 0.8, HI: 1}, doors: {FACE: [1, 0, 0], BILEVEL: [1, 0, 1], FOOT: [0, 0.2, 1], FOOTDEF: [0, 1, 1], DEF: [0, 1, 0]}};

/**
 * M: the truck's materials (new ones are added); add: the truck's mesh helper; aoSkip: meshes the AO pass leaves out;
 * L: the layout. Returns {root, parts, byKey, update, state}.
 */
export function buildHeater({M, add, aoSkip, L}) {
  const names = Object.fromEntries(HEATER_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.kPanel ||= new THREE.MeshStandardMaterial({color: '#b3bac3', roughness: 0.9, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide});
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  M.enWire ||= new THREE.MeshStandardMaterial({color: '#3a3b3f', roughness: 0.85, metalness: 0});
  M.enBatt ||= new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.55, metalness: 0.05});
  M.dsTrim ||= new THREE.MeshStandardMaterial({color: '#6d6f73', roughness: 0.85, metalness: 0});
  M.steel ||= new THREE.MeshStandardMaterial({color: '#d8dbdf', roughness: 0.3, metalness: 1});
  M.steelDark ||= new THREE.MeshStandardMaterial({color: '#7d8289', roughness: 0.35, metalness: 1});
  M.rubber ||= new THREE.MeshStandardMaterial({color: '#1c1d1f', roughness: 0.9, metalness: 0});
  M.hvCase ||= new THREE.MeshStandardMaterial({color: '#2e3036', roughness: 0.6, metalness: 0.05}); // the black glass-filled polypropylene cases
  M.hvDuct ||= new THREE.MeshStandardMaterial({color: '#45484f', roughness: 0.7, metalness: 0.05}); // the grey duct mouldings
  M.hvDuctGlass ||= new THREE.MeshStandardMaterial({color: '#6b7d90', roughness: 0.5, metalness: 0.05, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide}); // the cases and ducts read see-through so the core, wheel, doors and air show
  M.hvFoam ||= new THREE.MeshStandardMaterial({color: '#8a8d93', roughness: 1, metalness: 0});
  M.hvCore ||= new THREE.MeshStandardMaterial({color: '#9c8458', roughness: 0.55, metalness: 0.6}); // the brass tanks and pipes
  M.hvFin ||= new THREE.MeshStandardMaterial({color: '#c9b690', roughness: 0.6, metalness: 0.5}); // the copper-brass fins
  M.hvDoor ||= new THREE.MeshStandardMaterial({color: '#d8d9dc', roughness: 0.75, metalness: 0.05}); // the foam-faced flaps
  M.hvKnob ||= new THREE.MeshStandardMaterial({color: '#1a1b1e', roughness: 0.5, metalness: 0.05});
  M.hvBulbOff ||= new THREE.MeshStandardMaterial({color: '#cfd3d8', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.6});
  M.hvBulbOn ||= new THREE.MeshStandardMaterial({color: '#7fe08a', emissive: '#7fe08a', emissiveIntensity: 1.2, roughness: 0.3, metalness: 0}); // the green-filtered illumination
  M.hvResistor ||= new THREE.MeshStandardMaterial({color: '#e8e4d8', roughness: 0.6, metalness: 0}); // the ceramic base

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
  // a box given by its two corners
  const bx = (parent, a, b, mat, cast = true) => box(parent, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, cast);
  const bar = (parent, a, b, r, mat = M.steelDark, seg = 12) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    return m;
  };
  // a thin frame (four bars) round a rectangle in a plane: axis 'x' | 'y' | 'z' is the normal
  const frame = (parent, a, b, axis, r = 0.003, mat = M.kFrame) => {
    const [i, j] = axis === 'x' ? [1, 2] : axis === 'y' ? [0, 2] : [0, 1];
    const c = (u, v) => {
      const p = [...a];
      p[i] = u;
      p[j] = v;
      return p;
    };
    bar(parent, c(a[i], a[j]), c(b[i], a[j]), r, mat, 6);
    bar(parent, c(b[i], a[j]), c(b[i], b[j]), r, mat, 6);
    bar(parent, c(b[i], b[j]), c(a[i], b[j]), r, mat, 6);
    bar(parent, c(a[i], b[j]), c(a[i], a[j]), r, mat, 6);
  };
  // the bars of a register or slot grille: n + 1 bars across a rectangle in a plane, along axis i
  const grille = (parent, a, b, axis, n, r = 0.0015, mat = M.hvKnob) => {
    const [i, j] = axis === 'x' ? [1, 2] : axis === 'y' ? [0, 2] : [0, 1];
    for (let k = 0; k <= n; k++) {
      const v = a[j] + ((b[j] - a[j]) * k) / n;
      const p = [...a];
      const q = [...b];
      p[j] = v;
      q[j] = v;
      bar(parent, p, q, r, mat, 5);
    }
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
  const cyl = (parent, r, len, mat, x, y, z, axis = 'y', seg = 24) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat);
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    if (axis === 'x') m.rotation.z = Math.PI / 2;
    return place(m, x, y, z);
  };
  const hex = (parent, r, len, mat, x, y, z, axis = 'z') => cyl(parent, r, len, mat, x, y, z, axis, 6);

  // ============================================================ the layout
  const ZW = 0.95; // the firewall's cab face (pedals.js, engine.js)
  const ZF = 0.55; // the fascia (dash.js); the cab is at smaller z, the dash's insides at larger
  const F = ZF - 0.002; // the control plate's face, 2 mm proud of the fascia
  const deckY = (z) => 1.2 - (0.03 * (z - ZF)) / 0.4; // the deck drops 30 mm from the fascia to the cowl (dash.js)
  const RB3 = new V3(...RB3_POS); // relay block No.3 at the dash's right end (fusebox.js)
  const HU = {x0: 0.08, x1: 0.49, y0: 0.86, y1: 1.12, z0: 0.66, z1: 0.905}; // the heater unit's case
  const CX = 0.33; // the core's plane (it faces the inlet on the right; the air crosses it leftward)
  const CORE = {y0: 0.9, y1: 1.043, z0: 0.675, z1: 0.894, t: 0.032}; // 219 wide along the wall × 143 tall × 32 (Four Seasons 98713 for the 1989–95 Pickup)
  const ZC = (CORE.z0 + CORE.z1) / 2;
  const MIX = new V3(0.36, 1.05, ZC); // the mix door's hinge: along z at the core's top front edge
  const BC = new V3(0.62, 0.95, 0.78); // the scroll's axis (vertical), the wheel's centre
  const BR = 0.095; // the scroll's radius
  const BH = 0.1; // its height
  const IB = {x0: 0.54, x1: 0.7, y0: BC.y + BH / 2, y1: 1.15, z0: 0.78, z1: 0.935}; // the upper case's inlet box on the scroll
  const FO = {x0: 0.57, x1: 0.67, y0: 1.05, y1: 1.13}; // the fresh air opening in the wall
  const LD = {x0: HU.x1, x1: 0.53, y0: 0.9, y1: 1.0, z0: 0.73, z1: 0.83}; // the joining case
  const CP = {x0: -0.13, x1: 0.13, y0: 1.06, y1: 1.125}; // the control plate on the fascia
  const SLOTS = {temp: [-0.12, -0.03, 1.108], mode: [-0.12, -0.03, 1.078], inlet: [-0.005, 0.035, 1.108]}; // x0, x1, y
  const KNOB = new V3(0.02, 1.08, F); // the fan knob
  const SW = new V3(0.02, 1.08, ZF + 0.03); // the switch body behind it
  const BULB = new V3(-0.05, 1.095, ZF + 0.02);
  const GND = [0.79, 0.92, 0.78]; // the ground bolt on the right kick panel (IF)
  const RN = new V3(-1, 0, -1).normalize(); // the resistor's outward normal on the scroll's front-left
  const RES = BC.clone().addScaledVector(RN, BR).setY(0.93); // the resistor's plate on the lower case
  const RESC = RES.clone().addScaledVector(RN, 0.018); // its connector
  const BRACE = {y: 1.125, z: 0.66}; // the dash brace tube (the harness and the cables ride on its front)

  // ============================================================ the right dash, glove box, radio opening and brace: context
  {
    const dr = part('dashRight', root, [0, 0.45, -0.2], [0.5, 1.12, ZF]);
    const x0 = 0.1;
    const x1 = 0.85;
    box(dr, x1 - x0, 0.2, 0.004, M.kPanel, (x0 + x1) / 2, 1.1, ZF, false); // the fascia, centre to the right end
    const deckG = new THREE.Group();
    deckG.position.set((x0 + x1) / 2, 1.2, ZF);
    deckG.rotation.x = Math.atan2(0.03, 0.4);
    dr.add(deckG);
    box(deckG, x1 - x0, 0.004, 0.4, M.kPanel, 0, 0, 0.2, false);
    bar(dr, [x0, 1.0, ZF], [x1, 1.0, ZF], 0.003, M.kFrame);
    bar(dr, [x0, 1.2, ZF], [x1, 1.2, ZF], 0.003, M.kFrame);
    bar(dr, [x1, 1.0, ZF], [x1, 1.2, ZF], 0.003, M.kFrame);
    bar(dr, [x1, 1.2, ZF], [x1, 1.17, ZW], 0.003, M.kFrame);
    bar(dr, [x0, 1.17, ZW], [x1, 1.17, ZW], 0.003, M.kFrame);
    frame(dr, [0.4, 1.01, F], [0.78, 1.11, F], 'z', 0.0025); // the glove box lid's outline
    bar(dr, [0.43, 1.03, F], [0.47, 1.03, F], 0.003, M.hvKnob); // its latch
    frame(dr, [-0.09, 1.0, F], [0.09, 1.05, F], 'z', 0.0025, M.dsTrim); // the radio opening under the control
    bar(dr, [-0.85, BRACE.y, BRACE.z], [0.82, BRACE.y, BRACE.z], 0.011, M.kFrame, 14); // the brace tube across the cab under the deck
  }

  // ============================================================ the control panel, the switch, the bulb
  const sliders = {};
  let pointerG;
  {
    const cp = part('ctrlPanel', root, [0, 0.1, -0.35], [0, 1.09, F]);
    box(cp, CP.x1 - CP.x0, CP.y1 - CP.y0, 0.004, M.dsTrim, 0, (CP.y0 + CP.y1) / 2, F); // the face plate
    for (const [k, [x0, x1, y]] of Object.entries(SLOTS)) {
      box(cp, x1 - x0, 0.004, 0.003, M.hvKnob, (x0 + x1) / 2, y, F - 0.002); // the slot
      const g = new THREE.Group(); // the lever's knob, slid along x by the state
      g.position.set(x0, y, F);
      cp.add(g);
      box(g, 0.014, 0.009, 0.008, M.hvKnob, 0, 0, -0.006); // the knob proud of the plate
      bar(g, [0, 0, 0], [0, 0, 0.03], 0.0025, M.steelDark, 6); // the lever's shank back through the slot to the control's frame
      sliders[k] = g;
    }
    for (let i = 0; i < 5; i++) { // the mode icons under the mode slot: five dots
      box(cp, 0.004, 0.004, 0.002, M.hvKnob, SLOTS.mode[0] + 0.01 + i * 0.0175, SLOTS.mode[2] - 0.01, F - 0.002);
    }
    box(cp, 0.03, 0.003, 0.002, M.enRed || M.hvKnob, SLOTS.temp[1] - 0.02, SLOTS.temp[2] - 0.009, F - 0.002); // the red band under the temperature slot's warm end
    frame(cp, [0.07, 1.07, F - 0.001], [0.12, 1.115, F - 0.001], 'z', 0.002, M.hvKnob); // the blank window at the right (the A/C switch's place)
    cyl(cp, 0.013, 0.008, M.hvKnob, KNOB.x, KNOB.y, F - 0.004, 'z', 24); // the fan knob
    pointerG = new THREE.Group(); // its pointer: OFF at the left, HI at the right, clockwise over the top
    pointerG.position.set(KNOB.x, KNOB.y, F - 0.009);
    cp.add(pointerG);
    box(pointerG, 0.01, 0.003, 0.002, M.kFrame, 0.007, 0, 0);
    for (let i = 0; i < 5; i++) { // the five positions round the knob: OFF · LO · M1 · M2 · HI
      const a = (180 - i * 40) * D2R;
      box(cp, 0.003, 0.003, 0.002, M.hvKnob, KNOB.x + Math.cos(a) * 0.018, KNOB.y + Math.sin(a) * 0.018, F - 0.002);
    }
    const sw = part('fanSwitch', root, [0, 0.2, -0.25], [SW.x, SW.y, SW.z]);
    box(sw, 0.03, 0.03, 0.028, M.gbPlastic, SW.x, SW.y, SW.z); // the rotary switch body behind the knob
    bar(sw, [SW.x, SW.y, F], [SW.x, SW.y, SW.z - 0.014], 0.004, M.steelDark, 8); // its shaft to the knob
    for (const dy of [-0.009, -0.003, 0.003, 0.009]) box(sw, 0.004, 0.003, 0.006, M.steel, SW.x + 0.017, SW.y + dy, SW.z + 0.008); // the terminals: E · LO · M1 · M2 · HI
    box(sw, 0.004, 0.003, 0.006, M.steel, SW.x + 0.017, SW.y - 0.013, SW.z + 0.008);
    box(sw, 0.012, 0.028, 0.01, M.gbPlastic, SW.x + 0.023, SW.y, SW.z + 0.008); // the connector over them
    const cb = part('ctrlBulb', root, [0, 0.25, -0.2], [BULB.x, BULB.y, BULB.z]);
    cyl(cb, 0.005, 0.012, M.gbPlastic, BULB.x, BULB.y, BULB.z + 0.006, 'z', 12); // the socket (twist-lock in the control's frame)
    const bulb = place(add(cb, new THREE.SphereGeometry(0.0045, 12, 8), M.hvBulbOff), BULB.x, BULB.y, BULB.z - 0.004);
    byKey.ctrlBulb.bulb = bulb;
    tube(cb, [[BULB.x, BULB.y, BULB.z + 0.012], [BULB.x + 0.03, BULB.y + 0.015, ZF + 0.05], [0.0, 1.115, 0.64], [0.05, 1.115, BRACE.z - 0.012]], 0.0025, M.enWire, 6); // its lead to the TAIL line in the harness on the brace
  }

  // ============================================================ the blower: the upper case's inlet box and door, the scroll, wheel, motor, resistor, the joining case
  let inletDoorG;
  let wheelG;
  {
    const ib = part('inletBox', root, [0.2, 0.3, 0], [(IB.x0 + IB.x1) / 2, (IB.y0 + IB.y1) / 2, (IB.z0 + IB.z1) / 2]);
    bx(ib, [IB.x0, IB.y0, IB.z0], [IB.x1, IB.y1, IB.z1], M.hvDuctGlass, false); // the box, see-through
    frame(ib, [IB.x0, IB.y0, IB.z0], [IB.x1, IB.y1, IB.z0], 'z', 0.002, M.hvCase); // its edges
    frame(ib, [IB.x0, IB.y0, IB.z1], [IB.x1, IB.y1, IB.z1], 'z', 0.002, M.hvCase);
    for (const x of [IB.x0, IB.x1]) frame(ib, [x, IB.y0, IB.z0], [x, IB.y1, IB.z1], 'x', 0.002, M.hvCase);
    frame(ib, [FO.x0, FO.y0, IB.z1 + 0.001], [FO.x1, FO.y1, IB.z1 + 0.001], 'z', 0.0025, M.hvFoam); // the fresh air opening's seal to the wall
    frame(ib, [FO.x0, FO.y0, ZW], [FO.x1, FO.y1, ZW], 'z', 0.002); // the opening cut in the firewall
    frame(ib, [0.57, 1.03, IB.z0 - 0.001], [0.67, 1.12, IB.z0 - 0.001], 'z', 0.0025, M.hvCase); // the recirc opening at the front
    grille(ib, [0.57, 1.03, IB.z0 - 0.002], [0.67, 1.12, IB.z0 - 0.002], 'z', 6, 0.001, M.hvCase); // its grille facing the cab (the cab's air comes in behind the glove box)
    grille(ib, [0.57, 1.03, IB.z0 - 0.002], [0.67, 1.12, IB.z0 - 0.002], 'z', 5, 0.001, M.hvCase); // crossed
    const idr = part('inletDoor', root, [0.2, 0.45, 0], [BC.x, 1.1, 0.85]);
    inletDoorG = new THREE.Group(); // hinged along x at the box's top, between the two openings
    inletDoorG.position.set(BC.x, 1.14, 0.85);
    idr.add(inletDoorG);
    box(inletDoorG, 0.1, 0.09, 0.004, M.hvDoor, 0, -0.045, 0); // the flap, hanging down
    cyl(inletDoorG, 0.003, 0.17, M.steelDark, 0, 0, 0, 'x', 8); // its shaft through the box
    bar(idr, [IB.x0 - 0.004, 1.14, 0.85], [IB.x0 - 0.004, 1.14, 0.82], 0.0022, M.steelDark, 6); // the lever on the box's left face, where the cable pulls
    box(idr, 0.006, 0.006, 0.006, M.steelDark, IB.x0 - 0.004, 1.14, 0.82);
    const bc = part('blowerCase', root, [0.25, 0, 0], [BC.x, BC.y, BC.z]);
    cyl(bc, BR, BH, M.hvDuctGlass, BC.x, BC.y, BC.z, 'y', 36).castShadow = false; // the scroll, see-through
    ringAt(bc, [BC.x, BC.y + BH / 2, BC.z], [0, 1, 0], BR, 0.004, 0.006, M.hvCase); // its rims
    ringAt(bc, [BC.x, BC.y - BH / 2, BC.z], [0, 1, 0], BR, 0.004, 0.006, M.hvCase);
    ringAt(bc, [BC.x, BC.y, BC.z], [0, 1, 0], BR + 0.002, 0.004, 0.008, M.hvCase); // the parting flange of the lower and upper cases
    ringAt(bc, [BC.x, BC.y + BH / 2, BC.z], [0, 1, 0], 0.06, 0.004, 0.004, M.hvCase); // the inlet ring up into the inlet box
    cyl(bc, 0.062, 0.004, M.hvDuctGlass, BC.x, BC.y - BH / 2 + 0.002, BC.z, 'y', 24).castShadow = false; // the bottom with the motor's seat
    bx(bc, [LD.x1 - 0.01, LD.y0, LD.z0], [BC.x - 0.04, LD.y1, LD.z1], M.hvDuctGlass, false); // the tangential outlet stub to the left
    frame(bc, [LD.x1 - 0.01, LD.y0, LD.z0], [LD.x1 - 0.01, LD.y1, LD.z1], 'x', 0.002, M.hvCase);
    for (const a of [0.8, 2.4, 4.1, 5.6]) hex(bc, 0.004, 0.006, M.steelDark, BC.x + Math.cos(a) * (BR + 0.01), BC.y, BC.z + Math.sin(a) * (BR + 0.01), 'y'); // the flange screws
    for (const [dx, dz] of [[-0.07, 0.09], [0.08, 0.08]]) bar(bc, [BC.x + dx, BC.y + BH / 2, BC.z + dz], [BC.x + dx, 1.12, BC.z + dz + 0.03], 0.003, M.kFrame, 6); // the mounting ears up to the dash's side bracket
    const bw = part('blowerWheel', root, [0.25, -0.2, 0], [BC.x, BC.y, BC.z]);
    wheelG = new THREE.Group();
    wheelG.position.copy(BC);
    bw.add(wheelG);
    cyl(wheelG, 0.07, 0.004, M.gbPlastic, 0, -0.038, 0, 'y', 32); // the wheel's bottom disc on the shaft
    ringAt(wheelG, [0, 0.038, 0], [0, 1, 0], 0.062, 0.004, 0.008, M.gbPlastic); // its top ring round the inlet
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const b = box(wheelG, 0.004, 0.072, 0.014, M.gbPlastic, Math.cos(a) * 0.066, 0, Math.sin(a) * 0.066); // the forward-curved blades
      b.rotation.y = -a + 0.5;
    }
    cyl(wheelG, 0.006, 0.01, M.steelDark, 0, -0.045, 0, 'y', 12); // the hub nut on the motor shaft
    const bm = part('blowerMotor', root, [0.25, -0.35, 0], [BC.x, BC.y - 0.1, BC.z]);
    cyl(bm, 0.06, 0.004, M.kFrame, BC.x, BC.y - BH / 2 - 0.004, BC.z, 'y', 24); // the mounting flange under the case
    for (const a of [0.5, 2.6, 4.7]) hex(bm, 0.0035, 0.005, M.steelDark, BC.x + Math.cos(a) * 0.052, BC.y - BH / 2 - 0.008, BC.z + Math.sin(a) * 0.052, 'y'); // its three screws
    cyl(bm, 0.038, 0.085, M.gbPlastic, BC.x, BC.y - BH / 2 - 0.05, BC.z, 'y', 24); // the motor can, hanging down (y 0.81–0.89)
    cyl(bm, 0.03, 0.006, M.enBatt, BC.x, BC.y - BH / 2 - 0.095, BC.z, 'y', 20); // its end cap
    box(bm, 0.014, 0.01, 0.016, M.gbPlastic, BC.x + 0.04, BC.y - 0.12, BC.z - 0.02); // the connector on the can's side
    tube(bm, [[BC.x + 0.04, BC.y - 0.08, BC.z + 0.03], [BC.x + 0.07, BC.y - 0.06, BC.z + 0.05], [BC.x + 0.08, BC.y - 0.03, BC.z + 0.06], [BC.x + 0.06, BC.y, BC.z + BR - 0.01]], 0.005, M.kHose, 8); // the cooling tube from the scroll to the can
    const rs = part('resistor', root, [0.1, 0.3, 0.2], [RES.x, RES.y, RES.z]);
    const rg = new THREE.Group(); // local +z = outward through the lower case's wall
    rg.position.copy(RES);
    rg.quaternion.setFromUnitVectors(Z, RN);
    rs.add(rg);
    box(rg, 0.034, 0.03, 0.004, M.hvResistor, 0, 0, 0.002); // the ceramic plate on the case's outside
    for (const dx of [-0.009, 0, 0.009]) {
      for (let i = 0; i < 5; i++) bar(rg, [dx - 0.004, -0.008 + i * 0.004, -0.006 - i * 0.006], [dx + 0.004, -0.008 + i * 0.004, -0.006 - i * 0.006], 0.0008, M.steel, 5); // the three coils inside the air stream
      bar(rg, [dx, -0.011, 0], [dx, -0.011, -0.036], 0.0012, M.steel, 5); // their carriers
    }
    for (const dx of [-0.012, -0.004, 0.004, 0.012]) box(rg, 0.003, 0.006, 0.004, M.steel, dx, -0.018, 0.006); // the four terminals
    box(rg, 0.032, 0.01, 0.01, M.gbPlastic, 0, -0.02, 0.013); // the connector
    for (const dx of [-0.014, 0.014]) hex(rg, 0.0025, 0.004, M.steelDark, dx, 0.011, 0.004); // its two screws
    const ld = part('linkDuct', root, [0.15, 0.3, 0], [(LD.x0 + LD.x1) / 2, (LD.y0 + LD.y1) / 2, (LD.z0 + LD.z1) / 2]);
    bx(ld, [LD.x0, LD.y0, LD.z0], [LD.x1, LD.y1, LD.z1], M.hvDuctGlass, false);
    for (const x of [LD.x0 + 0.002, LD.x1 - 0.002]) frame(ld, [x, LD.y0, LD.z0], [x, LD.y1, LD.z1], 'x', 0.003, M.hvFoam); // the foam seals at both ends
  }

  // ============================================================ the cowl plenum and grille
  {
    const id = part('cowlPlenum', root, [0.15, 0.4, 0.15], [0.67, 1.12, 0.97]);
    bx(id, [0.56, 1.09, ZW + 0.004], [0.78, 1.135, 0.985], M.hvDuctGlass, false); // the chamber under the cowl's skin at the firewall's top (the model's box; the real plenum runs the cowl's width)
    frame(id, [0.56, 1.09, ZW + 0.004], [0.78, 1.135, ZW + 0.004], 'z', 0.002, M.kFrame);
    frame(id, [0.56, 1.09, 0.985], [0.78, 1.135, 0.985], 'z', 0.002, M.kFrame);
    frame(id, [FO.x0 - 0.004, FO.y0 - 0.004, ZW + 0.002], [FO.x1 + 0.004, FO.y1 + 0.004, ZW + 0.002], 'z', 0.0025, M.hvFoam); // the seal round the wall's opening
    // the grille in the cowl skin: the skin runs on the windshield's slope below the glass (wiper.js's cowl panel); seven slots
    const VV = new V3(0, 0.43, -0.45).normalize();
    const NN = new V3(0, 0.45, 0.43).normalize();
    const gw = (u, v, n) => new V3(0, 1.17, ZW).addScaledVector(X, u).addScaledVector(VV, v).addScaledVector(NN, n).toArray();
    for (let i = 0; i < 7; i++) {
      const u = 0.58 + i * 0.03;
      bar(id, gw(u, -0.035, 0.012), gw(u, -0.075, 0.012), 0.0025, M.hvKnob, 6);
    }
    bar(id, gw(0.565, -0.035, 0.012), gw(0.775, -0.035, 0.012), 0.002, M.hvKnob, 6);
    bar(id, gw(0.565, -0.075, 0.012), gw(0.775, -0.075, 0.012), 0.002, M.hvKnob, 6);
  }

  // ============================================================ the heater unit: case, core and pipes, air-mix door, mode doors
  let mixDoorG;
  let mixLeverG;
  const modeDoorG = {};
  let modeLeverG;
  {
    const hc = part('heaterCase', root, [0, -0.1, 0.3], [(HU.x0 + HU.x1) / 2, (HU.y0 + HU.y1) / 2, (HU.z0 + HU.z1) / 2]);
    const ySplit = 0.99;
    bx(hc, [HU.x0, HU.y0, HU.z0], [HU.x1, ySplit, HU.z1], M.hvDuctGlass, false); // the lower half
    bx(hc, [HU.x0, ySplit, HU.z0], [HU.x1, HU.y1, HU.z1], M.hvDuctGlass, false); // the upper half
    for (const y of [HU.y0, ySplit, HU.y1]) frame(hc, [HU.x0, y, HU.z0], [HU.x1, y, HU.z1], 'y', 0.0025, M.hvCase); // the rims and the parting flange
    for (const z of [HU.z0, HU.z1]) frame(hc, [HU.x0, HU.y0, z], [HU.x1, HU.y1, z], 'z', 0.002, M.hvCase);
    for (const x of [HU.x0, HU.x1]) frame(hc, [x, HU.y0, HU.z0], [x, HU.y1, HU.z1], 'x', 0.002, M.hvCase);
    for (const [x, z] of [[HU.x0 + 0.03, HU.z0 + 0.02], [HU.x1 - 0.03, HU.z0 + 0.02], [HU.x0 + 0.03, HU.z1 - 0.02], [HU.x1 - 0.03, HU.z1 - 0.02]]) hex(hc, 0.0035, 0.006, M.steelDark, x, ySplit, z, 'y'); // the clips' screws on the flange
    frame(hc, [HU.x1 + 0.001, LD.y0, LD.z0], [HU.x1 + 0.001, LD.y1, LD.z1], 'x', 0.0025, M.hvFoam); // the inlet opening on the right, sealed to the joining case
    frame(hc, [0.1, HU.y1 + 0.001, 0.67], [0.3, HU.y1 + 0.001, 0.73], 'y', 0.002, M.hvCase); // the face outlet on top, front
    frame(hc, [0.12, HU.y1 + 0.001, 0.8], [0.38, HU.y1 + 0.001, 0.89], 'y', 0.002, M.hvCase); // the defroster outlet on top, rear
    frame(hc, [0.1, HU.y0 + 0.04, 0.72], [0.47, HU.y0 + 0.04, 0.84], 'y', 0.002, M.hvCase); // the passage down into the lower duct (the case's bottom 40 mm)
    for (const x of [0.11, 0.46]) { // the three mounting points: two ears to the firewall up top, one bracket to the wall's foot
      bar(hc, [x, 1.1, HU.z1], [x, 1.1, ZW], 0.004, M.kFrame, 6);
      hex(hc, 0.004, 0.006, M.steelDark, x, 1.1, ZW - 0.004);
    }
    bar(hc, [0.28, HU.y0 + 0.01, HU.z1], [0.28, 0.8, ZW], 0.004, M.kFrame, 6);
    hex(hc, 0.004, 0.006, M.steelDark, 0.28, 0.8, ZW - 0.004);
    const co = part('heaterCore', root, [0, 0.25, 0.3], [CX, (CORE.y0 + CORE.y1) / 2, ZC]);
    for (const [z0, z1] of [[CORE.z0, CORE.z0 + 0.02], [CORE.z1 - 0.02, CORE.z1]]) bx(co, [CX - CORE.t / 2, CORE.y0, z0], [CX + CORE.t / 2, CORE.y1, z1], M.hvCore); // the two tanks: front, and at the wall
    const nf = 16;
    for (let i = 0; i <= nf; i++) {
      const z = CORE.z0 + 0.02 + ((CORE.z1 - CORE.z0 - 0.04) * i) / nf;
      box(co, CORE.t, CORE.y1 - CORE.y0 - 0.006, 0.0012, M.hvFin, CX, (CORE.y0 + CORE.y1) / 2, z); // the fin plates (standing for the matrix)
    }
    for (let i = 0; i < 4; i++) bar(co, [CX, CORE.y0 + 0.018 + i * 0.036, CORE.z0 + 0.02], [CX, CORE.y0 + 0.018 + i * 0.036, CORE.z1 - 0.02], 0.0035, M.hvCore, 8); // the tubes through the fins
    for (const y of [CORE.y0 - 0.003, CORE.y1 + 0.003]) box(co, CORE.t + 0.004, 0.004, CORE.z1 - CORE.z0, M.hvCore, CX, y, ZC); // the side plates
    for (let i = 0; i < 6; i++) bar(co, [CX - 0.02, CORE.y1 + 0.008 + i * 0.002, ZC - 0.03 + i * 0.012], [CX + 0.02, CORE.y1 + 0.008 + i * 0.002, ZC - 0.024 + i * 0.012], 0.0008, M.steel, 5); // the retaining spring over the top plate
    const cpp = part('corePipes', root, [0.1, 0.3, 0.35], [0.38, 0.97, 0.93]);
    const PIN = [[CX, 1.02, CORE.z1 - 0.01], [CX, 1.02, 0.915], [0.355, 1.01, 0.935], [0.37, 1.0, ZW + 0.01]]; // the inlet pipe off the wall-side tank, out through the wall to the valve's hose (engine.js)
    const POUT = [[CX, 0.925, CORE.z1 - 0.01], [CX, 0.925, 0.915], [0.41, 0.928, 0.935], [0.46, 0.93, ZW + 0.01]]; // the outlet pipe to the return hose
    tube(cpp, PIN, 0.008, M.hvCore, 10);
    tube(cpp, POUT, 0.008, M.hvCore, 10);
    for (const [x, y] of [[0.37, 1.0], [0.46, 0.93]]) {
      ringAt(cpp, [x, y, ZW - 0.004], [0, 0, 1], 0.012, 0.006, 0.01, M.rubber); // the grommets' cab side
      ringAt(cpp, [x, y, ZW - 0.012], [0, 0, 1], 0.009, 0.005, 0.002); // the hose clamps
    }
    box(cpp, 0.004, 0.02, 0.012, M.kFrame, 0.38, 0.975, 0.925); // the clip holding the two pipes together
    const md = part('mixDoor', root, [0.12, 0.3, 0], [MIX.x + 0.03, MIX.y - 0.05, ZC]);
    mixDoorG = new THREE.Group(); // hinged along z at the core's top front edge
    mixDoorG.position.copy(MIX);
    md.add(mixDoorG);
    box(mixDoorG, 0.004, 0.12, CORE.z1 - CORE.z0, M.hvDoor, 0, -0.06, 0); // the flap: hanging over the core's face at COLD, swung level over the by-pass at HOT
    cyl(mixDoorG, 0.003, CORE.z1 - CORE.z0 + 0.03, M.steelDark, 0, 0, 0, 'z', 8); // its shaft
    bar(md, [MIX.x, MIX.y, CORE.z0 - 0.015], [MIX.x, MIX.y, HU.z0 - 0.005], 0.003, M.steelDark, 6); // the shaft out through the front wall
    mixLeverG = new THREE.Group();
    mixLeverG.position.set(MIX.x, MIX.y, HU.z0 - 0.006);
    md.add(mixLeverG);
    bar(mixLeverG, [0, 0, 0], [0, -0.03, 0], 0.0022, M.steelDark, 6); // the lever the air-mix cable pulls
    box(mixLeverG, 0.006, 0.006, 0.006, M.steelDark, 0, -0.03, 0);
    const mdo = part('modeDoors', root, [0, 0.4, 0], [0.25, 1.0, 0.78]);
    const door = (key, x0, x1, y, zHinge, len, dir) => {
      const g = new THREE.Group(); // hinged along x; the flap lies closed over its outlet at angle 0, reaching dir (+z or −z) from the hinge
      g.position.set((x0 + x1) / 2, y, zHinge);
      mdo.add(g);
      box(g, x1 - x0, 0.004, len, M.hvDoor, 0, 0, (len / 2) * dir);
      cyl(g, 0.003, x1 - x0 + 0.03, M.steelDark, 0, 0, 0, 'x', 8);
      modeDoorG[key] = g;
    };
    door('face', 0.1, 0.3, HU.y1 - 0.02, 0.73, 0.06, -1); // under the face outlet, hinged at its rear edge, swings down to open
    door('def', 0.12, 0.38, HU.y1 - 0.02, 0.8, 0.09, 1); // under the defroster outlet, hinged at its front edge, swings down
    door('foot', 0.1, 0.47, HU.y0 + 0.04, 0.84, 0.12, -1); // over the passage down, hinged at the rear, swings up
    // the lever on the case's left face and its link rods to the door shafts
    modeLeverG = new THREE.Group();
    modeLeverG.position.set(HU.x0 - 0.004, 1.0, 0.75);
    mdo.add(modeLeverG);
    bar(modeLeverG, [0, 0, 0], [0, 0.04, 0], 0.0025, M.steelDark, 6); // the lever
    box(modeLeverG, 0.006, 0.006, 0.006, M.steelDark, 0, 0.04, 0);
    cyl(mdo, 0.004, 0.012, M.steelDark, HU.x0 - 0.004, 1.0, 0.75, 'x', 10); // its pivot boss
    bar(mdo, [HU.x0 - 0.006, 1.0, 0.75], [HU.x0 - 0.006, HU.y1 - 0.02, 0.73], 0.002, M.steelDark, 6); // the rods: to the face door's shaft
    bar(mdo, [HU.x0 - 0.006, 1.0, 0.75], [HU.x0 - 0.006, HU.y1 - 0.02, 0.8], 0.002, M.steelDark, 6); // to the defroster door's
    bar(mdo, [HU.x0 - 0.006, 1.0, 0.75], [HU.x0 - 0.006, HU.y0 + 0.04, 0.84], 0.002, M.steelDark, 6); // to the foot door's
  }

  // ============================================================ the ducts and registers
  const DEF = {x0: -0.45, x1: 0.5, y0: 1.135, y1: 1.165, z0: 0.8, z1: 0.91};
  const NOZ = [-0.3, 0.3]; // the two windshield slots
  const MAN = {x0: -0.16, x1: 0.32, y0: 1.13, y1: 1.165, z0: 0.56, z1: 0.62}; // the face manifold behind the fascia's top
  const REG = [-0.08, 0.08]; // the centre registers
  const SREG = [-0.78, 0.78]; // the side registers at the dash ends
  const SD = {L: {z0: 0.7, z1: 0.75}, R: {z0: 0.64, z1: 0.69}, y0: 1.145, y1: 1.185}; // the cross ducts: the left one behind the cluster, the right one ahead of relay block No.3
  const FOOT = {L: {x0: -0.1, x1: HU.x0}, R: {x0: 0.46, x1: 0.52}, y0: HU.y0, y1: HU.y0 + 0.04, z0: 0.72, z1: 0.84, yR: 0.74};
  {
    const dd = part('defDuct', root, [0, 0.4, 0.1], [0, 1.15, 0.86]);
    bx(dd, [DEF.x0, DEF.y0, DEF.z0], [DEF.x1, DEF.y1, DEF.z1], M.hvDuctGlass, false);
    frame(dd, [DEF.x0, DEF.y0, DEF.z0], [DEF.x1, DEF.y1, DEF.z0], 'z', 0.002, M.hvDuct);
    frame(dd, [DEF.x0, DEF.y0, DEF.z1], [DEF.x1, DEF.y1, DEF.z1], 'z', 0.002, M.hvDuct);
    for (const x of NOZ) {
      bx(dd, [x - 0.11, DEF.y1, 0.88], [x + 0.11, deckY(0.9) + 0.002, 0.925], M.hvDuctGlass, false); // the nozzle up to the deck
      frame(dd, [x - 0.11, deckY(0.9) + 0.003, 0.88], [x + 0.11, deckY(0.9) + 0.003, 0.925], 'y', 0.002, M.hvKnob); // the slot's rim in the deck
      grille(dd, [x - 0.1, deckY(0.9) + 0.004, 0.885], [x + 0.1, deckY(0.9) + 0.004, 0.92], 'y', 10, 0.001, M.hvKnob); // its grille bars
    }
    const cd = part('centerDuct', root, [0, 0.4, -0.15], [0.2, 1.15, 0.66]);
    bx(cd, [0.1, HU.y1, MAN.z1], [0.3, 1.165, 0.73], M.hvDuctGlass, false); // the riser off the face outlet, forward to the manifold
    bx(cd, [MAN.x0, MAN.y0, MAN.z0], [MAN.x1, MAN.y1, MAN.z1], M.hvDuctGlass, false); // the manifold behind the fascia's top
    frame(cd, [MAN.x0, MAN.y0, MAN.z0], [MAN.x1, MAN.y1, MAN.z0], 'z', 0.002, M.hvDuct);
    frame(cd, [MAN.x0, MAN.y0, MAN.z1], [MAN.x1, MAN.y1, MAN.z1], 'z', 0.002, M.hvDuct);
    frame(cd, [0.1, HU.y1, 0.73], [0.3, 1.165, 0.73], 'z', 0.002, M.hvDuct);
    const cr = part('centerRegisters', root, [0, 0.3, -0.3], [0, 1.155, F]);
    for (const x of REG) {
      frame(cr, [x - 0.05, 1.135, F], [x + 0.05, 1.175, F], 'z', 0.0025, M.dsTrim); // the bezel on the finish panel
      grille(cr, [x - 0.045, 1.14, F - 0.001], [x + 0.045, 1.17, F - 0.001], 'z', 3, 0.0015, M.hvKnob); // the horizontal fins
      bar(cr, [x, 1.14, F - 0.003], [x, 1.17, F - 0.003], 0.002, M.hvKnob, 6); // the vertical vane's knob
    }
    const sdu = part('sideDucts', root, [0, 0.45, -0.1], [0.5, 1.165, 0.665]);
    for (const sx of [-1, 1]) {
      const s = sx > 0 ? SD.R : SD.L;
      const xa = sx > 0 ? MAN.x1 : MAN.x0;
      bx(sdu, [xa, SD.y0, s.z0], [sx * 0.74, SD.y1, s.z1], M.hvDuctGlass, false); // the long cross duct under the deck
      frame(sdu, [xa, SD.y0, s.z0], [sx * 0.74, SD.y1, s.z0], 'z', 0.002, M.hvDuct);
      frame(sdu, [xa, SD.y0, s.z1], [sx * 0.74, SD.y1, s.z1], 'z', 0.002, M.hvDuct);
      bx(sdu, [xa - sx * 0.03, MAN.y0, MAN.z1], [xa, SD.y1, s.z0], M.hvDuctGlass, false); // the neck off the manifold's end
      bx(sdu, [sx * 0.74, 1.1, ZF], [sx * 0.82, SD.y1, s.z1], M.hvDuctGlass, false); // the end duct forward and down to the register
      frame(sdu, [sx * 0.74, 1.1, ZF], [sx * 0.82, SD.y1, ZF], 'z', 0.002, M.hvDuct);
    }
    const sr = part('sideRegisters', root, [0, 0.3, -0.3], [0.78, 1.12, F]);
    for (const x of SREG) {
      frame(sr, [x - 0.04, 1.095, F], [x + 0.04, 1.145, F], 'z', 0.0025, M.dsTrim);
      grille(sr, [x - 0.035, 1.1, F - 0.001], [x + 0.035, 1.14, F - 0.001], 'z', 3, 0.0015, M.hvKnob);
    }
    const fd = part('footDucts', root, [0, -0.35, 0], [0.2, 0.84, 0.78]);
    // the lower duct's wings: left over the tunnel's crown to the driver's side, right past the blower and down to the passenger's feet
    bx(fd, [FOOT.L.x0, FOOT.y0, FOOT.z0], [FOOT.L.x1, FOOT.y1, FOOT.z1], M.hvDuctGlass, false);
    frame(fd, [FOOT.L.x0, FOOT.y0, FOOT.z0], [FOOT.L.x0, FOOT.y1, FOOT.z1], 'x', 0.002, M.hvDuct); // the left mouth, facing the driver's feet
    grille(fd, [FOOT.L.x0 - 0.001, FOOT.y0 + 0.005, FOOT.z0 + 0.005], [FOOT.L.x0 - 0.001, FOOT.y1 - 0.005, FOOT.z1 - 0.005], 'x', 4, 0.001, M.hvDuct);
    bx(fd, [HU.x1, FOOT.y0, FOOT.z0], [FOOT.R.x1, FOOT.y1, FOOT.z1], M.hvDuctGlass, false);
    bx(fd, [FOOT.R.x0, FOOT.yR, FOOT.z0], [FOOT.R.x1, FOOT.y0, FOOT.z1], M.hvDuctGlass, false); // the drop
    frame(fd, [FOOT.R.x0, FOOT.yR, FOOT.z0], [FOOT.R.x1, FOOT.yR, FOOT.z1], 'y', 0.002, M.hvDuct); // the right mouth, down at the passenger's feet
    grille(fd, [FOOT.R.x0 + 0.005, FOOT.yR - 0.001, FOOT.z0 + 0.005], [FOOT.R.x1 - 0.005, FOOT.yR - 0.001, FOOT.z1 - 0.005], 'y', 4, 0.001, M.hvDuct);
    for (const x of [HU.x0 + 0.1, HU.x1 - 0.1]) frame(fd, [x, FOOT.y0 - 0.001, FOOT.z0], [x + 0.08, FOOT.y0 - 0.001, FOOT.z1], 'y', 0.002, M.hvDuct); // the duct's underside screws to the case: two outlines
  }

  // ============================================================ the control cables and the wiring
  const CF = ZF + 0.03; // where the cables leave the control's frame
  const INLET_C = [[SLOTS.inlet[1], SLOTS.inlet[2], CF], [0.1, 1.12, 0.62], [0.3, BRACE.y, BRACE.z - 0.015], [0.5, BRACE.y, 0.68], [0.515, 1.135, 0.78], [IB.x0 - 0.004, 1.14, 0.82]]; // along the brace's front, past relay block No.3's left, to the inlet door's lever
  const TEMP_C = [[SLOTS.temp[1], SLOTS.temp[2], CF], [0.1, 1.1, 0.62], [0.25, 1.075, 0.65], [MIX.x, MIX.y - 0.03, HU.z0 - 0.006]]; // to the air-mix lever
  const VALVE_C = [[SLOTS.temp[1], SLOTS.temp[2], CF + 0.006], [0.05, 1.09, 0.63], [0.2, 1.07, 0.655], [0.44, 1.07, 0.66], [0.455, 1.075, 0.8], [0.455, 1.065, ZW]]; // over the joining case, through the wall to the water valve (engine.js continues it)
  const MODE_C = [[SLOTS.mode[1], SLOTS.mode[2], CF], [0.0, 1.06, 0.62], [0.05, 1.03, 0.66], [HU.x0 - 0.004, 1.04, 0.75]]; // to the mode lever
  {
    const ic = part('inletCable', root, [0, 0.5, -0.2], [0.3, 1.13, 0.65]);
    tube(ic, INLET_C, 0.0025, M.kHose, 6);
    for (const x of [0.3, 0.5]) ringAt(ic, [x, BRACE.y, BRACE.z - 0.015], [1, 0, 0.1], 0.0035, 0.004, 0.0025, M.kFrame); // its clips on the brace
    const tc = part('tempCable', root, [0, 0.5, -0.25], [0.25, 1.08, 0.64]);
    tube(tc, TEMP_C, 0.0025, M.kHose, 6);
    const vc = part('valveCable', root, [0, 0.55, -0.2], [0.3, 1.07, 0.66]);
    tube(vc, VALVE_C, 0.0025, M.kHose, 6);
    ringAt(vc, [0.455, 1.075, 0.8], [0, 0, 1], 0.0035, 0.004, 0.0025, M.kFrame);
    ringAt(vc, [0.455, 1.065, ZW - 0.004], [0, 0, 1], 0.006, 0.006, 0.005, M.rubber); // the grommet in the wall
    const mc = part('modeCable', root, [0, 0.5, -0.3], [0.03, 1.05, 0.64]);
    tube(mc, MODE_C, 0.0025, M.kHose, 6);
  }
  // the heater wiring: the relay's output from relay block No.3 straight down to the motor; the motor's earth lead to
  // the resistor; the resistor's four wires along the brace to the switch; the switch's earth back along the brace to
  // the right kick panel (FSM AC-34: relay → motor → resistor → switch → ground)
  const RB3C = [RB3.x, RB3.y - 0.012, RB3.z - 0.045]; // the block's connector (fusebox.js)
  const MOTC = [BC.x + 0.047, BC.y - 0.12, BC.z - 0.02]; // the motor's connector
  const FEED = [RB3C, [0.59, 1.04, 0.66], [0.63, 0.93, 0.66], [0.655, 0.86, 0.7], MOTC];
  const MOT_RES = [MOTC, [0.6, 0.84, 0.7], [0.55, 0.88, 0.68], RESC.toArray()];
  const RES_SW = [RESC.toArray(), [0.5, 0.99, 0.655], [0.47, 1.09, 0.645], [0.3, 1.1, 0.64], [0.1, 1.1, 0.64], [0.05, 1.09, 0.6], [SW.x + 0.03, SW.y + 0.004, SW.z + 0.008]];
  const SW_GND = [[SW.x + 0.03, SW.y - 0.012, SW.z + 0.008], [0.06, 1.075, 0.6], [0.1, 1.093, 0.636], [0.3, 1.093, 0.636], [0.5, 1.0, 0.648], [0.6, 0.95, 0.65], [0.7, 0.9, 0.72], [GND[0] - 0.006, GND[1], GND[2]]];
  {
    const hl = part('heaterLead', root, [0, 0.55, -0.1], [0.2, 1.1, 0.64]);
    tube(hl, FEED, 0.0035, M.enWire, 6);
    tube(hl, MOT_RES, 0.003, M.enWire, 6);
    tube(hl, RES_SW, 0.004, M.enWire, 6); // the four wires in one loom
    tube(hl, SW_GND, 0.003, M.enWire, 6);
    for (const x of [0.1, 0.3, 0.47]) ringAt(hl, [x, 1.097, 0.638], [1, 0, 0], 0.0055, 0.005, 0.0025, M.kFrame); // the clips under the brace
    box(hl, 0.012, 0.01, 0.014, M.gbPlastic, 0.655, 0.86, 0.7); // the motor connector's mate
    hex(hl, 0.004, 0.006, M.steelDark, GND[0], GND[1], GND[2], 'x'); // the ground bolt in the kick panel
    ringAt(hl, [GND[0] - 0.003, GND[1], GND[2]], [1, 0, 0], 0.004, 0.0025, 0.003, M.steel); // the eyelet
    box(hl, 0.004, 0.08, 0.12, M.kPanel, GND[0] + 0.006, GND[1], GND[2], false); // a patch of the kick panel round it (context)
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `i:${p.key}`;
    });
  }

  // ============================================================ the traces: current, then air
  const flows = flowSet(root, M, aoSkip);
  const live = []; // {f, on(s) → 0..1}
  const trace = (pts, opts, on) => live.push({f: flows.add('elec', pts, opts), on});
  trace(FEED, {n: 16, r: 0.0045, speed: 0.3}, (s) => (s.live ? 1 : 0)); // the relay's output is live whenever the relay is pulled in
  trace(MOT_RES, {n: 8, r: 0.0045, speed: 0.3}, (s) => (s.running ? 1 : 0));
  trace(RES_SW, {n: 30, r: 0.0045, speed: 0.3}, (s) => (s.running ? 1 : 0));
  trace(SW_GND, {n: 32, r: 0.0045, speed: 0.3}, (s) => (s.running ? 1 : 0));
  // the air: from the cowl grille (fresh) or the recirc grille into the inlet box, down the scroll, along the joining
  // case into the unit, through or over the core, then out of whichever outlets the doors open; blue cold, orange heated
  const air = [];
  const aflow = (kind, pts, opts, on) => air.push({f: flows.add(kind, pts, opts), on});
  const INLET_FRESH = [[0.67, 1.14, 1.01], [0.65, 1.115, 0.975], [0.62, 1.1, 0.95], [0.62, 1.08, 0.9], [0.62, 1.04, 0.86]];
  const INLET_RECIRC = [[0.62, 1.1, 0.72], [0.62, 1.08, 0.77], [0.62, 1.06, 0.82], [0.62, 1.04, 0.86]];
  const MAIN = [[0.62, 1.04, 0.86], [0.62, 0.99, 0.8], [0.6, 0.95, 0.74], [0.55, 0.95, 0.78], [0.5, 0.95, 0.78], [0.44, 0.95, 0.78], [0.39, 0.96, 0.78]];
  const THRU = [[0.39, 0.96, 0.78], [0.35, 0.97, 0.79], [0.31, 0.98, 0.79], [0.26, 1.0, 0.78]]; // through the core
  const OVER = [[0.39, 0.96, 0.78], [0.39, 1.08, 0.79], [0.31, 1.09, 0.79], [0.26, 1.0, 0.78]]; // over it, through the by-pass
  const toFace = (sx) => [[0.26, 1.0, 0.78], [0.2, 1.1, 0.72], [0.2, 1.14, 0.66], [0.15, 1.15, 0.6], [sx * 0.08, 1.155, 0.59], [sx * 0.08, 1.155, 0.53], [sx * 0.1, 1.15, 0.44]];
  const toSide = (sx) => {
    const s = sx > 0 ? SD.R : SD.L;
    const zc = (s.z0 + s.z1) / 2;
    return [[0.26, 1.0, 0.78], [0.2, 1.1, 0.72], [0.2, 1.14, 0.66], [sx > 0 ? 0.3 : -0.14, 1.15, 0.6], [sx > 0 ? 0.34 : -0.18, 1.165, zc], [sx * 0.6, 1.165, zc], [sx * 0.77, 1.165, zc], [sx * 0.78, 1.12, 0.53], [sx * 0.8, 1.12, 0.44]];
  };
  const toDef = (sx) => [[0.26, 1.0, 0.78], [0.26, 1.1, 0.85], [0.26, 1.15, 0.86], [sx * 0.3, 1.15, 0.87], [sx * 0.3, 1.18, 0.9], [sx * 0.3, 1.26, 0.9], [sx * 0.3, 1.36, 0.8]];
  const toFoot = (sx) => (sx < 0 ? [[0.26, 1.0, 0.78], [0.15, 0.9, 0.78], [0.08, 0.88, 0.78], [-0.1, 0.88, 0.78], [-0.2, 0.86, 0.78], [-0.3, 0.8, 0.76], [-0.36, 0.7, 0.72]] : [[0.26, 1.0, 0.78], [0.4, 0.9, 0.78], [0.48, 0.88, 0.78], [0.49, 0.8, 0.78], [0.49, 0.72, 0.78], [0.52, 0.66, 0.72]]);
  const fanK = (s) => (s.running ? HEATER_SPEC.air[s.fan] || 0 : 0);
  const SPD = 0.5;
  aflow('air', INLET_FRESH, {n: 10, r: 0.0045, speed: SPD}, (s) => fanK(s) * (s.inlet === 'FRESH' ? 1 : 0));
  aflow('air', INLET_RECIRC, {n: 8, r: 0.0045, speed: SPD}, (s) => fanK(s) * (s.inlet === 'RECIRC' ? 1 : 0));
  aflow('air', MAIN, {n: 14, r: 0.0045, speed: SPD}, fanK);
  aflow('air', THRU, {n: 6, r: 0.0045, speed: SPD}, (s) => fanK(s) * s.temp);
  aflow('air', OVER, {n: 8, r: 0.0045, speed: SPD}, (s) => fanK(s) * (1 - s.temp));
  for (const sx of [-1, 1]) {
    for (const [kind, g] of [['air', (s) => 1 - s.temp * s.warm], ['hot', (s) => s.temp * s.warm]]) {
      aflow(kind, toFace(sx), {n: 14, r: 0.0045, speed: SPD}, (s) => fanK(s) * g(s) * s.doors[0]);
      aflow(kind, toSide(sx), {n: 20, r: 0.0045, speed: SPD}, (s) => fanK(s) * g(s)); // the side registers are open in every mode
      aflow(kind, toDef(sx), {n: 14, r: 0.0045, speed: SPD}, (s) => fanK(s) * g(s) * s.doors[1]);
      aflow(kind, toFoot(sx), {n: 14, r: 0.0045, speed: SPD}, (s) => fanK(s) * g(s) * s.doors[2]);
    }
  }

  // ============================================================ update
  const tmp = new V3();
  const S = {fan: 'OFF', temp: 'HOT', mode: 'FOOTDEF', inlet: 'FRESH', running: false, rpm: 0, live: false, lit: false};
  const ease = {temp: 1, inlet: 0, mode: 3, doors: [0, 1, 1], knob: 0, spin: 0};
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
    const lv = ign === 'ON' || ign === 'START'; // the heater relay's coil is on IG1: the motor's feed is live at ON and START
    const fan = FAN_MODES.includes(d.fan) ? d.fan : 'OFF';
    const temp = TEMP_MODES.includes(d.temp) ? d.temp : 'HOT';
    const mode = HMODES.includes(d.hmode) ? d.hmode : 'FOOTDEF';
    const inlet = INLETS.includes(d.inlet) ? d.inlet : 'FRESH';
    const running = lv && fan !== 'OFF';
    const rpm = running ? HEATER_SPEC.rpm[fan] : 0;
    // the wheel spins at the step's speed; switched off it coasts down
    ease.spin += (rpm - ease.spin) * (1 - Math.exp(-dt / (running ? 0.5 : 1.2)));
    wheelG.rotation.y -= (ease.spin / 60) * TAU * dt;
    // the controls and the doors follow their levers with a cable's slack
    const kk = 1 - Math.exp(-dt / 0.25);
    ease.temp += (TEMP_VAL[temp] - ease.temp) * kk;
    ease.inlet += ((inlet === 'RECIRC' ? 1 : 0) - ease.inlet) * kk;
    ease.mode += (HMODES.indexOf(mode) - ease.mode) * kk;
    const want = HEATER_SPEC.doors[mode];
    for (let i = 0; i < 3; i++) ease.doors[i] += (want[i] - ease.doors[i]) * kk;
    ease.knob += (FAN_MODES.indexOf(fan) - ease.knob) * (1 - Math.exp(-dt / 0.12));
    const slide = (k, v) => (sliders[k].position.x = SLOTS[k][0] + (SLOTS[k][1] - SLOTS[k][0]) * v);
    slide('temp', ease.temp); // SOĞUK left, SICAK right
    slide('mode', ease.mode / (HMODES.length - 1)); // YÜZ left, BUĞU right
    slide('inlet', 1 - ease.inlet); // İÇ left, TAZE right
    pointerG.rotation.z = (180 - ease.knob * 40) * D2R; // OFF at the left, HI at the right
    inletDoorG.rotation.x = 0.6 - 1.2 * ease.inlet; // FRESH: the flap leans forward over the recirc opening; RECIRC: back over the fresh one
    mixDoorG.rotation.z = (Math.PI / 2) * ease.temp; // COLD: hanging over the core's face; HOT: level over the by-pass
    mixLeverG.rotation.z = (Math.PI / 2) * ease.temp;
    modeDoorG.face.rotation.x = -1.2 * ease.doors[0];
    modeDoorG.def.rotation.x = 1.2 * ease.doors[1];
    modeDoorG.foot.rotation.x = 1.2 * ease.doors[2];
    modeLeverG.rotation.x = (ease.mode / (HMODES.length - 1) - 0.5) * 1.2;
    // the illumination with the tail lamps
    const LS = st.lights || {};
    const lit = !!LS.tail;
    byKey.ctrlBulb.bulb.material = lit ? M.hvBulbOn : M.hvBulbOff;
    // the air is only as warm as the coolant through the core: cold under 30 °C, fully hot from 80 °C
    const coolant = st.coolant ?? 86;
    const warm = Math.min(1, Math.max(0, (coolant - 30) / 50));
    Object.assign(S, {fan, temp, mode, inlet, running, rpm: Math.round(ease.spin / 10) * 10, live: lv, lit, coolant: Math.round(coolant), warm});
    // the traces, gated by what carries current and air, faded with the set-apart
    const s = {live: lv, running, fan, inlet, temp: ease.temp, warm, doors: ease.doors};
    const onE = (st.eflow ?? st.flow ?? 0) * (1 - k);
    for (const x of live) x.f.update(t, onE * x.on(s), st.k ?? 1);
    const onA = (st.flow ?? 0) * (1 - k);
    const ak = running ? 0.6 + 0.6 * HEATER_SPEC.air[fan] : 1;
    for (const x of air) x.f.update(t, onA * x.on(s), (st.k ?? 1) * ak);
  };
  const state = () => ({...S});
  return {root, parts, byKey, update, state};
}
