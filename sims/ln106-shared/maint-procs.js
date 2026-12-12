// The maintenance jobs, step by step, one per BAKIM row (maintenance.js), played by procedure.js. Positions, axes and
// moves are in the vehicle frame in metres (x right, −x the driver's side on this LHD truck, y up, z forward),
// relative to the row's part unless a step names another part or an absolute point (abs). A step's fields:
//   tr / en: the caption; dur: seconds; part / parts: what moves (default: the row's part; 'key#i,j' picks meshes);
//   axis: the thread's outward direction; turn: turns (< 0 loosens, counter-clockwise seen from outside); travel:
//   metres along the axis; move: a translation; scaleY: a fluid body's height (1 full, 0 empty); hide: the part gone;
//   ghost / solid: parts stepped back to a translucent ghost for the view (they stay on at the real service) / back;
//   tool: one or more {kind, at|abs|part, follow, axis, roll, motion, amp, hands}: the tool stands on its nose at the
//   point and its default hands take it (the right hand on the handle, the left where a mechanic's left goes);
//   hand: one or more free hands {side, at|abs|part, follow, axis (the back of the hand), fwd (the fingers), pose
//   (grip hold flat cup pinch point fist), motion (press twist rock wipe pull circle), amp};
//   fluid: {kind, from, dir, len}; level: {part, kind, from, to}; drive: the driver's inputs (ign, engine, gear, rpm,
//   hubs; park, brake, clutch (pressed), steer animate); cam: {az (world degrees: 0 from the front, +90 from the
//   left), el, d, at, part}; count: a running figure.
// The figures are the schedule's (maintenance.js): the same sources, the same '?' marks; what a step shows beyond
// them (the tool, the order of the steps) follows the 1993 Pickup/4Runner FSM's procedures for the same parts.
const K = {
  PAN: (x, z) => ({kind: 'pan', abs: [x, 0.0, z], axis: [0, 1, 0]}),
  JUG: (at, axis = [0.35, 1, 0.25], part) => ({kind: 'jug', at, axis, motion: 'pour', part}),
  SOCK: (at, axis, roll = 90, x = {}) => ({kind: 'socket', at, axis, roll, motion: 'ratchet', ...x}),
  TORQ: (at, axis, roll = 90, x = {}) => ({kind: 'torque', at, axis, roll, motion: 'ratchet', amp: 0.4, ...x}),
  CROSS: (at, axis, roll = 0, x = {}) => ({kind: 'cross', at, axis, roll, motion: 'ratchet', amp: 0.8, ...x}),
  SPAN: (at, axis, roll = 0, x = {}) => ({kind: 'spanner', at, axis, roll, motion: 'ratchet', amp: 0.5, ...x}),
  RAG: (at, axis = [0, 1, 0], x = {}) => ({kind: 'rag', at, axis, motion: 'wipe', ...x}),
  JACK: (x, z) => ({kind: 'jack', abs: [x, 0, z]}),
  STAND: (x, z) => ({kind: 'stand', abs: [x, 0, z]}),
  CHOCK: (x, z, roll) => ({kind: 'chock', abs: [x, 0, z], roll}),
  R: (at, axis = [0, 1, 0], x = {}) => ({side: 'R', at, axis, ...x}),
  L: (at, axis = [0, 1, 0], x = {}) => ({side: 'L', at, axis, ...x}),
  POINT: (at, axis = [0, 1, 0], x = {}) => ({side: 'R', at, axis, pose: 'point', motion: 'press', amp: 0.4, ...x}),
  TWIST: (at, axis = [0, 1, 0], x = {}) => ({side: 'R', at, axis, pose: 'grip', motion: 'twist', ...x}),
};
const POUR = (kind, at, len = 0.04) => ({kind, from: at, dir: [0, -1, 0], len});
// a wheel on the left: the props for lifting that corner (a chock at the other axle, the jack and the stand under the axle tube)
const FRONT_LIFT = [K.CHOCK(-0.7, -1.92, -90), K.JACK(-0.36, 1.42), K.STAND(-0.52, 1.3)];
const REAR_LIFT = [K.CHOCK(-0.7, 1.92, 90), K.JACK(-0.36, -1.42), K.STAND(-0.52, -1.54)];
// the hands on a tyre's tread, front and back, following the wheel as it comes off and lies down
const TYRE_HANDS = (p) => [K.R([-0.03, 0, 0.36], [0, 0, 1], {part: p, follow: true, pose: 'hold'}), K.L([-0.03, 0, -0.36], [0, 0, -1], {part: p, follow: true, pose: 'hold'})];
const WHEEL_OFF = [-0.55, -0.27, -0.42]; // where a wheel lies on the ground beside its hub (plus a quarter turn flat)
const NUTS_DOWN = [-0.35, -0.33, 0.25]; // the nuts set on the ground in front of the wheel
const WHEEL_CAM = (w) => ({part: `w:${w}:tyre`, az: 80, el: 14, d: 1.5, at: [-0.25, -0.08, -0.15]});
const wheelOff = (w, lift) => [
  {tr: 'Takozu karşı aksa koy. Teker yerdeyken bijonları çapraz anahtarla gevşet (sökme).', en: 'Chock the other axle. With the wheel on the ground, crack the nuts loose with the cross wrench (do not remove them).', dur: 4, cam: WHEEL_CAM(w), tool: [...lift.slice(0, 1), K.CROSS([-0.04, 0.07, 0], [-1, 0, 0], 0, {part: `w:${w}:nuts`})], part: `w:${w}:nuts`, axis: [-1, 0, 0], turn: -0.5, travel: 0.002},
  {tr: 'Krikoyu aks kovanının altına koy, kaldır; sehpayı kovanın altına sür. Bijonları elle sök, yere koy.', en: 'Jack under the axle tube, lift; a stand under the tube. Nuts off by hand, set on the ground.', dur: 4.5, cam: WHEEL_CAM(w), tool: lift, hand: [K.TWIST([-0.05, 0.07, 0], [-1, 0, 0], {part: `w:${w}:nuts`, pose: 'pinch', amp: 1.2})], part: `w:${w}:nuts`, axis: [-1, 0, 0], turn: -5.5, travel: 0.03, move: NUTS_DOWN},
  {tr: 'Tekeri iki elle çek, yere yatır.', en: 'Pull the wheel off with both hands, lay it on the ground.', dur: 4, cam: WHEEL_CAM(w), tool: lift, hand: TYRE_HANDS(`w:${w}:tyre`), parts: [`w:${w}:tyre`, `w:${w}:rim`], axis: [0, 0, 1], turn: 0.25, move: WHEEL_OFF},
];
const wheelOn = (w, lift, torqueCam) => [
  {tr: 'Tekeri tak, bijonları elle oturt.', en: 'Wheel on, nuts snug by hand.', dur: 4, cam: WHEEL_CAM(w), tool: lift, hand: TYRE_HANDS(`w:${w}:tyre`), parts: [`w:${w}:tyre`, `w:${w}:rim`], axis: [0, 0, 1], turn: -0.25, move: WHEEL_OFF.map((v) => -v)},
  {tr: 'Bijonlar elle; sehpayı al, krikoyu indir: teker yerde.', en: 'Nuts on by hand; stand out, jack down: the wheel on the ground.', dur: 4, cam: WHEEL_CAM(w), tool: lift.slice(0, 1), hand: [K.TWIST([-0.05, 0.07, 0], [-1, 0, 0], {part: `w:${w}:nuts`, pose: 'pinch', amp: 1.2})], part: `w:${w}:nuts`, axis: [-1, 0, 0], turn: 5.5, travel: -0.03, move: NUTS_DOWN.map((v) => -v)},
  {tr: 'Tork anahtarıyla 103 N·m, yıldız sırasıyla; takozu al. Teker sökülmüşse 1.000 km sonra yeniden sık.', en: 'Torque wrench to 103 N·m in a star pattern; chock away. After a wheel has been off, re-torque at 1,000 km.', dur: 4.5, cam: torqueCam, tool: [K.TORQ([-0.03, 0.07, 0], [-1, 0, 0], 180, {part: `w:${w}:nuts`})], part: `w:${w}:nuts`, axis: [-1, 0, 0], turn: 0.5, travel: -0.002},
];

