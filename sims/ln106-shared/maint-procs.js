// The maintenance jobs, step by step, one per BAKIM row (maintenance.js), played by procedure.js. Positions, axes and
// moves are in the vehicle frame in metres (x right, −x the driver's side on this LHD truck, y up, z forward),
// relative to the row's part unless a step names another part or an absolute point (abs). A step's fields:
//   tr / en: the caption; dur: seconds; part / parts: what moves (default: the row's part; 'key#i,j' picks meshes);
//   axis: the thread's outward direction; turn: turns (< 0 loosens, counter-clockwise seen from outside); travel:
//   metres along the axis; move: a translation; scaleY: a fluid body's height (1 full, 0 empty); hide: the part gone;
//   tool: {kind, at, axis, roll, motion}; fluid: {kind, from, dir, len}; level: {part, kind, from, to};
//   drive: the driver's inputs (ign, engine, gear, rpm, hubs; park, brake, clutch (pressed), steer animate);
//   cam: {az (world degrees: 0 from the front, +90 from the left), el, d, at, part}; count: a running figure.
// The figures are the schedule's (maintenance.js): the same sources, the same '?' marks; what a step shows beyond
// them (a tool's size, the order of the steps) follows the 1993 Pickup/4Runner FSM's procedures for the same parts.
const K = {
  PAN: (x, z) => ({kind: 'pan', abs: [x, 0.0, z], axis: [0, 1, 0]}),
  SOCK_DOWN: (ox = 0, oz = 0, roll = 0) => ({kind: 'socket', at: [ox, -0.012, oz], axis: [0, -1, 0], roll, motion: 'ratchet'}),
  HAND_TOP: (oy = 0.05) => ({kind: 'hand', at: [0, oy, 0], axis: [0, 1, 0], motion: 'twist'}),
  HAND_PRESS: (at, axis = [0, 1, 0]) => ({kind: 'hand', at, axis, motion: 'press'}),
  JUG: (at, axis = [0.35, 1, 0.25]) => ({kind: 'jug', at, axis, motion: 'pour'}),
};
const POUR = (kind, at, len = 0.04) => ({kind, from: at, dir: [0, -1, 0], len});

