// The LN106's fuse and relay blocks, part by part (LHD: the driver on the left, x negative), laid out as the 1993
// Pickup FSM BE-6 draws their faces: relay block No.2 on the right apron behind the battery (the H-type fusible
// links GEN · AM1 · AM2, the CHARGE · ECD · HAZ-HORN · DOME · HEAD RH · HEAD LH blade fuses, the headlight relay B,
// the fuel heater relay C, the empty dimmer socket A and starter socket D (the diesel's starter and glow relays are separate
// relays beside the block), connectors EB1 · EB2 under it, the lid),
// junction block No.1 at the LEFT KICK PANEL (a vertical block with its face toward the cabin: the 3 × 3 row
// ENGINE · IGN · TAIL / WIPER · GAUGE · STOP / RADIO · CIG · TURN, the empty 10–13 group and slot 14, the taillight
// relay B, the horn relay C, an empty socket A, the fuse puller, connectors 1A–1D on top, the kick panel trim as its
// cover) and relay block No.3 at the right end of the dash (A/C · HEATER fuses, the heater relay). Frame: the
// truck's (+x right, +y up, +z forward). update(st) reads st.explode, st.lid (the lid and the cover lift in the
// SİGORTA and BLOK views), st.driver.ign and st.lights: a yellow dot stands over every fuse that carries voltage
// (B: always, ACC: ACC · ON, IG1 / IG2: ON · START, TAIL and HEAD: the relays), so the blocks read like the FSM's
// "hot in ON" notes. The other modules take the blocks' places from JB_WIRE, RB_POS, RB_TOP and the slot helpers,
// and plug their relays (d:starterRelay) and wires into them. Slot order, ratings and feeds are the 1993 Pickup's
// (USA); no Toyota document for the LN106 was found, so every LN106 difference on the cards is marked "?".
import * as THREE from 'three';
import {smoother} from './gearbox.js';

const V3 = THREE.Vector3;

// ============================================================ the blocks' places and slot tables (world coordinates, metres)
/** relay block No.2: its centre (engine.js draws the body and its bracket), its top face, the fuse slots on the top
 * (dx, dz from the centre; the fuse row inboard, the relay column outboard: the orientation is the model's), the relay
 * sockets, the connectors under it */
export const RB_POS = [0.6, 0.975, 1.465];
export const RB_TOP = RB_POS[1] + 0.025;
const RB_GRID = {1: [-0.034, 0.018], 2: [-0.018, 0.018], 3: [-0.034, 0.002], 4: [-0.018, 0.002], 5: [-0.034, -0.016], 6: [-0.018, -0.016], 7: [-0.034, -0.034], 8: [-0.018, -0.034], 9: [-0.026, 0.052], 10: [-0.026, 0.037], 11: [-0.03, -0.053], 12: [-0.01, -0.053]};
const RB_RELAY = {A: [0.022, 0.018], B: [0.022, -0.042], C: [0.022, 0.046], D: [0.022, -0.016]};
export const rbSlot = (n) => [RB_POS[0] + RB_GRID[n][0], RB_TOP, RB_POS[2] + RB_GRID[n][1]];
export const rbRelay = (k) => [RB_POS[0] + RB_RELAY[k][0], RB_TOP, RB_POS[2] + RB_RELAY[k][1]];
export const RB_EB1 = [RB_POS[0], RB_POS[1] - 0.033, RB_POS[2] + 0.045];
export const RB_EB2 = [RB_POS[0], RB_POS[1] - 0.033, RB_POS[2] - 0.045];
/** junction block No.1 at the left kick panel: its centre, its face (toward the cabin, +x), the wire entry on its
 * top (the other modules end their leads here), the fuse slots on the face (dy, dz; +z is the viewer's right when
 * facing the panel), the relay sockets */
export const JB_POS = [-0.705, 0.98, 0.8];
export const JB_FACE = JB_POS[0] + 0.015;
export const JB_WIRE = [JB_POS[0], JB_POS[1] + 0.095, JB_POS[2]];
const JB_GRID = {1: [0.006, -0.016], 2: [0.006, -0.002], 3: [0.006, 0.012], 4: [-0.011, -0.016], 5: [-0.011, -0.002], 6: [-0.011, 0.012], 7: [-0.028, -0.016], 8: [-0.028, -0.002], 9: [-0.028, 0.012], 10: [-0.004, -0.04], 11: [-0.004, -0.028], 12: [-0.02, -0.04], 13: [-0.02, -0.028], 14: [0.0, 0.035]};
const JB_RELAY = {A: [0.062, 0.028], B: [0.034, 0.016], C: [-0.036, 0.032]};
export const jbSlot = (n) => [JB_FACE, JB_POS[1] + JB_GRID[n][0], JB_POS[2] + JB_GRID[n][1]];
export const jbRelay = (k) => [JB_FACE, JB_POS[1] + JB_RELAY[k][0], JB_POS[2] + JB_RELAY[k][1]];
/** relay block No.3 at the right end of the dash, behind the glove box (FSM BE-6; the exact place is the model's) */
export const RB3_POS = [0.56, 1.12, 0.72];
export const RB3_TOP = RB3_POS[1] + 0.02;

