// The LN106's dash, ignition and starter circuit, part by part (LHD: the driver on the left, x negative): the ignition
// lock cylinder on the column's right flank with its key, the steering lock body on the column tube, the bezel and the
// ignition switch behind the cylinder; the fusible link at the battery's positive post feeding the fuse box, the engine
// room main wire along the firewall to the cowl grommet on the left, the cowl wire inside with its junction block and
// connectors; the starter relay in the engine room relay block and the control wire down to terminal 50 on the magnet
// switch; the glow timer behind the dash; the combination meter (case, printed circuit, acrylic glass, speedometer,
// tachometer, fuel and water temperature receiver gauges, warning lamps, bulbs, the speed-warning buzzer and its
// revolution detector); the fuel sender wire along the right rail; the back-up, 4WD, parking brake, stop lamp and
// vacuum warning switch wires; the cluster hood and the see-through instrument panel. Frame: the truck's (+x right,
// +y up, +z forward, ground y = 0); every part is a group tagged `d:<key>` with a base position and an explode vector.
// update(st) turns the key and lights the lamps from st.driver (ign, engineOn, crank, glow, runT, rpm, kmh), swings the
// needles, and slides the electric traces (yellow) along the wires that are live: the AM feed with the key on, the
// battery cable and the ST control wire while cranking, the glow relay's feed while the lamp is on, the senders' and
// switches' signals as they speak. Part numbers in dash-info.js are the EPC's for LN106R-PRMRS (RHD GR market; the
// LHD harnesses, speedo cable and cluster plate differ and were not read). Dial scales and the lamp order are not in
// the EPC: 0-160 km/h, 0-5,000 rpm and the lamp legend are inferred (see the cards).
import * as THREE from 'three';
import {cylY, cylZ, ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';
import {STARTER} from './engine.js';
import {JB_WIRE, RB_POS} from './fusebox.js';

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);
const D2R = Math.PI / 180;

// key, Turkish name, English name; from the key through the wiring to the gauges
export const DASH_PARTS = [
  ['keyCylinder', 'Kontak kilit silindiri ve anahtar seti (kolonun sağında, kapak içinde)', 'Ignition lock cylinder & key set (right of the column, in the cover)'],
  ['key', 'Kontak anahtarı: LOCK · ACC · ON · START konumları', 'Ignition key: LOCK · ACC · ON · START'],
  ['steeringLock', 'Direksiyon kilidi gövdesi ve kopan başlı cıvataları (kolon borusuna)', 'Steering lock body & shear bolts (to the column tube)'],
  ['keyBezel', 'Kontak anahtarı çerçevesi (bezel)', 'Starter switch bezel'],
  ['ignSwitch', 'Kontak (marş) şalteri: AM1/AM2 · ACC · IG1/IG2 · ST uçları ve kablosu', 'Ignition (starter) switch: AM1/AM2 · ACC · IG1/IG2 · ST terminals & lead'],
  ['fusibleLink', 'Eriyen bağlantı 60 A (akü artı kutbunda), bloğu ve sigorta kutusuna beslemesi', 'Fusible link 60 A (at the battery positive), block & feed to the fuse box'],
  ['cowlHarness', 'Motor bölmesi ana tesisatı: sigorta kutusundan torpido duvarı geçiş lastiğine (sol)', 'Engine room main wire: fuse box to the cowl grommet (left)'],
  ['ipHarness', 'Pano (cowl) tesisatı: geçiş lastiğinden sol diz panelindeki bağlantı bloğuna iniş, gösterge soketleri, şalter ve zamanlayıcı kolları', 'Cowl wire: the drop from the grommet to the junction block at the left kick panel, meter connectors, switch & timer leads'],
  ['starterRelay', 'Marş rölesi S41 (sağ çamurluk, röle bloğunun iç yanında, kızdırma rölesinin arkasında; yeri ?) ve tutucusu', 'Starter relay S41 (right apron inboard of the relay block, behind the glow relay; place ?) & holder'],
  ['stWire', 'Marş kumanda kablosu: röleden mıknatıs şalterinin 50 ucuna; 30 ucu (akü kablosu)', 'Starter control wire: relay to magnet switch terminal 50; terminal 30 (battery cable)'],
  ['glowTimer', 'Kızdırma zamanlayıcısı (sol diz paneli üstü, pano arkası; LHD yeri ?) ve braketi', 'Preheating timer (above the left kick panel behind the dash; LHD place ?) & bracket'],
  ['clusterCase', 'Gösterge grubu kasası ve baskılı devre plakası', 'Combination meter case & printed circuit plate'],
  ['clusterLens', 'Gösterge camı (akrilik) ve lensleri', 'Meter glass (acrylic) & lenses'],
  ['speedo', 'Kilometre saati (tel tahrikli) ve kilometre sayacı', 'Speedometer (cable-driven) & odometer'],
  ['tacho', 'Devir saati (takometreli donanım) ve kızıl bölgesi', 'Tachometer (tacho grade) & red zone'],
  ['fuelGauge', 'Yakıt göstergesi (bimetal alıcı)', 'Fuel receiver gauge (bimetal)'],
  ['tempGauge', 'Hararet göstergesi (bimetal alıcı)', 'Water temperature receiver gauge (bimetal)'],
  ['warnLamps', 'İkaz lambaları: yağ · şarj · kızdırma · fren/vakum · 4WD · yakıtta su · sinyal · uzun far', 'Warning lamps: oil · charge · glow · brake/vacuum · 4WD · water in fuel · turn · high beam'],
  ['bulbs', 'Gösterge ampulleri ve duyları (21 duy)', 'Meter bulbs & sockets (21 sockets)'],
  ['buzzer', 'Hız ikaz zili (100 km/sa üstü) ve devir dedektörü (kilometre telinde)', 'Speed-warning buzzer (over 100 km/h) & revolution detector (in the cable)'],
  ['fuelSenderWire', 'Yakıt şamandırası kablosu: şasi tesisatı, sağ kuşak boyunca göstergeye', 'Fuel sender wire: frame wire along the right rail to the gauge'],
  ['backupWire', 'Geri vites müşiri kablosu: şanzımandan tünelin solundan torpido duvarına, ana tesisata', "Back-up switch wire: from the gearbox up the tunnel's left to the firewall and the main wire"],
  ['fwdWire', '4WD müşiri kablosu: transfer uzatma gövdesinin üstündeki müşirden tünel boyunca geri vites kablosuna katılır', "4WD switch wire: from the switch on the transfer extension housing's top along the tunnel, joining the back-up wire"],
  ['stopWire', 'Fren lambası müşiri kablosu: pedal braketinden bağlantı bloğuna', 'Stop lamp switch wire: from the pedal bracket to the junction block'],
  ['parkSwitch', 'El freni ikaz müşiri (kol braketinde) ve kablosu', 'Parking brake switch (on the handle bracket) & wire'],
  ['vacuumSwitch', 'Vakum ikaz müşiri (takviye hattında) ve kablosu', 'Vacuum warning switch (booster line) & wire'],
  ['clusterHood', 'Gösterge kaplama paneli No.1 (gösterge başlığı)', 'Instrument cluster finish panel No.1 (meter hood)'],
  ['dashPanel', 'Gösterge paneli (torpido) ve emniyet pedi (bağlam, orta gri)', 'Instrument panel & safety pad (context, medium gray)'],
];

