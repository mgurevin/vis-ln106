// The LN106's 3L engine, part by part: the 2779 cc four-cylinder indirect-injection diesel (96 × 96 mm, 22.2:1), from
// the oil pan up through the block, crank, rods and pistons to the cross-flow head with its swirl chambers, the SOHC
// valve train on bucket lifters and shims, the timing belt with its two idlers and covers, the VE injection pump and
// its nozzles on the left, the manifolds (intake left, exhaust right), the water pump with the fan on its fluid
// coupling, the V-belt to the alternator with the vacuum pump on its back, the starter (left) and the mounts; then the heater hoses and pipe, the
// battery and its cables, the alternator lead and regulator, the glow and sender leads with the harness, and the
// fuse box. Frame: the
// truck's (+x right, +y up, +z forward, ground y = 0); every part is a group tagged `e:<key>` with a base position
// and an explode vector. update(st) turns the crank, cam, pulleys and fan from st.angles.crank (the already-mirrored
// angle truck.js hands over), lifts the valves from the cam, and sets the parts apart with st.explode. The layout
// (which side each unit sits on, the belt routes) follows the 2L/3L repair manual and owners' photographs; where it
// is a guess the info card says so.
import * as THREE from 'three';
import {cylX, cylY, cylZ, helixY, ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const Y = new V3(0, 1, 0);

// key, Turkish name, English name; from the pan up and out to the fan
export const ENGINE_PARTS = [
  ['oilPan', 'Yağ karteri (sac) ve contası', 'Oil pan (pressed steel) & gasket'],
  ['oilStrainer', 'Yağ emiş süzgeci, borusu ve contası', 'Oil strainer, pick-up pipe & gasket'],
  ['oilDrain', 'Karter boşaltma tapası ve pulu', 'Oil pan drain plug & gasket'],
  ['engineOil', 'Motor yağı · 20W-40 CD, filtreyle 5.8 L', 'Engine oil · 20W-40 CD, 5.8 L with filter'],
  ['oilPump', 'Yağ pompası (trokoid): rotorlar, kapak, tahliye valfi', 'Oil pump (trochoid): rotors, cover, relief valve'],
  ['mainBearings', 'Ana yatak kepleri ×5, cıvataları ×10 ve kusinetleri', 'Main bearing caps ×5, bolts ×10 & shells'],
  ['thrustWasher', 'Krank eksenel yatak pulları (No.3 ana yatak)', 'Crankshaft thrust washers (No.3 main)'],
  ['crankshaft', 'Krank mili: 5 muylu, 4 kol muylusu, 8 karşı ağırlık, arka flanş', 'Crankshaft: 5 journals, 4 pins, 8 counterweights, rear flange'],
  ['rearSeal', 'Arka krank keçesi, tutucusu ve contası', 'Rear crankshaft oil seal, retainer & gasket'],
  ['endPlate', 'Arka uç plakası ve volan muhafazası toz keçesi', 'Rear end plate & flywheel housing dust seal'],
  ['conRods', 'Piston kolları (biyel) ×4, kol yatakları, cıvata ve somunları', 'Connecting rods ×4, rod bearings, bolts & nuts'],
  ['pistons', 'Pistonlar ×4, piston pimleri (tam yüzer) ve emniyet segmanları', 'Pistons ×4, piston pins (full-floating) & snap rings'],
  ['pistonRings', 'Segmanlar: 2 kompresyon + 1 yağ, her pistonda', 'Piston rings: 2 compression + 1 oil, per piston'],
  ['block', 'Silindir bloğu (dökme demir, 4 × Ø96), su boşaltma musluğu, tapaları', 'Cylinder block (cast iron, 4 × Ø96), water drain cock, plugs'],
  ['timingCase', 'Triger dişli kutusu (yağ pompası gövdesi) ve ön krank keçesi', 'Timing gear case (oil pump body) & front crankshaft seal'],
  ['crankTimingPulley', 'Krank triger kasnağı, kaması ve kayış kılavuzu', 'Crankshaft timing pulley, key & belt guide'],
  ['crankPulley', 'Krank kasnağı (çift V kanal) ve cıvatası', 'Crankshaft pulley (two V-grooves) & bolt'],
  ['mounts', 'Motor takozları: ön braketler sağ/sol, izolatörler ×2', 'Engine mounts: front brackets RH/LH, insulators ×2'],
  ['headGasket', 'Silindir kapak contası', 'Cylinder head gasket'],
  ['head', 'Silindir kapağı (çapraz akışlı, alüminyum), tapaları, kılavuz pimleri', 'Cylinder head (cross-flow, aluminium), plugs, dowels'],
  ['headBolts', 'Kapak cıvataları ×18 (14 No.1 + 4 No.2)', 'Head bolts ×18 (14 No.1 + 4 No.2)'],
  ['swirlChambers', 'Türbülans (ön yanma) odaları ×4, şimleri ve pimleri', 'Swirl (pre-combustion) chambers ×4, shims & pins'],
  ['valveGuides', 'Supap gaytları (kılavuz burçları) ×8', 'Valve guide bushes ×8'],
  ['intakeValves', 'Emme supapları ×4', 'Intake valves ×4'],
  ['exhaustValves', 'Egzoz supapları ×4', 'Exhaust valves ×4'],
  ['valveSprings', 'Supap yayları ×8, alt pulları ve keçeleri', 'Valve springs ×8, seat washers & stem seals'],
  ['retainers', 'Supap yay tablaları ×8 ve tırnakları ×16', 'Valve spring retainers ×8 & keepers ×16'],
  ['lifters', 'Supap iticileri (kova tip) ×8 ve ayar şimleri', 'Valve lifters (bucket type) ×8 & adjusting shims'],
  ['camshaft', 'Eksantrik mili: 5 muylu, 8 kam', 'Camshaft: 5 journals, 8 lobes'],
  ['camCaps', 'Eksantrik yatak kepleri ×5, cıvataları ×10 ve yatakları', 'Camshaft bearing caps ×5, bolts ×10 & bearings'],
  ['camSeal', 'Eksantrik keçesi, tutucusu ve contası', 'Camshaft oil seal, retainer & gasket'],
  ['camPulley', 'Eksantrik triger kasnağı, kaması ve cıvatası', 'Camshaft timing pulley, key & bolt'],
  ['camCover', 'Külbütör kapağı (silindir kapak kapağı), contası, kapak somunları', 'Cylinder head cover, gasket, cap nuts'],
  ['oilFiller', 'Yağ dolum kapağı ve contası', 'Oil filler cap & gasket'],
  ['ventHose', 'Karter havalandırma hortumu: kapaktan hava hortumuna', 'Crankcase ventilation hose: cover to the air hose'],
  ['dipstick', 'Yağ seviye çubuğu (sol arka), kılavuz borusu ve desteği', 'Oil level gauge (left rear), guide tube & support'],
  ['timingBelt', 'Triger kayışı', 'Timing belt'],
  ['idler1', 'Triger gergi rulosu No.1, gergi yayı ve braketi', 'Timing belt idler No.1 (tensioner), spring & bracket'],
  ['idler2', 'Triger rulosu No.2', 'Timing belt idler No.2'],
  ['timingCover1', 'Triger kayış kapağı No.1 (alt), contası ve zaman işareti', 'Timing belt cover No.1 (lower), gasket & timing pointer'],
  ['timingCover2', 'Triger kayış kapağı No.2 (üst)', 'Timing belt cover No.2 (upper)'],
  ['injPumpPulley', 'Enjeksiyon pompası tahrik kasnağı', 'Injection pump drive pulley'],
  ['injPump', 'Enjeksiyon pompası (VE dağıtıcı tip) ve desteği', 'Injection pump (VE distributor type) & stay'],
  ['injPipes', 'Enjeksiyon boruları No.1-4 ve kelepçeleri', 'Injection pipes No.1-4 & clamps'],
  ['nozzles', 'Enjektörler ×4: tutucu, meme, yay, oturma pulu, somun', 'Injectors ×4: holder, nozzle, spring, seat, nut'],
  ['leakPipe', 'Sızıntı (geri dönüş) borusu ve hortumu', 'Nozzle leakage pipe & hose'],
  ['glowPlugs', 'Kızdırma bujileri ×4, barası ve somunları', 'Glow plugs ×4, bus bar & nuts'],
  ['intakeManifold', 'Emme manifoldu (sol), ön giriş dirseği, contası ve saplamaları', 'Intake manifold (left), front inlet elbow, gasket & studs'],
  ['exhaustManifold', 'Egzoz manifoldu (sağ), contası, ısı kalkanı, saplamaları', 'Exhaust manifold (right), gasket, heat insulator, studs'],
  ['waterPump', 'Su pompası, contası ve giriş borusu', 'Water pump, gasket & inlet pipe'],
  ['fanPulley', 'Fan kasnağı, kasnak oturağı ve saplamaları ×4', 'Fan pulley, pulley seat & studs ×4'],
  ['fluidCoupling', 'Viskoz fan kavraması', 'Fluid (viscous) fan coupling'],
  ['fan', 'Fan (7 kanat)', 'Fan (7 blades)'],
  ['vBelt', 'V kayışı: krank, su pompası, alternatör', 'V-belt: crank, water pump, alternator'],
  ['alternator', 'Alternatör: kasnak, fan, rotor, stator, regülatör, fırçalar', 'Alternator: pulley, fan, rotor, stator, regulator, brushes'],
  ['vacuumPump', 'Vakum pompası (alternatörün arkasında), kanatları, yağ hortumları', 'Vacuum pump (on the alternator), blades, oil hoses'],
  ['starter', 'Marş motoru (sol, debriyaj muhafazasında): pinyon, mıknatıs şalteri, armatür', 'Starter (left, on the clutch housing): pinion, magnet switch, armature'],
  ['oilCooler', 'Yağ soğutucusu (su soğutmalı), contaları ve hortumları', 'Oil cooler (water-cooled), gaskets & hoses'],
  ['oilFilter', 'Yağ filtresi, rakoru ve braketi', 'Oil filter, union & bracket'],
  ['heaterHoses', 'Kalorifer hortumları: kapak arkasından torpido duvarına gidiş ve dönüş, su vanası, lastik geçişler', 'Heater hoses: head rear to the firewall, supply & return, water valve, grommets'],
  ['heaterPipe', 'Kalorifer dönüş borusu (çelik): bloğun sağ yanından su pompası girişine, braketleri', "Heater return pipe (steel): along the block's right side to the water pump inlet, brackets"],
  ['battery', 'Akü 80D26R (sağ ön köşe), tablası, kelepçesi, kutup kapağı', 'Battery 80D26R (right front corner), tray, clamp, terminal cover'],
  ['battCables', 'Akü kabloları: artı motor arkasından soldaki marşa, eksi bloğa, şase kablosu', 'Battery cables: positive behind the engine to the starter on the left, negative to the block, earth strap'],
  ['altWire', 'Alternatör B kablosu, harici regülatör (sağ çamurluk) ve sigorta kutusu hattı', 'Alternator B lead, external regulator (right fender) & line to the fuse box'],
  ['glowWire', 'Kızdırma bujisi kablosu: baradan torpido üstü tesisata, kızdırma direnci', 'Glow plug lead: bus bar to the firewall harness, glow resistor'],
  ['sensorWires', 'Motor tesisatı ve müşirler: su sıcaklığı, yağ basıncı, yakıt kesme solenoidi', 'Engine harness & senders: water temperature, oil pressure, fuel cut solenoid'],
  ['fuseBox', 'Sigorta-röle kutusu (sağ çamurluk, akünün arkasında) ve kızdırma rölesi', 'Fuse & relay box (right fender, behind the battery) & glow relay'],
];

/**
 * M, HOUSE: the truck's materials (new ones are added); add: the truck's mesh helper; gearGeo: the truck's toothed
 * profile; aoSkip: meshes the AO pass leaves out (the glass liners); L: the truck's layout (crankY, blockFront,
 * blockRear, railX); E: {r, rod, bore, pitch, comp}; cylZ: the four cylinder centres front to rear; deck: the block's
 * top face. Returns {root, parts, byKey, update, vacPort, fan: {x, y, z}, intakeElbow, intakeMouth, exhaustFlange, manifoldTrace}.
 */
export function buildEngine({M, HOUSE, add, gearGeo, aoSkip, L, E, cylZ: CZ, deck}) {
  const names = Object.fromEntries(ENGINE_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.stBelt ||= new THREE.MeshStandardMaterial({color: '#141516', roughness: 0.95, metalness: 0});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  M.clSpring ||= new THREE.MeshStandardMaterial({color: '#6f7fa6', roughness: 0.4, metalness: 0.9});
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.enPiston ||= new THREE.MeshStandardMaterial({color: '#d2d4d6', roughness: 0.42, metalness: 0.75, envMapIntensity: 0.6});
  M.enGasket ||= new THREE.MeshStandardMaterial({color: '#5a5f66', roughness: 0.8, metalness: 0.3});
  M.enShield ||= new THREE.MeshStandardMaterial({color: '#9a9ea3', roughness: 0.6, metalness: 0.6});
  // the head and covers fade to glass with the housings (truck.js drives every HOUSE material)
  HOUSE.head ||= new THREE.MeshStandardMaterial({color: '#b5b9bf', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55});
  HOUSE.cover ||= new THREE.MeshStandardMaterial({color: '#2a2c30', roughness: 0.75, metalness: 0.25});
  for (const m of [HOUSE.head, HOUSE.cover]) m.userData.solid ||= {color: m.color.clone(), opacity: 1};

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
  const tube = (parent, pts, r, mat, seg = 8, closed = false) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), closed, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, Math.max(24, pts.length * 8), r, seg, closed), mat);
  };
  const box = (parent, w, h, d, mat, x, y, z, cast = true) => place(add(parent, new THREE.BoxGeometry(w, h, d), mat, cast), x, y, z);
  const hexY = (parent, r, len) => add(parent, cylY(r, len, r, 6), M.steelDark);
  const hexZ = (parent, r, len) => add(parent, cylZ(r, len, r, 6), M.steelDark);
  const hexX = (parent, r, len) => add(parent, cylX(r, len, 6), M.steelDark);
  const noPick = (g) => g.traverse((m) => m.isMesh && (m.userData.noPick = true));
  const flows = flowSet(root, M, aoSkip);
  /** a group at (x, y, z) that update() turns about z at `rate` times the crank */
  const spins = [];
  const spin = (parent, x, y, z, rate) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    spins.push({g, rate});
    return g;
  };
  /** a belt round circles [{x, y, r}] listed counter-clockwise (seen from the front), in the plane z */
  const beltPath = (cs, z) => {
    const n = cs.length;
    const pts = [];
    const tan = (i, j) => {
      const a = cs[i];
      const b = cs[j];
      const th = Math.atan2(b.y - a.y, b.x - a.x);
      return th - Math.acos(Math.max(-1, Math.min(1, (a.r - b.r) / Math.hypot(b.x - a.x, b.y - a.y))));
    };
    for (let i = 0; i < n; i++) {
      const c = cs[i];
      const aIn = tan((i + n - 1) % n, i);
      let aOut = tan(i, (i + 1) % n);
      while (aOut < aIn) aOut += TAU;
      const k = Math.max(3, Math.ceil((aOut - aIn) / 0.2));
      for (let s = 0; s <= k; s++) {
        const a = aIn + ((aOut - aIn) * s) / k;
        pts.push([c.x + c.r * Math.cos(a), c.y + c.r * Math.sin(a), z]);
      }
    }
    return pts;
  };

  // ============================================================ the geometry that places everything
  const CY = L.crankY; // the crank axis, y 0.60
  const ZF = L.blockFront; // 1.62, the block's front face (the timing case bolts here)
  const ZR = L.blockRear; // 1.02, the flywheel face
  const PH = [0, Math.PI, Math.PI, 0]; // the throws: 1 and 4 up together
  const FIRE = [0, 1.5 * Math.PI, 0.5 * Math.PI, Math.PI]; // firing TDC of cylinders 1..4 (order 1-3-4-2)
  const JZ = [1.585, 1.426, 1.32, 1.214, 1.08]; // the five main (and cam) journals, front to rear
  const HEAD_Y0 = deck + 0.003; // over the gasket
  const HEAD_Y1 = 1.0; // the head's top: cam caps and cover above
  const CAM_Y = 1.031; // the cam axis
  const COVER_Y1 = 1.07;
  const ZB = 1.685; // the timing belt's plane, ahead of the timing case
  const ZC = 1.706; // the timing covers
  const ZV = 1.76; // the V-belt's plane (fan and alternator)
  const WP = {x: 0, y: 0.78}; // the water pump's axis: the fan turns on it
  const ALT = {x: 0.27, y: 0.52}; // the alternator's axis, right and low
  const INJ = {x: -0.2, y: 0.8}; // the injection pump's axis, left
  const FAN_Z = 1.9;
  const valveZ = (i, k) => CZ[i] + (k ? -0.026 : 0.026); // k 0 intake (front), 1 exhaust (rear)
  const yPanB = CY - 0.2; // the pan's bottom face

  // ============================================================ the pan, strainer, drain, oil
  {
    const op = part('oilPan', root, [0, -0.5, 0], [0.15, yPanB + 0.07, 1.32]);
    box(op, 0.28, 0.14, 0.5, HOUSE.block, 0, yPanB + 0.07, 1.32); // the pan, z 1.07..1.57
    box(op, 0.3, 0.003, 0.52, M.enGasket, 0, yPanB + 0.1415, 1.32); // its gasket on the block's rail
    for (const z of [1.1, 1.2, 1.32, 1.44, 1.54]) for (const sx of [-1, 1]) place(hexY(op, 0.005, 0.006), sx * 0.148, yPanB + 0.137, z); // the flange bolts
    const os = part('oilStrainer', root, [0, -0.3, 0], [0, yPanB + 0.05, 1.25]);
    place(add(os, cylY(0.006, 0.1), M.steel), 0, yPanB + 0.075, 1.25); // the pick-up pipe up into the pump passage
    place(add(os, cylY(0.034, 0.012), M.steel), 0, yPanB + 0.016, 1.25); // the strainer's bell
    place(add(os, cylY(0.03, 0.002), M.kFrame), 0, yPanB + 0.009, 1.25); // the mesh
    place(add(os, ringZ(0.0, 0.016, 0.002, 16), M.enGasket), 0, yPanB + 0.126, 1.25).rotation.x = Math.PI / 2; // the gasket at the block
    const dr = part('oilDrain', root, [0, -0.62, 0], [-0.07, yPanB - 0.03, 1.12]);
    place(hexY(dr, 0.0085, 0.012), -0.07, yPanB - 0.006, 1.12);
    place(add(dr, cylY(0.012, 0.002), M.brass), -0.07, yPanB - 0.001, 1.12);
    const eo = part('engineOil', root, [0, -0.42, 0], [0, yPanB + 0.04, 1.32]);
    box(eo, 0.27, 0.075, 0.49, M.oil, 0, yPanB + 0.042, 1.32, false);
    noPick(eo);
  }

  // ============================================================ the block: a glass-able iron shell, the liners, plugs, drain cock
  {
    const blockH = deck - (CY - 0.06);
    const bl = part('block', root, [0, 0, 0], [0.16, CY + 0.1, 1.3]);
    box(bl, 0.3, blockH, ZF - ZR, HOUSE.block, 0, (deck + CY - 0.06) / 2, (ZF + ZR) / 2);
    for (const z of CZ) {
      const liner = add(bl, new THREE.CylinderGeometry(E.bore / 2 + 0.003, E.bore / 2 + 0.003, E.r * 2 + 0.1, 32, 1, true), M.glass, false);
      liner.position.set(0, deck - (E.r + 0.05), z);
      liner.renderOrder = 3;
      aoSkip.push(liner);
    }
    // the water drain cock on the right face, low and aft; the tight plugs of the water jacket on both faces
    place(add(bl, cylX(0.011, 0.02, 12), M.brass), 0.16, CY + 0.08, 1.1);
    place(add(bl, cylY(0.004, 0.02, 0.004, 8), M.brass), 0.166, CY + 0.07, 1.1); // the cock's drain nipple
    for (const z of [1.14, 1.3, 1.46]) place(add(bl, cylX(0.015, 0.004, 20), M.steelDark), -0.151, deck - 0.07, z); // left: tight plugs No.2
    for (const z of [1.2, 1.4]) place(add(bl, cylX(0.015, 0.004, 20), M.steelDark), 0.151, deck - 0.07, z); // right
    for (const sx of [-1, 1]) place(add(bl, cylY(0.0045, 0.012), M.steel), sx * 0.12, deck + 0.004, sx > 0 ? 1.58 : 1.07); // the head set dowels
  }

  // ============================================================ crank, main bearings, thrust washers, rear seal, end plate
  let crankG;
  {
    const cr = part('crankshaft', root, [0, -0.12, 0], [0, CY, 1.55]);
    crankG = spin(cr, 0, CY, 0, 1);
    const webGeo = new THREE.ExtrudeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(-0.034, -0.02);
        s.absarc(0, -0.02, 0.05, Math.PI, 0, false);
        s.lineTo(0.022, E.r);
        s.absarc(0, E.r, 0.022, 0, Math.PI, false);
        s.closePath();
        return s;
      })(),
      {depth: 0.016, bevelEnabled: false},
    );
    webGeo.translate(0, 0, -0.008);
    CZ.forEach((z, i) => {
      for (const dz of [-0.022, 0.022]) {
        const w = add(crankG, webGeo, M.steel);
        w.position.z = z + dz;
        w.rotation.z = -PH[i];
      }
      const pin = add(crankG, cylZ(0.024, 0.03, 0.024, 20), M.steel);
      pin.position.set(E.r * Math.sin(PH[i]), E.r * Math.cos(PH[i]), z);
    });
    JZ.forEach((z, i) => place(add(crankG, cylZ(0.03, i === 0 ? 0.05 : i === 4 ? 0.06 : 0.04, 0.03, 20), M.steel), 0, 0, z)); // the five main journals
    place(add(crankG, cylZ(0.052, 0.022, 0.052, 32), M.steel), 0, 0, ZR + 0.011); // the rear flange the flywheel bolts to
    for (let k = 0; k < 8; k++) place(add(crankG, cylZ(0.005, 0.016, 0.005, 8), M.steelDark), 0.038 * Math.sin((k / 8) * TAU), 0.038 * Math.cos((k / 8) * TAU), ZR + 0.002); // the flywheel bolts' heads
    place(add(crankG, cylZ(0.02, 0.16, 0.02, 16), M.steel), 0, 0, ZF + 0.06); // the nose, through the pump and the pulleys
    place(add(crankG, new THREE.BoxGeometry(0.006, 0.006, 0.05), M.steelDark), 0, 0.021, ZF + 0.08); // the keys
    const mb = part('mainBearings', root, [0, -0.3, 0], [0, CY - 0.05, 1.32]);
    for (const z of JZ) {
      box(mb, 0.082, 0.032, 0.036, M.iron, 0, CY - 0.028, z); // the cap
      for (const sx of [-1, 1]) {
        place(add(mb, cylY(0.0045, 0.075), M.steel), sx * 0.03, CY - 0.0135, z);
        place(hexY(mb, 0.0065, 0.005), sx * 0.03, CY - 0.0465, z);
      }
      place(add(mb, ringZ(0.0305, 0.034, 0.036, 24), M.brass), 0, CY, z); // the shells
    }
    const tw = part('thrustWasher', root, [0, -0.3, 0.12], [0.05, CY, 1.32]);
    for (const dz of [-0.022, 0.022]) place(add(tw, ringZ(0.031, 0.044, 0.0025, 32), M.brass), 0, CY, 1.32 + dz);
    const rs = part('rearSeal', root, [0, 0, -0.32], [0, CY + 0.1, ZR + 0.03]);
    place(add(rs, ringZ(0.0525, 0.058, 0.008, 40), M.rubber), 0, CY, ZR + 0.026); // the lip seal on the flange
    place(add(rs, ringZ(0.058, 0.09, 0.01, 40), M.aluDark), 0, CY, ZR + 0.027); // the retainer
    place(add(rs, ringZ(0.058, 0.09, 0.002, 40), M.enGasket), 0, CY, ZR + 0.033); // its gasket to the block
    for (let k = 0; k < 6; k++) place(hexZ(rs, 0.005, 0.005), 0.08 * Math.sin((k / 6) * TAU + 0.3), 0.08 * Math.cos((k / 6) * TAU + 0.3), ZR + 0.0195);
    const ep = part('endPlate', root, [0, 0, -0.5], [0.12, CY + 0.2, ZR]);
    place(add(ep, ringZ(0.095, 0.21, 0.006, 48), M.steelDark), 0, CY, ZR + 0.003); // the plate between block and bell
    box(ep, 0.3, 0.09, 0.006, M.steelDark, 0, CY - 0.2, ZR + 0.003); // its lower skirt
    place(add(ep, ringZ(0.0, 0.02, 0.006, 16), M.rubber), 0, CY - 0.235, ZR + 0.003); // the dust seal at the bottom
  }

  // ============================================================ rods, pistons, rings, oil nozzles
  const pistons = [];
  {
    const cr = part('conRods', root, [0, 0.1, 0], [0.03, CY + 0.12, 1.479]);
    const pg = part('pistons', root, [0, 0.3, 0], [0, deck - 0.03, 1.479]);
    const rings = part('pistonRings', root, [0, 0.3, 0], [0.05, deck - 0.01, 1.373]);
    void rings;
    CZ.forEach((z, i) => {
      const rod = new THREE.Group();
      cr.add(rod);
      const beam = add(rod, new THREE.BoxGeometry(0.018, 1, 0.012), M.steelDark); // scaled to the rod's length each frame
      const big = add(rod, cylZ(0.031, 0.024, 0.031, 20), M.steelDark);
      const shell = add(rod, ringZ(0.0245, 0.027, 0.022, 20), M.brass);
      const small = add(rod, cylZ(0.016, 0.02, 0.016, 16), M.steelDark);
      const bolts = [-1, 1].map((s) => place(add(rod, cylY(0.004, 0.05), M.steel), s * 0.018, 0, 0));
      const nuts = [-1, 1].map((s) => place(hexY(rod, 0.006, 0.006), s * 0.018, 0, 0));
      const p = new THREE.Group();
      pg.add(p);
      p.position.z = z;
      place(add(p, cylY(E.bore / 2 - 0.0025, 0.062), M.enPiston), 0, 0.018, 0); // the body, pin at y 0
      place(add(p, cylY(E.bore / 2 - 0.008, 0.012), M.enPiston), 0, 0.055, 0); // the crown with its bowl rim
      place(add(p, cylX(0.014, 0.08, 16), M.steel), 0, 0, 0); // the pin
      for (const s of [-1, 1]) place(add(p, ringZ(0.014, 0.017, 0.002, 16), M.steelDark), s * 0.041, 0, 0).rotation.y = Math.PI / 2; // the snap rings
      for (const [dy, w] of [[0.045, 0.0025], [0.037, 0.0025], [0.028, 0.004]]) {
        const rg = place(add(p, ringZ(E.bore / 2 - 0.0035, E.bore / 2 - 0.0005, w, 40), M.steel), 0, dy, 0);
        rg.rotation.x = Math.PI / 2;
        rg.userData.part = 'e:pistonRings';
      }
      pistons.push({pg: p, rod, beam, big, shell, small, bolts, nuts, z, ph: PH[i]});
    });
  }

  // ============================================================ the front: timing case with the oil pump, crank pulleys, mounts
  let pumpRotor;
  {
    const tc = part('timingCase', root, [0, 0, 0.15], [0.1, CY + 0.15, ZF + 0.01]);
    box(tc, 0.3, deck - 0.45 - 0.0, 0.012, HOUSE.block, 0, (deck + 0.45) / 2, ZF + 0.006); // the case plate on the block's front face
    place(add(tc, cylZ(0.07, 0.03, 0.07, 40), HOUSE.block), 0, CY, ZF + 0.027); // the pump boss round the nose
    place(add(tc, ringZ(0.02, 0.028, 0.006, 24), M.rubber), 0, CY, ZF + 0.048); // the front crank seal in the cover
    const op = part('oilPump', root, [0, 0, 0.3], [0.04, CY - 0.02, ZF + 0.04]);
    place(add(op, cylZ(0.072, 0.006, 0.072, 40), M.alu), 0, CY, ZF + 0.045); // the cover plate
    pumpRotor = spin(op, 0, CY, ZF + 0.027, 1);
    add(pumpRotor, cylZ(0.021, 0.022, 0.021, 4), M.steel); // the inner rotor, four lobes
    place(add(op, ringZ(0.038, 0.055, 0.022, 5), M.steelDark), 0, CY, ZF + 0.027).position.x = 0.004; // the outer rotor, five lobes, offset
    place(add(op, cylY(0.008, 0.03, 0.008, 12), M.steelDark), 0.055, CY - 0.07, ZF + 0.03); // the relief valve plug under the boss
    place(hexY(op, 0.011, 0.006), 0.055, CY - 0.088, ZF + 0.03);
    for (let k = 0; k < 6; k++) place(hexZ(op, 0.004, 0.005), 0.064 * Math.sin((k / 6) * TAU), CY + 0.064 * Math.cos((k / 6) * TAU), ZF + 0.05);
    const tp = part('crankTimingPulley', root, [0, 0, 0.4], [0.06, CY, ZB]);
    const tpG = spin(tp, 0, CY, ZB, 1);
    add(tpG, gearGeo(22, 0.036, 0.026, 0.02, 0, 0.0008), M.steel);
    place(add(tpG, ringZ(0.021, 0.046, 0.002, 36), M.steelDark), 0, 0, 0.016); // the belt guide plate ahead of the pulley
    place(add(tpG, new THREE.BoxGeometry(0.006, 0.005, 0.02), M.steelDark), 0, 0.022, 0.0); // the key
    const cp = part('crankPulley', root, [0, 0, 0.62], [0.09, CY, ZV - 0.02]);
    const cpG = spin(cp, 0, CY, ZV - 0.025, 1);
    add(cpG, cylZ(0.074, 0.05, 0.074, 48), M.iron); // the body, z 1.71..1.76
    for (const dz of [-0.022, -0.007, 0.007, 0.022]) place(add(cpG, ringZ(0.074, 0.08, 0.004, 48), M.iron), 0, 0, dz); // the groove flanges: two V-grooves
    place(hexZ(cpG, 0.012, 0.012), 0, 0, 0.031); // the pulley bolt
    place(add(cpG, ringZ(0.012, 0.022, 0.003, 20), M.steel), 0, 0, 0.026); // its washer
    const mt = part('mounts', root, [0, -0.45, 0], [0.3, 0.52, 1.3]);
    for (const sx of [-1, 1]) {
      bar(mt, [sx * 0.15, CY + 0.03, 1.3], [sx * 0.27, CY - 0.03, 1.3], 0.016, M.iron, 8); // the bracket arm from the block's side
      box(mt, 0.07, 0.006, 0.08, M.iron, sx * 0.27, CY - 0.047, 1.3); // its foot
      place(add(mt, cylY(0.034, 0.045, 0.034, 24), M.rubber), sx * 0.27, CY - 0.0725, 1.3); // the insulator
      box(mt, 0.09, 0.006, 0.1, M.frame, sx * 0.3, CY - 0.098, 1.3); // the frame pedestal's top
      box(mt, L.railX - 0.035 - 0.26, 0.05, 0.08, M.frame, sx * ((L.railX - 0.035 + 0.26) / 2), CY - 0.126, 1.3); // the pedestal to the rail
      place(hexY(mt, 0.007, 0.008), sx * 0.27, CY - 0.04, 1.3); // the through bolt's head
    }
  }

  // ============================================================ the head: gasket, head, bolts, swirl chambers, valve train, cam, cover
  const valves = []; // {g: valve group, lifter, retainer, spring, len, peak}
  let camG;
  const SPR_Y0 = deck + 0.062; // the valve springs' seats
  const SPR_LEN = 0.048; // their free length in the model
  const headZ0 = ZR + 0.01;
  const headZ1 = ZF - 0.01;
  const headZc = (headZ0 + headZ1) / 2;
  const headLen = headZ1 - headZ0;
  {
    const hg = part('headGasket', root, [0, 0.4, 0], [0.16, deck, 1.3]);
    box(hg, 0.31, 0.003, headLen, M.enGasket, 0, deck + 0.0015, headZc);
    const hd = part('head', root, [0, 0.55, 0], [0.12, 0.95, 1.3]);
    box(hd, 0.31, 0.94 - HEAD_Y0, headLen, HOUSE.head, 0, (HEAD_Y0 + 0.94) / 2, headZc); // the lower body: ports, chambers, guides
    box(hd, 0.2, HEAD_Y1 - 0.94, headLen, HOUSE.head, 0, (0.94 + HEAD_Y1) / 2, headZc); // the upper body: lifter bores, cam bearings
    box(hd, 0.2, 0.025, 0.012, HOUSE.head, 0, HEAD_Y1 + 0.0125, headZ0 + 0.006); // the rear wall the semicircular plug sits in
    place(add(hd, cylZ(0.016, 0.012, 0.016, 20), M.rubber), 0, HEAD_Y1 + 0.012, headZ0 + 0.006); // the semicircular plug (reads as a round one)
    for (const z of [1.14, 1.3, 1.46]) place(add(hd, cylX(0.012, 0.004, 20), M.steelDark), 0.156, 0.9, z); // tight plugs on the right face
    for (const z of [1.2, 1.4]) place(add(hd, cylX(0.012, 0.004, 20), M.steelDark), -0.156, 0.875, z); // and the left
    const hb = part('headBolts', root, [0, 0.8, 0], [0.12, 1.02, 1.3]);
    const bolt = (x, z, long) => {
      place(add(hb, cylY(0.006, long ? 0.15 : 0.13), M.steel), x, deck + (long ? 0.085 : 0.075), z);
      place(hexY(hb, 0.0095, 0.008), x, deck + (long ? 0.164 : 0.144), z);
    };
    for (const z of JZ) for (const sx of [-1, 1]) bolt(sx * 0.055, z, false); // No.1: ten down the middle rows
    for (const z of [JZ[1], JZ[3]]) for (const sx of [-1, 1]) bolt(sx * 0.118, z, false); // No.1: four more outboard
    for (const z of [JZ[0], JZ[4]]) for (const sx of [-1, 1]) bolt(sx * 0.118, z, true); // No.2: the four long ones at the ends
    const sc = part('swirlChambers', root, [-0.25, 0.3, 0], [-0.04, 0.9, 1.3]);
    for (const z of CZ) {
      place(add(sc, new THREE.SphereGeometry(0.02, 20, 14), M.steelDark), -0.038, deck + 0.026, z); // the chamber insert in the head's bottom
      place(add(sc, cylY(0.012, 0.006), M.steelDark), -0.038, deck + 0.003, z); // its throat to the bore
      place(add(sc, ringZ(0.012, 0.02, 0.001, 20), M.brass), -0.038, deck + 0.007, z).rotation.x = Math.PI / 2; // the shim
      place(add(sc, cylY(0.002, 0.01), M.steel), -0.02, deck + 0.01, z); // the locating pin
    }
    const vg = part('valveGuides', root, [0, 0.7, 0], [0.02, 0.93, 1.3]);
    const iv = part('intakeValves', root, [0.1, 0.8, 0], [0.02, 0.93, 1.479]);
    const ev = part('exhaustValves', root, [0.1, 0.8, 0], [0.02, 0.93, 1.427]);
    const vs = part('valveSprings', root, [0, 0.95, 0], [0.02, 0.96, 1.3]);
    const rt = part('retainers', root, [0, 1.05, 0], [0.02, 0.985, 1.3]);
    const lf = part('lifters', root, [0, 1.15, 0], [0.02, 1.0, 1.3]);
    CZ.forEach((zc, i) => {
      for (const k of [0, 1]) {
        const z = valveZ(i, k);
        const x = 0.015;
        place(add(vg, cylY(0.0075, 0.05), M.iron), x, deck + 0.065, z);
        const g = new THREE.Group();
        (k ? ev : iv).add(g);
        place(add(g, cylY(0.004, 0.115), M.steel), x, deck + 0.0575, z); // the stem
        place(add(g, cylY(k ? 0.0165 : 0.0195, 0.0025, k ? 0.013 : 0.015), M.steel), x, deck + 0.00125, z); // the head
        place(add(g, cylY(0.0055, 0.004), M.steelDark), x, deck + 0.1165, z); // the tip the lifter sits on
        const sg = new THREE.Group();
        vs.add(sg);
        sg.position.set(x, SPR_Y0, z);
        add(sg, helixY(0.013, 0.0022, 7, SPR_LEN), M.clSpring, false);
        place(add(vs, ringZ(0.0045, 0.016, 0.002, 20), M.steel), x, SPR_Y0 - 0.001, z).rotation.x = Math.PI / 2; // the seat washer
        place(add(vs, cylY(0.006, 0.008, 0.0055), M.rubber), x, SPR_Y0 + 0.003, z); // the stem seal on the guide's top
        const r = place(add(rt, ringZ(0.0045, 0.0145, 0.004, 20), M.steel), x, SPR_Y0 + SPR_LEN + 0.002, z);
        r.rotation.x = Math.PI / 2;
        const kp = place(add(rt, cylY(0.0065, 0.007, 0.0045), M.steelDark), x, SPR_Y0 + SPR_LEN + 0.0065, z); // the keepers, read as a cone
        const lift = place(add(lf, cylY(0.0165, 0.03), M.enPiston), x, HEAD_Y1 + 0.0, z); // the bucket, y 0.985..1.015
        const shim = place(add(lf, cylY(0.012, 0.003), M.steelDark), x, HEAD_Y1 + 0.0165, z); // the adjusting shim on top
        const peak = FIRE[i] + (k ? 1.5 * Math.PI : 2.5 * Math.PI); // exhaust peaks 270° after firing TDC, intake 450°
        valves.push({g, lifter: lift, shim, retainer: r, keeper: kp, spring: sg, x, z, peak});
      }
    });
    // the camshaft: journals at the five caps, a lobe over every lifter set to its valve's timing, nose to the pulley
    const cs = part('camshaft', root, [0, 1.3, 0], [0, CAM_Y, 1.55]);
    camG = spin(cs, 0.015, CAM_Y, 0, 0.5);
    place(add(camG, cylZ(0.0115, headZ1 + 0.05 - (headZ0 + 0.02), 0.0115, 16), M.steel), 0, 0, (headZ0 + 0.02 + headZ1 + 0.05) / 2);
    for (const z of JZ) place(add(camG, cylZ(0.0155, 0.028, 0.0155, 24), M.steel), 0, 0, z);
    for (const v of valves) {
      const psi = Math.PI - v.peak / 2; // the lobe points down (full lift) when the crank stands at the valve's peak
      const lobe = add(camG, cylZ(0.018, 0.016, 0.018, 24), M.steel);
      lobe.position.set(0.007 * Math.sin(psi), 0.007 * Math.cos(psi), v.z);
    }
    place(add(camG, new THREE.BoxGeometry(0.005, 0.005, 0.02), M.steelDark), 0, 0.012, headZ1 + 0.065); // the woodruff key
    const cc = part('camCaps', root, [0, 1.42, 0], [0.015, CAM_Y + 0.02, 1.32]);
    for (const z of JZ) {
      box(cc, 0.05, 0.03, 0.028, M.alu, 0.015, CAM_Y + 0.004, z);
      place(add(cc, ringZ(0.0157, 0.019, 0.028, 24), M.brass), 0.015, CAM_Y, z); // the bearing
      for (const sx of [-1, 1]) {
        place(add(cc, cylY(0.004, 0.04), M.steel), 0.015 + sx * 0.019, CAM_Y + 0.0, z);
        place(hexY(cc, 0.006, 0.005), 0.015 + sx * 0.019, CAM_Y + 0.0215, z);
      }
    }
    const cl = part('camSeal', root, [0, 1.3, 0.25], [0.015, CAM_Y, headZ1 + 0.02]);
    place(add(cl, ringZ(0.0115, 0.017, 0.008, 24), M.rubber), 0.015, CAM_Y, headZ1 + 0.012);
    place(add(cl, ringZ(0.017, 0.04, 0.01, 32), M.aluDark), 0.015, CAM_Y, headZ1 + 0.011); // the retainer on the head's front
    place(add(cl, ringZ(0.017, 0.04, 0.002, 32), M.enGasket), 0.015, CAM_Y, headZ1 + 0.005);
    for (const sx of [-1, 1]) place(hexZ(cl, 0.004, 0.005), 0.015 + sx * 0.032, CAM_Y, headZ1 + 0.018);
    const cpu = part('camPulley', root, [0, 1.3, 0.45], [0.015, CAM_Y + 0.05, ZB]);
    const cpuG = spin(cpu, 0.015, CAM_Y, ZB, 0.5);
    add(cpuG, gearGeo(44, 0.07, 0.026, 0.04, 0, 0.0008), M.steel);
    place(add(cpuG, cylZ(0.04, 0.03, 0.04, 32), M.steel), 0, 0, 0);
    place(hexZ(cpuG, 0.009, 0.01), 0, 0, 0.02); // the bolt
    place(add(cpuG, ringZ(0.009, 0.02, 0.003, 20), M.steel), 0, 0, 0.0155);
    // the cover over the cam, its gasket, the two cap nuts on their studs; filler cap; the ventilation hose to the intake
    const cv = part('camCover', root, [0, 1.6, 0], [0, COVER_Y1, 1.3]);
    box(cv, 0.15, COVER_Y1 - HEAD_Y1 - 0.004, headLen - 0.04, HOUSE.cover, 0, (HEAD_Y1 + 0.004 + COVER_Y1) / 2, headZc);
    box(cv, 0.16, 0.004, headLen - 0.03, M.enGasket, 0, HEAD_Y1 + 0.002, headZc);
    for (const z of [1.15, 1.5]) {
      place(add(cv, cylY(0.003, 0.012), M.steel), 0.0, COVER_Y1 + 0.006, z); // the studs' ends
      place(hexY(cv, 0.0065, 0.009), 0.0, COVER_Y1 + 0.0045, z); // the cap nuts
      place(add(cv, ringZ(0.004, 0.01, 0.002, 16), M.rubber), 0, COVER_Y1 + 0.001, z).rotation.x = Math.PI / 2; // their seal washers
    }
    const fc = part('oilFiller', root, [0, 1.8, 0], [0, COVER_Y1 + 0.03, 1.15]); // at the cover's rear end, on the centre line (owners' photographs)
    place(add(fc, cylY(0.02, 0.012), M.iron), 0, COVER_Y1 + 0.006, 1.15); // the neck
    place(add(fc, cylY(0.027, 0.014, 0.025), M.rubber), 0, COVER_Y1 + 0.019, 1.15); // the cap
    place(add(fc, ringZ(0.019, 0.024, 0.002, 20), M.enGasket), 0, COVER_Y1 + 0.012, 1.15).rotation.x = Math.PI / 2;
    const vh = part('ventHose', root, [-0.1, 1.2, 0], [-0.15, 1.12, 1.4]);
    place(add(vh, cylY(0.011, 0.02, 0.011, 16), M.iron), -0.04, COVER_Y1 + 0.01, 1.36); // the separator's outlet on the cover
    tube(vh, [[-0.04, COVER_Y1 + 0.02, 1.36], [-0.08, 1.11, 1.4], [-0.2, 1.11, 1.45], [-0.3, 1.095, 1.45]], 0.0075, M.kHose); // to the air hose ahead of the elbow
    for (const p of [[-0.04, COVER_Y1 + 0.022, 1.36], [-0.29, 1.096, 1.45]]) place(add(vh, ringZ(0.0075, 0.0105, 0.006, 16), M.steelDark), ...p).rotation.x = Math.PI / 2;
    // the dipstick: guide tube up the block's left face behind the injection pump, its support on the manifold, the handle by the firewall (owners' photographs: left rear)
    const ds = part('dipstick', root, [-0.3, 0.3, 0], [-0.19, 0.97, 1.08]);
    const gTop = 0.97;
    const gBot = CY + 0.1;
    const guide = place(add(ds, cylY(0.005, gTop - gBot, 0.005, 10), M.steel), -0.175, (gTop + gBot) / 2, 1.08);
    guide.rotation.z = 0.1;
    place(add(ds, new THREE.TorusGeometry(0.014, 0.003, 8, 20), M.rubber), -0.2, gTop + 0.016, 1.08);
    box(ds, 0.014, 0.03, 0.012, M.rubber, -0.199, gTop + 0.002, 1.08);
    box(ds, 0.03, 0.004, 0.012, M.steelDark, -0.19, 0.9, 1.08); // the support to the manifold's rear stud
    place(hexY(ds, 0.005, 0.005), -0.2, 0.904, 1.08);
  }

  // ============================================================ timing belt, idlers, covers; injection pump, pulley, pipes, nozzles, glow plugs
  let injG;
  const idlers = [];
  {
    const circles = [
      {x: 0, y: CY, r: 0.038}, // the crank timing pulley
      {x: 0.11, y: 0.83, r: 0.031}, // idler No.2, right
      {x: 0.015, y: CAM_Y, r: 0.072}, // the cam pulley
      {x: INJ.x, y: INJ.y, r: 0.072}, // the injection pump pulley, left
      {x: -0.11, y: 0.6, r: 0.031}, // idler No.1, the tensioner, lower left
    ];
    const tb = part('timingBelt', root, [0, 0, 0.5], [-0.17, 0.7, ZB]);
    tube(tb, beltPath(circles, ZB), 0.0055, M.stBelt, 6, true);
    const i1 = part('idler1', root, [-0.2, 0, 0.5], [-0.11, 0.55, ZB]);
    const i1G = spin(i1, -0.11, 0.6, ZB, 1.2);
    add(i1G, cylZ(0.03, 0.026, 0.03, 32), M.steel);
    idlers.push(i1G);
    place(add(i1, cylZ(0.012, 0.03, 0.012, 16), M.steelDark), -0.11, 0.6, ZB - 0.02); // the idler's pivot boss
    box(i1, 0.016, 0.07, 0.01, M.iron, -0.14, 0.565, ZB - 0.02); // the tensioner arm down to its pivot
    place(add(i1, cylZ(0.006, 0.012, 0.006, 12), M.steelDark), -0.14, 0.53, ZB - 0.02); // the pivot bolt
    (() => {
      // the tension spring from the arm to its bracket on the case
      const A = new V3(-0.125, 0.6, ZB - 0.03);
      const B = new V3(-0.19, 0.62, ZB - 0.03);
      const d = B.clone().sub(A);
      const s = add(i1, helixY(0.005, 0.0012, 10, d.length()), M.clSpring, false);
      s.position.copy(A);
      s.quaternion.setFromUnitVectors(Y, d.normalize());
      box(i1, 0.012, 0.02, 0.006, M.steelDark, -0.195, 0.62, ZB - 0.03); // the spring bracket
    })();
    const i2 = part('idler2', root, [0.2, 0, 0.5], [0.11, 0.86, ZB]);
    const i2G = spin(i2, 0.11, 0.83, ZB, 1.2);
    add(i2G, cylZ(0.03, 0.026, 0.03, 32), M.steel);
    idlers.push(i2G);
    place(hexZ(i2, 0.007, 0.008), 0.11, 0.83, ZB + 0.017);
    place(add(i2, cylZ(0.012, 0.03, 0.012, 16), M.steelDark), 0.11, 0.83, ZB - 0.02);
    const c1 = part('timingCover1', root, [0, 0, 0.7], [-0.25, 0.62, ZC]);
    box(c1, 0.45, 0.36, 0.012, HOUSE.cover, -0.075, 0.7, ZC); // the lower cover: crank, idlers, pump pulley
    box(c1, 0.45, 0.004, 0.012, M.enGasket, -0.075, 0.882, ZC);
    box(c1, 0.012, 0.03, 0.008, M.steel, 0.0, 0.5, ZC + 0.008); // the timing pointer at the pulley's rim
    for (const [x, y] of [[-0.29, 0.53], [-0.29, 0.87], [0.14, 0.53], [0.14, 0.87], [-0.075, 0.53], [-0.29, 0.7], [0.14, 0.7]]) place(hexZ(c1, 0.0045, 0.006), x, y, ZC + 0.008);
    const c2 = part('timingCover2', root, [0, 0, 0.85], [0.13, 1.05, ZC]);
    box(c2, 0.24, 0.25, 0.012, HOUSE.cover, 0.0, 1.005, ZC); // the upper cover: the cam pulley
    for (const [x, y] of [[-0.11, 1.12], [0.11, 1.12], [-0.11, 0.9], [0.11, 0.9]]) place(hexZ(c2, 0.0045, 0.006), x, y, ZC + 0.008);
    // the injection pump: body behind the timing case on the left, driven through the case by its pulley; stay to the block
    const ip = part('injPump', root, [-0.45, -0.05, 0], [INJ.x - 0.05, INJ.y, 1.42]);
    place(add(ip, cylZ(0.05, 0.17, 0.05, 32), M.alu), INJ.x, INJ.y, 1.435); // the pump body, z 1.35..1.52
    place(add(ip, cylZ(0.042, 0.07, 0.045, 32), M.aluDark), INJ.x, INJ.y, 1.315); // the distributor head at the rear
    box(ip, 0.1, 0.06, 0.08, M.alu, INJ.x, INJ.y + 0.07, 1.43); // the governor housing on top
    place(add(ip, cylZ(0.03, 0.1, 0.03, 24), M.aluDark), INJ.x, INJ.y, ZF - 0.05); // the drive hub through to the case
    place(add(ip, cylZ(0.056, 0.012, 0.056, 32), M.aluDark), INJ.x, INJ.y, 1.526); // the mounting flange on the case
    for (const [dx, dy] of [[0.04, 0.04], [-0.04, 0.04], [0, -0.05]]) place(hexZ(ip, 0.005, 0.006), INJ.x + dx, INJ.y + dy, 1.535);
    box(ip, 0.012, 0.14, 0.04, M.iron, -0.155, INJ.y - 0.08, 1.33); // the stay to the block's left face
    bar(ip, [-0.16, INJ.y - 0.02, 1.33], [INJ.x - 0.03, INJ.y - 0.045, 1.33], 0.006, M.steelDark, 8);
    for (const [k, z] of [[0, 1.3], [1, 1.33]]) place(add(ip, cylX(0.009, 0.02, 12), M.brass), INJ.x - 0.056, INJ.y + 0.03 + 0.02 * k, z); // the inlet and overflow unions on the left face
    box(ip, 0.03, 0.05, 0.004, M.steelDark, INJ.x + 0.035, INJ.y + 0.11, 1.44); // the throttle lever's stop plate
    const ipp = part('injPumpPulley', root, [-0.35, 0, 0.5], [INJ.x, INJ.y + 0.05, ZB]);
    injG = spin(ipp, INJ.x, INJ.y, ZB, 0.5);
    add(injG, gearGeo(44, 0.07, 0.026, 0.04, 0, 0.0008), M.steel);
    place(add(injG, cylZ(0.04, 0.03, 0.04, 32), M.steel), 0, 0, 0);
    place(hexZ(injG, 0.011, 0.012), 0, 0, 0.02); // the nut
    // the four pipes from the distributor head over the top to the nozzles, clamped in pairs
    const pp = part('injPipes', root, [-0.45, 0.35, 0], [-0.17, 1.03, 1.2]);
    CZ.forEach((zc, i) => {
      const a = ((i - 1.5) / 4) * Math.PI * 0.6; // the outlets fan out of the head's rear
      const P0 = [INJ.x + 0.036 * Math.sin(a), INJ.y + 0.036 * Math.cos(a), 1.285];
      const PP = [P0, [INJ.x + 0.045 * Math.sin(a), INJ.y + 0.03 + 0.045 * Math.cos(a), 1.27], [-0.19, 0.985, 1.27], [-0.165, 1.04, zc - 0.02], [-0.152, 1.045, zc]];
      tube(pp, PP, 0.003, M.steel, 6);
      flows.add('fuel', [[INJ.x, INJ.y, 1.3], ...PP, [-0.148, 1.0, zc], [-0.075, 0.9, zc], [-0.05, 0.885, zc]], {n: 9, r: 0.0032, speed: 0.3, phase: i * 0.25}); // pump head to the chamber
      place(hexZ(pp, 0.0055, 0.008), P0[0], P0[1], P0[2]); // the union at the head
    });
    for (const z of [1.42, 1.21]) box(pp, 0.008, 0.016, 0.012, M.rubber, -0.17, 1.03, z); // the clamps
    // the nozzles lean in from the left shoulder of the head toward the swirl chambers; glow plugs beside them
    const nz = part('nozzles', root, [-0.3, 0.7, 0], [-0.12, 1.0, 1.3]);
    const gp = part('glowPlugs', root, [-0.5, 0.5, 0], [-0.16, 0.97, 1.3]);
    const NZ_T = (zc) => [-0.148, 1.0, zc];
    const NZ_B = (zc) => [-0.075, 0.9, zc];
    for (const zc of CZ) {
      bar(nz, NZ_T(zc), NZ_B(zc), 0.011, M.steelDark, 16); // the holder body
      bar(nz, [-0.138, 0.985, zc], [-0.148, 1.0, zc], 0.014, M.steelDark, 6); // the retaining nut, hexagonal
      bar(nz, [-0.11, 0.945, zc], [-0.122, 0.962, zc], 0.015, M.steelDark, 6); // the ring packing nut at the head
      bar(nz, [-0.075, 0.9, zc], [-0.066, 0.887, zc], 0.006, M.steel, 10); // the nozzle tip in the chamber
      place(add(nz, cylZ(0.0045, 0.012, 0.0045, 10), M.steel), -0.152, 1.045, zc); // the pipe union on the top
      bar(nz, [-0.148, 1.0, zc], [-0.152, 1.045, zc], 0.0055, M.steelDark, 8);
      bar(gp, [-0.165, 0.952, zc - 0.035], [-0.09, 0.9, zc - 0.035], 0.0055, M.steelDark, 10); // the plug body
      bar(gp, [-0.165, 0.952, zc - 0.035], [-0.174, 0.958, zc - 0.035], 0.004, M.brass, 8); // the terminal
      place(hexY(gp, 0.0045, 0.004), -0.172, 0.961, zc - 0.035); // its nut
    }
    bar(gp, [-0.175, 0.962, CZ[0] - 0.035], [-0.175, 0.962, CZ[3] - 0.035], 0.0025, M.brass, 6); // the bus bar linking the four
    const lp = part('leakPipe', root, [-0.35, 0.85, 0], [-0.17, 1.06, 1.3]);
    tube(lp, [[-0.158, 1.05, CZ[0] + 0.01], [-0.158, 1.05, CZ[3] - 0.01]], 0.0035, M.steel, 6);
    for (const zc of CZ) place(add(lp, cylZ(0.006, 0.01, 0.006, 12), M.steelDark), -0.155, 1.05, zc); // the banjo unions
    const LK = [[-0.158, 1.05, CZ[3] - 0.012], [-0.2, 1.02, 1.12], [-0.255, 0.9, 1.22], [-0.258, 0.85, 1.28]];
    tube(lp, LK, 0.004, M.kHose, 6); // the return hose to the pump's overflow
    flows.add('ret', [[-0.158, 1.05, CZ[0] + 0.01], ...LK], {n: 10, r: 0.003, speed: 0.12});
    flows.add('fuel', [[-0.256, 0.83, 1.3], [-0.235, 0.81, 1.36], [-0.2, 0.8, 1.42], [INJ.x, INJ.y, 1.32]], {n: 6, r: 0.0032, speed: 0.12}); // into the pump's feed side
  }

  // ============================================================ manifolds, water pump, fan, V-belt, alternator, vacuum pump, starter, oil cooler and filter
  let fanG;
  let vacPort;
  {
    const im = part('intakeManifold', root, [-0.5, 0.15, 0], [-0.25, 0.97, 1.2]);
    box(im, 0.07, 0.07, 0.5, M.alu, -0.235, 0.935, 1.32); // the log, x -0.27..-0.2, y 0.9..0.97
    for (const zc of CZ) place(add(im, cylX(0.017, 0.05, 16), M.alu), -0.18, 0.92, zc); // the runners to the head
    box(im, 0.003, 0.06, 0.5, M.enGasket, -0.1565, 0.92, 1.32); // the gasket on the head's left face
    tube(im, [[-0.235, 0.95, 1.5], [-0.235, 1.0, 1.5], [-0.25, 1.04, 1.5], [-0.28, 1.06, 1.495], [-0.3, 1.06, 1.49]], 0.03, M.alu, 16); // the inlet elbow on the front end, turning out to the air hose (owners' photographs)
    place(add(im, ringZ(0.03, 0.034, 0.006, 24), M.alu), -0.295, 1.06, 1.49).rotation.y = Math.PI / 2; // its lip
    for (const z of [1.1, 1.54]) place(add(im, cylX(0.004, 0.02, 8), M.steel), -0.27, 0.95, z); // the studs
    const em = part('exhaustManifold', root, [0.5, 0.15, 0], [0.22, 0.95, 1.2]);
    for (const zc of CZ) place(add(em, cylX(0.02, 0.06, 16), M.iron), 0.185, 0.9, zc); // the runners
    place(add(em, cylZ(0.026, 0.38, 0.026, 20), M.iron), 0.215, 0.9, 1.32); // the log, z 1.13..1.51
    place(add(em, cylY(0.026, 0.1, 0.03), M.iron), 0.225, 0.84, 1.25); // the collector down
    box(em, 0.09, 0.008, 0.07, M.iron, 0.225, 0.786, 1.25); // the flange to the exhaust pipe
    for (const [dx, dz] of [[-0.035, 0.02], [0.035, 0.02], [0, -0.028]]) place(add(em, cylY(0.004, 0.02), M.steel), 0.225 + dx, 0.775, 1.25 + dz); // the three studs
    bar(em, [0.225, 0.78, 1.25], [0.28, 0.62, 1.1], 0.024, M.iron, 16); // the front exhaust pipe's first run (group 1702 not read)
    box(em, 0.003, 0.06, 0.5, M.enGasket, 0.1565, 0.9, 1.32); // the gasket
    box(em, 0.09, 0.003, 0.42, M.enShield, 0.21, 0.94, 1.32); // the heat insulator over the log
    box(em, 0.003, 0.04, 0.42, M.enShield, 0.255, 0.92, 1.32);
    for (const z of [1.1, 1.54]) place(add(em, cylX(0.005, 0.02, 8), M.steel), 0.165, 0.9, z); // the studs
    // the water pump on the case, inside the timing belt's loop; its pulley and the fan ahead of the covers
    const wp = part('waterPump', root, [0.3, 0, 0.5], [WP.x + 0.05, WP.y, ZF + 0.04]);
    box(wp, 0.13, 0.13, 0.008, M.aluDark, WP.x, WP.y, ZF + 0.016); // the flange on the case
    box(wp, 0.13, 0.13, 0.002, M.enGasket, WP.x, WP.y, ZF + 0.011); // its gasket
    place(add(wp, cylZ(0.045, 0.06, 0.04, 32), M.aluDark), WP.x, WP.y, ZF + 0.05); // the body, z 1.64..1.70
    bar(wp, [WP.x + 0.03, WP.y - 0.02, ZF + 0.03], [0.12, 0.69, ZF + 0.03], 0.02, M.aluDark, 16); // the inlet casting down to the right inside the belt case
    bar(wp, [0.12, 0.69, ZF + 0.03], [0.2, 0.64, ZF + 0.044], 0.02, M.aluDark, 16); // and out past the lower cover's edge to the inlet housing's flange (fluids.js: y:thermostat)
    place(add(wp, cylZ(0.038, 0.006, 0.038, 24), M.aluDark), 0.2, 0.64, ZF + 0.042); // the three-bolt flange the housing sits on
    for (const [dx, dy] of [[-0.055, 0.055], [0.055, 0.055], [-0.055, -0.055], [0.055, -0.055]]) place(hexZ(wp, 0.005, 0.006), WP.x + dx, WP.y + dy, ZF + 0.023);
    const fp = part('fanPulley', root, [0, 0, 0.75], [WP.x, WP.y + 0.08, ZV]);
    const fpG = spin(fp, WP.x, WP.y, ZV, 0.084 / 0.064);
    add(fpG, cylZ(0.03, 0.11, 0.03, 20), M.steel); // the hub, out of the pump to the coupling
    fpG.children[0].position.z = -0.005;
    place(add(fpG, cylZ(0.06, 0.024, 0.06, 40), M.steel), 0, 0, 0); // the pulley
    place(add(fpG, cylZ(0.05, 0.028, 0.05, 40), M.steelDark), 0, 0, 0); // its groove
    place(add(fpG, cylZ(0.045, 0.006, 0.045, 32), M.steelDark), 0, 0, 0.034); // the pulley seat the coupling bolts to
    for (let k = 0; k < 4; k++) place(add(fpG, cylZ(0.004, 0.02, 0.004, 8), M.steel), 0.034 * Math.sin((k / 4) * TAU), 0.034 * Math.cos((k / 4) * TAU), 0.042); // the studs
    const fcp = part('fluidCoupling', root, [0, 0, 0.95], [WP.x, WP.y + 0.07, ZV + 0.065]);
    const fcG = spin(fcp, WP.x, WP.y, ZV + 0.065, 0.084 / 0.064);
    add(fcG, cylZ(0.055, 0.05, 0.05, 40), M.alu); // the coupling's body, z 1.80..1.85
    for (const dz of [-0.018, -0.008, 0.002, 0.012]) place(add(fcG, ringZ(0.05, 0.062, 0.003, 40), M.alu), 0, 0, dz); // the cooling fins
    place(add(fcG, cylZ(0.016, 0.02, 0.016, 16), M.steel), 0, 0, 0.034); // the fan's seat
    const fn = part('fan', root, [0, 0, 1.15], [0.12, WP.y + 0.1, FAN_Z]);
    fanG = spin(fn, WP.x, WP.y, FAN_Z, 0.084 / 0.064);
    add(fanG, cylZ(0.045, 0.02, 0.045, 24), M.gbPlastic); // the hub
    for (let k = 0; k < 7; k++) {
      const b = add(fanG, new THREE.BoxGeometry(0.075, 0.14, 0.004), M.gbPlastic);
      const a = (k / 7) * TAU;
      b.position.set(Math.sin(a) * 0.11, Math.cos(a) * 0.11, 0);
      b.rotation.z = -a;
      b.rotation.y = 0.45;
    }
    for (let k = 0; k < 4; k++) place(hexZ(fanG, 0.0045, 0.006), 0.034 * Math.sin((k / 4) * TAU), 0.034 * Math.cos((k / 4) * TAU), 0.012); // the fan's nuts
    const vb = part('vBelt', root, [0, 0, 0.65], [0.15, 0.6, ZV]);
    tube(vb, beltPath([{x: ALT.x, y: ALT.y, r: 0.044}, {x: WP.x, y: WP.y, r: 0.064}, {x: 0, y: CY, r: 0.084}], ZV), 0.0045, M.stBelt, 6, true);
    // the alternator, right and low, its pulley in the V-belt's plane; the vacuum pump on its rear end
    const al = part('alternator', root, [0.5, -0.15, 0.3], [ALT.x + 0.07, ALT.y, 1.67]);
    place(add(al, cylZ(0.06, 0.1, 0.06, 32), M.alu), ALT.x, ALT.y, 1.67); // the drive end frame and stator, z 1.62..1.72
    place(add(al, cylZ(0.055, 0.03, 0.058, 32), M.aluDark), ALT.x, ALT.y, 1.605); // the rectifier end frame
    place(add(al, cylZ(0.045, 0.012, 0.03, 24), M.gbPlastic), ALT.x, ALT.y, 1.584); // the brush cover
    place(add(al, cylZ(0.052, 0.02, 0.045, 32), M.alu), ALT.x, ALT.y, 1.73); // the drive end's nose
    const alG = spin(al, ALT.x, ALT.y, ZV, 0.084 / 0.044);
    add(alG, cylZ(0.04, 0.02, 0.04, 32), M.steel); // the pulley
    place(add(alG, cylZ(0.032, 0.024, 0.032, 32), M.steelDark), 0, 0, 0); // its groove
    place(add(alG, cylZ(0.05, 0.004, 0.05, 8), M.steel), 0, 0, -0.016); // the cooling fan, read as an octagon
    place(hexZ(alG, 0.008, 0.008), 0, 0, 0.014); // the nut
    place(add(al, cylY(0.006, 0.012), M.brass), ALT.x + 0.03, ALT.y + 0.05, 1.6); // the B terminal
    box(al, 0.07, 0.03, 0.03, M.iron, 0.19, 0.6, ZF - 0.005); // the mounting bracket to the block's front corner
    bar(al, [0.22, 0.575, 1.66], [0.19, 0.615, ZF - 0.005], 0.007, M.steelDark, 8); // the pivot bolt's lug
    bar(al, [ALT.x + 0.02, ALT.y + 0.055, 1.645], [0.14, 0.72, ZF + 0.008], 0.005, M.steelDark, 8); // the adjusting bar back to a boss on the block's front, behind the inlet housing
    const vp = part('vacuumPump', root, [0.5, -0.15, -0.15], [ALT.x, ALT.y, 1.56]);
    place(add(vp, cylZ(0.034, 0.055, 0.034, 32), M.alu), ALT.x, ALT.y, 1.5625); // the vane pump body on the rotor's rear end, z 1.535..1.59
    place(add(vp, cylZ(0.038, 0.004, 0.038, 32), M.aluDark), ALT.x, ALT.y, 1.537); // the end cover
    place(add(vp, ringZ(0.034, 0.04, 0.002, 32), M.enGasket), ALT.x, ALT.y, 1.591); // the packing to the alternator
    place(add(vp, cylY(0.009, 0.03, 0.009, 16), M.alu), ALT.x, ALT.y + 0.045, 1.56); // the vacuum port up
    place(add(vp, cylY(0.0065, 0.012, 0.0065, 12), M.gbPlastic), ALT.x, ALT.y + 0.062, 1.56); // the check valve in it
    vacPort = [ALT.x, ALT.y + 0.068, 1.56];
    tube(vp, [[ALT.x - 0.03, ALT.y + 0.02, 1.56], [0.2, 0.6, 1.56], [0.155, 0.64, 1.5]], 0.0045, M.kHose, 6); // the oil inlet hose from the block
    tube(vp, [[ALT.x - 0.03, ALT.y - 0.02, 1.55], [0.2, 0.47, 1.52], [0.14, 0.45, 1.46]], 0.0045, M.kHose, 6); // the oil outlet hose to the pan
    // the starter, left and low at the bell housing under the intake manifold, its pinion at the ring gear (owners' photographs: the red terminal boot shows on the left)
    const st = part('starter', root, [-0.5, -0.2, -0.3], [-0.22, 0.47, 0.93]);
    place(add(st, cylZ(0.04, 0.14, 0.04, 32), M.iron), -0.22, 0.47, 0.92); // the yoke, z 0.85..0.99
    place(add(st, cylZ(0.042, 0.012, 0.042, 32), M.gbPlastic), -0.22, 0.47, 0.844); // the end frame cover
    place(add(st, cylZ(0.03, 0.06, 0.02, 24), M.alu), -0.22, 0.47, 1.02); // the drive housing into the bell, z 0.99..1.05
    place(add(st, cylZ(0.022, 0.1, 0.022, 24), M.steelDark), -0.22, 0.525, 0.93); // the magnet switch above, under the clutch release cylinder
    place(add(st, cylY(0.005, 0.014, 0.005, 10), M.brass), -0.235, 0.548, 0.9); // the battery terminal on the switch's outboard shoulder, under the clutch fork's boot
    box(st, 0.06, 0.006, 0.06, M.alu, -0.22, 0.47, 0.99).rotation.x = 0; // the flange on the housing
    // the oil cooler and filter on the right, forward of the exhaust collector (the 3L's cooler is not confirmed in the EPC: kept, low confidence)
    const oc = part('oilCooler', root, [0.4, 0, 0], [0.18, 0.7, 1.42]);
    box(oc, 0.05, 0.09, 0.15, M.alu, 0.175, CY + 0.1, 1.42); // the cooler core on the block's right face
    for (const dz of [-0.05, 0.05]) place(add(oc, ringZ(0.012, 0.03, 0.002, 24), M.enGasket), 0.151, CY + 0.1, 1.42 + dz).rotation.y = Math.PI / 2; // the two gaskets
    tube(oc, [[0.185, CY + 0.135, 1.35], [0.165, CY + 0.2, 1.33], [0.16, CY + 0.26, 1.3]], 0.007, M.kHose); // the coolant hoses up to the jacket, inboard of the heater pipe
    tube(oc, [[0.185, CY + 0.135, 1.49], [0.17, CY + 0.2, 1.53], [0.16, CY + 0.24, 1.57]], 0.007, M.kHose); // under the manifold's front runner, ahead of its stud
    const of = part('oilFilter', root, [0.6, 0, 0], [0.28, 0.7, 1.42]);
    box(of, 0.03, 0.08, 0.1, M.iron, 0.215, CY + 0.1, 1.42); // the bracket on the cooler
    place(add(of, cylX(0.038, 0.1, 24), M.steelDark), 0.28, CY + 0.1, 1.42); // the spin-on can
    place(add(of, cylX(0.034, 0.004, 24), M.steel), 0.332, CY + 0.1, 1.42); // its end
    place(add(of, cylX(0.009, 0.012, 12), M.steel), 0.236, CY + 0.1, 1.42); // the union
    for (const dy of [-0.03, 0.03]) place(add(of, cylX(0.004, 0.02, 8), M.steel), 0.205, CY + 0.1 + dy, 1.42); // the studs to the block
  }

  // ============================================================ heater hoses and pipe, battery and cables, alternator lead and regulator, glow lead, harness and senders, fuse box
  {
    M.enRed ||= new THREE.MeshStandardMaterial({color: '#b3261e', roughness: 0.6, metalness: 0});
    M.enBatt ||= new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.55, metalness: 0.05});
    M.enWire ||= new THREE.MeshStandardMaterial({color: '#3a3b3f', roughness: 0.85, metalness: 0});
    const ZZ = new V3(0, 0, 1);
    const ZW = 0.95; // the firewall's plane (pedals.js: blockRear - 0.07)
    const clip = (parent, p, dir, r) => {
      const m = add(parent, ringZ(r, r + 0.0025, 0.007, 16), M.steelDark);
      m.position.set(...p);
      m.quaternion.setFromUnitVectors(ZZ, new V3(...dir).normalize());
      return m;
    };
    // the heater: supply from the head's rear end to the water valve on the firewall, return from the wall down to the steel pipe
    // along the block's right side under the exhaust manifold to the water pump's inlet (EPC 8720: pipe 87208 to the pump inlet;
    // LHD: the grommets on the passenger side, right)
    const hh = part('heaterHoses', root, [0.3, 0.3, -0.25], [0.3, 0.95, 0.98]);
    place(add(hh, cylZ(0.011, 0.035, 0.011, 16), M.aluDark), 0.07, 0.94, ZR - 0.005); // the union on the head's rear face
    const HS = [[0.07, 0.94, ZR - 0.02], [0.12, 0.95, 0.978], [0.28, 0.99, 0.972], [0.345, 1.0, 0.962]];
    tube(hh, HS, 0.009, M.kHose, 10);
    box(hh, 0.045, 0.03, 0.03, M.aluDark, 0.37, 1.0, ZW + 0.016); // the water valve on the wall
    bar(hh, [0.37, 1.015, ZW + 0.016], [0.37, 1.045, ZW + 0.03], 0.003, M.steelDark, 6); // its lever
    bar(hh, [0.37, 1.045, ZW + 0.03], [0.5, 1.07, ZW + 0.02], 0.002, M.kHose, 6); // the control cable toward the dash
    const HR = [[0.46, 0.93, ZW + 0.006], [0.49, 0.88, 0.985], [0.44, 0.79, 1.01], [0.3, 0.765, 1.01], [0.25, 0.77, 1.005]];
    tube(hh, HR, 0.009, M.kHose, 10);
    for (const [x, y] of [[0.37, 1.0], [0.46, 0.93]]) place(add(hh, ringZ(0.012, 0.022, 0.006, 20), M.rubber), x, y, ZW + 0.001); // the grommets in the firewall
    clip(hh, [0.08, 0.94, ZR - 0.024], [0.3, 0.05, -1], 0.009);
    clip(hh, [0.465, 0.925, ZW + 0.012], [0.3, -0.5, 0.5], 0.009);
    clip(hh, [0.26, 0.77, 1.006], [1, 0, 0], 0.009);
    const hp = part('heaterPipe', root, [0.3, -0.1, 0], [0.2, 0.765, 1.3]);
    const HP = [[0.25, 0.77, 1.005], [0.21, 0.765, 1.03], [0.205, 0.765, 1.56], [0.17, 0.72, 1.625], [0.135, 0.695, 1.65]];
    tube(hp, HP, 0.008, M.steel, 10);
    for (const z of [1.15, 1.5]) {
      box(hp, 0.03, 0.02, 0.012, M.kFrame, 0.18, 0.765, z); // the brackets to the block
      place(hexY(hp, 0.004, 0.004), 0.19, 0.777, z);
    }
    // the battery on the right inner fender's tray at the front corner (photographs: RHD; LHD not verified), its cables
    const BC = [0.58, 0.905, 1.83];
    const bt = part('battery', root, [0.4, 0.3, 0.2], [BC[0], BC[1] + 0.1, BC[2]]);
    box(bt, 0.173, 0.2, 0.26, M.enBatt, ...BC); // the case 80D26R: 173 × 225 × 260 mm
    box(bt, 0.165, 0.004, 0.25, M.gbPlastic, BC[0], BC[1] + 0.102, BC[2]); // the lid
    for (const dx of [-0.045, 0.045]) place(add(bt, cylY(0.009, 0.018, 0.0095, 16), M.brass), BC[0] + dx, BC[1] + 0.113, BC[2] - 0.1); // the posts, at the rear end
    for (const z of [-0.04, 0.0, 0.04, 0.08]) for (const dx of [-0.03, 0.03]) place(add(bt, cylY(0.006, 0.006, 0.006, 8), M.gbPlastic), BC[0] + dx, BC[1] + 0.107, BC[2] + z); // the cell caps
    box(bt, 0.2, 0.006, 0.3, M.kFrame, BC[0], BC[1] - 0.103, BC[2]); // the tray
    for (const z of [-0.147, 0.147]) box(bt, 0.2, 0.02, 0.006, M.kFrame, BC[0], BC[1] - 0.093, BC[2] + z); // its lips
    box(bt, 0.02, 0.012, 0.3, M.kFrame, BC[0], BC[1] + 0.108, BC[2]); // the clamp bar over the top
    for (const z of [-0.14, 0.14]) {
      bar(bt, [BC[0], BC[1] + 0.11, BC[2] + z], [BC[0], BC[1] - 0.1, BC[2] + z + (z > 0 ? 0.012 : -0.012)], 0.003, M.steel, 6); // the J-bolts
      place(hexY(bt, 0.005, 0.004), BC[0], BC[1] + 0.116, BC[2] + z);
    }
    box(bt, 0.03, 0.022, 0.03, M.enRed, BC[0] - 0.045, BC[1] + 0.122, BC[2] - 0.1); // the positive terminal's cover
    const bc = part('battCables', root, [0.2, 0.5, -0.1], [0.3, 0.95, 1.1]);
    const CP = [[0.535, 1.03, 1.735], [0.5, 0.99, 1.64], [0.48, 0.93, 1.42], [0.47, 0.9, 1.1], [0.4, 0.9, 0.99], [0.0, 0.9, 0.985], [-0.2, 0.9, 0.99], [-0.27, 0.78, 0.99], [-0.32, 0.66, 0.93], [-0.3, 0.545, 0.855], [-0.262, 0.525, 0.862], [-0.237, 0.552, 0.9]];
    tube(bc, CP, 0.0065, M.enWire, 8); // the positive cable: along the fender, across behind the engine in front of the firewall, down outboard of the clutch release cylinder and up to the starter's magnet switch from below
    box(bc, 0.03, 0.02, 0.03, M.steelDark, 0.535, 1.025, 1.73); // the positive clamp
    place(add(bc, cylY(0.011, 0.016, 0.011, 12), M.enRed), -0.237, 0.57, 0.9); // the boot at the starter terminal
    tube(bc, [[0.625, 1.03, 1.735], [0.6, 0.95, 1.8], [0.45, 0.78, 1.8], [0.43, 0.72, 1.64], [0.37, 0.67, 1.5], [0.2, 0.56, 1.47]], 0.0065, M.enWire, 8); // the negative cable over the frame rail, behind the power steering hose and the vacuum hose, to the block's right face under the oil cooler
    box(bc, 0.03, 0.02, 0.03, M.steelDark, 0.625, 1.025, 1.73); // the negative clamp
    place(hexX(bc, 0.006, 0.006), 0.155, 0.56, 1.47); // its bolt on the block
    bar(bc, [0.625, 1.03, 1.735], [0.68, 0.9, 1.75], 0.004, M.enWire, 6); // the earth strap to the fender
    place(hexX(bc, 0.006, 0.006), 0.683, 0.9, 1.75);
    // the alternator's B lead to the external regulator on the inner fender (27700A: the regulator is not on the alternator), on to the fuse box
    const aw = part('altWire', root, [0.5, 0.1, 0], [0.5, 0.8, 1.5]);
    tube(aw, [[0.3, 0.578, 1.6], [0.33, 0.64, 1.58], [0.42, 0.74, 1.54], [0.5, 0.8, 1.5], [0.6, 0.86, 1.44], [0.625, 0.9, 1.4]], 0.0045, M.enWire, 6); // up over the frame rail's top flange
    box(aw, 0.05, 0.04, 0.09, M.gbPlastic, 0.63, 0.92, 1.38); // the regulator's box
    box(aw, 0.056, 0.01, 0.096, M.steelDark, 0.63, 0.945, 1.38); // its lid
    for (const z of [1.345, 1.415]) place(hexX(aw, 0.004, 0.004), 0.657, 0.905, z); // its screws to the fender
    tube(aw, [[0.64, 0.945, 1.42], [0.66, 0.94, 1.5], [0.655, 0.96, 1.57], [0.63, 0.975, 1.572]], 0.0045, M.enWire, 6); // to the fuse box
    // the glow lead: bus bar rear end → the glow resistor on the manifold (fitted on some variants) → the harness along the firewall
    const gw = part('glowWire', root, [-0.5, 0.6, 0], [-0.22, 1.0, 1.1]);
    tube(gw, [[-0.178, 0.962, CZ[3] - 0.04], [-0.21, 0.975, 1.13], [-0.235, 0.995, 1.168]], 0.0035, M.enWire, 6);
    box(gw, 0.04, 0.02, 0.06, M.kFrame, -0.235, 0.985, 1.2); // the resistor's body on the intake manifold's top
    for (const dz of [-0.02, 0, 0.02]) box(gw, 0.046, 0.003, 0.004, M.kFrame, -0.235, 0.997, 1.2 + dz); // its fins
    tube(gw, [[-0.245, 0.998, 1.19], [-0.26, 1.03, 1.08], [-0.23, 1.065, 1.0], [-0.1, 1.095, 0.975]], 0.0035, M.enWire, 6); // on to the harness
    // the harness along the firewall's top edge to the fuse box; the senders it serves
    const sw = part('sensorWires', root, [0, 0.7, 0], [0.2, 1.1, 0.975]);
    const WOY = deck + 0.042; // the water outlet's axis (fluids.js draws the outlet on the head's right front corner)
    place(add(sw, cylX(0.009, 0.03, 10), M.brass), 0.2, WOY + 0.012, ZF + 0.025); // the water temperature sender in the outlet's right side
    place(add(sw, cylX(0.006, 0.014, 8), M.gbPlastic), 0.222, WOY + 0.012, ZF + 0.025); // its connector
    tube(sw, [[0.228, WOY + 0.012, ZF + 0.025], [0.27, 0.95, 1.58], [0.3, 0.97, 1.4], [0.32, 0.95, 1.2], [0.33, 0.9, 1.0], [0.4, 1.08, 0.975]], 0.003, M.enWire, 6); // its wire back along the right side with the oil pressure switch's
    place(add(sw, cylZ(0.008, 0.03, 0.008, 10), M.brass), 0.2, 0.71, 1.485); // the oil pressure switch ahead of the filter bracket
    tube(sw, [[0.2, 0.71, 1.5], [0.23, 0.7, 1.5], [0.27, 0.8, 1.42], [0.3, 0.86, 1.2], [0.33, 0.9, 1.0], [0.4, 1.08, 0.975]], 0.003, M.enWire, 6); // under the power steering pump's bracket
    place(add(sw, cylY(0.012, 0.04, 0.012, 16), M.steelDark), -0.235, 0.85, 1.32); // the fuel cut solenoid on the pump's distributor head
    place(add(sw, cylY(0.004, 0.01, 0.004, 8), M.brass), -0.235, 0.875, 1.32); // its terminal
    tube(sw, [[-0.235, 0.88, 1.32], [-0.3, 0.9, 1.25], [-0.33, 1.0, 1.1], [-0.25, 1.05, 1.02], [-0.21, 1.07, 1.03]], 0.003, M.enWire, 6);
    tube(sw, [[-0.21, 1.065, 1.0], [-0.1, 1.095, 0.975], [0.2, 1.095, 0.97], [0.45, 1.08, 0.975], [0.6, 1.03, 1.05], [0.66, 0.99, 1.2], [0.66, 0.98, 1.5], [0.645, 0.98, 1.58]], 0.006, M.enWire, 8); // the engine harness
    for (const [x, y] of [[0.0, 1.1], [0.35, 1.09]]) box(sw, 0.014, 0.014, 0.006, M.kFrame, x, y - 0.004, ZW + 0.013); // its clips on the firewall
    // the fuse and relay box on the right inner fender behind the battery, the glow relay beside it
    const fb = part('fuseBox', root, [0.5, 0.4, 0], [0.6, 1.0, 1.615]);
    box(fb, 0.09, 0.05, 0.09, M.gbPlastic, 0.6, 0.975, 1.615); // the relay block
    box(fb, 0.094, 0.01, 0.094, M.enBatt, 0.6, 1.005, 1.615); // its lid
    box(fb, 0.035, 0.03, 0.04, M.enBatt, 0.545, 0.975, 1.615); // the glow plug relay on its inboard side
    box(fb, 0.02, 0.05, 0.03, M.kFrame, 0.655, 0.955, 1.615); // the bracket to the fender
    // the heater's coolant trace: head → valve → (core, off the model) → return → pipe → pump inlet
    flows.add('coolant', [[0.07, 0.94, 1.01], ...HS, [0.41, 0.97, 0.93], ...HR, ...HP.slice(1), [0.11, 0.69, 1.65]], {n: 36, r: 0.0045, speed: 0.07});
  }

  flows.add('oil', [[0, yPanB + 0.02, 1.25], [0, yPanB + 0.1, 1.25], [0, CY - 0.05, 1.5], [0.02, CY - 0.02, ZF + 0.03], [0.08, CY + 0.08, ZF - 0.02], [0.17, CY + 0.1, 1.5], [0.25, CY + 0.1, 1.42], [0.17, CY + 0.11, 1.34], [0.06, CY + 0.12, 1.2], [0.05, CY + 0.12, 1.55], [0.04, deck + 0.05, 1.5], [0.015, CAM_Y, 1.45], [0.015, CAM_Y, 1.1], [0.0, deck + 0.02, 1.08], [-0.04, CY + 0.05, 1.1], [-0.02, yPanB + 0.03, 1.15]], {n: 70, r: 0.0045, speed: 0.08, closed: true});

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `e:${p.key}`;
    });
  }
  const tmp = new V3();
  const LIFT = 0.009;
  const wrap = (a) => {
    let d = a % (2 * TAU); // the cam's cycle is two crank turns
    if (d > TAU) d -= 2 * TAU;
    if (d < -TAU) d += 2 * TAU;
    return d;
  };
  /** st: {angles: {crank}, explode 0..1, flow 0..1, time s, k the traces' pace} */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
    flows.update(st.time ?? 0, (st.flow ?? 0) * (1 - k), st.k ?? 1);
    const th = (st.angles && st.angles.crank) || 0;
    for (const s of spins) s.g.rotation.z = -th * s.rate;
    // pistons and rods from the slider-crank: the crank group turns by -th, so a pin set at phase ph stands at (r sin a, r cos a), a = th + ph
    for (const p of pistons) {
      const a = th + p.ph;
      const px = E.r * Math.sin(a);
      const py = E.r * Math.cos(a);
      const s = py + Math.sqrt(E.rod * E.rod - px * px);
      p.pg.position.set(0, CY + s, p.z);
      p.rod.position.set(px / 2, CY + (py + s) / 2, p.z);
      p.rod.rotation.z = Math.atan2(s - py, -px) - Math.PI / 2;
      const len = Math.hypot(s - py, px);
      p.beam.scale.y = len;
      p.big.position.y = -len / 2;
      p.shell.position.y = -len / 2;
      p.small.position.y = len / 2;
      for (const b of p.bolts) b.position.y = -len / 2 + 0.004;
      for (const n of p.nuts) n.position.y = -len / 2 - 0.022;
    }
    // valves: each opens over 240° of crank about its peak; lifter, shim, retainer and keepers ride down with it, the spring shortens
    for (const v of valves) {
      const d = wrap(th - v.peak);
      const c = Math.abs(d) < (2 / 3) * Math.PI ? Math.cos(0.75 * d) : 0;
      const lift = LIFT * c * c;
      v.g.position.y = -lift;
      v.lifter.position.y = HEAD_Y1 - lift;
      v.shim.position.y = HEAD_Y1 + 0.0165 - lift;
      v.retainer.position.y = SPR_Y0 + SPR_LEN + 0.002 - lift;
      v.keeper.position.y = SPR_Y0 + SPR_LEN + 0.0065 - lift;
      v.spring.scale.y = (SPR_LEN - lift) / SPR_LEN;
    }
  };
  return {root, parts, byKey, update, vacPort, fan: {x: WP.x, y: WP.y, z: FAN_Z}, intakeElbow: [-0.3, 1.06, 1.49], intakeMouth: [-0.235, 0.98, 1.5], exhaustFlange: [0.225, 0.775, 1.25], manifoldTrace: {front: [0.215, 0.9, 1.5], rear: [0.215, 0.9, 1.14], down: [0.225, 0.84, 1.25]}};
}
