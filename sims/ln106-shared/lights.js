// The LN106's lighting and signal circuits, part by part (LHD: the driver on the left, x negative), laid out as the
// 1993 Pickup FSM (BE section) and the N100/N130 wiring diagrams draw them: the combination switch's LEFT stalk (turn
// signal up and down, the light switch at its tip OFF · TAIL · HEAD, the dimmer pushed away for high beam and pulled
// for flash-to-pass), its contacts in the column with their lead to junction block No.1 at the left kick panel, the
// hazard switch at the top centre of the dash, the turn signal flasher behind the dash, the TAIL · STOP · TURN fuses
// and the taillight control relay in the junction block, the cab ground at the left kick panel, the headlight control
// relay with the HEAD LH · HEAD RH · HAZ-HORN fuses in relay block No.2 at the right front by the battery, the engine
// room main wire's lamp branch across the front panel, the H4 headlamps, the clearance lamps beside them, the turn
// lamps in the bumper, the fender repeaters, the frame wire to the rear combination lamps and the licence lamps, the
// front and rear grounds. Toyota switches the lamps on the GROUND side: the light switch grounds the relay coils, the
// dimmer grounds the LO or HI filaments, so the headlamps have no ground wire of their own and the current returns
// through the harness to the switch. Frame: the truck's (+x right, +y up, +z forward). update(st) reads st.driver
// (ign, light, beam, flash, flashT, turn, hazard, braking), st.gear and st.brake: the lenses glow when fed, the
// flasher beats, the stop lamps follow the pedal, the back-up lamps reverse gear with the key on; the electric traces
// (yellow) run each circuit's path while it carries current. state() gives the console, the meter and the diagram
// what is lit. WIRING_PARTS lists every electrical part of the truck for the TESİSAT view. Part numbers and sources in
// lights-info.js. Not found for the LN106: the flasher's bracket, the frame wire's route and the rear ground bolt, the
// repeaters' part number, the right front lamps' ground; the model's own solutions are marked on the cards.
import * as THREE from 'three';
import {ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';
import {ENGINE_PARTS} from './engine.js';
import {DASH_PARTS} from './dash.js';
import {WIPER_PARTS} from './wiper.js';
import {PEDAL_PARTS} from './pedals.js';
import {FLUID_PARTS} from './fluids.js';
import {GEARBOX_PARTS} from './gearbox.js';
import {TRANSFER_PARTS} from './transfer.js';
import {STEERING_PARTS} from './steering.js';

const V3 = THREE.Vector3;
const X = new V3(1, 0, 0);
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);
const D2R = Math.PI / 180;

export const LIGHT_MODES = ['OFF', 'TAIL', 'HEAD'];
export const LIGHT_TXT = {OFF: ['KAPALI', 'OFF'], TAIL: ['PARK', 'TAIL'], HEAD: ['FAR', 'HEAD']};
export const BEAM_TXT = {LO: ['KISA', 'LOW'], HI: ['UZUN', 'HIGH']};
export const TURN_TXT = {L: ['◀ SOL', '◀ LEFT'], OFF: ['KAPALI', 'OFF'], R: ['SAĞ ▶', 'RIGHT ▶'], HAZARD: ['DÖRTLÜ', 'HAZARD'], FLASH: ['SELEKTÖR', 'FLASH']};
/** the circuit's figures: the flasher's rate (the FSM bench test asks 60–120 c/min; the model beats at 85), the bulbs
 * (W), the fuses (A) by block and what feeds them, the relays and where they sit (1993 Pickup FSM BE-6/7; the EPC rows
 * are LN10#) */
export const LIGHT_SPEC = {
  flashRate: 85,
  bulbs: {head: '60/55 W H4 (90981-13015)', clearance: '5 W (99132-12050)', frontTurn: '21 W (99132-11210)', side: '5 W ?', tail: '21/5 W (99132-21210)', rearTurn: '21 W', backup: '21 W', licence: '5 W ×2'},
  fusesJB: [
    ['TAIL', 15, 'kuyruk rölesi', 'tail relay'],
    ['STOP', 15, 'B+', 'B+'],
    ['TURN', 10, 'IG1', 'IG1'],
  ],
  fusesRB: [
    ['HEAD LH', 10, 'far rölesi', 'head relay'],
    ['HEAD RH', 10, 'far rölesi', 'head relay'],
    ['HAZ-HORN', 15, 'B+', 'B+'],
  ],
  relays: [
    ['headRelay', '90987-02006', 'R/B No.2'],
    ['tailRelay', '90987-01003', 'J/B No.1 B'],
    ['hornRelay', '90987-01003', 'J/B No.1 C'],
    ['flasher', '81980-12070', 'pano / dash'],
  ],
  flashHold: 0.7, // s a press of SELEKTÖR holds the high beams (the real lever springs back when let go)
};

