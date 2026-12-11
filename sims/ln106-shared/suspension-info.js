// What each suspension part (suspension.js, u:) does and the numbers known for it. EPC numbers are from the Toyota EPC
// (partsouq mirror, catalogue TOYOTA202608, LN106-PRMRS rows at 1995-08 and 1997-08, groups 4803 front and 4804 rear,
// read December 2026): "doğrulandı / verified" = the row is noted LN106,RN105,YN106 (LHD included) or confirmed for
// LN106L; "?" = the row is noted LN106..RHD, so the LHD truck's own number was not seen. Leaf counts (front 5, rear 7)
// and the spring-over-axle layout are the EPC's; eye-to-eye lengths, the shocks' lean and the torque rod's side are the model's.
const v = (tr, en) => ({tr, en});

export const SU_INFO = {
  'u:fMainLeaf': {
    tr: 'Ön ana yaprak (No.1): paketin en üstteki ve en uzun yaprağı, iki ucu göz olarak kıvrılmıştır; öndeki göz sabit askıya, arkadaki küpeye pimlenir. Yük bu yaprak üzerinden şasiye geçer; kırılırsa aks şasiye göre yer değiştirir. Yay aksın ÜSTÜNDE durur: paket borunun üstündeki oturağa oturur, U cıvatalar paketin üstünden dolanıp borunun altındaki destek oturağını sıkar.',
    en: 'Front main leaf (No.1): the pack\'s top and longest leaf, both ends rolled into eyes; the front eye pins to the fixed hanger, the rear to the shackle. The load reaches the frame through this leaf; if it breaks the axle shifts under the frame. The spring sits OVER the axle: the pack rests on the perch on the tube\'s top and the U-bolts loop over the pack to clamp the support seat under the tube.',
    pn: v('yay komple sol 48120-35120 (5 yaprak, LN106L-PRMRS doğrulandı) · sağ 48110-35230 (?) · No.1 yaprak 48111-35210 sol / 48111-35230 sağ (?)', 'spring assy LH 48120-35120 (5-leaf, LN106L-PRMRS verified) · RH 48110-35230 (?) · leaf No.1 48111-35210 LH / 48111-35230 RH (?)'),
  },
  'u:fLeaves': {
    tr: 'Ön alt yapraklar No.2–5: ana yaprağın altına kademeli kısalan dört yaprak; yük arttıkça birlikte eğilip yay katılığını paylaşırlar. En kısası aks oturağına oturur. EPC paketi "5 yaprak" olarak verir; yardımcı yaprak yoktur.',
    en: 'Front shorter leaves No.2–5: four leaves stepping shorter under the main leaf; as the load rises they bend together and share the spring rate. The shortest rests on the perch. The EPC lists the pack as "5-leaf"; there is no helper leaf.',
    pn: v('No.2 48102-35210 · No.3 48105-35210 (doğrulandı) · No.4 48114-35210 · No.5 48104-35210 (sol; sağ -35230 serisi, ?)', 'No.2 48102-35210 · No.3 48105-35210 (verified) · No.4 48114-35210 · No.5 48104-35210 (LH; RH the -35230 series, ?)'),
  },
  'u:fClips': {
    tr: 'Yaprak kelepçeleri paketi yanlardan sarar, yaprakların yana kaymasını ve geri yaylanmada ayrılmasını önler; yaprak uçları arasındaki susturucu pedler gıcırtıyı keser. Merkez cıvatası paketi ortasından geçer; başı aks oturağındaki deliğe oturup yayı aks üzerinde konumlar. EPC ön kelepçeyi ayrı satır olarak vermez.',
    en: 'The leaf clips wrap the pack, keeping the leaves from spreading sideways or parting on rebound; the silencer pads between the leaf ends stop the squeak. The centre bolt runs through the stack; its head seats in the perch\'s hole and locates the spring on the axle. The EPC lists no separate front clip row.',
    pn: v('merkez cıvatası 48247-35440, 2× · susturucu 48252-26070, 4× (doğrulandı)', 'centre bolt 48247-35440, 2× · silencer 48252-26070, 4× (verified)'),
  },
  'u:fBushes': {
    tr: 'Göz burçları: yay gözü ile askı ve küpe pimleri arasındaki kauçuk burçlar; yayın her eğilmesinde gözün pim üzerinde dönmesini sessiz ve yağsız sağlar. Eskidiğinde gıcırtı ve direksiyonda belirsizlik verir.',
    en: 'Eye bushings: the rubber between the spring eye and the hanger and shackle pins; they let the eye turn on the pin with every deflection without noise or grease. Worn, they squeak and loosen the steering feel.',
    pn: v('askı pim burcu 90385-18046, 4× · küpe burçları 90385-18007 (56 mm) 4× ve 90385-18046 (36 mm) 4× (doğrulandı; hangisi şasi / göz tarafı, ?)', 'hanger pin bush 90385-18046, 4× · shackle bushes 90385-18007 (56 mm) 4× & 90385-18046 (36 mm) 4× (verified; which is frame / eye side, ?)'),
  },
  'u:fHanger': {
    tr: 'Sabit askı: şasi kirişine cıvatalı braket ve içinden geçen pim takımı; yayın ön gözünü sabit bir noktaya bağlar. Aksı boyuna konumlayan göz budur: fren ve tahrik kuvvetleri buradan şasiye geçer.',
    en: 'Fixed hanger: the bracket bolted to the rail and the pin kit through it, holding the spring\'s front eye at a fixed point. This eye locates the axle fore-and-aft: braking and drive forces reach the frame here.',
    pn: v('askı braketi 48411-35040 (sağ 48411 / sol 48412, her yanda 1) · pim takımı 04484-35060, 2× (doğrulandı)', 'hanger bracket 48411-35040 (RH 48411 / LH 48412, one a side) · pin kit 04484-35060, 2× (verified)'),
  },
  'u:fShackle': {
    tr: 'Küpe: iki plaka ve iki pim; yayın arka gözünü şasiye sallanır biçimde bağlar. Yay eğildikçe gözler arası uzunluk değişir, küpe bu farkı sallanarak karşılar. Pimler burçlu; EPC takımı plaka, pim ve burçlarıyla verir.',
    en: 'Shackle: two plates and two pins hanging the spring\'s rear eye so it can swing. As the spring flexes the eye-to-eye length changes and the shackle swings to take it up. The pins run in bushings; the EPC lists the kit with plates, pins and bushes.',
    pn: v('küpe takımı 04481-35050, 2× (doğrulandı)', 'shackle kit 04481-35050, 2× (verified)'),
  },
  'u:fPerch': {
    tr: 'Yay oturağı: ön aks borusunun üstüne kaynaklı yastık; merkez cıvatasının başı buradaki deliğe oturur. Ön yay aksın üstünde olduğundan oturak yukarı bakar; kaster açısı oturağın eğimiyle verilir. Aks gövdesinin parçasıdır, ayrı satırı yoktur.',
    en: 'Spring perch: the pad welded on top of the front axle tube; the centre bolt\'s head seats in its hole. With the spring over the axle the perch faces up; the caster angle is set by the perch\'s tilt. It is part of the housing, with no row of its own.',
    pn: v('aks gövdesine kaynaklı (4303 grubu, satırı yok)', 'welded to the housing (group 4303, no row)'),
  },
  'u:fUBolts': {
    tr: 'U cıvatalar: her yayda iki adet, biri borunun önünde biri arkasında, paketin üstünden dolanıp borunun altındaki destek oturağından geçer; sekiz somun oturağı yaya, yayı borunun üstündeki oturağa sıkar. Aksı yaya bağlayan tek şey bunlardır; gevşerse aks yay üzerinde kayar. İki boy: 155 ve 190 mm.',
    en: 'U-bolts: two per spring, one ahead of the tube and one behind, looping over the pack and through the support seat under the tube; eight nuts clamp the seat to the spring and the spring to the perch. They are all that holds the axle to the spring; loose, the axle walks on the spring. Two lengths: 155 and 190 mm.',
    pn: v('90117-14008 (155 mm) 2× · 90117-14011 (190 mm) 2× · somun 94115-51400 8× · pul 90201-15012 8× (doğrulandı; 1985 kılavuzu 123 N·m)', '90117-14008 (155 mm) 2× · 90117-14011 (190 mm) 2× · nut 94115-51400 8× · washer 90201-15012 8× (verified; 1985 manual 123 N·m)'),
  },
  'u:fPlate': {
    tr: 'Yay destek oturağı ("U cıvata plakası"): aks borusunun ALTINDA, U cıvataların geçtiği dökme plaka; dış arka köşesindeki kulak amortisörün alt gözünü taşır. Plaka yayı borunun altından sıkarak yayın ortasını aksa sabitler.',
    en: 'Spring support seat ("U-bolt plate"): the cast plate UNDER the axle tube the U-bolts pass through; the ear at its outer rear corner carries the shock\'s lower eye. Clamping from under the tube, it pins the spring\'s centre to the axle.',
    pn: v('48471-35010 sağ / 48472-35020 sol (doğrulandı)', '48471-35010 RH / 48472-35020 LH (verified)'),
  },
  'u:fShocks': {
    tr: 'Ön amortisörler: çift etkili teleskopik; alt gözü destek oturağının kulağında (aksın altında), üst gözü şasi yanındaki brakette, aksın arkasında eğik dururlar. Yayın salınımını yağın orifislerden geçişiyle söndürürler; yay yükü taşır, amortisör taşımaz. Eğim açısı bulunamadı; model aksın hemen arkasına koyar.',
    en: 'Front shocks: double-acting telescopic; the lower eye on the support seat\'s ear (under the axle), the upper on the bracket on the rail\'s side, leaning behind the axle. They damp the spring\'s oscillation by forcing oil through orifices; the spring carries the load, the shock never does. The lean angle was not found; the model puts them just behind the axle.',
    pn: v('48511-39665 → 48511-39666 (1996-07\'den) sağ=sol (doğrulandı) · alt göz 95 N·m, üst 25 N·m · KYB Excel-G; 1979–85 yaprak yaylı Pickup\'ın KYB 344054\'ü 425/260 mm (çapraz referans ?) · dinlenmede bağlantı mesafesi ~368 mm (2,5 inç kaldırılmış bir LN106\'nın 432 mm\'sinden türetildi ?)', '48511-39665 → 48511-39666 (from 1996-07) RH=LH (verified) · lower eye 95 N·m, upper 25 N·m · KYB Excel-G; the 1979–85 leaf-front Pickup\'s KYB 344054 is 425/260 mm (cross-reference ?) · ~368 mm mount to mount at rest (a 2.5 in lifted LN106\'s 432 mm less its lift, ?)'),
  },
  'u:fShockMounts': {
    tr: 'Amortisör üst braketleri: şasi kirişinin dışına cıvatalı braket ve pim tipi üst bağlantı; amortisörün üst gözü kauçuk yastıklar ve pullar arasında sıkılır. Yastık eskidiğinde takırtı buradan gelir.',
    en: 'Shock upper brackets: the bracket bolted to the rail\'s outer face with a pin-type upper mount; the shock\'s upper eye is clamped between rubber cushions and retainers. A worn cushion knocks here.',
    pn: v('braket 48501-35020 sağ / 48502-35020 sol · yastık 90948-01003 4× · pul No.1 90948-02131 4× · pul No.2 90948-02087 2× (doğrulandı)', 'bracket 48501-35020 RH / 48502-35020 LH · cushion 90948-01003 4× · retainer No.1 90948-02131 4× · retainer No.2 90948-02087 2× (verified)'),
  },
  'u:fBumpStops': {
    tr: 'Takozlar: No.1 yay paketinin üstünde U cıvataların yanında duran uzun kauçuk blok (şasi kirişinin altına vurur), No.2 şasi kirişine amortisör braketinin yanında cıvatalı küçük tampon. Yay dibe vurduğunda aks şasiye değil takoza çarpar. No.1 plakasıyla yaklaşık 75 mm yüksektir (yedek parça ölçüsü, ?); kiriş altına boşluğu modelde ~38 mm — stok ölçü bulunamadı, bir sahibin kaldırılmış aracından türetilen ~100 mm yay üstü–kiriş altı mesafesi esas alındı (?).',
    en: 'Bump stops: No.1 is the tall rubber block on the pack beside the U-bolts (it strikes the rail\'s underside), No.2 a small bumper bolted to the rail near the shock bracket. When the spring bottoms the axle meets the stop, not the frame. No.1 stands about 75 mm with its plate (an aftermarket copy\'s size, ?); its clearance under the rail is ~38 mm in the model — no stock figure was found, an owner\'s lifted-truck measurement gives ~100 mm from the spring top to the rail (derived, ?).',
    pn: v('No.1 48304-35100 sağ / 48304-35110 sol · No.2 48305-27010, 2× (doğrulandı)', 'No.1 48304-35100 RH / 48304-35110 LH · No.2 48305-27010, 2× (verified)'),
  },
  'u:tRod': {
    tr: 'Tork çubuğu: iki ucunda preslenmiş burçlu tek bir çubuk, aks gövdesindeki braketten şasi braketine. Frende ve kalkışta aksın yay üzerinde dönmesine (sargı, "axle wrap") karşı koyar; ön viraj demiri bu araçta YOKTUR (EPC: tüm demir, burç, braket ve bağlantı satırları "uygulanmaz"). Çubuğun yanı ve boyu modelindir (EPC tek çubuk verir, yan belirtmez).',
    en: 'Torque rod: a single rod with bushes pressed into both ends, from the bracket on the axle housing to a frame bracket. It resists the axle winding up on the spring under braking and drive; there is NO front stabilizer bar on this vehicle (EPC: every bar, bush, bracket and link row "does not apply"). The rod\'s side and length are the model\'s (the EPC lists one rod and no side).',
    pn: v('çubuk 48760-35020, 1× · burç 48725-35010, 2× (doğrulandı; 1985 kılavuzu 142 N·m)', 'rod 48760-35020, 1× · bush 48725-35010, 2× (verified; 1985 manual 142 N·m)'),
  },
  'u:tRodBrackets': {
    tr: 'Tork çubuğu braketleri: aks gövdesinin üstündeki kulaklı braket ve şasi kirişinin iç yüzündeki braket; çubuğun gözleri 16 mm cıvatalarla bunlara bağlanır.',
    en: 'Torque rod brackets: the eared bracket on the axle housing\'s top and the bracket on the rail\'s inner face; the rod\'s eyes bolt to them with 16 mm bolts.',
    pn: v('cıvata 90101-16398, 2× · somun 94184-61000, 2× (doğrulandı) · braketler gövde ve şasinin parçası', 'bolt 90101-16398, 2× · nut 94184-61000, 2× (verified) · the brackets part of the housing and frame'),
  },
  'u:rMainLeaf': {
    tr: 'Arka ana yaprak (No.1): arka paketin gözlü üst yaprağı; öndeki göz sabit askıda, arkadaki küpede. Arka yay da aksın ÜSTÜNDE durur: paket borunun üstündeki oturağa oturur, U cıvatalar paketin üstünden dolanıp borunun altındaki U cıvata oturağını sıkar. Sağ ve sol yay aynı numaradır.',
    en: 'Rear main leaf (No.1): the rear pack\'s eyed top leaf; the front eye in the fixed hanger, the rear on the shackle. The rear spring also sits OVER the axle: the pack rests on the seat on the tube\'s top and the U-bolts loop over it to clamp the U-bolt seat under the tube. Right and left springs share a number.',
    pn: v('yay komple 48210-35670 sağ=sol (7 yaprak) · No.1 yaprak 48211-35670, 2× (doğrulandı)', 'spring assy 48210-35670 RH=LH (7-leaf) · leaf No.1 48211-35670, 2× (verified)'),
  },
  'u:rLeaves': {
    tr: 'Arka alt yapraklar No.2–7: arka paketin kısalan altı yaprağı; yük taşıyan arka yay öndekinden daha çok yapraklıdır. EPC paketi "7 yaprak" olarak verir, ayrı yük yaprağı satırı yoktur.',
    en: 'Rear shorter leaves No.2–7: the rear pack\'s six stepping leaves; the load-carrying rear spring has more leaves than the front. The EPC lists the pack as "7-leaf", with no separate overload-leaf row.',
    pn: v('No.2 48212-35670 · No.3 48202-35670 · No.4 48214-35670 · No.5 48203-35670 · No.6 48216-35670 · No.7 48217-35670, her biri 2× (doğrulandı)', 'No.2 48212-35670 · No.3 48202-35670 · No.4 48214-35670 · No.5 48203-35670 · No.6 48216-35670 · No.7 48217-35670, 2× each (verified)'),
  },
  'u:rClips': {
    tr: 'Arka yaprak kelepçeleri, kelepçe cıvataları, susturucu pedler ve merkez cıvatası: paketi bir arada tutar, cıvata başı aks oturağının deliğine girip yayı aks üzerinde konumlar.',
    en: 'Rear leaf clips, clip bolts, silencer pads and the centre bolt: they hold the pack together; the bolt\'s head enters the seat\'s hole and locates the spring on the axle.',
    pn: v('merkez cıvatası 48247-36530, 2× · susturucu 48252-26070, 8× · kelepçe cıvatası 48256-35170, 2× (doğrulandı)', 'centre bolt 48247-36530, 2× · silencer 48252-26070, 8× · clip bolt 48256-35170, 2× (verified)'),
  },
  'u:rBushes': {
    tr: 'Arka göz burçları: yay gözleri ile askı ve küpe pimleri arasındaki kauçuk burçlar; küpenin üst ve alt pimleri de burçludur.',
    en: 'Rear eye bushings: the rubber between the spring eyes and the hanger and shackle pins; the shackle\'s upper and lower pins are bushed too.',
    pn: v('askı pim burcu 90385-18046, 4× · küpe burçları üst/alt 90385-18046, 4× + 4× (doğrulandı)', 'hanger pin bush 90385-18046, 4× · shackle bushes upper/lower 90385-18046, 4× + 4× (verified)'),
  },
  'u:rHanger': {
    tr: 'Arka sabit askı (braket No.3): arka yayın ÖN gözünü şasiye sabitler; aksın boyuna konumu ve tahrik kuvveti buradan geçer (Hotchkiss tahrik: arka aksı ileri iten yaylardır).',
    en: 'Rear fixed hanger (bracket No.3): holds the rear spring\'s FRONT eye to the frame; the axle\'s fore-and-aft location and the drive thrust pass here (Hotchkiss drive: the springs push the truck along).',
    pn: v('braket No.3 48414-35170, sağ 1 + sol 1 · pim takımı 04484-35060, 2× (doğrulandı; 1993 kılavuzu 91 N·m)', 'bracket No.3 48414-35170, 1 RH + 1 LH · pin kit 04484-35060, 2× (verified; 1993 manual 91 N·m)'),
  },
  'u:rShackle': {
    tr: 'Arka küpe: arka yayın arka gözünü braket No.4\'ten sallanır biçimde taşır; yük bindikçe yay düzleşip uzar, küpe geriye sallanır.',
    en: 'Rear shackle: hangs the rear spring\'s rear eye from bracket No.4 so it can swing; as load flattens and lengthens the spring the shackle swings back.',
    pn: v('küpe takımı 04483-35040, 2× · küpe braketi No.4 48416-35061, 2× (doğrulandı; 91 N·m)', 'shackle kit 04483-35040, 2× · shackle bracket No.4 48416-35061, 2× (verified; 91 N·m)'),
  },
  'u:rSeat': {
    tr: 'Arka yay oturağı: aks borusunun üstüne kaynaklı yastık; paket bunun üzerine oturur, merkez cıvatasının başı deliğine girer. Aks gövdesinin parçasıdır.',
    en: 'Rear spring seat: the pad welded on top of the axle tube; the pack rests on it, the centre bolt\'s head in its hole. Part of the housing.',
    pn: v('aks gövdesine kaynaklı (4201 grubu, satırı yok)', 'welded to the housing (group 4201, no row)'),
  },
  'u:rUBolts': {
    tr: 'Arka U cıvatalar: her yayda iki adet, borunun önünde ve arkasında, paketin üstünden dolanıp borunun altındaki U cıvata oturağından geçer; dört U cıvata aynı boydadır (165 mm).',
    en: 'Rear U-bolts: two per spring, ahead of and behind the tube, looping over the pack and through the U-bolt seat under the tube; all four are the same length (165 mm).',
    pn: v('90117-14044 (165 mm), 4× · somun 90179-14019 8× · pul 90201-15012 8× (doğrulandı; 1993 kılavuzu 4WD 123–147 N·m)', '90117-14044 (165 mm), 4× · nut 90179-14019 8× · washer 90201-15012 8× (verified; 1993 manual 4WD 123–147 N·m)'),
  },
  'u:rPlate': {
    tr: 'Arka U cıvata oturağı: aks borusunun ALTINDAKİ plaka, U cıvatalar bundan geçer; dış arka kulağı amortisörün alt gözünü taşır. Yere en yakın parçalardandır.',
    en: 'Rear U-bolt seat: the plate UNDER the axle tube the U-bolts pass through; its outer rear ear carries the shock\'s lower eye. One of the pieces nearest the ground.',
    pn: v('48046-35170 (sağ 48046 / sol 48047), doğrulandı', '48046-35170 (RH 48046 / LH 48047), verified'),
  },
  'u:rShocks': {
    tr: 'Arka amortisörler: alt gözü U cıvata oturağının kulağında, üst gözü şasi yanındaki brakette, aksın arkasında eğik; iki uç da cıvatalı. Sağ ve sol farklı numaradır; öne-arkaya şaşırtmalı olup olmadığı bulunamadı, model ikisini de aksın arkasına koyar.',
    en: 'Rear shocks: the lower eye on the U-bolt seat\'s ear, the upper on the rail-side bracket, leaning behind the axle; bolted at both ends. Right and left carry different numbers; whether they stagger fore-and-aft was not found, the model puts both behind the axle.',
    pn: v('sağ 48531-80109 → 48531-80516 · sol 48541-39195 → 48541-39196 (1991-08…1996-07, doğrulandı; sonrası ?) · burç 90385-19004, 8× · 72 N·m', 'RH 48531-80109 → 48531-80516 · LH 48541-39195 → 48541-39196 (1991-08…1996-07, verified; later ?) · bush 90385-19004, 8× · 72 N·m'),
  },
  'u:rShockMounts': {
    tr: 'Arka amortisör üst braketleri: şasi kirişinin dış yüzündeki braket ve cıvatası; burçlu üst göz pullar arasında sıkılır.',
    en: 'Rear shock upper brackets: the bracket on the rail\'s outer face and its bolt; the bushed upper eye is clamped between washers.',
    pn: v('braket 48505-35040 sağ / 48506-35010 sol · pullar 90948-03020 (No.1/4) 2+2, 90948-03011 (No.2/3) 2+2 (doğrulandı)', 'bracket 48505-35040 RH / 48506-35010 LH · washers 90948-03020 (No.1/4) 2+2, 90948-03011 (No.2/3) 2+2 (verified)'),
  },
  'u:rBumpStops': {
    tr: 'Arka takozlar: yay paketinin üstünde U cıvataların yanındaki uzun kauçuk tampon ve şasi tarafındaki U biçimli dayanak; yüklü kasada yay dibe vurduğunda aks bunlara dayanır. 1993 kılavuzu 4WD tamponunun U cıvatalarla birlikte söküldüğünü yazar. Tampon yaklaşık 90 mm yüksektir (yedek parça ölçüsü, ?); kiriş altına boşluğu modelde ~64 mm (?).',
    en: 'Rear bump stops: the tall rubber bumper on the pack beside the U-bolts and the U-shaped stopper on the frame side; with a loaded bed and the spring bottomed the axle rests on them. The 1993 manual removes the 4WD bumper with the U-bolts. The bumper stands about 90 mm (an aftermarket copy\'s size, ?); its clearance under the rail is ~64 mm in the model (?).',
    pn: v('tampon 48306-35110, 2× · dayanak 48344-35020, 2× (doğrulandı)', 'bumper 48306-35110, 2× · stopper 48344-35020, 2× (verified)'),
  },
};
