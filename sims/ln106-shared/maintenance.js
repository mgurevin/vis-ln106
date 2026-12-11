// Periodic maintenance as one list across the modules, by interval: what the 1996 LN106's schedule asks for at
// 5 000, 10 000, 20 000, 40 000 and 100 000 km, each item pointing at the part on the truck (the drain plug, the
// filter, the fill plug, the grease plug, the belt...). The rows read "interval · action · quantity · grade"; the
// cards of those parts gain a BAKIM line from the MAINT table below (film.js describe). Sources per entry; a '?'
// marks a figure no source gave for the LN106 itself.
import {ENGINE_PARTS} from './engine.js';
import {EXHAUST_PARTS} from './exhaust.js';
import {FLUID_PARTS} from './fluids.js';
import {GEARBOX_PARTS} from './gearbox.js';
import {TRANSFER_PARTS} from './transfer.js';
import {AXLE_PARTS} from './axle.js';
import {WHEEL_PARTS} from './wheelend.js';
import {PROP_PARTS} from './propshaft.js';
import {STEERING_PARTS} from './steering.js';
import {CLUTCH_PARTS} from './clutch.js';
import {PEDAL_PARTS} from './pedals.js';
import {HANDBRAKE_PARTS} from './handbrake.js';
import {SUSP_PARTS} from './suspension.js';

const LISTS = {
  'e:': ENGINE_PARTS,
  'x:': EXHAUST_PARTS,
  'y:': FLUID_PARTS,
  'g:': GEARBOX_PARTS,
  't:': TRANSFER_PARTS,
  'r:': AXLE_PARTS.rear,
  'f:': AXLE_PARTS.front,
  'p:': PROP_PARTS,
  's:': STEERING_PARTS,
  'c:': CLUTCH_PARTS,
  'k:': PEDAL_PARTS,
  'h:': HANDBRAKE_PARTS,
  'u:': SUSP_PARTS,
  'w:FL:': WHEEL_PARTS.front,
  'w:RL:': WHEEL_PARTS.rear,
};
const nameOf = (full) => {
  const pre = full.startsWith('w:') ? full.slice(0, 5) : full.slice(0, 2);
  const list = LISTS[pre];
  const row = list && list.find(([k]) => pre + k === full);
  if (!row) throw new Error(`maintenance.js: no part ${full}`);
  return [row[1], row[2]];
};