// the parts, in the list's order: stalk to lamps; Turkish first, English after
export const LIGHT_PARTS = [
  ['lightStalk', 'Far ve sinyal kolu: kombine şalterin sol kolu (yukarı sağ sinyal, aşağı sol; ucu döner: KAPALI · PARK · FAR; ileri it uzun far, çek selektör)', "Light & turn stalk: the combination switch's left lever (up right turn, down left; the tip turns OFF · TAIL · HEAD; push for high beam, pull to flash)"],
  ['lightSwitch', 'Far anahtarı (84112-39615) ve kısa/uzun (dimmer) şalteri (84140-35090): kolun kökündeki kontak takımları; toprak tarafını anahtarlar (B soketi 4 · 5 · 6 · 10 · 11 · 12 · 13)', 'Light control switch (84112-39615) & headlamp dimmer switch (84140-35090): the contact sets at the lever root; they switch the ground side (connector B pins 4 · 5 · 6 · 10 · 11 · 12 · 13)'],
  ['turnSwitch', 'Sinyal şalteri: kombine şalter gövdesindeki kontaklar (B-3 flaşör · B-8 sağ · B-9 sol) ve kendiliğinden iptal kamı', 'Turn signal switch: the contacts in the combination switch body (B-3 flasher · B-8 right · B-9 left) & the self-cancel cam'],
  ['switchLead', 'Şalter kablosu: kombine şalterin A (9 uç) ve B (13 uç) soketlerinden pano (cowl) tesisatıyla bağlantı bloğu No.1\'e', "Switch lead: the combination switch's A (9-pin) & B (13-pin) connectors to junction block No.1 by the cowl wire"],
  ['hazardSwitch', 'Dörtlü flaşör şalteri (84332-89115, 10 uç) panonun üst ortasında, orta menfezlerin yanında; kapalıyken TURN sigortasını, açıkken HAZ-HORN sigortasını flaşöre verir', 'Hazard warning switch (84332-89115, 10-pin) at the top centre of the dash by the centre vents; feeds the flasher from TURN when off, from HAZ-HORN when on'],
  ['flasher', 'Sinyal flaşörü (81980-12070; uçları B · L · E; 60–120 devir/dk) ve soketi, panonun arkasında (yeri doğrulanmadı: burada bağlantı bloğunun yanında)', 'Turn signal flasher (81980-12070; terminals B · L · E; 60–120 c/min) & its connector behind the dash (place not verified: here beside the junction block)'],
  ['lightFuses', 'Bağlantı bloğu No.1 sigortaları (sol diz paneli): TAIL 15 A (3, kuyruk rölesinden), STOP 15 A (6, sürekli), TURN 10 A (9, kontakta)', 'Junction block No.1 fuses (left kick panel): TAIL 15 A (3, from the tail relay), STOP 15 A (6, always hot), TURN 10 A (9, hot in ON)'],
  ['tailRelay', 'Kuyruk lambası kontrol rölesi (90987-01003, 3 uç), bağlantı bloğu No.1 B yuvası; bobinini far anahtarı topraklar, kontağı GEN eriyen bağlantısını TAIL sigortasına verir', 'Taillight control relay (90987-01003, 3-pin), junction block No.1 slot B; the light switch grounds its coil, its contact feeds the TAIL fuse from the GEN fusible link'],
  ['cabGround', 'Kabin topraklaması IE (G200): sol diz paneli cıvatası; kombine şalter, gösterge, flaşör ve bağlantı bloğu buraya döner', 'Cab ground IE (G200): the left kick panel bolt; the combination switch, meter, flasher & junction block return here'],
  ['headRelay', 'Far kontrol rölesi (90987-02006, 4 uç), röle bloğu No.2 (motor bölmesi sağ ön, akünün yanı); MAIN eriyen bağlantısından beslenir, bobinini anahtar FAR ve selektörde topraklar; kısa/uzun rölesi yok', 'Headlight control relay (90987-02006, 4-pin), relay block No.2 (engine room right front by the battery); fed by the MAIN fusible link, its coil grounded by the switch at HEAD & FLASH; no dimmer relay'],
  ['headFuses', 'Röle bloğu No.2 sigortaları: HEAD LH 10 A (6), HEAD RH 10 A (5) rölenin çıkışında; HAZ-HORN 15 A (3) sürekli', 'Relay block No.2 fuses: HEAD LH 10 A (6), HEAD RH 10 A (5) downstream of the relay; HAZ-HORN 15 A (3) always hot'],
  ['frontHarness', 'Motor bölmesi ana tesisatının (82111-89169) lamba kolu: röle bloğu No.2\'den sağ çamurluk boyunca öne, radyatör desteği üstünden sola, sol çamurluk boyunca geçiş lastiğine; far, park, sinyal ve tekrarlayıcı soketleri', "Engine room main wire's (82111-89169) lamp branch: from relay block No.2 forward along the right apron, across the radiator support to the left, along the left apron to the cowl grommet; headlamp, clearance, turn & repeater connectors"],
  ['frontGround', 'Ön topraklamalar: EB sol çamurluk iç sacı (sol park ve sinyal, yıkayıcı); sağ taraf modelin çözümü (EWD sağ diz panelini gösterir)', 'Front grounds: EB on the left apron (left clearance & turn, washer); the right one is the model\'s solution (the EWD shows the right kick panel)'],
  ['headlampL', 'Sol far (81150-89157): H4 halojen dikdörtgen ünite, reflektör, ampul (60/55 W) ve soketi; ihracat DLX/STD için 45/40 W kapalı ünite (90981-04008) kataloglanmış', 'Left headlamp (81150-89157): H4 halogen rectangular unit, reflector, bulb (60/55 W) & socket; a 45/40 W sealed unit (90981-04008) is catalogued for the export DLX/STD'],
  ['headlampR', 'Sağ far (81110-89157): H4 halojen dikdörtgen ünite, reflektör, ampul (60/55 W) ve soketi', 'Right headlamp (81110-89157): H4 halogen rectangular unit, reflector, bulb (60/55 W) & socket'],
  ['clearanceL', 'Sol ön park lambası (81620-89173, kehribar, 5 W), ön panelde farın dışında', 'Left front clearance lamp (81620-89173, amber, 5 W), in the front panel outboard of the headlamp'],
  ['clearanceR', 'Sağ ön park lambası (81610-89173, kehribar, 5 W), farın dışında', 'Right front clearance lamp (81610-89173, amber, 5 W), outboard of the headlamp'],
  ['frontTurnL', 'Sol ön sinyal lambası (81520-89133, kehribar, 21 W), ön tamponda', 'Left front turn signal lamp (81520-89133, amber, 21 W), in the front bumper'],
  ['frontTurnR', 'Sağ ön sinyal lambası (81510-89133, kehribar, 21 W), ön tamponda', 'Right front turn signal lamp (81510-89133, amber, 21 W), in the front bumper'],
  ['sideTurnL', 'Sol çamurluk sinyal tekrarlayıcısı (5 W) ve kablosu; parça numarası doğrulanmadı', 'Left fender turn repeater (5 W) & its lead; part number not verified'],
  ['sideTurnR', 'Sağ çamurluk sinyal tekrarlayıcısı (5 W) ve kablosu; parça numarası doğrulanmadı', 'Right fender turn repeater (5 W) & its lead; part number not verified'],
  ['rearHarness', 'Şasi tesisatı (82164-89171): bağlantı bloğundan sol diz paneli ve eşik altından döşemeyi geçip sol şasi kirişi boyunca arka traverse (rota doğrulanmadı); arka lamba kabloları', 'Frame wire (82164-89171): junction block down the left kick panel and sill, through the floor and along the left frame rail to the rear crossmember (route not verified); rear lamp wires'],
  ['rearLampL', 'Sol arka kombine lamba (81560-89163): sinyal (kehribar, 21 W), stop/park (kırmızı, 21/5 W), geri vites (beyaz, 21 W) bölmeleri, ampulleri ve soketi (1 sinyal · 2 park · 3 toprak · 4 stop)', 'Left rear combination lamp (81560-89163): turn (amber, 21 W), stop/tail (red, 21/5 W), back-up (clear, 21 W) sections, bulbs & socket (1 turn · 2 tail · 3 ground · 4 stop)'],
  ['rearLampR', 'Sağ arka kombine lamba (81550-89163): sinyal, stop/park, geri vites bölmeleri, ampulleri ve soketi', 'Right rear combination lamp (81550-89163): turn, stop/tail, back-up sections, bulbs & socket'],
  ['licenceLamp', 'Plaka lambaları (81270-89126 ×2, 5 W), lensleri, plaka ve kabloları', 'Licence plate lamps (81270-89126 ×2, 5 W), lenses, plate & their lead'],
  ['rearGround', 'Arka topraklama: sol şasi kirişi arka ucu cıvatası (arka lambalar, plaka lambaları); yeri doğrulanmadı', 'Rear ground: bolt at the left frame rail\'s rear end (rear lamps, licence lamps); place not verified'],
  ['hornContact', 'Korna kontak plakası (84312-12040): kombine şalter gövdesindeki yaylı pim, simidin arkasındaki kontak plakasına (45105) sürter; pede basınca korna rölesinin bobinini topraklar', "Horn contact plate (84312-12040): the sprung pin in the combination switch body riding on the contact plate (45105) at the wheel's back; pressing the pad grounds the horn relay coil"],
  ['hornRelay', 'Korna rölesi H8 (90987-01003), bağlantı bloğu No.1 C yuvası: 2 besleme HAZ-HORN 15 A (L-W), 1 bobin → korna şalteri (G-R), 3 kontak → kornalar (O)', 'Horn relay H8 (90987-01003), junction block No.1 slot C: 2 feed HAZ-HORN 15 A (L-W), 1 coil → horn switch (G-R), 3 contact → horns (O)'],
  ['hornWire', 'Korna kabloları: HAZ-HORN sigortasından L-W ile EB1 soketinden bağlantı bloğuna; röle çıkışı O: pano tesisatıyla sağ kornaya, IB3 soketinden motor bölmesi tesisatıyla sol kornaya', 'Horn wires: L-W from the HAZ-HORN fuse through connector EB1 to the junction block; the relay output O by the cowl wire to the right horn, through connector IB3 and the engine room main wire to the left horn'],
  ['hornLo', 'Kalın sesli korna H4 (86520-89108 → -89112, tek cıvatalı tırnak), radyatör desteğinde ızgaranın arkasında; fabrika donanımının tek kornası (köşesi doğrulanmadı)', 'Low-pitched horn H4 (86520-89108 → -89112, one-bolt tab) on the radiator support behind the grille; the factory fit\'s only horn (which corner not verified)'],
  ['hornHi', 'İnce sesli korna H5 (86510, sağ): Japon EPC\'de LN106 için yok, ihracat listesi özetinde var; çift kornalı donanım doğrulanmadı (?)', 'High-pitched horn H5 (86510, right): absent for the LN106 in the Japan EPC, listed in an export catalogue summary; the twin-horn fit is not verified (?)'],
  ['hornGround', 'Korna toprağı: tek kablolu kornanın gövdesi tırnak cıvatasıyla (90119-08125 → -08718) radyatör desteğine; ayrı toprak kablosu yok', 'Horn ground: the one-wire horn\'s body through its tab bolt (90119-08125 → -08718) to the radiator support; no ground wire of its own'],
];