/** every fuse and link: part key, block, slot, name, rating (A), what feeds it (B always · FL the links · ACC · IG1 ·
 * IG2 · TAIL the tail relay · HEAD the headlight relay · HEATER the heater relay on IG1), what it feeds (TR, EN) */
export const FUSE_SPEC = [
  ['fuseCharge', 'RB', 1, 'CHARGE', 7.5, 'B', 'şarj ikazı, regülatör', 'charge warning, regulator'],
  ['fuseEcd', 'RB', 2, 'ECD ?', 15, 'B', 'yakıt ısıtıcı / kesme ?', 'fuel heater / cut ?'],
  ['fuseHazHorn', 'RB', 3, 'HAZ-HORN', 15, 'B', 'dörtlü flaşör, korna rölesi', 'hazard flasher, horn relay'],
  ['fuseDome', 'RB', 4, 'DOME', 15, 'B', 'tavan lambası, saat', 'dome lamp, clock'],
  ['fuseHeadR', 'RB', 5, 'HEAD RH', 10, 'HEAD', 'sağ far', 'right headlamp'],
  ['fuseHeadL', 'RB', 6, 'HEAD LH', 10, 'HEAD', 'sol far', 'left headlamp'],
  ['rbLinkGen', 'RB', 9, 'GEN', 80, 'FL', 'alternatörden AM1, kuyruk rölesi, STOP, kalorifer', 'alternator to AM1, tail relay, STOP, heater'],
  ['rbLinkAm1', 'RB', 11, 'AM1', 40, 'FL', 'kontak şalteri AM1 (ACC · IG1 · ST)', 'ignition switch AM1 (ACC · IG1 · ST)'],
  ['rbLinkAm2', 'RB', 12, 'AM2', 30, 'FL', 'kontak şalteri AM2 (IG2)', 'ignition switch AM2 (IG2)'],
  ['fuseEngine', 'JB', 1, 'ENGINE', 10, 'IG1', 'regülatör IG, yakıt kesme, kızdırma zamanlayıcısı', 'regulator IG, fuel cut, glow timer'],
  ['fuseIgn', 'JB', 2, 'IGN', 7.5, 'IG2', 'ateşleme (benzinli)', 'ignition (petrol)'],
  ['fuseTail', 'JB', 3, 'TAIL', 15, 'TAIL', 'park, kuyruk, plaka, aydınlatma', 'clearance, tail, licence, illumination'],
  ['fuseWiper', 'JB', 4, 'WIPER', 20, 'IG1', 'silecek ve yıkayıcı', 'wiper & washer'],
  ['fuseGauge', 'JB', 5, 'GAUGE', 10, 'IG1', 'gösterge, ikazlar, geri vites, 4WD', 'meter, warnings, back-up, 4WD'],
  ['fuseStop', 'JB', 6, 'STOP', 15, 'B', 'fren lambaları', 'stop lamps'],
  ['fuseRadio', 'JB', 7, 'RADIO', 7.5, 'ACC', 'radyo', 'radio'],
  ['fuseCig', 'JB', 8, 'CIG', 15, 'ACC', 'çakmak', 'cigarette lighter'],
  ['fuseTurn', 'JB', 9, 'TURN', 10, 'IG1', 'sinyal flaşörü', 'turn signal flasher'],
  ['fuseAC', 'RB3', 1, 'A/C ?', 10, 'IG1', 'klima kumandası (varsa)', 'A/C control (if fitted)'],
  ['fuseHeater', 'RB3', 2, 'HEATER', 30, 'HEATER', 'kalorifer fanı', 'heater blower'],
];