// the schedule. No LN106 owner's manual could be read online (December 2026); the intervals come from Toyota's
// own diesel schedules of the same years (the 1986 Land Cruiser diesel schedule, the 1991 LC70 owner's manual
// for the 2L-T, the 1993 Pickup/4Runner FSM of the same N-series chassis) and the 2L/3L/5L engine manual RM520E:
// "(benzer)" marks a figure taken from such an analog, "?" one the sources disagree on or did not give.
// when: the interval label; row: the short list text; tr/en: the card's line; src: where it came from.
const SRC = {
  rm: 'RM520E 2L/3L/5L motor kılavuzu',
  lc86: '1986 Land Cruiser dizel bakım programı (benzer)',
  lc70: '1991 LC70 kılavuzu, 2L-T (benzer)',
  fsm93: '1993 Pickup/4Runner FSM (benzer)',
  nz: 'Toyota NZ dizel servis gerekleri 2023 (yeni motorlar)',
  ex: 'exploroz LN106R yağ konusu (Gregory’s)',
  epc: 'EPC',
  forum: 'forum',
};
const W = {
  each: ['HER SERVİSTE', 'EVERY SERVICE'],
  k6: ['6.000 km / 6 ay', '6,000 km / 6 mo'],
  k12: ['12.000 km / 12 ay', '12,000 km / 12 mo'],
  k24: ['24.000 km / 18–24 ay', '24,000 km / 18–24 mo'],
  k48: ['48.000 km / 36 ay', '48,000 km / 36 mo'],
  k100: ['100.000 km', '100,000 km'],
  adj: ['AYAR DEĞERİ', 'ADJUSTMENT'],
  fail: ['ARIZADA', 'ON FAILURE'],
};
export const MAINT = {
  // every service: levels, the water in the fuel, the hubs
  'y:filterDrain': {when: W.each, row: ['Yakıt filtresinden suyu boşalt', 'Drain the water from the fuel filter'], tr: 'Her serviste ve su ikaz lambası yanınca: boşaltma tapasını 2–2,5 tur gevşet, el pompasına temiz yakıt gelene kadar bas, tapayı elle sık.', en: 'At every service and whenever the water warning lamp lights: loosen the drain plug 2–2.5 turns, work the hand primer until clean fuel runs, hand-tighten the plug.', src: SRC.lc70},
  'y:reserveTank': {when: W.each, row: ['Soğutma suyu seviyesi (yedek depo FULL–LOW)', 'Coolant level (reserve tank FULL–LOW)'], tr: 'Her serviste yedek depoda FULL ile LOW arası; eksiği %50 etilen glikol (Toyota LLC) + demineralize su ile tamamla.', en: 'At every service between FULL and LOW on the reserve tank; top up with 50 % ethylene glycol (Toyota LLC) and demineralised water.', src: SRC.lc70},
  's:psReservoir': {when: W.each, row: ['Hidrolik direksiyon yağı seviyesi · ATF Dexron II', 'Power steering fluid level · ATF Dexron II'], tr: 'Her serviste seviye (motor çalışırken HOT, dururken COLD işaretleri); ATF Dexron II, sistem toplam 0,9 L, pompa 0,3 L.', en: 'Level at every service (HOT marks with the engine running, COLD with it off); ATF Dexron II, 0.9 L in the system, 0.3 L in the pump.', src: SRC.fsm93},
  'k:brakeReservoir': {when: W.each, row: ['Fren hidroliği seviyesi · DOT 3 · 2 yılda değiştir', 'Brake fluid level · DOT 3 · renew every 2 years'], tr: 'Her serviste seviye; SAE J1703 / DOT 3. Değişim: 30.000 km ya da 2 yıl (Toyota NZ, yeni araçlar ?).', en: 'Level at every service; SAE J1703 / DOT 3. Renew at 30,000 km or 2 years (Toyota NZ, newer vehicles ?).', src: SRC.fsm93 + ' · ' + SRC.nz},
  'c:reservoir': {when: W.each, row: ['Debriyaj hidroliği seviyesi · DOT 3', 'Clutch fluid level · DOT 3'], tr: 'Her serviste seviye; fren hidroliğiyle aynı sıvı, SAE J1703 / DOT 3; fren hidroliğiyle birlikte 2 yılda yenile (?).', en: 'Level at every service; the same fluid as the brakes, SAE J1703 / DOT 3; renew with the brake fluid every 2 years (?).', src: SRC.fsm93},
  'w:FL:lockBody': {when: W.each, row: ['Serbest poyralar: her ay en az 16 km KİLİTLİ sür', 'Free-wheel hubs: drive ≥16 km LOCKed each month'], tr: 'Her ay en az 16 km poyralar KİLİTLİ sürülür (ön aks ve şaft yağlansın diye); rulman bakımında söküp temizle, lityum gres (NLGI 2 ?). Gövde cıvataları 31 N·m, kapak 10 N·m.', en: 'Drive at least 16 km each month with the hubs LOCKed (so the front axle and shaft get oiled); strip, clean and grease at the bearing repack, lithium grease (NLGI 2 ?). Body bolts 31 N·m, cover 10 N·m.', src: SRC.lc70 + ' · ' + SRC.fsm93},
  // 6 000 km
  'e:engineOil': {when: W.k6, row: ['Motor yağını değiştir · 5,8 L filtreyle · API CD 20W-40', 'Change the engine oil · 5.8 L with filter · API CD 20W-40'], tr: '6.000 km ya da 6 ayda bir (ağır kullanımda 3.000 km / 3 ay) sıcak motorda karter tapasından boşalt; filtreyle 5,8 L (2L-T/3L kılavuz eki; bir forum 4×4 karteri için 5,3 L, bir site 6,1 L der ?); API CD ya da üstü, SAE 20W-40, bugün 15W-40 CF yaygın. Yeni yağı çubuğun FULL çizgisine kadar koy.', en: 'Every 6,000 km or 6 months (3,000 km / 3 months in severe use), drained hot at the sump plug; 5.8 L with the filter (the 2L-T/3L supplement; a forum says 5.3 L for the 4×4 sump, a site 6.1 L ?); API CD or better, SAE 20W-40, 15W-40 CF today. Fill to the dipstick\u2019s FULL line.', src: SRC.rm + ' · ' + SRC.lc86 + ' · ' + SRC.ex},
  'e:oilDrain': {when: W.k6, row: ['Karter tapasını aç, pulunu yenile', 'Open the sump plug, renew its gasket'], tr: 'Yağ değişiminde tapa ve alüminyum pul; tapayı sıkarken pulu her seferinde yenile.', en: 'At the oil change the plug and its aluminium gasket; renew the gasket each time.', src: SRC.rm},
  // 12 000 km
  'e:oilFilter': {when: W.k12, row: ['Yağ filtresini değiştir · 90915-30002', 'Renew the oil filter · 90915-30002'], tr: '12.000 km ya da 12 ayda bir (ağır kullanımda her yağ değişiminde, 6.000 km); vidalı kartuş 90915-30002 (3L EPC; 90915-40002 de geçer). Contasını yağla, elle sık.', en: 'Every 12,000 km or 12 months (every oil change, 6,000 km, in severe use); spin-on cartridge 90915-30002 (3L EPC; 90915-40002 also fits). Oil the seal, hand-tighten.', src: SRC.lc86 + ' · ' + SRC.epc},
  // 24 000 km
  'x:airElement': {when: W.k24, row: ['Hava filtresi elemanı: kontrol, içten üfle · 48.000 km’de değiştir', 'Air cleaner element: inspect, blow from inside · renew at 48,000 km'], tr: '24.000 km’de söküp içten dışa basınçlı havayla üfle (yıkama, yağlama yok); 48.000 km ya da 36 ayda değiştir (Toyota NZ: her 15.000 km kontrol, 75.000 km değişim).', en: 'At 24,000 km take it out and blow it from the inside out (no washing or oiling); renew at 48,000 km or 36 months (Toyota NZ: inspect every 15,000 km, renew at 75,000 km).', src: SRC.lc86 + ' · ' + SRC.lc70},
  'e:camCover': {when: W.k24, row: ['Supap ayarı SOĞUK: emme 0,20–0,30 · egzoz 0,40–0,50 mm', 'Valve clearance COLD: intake 0.20–0.30 · exhaust 0.40–0.50 mm'], tr: '24.000 km ya da 18 ayda bir (bir kaynakta en geç 30.000 km) kapak altındaki supap boşlukları soğuk motorda: emme 0,20–0,30 mm, egzoz 0,40–0,50 mm (2L/3L/5L); ayar şimli iticilerle.', en: 'Every 24,000 km or 18 months (one source: 30,000 km at most) the clearances under the cover, engine cold: intake 0.20–0.30 mm, exhaust 0.40–0.50 mm (2L/3L/5L); adjusted with shimmed lifters.', src: SRC.rm + ' · ' + SRC.lc86},
  'e:vBelt': {when: W.k24, row: ['V kayışları: gerginlik ve çatlak kontrolü · 48.000 km’de değiştir', 'V-belts: tension and cracks · renew at 48,000 km'], tr: '24.000 km’de gerginlik ve çatlak kontrolü, 48.000 km ya da 36 ayda değiştir. 3L için sehim değeri bulunamadı ?; 2L-T’de 98 N’da kullanılmış kayış 10–14 mm (alternatör), 17–21 (pompa), 10–15 (klima).', en: 'Tension and cracks at 24,000 km, renew at 48,000 km or 36 months. No 3L deflection figure found ?; the 2L-T quotes 10–14 mm (alternator), 17–21 (pump), 10–15 (A/C) at 98 N for a used belt.', src: SRC.lc86 + ' · ' + SRC.lc70},
  'w:FL:knucklePlug': {when: W.k24, row: ['Aks başı küresine gres · moly lityum NLGI 2 · gresörlük yok', 'Knuckle swivel grease · moly lithium NLGI 2 · no nipple'], tr: '24.000 km ya da 18 ayda bir bu tapadan küreye molibden disülfürlü lityum gres (NLGI 2) basılır; kingpin yataklarının gresörlüğü yoktur, küre dolgusu onları da besler. Kingpin kapak cıvataları ~96 N·m (forum ?).', en: 'Every 24,000 km or 18 months moly lithium grease (NLGI 2) goes into the swivel through this plug; the kingpin bearings have no nipples, the swivel charge feeds them. Kingpin cap bolts ~96 N·m (forum ?).', src: SRC.lc86 + ' · ' + SRC.fsm93 + ' · ' + SRC.forum},
  'p:uj1': {when: W.k24, row: ['Şaft istavrozları: gresörlükten lityum gres (12.000 km ağır)', 'Propshaft spiders: lithium grease at the nipples (12,000 km severe)'], tr: '24.000 km ya da 24 ayda bir (ağır kullanımda 12.000 km / 12 ay) kap ucundaki gresörlükten lityum gres NLGI 2, yeni gres dört kaptan çıkana kadar; suda geçişten sonra 24 saat içinde yeniden. Flanş cıvataları 74 N·m.', en: 'Every 24,000 km or 24 months (12,000 km / 12 months in severe use) lithium NLGI 2 at the nipple on the cap end until fresh grease shows at all four caps; again within 24 h after wading. Flange bolts 74 N·m.', src: SRC.fsm93 + ' · ' + SRC.lc86},
  'p:sleeveYoke': {when: W.k24, row: ['Kayar mafsal gresörlüğü', 'Slip-joint nipple'], tr: 'İstavrozlarla aynı aralıkta kayar mafsalın gresörlüğünden lityum gres; fazlasını körükten taşırmadan.', en: 'At the spiders’ interval, lithium grease at the slip joint’s nipple without forcing it past the boot.', src: SRC.fsm93},
  'p:fuj1': {when: W.k24, row: ['Ön şaft istavrozları', 'Front shaft spiders'], tr: 'Arka şaftla aynı: 24.000 km / 24 ay (12.000 ağır), kap ucu gresörlükleri.', en: 'As the rear shaft: 24,000 km / 24 months (12,000 severe), the cap-end nipples.', src: SRC.fsm93},
  'p:fSleeveYoke': {when: W.k24, row: ['Ön şaft kayar mafsalı', 'Front shaft slip joint'], tr: 'Arka şaftın kayar mafsalıyla aynı.', en: 'As the rear shaft’s slip joint.', src: SRC.fsm93},
  's:tieRodEnds': {when: W.k24, row: ['Rot başları: boşluk ve körük kontrolü', 'Tie rod ends: play and boots'], tr: '24 ayda (12 ay ağır) rot ve çekme kolu başlarında boşluk, yırtık körük; gresörlük olup olmadığı doğrulanmadı ?.', en: 'Every 24 months (12 severe) play and torn boots at the tie rod and drag link ends; whether they carry nipples is unverified ?.', src: SRC.fsm93},
  's:gearBox': {when: W.k24, row: ['Direksiyon kutusu: sızıntı · simit boşluğu < 40 mm', 'Steering gear: leaks · wheel play < 40 mm'], tr: '24 ayda sızıntı ve bağlantı kontrolü; kutu yağı 400 cc API GL-4 SAE 90 (hidrolik kutuda ATF ile ortak değildir ?); simit boşluğu düz konumda 40 mm’yi geçmemeli.', en: 'Every 24 months leaks and mountings; gear oil 400 cc API GL-4 SAE 90 (not shared with the ATF on the power gear ?); wheel free play under 40 mm straight ahead.', src: SRC.fsm93 + ' · ' + SRC.lc70},
  'w:FL:pads': {when: W.k24, row: ['Fren balataları: kalınlık · sınır 1,0 mm', 'Brake pads: thickness · limit 1.0 mm'], tr: '24 ayda (12 ay ağır; Toyota NZ: her 15.000 km) balata kalınlığı: yeni 9,5 mm, sınır 1,0 mm; disk Ø302.', en: 'Every 24 months (12 severe; Toyota NZ: every 15,000 km) pad thickness: new 9.5 mm, limit 1.0 mm; disc Ø302.', src: SRC.fsm93 + ' · ' + SRC.nz},
  'w:RL:shoes': {when: W.k24, row: ['Arka pabuçlar: balata · sınır 1,0 mm · kampana Ø295', 'Rear shoes: lining · limit 1.0 mm · drum Ø295'], tr: 'Balatalarla aynı aralıkta kampanayı söküp balata kalınlığı: yeni 6,0 mm, sınır 1,0 mm; kampana Ø295 (sınır 297 ?), ayar mekanizması ve çekişi.', en: 'At the pads’ interval, the drum off: lining new 6.0 mm, limit 1.0 mm; drum Ø295 (limit 297 ?), the adjuster and the pull.', src: SRC.fsm93},
  'f:fillPlug': {when: W.k24, row: ['Ön diferansiyel yağı: seviye · 2,3 L GL-5 SAE 90 (48.000 km’de değiştir)', 'Front diff oil: level · 2.3 L GL-5 SAE 90 (renew at 48,000 km)'], tr: '24 ayda seviye (delikten 0–5 mm aşağı), ağır kullanımda 48.000 km’de değiştir (Toyota NZ: 30.000 km); 2,3 L hipoid API GL-5 SAE 90 (−18 °C altında 80W-90); boşaltma tapası 49 N·m.', en: 'Level every 24 months (0–5 mm below the hole), renewed at 48,000 km in severe use (Toyota NZ: 30,000 km); 2.3 L hypoid API GL-5 SAE 90 (80W-90 below −18 °C); drain plug 49 N·m.', src: SRC.fsm93 + ' · ' + SRC.ex},
  'r:fillPlug': {when: W.k24, row: ['Arka diferansiyel yağı: seviye · 2,2 L GL-5 SAE 90', 'Rear diff oil: level · 2.2 L GL-5 SAE 90'], tr: 'Öndeki gibi: 24 ayda seviye, 48.000 km’de değiştir; 2,2 L hipoid GL-5 SAE 90; tapalar 24 mm altıgen.', en: 'As the front: level every 24 months, renew at 48,000 km; 2.2 L hypoid GL-5 SAE 90; 24 mm hex plugs.', src: SRC.fsm93},
  // 48 000 km
  'y:fuelFilter': {when: W.k48, row: ['Yakıt filtresi kartuşunu değiştir · 23303-64010', 'Renew the fuel filter cartridge · 23303-64010'], tr: '48.000 km ya da 36 ayda (Toyota NZ: 30.000 km ya da su lambası yanınca) kapağın altındaki kartuş; kapakta el pompası, altında su seviye şalteri. Değişimden sonra el pompasıyla havasını al.', en: 'Every 48,000 km or 36 months (Toyota NZ: 30,000 km or when the water lamp lights) the cartridge under the head; the head carries the hand primer, the bowl the water-level switch. Prime after the change.', src: SRC.lc86 + ' · ' + SRC.nz + ' · ' + SRC.epc},
  'g:fillPlug': {when: W.k48, row: ['Şanzıman yağı: seviye tapa deliğine kadar · 75W-90 GL-4 · 3,9 L ?', 'Gearbox oil: level to the plug hole · 75W-90 GL-4 · 3.9 L ?'], tr: '48.000 km ya da 24 ayda seviye, ağır kullanımda değiştir (Toyota NZ: 90.000 km); API GL-4 ya da GL-5 SAE 75W-90; miktar 4×4 G52 için 3,9 L (bir kaynakta 2,2 L: çelişki ?), ölçü tapa deliğinin altı.', en: 'Level every 48,000 km or 24 months, renewed in severe use (Toyota NZ: 90,000 km); API GL-4 or GL-5 SAE 75W-90; 3.9 L for the 4×4 G52 (2.2 L in one source: conflict ?), the measure is the hole’s lower edge.', src: SRC.fsm93 + ' · ' + SRC.ex},
  't:fillPlug': {when: W.k48, row: ['Transfer yağı: seviye · 1,6 L 75W-90 GL-4', 'Transfer oil: level · 1.6 L 75W-90 GL-4'], tr: 'Şanzımanla aynı aralık (Toyota NZ: 45.000 km); RF1A 1,6 L API GL-4/GL-5 SAE 75W-90, tapa deliğine kadar.', en: 'At the gearbox’s interval (Toyota NZ: 45,000 km); RF1A 1.6 L API GL-4/GL-5 SAE 75W-90, to the plug hole.', src: SRC.fsm93 + ' · ' + SRC.ex},
  'w:FL:bearingOut': {when: W.k48, row: ['Ön teker rulmanları: sök, temizle, gresle · lityum NLGI 2', 'Front wheel bearings: strip, clean, repack · lithium NLGI 2'], tr: '48.000 km ya da 36 ayda poyrayı söküp iç ve dış konik rulmanları temizle, lityum gres NLGI 2 ile doldur; ayar somunu ön yük, kilit somunu 47 N·m; serbest poyra aynı anda bakılır.', en: 'Every 48,000 km or 36 months the hub off, inner and outer taper bearings cleaned and packed with lithium NLGI 2; preload at the adjusting nut, lock nut 47 N·m; the free-wheel hub is done at the same time.', src: SRC.fsm93 + ' · ' + SRC.lc86},
  'y:coolant': {when: W.k48, row: ['Soğutma suyunu değiştir · 9,5 L ? · %50 Toyota LLC', 'Renew the coolant · 9.5 L ? · 50 % Toyota LLC'], tr: 'İlk 96.000 km / 72 ay, sonra 48.000 km / 36 ayda bir (1993 FSM: 72.000/36 sonra 48.000/24); radyatör ve blok tapasından boşalt; %50 etilen glikol (Toyota LLC) + demineralize su; kapasite 9,5 L (LN105 alıntısı, doğrulanmadı ?).', en: 'First at 96,000 km / 72 months, then every 48,000 km / 36 months (1993 FSM: 72,000/36 then 48,000/24); drained at the radiator and the block plug; 50 % ethylene glycol (Toyota LLC) and demineralised water; 9.5 L (an LN105 quote, unverified ?).', src: SRC.lc86 + ' · ' + SRC.fsm93},
  // 100 000 km
  'e:timingBelt': {when: W.k100, row: ['Triger kayışı: değiştir (gösterge ikazı) · kam mili VE enjeksiyon pompası', 'Timing belt: renew (dash warning) · camshaft AND injection pump'], tr: '100.000 km’de (göstergedeki kayış ikaz lambası ve sıfırlanan sayaç); kayış kam milini ve enjeksiyon pompasını birlikte çevirir, gergi No.1 avare makara yaylı (yay 53–59 N @ 52,1 mm), No.2 sabit; işaretler: krank oluğu–ibre, kam kasnağı–No.2 kapak, pompa kasnağı–kayış kutusu. Krank cıvatası 235 N·m, kam kasnağı 98, pompa kasnağı 64, avareler 44. Takım: Gates TCK835A.', en: 'At 100,000 km (the belt warning lamp and its resettable counter); the belt drives the camshaft and the injection pump together, the No.1 idler is the spring tensioner (53–59 N at 52.1 mm), No.2 fixed; marks: crank groove to pointer, cam pulley to the No.2 cover, pump pulley to the belt case. Crank bolt 235 N·m, cam pulley 98, pump pulley 64, idlers 44. Kit: Gates TCK835A.', src: SRC.rm + ' · ' + SRC.lc70},
  'e:injPump': {when: W.k100, row: ['Enjeksiyon avansı: kayış değişiminde kontrol · 0,54–0,66 mm (ACSD’li)', 'Injection timing: check at the belt change · 0.54–0.66 mm (with ACSD)'], tr: 'Kayış değişiminde avans: pompa pistonunun ÜÖN’deki stroku ACSD’li 3L için 0,54–0,66 mm (ACSD’siz 0,84–0,96), ayar pompayı eğerek; rölanti 650–750 d/dk (düz vites); yakıt sırası 1-3-4-2.', en: 'Timing at the belt change: the pump plunger’s stroke at TDC 0.54–0.66 mm for the 3L with ACSD (0.84–0.96 without), set by tilting the pump; idle 650–750 rpm (M/T); order 1-3-4-2.', src: SRC.rm},
  // adjustments and on failure
  'h:lever': {when: W.adj, row: ['El freni: 11–17 diş', 'Parking brake: 11–17 clicks'], tr: '4×4 için kol 11–17 diş (1993 FSM; LC70 kılavuzu 200 N’da 7–9 diş der ?); ayar dengeleyicideki somunlardan.', en: '11–17 clicks on the lever for the 4×4 (1993 FSM; the LC70 manual says 7–9 at 200 N ?); set at the equalizer nuts.', src: SRC.fsm93},
  'c:pedal': {when: W.adj, row: ['Debriyaj pedalı: yükseklik 151,5 mm · boşluk 5–15 mm', 'Clutch pedal: height 151.5 mm · free play 5–15 mm'], tr: 'Pedal yüksekliği 151,5 mm (asfalt kaplamadan; döşemeden 157,5), itme çubuğu boşluğu 1,0–5,0 mm, pedal boşluğu 5–15 mm (LC70 2L-T: 5–10).', en: 'Pedal height 151.5 mm (from the asphalt sheet; 157.5 from the floor), push-rod play 1.0–5.0 mm, free play 5–15 mm (LC70 2L-T: 5–10).', src: SRC.fsm93},
  'k:brakePedal': {when: W.adj, row: ['Fren pedalı: yükseklik 145–150 mm · boşluk 3–6 mm', 'Brake pedal: height 145–150 mm · free play 3–6 mm'], tr: 'Pedal yüksekliği 145–150 mm, boşluk 3–6 mm, 490 N’da rezerv mesafe 65 mm’den fazla.', en: 'Pedal height 145–150 mm, free play 3–6 mm, reserve over 65 mm at 490 N.', src: SRC.fsm93},
  'w:FL:nuts': {when: W.adj, row: ['Bijonlar 103 N·m · 1.000 km sonra tekrar sık', 'Wheel nuts 103 N·m · re-torque after 1,000 km'], tr: 'Bijon torku 103 N·m (1993 FSM; sonraki Hilux’lar 110/152 N·m ?); tekerlek sökülünce 1.000 km sonra yeniden sık. Lastik 205 R16 C, 16×5,5 jant; basınçlar bulunamadı ?.', en: 'Wheel nut torque 103 N·m (1993 FSM; later Hiluxes 110/152 N·m ?); re-torque 1,000 km after a wheel is off. Tyre 205 R16 C on 16×5.5 rims; pressures not found ?.', src: SRC.fsm93},
  'e:glowPlugs': {when: W.fail, row: ['Kızdırma bujileri: arızada · 11 V DG-648 · 19850-54120', 'Glow plugs: on failure · 11 V DG-648 · 19850-54120'], tr: 'Periyodik değişim yok; biri arızalanınca dördü: Denso DG-648, 11 V, M10×1,25, 19850-54120 (3L EPC; 19850-54090 da geçer), 10–12 N·m.', en: 'No periodic change; all four when one fails: Denso DG-648, 11 V, M10×1.25, 19850-54120 (3L EPC; 19850-54090 also fits), 10–12 N·m.', src: SRC.epc},
};