// every electrical part of the truck, by full key, for the TESİSAT view: the engine's battery, cables, charging, starting
// and glow parts and its senders; the whole dash module; the wiper's electrics; the stop lamp switch; this module
const pick = (pre, list, keys) => list.filter(([k]) => keys.includes(k)).map(([k, tr, en]) => [pre + k, tr, en]);
export const WIRING_PARTS = [
  ...pick('e:', ENGINE_PARTS, ['battery', 'battCables', 'fuseBox', 'altWire', 'glowWire', 'sensorWires', 'tempSender', 'oilSwitch', 'fuelCutSolenoid', 'glowPlugs', 'altPulley', 'altFan', 'altFrontFrame', 'altRotor', 'altStator', 'altRearFrame', 'altRectifier', 'altBrushes', 'altBrushCover', 'altBracket', 'stPinion', 'stClutch', 'stIdleGear', 'stDriveHousing', 'stArmature', 'stYoke', 'stBrushes', 'stEndCover', 'stMagnetSwitch']),
  ...pick('d:', DASH_PARTS, DASH_PARTS.map(([k]) => k)),
  ...pick('s:', STEERING_PARTS, ['pad']),
  ...pick('k:', PEDAL_PARTS, ['stopSwitch', 'brakeReservoir']),
  ...pick('y:', FLUID_PARTS, ['fuelSender', 'filterDrain']),
  ...pick('g:', GEARBOX_PARTS, ['backupSwitch']),
  ...pick('t:', TRANSFER_PARTS, ['fwSwitch']),
  ...pick('v:', WIPER_PARTS, ['stalk', 'combSwitch', 'switchLead', 'wiperFuse', 'motorWire', 'motor', 'ground', 'washerTank', 'washerWire']),
  ...LIGHT_PARTS.map(([k, tr, en]) => ['a:' + k, tr, en]),
];
export const WIRING_KEYS = new Set(WIRING_PARTS.map(([k]) => k));

/**
 * Build the lighting module. M: the shared materials, add(parent, geo, mat, cast): the stage's mesh helper, aoSkip: the
 * list of meshes the AO pass skips, L: the truck's lengths. Returns {root, parts, byKey, update, state}.
 */