// the lamps, left column then right column, top to bottom: key, lit colour
const LAMPS = [
  ['oil', '#e63b2e'],
  ['charge', '#e63b2e'],
  ['glow', '#ffb020'],
  ['brake', '#e63b2e'],
  ['fwd', '#3ec46d'],
  ['water', '#ffb020'],
  ['turn', '#3ec46d'],
  ['beam', '#3d8fe0'],
];
const LAMP_OFF = '#2a2b2e';
export const SPEEDO_MAX = 160; // km/h on the dial (inferred: the N100 diesel dial's scale is not in the EPC)
export const TACHO_MAX = 5000; // rpm on the dial (inferred), red from the 3L's 4,400 limit
const SPEC_RED = 4400; // the 3L's rated limit (kin.js SPEC.engine.max)

/**
 * M: the truck's materials (new ones are added); add: the truck's mesh helper; aoSkip: meshes the AO pass leaves out;
 * L: the layout; deck: the block's top face (the temperature sender sits in the outlet above it).
 * Returns {root, parts, byKey, update}.
 */
export function buildDash({M, add, aoSkip, L, deck = 0.9}) {
  const names = Object.fromEntries(DASH_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  M.kPanel ||= new THREE.MeshStandardMaterial({color: '#b3bac3', roughness: 0.9, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide});
  M.enWire ||= new THREE.MeshStandardMaterial({color: '#3a3b3f', roughness: 0.85, metalness: 0});
  M.enRed ||= new THREE.MeshStandardMaterial({color: '#b3261e', roughness: 0.6, metalness: 0});
  M.enBatt ||= new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.55, metalness: 0.05});
  M.dsTrim ||= new THREE.MeshStandardMaterial({color: '#6d6f73', roughness: 0.85, metalness: 0}); // the medium-gray trim (TRIM 1#)
  M.dsDial ||= new THREE.MeshStandardMaterial({color: '#15161a', roughness: 0.7, metalness: 0});
  M.dsMark ||= new THREE.MeshStandardMaterial({color: '#e9e6dc', roughness: 0.6, metalness: 0});
  M.dsNeedle ||= new THREE.MeshStandardMaterial({color: '#e0452b', emissive: '#e0452b', emissiveIntensity: 0.3, roughness: 0.5, metalness: 0});
  M.dsLens ||= new THREE.MeshStandardMaterial({color: '#9fb4c8', transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0, depthWrite: false, side: THREE.DoubleSide});
  M.dsKey ||= new THREE.MeshStandardMaterial({color: '#b9bcc0', roughness: 0.35, metalness: 0.8});
  M.dsPcb ||= new THREE.MeshStandardMaterial({color: '#8a5a2b', roughness: 0.6, metalness: 0.1});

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
  const clip = (parent, p, dir, r) => ringAt(parent, p, dir, r, 0.006, 0.003, M.kFrame);
  const disc = (parent, r, t, mat, x, y, z) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, t, 40), mat);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    return m;
  };
  const hexY = (parent, r, len) => add(parent, cylY(r, len, r, 6), M.steelDark);

  // ============================================================ the geometry that places everything
  const W = new V3(-0.45, 1.05, 0.4); // the steering wheel's centre (steering.js)
  const F = new V3(-0.45, 0.8, 0.95); // where the column meets the firewall
  const U = F.clone().sub(W).normalize(); // down the column, forward
  const along = (s) => W.clone().addScaledVector(U, s);
  const theta = Math.atan2(-U.y, U.z); // the column's pitch about x
  const KC = along(0.125).add(new V3(0.052, -0.006, 0)); // the lock cylinder's centre, on the column's right flank
  const A = new V3(0.62, 0.1, -0.78).normalize(); // the cylinder's axis: its face toward the driver, right of the column
  const KF = KC.clone().addScaledVector(A, 0.034); // the key face
  const ZW = 0.95; // the firewall (pedals.js zWall)
  const G = new V3(-0.58, 1.12, ZW); // the cowl grommet: left of the booster, right of the fuel filter (LHD; not confirmed)
  const GI = new V3(-0.58, 1.12, ZW - 0.025); // its inside end
  const J = new V3(...JB_WIRE); // junction block No.1's connectors at the left kick panel (fusebox.js draws the block)
  const CC = new V3(-0.45, 1.17, 0.62); // the combination meter's centre (steering.js ends the cable here)
  const TILT = 15 * D2R; // the face leans back, its normal up toward the driver's eyes
  const GT = new V3(-0.69, 1.15, 0.78); // the glow timer on the left cowl side above the junction block, behind the dash (the LHD place is not verified)
  const FB = RB_POS; // relay block No.2 (engine.js's body, fusebox.js's fuses and relays)
  const GR = [0.53, 0.975, 1.49]; // the glow relay on the apron inboard of the block (engine.js)
  const BP = [0.535, 1.018, 1.59]; // the battery's positive post
  const T30 = STARTER.T30; // terminal 30, the stud on the magnet switch's rear cap (engine.js: the positive cable ends here)
  const T50 = STARTER.T50; // terminal 50, the spade on the switch's outboard side
  const SR = new V3(0.53, 0.985, 1.43); // the starter relay S41: a separate relay on the apron inboard of the block, behind the glow relay (the diesel's; place not verified)
  // the ST control wire: the relay, beside the positive cable (engine.js) 14 mm above it, down to terminal 50
  const ST_OUT = [[SR.x - 0.005, SR.y - 0.012, SR.z], [0.5, 0.94, 1.38], [0.483, 0.914, 1.1], [0.4, 0.914, 1.004], [0.0, 0.914, 1.0], [-0.2, 0.914, 1.004], [-0.283, 0.79, 1.004], [-0.335, 0.665, 0.945], [-0.29, 0.6, 0.93], [-0.235, 0.545, 0.905], T50];
  // the harness along the firewall's top edge (engine.js) from the fuse box to the left, then on to the grommet
  const HARNESS = [[0.645, 0.98, 1.44], [0.66, 0.98, 1.38], [0.66, 0.99, 1.2], [0.6, 1.03, 1.05], [0.45, 1.08, 0.975], [0.2, 1.095, 0.97], [-0.1, 1.095, 0.975], [-0.21, 1.065, 1.0]];
  const COWL = [[-0.21, 1.065, 1.0], [-0.3, 1.1, 0.972], [-0.44, 1.1, 0.965], [-0.5, 1.108, 0.965], [-0.57, 1.12, 0.962], [G.x, G.y, G.z]]; // over the booster's rim, under the wiper's left pivot nut
  const INSIDE = [[GI.x, GI.y, GI.z], [-0.62, 1.11, 0.9], [-0.68, 1.1, 0.85], [J.x, J.y, J.z]]; // down the cowl side to the block's connectors
  const toCluster = [[J.x, J.y, J.z], [-0.66, 1.12, 0.76], [-0.55, 1.17, 0.7], [-0.46, 1.18, 0.67]]; // the junction to the meter's connectors
  const rev = (a) => a.slice().reverse();
  const w3 = (v) => [v.x, v.y, v.z];

  // ============================================================ the key, the lock, the switch
  let keyG;
  {
    const kc = part('keyCylinder', root, [0.3, 0.1, -0.2], [KC.x + 0.02, KC.y + 0.02, KC.z]);
    bar(kc, w3(KC.clone().addScaledVector(A, -0.018)), w3(KC.clone().addScaledVector(A, 0.03)), 0.0135, M.steelDark, 20); // the barrel
    bar(kc, w3(KC.clone().addScaledVector(A, 0.03)), w3(KF), 0.0115, M.gbPlastic, 20); // the black face with the keyway
    const sl = part('steeringLock', root, [0.3, -0.1, 0], [KC.x - 0.01, KC.y - 0.01, KC.z]);
    const body = box(sl, 0.046, 0.042, 0.076, M.steelDark, 0, 0, 0);
    body.position.copy(along(0.125)).add(new V3(0.036, -0.014, 0)); // below the combination switch's base
    body.rotation.x = theta;
    for (const s of [-0.026, 0.026]) {
      const p = along(0.125 + s).add(new V3(0.03, 0.006, 0)); // on the body's upper outer corner, under the combination switch's base
      bar(sl, [p.x, p.y, p.z], [p.x - 0.018, p.y, p.z], 0.0035, M.steel, 8); // the shear bolts through the body into the column tube's wall
      place(add(sl, cylY(0.006, 0.004, 0.006, 6), M.steelDark), p.x + 0.002, p.y, p.z).rotation.z = Math.PI / 2; // their snapped-off heads
    }
    const bz = part('keyBezel', root, [0.3, 0.2, -0.25], [KF.x, KF.y + 0.02, KF.z]);
    ringAt(bz, w3(KC.clone().addScaledVector(A, 0.031)), w3(A), 0.012, 0.006, 0.006, M.dsTrim); // the trim ring round the face
    const ky = part('key', root, [0.3, 0.3, -0.3], [KF.x, KF.y + 0.03, KF.z - 0.01]);
    keyG = new THREE.Group(); // turns about the cylinder's axis with the ignition position
    keyG.position.copy(KF);
    keyG.quaternion.setFromUnitVectors(Z, A);
    ky.add(keyG);
    place(add(keyG, cylZ(0.0035, 0.014), M.dsKey), 0, 0, 0.007); // the shank out of the face
    box(keyG, 0.009, 0.022, 0.0025, M.dsKey, 0, 0.012, 0.012); // the blade's exposed length
    box(keyG, 0.02, 0.026, 0.0028, M.gbPlastic, 0, 0.034, 0.012); // the bow (plastic head)
    const sw = part('ignSwitch', root, [0.25, -0.2, -0.3], [KC.x - 0.03, KC.y - 0.03, KC.z + 0.02]);
    const S0 = KC.clone().addScaledVector(A, -0.02);
    const S1 = KC.clone().addScaledVector(A, -0.052);
    bar(sw, w3(S0), w3(S1), 0.015, M.gbPlastic, 16); // the switch body behind the cylinder (its rotor is the cylinder's tail)
    const cn = box(sw, 0.022, 0.018, 0.014, M.gbPlastic, 0, 0, 0); // the connector on its back
    cn.position.copy(KC).addScaledVector(A, -0.058);
    cn.quaternion.setFromUnitVectors(Z, A);
    const S2 = KC.clone().addScaledVector(A, -0.066);
    tube(sw, [w3(S2), [-0.46, 0.96, 0.58], [-0.55, 0.99, 0.66], [-0.66, 1.03, 0.74], [J.x, J.y, J.z]], 0.0045); // its lead to the junction block
  }

  // ============================================================ the feed: fusible link at the battery, the main wire to the cowl, the cowl wire inside
  {
    const fl = part('fusibleLink', root, [0.3, 0.3, 0.2], [0.5, 1.04, 1.56]);
    box(fl, 0.03, 0.014, 0.024, M.enBatt, 0.496, 1.02, 1.575); // the link block off the positive terminal
    tube(fl, [[0.52, 1.03, 1.59], [0.505, 1.028, 1.582]], 0.004, M.enRed, 6); // the short lead from the terminal
    tube(fl, [[0.49, 1.015, 1.565], [0.5, 0.998, 1.54], [0.56, 0.99, 1.535], [0.6, 0.995, 1.532]], 0.0045, M.enWire, 6); // on to the relay block's front face
    const ch = part('cowlHarness', root, [0, 0.4, 0], [-0.4, 1.17, 0.975]);
    tube(ch, COWL, 0.006, M.enWire, 8); // the main wire's run from the engine harness's left end to the grommet
    clip(ch, [-0.4, 1.1, 0.966], [1, 0.05, -0.1], 0.007);
    ringAt(ch, [G.x, G.y, G.z], [0, 0, 1], 0.012, 0.012, 0.01, M.rubber); // the grommet in the wall
    bar(ch, [G.x, G.y, G.z + 0.004], [GI.x, GI.y, GI.z], 0.0075, M.enWire, 10); // through the wall
    const ip = part('ipHarness', root, [0, 0.35, -0.3], [-0.66, 1.1, 0.82]);
    tube(ip, INSIDE, 0.006, M.enWire, 8); // down to the connectors on the junction block (fusebox.js draws the block)
    tube(ip, toCluster, 0.005, M.enWire, 8);
    tube(ip, [[J.x, J.y, J.z], [-0.7, 1.11, 0.79], [GT.x + 0.005, GT.y - 0.021, GT.z - 0.02]], 0.0035, M.enWire, 6); // to the glow timer's connector on its underside
  }

  // ============================================================ the starter circuit: relay, control wire, the terminals on the magnet switch
  {
    const sr = part('starterRelay', root, [0.3, 0.35, 0], [SR.x, SR.y + 0.03, SR.z]);
    box(sr, 0.03, 0.03, 0.028, M.enBatt, SR.x, SR.y, SR.z); // the relay
    box(sr, 0.034, 0.004, 0.02, M.kFrame, SR.x, SR.y - 0.017, SR.z - 0.004); // its holder off the block
    tube(sr, [[SR.x + 0.015, SR.y, SR.z], [RB_POS[0] - 0.044, SR.y, SR.z + 0.01]], 0.0035, M.enWire, 6); // its lead into the block's side
    const st = part('stWire', root, [-0.3, -0.2, -0.3], [-0.1, 0.92, 1.0]);
    tube(st, ST_OUT, 0.0035, M.enWire, 6);
    box(st, 0.009, 0.0025, 0.006, M.brass, T50[0] + 0.004, T50[1], T50[2]); // the spade terminal 50
    place(add(st, cylY(0.006, 0.009, 0.006, 10), M.enBatt), T50[0] - 0.002, T50[1], T50[2]).rotation.z = Math.PI / 2; // its boot
  }

  // ============================================================ the glow timer behind the dash
  {
    const gt = part('glowTimer', root, [0, 0.3, -0.3], [GT.x, GT.y + 0.03, GT.z]);
    box(gt, 0.03, 0.036, 0.07, M.enBatt, GT.x, GT.y, GT.z); // the timer's can
    box(gt, 0.004, 0.06, 0.09, M.kFrame, GT.x - 0.02, GT.y, GT.z); // the bracket on the cowl side
    box(gt, 0.012, 0.004, 0.06, M.kFrame, GT.x - 0.012, GT.y + 0.019, GT.z);
    for (const dz of [-0.03, 0.03]) place(hexY(gt, 0.004, 0.004), GT.x - 0.012, GT.y + 0.023, GT.z + dz);
    box(gt, 0.02, 0.014, 0.012, M.gbPlastic, GT.x + 0.01, GT.y + 0.012, GT.z - 0.03); // its connector
  }

  // ============================================================ the combination meter, tilted to the driver's eyes
  const clG = new THREE.Group(); // local: x across, y up, z into the dash; the face at z -0.035
  clG.position.copy(CC);
  clG.rotation.x = TILT;
  root.add(clG);
  const needles = {};
  const lamps = {};
  const gaugeBack = {}; // where each gauge's signal wire ends, in the truck's frame (for the traces)
  const cw = 0.34;
  const chh = 0.14;
  const dialZ = -0.03;
  const needle = (parent, x, y, len, hub = 0.0045) => {
    const g = new THREE.Group();
    g.position.set(x, y, dialZ - 0.0025);
    parent.add(g);
    place(add(g, new THREE.BoxGeometry(len + 0.008, 0.0024, 0.0014), M.dsNeedle), len / 2 - 0.004, 0, 0);
    place(add(g, cylZ(hub, 0.0035), M.gbPlastic), 0, 0, 0);
    return g;
  };
  const marks = (parent, x, y, r, n, a0, sweep, w = 0.0028, h = 0.008) => {
    for (let i = 0; i < n; i++) {
      const a = (a0 - (sweep * i) / (n - 1)) * D2R;
      const m = place(add(parent, new THREE.BoxGeometry(h, w, 0.001), M.dsMark, false), x + r * Math.cos(a), y + r * Math.sin(a), dialZ - 0.0012);
      m.rotation.z = a;
    }
  };
  {
    const cc = part('clusterCase', clG, [0, 0.2, 0.35], [0, 0.02, 0.02]);
    box(cc, cw, chh, 0.063, M.gbPlastic, 0, 0, 0.0035); // the case
    box(cc, cw - 0.01, chh - 0.012, 0.0025, M.dsPcb, 0, 0, 0.0365); // the printed circuit plate on its back
    disc(cc, 0.057, 0.002, M.dsDial, 0, 0, dialZ); // the speedometer's dial face
    disc(cc, 0.041, 0.002, M.dsDial, 0.115, 0, dialZ); // the tachometer's
    disc(cc, 0.026, 0.002, M.dsDial, -0.115, 0.033, dialZ); // the fuel gauge's
    disc(cc, 0.026, 0.002, M.dsDial, -0.115, -0.033, dialZ); // the water temperature gauge's
    const cl = part('clusterLens', clG, [0, 0.25, -0.3], [0, 0.03, -0.04]);
    box(cl, cw, chh, 0.003, M.dsLens, 0, 0, -0.0365, false); // the acrylic glass
    for (const sy of [-1, 1]) box(cl, cw + 0.008, 0.006, 0.006, M.dsTrim, 0, sy * (chh / 2 + 0.001), -0.036); // the lens frame
    for (const sx of [-1, 1]) box(cl, 0.006, chh + 0.008, 0.006, M.dsTrim, sx * (cw / 2 + 0.001), 0, -0.036);
    // the speedometer: 0-160 in 20s from lower left round to lower right, the odometer window below the hub
    const sp = part('speedo', clG, [0, 0.3, -0.25], [0, 0.04, -0.03]);
    marks(sp, 0, 0, 0.049, 9, 215, 250);
    marks(sp, 0, 0, 0.049, 17, 215, 250, 0.0016, 0.004);
    box(sp, 0.034, 0.009, 0.0015, M.kFrame, 0, -0.03, dialZ - 0.001); // the odometer window
    box(sp, 0.03, 0.006, 0.0008, M.dsMark, 0, -0.03, dialZ - 0.002); // its digits
    needles.speedo = needle(sp, 0, 0, 0.046);
    gaugeBack.speedo = [0, 0, 0.04];
    // the tachometer: 0-5 ×1000 from lower left, the red zone from 4,400
    const tc = part('tacho', clG, [0.1, 0.3, -0.25], [0.115, 0.03, -0.03]);
    marks(tc, 0.115, 0, 0.044, 6, 215, 250);
    marks(tc, 0.115, 0, 0.044, 11, 215, 250, 0.0016, 0.004);
    {
      const a1 = (215 - 250 * (SPEC_RED / TACHO_MAX)) * D2R;
      const a0 = (215 - 250) * D2R;
      const red = add(tc, new THREE.RingGeometry(0.039, 0.047, 14, 1, a0, a1 - a0), M.dsNeedle, false);
      red.position.set(0.115, 0, dialZ - 0.0008);
    }
    needles.tacho = needle(tc, 0.115, 0, 0.041);
    gaugeBack.tacho = [0.115, 0, 0.04];
    // the receiver gauges: E–F and C–H over 120° across the top
    const fg = part('fuelGauge', clG, [-0.1, 0.3, -0.25], [-0.115, 0.06, -0.03]);
    marks(fg, -0.115, 0.033, 0.02, 3, 150, 120, 0.002, 0.005);
    needles.fuel = needle(fg, -0.115, 0.033, 0.019, 0.003);
    gaugeBack.fuel = [-0.115, 0.033, 0.04];
    const tg = part('tempGauge', clG, [-0.1, 0.3, -0.25], [-0.115, -0.01, -0.03]);
    marks(tg, -0.115, -0.033, 0.02, 3, 150, 120, 0.002, 0.005);
    needles.temp = needle(tg, -0.115, -0.033, 0.019, 0.003);
    gaugeBack.temp = [-0.115, -0.033, 0.04];
    // the lamps: two columns between the pods, their own unlit materials that update() lights
    const wl = part('warnLamps', clG, [0, 0.35, -0.25], [-0.075, 0.05, -0.03]);
    LAMPS.forEach(([k, col], i) => {
      const x = i < 4 ? -0.078 : 0.062;
      const y = 0.03 - (i % 4) * 0.02;
      const mat = new THREE.MeshBasicMaterial({color: LAMP_OFF, toneMapped: false});
      const m = box(wl, 0.011, 0.008, 0.0015, mat, x, y, dialZ - 0.0021, false);
      aoSkip.push(m);
      lamps[k] = {mat, col: new THREE.Color(col), at: [x, y, 0.04]};
      box(wl, 0.014, 0.011, 0.001, M.gbPlastic, x, y, dialZ - 0.0012, false); // the lens surround
    });
    // the bulbs and sockets on the back of the printed circuit
    const bb = part('bulbs', clG, [0, 0.2, 0.45], [0, 0, 0.06]);
    const sockets = [[-0.115, 0.033], [-0.115, -0.033], [-0.04, 0.035], [0.04, 0.035], [-0.04, -0.035], [0.04, -0.035], [0.115, 0.0], [-0.078, 0.0], [0.067, 0.0], [0.0, -0.05], [0.0, 0.05]];
    for (const [x, y] of sockets) {
      place(add(bb, cylZ(0.0065, 0.014, 0.0065, 10), M.gbPlastic), x, y, 0.045); // the twist sockets
      place(add(bb, new THREE.SphereGeometry(0.0035, 10, 8), M.dsMark), x, y, 0.053); // the bulb
    }
    // the speed-warning buzzer on the case's back, the revolution detector inline in the speedometer cable
    const bz = part('buzzer', clG, [0.1, 0.1, 0.45], [0.08, -0.045, 0.06]);
    place(add(bz, cylZ(0.013, 0.016, 0.013, 20), M.enBatt), 0.08, -0.045, 0.047);
    tube(bz, [[0.07, -0.045, 0.054], [0.03, -0.05, 0.06], [-0.02, -0.055, 0.055]], 0.0025, M.enWire, 6);
    const det = new THREE.Group(); // undoes the meter's tilt and offset: detG is in the truck's frame
    det.rotation.x = -TILT;
    bz.add(det);
    const detG = new THREE.Group();
    detG.position.copy(CC).multiplyScalar(-1);
    det.add(detG);
    box(detG, 0.02, 0.016, 0.03, M.gbPlastic, -0.445, 1.165, 0.695).rotation.x = 0.2; // the detector on the cable
    tube(detG, [[-0.445, 1.173, 0.695], [-0.55, 1.17, 0.71], [-0.66, 1.12, 0.76], [J.x, J.y, J.z]], 0.0025, M.enWire, 6); // its lead to the junction
    // the hood over the meter: top, cheeks and lower lip, in the trim gray
    const hd = part('clusterHood', clG, [0, 0.4, -0.2], [0, 0.085, -0.02]);
    box(hd, cw + 0.05, 0.004, 0.1, M.dsTrim, 0, chh / 2 + 0.01, -0.005);
    for (const sx of [-1, 1]) box(hd, 0.004, chh + 0.024, 0.1, M.dsTrim, sx * (cw / 2 + 0.023), 0, -0.005);
    box(hd, cw + 0.05, 0.004, 0.05, M.dsTrim, 0, -chh / 2 - 0.01, -0.02);
  }
  // the instrument panel: see-through fascia and top deck, driver's side to the centre
  {
    const dp = part('dashPanel', root, [0, 0.45, -0.2], [-0.75, 1.12, 0.55]);
    const x0 = -0.85;
    const x1 = 0.1;
    box(dp, x1 - x0, 0.2, 0.004, M.kPanel, (x0 + x1) / 2, 1.1, 0.55, false); // the fascia
    const deckG = new THREE.Group();
    deckG.position.set((x0 + x1) / 2, 1.2, 0.55);
    deckG.rotation.x = Math.atan2(0.03, 0.4); // the deck drops 30 mm to the cowl
    dp.add(deckG);
    box(deckG, x1 - x0, 0.004, 0.4, M.kPanel, 0, 0, 0.2, false);
    bar(dp, [x0, 1.0, 0.55], [x1, 1.0, 0.55], 0.003, M.kFrame);
    bar(dp, [x0, 1.2, 0.55], [x1, 1.2, 0.55], 0.003, M.kFrame);
    bar(dp, [x0, 1.0, 0.55], [x0, 1.2, 0.55], 0.003, M.kFrame);
    bar(dp, [x1, 1.0, 0.55], [x1, 1.2, 0.55], 0.003, M.kFrame);
    bar(dp, [x0, 1.2, 0.55], [x0, 1.17, 0.95], 0.003, M.kFrame);
    bar(dp, [x1, 1.2, 0.55], [x1, 1.17, 0.95], 0.003, M.kFrame);
    bar(dp, [x0, 1.17, 0.95], [x1, 1.17, 0.95], 0.003, M.kFrame);
  }

  // ============================================================ the senders' and switches' wires
  const XR = L.railX - 0.05; // along the right rail's inner face, under its top flange
  const FS = [0.17, 0.565, -0.96]; // the fuel sender's flange on the tank (fluids.js, mirrored to the right)
  const FUEL_WIRE = [FS, [0.2, 0.6, -0.93], [0.33, 0.63, -0.9], [XR, 0.655, -0.8], [XR, 0.655, -0.2], [XR, 0.655, 0.4], [XR, 0.655, 0.8], [0.4, 0.74, 0.94], [0.46, 0.9, 0.975], [0.44, 1.0, 0.985], [0.44, 1.06, 0.985], [0.45, 1.08, 0.975]]; // up the wall inboard of the wiper motor's bracket, over the heater control cable
  const BU0 = [-0.132, 0.65, 0.195]; // the back-up light switch's connector (gearbox.js)
  const BACKUP_WIRE = [BU0, [-0.17, 0.75, 0.35], [-0.2, 0.83, 0.6], [-0.23, 0.9, 0.85], [-0.27, 0.96, 0.99], [-0.26, 1.08, 0.985], [-0.3, 1.096, 0.975], [-0.44, 1.094, 0.968], [-0.5, 1.1, 0.968]]; // up the wall inboard of the booster, then along the cowl wire
  const FW0 = [-0.065, 0.735, -0.07]; // the 4WD indicator switch's connector, on the extension housing's top (transfer.js)
  const FWD_WIRE = [FW0, [-0.085, 0.75, -0.05], [-0.1, 0.72, 0.0], [-0.12, 0.72, 0.15], [-0.17, 0.75, 0.35]];
  const STOP0 = [-0.37, 1.148, 0.932]; // the stop lamp switch's wires' tab (pedals.js)
  const STOP_WIRE = [STOP0, [-0.46, 1.14, 0.9], [-0.55, 1.135, 0.875], [-0.62, 1.11, 0.86], [J.x, J.y, J.z]]; // over the clutch pedal's boss
  const PK = new V3(-0.178, 0.955, 0.7); // the parking brake switch beside the handle's guide tube (handbrake.js)
  const PARK_WIRE = [[PK.x - 0.006, PK.y + 0.006, PK.z], [-0.2, 0.99, 0.72], [-0.3, 1.1, 0.72], [-0.45, 1.19, 0.72], [-0.6, 1.14, 0.76], [J.x, J.y, J.z]];
  const VS = new V3(-0.385, 1.103, 1.14); // the vacuum warning switch (its body under the cowl top at 1.136, body.js) on the booster's hose (pedals.js), ahead of the wiper's left pivot
  const VAC_WIRE = [[VS.x, VS.y + 0.018, VS.z], [-0.4, 1.128, 1.07], [-0.44, 1.125, 1.04], [-0.49, 1.11, 1.0], [-0.5, 1.105, 0.965]]; // round the front of the wiper's left pivot, under the cowl top (body.js 1.136)
  {
    const fw = part('fuelSenderWire', root, [0.3, 0.3, 0], [XR, 0.7, 0.2]);
    tube(fw, FUEL_WIRE, 0.003, M.enWire, 6);
    for (const z of [-0.6, 0.0, 0.6]) box(fw, 0.006, 0.012, 0.01, M.kFrame, XR + 0.004, 0.655, z); // its clips on the rail
    box(fw, 0.012, 0.01, 0.012, M.gbPlastic, FS[0], FS[1] + 0.005, FS[2]); // the connector on the sender
    const bw = part('backupWire', root, [-0.3, 0, 0], [-0.2, 0.85, 0.6]);
    tube(bw, BACKUP_WIRE, 0.003, M.enWire, 6);
    box(bw, 0.01, 0.006, 0.012, M.kFrame, -0.206, 0.83, 0.6); // its clip on the tunnel
    const fww = part('fwdWire', root, [-0.3, 0, -0.1], [-0.1, 0.72, 0.0]);
    tube(fww, FWD_WIRE, 0.003, M.enWire, 6);
    box(fww, 0.01, 0.006, 0.012, M.kFrame, -0.106, 0.72, 0.0); // its clip on the tunnel
    const stw = part('stopWire', root, [0, 0.3, 0], [-0.45, 1.18, 0.85]);
    tube(stw, STOP_WIRE, 0.003, M.enWire, 6);
    const pk = part('parkSwitch', root, [0, 0.3, -0.3], [PK.x, PK.y + 0.03, PK.z]);
    place(add(pk, cylZ(0.0065, 0.02, 0.0065, 10), M.gbPlastic), PK.x, PK.y, PK.z);
    bar(pk, [PK.x, PK.y, PK.z], [PK.x + 0.012, PK.y - 0.01, PK.z], 0.0025, M.steel, 6); // the plunger toward the handle's rod
    box(pk, 0.004, 0.02, 0.014, M.kFrame, PK.x - 0.009, PK.y, PK.z); // its tab off the bracket
    tube(pk, PARK_WIRE, 0.0025, M.enWire, 6);
    const vs = part('vacuumSwitch', root, [-0.25, 0.3, 0.1], [VS.x, VS.y + 0.02, VS.z]);
    bar(vs, [VS.x, VS.y - 0.02, VS.z], [VS.x, VS.y - 0.005, VS.z], 0.0055, M.gbPlastic, 8); // the tee off the hose
    place(add(vs, cylY(0.009, 0.026, 0.009, 14), M.gbPlastic), VS.x, VS.y + 0.008, VS.z); // the switch
    box(vs, 0.014, 0.008, 0.01, M.gbPlastic, VS.x, VS.y + 0.024, VS.z); // its connector
    tube(vs, VAC_WIRE, 0.0025, M.enWire, 6);
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `d:${p.key}`;
    });
  }

  // ============================================================ the electric traces: which wire is live, in the truck's frame
  root.updateMatrixWorld(true);
  const clW = (local) => w3(clG.localToWorld(new V3(...local)));
  const flows = flowSet(root, M, aoSkip);
  const fuseIn = [0.6, 0.995, 1.532];
  const fuseOut = HARNESS[0];
  const J3 = [J.x, J.y, J.z];
  const toSwitch = [J3, [-0.66, 1.03, 0.74], [-0.55, 0.99, 0.66], [-0.46, 0.96, 0.58], w3(KC.clone().addScaledVector(A, -0.066))];
  const live = []; // {f, on(s) → 0..1}
  const trace = (pts, opts, on) => live.push({f: flows.add('elec', pts, opts), on});
  // the AM feed: battery → fusible link → fuse box → main wire → cowl → junction → the switch (key on, engine off)
  trace([BP, [0.505, 1.028, 1.582], [0.49, 1.015, 1.565], [0.5, 0.998, 1.54], fuseIn, [0.62, 0.985, 1.47], fuseOut, ...HARNESS.slice(1), ...COWL.slice(1), ...INSIDE.slice(1), ...toSwitch.slice(1)], {n: 90, r: 0.0045, speed: 0.28}, (s) => (s.live && !s.run && !s.crank ? 1 : 0));
  // cranking: the battery cable to terminal 30 (engine.js's route), and ST from the switch back out to the relay and down to terminal 50
  const CP = [BP, [0.535, 1.03, 1.595], [0.5, 0.99, 1.5], [0.48, 0.93, 1.36], [0.47, 0.9, 1.1], [0.4, 0.9, 0.99], [0.0, 0.9, 0.985], [-0.2, 0.9, 0.99], [-0.27, 0.78, 0.99], [-0.32, 0.66, 0.92], [-0.29, 0.6, 0.87], [-0.23, 0.55, 0.83], [-0.185, 0.528, 0.818], T30];
  trace(CP, {n: 70, r: 0.0085, speed: 0.5}, (s) => (s.crank ? 1 : 0));
  trace([...rev(toSwitch), ...rev(INSIDE).slice(1), ...rev(COWL).slice(1), ...rev(HARNESS).slice(1), [0.56, 0.985, 1.44], [SR.x + 0.015, SR.y, SR.z], ...ST_OUT], {n: 110, r: 0.0045, speed: 0.4}, (s) => (s.crank ? 1 : 0));
  // the glow relay's feed to the bus bar along the glow lead (engine.js's route) while the lamp is lit
  trace([GR, [0.56, 0.99, 1.47], fuseOut, ...HARNESS.slice(1, 7), [-0.23, 1.065, 1.0], [-0.26, 1.03, 1.08], [-0.245, 0.998, 1.19], [-0.21, 0.975, 1.13], [-0.178, 0.962, 1.107], [-0.175, 0.962, 1.3], [-0.175, 0.962, 1.47]], {n: 80, r: 0.005, speed: 0.36}, (s) => (s.live && s.glow > 0.5 ? 1 : 0));
  // the senders: water temperature and oil pressure (engine.js's sender wires) to the harness, then in to the meter
  const inToMeter = (end) => [...COWL.slice(1), ...INSIDE.slice(1), ...toCluster.slice(1), clW(end)];
  trace([[0.228, deck + 0.054, 1.645], [0.27, 0.95, 1.58], [0.3, 0.97, 1.4], [0.32, 0.95, 1.2], [0.33, 0.9, 1.0], [0.4, 1.08, 0.975], [0.2, 1.095, 0.97], [-0.1, 1.095, 0.975], [-0.21, 1.065, 1.0], ...inToMeter(gaugeBack.temp)], {n: 70, r: 0.004, speed: 0.3}, (s) => (s.live && s.run ? 1 : 0));
  trace([[0.2, 0.71, 1.5], [0.23, 0.7, 1.5], [0.27, 0.8, 1.42], [0.3, 0.86, 1.2], [0.33, 0.9, 1.0], [0.4, 1.08, 0.975], [0.2, 1.095, 0.97], [-0.1, 1.095, 0.975], [-0.21, 1.065, 1.0], ...inToMeter(lamps.oil.at)], {n: 70, r: 0.004, speed: 0.3}, (s) => (s.live && !s.run ? 1 : 0));
  trace([...FUEL_WIRE, [0.2, 1.095, 0.97], [-0.1, 1.095, 0.975], [-0.21, 1.065, 1.0], ...inToMeter(gaugeBack.fuel)], {n: 90, r: 0.004, speed: 0.3}, (s) => (s.live ? 1 : 0));
  // the switches: 4WD to its lamp, back-up to the junction (the lamps are at the rear), parking brake and the vacuum switch to the brake lamp, the stop switch to the junction
  trace([...FWD_WIRE, ...BACKUP_WIRE.slice(2), [G.x, G.y, G.z], ...INSIDE.slice(1), ...toCluster.slice(1), clW(lamps.fwd.at)], {n: 60, r: 0.004, speed: 0.3}, (s) => (s.live && s.range !== '2H' ? 1 : 0));
  trace([...BACKUP_WIRE, [G.x, G.y, G.z], ...INSIDE.slice(1)], {n: 40, r: 0.004, speed: 0.3}, (s) => (s.live && s.gear === 'R' ? 1 : 0));
  trace([...PARK_WIRE, ...toCluster.slice(1), clW(lamps.brake.at)], {n: 30, r: 0.004, speed: 0.3}, (s) => (s.live && s.park > 0.5 ? 1 : 0));
  trace([...VAC_WIRE, [G.x, G.y, G.z], ...INSIDE.slice(1), ...toCluster.slice(1), clW(lamps.brake.at)], {n: 40, r: 0.004, speed: 0.3}, (s) => (s.live && !s.run ? 1 : 0));
  trace(STOP_WIRE, {n: 20, r: 0.004, speed: 0.3}, (s) => (s.brake > 0.5 ? 1 : 0));

  const tmp = new V3();
  const KEY_ANG = {LOCK: 0, ACC: 30, ON: 60, START: 90};
  const ease = {key: 0, speedo: 0, tacho: 0, fuel: 0, temp: 0};
  let lastT = null;
  /** st: {driver: {rpm, kmh, ign, engineOn, crank, glow, runT}, gear, range, park, brake, explode 0..1, flow 0..1, time s, k} */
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
    const run = d.engineOn ?? true;
    const crank = !!d.crank || ign === 'START';
    const s = {live: ign !== 'LOCK', run, crank, glow: d.glow ?? 0, runT: d.runT ?? 60, rpm: d.rpm ?? 0, kmh: Math.abs(d.kmh ?? 0), gear: st.gear ?? d.gear, range: st.range ?? d.range, park: st.park ?? 0, brake: st.brake ?? 0};
    // the key
    const kk = 1 - Math.exp(-dt / 0.1);
    ease.key += ((KEY_ANG[ign] ?? 60) - ease.key) * kk;
    keyG.rotation.z = -ease.key * D2R;
    // the needles: the speedometer and tachometer read the road and the engine; the receiver gauges need the key on
    const kn = 1 - Math.exp(-dt / 0.25);
    const tgt = {
      speedo: Math.min(1, s.kmh / SPEEDO_MAX),
      tacho: Math.min(1, s.rpm / TACHO_MAX),
      fuel: s.live ? 0.62 : 0,
      temp: s.live ? Math.min(1, Math.max(0, ((st.coolant ?? 20) - 40) / 90)) : 0, // C at 40 °C, the middle near the thermostat's 86
    };
    for (const n in tgt) ease[n] += (tgt[n] - ease[n]) * kn;
    needles.speedo.rotation.z = (215 - 250 * ease.speedo) * D2R;
    needles.tacho.rotation.z = (215 - 250 * ease.tacho) * D2R;
    needles.fuel.rotation.z = (150 - 120 * ease.fuel) * D2R;
    needles.temp.rotation.z = (150 - 120 * ease.temp) * D2R;
    // the lamps
    const lit = {
      oil: s.live && !run,
      charge: s.live && (!run || s.runT < 0.6),
      glow: s.live && s.glow > 0.5,
      brake: s.live && (!run || s.park > 0.5),
      fwd: s.live && s.range !== '2H',
      water: false,
      turn: !!(st.lights && (st.lights.indL || st.lights.indR)), // the flasher's beat, from lights.js
      beam: !!(st.lights && st.lights.head === 'HI'),
    };
    for (const key in lamps) lamps[key].mat.color.set(lit[key] ? lamps[key].col : LAMP_OFF);
    // the traces, gated by what is live, faded with the set-apart like the fluids
    const on = (st.eflow ?? st.flow ?? 0) * (1 - k);
    for (const x of live) x.f.update(t, on * x.on(s), st.k ?? 1);
  };
  return {root, parts, byKey, update};
}