// the rows in the schedule's order
export const MAINT_ROWS = Object.keys(MAINT);
for (const k of MAINT_ROWS) nameOf(k); // every key must name a part

export const MAINT_PARTS = MAINT_ROWS.map((k) => {
  const m = MAINT[k];
  return [k, `${m.when[0]} · ${m.row[0]}`, `${m.when[1]} · ${m.row[1]}`];
});
export const MAINT_KEYS = MAINT_PARTS.map(([k]) => k);

// the capacities the sub-line quotes
export const MAINT_SPEC = {oil: '5,8', gearbox: '3,9 ?', transfer: '1,6', frontDiff: '2,3', rearDiff: '2,2', coolant: '9,5 ?', ps: '0,9'};
export const MAINT_SUB = ['MOTOR YAĞI 5,8 L · ŞANZIMAN 3,9 L ? · TRANSFER 1,6 L · DİF ÖN 2,3 / ARKA 2,2 L · SOĞUTMA 9,5 L ? · ARALIKLAR TOYOTA 86–93 PROGRAMLARINDAN (BENZER)', 'ENGINE OIL 5.8 L · GEARBOX 3.9 L ? · TRANSFER 1.6 L · DIFFS FRONT 2.3 / REAR 2.2 L · COOLANT 9.5 L ? · INTERVALS FROM TOYOTA’S 1986–93 SCHEDULES (ANALOGS)'];