// the parts, in the list's order: relay block No.2 from the links to the connectors, junction block No.1 from the
// body to the puller, relay block No.3; Turkish first, English after
export const FUSEBOX_PARTS = [
  ['rbLid', 'Röle bloğu No.2 kapağı (82662-35390 ?) ve üstündeki sigorta şeması; SİGORTA görünümünde kalkar', 'Relay block No.2 lid (82662-35390 ?) with the fuse chart on it; lifts in the FUSES view'],
  ['rbLinkGen', 'GEN 80 A H tipi eriyen bağlantı (yuva 9, 90982-08203): alternatörün B ucundan AM1 bağlantısına, kuyruk rölesine, STOP ve kalorifer rölesine', 'GEN 80 A H-type fusible link (slot 9, 90982-08203): from the alternator B terminal to the AM1 link, the tail relay, STOP and the heater relay'],
  ['rbLinkAm1', 'AM1 40 A H tipi eriyen bağlantı (yuva 11; dizel LN106 60 A 90982-08202 ?): kontak şalterinin AM1 ucuna (ACC · IG1 · ST)', 'AM1 40 A H-type fusible link (slot 11; diesel LN106 60 A 90982-08202 ?): to the ignition switch AM1 (ACC · IG1 · ST)'],
  ['rbLinkAm2', 'AM2 30 A H tipi eriyen bağlantı (yuva 12, 90982-08188): kontak şalterinin AM2 ucuna → IGN 7.5 A', 'AM2 30 A H-type fusible link (slot 12, 90982-08188): to the ignition switch AM2 → IGN 7.5 A'],
  ['fuseCharge', 'CHARGE 7.5 A (yuva 1, 90982-09005, sürekli): şarj ikaz lambası ve regülatörün IG/L ucu', 'CHARGE 7.5 A (slot 1, 90982-09005, always hot): charge warning lamp & the regulator IG/L terminal'],
  ['fuseEcd', 'ECD 15 A ? (yuva 2, 90982-09003; benzinlide MFI 15 A): dizelde yakıt ısıtıcı / yakıt kesme, yalnız bir toplayıcı tablo', 'ECD 15 A ? (slot 2, 90982-09003; MFI 15 A on petrol trucks): diesel fuel heater / fuel cut, from an aggregator table only'],
  ['fuseHazHorn', 'HAZ-HORN 15 A (yuva 3, 90982-09003, sürekli): dörtlü flaşör şalteri ve korna rölesinin 2 ucu (L-W, EB1-6)', 'HAZ-HORN 15 A (slot 3, 90982-09003, always hot): the hazard switch & horn relay pin 2 (L-W, EB1-6)'],
  ['fuseDome', 'DOME 15 A (yuva 4, 90982-09003, sürekli): tavan lambası, saat, anahtar ikaz zili', 'DOME 15 A (slot 4, 90982-09003, always hot): dome lamp, clock, key reminder buzzer'],
  ['fuseHeadR', 'HEAD RH 10 A (yuva 5, 90982-09002): sağ far, far rölesinin 4 ucundan; yalnız röle çekiliyken gerilimli', 'HEAD RH 10 A (slot 5, 90982-09002): right headlamp, from the headlight relay pin 4; live only with the relay pulled in'],
  ['fuseHeadL', 'HEAD LH 10 A (yuva 6, 90982-09002): sol far, far rölesinin 4 ucundan', 'HEAD LH 10 A (slot 6, 90982-09002): left headlamp, from the headlight relay pin 4'],
  ['rbSlot78', 'Boş yuvalar 7–8 (Kanada araçlarında HEAD HI RH/LH 10 A)', 'Empty slots 7–8 (HEAD HI RH/LH 10 A on Canadian trucks)'],
  ['rbSlot10', 'Boş yuva 10 (1993 Pickup\'ta da boş)', 'Empty slot 10 (empty on the 1993 Pickup too)'],
  ['rbRelayA', 'A yuvası, boş: kısa/uzun (dimmer) rölesi yalnız Kanada gündüz farlı araçlarda takılıdır', 'Socket A, empty: the dimmer relay is fitted only on Canadian daytime-running-light trucks'],
  ['headRelay', 'Far kontrol rölesi (90987-02006, 4 uç), B yuvası; MAIN eriyen bağlantısından beslenir, bobinini far anahtarı FAR ve selektörde topraklar; kısa/uzun rölesi yok', 'Headlight control relay (90987-02006, 4-pin), socket B; fed by the MAIN fusible link, its coil grounded by the light switch at HEAD & FLASH; no dimmer relay'],
  ['rbRelayC', 'C yuvası: yakıt ısıtıcı rölesi 90987-02004 (dizel LN10#; benzinlide MFI rölesi; yuva ?)', 'Socket C: fuel heater relay 90987-02004 (diesel LN10#; the MFI relay on petrol trucks; socket ?)'],
  ['rbRelayD', 'D yuvası: ABD benzinlide marş rölesi; dizel LN106\'da marş rölesi S41 ayrı bir röledir (bloğun yanında), yuva boş ?', 'Socket D: the starter relay on US petrol trucks; on the diesel LN106 the starter relay S41 is a separate relay beside the block, socket empty ?'],
  ['rbConnectors', 'EB1 ve EB2 soketleri (bloğun altında): motor bölmesi ana tesisatı ve pano tesisatı bloğa buradan girer', 'Connectors EB1 & EB2 (under the block): the engine room main wire and the cowl wire enter the block here'],
  ['jbBody', 'Bağlantı bloğu No.1 gövdesi (82670-89110) ve baskılı devre plakası, sol diz paneli; yüzü kabine bakar', 'Junction block No.1 body (82670-89110) & printed circuit plate, left kick panel; its face toward the cabin'],
  ['jbCover', 'Sol diz paneli kaplaması, bloğun kapağı; BLOK görünümünde kayar', 'Left kick panel trim, the block\'s cover; slides aside in the J/BLOCK view'],
  ['jbConnectors', 'Pano tesisatı soketleri 1A–1D (bloğun üstünde; şalter, gösterge ve röle hatları buradan)', 'Cowl wire connectors 1A–1D (on top of the block; the switch, meter and relay lines)'],
  ['fuseEngine', 'ENGINE 10 A (yuva 1, 90982-09002, IG1): regülatörün IG ucu, yakıt kesme solenoidi, kızdırma zamanlayıcısı', 'ENGINE 10 A (slot 1, 90982-09002, IG1): the regulator IG terminal, fuel cut solenoid, glow timer'],
  ['fuseIgn', 'IGN 7.5 A (yuva 2, 90982-09005, IG2): benzinlide ateşleme; dizelde kızdırma zamanlayıcısının IG2 ucu ?', 'IGN 7.5 A (slot 2, 90982-09005, IG2): ignition on petrol trucks; the glow timer IG2 feed on the diesel ?'],
  ['fuseTail', 'TAIL 15 A (yuva 3, 90982-09003, kuyruk rölesinden): park, kuyruk, plaka lambaları ve gösterge aydınlatması', 'TAIL 15 A (slot 3, 90982-09003, from the tail relay): clearance, tail, licence lamps & meter illumination'],
  ['fuseWiper', 'WIPER 20 A (yuva 4, 90982-09004, IG1): silecek motoru ve yıkayıcı pompası', 'WIPER 20 A (slot 4, 90982-09004, IG1): wiper motor & washer pump'],
  ['fuseGauge', 'GAUGE 10 A (yuva 5, 90982-09002, IG1): göstergeler, ikaz lambaları, geri vites lambaları, 4WD ikazı', 'GAUGE 10 A (slot 5, 90982-09002, IG1): meters, warning lamps, back-up lamps, 4WD indicator'],
  ['fuseStop', 'STOP 15 A (yuva 6, 90982-09003, sürekli): fren lambaları, pedal şalterinden', 'STOP 15 A (slot 6, 90982-09003, always hot): stop lamps, through the pedal switch'],
  ['fuseRadio', 'RADIO 7.5 A (yuva 7, 90982-09005, ACC): radyo', 'RADIO 7.5 A (slot 7, 90982-09005, ACC): radio'],
  ['fuseCig', 'CIG 15 A (yuva 8, 90982-09003, ACC): çakmak', 'CIG 15 A (slot 8, 90982-09003, ACC): cigarette lighter'],
  ['fuseTurn', 'TURN 10 A (yuva 9, 90982-09002, IG1): sinyal flaşörü', 'TURN 10 A (slot 9, 90982-09002, IG1): turn signal flasher'],
  ['jbSpare', 'Boş yuvalar 10–13 (1993 Pickup: REAR ANTILOCK 15 A, ECM-IG 20 A; dizel LN106\'da karşılığı yok ?)', 'Empty slots 10–13 (1993 Pickup: REAR ANTILOCK 15 A, ECM-IG 20 A; nothing to match on the diesel LN106 ?)'],
  ['jbSlot14', 'Yuva 14 boş: POWER 30 A yalnız elektrikli cam ve kilitli araçlarda', 'Slot 14 empty: POWER 30 A only with power windows & locks'],
  ['relaySlotA', 'A yuvası boş: 1993 Pickup\'ta geri vites rölesi (ABD) / DRL rölesi (Kanada); LN106 geri vites lambalarını şalterden doğrudan besler', 'Socket A empty: back-up relay (USA) / DRL relay (Canada) on the 1993 Pickup; the LN106 feeds its back-up lamps straight from the switch'],
  ['tailRelay', 'Kuyruk lambası kontrol rölesi (90987-01003, 3 uç), B yuvası; bobinini far anahtarı topraklar, kontağı GEN eriyen bağlantısını TAIL sigortasına verir', 'Taillight control relay (90987-01003, 3-pin), socket B; the light switch grounds its coil, its contact feeds the TAIL fuse from the GEN fusible link'],
  ['hornRelay', 'Korna rölesi H8 (90987-01003), C yuvası: 2 besleme HAZ-HORN 15 A (L-W), 1 bobin → korna şalteri (G-R), 3 kontak → korna (O)', 'Horn relay H8 (90987-01003), socket C: 2 feed HAZ-HORN 15 A (L-W), 1 coil → horn switch (G-R), 3 contact → horn (O)'],
  ['fusePuller', 'Sigorta pensi (82616-89102), bloğun yüzündeki klipste', 'Fuse puller (82616-89102), in its clip on the block face'],
  ['rb3Body', 'Röle bloğu No.3 gövdesi (panonun sağ ucu, torpido gözünün arkası; yeri model)', 'Relay block No.3 body (right end of the dash, behind the glove box; place is the model\'s)'],
  ['fuseAC', 'A/C 10 A ? (yuva 1, 90982-09002; yalnız klimalı araçta)', 'A/C 10 A ? (slot 1, 90982-09002; only with air conditioning)'],
  ['fuseHeater', 'HEATER 30 A (yuva 2; kalorifer rölesinden): kalorifer fan motoru', 'HEATER 30 A (slot 2; from the heater relay): heater blower motor'],
  ['heaterRelay', 'Kalorifer rölesi (A yuvası): GEN eriyen bağlantısından beslenir, bobini IG1\'de çeker, HEATER 30 A sigortasını besler', 'Heater relay (socket A): fed from the GEN fusible link, its coil pulled in on IG1, feeds the HEATER 30 A fuse'],
];