export const PROCS = {
  // ------------------------------------------------------------ every service
  'y:filterDrain': {
    cam: {az: 130, el: -10, d: 0.45},
    steps: [
      {tr: 'Motor kapalı. Filtre kabının altına küçük bir kap koy: boşalan su ve mazot oraya akacak.', en: 'Engine off. A small container under the filter bowl: the water and the fuel will run into it.', dur: 3, tool: {kind: 'jug', at: [0.02, -0.11, 0], axis: [0, -1, 0]}},
      {tr: 'Kabın altındaki tahliye tapasını 2–2,5 tur gevşet (elle).', en: 'Loosen the drain plug under the bowl 2–2.5 turns (by hand).', dur: 3.5, part: 'y:filterDrain#0,1', axis: [0, -1, 0], turn: -2.5, travel: 0.005, tool: {kind: 'hand', at: [0.02, -0.04, 0], axis: [0, -1, 0], motion: 'twist'}},
      {tr: 'Filtre başındaki el pompasına temiz mazot gelene kadar bas; önce su, sonra mazot akar.', en: 'Work the hand primer on the filter head until clean fuel runs; water first, then fuel.', dur: 5, tool: {kind: 'hand', at: [0, 0.19, 0], axis: [0, 1, 0], motion: 'press'}, fluid: {kind: 'water', from: [0.02, -0.02, 0], dir: [0, -1, 0], len: 0.09}},
      {tr: 'Tapayı elle sık (aşırı sıkma: plastik diş).', en: 'Hand-tighten the plug (do not over-tighten: plastic thread).', dur: 3, part: 'y:filterDrain#0,1', axis: [0, -1, 0], turn: 2.5, travel: -0.005, tool: {kind: 'hand', at: [0.02, -0.04, 0], axis: [0, -1, 0], motion: 'twist'}},
      {tr: 'Göstergedeki su ikaz lambası sönmeli; her serviste ve lamba yanınca tekrarla.', en: 'The water warning lamp on the dash must go out; repeat at every service and whenever it lights.', dur: 3},
    ],
  },
  'y:reserveTank': {
    cam: {az: 110, el: 25, d: 0.6},
    steps: [
      {tr: 'Motor soğukken yedek depoya bak: seviye FULL ile LOW çizgileri arasında olmalı.', en: 'Engine cold, look at the reserve tank: the level must sit between the FULL and LOW lines.', dur: 3.5, level: {kind: 'coolant', from: 0.3, to: 0.3}},
      {tr: 'Eksikse yedek deponun kapağını aç (radyatör kapağını sıcakken asla).', en: 'If it is low, open the reserve tank cap (never the radiator cap hot).', dur: 3, tool: K.HAND_TOP(0.1)},
      {tr: '%50 etilen glikol (Toyota LLC) + %50 demineralize su karışımını FULL çizgisine kadar ekle.', en: 'Add 50 % ethylene glycol (Toyota LLC) and 50 % demineralised water up to the FULL line.', dur: 5, tool: K.JUG([0.03, 0.15, 0]), fluid: POUR('coolant', [0.02, 0.12, 0], 0.06), level: {kind: 'coolant', to: 0.8}},
      {tr: 'Kapağı kapat. Sık sık eksiliyorsa kaçak ara: hortumlar, radyatör, su pompası.', en: 'Close the cap. If it keeps dropping, look for a leak: hoses, radiator, water pump.', dur: 3.5, tool: K.HAND_TOP(0.1)},
    ],
  },
  's:psReservoir': {
    cam: {az: 70, el: 15, d: 0.55},
    steps: [
      {tr: 'Motor çalışırken HOT, dururken COLD işaretleri okunur; direksiyonu düz tut.', en: 'Read the HOT marks with the engine running, the COLD marks with it off; wheels straight.', dur: 4, drive: {engine: true, rpm: 750}, level: {kind: 'atf', from: 0.45, to: 0.45}},
      {tr: 'Kapağı çevirip çıkar, çubuğu sil; seviye HOT aralığında olmalı.', en: 'Turn the cap off, wipe its stick; the level must be in the HOT range.', dur: 3.5, tool: K.HAND_TOP(0.08)},
      {tr: 'Eksikse ATF Dexron II ekle (sistem 0,9 L, pompa 0,3 L). Yağ köpüklüyse sistemde hava var.', en: 'If low, add ATF Dexron II (0.9 L in the system, 0.3 L in the pump). Foamy fluid means air in the system.', dur: 5, tool: K.JUG([0.02, 0.12, 0]), fluid: POUR('atf', [0.01, 0.1, 0], 0.05), level: {kind: 'atf', to: 0.7}},
      {tr: 'Kapağı tak; motoru durdur.', en: 'Cap back on; engine off.', dur: 3, tool: K.HAND_TOP(0.08), drive: {engine: false}},
    ],
  },
  'k:brakeReservoir': {
    cam: {az: 120, el: 45, d: 0.45},
    steps: [
      {tr: 'Depo yarı saydam: seviye MAX ile MIN arasında olmalı. Seviye müşiri kapakta.', en: 'The reservoir is translucent: the level must sit between MAX and MIN. The level switch is in the cap.', dur: 3.5, level: {kind: 'brake', from: 0.5, to: 0.5}},
      {tr: 'Kapağın çevresini temizle, kapağı aç. Fren hidroliği boyayı bozar: dökme.', en: 'Clean round the cap, open it. Brake fluid strips paint: do not spill.', dur: 3, tool: K.HAND_TOP(0.07)},
      {tr: 'Yeni, ağzı açılmamış kutudan SAE J1703 / DOT 3 ekle; MAX çizgisine kadar.', en: 'Top up from a fresh, sealed can of SAE J1703 / DOT 3 to the MAX line.', dur: 5, tool: K.JUG([0.02, 0.11, 0]), fluid: POUR('brake', [0.01, 0.09, 0], 0.05), level: {kind: 'brake', to: 0.82}},
      {tr: 'Kapağı tak. Hidrolik su çeker: 2 yılda ya da 30.000 km’de tamamen değiştir (?).', en: 'Cap on. The fluid absorbs water: renew it all every 2 years or 30,000 km (?).', dur: 3.5, tool: K.HAND_TOP(0.07)},
    ],
  },
  'c:reservoir': {
    cam: {az: 80, el: 40, d: 0.35},
    steps: [
      {tr: 'Debriyaj deposu ana silindirin üstünde: seviye MAX ile MIN arasında.', en: 'The clutch reservoir sits on its master cylinder: the level between MAX and MIN.', dur: 3.5, level: {kind: 'brake', from: 0.5, to: 0.5}},
      {tr: 'Kapağı aç; frenle aynı sıvı, SAE J1703 / DOT 3.', en: 'Open the cap; the same fluid as the brakes, SAE J1703 / DOT 3.', dur: 3, tool: K.HAND_TOP(0.06)},
      {tr: 'MAX çizgisine kadar ekle. Sık sık eksiliyorsa çalışma silindirinin körüğüne bak.', en: 'Top up to the MAX line. If it keeps dropping, look at the release cylinder boot.', dur: 5, tool: K.JUG([0.02, 0.1, 0]), fluid: POUR('brake', [0.01, 0.08, 0], 0.05), level: {kind: 'brake', to: 0.82}},
      {tr: 'Kapağı tak; fren hidroliğiyle birlikte 2 yılda yenile (?).', en: 'Cap on; renew with the brake fluid every 2 years (?).', dur: 3, tool: K.HAND_TOP(0.06)},
    ],
  },
  'w:FL:lockBody': {
    cam: {az: 60, el: 10, d: 0.5},
    steps: [
      {tr: 'Her ay en az 16 km poyralar KİLİTLİ sürülür: ön aks milleri ve ön şaft dönsün, yağlansın diye.', en: 'Drive at least 16 km a month with the hubs LOCKed, so the front axle shafts and the front propshaft turn and get oiled.', dur: 3.5},
      {tr: 'Kadranı FREE’den LOCK yazısına çevir (her iki ön tekerde).', en: 'Turn the dial from FREE to LOCK (both front wheels).', dur: 3.5, part: 'w:FL:dial', axis: [-1, 0, 0], turn: 0.25, tool: {kind: 'hand', at: [-0.06, 0, 0], axis: [-1, 0, 0], motion: 'twist', amp: 0.5}},
      {tr: 'Kavrama bileziği aks frezesine geçer: teker artık aks milini çevirir.', en: 'The clutch ring slides onto the axle splines: the wheel now turns the axle shaft.', dur: 3, drive: {hubs: 'LOCK'}},
      {tr: 'Normal yolda, 2H’de sür: aks milleri, Birfield mafsalları ve ön şaft dönüyor.', en: 'Drive on normal roads in 2H: the axle shafts, the Birfield joints and the front propshaft turn.', dur: 7, drive: {engine: true, gear: 2, rpm: 1700}},
      {tr: 'Dönüşte kadranı FREE’ye al; aks tekerle birlikte dönmez.', en: 'Back home, turn the dial to FREE; the axle no longer turns with the wheel.', dur: 3.5, part: 'w:FL:dial', axis: [-1, 0, 0], turn: -0.25, drive: {engine: false, gear: 'N', hubs: 'FREE'}, tool: {kind: 'hand', at: [-0.06, 0, 0], axis: [-1, 0, 0], motion: 'twist', amp: 0.5}},
      {tr: 'Rulman bakımında poyra kilidi sökülür, temizlenir, lityum gres (NLGI 2 ?) sürülür; gövde cıvataları 31 N·m, kapak 10 N·m.', en: 'At the bearing repack the hub lock is stripped, cleaned and greased with lithium grease (NLGI 2 ?); body bolts 31 N·m, cover 10 N·m.', dur: 4},
    ],
  },
  // ------------------------------------------------------------ 6 000 km
  'e:engineOil': {
    cam: {az: 120, el: -35, d: 0.9, at: [0, -0.04, 0]},
    steps: [
      {tr: 'Motoru ısıt (yağ sıcak akar), sonra durdur. Aracı düz zemine al.', en: 'Warm the engine (hot oil drains), then stop it. The truck on level ground.', dur: 4, drive: {engine: true, rpm: 900}},
      {tr: 'Karter tapasının altına yağ kabı koy.', en: 'An oil pan under the sump plug.', dur: 3, drive: {engine: false}, tool: K.PAN(-0.07, 1.12)},
      {tr: 'Karter tapasını lokma anahtarla gevşet, son turları elle çevirip çek.', en: 'Loosen the sump plug with a socket, the last turns by hand, and pull it.', dur: 4, part: 'e:oilDrain', axis: [0, -1, 0], turn: -3, travel: 0.02, tool: {kind: 'socket', part: 'e:oilDrain', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Yağ kaba boşalıyor; 5–10 dakika bekle, tamamen aksın.', en: 'The oil drains into the pan; wait 5–10 minutes for it all.', dur: 6, scaleY: 0.03, fluid: {kind: 'oil', part: 'e:oilDrain', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.44}},
      {tr: 'Yeni alüminyum pulla tapayı tak, sık.', en: 'Plug back in with a new aluminium gasket, tighten.', dur: 3.5, part: 'e:oilDrain', axis: [0, -1, 0], turn: 3, travel: -0.02, tool: {kind: 'socket', part: 'e:oilDrain', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Kapak üstündeki dolum kapağını aç; filtreyle birlikte 5,8 L API CD 20W-40 (bugün 15W-40 CF) doldur.', en: 'Open the filler cap on the cam cover; pour 5.8 L API CD 20W-40 (15W-40 CF today) with the filter.', dur: 6, cam: {part: 'e:oilFiller', az: 70, el: 38, d: 0.8}, tool: {kind: 'jug', part: 'e:oilFiller', at: [0.04, 0.09, 0], axis: [0.5, 1, 0.1], motion: 'pour'}, fluid: {kind: 'oil', part: 'e:oilFiller', from: [0.02, 0.07, 0], dir: [0, -1, 0], len: 0.07}, scaleY: 1},
      {tr: 'Yağ çubuğunu çek, sil, tekrar sok ve oku: seviye FULL çizgisinde olmalı.', en: 'Pull the dipstick, wipe it, put it back and read: the level must be at the FULL line.', dur: 4, cam: {part: 'e:dipstick', az: 100, el: 25, d: 0.7}, tool: {kind: 'hand', part: 'e:dipstick', at: [-0.02, 0.1, 0], axis: [0, 1, 0], motion: 'press', amp: 3}},
      {tr: 'Motoru çalıştır, tapa ve filtreden kaçağa bak; durdur, seviyeyi yeniden oku. 6.000 km / 6 ay (ağır kullanımda 3.000 km).', en: 'Start, look for leaks at the plug and the filter; stop, read the level again. 6,000 km / 6 months (3,000 km in severe use).', dur: 5, cam: {az: 120, el: -35, d: 0.9}, drive: {engine: true, rpm: 800}},
    ],
  },
  'e:oilDrain': {
    cam: {az: 120, el: -35, d: 0.8},
    steps: [
      {tr: 'Yağ değişiminde: sıcak motor durdurulmuş, kap tapanın altında.', en: 'At the oil change: the hot engine stopped, the pan under the plug.', dur: 3, tool: K.PAN(-0.07, 1.12)},
      {tr: 'Tapayı lokma anahtarla gevşet, elle çıkar.', en: 'Loosen the plug with a socket, take it out by hand.', dur: 4, axis: [0, -1, 0], turn: -3, travel: 0.02, tool: {kind: 'socket', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Yağ boşalırken tapayı sil; dişlerine ve alüminyum puluna bak.', en: 'While the oil drains, wipe the plug; look at its thread and the aluminium gasket.', dur: 5, fluid: {kind: 'oil', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.44}, part: 'e:engineOil', scaleY: 0.03},
      {tr: 'Pulu HER seferinde yenile: eskisi ezilmiştir, sızdırır.', en: 'Renew the gasket EVERY time: the old one is crushed and will weep.', dur: 3.5, tool: {kind: 'hand', at: [0, -0.06, 0], axis: [0, -1, 0], motion: 'twist', amp: 0.4}},
      {tr: 'Tapayı tak, sık; aşırı sıkma karter dişini bozar.', en: 'Plug in, tighten; over-tightening strips the sump thread.', dur: 3.5, axis: [0, -1, 0], turn: 3, travel: -0.02, tool: {kind: 'socket', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}},
    ],
  },
  // ------------------------------------------------------------ 12 000 km
  'e:oilFilter': {
    cam: {az: 70, el: 10, d: 0.65},
    steps: [
      {tr: 'Filtre bloğun sol yüzünde, enjeksiyon pompasının altında. Altına kap koy: boşalırken yağ akar.', en: 'The filter is on the block’s left face under the injection pump. A pan under it: oil runs as it comes off.', dur: 3.5, tool: K.PAN(-0.3, 1.34)},
      {tr: 'Kartuşu filtre anahtarıyla gevşet.', en: 'Loosen the cartridge with a filter wrench.', dur: 3.5, axis: [-1, 0, 0], turn: -0.75, travel: 0.003, tool: {kind: 'cup', at: [-0.03, 0, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet'}},
      {tr: 'Elle çevirip çıkar; içindeki yağ dökülür.', en: 'Spin it off by hand; the oil inside spills.', dur: 4.5, axis: [-1, 0, 0], turn: -4, travel: 0.07, tool: {kind: 'hand', at: [-0.09, 0, 0], axis: [-1, 0, 0], motion: 'twist'}, fluid: {kind: 'oil', from: [-0.05, -0.04, 0], dir: [0, -1, 0], len: 0.3}},
      {tr: 'Braket yüzünü sil; yeni kartuşun (90915-30002) contasına parmakla temiz motor yağı sür.', en: 'Wipe the bracket face; smear clean engine oil on the new cartridge’s (90915-30002) seal with a finger.', dur: 4, tool: {kind: 'hand', at: [-0.1, 0, 0], axis: [-1, 0, 0], motion: 'press', amp: 0.6}},
      {tr: 'Yeni kartuşu elle vidala: conta yüzeye değene kadar.', en: 'Screw the new cartridge on by hand until the seal touches the face.', dur: 4.5, axis: [-1, 0, 0], turn: 4, travel: -0.07, tool: {kind: 'hand', at: [-0.09, 0, 0], axis: [-1, 0, 0], motion: 'twist'}},
      {tr: 'Sonra 3/4 tur daha sık: elle, anahtarsız.', en: 'Then 3/4 of a turn more: by hand, no wrench.', dur: 3, axis: [-1, 0, 0], turn: 0.75, travel: -0.003, tool: {kind: 'hand', at: [-0.09, 0, 0], axis: [-1, 0, 0], motion: 'twist', amp: 0.6}},
      {tr: 'Yağı tamamla, motoru çalıştır, conta çevresinde kaçağa bak. 12.000 km / 12 ay (ağır kullanımda her yağ değişiminde).', en: 'Top the oil up, start, look for leaks round the seal. 12,000 km / 12 months (every oil change in severe use).', dur: 5, drive: {engine: true, rpm: 800}},
    ],
  },
  // ------------------------------------------------------------ 24 000 km
  'x:airElement': {
    cam: {az: 90, el: 60, d: 0.9},
    steps: [
      {tr: 'Hava filtresi kutusu sol iç çamurlukta. Kapağın mandallarını aç, kapağı kaldır.', en: 'The air cleaner box is on the left inner fender. Release the lid clips, lift the lid.', dur: 3.5, tool: {kind: 'hand', at: [0, 0.1, 0.06], axis: [0, 1, 0], motion: 'press', amp: 0.6}},
      {tr: 'Kağıt elemanı çıkar.', en: 'Lift the paper element out.', dur: 3.5, move: [0, 0.2, 0], tool: {kind: 'hand', at: [0, 0.19, 0], axis: [0, 1, 0], motion: 'press', amp: 0.3}},
      {tr: 'Basınçlı havayı İÇTEN DIŞA üfle; yıkama, yağlama yok. Kutunun içini sil.', en: 'Blow compressed air from the INSIDE out; no washing, no oiling. Wipe the box out.', dur: 5, tool: {kind: 'airgun', at: [0.04, 0.2, 0], axis: [1, 0.15, 0], motion: 'press', amp: 0.5}, fluid: {kind: 'air', from: [-0.02, 0.2, 0], dir: [-1, -0.1, 0], len: 0.1}},
      {tr: 'Işığa tut: yırtık, ezik ya da kirden koyulaşmış eleman değiştirilir.', en: 'Hold it to the light: a torn, crushed or darkened element is renewed.', dur: 3.5, tool: {kind: 'hand', at: [0, 0.19, 0], axis: [0, 1, 0], motion: 'twist', amp: 0.3}},
      {tr: 'Elemanı yerine koy, kapağı mandalla. 24.000 km’de kontrol, 48.000 km / 36 ayda değişim (tozlu yolda daha sık).', en: 'Element back in, clip the lid. Inspect at 24,000 km, renew at 48,000 km / 36 months (sooner on dusty roads).', dur: 3.5, move: [0, -0.2, 0], tool: {kind: 'hand', at: [0, 0.19, 0], axis: [0, 1, 0], motion: 'press', amp: 0.3}},
    ],
  },
  'e:camCover': {
    cam: {az: 60, el: 40, d: 1.0},
    steps: [
      {tr: 'Motor SOĞUK. Havalandırma hortumunu ve kapağın somunlarını sök, kapağı contasıyla kaldır.', en: 'Engine COLD. Take off the vent hose and the cover nuts, lift the cover with its gasket.', dur: 4.5, move: [0, 0.22, 0], tool: {kind: 'hand', at: [0, 0.26, 0], axis: [0, 1, 0], motion: 'press', amp: 0.3}},
      {tr: 'Krank kasnağı cıvatasından motoru çevir: 1. silindir ÜÖN’de, kasnak oluğu ibrede.', en: 'Turn the engine at the crank pulley bolt: No.1 at TDC, the pulley groove at the pointer.', dur: 4.5, cam: {part: 'e:crankPulley', az: 25, el: 15, d: 0.7}, tool: {kind: 'socket', part: 'e:crankPulley', at: [0, 0, 0.04], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Sentille kam ile itici arasını ölç: emme 0,20–0,30 mm, egzoz 0,40–0,50 mm (soğuk).', en: 'Measure between cam lobe and lifter with a feeler gauge: intake 0.20–0.30 mm, exhaust 0.40–0.50 mm (cold).', dur: 6, cam: {part: 'e:lifters', az: 70, el: 35, d: 0.55}, tool: {kind: 'feeler', part: 'e:lifters', at: [0.045, 0.028, 0.0], axis: [1, 0.1, 0], roll: 90, motion: 'slide'}},
      {tr: 'ÜÖN’de ölçülebilen supaplar bitince krankı 1 tur çevir, kalanları ölç.', en: 'When the valves measurable at this TDC are done, turn the crank one turn and measure the rest.', dur: 4, cam: {part: 'e:crankPulley', az: 25, el: 15, d: 0.7}, tool: {kind: 'socket', part: 'e:crankPulley', at: [0, 0, 0.04], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Ayar şimle: kam yukarı bakarken iticiyi bastır, şimi çıkar, hesaplanan kalınlıkta yenisini koy.', en: 'Adjustment is by shim: with the lobe up, press the lifter down, lift the shim out, fit the calculated thickness.', dur: 5, cam: {part: 'e:lifters', az: 70, el: 35, d: 0.55}, tool: {kind: 'hand', part: 'e:lifters', at: [0.0, 0.06, 0], axis: [0, 1, 0], motion: 'press', amp: 0.5}},
      {tr: 'Kapağı yeni contasıyla tak, somunları sık. 24.000 km / 18 ayda bir (en geç 30.000 km).', en: 'Cover back with a new gasket, tighten the nuts. Every 24,000 km / 18 months (30,000 km at most).', dur: 4, cam: {az: 60, el: 40, d: 1.0}, move: [0, -0.22, 0], tool: {kind: 'hand', at: [0, 0.26, 0], axis: [0, 1, 0], motion: 'press', amp: 0.3}},
    ],
  },
  'e:vBelt': {
    cam: {az: -100, el: 20, d: 0.6},
    steps: [
      {tr: 'Kayışın en uzun kolunu ortasından 98 N (10 kgf) ile bastır: sehim 2L-T’de 10–14 mm (kullanılmış kayış); 3L değeri bulunamadı ?.', en: 'Press the longest run of the belt midway with 98 N (10 kgf): deflection 10–14 mm on the 2L-T (used belt); no 3L figure found ?.', dur: 5, tool: {kind: 'hand', at: [0.0, 0.05, 0.06], axis: [0, 0, 1], motion: 'press', amp: 1.6}},
      {tr: 'Kayışı çevir, çatlak, saçaklanma, parlamış yan yüz ara.', en: 'Turn the belt, look for cracks, fraying, a glazed flank.', dur: 4, tool: {kind: 'hand', at: [0.0, -0.05, 0.06], axis: [0, 0, 1], motion: 'twist', amp: 0.5}},
      {tr: 'Gergin değilse alternatör braketindeki ayar cıvatasını gevşet, alternatörü dışa kaydır, sık.', en: 'If slack, loosen the adjusting bolt on the alternator bracket, lever the alternator out, tighten.', dur: 5, cam: {part: 'e:altBracket', az: -40, el: 15, d: 0.6}, tool: {kind: 'socket', part: 'e:altBracket', at: [0.03, 0.03, 0.03], axis: [0.7, 0.3, 0.6], roll: 0, motion: 'ratchet'}},
      {tr: '24.000 km’de kontrol, 48.000 km / 36 ayda değiştir; yeni kayış 1 haftada esner, yeniden ger.', en: 'Check at 24,000 km, renew at 48,000 km / 36 months; a new belt stretches in a week, re-tension it.', dur: 4},
    ],
  },
  'w:FL:knucklePlug': {
    cam: {az: 110, el: 50, d: 0.45},
    steps: [
      {tr: 'Görüş için teker kaldırıldı; iş tekerle yerinde yapılır. Tapa aks başı küresinin üstünde.', en: 'The wheel is lifted away for the view; the job is done with it on. The plug sits on top of the swivel ball.', dur: 3, parts: ['w:FL:tyre', 'w:FL:rim', 'w:FL:nuts'], hide: true},
      {tr: 'Aks başının üstündeki tapanın çevresini temizle; tapayı sök.', en: 'Clean round the plug on top of the knuckle; take the plug out.', dur: 4, axis: [0, 1, 0], turn: -3, travel: 0.012, tool: {kind: 'socket', at: [0, 0.015, 0], axis: [0, 1, 0], roll: 0, motion: 'ratchet'}},
      {tr: 'Tapa deliğine gres tabancasıyla molibden disülfürlü lityum gres (NLGI 2) bas.', en: 'Through the plug hole, pump moly lithium grease (NLGI 2) in with the grease gun.', dur: 6, tool: {kind: 'grease', at: [0, 0.015, 0], axis: [0.1, 1, 0], motion: 'pump'}, fluid: {kind: 'grease', from: [0, 0.01, 0], dir: [0, -1, 0], len: 0.03, r: 0.004, speed: 0.4}},
      {tr: 'Kingpin yataklarının gresörlüğü yok: küredeki dolgu onları da besler.', en: 'The kingpin bearings have no nipples: the swivel charge feeds them too.', dur: 3.5},
      {tr: 'Tapayı tak, sık. 24.000 km / 18 ay. Kingpin kapak cıvataları ~96 N·m (forum ?).', en: 'Plug back in, tighten. 24,000 km / 18 months. Kingpin cap bolts ~96 N·m (forum ?).', dur: 3.5, axis: [0, 1, 0], turn: 3, travel: -0.012, tool: {kind: 'socket', at: [0, 0.015, 0], axis: [0, 1, 0], roll: 0, motion: 'ratchet'}},
      {tr: 'Teker yerinde.', en: 'Wheel back on.', dur: 2.5, parts: ['w:FL:tyre', 'w:FL:rim', 'w:FL:nuts'], hide: false},
    ],
  },
  'p:uj1': {
    cam: {az: 120, el: -25, d: 0.6},
    steps: [
      {tr: 'Mafsalın gresörlüğü istavrozun bir kap ucunda; çevresini sil.', en: 'The joint’s nipple is on one cap end of the spider; wipe round it.', dur: 3, tool: {kind: 'hand', at: [0, -0.07, 0], axis: [0, -1, 0], motion: 'twist', amp: 0.3}},
      {tr: 'Gres tabancasını tak, lityum gres NLGI 2 bas: yeni gres dört kaptan da çıkana kadar.', en: 'Couple the grease gun, pump lithium NLGI 2 until fresh grease shows at all four caps.', dur: 6, tool: {kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}, fluid: [{kind: 'grease', from: [0.035, 0, 0], dir: [1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}, {kind: 'grease', from: [-0.035, 0, 0], dir: [-1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}]},
      {tr: 'Taşan gresi sil. 24.000 km / 24 ay; ağır kullanımda 12.000 km / 12 ay; suda geçişten sonra 24 saat içinde yeniden.', en: 'Wipe the excess. 24,000 km / 24 months; 12,000 km / 12 months in severe use; again within 24 h after wading.', dur: 4},
      {tr: 'Flanş cıvataları 74 N·m; boşluk için şaftı elle çevir, istavrozu yokla.', en: 'Flange bolts 74 N·m; turn the shaft by hand for play, rock the spider.', dur: 3.5, tool: {kind: 'hand', at: [0, -0.07, 0.05], axis: [0, -1, 0], motion: 'twist', amp: 0.4}},
    ],
  },
  'p:sleeveYoke': {
    cam: {az: 90, el: -70, d: 0.5},
    steps: [
      {tr: 'Kayar mafsalın gresörlüğü manşonun üstünde, körüğün yanında.', en: 'The slip joint’s nipple is on the sleeve yoke, beside the boot.', dur: 3, tool: {kind: 'hand', at: [0, -0.07, 0], axis: [0, -1, 0], motion: 'twist', amp: 0.3}},
      {tr: 'İstavrozlarla aynı aralıkta lityum gres bas; körükten taşırmadan, 2–3 pompa.', en: 'At the spiders’ interval pump lithium grease in; 2–3 strokes, not past the boot.', dur: 5, tool: {kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}},
      {tr: 'Frezede gres yoksa mafsal sıkışır: kalkışta "tık" sesi, şaft titreşimi.', en: 'Dry splines bind the joint: a clunk on take-off, shaft vibration.', dur: 3.5},
    ],
  },
  'p:fuj1': {
    cam: {az: -90, el: -5, d: 0.55},
    steps: [
      {tr: 'Ön şaftın istavrozları: arka şaftla aynı, kap ucundaki gresörlükten.', en: 'The front shaft’s spiders: as the rear shaft, at the cap-end nipples.', dur: 3, tool: {kind: 'hand', at: [0, -0.07, 0], axis: [0, -1, 0], motion: 'twist', amp: 0.3}},
      {tr: 'Lityum gres NLGI 2, dört kaptan yeni gres görünene kadar.', en: 'Lithium NLGI 2 until fresh grease shows at all four caps.', dur: 6, tool: {kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}, fluid: [{kind: 'grease', from: [0.035, 0, 0], dir: [1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}, {kind: 'grease', from: [-0.035, 0, 0], dir: [-1, -0.6, 0], len: 0.025, r: 0.004, speed: 0.4}]},
      {tr: '24.000 km / 24 ay (12.000 ağır). Poyralar serbestken ön şaft dönmez: aylık kilitli sürüş gresi dağıtır.', en: '24,000 km / 24 months (12,000 severe). With the hubs free the front shaft stands still: the monthly locked drive spreads the grease.', dur: 4},
    ],
  },
  'p:fSleeveYoke': {
    cam: {az: -90, el: -15, d: 0.6},
    steps: [
      {tr: 'Ön şaftın kayar mafsalı: gresörlük manşonda.', en: 'The front shaft’s slip joint: the nipple on the sleeve.', dur: 3, tool: {kind: 'hand', at: [0, -0.07, 0], axis: [0, -1, 0], motion: 'twist', amp: 0.3}},
      {tr: 'Arka şaftınki gibi: lityum gres, körükten taşırmadan.', en: 'As the rear shaft’s: lithium grease, not past the boot.', dur: 5, tool: {kind: 'grease', at: [0, -0.035, 0], axis: [0, -1, 0], motion: 'pump'}},
      {tr: 'Ön aks yaylandıkça şaft uzayıp kısalır: bu mafsal her darbede kayar.', en: 'As the front axle moves on its springs the shaft lengthens and shortens: this joint slides at every bump.', dur: 3.5},
    ],
  },
  's:tieRodEnds': {
    cam: {az: 200, el: -40, d: 0.6, at: [-0.5, 0, 0]},
    steps: [
      {tr: 'Ön tekerleri kaldır. Tekeri 3 ve 9 hizasından tutup sağa sola salla: rot başında boşluk olmamalı.', en: 'Lift the front. Hold the wheel at 3 and 9 o’clock and rock it: no play at the tie rod ends.', dur: 5, drive: {steer: 0.25}},
      {tr: 'Diğer yöne salla; bir "tık" ya da görünür boşluk: rot başı değişir.', en: 'Rock the other way; a click or visible play means the end is renewed.', dur: 4, drive: {steer: -0.25}},
      {tr: 'Körüklere bak: yırtık körük küreyi kurutur, kum girer.', en: 'Look at the boots: a torn boot dries the ball joint and lets grit in.', dur: 4, drive: {steer: 0}, tool: {kind: 'hand', at: [-0.3, -0.03, -0.05], axis: [0, -1, 0], motion: 'twist', amp: 0.4}},
      {tr: 'Gresörlük olup olmadığı doğrulanmadı ?; kale somunu kupilyalı. 24 ay (12 ay ağır).', en: 'Whether they carry nipples is unverified ?; castle nut with a cotter pin. 24 months (12 severe).', dur: 4},
    ],
  },
  's:gearBox': {
    cam: {az: 110, el: 10, d: 0.7},
    steps: [
      {tr: 'Kutunun sektör mili keçesinden ve hat rakorlarından sızıntı ara.', en: 'Look for leaks at the gear’s sector shaft seal and the line unions.', dur: 4, tool: {kind: 'hand', at: [-0.1, -0.03, 0], axis: [-1, 0, 0], motion: 'twist', amp: 0.4}},
      {tr: 'Tekerler düz, motor çalışırken simidi hafifçe çevir: boşluk 40 mm’yi geçmemeli.', en: 'Wheels straight, engine running, turn the steering wheel lightly: free play under 40 mm.', dur: 5, drive: {engine: true, rpm: 750, steer: 0.06}},
      {tr: 'Diğer yöne de; fazlaysa kutu ayarı ya da rot başları.', en: 'The other way too; more than that means the gear adjustment or the tie rod ends.', dur: 4, drive: {steer: -0.06}},
      {tr: 'Bağlantı cıvatalarını kontrol et. Kutu yağı 400 cc GL-4 SAE 90 (hidrolik kutuda ATF ile ortak değil ?). 24 ay.', en: 'Check the mounting bolts. Gear oil 400 cc GL-4 SAE 90 (not shared with the ATF on the power gear ?). 24 months.', dur: 4, drive: {steer: 0, engine: false}},
    ],
  },
  'w:FL:pads': {
    cam: {az: 60, el: 35, d: 0.55},
    steps: [
      {tr: 'Bijonları gevşet, aracı kaldır, tekeri çıkar.', en: 'Loosen the wheel nuts, jack the truck, take the wheel off.', dur: 4, part: 'w:FL:nuts', axis: [-1, 0, 0], turn: -6, travel: 0.03, hide: true, tool: {kind: 'socket', part: 'w:FL:nuts', at: [-0.03, 0.07, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet'}},
      {tr: 'Teker kaliperin önünden çekilir, kenara konur.', en: 'The wheel comes off in front of the caliper and is set aside.', dur: 3.5, parts: ['w:FL:tyre', 'w:FL:rim'], move: [-0.3, 0, 0], hide: true},
      {tr: 'Kaliperin penceresinden balata kalınlığına bak: yeni 9,5 mm, sınır 1,0 mm; iç ve dış balata eşit aşınmalı.', en: 'Look at the pad thickness through the caliper window: new 9.5 mm, limit 1.0 mm; inner and outer should wear alike.', dur: 5, cam: {az: 60, el: 35, d: 0.4}, tool: {kind: 'ruler', at: [-0.03, 0.08, 0.0], axis: [0, 0, -1], roll: 0}},
      {tr: 'Sınırdaysa: balata pimlerini ve yaylarını çek, balataları kaliperin üstünden çıkar (sabit kaliper, sökmeden).', en: 'At the limit: pull the pad pins and springs, lift the pads out through the top of the fixed caliper (caliper stays).', dur: 4.5, parts: ['w:FL:pads', 'w:FL:padPins'], move: [0, 0.13, 0], tool: {kind: 'hand', at: [0, 0.18, 0], axis: [0, 1, 0], motion: 'press', amp: 0.4}},
      {tr: 'Pistonları geri it, yeni balataları şimleriyle yerleştir, pimleri tak. Disk Ø302, kalınlık sınırı: FSM.', en: 'Push the pistons back, fit the new pads with their shims, pins in. Disc Ø302, thickness limit: FSM.', dur: 4.5, parts: ['w:FL:pads', 'w:FL:padPins'], move: [0, -0.13, 0], tool: {kind: 'hand', at: [0, 0.18, 0], axis: [0, 1, 0], motion: 'press', amp: 0.4}},
      {tr: 'Tekeri tak, bijonları 103 N·m ile yıldız sırasıyla sık; pedala birkaç kez bas. 24 ay (12 ay ağır; Toyota NZ: 15.000 km).', en: 'Wheel on, nuts to 103 N·m in a star pattern; pump the pedal a few times. 24 months (12 severe; Toyota NZ: 15,000 km).', dur: 4.5, cam: {az: 70, el: 20, d: 0.8}, parts: ['w:FL:tyre', 'w:FL:rim'], move: [0.3, 0, 0], hide: false},
      {tr: 'Bijonlar: 103 N·m.', en: 'Wheel nuts: 103 N·m.', dur: 3.5, part: 'w:FL:nuts', axis: [-1, 0, 0], turn: 6, travel: -0.03, hide: false, tool: {kind: 'torque', part: 'w:FL:nuts', at: [-0.03, 0.07, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet', amp: 0.4}},
    ],
  },
  'w:RL:shoes': {
    cam: {az: 60, el: 35, d: 0.55},
    steps: [
      {tr: 'El frenini bırak. Bijonları gevşet, arkayı kaldır, tekeri çıkar.', en: 'Parking brake off. Loosen the nuts, jack the rear, wheel off.', dur: 4, drive: {park: 0}, part: 'w:RL:nuts', axis: [-1, 0, 0], turn: -6, travel: 0.03, hide: true, tool: {kind: 'socket', part: 'w:RL:nuts', at: [-0.03, 0.07, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet'}},
      {tr: 'Teker aşağı, kenara.', en: 'Wheel off, set aside.', dur: 3, parts: ['w:RL:tyre', 'w:RL:rim'], move: [-0.3, 0, 0], hide: true},
      {tr: 'Kampanayı çek; sıkışmışsa yıldız çarkı ayar deliğinden geri al.', en: 'Pull the drum; if it binds, back the star wheel off through the adjusting hole.', dur: 4, part: 'w:RL:drum', move: [-0.17, 0, 0], tool: {kind: 'hand', part: 'w:RL:drum', at: [-0.22, 0.1, 0], axis: [-1, 0, 0], motion: 'press', amp: 0.5}},
      {tr: 'Balata kalınlığı: yeni 6,0 mm, sınır 1,0 mm. Kampana iç çapı Ø295 (sınır 297 ?); çizik, oval kampana torna ya da yeni.', en: 'Lining thickness: new 6.0 mm, limit 1.0 mm. Drum bore Ø295 (limit 297 ?); a scored or oval drum is turned or renewed.', dur: 5, cam: {az: 60, el: 35, d: 0.45}, tool: {kind: 'ruler', at: [-0.06, 0.1, 0.03], axis: [0, 0, 1], roll: 0}},
      {tr: 'Fren merkezinin körüklerini kaldır: ıslaklık = sızıntı. Ayar çubuğunu ve yayları yokla, tozu temizle (üfleme).', en: 'Lift the wheel cylinder boots: wet means a leak. Check the adjuster strut and springs, clean the dust (no blowing).', dur: 4.5, tool: {kind: 'hand', at: [-0.06, 0.12, -0.02], axis: [-1, 0, 0], motion: 'twist', amp: 0.4}},
      {tr: 'Kampanayı tak, tekeri tak (103 N·m); el frenini birkaç kez çek: ayar kendini bulur. 24 ay (12 ağır).', en: 'Drum on, wheel on (103 N·m); pull the parking brake a few times to settle the adjustment. 24 months (12 severe).', dur: 4.5, cam: {az: 70, el: 20, d: 0.6}, part: 'w:RL:drum', move: [0.17, 0, 0], drive: {park: 1}},
      {tr: 'Teker yerinde.', en: 'Wheel back on.', dur: 3.5, parts: ['w:RL:tyre', 'w:RL:rim'], move: [0.3, 0, 0], hide: false, drive: {park: 0}},
      {tr: 'Bijonlar yıldız sırasıyla.', en: 'Nuts in a star pattern.', dur: 3, part: 'w:RL:nuts', axis: [-1, 0, 0], turn: 6, travel: -0.03, hide: false, tool: {kind: 'torque', part: 'w:RL:nuts', at: [-0.03, 0.07, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet', amp: 0.4}},
    ],
  },
  'f:fillPlug': {
    cam: {az: -30, el: -12, d: 0.5},
    steps: [
      {tr: 'Araç düz zeminde. Ön diferansiyelin dolum tapası kovanın ön yüzünde, ayna dişlisinin yanında; çevresini temizle.', en: 'Truck level. The front diff’s filler plug is on the carrier’s rear face; clean round it.', dur: 3.5, tool: {kind: 'hand', at: [0, 0, 0.06], axis: [0, 0, 1], motion: 'twist', amp: 0.3}},
      {tr: 'Tapayı 24 mm altıgen lokmayla sök.', en: 'Take the plug out with a 24 mm hex socket.', dur: 4, axis: [0, 0, 1], turn: -4, travel: 0.02, tool: {kind: 'socket', at: [0, 0, 0.015], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Parmağını sok: yağ deliğin alt kenarından en çok 5 mm aşağıda olmalı.', en: 'A finger in: the oil at most 5 mm below the hole’s lower edge.', dur: 4, tool: {kind: 'hand', at: [0, 0.0, 0.05], axis: [0, 0, 1], motion: 'press', amp: 0.6}, fluid: {kind: 'oil', from: [0, -0.01, 0.02], dir: [0, -1, 0.2], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Eksikse pompalı şişeyle hipoid API GL-5 SAE 90 (−18 °C altında 80W-90) ekle; delikten taşana kadar.', en: 'If low, add hypoid API GL-5 SAE 90 (80W-90 below −18 °C) with a pump bottle until it runs out of the hole.', dur: 5, tool: {kind: 'jug', at: [0, 0, 0.02], axis: [0.2, 0.9, 0.6], motion: 'pour'}, fluid: {kind: 'oil', from: [0, 0, 0.03], dir: [0, -1, 0.3], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı yeni contasıyla tak, sık. Seviye 24 ayda bir.', en: 'Plug in with a new gasket, tighten. Level every 24 months.', dur: 3.5, axis: [0, 0, 1], turn: 4, travel: -0.02, tool: {kind: 'socket', at: [0, 0, 0.015], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Değişim (ağır kullanımda 48.000 km; Toyota NZ: 30.000): altta boşaltma tapası, altına kap.', en: 'Renewal (48,000 km in severe use; Toyota NZ: 30,000): the drain plug underneath, a pan under it.', dur: 3.5, cam: {part: 'f:drainPlug', az: -120, el: -28, d: 0.7}, tool: K.PAN(0.2, 1.42)},
      {tr: 'Boşaltma tapasını sök; 2,3 L akar.', en: 'Drain plug out; 2.3 L runs.', dur: 5, part: 'f:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 'f:drainPlug', az: -120, el: -28, d: 0.7}, tool: {kind: 'socket', part: 'f:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}, fluid: {kind: 'oil', part: 'f:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.15}},
      {tr: 'Boşaltma tapası yeni contayla, 49 N·m. Sonra dolum deliğinden 2,3 L GL-5 doldur.', en: 'Drain plug with a new gasket, 49 N·m. Then 2.3 L of GL-5 through the filler hole.', dur: 4, part: 'f:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 'f:drainPlug', az: -120, el: -28, d: 0.7}, tool: {kind: 'torque', part: 'f:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet', amp: 0.4}},
    ],
  },
  'r:fillPlug': {
    cam: {az: -150, el: -12, d: 0.5},
    steps: [
      {tr: 'Araç düz zeminde. Arka diferansiyelin dolum tapası kovanın arka yüzünde, ayna dişlisinin yanında; çevresini temizle.', en: 'Truck level. The rear diff’s filler plug is on the carrier’s front face; clean round it.', dur: 3.5, tool: {kind: 'hand', at: [0, 0, -0.06], axis: [0, 0, -1], motion: 'twist', amp: 0.3}},
      {tr: 'Tapayı 24 mm altıgen lokmayla sök.', en: 'Take the plug out with a 24 mm hex socket.', dur: 4, axis: [0, 0, -1], turn: -4, travel: 0.02, tool: {kind: 'socket', at: [0, 0, -0.015], axis: [0, 0, -1], roll: 90, motion: 'ratchet'}},
      {tr: 'Parmağını sok: yağ deliğin alt kenarından en çok 5 mm aşağıda.', en: 'A finger in: the oil at most 5 mm below the hole’s lower edge.', dur: 4, tool: {kind: 'hand', at: [0, 0, -0.05], axis: [0, 0, -1], motion: 'press', amp: 0.6}, fluid: {kind: 'oil', from: [0, -0.01, -0.02], dir: [0, -1, -0.2], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Eksikse pompalı şişeyle hipoid GL-5 SAE 90 ekle; delikten taşana kadar.', en: 'If low, add hypoid GL-5 SAE 90 with a pump bottle until it runs out of the hole.', dur: 5, tool: {kind: 'jug', at: [0, 0, -0.02], axis: [0.2, 0.9, -0.6], motion: 'pour'}, fluid: {kind: 'oil', from: [0, 0, -0.03], dir: [0, -1, -0.3], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı tak, sık. Seviye 24 ayda bir; tapalar 24 mm altıgen.', en: 'Plug in, tighten. Level every 24 months; 24 mm hex plugs.', dur: 3.5, axis: [0, 0, -1], turn: 4, travel: -0.02, tool: {kind: 'socket', at: [0, 0, -0.015], axis: [0, 0, -1], roll: 90, motion: 'ratchet'}},
      {tr: 'Değişim 48.000 km’de: boşaltma tapası kovanın altında, kap altında.', en: 'Renewal at 48,000 km: the drain plug under the housing, a pan under it.', dur: 3.5, cam: {part: 'r:drainPlug', az: -60, el: -28, d: 0.7}, tool: K.PAN(0, -1.42)},
      {tr: 'Boşaltma tapasını sök; 2,2 L akar.', en: 'Drain plug out; 2.2 L runs.', dur: 5, part: 'r:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 'r:drainPlug', az: -60, el: -28, d: 0.7}, tool: {kind: 'socket', part: 'r:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}, fluid: {kind: 'oil', part: 'r:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.15}},
      {tr: 'Tapa yeni contayla, 49 N·m; dolum deliğinden 2,2 L GL-5.', en: 'Plug with a new gasket, 49 N·m; 2.2 L of GL-5 through the filler hole.', dur: 4, part: 'r:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 'r:drainPlug', az: -60, el: -28, d: 0.7}, tool: {kind: 'torque', part: 'r:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet', amp: 0.4}},
    ],
  },
  // ------------------------------------------------------------ 48 000 km
  'y:fuelFilter': {
    cam: {az: 70, el: 20, d: 0.6},
    steps: [
      {tr: 'Motor kapalı. Kabın tahliye tapasını aç, suyu ve mazotu bir kaba boşalt.', en: 'Engine off. Open the bowl’s drain plug, let the water and fuel out into a container.', dur: 4.5, part: 'y:filterDrain#0,1', axis: [0, -1, 0], turn: -2.5, travel: 0.005, tool: {kind: 'jug', part: 'y:filterDrain', at: [0.02, -0.11, 0], axis: [0, -1, 0]}, fluid: {kind: 'fuel', part: 'y:filterDrain', from: [0.02, -0.02, 0], dir: [0, -1, 0], len: 0.09}},
      {tr: 'Kartuşu başlıktan çevirerek sök (gerekirse filtre anahtarıyla); su müşirli kap kartuşun altında gelir.', en: 'Spin the cartridge off the head (a filter wrench if it is tight); the bowl with the water switch comes with it.', dur: 5, parts: ['y:fuelFilter#3', 'y:filterDrain'], axis: [0, -1, 0], turn: -4, travel: 0.09, tool: {kind: 'hand', at: [-0.06, -0.09, 0], axis: [-1, 0, 0], motion: 'twist'}},
      {tr: 'Kabı ve müşiri eski kartuştan sök, O-ringiyle yeni kartuşa (23303-64010) tak.', en: 'Move the bowl and the switch from the old cartridge to the new one (23303-64010) with its O-ring.', dur: 4, tool: {kind: 'hand', at: [-0.06, -0.2, 0], axis: [-1, 0, 0], motion: 'twist', amp: 0.5}},
      {tr: 'Yeni kartuşun contasına mazot sür, elle vidala: conta değince 2/3 tur daha.', en: 'Wet the new cartridge’s seal with diesel, screw it on by hand: 2/3 of a turn after the seal touches.', dur: 5, parts: ['y:fuelFilter#3', 'y:filterDrain'], axis: [0, -1, 0], turn: 4, travel: -0.09, tool: {kind: 'hand', at: [-0.06, -0.09, 0], axis: [-1, 0, 0], motion: 'twist'}},
      {tr: 'Başlıktaki el pompasına sertleşene kadar bas: filtre dolar, hava çıkar.', en: 'Work the hand primer on the head until it goes firm: the filter fills, the air leaves.', dur: 5, tool: {kind: 'hand', at: [0, 0.19, 0], axis: [0, 1, 0], motion: 'press'}},
      {tr: 'Motoru çalıştır, kaçak ara. 48.000 km / 36 ay (Toyota NZ: 30.000 km ya da su lambası yanınca).', en: 'Start, look for leaks. 48,000 km / 36 months (Toyota NZ: 30,000 km or when the water lamp lights).', dur: 4.5, drive: {engine: true, rpm: 800}},
    ],
  },
  'g:fillPlug': {
    cam: {az: -95, el: -30, d: 0.6},
    steps: [
      {tr: 'Araç düz zeminde. Dolum tapası kutunun sağ yanında; çevresini temizle.', en: 'Truck level. The filler plug is on the right side of the case; clean round it.', dur: 3.5, tool: {kind: 'hand', at: [0.06, 0, 0], axis: [1, 0, 0], motion: 'twist', amp: 0.3}},
      {tr: 'Dolum tapasını sök.', en: 'Take the filler plug out.', dur: 4, axis: [1, 0, 0], turn: -4, travel: 0.02, tool: {kind: 'socket', at: [0.015, 0, 0], axis: [1, 0, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Seviye deliğin alt kenarında olmalı (parmakla yokla).', en: 'The level must be at the hole’s lower edge (feel with a finger).', dur: 4, tool: {kind: 'hand', at: [0.05, 0, 0], axis: [1, 0, 0], motion: 'press', amp: 0.6}, fluid: {kind: 'oil', from: [0.02, -0.01, 0], dir: [0.2, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Eksikse API GL-4 ya da GL-5 SAE 75W-90 ekle, delikten taşana kadar.', en: 'If low, add API GL-4 or GL-5 SAE 75W-90 until it runs out of the hole.', dur: 5, tool: {kind: 'jug', at: [0.02, 0, 0], axis: [0.7, 0.9, 0.2], motion: 'pour'}, fluid: {kind: 'oil', from: [0.03, 0, 0], dir: [0.3, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı tak, sık. Seviye 48.000 km / 24 ayda.', en: 'Plug in, tighten. Level every 48,000 km / 24 months.', dur: 3.5, axis: [1, 0, 0], turn: 4, travel: -0.02, tool: {kind: 'socket', at: [0.015, 0, 0], axis: [1, 0, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Değişim (ağır kullanımda; Toyota NZ: 90.000 km): kutunun altındaki boşaltma tapası, kap altında.', en: 'Renewal (severe use; Toyota NZ: 90,000 km): the drain plug under the case, a pan under it.', dur: 3.5, cam: {part: 'g:drainPlug', az: -90, el: -28, d: 0.8}, tool: K.PAN(0, 0.45)},
      {tr: 'Boşaltma tapasını sök; 4×4 G52’de 3,9 L (bir kaynak 2,2 L: çelişki ?).', en: 'Drain plug out; 3.9 L on the 4×4 G52 (one source 2.2 L: conflict ?).', dur: 5, part: 'g:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 'g:drainPlug', az: -90, el: -28, d: 0.8}, tool: {kind: 'socket', part: 'g:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}, fluid: {kind: 'oil', part: 'g:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.4}},
      {tr: 'Tapa yeni contayla; dolum deliğinden 75W-90, alt kenara kadar.', en: 'Plug with a new gasket; 75W-90 through the filler hole to the lower edge.', dur: 4, part: 'g:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 'g:drainPlug', az: -90, el: -28, d: 0.8}, tool: {kind: 'socket', part: 'g:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}},
    ],
  },
  't:fillPlug': {
    cam: {az: -90, el: -55, d: 0.5},
    steps: [
      {tr: 'Transferin dolum tapası sağ yanda, şanzımanınkiyle aynı aralıkta (Toyota NZ: 45.000 km).', en: 'The transfer’s filler plug is on the right side, at the gearbox’s interval (Toyota NZ: 45,000 km).', dur: 3.5, tool: {kind: 'hand', at: [0.06, 0, 0], axis: [1, 0, 0], motion: 'twist', amp: 0.3}},
      {tr: 'Tapayı sök.', en: 'Plug out.', dur: 4, axis: [1, 0, 0], turn: -4, travel: 0.02, tool: {kind: 'socket', at: [0.015, 0, 0], axis: [1, 0, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Seviye deliğin alt kenarında.', en: 'The level at the hole’s lower edge.', dur: 4, tool: {kind: 'hand', at: [0.05, 0, 0], axis: [1, 0, 0], motion: 'press', amp: 0.6}, fluid: {kind: 'oil', from: [0.02, -0.01, 0], dir: [0.2, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'RF1A: 1,6 L API GL-4/GL-5 SAE 75W-90; taşana kadar.', en: 'RF1A: 1.6 L API GL-4/GL-5 SAE 75W-90; until it runs out.', dur: 5, tool: {kind: 'jug', at: [0.02, 0, 0], axis: [0.7, 0.9, 0.2], motion: 'pour'}, fluid: {kind: 'oil', from: [0.03, 0, 0], dir: [0.3, -1, 0], len: 0.03, r: 0.003, speed: 0.3}},
      {tr: 'Tapayı tak, sık.', en: 'Plug in, tighten.', dur: 3.5, axis: [1, 0, 0], turn: 4, travel: -0.02, tool: {kind: 'socket', at: [0.015, 0, 0], axis: [1, 0, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Değişim: alttaki boşaltma tapasından 1,6 L boşalt, tapayı yeni contayla tak, dolum deliğinden doldur.', en: 'Renewal: 1.6 L out at the drain plug underneath, plug back with a new gasket, refill through the filler hole.', dur: 6, part: 't:drainPlug', axis: [0, -1, 0], turn: -4, travel: 0.02, cam: {part: 't:drainPlug', az: -90, el: -28, d: 0.8}, tool: {kind: 'socket', part: 't:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}, fluid: {kind: 'oil', part: 't:drainPlug', from: [0, -0.02, 0], dir: [0, -1, 0], len: 0.42}},
      {tr: 'Boşaltma tapası yerinde.', en: 'Drain plug back in.', dur: 3, part: 't:drainPlug', axis: [0, -1, 0], turn: 4, travel: -0.02, cam: {part: 't:drainPlug', az: -90, el: -28, d: 0.8}, tool: {kind: 'socket', part: 't:drainPlug', at: [0, -0.015, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}},
    ],
  },
  'w:FL:bearingOut': {
    cam: {az: 70, el: 10, d: 0.7},
    steps: [
      {tr: 'Aracı kaldır, tekeri çıkar.', en: 'Jack the truck, take the wheel off.', dur: 4, part: 'w:FL:nuts', axis: [-1, 0, 0], turn: -6, travel: 0.03, hide: true, tool: {kind: 'socket', part: 'w:FL:nuts', at: [-0.03, 0.07, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet'}},
      {tr: 'Teker aşağı, kenara; kaliperi sök, hortumunu bükmeden askıya al.', en: 'Wheel off and aside; unbolt the caliper and hang it clear without bending its hose.', dur: 4.5, parts: ['w:FL:tyre', 'w:FL:rim'], move: [-0.3, 0, 0], hide: true},
      {tr: 'Kaliper, balatalar ve pimleri yana.', en: 'Caliper, pads and pins aside.', dur: 4, parts: ['w:FL:caliper', 'w:FL:pads', 'w:FL:padPins', 'w:FL:calBolts', 'w:FL:calSeals'], move: [0, 0.16, 0.08], cam: {az: 70, el: 10, d: 0.7}},
      {tr: 'Poyra kilidinin kapağını (kadran) ve 6 cıvatasını sök.', en: 'Take the hub lock’s cover (dial) and its 6 bolts off.', dur: 4, parts: ['w:FL:dial', 'w:FL:coverBolts'], move: [-0.1, 0, 0], tool: {kind: 'socket', part: 'w:FL:dial', at: [-0.03, 0.04, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet', amp: 0.6}},
      {tr: 'Aks ucu segmanını çıkar; kilit gövdesini 6 somunundan sök, contasıyla çek.', en: 'Snap ring off the axle end; the lock body off its 6 nuts, pulled with its gasket.', dur: 4.5, parts: ['w:FL:snapRing', 'w:FL:lockBody', 'w:FL:lockNuts', 'w:FL:lockRing', 'w:FL:lockSpring', 'w:FL:lockGasket'], move: [-0.18, 0, 0]},
      {tr: 'Kilit somununu, yıldız pulu ve ayar somununu sök (54 mm lokma).', en: 'Lock nut, star washer and adjusting nut off (54 mm socket).', dur: 4.5, part: 'w:FL:hubNut', axis: [-1, 0, 0], turn: -3, travel: 0.06, tool: {kind: 'socket', part: 'w:FL:hubNut', at: [-0.03, 0, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet'}},
      {tr: 'Poyrayı diskiyle çek: dış rulman elde kalır, iç rulman keçesiyle poyrada.', en: 'Pull the hub with its disc: the outer bearing stays in the hand, the inner one in the hub behind its seal.', dur: 4.5, parts: ['w:FL:hub', 'w:FL:disc', 'w:FL:discBolts', 'w:FL:bearingOut', 'w:FL:bearingIn', 'w:FL:seal'], move: [-0.28, 0, 0]},
      {tr: 'Eski gresi çıkar, rulmanları solventle yıka, kurut; bilezik ve makaralara bak. Lityum gres NLGI 2 ile avuçta doldur.', en: 'Old grease out, bearings washed in solvent and dried; look at races and rollers. Pack them in the palm with lithium NLGI 2.', dur: 6, cam: {part: 'w:FL:bearingOut', az: 90, el: 15, d: 0.5, at: [-0.28, 0, 0]}, tool: {kind: 'hand', part: 'w:FL:bearingOut', at: [-0.34, 0.03, 0], axis: [-1, 0.3, 0], motion: 'press', amp: 0.6}, fluid: {kind: 'grease', part: 'w:FL:bearingOut', from: [-0.29, 0.02, 0], dir: [0, -1, 0.3], len: 0.02, r: 0.004, speed: 0.3}},
      {tr: 'Poyrayı tak (yeni keçe), dış rulmanı yerleştir.', en: 'Hub on (new seal), outer bearing in.', dur: 4.5, cam: {az: 70, el: 10, d: 0.7}, parts: ['w:FL:hub', 'w:FL:disc', 'w:FL:discBolts', 'w:FL:bearingOut', 'w:FL:bearingIn', 'w:FL:seal'], move: [0.28, 0, 0]},
      {tr: 'Ayar somunu: ön yükü FSM değerine ayarla (poyrayı çevirerek), yıldız pul, kilit somunu 47 N·m.', en: 'Adjusting nut: set the preload to the FSM figure (turning the hub), star washer, lock nut 47 N·m.', dur: 5, part: 'w:FL:hubNut', axis: [-1, 0, 0], turn: 3, travel: -0.06, tool: {kind: 'torque', part: 'w:FL:hubNut', at: [-0.03, 0, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet', amp: 0.4}},
      {tr: 'Kilit gövdesi (31 N·m), segman, kapak (10 N·m): kilit de bu sırada temizlenip greslenir.', en: 'Lock body (31 N·m), snap ring, cover (10 N·m): the lock is cleaned and greased at the same time.', dur: 4.5, parts: ['w:FL:snapRing', 'w:FL:lockBody', 'w:FL:lockNuts', 'w:FL:lockRing', 'w:FL:lockSpring', 'w:FL:lockGasket'], move: [0.18, 0, 0]},
      {tr: 'Kapak ve kadran.', en: 'Cover and dial.', dur: 3.5, parts: ['w:FL:dial', 'w:FL:coverBolts'], move: [0.1, 0, 0]},
      {tr: 'Kaliper yerine (cıvataları FSM torkuyla), teker, bijonlar 103 N·m. 48.000 km / 36 ay.', en: 'Caliper back (bolts to the FSM torque), wheel on, nuts 103 N·m. 48,000 km / 36 months.', dur: 4.5, cam: {az: 70, el: 10, d: 0.9}, parts: ['w:FL:caliper', 'w:FL:pads', 'w:FL:padPins', 'w:FL:calBolts', 'w:FL:calSeals'], move: [0, -0.16, -0.08]},
      {tr: 'Teker yerine.', en: 'Wheel back on.', dur: 4, parts: ['w:FL:tyre', 'w:FL:rim'], move: [0.3, 0, 0], hide: false},
      {tr: 'Bijonlar 103 N·m, yıldız sırasıyla.', en: 'Nuts 103 N·m, in a star pattern.', dur: 3.5, part: 'w:FL:nuts', axis: [-1, 0, 0], turn: 6, travel: -0.03, hide: false, tool: {kind: 'torque', part: 'w:FL:nuts', at: [-0.03, 0.07, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet', amp: 0.4}},
    ],
  },
  'y:coolant': {
    cam: {az: 40, el: 25, d: 1.0},
    steps: [
      {tr: 'Motor SOĞUK. Radyatör kapağını çeyrek tur çevirip çıkar (sıcakken basınç fışkırtır).', en: 'Engine COLD. Turn the radiator cap a quarter turn and lift it (hot, the pressure sprays).', dur: 4, part: 'y:radCap', axis: [0, 1, 0], turn: -0.25, travel: 0.04, tool: {kind: 'hand', part: 'y:radCap', at: [0, 0.06, 0], axis: [0, 1, 0], motion: 'twist', amp: 0.4}},
      {tr: 'Radyatörün altındaki boşaltma musluğunu aç, kap altında.', en: 'Open the drain cock at the bottom of the radiator, a pan under it.', dur: 5, cam: {part: 'y:radiator', az: 60, el: -5, d: 0.9, at: [-0.1, -0.2, 0]}, tool: {kind: 'hand', part: 'y:radiator', at: [-0.22, -0.3, 0.06], axis: [0, -1, 0.3], motion: 'twist', amp: 0.4}, fluid: {kind: 'coolant', part: 'y:radiator', from: [-0.22, -0.33, 0.03], dir: [0, -1, 0], len: 0.3}, scaleY: 0.08},
      {tr: 'Bloğun yan tapasını da aç: blokta kalan su boşalsın.', en: 'The block’s drain plug too: the water left in the block runs out.', dur: 5, cam: {part: 'e:block', az: -70, el: -10, d: 0.8, at: [0.1, -0.1, 0]}, tool: {kind: 'socket', part: 'e:block', at: [0.17, -0.1, -0.1], axis: [1, 0, 0], roll: 90, motion: 'ratchet'}, fluid: {kind: 'coolant', part: 'e:block', from: [0.17, -0.12, -0.1], dir: [0, -1, 0], len: 0.4}},
      {tr: 'Her ikisini kapat. Radyatör boğazından %50 etilen glikol (Toyota LLC) + demineralize su doldur: 9,5 L (LN105 alıntısı, doğrulanmadı ?).', en: 'Close both. Through the radiator neck pour 50 % ethylene glycol (Toyota LLC) and demineralised water: 9.5 L (an LN105 quote, unverified ?).', dur: 7, cam: {part: 'y:radCap', az: 20, el: 45, d: 0.6}, tool: {kind: 'jug', part: 'y:radCap', at: [0.03, 0.08, 0.0], axis: [0.5, 1, 0.2], motion: 'pour'}, fluid: {kind: 'coolant', part: 'y:radCap', from: [0.02, 0.06, 0], dir: [0, -1, 0], len: 0.06}, scaleY: 1},
      {tr: 'Kapak açık, motoru çalıştır: termostat açılınca hava kabarcıkları çıkar; seviyeyi tamamla.', en: 'Cap off, start the engine: as the thermostat opens the air bubbles out; top the level up.', dur: 6, cam: {part: 'y:radCap', az: 20, el: 45, d: 0.6}, drive: {engine: true, rpm: 1200}},
      {tr: 'Kapağı tak; yedek depoyu FULL çizgisine getir. İlk 96.000 km / 72 ay, sonra 48.000 km / 36 ay (1993 FSM: 72.000/36 sonra 48.000/24).', en: 'Cap on; the reserve tank to FULL. First at 96,000 km / 72 months, then every 48,000 km / 36 months (1993 FSM: 72,000/36 then 48,000/24).', dur: 5, cam: {az: 40, el: 25, d: 1.0}, drive: {engine: false}, part: 'y:radCap', axis: [0, 1, 0], turn: 0.25, travel: -0.04, level: {part: 'y:reserveTank', kind: 'coolant', from: 0.3, to: 0.8}},
    ],
  },
  // ------------------------------------------------------------ 100 000 km
  'e:timingBelt': {
    cam: {az: 15, el: 10, d: 0.9},
    steps: [
      {tr: 'Akü eksi kutbunu ayır. Fan davlumbazını, fanı ve V kayışlarını sök (görüş için radyatör de kaldırıldı).', en: 'Battery negative off. Fan shroud, fan and V-belts off (the radiator is lifted away for the view too).', dur: 4.5, parts: ['e:fan', 'e:fluidCoupling', 'e:vBelt', 'y:fanShroud', 'y:radiator', 'y:upperHose', 'y:lowerHose'], hide: true},
      {tr: 'Krank kasnağı cıvatasını sök (235 N·m: volanı kilitle), kasnağı çek.', en: 'Crank pulley bolt out (235 N·m: lock the flywheel), pulley off.', dur: 5, part: 'e:crankPulley', axis: [0, 0, 1], turn: -3, travel: 0.03, move: [0, 0, 0.1], tool: {kind: 'socket', part: 'e:crankPulley', at: [0, 0, 0.04], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Triger kapağı No.2 (üst) ve No.1 (alt) sök.', en: 'Timing belt covers No.2 (upper) and No.1 (lower) off.', dur: 4.5, parts: ['e:timingCover2', 'e:timingCover1', 'e:crankPulley'], move: [0, 0, 0.14], hide: true},
      {tr: 'İşaretler: krank oluğu – ibre (1. silindir ÜÖN), kam kasnağı – No.2 kapak işareti, pompa kasnağı – kayış kutusu işareti.', en: 'The marks: crank groove to pointer (No.1 at TDC), cam pulley to the No.2 cover mark, pump pulley to the belt case mark.', dur: 5, cam: {az: 15, el: 10, d: 0.75}, tool: {kind: 'socket', part: 'e:crankTimingPulley', at: [0, 0, 0.05], axis: [0, 0, 1], roll: 90, motion: 'ratchet', amp: 0.5}},
      {tr: 'Gergi rulosu No.1’in cıvatasını gevşet, ruloyu yaya karşı çek: kayış gevşer.', en: 'Loosen the No.1 idler (tensioner) bolt, push the idler against its spring: the belt goes slack.', dur: 4.5, part: 'e:idler1', move: [-0.012, 0, 0], cam: {part: 'e:idler1', az: 30, el: 5, d: 0.6}, tool: {kind: 'socket', part: 'e:idler1', at: [0, 0, 0.035], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Eski kayışı çıkar: kam milini VE enjeksiyon pompasını birlikte çevirir, kasnakları oynatma.', en: 'Old belt off: it drives the camshaft AND the injection pump together, do not let the pulleys move.', dur: 4.5, cam: {az: 15, el: 10, d: 0.9}, move: [0, 0, 0.16], hide: true},
      {tr: 'Yeni kayış (takım: Gates TCK835A) işaretler hizalıyken: önce krank, sonra pompa, sonra kam; gevşek taraf gergi tarafında.', en: 'New belt (kit: Gates TCK835A) with the marks aligned: crank first, then pump, then cam; the slack on the tensioner side.', dur: 5, hide: false, move: [0, 0, -0.16]},
      {tr: 'Ruloyu bırak: yay (53–59 N @ 52,1 mm) gerer; rulo cıvataları 44 N·m. Krankı 2 tur çevir, işaretleri yeniden kontrol et.', en: 'Release the idler: the spring (53–59 N at 52.1 mm) tensions it; idler bolts 44 N·m. Turn the crank two turns, check the marks again.', dur: 5, part: 'e:idler1', move: [0.012, 0, 0], tool: {kind: 'socket', part: 'e:crankTimingPulley', at: [0, 0, 0.05], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Kapaklar, krank kasnağı (235 N·m), kam kasnağı 98, pompa kasnağı 64; fan, kayışlar, akü.', en: 'Covers, crank pulley (235 N·m), cam pulley 98, pump pulley 64; fan, belts, battery.', dur: 4.5, parts: ['e:timingCover2', 'e:timingCover1', 'e:crankPulley'], move: [0, 0, -0.14], hide: false},
      {tr: 'Krank kasnağı cıvatası.', en: 'Crank pulley bolt.', dur: 4, part: 'e:crankPulley', axis: [0, 0, 1], turn: 3, travel: -0.03, move: [0, 0, -0.1], tool: {kind: 'torque', part: 'e:crankPulley', at: [0, 0, 0.04], axis: [0, 0, 1], roll: 90, motion: 'ratchet', amp: 0.4}},
      {tr: 'Fan, davlumbaz ve kayışlar yerine; göstergedeki kayış ikaz sayacını sıfırla. 100.000 km (bir kaynak 150.000 ?).', en: 'Fan, shroud and belts back; reset the belt warning counter on the dash. 100,000 km (one source 150,000 ?).', dur: 4, parts: ['e:fan', 'e:fluidCoupling', 'e:vBelt', 'y:fanShroud', 'y:radiator', 'y:upperHose', 'y:lowerHose'], hide: false},
    ],
  },
  'e:injPump': {
    cam: {az: 90, el: 45, d: 0.6},
    steps: [
      {tr: 'Kayış değişiminde: dağıtıcı başın arkasındaki tapayı sök, komparatörü yerine vidala (piston stroku ölçülecek).', en: 'At the belt change: the plug at the back of the distributor head out, the dial gauge screwed in (the plunger lift is measured).', dur: 4.5, tool: {kind: 'dialGauge', at: [0, 0.0, -0.14], axis: [0, 0.3, -1], roll: 0}},
      {tr: 'Krankı ÜÖN’den 25–30° geriye çevir, komparatörü sıfırla; sonra ÜÖN’e getir.', en: 'Turn the crank 25–30° before TDC, zero the gauge; then bring it to TDC.', dur: 5, cam: {part: 'e:crankPulley', az: 25, el: 15, d: 0.7}, tool: {kind: 'socket', part: 'e:crankPulley', at: [0, 0, 0.04], axis: [0, 0, 1], roll: 90, motion: 'ratchet'}},
      {tr: 'Okunan strok: ACSD’li 3L için 0,54–0,66 mm (ACSD’siz 0,84–0,96).', en: 'The lift read: 0.54–0.66 mm for the 3L with ACSD (0.84–0.96 without).', dur: 4.5, tool: {kind: 'dialGauge', at: [0, 0.0, -0.14], axis: [0, 0.3, -1], roll: 0}},
      {tr: 'Aralık dışındaysa pompa flanşının somunlarını ve destek cıvatasını gevşet.', en: 'Out of range: loosen the pump flange nuts and the stay bolt.', dur: 4, tool: {kind: 'socket', at: [-0.04, 0.03, 0.1], axis: [0, 0, 1], roll: 180, motion: 'ratchet'}},
      {tr: 'Pompayı ekseninde eğ: gövdeyi motora doğru çevirmek avansı artırır, uzağa çevirmek azaltır.', en: 'Tilt the pump on its axis: toward the engine advances, away retards.', dur: 5, axis: [0, 0, 1], turn: 0.02, tool: {kind: 'hand', at: [-0.07, 0.02, 0], axis: [-1, 0, 0], motion: 'twist', amp: 0.3}},
      {tr: 'Değer aralığa girince somunları sık, ölçümü tekrarla.', en: 'With the figure in range, tighten the nuts, measure again.', dur: 4, axis: [0, 0, 1], turn: -0.02, tool: {kind: 'socket', at: [-0.04, 0.03, 0.1], axis: [0, 0, 1], roll: 180, motion: 'ratchet'}},
      {tr: 'Rölanti 650–750 d/dk (düz vites); yakıt sırası 1-3-4-2. Borular 25 N·m.', en: 'Idle 650–750 rpm (M/T); firing order 1-3-4-2. Pipes 25 N·m.', dur: 5, drive: {engine: true, rpm: 700}},
    ],
  },
  // ------------------------------------------------------------ adjustments, on failure
  'h:lever': {
    cam: {az: 180, el: 40, d: 0.7},
    steps: [
      {tr: 'Kolu tamamen bırak.', en: 'Release the handle fully.', dur: 3, drive: {park: 0}},
      {tr: '200 N ile çekerek dişleri say: 4×4 için 11–17 diş (LC70 kılavuzu 7–9 der ?).', en: 'Pull with 200 N and count the clicks: 11–17 for the 4×4 (the LC70 manual says 7–9 ?).', dur: 6, drive: {park: 1}, count: {to: 14, tr: 'diş', en: 'clicks'}},
      {tr: 'Sayı dışındaysa: aracın altındaki dengeleyicide ayar somununu çevir (kilit somununu önce gevşet).', en: 'Out of count: turn the adjusting nut at the equalizer under the truck (lock nut loosened first).', dur: 5, cam: {part: 'h:equalizer', az: 90, el: -25, d: 0.6}, drive: {park: 0}, tool: {kind: 'socket', part: 'h:equalizer', at: [0, -0.03, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Kilit somununu sık; kol bırakılınca arka tekerler serbest dönmeli.', en: 'Lock nut tight; with the handle released the rear wheels must turn freely.', dur: 4, cam: {part: 'h:equalizer', az: 90, el: -25, d: 0.6}, tool: {kind: 'socket', part: 'h:equalizer', at: [0, -0.03, 0], axis: [0, -1, 0], roll: 90, motion: 'ratchet', amp: 0.5}},
      {tr: 'Yeniden say.', en: 'Count again.', dur: 5, cam: {az: 130, el: 15, d: 0.8}, drive: {park: 1}, count: {to: 13, tr: 'diş', en: 'clicks'}},
      {tr: 'Bırak.', en: 'Release.', dur: 2.5, drive: {park: 0}},
    ],
  },
  'c:pedal': {
    cam: {az: 150, el: 10, d: 0.7},
    steps: [
      {tr: 'Pedal yüksekliği: asfalt kaplamadan pedalın üstüne 151,5 mm (döşemeden 157,5).', en: 'Pedal height: 151.5 mm from the asphalt sheet to the pedal top (157.5 from the floor).', dur: 5, tool: {kind: 'ruler', at: [0.03, -0.3, 0.05], axis: [0, 1, 0], roll: 90}},
      {tr: 'Yanlışsa pedal durdurma cıvatasını ayarla (kilit somunu).', en: 'If wrong, set the pedal stopper bolt (lock nut).', dur: 4, tool: {kind: 'socket', at: [0, 0.14, -0.02], axis: [0, 0, -1], roll: 0, motion: 'ratchet', amp: 0.6}},
      {tr: 'Boşluk: pedala elle direnç hissedene kadar bas: 5–15 mm (LC70 2L-T: 5–10).', en: 'Free play: press the pedal by hand until resistance: 5–15 mm (LC70 2L-T: 5–10).', dur: 5, drive: {clutch: 0.12}, tool: {kind: 'hand', at: [0, -0.16, 0.06], axis: [0, 0.3, 1], motion: 'press', amp: 0.8}},
      {tr: 'İtme çubuğu boşluğu 1,0–5,0 mm: ana silindirdeki çubuğun somunundan ayarlanır.', en: 'Push-rod play 1.0–5.0 mm: set at the push-rod nut on the master cylinder.', dur: 4.5, drive: {clutch: 0}, cam: {part: 'c:masterCylinder', az: 110, el: 20, d: 0.55}, tool: {kind: 'socket', part: 'c:masterCylinder', at: [0, 0, -0.07], axis: [0, 0, -1], roll: 90, motion: 'ratchet', amp: 0.6}},
      {tr: 'Pedalı sonuna kadar bas: çatal çalışma silindirinden tam strok almalı, debriyaj ayrılmalı.', en: 'Press the pedal to the floor: the fork must get the full stroke from the release cylinder, the clutch must free.', dur: 4, cam: {az: 120, el: 5, d: 0.8}, drive: {clutch: 1}},
      {tr: 'Bırak.', en: 'Release.', dur: 2.5, drive: {clutch: 0}},
    ],
  },
  'k:brakePedal': {
    cam: {az: 120, el: 5, d: 0.8},
    steps: [
      {tr: 'Pedal yüksekliği 145–150 mm (asfalt kaplamadan).', en: 'Pedal height 145–150 mm (from the asphalt sheet).', dur: 5, tool: {kind: 'ruler', at: [0.03, -0.3, 0.05], axis: [0, 1, 0], roll: 90}},
      {tr: 'Yanlışsa stop lambası şalterini gevşet, pedal itme çubuğunu çevirerek ayarla; şalteri tekrar ayarla.', en: 'If wrong, loosen the stop lamp switch, set the height at the pedal push rod; reset the switch.', dur: 4.5, tool: {kind: 'socket', at: [0, 0.12, -0.03], axis: [0, 0, -1], roll: 0, motion: 'ratchet', amp: 0.6}},
      {tr: 'Boşluk: motor kapalı, pedala elle direnç hissedene kadar bas: 3–6 mm.', en: 'Free play: engine off, press by hand until resistance: 3–6 mm.', dur: 5, drive: {brake: 0.1}, tool: {kind: 'hand', at: [0, -0.16, 0.06], axis: [0, 0.3, 1], motion: 'press', amp: 0.8}},
      {tr: 'Rezerv mesafe: motor çalışırken 490 N ile bas; pedal ile asfalt arasında 65 mm’den fazla kalmalı.', en: 'Reserve: engine running, press with 490 N; more than 65 mm must remain between pedal and asphalt sheet.', dur: 5, drive: {engine: true, rpm: 750, brake: 0.85}},
      {tr: 'Azsa: hava alma, pabuç ayarı ya da takviye (vakum pompası, hortum).', en: 'Too little: bleeding, shoe adjustment or the booster (vacuum pump, hose).', dur: 4, drive: {brake: 0, engine: false}},
    ],
  },
  'w:FL:nuts': {
    cam: {az: 70, el: 10, d: 0.6},
    steps: [
      {tr: 'Teker yerde, somunlar elle oturmuş. Tork anahtarı 103 N·m (1993 FSM; sonraki Hilux’lar 110/152 ?).', en: 'Wheel on the ground, nuts snug by hand. Torque wrench at 103 N·m (1993 FSM; later Hiluxes 110/152 ?).', dur: 4, tool: {kind: 'torque', at: [-0.03, 0.075, 0], axis: [-1, 0, 0], roll: 180, motion: 'ratchet', amp: 0.4}},
      {tr: 'Yıldız sırasıyla: karşılıklı somunlar, hep aynı torkla.', en: 'In a star pattern: opposite nuts, always the same torque.', dur: 4, tool: {kind: 'torque', at: [-0.03, -0.037, 0.065], axis: [-1, 0, 0], roll: 60, motion: 'ratchet', amp: 0.4}},
      {tr: 'Üçüncü, dördüncü… altı somun.', en: 'Third, fourth… all six.', dur: 4, tool: {kind: 'torque', at: [-0.03, -0.037, -0.065], axis: [-1, 0, 0], roll: 300, motion: 'ratchet', amp: 0.4}},
      {tr: 'Teker sökülmüşse 1.000 km sonra yeniden sık. Lastik 205 R16 C, 16×5,5 jant; basınçlar bulunamadı ?.', en: 'After a wheel has been off, re-torque at 1,000 km. Tyre 205 R16 C on 16×5.5 rims; pressures not found ?.', dur: 4.5},
    ],
  },
  'e:glowPlugs': {
    cam: {az: 100, el: 45, d: 0.45},
    steps: [
      {tr: 'Bujiler emme manifoldunun altında (görüş için manifold kaldırıldı; serviste yerinde kalır). Akü eksi kutbunu ayır.', en: 'The plugs sit under the intake manifold (lifted away for the view; it stays on at the service). Battery negative off.', dur: 4, parts: ['e:intakeManifold', 'k:vacuumHose'], hide: true},
      {tr: 'Bara somunlarını sök, barayı kaldır.', en: 'Bus bar nuts off, bar lifted.', dur: 4.5, parts: ['e:glowPlugs#2,5,8,11', 'e:glowPlugs#12'], axis: [-0.82, 0.57, 0], turn: -3, travel: 0.006, move: [-0.03, 0.02, 0], hide: true, tool: {kind: 'socket', at: [-0.045, 0.03, 0.12], axis: [-0.82, 0.57, 0], roll: 90, motion: 'ratchet', amp: 0.6}},
      {tr: 'Her bujiyi ohmmetreyle ölç: uç ile gövde arası. Sonsuz direnç = kopuk, arızalı.', en: 'Test each plug with an ohmmeter: terminal to body. Infinite resistance means open, failed.', dur: 6, tool: {kind: 'meter', at: [-0.035, 0.025, 0.12], axis: [-0.82, 0.57, 0], roll: 0, motion: 'press', amp: 0.5}},
      {tr: 'Arızalı bujiyi derin lokmayla sök (M10×1,25).', en: 'The failed plug out with a deep socket (M10×1.25).', dur: 5, part: 'e:glowPlugs#0,1', axis: [-0.82, 0.57, 0], turn: -6, travel: 0.05, tool: {kind: 'socket', at: [-0.045, 0.03, 0.12], axis: [-0.82, 0.57, 0], roll: 90, motion: 'ratchet'}},
      {tr: 'Biri arızalanınca dördü birden: Denso DG-648, 11 V, 19850-54120 (19850-54090 da geçer). 10–12 N·m.', en: 'All four when one fails: Denso DG-648, 11 V, 19850-54120 (19850-54090 also fits). 10–12 N·m.', dur: 5, part: 'e:glowPlugs#0,1', axis: [-0.82, 0.57, 0], turn: 6, travel: -0.05, tool: {kind: 'torque', at: [-0.045, 0.03, 0.12], axis: [-0.82, 0.57, 0], roll: 90, motion: 'ratchet', amp: 0.4}},
      {tr: 'Bara ve somunları; akü.', en: 'Bus bar and nuts; battery.', dur: 4, parts: ['e:glowPlugs#2,5,8,11', 'e:glowPlugs#12'], axis: [-0.82, 0.57, 0], turn: 3, travel: -0.006, move: [0.03, -0.02, 0], hide: false, tool: {kind: 'socket', at: [-0.045, 0.03, 0.12], axis: [-0.82, 0.57, 0], roll: 90, motion: 'ratchet', amp: 0.6}},
      {tr: 'Manifold yerinde. Kontak AÇIK: kızdırma lambası yanar, zaman rölesi bujileri 11 V ile ısıtır; sönünce marş.', en: 'Manifold back. Key ON: the glow lamp lights, the timer heats the plugs at 11 V; when it goes out, start.', dur: 5, parts: ['e:intakeManifold', 'k:vacuumHose'], hide: false, drive: {ign: 'ON'}},
    ],
  },
};
export const PROC_KEYS = Object.keys(PROCS);