export function buildLights({M, add, aoSkip, L}) {
  const names = Object.fromEntries(LIGHT_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.enWire ||= new THREE.MeshStandardMaterial({color: '#3a3b3f', roughness: 0.85, metalness: 0});
  M.enBatt ||= new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.55, metalness: 0.05});
  M.ltChrome ||= new THREE.MeshStandardMaterial({color: '#d9dde2', roughness: 0.18, metalness: 0.9});
  M.ltRelay ||= new THREE.MeshStandardMaterial({color: '#2b2d33', roughness: 0.5, metalness: 0.1});
  M.ltFuse10 ||= new THREE.MeshStandardMaterial({color: '#d6342b', roughness: 0.5, metalness: 0}); // 10 A red
  M.ltFuse15 ||= new THREE.MeshStandardMaterial({color: '#2b6fd6', roughness: 0.5, metalness: 0}); // 15 A blue
  M.ltFuse7 ||= new THREE.MeshStandardMaterial({color: '#8a5a2b', roughness: 0.5, metalness: 0}); // 7.5 A brown
  M.ltPlate ||= new THREE.MeshStandardMaterial({color: '#f2f3f4', roughness: 0.6, metalness: 0});
  // the lenses: each glows by its own emissive intensity, set per frame
  const lens = (color, emissive, opacity = 0.75) => {
    const m = new THREE.MeshStandardMaterial({color, emissive, emissiveIntensity: 0, roughness: 0.25, metalness: 0, transparent: true, opacity, depthWrite: false});
    m.toneMapped = false;
    return m;
  };
  const LENS = {
    head: lens('#dfe7ee', '#fff4d6'),
    turnL: lens('#f0a020', '#ffb020'),
    turnR: lens('#f0a020', '#ffb020'),
    clear: lens('#f0a020', '#ffb020'),
    stopTail: lens('#c9222a', '#ff2a2a'),
    backup: lens('#e8ecef', '#ffffff'),
    licence: lens('#e8ecef', '#fff6dc'),
  };
  const beamMat = new THREE.MeshBasicMaterial({color: '#fff2c8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide});
  beamMat.toneMapped = false;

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
  const cz = (parent, r, len, mat, x, y, z, seg = 16) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat);
    m.rotation.x = Math.PI / 2;
    return place(m, x, y, z);
  };
  const cy = (parent, r, len, mat, x, y, z, seg = 16) => place(add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat), x, y, z);
  const hexY = (parent, r, len, mat, x, y, z) => cy(parent, r, len, mat, x, y, z, 6);
  const rev = (a) => [...a].reverse();

  // ============================================================ the geometry that places everything
  // the column (steering.js / dash.js / wiper.js): the wheel's centre, the firewall end, a point along it
  const W = new V3(-0.45, 1.05, 0.4);
  const F = new V3(-0.45, 0.8, 0.95);
  const U = F.clone().sub(W).normalize();
  const along = (s) => W.clone().addScaledVector(U, s);
  const theta = Math.atan2(-U.y, U.z); // the column's pitch about x
  const J = new V3(-0.56, 1.19, 0.72); // junction block No.1 behind the cluster (dash.js draws its body)
  const G = new V3(-0.58, 1.12, 0.95); // the cowl grommet (dash.js)
  const RB = new V3(0.6, 0.975, 1.615); // relay block No.2 on the right apron behind the battery (engine.js's fuseBox)
  const STOP0 = [-0.37, 1.148, 0.932]; // the stop lamp switch's wire tab on the pedal bracket (pedals.js / dash.js)
  const KG = [-0.74, 0.82, 0.82]; // the cab ground bolt IE (G200) at the left kick panel
  // the lamps: the headlamps in the front panel (the ghost's bonnet face at z 2.12), the clearance lamps outboard of
  // them, the turn lamps in the front bumper (y 0.52, z 2.2), the repeaters on the fender sides, the rear lamps in
  // the bed's rear corners (z −2.5), the licence lamps on the tailgate
  const HX = 0.56; // the headlamps' centres, either side
  const HY = 0.83;
  const ZF = 2.075; // the headlamp housings' centre (the lens face at 2.113)
  const CX = 0.75; // the clearance lamps' centres
  const TX = 0.6; // the bumper turn lamps' centres
  const TY = 0.52;
  const ZT = 2.215; // the turn lamp housings' centre (the lens face at 2.243, the bumper's face at 2.24)
  const SR = {x: 0.835, y: 0.95, z: 1.55}; // the side repeaters
  const RX = 0.785; // the rear lamps' centres
  const RY = 1.06;
  const ZB = -2.49; // the rear lamp housings' centre (the lens face at −2.521)
  const LIC = [0, 1.27, -2.5];
  const HL_C = [-HX, HY + 0.02, ZF - 0.04]; // the lamps' connectors, behind each unit
  const HR_C = [HX, HY + 0.02, ZF - 0.04];
  const CL_C = [-CX, HY + 0.01, ZF - 0.03];
  const CR_C = [CX, HY + 0.01, ZF - 0.03];
  const TL_C = [-TX, TY + 0.01, ZT - 0.03];
  const TR_C = [TX, TY + 0.01, ZT - 0.03];
  const SL_C = [-SR.x + 0.015, SR.y, SR.z];
  const SR_C = [SR.x - 0.015, SR.y, SR.z];
  const RL_C = [-RX + 0.02, RY - 0.02, ZB + 0.04];
  const RR_C = [RX - 0.02, RY - 0.02, ZB + 0.04];
  const LIC_C = [0, LIC[1] + 0.02, LIC[2] + 0.02];
  const FG_L = [-0.7, 0.99, 1.95]; // the front ground bolts on the aprons (EB on the left; the right is the model's)
  const FG_R = [0.7, 0.99, 1.95];
  const RG = [-0.44, 0.67, -2.32]; // the rear ground bolt on the left rail's rear end (not verified)
  // the harness runs: the engine room main wire's lamp branch from relay block No.2 forward along the right apron,
  // across the front panel's top to the left, back along the left apron to the cowl grommet; the junction to the
  // grommet inside the cowl; the main wire's branch along the firewall to the relay block (dash.js draws it); the
  // frame wire down the left kick panel and sill and along the left rail; the lamp and ground leads
  const JG = [J.toArray(), [-0.57, 1.17, 0.8], [-0.58, 1.14, 0.9], G.toArray()];
  const FRONT_L = [G.toArray(), [-0.62, 1.1, 1.0], [-0.69, 1.05, 1.3], [-0.715, 1.0, 1.6], [-0.715, 0.965, 1.88], [-0.66, 0.9, 2.0], HL_C];
  const FRONT_X = [HL_C, [-0.45, 0.99, 2.03], [0, 1.01, 2.03], [0.45, 0.99, 2.03], HR_C];
  const RELAY_FEED = [[RB.x, RB.y, RB.z - 0.07], [0.7, 0.99, 1.6], [0.715, 0.965, 1.88], [0.66, 0.9, 2.0], HR_C];
  const COWL_X = [[RB.x, RB.y + 0.03, RB.z], [0.6, 1.02, 1.3], [0.5, 1.08, 1.0], [0.2, 1.115, 0.97], [-0.3, 1.13, 0.98], G.toArray()];
  const FL_FEED = [[0.56, 1.0, 1.72], [0.58, 1.02, 1.66], [RB.x, RB.y + 0.03, RB.z]]; // the fusible links at the battery to the block
  const CLR_LW = [HL_C, [-0.7, 0.87, 2.03], CL_C];
  const CLR_RW = [HR_C, [0.7, 0.87, 2.03], CR_C];
  const TURN_LW = [HL_C, [-0.66, 0.84, 2.06], [-0.63, 0.62, 2.14], TL_C];
  const TURN_RW = [HR_C, [0.66, 0.84, 2.06], [0.63, 0.62, 2.14], TR_C];
  const SIDE_LW = [[-0.715, 0.965, 1.88], [-0.78, 0.955, 1.7], SL_C];
  const SIDE_RW = [[0.715, 0.965, 1.88], [0.78, 0.955, 1.7], SR_C];
  const KG_W = [J.toArray(), [-0.62, 1.1, 0.74], [-0.7, 0.95, 0.78], KG];
  const REAR = [J.toArray(), [-0.6, 1.11, 0.74], [-0.7, 0.95, 0.78], [-0.75, 0.72, 0.78], [-0.77, 0.6, 0.6], [-0.77, 0.585, 0.0], [-0.77, 0.585, -0.75], [-0.6, 0.6, -0.85], [-0.435, 0.675, -0.92], [-0.435, 0.675, -1.3], [-0.435, 0.675, -1.8], [-0.435, 0.675, -2.3], [-0.5, 0.74, -2.4], [-0.66, 0.88, -2.44], RL_C];
  const REAR_X = [[-0.435, 0.675, -2.3], [-0.3, 0.68, -2.4], [0.3, 0.68, -2.4], [0.435, 0.675, -2.3], [0.5, 0.74, -2.4], [0.66, 0.88, -2.44], RR_C];
  const LIC_W = [[-0.3, 0.68, -2.4], [-0.2, 1.0, -2.46], LIC_C];
  const GND_CL = [CL_C, [-0.73, 0.93, 2.0], FG_L];
  const GND_TL = [TL_C, [-0.64, 0.6, 2.1], [-0.7, 0.9, 2.0], FG_L];
  const GND_CR = [CR_C, [0.73, 0.93, 2.0], FG_R];
  const GND_TR = [TR_C, [0.64, 0.6, 2.1], [0.7, 0.9, 2.0], FG_R];
  const GND_RL = [RL_C, [-0.6, 0.8, -2.4], RG];
  const GND_RR = [RR_C, [0.6, 0.8, -2.42], [0, 0.69, -2.38], RG];
  const GND_LIC = [LIC_C, [-0.15, 1.0, -2.45], [-0.4, 0.72, -2.38], RG];
  // the stop lamp switch's lead (dash.js draws the switch wires to the junction; the trace runs it as the STOP circuit)
  const STOP_W = [J.toArray(), [-0.5, 1.17, 0.78], [-0.42, 1.16, 0.88], STOP0];

  // ============================================================ the stalk, the switches and their lead
  const SB = along(0.09).add(new V3(-0.03, 0.032, 0)); // the stalk's root, left of the column's upper cover
  const SD = new V3(-0.93, 0.12, -0.35).normalize(); // out to the left, a little up and back toward the driver
  const AX = new V3().crossVectors(U, SD).normalize(); // the dimmer's tilt axis
  const stalkG = new THREE.Group();
  stalkG.position.copy(SB);
  let knobG;
  {
    const st = part('lightStalk', root, [-0.16, 0.1, 0], SB.toArray());
    st.add(stalkG);
    const tip = SD.clone().multiplyScalar(0.11);
    bar(stalkG, [0, 0, 0], tip.toArray(), 0.0065, M.gbPlastic, 12); // the lever
    bar(stalkG, [0, 0, 0], SD.clone().multiplyScalar(0.025).toArray(), 0.009, M.gbPlastic, 12); // its root boss
    // the light switch's knob at the tip: a knurled ring that turns about the lever (OFF · TAIL · HEAD), with its mark
    knobG = new THREE.Group();
    knobG.position.copy(SD.clone().multiplyScalar(0.085));
    knobG.quaternion.setFromUnitVectors(Y, SD);
    stalkG.add(knobG);
    cy(knobG, 0.0105, 0.03, M.gbPlastic, 0, 0, 0, 20);
    box(knobG, 0.003, 0.028, 0.004, M.ltPlate, 0, 0, 0.0105); // the position mark
    place(add(stalkG, new THREE.SphereGeometry(0.0095, 16, 12), M.gbPlastic), ...tip.toArray()); // the end cap
  }
  {
    // the light control and dimmer contacts: a block on the column's left under the cover, the switch's connectors
    const ls = part('lightSwitch', root, [-0.12, 0.16, 0], along(0.1).add(new V3(-0.03, 0.02, 0)).toArray());
    const b = box(ls, 0.03, 0.022, 0.034, M.gbPlastic, ...along(0.1).add(new V3(-0.032, 0.024, 0)).toArray());
    b.rotation.x = theta;
    const c = box(ls, 0.016, 0.012, 0.012, M.enBatt, ...along(0.13).add(new V3(-0.032, 0.018, 0)).toArray()); // connector B
    c.rotation.x = theta;
    for (let i = 0; i < 3; i++) place(add(ls, new THREE.CylinderGeometry(0.0012, 0.0012, 0.008, 6), M.brass), ...along(0.095 + i * 0.006).add(new V3(-0.032, 0.038, 0)).toArray()); // the terminals
  }
  {
    // the turn signal contacts and the self-cancel cam ring round the column shaft
    const ts = part('turnSwitch', root, [-0.08, 0.12, 0], along(0.075).toArray());
    ringAt(ts, along(0.072).toArray(), U.toArray(), 0.017, 0.012, 0.004, M.gbPlastic); // the cancel cam
    const b = box(ts, 0.026, 0.016, 0.022, M.gbPlastic, ...along(0.078).add(new V3(-0.028, 0.004, 0)).toArray());
    b.rotation.x = theta;
    place(add(ts, new THREE.SphereGeometry(0.004, 10, 8), M.steelDark), ...along(0.072).add(new V3(-0.022, 0.012, 0)).toArray()); // the detent ball
  }
  const SW_LEAD = [along(0.13).add(new V3(-0.036, 0.018, 0)).toArray(), along(0.2).add(new V3(-0.04, 0.03, 0)).toArray(), [-0.52, 1.06, 0.62], [-0.555, 1.16, 0.69], J.toArray()];
  {
    const sl = part('switchLead', root, [-0.1, 0.25, 0], [-0.52, 1.1, 0.62]);
    tube(sl, SW_LEAD, 0.0045);
    box(sl, 0.012, 0.012, 0.01, M.enBatt, ...SW_LEAD[0]); // connector A on the switch
  }
  // the hazard switch: a red-capped push button at the top centre of the dash by the centre vents, its lead behind
  const HZ = [-0.06, 1.17, 0.69];
  const HZ_W = [[HZ[0], HZ[1] - 0.012, HZ[2] + 0.02], [-0.25, 1.19, 0.74], [-0.45, 1.2, 0.75], J.toArray()];
  {
    const hz = part('hazardSwitch', root, [0.0, 0.2, -0.15], HZ);
    cz(hz, 0.009, 0.012, M.gbPlastic, HZ[0], HZ[1], HZ[2] + 0.014); // the bezel
    const cap = cz(hz, 0.0075, 0.008, M.red, HZ[0], HZ[1], HZ[2] + 0.004); // the cap, with the triangle
    aoSkip.push(cap);
    box(hz, 0.02, 0.016, 0.03, M.enBatt, HZ[0], HZ[1] - 0.002, HZ[2] - 0.018); // the switch body behind the panel
    tube(hz, HZ_W, 0.003);
  }
  // the flasher: a small can plugged into its connector beside the junction block (the real bracket was not found)
  const FLR = [-0.615, 1.165, 0.745];
  const FLR_W = [[FLR[0], FLR[1] - 0.012, FLR[2]], [-0.59, 1.17, 0.735], J.toArray()];
  {
    const fl = part('flasher', root, [-0.15, 0.15, 0.1], FLR);
    cy(fl, 0.013, 0.028, M.ltRelay, ...FLR, 20);
    box(fl, 0.022, 0.008, 0.016, M.enBatt, FLR[0], FLR[1] - 0.018, FLR[2]); // the connector
    for (const dx of [-0.006, 0, 0.006]) place(add(fl, new THREE.CylinderGeometry(0.0012, 0.0012, 0.006, 6), M.brass), FLR[0] + dx, FLR[1] - 0.016, FLR[2]); // B · L · E
    tube(fl, FLR_W, 0.0035);
  }
  // the lighting fuses in junction block No.1's row (the wiper's 20 A sits to their right, wiper.js)
  const FUSE_MAT = {10: M.ltFuse10, 15: M.ltFuse15, 7.5: M.ltFuse7};
  {
    const lf = part('lightFuses', root, [0, 0.22, 0.1], [J.x - 0.014, J.y + 0.017, J.z + 0.006]);
    LIGHT_SPEC.fusesJB.forEach(([name, a], i) => {
      const m = box(lf, 0.005, 0.012, 0.005, FUSE_MAT[a] || M.ltFuse10, J.x - 0.02 + i * 0.006, J.y + 0.017, J.z + 0.006);
      m.userData.fuse = name;
    });
  }
  // the taillight control relay: a 3-pin can plugged into the junction block's lower face (slot B)
  const TRL = [J.x - 0.008, J.y - 0.024, J.z];
  {
    const tr = part('tailRelay', root, [0, -0.2, 0.12], TRL);
    box(tr, 0.018, 0.02, 0.018, M.ltRelay, ...TRL);
    for (const dx of [-0.005, 0, 0.005]) place(add(tr, new THREE.CylinderGeometry(0.001, 0.001, 0.008, 6), M.brass), TRL[0] + dx, TRL[1] + 0.013, TRL[2]); // 1 · 2 · 3
  }
  // the cab ground: the bolt at the left kick panel and the W-B wires that return to it
  {
    const kg = part('cabGround', root, [-0.2, -0.1, 0.1], KG);
    hexY(kg, 0.006, 0.008, M.steelDark, ...KG);
    box(kg, 0.02, 0.003, 0.014, M.brass, KG[0], KG[1] - 0.004, KG[2]); // the eyelet
    tube(kg, KG_W, 0.0035);
  }
  // the headlight control relay: a cube plugged into relay block No.2's rear face
  const HR = [RB.x, RB.y, RB.z - 0.062];
  {
    const hr = part('headRelay', root, [0.2, 0.25, -0.1], HR);
    box(hr, 0.026, 0.028, 0.026, M.ltRelay, ...HR);
    box(hr, 0.028, 0.006, 0.028, M.enBatt, HR[0], HR[1] - 0.017, HR[2]); // the socket
    tube(hr, [[RB.x, RB.y - 0.02, RB.z - 0.045], [RB.x, RB.y - 0.012, RB.z - 0.07]], 0.004); // the short lead into the block
  }
  // the HEAD LH · HEAD RH · HAZ-HORN fuses standing in the relay block's lid
  {
    const hf = part('headFuses', root, [0.2, 0.3, 0], [RB.x, RB.y + 0.04, RB.z - 0.02]);
    LIGHT_SPEC.fusesRB.forEach(([name, a], i) => {
      const m = box(hf, 0.006, 0.012, 0.006, FUSE_MAT[a] || M.ltFuse10, RB.x - 0.014 + i * 0.014, RB.y + 0.041, RB.z - 0.025);
      m.userData.fuse = name;
    });
  }

  // ============================================================ the front: harness, grounds, headlamps, clearance, turn lamps, repeaters
  {
    const fh = part('frontHarness', root, [0, 0.3, 0.15], [-0.4, 1.0, 1.8]);
    tube(fh, FRONT_L, 0.0055);
    tube(fh, FRONT_X, 0.005);
    tube(fh, RELAY_FEED, 0.0045);
    tube(fh, CLR_LW, 0.0025);
    tube(fh, CLR_RW, 0.0025);
    tube(fh, TURN_LW, 0.003);
    tube(fh, TURN_RW, 0.003);
    tube(fh, SIDE_LW, 0.0025);
    tube(fh, SIDE_RW, 0.0025);
    for (const c of [HL_C, HR_C, CL_C, CR_C, TL_C, TR_C]) box(fh, 0.016, 0.012, 0.012, M.enBatt, ...c); // the connectors
    for (const z of [1.2, 1.6]) ringAt(fh, [-0.715, 1.0 + (z < 1.4 ? 0.04 : 0), z], [0, 0, 1], 0.007, 0.004, 0.002, M.kFrame); // the apron clips
    for (const z of [1.2, 1.6]) ringAt(fh, [0.715, 1.0 + (z < 1.4 ? 0.04 : 0), z], [0, 0, 1], 0.007, 0.004, 0.002, M.kFrame);
  }
  {
    const fg = part('frontGround', root, [0, 0.2, 0.2], [0, 1.0, 1.95]);
    for (const p of [FG_L, FG_R]) {
      hexY(fg, 0.006, 0.008, M.steelDark, ...p);
      box(fg, 0.02, 0.003, 0.014, M.brass, p[0], p[1] - 0.004, p[2]); // the eyelet
    }
    tube(fg, GND_CL, 0.0025);
    tube(fg, GND_TL, 0.0025);
    tube(fg, GND_CR, 0.0025);
    tube(fg, GND_TR, 0.0025);
  }
  const beams = [];
  const headlamp = (key, sx) => {
    const h = part(key, root, [sx * 0.15, 0.15, 0.35], [sx * HX, HY, ZF]);
    box(h, 0.2, 0.14, 0.07, M.gbPlastic, sx * HX, HY, ZF); // the housing
    box(h, 0.17, 0.11, 0.03, M.ltChrome, sx * HX, HY, ZF + 0.012); // the reflector's mouth
    const l = box(h, 0.19, 0.13, 0.006, LENS.head, sx * HX, HY, ZF + 0.038, false); // the lens
    aoSkip.push(l);
    cz(h, 0.006, 0.03, M.ltChrome, sx * HX, HY, ZF - 0.01); // the H4 bulb's base
    const bulb = cz(h, 0.0045, 0.024, LENS.head, sx * HX, HY, ZF + 0.015, 10);
    aoSkip.push(bulb);
    box(h, 0.018, 0.012, 0.012, M.enBatt, sx * HX, HY + 0.02, ZF - 0.04); // the socket
    // the beam: a faint cone out of the lens, shown while the lamp is lit
    const cone = add(h, new THREE.ConeGeometry(0.26, 1.3, 20, 1, true), beamMat, false);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(sx * HX, HY - 0.05, ZF + 0.04 + 0.65);
    aoSkip.push(cone);
    beams.push(cone);
  };
  headlamp('headlampL', -1);
  headlamp('headlampR', 1);
  const clearanceLamp = (key, sx) => {
    const c = part(key, root, [sx * 0.18, 0.1, 0.3], [sx * CX, HY, ZF]);
    box(c, 0.07, 0.1, 0.05, M.gbPlastic, sx * CX, HY, ZF + 0.01); // the housing in the front panel
    const l = box(c, 0.06, 0.09, 0.006, LENS.clear, sx * CX, HY, ZF + 0.038, false);
    aoSkip.push(l);
    cz(c, 0.004, 0.014, M.ltChrome, sx * CX, HY, ZF - 0.01); // the bulb's base
    box(c, 0.012, 0.01, 0.01, M.enBatt, sx * CX, HY + 0.01, ZF - 0.03);
  };
  clearanceLamp('clearanceL', -1);
  clearanceLamp('clearanceR', 1);
  const turnLamp = (key, sx, mat) => {
    const t = part(key, root, [sx * 0.12, -0.15, 0.3], [sx * TX, TY, ZT]);
    box(t, 0.16, 0.08, 0.05, M.gbPlastic, sx * TX, TY, ZT); // the housing let into the bumper
    const l = box(t, 0.15, 0.07, 0.006, mat, sx * TX, TY, ZT + 0.028, false);
    aoSkip.push(l);
    cz(t, 0.005, 0.016, M.ltChrome, sx * TX, TY, ZT - 0.03); // the bulb's base out the back
    box(t, 0.014, 0.01, 0.01, M.enBatt, sx * TX, TY + 0.01, ZT - 0.03);
  };
  turnLamp('frontTurnL', -1, LENS.turnL);
  turnLamp('frontTurnR', 1, LENS.turnR);
  const sideLamp = (key, sx, mat) => {
    const s = part(key, root, [sx * 0.3, 0.05, 0], [sx * SR.x, SR.y, SR.z]);
    const l = box(s, 0.008, 0.028, 0.05, mat, sx * (SR.x + 0.002), SR.y, SR.z, false);
    aoSkip.push(l);
    box(s, 0.012, 0.032, 0.056, M.gbPlastic, sx * (SR.x - 0.006), SR.y, SR.z); // the base in the fender
    tube(s, [[sx * (SR.x - 0.012), SR.y, SR.z], [sx * (SR.x - 0.03), SR.y, SR.z]], 0.002);
  };
  sideLamp('sideTurnL', -1, LENS.turnL);
  sideLamp('sideTurnR', 1, LENS.turnR);

  // ============================================================ the rear: harness, lamps, licence lamps, ground
  {
    const rh = part('rearHarness', root, [-0.3, 0.3, 0], [-0.6, 0.7, -1.0]);
    tube(rh, REAR, 0.006);
    tube(rh, REAR_X, 0.005);
    tube(rh, LIC_W, 0.003);
    for (const c of [RL_C, RR_C, LIC_C]) box(rh, 0.016, 0.012, 0.012, M.enBatt, ...c);
    for (const z of [-1.1, -1.5, -1.9]) ringAt(rh, [-0.435, 0.675, z], [0, 0, 1], 0.0075, 0.004, 0.002, M.kFrame); // the rail clips
    box(rh, 0.02, 0.012, 0.03, M.gbPlastic, -0.6, 0.6, -0.85); // the floor grommet
  }
  const rearLamp = (key, sx, turnMat) => {
    const r = part(key, root, [sx * 0.15, 0.15, -0.35], [sx * RX, RY, ZB]);
    box(r, 0.1, 0.34, 0.06, M.gbPlastic, sx * RX, RY, ZB); // the housing in the bed's corner
    const zl = ZB - 0.031;
    const l1 = box(r, 0.09, 0.095, 0.006, turnMat, sx * RX, RY + 0.115, zl, false); // turn, amber, top
    const l2 = box(r, 0.09, 0.115, 0.006, LENS.stopTail, sx * RX, RY, zl, false); // stop and tail, red
    const l3 = box(r, 0.09, 0.095, 0.006, LENS.backup, sx * RX, RY - 0.115, zl, false); // back-up, clear, bottom
    aoSkip.push(l1, l2, l3);
    for (const dy of [0.115, 0, -0.115]) cz(r, 0.005, 0.016, M.ltChrome, sx * RX, RY + dy, ZB + 0.036); // the bulb bases out the back
    box(r, 0.016, 0.012, 0.012, M.enBatt, sx * (RX - 0.02), RY - 0.02, ZB + 0.04);
  };
  rearLamp('rearLampL', -1, LENS.turnL);
  rearLamp('rearLampR', 1, LENS.turnR);
  {
    const lc = part('licenceLamp', root, [0, 0.2, -0.3], LIC);
    for (const dx of [-0.09, 0.09]) {
      box(lc, 0.06, 0.022, 0.03, M.gbPlastic, LIC[0] + dx, LIC[1], LIC[2]); // the two lamp bodies on the tailgate's top edge
      const l = box(lc, 0.05, 0.006, 0.024, LENS.licence, LIC[0] + dx, LIC[1] - 0.013, LIC[2] - 0.004, false); // the lens, down at the plate
      aoSkip.push(l);
      tube(lc, [[LIC[0] + dx, LIC[1] + 0.012, LIC[2] + 0.014], LIC_C], 0.0025);
    }
    box(lc, 0.24, 0.055, 0.003, M.ltPlate, 0, 1.19, LIC[2] - 0.022); // the plate
  }
  {
    const rg = part('rearGround', root, [-0.2, 0.15, -0.2], RG);
    hexY(rg, 0.006, 0.008, M.steelDark, ...RG);
    box(rg, 0.02, 0.003, 0.014, M.brass, RG[0], RG[1] - 0.004, RG[2]);
    tube(rg, GND_RL, 0.0028);
    tube(rg, GND_RR, 0.0028);
    tube(rg, GND_LIC, 0.0022);
  }

  // ============================================================ the horn: the contact plate under the wheel, the relay in the junction block, the wires, two horns on the radiator support
  const HCP = along(0.045); // the contact plate's ring on the column under the wheel hub
  const HC_W = [SW_LEAD[0], along(0.075).add(new V3(-0.034, 0.024, 0)).toArray(), along(0.066).add(new V3(-0.02, 0.012, 0)).toArray()];
  {
    const hc = part('hornContact', root, [-0.06, 0.14, -0.08], HCP.toArray());
    ringAt(hc, HCP.toArray(), U.toArray(), 0.021, 0.006, 0.004, M.brass); // the contact plate on the wheel's back (45105) the pin rides on
    ringAt(hc, along(0.049).toArray(), U.toArray(), 0.019, 0.004, 0.009, M.gbPlastic); // its insulator
    bar(hc, along(0.066).add(new V3(-0.02, 0.012, 0)).toArray(), along(0.047).add(new V3(-0.02, 0.012, 0)).toArray(), 0.0025, M.brass, 8); // the sprung pin in the switch body (84312)
    tube(hc, HC_W, 0.0025);
  }
  const HRL = [J.x + 0.014, J.y - 0.024, J.z]; // the horn relay beside the tail relay under the block (slot C)
  {
    const hr = part('hornRelay', root, [0.06, -0.2, 0.12], HRL);
    box(hr, 0.018, 0.02, 0.018, M.ltRelay, ...HRL);
    for (const dx of [-0.005, 0, 0.005]) place(add(hr, new THREE.CylinderGeometry(0.001, 0.001, 0.008, 6), M.brass), HRL[0] + dx, HRL[1] + 0.013, HRL[2]); // 1 · 2 · 3
  }
  const HN = {y: 0.74, z: 2.0}; // the horns on the radiator support's front face behind the grille
  const HNL = [-0.3, HN.y, HN.z];
  const HNR = [0.3, HN.y, HN.z];
  const HNL_C = [-0.3, HN.y + 0.02, HN.z - 0.03];
  const HNR_C = [0.3, HN.y + 0.02, HN.z - 0.03];
  const HORN_LW = [HL_C, [-0.45, 0.99, 2.03], [-0.36, 0.9, 2.0], HNL_C];
  const HORN_RW = [[RB.x, RB.y + 0.03, RB.z], [0.7, 0.99, 1.6], [0.715, 0.965, 1.88], [0.62, 0.9, 2.0], [0.45, 0.85, 2.02], [0.36, 0.8, 2.0], HNR_C]; // the cowl wire's branch (splice I19) down the right fender
  const HB_L = [-0.3, HN.y + 0.045, HN.z - 0.035]; // the bracket bolts into the support
  const HB_R = [0.3, HN.y + 0.045, HN.z - 0.035];
  {
    const hw = part('hornWire', root, [0, 0.35, 0.1], [-0.3, 0.95, 2.0]);
    tube(hw, HORN_LW, 0.003);
    tube(hw, HORN_RW.slice(2), 0.003);
    for (const c of [HNL_C, HNR_C]) box(hw, 0.012, 0.01, 0.01, M.enBatt, ...c); // the horn connectors
  }
  const hornWaves = [];
  const waveMat = new THREE.MeshBasicMaterial({color: '#ffd23f', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide});
  waveMat.toneMapped = false;
  const horn = (key, sx, p, bolt) => {
    const h = part(key, root, [sx * 0.2, 0.1, 0.35], p);
    cz(h, 0.045, 0.03, M.ltRelay, p[0], p[1], p[2], 24); // the disc horn's body
    cz(h, 0.03, 0.012, M.brass, p[0], p[1], p[2] + 0.021, 20); // the diaphragm cover
    ringAt(h, [p[0], p[1], p[2] + 0.028], [0, 0, 1], 0.03, 0.006, 0.004, M.ltChrome); // the mouth
    box(h, 0.006, 0.08, 0.03, M.kFrame, p[0], p[1] + 0.03, p[2] - 0.03); // the bracket up to the support
    hexY(h, 0.005, 0.008, M.steelDark, ...bolt);
    for (let i = 0; i < 3; i++) {
      const w = add(h, ringZ(0.035, 0.038, 0.002, 32), waveMat, false);
      w.position.set(p[0], p[1], p[2] + 0.04);
      w.visible = false;
      aoSkip.push(w);
      hornWaves.push({m: w, i});
    }
  };
  horn('hornLo', -1, HNL, HB_L);
  horn('hornHi', 1, HNR, HB_R);
  const GND_HL = [HNL_C, [-0.3, HN.y + 0.035, HN.z - 0.04], HB_L];
  const GND_HR = [HNR_C, [0.3, HN.y + 0.035, HN.z - 0.04], HB_R];
  {
    const hg = part('hornGround', root, [0, 0.25, 0.15], [0, HN.y + 0.05, HN.z - 0.04]);
    for (const b of [HB_L, HB_R]) box(hg, 0.016, 0.003, 0.012, M.brass, b[0], b[1] - 0.004, b[2]); // the eyelets under the bracket bolts
    tube(hg, GND_HL, 0.002);
    tube(hg, GND_HR, 0.002);
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `a:${p.key}`;
    });
  }

  // ============================================================ the traces: each circuit's path while it carries current
  const flows = flowSet(root, M, aoSkip);
  const live = []; // {f, on(s) → 0..1}
  const trace = (pts, opts, on) => live.push({f: flows.add('elec', pts, opts), on});
  const FEED = rev(SW_LEAD); // the junction block up to the switch
  const anyLight = (s) => s.tail || s.head !== 'OFF';
  const rearLoad = (s) => s.tail || s.stop || s.backup;
  // the switch grounds: the relay coils' and the filaments' return through the switch to the kick panel bolt
  trace(FEED, {n: 22, r: 0.0045, speed: 0.3}, (s) => (anyLight(s) ? 1 : 0));
  trace([...SW_LEAD, ...KG_W.slice(1)], {n: 40, r: 0.004, speed: 0.3}, (s) => (anyLight(s) ? 1 : 0));
  // tail: the GEN link → the tail relay → the TAIL fuse → the clearance, tail and licence lamps, the meter illumination
  trace([...JG, ...FRONT_L.slice(1), ...CLR_LW.slice(1)], {n: 70, r: 0.004, speed: 0.3}, (s) => (s.tail ? 1 : 0));
  trace([...FRONT_X, ...CLR_RW.slice(1)], {n: 40, r: 0.004, speed: 0.3}, (s) => (s.tail ? 1 : 0));
  trace(REAR, {n: 120, r: 0.0045, speed: 0.35}, (s) => (rearLoad(s) ? 1 : 0));
  trace(REAR_X, {n: 40, r: 0.0045, speed: 0.35}, (s) => (rearLoad(s) ? 1 : 0));
  trace(LIC_W, {n: 14, r: 0.0035, speed: 0.3}, (s) => (s.tail ? 1 : 0));
  trace(GND_CL, {n: 8, r: 0.0035, speed: 0.3}, (s) => (s.tail ? 1 : 0));
  trace(GND_CR, {n: 8, r: 0.0035, speed: 0.3}, (s) => (s.tail ? 1 : 0));
  // head: the MAIN link → the relay → the HEAD fuses → both lamps' common pins; the LO or HI filaments return through
  // the harness to the dimmer; the coil's control wire runs along the firewall to the switch
  trace(FL_FEED, {n: 8, r: 0.005, speed: 0.4}, (s) => (s.head !== 'OFF' || (s.hazard && s.blink) || s.horn ? 1 : 0));
  trace([[RB.x, RB.y, RB.z - 0.045], ...RELAY_FEED, ...rev(FRONT_X).slice(1)], {n: 70, r: 0.0045, speed: 0.35}, (s) => (s.head === 'LO' ? 1 : 0));
  trace([[RB.x, RB.y, RB.z - 0.045], ...RELAY_FEED, ...rev(FRONT_X).slice(1)], {n: 70, r: 0.0045, speed: 0.6}, (s) => (s.head === 'HI' ? 1 : 0));
  trace([...rev(FRONT_L), ...rev(JG).slice(1)], {n: 50, r: 0.0035, speed: 0.35}, (s) => (s.head !== 'OFF' ? 1 : 0));
  trace([...rev(COWL_X), ...rev(JG).slice(1)], {n: 40, r: 0.003, speed: 0.4}, (s) => (s.head !== 'OFF' ? 1 : 0));
  // turn and hazard: the TURN fuse (hot in ON) or the HAZ-HORN fuse through the hazard switch to the flasher, its beat
  // through the turn switch to one side's lamps, or straight to all four
  trace(rev(HZ_W), {n: 14, r: 0.0035, speed: 0.4}, (s) => (s.sig !== 'OFF' && s.blink ? 1 : 0));
  trace([...HZ_W, ...rev(FLR_W).slice(1)], {n: 18, r: 0.0035, speed: 0.4}, (s) => (s.sig !== 'OFF' && s.blink ? 1 : 0));
  trace([...FLR_W, ...FEED.slice(1)], {n: 26, r: 0.004, speed: 0.4}, (s) => (s.sig === 'L' || s.sig === 'R' ? (s.blink ? 1 : 0) : 0));
  trace(FLR_W, {n: 6, r: 0.004, speed: 0.4}, (s) => (s.hazard && s.blink ? 1 : 0));
  trace(SW_LEAD, {n: 22, r: 0.004, speed: 0.4}, (s) => ((s.indL || s.indR) && !s.hazard ? 1 : 0));
  trace([...JG, ...FRONT_L.slice(1), ...TURN_LW.slice(1)], {n: 70, r: 0.004, speed: 0.4}, (s) => (s.indL ? 1 : 0));
  trace(SIDE_LW, {n: 10, r: 0.0035, speed: 0.4}, (s) => (s.indL ? 1 : 0));
  trace([...JG, ...FRONT_L.slice(1), ...FRONT_X.slice(1), ...TURN_RW.slice(1)], {n: 100, r: 0.004, speed: 0.4}, (s) => (s.indR ? 1 : 0));
  trace(SIDE_RW, {n: 10, r: 0.0035, speed: 0.4}, (s) => (s.indR ? 1 : 0));
  trace(REAR, {n: 120, r: 0.0045, speed: 0.4}, (s) => (s.indL ? 1 : 0));
  trace([...REAR.slice(0, 12), ...REAR_X.slice(1)], {n: 140, r: 0.0045, speed: 0.4}, (s) => (s.indR ? 1 : 0));
  trace(GND_TL, {n: 10, r: 0.0035, speed: 0.3}, (s) => (s.indL ? 1 : 0));
  trace(GND_TR, {n: 10, r: 0.0035, speed: 0.3}, (s) => (s.indR ? 1 : 0));
  trace(GND_RL, {n: 10, r: 0.0035, speed: 0.3}, (s) => (s.indL || rearLoad(s) ? 1 : 0));
  trace(GND_RR, {n: 16, r: 0.0035, speed: 0.3}, (s) => (s.indR || rearLoad(s) ? 1 : 0));
  trace(GND_LIC, {n: 14, r: 0.003, speed: 0.3}, (s) => (s.tail ? 1 : 0));
  // horn: the HAZ-HORN fuse along the firewall to the relay in the junction block; the coil grounded through the switch
  // lead, the contact plate and the pad; the contact out through the harness to both horns, grounded on their brackets
  trace([...COWL_X, ...rev(JG).slice(1)], {n: 40, r: 0.0035, speed: 0.45}, (s) => (s.horn ? 1 : 0));
  trace([...FEED, ...HC_W.slice(1)], {n: 26, r: 0.0035, speed: 0.4}, (s) => (s.horn ? 1 : 0));
  trace([...JG, ...FRONT_L.slice(1), ...HORN_LW.slice(1)], {n: 70, r: 0.004, speed: 0.45}, (s) => (s.horn ? 1 : 0));
  trace([...JG, ...rev(COWL_X).slice(1), ...HORN_RW.slice(1)], {n: 70, r: 0.004, speed: 0.45}, (s) => (s.horn ? 1 : 0)); // the relay's O line: the cowl wire back along the firewall and down the right fender
  trace(GND_HL, {n: 4, r: 0.003, speed: 0.3}, (s) => (s.horn ? 1 : 0));
  trace(GND_HR, {n: 4, r: 0.003, speed: 0.3}, (s) => (s.horn ? 1 : 0));
  // stop: the STOP fuse → the pedal switch → the junction → the frame wire to the rear lamps' stop filaments
  trace(STOP_W, {n: 16, r: 0.0035, speed: 0.4}, (s) => (s.stop ? 1 : 0));
  trace(rev(STOP_W), {n: 16, r: 0.0035, speed: 0.4}, (s) => (s.stop ? 1 : 0));

  // ============================================================ the state and the frame update
  const S = {t0: -99, sig: 'OFF', blink: false, head: 'OFF', tail: false, turn: 'OFF', hazard: false, flash: false, stop: false, backup: false, indL: false, indR: false, live: false, horn: false};
  const ease = {turn: 0, dim: 0, knob: 0};
  let lastT = null;
  const tmp = new V3();
  const qa = new THREE.Quaternion();
  const qb = new THREE.Quaternion();
  const PERIOD = 60 / LIGHT_SPEC.flashRate;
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
    const lv = (d.ign || 'ON') !== 'LOCK'; // IG1: the turn signal and the back-up lamps need the key; the rest is battery-fed
    const light = LIGHT_MODES.includes(d.light) ? d.light : 'OFF';
    const flash = !!d.flash || (d.flashT != null && t - d.flashT >= 0 && t - d.flashT < LIGHT_SPEC.flashHold);
    const head = flash ? 'HI' : light === 'HEAD' ? (d.beam === 'HI' ? 'HI' : 'LO') : 'OFF';
    const tail = light !== 'OFF';
    const turn = lv && (d.turn === 'L' || d.turn === 'R') ? d.turn : 'OFF';
    const hazard = !!d.hazard;
    const sig = hazard ? 'H' : turn;
    if (sig !== S.sig) S.t0 = t; // the flasher starts a fresh cycle, lamps on first
    const blink = sig !== 'OFF' && ((t - S.t0) % PERIOD) < PERIOD * 0.5;
    const stop = !!d.braking || (st.brake ?? 0) > 0.5;
    const backup = lv && st.gear === 'R';
    const indL = blink && (hazard || turn === 'L');
    const indR = blink && (hazard || turn === 'R');
    const horn = !!d.horn; // the pad: battery-fed through the relay, no key needed
    Object.assign(S, {sig, blink, head, tail, turn, hazard, flash, stop, backup, indL, indR, live: lv, horn});
    // the horns' sound: three rings swelling out of each mouth while the pad is pressed
    for (const w of hornWaves) {
      w.m.visible = horn;
      if (!horn) continue;
      const ph = ((t * 5 + w.i / 3) % 1);
      const sc = 1 + ph * 1.6;
      w.m.scale.set(sc, sc, 1);
    }
    waveMat.opacity = horn ? 0.55 : 0;
    // the lenses
    LENS.head.emissiveIntensity = head === 'HI' ? 1.6 : head === 'LO' ? 1.0 : 0;
    LENS.turnL.emissiveIntensity = indL ? 1.5 : 0;
    LENS.turnR.emissiveIntensity = indR ? 1.5 : 0;
    LENS.clear.emissiveIntensity = tail ? 0.9 : 0;
    LENS.stopTail.emissiveIntensity = stop ? 1.4 : tail ? 0.45 : 0;
    LENS.backup.emissiveIntensity = backup ? 1.2 : 0;
    LENS.licence.emissiveIntensity = tail ? 0.8 : 0;
    beamMat.opacity = head === 'HI' ? 0.13 : head === 'LO' ? 0.08 : 0;
    for (const c of beams) c.visible = head !== 'OFF';
    // the stalk: the turn signal rocks it in the wheel's plane, the dimmer tilts it toward the dash (high) or the
    // driver (flash), the knob at the tip turns with the light switch
    const kk = 1 - Math.exp(-dt / 0.08);
    ease.turn += ((turn === 'R' ? 12 : turn === 'L' ? -12 : 0) - ease.turn) * kk;
    ease.dim += ((flash ? -9 : head === 'HI' ? 9 : 0) - ease.dim) * kk;
    ease.knob += (LIGHT_MODES.indexOf(light) * 35 - ease.knob) * kk;
    qa.setFromAxisAngle(U, ease.turn * D2R);
    qb.setFromAxisAngle(AX, ease.dim * D2R);
    stalkG.quaternion.copy(qa).multiply(qb);
    knobG.quaternion.setFromUnitVectors(Y, SD).multiply(qa.setFromAxisAngle(Y, ease.knob * D2R));
    // the traces, gated by what carries current, faded with the set-apart
    const on = (st.flow ?? 0) * (1 - k);
    for (const x of live) x.f.update(t, on * x.on(S), st.k ?? 1);
  };
  /** what the console, the meter and the film read: the switch, the beam, the signal and what is lit */
  const state = () => ({light: S.tail ? (S.head !== 'OFF' && !S.flash ? 'HEAD' : 'TAIL') : 'OFF', head: S.head, tail: S.tail, turn: S.turn, hazard: S.hazard, flash: S.flash, blink: S.blink, indL: S.indL, indR: S.indR, stop: S.stop, backup: S.backup, live: S.live, horn: S.horn, rate: LIGHT_SPEC.flashRate});
  return {root, parts, byKey, update, state};
}
