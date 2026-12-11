// The LN106's 3L engine, part by part: the 2779 cc four-cylinder indirect-injection diesel (96 × 96 mm, 22.2:1), from
// the oil pan up through the block, crank, rods and pistons to the cross-flow head with its swirl chambers, the SOHC
// valve train on bucket lifters and shims, the timing belt with its two idlers and covers, the VE injection pump and
// its nozzles on the left, the manifolds (intake left, exhaust right), the water pump with the fan on its fluid
// coupling, the V-belt to the alternator (part by part: pulley, fan, frames, claw-pole rotor, stator, rectifier,
// brushes) with the vacuum pump on its back, the Denso reduction starter (left, part by part: pinion, clutch, idle
// gear, drive housing, armature, yoke, brushes, end cover, magnet switch; it throws its pinion into the ring gear and
// turns while the key is in START) and the mounts; then the heater hoses and pipe, the
// battery and its cables, the alternator lead and regulator, the glow and sender leads with the harness, and the
// fuse box. Frame: the
// truck's (+x right, +y up, +z forward, ground y = 0); every part is a group tagged `e:<key>` with a base position
// and an explode vector. update(st) turns the crank, cam, pulleys and fan from st.angles.crank (the already-mirrored
// angle truck.js hands over), lifts the valves from the cam, and sets the parts apart with st.explode. The layout
// (which side each unit sits on, the belt routes) follows the 2L/3L repair manual and owners' photographs; where it
// is a guess the info card says so.
import * as THREE from 'three';
import {cylX, cylY, cylZ, helixY, latheZ, ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const Y = new V3(0, 1, 0);

/** the flywheel's ring gear (clutch.js c:ringGear): the starter's pinion shares its module */
export const RING_GEAR = {r: 0.165, teeth: 118};
/**
 * The starter's layout, shared with clutch.js (the housing boss its nose sits in) and dash.js (its terminals), in the
 * truck's frame. The Denso reduction type has two axes side by side: the clutch (pinion) shaft meshes with the ring gear
 * low on the crank axis's left, about 8 o'clock seen from the front, and the armature runs 60 mm further out along the
 * same line; the idle gear sits between them, off the line. P, M, I: the clutch shaft, armature and idle gear axes
 * {x, y}; the tooth counts and radii of the train; STROKE the pinion's throw; T30 / T50 the magnet switch's terminals.
 */
export const STARTER = (() => {
  const CY = 0.6; // the crank axis (truck.js L.crankY)
  const PIN_T = 11; // the EPC gives no count; 11 is what replacement-starter listings say (unverified)
  const PIN_R = (RING_GEAR.r / RING_GEAR.teeth) * PIN_T;
  const u = new V3(0.22, 0.13, 0).normalize(); // from the starter up to the crank axis
  const n = new V3(-u.y, u.x, 0); // across the line, up and outboard
  const at = (d, s = 0) => ({x: -u.x * d + n.x * s, y: CY - u.y * d + n.y * s});
  const GM = 0.0018; // the reduction train's module: armature gear 10, idle gear 16, clutch gear 30 teeth (3.0:1)
  const TA = 10;
  const TI = 16;
  const TC = 30;
  const RA = (TA / 2) * GM;
  const RI = (TI / 2) * GM;
  const RC = (TC / 2) * GM;
  const dMP = 0.06;
  const dMI = RA + RI;
  const dIP = RI + RC;
  const c = (dMI * dMI + dMP * dMP - dIP * dIP) / (2 * dMI * dMP); // the idle gear's angle off the line, by the law of cosines
  const dP = RING_GEAR.r + PIN_R;
  const P = at(dP);
  const M = at(dP + dMP);
  const I = at(dP + dMP - dMI * c, dMI * Math.sqrt(1 - c * c));
  return {CY, P, M, I, u: [u.x, u.y], ang: Math.atan2(u.y, u.x), PIN_T, PIN_R, TA, TI, TC, RA, RI, RC, ZG: 0.9555, STROKE: 0.018, T30: [P.x, P.y + 0.011, 0.826], T50: [P.x - 0.022, P.y + 0.003, 0.89]};
})();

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
  ['oilNozzles', 'Piston soğutma yağ memeleri ×4 ve çek valfleri (ana yatak perdelerinde, pistonları alttan püskürtür)', 'Piston cooling oil nozzles ×4 & check valves (on the main webs, spraying the pistons from below)'],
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
  ['camCover', 'Silindir kapak kapağı: No.1 döküm çerçeve ve No.2 sac üst kapak, contaları, dört cıvatası ve on kapak somunu', 'Cylinder head cover: the cast No.1 frame & the pressed No.2 top, gaskets, four bolts & ten cap nuts'],
  ['oilFiller', 'Yağ dolum kapağı ve contası', 'Oil filler cap & gasket'],
  ['hangers', 'Motor kaldırma kancaları: sağ ön ve sol arka braket (kapağın flanşlarına cıvatalı)', 'Engine hanger brackets: right front & left rear, bolted to the head flanges'],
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
  ['altPulley', 'Alternatör kasnağı ve somunu', 'Alternator pulley & nut'],
  ['altFan', 'Alternatör soğutma fanı', 'Alternator cooling fan'],
  ['altFrontFrame', 'Alternatör ön gövdesi (tahrik ucu) ve ön rulmanı', 'Alternator drive end frame & front bearing'],
  ['altRotor', 'Rotor: pençe kutuplar, alan sargısı, kolektör halkaları, mil', 'Rotor: claw poles, field coil, slip rings, shaft'],
  ['altStator', 'Stator: sac paket ve üç fazlı sargılar', 'Stator: laminated core & three-phase windings'],
  ['altRearFrame', 'Alternatör arka gövdesi (redresör ucu), arka rulmanı, geçme cıvataları', 'Alternator rectifier end frame, rear bearing, through bolts'],
  ['altRectifier', 'Redresör (diyot plakası) ve B ucu', 'Rectifier (diode plate) & B terminal'],
  ['altBrushes', 'Alternatör fırça yuvası, fırçalar ×2 ve yayları', 'Alternator brush holder, brushes ×2 & springs'],
  ['altBrushCover', 'Alternatör fırça kapağı (arka kapak)', 'Alternator brush cover (rear cover)'],
  ['altBracket', 'Alternatör braketi, mafsal cıvatası ve ayar çubuğu', 'Alternator bracket, pivot bolt & adjusting bar'],
  ['vacuumPump', 'Vakum pompası (alternatörün arkasında): rotor ve kanatları, çek valf, yağ hortumları', 'Vacuum pump (on the alternator): rotor & blades, check valve, oil hoses'],
  ['stPinion', 'Marş pinyonu (11 diş) ve durdurucu bileziği', 'Starter pinion (11 teeth) & stop collar'],
  ['stClutch', 'Tek yön (makaralı) kavrama, kavrama dişlisi (30 diş) ve çıkış mili', 'Overrunning (roller) clutch, clutch gear (30 teeth) & output shaft'],
  ['stIdleGear', 'Ara dişli (16 diş), mili, makaraları ×5 ve tutucusu', 'Idle gear (16 teeth), shaft, rollers ×5 & retainer'],
  ['stDriveHousing', 'Marş tahrik yuvası (redüksiyon dişli kutusu), flanşı ve cıvataları', 'Starter drive housing (reduction gear case), flange & bolts'],
  ['stArmature', 'Armatür: mil, sac paket ve sargılar, kolektör, tahrik dişlisi (10 diş)', 'Armature: shaft, core & windings, commutator, drive gear (10 teeth)'],
  ['stYoke', 'Marş gövdesi (yoke): kutup ayakkabıları ×4 ve alan sargıları', 'Starter yoke: pole shoes ×4 & field coils'],
  ['stBrushes', 'Marş fırça yuvası, fırçalar ×4 ve yayları', 'Starter brush holder, brushes ×4 & springs'],
  ['stEndCover', 'Marş arka kapağı (kolektör ucu), arka rulmanı, geçme cıvataları', 'Starter end cover (commutator end), rear bearing, through bolts'],
  ['stMagnetSwitch', 'Mıknatıs şalteri (solenoid): bobinler, plancer, kontak diski, 30 · C · 50 uçları, motor kablosu', 'Magnet switch (solenoid): coils, plunger, contact plate, terminals 30 · C · 50, motor lead'],
  ['oilCooler', 'Yağ soğutucusu (su soğutmalı, filtre braketinin arka portunda, solda), contaları ve hortumları', "Oil cooler (water-cooled, on the filter bracket's rear port, left), gaskets & hoses"],
  ['oilFilter', 'Yağ filtresi, rakoru ve braketi (bloğun sol yüzünde, enjeksiyon pompasının altında)', "Oil filter, union & bracket (on the block's left face under the injection pump)"],
  ['heaterHoses', 'Kalorifer hortumları: kapak arkasından torpido duvarına gidiş ve dönüş, su vanası, lastik geçişler', 'Heater hoses: head rear to the firewall, supply & return, water valve, grommets'],
  ['heaterPipe', 'Kalorifer dönüş borusu (çelik): bloğun sağ yanından kapağın altında öne, bloğun önünden sola geçip su pompası girişine; braketleri', "Heater return pipe (steel): along the block's right side under the head, across the block's front to the water pump inlet on the left; brackets"],
  ['battery', 'Akü 80D26R (sağ çamurluk, yıkayıcı deposunun arkasında), tablası, kelepçesi, kutup kapağı', 'Battery 80D26R (right apron, behind the washer jar), tray, clamp, terminal cover'],
  ['battCables', 'Akü kabloları: artı motor arkasından soldaki marşa, eksi bloğa, şase kablosu', 'Battery cables: positive behind the engine to the starter on the left, negative to the block, earth strap'],
  ['altWire', 'Alternatör B kablosu, harici regülatör (sağ çamurluk) ve sigorta kutusu hattı', 'Alternator B lead, external regulator (right fender) & line to the fuse box'],
  ['glowWire', 'Kızdırma bujisi kablosu: baradan torpido üstü tesisata, kızdırma direnci', 'Glow plug lead: bus bar to the firewall harness, glow resistor'],
  ['tempSender', 'Su sıcaklık müşiri: termostat yuvasının üstünde (kapağın sol ön köşesi), hararet göstergesine direnç verir; kablosu', "Water temperature sender on top of the thermostat housing (the head's left front corner), a resistance to the gauge; its wire"],
  ['oilSwitch', 'Yağ basınç müşiri: bloğun sol arkasındaki galeri çıkışında (yeri ?), basınç düşünce lambayı yakar; kablosu', "Oil pressure switch at the gallery port on the block's left rear (place ?), lights the lamp when the pressure falls; its wire"],
  ['fuelCutSolenoid', 'Yakıt kesme solenoidi: pompanın dağıtıcı başında, kontak kapanınca yakıtı keser; kablosu', "Fuel cut solenoid on the pump's distributor head, cuts the fuel with the key off; its wire"],
  ['sensorWires', 'Motor tesisatı: torpido duvarının üst kenarı boyunca sigorta kutusuna; müşir kablolarını toplar', "Engine harness along the firewall's top edge to the fuse box; gathers the sender wires"],
  ['fuseBox', 'Röle bloğu No.2 gövdesi ve çamurluk braketi (sağ çamurluk, akünün arkasında); sigortaları, eriyen bağlantıları ve röleleri SİGORTA listesinde', 'Relay block No.2 body & apron bracket (right apron, behind the battery); its fuses, links and relays in the FUSES list'],
  ['glowRelay', 'Kızdırma rölesi (sağ çamurluk, röle bloğunun iç yanında; 28610-54370 → -64110 → -67010 ya da 28610-54280 / -54300 ?) ve braketi', 'Glow relay (right apron inboard of the relay block; 28610-54370 → -64110 → -67010 or 28610-54280 / -54300 ?) & bracket'],
  // the injection pump's inside (POMPA view): the Bosch VE / Denso 096000-352 layout after the Bosch VE technical instruction (1999) and the 2L/3L/5L repair manual
  ['ipShaft', 'Pompa tahrik mili: kasnağa kamayla bağlı, besleme pompasını ve regülatör dişlisini döndürür, tırnaklarıyla kam plakasını sürer', 'Pump drive shaft: keyed to the pulley, turns the supply pump and the governor gear, drives the cam plate by its dogs'],
  ['ipVanePump', 'Kanatlı besleme pompası: eksantrik halka içinde 4 kanatlı rotor, pompanın içini devirle artan basınçla doldurur', 'Vane supply pump: a 4-vane rotor in an eccentric ring, fills the pump at a pressure that rises with speed'],
  ['ipPressureValve', 'Basınç kontrol valfi: besleme basıncını devire bağlı tutar, fazlasını emişe döker', 'Pressure control valve: holds the supply pressure to the speed, spills the surplus to the inlet'],
  ['ipGovGears', 'Regülatör tahrik dişlileri: milden üstteki regülatör miline', 'Governor drive gear pair: from the shaft to the governor shaft above'],
  ['ipFlyweights', 'Regülatör ağırlıkları (4) ve kayar kovan: devirle açılır, kovanı kollara iter', 'Governor flyweights (4) & sliding sleeve: spread with speed, push the sleeve against the levers'],
  ['ipLevers', 'Regülatör kolları (marş, germe, ayar kolu; M2 pimi) ve yayları: gaz kolunun isteğini kontrol bileziğinin yerine çevirir', 'Governor levers (starting, tensioning, adjusting; pivot M2) & springs: turn the throttle lever\'s demand into the control collar\'s position'],
  ['ipCamPlate', 'Kam plakası: 4 lobu makara halkasında yuvarlanır, her turda pistonu 4 kez iter; mille döner', 'Cam plate: its 4 lobes roll on the roller ring, stroke the plunger 4 times a turn; turns with the shaft'],
  ['ipRollerRing', 'Makara halkası: 4 makarası dönmez, avans tertibatı halkayı çevirerek zamanı öne alır', 'Roller ring: 4 rollers, not turning; the timing device turns the ring to advance the timing'],
  ['ipPlungerSprings', 'Piston geri getirme yayları (2): kam plakasını makaralara bastırır', 'Plunger return springs (2): hold the cam plate on the rollers'],
  ['ipPlunger', 'Dağıtıcı piston: hem döner hem gidip gelir; emiş yarığı, dağıtıcı yarığı ve kesme deliği', 'Distributor plunger: turns and reciprocates; metering slot, distributor slot and cut-off bore'],
  ['ipHeadBushing', 'Dağıtıcı baş burcu: pistonla alıştırılmış çift, dört çıkış kanalı', 'Distributor head bushing: lapped with the plunger, four outlet ports'],
  ['ipControlCollar', 'Kontrol bileziği (boşaltma halkası): piston üstünde kayar, kesme deliğini açtığı an basma biter — yakıt miktarı', 'Control collar (spill ring): slides on the plunger; delivery ends the moment it uncovers the cut-off bore — the fuel quantity'],
  ['ipDeliveryValves', 'Basma valfleri (4): çıkışları kapatır, geri çekme pistonuyla boru basıncını düşürür', 'Delivery valves (4): seal the outlets, their retraction piston drops the line pressure'],
  ['ipTimer', 'Avans tertibatı: pompanın altında enine piston ve yayı; besleme basıncı devirle artınca kayar blok makara halkasını çevirir', 'Timing device: a transverse piston and spring under the pump; as the supply pressure rises with speed its sliding block turns the roller ring'],
  ['ipGovCover', 'Regülatör kapağı ve taşma kısıcısı: fazla yakıt depoya döner', 'Governor cover & overflow restriction: the surplus fuel returns to the tank'],
  ['ipACSD', 'Soğuk marş tertibatı (ACSD): soğutma suyuyla ısınan balmumu, kolu ve bilyeli pimi makara halkasını soğukta avansa çevirir; rölanti yükseltme kolu', 'Cold start device (ACSD): coolant-warmed wax, its lever and ball pin turn the roller ring toward advance when cold; the idle-up lever'],
];
const rows = (keys) => keys.map((k) => ENGINE_PARTS.find((r) => r[0] === k));
export const INJPUMP_PARTS = rows(['injPumpPulley', 'injPump', 'ipShaft', 'ipVanePump', 'ipPressureValve', 'ipGovGears', 'ipFlyweights', 'ipLevers', 'ipGovCover', 'ipCamPlate', 'ipRollerRing', 'ipPlungerSprings', 'ipPlunger', 'ipHeadBushing', 'ipControlCollar', 'ipDeliveryValves', 'ipTimer', 'ipACSD', 'fuelCutSolenoid']);
/** the ALTERNATÖR view's list: the alternator pulley to brushes, the vacuum pump on its back, its bracket, belt and lead */
export const ALT_PARTS = rows(['altPulley', 'altFan', 'altFrontFrame', 'altRotor', 'altStator', 'altRearFrame', 'altRectifier', 'altBrushes', 'altBrushCover', 'vacuumPump', 'altBracket', 'vBelt', 'altWire']);
/** the MARŞ view's list: the starter pinion to end cover, its magnet switch and the battery cable that feeds it */
export const STARTER_PARTS = rows(['stPinion', 'stClutch', 'stIdleGear', 'stDriveHousing', 'stArmature', 'stYoke', 'stBrushes', 'stEndCover', 'stMagnetSwitch', 'battCables']);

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
  M.enCopper ||= new THREE.MeshStandardMaterial({color: '#c27a3e', roughness: 0.38, metalness: 0.85, envMapIntensity: 0.6}); // windings, slip rings, commutator
  M.enCarbon ||= new THREE.MeshStandardMaterial({color: '#1f2023', roughness: 0.75, metalness: 0.1}); // the brushes
  // the head and covers fade to glass with the housings (truck.js drives every HOUSE material)
  HOUSE.head ||= new THREE.MeshStandardMaterial({color: '#b5b9bf', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55});
  HOUSE.cover ||= new THREE.MeshStandardMaterial({color: '#2a2c30', roughness: 0.75, metalness: 0.25});
  // the alternator's and starter's housings go to glass too: the rotor turns inside the stator, the pinion and the gear train show
  HOUSE.alt ||= new THREE.MeshStandardMaterial({color: '#c3c6cb', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55}); // the alternator's cast frames and the vacuum pump body
  HOUSE.altCover ||= new THREE.MeshStandardMaterial({color: '#23252a', roughness: 0.5, metalness: 0.05}); // its plastic brush cover
  HOUSE.stDrive ||= new THREE.MeshStandardMaterial({color: '#b8bbc0', roughness: 0.5, metalness: 0.7, envMapIntensity: 0.55}); // the starter's drive housing
  HOUSE.stYoke ||= new THREE.MeshStandardMaterial({color: '#3f4248', roughness: 0.55, metalness: 0.4}); // its yoke and end cover
  HOUSE.stSwitch ||= new THREE.MeshStandardMaterial({color: '#5b6066', roughness: 0.4, metalness: 0.8, envMapIntensity: 0.5}); // the magnet switch's steel case
  for (const m of [HOUSE.head, HOUSE.cover, HOUSE.alt, HOUSE.altCover, HOUSE.stDrive, HOUSE.stYoke, HOUSE.stSwitch]) m.userData.solid ||= {color: m.color.clone(), opacity: 1};

  const root = new THREE.Group();
  const parts = [];
  const byKey = {};
  // sub: the unit a part belongs to ('alternator' / 'starter') and sx its own set-apart vector in that unit's view
  const part = (key, parent, ex, at = [0, 0, 0], sub = null, sx = null) => {
    const g = new THREE.Group();
    parent.add(g);
    const p = {key, g, ex: new V3(...ex), at: new V3(...at), base: new V3(), tr: names[key].tr, en: names[key].en, sub, sx: sx ? new V3(...sx) : null};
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
  /** a profile given as [z, y] points, extruded across x from x0 to x1 (pans, sloped walls) */
  const prismX = (parent, pts, x0, x1, mat) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))), {depth: x1 - x0, bevelEnabled: false});
    g.rotateY(-Math.PI / 2); // the shape's x → z, its extrusion → −x
    g.translate(x1, 0, 0);
    return add(parent, g, mat);
  };
  const hexY = (parent, r, len) => add(parent, cylY(r, len, r, 6), M.steelDark);
  const hexZ = (parent, r, len) => add(parent, cylZ(r, len, r, 6), M.steelDark);
  const hexX = (parent, r, len) => add(parent, cylX(r, len, 6), M.steelDark);
  const noPick = (g) => g.traverse((m) => m.isMesh && (m.userData.noPick = true));
  const flows = flowSet(root, M, aoSkip);
  const eflows = flowSet(root, M, aoSkip); // the electric traces, each lit by its own condition: which wire is live
  const live = []; // {f, on(s) → 0..1, sub}
  const trace = (pts, opts, on, sub) => live.push({f: eflows.add('elec', pts, opts), on, sub});
  let stAnim = null; // the starter's moving groups and its pinion's state, set where it is built
  let lastT = null;
  const IP = {rot: [], rot2: [], stroke: [], weights: [], sleeve: null, sleeveZ: 0, ring: null, collar: null, collarZ: 0}; // the injection pump's moving inside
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
  const ALT = {x: 0.24, y: 0.72}; // the alternator's axis, right of the block's front corner and above the crank line (EPC belt diagram MAB777C: AL between the crank and the water pump on the right; the 3L front photographs: the belt climbs from the crank pulley to it)
  const INJ = {x: -0.215, y: 0.8}; // the injection pump's axis, left; the body (r 50) 6 mm off the block's left face (-0.159)
  const FAN_Z = 1.9;
  const valveZ = (i, k) => CZ[i] + (k ? -0.026 : 0.026); // k 0 intake (front), 1 exhaust (rear)
  const yRail = CY - 0.0585; // the block's pan rail (the gasket face)
  const yPanB = CY - 0.168; // the pan's bottom face: 110 mm under the rail, so the deep sump clears the tie rod running under it 13 mm (0.419) with the suspension's travel

  // ============================================================ the pan, strainer, drain, oil
  {
    const op = part('oilPan', root, [0, -0.5, 0], [0.15, yPanB + 0.07, 1.12]);
    // the 4WD pan (12101-54133 photos): the deep sump at the rear, z 1.07..1.25, its front wall sloping at 45° up to the shallow
    // front section (floor y 0.49); the right side is cut back over the front differential's carrier and nose (x ≤ 0.07 behind z 1.17)
    const yShallow = 0.49; // the shallow front section's floor, over the front differential
    prismX(op, [[1.07, yRail], [1.07, yPanB], [1.25, yPanB], [1.25 + (yShallow - yPanB), yShallow], [1.57, yShallow], [1.57, yRail]], -0.13, 0.07, HOUSE.block);
    box(op, 0.06, yRail - yPanB, 0.1, HOUSE.block, 0.1, (yRail + yPanB) / 2, 1.12); // the sump's right strip, z 1.07..1.17 only
    box(op, 0.01, 0.05, 0.23, HOUSE.block, 0.075, yShallow + 0.025, 1.455); // the shallow section's right lip
    box(op, 0.3, 0.003, 0.52, M.enGasket, 0, yRail, 1.32); // its gasket on the block's rail
    for (const z of [1.1, 1.2, 1.32, 1.44, 1.54]) for (const sx of [-1, 1]) place(hexY(op, 0.005, 0.006), sx * 0.148, yRail - 0.0045, z); // the flange bolts
    const os = part('oilStrainer', root, [0, -0.3, 0], [0, yPanB + 0.05, 1.12]);
    tube(os, [[0, CY - 0.07, ZF - 0.03], [0, 0.505, 1.45], [0, 0.502, 1.32], [0, yPanB + 0.035, 1.17]], 0.011, M.steel, 10); // the pick-up pipe (15104-54130): from the pump's suction port at the front of the block back along the pan's floor to the sump
    box(os, 0.05, 0.004, 0.03, M.steel, 0, CY - 0.065, ZF - 0.03); // its two-stud flange at the suction port
    for (const dx of [-0.018, 0.018]) place(add(os, cylY(0.003, 0.012), M.steel), dx, CY - 0.06, ZF - 0.03);
    box(os, 0.07, 0.02, 0.06, M.steel, 0, yPanB + 0.02, 1.16); // the flat screen box down in the sump
    box(os, 0.066, 0.002, 0.056, M.kFrame, 0, yPanB + 0.009, 1.16); // the mesh
    const dr = part('oilDrain', root, [0, -0.62, 0], [-0.07, yPanB - 0.03, 1.12]);
    place(hexY(dr, 0.0085, 0.012), -0.07, yPanB - 0.006, 1.12);
    place(add(dr, cylY(0.012, 0.002), M.brass), -0.07, yPanB - 0.001, 1.12);
    const eo = part('engineOil', root, [0, -0.42, 0], [0, yPanB + 0.04, 1.12]);
    box(eo, 0.25, 0.05, 0.09, M.oil, 0, yPanB + 0.03, 1.12, false); // the oil lies in the sump, below the shallow section's floor
    box(eo, 0.19, 0.05, 0.07, M.oil, -0.03, yPanB + 0.03, 1.2, false);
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
    // the piston cooling oil nozzles (15708 ×4) on the main webs with their check valves (15605): oil off the main gallery sprays the
    // piston crowns from below once the pressure lifts the valve (EPC 110622 lists them for the 3L block)
    const on = part('oilNozzles', root, [-0.3, -0.2, 0], [-0.06, CY + 0.06, 1.3]);
    CZ.forEach((zc, i) => {
      const zb = JZ[i + 1] + 0.004; // in the block's bulkhead behind the cylinder, beside the main journal (the counterweights sweep r 72 on the webs either side)
      place(add(on, cylY(0.007, 0.018, 0.007, 10), M.steel), -0.076, CY + 0.045, zb); // the check valve's body screwed into the bulkhead off the main gallery
      place(hexY(on, 0.0085, 0.005), -0.076, CY + 0.0335, zb);
      tube(on, [[-0.076, CY + 0.054, zb], [-0.074, CY + 0.063, zb + 0.004], [-0.067, CY + 0.07, zb + 0.012]], 0.0035, M.steel, 6); // the short jet, angled in and forward toward the piston's underside
    });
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
    const cpG = spin(cp, 0, CY, ZV - 0.009, 1);
    add(cpG, cylZ(0.074, 0.06, 0.074, 48), M.iron); // the body, z 1.721..1.781
    for (const dz of [-0.027, -0.009, 0.009, 0.027]) place(add(cpG, ringZ(0.074, 0.08, 0.004, 48), M.iron), 0, 0, dz); // the groove flanges: three V-grooves, the matched fan/alternator pair in front (ZV ± 0.009), the power steering belt behind (steering.js)
    place(hexZ(cpG, 0.012, 0.012), 0, 0, 0.036); // the pulley bolt
    place(add(cpG, ringZ(0.012, 0.022, 0.003, 20), M.steel), 0, 0, 0.031); // its washer
    const mt = part('mounts', root, [0, -0.45, 0], [0.3, 0.52, 1.2]);
    for (const sx of [-1, 1]) {
      // at z 1.2, behind the front axle's housing (the right one would sit on the banjo at the axle line)
      bar(mt, [sx * 0.15, CY + 0.03, 1.2], [sx * 0.27, CY - 0.03, 1.2], 0.016, M.iron, 8); // the bracket arm from the block's side
      box(mt, 0.07, 0.006, 0.08, M.iron, sx * 0.27, CY - 0.0435, 1.2); // its foot
      box(mt, 0.09, 0.004, 0.07, M.steelDark, sx * 0.27, CY - 0.0485, 1.2); // the insulator's steel top plate
      box(mt, 0.09, 0.045, 0.07, M.rubber, sx * 0.27, CY - 0.072, 1.2); // the insulator (12361-54121): a rectangular bonded rubber block
      place(add(mt, cylY(0.006, 0.03), M.steel), sx * 0.27, CY - 0.045, 1.2); // its stud up through the foot
      place(hexY(mt, 0.0085, 0.006), sx * 0.27, CY - 0.0375, 1.2); // and nut
      box(mt, 0.09, 0.006, 0.1, M.frame, sx * 0.3, CY - 0.098, 1.2); // the frame pedestal's top
      box(mt, L.railX - 0.035 - 0.26, 0.05, 0.08, M.frame, sx * ((L.railX - 0.035 + 0.26) / 2), CY - 0.126, 1.2); // the pedestal to the rail
      place(hexY(mt, 0.007, 0.008), sx * 0.27, CY - 0.04, 1.2); // the through bolt's head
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
    {
      // the body (11101-54131 photos): the port faces vertical, the left (intake) side a sloped shoulder carrying the injector and glow plug bosses, the cam gallery narrow on top
      const prof = [[-0.155, HEAD_Y0], [0.155, HEAD_Y0], [0.155, HEAD_Y0 + 0.075], [0.1, HEAD_Y1], [-0.1, HEAD_Y1], [-0.155, HEAD_Y0 + 0.065]];
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y))), {depth: headLen, bevelEnabled: false});
      g.translate(0, 0, headZ0);
      add(hd, g, HOUSE.head);
    }
    box(hd, 0.2, 0.025, 0.012, HOUSE.head, 0, HEAD_Y1 + 0.0125, headZ0 + 0.006); // the rear wall the semicircular plug sits in
    place(add(hd, cylZ(0.016, 0.012, 0.016, 20), M.rubber), 0, HEAD_Y1 + 0.012, headZ0 + 0.006); // the semicircular plug (reads as a round one)
    for (const z of [1.14, 1.3, 1.46]) place(add(hd, cylX(0.012, 0.004, 20), M.steelDark), 0.156, 0.9, z); // tight plugs on the right face
    for (const z of [1.2, 1.4]) place(add(hd, cylX(0.012, 0.004, 20), M.steelDark), -0.156, 0.875, z); // and the left
    box(hd, 0.075, 0.07, 0.03, HOUSE.head, -0.1775, HEAD_Y0 + 0.08, headZ1 - 0.015); // the cast boss at the front-left corner the thermostat housing seats on (EPC MAK533: the square pad on the front face's left; fluids.js: y:waterOutlet)
    const hb = part('headBolts', root, [0, 0.8, 0], [0.12, 1.02, 1.3]);
    const bolt = (x, z, long) => {
      place(add(hb, cylY(0.006, long ? 0.127 : 0.107), M.steel), x, deck + (long ? 0.1005 : 0.0905), z); // 107 mm No.1, 127 mm No.2 (manual)
      place(hexY(hb, 0.0095, 0.008), x, deck + (long ? 0.164 : 0.144), z);
    };
    for (const z of JZ) for (const sx of [-1, 1]) bolt(sx * 0.055, z, false); // No.1: ten down the middle rows
    for (const z of [JZ[1], JZ[3]]) for (const sx of [-1, 1]) bolt(sx * 0.118, z, false); // No.1: four more outboard
    for (const z of [JZ[0], JZ[4]]) for (const sx of [-1, 1]) bolt(sx * 0.118, z, true); // No.2: the four long ones at the ends
    const sc = part('swirlChambers', root, [-0.25, 0.3, 0], [-0.04, 0.9, 1.3]);
    for (const z of CZ) {
      place(add(sc, cylY(0.02, 0.025), M.steelDark), -0.038, deck + 0.0155, z); // the chamber insert (11106-54120): a steel cup pressed flush into the head's underside, the spherical cavity inside it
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
        const lift = place(add(lf, cylY(0.0205, 0.03), M.enPiston), x, HEAD_Y1 + 0.0, z); // the bucket, Ø41 (manual), y 0.985..1.015
        const shim = place(add(lf, cylY(0.012, 0.003), M.steelDark), x, HEAD_Y1 + 0.0165, z); // the adjusting shim on top
        const peak = FIRE[i] + (k ? 1.5 * Math.PI : 2.5 * Math.PI); // exhaust peaks 270° after firing TDC, intake 450°
        valves.push({g, lifter: lift, shim, retainer: r, keeper: kp, spring: sg, x, z, peak});
      }
    });
    // the camshaft: journals at the five caps, a lobe over every lifter set to its valve's timing, nose to the pulley
    const cs = part('camshaft', root, [0, 1.3, 0], [0, CAM_Y, 1.55]);
    camG = spin(cs, 0.015, CAM_Y, 0, 0.5);
    place(add(camG, cylZ(0.0115, headZ1 + 0.05 - (headZ0 + 0.02), 0.0115, 16), M.steel), 0, 0, (headZ0 + 0.02 + headZ1 + 0.05) / 2);
    JZ.forEach((z, i) => place(add(camG, cylZ(i ? 0.014 : 0.0175, 0.028, i ? 0.014 : 0.0175, 24), M.steel), 0, 0, z)); // the journals: No.1 Ø35 at the front, the rest Ø28 (manual)
    for (const v of valves) {
      const psi = Math.PI - v.peak / 2; // the lobe points down (full lift) when the crank stands at the valve's peak
      const lobe = add(camG, cylZ(0.018, 0.016, 0.018, 24), M.steel);
      lobe.position.set(0.007 * Math.sin(psi), 0.007 * Math.cos(psi), v.z);
    }
    place(add(camG, new THREE.BoxGeometry(0.005, 0.005, 0.02), M.steelDark), 0, 0.012, headZ1 + 0.065); // the woodruff key
    const cc = part('camCaps', root, [0, 1.42, 0], [0.015, CAM_Y + 0.02, 1.32]);
    JZ.forEach((z, i) => {
      box(cc, 0.05, 0.03, 0.028, M.alu, 0.015, CAM_Y + 0.004, z);
      place(add(cc, ringZ(i ? 0.0142 : 0.0177, i ? 0.019 : 0.022, 0.028, 24), M.brass), 0.015, CAM_Y, z); // the bearing, No.1 the larger
      for (const sx of [-1, 1]) {
        place(add(cc, cylY(0.004, 0.04), M.steel), 0.015 + sx * 0.019, CAM_Y + 0.0, z);
        place(hexY(cc, 0.006, 0.005), 0.015 + sx * 0.019, CAM_Y + 0.0215, z);
      }
    });
    const cl = part('camSeal', root, [0, 1.3, 0.25], [0.015, CAM_Y, headZ1 + 0.02]);
    place(add(cl, ringZ(0.0115, 0.017, 0.008, 24), M.rubber), 0.015, CAM_Y, headZ1 + 0.012);
    box(cl, 0.085, 0.065, 0.008, M.aluDark, 0.015, CAM_Y, headZ1 + 0.009); // the retainer plate on the head's front, four bolts (manual)
    place(add(cl, ringZ(0.017, 0.04, 0.004, 32), M.aluDark), 0.015, CAM_Y, headZ1 + 0.015); // its seal boss
    box(cl, 0.087, 0.067, 0.002, M.enGasket, 0.015, CAM_Y, headZ1 + 0.004);
    for (const [dx, dy] of [[-0.034, 0.024], [0.034, 0.024], [-0.034, -0.024], [0.034, -0.024]]) place(hexZ(cl, 0.004, 0.005), 0.015 + dx, CAM_Y + dy, headZ1 + 0.0155);
    const cpu = part('camPulley', root, [0, 1.3, 0.45], [0.015, CAM_Y + 0.05, ZB]);
    const cpuG = spin(cpu, 0.015, CAM_Y, ZB, 0.5);
    add(cpuG, gearGeo(44, 0.07, 0.026, 0.04, 0, 0.0008), M.steel);
    place(add(cpuG, cylZ(0.04, 0.03, 0.04, 32), M.steel), 0, 0, 0);
    place(hexZ(cpuG, 0.009, 0.01), 0, 0, 0.02); // the bolt
    place(add(cpuG, ringZ(0.009, 0.02, 0.003, 20), M.steel), 0, 0, 0.0155);
    // the cover over the cam in two pieces (EPC MAK533): the cast No.1 frame (11201) on the head with four bolts, the pressed
    // No.2 top (11212) on it with ten cap nuts on studs round its rim; filler cap; the ventilation hose to the intake
    const cv = part('camCover', root, [0, 1.6, 0], [0, COVER_Y1, 1.3]);
    box(cv, 0.17, 0.032, headLen - 0.04, HOUSE.cover, 0, HEAD_Y1 + 0.004 + 0.016, headZc); // No.1: the cast frame, 32 mm tall
    box(cv, 0.16, 0.004, headLen - 0.03, M.enGasket, 0, HEAD_Y1 + 0.002, headZc); // its gasket (11213)
    for (const z of [headZ0 + 0.045, headZ1 - 0.045]) for (const sx of [-1, 1]) {
      place(hexY(cv, 0.005, 0.006), sx * 0.07, HEAD_Y1 + 0.039, z); // its four bolts with their seal washers
      place(add(cv, ringZ(0.005, 0.011, 0.003, 16), M.rubber), sx * 0.07, HEAD_Y1 + 0.0375, z).rotation.x = Math.PI / 2;
    }
    box(cv, 0.15, COVER_Y1 - HEAD_Y1 - 0.038, headLen - 0.05, HOUSE.cover, 0, (HEAD_Y1 + 0.038 + COVER_Y1) / 2, headZc); // No.2: the pressed top
    box(cv, 0.11, 0.01, headLen - 0.1, HOUSE.cover, 0, COVER_Y1 + 0.001, headZc); // its domed centre
    box(cv, 0.152, 0.002, headLen - 0.048, M.enGasket, 0, HEAD_Y1 + 0.037, headZc); // the gasket between the two (11224)
    for (const z of [1.1, 1.2, 1.3, 1.4, 1.5]) for (const sx of [-1, 1]) {
      box(cv, 0.016, 0.005, 0.02, HOUSE.cover, sx * 0.083, HEAD_Y1 + 0.0385, z); // the flange ears round the rim
      place(add(cv, cylY(0.003, 0.012), M.steel), sx * 0.083, HEAD_Y1 + 0.047, z); // the studs (11158)
      place(hexY(cv, 0.0055, 0.008), sx * 0.083, HEAD_Y1 + 0.045, z); // the cap nuts (11201A)
    }
    // the engine hanger brackets (12281 right front, 12282 left rear) on the head's flanges: the lifting hooks
    const hk = part('hangers', root, [0, 0.9, 0], [0.1, HEAD_Y1 + 0.05, 1.54]);
    for (const [x, z, sx] of [[0.1, headZ1 - 0.07, 1], [-0.1, headZ0 + 0.09, -1]]) {
      box(hk, 0.025, 0.005, 0.04, M.steelDark, x, HEAD_Y1 + 0.0025, z); // the foot on the head's top flange outboard of the cover's frame
      box(hk, 0.005, 0.05, 0.04, M.steelDark, x + sx * 0.01, HEAD_Y1 + 0.03, z); // the upright plate
      place(add(hk, ringZ(0.008, 0.016, 0.005, 16), M.steelDark), x + sx * 0.01, HEAD_Y1 + 0.063, z).rotation.y = Math.PI / 2; // the eye
      for (const dz of [-0.013, 0.013]) place(hexY(hk, 0.0035, 0.004), x - sx * 0.003, HEAD_Y1 + 0.007, z + dz); // its two bolts
    }
    const fc = part('oilFiller', root, [0, 1.8, 0], [0, COVER_Y1 + 0.03, 1.15]); // at the cover's rear end, on the centre line (owners' photographs)
    place(add(fc, cylY(0.02, 0.012), M.iron), 0, COVER_Y1 + 0.012, 1.15); // the neck
    place(add(fc, cylY(0.027, 0.014, 0.025), M.rubber), 0, COVER_Y1 + 0.025, 1.15); // the cap
    place(add(fc, ringZ(0.019, 0.024, 0.002, 20), M.enGasket), 0, COVER_Y1 + 0.018, 1.15).rotation.x = Math.PI / 2;
    const vh = part('ventHose', root, [-0.1, 1.2, 0], [-0.15, 1.12, 1.4]);
    place(add(vh, cylY(0.011, 0.02, 0.011, 16), M.iron), -0.04, COVER_Y1 + 0.016, 1.36); // the separator's outlet on the cover
    tube(vh, [[-0.04, COVER_Y1 + 0.02, 1.36], [-0.08, 1.11, 1.33], [-0.2, 1.115, 1.26], [-0.28, 1.115, 1.225], [-0.315, 1.1, 1.21]], 0.0075, M.kHose); // back to the air hose's top just ahead of the elbow at the manifold's rear end (exhaust.js: hose No.2, Ø70, its axis at y 1.063 there)
    place(add(vh, cylY(0.0075, 0.02, 0.0075, 12), M.steelDark), -0.315, 1.09, 1.21); // the nipple down into the air hose
    for (const p of [[-0.04, COVER_Y1 + 0.022, 1.36], [-0.315, 1.102, 1.21]]) place(add(vh, ringZ(0.0075, 0.0105, 0.006, 16), M.steelDark), ...p).rotation.x = Math.PI / 2;
    // the dipstick: guide tube up the block's left face behind the injection pump, its support on the manifold, the handle by the firewall (owners' photographs: left rear)
    const ds = part('dipstick', root, [-0.3, 0.3, 0], [-0.19, 0.97, 1.08]);
    const gTop = 0.97;
    const gBot = CY + 0.1;
    const guide = place(add(ds, cylY(0.005, gTop - gBot, 0.005, 10), M.steel), -0.165, (gTop + gBot) / 2, 1.08);
    guide.rotation.z = 0.1;
    place(add(ds, new THREE.TorusGeometry(0.014, 0.003, 8, 20), M.rubber), -0.19, gTop + 0.016, 1.08);
    box(ds, 0.014, 0.03, 0.012, M.rubber, -0.189, gTop + 0.002, 1.08); // the handle, just inboard of the manifold's log
    box(ds, 0.03, 0.004, 0.012, M.steelDark, -0.19, 0.9, 1.08); // the support to the manifold's rear stud
    place(hexY(ds, 0.005, 0.005), -0.19, 0.904, 1.08);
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
    const tbm = tube(tb, beltPath(circles, 0), 0.003, M.stBelt, 6, true); // a 6 × 30 mm toothed ribbon (129 teeth × 31 mm wide), scaled flat
    tbm.position.z = ZB;
    tbm.scale.z = 5;
    const i1 = part('idler1', root, [-0.2, 0, 0.5], [-0.11, 0.55, ZB]);
    const i1G = spin(i1, -0.11, 0.6, ZB, 1.2);
    add(i1G, cylZ(0.03, 0.026, 0.03, 32), M.steel);
    idlers.push(i1G);
    place(add(i1, cylZ(0.012, 0.03, 0.012, 16), M.steelDark), -0.11, 0.6, ZB - 0.02); // the idler's pivot boss
    box(i1, 0.016, 0.07, 0.01, M.iron, -0.14, 0.565, ZB - 0.02); // the tensioner arm down to its pivot
    place(add(i1, cylZ(0.006, 0.012, 0.006, 12), M.steelDark), -0.14, 0.53, ZB - 0.02); // the pivot bolt
    (() => {
      // the tension spring from the arm to its bracket on the case
      const A = new V3(-0.125, 0.585, ZB - 0.03);
      const B = new V3(-0.175, 0.545, ZB - 0.03);
      const d = B.clone().sub(A);
      const s = add(i1, helixY(0.005, 0.0012, 10, d.length()), M.clSpring, false);
      s.position.copy(A);
      s.quaternion.setFromUnitVectors(Y, d.normalize());
      box(i1, 0.012, 0.02, 0.006, M.steelDark, -0.18, 0.543, ZB - 0.03); // the spring bracket
    })();
    const i2 = part('idler2', root, [0.2, 0, 0.5], [0.11, 0.86, ZB]);
    const i2G = spin(i2, 0.11, 0.83, ZB, 1.2);
    add(i2G, cylZ(0.03, 0.026, 0.03, 32), M.steel);
    idlers.push(i2G);
    place(hexZ(i2, 0.007, 0.008), 0.11, 0.83, ZB + 0.017);
    place(add(i2, cylZ(0.012, 0.03, 0.012, 16), M.steelDark), 0.11, 0.83, ZB - 0.02);
    const c1 = part('timingCover1', root, [0, 0, 0.7], [-0.25, 0.62, ZC]);
    {
      // the lower cover (11321-54021 photos): a 60 mm deep plastic shield over the belt, idlers and pump pulley, wide at the top,
      // rounded under the crank, with the water pump's hub through a round opening and the crank nose through a small one
      const pts = [[-0.3, 0.905], [0.16, 0.905], [0.14, 0.72], [0.081, 0.56]];
      for (let k = 1; k <= 8; k++) {
        const a = -0.45 - (k / 8) * 1.65;
        pts.push([0.09 * Math.cos(a), CY + 0.09 * Math.sin(a)]);
      }
      pts.push([-0.19, 0.51], [-0.21, 0.55], [-0.175, 0.57], [-0.175, 0.66], [-0.26, 0.69], [-0.3, 0.75]); // the notch in the left edge the water pump's inlet stub comes out through
      const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      for (const [y, r] of [[WP.y, 0.05], [CY, 0.028]]) {
        const h = new THREE.Path();
        h.absarc(0, y, r, 0, TAU, false);
        sh.holes.push(h);
      }
      const g = new THREE.ExtrudeGeometry(sh, {depth: 0.06, bevelEnabled: false});
      g.translate(0, 0, ZC - 0.061);
      add(c1, g, HOUSE.cover); // z 1.645..1.705
    }
    for (let k = 0; k < 4; k++) box(c1, 0.08, 0.004, 0.006, HOUSE.cover, -0.24, 0.79 + 0.025 * k, ZC + 0.002); // the louvres pressed into its upper left face over the pump pulley (3L front photographs)
    box(c1, 0.012, 0.03, 0.008, M.steel, 0.0, 0.5, ZC + 0.002); // the timing pointer at the pulley's rim
    for (const [x, y] of [[-0.29, 0.89], [0.15, 0.89], [0.133, 0.71], [0.086, 0.57], [-0.185, 0.525], [-0.29, 0.74], [-0.05, 0.53], [-0.07, 0.895], [0.05, 0.895], [-0.2, 0.69], [0.095, 0.64]]) place(hexZ(c1, 0.0045, 0.006), x, y, ZC + 0.002); // the eleven flange bolts round the rim (manual)
    const c2 = part('timingCover2', root, [0, 0, 0.85], [0.13, 1.05, ZC]);
    {
      // the upper cover (11322-54021): a small steel shield over the cam pulley, narrowing upward, lapping the lower cover's top edge; the
      // thermostat housing stands outboard of its left edge (EPC 110642: the square pad beside the belt's left run)
      const sh = new THREE.Shape([[-0.21, 0.9], [0.14, 0.9], [0.1, 1.13], [-0.06, 1.13]].map(([x, y]) => new THREE.Vector2(x, y)));
      const g = new THREE.ExtrudeGeometry(sh, {depth: 0.047, bevelEnabled: false});
      g.translate(0, 0, ZC - 0.041);
      add(c2, g, HOUSE.cover); // z 1.665..1.712, ahead of the thermostat housing's cap (z ≤ 1.661) at the head's left front corner
    }
    for (const [x, y] of [[-0.19, 0.915], [0.125, 0.915], [-0.05, 1.115], [0.09, 1.115]]) place(hexZ(c2, 0.0045, 0.006), x, y, ZC + 0.009);
    // the injection pump: body behind the timing case on the left, driven through the case by its pulley; stay to the block
    const ip = part('injPump', root, [-0.45, -0.05, 0], [INJ.x - 0.05, INJ.y, 1.42]);
    place(add(ip, cylZ(0.05, 0.17, 0.05, 32), HOUSE.box), INJ.x, INJ.y, 1.435); // the pump body, z 1.35..1.52 (a housing: glass in the x-ray, the inside shows)
    box(ip, 0.085, 0.085, 0.07, HOUSE.box, INJ.x, INJ.y, 1.315); // the square distributor head at the rear (Denso VE 22100-54860 photos)
    CZ.forEach((zc, i) => {
      const a = ((i - 1.5) / 4) * Math.PI * 0.6;
      place(hexZ(ip, 0.0085, 0.016), INJ.x + 0.036 * Math.sin(a), INJ.y + 0.036 * Math.cos(a), 1.277); // the four delivery valve holders out of the head's rear face
    });
    box(ip, 0.004, 0.04, 0.012, M.steelDark, INJ.x - 0.047, INJ.y + 0.055, 1.43); // the throttle lever on the governor housing's left face
    box(ip, 0.09, 0.06, 0.08, HOUSE.box, INJ.x, INJ.y + 0.055, 1.43); // the governor housing on top, under the manifold's log (y 0.9) and clear of the head's left face (-0.1565)
    place(add(ip, cylZ(0.03, 0.1, 0.03, 24), M.aluDark), INJ.x, INJ.y, ZF - 0.05); // the drive hub through to the case
    place(add(ip, cylZ(0.056, 0.012, 0.056, 32), M.aluDark), INJ.x, INJ.y, 1.526); // the mounting flange on the case
    for (const dx of [-0.046, 0.046]) {
      place(add(ip, cylZ(0.004, 0.02, 0.004, 8), M.steel), INJ.x + dx, INJ.y + 0.025, 1.54); // the two studs through the flange's slots
      place(hexZ(ip, 0.0065, 0.006), INJ.x + dx, INJ.y + 0.025, 1.536); // and their nuts (manual: two nuts, then the stay)
    }
    box(ip, 0.012, 0.13, 0.04, M.iron, -0.155, INJ.y - 0.095, 1.47); // the stay to the block's left face, ahead of the filter bracket
    bar(ip, [-0.16, INJ.y - 0.03, 1.47], [INJ.x - 0.03, INJ.y - 0.045, 1.47], 0.006, M.steelDark, 8);
    for (const [k, z] of [[0, 1.3], [1, 1.33]]) place(add(ip, cylX(0.009, 0.02, 12), M.brass), INJ.x - 0.056, INJ.y + 0.03 + 0.02 * k, z); // the inlet and overflow unions on the left face
    box(ip, 0.03, 0.04, 0.004, M.steelDark, INJ.x + 0.035, INJ.y + 0.075, 1.44); // the throttle lever's stop plate, up off the governor housing's right end
    // ---- the pump's inside (Bosch VE technical instruction figs 4, 7 and 10; the 3L's Denso 096000-352): the drive end
    // at the case (z 1.52), the distributor head at the rear (z 1.28–1.35), everything on the pump's axis; the body opens
    // sideways with the POMPA view's set-apart, the pieces fan out along the axis
    {
      const X = INJ.x;
      const Y = INJ.y;
      const SUBK = 'injpump';
      const EXV = [-0.45, -0.05, 0];
      const P = (key, sx) => part(key, root, EXV, [X, Y, 1.42], SUBK, sx);
      const rotG = (parent, z, list, y = Y) => {
        const g = new THREE.Group();
        g.position.set(X, y, z);
        g.userData.z0 = z;
        parent.add(g);
        list.push(g);
        return g;
      };
      const bodyP = byKey.injPump;
      bodyP.sub = SUBK;
      bodyP.sx = new V3(0, 0.19, 0.04); // the body (with its head, housing, flange and stay) lifts straight up, clear of the camera on the left
      // the drive shaft, its dogs for the cam plate
      const sh = P('ipShaft', [0, 0, 0.16]);
      const shG = rotG(sh, 1.49, IP.rot);
      place(add(shG, cylZ(0.009, 0.14, 0.009, 16), M.steel), 0, 0, 0);
      box(shG, 0.03, 0.006, 0.01, M.steel, 0, 0, -0.066); // the dogs
      // the vane supply pump: the eccentric ring stands, the rotor and vanes turn
      const vp = P('ipVanePump', [0, 0, 0.11]);
      place(add(vp, cylZ(0.027, 0.012, 0.027, 24), M.aluDark), X, Y + 0.004, 1.505); // the eccentric ring, 4 mm off the axis
      const vpG = rotG(vp, 1.505, IP.rot);
      place(add(vpG, cylZ(0.016, 0.013, 0.016, 16), M.steel), 0, 0, 0);
      box(vpG, 0.004, 0.044, 0.011, M.steelDark, 0, 0, 0);
      box(vpG, 0.044, 0.004, 0.011, M.steelDark, 0, 0, 0);
      // the pressure control valve on the body's right flank
      const pv = P('ipPressureValve', [0.04, 0.1, 0.04]);
      place(add(pv, cylY(0.007, 0.024, 0.007, 12), M.brass), X + 0.015, Y + 0.058, 1.5); // on the body's top at the drive end, ahead of the governor housing
      place(hexY(pv, 0.0065, 0.006), X + 0.015, Y + 0.073, 1.5);
      // the governor's gear pair: the small gear on the shaft, the big one on the governor shaft above, geared up
      const gg = P('ipGovGears', [0, 0.05, 0.07]);
      add(rotG(gg, 1.472, IP.rot), gearGeo(16, 0.014, 0.008, 0.009, 0, 0.0007), M.gear);
      add(rotG(gg, 1.472, IP.rot2, Y + 0.036), gearGeo(26, 0.022, 0.008, 0.005, 0, 0.0007), M.gear);
      // the flyweights on the governor shaft, the sliding sleeve they push
      const fw = P('ipFlyweights', [0, 0.13, 0.03]);
      place(add(fw, cylZ(0.004, 0.08, 0.004, 10), M.steel), X, Y + 0.036, 1.437); // the governor shaft
      const fwG = rotG(fw, 1.452, IP.rot2, Y + 0.036);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 2 * Math.PI;
        const m = box(fwG, 0.008, 0.012, 0.014, M.steelDark, 0.009 * Math.cos(a), 0.009 * Math.sin(a), 0);
        m.rotation.z = a;
        IP.weights.push({m, a});
      }
      IP.sleeve = place(add(fw, cylZ(0.0065, 0.014, 0.0065, 12), M.brass), X, Y + 0.036, 1.428);
      IP.sleeveZ = 1.428;
      // the levers from the sleeve down to the control collar, the pivot pin, the governor spring up to the control lever's shaft
      const lv = P('ipLevers', [0, 0.1, -0.03]);
      bar(lv, [X, Y + 0.052, 1.421], [X, Y + 0.008, 1.371], 0.003, M.steelDark, 8); // the tensioning and starting levers, read as one
      bar(lv, [X - 0.004, Y + 0.036, 1.421], [X - 0.004, Y + 0.052, 1.421], 0.0025, M.steelDark, 8);
      place(add(lv, cylX(0.003, 0.024, 8), M.steel), X, Y + 0.052, 1.421); // the pivot M2
      bar(lv, [X, Y + 0.054, 1.421], [X, Y + 0.075, 1.432], 0.004, M.clSpring, 8); // the governor spring to the control lever shaft
      // the governor cover with the overflow restriction, on the housing's top
      const gc = P('ipGovCover', [0, 0.2, 0]);
      box(gc, 0.08, 0.008, 0.07, M.alu, X, Y + 0.089, 1.43); // y 0.885..0.893, under the manifold's log
      place(add(gc, cylX(0.006, 0.02, 10), M.brass), X - 0.045, Y + 0.085, 1.43); // the overflow union
      // the roller ring (the rollers toward the drive end) and the cam plate riding it, its four lobes toward the rollers
      const rr = P('ipRollerRing', [0, 0, 0.05]);
      IP.ring = rotG(rr, 1.418, []);
      place(add(IP.ring, cylZ(0.03, 0.006, 0.03, 24), M.aluDark), 0, 0, 0);
      for (let i = 0; i < 4; i++) {
        const a = ((i + 0.5) / 4) * 2 * Math.PI;
        place(add(IP.ring, cylZ(0.004, 0.008, 0.004, 10), M.steelDark), 0.017 * Math.cos(a), 0.017 * Math.sin(a), -0.005);
      }
      const cp = P('ipCamPlate', [0, 0, 0.02]);
      const cpG = rotG(cp, 1.404, IP.rot);
      IP.stroke.push(cpG);
      place(add(cpG, cylZ(0.024, 0.008, 0.024, 24), M.steel), 0, 0, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 2 * Math.PI;
        place(add(cpG, cylZ(0.0055, 0.006, 0.0055, 10), M.steel), 0.017 * Math.cos(a), 0.017 * Math.sin(a), 0.006); // the lobes
      }
      // the plunger return springs beside the plunger
      const ps = P('ipPlungerSprings', [0, -0.07, 0]);
      for (const dx of [-0.016, 0.016]) place(add(ps, cylZ(0.006, 0.02, 0.006, 12), M.clSpring), X + dx, Y, 1.386);
      // the plunger, turning and stroking, in the head's bushing; the control collar on it
      const pl = P('ipPlunger', [0, 0, -0.06]);
      const plG = rotG(pl, 1.36, IP.rot);
      IP.stroke.push(plG);
      place(add(plG, cylZ(0.005, 0.1, 0.005, 12), M.steel), 0, 0, 0);
      box(plG, 0.011, 0.002, 0.012, M.steelDark, 0, 0, -0.03); // the distributor slot, read as a flat
      const hb = P('ipHeadBushing', [0, 0, -0.11]);
      place(add(hb, cylZ(0.009, 0.05, 0.009, 16), M.aluDark), X, Y, 1.325);
      const cc = P('ipControlCollar', [0, 0.07, -0.04]);
      IP.collar = place(add(cc, cylZ(0.01, 0.012, 0.01, 16), M.brass), X, Y, 1.376);
      IP.collarZ = 1.376;
      // the four delivery valves in their holders on the head's rear face
      const dv = P('ipDeliveryValves', [0, 0, -0.17]);
      CZ.forEach((zc, i) => {
        const a = ((i - 1.5) / 4) * Math.PI * 0.6;
        place(add(dv, cylZ(0.004, 0.03, 0.004, 10), M.steel), X + 0.036 * Math.sin(a), Y + 0.036 * Math.cos(a), 1.3);
      });
      // the timing device under the pump: the transverse piston, its spring, the sliding block's pin up to the roller ring
      const tm = P('ipTimer', [0, -0.13, 0]);
      box(tm, 0.07, 0.02, 0.026, M.aluDark, X, Y - 0.032, 1.41); // inside the body's bottom (r 50), over the oil cooler (top 0.756)
      place(add(tm, cylX(0.008, 0.045, 12), M.steel), X - 0.01, Y - 0.032, 1.41);
      place(add(tm, cylX(0.006, 0.02, 10), M.clSpring), X + 0.024, Y - 0.032, 1.41);
      bar(tm, [X, Y - 0.032, 1.41], [X, Y - 0.028, 1.418], 0.003, M.steelDark, 8);
      // the cold start device on the body's left flank: the wax capsule with its two coolant stubs, its lever to the roller ring
      const ac = P('ipACSD', [-0.13, -0.03, 0.03]);
      place(add(ac, cylX(0.014, 0.03, 14), M.aluDark), X - 0.062, Y - 0.012, 1.468);
      for (const dz of [-0.009, 0.009]) place(add(ac, cylX(0.005, 0.02, 8), M.brass), X - 0.084, Y - 0.012, 1.468 + dz);
      bar(ac, [X - 0.06, Y - 0.012, 1.455], [X - 0.03, Y - 0.006, 1.421], 0.003, M.steelDark, 8);
      // the fuel through the pump: inlet union, vane pump, the body's chamber, the plunger, the head, out at a delivery valve
      const a1 = ((0 - 1.5) / 4) * Math.PI * 0.6;
      flows.add('fuel', [[X - 0.07, Y + 0.03, 1.3], [X - 0.04, Y + 0.025, 1.43], [X, Y + 0.004, 1.505], [X + 0.024, Y + 0.012, 1.45], [X + 0.012, Y + 0.006, 1.39], [X, Y, 1.34], [X + 0.036 * Math.sin(a1), Y + 0.036 * Math.cos(a1), 1.3], [X + 0.036 * Math.sin(a1), Y + 0.036 * Math.cos(a1), 1.27]], {n: 22, r: 0.0028, speed: 0.07});
    }
    const ipp = part('injPumpPulley', root, [-0.35, 0, 0.5], [INJ.x, INJ.y + 0.05, ZB]);
    injG = spin(ipp, INJ.x, INJ.y, ZB, 0.5);
    add(injG, gearGeo(44, 0.07, 0.026, 0.04, 0, 0.0008), M.steel);
    place(add(injG, cylZ(0.04, 0.03, 0.04, 32), M.steel), 0, 0, 0);
    place(hexZ(injG, 0.011, 0.012), 0, 0, 0.02); // the nut
    // the four pipes from the distributor head over the top to the nozzles, clamped in pairs
    const pp = part('injPipes', root, [-0.45, 0.35, 0], [-0.17, 1.03, 1.2]);
    CZ.forEach((zc, i) => {
      const a = ((i - 1.5) / 4) * Math.PI * 0.6; // the outlets fan out of the head's rear
      const P0 = [INJ.x + 0.036 * Math.sin(a), INJ.y + 0.036 * Math.cos(a), 1.262]; // behind the holders, off the head's rear face
      const xr = -0.192 + 0.008 * i; // the four rise side by side between the manifold's log and the head, in the gap between runners 2 and 3
      const PP = [P0, [INJ.x + 0.05 * Math.sin(a), INJ.y + 0.03 + 0.05 * Math.cos(a), 1.248], [xr, 0.885, 1.3], [xr, 0.985, 1.32], [-0.176, 1.012, zc - 0.02], [-0.166, 1.028, zc]]; // out behind the head, over its top to the head's face under the manifold's log, up between runners 2 and 3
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
      bar(nz, [-0.126, 0.97, zc], [-0.135, 0.982, zc], 0.015, M.steelDark, 6); // the ring packing nut on the head's sloped shoulder
      bar(nz, [-0.075, 0.9, zc], [-0.066, 0.887, zc], 0.006, M.steel, 10); // the nozzle tip in the chamber
      place(add(nz, cylX(0.0045, 0.012, 10), M.steel), -0.161, 1.028, zc); // the pipe union on the holder's outer flank (the leak-off banjo takes the top)
      bar(nz, [-0.148, 1.0, zc], [-0.152, 1.045, zc], 0.0055, M.steelDark, 8);
      bar(gp, [-0.165, 0.952, zc - 0.035], [-0.09, 0.9, zc - 0.035], 0.0055, M.steelDark, 10); // the plug body
      bar(gp, [-0.165, 0.952, zc - 0.035], [-0.174, 0.958, zc - 0.035], 0.004, M.brass, 8); // the terminal
      place(hexY(gp, 0.0045, 0.004), -0.172, 0.961, zc - 0.035); // its nut
    }
    box(gp, 0.002, 0.012, CZ[0] - CZ[3] + 0.02, M.brass, -0.176, 0.962, (CZ[0] + CZ[3]) / 2 - 0.035); // the bus bar linking the four: a flat brass strip
    const lp = part('leakPipe', root, [-0.35, 0.85, 0], [-0.17, 1.06, 1.3]);
    tube(lp, [[-0.15, 1.053, CZ[0] + 0.01], [-0.15, 1.053, CZ[3] - 0.01]], 0.0035, M.steel, 6); // along the holders' tops
    for (const zc of CZ) place(add(lp, cylZ(0.006, 0.01, 0.006, 12), M.steelDark), -0.15, 1.052, zc); // the banjo unions on the holders' tops
    const LK = [[-0.15, 1.053, CZ[3] - 0.012], [-0.205, 1.0, 1.055], [-0.26, 0.93, 1.04], [-0.285, 0.87, 1.1], [-0.28, 0.85, 1.2], [-0.258, 0.85, 1.28]]; // round the manifold's rear end, forward along its outer face
    tube(lp, LK, 0.004, M.kHose, 6); // the return hose to the pump's overflow
    flows.add('ret', [[-0.15, 1.053, CZ[0] + 0.01], ...LK], {n: 10, r: 0.003, speed: 0.12});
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
    tube(im, [[-0.235, 0.95, 1.14], [-0.235, 1.0, 1.14], [-0.25, 1.04, 1.14], [-0.28, 1.06, 1.145], [-0.3, 1.06, 1.15]], 0.03, M.alu, 16); // the inlet elbow on the REAR end, rising and turning out to the air hose that comes forward from the cleaner at the left rear (LN1xx bay photographs)
    place(add(im, ringZ(0.03, 0.034, 0.006, 24), M.alu), -0.295, 1.06, 1.15).rotation.y = Math.PI / 2; // its lip
    for (const z of [1.085, 1.555]) place(add(im, cylX(0.004, 0.02, 8), M.steel), -0.27, 0.95, z); // the studs
    const em = part('exhaustManifold', root, [0.5, 0.15, 0], [0.22, 0.95, 1.2]);
    for (const zc of CZ) place(add(em, cylX(0.02, 0.06, 16), M.iron), 0.185, 0.9, zc); // the runners
    place(add(em, cylZ(0.028, 0.41, 0.028, 20), M.iron), 0.215, 0.9, 1.315); // the log, z 1.11..1.52 (EPC MAB249K, 17141-54110)
    place(add(em, cylY(0.026, 0.1, 0.03), M.iron), 0.225, 0.84, 1.207); // the collector turns down between cylinders 3 and 4 (the LN106 turbo-kit guide's photographs of the stock manifold's outlet)
    box(em, 0.09, 0.008, 0.07, M.iron, 0.225, 0.786, 1.207); // the triangular three-stud flange to the exhaust pipe
    for (const [dx, dz] of [[-0.035, 0.02], [0.035, 0.02], [0, -0.028]]) place(add(em, cylY(0.004, 0.02), M.steel), 0.225 + dx, 0.775, 1.207 + dz); // the three studs
    box(em, 0.003, 0.06, 0.5, M.enGasket, 0.1565, 0.9, 1.32); // the gasket
    box(em, 0.09, 0.003, 0.42, M.enShield, 0.21, 0.94, 1.32); // the stamped heat insulator over the log, its three stiffening ribs
    for (const dx of [-0.03, 0, 0.03]) box(em, 0.008, 0.004, 0.4, M.enShield, 0.21 + dx, 0.943, 1.32);
    box(em, 0.003, 0.04, 0.42, M.enShield, 0.255, 0.92, 1.32);
    box(em, 0.003, 0.09, 0.08, M.enShield, 0.262, 0.84, 1.207); // its skirt beside the collector
    for (const z of [1.1, 1.54]) place(add(em, cylX(0.005, 0.02, 8), M.steel), 0.165, 0.9, z); // the studs
    // the water pump on the case, inside the timing belt's loop; its pulley and the fan ahead of the covers
    const wp = part('waterPump', root, [0.3, 0, 0.5], [WP.x + 0.05, WP.y, ZF + 0.04]);
    box(wp, 0.13, 0.13, 0.008, M.aluDark, WP.x, WP.y, ZF + 0.016); // the flange on the case
    box(wp, 0.13, 0.13, 0.002, M.enGasket, WP.x, WP.y, ZF + 0.011); // its gasket
    place(add(wp, latheZ([[0.03, 0], [0.052, 0], [0.052, 0.014], [0.034, 0.044], [0.034, 0.06], [0.03, 0.06], [0.03, 0]], 32), M.aluDark), WP.x, WP.y, ZF + 0.02); // the body: a bell off the flange tapering forward to the hub boss, z 1.64..1.70 (Aisin 16100-59155 photos)
    bar(wp, [WP.x - 0.03, WP.y - 0.02, ZF + 0.026], [-0.14, 0.66, ZF + 0.026], 0.018, M.aluDark, 16); // the inlet casting down to the LEFT inside the belt case (the 2L-TE cutaway and the EPC's lower hose: a short run from the radiator's lower left outlet, the pipe only with power steering)
    bar(wp, [-0.14, 0.66, ZF + 0.026], [-0.2, 0.615, ZF + 0.026], 0.018, M.aluDark, 16);
    bar(wp, [-0.2, 0.615, ZF + 0.026], [-0.262, 0.595, ZF + 0.026], 0.02, M.aluDark, 16); // the inlet stub out through the lower cover's notch: hose No.2 slides over it (fluids.js), the by-pass nipple on its top, the heater return nipple under it
    bar(wp, [-0.245, 0.62, ZF + 0.026], [-0.245, 0.648, ZF + 0.026], 0.009, M.aluDark, 12); // the by-pass nipple, up
    bar(wp, [-0.225, 0.6, ZF + 0.026], [-0.225, 0.565, ZF + 0.026], 0.008, M.aluDark, 12); // the heater return nipple, down
    for (const [dx, dy] of [[-0.055, 0.055], [0.055, 0.055], [-0.055, -0.055], [0.055, -0.055], [-0.058, 0], [0.058, 0]]) place(hexZ(wp, 0.005, 0.006), WP.x + dx, WP.y + dy, ZF + 0.023); // six bolts round the flange
    const fp = part('fanPulley', root, [0, 0, 0.75], [WP.x, WP.y + 0.08, ZV]);
    const fpG = spin(fp, WP.x, WP.y, ZV, 0.084 / 0.064);
    add(fpG, cylZ(0.03, 0.11, 0.03, 20), M.steel); // the hub, out of the pump to the coupling
    fpG.children[0].position.z = -0.005;
    add(fpG, cylZ(0.052, 0.04, 0.052, 40), M.steelDark); // the pulley's core, z ZV ± 0.02
    for (const dz of [-0.018, 0, 0.018]) place(add(fpG, ringZ(0.052, 0.062, 0.004, 40), M.steel), 0, 0, dz); // three flanges: two V-grooves for the matched belt pair (90916-02211 ×2)
    place(add(fpG, cylZ(0.045, 0.006, 0.045, 32), M.steelDark), 0, 0, 0.034); // the pulley seat the coupling bolts to
    for (let k = 0; k < 4; k++) place(add(fpG, cylZ(0.004, 0.02, 0.004, 8), M.steel), 0.034 * Math.sin((k / 4) * TAU), 0.034 * Math.cos((k / 4) * TAU), 0.042); // the studs
    const fcp = part('fluidCoupling', root, [0, 0, 0.95], [WP.x, WP.y + 0.08, ZV + 0.075]);
    const fcG = spin(fcp, WP.x, WP.y, ZV + 0.075, 0.084 / 0.064);
    add(fcG, cylZ(0.072, 0.04, 0.072, 48), M.alu); // the coupling's cast drum, Ø144, z 1.815..1.855 (Aisin 16210-54xxx photos: a finned front face, four ears)
    place(add(fcG, cylZ(0.04, 0.022, 0.04, 32), M.alu), 0, 0, -0.03); // its rear hub down onto the pulley's seat
    place(add(fcG, latheZ([[0.02, 0], [0.072, 0], [0.062, 0.012], [0.02, 0.012], [0.02, 0]], 48), M.alu), 0, 0, 0.02); // the front cover's shallow cone
    for (let k = 0; k < 36; k++) {
      const f = add(fcG, new THREE.BoxGeometry(0.0015, 0.046, 0.01), M.alu); // the radial cooling fins, hub to rim
      const a = (k / 36) * TAU;
      f.position.set(Math.sin(a) * 0.045, Math.cos(a) * 0.045, 0.027);
      f.rotation.z = -a;
    }
    for (const r of [0.012, 0.018, 0.024]) place(add(fcG, new THREE.TorusGeometry(r, 0.0015, 6, 36), M.steelDark), 0, 0, 0.033); // the bimetal coil in the centre of the face
    for (let k = 0; k < 4; k++) {
      const e = add(fcG, new THREE.BoxGeometry(0.024, 0.016, 0.036), M.alu); // the four ears at the rim the fan bolts to
      const a = (k / 4) * TAU + Math.PI / 4;
      e.position.set(Math.sin(a) * 0.06, Math.cos(a) * 0.06, 0.038);
      e.rotation.z = -a;
    }
    place(add(fcG, cylZ(0.03, 0.036, 0.03, 24), M.alu), 0, 0, 0.038); // the fan's boss
    const fn = part('fan', root, [0, 0, 1.15], [0.12, WP.y + 0.1, FAN_Z]);
    fanG = spin(fn, WP.x, WP.y, FAN_Z, 0.084 / 0.064);
    add(fanG, cylZ(0.07, 0.012, 0.07, 32), M.gbPlastic); // the flat hub disc, Ø140
    for (let k = 0; k < 7; k++) {
      const b = add(fanG, new THREE.BoxGeometry(0.09, 0.15, 0.004), M.gbPlastic); // seven wide blades, tip Ø≈420 (16361-54040)
      const a = (k / 7) * TAU;
      b.position.set(Math.sin(a) * 0.135, Math.cos(a) * 0.135, 0);
      b.rotation.z = -a;
      b.rotation.y = 0.45;
    }
    for (let k = 0; k < 4; k++) place(hexZ(fanG, 0.0045, 0.006), 0.06 * Math.sin((k / 4) * TAU + Math.PI / 4), 0.06 * Math.cos((k / 4) * TAU + Math.PI / 4), 0.009); // the fan's nuts on the coupling's ears
    const vb = part('vBelt', root, [0, 0, 0.65], [0.15, 0.6, ZV]);
    for (const dz of [-0.009, 0.009]) tube(vb, beltPath([{x: ALT.x, y: ALT.y, r: 0.044}, {x: WP.x, y: WP.y, r: 0.064}, {x: 0, y: CY, r: 0.084}], ZV + dz), 0.0045, M.stBelt, 6, true); // the matched pair of 13 mm V-belts (90916-02211 ×2)
    // ---- the alternator, right and low, part by part (Nippondenso, 40 A general market / 55 A Japan per the EPC, the regulator external): the pulley, fan and
    // claw-pole rotor turn on the rotor shaft at the belt ratio; the drive end frame and the rectifier end frame are its
    // housings (glass shows the rotor inside the stator); the rectifier plate sits inside the rear frame, the brush
    // holder behind its wall on the slip rings under the plastic brush cover; the vacuum pump hangs on the shaft's rear
    // end. In the ALTERNATÖR view's set-apart the parts spread along the axis (sx), in the engine's they also leave it (ex).
    const AEX = [0.5, -0.15, 0.3];
    const aPart = (key, dz, at, sx = [0, 0, dz]) => part(key, root, [AEX[0] + 0.6 * sx[0], AEX[1] + 0.6 * sx[1], AEX[2] + 0.6 * sx[2]], at, 'alternator', sx);
    const ALT_RATE = 0.084 / 0.044; // crank pulley over alternator pulley
    const ap = aPart('altPulley', 0.3, [ALT.x, ALT.y + 0.05, ZV]);
    const apG = spin(ap, ALT.x, ALT.y, ZV, ALT_RATE);
    add(apG, cylZ(0.032, 0.036, 0.032, 32), M.steelDark); // the pulley's core
    for (const dz of [-0.016, 0, 0.016]) place(add(apG, ringZ(0.032, 0.04, 0.004, 32), M.steel), 0, 0, dz); // three flanges: a twin-groove Ø80 pulley for the belt pair
    place(add(apG, cylZ(0.011, 0.012, 0.011, 16), M.steel), 0, 0, -0.024); // the spacer collar down to the fan
    place(hexZ(apG, 0.008, 0.008), 0, 0, 0.022); // the nut
    const af = aPart('altFan', 0.22, [ALT.x, ALT.y - 0.05, 1.742]);
    const afG = spin(af, ALT.x, ALT.y, 1.742, ALT_RATE);
    add(afG, cylZ(0.028, 0.0025, 0.028, 24), M.steel); // the fan's plate
    for (let k = 0; k < 10; k++) {
      const b = add(afG, new THREE.BoxGeometry(0.022, 0.011, 0.0012), M.steel);
      const a = (k / 10) * TAU;
      b.position.set(Math.cos(a) * 0.038, Math.sin(a) * 0.038, 0);
      b.rotation.z = a;
      b.rotation.x = 0.55; // the blades, bent out of the plate
    }
    const aff = aPart('altFrontFrame', 0.15, [ALT.x + 0.06, ALT.y + 0.01, 1.71]);
    place(add(aff, latheZ([[0.014, 0.07], [0.02, 0.07], [0.02, 0.06], [0.04, 0.06], [0.052, 0.048], [0.06, 0.04], [0.06, 0], [0.056, 0], [0.056, 0.04], [0.046, 0.048], [0.014, 0.048], [0.014, 0.07]], 40), HOUSE.alt), ALT.x, ALT.y, 1.67); // the drive end frame: a cup from z 1.67, its face at 1.73 and the bearing boss' nose at 1.74, the fan 5 mm ahead of the face
    place(add(aff, ringZ(0.008, 0.014, 0.012, 20), M.steel), ALT.x, ALT.y, 1.728); // the front bearing in the nose
    place(add(aff, new THREE.BoxGeometry(0.03, 0.04, 0.04), HOUSE.alt), ALT.x - 0.045, ALT.y - 0.045, 1.69); // the lower mounting lug, cast on the frame outside the stator's diameter
    place(add(aff, new THREE.BoxGeometry(0.02, 0.02, 0.03), HOUSE.alt), ALT.x + 0.02, ALT.y + 0.055, 1.69); // the upper (adjusting) lug, under the lower radiator hose
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + 0.5;
      place(hexZ(aff, 0.0035, 0.004), ALT.x + Math.cos(a) * 0.052, ALT.y + Math.sin(a) * 0.052, 1.72); // the through bolts' nuts on the frame's face
    }
    const ar = aPart('altRotor', 0.06, [ALT.x, ALT.y, 1.655]);
    const arG = spin(ar, ALT.x, ALT.y, 1.655, ALT_RATE);
    place(add(arG, cylZ(0.008, 0.21, 0.008, 16), M.steel), 0, 0, 0.025); // the shaft, vacuum pump coupling to pulley nut (z 1.575..1.785)
    for (const s of [-1, 1]) place(add(arG, cylZ(0.033, 0.01, 0.033, 24), M.steelDark), 0, 0, s * 0.015); // the two pole plates
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      const c = add(arG, new THREE.BoxGeometry(0.008, 0.011, 0.028), M.steelDark);
      c.position.set(Math.cos(a) * 0.029, Math.sin(a) * 0.029, k % 2 ? 0.003 : -0.003); // the claws alternate: six from each plate reach over the coil toward the other
      c.rotation.z = a;
    }
    add(arG, cylZ(0.024, 0.018, 0.024, 24), M.enCopper); // the field coil between the plates
    for (const dz of [-0.076, -0.069]) place(add(arG, ringZ(0.0085, 0.012, 0.004, 20), M.enCopper), 0, 0, dz); // the slip rings behind the rear frame's wall (z 1.579, 1.586)
    const as = aPart('altStator', 0, [ALT.x + 0.055, ALT.y + 0.02, 1.655]);
    place(add(as, ringZ(0.035, 0.055, 0.034, 40), M.iron), ALT.x, ALT.y, 1.655); // the laminated core, clamped between the frames
    for (const dz of [-0.0205, 0.0205]) place(add(as, ringZ(0.034, 0.052, 0.007, 40), M.enCopper), ALT.x, ALT.y, 1.655 + dz); // the winding ends
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * TAU;
      const w = add(as, new THREE.BoxGeometry(0.003, 0.004, 0.034), M.enCopper);
      w.position.set(ALT.x + Math.cos(a) * 0.0365, ALT.y + Math.sin(a) * 0.0365, 1.655);
      w.rotation.z = a; // the conductors in the slots, round the rotor
    }
    const arf = aPart('altRearFrame', -0.12, [ALT.x - 0.05, ALT.y - 0.02, 1.612]);
    place(add(arf, latheZ([[0.015, 0], [0.058, 0], [0.058, 0.045], [0.055, 0.045], [0.055, 0.005], [0.015, 0.005], [0.015, 0]], 40), HOUSE.alt), ALT.x, ALT.y, 1.59); // the rectifier end frame: a cup from its wall at z 1.59 to 1.635
    place(add(arf, ringZ(0.008, 0.013, 0.008, 20), M.steel), ALT.x, ALT.y, 1.597); // the rear bearing
    place(add(arf, new THREE.BoxGeometry(0.03, 0.04, 0.045), HOUSE.alt), ALT.x - 0.045, ALT.y - 0.045, 1.6125); // the lower mounting lug
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + 0.5;
      bar(arf, [ALT.x + Math.cos(a) * 0.052, ALT.y + Math.sin(a) * 0.052, 1.588], [ALT.x + Math.cos(a) * 0.052, ALT.y + Math.sin(a) * 0.052, 1.719], 0.0025, M.steelDark, 8); // the through bolts that clamp the frames on the stator
      place(hexZ(arf, 0.0035, 0.004), ALT.x + Math.cos(a) * 0.052, ALT.y + Math.sin(a) * 0.052, 1.587);
    }
    const arc = aPart('altRectifier', -0.17, [ALT.x + 0.03, ALT.y + 0.06, 1.6]);
    place(add(arc, ringZ(0.017, 0.047, 0.004, 40), M.aluDark), ALT.x, ALT.y, 1.601); // the heat sink plate inside the rear frame
    for (let k = 0; k < 6; k++) {
      const a = Math.PI + 0.35 + (k / 5) * (Math.PI - 0.7);
      place(add(arc, cylZ(0.0035, 0.006, 0.0035, 10), M.gbPlastic), ALT.x + Math.cos(a) * 0.036, ALT.y + Math.sin(a) * 0.036, 1.606); // the six diodes on its lower half
    }
    place(add(arc, cylY(0.004, 0.022, 0.004, 10), M.brass), ALT.x + 0.03, ALT.y + 0.055, 1.6); // the B terminal stud up through the frame
    place(hexY(arc, 0.0055, 0.004), ALT.x + 0.03, ALT.y + 0.062, 1.6); // its nut, the lead's eye under it
    const ab = aPart('altBrushes', -0.2, [ALT.x, ALT.y + 0.03, 1.582]);
    box(ab, 0.016, 0.014, 0.014, M.gbPlastic, ALT.x, ALT.y + 0.021, 1.5825); // the holder on the rear wall
    for (const dz of [-0.0035, 0.0035]) {
      box(ab, 0.005, 0.009, 0.004, M.enCarbon, ALT.x, ALT.y + 0.0155, 1.5825 + dz); // the brushes on the slip rings
      place(add(ab, cylY(0.0018, 0.006, 0.0018, 8), M.steel), ALT.x, ALT.y + 0.0235, 1.5825 + dz); // their springs
    }
    const abc = aPart('altBrushCover', -0.25, [ALT.x, ALT.y - 0.045, 1.578]);
    place(add(abc, latheZ([[0.012, 0], [0.036, 0], [0.046, 0.006], [0.046, 0.024], [0.012, 0.024], [0.012, 0]], 32), HOUSE.altCover), ALT.x, ALT.y, 1.566); // the plastic cover over the brushes, z 1.566..1.59
    const abk = aPart('altBracket', 0, [ALT.x - 0.04, ALT.y - 0.1, ZF], [0, -0.14, 0]);
    box(abk, 0.085, 0.024, 0.03, M.iron, 0.18, ALT.y - 0.057, ZF - 0.045); // the bracket ear off the block's right front corner, behind the rear frame's lower lug, outside the stator's diameter
    bar(abk, [ALT.x - 0.022, ALT.y - 0.057, 1.555], [ALT.x - 0.022, ALT.y - 0.057, 1.713], 0.006, M.steelDark, 8); // the pivot bolt through the ear and the frames' lower lugs, parallel to the shaft
    place(hexZ(abk, 0.006, 0.006), ALT.x - 0.022, ALT.y - 0.057, 1.713); // its head on the front lug
    place(hexZ(abk, 0.006, 0.005), ALT.x - 0.022, ALT.y - 0.057, 1.5575); // the nut behind the ear
    bar(abk, [ALT.x + 0.02, ALT.y + 0.065, 1.668], [0.14, ALT.y + 0.1, ZF + 0.008], 0.005, M.steelDark, 8); // the adjusting bar (16381-54060) from the front frame's upper lug back to a boss on the block's front beside the lower cover's edge
    place(hexZ(abk, 0.005, 0.005), ALT.x + 0.02, ALT.y + 0.065, 1.6625); // its bolt into the upper lug: slack, swing, tighten
    // the vacuum pump on the rotor shaft's rear end: a vane pump, its rotor and four blades turning in the eccentric bore
    const vp = part('vacuumPump', root, [0.5, -0.15, -0.35], [ALT.x, ALT.y, 1.53], 'alternator', [0, 0, -0.34]);
    place(add(vp, cylZ(0.046, 0.06, 0.046, 32), HOUSE.alt), ALT.x, ALT.y, 1.53); // the pump body, Ø92, z 1.50..1.56 (27020-54160 photos: nearly the alternator's diameter)
    place(add(vp, cylZ(0.048, 0.004, 0.048, 32), M.aluDark), ALT.x, ALT.y, 1.498); // the end cover
    place(add(vp, ringZ(0.046, 0.05, 0.002, 32), M.enGasket), ALT.x, ALT.y, 1.561); // the packing to the alternator
    const vpG = spin(vp, ALT.x, ALT.y, 1.5325, ALT_RATE);
    add(vpG, cylZ(0.013, 0.05, 0.013, 20), M.steelDark); // the rotor on the shaft's coupling
    for (const r of [0, Math.PI / 2]) add(vpG, new THREE.BoxGeometry(0.052, 0.003, 0.046), M.steel).rotation.z = r; // the four blades, two crossed strips in their slots
    bar(vp, [ALT.x + 0.03, ALT.y + 0.015, 1.53], [ALT.x + 0.085, ALT.y + 0.02, 1.53], 0.009, M.alu, 16); // the vacuum outlet pipe, outboard toward the rail
    place(add(vp, cylX(0.0065, 0.014, 12), M.gbPlastic), ALT.x + 0.092, ALT.y + 0.02, 1.53); // the check valve on its end
    vacPort = [ALT.x + 0.1, ALT.y + 0.02, 1.53];
    tube(vp, [[ALT.x - 0.03, ALT.y + 0.02, 1.53], [0.19, 0.76, 1.52], [0.155, 0.77, 1.5]], 0.0045, M.kHose, 6); // the oil inlet hose from the gallery port on the block's right face
    tube(vp, [[ALT.x - 0.03, ALT.y - 0.02, 1.52], [0.17, 0.6, 1.5], [0.08, 0.515, 1.46]], 0.0045, M.kHose, 6); // the oil outlet hose down to the pan's shallow section

    // ---- the starter, left and low at the bell housing under the intake manifold, part by part (Denso 2.0 kW
    // reduction type, two axes side by side, STARTER above): the pinion on the clutch shaft meshes with the ring gear
    // through the housing's boss (clutch.js); behind it the overrunning clutch with its long clutch gear, driven by the
    // idle gear from the armature's gear inside the drive housing; the yoke with four pole shoes and field coils round
    // the armature, the brushes on the commutator under the end cover; the magnet switch in line with the clutch shaft,
    // its plunger pushing clutch and pinion forward before its contact closes 30 → C. update() throws the pinion and
    // turns the train while cranking. Owners' photographs put the red terminal boot on the left; the layout is the model's.
    const S = STARTER;
    const ZG = S.ZG; // the gear train's plane
    const SEX = [-0.5, -0.2, -0.3];
    const sPart = (key, dz, at, sx = [0, 0, dz]) => part(key, root, [SEX[0] + 0.6 * sx[0], SEX[1] + 0.6 * sx[1], SEX[2] + 0.6 * sx[2]], at, 'starter', sx);
    const axisG = (parent, c) => {
      const g = new THREE.Group();
      g.position.set(c.x, c.y, 0);
      parent.add(g);
      return g;
    };
    const mid = {x: (S.M.x + S.P.x) / 2, y: (S.M.y + S.P.y) / 2};
    const sdh = sPart('stDriveHousing', 0.12, [mid.x - 0.06, mid.y - 0.03, ZG]);
    place(add(sdh, cylZ(0.038, 0.035, 0.038, 32), HOUSE.stDrive), S.M.x, S.M.y, ZG); // the case round the armature gear, z 0.938..0.973
    place(add(sdh, cylZ(0.031, 0.035, 0.031, 32), HOUSE.stDrive), S.P.x, S.P.y, ZG); // and round the clutch gear, inside the housing's boss
    box(sdh, 0.06, 0.056, 0.035, HOUSE.stDrive, mid.x, mid.y, ZG).rotation.z = S.ang; // the web between them over the idle gear
    box(sdh, 0.136, 0.082, 0.008, M.alu, mid.x, mid.y, ZG - 0.0215).rotation.z = S.ang; // the mounting flange: the yoke behind it, the housing boss ahead
    for (const s of [-1, 1]) {
      const bx = mid.x + s * (S.u[0] * 0.062 - S.u[1] * 0.03);
      const by = mid.y + s * (S.u[1] * 0.062 + S.u[0] * 0.03);
      bar(sdh, [bx, by, ZG - 0.03], [bx, by, ZG + 0.018], 0.004, M.steelDark, 8); // the two mounting bolts into the boss
      place(hexZ(sdh, 0.0065, 0.006), bx, by, ZG - 0.031);
    }
    const spn = sPart('stPinion', 0.3, [S.P.x, S.P.y + 0.025, 1.0]);
    const pinG = axisG(spn, S.P);
    place(add(pinG, gearGeo(S.PIN_T, S.PIN_R, 0.012, 0.0065), M.gear), 0, 0, 0.993); // the pinion, at rest inside the boss; its throw puts it in the ring gear
    place(add(pinG, ringZ(0.0065, 0.011, 0.003, 16), M.steelDark), 0, 0, 1.0005); // the stop collar on the shaft's end
    const scl = sPart('stClutch', 0.22, [S.P.x + 0.03, S.P.y, ZG + 0.02]);
    const clG = axisG(scl, S.P);
    place(add(clG, gearGeo(S.TC, S.RC, 0.03, 0.012), M.gear), 0, 0, ZG); // the clutch gear: the clutch's outer race, long enough to stay in the idle gear as it slides
    place(add(clG, latheZ([[0.009, 0], [0.022, 0], [0.022, 0.006], [0.019, 0.012], [0.016, 0.016], [0.009, 0.016], [0.009, 0]], 32), M.steelDark), 0, 0, ZG + 0.015); // the roller clutch's cover ahead of the gear
    place(add(clG, cylZ(0.007, 0.064, 0.007, 16), M.steel), 0, 0, 0.977); // the splined output shaft to the pinion (z 0.945..1.009)
    const sig = sPart('stIdleGear', 0.16, [S.I.x - 0.02, S.I.y + 0.02, ZG]);
    const idG = axisG(sig, S.I);
    place(add(idG, gearGeo(S.TI, S.RI, 0.012, 0.006), M.gear), 0, 0, ZG);
    for (let k = 0; k < 5; k++) place(add(idG, cylZ(0.0012, 0.012, 0.0012, 6), M.steel), Math.cos((k / 5) * TAU) * 0.005, Math.sin((k / 5) * TAU) * 0.005, ZG); // the five rollers it runs on
    place(add(sig, cylZ(0.004, 0.034, 0.004, 12), M.steel), S.I.x, S.I.y, ZG); // its shaft between the housing's walls
    const sar = sPart('stArmature', 0.0, [S.M.x, S.M.y, 0.888]);
    const armG = axisG(sar, S.M);
    place(add(armG, cylZ(0.006, 0.13, 0.006, 16), M.steel), 0, 0, 0.898); // the shaft, rear bearing to drive gear
    place(add(armG, cylZ(0.017, 0.06, 0.017, 32), M.steelDark), 0, 0, 0.888); // the laminated core
    for (const z of [0.8545, 0.9215]) place(add(armG, ringZ(0.0085, 0.0165, 0.007, 24), M.enCopper), 0, 0, z); // the winding ends
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      const w = add(armG, new THREE.BoxGeometry(0.0025, 0.004, 0.06), M.enCopper);
      w.position.set(Math.cos(a) * 0.0165, Math.sin(a) * 0.0165, 0.888);
      w.rotation.z = a; // the conductors in the slots
    }
    place(add(armG, cylZ(0.011, 0.012, 0.011, 24), M.enCopper), 0, 0, 0.846); // the commutator
    place(add(armG, gearGeo(S.TA, S.RA, 0.012, 0.0055), M.gear), 0, 0, ZG); // the drive gear cut on the shaft's end
    const syk = sPart('stYoke', -0.1, [S.M.x - 0.04, S.M.y - 0.01, 0.884]);
    place(add(syk, ringZ(0.034, 0.038, 0.092, 40), HOUSE.stYoke), S.M.x, S.M.y, 0.884); // the yoke shell, z 0.838..0.93
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k / 4) * TAU;
      box(syk, 0.01, 0.016, 0.07, M.iron, S.M.x + Math.cos(a) * 0.0245, S.M.y + Math.sin(a) * 0.0245, 0.884).rotation.z = a; // the pole shoe screwed to the shell
      for (const t of [-0.011, 0.011]) box(syk, 0.011, 0.004, 0.076, M.enCopper, S.M.x + Math.cos(a) * 0.027 - Math.sin(a) * t, S.M.y + Math.sin(a) * 0.027 + Math.cos(a) * t, 0.884).rotation.z = a; // the field coil's sides
      for (const dz of [-0.039, 0.039]) box(syk, 0.011, 0.026, 0.004, M.enCopper, S.M.x + Math.cos(a) * 0.027, S.M.y + Math.sin(a) * 0.027, 0.884 + dz).rotation.z = a; // and its ends
    }
    const FT = [S.M.x + Math.cos(0.5) * 0.036, S.M.y + Math.sin(0.5) * 0.036, 0.873]; // the field lead's terminal through the shell, upper right
    box(syk, 0.007, 0.007, 0.008, M.brass, ...FT).rotation.z = 0.5;
    const sbr = sPart('stBrushes', -0.18, [S.M.x, S.M.y - 0.03, 0.843]);
    place(add(sbr, ringZ(0.013, 0.031, 0.003, 32), M.steelDark), S.M.x, S.M.y, 0.84); // the holder plate
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k / 4) * TAU;
      box(sbr, 0.006, 0.005, 0.012, M.enCarbon, S.M.x + Math.cos(a) * 0.0145, S.M.y + Math.sin(a) * 0.0145, 0.846).rotation.z = a; // the brushes on the commutator
      box(sbr, 0.006, 0.002, 0.002, M.steel, S.M.x + Math.cos(a) * 0.0205, S.M.y + Math.sin(a) * 0.0205, 0.846).rotation.z = a; // their springs' arms
    }
    const sec = sPart('stEndCover', -0.26, [S.M.x, S.M.y, 0.832]);
    place(add(sec, cylZ(0.038, 0.012, 0.038, 32), HOUSE.stYoke), S.M.x, S.M.y, 0.832); // the end cover, z 0.826..0.838
    place(add(sec, cylZ(0.014, 0.006, 0.011, 20), HOUSE.stYoke), S.M.x, S.M.y, 0.823); // the bearing boss
    place(add(sec, ringZ(0.006, 0.011, 0.006, 16), M.steel), S.M.x, S.M.y, 0.829); // the rear bearing
    for (const a of [0, Math.PI]) {
      const [x, y] = [S.M.x + Math.cos(a) * 0.031, S.M.y + Math.sin(a) * 0.031];
      bar(sec, [x, y, 0.826], [x, y, 0.932], 0.0025, M.steelDark, 8); // the two through bolts into the drive housing
      place(hexZ(sec, 0.0035, 0.004), x, y, 0.824);
    }
    const sms = sPart('stMagnetSwitch', 0, [S.P.x, S.P.y + 0.03, 0.89], [0, 0.1, 0]);
    place(add(sms, cylZ(0.024, 0.082, 0.024, 32), HOUSE.stSwitch), S.P.x, S.P.y, 0.891); // the steel case, Ø48, on the drive housing's rear face, z 0.85..0.932
    place(add(sms, cylZ(0.025, 0.014, 0.025, 32), M.gbPlastic), S.P.x, S.P.y, 0.843); // the moulded rear cap carrying the terminals
    place(add(sms, ringZ(0.0105, 0.021, 0.052, 24), M.enCopper), S.P.x, S.P.y, 0.893); // the pull-in and hold-in coils
    const plG = axisG(sms, S.P);
    place(add(plG, cylZ(0.009, 0.044, 0.009, 20), M.steel), 0, 0, 0.913); // the plunger in the coils
    place(add(plG, cylZ(0.004, 0.02, 0.004, 10), M.steel), 0, 0, 0.945); // its push rod to the clutch shaft
    place(add(plG, cylZ(0.003, 0.03, 0.003, 10), M.steel), 0, 0, 0.879); // the stem behind it
    place(add(plG, ringZ(0.003, 0.0125, 0.0025, 20), M.enCopper), 0, 0, 0.866); // the contact plate: thrown forward it bridges 30 and C
    place(add(sms, cylZ(0.004, 0.014, 0.004, 10), M.brass), S.P.x, S.P.y + 0.011, 0.833); // terminal 30, the battery cable's stud (z 0.826..0.84)
    place(hexZ(sms, 0.0055, 0.004), S.P.x, S.P.y + 0.011, 0.83);
    place(add(sms, cylZ(0.0035, 0.012, 0.0035, 10), M.brass), S.P.x, S.P.y - 0.011, 0.834); // terminal C to the field coils
    const CL = [[S.P.x, S.P.y - 0.013, 0.83], [S.P.x - 0.012, S.P.y - 0.03, 0.838], [FT[0] - 0.004, FT[1] + 0.01, 0.86], FT];
    tube(sms, CL, 0.003, M.enWire, 6); // the motor lead, C down to the yoke's terminal
    stAnim = {pinG, clG, idG, armG, plG, mesh: 0, ang: 0, off: 0, was: false};
    // the live wires: cranking current from terminal 30 through the closed contact, the motor lead and the field coils
    // into the armature; charging current from the stator through the rectifier to the B terminal and up the lead
    // (e:altWire's route) to the external regulator and on to the fuse box
    trace([[S.T30[0], S.T30[1], S.T30[2] - 0.012], [S.P.x, S.P.y + 0.011, 0.845], [S.P.x, S.P.y, 0.866], [S.P.x, S.P.y - 0.011, 0.845], ...CL, [S.M.x + 0.02, S.M.y + 0.012, 0.884], [S.M.x, S.M.y + 0.004, 0.9], [S.M.x, S.M.y, 0.85]], {n: 22, r: 0.0055, speed: 0.5}, (s) => (s.crank ? 1 : 0), 'starter');
    trace([[ALT.x, ALT.y + 0.045, 1.66], [ALT.x + 0.02, ALT.y + 0.04, 1.62], [ALT.x + 0.03, ALT.y + 0.045, 1.6], [ALT.x + 0.03, ALT.y + 0.06, 1.6], [0.3, 0.73, 1.6], [0.33, 0.74, 1.58], [0.42, 0.78, 1.54], [0.5, 0.82, 1.5], [0.6, 0.86, 1.44], [0.625, 0.9, 1.4], [0.64, 0.945, 1.42], [0.66, 0.94, 1.5], [0.655, 0.96, 1.57], [0.63, 0.975, 1.572]], {n: 50, r: 0.004, speed: 0.3}, (s) => (s.run ? 1 : 0), 'alternator');
    // the oil filter bracket (15609) on the block's LEFT face under the injection pump, the water-cooled cooler (15710) on its rear
    // port, the spin-on filter on its front union (EPC 150147-A and 7112-D; the bare 3L long-block photographs show the bracket's
    // oval gasket face low at cylinders 2-3 on the intake side, the exhaust side carrying only the core plugs)
    const oc = part('oilCooler', root, [-0.4, 0, 0], [-0.2, CY + 0.04, 1.27]);
    place(add(oc, cylX(0.045, 0.05, 32), M.alu), -0.2, CY + 0.04, 1.27); // the cooler: a round plate stack on the bracket's rear port (x -0.225..-0.175)
    for (const dx of [-0.016, 0, 0.016]) place(add(oc, cylX(0.049, 0.004, 32), M.aluDark), -0.2 + dx, CY + 0.04, 1.27); // its plates
    place(add(oc, ringZ(0.012, 0.03, 0.002, 24), M.enGasket), -0.174, CY + 0.04, 1.27).rotation.y = Math.PI / 2; // the gasket to the bracket
    for (const a of [0.7, 2.3, 3.9, 5.5]) place(hexX(oc, 0.004, 0.005), -0.2275, CY + 0.04 + 0.036 * Math.sin(a), 1.27 + 0.036 * Math.cos(a)); // its four nuts
    tube(oc, [[-0.2, CY + 0.08, 1.25], [-0.185, CY + 0.13, 1.2], [-0.158, CY + 0.15, 1.17]], 0.007, M.kHose); // the coolant hoses to the jacket's left face, behind and ahead of the bracket under the injection pump's head
    tube(oc, [[-0.2, CY + 0.08, 1.29], [-0.185, CY + 0.13, 1.35], [-0.158, CY + 0.15, 1.4]], 0.007, M.kHose);
    const of = part('oilFilter', root, [-0.6, 0, 0], [-0.255, CY + 0.09, 1.4]);
    box(of, 0.025, 0.12, 0.2, M.iron, -0.1625, CY + 0.065, 1.33); // the bracket: a ribbed oval casting on the block's left face, z 1.23..1.43, the relief and check valves inside it
    box(of, 0.002, 0.11, 0.19, M.enGasket, -0.151, CY + 0.065, 1.33); // its gasket (15691)
    place(add(of, cylX(0.046, 0.12, 24), M.steelDark), -0.255, CY + 0.09, 1.4); // the spin-on can, Ø92 × 120 (90915-30002), on the front union, pointing left
    place(add(of, cylX(0.042, 0.004, 24), M.steel), -0.317, CY + 0.09, 1.4); // its end
    place(add(of, cylX(0.009, 0.016, 12), M.steel), -0.185, CY + 0.09, 1.4); // the union
    for (const [dy, dz] of [[-0.045, 0.085], [0.045, 0.085], [0, 0.095], [0.045, -0.085], [0.045, -0.03], [-0.045, 0.03]]) place(hexX(of, 0.004, 0.005), -0.1775, CY + 0.065 + dy, 1.33 + dz); // six of the nine bolts round the rim, clear of the cooler on the rear port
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
    bar(hh, [0.37, 1.045, ZW + 0.03], [0.455, 1.065, ZW + 0.006], 0.002, M.kHose, 6); // the control cable toward the dash, hugging the wall behind the sender wires, through it inboard of the wiper motor's bracket
    const HR = [[0.46, 0.93, ZW + 0.006], [0.49, 0.88, 0.985], [0.44, 0.79, 1.01], [0.3, 0.765, 1.01], [0.25, 0.77, 1.005]];
    tube(hh, HR, 0.009, M.kHose, 10);
    for (const [x, y] of [[0.37, 1.0], [0.46, 0.93]]) place(add(hh, ringZ(0.012, 0.022, 0.006, 20), M.rubber), x, y, ZW + 0.001); // the grommets in the firewall
    clip(hh, [0.08, 0.94, ZR - 0.024], [0.3, 0.05, -1], 0.009);
    clip(hh, [0.465, 0.925, ZW + 0.012], [0.3, -0.5, 0.5], 0.009);
    clip(hh, [0.26, 0.77, 1.006], [1, 0, 0], 0.009);
    const hp = part('heaterPipe', root, [0.3, -0.1, 0], [0.2, 0.765, 1.3]);
    const HP = [[0.25, 0.77, 1.005], [0.21, 0.8, 1.03], [0.18, 0.83, 1.06], [0.168, 0.835, 1.1], [0.168, 0.835, 1.56], [0.165, 0.8, 1.6], [0.159, 0.52, 1.63], [0.15, 0.47, 1.646], [-0.21, 0.47, 1.646], [-0.225, 0.49, 1.646], [-0.225, 0.56, 1.646]]; // along the block's right face just under the head (the LN106 turbo-kit guide's photographs: a pipe with bolted tabs there), down the front corner, across under the timing case to the inlet stub's nipple on the left // dips under the exhaust flange and its front pipe, close to the block
    tube(hp, HP, 0.008, M.steel, 10);
    for (const z of [1.2, 1.46]) {
      box(hp, 0.012, 0.024, 0.012, M.kFrame, 0.157, 0.835, z); // the tabs bolted to the block's face
      place(hexX(hp, 0.004, 0.004), 0.165, 0.823, z);
    }
    // the battery on the right inner fender's tray at the front corner (photographs: RHD; LHD not verified), its cables
    const BC = [0.58, 0.905, 1.69]; // behind the washer jar, ahead of relay block No.2 (the 1995 LN106 LHD and the RHD photos)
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
    const T30 = STARTER.T30;
    const CP = [[0.535, 1.03, 1.595], [0.5, 0.99, 1.5], [0.48, 0.93, 1.36], [0.47, 0.9, 1.1], [0.4, 0.9, 0.99], [0.0, 0.9, 0.985], [-0.2, 0.9, 0.99], [-0.27, 0.78, 0.99], [-0.32, 0.66, 0.92], [-0.29, 0.6, 0.87], [-0.23, 0.55, 0.83], [-0.185, 0.528, 0.818], T30]; // dash.js traces the same route
    tube(bc, CP, 0.0065, M.enWire, 8); // the positive cable: along the fender, across behind the engine in front of the firewall, down outboard of the clutch release cylinder and over the starter's end cover to the magnet switch's terminal 30
    box(bc, 0.03, 0.02, 0.03, M.steelDark, 0.535, 1.025, 1.59); // the positive clamp
    place(add(bc, cylZ(0.009, 0.014, 0.009, 12), M.enRed), T30[0], T30[1], T30[2] - 0.004); // the red boot over the terminal
    tube(bc, [[0.625, 1.03, 1.595], [0.6, 0.95, 1.66], [0.45, 0.78, 1.66], [0.43, 0.72, 1.56], [0.37, 0.67, 1.5], [0.2, 0.56, 1.47]], 0.0065, M.enWire, 8); // the negative cable over the frame rail, behind the power steering hose and the vacuum hose, to the block's right face under the oil cooler
    box(bc, 0.03, 0.02, 0.03, M.steelDark, 0.625, 1.025, 1.59); // the negative clamp
    place(hexX(bc, 0.006, 0.006), 0.155, 0.56, 1.47); // its bolt on the block
    bar(bc, [0.625, 1.03, 1.595], [0.68, 0.9, 1.61], 0.004, M.enWire, 6); // the earth strap to the fender
    place(hexX(bc, 0.006, 0.006), 0.683, 0.9, 1.61);
    // the alternator's B lead to the external regulator on the inner fender (27700A: the regulator is not on the alternator), on to the fuse box
    const aw = part('altWire', root, [0.5, 0.1, 0], [0.5, 0.8, 1.5]);
    tube(aw, [[ALT.x + 0.045, ALT.y - 0.01, 1.6], [0.33, 0.72, 1.55], [0.42, 0.78, 1.45], [0.5, 0.82, 1.33], [0.6, 0.86, 1.2], [0.625, 0.9, 1.14]], 0.0045, M.enWire, 6); // from the B terminal on the rear frame, over the frame rail's top flange
    box(aw, 0.05, 0.04, 0.09, M.gbPlastic, 0.63, 0.92, 1.12); // the regulator's box, on the apron behind the power steering reservoir (no photo shows it; the EPC lists it)
    box(aw, 0.056, 0.01, 0.096, M.steelDark, 0.63, 0.945, 1.12); // its lid
    for (const z of [1.085, 1.155]) place(hexX(aw, 0.004, 0.004), 0.657, 0.905, z); // its screws to the fender
    tube(aw, [[0.64, 0.945, 1.16], [0.66, 0.94, 1.25], [0.655, 0.96, 1.38], [0.63, 0.975, 1.405]], 0.0045, M.enWire, 6); // to the relay block
    // the glow lead: bus bar rear end → the glow resistor on the manifold (fitted on some variants) → the harness along the firewall
    const gw = part('glowWire', root, [-0.5, 0.6, 0], [-0.22, 1.0, 1.1]);
    tube(gw, [[-0.178, 0.962, CZ[3] - 0.04], [-0.21, 0.975, 1.2], [-0.235, 0.995, 1.288]], 0.0035, M.enWire, 6);
    box(gw, 0.04, 0.02, 0.06, M.kFrame, -0.235, 0.985, 1.32); // the resistor's body on the intake manifold's top, between runners 2 and 3 (clear of the inlet elbow at the rear end)
    for (const dz of [-0.02, 0, 0.02]) box(gw, 0.046, 0.003, 0.004, M.kFrame, -0.235, 0.997, 1.32 + dz); // its fins
    tube(gw, [[-0.245, 0.998, 1.31], [-0.21, 1.02, 1.22], [-0.182, 1.045, 1.1], [-0.2, 1.05, 1.02], [-0.1, 1.095, 0.975]], 0.0035, M.enWire, 6); // on to the harness, inboard of the inlet elbow and over the injection pipes' fan
    // the harness along the firewall's top edge to the fuse box; the senders it serves
    const ts = part('tempSender', root, [-0.3, 0.35, 0.2], [-0.185, 1.03, 1.625]);
    place(add(ts, cylY(0.009, 0.03, 0.009, 10), M.brass), -0.185, 1.0, 1.625); // the water temperature sender screwed into the top of the thermostat housing on the head's left front corner (fluids.js: y:waterOutlet)
    place(add(ts, cylY(0.006, 0.014, 0.006, 8), M.gbPlastic), -0.185, 1.022, 1.625); // its connector
    tube(ts, [[-0.185, 1.03, 1.625], [-0.19, 1.05, 1.6], [-0.175, 1.05, 1.5], [-0.17, 1.05, 1.3], [-0.17, 1.05, 1.1], [-0.2, 1.045, 1.03], [-0.21, 1.065, 1.0]], 0.003, M.enWire, 6); // its wire back along the right side, ahead of the heater valve, to the harness
    const os = part('oilSwitch', root, [-0.3, 0.15, -0.1], [-0.17, 0.76, 1.05]);
    place(add(os, cylX(0.008, 0.03, 10), M.brass), -0.165, 0.76, 1.05); // the oil pressure switch at the main gallery's rear port on the block's left (manual: the rear port; the side is the model's)
    tube(os, [[-0.18, 0.76, 1.05], [-0.195, 0.8, 1.03], [-0.2, 0.95, 1.02], [-0.205, 1.05, 1.01], [-0.21, 1.065, 1.0]], 0.003, M.enWire, 6); // under the power steering pump's bracket, ahead of the heater valve, beside the temperature sender's wire
    const fc = part('fuelCutSolenoid', root, [-0.25, 0.35, 0], [-0.235, 0.85, 1.32]);
    place(add(fc, cylY(0.012, 0.04, 0.012, 16), M.steelDark), -0.235, 0.85, 1.32); // the fuel cut solenoid on the pump's distributor head
    place(add(fc, cylY(0.004, 0.01, 0.004, 8), M.brass), -0.235, 0.875, 1.32); // its terminal
    tube(fc, [[-0.235, 0.88, 1.32], [-0.25, 0.87, 1.2], [-0.25, 0.87, 1.06], [-0.235, 0.95, 1.0], [-0.225, 1.03, 1.01], [-0.21, 1.07, 1.03]], 0.003, M.enWire, 6); // back under the manifold's log and up behind its rear end to the harness
    const sw = part('sensorWires', root, [0, 0.7, 0], [0.2, 1.1, 0.975]);
    tube(sw, [[-0.21, 1.065, 1.0], [-0.1, 1.095, 0.975], [0.2, 1.095, 0.97], [0.4, 1.11, 0.968], [0.48, 1.13, 0.965], [0.6, 1.13, 0.965], [0.63, 1.1, 0.985], [0.645, 1.02, 1.1], [0.66, 0.99, 1.2], [0.66, 0.98, 1.38], [0.645, 0.98, 1.44]], 0.006, M.enWire, 8); // the engine harness: along the cowl's lip over the wiper motor, then down the apron
    for (const [x, y] of [[0.0, 1.1], [0.35, 1.09]]) box(sw, 0.014, 0.014, 0.006, M.kFrame, x, y - 0.004, ZW + 0.013); // its clips on the firewall
    // the fuse and relay box on the right inner fender behind the battery, the glow relay beside it
    const fb = part('fuseBox', root, [0.5, 0.4, 0], [0.6, 1.0, 1.465]);
    box(fb, 0.09, 0.05, 0.13, M.gbPlastic, 0.6, 0.975, 1.465); // the relay block's body (fusebox.js stands its fuses, links and relays on the top and lifts the lid)
    box(fb, 0.02, 0.05, 0.03, M.kFrame, 0.655, 0.955, 1.465); // the bracket to the fender
    // the glow plug relay: a separate square relay bolted to the apron inboard of the block (the 1995 LN106 LHD photo shows a large relay there; the 3L forums put it ahead of the starter relay)
    const gr = part('glowRelay', root, [0.3, 0.4, 0.1], [0.53, 1.0, 1.49]);
    box(gr, 0.05, 0.045, 0.05, M.enBatt, 0.53, 0.98, 1.49); // the relay: a square can (28610-54xxx photos)
    box(gr, 0.03, 0.004, 0.06, M.kFrame, 0.53, 0.956, 1.49); // its bracket plate
    place(hexY(gr, 0.003, 0.004), 0.53, 0.96, 1.522);
    for (const dx of [-0.012, 0.012]) {
      place(add(gr, cylY(0.004, 0.012, 0.004, 10), M.brass), 0.53 + dx, 1.0085, 1.49); // the two M6 studs on top (battery feed and bus bar lead)
      place(hexY(gr, 0.0055, 0.004), 0.53 + dx, 1.008, 1.49);
    }
    box(gr, 0.012, 0.008, 0.004, M.gbPlastic, 0.53, 1.0065, 1.515); // the small control connector
    tube(gr, [[0.542, 1.01, 1.49], [0.55, 1.0, 1.49], [0.556, 0.985, 1.49]], 0.004, M.enWire, 6); // its lead into the block's side
    // the heater's coolant trace: head → valve → (core, off the model) → return → pipe → pump inlet
    flows.add('coolant', [[0.07, 0.94, 1.01], ...HS, [0.37, 1.0, 0.94], [0.345, 1.015, 0.91], [0.33, 1.02, 0.72], [0.33, 0.925, 0.7], [0.33, 0.925, 0.9], [0.41, 0.928, 0.94], ...HR, ...HP.slice(1), [0.11, 0.69, 1.65]], {n: 36, r: 0.0045, speed: 0.07});
  }

  flows.add('oil', [[0, yPanB + 0.02, 1.25], [0, yPanB + 0.1, 1.25], [0, CY - 0.05, 1.5], [0.02, CY - 0.02, ZF + 0.03], [-0.06, CY + 0.06, ZF - 0.02], [-0.16, CY + 0.07, 1.45], [-0.2, CY + 0.04, 1.3], [-0.255, CY + 0.09, 1.4], [-0.16, CY + 0.11, 1.4], [0.0, CY + 0.12, 1.2], [0.05, CY + 0.12, 1.55], [0.04, deck + 0.05, 1.5], [0.015, CAM_Y, 1.45], [0.015, CAM_Y, 1.1], [0.0, deck + 0.02, 1.08], [-0.04, CY + 0.05, 1.1], [-0.02, yPanB + 0.03, 1.15]], {n: 70, r: 0.0045, speed: 0.08, closed: true});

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
  /**
   * st: {angles: {crank}, explode 0..1 (the engine's set-apart), sub: {alternator, starter} 0..1 (a unit's own),
   * driver: {ign, crank, engineOn} (the starter's throw and the live wires), flow 0..1, time s, k the traces' pace}
   */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    const ks = {alternator: smoother((st.sub && st.sub.alternator) || 0), starter: smoother((st.sub && st.sub.starter) || 0), injpump: smoother((st.sub && st.sub.injpump) || 0)};
    for (const p of parts) {
      p.g.position.copy(p.base).addScaledVector(p.ex, k);
      if (p.sx) p.g.position.addScaledVector(p.sx, ks[p.sub] || 0);
    }
    const t = st.time ?? 0;
    flows.update(t, (st.flow ?? 0) * (1 - k), st.k ?? 1);
    const th = (st.angles && st.angles.crank) || 0;
    for (const s of spins) s.g.rotation.z = -th * s.rate;
    // the starter: in START the magnet switch throws clutch and pinion 18 mm forward into the ring gear and the train
    // turns, the pinion keeping the ring gear's teeth (118/9, the opposite sense); off START it springs back and stands
    const d = st.driver || {};
    const crank = !!d.crank || d.ign === 'START';
    // the injection pump's inside: shaft, vane rotor, cam plate and plunger at half crank speed, the plunger stroked four
    // times a turn by the cam plate's lobes (drawn 8 mm; the real lift is a few mm); the governor shaft geared up, its
    // flyweights spreading with speed and pushing the sleeve; the roller ring turned by the timing device from ~300 pump
    // rpm to ~12° cam; the control collar toward more fuel at the start and under load (a drawn proxy for the levers)
    {
      const phi = th * 0.5;
      const rpm = d.rpm || 0;
      const sp = Math.min(1, rpm / 4500);
      for (const g of IP.rot) g.rotation.z = -phi;
      for (const g of IP.rot2) g.rotation.z = phi * 1.6;
      const lift = 0.004 * (1 - Math.cos(4 * phi));
      for (const g of IP.stroke) g.position.z = g.userData.z0 - lift;
      for (const w of IP.weights) w.m.position.set((0.009 + 0.007 * sp) * Math.cos(w.a), (0.009 + 0.007 * sp) * Math.sin(w.a), 0);
      if (IP.sleeve) IP.sleeve.position.z = IP.sleeveZ - 0.006 * sp;
      if (IP.ring) IP.ring.rotation.z = -0.21 * Math.min(1, Math.max(0, (rpm - 600) / 3400));
      if (IP.collar) IP.collar.position.z = IP.collarZ + 0.004 * (crank ? 1 : 0.35 * (1 - sp));
    }
    const dt = lastT == null ? 0.05 : Math.min(0.1, Math.max(0, t - lastT));
    lastT = t;
    const A = stAnim;
    A.mesh += ((crank ? 1 : 0) - A.mesh) * (1 - Math.exp(-dt / 0.06));
    const R = RING_GEAR.teeth / STARTER.PIN_T;
    if (crank) {
      if (!A.was) A.off = A.ang - th * R; // take up the ring gear from where the pinion stood
      A.ang = th * R + A.off;
    }
    A.was = crank;
    const z = STARTER.STROKE * A.mesh;
    A.pinG.position.z = z;
    A.clG.position.z = z;
    A.plG.position.z = z;
    A.pinG.rotation.z = A.ang;
    A.clG.rotation.z = A.ang;
    A.idG.rotation.z = -A.ang * (STARTER.RC / STARTER.RI);
    A.armG.rotation.z = A.ang * (STARTER.RC / STARTER.RA);
    const live_s = {crank, run: d.engineOn ?? true};
    for (const l of live) l.f.update(t, (st.eflow ?? st.flow ?? 0) * (1 - Math.max(k, ks[l.sub] || 0)) * l.on(live_s), st.k ?? 1);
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
  return {root, parts, byKey, update, vacPort, fan: {x: WP.x, y: WP.y, z: FAN_Z}, intakeElbow: [-0.3, 1.06, 1.15], intakeMouth: [-0.235, 0.98, 1.16], exhaustFlange: [0.225, 0.775, 1.207], manifoldTrace: {front: [0.215, 0.9, 1.5], rear: [0.215, 0.9, 1.207], down: [0.225, 0.84, 1.207]}};
}