export const PROCS = {
  // ------------------------------------------------------------ every service
  'y:filterDrain': {
    cam: {az: 130, el: -10, d: 0.45},
    steps: [
      {tr: 'Motor kapalı. Sol elle filtre kabının altına küçük bir kap tut: boşalan su ve mazot oraya akacak.', en: 'Engine off. The left hand holds a small container under the filter bowl: the water and the fuel will run into it.', dur: 3.5, tool: [{kind: 'can', at: [0.02, -0.12, 0], axis: [0, 1, 0]}], hand: [K.POINT([0, -0.02, 0.03], [0, 0, 1], {fwd: [0, -1, 0]})]},
      {tr: 'Kabın altındaki tahliye tapasını iki parmakla 2–2,5 tur gevşet.', en: 'Loosen the drain plug under the bowl 2–2.5 turns with two fingers.', dur: 3.5, part: 'y:filterDrain#0,1', axis: [0, -1, 0], turn: -2.5, travel: 0.005, tool: [{kind: 'can', at: [0.02, -0.12, 0], axis: [0, 1, 0]}], hand: [K.TWIST([0.0, -0.045, 0], [0, -1, 0], {pose: 'pinch', fwd: [0, 0, 1]})]},
      {tr: 'Filtre başındaki el pompasına temiz mazot gelene kadar bas; önce su, sonra mazot akar.', en: 'Work the hand primer on the filter head until clean fuel runs; water first, then fuel.', dur: 5, tool: [{kind: 'can', at: [0.02, -0.12, 0], axis: [0, 1, 0]}], hand: [K.R([0, 0.19, 0], [0, 1, 0], {pose: 'flat', motion: 'press', amp: 1.2})], fluid: {kind: 'water', from: [0.02, -0.02, 0], dir: [0, -1, 0], len: 0.09}},
      {tr: 'Tapayı iki parmakla sık (aşırı sıkma: plastik diş). Kabı çek.', en: 'Tighten the plug with two fingers (do not over-tighten: plastic thread). Container away.', dur: 3, part: 'y:filterDrain#0,1', axis: [0, -1, 0], turn: 2.5, travel: -0.005, tool: [{kind: 'can', at: [0.02, -0.12, 0], axis: [0, 1, 0]}], hand: [K.TWIST([0.0, -0.045, 0], [0, -1, 0], {pose: 'pinch', fwd: [0, 0, 1]})]},
      {tr: 'Göstergedeki su ikaz lambası sönmeli; her serviste ve lamba yanınca tekrarla.', en: 'The water warning lamp on the dash must go out; repeat at every service and whenever it lights.', dur: 3.5, cam: {part: 'd:warnLamps', az: 175, el: 10, d: 0.5}, hand: [K.POINT([0, -0.02, -0.08], [0, 0, -1], {part: 'd:warnLamps', fwd: [0, 1, 0]})]},
    ],
  },
  'y:reserveTank': {
    cam: {az: 110, el: 25, d: 0.6},
    steps: [
      {tr: 'Motor soğukken yedek depoya bak: seviye FULL ile LOW çizgileri arasında olmalı.', en: 'Engine cold, look at the reserve tank: the level must sit between the FULL and LOW lines.', dur: 3.5, level: {kind: 'coolant', from: 0.3, to: 0.3}, hand: [K.POINT([-0.07, -0.02, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
      {tr: 'Eksikse yedek deponun kapağını çevirip aç (radyatör kapağını sıcakken asla).', en: 'If it is low, twist the reserve tank cap off (never the radiator cap hot).', dur: 3, hand: [K.TWIST([0, 0.1, 0], [0, 1, 0], {pose: 'hold', amp: 0.8}), K.L([-0.07, 0, 0], [-1, 0, 0], {pose: 'hold'})]},
      {tr: '%50 etilen glikol (Toyota LLC) + %50 demineralize su karışımını FULL çizgisine kadar ekle; sol el depoyu tutar.', en: 'Add 50 % ethylene glycol (Toyota LLC) and 50 % demineralised water up to the FULL line; the left hand steadies the tank.', dur: 5, tool: [K.JUG([0.03, 0.15, 0])], hand: [K.L([-0.07, 0, 0], [-1, 0, 0], {pose: 'hold'})], fluid: POUR('coolant', [0.02, 0.12, 0], 0.06), level: {kind: 'coolant', to: 0.8}},
      {tr: 'Kapağı kapat. Sık sık eksiliyorsa kaçak ara: hortumlar, radyatör, su pompası.', en: 'Close the cap. If it keeps dropping, look for a leak: hoses, radiator, water pump.', dur: 3.5, hand: [K.TWIST([0, 0.1, 0], [0, 1, 0], {pose: 'hold', amp: 0.8}), K.L([-0.07, 0, 0], [-1, 0, 0], {pose: 'hold'})]},
    ],
  },
  's:psReservoir': {
    cam: {az: 70, el: 15, d: 0.55},
    steps: [
      {tr: 'Motor çalışırken HOT, dururken COLD işaretleri okunur; direksiyonu düz tut.', en: 'Read the HOT marks with the engine running, the COLD marks with it off; wheels straight.', dur: 4, drive: {engine: true, rpm: 750}, level: {kind: 'atf', from: 0.45, to: 0.45}, hand: [K.POINT([-0.06, -0.01, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
      {tr: 'Kapağı çevirip çıkar, çubuğunu bezle sil, geri sok ve oku; seviye HOT aralığında olmalı.', en: 'Turn the cap off, wipe its stick with a rag, put it back and read; the level must be in the HOT range.', dur: 4, hand: [K.TWIST([0, 0.08, 0], [0, 1, 0], {pose: 'hold', amp: 0.8})], tool: [{kind: 'rag', at: [0.08, 0.1, 0.0], axis: [0, 1, 0], hands: 'none'}]},
      {tr: 'Eksikse ATF Dexron II ekle (sistem 0,9 L, pompa 0,3 L). Yağ köpüklüyse sistemde hava var.', en: 'If low, add ATF Dexron II (0.9 L in the system, 0.3 L in the pump). Foamy fluid means air in the system.', dur: 5, tool: [K.JUG([0.02, 0.12, 0])], hand: [K.L([-0.06, -0.01, 0], [-1, 0, 0], {pose: 'hold'})], fluid: POUR('atf', [0.01, 0.1, 0], 0.05), level: {kind: 'atf', to: 0.7}},
      {tr: 'Kapağı tak; motoru durdur.', en: 'Cap back on; engine off.', dur: 3, hand: [K.TWIST([0, 0.08, 0], [0, 1, 0], {pose: 'hold', amp: 0.8})], drive: {engine: false}},
    ],
  },
  'k:brakeReservoir': {
    cam: {az: 120, el: 45, d: 0.45},
    steps: [
      {tr: 'Depo yarı saydam: seviye MAX ile MIN arasında olmalı. Seviye müşiri kapakta.', en: 'The reservoir is translucent: the level must sit between MAX and MIN. The level switch is in the cap.', dur: 3.5, level: {kind: 'brake', from: 0.5, to: 0.5}, hand: [K.POINT([-0.06, -0.01, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
      {tr: 'Kapağın çevresini bezle temizle, kapağı çevirip aç. Fren hidroliği boyayı bozar: dökme.', en: 'Wipe round the cap with a rag, twist it off. Brake fluid strips paint: do not spill.', dur: 4, tool: [K.RAG([0, 0.07, 0])], hand: [K.L([-0.06, -0.01, 0], [-1, 0, 0], {pose: 'hold'})]},
      {tr: 'Yeni, ağzı açılmamış kutudan SAE J1703 / DOT 3 ekle; MAX çizgisine kadar.', en: 'Top up from a fresh, sealed can of SAE J1703 / DOT 3 to the MAX line.', dur: 5, tool: [K.JUG([0.02, 0.11, 0])], hand: [K.L([-0.06, -0.01, 0], [-1, 0, 0], {pose: 'hold'})], fluid: POUR('brake', [0.01, 0.09, 0], 0.05), level: {kind: 'brake', to: 0.82}},
      {tr: 'Kapağı tak. Hidrolik su çeker: 2 yılda ya da 30.000 km’de tamamen değiştir (?).', en: 'Cap on. The fluid absorbs water: renew it all every 2 years or 30,000 km (?).', dur: 3.5, hand: [K.TWIST([0, 0.07, 0], [0, 1, 0], {pose: 'hold', amp: 0.8}), K.L([-0.06, -0.01, 0], [-1, 0, 0], {pose: 'hold'})]},
    ],
  },
  'c:reservoir': {
    cam: {az: 80, el: 40, d: 0.35},
    steps: [
      {tr: 'Debriyaj deposu ana silindirin üstünde: seviye MAX ile MIN arasında.', en: 'The clutch reservoir sits on its master cylinder: the level between MAX and MIN.', dur: 3.5, level: {kind: 'brake', from: 0.5, to: 0.5}, hand: [K.POINT([-0.05, -0.01, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
      {tr: 'Kapağı çevirip aç; frenle aynı sıvı, SAE J1703 / DOT 3.', en: 'Twist the cap off; the same fluid as the brakes, SAE J1703 / DOT 3.', dur: 3, hand: [K.TWIST([0, 0.06, 0], [0, 1, 0], {pose: 'hold', amp: 0.8}), K.L([-0.05, -0.01, 0], [-1, 0, 0], {pose: 'hold'})]},
      {tr: 'MAX çizgisine kadar ekle. Sık sık eksiliyorsa çalışma silindirinin körüğüne bak.', en: 'Top up to the MAX line. If it keeps dropping, look at the release cylinder boot.', dur: 5, tool: [K.JUG([0.02, 0.1, 0])], hand: [K.L([-0.05, -0.01, 0], [-1, 0, 0], {pose: 'hold'})], fluid: POUR('brake', [0.01, 0.08, 0], 0.05), level: {kind: 'brake', to: 0.82}},
      {tr: 'Kapağı tak; fren hidroliğiyle birlikte 2 yılda yenile (?).', en: 'Cap on; renew with the brake fluid every 2 years (?).', dur: 3, hand: [K.TWIST([0, 0.06, 0], [0, 1, 0], {pose: 'hold', amp: 0.8}), K.L([-0.05, -0.01, 0], [-1, 0, 0], {pose: 'hold'})]},
    ],
  },
  'w:FL:lockBody': {
    cam: {az: 60, el: 10, d: 0.5},
    steps: [
      {tr: 'Her ay en az 16 km poyralar KİLİTLİ sürülür: ön aks milleri ve ön şaft dönsün, yağlansın diye.', en: 'Drive at least 16 km a month with the hubs LOCKed, so the front axle shafts and the front propshaft turn and get oiled.', dur: 3.5, hand: [K.POINT([-0.07, 0.02, 0.0], [-1, 0, 0], {part: 'w:FL:dial', fwd: [0, 0, 1]})]},
      {tr: 'Kadranı avuçla FREE’den LOCK yazısına çevir (her iki ön tekerde).', en: 'Turn the dial by the palm from FREE to LOCK (both front wheels).', dur: 3.5, part: 'w:FL:dial', axis: [-1, 0, 0], turn: 0.25, hand: [K.R([-0.04, 0, 0], [-1, 0, 0], {part: 'w:FL:dial', pose: 'flat', motion: 'twist', amp: 0.45, fwd: [0, 1, 0]})]},
      {tr: 'Kavrama bileziği aks frezesine geçer: teker artık aks milini çevirir.', en: 'The clutch ring slides onto the axle splines: the wheel now turns the axle shaft.', dur: 3, drive: {hubs: 'LOCK'}},
      {tr: 'Normal yolda, 2H’de sür: aks milleri, Birfield mafsalları ve ön şaft dönüyor.', en: 'Drive on normal roads in 2H: the axle shafts, the Birfield joints and the front propshaft turn.', dur: 7, drive: {engine: true, gear: 2, rpm: 1700}},
      {tr: 'Dönüşte kadranı FREE’ye al; aks tekerle birlikte dönmez.', en: 'Back home, turn the dial to FREE; the axle no longer turns with the wheel.', dur: 3.5, part: 'w:FL:dial', axis: [-1, 0, 0], turn: -0.25, drive: {engine: false, gear: 'N', hubs: 'FREE'}, hand: [K.R([-0.04, 0, 0], [-1, 0, 0], {part: 'w:FL:dial', pose: 'flat', motion: 'twist', amp: 0.45, fwd: [0, 1, 0]})]},
      {tr: 'Rulman bakımında poyra kilidi sökülür, temizlenir, lityum gres (NLGI 2 ?) sürülür; gövde cıvataları 31 N·m, kapak 10 N·m.', en: 'At the bearing repack the hub lock is stripped, cleaned and greased with lithium grease (NLGI 2 ?); body bolts 31 N·m, cover 10 N·m.', dur: 4, tool: [K.TORQ([-0.03, 0.05, 0], [-1, 0, 0], 180, {part: 'w:FL:coverBolts'})]},
    ],
  },
  // ------------------------------------------------------------ 6 000 km
  'e:engineOil': {
    cam: {az: 120, el: -35, d: 0.9, at: [0, -0.04, 0]},
    steps: [
      {tr: 'Motoru ısıt (yağ sıcak akar), sonra durdur. Aracı düz zemine al.', en: 'Warm the engine (hot oil drains), then stop it. The truck on level ground.', dur: 4, drive: {engine: true, rpm: 900}},
      {tr: 'Karter tapasının altına yağ kabı koy.', en: 'An oil pan under the sump plug.', dur: 3, drive: {engine: false}, tool: [K.PAN(-0.07, 1.12)], hand: [K.L([-0.1, 0.045, 0.02], [0, 1, 0], {abs: [-0.24, 0.045, 1.12], pose: 'hold', fwd: [1, 0, 0]})]},
      {tr: 'Karter tapasını (14 mm) lokma anahtarla gevşet; sol el lokmayı tapada tutar.', en: 'Crack the sump plug (14 mm) loose with the socket wrench; the left hand keeps the socket on the plug.', dur: 4, part: 'e:oilDrain', axis: [0, -1, 0], turn: -1.5, travel: 0.006, tool: [K.PAN(-0.07, 1.12), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 'e:oilDrain'})]},
      {tr: 'Son turları elle çevir, tapayı içeri bastırarak çek: yağ eline değil kaba aksın.', en: 'The last turns by hand; pull the plug while pressing it in, so the oil goes into the pan, not up your sleeve.', dur: 4, part: 'e:oilDrain', axis: [0, -1, 0], turn: -1.5, travel: 0.03, tool: [K.PAN(-0.07, 1.12)], hand: [K.TWIST([0, -0.02, 0], [0, -1, 0], {part: 'e:oilDrain', follow: true, pose: 'pinch', fwd: [0, 0, 1]})]},
      {tr: 'Yağ kaba boşalıyor; 5–10 dakika bekle, tamamen aksın. Tapayı bezle sil.', en: 'The oil drains into the pan; wait 5–10 minutes for it all. Wipe the plug with a rag.', dur: 6, scaleY: 0.03, tool: [K.PAN(-0.07, 1.12), {kind: 'rag', at: [0.1, -0.08, 0.06], axis: [0, -1, 0], motion: 'wipe', part: 'e:oilDrain'}], fluid: {kind: 'oil', part: 'e:oilDrain', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.44}},
      {tr: 'Yeni alüminyum pulla tapayı elle vidala, lokmayla sık (aşırı sıkma karter dişini bozar).', en: 'Plug back in by hand with a new aluminium gasket, tighten with the socket (over-tightening strips the sump thread).', dur: 4, part: 'e:oilDrain', axis: [0, -1, 0], turn: 3, travel: -0.036, tool: [K.PAN(-0.07, 1.12), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 'e:oilDrain'})]},
      {tr: 'Kapak üstündeki dolum kapağını çevirip aç.', en: 'Twist the filler cap on the cam cover off.', dur: 3.5, cam: {part: 'e:oilFiller', az: 70, el: 38, d: 0.7}, hand: [K.TWIST([0, 0.04, 0], [0, 1, 0], {part: 'e:oilFiller', pose: 'hold', amp: 0.8})]},
      {tr: 'Huniyi tak; filtreyle birlikte 5,8 L API CD 20W-40 (bugün 15W-40 CF) doldur; sol el huniyi tutar.', en: 'Funnel in; pour 5.8 L API CD 20W-40 (15W-40 CF today) with the filter; the left hand steadies the funnel.', dur: 6, cam: {part: 'e:oilFiller', az: 70, el: 38, d: 0.8}, tool: [{kind: 'funnel', part: 'e:oilFiller', at: [0, 0.03, 0], axis: [0, 1, 0]}, {kind: 'jug', part: 'e:oilFiller', at: [0.05, 0.16, 0], axis: [0.5, 1, 0.1], motion: 'pour'}], hand: [K.L([-0.05, 0.1, 0], [-1, 0, 0], {part: 'e:oilFiller', pose: 'hold', fwd: [0, 0, 1]})], fluid: {kind: 'oil', part: 'e:oilFiller', from: [0.02, 0.14, 0], dir: [0, -1, 0], len: 0.1}, scaleY: 1},
      {tr: 'Yağ çubuğunu çek, bezle sil, tekrar sok ve oku: seviye FULL çizgisinde olmalı.', en: 'Pull the dipstick, wipe it with a rag, put it back and read: the level must be at the FULL line.', dur: 5, cam: {part: 'e:dipstick', az: 100, el: 25, d: 0.7}, part: 'e:dipstick', move: [0, 0.2, 0], hand: [K.R([0, 0.1, 0], [0, 0, -1], {part: 'e:dipstick', follow: true, pose: 'pinch', fwd: [0, -1, 0]})], tool: [{kind: 'rag', part: 'e:dipstick', at: [0, 0.02, 0.0], axis: [0, 1, 0], hands: 'none'}]},
      {tr: 'Çubuk yerine. Motoru çalıştır, tapa ve filtreden kaçağa bak; durdur, seviyeyi yeniden oku. 6.000 km / 6 ay (ağır kullanımda 3.000 km).', en: 'Dipstick back. Start, look for leaks at the plug and the filter; stop, read the level again. 6,000 km / 6 months (3,000 km in severe use).', dur: 5, cam: {az: 120, el: -35, d: 0.9}, part: 'e:dipstick', move: [0, -0.2, 0], drive: {engine: true, rpm: 800}},
    ],
  },
  'e:oilDrain': {
    cam: {az: 120, el: -35, d: 0.8},
    steps: [
      {tr: 'Yağ değişiminde: sıcak motor durdurulmuş, kap tapanın altında.', en: 'At the oil change: the hot engine stopped, the pan under the plug.', dur: 3, tool: [K.PAN(-0.07, 1.12)], hand: [K.POINT([0, -0.05, 0.0], [0, -1, 0], {fwd: [0, 0, 1]})]},
      {tr: 'Tapayı 14 mm lokmayla gevşet; sol el lokmayı tapada tutar.', en: 'Crack the plug loose with a 14 mm socket; the left hand keeps the socket on it.', dur: 4, axis: [0, -1, 0], turn: -1.5, travel: 0.006, tool: [K.PAN(-0.07, 1.12), K.SOCK([0, -0.015, 0], [0, -1, 0], 90)]},
      {tr: 'Son turlar elle; tapayı bastırarak çek.', en: 'The last turns by hand; pull the plug while pressing it in.', dur: 4, axis: [0, -1, 0], turn: -1.5, travel: 0.03, tool: [K.PAN(-0.07, 1.12)], hand: [K.TWIST([0, -0.02, 0], [0, -1, 0], {part: 'e:oilDrain', follow: true, pose: 'pinch', fwd: [0, 0, 1]})]},
      {tr: 'Yağ boşalırken tapayı bezle sil; dişlerine ve alüminyum puluna bak.', en: 'While the oil drains, wipe the plug with a rag; look at its thread and the aluminium gasket.', dur: 5, fluid: {kind: 'oil', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.44}, part: 'e:engineOil', scaleY: 0.03, tool: [K.PAN(-0.07, 1.12), {kind: 'rag', at: [0.1, -0.08, 0.06], axis: [0, -1, 0], motion: 'wipe'}]},
      {tr: 'Pulu HER seferinde yenile: eskisi ezilmiştir, sızdırır. Yeni pul tapaya.', en: 'Renew the gasket EVERY time: the old one is crushed and will weep. The new gasket onto the plug.', dur: 3.5, tool: [K.PAN(-0.07, 1.12), {kind: 'washer', at: [0, -0.045, 0.02], axis: [0, -1, 0], motion: 'press', amp: 0.4}]},
      {tr: 'Tapayı elle vidala, lokmayla sık; aşırı sıkma karter dişini bozar.', en: 'Plug in by hand, tighten with the socket; over-tightening strips the sump thread.', dur: 4, axis: [0, -1, 0], turn: 3, travel: -0.036, tool: [K.PAN(-0.07, 1.12), K.SOCK([0, -0.015, 0], [0, -1, 0], 90)]},
    ],
  },
  // ------------------------------------------------------------ 12 000 km
  'e:oilFilter': {
    cam: {az: 110, el: 0, d: 0.7},
    steps: [
      {tr: 'Filtre bloğun sol yüzünde, enjeksiyon pompasının altında (ön teker görüş için saydam: yerinde kalır). Altına kap koy: boşalırken yağ akar.', en: 'The filter is on the block’s left face under the injection pump (the front wheel is shown as a ghost: it stays on). A pan under it: oil runs as it comes off.', dur: 3.5, ghost: ['w:FL:tyre', 'w:FL:rim'], tool: [K.PAN(-0.3, 1.34)], hand: [K.POINT([-0.06, 0.02, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
      {tr: 'Kartuşu kapak tipi filtre anahtarıyla gevşet.', en: 'Crack the cartridge loose with a cap-type filter wrench.', dur: 3.5, axis: [-1, 0, 0], turn: -0.75, travel: 0.003, tool: [K.PAN(-0.3, 1.34), {kind: 'cup', at: [-0.03, 0, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet'}], hand: [K.L([0, -0.07, 0], [0, -1, 0], {pose: 'cup', fwd: [1, 0, 0]})]},
      {tr: 'Elle çevirip çıkar; sol avuç altında, içindeki yağ dökülür.', en: 'Spin it off by hand, the left palm cupped under it; the oil inside spills.', dur: 4.5, axis: [-1, 0, 0], turn: -4, travel: 0.07, tool: [K.PAN(-0.3, 1.34)], hand: [K.R([-0.04, 0.0, 0], [-1, 0, 0], {part: 'e:oilFilter', follow: true, pose: 'hold', motion: 'twist', fwd: [0, 0, 1]}), K.L([0, -0.07, 0], [0, -1, 0], {part: 'e:oilFilter', follow: true, pose: 'cup', fwd: [1, 0, 0]})], fluid: {kind: 'oil', from: [-0.05, -0.04, 0], dir: [0, -1, 0], len: 0.3}},
      {tr: 'Braket yüzünü bezle sil; yeni kartuşun (90915-30002) contasına parmakla temiz motor yağı sür.', en: 'Wipe the bracket face with a rag; smear clean engine oil on the new cartridge’s (90915-30002) seal with a finger.', dur: 4.5, tool: [K.PAN(-0.3, 1.34), {kind: 'rag', at: [0.06, 0.0, 0], axis: [-1, 0, 0], motion: 'wipe', hands: 'none'}], hand: [K.POINT([-0.12, 0.0, 0.0], [-1, 0, 0], {part: 'e:oilFilter', follow: true, motion: 'circle', amp: 1.6, fwd: [0, 0, 1]}), K.L([0, -0.06, 0], [0, -1, 0], {part: 'e:oilFilter', follow: true, pose: 'cup', fwd: [1, 0, 0]})]},
      {tr: 'Yeni kartuşu elle vidala: conta yüzeye değene kadar.', en: 'Screw the new cartridge on by hand until the seal touches the face.', dur: 4.5, axis: [-1, 0, 0], turn: 4, travel: -0.07, tool: [K.PAN(-0.3, 1.34)], hand: [K.R([-0.04, 0.0, 0], [-1, 0, 0], {part: 'e:oilFilter', follow: true, pose: 'hold', motion: 'twist', fwd: [0, 0, 1]})]},
      {tr: 'Sonra 3/4 tur daha sık: elle, anahtarsız.', en: 'Then 3/4 of a turn more: by hand, no wrench.', dur: 3, axis: [-1, 0, 0], turn: 0.75, travel: -0.003, tool: [K.PAN(-0.3, 1.34)], hand: [K.R([-0.04, 0.0, 0], [-1, 0, 0], {part: 'e:oilFilter', follow: true, pose: 'hold', motion: 'twist', amp: 0.6, fwd: [0, 0, 1]})]},
      {tr: 'Yağı tamamla, motoru çalıştır, conta çevresinde kaçağa bak. 12.000 km / 12 ay (ağır kullanımda her yağ değişiminde).', en: 'Top the oil up, start, look for leaks round the seal. 12,000 km / 12 months (every oil change in severe use).', dur: 5, solid: ['w:FL:tyre', 'w:FL:rim'], drive: {engine: true, rpm: 800}, hand: [K.POINT([-0.07, -0.03, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
    ],
  },
  // ------------------------------------------------------------ 24 000 km
  'x:airElement': {
    cam: {az: 90, el: 60, d: 0.9},
    steps: [
      {tr: 'Hava filtresi kutusu sol iç çamurlukta. Kapağın kelebek somununu çevir, kapağı kaldır (görüş için kutu saydam: yerinde kalır).', en: 'The air cleaner box is on the left inner fender. Twist the lid’s wing nut off, lift the lid (the case is shown as a ghost: it stays on).', dur: 4, ghost: ['x:airCleaner'], hand: [K.TWIST([0, 0.12, 0], [0, 1, 0], {pose: 'pinch', fwd: [1, 0, 0]}), K.L([-0.12, 0.06, 0], [-1, 0, 0], {pose: 'hold', fwd: [0, 0, 1]})]},
      {tr: 'Kağıt elemanı iki elle çıkar.', en: 'Lift the paper element out with both hands.', dur: 3.5, move: [0, 0.22, 0], hand: [K.R([0, 0.0, 0.12], [0, 0, 1], {part: 'x:airElement', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0, 0.0, -0.12], [0, 0, -1], {part: 'x:airElement', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Basınçlı havayı İÇTEN DIŞA üfle (sol el elemanı tutar); yıkama, yağlama yok. Kutunun içini bezle sil.', en: 'Blow compressed air from the INSIDE out (the left hand holds the element); no washing, no oiling. Wipe the box out with a rag.', dur: 5, tool: [{kind: 'airgun', at: [0.03, 0.22, 0], axis: [1, 0.15, 0], motion: 'press', amp: 0.5}], hand: [K.L([0, 0.22, -0.12], [0, 0, -1], {pose: 'hold', fwd: [0, 1, 0]})], fluid: {kind: 'air', from: [-0.02, 0.22, 0], dir: [-1, -0.1, 0], len: 0.1}},
      {tr: 'Işığa tut: yırtık, ezik ya da kirden koyulaşmış eleman değiştirilir.', en: 'Hold it to the light: a torn, crushed or darkened element is renewed.', dur: 3.5, move: [0, 0.1, 0], axis: [0, 0, 1], turn: 0.12, hand: [K.R([0, 0.0, 0.12], [0, 0, 1], {part: 'x:airElement', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0, 0.0, -0.12], [0, 0, -1], {part: 'x:airElement', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Elemanı yerine koy, kapağı tak, kelebek somununu sık. 24.000 km’de kontrol, 48.000 km / 36 ayda değişim (tozlu yolda daha sık).', en: 'Element back in, lid on, wing nut tight. Inspect at 24,000 km, renew at 48,000 km / 36 months (sooner on dusty roads).', dur: 4, move: [0, -0.32, 0], axis: [0, 0, 1], turn: -0.12, solid: ['x:airCleaner'], hand: [K.R([0, 0.0, 0.12], [0, 0, 1], {part: 'x:airElement', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0, 0.0, -0.12], [0, 0, -1], {part: 'x:airElement', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
    ],
  },
  'e:camCover': {
    cam: {az: 60, el: 40, d: 1.0},
    steps: [
      {tr: 'Motor SOĞUK. Havalandırma hortumunu çek, kapağın somunlarını (10 mm) sök.', en: 'Engine COLD. Pull the vent hose off, take the cover nuts (10 mm) out.', dur: 4.5, tool: [K.SOCK([0.0, 0.03, 0.2], [0, 1, 0], 0, {amp: 0.7})], hand: [K.L([-0.12, 0.03, -0.2], [0, 1, 0], {pose: 'hold', fwd: [1, 0, 0]})]},
      {tr: 'Kapağı contasıyla iki elle kaldır.', en: 'Lift the cover with its gasket, both hands.', dur: 4, move: [0, 0.22, 0], hand: [K.R([0, 0.02, 0.28], [0, 0, 1], {part: 'e:camCover', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0, 0.02, -0.28], [0, 0, -1], {part: 'e:camCover', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Krank kasnağı cıvatasından (19 mm) motoru çevir: 1. silindir ÜÖN’de, kasnak oluğu ibrede.', en: 'Turn the engine at the crank pulley bolt (19 mm): No.1 at TDC, the pulley groove at the pointer.', dur: 4.5, cam: {part: 'e:crankPulley', az: 25, el: 15, d: 0.7}, tool: [K.SOCK([0, 0, 0.04], [0, 0, 1], 90, {part: 'e:crankPulley', motion: 'spin', amp: 0.5})]},
      {tr: 'Sentille kam ile itici arasını ölç: emme 0,20–0,30 mm, egzoz 0,40–0,50 mm (soğuk).', en: 'Measure between cam lobe and lifter with a feeler gauge: intake 0.20–0.30 mm, exhaust 0.40–0.50 mm (cold).', dur: 6, cam: {part: 'e:lifters', az: 70, el: 35, d: 0.55}, tool: [{kind: 'feeler', part: 'e:lifters', at: [0.045, 0.028, 0.0], axis: [1, 0.1, 0], roll: 90, motion: 'slide'}], hand: [K.L([-0.1, 0.06, 0.1], [0, 1, 0], {part: 'e:lifters', pose: 'flat', fwd: [1, 0, 0]})]},
      {tr: 'ÜÖN’de ölçülebilen supaplar bitince krankı 1 tur çevir, kalanları ölç.', en: 'When the valves measurable at this TDC are done, turn the crank one turn and measure the rest.', dur: 4, cam: {part: 'e:crankPulley', az: 25, el: 15, d: 0.7}, tool: [K.SOCK([0, 0, 0.04], [0, 0, 1], 90, {part: 'e:crankPulley', motion: 'spin', amp: 0.5})]},
      {tr: 'Ayar şimle: kam yukarı bakarken iticiyi bastır, şimi cımbızla çıkar, hesaplanan kalınlıkta yenisini koy.', en: 'Adjustment is by shim: with the lobe up, press the lifter down, lift the shim out with tweezers, fit the calculated thickness.', dur: 5, cam: {part: 'e:lifters', az: 70, el: 35, d: 0.55}, tool: [{kind: 'tweezers', part: 'e:lifters', at: [0.0, 0.03, 0], axis: [0.3, 1, 0], motion: 'pull', amp: 0.6}], hand: [K.L([-0.06, 0.03, 0.0], [0, 1, 0], {part: 'e:lifters', pose: 'point', motion: 'press', amp: 0.5, fwd: [1, 0, 0]})]},
      {tr: 'Kapağı yeni contasıyla iki elle indir, somunları sık. 24.000 km / 18 ayda bir (en geç 30.000 km).', en: 'Cover back with a new gasket, both hands, tighten the nuts. Every 24,000 km / 18 months (30,000 km at most).', dur: 4, cam: {az: 60, el: 40, d: 1.0}, move: [0, -0.22, 0], hand: [K.R([0, 0.02, 0.28], [0, 0, 1], {part: 'e:camCover', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0, 0.02, -0.28], [0, 0, -1], {part: 'e:camCover', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Somunlar 10 mm lokmayla; havalandırma hortumu yerine.', en: 'Nuts with the 10 mm socket; vent hose back on.', dur: 3.5, cam: {az: 60, el: 40, d: 1.0}, tool: [K.SOCK([0.0, 0.03, 0.2], [0, 1, 0], 0, {amp: 0.7})]},
    ],
  },
  'e:vBelt': {
    cam: {az: -100, el: 20, d: 0.6},
    steps: [
      {tr: 'Kayışın en uzun kolunu ortasından başparmakla 98 N (10 kgf) bastır: sehim 2L-T’de 10–14 mm (kullanılmış kayış); 3L değeri bulunamadı ?.', en: 'Press the longest run of the belt midway with the thumb, 98 N (10 kgf): deflection 10–14 mm on the 2L-T (used belt); no 3L figure found ?.', dur: 5, hand: [K.R([0.0, 0.05, 0.06], [0, 0, 1], {pose: 'fist', motion: 'press', amp: 1.6, fwd: [0, 1, 0]})]},
      {tr: 'Kayışı iki parmakla çevir, çatlak, saçaklanma, parlamış yan yüz ara.', en: 'Turn the belt with two fingers, look for cracks, fraying, a glazed flank.', dur: 4, hand: [K.R([0.0, -0.05, 0.06], [0, 0, 1], {pose: 'pinch', motion: 'twist', amp: 0.5, fwd: [0, -1, 0]})]},
      {tr: 'Gergin değilse alternatör braketindeki ayar cıvatasını (14 mm) gevşet, sol eldeki levyeyle alternatörü dışa kaydır, sık.', en: 'If slack, loosen the adjusting bolt (14 mm) on the alternator bracket, lever the alternator out with the pry bar in the left hand, tighten.', dur: 5, cam: {part: 'e:altBracket', az: -40, el: 15, d: 0.6}, tool: [K.SPAN([0.03, 0.03, 0.03], [0.7, 0.3, 0.6], 0, {part: 'e:altBracket'}), {kind: 'prybar', part: 'e:altBracket', at: [-0.06, 0.02, -0.02], axis: [-0.6, 0.8, 0.1], motion: 'rock', amp: 0.6, hands: 'L'}]},
      {tr: '24.000 km’de kontrol, 48.000 km / 36 ayda değiştir; yeni kayış 1 haftada esner, yeniden ger.', en: 'Check at 24,000 km, renew at 48,000 km / 36 months; a new belt stretches in a week, re-tension it.', dur: 4, hand: [K.R([0.0, 0.05, 0.06], [0, 0, 1], {pose: 'fist', motion: 'press', amp: 1.0, fwd: [0, 1, 0]})]},
    ],
  },
  'w:FL:knucklePlug': {
    cam: {az: 110, el: 45, d: 0.8},
    steps: [
      {tr: 'Teker yerinde kalır (görüş için saydam). Tapa aks başı küresinin üstünde; çevresini bezle temizle.', en: 'The wheel stays on (shown as a ghost for the view). The plug sits on top of the swivel ball; wipe round it with a rag.', dur: 3.5, ghost: ['w:FL:tyre', 'w:FL:rim', 'w:FL:nuts'], tool: [K.RAG([0, 0.015, 0])]},
      {tr: 'Tapayı lokmayla sök; sol el lokmayı tutar.', en: 'Plug out with the socket; the left hand on the head.', dur: 4, axis: [0, 1, 0], turn: -3, travel: 0.012, tool: [K.SOCK([0, 0.015, 0], [0, 1, 0], 0)]},
      {tr: 'Tapa deliğine gres tabancasıyla molibden disülfürlü lityum gres (NLGI 2) bas: sağ el tabanca, sol el kol.', en: 'Through the plug hole, pump moly lithium grease (NLGI 2) in with the grease gun: right hand on the gun, left on the lever.', dur: 6, tool: [{kind: 'grease', at: [0, 0.015, 0], axis: [-0.3, 0.85, -0.25], motion: 'pump'}], fluid: {kind: 'grease', from: [0, 0.01, 0], dir: [0, -1, 0], len: 0.03, r: 0.004, speed: 0.4}},
      {tr: 'Kingpin yataklarının gresörlüğü yok: küredeki dolgu onları da besler.', en: 'The kingpin bearings have no nipples: the swivel charge feeds them too.', dur: 3.5, hand: [K.POINT([0, 0.03, 0.0], [0, 1, 0], {fwd: [1, 0, 0]})]},
      {tr: 'Tapayı tak, lokmayla sık. 24.000 km / 18 ay. Kingpin kapak cıvataları ~96 N·m (forum ?).', en: 'Plug back in, tighten with the socket. 24,000 km / 18 months. Kingpin cap bolts ~96 N·m (forum ?).', dur: 3.5, axis: [0, 1, 0], turn: 3, travel: -0.012, tool: [K.SOCK([0, 0.015, 0], [0, 1, 0], 0)]},
      {tr: 'Teker yeniden tam görünür.', en: 'The wheel back to solid.', dur: 2.5, solid: ['w:FL:tyre', 'w:FL:rim', 'w:FL:nuts']},
    ],
  },
  'p:uj1': {
    cam: {az: 120, el: -25, d: 0.6},
    steps: [
      {tr: 'Mafsalın gresörlüğü istavrozun bir kap ucunda; çevresini bezle sil.', en: 'The joint’s nipple is on one cap end of the spider; wipe round it with a rag.', dur: 3, tool: [K.RAG([0, -0.05, 0], [0, -1, 0])]},
      {tr: 'Gres tabancasını tak, lityum gres NLGI 2 bas: yeni gres dört kaptan da çıkana kadar.', en: 'Couple the grease gun, pump lithium NLGI 2 until fresh grease shows at all four caps.', dur: 6, tool: [{kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}], fluid: [{kind: 'grease', from: [0.035, 0, 0], dir: [1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}, {kind: 'grease', from: [-0.035, 0, 0], dir: [-1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}]},
      {tr: 'Taşan gresi bezle sil. 24.000 km / 24 ay; ağır kullanımda 12.000 km / 12 ay; suda geçişten sonra 24 saat içinde yeniden.', en: 'Wipe the excess with the rag. 24,000 km / 24 months; 12,000 km / 12 months in severe use; again within 24 h after wading.', dur: 4, tool: [K.RAG([0.04, -0.02, 0], [1, -0.5, 0])]},
      {tr: 'Flanş cıvataları 74 N·m; boşluk için şaftı iki elle çevir, istavrozu yokla.', en: 'Flange bolts 74 N·m; turn the shaft by both hands for play, rock the spider.', dur: 4, hand: [K.R([0, -0.05, 0.14], [0, -1, 0], {pose: 'hold', motion: 'rock', amp: 1.2, fwd: [0, 0, 1]}), K.L([0, -0.05, -0.14], [0, -1, 0], {pose: 'hold', motion: 'rock', amp: 1.2, fwd: [0, 0, -1]})]},
    ],
  },
  'p:sleeveYoke': {
    cam: {az: 100, el: -30, d: 0.6},
    steps: [
      {tr: 'Kayar mafsalın gresörlüğü manşonun üstünde, körüğün yanında; bezle sil.', en: 'The slip joint’s nipple is on the sleeve yoke, beside the boot; wipe it.', dur: 3, tool: [K.RAG([0, -0.05, 0], [0, -1, 0])]},
      {tr: 'İstavrozlarla aynı aralıkta lityum gres bas; körükten taşırmadan, 2–3 pompa.', en: 'At the spiders’ interval pump lithium grease in; 2–3 strokes, not past the boot.', dur: 5, tool: [{kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}]},
      {tr: 'Frezede gres yoksa mafsal sıkışır: kalkışta "tık" sesi, şaft titreşimi.', en: 'Dry splines bind the joint: a clunk on take-off, shaft vibration.', dur: 3.5, hand: [K.R([0, -0.05, 0.1], [0, -1, 0], {pose: 'hold', motion: 'pull', amp: 1.0, fwd: [0, 0, 1]})]},
    ],
  },
  'p:fuj1': {
    cam: {az: -90, el: -5, d: 0.55},
    steps: [
      {tr: 'Ön şaftın istavrozları: arka şaftla aynı, kap ucundaki gresörlükten; bezle sil.', en: 'The front shaft’s spiders: as the rear shaft, at the cap-end nipples; wipe round it.', dur: 3, tool: [K.RAG([0, -0.05, 0], [0, -1, 0])]},
      {tr: 'Lityum gres NLGI 2, dört kaptan yeni gres görünene kadar.', en: 'Lithium NLGI 2 until fresh grease shows at all four caps.', dur: 6, tool: [{kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}], fluid: [{kind: 'grease', from: [0.035, 0, 0], dir: [1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}, {kind: 'grease', from: [-0.035, 0, 0], dir: [-1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}]},
      {tr: '24.000 km / 24 ay (12.000 ağır). Poyralar serbestken ön şaft dönmez: aylık kilitli sürüş gresi dağıtır.', en: '24,000 km / 24 months (12,000 severe). With the hubs free the front shaft stands still: the monthly locked drive spreads the grease.', dur: 4, tool: [K.RAG([0.04, -0.02, 0], [1, -0.5, 0])]},
    ],
  },
  'p:fSleeveYoke': {
    cam: {az: -90, el: -15, d: 0.6},
    steps: [
      {tr: 'Ön şaftın kayar mafsalı: gresörlük manşonda; bezle sil.', en: 'The front shaft’s slip joint: the nipple on the sleeve; wipe it.', dur: 3, tool: [K.RAG([0, -0.05, 0], [0, -1, 0])]},
      {tr: 'Arka şaftınki gibi: lityum gres, körükten taşırmadan.', en: 'As the rear shaft’s: lithium grease, not past the boot.', dur: 5, tool: [{kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}]},
      {tr: 'Ön aks yaylandıkça şaft uzayıp kısalır: bu mafsal her darbede kayar.', en: 'As the front axle moves on its springs the shaft lengthens and shortens: this joint slides at every bump.', dur: 3.5, hand: [K.R([0, -0.05, 0.1], [0, -1, 0], {pose: 'hold', motion: 'pull', amp: 1.0, fwd: [0, 0, 1]})]},
    ],
  },
  's:tieRodEnds': {
    cam: {az: 200, el: -40, d: 0.6, at: [-0.5, 0, 0]},
    steps: [
      {tr: 'Ön tekerleri kaldır. Tekeri 3 ve 9 hizasından iki elle tutup sağa sola salla: rot başında boşluk olmamalı.', en: 'Lift the front. Hold the wheel at 3 and 9 o’clock with both hands and rock it: no play at the tie rod ends.', dur: 5, cam: {part: 'w:FL:tyre', az: 90, el: 10, d: 1.1}, drive: {steer: 0.25}, tool: [K.JACK(-0.36, 1.42)], hand: [K.R([-0.05, 0, 0.37], [0, 0, 1], {part: 'w:FL:tyre', pose: 'hold', motion: 'pull', amp: 1.5}), K.L([-0.05, 0, -0.37], [0, 0, -1], {part: 'w:FL:tyre', pose: 'hold', motion: 'pull', amp: 1.5})]},
      {tr: 'Diğer yöne salla; bir "tık" ya da görünür boşluk: rot başı değişir.', en: 'Rock the other way; a click or visible play means the end is renewed.', dur: 4, cam: {part: 'w:FL:tyre', az: 90, el: 10, d: 1.1}, drive: {steer: -0.25}, tool: [K.JACK(-0.36, 1.42)], hand: [K.R([-0.05, 0, 0.37], [0, 0, 1], {part: 'w:FL:tyre', pose: 'hold', motion: 'pull', amp: 1.5}), K.L([-0.05, 0, -0.37], [0, 0, -1], {part: 'w:FL:tyre', pose: 'hold', motion: 'pull', amp: 1.5})]},
      {tr: 'Körüklere bak, parmakla yokla: yırtık körük küreyi kurutur, kum girer.', en: 'Look at the boots, feel them with a finger: a torn boot dries the ball joint and lets grit in.', dur: 4, drive: {steer: 0}, tool: [K.JACK(-0.36, 1.42)], hand: [K.POINT([-0.3, -0.03, -0.05], [0, -1, 0], {fwd: [0, 0, 1]})]},
      {tr: 'Gresörlük olup olmadığı doğrulanmadı ?; kale somunu kupilyalı. 24 ay (12 ay ağır).', en: 'Whether they carry nipples is unverified ?; castle nut with a cotter pin. 24 months (12 severe).', dur: 4, tool: [K.JACK(-0.36, 1.42), {kind: 'pliers', at: [-0.3, -0.02, 0.03], axis: [0, 0, 1], motion: 'press', amp: 0.4}]},
    ],
  },
  's:gearBox': {
    cam: {az: 110, el: 10, d: 0.7},
    steps: [
      {tr: 'Kutunun sektör mili keçesinden ve hat rakorlarından sızıntı ara; parmakla yokla, bezle sil.', en: 'Look for leaks at the gear’s sector shaft seal and the line unions; feel with a finger, wipe with a rag.', dur: 4, hand: [K.POINT([-0.1, -0.05, 0], [-1, 0, 0], {fwd: [0, -1, 0]})], tool: [{kind: 'rag', at: [0.02, 0.1, 0.03], axis: [0, 1, 0], hands: 'L', motion: 'wipe'}]},
      {tr: 'Tekerler düz, motor çalışırken simidi hafifçe çevir: boşluk 40 mm’yi geçmemeli.', en: 'Wheels straight, engine running, turn the steering wheel lightly: free play under 40 mm.', dur: 5, cam: {part: 's:wheel', az: 150, el: 25, d: 0.8}, drive: {engine: true, rpm: 750, steer: 0.06}, hand: [K.R([-0.02, 0.15, -0.07], [0, 0.85, -0.5], {part: 's:wheel', pose: 'grip', motion: 'rock', amp: 0.6, fwd: [0, 0.5, 0.85]})]},
      {tr: 'Diğer yöne de; fazlaysa kutu ayarı ya da rot başları.', en: 'The other way too; more than that means the gear adjustment or the tie rod ends.', dur: 4, cam: {part: 's:wheel', az: 150, el: 25, d: 0.8}, drive: {steer: -0.06}, hand: [K.R([-0.02, 0.15, -0.07], [0, 0.85, -0.5], {part: 's:wheel', pose: 'grip', motion: 'rock', amp: 0.6, fwd: [0, 0.5, 0.85]})]},
      {tr: 'Bağlantı cıvatalarını (17 mm) kontrol et. Kutu yağı 400 cc GL-4 SAE 90 (hidrolik kutuda ATF ile ortak değil ?). 24 ay.', en: 'Check the mounting bolts (17 mm). Gear oil 400 cc GL-4 SAE 90 (not shared with the ATF on the power gear ?). 24 months.', dur: 4, drive: {steer: 0, engine: false}, tool: [K.SOCK([-0.08, 0.0, 0.04], [-1, 0, 0], 180, {amp: 0.5})]},
    ],
  },
  'w:FL:pads': {
    cam: {az: 60, el: 35, d: 0.55},
    steps: [
      ...wheelOff('FL', FRONT_LIFT),
      {tr: 'Kaliperin penceresinden balata kalınlığına bak: yeni 9,5 mm, sınır 1,0 mm; iç ve dış balata eşit aşınmalı.', en: 'Look at the pad thickness through the caliper window: new 9.5 mm, limit 1.0 mm; inner and outer should wear alike.', dur: 5, cam: {az: 60, el: 35, d: 0.4}, tool: [...FRONT_LIFT, {kind: 'ruler', at: [-0.03, 0.08, 0.0], axis: [0, 0, -1], roll: 0}], hand: [K.L([0.0, 0.06, 0.06], [0, 0, 1], {pose: 'point', fwd: [0, 1, 0]})]},
      {tr: 'Sınırdaysa: balata pimlerinin kopilyalarını pense ile çek, pimleri dışarı çek.', en: 'At the limit: pull the pad pins’ clips with pliers, slide the pins out.', dur: 4.5, cam: {az: 60, el: 35, d: 0.45}, part: 'w:FL:padPins', move: [-0.09, 0, 0], tool: [...FRONT_LIFT, {kind: 'pliers', part: 'w:FL:padPins', follow: true, at: [-0.05, 0, 0], axis: [-1, 0, 0], motion: 'pull', amp: 0.8}]},
      {tr: 'Balataları şimleriyle kaliperin üstünden çıkar (sabit kaliper, sökmeden).', en: 'Lift the pads out through the top of the fixed caliper with their shims (the caliper stays).', dur: 4.5, cam: {az: 60, el: 35, d: 0.45}, part: 'w:FL:pads', move: [0, 0.13, 0], hand: [K.R([0, 0.05, 0], [0, 1, 0], {part: 'w:FL:pads', follow: true, pose: 'pinch', fwd: [1, 0, 0]})], tool: FRONT_LIFT},
      {tr: 'Pistonları mengeneyle (C kelepçe) geri it: fren deposu taşabilir, bak.', en: 'Push the pistons back with a C-clamp: the brake reservoir may overflow, watch it.', dur: 4.5, cam: {az: 60, el: 35, d: 0.45}, tool: [...FRONT_LIFT, {kind: 'clamp', at: [-0.04, 0.0, 0.02], axis: [-1, 0, 0], roll: 90, motion: 'twist', amp: 0.6}]},
      {tr: 'Yeni balataları şimleriyle yerleştir, pimleri ve kopilyaları tak. Disk Ø302, kalınlık sınırı: FSM.', en: 'Fit the new pads with their shims, pins and clips in. Disc Ø302, thickness limit: FSM.', dur: 4.5, cam: {az: 60, el: 35, d: 0.45}, parts: ['w:FL:pads', 'w:FL:padPins'], move: [0, -0.13, 0], hand: [K.R([0, 0.05, 0], [0, 1, 0], {part: 'w:FL:pads', follow: true, pose: 'pinch', fwd: [1, 0, 0]})], tool: FRONT_LIFT},
      {tr: 'Pimler yerine.', en: 'Pins back in.', dur: 3, cam: {az: 60, el: 35, d: 0.45}, part: 'w:FL:padPins', move: [0.09, 0, 0], tool: [...FRONT_LIFT, {kind: 'pliers', part: 'w:FL:padPins', follow: true, at: [-0.05, 0, 0], axis: [-1, 0, 0], motion: 'press', amp: 0.5}]},
      ...wheelOn('FL', FRONT_LIFT, {az: 70, el: 20, d: 0.9}),
      {tr: 'Pedala birkaç kez bas: pistonlar balataları diske getirir. 24 ay (12 ay ağır; Toyota NZ: 15.000 km).', en: 'Pump the pedal a few times: the pistons bring the pads to the disc. 24 months (12 severe; Toyota NZ: 15,000 km).', dur: 4, cam: {part: 'k:brakePedal', az: 120, el: 5, d: 0.8}, drive: {brake: 0.6}, hand: [K.R([0, -0.15, 0.04], [0, 0.3, -1], {part: 'k:brakePedal', follow: true, pose: 'flat', motion: 'press', amp: 1.5, fwd: [0, 1, 0.3]})]},
    ],
  },
  'w:RL:shoes': {
    cam: {az: 60, el: 35, d: 0.55},
    steps: [
      {tr: 'El frenini bırak, ön tekerlere takoz.', en: 'Parking brake off, chock the front wheels.', dur: 3, drive: {park: 0}, tool: REAR_LIFT.slice(0, 1), hand: [K.POINT([-0.06, 0.05, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
      ...wheelOff('RL', REAR_LIFT),
      {tr: 'Kampanaya lastik çekiçle hafifçe vur, sol el yüzünde: sıkışmışsa yıldız çarkı sırt sacındaki ayar deliğinden tornavidayla geri al.', en: 'Tap the drum with a mallet, the left hand on its face: if it binds, back the star wheel off with a screwdriver through the backing plate hole.', dur: 4.5, tool: [...REAR_LIFT, {kind: 'mallet', part: 'w:RL:drum', at: [-0.02, 0.13, 0.0], axis: [-1, 0.2, 0], motion: 'tap'}], hand: [K.L([-0.04, -0.08, 0], [-1, 0, 0], {part: 'w:RL:drum', pose: 'flat', fwd: [0, 1, 0]})]},
      {tr: 'Kampanayı iki elle çek, yere koy.', en: 'Pull the drum off with both hands, set it on the ground.', dur: 4.5, part: 'w:RL:drum', axis: [0, 0, 1], turn: 0.25, move: [-0.4, -0.25, -0.35], tool: REAR_LIFT, hand: [K.R([-0.03, 0.0, 0.15], [0, 0, 1], {part: 'w:RL:drum', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([-0.03, 0.0, -0.15], [0, 0, -1], {part: 'w:RL:drum', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Balata kalınlığı cetvelle: yeni 6,0 mm, sınır 1,0 mm. Kampana iç çapı Ø295 (sınır 297 ?); çizik, oval kampana torna ya da yeni.', en: 'Lining thickness with the rule: new 6.0 mm, limit 1.0 mm. Drum bore Ø295 (limit 297 ?); a scored or oval drum is turned or renewed.', dur: 5, cam: {az: 60, el: 35, d: 0.45}, tool: [...REAR_LIFT, {kind: 'ruler', at: [-0.06, 0.1, 0.03], axis: [0, 0, 1], roll: 0}], hand: [K.L([-0.06, 0.12, -0.06], [-1, 0, 0], {pose: 'point', fwd: [0, 1, 0]})]},
      {tr: 'Fren merkezinin körüklerini parmakla kaldır: ıslaklık = sızıntı. Ayar çubuğunu ve yayları yokla.', en: 'Lift the wheel cylinder boots with a finger: wet means a leak. Check the adjuster strut and springs.', dur: 4.5, cam: {az: 60, el: 35, d: 0.45}, tool: REAR_LIFT, hand: [K.POINT([-0.06, 0.12, -0.02], [-1, 0, 0], {motion: 'pull', amp: 0.6, fwd: [0, 1, 0]})]},
      {tr: 'Tozu fren temizleyici spreyle yıka, bezle al; üfleme (balata tozu).', en: 'Wash the dust off with brake cleaner spray, catch it in a rag; no blowing (lining dust).', dur: 4.5, cam: {az: 60, el: 35, d: 0.5}, tool: [...REAR_LIFT, {kind: 'spray', at: [-0.12, 0.06, 0.03], axis: [-0.8, 0.6, 0], motion: 'press', amp: 0.4}], hand: [K.L([-0.03, -0.14, 0], [-1, 0, 0], {pose: 'cup', fwd: [0, 1, 0]})], fluid: {kind: 'solvent', from: [-0.1, 0.05, 0.02], dir: [1, -0.4, 0], len: 0.08, r: 0.003}},
      {tr: 'Kampanayı iki elle tak; el frenini birkaç kez çek: ayar kendini bulur.', en: 'Drum back on with both hands; pull the parking brake a few times to settle the adjustment.', dur: 4.5, cam: {az: 70, el: 20, d: 0.6}, part: 'w:RL:drum', axis: [0, 0, 1], turn: -0.25, move: [0.4, 0.25, 0.35], drive: {park: 1}, tool: REAR_LIFT, hand: [K.R([-0.03, 0.0, 0.15], [0, 0, 1], {part: 'w:RL:drum', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([-0.03, 0.0, -0.15], [0, 0, -1], {part: 'w:RL:drum', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      ...wheelOn('RL', REAR_LIFT, {az: 70, el: 20, d: 0.8}),
      {tr: 'El freni bırakılır. 24 ay (12 ağır).', en: 'Parking brake released. 24 months (12 severe).', dur: 2.5, drive: {park: 0}},
    ],
  },
  'f:fillPlug': {
    cam: {az: -65, el: -10, d: 0.6},
    steps: [
      {tr: 'Araç düz zeminde. Ön diferansiyelin dolum tapası kovanın ön yüzünde, ayna dişlisinin yanında; çevresini bezle temizle.', en: 'Truck level. The front diff’s filler plug is on the carrier’s front face beside the ring gear; wipe round it.', dur: 3.5, tool: [K.RAG([0, 0, 0.03], [0, 0, 1])]},
      {tr: 'Tapayı 24 mm lokmayla sök; sol el lokmayı tutar.', en: 'Take the plug out with a 24 mm socket; the left hand on the head.', dur: 4, axis: [0, 0, 1], turn: -4, travel: 0.02, tool: [K.SOCK([0, 0, 0.015], [0, 0, 1], 90)]},
      {tr: 'Parmağını sok: yağ deliğin alt kenarından en çok 5 mm aşağıda olmalı.', en: 'A finger in: the oil at most 5 mm below the hole’s lower edge.', dur: 4, hand: [K.POINT([0, 0.0, 0.03], [0, 0, 1], {fwd: [0, -1, 0], motion: 'press', amp: 0.8})], fluid: {kind: 'oil', from: [0, -0.01, 0.02], dir: [0, -1, 0.2], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Eksikse pompalı şişeyle hipoid API GL-5 SAE 90 (−18 °C altında 80W-90) ekle; delikten taşana kadar.', en: 'If low, add hypoid API GL-5 SAE 90 (80W-90 below −18 °C) with a pump bottle until it runs out of the hole.', dur: 5, tool: [{kind: 'pump', at: [0, 0, 0.02], axis: [0, 0, 1], roll: 180, motion: 'pump'}], fluid: {kind: 'oil', from: [0, -0.005, 0.03], dir: [0, -1, 0.3], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı yeni contasıyla tak, sık. Seviye 24 ayda bir.', en: 'Plug in with a new gasket, tighten. Level every 24 months.', dur: 3.5, axis: [0, 0, 1], turn: 4, travel: -0.02, tool: [K.SOCK([0, 0, 0.015], [0, 0, 1], 90)]},
      {tr: 'Değişim (ağır kullanımda 48.000 km; Toyota NZ: 30.000): altta boşaltma tapası, altına kap.', en: 'Renewal (48,000 km in severe use; Toyota NZ: 30,000): the drain plug underneath, a pan under it.', dur: 3.5, cam: {part: 'f:drainPlug', az: -120, el: -28, d: 0.7}, tool: [K.PAN(0.2, 1.42)], hand: [K.POINT([0, -0.04, 0], [0, -1, 0], {part: 'f:drainPlug', fwd: [0, 0, 1]})]},
      {tr: 'Boşaltma tapasını lokmayla sök; 2,3 L akar.', en: 'Drain plug out with the socket; 2.3 L runs.', dur: 5, part: 'f:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 'f:drainPlug', az: -120, el: -28, d: 0.7}, tool: [K.PAN(0.2, 1.42), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 'f:drainPlug'})], fluid: {kind: 'oil', part: 'f:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.15}},
      {tr: 'Boşaltma tapası yeni contayla, tork anahtarıyla 49 N·m. Sonra dolum deliğinden 2,3 L GL-5 doldur.', en: 'Drain plug with a new gasket, torque wrench 49 N·m. Then 2.3 L of GL-5 through the filler hole.', dur: 4, part: 'f:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 'f:drainPlug', az: -120, el: -28, d: 0.7}, tool: [K.PAN(0.2, 1.42), K.TORQ([0, -0.015, 0], [0, -1, 0], 90, {part: 'f:drainPlug'})]},
    ],
  },
  'r:fillPlug': {
    cam: {az: -150, el: -12, d: 0.5},
    steps: [
      {tr: 'Araç düz zeminde. Arka diferansiyelin dolum tapası kovanın arka yüzünde, ayna dişlisinin yanında; çevresini bezle temizle.', en: 'Truck level. The rear diff’s filler plug is on the carrier’s rear face beside the ring gear; wipe round it.', dur: 3.5, tool: [K.RAG([0, 0, -0.03], [0, 0, -1])]},
      {tr: 'Tapayı 24 mm lokmayla sök; sol el lokmayı tutar.', en: 'Take the plug out with a 24 mm socket; the left hand on the head.', dur: 4, axis: [0, 0, -1], turn: -4, travel: 0.02, tool: [K.SOCK([0, 0, -0.015], [0, 0, -1], 90)]},
      {tr: 'Parmağını sok: yağ deliğin alt kenarından en çok 5 mm aşağıda.', en: 'A finger in: the oil at most 5 mm below the hole’s lower edge.', dur: 4, hand: [K.POINT([0, 0, -0.03], [0, 0, -1], {fwd: [0, -1, 0], motion: 'press', amp: 0.8})], fluid: {kind: 'oil', from: [0, -0.01, -0.02], dir: [0, -1, -0.2], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Eksikse pompalı şişeyle hipoid GL-5 SAE 90 ekle; delikten taşana kadar.', en: 'If low, add hypoid GL-5 SAE 90 with a pump bottle until it runs out of the hole.', dur: 5, tool: [{kind: 'pump', at: [0, 0, -0.02], axis: [0, 0, -1], roll: 0, motion: 'pump'}], fluid: {kind: 'oil', from: [0, -0.005, -0.03], dir: [0, -1, -0.3], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı tak, sık. Seviye 24 ayda bir; tapalar 24 mm altıgen.', en: 'Plug in, tighten. Level every 24 months; 24 mm hex plugs.', dur: 3.5, axis: [0, 0, -1], turn: 4, travel: -0.02, tool: [K.SOCK([0, 0, -0.015], [0, 0, -1], 90)]},
      {tr: 'Değişim 48.000 km’de: boşaltma tapası kovanın altında, kap altında.', en: 'Renewal at 48,000 km: the drain plug under the housing, a pan under it.', dur: 3.5, cam: {part: 'r:drainPlug', az: -60, el: -28, d: 0.7}, tool: [K.PAN(0, -1.42)], hand: [K.POINT([0, -0.04, 0], [0, -1, 0], {part: 'r:drainPlug', fwd: [0, 0, 1]})]},
      {tr: 'Boşaltma tapasını lokmayla sök; 2,2 L akar.', en: 'Drain plug out with the socket; 2.2 L runs.', dur: 5, part: 'r:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 'r:drainPlug', az: -60, el: -28, d: 0.7}, tool: [K.PAN(0, -1.42), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 'r:drainPlug'})], fluid: {kind: 'oil', part: 'r:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.15}},
      {tr: 'Tapa yeni contayla, tork anahtarıyla 49 N·m; dolum deliğinden 2,2 L GL-5.', en: 'Plug with a new gasket, torque wrench 49 N·m; 2.2 L of GL-5 through the filler hole.', dur: 4, part: 'r:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 'r:drainPlug', az: -60, el: -28, d: 0.7}, tool: [K.PAN(0, -1.42), K.TORQ([0, -0.015, 0], [0, -1, 0], 90, {part: 'r:drainPlug'})]},
    ],
  },
  // ------------------------------------------------------------ 48 000 km
  'y:fuelFilter': {
    cam: {az: 70, el: 20, d: 0.6},
    steps: [
      {tr: 'Motor kapalı. Sol elde kap; kabın tahliye tapasını iki parmakla aç, suyu ve mazotu boşalt.', en: 'Engine off. A container in the left hand; open the bowl’s drain plug with two fingers, let the water and fuel out.', dur: 4.5, part: 'y:filterDrain#0,1', axis: [0, -1, 0], turn: -2.5, travel: 0.005, tool: [{kind: 'can', part: 'y:filterDrain', at: [0.02, -0.12, 0], axis: [0, 1, 0]}], hand: [K.TWIST([0, -0.045, 0], [0, -1, 0], {part: 'y:filterDrain', pose: 'pinch', fwd: [0, 0, 1]})], fluid: {kind: 'fuel', part: 'y:filterDrain', from: [0.02, -0.02, 0], dir: [0, -1, 0], len: 0.09}},
      {tr: 'Kartuşu başlıktan elle çevirerek sök (sıkıysa filtre anahtarı); su müşirli kap kartuşla birlikte gelir.', en: 'Spin the cartridge off the head by hand (a filter wrench if it is tight); the bowl with the water switch comes with it.', dur: 5, parts: ['y:fuelFilter#3', 'y:filterDrain'], axis: [0, -1, 0], turn: -4, travel: 0.09, hand: [K.R([-0.05, -0.08, 0], [-1, 0, 0], {part: 'y:fuelFilter#3', follow: true, pose: 'hold', motion: 'twist', fwd: [0, 0, 1]}), K.L([0.0, -0.2, 0], [0, -1, 0], {part: 'y:filterDrain', follow: true, pose: 'cup', fwd: [1, 0, 0]})]},
      {tr: 'Kabı ve müşiri eski kartuştan çevirip sök, O-ringiyle yeni kartuşa (23303-64010) tak.', en: 'Twist the bowl and the switch off the old cartridge, fit them to the new one (23303-64010) with its O-ring.', dur: 4, hand: [K.R([-0.05, -0.12, 0], [-1, 0, 0], {part: 'y:fuelFilter#3', follow: true, pose: 'hold', fwd: [0, 0, 1]}), K.L([0.0, -0.02, 0], [0, -1, 0], {part: 'y:filterDrain', follow: true, pose: 'hold', motion: 'twist', fwd: [1, 0, 0]})]},
      {tr: 'Yeni kartuşun contasına parmakla mazot sür, elle vidala: conta değince 2/3 tur daha.', en: 'Wet the new cartridge’s seal with diesel on a finger, screw it on by hand: 2/3 of a turn after the seal touches.', dur: 5, parts: ['y:fuelFilter#3', 'y:filterDrain'], axis: [0, -1, 0], turn: 4, travel: -0.09, hand: [K.R([-0.05, -0.08, 0], [-1, 0, 0], {part: 'y:fuelFilter#3', follow: true, pose: 'hold', motion: 'twist', fwd: [0, 0, 1]}), K.L([0.0, -0.2, 0], [0, -1, 0], {part: 'y:filterDrain', follow: true, pose: 'cup', fwd: [1, 0, 0]})]},
      {tr: 'Başlıktaki el pompasına sertleşene kadar bas: filtre dolar, hava çıkar.', en: 'Work the hand primer on the head until it goes firm: the filter fills, the air leaves.', dur: 5, hand: [K.R([0, 0.19, 0], [0, 1, 0], {pose: 'flat', motion: 'press', amp: 1.2})]},
      {tr: 'Motoru çalıştır, kaçak ara. 48.000 km / 36 ay (Toyota NZ: 30.000 km ya da su lambası yanınca).', en: 'Start, look for leaks. 48,000 km / 36 months (Toyota NZ: 30,000 km or when the water lamp lights).', dur: 4.5, drive: {engine: true, rpm: 800}, hand: [K.POINT([-0.07, -0.03, 0.0], [-1, 0, 0], {fwd: [0, 0, 1]})]},
    ],
  },
  'g:fillPlug': {
    cam: {az: -95, el: -30, d: 0.6},
    steps: [
      {tr: 'Araç düz zeminde. Dolum tapası kutunun sağ yanında; çevresini bezle temizle.', en: 'Truck level. The filler plug is on the right side of the case; wipe round it.', dur: 3.5, tool: [K.RAG([0.03, 0, 0], [1, 0, 0])]},
      {tr: 'Dolum tapasını 24 mm lokmayla sök.', en: 'Take the filler plug out with the 24 mm socket.', dur: 4, axis: [1, 0, 0], turn: -4, travel: 0.02, tool: [K.SOCK([0.015, 0, 0], [1, 0, 0], 90)]},
      {tr: 'Seviye deliğin alt kenarında olmalı (parmakla yokla).', en: 'The level must be at the hole’s lower edge (feel with a finger).', dur: 4, hand: [K.POINT([0.03, 0, 0], [1, 0, 0], {fwd: [0, -1, 0], motion: 'press', amp: 0.8})], fluid: {kind: 'oil', from: [0.02, -0.01, 0], dir: [0.2, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Eksikse pompalı şişeyle API GL-4 ya da GL-5 SAE 75W-90 ekle, delikten taşana kadar.', en: 'If low, add API GL-4 or GL-5 SAE 75W-90 with the pump bottle until it runs out of the hole.', dur: 5, tool: [{kind: 'pump', at: [0.02, 0, 0], axis: [1, 0, 0], roll: 90, motion: 'pump'}], fluid: {kind: 'oil', from: [0.03, -0.005, 0], dir: [0.3, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı tak, sık. Seviye 48.000 km / 24 ayda.', en: 'Plug in, tighten. Level every 48,000 km / 24 months.', dur: 3.5, axis: [1, 0, 0], turn: 4, travel: -0.02, tool: [K.SOCK([0.015, 0, 0], [1, 0, 0], 90)]},
      {tr: 'Değişim (ağır kullanımda; Toyota NZ: 90.000 km): kutunun altındaki boşaltma tapası, kap altında.', en: 'Renewal (severe use; Toyota NZ: 90,000 km): the drain plug under the case, a pan under it.', dur: 3.5, cam: {part: 'g:drainPlug', az: -90, el: -28, d: 0.8}, tool: [K.PAN(0, 0.45)], hand: [K.POINT([0, -0.04, 0], [0, -1, 0], {part: 'g:drainPlug', fwd: [0, 0, 1]})]},
      {tr: 'Boşaltma tapasını lokmayla sök; 4×4 G52’de 3,9 L (bir kaynak 2,2 L: çelişki ?).', en: 'Drain plug out with the socket; 3.9 L on the 4×4 G52 (one source 2.2 L: conflict ?).', dur: 5, part: 'g:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 'g:drainPlug', az: -90, el: -28, d: 0.8}, tool: [K.PAN(0, 0.45), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 'g:drainPlug'})], fluid: {kind: 'oil', part: 'g:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.4}},
      {tr: 'Tapa yeni contayla; dolum deliğinden 75W-90, alt kenara kadar.', en: 'Plug with a new gasket; 75W-90 through the filler hole to the lower edge.', dur: 4, part: 'g:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 'g:drainPlug', az: -90, el: -28, d: 0.8}, tool: [K.PAN(0, 0.45), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 'g:drainPlug'})]},
    ],
  },
  't:fillPlug': {
    cam: {az: -90, el: -55, d: 0.5},
    steps: [
      {tr: 'Transferin dolum tapası sağ yanda, şanzımanınkiyle aynı aralıkta (Toyota NZ: 45.000 km); bezle sil.', en: 'The transfer’s filler plug is on the right side, at the gearbox’s interval (Toyota NZ: 45,000 km); wipe round it.', dur: 3.5, tool: [K.RAG([0.03, 0, 0], [1, 0, 0])]},
      {tr: 'Tapayı 24 mm lokmayla sök.', en: 'Plug out with the 24 mm socket.', dur: 4, axis: [1, 0, 0], turn: -4, travel: 0.02, tool: [K.SOCK([0.015, 0, 0], [1, 0, 0], 90)]},
      {tr: 'Seviye deliğin alt kenarında (parmakla).', en: 'The level at the hole’s lower edge (a finger).', dur: 4, hand: [K.POINT([0.03, 0, 0], [1, 0, 0], {fwd: [0, -1, 0], motion: 'press', amp: 0.8})], fluid: {kind: 'oil', from: [0.02, -0.01, 0], dir: [0.2, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'RF1A: 1,6 L API GL-4/GL-5 SAE 75W-90; pompalı şişeyle, taşana kadar.', en: 'RF1A: 1.6 L API GL-4/GL-5 SAE 75W-90; the pump bottle until it runs out.', dur: 5, tool: [{kind: 'pump', at: [0.02, 0, 0], axis: [1, 0, 0], roll: 90, motion: 'pump'}], fluid: {kind: 'oil', from: [0.03, -0.005, 0], dir: [0.3, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı tak, sık.', en: 'Plug in, tighten.', dur: 3.5, axis: [1, 0, 0], turn: 4, travel: -0.02, tool: [K.SOCK([0.015, 0, 0], [1, 0, 0], 90)]},
      {tr: 'Değişim: alttaki boşaltma tapasından 1,6 L boşalt (kap altında).', en: 'Renewal: 1.6 L out at the drain plug underneath (a pan under it).', dur: 6, part: 't:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 't:drainPlug', az: -90, el: -28, d: 0.8}, tool: [K.PAN(0, -0.1), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 't:drainPlug'})], fluid: {kind: 'oil', part: 't:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.42}},
      {tr: 'Boşaltma tapası yeni contayla yerine; dolum deliğinden doldur.', en: 'Drain plug back with a new gasket; refill through the filler hole.', dur: 3, part: 't:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 't:drainPlug', az: -90, el: -28, d: 0.8}, tool: [K.PAN(0, -0.1), K.SOCK([0, -0.015, 0], [0, -1, 0], 90, {part: 't:drainPlug'})]},
    ],
  },
  'w:FL:bearingOut': {
    cam: {az: 70, el: 10, d: 0.7},
    steps: [
      ...wheelOff('FL', FRONT_LIFT),
      {tr: 'Kaliperin iki cıvatasını (17 mm) sök.', en: 'The caliper’s two bolts (17 mm) out.', dur: 4, tool: [...FRONT_LIFT, K.SOCK([-0.02, 0.0, -0.04], [-1, 0, 0], 180, {part: 'w:FL:calBolts'})]},
      {tr: 'Kaliperi balata ve pimleriyle iki elle kaldır, hortumunu bükmeden tel ile askıya al.', en: 'Lift the caliper with its pads and pins, both hands, hang it on wire without bending its hose.', dur: 4.5, parts: ['w:FL:caliper', 'w:FL:pads', 'w:FL:padPins', 'w:FL:calBolts', 'w:FL:calSeals'], move: [0, 0.16, 0.08], tool: FRONT_LIFT, hand: [K.R([-0.05, 0.0, 0.08], [-1, 0, 0], {part: 'w:FL:caliper', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0.05, 0.0, 0.08], [1, 0, 0], {part: 'w:FL:caliper', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Poyra kilidinin kapağının (kadran) 6 cıvatasını (10 mm) sök, kapağı çek.', en: 'The hub lock cover’s (dial) 6 bolts (10 mm) out, cover off.', dur: 4.5, parts: ['w:FL:dial', 'w:FL:coverBolts'], move: [-0.1, 0, 0], tool: [...FRONT_LIFT, K.SOCK([-0.03, 0.04, 0], [-1, 0, 0], 180, {part: 'w:FL:dial', amp: 0.6})]},
      {tr: 'Aks ucu segmanını segman pensesiyle çıkar.', en: 'The axle-end snap ring off with snap-ring pliers.', dur: 4, part: 'w:FL:snapRing', move: [-0.06, 0, 0], tool: [...FRONT_LIFT, {kind: 'pliers', part: 'w:FL:snapRing', follow: true, at: [-0.03, 0, 0], axis: [-1, 0, 0], motion: 'press', amp: 0.5}]},
      {tr: 'Kilit gövdesini 6 somunundan (12 mm) sök, contasıyla çek.', en: 'The lock body off its 6 nuts (12 mm), pulled with its gasket.', dur: 4.5, parts: ['w:FL:lockBody', 'w:FL:lockNuts', 'w:FL:lockRing', 'w:FL:lockSpring', 'w:FL:lockGasket'], move: [-0.18, 0, 0], tool: [...FRONT_LIFT, K.SOCK([-0.03, 0.05, 0], [-1, 0, 0], 180, {part: 'w:FL:lockNuts', amp: 0.6})], hand: [K.L([-0.06, -0.05, 0], [-1, 0, 0], {part: 'w:FL:lockBody', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Kilit somununu, yıldız pulu ve ayar somununu sök (54 mm lokma).', en: 'Lock nut, star washer and adjusting nut off (54 mm socket).', dur: 4.5, part: 'w:FL:hubNut', axis: [-1, 0, 0], turn: -3, travel: 0.06, tool: [...FRONT_LIFT, K.SOCK([-0.03, 0, 0], [-1, 0, 0], 180, {part: 'w:FL:hubNut'})]},
      {tr: 'Poyrayı diskiyle iki elle çek: dış rulman elde kalır, iç rulman keçesiyle poyrada.', en: 'Pull the hub with its disc, both hands: the outer bearing stays in the hand, the inner one in the hub behind its seal.', dur: 4.5, parts: ['w:FL:hub', 'w:FL:disc', 'w:FL:discBolts', 'w:FL:bearingOut', 'w:FL:bearingIn', 'w:FL:seal'], move: [-0.28, 0, 0], tool: FRONT_LIFT, hand: [K.R([-0.03, 0.0, 0.15], [0, 0, 1], {part: 'w:FL:disc', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([-0.03, 0.0, -0.15], [0, 0, -1], {part: 'w:FL:disc', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Dış rulmanı sol avuca al; eski gresi çıkar, solventle yıka, kurut; bilezik ve makaralara bak.', en: 'The outer bearing in the left palm; old grease out, washed in solvent and dried; look at races and rollers.', dur: 5, cam: {part: 'w:FL:bearingOut', az: 55, el: 18, d: 0.5, at: [-0.4, 0.05, 0.1]}, part: 'w:FL:bearingOut', move: [-0.12, 0.05, 0.1], tool: [...FRONT_LIFT, {kind: 'brush', part: 'w:FL:bearingOut', follow: true, at: [0, 0.03, 0], axis: [0.3, 1, 0], motion: 'wipe'}], hand: [K.L([0, -0.02, 0], [0, -1, 0], {part: 'w:FL:bearingOut', follow: true, pose: 'cup', fwd: [1, 0, 0]})]},
      {tr: 'Lityum gres NLGI 2 ile avuçta doldur: gres kutusundan alıp makaraların arasına bastır, her yandan taşana kadar.', en: 'Pack it in the palm with lithium NLGI 2: take grease from the tub and press it between the rollers till it comes out all round.', dur: 6, cam: {part: 'w:FL:bearingOut', az: 55, el: 18, d: 0.5, at: [-0.4, 0.05, 0.1]}, tool: [...FRONT_LIFT, {kind: 'tub', abs: [-1.25, 0, 1.55]}], hand: [K.L([0, -0.02, 0], [0, -1, 0], {part: 'w:FL:bearingOut', follow: true, pose: 'cup', fwd: [1, 0, 0]}), K.R([0.0, 0.035, 0], [0, 1, 0], {part: 'w:FL:bearingOut', follow: true, pose: 'flat', motion: 'press', amp: 1.2, fwd: [1, 0, 0]})], fluid: {kind: 'grease', part: 'w:FL:bearingOut', from: [0.02, 0.02, 0], dir: [1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.3}},
      {tr: 'Poyrayı iki elle tak (yeni keçe); dış rulmanı yerleştir.', en: 'Hub on with both hands (new seal); outer bearing in.', dur: 4.5, cam: {az: 70, el: 10, d: 0.7}, parts: ['w:FL:hub', 'w:FL:disc', 'w:FL:discBolts', 'w:FL:bearingIn', 'w:FL:seal'], move: [0.28, 0, 0], tool: FRONT_LIFT, hand: [K.R([-0.03, 0.0, 0.15], [0, 0, 1], {part: 'w:FL:disc', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([-0.03, 0.0, -0.15], [0, 0, -1], {part: 'w:FL:disc', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Dış rulman yerine.', en: 'Outer bearing back in.', dur: 3.5, part: 'w:FL:bearingOut', move: [0.4, -0.05, -0.1], tool: FRONT_LIFT, hand: [K.R([-0.03, 0.0, 0], [-1, 0, 0], {part: 'w:FL:bearingOut', follow: true, pose: 'pinch', fwd: [0, 0, 1]})]},
      {tr: 'Ayar somunu: ön yükü FSM değerine ayarla (poyrayı çevirerek), yıldız pul, kilit somunu 47 N·m.', en: 'Adjusting nut: set the preload to the FSM figure (turning the hub), star washer, lock nut 47 N·m.', dur: 5, part: 'w:FL:hubNut', axis: [-1, 0, 0], turn: 3, travel: -0.06, tool: [...FRONT_LIFT, K.TORQ([-0.03, 0, 0], [-1, 0, 0], 180, {part: 'w:FL:hubNut'})]},
      {tr: 'Kilit gövdesi (somunlar 31 N·m), segman: kilit de bu sırada temizlenip greslenir.', en: 'Lock body (nuts 31 N·m), snap ring: the lock is cleaned and greased at the same time.', dur: 4.5, parts: ['w:FL:lockBody', 'w:FL:lockNuts', 'w:FL:lockRing', 'w:FL:lockSpring', 'w:FL:lockGasket'], move: [0.18, 0, 0], tool: [...FRONT_LIFT, K.TORQ([-0.03, 0.05, 0], [-1, 0, 0], 180, {part: 'w:FL:lockNuts'})], hand: [K.L([-0.06, -0.05, 0], [-1, 0, 0], {part: 'w:FL:lockBody', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Segman pensesiyle segman.', en: 'Snap ring with the pliers.', dur: 3.5, part: 'w:FL:snapRing', move: [0.06, 0, 0], tool: [...FRONT_LIFT, {kind: 'pliers', part: 'w:FL:snapRing', follow: true, at: [-0.03, 0, 0], axis: [-1, 0, 0], motion: 'press', amp: 0.5}]},
      {tr: 'Kapak ve kadran, cıvatalar 10 N·m.', en: 'Cover and dial, bolts 10 N·m.', dur: 3.5, parts: ['w:FL:dial', 'w:FL:coverBolts'], move: [0.1, 0, 0], tool: [...FRONT_LIFT, K.TORQ([-0.03, 0.04, 0], [-1, 0, 0], 180, {part: 'w:FL:dial'})]},
      {tr: 'Kaliper yerine, iki elle.', en: 'Caliper back, both hands.', dur: 4, cam: {az: 70, el: 10, d: 0.9}, parts: ['w:FL:caliper', 'w:FL:pads', 'w:FL:padPins', 'w:FL:calBolts', 'w:FL:calSeals'], move: [0, -0.16, -0.08], tool: FRONT_LIFT, hand: [K.R([-0.05, 0.0, 0.08], [-1, 0, 0], {part: 'w:FL:caliper', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0.05, 0.0, 0.08], [1, 0, 0], {part: 'w:FL:caliper', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Kaliper cıvataları FSM torkuyla.', en: 'Caliper bolts to the FSM torque.', dur: 3.5, cam: {az: 70, el: 10, d: 0.9}, tool: [...FRONT_LIFT, K.TORQ([-0.02, 0.0, -0.04], [-1, 0, 0], 180, {part: 'w:FL:calBolts'})]},
      ...wheelOn('FL', FRONT_LIFT, {az: 70, el: 10, d: 0.9}),
      {tr: '48.000 km / 36 ay; serbest poyra aynı anda bakılır.', en: '48,000 km / 36 months; the free-wheel hub is done at the same time.', dur: 3, cam: {az: 70, el: 10, d: 0.9}},
    ],
  },
  'y:coolant': {
    cam: {az: 40, el: 25, d: 1.0},
    steps: [
      {tr: 'Motor SOĞUK. Radyatör kapağını bezle tutup çeyrek tur çevir, çıkar (sıcakken basınç fışkırtır).', en: 'Engine COLD. Hold the radiator cap with a rag, turn it a quarter turn and lift it (hot, the pressure sprays).', dur: 4, part: 'y:radCap', axis: [0, 1, 0], turn: -0.25, travel: 0.04, hand: [K.TWIST([0, 0.03, 0], [0, 1, 0], {part: 'y:radCap', follow: true, pose: 'hold', amp: 0.4})]},
      {tr: 'Radyatörün altındaki boşaltma musluğunu parmakla aç, kap altında.', en: 'Open the drain cock at the bottom of the radiator with the fingers, a pan under it.', dur: 5, cam: {part: 'y:radiator', az: 35, el: -12, d: 0.7, at: [-0.18, -0.26, 0.1]}, tool: [K.PAN(-0.22, 1.95)], hand: [K.TWIST([-0.22, -0.3, 0.06], [0, -1, 0.3], {part: 'y:radiator', pose: 'pinch', amp: 0.6, fwd: [0, 0, 1]})], fluid: {kind: 'coolant', part: 'y:radiator', from: [-0.22, -0.33, 0.03], dir: [0, -1, 0], len: 0.3}, scaleY: 0.08},
      {tr: 'Bloğun yan tapasını da anahtarla aç: blokta kalan su boşalsın.', en: 'The block’s drain plug too, with the spanner: the water left in the block runs out.', dur: 5, cam: {part: 'e:block', az: -70, el: -10, d: 0.8, at: [0.1, -0.1, 0]}, tool: [K.PAN(0.3, 1.2), K.SPAN([0.17, -0.1, -0.1], [1, 0, 0], 90, {part: 'e:block'})], fluid: {kind: 'coolant', part: 'e:block', from: [0.17, -0.12, -0.1], dir: [0, -1, 0], len: 0.4}},
      {tr: 'Her ikisini kapat. Huniyi boğaza koy; %50 etilen glikol (Toyota LLC) + demineralize su doldur: 9,5 L (LN105 alıntısı, doğrulanmadı ?).', en: 'Close both. A funnel in the neck; pour 50 % ethylene glycol (Toyota LLC) and demineralised water: 9.5 L (an LN105 quote, unverified ?).', dur: 7, cam: {part: 'y:radCap', az: 20, el: 45, d: 0.6}, tool: [{kind: 'funnel', part: 'y:radCap', at: [0, -0.02, 0], axis: [0, 1, 0]}, {kind: 'jug', part: 'y:radCap', at: [0.05, 0.12, 0.0], axis: [0.5, 1, 0.2], motion: 'pour'}], hand: [K.L([-0.06, 0.04, 0], [-1, 0, 0], {part: 'y:radCap', pose: 'hold', fwd: [0, 0, 1]})], fluid: {kind: 'coolant', part: 'y:radCap', from: [0.02, 0.1, 0], dir: [0, -1, 0], len: 0.1}, scaleY: 1},
      {tr: 'Kapak açık, motoru çalıştır: termostat açılınca hava kabarcıkları çıkar; seviyeyi tamamla.', en: 'Cap off, start the engine: as the thermostat opens the air bubbles out; top the level up.', dur: 6, cam: {part: 'y:radCap', az: 20, el: 45, d: 0.6}, drive: {engine: true, rpm: 1200}, hand: [K.POINT([-0.03, 0.0, 0.03], [0, 1, 0], {part: 'y:radCap', fwd: [1, 0, 0]})]},
      {tr: 'Kapağı tak; yedek depoyu FULL çizgisine getir. İlk 96.000 km / 72 ay, sonra 48.000 km / 36 ay (1993 FSM: 72.000/36 sonra 48.000/24).', en: 'Cap on; the reserve tank to FULL. First at 96,000 km / 72 months, then every 48,000 km / 36 months (1993 FSM: 72,000/36 then 48,000/24).', dur: 5, cam: {az: 40, el: 25, d: 1.0}, drive: {engine: false}, part: 'y:radCap', axis: [0, 1, 0], turn: 0.25, travel: -0.04, hand: [K.TWIST([0, 0.03, 0], [0, 1, 0], {part: 'y:radCap', follow: true, pose: 'hold', amp: 0.4})], tool: [K.JUG([0.03, 0.15, 0], [0.35, 1, 0.25], 'y:reserveTank')], level: {part: 'y:reserveTank', kind: 'coolant', from: 0.3, to: 0.8}},
    ],
  },
  // ------------------------------------------------------------ 100 000 km
  'e:timingBelt': {
    cam: {az: 15, el: 10, d: 0.9},
    steps: [
      {tr: 'Akü eksi kutbunu ayır. Fan davlumbazı, fan ve V kayışları sökülür (öne alındı); radyatör ve hortumlar yerinde kalır (görüş için saydam).', en: 'Battery negative off. Fan shroud, fan and V-belts come off (set forward); the radiator and hoses stay on (shown as ghosts for the view).', dur: 5, ghost: ['y:radiator', 'y:coolant', 'y:upperHose', 'y:lowerHose'], parts: ['y:fanShroud', 'e:fan', 'e:fluidCoupling', 'e:vBelt'], move: [0, -0.35, 0.55], tool: [K.SOCK([0, 0, 0.05], [0, 0, 1], 90, {part: 'e:fluidCoupling', amp: 0.6})]},
      {tr: 'Krank kasnağı cıvatasını (19 mm, 235 N·m: volanı kilitle) uzun kollu lokmayla sök, kasnağı iki elle çek.', en: 'Crank pulley bolt (19 mm, 235 N·m: lock the flywheel) out with a long bar, pulley pulled off with both hands.', dur: 5, part: 'e:crankPulley', axis: [0, 0, 1], turn: -3, travel: 0.03, move: [0, 0, 0.1], tool: [K.SOCK([0, 0, 0.04], [0, 0, 1], 90, {part: 'e:crankPulley'})]},
      {tr: 'Triger kapağı No.2 (üst) ve No.1 (alt) cıvatalarını (10 mm) sök, kapakları öne al.', en: 'Timing belt covers No.2 (upper) and No.1 (lower): bolts (10 mm) out, covers set forward.', dur: 4.5, parts: ['e:timingCover2', 'e:timingCover1', 'e:crankPulley'], move: [0, -0.3, 0.45], tool: [K.SOCK([0.08, 0.12, 0.03], [0, 0, 1], 90, {part: 'e:timingCover2', amp: 0.6})]},
      {tr: 'İşaretler: krank oluğu – ibre (1. silindir ÜÖN), kam kasnağı – No.2 kapak işareti, pompa kasnağı – kayış kutusu işareti; parmakla göster.', en: 'The marks: crank groove to pointer (No.1 at TDC), cam pulley to the No.2 cover mark, pump pulley to the belt case mark; pointed out.', dur: 5, cam: {az: 15, el: 10, d: 0.75}, tool: [K.SOCK([0, 0, 0.05], [0, 0, 1], 90, {part: 'e:crankTimingPulley', motion: 'spin', amp: 0.3, hands: 'R'})], hand: [K.POINT([0.0, 0.06, 0.03], [0, 0, 1], {part: 'e:camPulley', side: 'L', fwd: [0, 1, 0]})]},
      {tr: 'Gergi rulosu No.1’in cıvatasını gevşet, ruloyu yaya karşı sol elle it: kayış gevşer.', en: 'Loosen the No.1 idler (tensioner) bolt, push the idler against its spring with the left hand: the belt goes slack.', dur: 4.5, part: 'e:idler1', move: [-0.012, 0, 0], cam: {part: 'e:idler1', az: 30, el: 5, d: 0.6}, tool: [K.SOCK([0, 0, 0.035], [0, 0, 1], 90, {part: 'e:idler1', hands: 'R'})], hand: [K.L([0.03, 0.0, 0.03], [1, 0, 0.3], {part: 'e:idler1', follow: true, pose: 'flat', motion: 'press', amp: 0.6, fwd: [0, 1, 0]})]},
      {tr: 'Eski kayışı iki elle çıkar: kam milini VE enjeksiyon pompasını birlikte çevirir, kasnakları oynatma.', en: 'Old belt off with both hands: it drives the camshaft AND the injection pump together, do not let the pulleys move.', dur: 4.5, cam: {az: 15, el: 10, d: 0.9}, move: [0, -0.25, 0.4], hand: [K.R([-0.12, 0.05, 0.02], [-1, 0, 0], {part: 'e:timingBelt', follow: true, pose: 'hold', fwd: [0, 0, 1]}), K.L([0.1, -0.05, 0.02], [1, 0, 0], {part: 'e:timingBelt', follow: true, pose: 'hold', fwd: [0, 0, 1]})]},
      {tr: 'Yeni kayış (takım: Gates TCK835A) işaretler hizalıyken: önce krank, sonra pompa, sonra kam; gevşek taraf gergi tarafında.', en: 'New belt (kit: Gates TCK835A) with the marks aligned: crank first, then pump, then cam; the slack on the tensioner side.', dur: 5, move: [0, 0.25, -0.4], hand: [K.R([-0.12, 0.05, 0.02], [-1, 0, 0], {part: 'e:timingBelt', follow: true, pose: 'hold', fwd: [0, 0, 1]}), K.L([0.1, -0.05, 0.02], [1, 0, 0], {part: 'e:timingBelt', follow: true, pose: 'hold', fwd: [0, 0, 1]})]},
      {tr: 'Ruloyu bırak: yay (53–59 N @ 52,1 mm) gerer; rulo cıvatası tork anahtarıyla 44 N·m.', en: 'Release the idler: the spring (53–59 N at 52.1 mm) tensions it; idler bolt with the torque wrench, 44 N·m.', dur: 4.5, part: 'e:idler1', move: [0.012, 0, 0], cam: {part: 'e:idler1', az: 30, el: 5, d: 0.6}, tool: [K.TORQ([0, 0, 0.035], [0, 0, 1], 90, {part: 'e:idler1'})]},
      {tr: 'Krankı 2 tur çevir, işaretleri yeniden kontrol et.', en: 'Turn the crank two turns, check the marks again.', dur: 5, cam: {az: 15, el: 10, d: 0.75}, tool: [K.SOCK([0, 0, 0.05], [0, 0, 1], 90, {part: 'e:crankTimingPulley', motion: 'spin', amp: 0.5})]},
      {tr: 'Kapaklar ve cıvataları yerine.', en: 'Covers and their bolts back.', dur: 4.5, parts: ['e:timingCover2', 'e:timingCover1', 'e:crankPulley'], move: [0, 0.3, -0.45], hand: [K.R([0.0, 0.1, 0.03], [0, 0, 1], {part: 'e:timingCover2', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0.0, -0.1, 0.03], [0, 0, 1], {part: 'e:timingCover1', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
      {tr: 'Krank kasnağı ve cıvatası: 235 N·m (volan kilitli); kam kasnağı 98, pompa kasnağı 64.', en: 'Crank pulley and its bolt: 235 N·m (flywheel locked); cam pulley 98, pump pulley 64.', dur: 4.5, part: 'e:crankPulley', axis: [0, 0, 1], turn: 3, travel: -0.03, move: [0, 0, -0.1], tool: [K.TORQ([0, 0, 0.04], [0, 0, 1], 90, {part: 'e:crankPulley'})]},
      {tr: 'Fan, kayışlar ve davlumbaz yerine; akü eksi; göstergedeki kayış ikaz sayacını sıfırla. 100.000 km (bir kaynak 150.000 ?).', en: 'Fan, belts and shroud back; battery negative; reset the belt warning counter on the dash. 100,000 km (one source 150,000 ?).', dur: 5, parts: ['y:fanShroud', 'e:fan', 'e:fluidCoupling', 'e:vBelt'], move: [0, 0.35, -0.55], solid: ['y:radiator', 'y:coolant', 'y:upperHose', 'y:lowerHose'], hand: [K.R([0.0, 0.15, 0.03], [0, 0, 1], {part: 'e:fan', follow: true, pose: 'hold', fwd: [0, 1, 0]}), K.L([0.0, -0.15, 0.03], [0, 0, 1], {part: 'e:fan', follow: true, pose: 'hold', fwd: [0, 1, 0]})]},
    ],
  },
  'e:injPump': {
    cam: {az: 90, el: 45, d: 0.6},
    steps: [
      {tr: 'Kayış değişiminde: dağıtıcı başın arkasındaki tapayı sök, komparatörü elle yerine vidala (piston stroku ölçülecek).', en: 'At the belt change: the plug at the back of the distributor head out, the dial gauge screwed in by hand (the plunger lift is measured).', dur: 4.5, tool: [{kind: 'dialGauge', at: [0, 0.0, -0.14], axis: [0, 0.3, -1], roll: 0}], hand: [K.TWIST([0, 0.03, -0.22], [0, 0.3, -1], {pose: 'hold', amp: 0.6, fwd: [0, 1, 0.3]})]},
      {tr: 'Krankı kasnak cıvatasından ÜÖN’den 25–30° geriye çevir, komparatörü sıfırla; sonra ÜÖN’e getir.', en: 'Turn the crank at the pulley bolt 25–30° before TDC, zero the gauge; then bring it to TDC.', dur: 5, cam: {part: 'e:crankPulley', az: 25, el: 15, d: 0.7}, tool: [K.SOCK([0, 0, 0.04], [0, 0, 1], 90, {part: 'e:crankPulley', motion: 'rock', amp: 1.5})]},
      {tr: 'Okunan strok: ACSD’li 3L için 0,54–0,66 mm (ACSD’siz 0,84–0,96).', en: 'The lift read: 0.54–0.66 mm for the 3L with ACSD (0.84–0.96 without).', dur: 4.5, tool: [{kind: 'dialGauge', at: [0, 0.0, -0.14], axis: [0, 0.3, -1], roll: 0}], hand: [K.POINT([0.04, 0.06, -0.24], [0, 0.3, -1], {fwd: [0, 1, 0.3]})]},
      {tr: 'Aralık dışındaysa pompa flanşının somunlarını (12 mm) ve destek cıvatasını anahtarla gevşet.', en: 'Out of range: loosen the pump flange nuts (12 mm) and the stay bolt with the spanner.', dur: 4, tool: [K.SPAN([-0.04, 0.03, 0.1], [0, 0, 1], 180)]},
      {tr: 'Pompayı iki elle ekseninde eğ: gövdeyi motora doğru çevirmek avansı artırır, uzağa çevirmek azaltır.', en: 'Tilt the pump on its axis with both hands: toward the engine advances, away retards.', dur: 5, axis: [0, 0, 1], turn: 0.02, hand: [K.R([-0.07, 0.02, 0], [-1, 0, 0], {pose: 'hold', motion: 'rock', amp: 0.4, fwd: [0, 0, -1]}), K.L([0.0, 0.08, -0.05], [0, 1, 0], {pose: 'hold', motion: 'rock', amp: 0.4, fwd: [-1, 0, 0]})]},
      {tr: 'Değer aralığa girince somunları sık, ölçümü tekrarla.', en: 'With the figure in range, tighten the nuts, measure again.', dur: 4, axis: [0, 0, 1], turn: -0.02, tool: [K.SPAN([-0.04, 0.03, 0.1], [0, 0, 1], 180), {kind: 'dialGauge', at: [0, 0.0, -0.14], axis: [0, 0.3, -1], roll: 0}]},
      {tr: 'Komparatörü sök, tapayı tak. Rölanti 650–750 d/dk (düz vites); yakıt sırası 1-3-4-2. Borular 25 N·m.', en: 'Gauge out, plug back in. Idle 650–750 rpm (M/T); firing order 1-3-4-2. Pipes 25 N·m.', dur: 5, drive: {engine: true, rpm: 700}, hand: [K.TWIST([0, 0.03, -0.14], [0, 0.3, -1], {pose: 'pinch', amp: 0.8, fwd: [0, 1, 0.3]})]},
    ],
  },
  // ------------------------------------------------------------ adjustments, on failure
  'h:lever': {
    cam: {az: 220, el: 22, d: 0.7},
    steps: [
      {tr: 'Kolu tamamen bırak: T tutamağı çevirip itin.', en: 'Release the handle fully: twist the T-grip and push it in.', dur: 3, drive: {park: 0}, hand: [K.R([0, 0, -0.03], [0, 0, -1], {part: 'h:lever', follow: true, pose: 'grip', fwd: [0, -1, 0], arm: [-0.7, -0.15, -0.7]})]},
      {tr: '200 N ile çekerek dişleri say: 4×4 için 11–17 diş (LC70 kılavuzu 7–9 der ?).', en: 'Pull with 200 N and count the clicks: 11–17 for the 4×4 (the LC70 manual says 7–9 ?).', dur: 6, drive: {park: 1}, count: {to: 14, tr: 'diş', en: 'clicks'}, hand: [K.R([0, 0, -0.03], [0, 0, -1], {part: 'h:lever', follow: true, pose: 'grip', fwd: [0, -1, 0], arm: [-0.7, -0.15, -0.7]})]},
      {tr: 'Sayı dışındaysa: aracın altındaki dengeleyicide kilit somununu (12 mm) gevşet, ayar somununu çevir; iki anahtar.', en: 'Out of count: under the truck at the equalizer, loosen the lock nut (12 mm) and turn the adjusting nut; two spanners.', dur: 5, cam: {part: 'h:equalizer', az: 60, el: -30, d: 0.7}, drive: {park: 0}, tool: [K.SPAN([0, -0.02, 0.0], [0, -1, 0], 90, {part: 'h:adjustNuts'}), K.SPAN([0, -0.02, 0.02], [0, -1, 0], -90, {part: 'h:adjustNuts', hands: 'none'})], hand: [K.L([-0.14, -0.02, 0.02], [0, -1, 0], {part: 'h:adjustNuts', pose: 'grip', motion: 'rock', amp: 0.8, fwd: [1, 0, 0]})]},
      {tr: 'Kilit somununu sık; kol bırakılınca arka tekerler serbest dönmeli.', en: 'Lock nut tight; with the handle released the rear wheels must turn freely.', dur: 4, cam: {part: 'h:equalizer', az: 60, el: -30, d: 0.7}, tool: [K.SPAN([0, -0.02, 0.0], [0, -1, 0], 90, {part: 'h:adjustNuts'})]},
      {tr: 'Yeniden say.', en: 'Count again.', dur: 5, cam: {az: 130, el: 15, d: 0.8}, drive: {park: 1}, count: {to: 13, tr: 'diş', en: 'clicks'}, hand: [K.R([0, 0, -0.03], [0, 0, -1], {part: 'h:lever', follow: true, pose: 'grip', fwd: [0, -1, 0], arm: [-0.7, -0.15, -0.7]})]},
      {tr: 'Bırak.', en: 'Release.', dur: 2.5, drive: {park: 0}, hand: [K.R([0, 0, -0.03], [0, 0, -1], {part: 'h:lever', follow: true, pose: 'grip', fwd: [0, -1, 0], arm: [-0.7, -0.15, -0.7]})]},
    ],
  },
  'c:pedal': {
    cam: {az: 150, el: 10, d: 0.7},
    steps: [
      {tr: 'Pedal yüksekliği: cetvelle asfalt kaplamadan pedalın üstüne 151,5 mm (döşemeden 157,5).', en: 'Pedal height: with the rule, 151.5 mm from the asphalt sheet to the pedal top (157.5 from the floor).', dur: 5, tool: [{kind: 'ruler', at: [0.03, -0.3, 0.05], axis: [0, 1, 0], roll: 90}], hand: [K.L([0, -0.15, 0.04], [0, 0.3, -1], {part: 'c:pedal', pose: 'point', fwd: [0, 1, 0.3]})]},
      {tr: 'Yanlışsa pedal durdurma cıvatasını ayarla: kilit somununu (14 mm) anahtarla gevşet, cıvatayı çevir, sık.', en: 'If wrong, set the pedal stopper bolt: lock nut (14 mm) loosened with the spanner, bolt turned, tightened.', dur: 4.5, tool: [K.SPAN([0, 0.14, -0.02], [0, 0, -1], 0, {amp: 0.6})]},
      {tr: 'Boşluk: pedala elle direnç hissedene kadar bas: 5–15 mm (LC70 2L-T: 5–10).', en: 'Free play: press the pedal by hand until resistance: 5–15 mm (LC70 2L-T: 5–10).', dur: 5, drive: {clutch: 0.12}, hand: [K.R([0, -0.16, 0.04], [0, 0.3, -1], {part: 'c:pedal', follow: true, pose: 'flat', motion: 'press', amp: 0.8, fwd: [0, 1, 0.3]})]},
      {tr: 'İtme çubuğu boşluğu 1,0–5,0 mm: ana silindirdeki çubuğun kilit somunundan (12 mm) ayarlanır.', en: 'Push-rod play 1.0–5.0 mm: set at the push-rod lock nut (12 mm) on the master cylinder.', dur: 4.5, drive: {clutch: 0}, cam: {part: 'c:masterCylinder', az: 110, el: 20, d: 0.55}, tool: [K.SPAN([0, 0, -0.07], [0, 0, -1], 90, {part: 'c:masterCylinder', amp: 0.6})], hand: [K.L([0, 0.0, -0.1], [0, 0, -1], {part: 'c:mcPushrod', pose: 'pinch', motion: 'twist', amp: 0.6, fwd: [0, 1, 0]})]},
      {tr: 'Pedalı sonuna kadar bas: çatal çalışma silindirinden tam strok almalı, debriyaj ayrılmalı.', en: 'Press the pedal to the floor: the fork must get the full stroke from the release cylinder, the clutch must free.', dur: 4, cam: {az: 120, el: 5, d: 0.8}, drive: {clutch: 1}, hand: [K.R([0, -0.16, 0.04], [0, 0.3, -1], {part: 'c:pedal', follow: true, pose: 'flat', fwd: [0, 1, 0.3]})]},
      {tr: 'Bırak.', en: 'Release.', dur: 2.5, drive: {clutch: 0}, hand: [K.R([0, -0.16, 0.04], [0, 0.3, -1], {part: 'c:pedal', follow: true, pose: 'flat', fwd: [0, 1, 0.3]})]},
    ],
  },
  'k:brakePedal': {
    cam: {az: 120, el: 5, d: 0.8},
    steps: [
      {tr: 'Pedal yüksekliği cetvelle: 145–150 mm (asfalt kaplamadan).', en: 'Pedal height with the rule: 145–150 mm (from the asphalt sheet).', dur: 5, tool: [{kind: 'ruler', at: [0.03, -0.3, 0.05], axis: [0, 1, 0], roll: 90}], hand: [K.L([0, -0.15, 0.04], [0, 0.3, -1], {part: 'k:brakePedal', pose: 'point', fwd: [0, 1, 0.3]})]},
      {tr: 'Yanlışsa stop lambası şalterini anahtarla gevşet, pedal itme çubuğunu çevirerek ayarla; şalteri tekrar ayarla.', en: 'If wrong, loosen the stop lamp switch with the spanner, set the height at the pedal push rod; reset the switch.', dur: 4.5, tool: [K.SPAN([0, 0.0, -0.02], [0, 0, -1], 0, {part: 'k:stopSwitch', amp: 0.6})], hand: [K.L([0, -0.02, -0.03], [0, 0, -1], {part: 'k:boosterRod', pose: 'pinch', motion: 'twist', amp: 0.6, fwd: [0, 1, 0]})]},
      {tr: 'Boşluk: motor kapalı, pedala elle direnç hissedene kadar bas: 3–6 mm.', en: 'Free play: engine off, press by hand until resistance: 3–6 mm.', dur: 5, drive: {brake: 0.1}, hand: [K.R([0, -0.16, 0.04], [0, 0.3, -1], {part: 'k:brakePedal', follow: true, pose: 'flat', motion: 'press', amp: 0.8, fwd: [0, 1, 0.3]})]},
      {tr: 'Rezerv mesafe: motor çalışırken 490 N ile bas; pedal ile asfalt arasında 65 mm’den fazla kalmalı.', en: 'Reserve: engine running, press with 490 N; more than 65 mm must remain between pedal and asphalt sheet.', dur: 5, drive: {engine: true, rpm: 750, brake: 0.85}, hand: [K.R([0, -0.16, 0.04], [0, 0.3, -1], {part: 'k:brakePedal', follow: true, pose: 'flat', fwd: [0, 1, 0.3]})], tool: [{kind: 'ruler', at: [0.03, -0.3, 0.05], axis: [0, 1, 0], roll: 90, hands: 'none'}]},
      {tr: 'Azsa: hava alma, pabuç ayarı ya da takviye (vakum pompası, hortum).', en: 'Too little: bleeding, shoe adjustment or the booster (vacuum pump, hose).', dur: 4, drive: {brake: 0, engine: false}, hand: [K.POINT([0, 0.1, 0.0], [0, 1, 0], {part: 'k:booster', fwd: [-1, 0, 0]})]},
    ],
  },
  'w:FL:nuts': {
    cam: {az: 70, el: 10, d: 0.6},
    steps: [
      {tr: 'Teker yerde, somunlar elle oturmuş. Tork anahtarı 103 N·m (1993 FSM; sonraki Hilux’lar 110/152 ?).', en: 'Wheel on the ground, nuts snug by hand. Torque wrench at 103 N·m (1993 FSM; later Hiluxes 110/152 ?).', dur: 4, tool: [K.TORQ([-0.03, 0.075, 0], [-1, 0, 0], 180)]},
      {tr: 'Yıldız sırasıyla: karşılıklı somunlar, hep aynı torkla.', en: 'In a star pattern: opposite nuts, always the same torque.', dur: 4, tool: [K.TORQ([-0.03, -0.037, 0.065], [-1, 0, 0], 60)]},
      {tr: 'Üçüncü…', en: 'Third…', dur: 3.5, tool: [K.TORQ([-0.03, -0.037, -0.065], [-1, 0, 0], 300)]},
      {tr: 'Dördüncü, beşinci, altıncı: anahtar "tık" deyince dur.', en: 'Fourth, fifth, sixth: stop at the wrench’s click.', dur: 4, tool: [K.TORQ([-0.03, 0.037, -0.065], [-1, 0, 0], 240)]},
      {tr: 'Teker sökülmüşse 1.000 km sonra yeniden sık. Lastik 205 R16 C, 16×5,5 jant; basınçlar bulunamadı ?.', en: 'After a wheel has been off, re-torque at 1,000 km. Tyre 205 R16 C on 16×5.5 rims; pressures not found ?.', dur: 4.5, hand: [K.POINT([-0.05, 0.0, 0.0], [-1, 0, 0], {fwd: [0, 1, 0]})]},
    ],
  },
  'e:glowPlugs': {
    cam: {az: 100, el: 45, d: 0.45},
    steps: [
      {tr: 'Bujiler emme manifoldunun altında; manifold ve vakum hortumu yerinde kalır (görüş için saydam). Akü eksi kutbunu (10 mm) ayır.', en: 'The plugs sit under the intake manifold; the manifold and the vacuum hose stay on (shown as ghosts). Battery negative (10 mm) off.', dur: 4.5, ghost: ['e:intakeManifold', 'k:vacuumHose'], cam: {part: 'e:battery', az: 60, el: 40, d: 0.7}, tool: [K.SPAN([-0.08, 0.1, 0.06], [0, 1, 0], 0, {part: 'e:battery', amp: 0.6})]},
      {tr: 'Bara somunlarını (8 mm) sök, barayı kaldır.', en: 'Bus bar nuts (8 mm) off, bar lifted.', dur: 4.5, parts: ['e:glowPlugs#2,5,8,11', 'e:glowPlugs#12'], axis: [-0.82, 0.57, 0], turn: -3, travel: 0.006, move: [-0.05, 0.04, 0], tool: [K.SOCK([-0.045, 0.03, 0.12], [-0.82, 0.57, 0], 90, {amp: 0.6, hands: 'R'})], hand: [K.L([-0.02, 0.03, -0.1], [-0.82, 0.57, 0], {part: 'e:glowPlugs#12', follow: true, pose: 'pinch', fwd: [0, 0, 1]})]},
      {tr: 'Her bujiyi ohmmetreyle ölç: uç ile gövde arası. Sonsuz direnç = kopuk, arızalı.', en: 'Test each plug with an ohmmeter: terminal to body. Infinite resistance means open, failed.', dur: 6, tool: [{kind: 'meter', at: [-0.035, 0.025, 0.12], axis: [-0.82, 0.57, 0], roll: 0, motion: 'press', amp: 0.5}]},
      {tr: 'Arızalı bujiyi derin lokmayla (12 mm) sök (M10×1,25).', en: 'The failed plug out with a deep socket (12 mm) (M10×1.25).', dur: 5, part: 'e:glowPlugs#0,1', axis: [-0.82, 0.57, 0], turn: -6, travel: 0.05, tool: [K.SOCK([-0.045, 0.03, 0.12], [-0.82, 0.57, 0], 90)]},
      {tr: 'Biri arızalanınca dördü birden: Denso DG-648, 11 V, 19850-54120 (19850-54090 da geçer). Tork anahtarıyla 10–12 N·m.', en: 'All four when one fails: Denso DG-648, 11 V, 19850-54120 (19850-54090 also fits). Torque wrench 10–12 N·m.', dur: 5, part: 'e:glowPlugs#0,1', axis: [-0.82, 0.57, 0], turn: 6, travel: -0.05, tool: [K.TORQ([-0.045, 0.03, 0.12], [-0.82, 0.57, 0], 90)]},
      {tr: 'Bara ve somunları (8 mm); akü eksi.', en: 'Bus bar and nuts (8 mm); battery negative.', dur: 4, parts: ['e:glowPlugs#2,5,8,11', 'e:glowPlugs#12'], axis: [-0.82, 0.57, 0], turn: 3, travel: -0.006, move: [0.05, -0.04, 0], tool: [K.SOCK([-0.045, 0.03, 0.12], [-0.82, 0.57, 0], 90, {amp: 0.6, hands: 'R'})], hand: [K.L([-0.02, 0.03, -0.1], [-0.82, 0.57, 0], {part: 'e:glowPlugs#12', follow: true, pose: 'pinch', fwd: [0, 0, 1]})]},
      {tr: 'Manifold ve hortum tam görünür. Kontak AÇIK: kızdırma lambası yanar, zaman rölesi bujileri 11 V ile ısıtır; sönünce marş.', en: 'Manifold and hose back to solid. Key ON: the glow lamp lights, the timer heats the plugs at 11 V; when it goes out, start.', dur: 5, solid: ['e:intakeManifold', 'k:vacuumHose'], drive: {ign: 'ON'}},
    ],
  },
};
export const PROC_KEYS = Object.keys(PROCS);