/**
 * Build the fuse and relay blocks. M: the shared materials, add(parent, geo, mat, cast): the stage's mesh helper,
 * aoSkip: the list of meshes the AO pass skips, L: the truck's lengths. Returns {root, parts, byKey, update, state}.
 */
export function buildFuseBox({M, add, aoSkip, L}) {
  const names = Object.fromEntries(FUSEBOX_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.enWire ||= new THREE.MeshStandardMaterial({color: '#3a3b3f', roughness: 0.85, metalness: 0});
  M.enBatt ||= new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.55, metalness: 0.05});
  M.ltRelay ||= new THREE.MeshStandardMaterial({color: '#2b2d33', roughness: 0.5, metalness: 0.1});
  M.ltPlate ||= new THREE.MeshStandardMaterial({color: '#f2f3f4', roughness: 0.6, metalness: 0});
  // blade fuses by their colour code (ATO): 7.5 brown, 10 red, 15 blue, 20 yellow, 30 green; H-type links: 30 pink, 40 green, 80 black
  M.ltFuse7 ||= new THREE.MeshStandardMaterial({color: '#8a5a2b', roughness: 0.5, metalness: 0});
  M.ltFuse10 ||= new THREE.MeshStandardMaterial({color: '#d6342b', roughness: 0.5, metalness: 0});
  M.ltFuse15 ||= new THREE.MeshStandardMaterial({color: '#2b6fd6', roughness: 0.5, metalness: 0});
  M.wpFuse ||= new THREE.MeshStandardMaterial({color: '#e9c21e', roughness: 0.5, metalness: 0});
  M.fbFuse30 ||= new THREE.MeshStandardMaterial({color: '#3aa655', roughness: 0.5, metalness: 0});
  M.fbLink30 ||= new THREE.MeshStandardMaterial({color: '#d98ab0', roughness: 0.55, metalness: 0});
  M.fbLink40 ||= new THREE.MeshStandardMaterial({color: '#2e8b57', roughness: 0.55, metalness: 0});
  M.fbLink80 ||= new THREE.MeshStandardMaterial({color: '#30323a', roughness: 0.55, metalness: 0});
  M.fbSocket ||= new THREE.MeshStandardMaterial({color: '#15161a', roughness: 0.7, metalness: 0});
  M.fbTrim ||= new THREE.MeshStandardMaterial({color: '#4a4c52', roughness: 0.8, metalness: 0});
  const FUSE_MAT = {7.5: M.ltFuse7, 10: M.ltFuse10, 15: M.ltFuse15, 20: M.wpFuse, 30: M.fbFuse30};
  const LINK_MAT = {30: M.fbLink30, 40: M.fbLink40, 60: M.wpFuse, 80: M.fbLink80};
  // the live dots: a small yellow sphere over a fuse that carries voltage (not lit, not picked, not in the AO pass)
  const dotMat = new THREE.MeshBasicMaterial({color: '#ffd23f'});
  dotMat.toneMapped = false;
  const dotGeo = new THREE.SphereGeometry(0.0024, 10, 8);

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
  const tube = (parent, pts, r, mat = M.enWire, seg = 8) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, Math.max(32, pts.length * 12), r, seg, false), mat);
  };
  const cy = (parent, r, len, mat, x, y, z, seg = 16) => place(add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat), x, y, z);
  const cx = (parent, r, len, mat, x, y, z, seg = 16) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, len, seg), mat);
    m.rotation.z = Math.PI / 2;
    return place(m, x, y, z);
  };
  const hexY = (parent, r, len, mat, x, y, z) => cy(parent, r, len, mat, x, y, z, 6);
  const dot = (parent, x, y, z) => {
    const m = add(parent, dotGeo, dotMat, false);
    m.position.set(x, y, z);
    m.userData.noPick = true;
    aoSkip.push(m);
    return m;
  };
  const fuses = []; // {name, feed, dot}
  const liveOf = (f) => fuses.find((x) => x.name === f);

  // ------------------------------------------------------------ the pieces: a blade fuse in a slot, an empty slot, an H-type link, a relay or its empty socket
  /** a blade fuse standing out of a slot: up ('y', the R/B tops) or into the cabin ('x', the J/B face); the socket
   * point is on the surface. Returns the dot over it. */
  const blade = (parent, [x, y, z], amps, dir, spec) => {
    const mat = FUSE_MAT[amps] || M.ltFuse10;
    let d;
    if (dir === 'y') {
      box(parent, 0.016, 0.016, 0.005, mat, x, y + 0.0095, z); // the body (ATO: 19 × 18.5 × 5), its wide faces across the row
      box(parent, 0.009, 0.004, 0.0015, M.steel, x, y + 0.001, z); // the blades in the socket
      d = dot(parent, x, y + 0.02, z);
    } else {
      box(parent, 0.016, 0.016, 0.005, mat, x + 0.0095, y, z);
      box(parent, 0.004, 0.009, 0.0015, M.steel, x + 0.001, y, z);
      d = dot(parent, x + 0.02, y, z);
    }
    if (spec) fuses.push({name: spec[3], feed: spec[5], dot: d});
    else d.visible = false;
    return d;
  };
  /** an empty slot: the socket's dark plate with its two blade holes */
  const emptySlot = (parent, [x, y, z], dir) => {
    if (dir === 'y') {
      box(parent, 0.013, 0.0012, 0.006, M.fbSocket, x, y + 0.0006, z, false);
      for (const dx of [-0.003, 0.003]) box(parent, 0.0015, 0.0014, 0.0035, M.brass, x + dx, y + 0.0007, z, false);
    } else {
      box(parent, 0.0012, 0.013, 0.006, M.fbSocket, x + 0.0006, y, z, false);
      for (const dy of [-0.003, 0.003]) box(parent, 0.0014, 0.0015, 0.0035, M.brass, x + 0.0007, y + dy, z, false);
    }
  };
  /** an H-type fusible link lying on the top, its two screws */
  const link = (parent, [x, y, z], amps, spec) => {
    box(parent, 0.02, 0.007, 0.012, LINK_MAT[amps] || M.fbLink80, x, y + 0.0035, z);
    box(parent, 0.026, 0.002, 0.014, M.steel, x, y + 0.001, z); // the terminal plate under it
    for (const dx of [-0.009, 0.009]) hexY(parent, 0.0025, 0.004, M.steelDark, x + dx, y + 0.009, z);
    const d = dot(parent, x, y + 0.014, z);
    fuses.push({name: spec[3], feed: spec[5], dot: d});
  };
  /** a relay standing in its socket: round (a can) or square (a cube); dir 'y' on a top, 'x' on the J/B face */
  const relay = (parent, [x, y, z], kind, dir, size = 0.026) => {
    if (dir === 'y') {
      if (kind === 'round') cy(parent, size / 2, size, M.ltRelay, x, y + size / 2 + 0.002, z, 20);
      else box(parent, size, size, size, M.ltRelay, x, y + size / 2 + 0.002, z);
      box(parent, size + 0.004, 0.003, size + 0.004, M.fbSocket, x, y + 0.0015, z, false); // the socket's rim
    } else {
      if (kind === 'round') cx(parent, size / 2, size, M.ltRelay, x + size / 2 + 0.002, y, z, 20);
      else box(parent, size, size, size, M.ltRelay, x + size / 2 + 0.002, y, z);
      box(parent, 0.003, size + 0.004, size + 0.004, M.fbSocket, x + 0.0015, y, z, false);
    }
  };
  /** an empty relay socket: the rim and the pin holes */
  const emptyRelay = (parent, [x, y, z], dir, size = 0.026, pins = 4) => {
    const ps = pins === 3 ? [[-0.005, -0.005], [0.005, -0.005], [0, 0.005]] : [[-0.005, -0.005], [0.005, -0.005], [-0.005, 0.005], [0.005, 0.005]];
    if (dir === 'y') {
      box(parent, size + 0.004, 0.003, size + 0.004, M.fbSocket, x, y + 0.0015, z, false);
      for (const [a, b] of ps) box(parent, 0.0015, 0.0035, 0.0035, M.brass, x + a, y + 0.0018, z + b, false);
    } else {
      box(parent, 0.003, size + 0.004, size + 0.004, M.fbSocket, x + 0.0015, y, z, false);
      for (const [a, b] of ps) box(parent, 0.0035, 0.0015, 0.0035, M.brass, x + 0.0018, y + a, z + b, false);
    }
  };
  const spec = (key) => FUSE_SPEC.find((r) => r[0] === key);

  // ============================================================ relay block No.2 on the right apron (engine.js draws the body 0.09 × 0.05 × 0.13 and the bracket)
  const lidG = new THREE.Group(); // lifts with st.lid
  {
    const lp = part('rbLid', root, [0.15, 0.35, 0], [RB_POS[0], RB_TOP + 0.034, RB_POS[2]]);
    lp.add(lidG);
    box(lidG, 0.099, 0.004, 0.139, M.enBatt, RB_POS[0], RB_TOP + 0.034, RB_POS[2]); // the top
    for (const sx of [-1, 1]) box(lidG, 0.004, 0.034, 0.139, M.enBatt, RB_POS[0] + sx * 0.0475, RB_TOP + 0.019, RB_POS[2]); // the skirts
    for (const sz of [-1, 1]) box(lidG, 0.099, 0.034, 0.004, M.enBatt, RB_POS[0], RB_TOP + 0.019, RB_POS[2] + sz * 0.0675);
    box(lidG, 0.05, 0.0012, 0.09, M.ltPlate, RB_POS[0] - 0.014, RB_TOP + 0.0366, RB_POS[2], false); // the fuse chart plate
    for (const sz of [-1, 1]) box(lidG, 0.02, 0.012, 0.004, M.enBatt, RB_POS[0], RB_TOP + 0.005, RB_POS[2] + sz * 0.0695); // the latch tabs
  }
  const fuseRB = (key, n, ex) => {
    const g = part(key, root, ex, [...rbSlot(n).slice(0, 1), RB_TOP + 0.012, rbSlot(n)[2]]);
    const s = spec(key);
    blade(g, rbSlot(n), s[4], 'y', s);
    return g;
  };
  {
    const g = part('rbLinkGen', root, [0, 0.2, 0.12], [rbSlot(9)[0], RB_TOP + 0.01, rbSlot(9)[2]]);
    link(g, rbSlot(9), 80, spec('rbLinkGen'));
  }
  {
    const g = part('rbLinkAm1', root, [-0.06, 0.2, -0.14], [rbSlot(11)[0], RB_TOP + 0.01, rbSlot(11)[2]]);
    link(g, rbSlot(11), 40, spec('rbLinkAm1'));
  }
  {
    const g = part('rbLinkAm2', root, [0.0, 0.2, -0.14], [rbSlot(12)[0], RB_TOP + 0.01, rbSlot(12)[2]]);
    link(g, rbSlot(12), 30, spec('rbLinkAm2'));
  }
  fuseRB('fuseCharge', 1, [-0.12, 0.2, 0.06]);
  fuseRB('fuseEcd', 2, [-0.06, 0.25, 0.06]);
  fuseRB('fuseHazHorn', 3, [-0.12, 0.25, 0.0]);
  fuseRB('fuseDome', 4, [-0.06, 0.3, 0.0]);
  fuseRB('fuseHeadR', 5, [-0.12, 0.3, -0.06]);
  fuseRB('fuseHeadL', 6, [-0.06, 0.35, -0.06]);
  {
    const g = part('rbSlot78', root, [-0.09, 0.25, -0.12], [RB_POS[0] - 0.026, RB_TOP, rbSlot(7)[2]]);
    emptySlot(g, rbSlot(7), 'y');
    emptySlot(g, rbSlot(8), 'y');
  }
  {
    const g = part('rbSlot10', root, [0, 0.15, 0.1], [...rbSlot(10)]);
    emptySlot(g, rbSlot(10), 'y');
  }
  {
    const g = part('rbRelayA', root, [0.2, 0.2, 0.0], [...rbRelay('A')]);
    emptyRelay(g, rbRelay('A'), 'y', 0.026, 4);
  }
  {
    const hr = part('headRelay', root, [0.2, 0.25, -0.08], [rbRelay('B')[0], RB_TOP + 0.014, rbRelay('B')[2]]);
    relay(hr, rbRelay('B'), 'square', 'y', 0.026);
  }
  {
    const g = part('rbRelayC', root, [0.2, 0.2, 0.1], [rbRelay('C')[0], RB_TOP + 0.014, rbRelay('C')[2]]);
    relay(g, rbRelay('C'), 'round', 'y', 0.024);
  }
  {
    const g = part('rbRelayD', root, [0.2, 0.15, -0.04], [...rbRelay('D')]);
    emptyRelay(g, rbRelay('D'), 'y', 0.024, 4);
  }
  {
    const g = part('rbConnectors', root, [0, -0.15, 0], [RB_POS[0], RB_POS[1] - 0.04, RB_POS[2]]);
    for (const p of [RB_EB1, RB_EB2]) {
      box(g, 0.034, 0.016, 0.026, M.enBatt, ...p); // the connector body hanging under the block
      tube(g, [[p[0], p[1] - 0.006, p[2]], [p[0] + 0.01, p[1] - 0.02, p[2] - 0.01], [p[0] + 0.03, p[1] - 0.012, p[2] - 0.03]], 0.005); // its wire bundle to the apron
    }
  }

  // ============================================================ junction block No.1 at the left kick panel
  {
    const jb = part('jbBody', root, [-0.04, 0, 0], [...JB_POS]);
    box(jb, 0.03, 0.16, 0.085, M.gbPlastic, ...JB_POS); // the block
    box(jb, 0.004, 0.18, 0.1, M.kFrame, JB_POS[0] - 0.017, JB_POS[1], JB_POS[2]); // the bracket plate on the panel
    for (const dy of [-0.085, 0.085]) hexY(jb, 0.004, 0.004, M.steelDark, JB_POS[0] - 0.012, JB_POS[1] + dy, JB_POS[2]).rotation.z = Math.PI / 2; // its bolts
    box(jb, 0.002, 0.14, 0.07, M.ltPlate, JB_FACE + 0.0005, JB_POS[1], JB_POS[2], false); // the face plate with the fuse names
  }
  const coverG = new THREE.Group(); // slides with st.lid
  {
    const cp = part('jbCover', root, [0.3, 0.05, 0], [JB_FACE + 0.035, JB_POS[1], JB_POS[2]]);
    cp.add(coverG);
    box(coverG, 0.004, 0.2, 0.12, M.fbTrim, JB_FACE + 0.035, JB_POS[1], JB_POS[2]); // the trim panel over the block
    for (const dy of [-0.09, 0.09]) for (const dz of [-0.05, 0.05]) cx(coverG, 0.004, 0.003, M.gbPlastic, JB_FACE + 0.0375, JB_POS[1] + dy, JB_POS[2] + dz, 8); // its clips
  }
  {
    const jc = part('jbConnectors', root, [0.05, 0.2, 0], [JB_WIRE[0], JB_WIRE[1] - 0.01, JB_WIRE[2]]);
    for (const [i, dz] of [-0.03, -0.01, 0.01, 0.03].entries()) box(jc, 0.024, 0.014, 0.016, M.enBatt, JB_POS[0], JB_POS[1] + 0.087, JB_POS[2] + dz); // 1A · 1B · 1C · 1D
    tube(jc, [[JB_POS[0], JB_POS[1] + 0.094, JB_POS[2] - 0.03], [JB_POS[0], JB_POS[1] + 0.094, JB_POS[2] + 0.03]], 0.004); // the bundle gathering them
  }
  const fuseJB = (key, n, ex) => {
    const g = part(key, root, ex, [JB_FACE + 0.008, jbSlot(n)[1], jbSlot(n)[2]]);
    const s = spec(key);
    blade(g, jbSlot(n), s[4], 'x', s);
    return g;
  };
  fuseJB('fuseEngine', 1, [0.12, 0.08, -0.06]);
  fuseJB('fuseIgn', 2, [0.12, 0.08, 0]);
  fuseJB('fuseTail', 3, [0.12, 0.08, 0.06]);
  fuseJB('fuseWiper', 4, [0.18, 0.0, -0.06]);
  fuseJB('fuseGauge', 5, [0.18, 0.0, 0]);
  fuseJB('fuseStop', 6, [0.18, 0.0, 0.06]);
  fuseJB('fuseRadio', 7, [0.12, -0.08, -0.06]);
  fuseJB('fuseCig', 8, [0.12, -0.08, 0]);
  fuseJB('fuseTurn', 9, [0.12, -0.08, 0.06]);
  {
    const g = part('jbSpare', root, [0.15, 0.0, -0.14], [JB_FACE, JB_POS[1] - 0.012, JB_POS[2] - 0.034]);
    for (const n of [10, 11, 12, 13]) emptySlot(g, jbSlot(n), 'x');
  }
  {
    const g = part('jbSlot14', root, [0.15, 0.04, 0.14], [...jbSlot(14)]);
    emptySlot(g, jbSlot(14), 'x');
  }
  {
    const g = part('relaySlotA', root, [0.22, 0.15, 0.1], [...jbRelay('A')]);
    emptyRelay(g, jbRelay('A'), 'x', 0.022, 4);
  }
  {
    const tr = part('tailRelay', root, [0.22, 0.1, 0.02], [JB_FACE + 0.012, jbRelay('B')[1], jbRelay('B')[2]]);
    relay(tr, jbRelay('B'), 'round', 'x', 0.022);
  }
  {
    const hr = part('hornRelay', root, [0.22, -0.1, 0.1], [JB_FACE + 0.012, jbRelay('C')[1], jbRelay('C')[2]]);
    relay(hr, jbRelay('C'), 'square', 'x', 0.02);
  }
  {
    const pl = [JB_FACE + 0.004, JB_POS[1] + 0.052, JB_POS[2] - 0.03];
    const fp = part('fusePuller', root, [0.1, 0.15, -0.1], pl);
    box(fp, 0.006, 0.022, 0.009, M.ltPlate, ...pl); // the puller, standing in its clip
    box(fp, 0.006, 0.008, 0.012, M.gbPlastic, pl[0], pl[1] - 0.012, pl[2]); // the clip
  }

  // ============================================================ relay block No.3 at the right end of the dash
  {
    const b3 = part('rb3Body', root, [0.1, 0.15, -0.1], [...RB3_POS]);
    box(b3, 0.05, 0.04, 0.06, M.gbPlastic, ...RB3_POS); // the block
    box(b3, 0.06, 0.004, 0.02, M.kFrame, RB3_POS[0], RB3_POS[1] - 0.022, RB3_POS[2]); // its bracket to the dash brace
    box(b3, 0.03, 0.014, 0.02, M.enBatt, RB3_POS[0], RB3_POS[1] - 0.012, RB3_POS[2] - 0.038); // the connector behind
  }
  const rb3Slot = (dx, dz) => [RB3_POS[0] + dx, RB3_TOP, RB3_POS[2] + dz];
  {
    const g = part('fuseAC', root, [0.14, 0.25, -0.1], [RB3_POS[0] - 0.014, RB3_TOP + 0.01, RB3_POS[2] + 0.012]);
    blade(g, rb3Slot(-0.014, 0.012), 10, 'y', spec('fuseAC'));
  }
  {
    const g = part('fuseHeater', root, [0.1, 0.25, -0.1], [RB3_POS[0] - 0.014, RB3_TOP + 0.01, RB3_POS[2] - 0.008]);
    blade(g, rb3Slot(-0.014, -0.008), 30, 'y', spec('fuseHeater'));
  }
  {
    const g = part('heaterRelay', root, [0.2, 0.2, -0.1], [RB3_POS[0] + 0.012, RB3_TOP + 0.012, RB3_POS[2]]);
    relay(g, rb3Slot(0.012, 0), 'square', 'y', 0.022);
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `b:${p.key}`;
    });
  }

  // ============================================================ the frame update
  const S = {live: [], ign: 'LOCK'};
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) p.g.position.copy(p.base).addScaledVector(p.ex, k);
    const l = smoother(st.lid ?? 0);
    lidG.position.set(0, 0.1 * l, -0.12 * l); // the lid lifts up and back toward the firewall, out of the camera's way
    coverG.position.set(0.01 * l, 0, -0.17 * l); // the trim slides back toward the door opening, off the block's face
    const d = st.driver || {};
    const LS = st.lights || {};
    const ign = d.ign || 'LOCK';
    const on = ign === 'ON' || ign === 'START';
    const live = {B: true, FL: true, ACC: ign === 'ACC' || ign === 'ON', IG1: on, IG2: on, TAIL: !!LS.tail, HEAD: !!LS.head && LS.head !== 'OFF', HEATER: on};
    S.live = [];
    S.ign = ign;
    for (const f of fuses) {
      const v = !!live[f.feed];
      f.dot.visible = v;
      if (v) S.live.push(f.name);
    }
  };
  /** what the console reads: the key's position, the fuses and links carrying voltage, how many there are */
  const state = () => ({ign: S.ign, live: S.live.slice(), total: fuses.length});
  return {root, parts, byKey, update, state};
}
