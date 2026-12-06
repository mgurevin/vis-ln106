// What every transfer part is for, Turkish first and English after, with its Toyota part number as the EPC lists it
// for the LN106R-PRMRS (groups 3608 transfer assembly, 3609 case & extension housing, 3610 transfer gear, 3611 lever &
// shift rod, 3304 speedometer driven gear; read from partsouq at the 1988-08, 1991-08, 1994-08 and 1997-08
// production dates). Keys are 't:' + the keys of transfer.js TRANSFER_PARTS. A part number given as {tr, en} carries
// a word that needs the page's language; '→' marks a supersession, '…' a selective (sized) range.
const v = (tr, en) => ({tr, en});

export const TC_INFO = {
  // ------------------------------------------------------------ the input gear
  't:inputGear': {
    tr: 'Giriş dişlisi şanzıman ana milinin ucuna frezelidir ve şanzıman çıkış devrinde döner. Transferin tek girişidir: dişleri ara dişlinin büyük çarkıyla sürekli temasta, arka yüzündeki kavrama dişleri ise yüksek kademe için H/L bileziğini bekler.',
    en: 'The input gear is splined to the tail of the gearbox output shaft and turns at gearbox-output speed. It is the transfer\'s only input: its teeth are in constant mesh with the counter gear\'s big wheel, and the dog teeth on its rear face wait for the H/L sleeve in high range.',
    pn: '36212-35012',
  },
  't:inputBearing': {
    tr: 'Giriş dişlisinin bilyalı rulmanı transfer adaptörünün arka duvarında oturur; şanzıman ana milinin arka yatağı da budur. Sökümde ana mil bu rulmanla birlikte adaptörden çekilir.',
    en: 'The input gear\'s ball bearing sits in the rear wall of the transfer adapter; it is also the gearbox mainshaft\'s rear support. On teardown the mainshaft comes out of the adapter with this bearing.',
    pn: '90363-35009',
  },
  't:inputSnap': {
    tr: 'İki segman: biri rulman dış bileziğini adaptöre, öteki (seçmeli kalınlık, 2.05 / 2.15 / 2.25 mm, işaret 1 / 3 / 5) giriş dişlisini mile sabitler. Eksenel boşluk kalınlık seçimiyle ayarlanır.',
    en: 'Two snap rings: one holds the bearing\'s outer race in the adapter, the other (selective thickness 2.05 / 2.15 / 2.25 mm, marks 1 / 3 / 5) locates the input gear on the shaft. End play is set by the thickness chosen.',
    pn: v('rulman 90520-76001 · dişli 90520-33168 … -33172 (seçmeli)', 'bearing 90520-76001 · gear 90520-33168 … -33172 (selective)'),
  },
  't:pilotNeedles': {
    tr: 'Çıkış milinin burnu giriş dişlisinin deliğinde bu iğneli rulmanla yatar; iki mil aynı eksende durur ama yüksek kademe dışında farklı hızlarda döner.',
    en: 'The output shaft\'s nose runs in the input gear\'s bore on this needle bearing; the two shafts share an axis but, outside high range, turn at different speeds.',
    pn: '90364-19043 → 90364-19006',
  },
  // ------------------------------------------------------------ the rear output shaft and what rides on it
  't:hlHub': {
    tr: 'Yüksek-düşük kavramasının göbeği ayrı parça değildir: çıkış milinin ön ucundaki frezeli bölüm göbek görevi görür, bilezik bu frezeler üzerinde kayar. EPC\'de yalnızca bir "kavrama göbeği" (4WD için) vardır.',
    en: 'The high-low clutch has no separate hub: the splined section at the front of the output shaft is the hub, and the sleeve slides on those splines. The EPC lists only one "clutch hub", the 4WD one.',
    pn: v('çıkış mili 36231-35011 ile tek parça', 'one piece with output shaft 36231-35011'),
  },
  't:hlSleeve': {
    tr: 'Yüksek-düşük bileziği öne kayınca giriş dişlisinin kavrama dişlerine geçer ve giriş doğrudan çıkışa bağlanır (1.000); arkaya kayınca arazi dişlisini mile kilitler ve devir 2.277 kat düşer. Ortada transfer boştur (N). Senkromeçi yoktur, yalnızca duruşta değiştirilir. İki bilezik aynı parçadır.',
    en: 'Slid forward, the high-low sleeve takes the input gear\'s dog teeth and couples input straight to output (1.000); slid back it locks the low gear to the shaft and speed drops 2.277 times. Centred, the transfer is in neutral (N). No synchroniser, so it is shifted only at a standstill. Both sleeves are the same part.',
    pn: '36235-35010 (2×)',
  },
  't:lowGear': {
    tr: 'Arazi dişlisi çıkış milinde iğneli rulman üzerinde boşta döner ve ara dişlinin küçük pinyonundan 47/35 oranında sürülür. H/L bileziği onu kilitleyince toplam küçültme 39/23 × 47/35 = 2.277 olur. Ön yüzünde yaylı yardımcı dişli No.2 takırtıyı keser.',
    en: 'The low gear runs free on a needle bearing on the output shaft, driven at 47/35 by the counter gear\'s small pinion. When the H/L sleeve locks it the total reduction is 39/23 × 47/35 = 2.277. Sub-gear No.2 on its front face takes up the rattle.',
    pn: '36242-35011',
  },
  't:needles': {
    tr: 'Boşta dönen iki dişlinin iğneli rulmanları: arazi dişlisi için bir kafes, tahrik dişlisi için yan yana iki kafes. Dişli kilitli değilken mil ile dişli arasındaki hız farkını taşırlar.',
    en: 'The needle bearings of the two free gears: one cage for the low gear, two side by side for the drive gear. They carry the speed difference between shaft and gear whenever the gear is not locked.',
    pn: v('arazi 90364-45002 · tahrik 90364-35001 (2×)', 'low 90364-45002 · drive 90364-35001 (2×)'),
  },
  't:spacers': {
    tr: 'Ara bilezik No.1 arazi dişlisinin arkasında iki 6 mm çelik bilyayla mile kilitlenir; No.2 orta rulmanın önündedir. Dişlilerin eksenel yerini ve baskı yüzeylerini bunlar belirler.',
    en: 'Spacer No.1 behind the low gear is keyed to the shaft by two 6 mm steel balls; No.2 sits ahead of the centre bearing. They fix the gears\' axial positions and give them thrust faces.',
    pn: v('No.1 36255-35010 · No.2 36256-35010 · bilyalar 90360-06004 (2×)', 'No.1 36255-35010 · No.2 36256-35010 · balls 90360-06004 (2×)'),
  },
  't:snapRings': {
    tr: 'Çıkış milinin segmanları: mil üzerindeki seçmeli segman (2.40 – 2.70 mm arası altı kalınlık) eksenel boşluğu ayarlar; orta rulmanın dış bileziğini de bir segman tutar.',
    en: 'The output shaft\'s snap rings: the selective ring on the shaft (six thicknesses from 2.40 to 2.70 mm) sets the end play; another holds the centre bearing\'s outer race.',
    pn: v('mil 90520-36250 … -36255 (seçmeli) · orta rulman 90520-86001', 'shaft 90520-36250 … -36255 (selective) · centre bearing 90520-86001'),
  },
  't:outShaft': {
    tr: 'Transfer çıkış mili arka şaftı sürer. Burnu giriş dişlisinde yatar; üzerinde H/L frezeleri, arazi dişlisi, orta rulman, tahrik dişlisi, 4WD göbeği, kilometre dişlisi, arka rulman, yağ pompası vidası ve flanş sıralanır.',
    en: 'The transfer output shaft drives the rear propeller shaft. Its nose rides in the input gear; along it sit the H/L splines, the low gear, the centre bearing, the drive gear, the 4WD hub, the speedometer gear, the rear bearing, the oil pump screw and the flange.',
    pn: '36231-35011',
  },
  't:outBearings': {
    tr: 'Çıkış milinin iki bilyalı rulmanı: ortadaki gövde duvarında tutucu plakayla, arkadaki uzatma gövdesinde. Mil arazi ve ön tahrik dişlilerinin yüklerini bu ikisi arasında taşır.',
    en: 'The output shaft\'s two ball bearings: the centre one in the case wall behind a retainer plate, the rear one in the extension housing. The shaft carries the low and front drive gear loads between them.',
    pn: v('orta 90363-40007 · arka 90363-28004', 'centre 90363-40007 · rear 90363-28004'),
  },
  't:fwHub': {
    tr: 'Ön tahrik (4WD) kavramasının göbeği çıkış miline frezelidir ve 4WD bileziğini taşır. EPC\'nin saydığı tek kavrama göbeğidir.',
    en: 'The front drive (4WD) clutch hub is splined to the output shaft and carries the 4WD sleeve. It is the one clutch hub the EPC counts.',
    pn: '36237-35010',
  },
  't:fwSleeve': {
    tr: '4WD bileziği çıkış milini tahrik dişlisine kilitler. 2H\'de açıktır ve ön şaft tahrik almaz; 4H ve 4L\'de kapalıdır. Poyralar kilitliyse hareket halinde 2H↔4H geçilebilir. H/L bileziğiyle aynı parçadır.',
    en: 'The 4WD sleeve locks the output shaft to the drive gear. Open in 2H, so the front shaft gets no drive; closed in 4H and 4L. With the hubs locked, 2H↔4H shifts on the move. The same part as the H/L sleeve.',
    pn: '36235-35010 (2×)',
  },
  't:driveGear': {
    tr: 'Tahrik dişlisi çıkış milinde iki iğneli kafes üzerinde boşta döner ve avara dişlisiyle sürekli temastadır. 4WD bileziği onu mile kilitleyince ön çıkış dönmeye başlar; 2H\'de ön şaftla birlikte boşta durur.',
    en: 'The drive gear runs free on two needle cages on the output shaft and is in constant mesh with the idler. When the 4WD sleeve locks it to the shaft the front output starts turning; in 2H it stands still with the front shaft.',
    pn: '36233-35010',
  },
  't:oilScrew': {
    tr: 'Çıkış milinin arka ucundaki vida, dönerken yağı uzatma gövdesinden sağ ve sol besleme borularına basar: transferin yağ pompası budur, ayrı pompası yoktur. O-ring vida ile mil arasını sızdırmaz yapar.',
    en: 'The screw on the rear end of the output shaft pumps oil from the extension housing into the right and left supply pipes as it turns: this is the transfer\'s oil pump, there is no separate one. The O-ring seals screw to shaft.',
    pn: v('36189-35010 · O-ring 96711-24028', '36189-35010 · O-ring 96711-24028'),
  },
  't:speedoDrive': {
    tr: 'Kilometre saatinin 6 dişli tahrik dişlisi çıkış miline bir bilyayla kamalıdır ve arka şaftla birlikte döner; sürülen dişli ile oranı 19:6\'dır. Lastik ölçüsü veya diferansiyel oranı değişirse bu çift değişir.',
    en: 'The speedometer\'s 6-tooth drive gear is keyed to the output shaft by a ball and turns with the rear propeller shaft; its ratio with the driven gear is 19:6. A change of tyre size or final drive means a change of this pair.',
    pn: v('33481-22010 (N=6) · bilya 90360-06004', '33481-22010 (N=6) · ball 90360-06004'),
  },
  't:speedoDriven': {
    tr: 'Sürülen 19 dişli dişli, kovanıyla uzatma gövdesine yandan girer ve kilometre saati telini çevirir. Kovanı O-ring ve keçeyle sızdırmaz, kilit plakası ve bir cıvatayla tutulur.',
    en: 'The 19-tooth driven gear enters the extension housing from the side in its sleeve and turns the speedometer cable. The sleeve is sealed by an O-ring and an oil seal and held by a lock plate and one bolt.',
    pn: v('dişli 33482-39025 (N=19) · kovan 33404-35010 · plaka 33485-30020 · O-ring 90301-18018 · keçe 90310-09001 · klips 90468-12005', 'gear 33482-39025 (N=19) · sleeve 33404-35010 · plate 33485-30020 · O-ring 90301-18018 · seal 90310-09001 · clip 90468-12005'),
  },
  't:rearSeal': {
    tr: 'Arka çıkışın keçeleri: uzatma gövdesindeki T tipi yağ keçesi mil üzerinde çalışır, önündeki V tipi toz keçesi ve tutucusu çamuru dışarıda tutar. Transferin altına yağ damlatan en sık parça budur.',
    en: 'The rear output\'s seals: the T-type oil seal in the extension housing runs on the shaft, the V-type dust seal and its retainer ahead of it keep mud out. The part most often behind oil under the transfer.',
    pn: v('yağ 90311-38140 · toz 90312-48001 · tutucu 33145-30010', 'oil 90311-38140 · dust 90312-48001 · retainer 33145-30010'),
  },
  't:rearFlange': {
    tr: 'Arka çıkış flanşı mile frezeli, ezilerek kilitlenen bir somun ve pulla sıkılıdır; arka şaftın ön parçası dört cıvatayla buraya bağlanır. Toz sacı keçeyi korur.',
    en: 'The rear companion flange is splined to the shaft and clamped by a staked nut and washer; the front piece of the rear propeller shaft bolts to it with four bolts. A dust deflector shields the seal.',
    pn: v('33309-35040 · somun 90179-20001 · pul 90201-20005 · toz sacı 33325-35020', '33309-35040 · nut 90179-20001 · washer 90201-20005 · deflector 33325-35020'),
  },
  // ------------------------------------------------------------ the counter gear
  't:counterGear': {
    tr: 'Ara dişli tek parçadır: 39 dişli büyük çark giriş dişlisinden sürülür, 35 dişli küçük pinyon arazi dişlisini çevirir. Yüksek kademede yüksüz döner; bu yüzden yaylı yardımcı dişliler eklenmiştir.',
    en: 'The counter gear is one piece: the 39-tooth wheel is driven by the input gear, the 35-tooth pinion turns the low gear. In high range it spins unloaded, which is why the spring-loaded sub-gears were added.',
    pn: '36223-35011',
  },
  't:subGears': {
    tr: 'Yardımcı dişliler ana dişlilerin yanında dönen ince, yaylı ikizlerdir: yay onları birkaç derece döndürerek diş boşluğunu kapatır, boştaki dişliler motor titreşimiyle takırdamaz. No.1 ara dişlinin büyük çarkında, No.2 arazi dişlisindedir.',
    en: 'The sub-gears are thin spring-loaded twins beside the main gears: the spring turns them a few degrees to close the backlash, so the unloaded gears cannot rattle to the engine\'s pulses. No.1 is on the counter gear\'s big wheel, No.2 on the low gear.',
    pn: v('No.1 36261-35011 · yay 33357-35010 · ara bilezik 90560-38002 · No.2 36262-35011 · yay 33357-35021 · ara bilezik 90561-63002 · segman 90520-59003', 'No.1 36261-35011 · spring 33357-35010 · spacer 90560-38002 · No.2 36262-35011 · spring 33357-35021 · spacer 90561-63002 · snap ring 90520-59003'),
  },
  't:counterBearings': {
    tr: 'Ara dişli sabit bir mil üzerinde değil, iki ucundaki muylularla gövde duvarlarına oturan rulmanlarda döner: önde bilyalı, arkada makaralı.',
    en: 'The counter gear does not ride a fixed shaft: its two journals run in bearings in the case walls, a ball bearing at the front and a roller bearing at the rear.',
    pn: v('ön 90363-32006 · arka 90369-45001', 'front 90363-32006 · rear 90369-45001'),
  },
  't:counterSnaps': {
    tr: 'Ara dişlinin segmanları: ön rulmanın dış bileziğini tutan segman ve muylu üzerindeki seçmeli segman (2.10 / 2.20 mm, işaret 1 / 3) ile eksenel boşluk ayarlanır.',
    en: 'The counter gear\'s snap rings: one holds the front bearing\'s outer race, the selective one on the journal (2.10 / 2.20 mm, marks 1 / 3) sets the end play.',
    pn: v('muylu 90520-30215 / -30217 (seçmeli) · rulman 90520-71221', 'journal 90520-30215 / -30217 (selective) · bearing 90520-71221'),
  },
  // ------------------------------------------------------------ the front drive train
  't:idlerGear': {
    tr: 'Avara dişlisi tahrik dişlisi ile ön tahrik dişlisi arasında döner ve iki çıkış milinin arasındaki mesafeyi kapatır; yönü korur, ön ve arka şaft aynı yöne döner. 30 / 36 / 30 dişle oran 1:1\'dir.',
    en: 'The idler turns between the drive gear and the front drive gear and bridges the distance between the two output shafts; it keeps the direction, so front and rear shafts turn the same way. With 30 / 36 / 30 teeth the ratio is 1:1.',
    pn: '36221-35010',
  },
  't:idlerBearings': {
    tr: 'Avara dişlisi kendi muyluları üzerinde iki rulmanda döner; bir seçmeli segman (1.50 – 1.65 mm, işaret A / B) ve bir rulman segmanı onu yerinde tutar.',
    en: 'The idler turns in two bearings on its own journals; a selective snap ring (1.50 – 1.65 mm, marks A / B) and a bearing snap ring hold it in place.',
    pn: v('90365-38001 · 90363-30012 · segman 90520-28242 / -28243 (seçmeli) · 90520-68193', '90365-38001 · 90363-30012 · snap ring 90520-28242 / -28243 (selective) · 90520-68193'),
  },
  't:frontOutGear': {
    tr: 'Toyota\'nın "ön tahrik dişlisi" dediği parça ön çıkış milinin kendisidir: 30 dişli çark mille tek parça dövülmüştür, arka ucu ön flanş için frezelidir. 4WD\'de arka şaftla aynı hızda döner, 2H\'de ön şaftla birlikte durur.',
    en: 'What Toyota calls the "front drive gear" is the front output shaft itself: the 30-tooth gear is forged in one piece with the shaft, whose rear end is splined for the front flange. In 4WD it turns at rear-shaft speed; in 2H it stands still with the front propeller shaft.',
    pn: '36232-35011',
  },
  't:frontBearings': {
    tr: 'Ön çıkış milinin iki rulmanı: öndeki bilyalı rulman tutucu plakasında, arkadaki makaralı rulman gövde duvarında. Bir segman dış bileziği tutar.',
    en: 'The front output shaft\'s two bearings: the front ball bearing in its retainer plate, the rear roller bearing in the case wall. A snap ring holds the outer race.',
    pn: v('ön 90363-30014 · arka 90369-45001 · segman 90520-76001', 'front 90363-30014 · rear 90369-45001 · snap ring 90520-76001'),
  },
  't:frontSeal': {
    tr: 'Ön çıkışın keçeleri: tutucu plakadaki T tipi yağ keçesi, önündeki toz keçesi ve flanşa takılan toz sacı. Ön şaft 2H\'de dönmediği için bu keçe arka keçeden daha az aşınır.',
    en: 'The front output\'s seals: the T-type oil seal in the retainer plate, the dust seal ahead of it and the deflector on the flange. The front shaft does not turn in 2H, so this seal wears less than the rear one.',
    pn: v('yağ 90311-38016 · toz 90303-38010 · toz sacı 33325-35020', 'oil 90311-38016 · dust 90303-38010 · deflector 33325-35020'),
  },
  't:frontFlange': {
    tr: 'Ön çıkış flanşı ön çıkış milinin frezeli ucuna ezilen somun ve pulla sıkılır; ön şaftın arka mafsalı dört cıvatayla buraya bağlanır. Transferin sağ altında, ön şaft ön diferansiyele buradan iner.',
    en: 'The front companion flange is clamped to the splined end of the front output shaft by a staked nut and washer; the front propeller shaft\'s rear joint bolts to it with four bolts. Low on the transfer\'s right, where the front shaft drops to the front differential.',
    pn: v('33309-35030 · somun 90179-20001 · pul 90201-20005', '33309-35030 · nut 90179-20001 · washer 90201-20005'),
  },
  // ------------------------------------------------------------ the cases
  't:case': {
    tr: 'Dökme transfer gövdesi: ön duvarı adaptöre, arka yüzü uzatma gövdesine cıvatalıdır; ara dişli, avara ve ön çıkış mili yataklarını, üstte çatal millerini ve kol yuvasını taşır. GEN pazarı LN106 yan tarafında PTO ağzı olan gövdeyi kullanır.',
    en: 'The cast transfer case: its front wall bolts to the adapter, its rear face to the extension housing; it carries the counter, idler and front output bearings, the fork shafts and the lever retainer on top. The GEN-market LN106 uses the case with the PTO opening in its side.',
    pn: v('36103-35024 (PTO ağızlı) · düz 36103-35014', '36103-35024 (with PTO mouth) · plain 36103-35014'),
  },
  't:rearCase': {
    tr: 'Uzatma gövdesi çıkış milinin arka rulmanını, yağ pompası vidasını, kilometre dişlisini ve arka keçeyi taşır; arka flanş buradan çıkar. Ön çıkış milinin arka rulman tutucusu da arka yüzüne cıvatalıdır.',
    en: 'The extension housing carries the output shaft\'s rear bearing, the oil pump screw, the speedometer gear and the rear seal; the rear flange comes out of it. The front output shaft\'s rear bearing retainer bolts to its back face too.',
    pn: '36115-35010',
  },
  't:caseGasket': {
    tr: 'Kağıt contalar her bağlantıda: adaptör–gövde (ön), gövde–uzatma (uzatma ve "redüksiyon gövdesi" contaları), gövde kapağı altında No.1 ve No.2. Modelde gövde–uzatma contası gösterilir. Revizyon takımı hepsini bir arada verir.',
    en: 'Paper gaskets at every joint: adapter to case (front), case to extension (the extension and "reduction case" gaskets), No.1 and No.2 under the case cover. The model shows the case-to-extension one. The overhaul kit supplies them all.',
    pn: v('uzatma 36145-35010 · redüksiyon 36146-35021 · ön 36143-35010 · No.1 36141-35010 · No.2 36147-35010 · takım 04362-35040 → -35041', 'extension 36145-35010 · reduction 36146-35021 · front 36143-35010 · No.1 36141-35010 · No.2 36147-35010 · kit 04362-35040 → -35041'),
  },
  't:caseBolts': {
    tr: 'Gövde takım cıvataları dört boydadır: 47 mm (10 adet), 49 mm (2), 37 mm (7) ve adaptörden uzatmaya kadar geçen 112 mm (4). Dört adet 8 × 15 mm merkezleme pimi gövdeleri hizalar.',
    en: 'The case set bolts come in four lengths: 47 mm (10 of them), 49 mm (2), 37 mm (7) and the 112 mm through-bolts (4) that reach from the adapter to the extension. Four 8 × 15 mm dowel pins align the housings.',
    pn: v('91611-61045 (10) · 91611-61040 (2) · 91612-61035 (7) · 90119-10115 (4) · pimler 90250-10232 (4)', '91611-61045 (10) · 91611-61040 (2) · 91612-61035 (7) · 90119-10115 (4) · dowels 90250-10232 (4)'),
  },
  't:bearingRetainers': {
    tr: 'Rulman tutucuları: çıkış milinin orta rulmanını gövde duvarına basan plaka ve bir vidalı durdurucu; ön çıkış milinin rulmanını ve keçesini taşıyan, contayla uzatma gövdesine cıvatalanan plaka.',
    en: 'The bearing retainers: the plate that clamps the output shaft\'s centre bearing to the case wall, with a screwed stopper, and the plate that carries the front output shaft\'s bearing and seal, bolted to the extension housing over a gasket.',
    pn: v('orta rulman 36131-35010 · durdurucu 36163-35010 · ön çıkış 36133-35010 · contası 36153-35010', 'centre bearing 36131-35010 · stopper 36163-35010 · front output 36133-35010 · gasket 36153-35010'),
  },
  't:caseCover': {
    tr: 'Gövde kapağı No.1 gövdenin üstündeki montaj açıklığını dört cıvatayla kapatır; altında iki conta vardır. Çatal milleri ve kilit bilyaları bu açıklıktan takılır.',
    en: 'Case cover No.1 closes the assembly opening on top of the case with four bolts, over two gaskets. The fork shafts and detent balls go in through this opening.',
    pn: v('36121-35010 · cıvatalar 91611-B0816 (4)', '36121-35010 · bolts 91611-B0816 (4)'),
  },
  't:ptoCover': {
    tr: 'Güç çıkışı (PTO) ağzı gövdenin solunda, ara dişlinin hizasındadır; vinç veya pompa sürülmeyecekse bu sac kapak ve contası ağzı kapatır. Yalnızca PTO ağızlı gövdede bulunur.',
    en: 'The power take-off (PTO) opening is on the left of the case, level with the counter gear; when no winch or pump is driven this pressed cover and its gasket close it. Only on the case with the PTO mouth.',
    pn: v('33161-25010 · conta 33162-25010 · cıvatalar 91611-B0816', '33161-25010 · gasket 33162-25010 · bolts 91611-B0816'),
  },
  't:oilPipes': {
    tr: 'Yağ pompası vidasının bastığı yağ sağ ve sol besleme borularıyla gövde boyunca öne, ara dişli ve giriş rulmanlarına taşınır; adaptördeki yağ alıcı boru dişlilerin savurduğu yağı toplar.',
    en: 'The oil the pump screw lifts travels forward along the case in the right and left supply pipes to the counter and input bearings; the oil receiver pipe in the adapter catches what the gears throw.',
    pn: v('sağ 36187-35010 · sol 36188-35010 · alıcı 33124-35020', 'RH 36187-35010 · LH 36188-35010 · receiver 33124-35020'),
  },
  't:drainPlug': {
    tr: 'Boşaltma tapası gövdenin altındadır; bakır pulu her açmada yenilenir. Transfer yağı şanzımandan ayrıdır: kendi dolum ve boşaltma tapaları vardır.',
    en: 'The drain plug is in the bottom of the case; its copper washer is renewed every time it is opened. The transfer\'s oil is separate from the gearbox\'s: it has its own filler and drain plugs.',
    pn: v('90341-18057 · pul 90430-18008', '90341-18057 · gasket 90430-18008'),
  },
  't:fillPlug': {
    tr: 'Dolum tapası gövdenin yan yüzünde seviye hizasındadır: yağ tapa deliğinin alt kenarına kadar doldurulur. 18 mm tapa, bakır pul.',
    en: 'The filler plug is in the side of the case at the level line: oil is filled to the bottom edge of the hole. An 18 mm plug with a copper washer.',
    pn: v('90341-18006 · pul 90430-18008', '90341-18006 · gasket 90430-18008'),
  },
  't:breather': {
    tr: 'Havalık gövdenin üstünde, yağ hacminin en yüksek noktasındadır; ısınan transferin basıncını dışarı verir. Tıkanırsa yağ flanş keçelerinden dışarı itilir. EPC 3609 listesinde ayrı bir havalık satırı yoktur; yeri ve tipi şanzımanınkine göre alınmıştır.',
    en: 'The breather sits on top of the case at the highest point of the oil space and lets the pressure of a warming transfer out. Blocked, it pushes oil past the flange seals. The EPC group 3609 lists no separate breather row; place and type follow the gearbox one.',
    pn: v('numara okunmadı', 'number not read'),
  },
  't:oil': {
    tr: 'Transfer yağı dolum tapası hizasına kadar durur: 1.6 L (ara dişlili tip, el kitabı aktarımı), 75W-90 GL-4/GL-5. Ara dişli ve düşük vites dişlisi içine dalar; yağ pompası vidası yağı borulardan öne, yataklara taşır. Cam görünümde seviye görünür.',
    en: 'The transfer oil stands at the filler plug: 1.6 L (counter-gear type, quoted from the manual), 75W-90 GL-4/GL-5. The counter gear and low gear dip into it; the oil pump screw carries it forward through the pipes to the bearings. The glass view shows the level.',
    pn: v('kapasite forum aktarımı, doğrulanmadı', 'capacity quoted via a forum, unverified'),
  },
  't:fwSwitch': {
    tr: '4WD gösterge müşiri gövdeye vidalıdır ve ön tahrik çatal milinin üzerindeki yuvaya bir pimle basar: mil 4WD konumuna kayınca devre kapanır, gösterge panelinde 4WD lambası yanar. Bu araçta N ve 4L müşiri yoktur.',
    en: 'The 4WD indicator switch screws into the case and rides with a pin on the front drive fork shaft: when the shaft slides to 4WD the circuit closes and the 4WD lamp on the dash lights. This truck has no N or 4L switch.',
    pn: '84222-35050',
  },
  // ------------------------------------------------------------ the shift mechanism
  't:hlRail': {
    tr: 'Yüksek-düşük çatal mili gövdenin üstünde öne-arkaya kayar; çatalı No.2 ile H/L bileziğini taşır. Başlığındaki kayıplı yuva sayesinde yalnızca 4H ile 4L arasında hareket eder.',
    en: 'The high-low fork shaft slides fore and aft in the top of the case and carries the H/L sleeve through fork No.2. The lost-motion slot in its head lets it move only between 4H and 4L.',
    pn: '36314-35020',
  },
  't:fwRail': {
    tr: 'Ön tahrik çatal mili yanındaki milin eşidir ve çatalı No.1 ile 4WD bileziğini taşır; yalnızca 2H ile 4H arasında hareket eder. 4WD müşiri bu milin üzerinden okur.',
    en: 'The front drive fork shaft is the twin of the one beside it and carries the 4WD sleeve through fork No.1; it moves only between 2H and 4H. The 4WD switch reads off this shaft.',
    pn: '36313-35020',
  },
  't:hlFork': {
    tr: 'Vites çatalı No.2 yüksek-düşük bileziğinin oluğuna oturur ve miline yay pimiyle sabittir; mil kayınca bileziği öne (yüksek) veya arkaya (düşük) götürür.',
    en: 'Shift fork No.2 sits in the groove of the high-low sleeve and is pinned to its shaft; when the shaft slides it carries the sleeve forward (high) or back (low).',
    pn: '36312-35020',
  },
  't:fwFork': {
    tr: 'Vites çatalı No.1 4WD bileziğinin oluğuna oturur ve ön tahrik miline yay pimiyle sabittir; 2H→4H geçişinde bileziği tahrik dişlisine iter.',
    en: 'Shift fork No.1 sits in the groove of the 4WD sleeve and is pinned to the front drive shaft; on the 2H→4H shift it pushes the sleeve onto the drive gear.',
    pn: '36311-35010',
  },
  't:forkPins': {
    tr: 'İki yarıklı yay pimi (5 × 22 mm) çatalları millerine kilitler; çatal değiştirmek için pim çakılarak çıkarılır.',
    en: 'Two slotted spring pins (5 × 22 mm) lock the forks to their shafts; to change a fork the pin is driven out.',
    pn: '90254-05001 (2×)',
  },
  't:shiftHeads': {
    tr: 'Her çatal milinin başlığında kolun pimine açılmış bir yuva vardır; yuvalar farklı boydadır, pim birinde dayanırken ötekinde boşta gezer. Tek kolun dört konumu böyle iki mile dağılır. Millerin parçasıdır, ayrı numarası yoktur.',
    en: 'Each fork shaft\'s head has a slot for the lever\'s pin; the slots differ in length, so the pin drives one shaft while idling in the other. That is how one lever\'s four positions are shared between two shafts. Part of the shafts, no number of its own.',
    pn: v('çatal milleri 36313 / 36314 ile tek parça', 'one piece with fork shafts 36313 / 36314'),
  },
  't:detents': {
    tr: 'Her milin üstünde bir 7.94 mm çelik bilya yayla milin çentiklerine basar ve kolu seçilen konumda tutar; tapası gövdeye vidalıdır. Kolun "tık" hissi buradan gelir.',
    en: 'Above each shaft a 7.94 mm steel ball is sprung into the shaft\'s notches and holds the lever in the chosen position; the plug screws into the case. The lever\'s click comes from here.',
    pn: v('bilya 90360-08009 (2) · yay 90501-13001 (2) · tapa 90341-10064 (2)', 'ball 90360-08009 (2) · spring 90501-13001 (2) · plug 90341-10064 (2)'),
  },
  't:interlock': {
    tr: 'Kilitleme pimi (6 × 30.8 mm) iki çatal mili arasında yatar: biri konumdan çıkmışken ötekini kilitler, böylece arazi kademesi ile 4WD aynı anda yarı yolda kalamaz.',
    en: 'The interlock pin (6 × 30.8 mm) lies between the two fork shafts: while one is out of position it locks the other, so low range and 4WD can never both be left half-way.',
    pn: '90250-06005',
  },
  't:shiftArm': {
    tr: 'Kol yuvasının altındaki iç manivela: döşeme kolunun ucu bir ucundaki yuvaya girer, öteki ucundaki pim çatal başlıklarını zıt yönde yürütür. Böylece topuz öne (2H) itilince bilezikler arkaya kayar. EPC\'de ayrı numarası yoktur, kol yuvası alt komplesiyle gelir.',
    en: 'The inner lever under the lever retainer: the floor lever\'s tip enters the slot at one end, the pin at the other walks the shift heads the opposite way. That is why pushing the knob forward (2H) slides the sleeves back. No number of its own in the EPC; it comes with the retainer sub-assembly.',
    pn: v('kol yuvası 36304 alt komplesi içinde', 'within retainer sub-assembly 36304'),
  },
  // ------------------------------------------------------------ the lever
  't:leverRetainer': {
    tr: 'Transfer kolu yuvası gövdenin üstüne dört cıvatayla oturur ve kolun küresel mafsalını taşır; 1990-10\'dan sonra altına bir seçme geri getirme yayı eklendi.',
    en: 'The transfer lever retainer sits on top of the case on four bolts and carries the lever\'s ball joint; from 1990-10 a select return spring was added under it.',
    pn: v('36304-35030 → -35031 → -35032 · geri getirme yayı 36349-35031 (1990-10 sonrası)', '36304-35030 → -35031 → -35032 · return spring 36349-35031 (from 1990-10)'),
  },
  't:leverRetGasket': {
    tr: 'Yuva ile gövde arasındaki kağıt conta ve yuvayı tutan dört M8 × 30 flanşlı cıvata.',
    en: 'The paper gasket between retainer and case, and the four M8 × 30 flanged bolts that hold the retainer down.',
    pn: v('36345-35020 → -35021 · cıvatalar 91611-60830 (4)', '36345-35020 → -35021 · bolts 91611-60830 (4)'),
  },
  't:leverSeat': {
    tr: 'Kolun küresi yuvanın içinde bu yatakta döner; kol her yöne eğilebilir ama yerinden oynamaz. Yuva alt komplesinin parçasıdır.',
    en: 'The lever\'s ball turns in this seat inside the retainer; the lever can tilt every way but cannot move. Part of the retainer sub-assembly.',
    pn: v('kol yuvası 36304 alt komplesi içinde', 'within retainer sub-assembly 36304'),
  },
  't:leverCap': {
    tr: 'Baskı kapağı ve yayı kolun küresini yatağına basar, 49 mm iç segman hepsini yuvada tutar. Yay kolun titreşimini keser ve ona tok bir his verir.',
    en: 'The cap and its spring press the lever\'s ball into its seat, and the 49 mm internal snap ring keeps it all in the retainer. The spring damps the lever\'s shake and gives it a solid feel.',
    pn: v('segman 90521-49003 · kapak ve yay yuva 36304 alt komplesi içinde', 'snap ring 90521-49003 · cap and spring within retainer sub-assembly 36304'),
  },
  't:bootInner': {
    tr: 'Lastik iç körük kolun küresi üzerinde yuvaya oturur ve suyu, çamuru transferden uzak tutar. EPC adı "ön tahrik vites körüğü"dür.',
    en: 'The rubber inner boot sits on the retainer over the lever\'s ball and keeps water and mud out of the transfer. The EPC calls it the "front drive shift boot".',
    pn: '33555-20060 → 33555-35200',
  },
  't:lever': {
    tr: 'Transfer kolu küresi transfer gövdesinin üstündeki yuvada, ucu iç manivelada; döşemenin altında öne kıvrılır ve vites kolunun körüğünün hemen arkasındaki körükten çıkar (1990 model soldan direksiyon pikap kabin fotoğrafı: iki körük bitişik, transfer kolu öne eğik, topuzu vites topuzundan alçakta, yolcu tarafında ve biraz geride). Öne 2H, sonra 4H, N ve geride 4L: tek kol hem H/L hem 4WD bileziğini sürer; 4L\'de kol geriye yatar. Listelenen numara sağdan direksiyon içindir, soldan direksiyon EPC\'den şasi numarasıyla.',
    en: 'The transfer lever\'s ball sits in the retainer on top of the transfer case, its tip in the inner lever; under the floor it cranks forward and comes up through the boot right behind the gear lever\'s (a 1990 LHD pickup cab photo: the two boots touch, the transfer lever leans forward, its knob lower than the gear knob, on the passenger side and a little behind it). Forward 2H, then 4H, N and back 4L: one lever works both the H/L and the 4WD sleeve; in 4L it leans back. The number listed is the RHD one; LHD from the EPC by chassis number.',
    pn: '36360-35110 → 36360-35111',
  },
  't:bootOuter': {
    tr: 'Konsol körüğü kolun döşemeden çıktığı yeri kapatır ve kabini gürültüden korur; tünelin üstünde, vites kolu körüğünün hemen arkasında durur ve kol kademe değiştirip yattıkça körük kolun geçtiği yere kayar. İç döşeme grubundadır, transfer grubunda numarası yoktur.',
    en: 'The console boot covers where the lever comes through the floor and keeps the cab quiet; it stands on the tunnel right behind the gear lever\'s boot and slides to wherever the lever passes as it leans from range to range. It belongs to the interior trim group, not the transfer group.',
    pn: v('iç döşeme grubunda (EPC)', 'interior trim group (EPC)'),
  },
  't:knob': {
    tr: 'Transfer kolunun topuzu 2H · 4H · N · 4L desenini taşır. 4L yalnızca durmuşken, poyralar kilitliyken seçilir. Son iki hane rengi gösterir; 1990-08\'den sonra desensiz siyah topuz.',
    en: 'The transfer lever\'s knob carries the 2H · 4H · N · 4L pattern. 4L is picked only at a standstill with the hubs locked. The last two digits are the colour; from 1990-08 a plain black knob.',
    pn: v('siyah 36303-35080-01 · gri 36303-35060-03 · mavi -04 · kahve -06 · 1990-08 sonrası 36303-35100 / 36303-35110-xx', 'black 36303-35080-01 · grey 36303-35060-03 · blue -04 · brown -06 · from 1990-08 36303-35100 / 36303-35110-xx'),
  },
};
