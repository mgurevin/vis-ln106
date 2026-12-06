// What every G52 gearbox part is for, Turkish first and English after, keyed g:<key> with the keys of gearbox.js
// GEARBOX_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (G52 with transfer, 1988-97), read
// in December 2026; "→" marks a superseded number, "…" a selective range. A pn given as {tr, en} carries a word
// that needs translating. Numbers to confirm with the chassis number are marked so.
const v = (tr, en) => ({tr, en});
export const GB_INFO = {
  'g:retainer': {
    tr: 'Ön rulman kapağı giriş mili rulmanını gövdeye bastırır ve debriyaj baskı rulmanının üzerinde kaydığı kovanı taşır. Dört cıvatayla gövdenin ön yüzüne bağlıdır.',
    en: 'The front bearing retainer holds the input shaft bearing in the case and carries the sleeve the clutch release bearing slides on. Four bolts hold it to the case front.',
    pn: '33131-26020',
  },
  'g:retainerGasket': {
    tr: 'Kapak ile gövde arasındaki kâğıt conta; şanzıman yağının debriyaj muhafazasına sızmasını önler. Kapak her söküldüğünde yenilenir. Tüm contalar ve keçeler takım olarak da satılır.',
    en: 'The paper gasket between retainer and case keeps gearbox oil out of the clutch housing. It is renewed whenever the retainer comes off. Every gasket and seal also comes as a kit.',
    pn: v('33132-28010 · conta takımı 04331-35160', '33132-28010 · gasket kit 04331-35160'),
  },
  'g:frontSeal': {
    tr: 'Giriş mili keçesi kapağın içinde oturur, dönen milin etrafından yağ kaçmasını engeller. Debriyaj balatasına yağ bulaşıyorsa ilk şüpheli budur.',
    en: 'The input shaft oil seal sits in the retainer and stops oil leaving along the turning shaft. Oil on the clutch lining usually points here first.',
    pn: '90311-30010 → 90311-30014',
  },
  'g:retainerBolts': {
    tr: 'Kapağı gövdeye bağlayan dört cıvata; dişlerine sızdırmazlık macunu sürülür çünkü delikler yağ hacmine açılır.',
    en: 'The four bolts that hold the retainer; their threads get sealant because the holes open into the oil.',
    pn: v("EPC'den şasi numarasıyla", 'EPC, by chassis number'),
  },
  'g:input': {
    tr: 'Giriş mili debriyaj diskiyle döner. Ucundaki 18 dişli sabit dişli ara milin 30 dişlisini sürer; arkasındaki koni ve köpek dişleri 4. vites içindir: 3-4 bileziği öne kayınca mil doğrudan ana mile kilitlenir, oran 1.000. Diş sayıları oranlardan çıkarılmıştır.',
    en: 'The input shaft turns with the clutch disc. Its 18-tooth gear drives the countershaft\'s 30-tooth gear; the cone and dog teeth on its back are 4th gear: when the 3-4 sleeve slides forward the shaft locks straight to the mainshaft, ratio 1.000. Tooth counts are derived from the ratios.',
    pn: '33301-35060 → 33301-26030',
  },
  'g:inputBearing': {
    tr: 'Giriş milini gövde ön duvarında taşıyan 32×80×20 bilyalı rulman. Dış bileziğindeki segman yuvası eksenel konumu belirler. Boşta çalışırken gelen hışırtı çoğu zaman bu rulmandandır.',
    en: 'The 32×80×20 ball bearing that carries the input shaft in the case front wall. The snap-ring groove on its outer race sets its axial position. A rumble at idle is often this bearing.',
    pn: '90363-32024',
  },
  'g:inputSnap': {
    tr: 'Biri rulmanın dış bileziğini gövdeye, diğeri iç bileziğini mile sabitleyen iki segman. İçteki seçmeli kalınlıklarda gelir; doğru kalınlık mil boşluğunu alır.',
    en: 'Two snap rings: one locates the bearing\'s outer race in the case, the other the inner race on the shaft. The inner one comes in selective thicknesses to take up end float.',
    pn: '90520-76002 · 90520-30214 … 90520-30219',
  },
  'g:pilotBearing': {
    tr: 'Ana milin burnu giriş milinin içindeki deliğe girer; aradaki 13 serbest iğne iki milin farklı hızlarda dönmesine izin verir. 4. vites dışında her zaman çalışır. Arkasındaki baskı pulu 4. vites eşlemesinin dayanağıdır.',
    en: 'The mainshaft\'s nose runs inside a bore in the input shaft; the 13 loose needle rollers between them let the two shafts turn at different speeds. They work in every gear but 4th. The thrust washer behind them takes the 4th-gear push.',
    pn: v('90361-06002 ×13 · 4. vites baskı pulu 33349-35010', '90361-06002 ×13 · 4th thrust washer 33349-35010'),
  },
  'g:ring34': {
    tr: 'Pirinç senkromeç halkaları (No.2) 3-4 göbeğinin iki yanındadır. Çatal bileziği itince halka dişlinin konisine sürtünür, hızları eşitler ve eşitlenene kadar bileziğin geçmesini engeller. Aşındıkça vites sertleşir ve çıtırdar.',
    en: 'The brass synchroniser rings No.2 sit either side of the 3-4 hub. As the fork pushes the sleeve, the ring rubs the gear\'s cone, matches the speeds and blocks the sleeve until they agree. Worn rings mean stiff, crunching shifts.',
    pn: '33367-14010 ×2',
  },
  'g:hub34': {
    tr: '3-4 senkromeç göbeği (No.2) ana mile frezelidir ve hep onunla döner; dışındaki frezede bilezik kayar, üç oyuğunda kamalar yatar. Seçmeli segmanla mile sabitlenir.',
    en: 'The 3-4 clutch hub No.2 is splined to the mainshaft and always turns with it; the sleeve slides on its outer splines and the three keys lie in its slots. A selective snap ring holds it on the shaft.',
    pn: '33362-35040',
  },
  'g:sleeve34': {
    tr: '3-4 kavrama bileziği (No.2) göbek üzerinde kayar: öne kayınca giriş milinin köpek dişlerine geçer (4. vites, direkt), arkaya kayınca 3. vites dişlisini mile kilitler. Dış oyuğunda 3-4 çatalı oturur.',
    en: 'The 3-4 sleeve No.2 slides on its hub: forward it engages the input shaft\'s dog teeth (4th, direct), back it locks 3rd gear to the shaft. The 3-4 fork rides in its outer groove.',
    pn: '33364-35030',
  },
  'g:gear3': {
    tr: '3. vites dişlisi ana mil üzerinde iğneli rulmanla boşta döner ve ara milden sürekli tahrik alır; 3-4 bileziği arkaya kayınca mile kilitlenir. Oran 1.451.',
    en: '3rd gear runs free on the mainshaft on needle rollers, driven all the time by the countershaft; the 3-4 sleeve locks it to the shaft when it slides back. Ratio 1.451.',
    pn: v('33034-35030 · iğneli rulmanı 90364-35005', '33034-35030 · its needle bearing 90364-35005'),
  },
  'g:gear2': {
    tr: '2. vites dişlisi ara milin 2. vites dişlisiyle eşlidir; 1-2 bileziği öne kayınca mile kilitlenir. Oran 2.333.',
    en: '2nd gear pairs with the countershaft\'s 2nd gear; the 1-2 sleeve locks it to the shaft when it slides forward. Ratio 2.333.',
    pn: v('33033-35011 · iğneli rulmanı 90364-38002', '33033-35011 · its needle bearing 90364-38002'),
  },
  'g:ring12': {
    tr: '1-2 göbeğinin iki yanındaki pirinç halkalar (No.1); 1. ve 2. vitese geçişte dişlinin hızını mile eşitler. En çok çalışan ve en çok aşınan halkalar bunlardır.',
    en: 'The brass rings No.1 either side of the 1-2 hub match the gear\'s speed to the shaft on every shift into 1st and 2nd. They work hardest and wear first.',
    pn: '33368-20012 ×2',
  },
  'g:hub12': {
    tr: '1-2 senkromeç göbeği (No.1) ana mile frezelidir; bileziği, kamaları ve yaylarını taşır.',
    en: 'The 1-2 clutch hub No.1 is splined to the mainshaft and carries its sleeve, keys and springs.',
    pn: '33361-35020',
  },
  'g:sleeve12': {
    tr: '1-2 kavrama bileziği (No.1) arkaya kayınca 1. vitesi, öne kayınca 2. vitesi mile kilitler. Dışında bir de 37 dişli geri vites dişlisi vardır: G52\'de ayrı bir geri vites dişlisi yoktur, ara dişli kayarak bu dişlere geçer ve bileziği, dolayısıyla ana mili ters yöne döndürür. Oran 4.743.',
    en: 'The 1-2 sleeve No.1 locks 1st to the shaft when it slides back and 2nd when it slides forward. It also carries 37 reverse teeth on its outside: the G52 has no separate reverse gear; the idler slides into these teeth and turns the sleeve, and with it the mainshaft, the other way. Ratio 4.743.',
    pn: '33331-35060 → 33331-35061 → 33331-71010',
  },
  'g:gear1': {
    tr: '1. vites dişlisi kutunun en büyük indirgemesini verir: 3.928. 4L ile birlikte toplam 38.5:1 sürünme oranı buradan başlar. İğneli rulmanı bir iç bilezik üzerinde çalışır; senkromeç konisinin altındaki bilya dişliyi bileziğe hizalar.',
    en: '1st gear gives the box\'s biggest reduction: 3.928. With 4L the 38.5:1 crawl ratio starts here. Its needle bearing runs on an inner race; the ball under its cone locates it.',
    pn: v('33032-35050 → 33032-26020 · iğne 90364-39011 · iç bilezik 33355-35020 · bilya 90360-06004', '33032-35050 → 33032-26020 · needles 90364-39011 · inner race 33355-35020 · ball 90360-06004'),
  },
  'g:keys': {
    tr: 'Her göbekte üç kama (shifting key) bileziğin iç oyuğuna yaylarla bastırılır. Bilezik kayarken kamalar önce pirinç halkayı koniye iter; eşitleme böyle başlar. Üç göbeğin kamaları ayrı numaralardır.',
    en: 'Three shifting keys in each hub are pressed into the sleeve\'s inner groove by springs. As the sleeve moves, the keys push the brass ring onto the cone first; that is how synchronising starts. Each of the three hubs has its own key.',
    pn: v('No.1 33365-35020 → -35021 ×3 · No.2 33366-35040 → -35041 ×3 · No.3 (5.) 33394-30011 ×3', 'No.1 33365-35020 → -35021 ×3 · No.2 33366-35040 → -35041 ×3 · No.3 (5th) 33394-30011 ×3'),
  },
  'g:keySprings': {
    tr: 'Her göbeğin iki yanındaki çember yaylar kamaları bileziğe doğru bastırır. Yayı kırık bir göbek viteste tutmaz, vites atar.',
    en: 'Ring springs either side of each hub press the keys outward against the sleeve. A hub with a broken spring will not hold a gear; it jumps out.',
    pn: 'No.1 33371-14031 ×2 · No.2 / No.3 33371-14010 ×2 + ×2',
  },
  'g:needles': {
    tr: '1., 2. ve 3. vites dişlileri ana mil üzerinde, ara milin 5. vites dişlisi ara mil üzerinde iğneli rulmanlarla döner. Dişli mile kilitli değilken mil ile dişli arasındaki hız farkını bu rulmanlar taşır.',
    en: '1st, 2nd and 3rd gears turn on needle roller bearings on the mainshaft, the counter 5th gear on the countershaft. While a gear is not locked to its shaft these rollers carry the speed difference between them.',
    pn: v('1. 90364-39011 · 2. 90364-38002 · 3. 90364-35005 · ara mil 5. 90364-26002', '1st 90364-39011 · 2nd 90364-38002 · 3rd 90364-35005 · counter 5th 90364-26002'),
  },
  'g:thrustWashers': {
    tr: 'Baskı pulları ve iç bilezikler her boşta dönen dişlinin eksenel konumunu ve boşluğunu belirler; vitese geçişte bileziğin ittiği kuvveti karşılarlar.',
    en: 'Thrust washers and inner races set each free gear\'s axial position and end float and take the push of the sleeve during a shift.',
    pn: v('4. vites pulu 33349-35010 · 1. vites iç bileziği 33355-35020', '4th thrust washer 33349-35010 · 1st inner race 33355-35020'),
  },
  'g:snapRings': {
    tr: 'Mil segmanları göbekleri, rulmanları ve pulları yerinde tutar. Seçmeli kalınlıklarda satılır; montajda boşluk ölçülür ve sıfıra yakın tutan kalınlık seçilir.',
    en: 'Shaft snap rings hold the hubs, bearings and washers in place. Sold in selective thicknesses; end float is measured on assembly and the thickness that brings it near zero is picked.',
    pn: v('göbekler 90520-28012 … · orta rulman 90520-71221, 90520-25005 … -25017 · ara mil 5. 90520-19008 … -19014', 'hubs 90520-28012 … · centre bearing 90520-71221, 90520-25005 … -25017 · counter 5th 90520-19008 … -19014'),
  },
  'g:main': {
    tr: 'Ana (çıkış) mili şanzımanın çıkışıdır: hangi dişli kilitliyse o oranda döner, arkası transfer kutusunun giriş dişlisini taşır. Önü pilot iğnelerle giriş milinde, ortası gövde arka duvarındaki bilyalı rulmanda yataklanır; 5. vites dişlisi bunun arkasına preslidir.',
    en: 'The output (main) shaft is the gearbox output: it turns at whichever ratio is locked and carries the transfer case\'s input gear at its tail. Its nose rides in the input shaft on the pilot needles, its middle in the case\'s back wall on a ball bearing; 5th gear is pressed on behind that.',
    pn: v('33321-35111 · transfer giriş dişlisi 36212-35012', '33321-35111 · transfer input gear 36212-35012'),
  },
  'g:rearBearing': {
    tr: 'Ana milin orta bilyalı rulmanı gövdenin arka duvarında oturur; 5. vites takımı bunun arkasında, ara gövdenin içinde çalışır. Dış bileziğindeki segman duvara, seçmeli segman mile sabitler.',
    en: 'The output shaft\'s centre ball bearing sits in the case\'s back wall; the 5th set works behind it, inside the adapter housing. A snap ring on its outer race locates it in the wall, a selective one on the shaft.',
    pn: '90363-30059',
  },
  'g:bearingPlate': {
    tr: 'Arka rulman tespit plakası rulmanları gövde duvarına bastırır; ana mil ve ara mil orta rulmanlarının ikisini birden tutar.',
    en: 'The rear bearing retainer plate clamps the bearings to the case wall; it holds both the mainshaft and the countershaft centre bearings.',
    pn: '33151-35030',
  },
  'g:gear5': {
    tr: '5. vites dişlisi (24 diş) ana mile preslidir ve hep onunla döner; eşi olan 47 dişli ara mil dişlisini sürekli döndürür. 5. vites G52\'de ara mil tarafında kilitlenir: ara mil 5. dişlisi ara mile bağlanınca güç giriş → ara mil → bu dişli → ana mil yolunu izler, oran 0.851, overdrive.',
    en: '5th gear (24 teeth) is pressed on the output shaft and always turns with it, driving its 47-tooth mate on the countershaft all the time. In the G52 5th is locked on the countershaft side: when the counter 5th gear is coupled to the countershaft, power runs input → countershaft → this gear → mainshaft, ratio 0.851, an overdrive.',
    pn: '33336-28020',
  },
  'g:counter': {
    tr: 'Ara mil (layşaft) tek parça bir dişli bloğudur: giriş milinden tahrik alan 30 dişli ile 3., 2., 1. vites dişlileri (31-25-14) ve 13 dişli geri vites dişleri üzerine işlenmiştir. Giriş milinden ters yönde döner ve ana mildeki boşta dişlileri her zaman döndürür. Diş sayıları oranlardan çıkarılmıştır.',
    en: 'The countershaft is a one-piece cluster gear: the 30-tooth driven gear, the 3rd, 2nd and 1st gears (31-25-14) and the 13 reverse teeth are cut on it. It turns the opposite way from the input and keeps every free mainshaft gear turning. Tooth counts are derived from the ratios.',
    pn: '33421-35170',
  },
  'g:counter5': {
    tr: 'Ara milin 5. vites dişlisi (47 diş) ara gövdenin içinde, ara milin arka ucunda iğneli rulmanla boşta döner; ana mildeki 24 dişli onu sürekli döndürür. 5. vitese geçince bilezik bunu ara mile kilitler. Seçmeli segmanla konumlanır.',
    en: 'The countershaft\'s 5th gear (47 teeth) runs free on needle rollers at the shaft\'s rear end inside the adapter, driven all the time by the 24-tooth gear on the mainshaft. Shifting into 5th locks it to the countershaft. A selective snap ring locates it.',
    pn: '33046-35061 → 33046-35062',
  },
  'g:hub5': {
    tr: '5. vites senkromeç göbeği, EPC adıyla "freze parçası No.5", ara milin arka ucuna frezelidir ve hep onunla döner. Kamaları ve yaylarını taşır; No.3 bileziği üzerinde kayar.',
    en: 'The 5th clutch hub, "spline piece No.5" in the EPC, is splined to the countershaft\'s rear end and always turns with it. It carries the keys and springs; the No.3 sleeve slides on it.',
    pn: '33318-35030',
  },
  'g:sleeve5': {
    tr: '5. vites kavrama bileziği (No.3) arkaya kayınca ara mil 5. dişlisini ara mile kilitler ve 5. vites (overdrive, 0.851) devreye girer. 5-R çatal mili geri vites için öne kayarken bu bilezik boşta kalır; geri vites ara dişliyle yapılır, senkromeçsizdir.',
    en: 'The 5th sleeve No.3 locks the counter 5th gear to the countershaft when it slides back, engaging 5th (overdrive, 0.851). When the 5-R shaft goes forward for reverse this sleeve stays in neutral; reverse is done by the idler, without a synchroniser.',
    pn: '33395-28010',
  },
  'g:ring5': {
    tr: '5. vites pirinç senkromeç halkası (No.3), ara mil 5. dişlisinin konisi ile göbek arasında; 4\'ten 5\'e geçişte dişlinin hızını ara mile eşitler.',
    en: 'The 5th gear brass synchroniser ring No.3 sits between the counter 5th gear\'s cone and the hub; it matches the gear\'s speed to the countershaft on the 4-5 shift.',
    pn: '33367-14010 ×1',
  },
  'g:counterBearings': {
    tr: 'Ara mili ön duvarda taşıyan bilyalı rulman ve arka duvardaki orta rulman. Boşta, debriyaj bağlıyken gelen uğultu ara mil rulmanlarının sesidir; pedala basınca kesilir.',
    en: 'The ball bearing that carries the countershaft in the front wall and the centre bearing in the back wall. A whine at idle with the clutch engaged that stops when the pedal goes down is these bearings.',
    pn: v('ön 90365-25023 · orta 90365-31004 → -31006 · segmanlar 90520-49222, 90520-23115 …', 'front 90365-25023 · centre 90365-31004 → -31006 · snap rings 90520-49222, 90520-23115 …'),
  },
  'g:idler': {
    tr: 'Geri vites ara dişlisi (18 diş) mili üzerinde kayar: boşta ve ileri viteslerde öne çekilmiş, yalnızca ara milin 13 dişlisiyle temastadır; geri vites seçilince kol onu arkaya kaydırır ve 1-2 bileziğinin 37 dişine de girer. Böylece dönüş yönü ters çevrilir. Diş sayısı oranı değiştirmez, yalnızca yönü; geri vitesin uğultusu bu düz dişlilerdendir.',
    en: 'The reverse idler (18 teeth) slides on its shaft: in neutral and the forward gears it is parked forward, meshing only the countershaft\'s 13 teeth; when reverse is picked the arm slides it back into the 37 teeth on the 1-2 sleeve as well. That reverses the rotation. Its tooth count changes only the direction, not the ratio; the whine of reverse comes from these straight-cut teeth.',
    pn: '33402-35050 → 33402-60040',
  },
  'g:idlerShaft': {
    tr: 'Ara dişli mili gövdeye oturur ve bir tespit plakasıyla dönmeye ve kaymaya karşı tutulur; dişli üzerinde kayar ve döner. Aşınan mil geri viteste ötmeye yol açar.',
    en: 'The idler shaft sits in the case and is held against turning and sliding by a stopper plate; the gear slides and turns on it. A worn shaft makes reverse howl.',
    pn: v('mil 33451-28010 → -28011 · plaka 33452-36030', 'shaft 33451-28010 → -28011 · stopper 33452-36030'),
  },
  'g:case': {
    tr: 'Alüminyum döküm şanzıman gövdesi millerin ön ve orta rulmanlarını taşır ve yağı tutar; önü debriyaj muhafazasına, arkası transfer ara gövdesine cıvatalanır. Üstünde çatal millerinin delikleri, yanında dolum, altında boşaltma tapası vardır. Yağ seviyesi dolum deliğinin alt kenarıdır; GL-4 75W-90.',
    en: 'The cast-aluminium transmission case carries the shafts\' front and centre bearings and holds the oil; it bolts to the clutch housing at the front and the transfer adapter at the back. The fork shaft bores are on top, the filler plug on the side, the drain plug underneath. The oil level is the bottom of the filler hole; GL-4 75W-90.',
    pn: v('33101-35070 · komple şanzıman 33030-35690 → -35691', '33101-35070 · complete transmission 33030-35690 → -35691'),
  },
  'g:adapter': {
    tr: 'Transfer ara gövdesi (uzatma) ana gövdenin arkasına cıvatalanır, 5. vites takımını ve çatal başlıklarını örter, üstünde vites kolu yuvasını, altında şanzıman takozunu, arkasında transfer kutusunu taşır. İçinde yağ toplama borusu, arkasında çıkış keçesi vardır.',
    en: 'The transfer adapter (extension) bolts to the back of the main case, covers the 5th set and the shift heads, and carries the shift lever retainer on top, the transmission mount underneath and the transfer case behind. It holds an oil receiver pipe inside and the output seal at the back.',
    pn: v('36107-35091 → -35092 · yağ borusu 33124-35020 · keçe 90311-32009 · tapalar 90341-18006, 90341-30003', '36107-35091 → -35092 · oil receiver 33124-35020 · seal 90311-32009 · plugs 90341-18006, 90341-30003'),
  },
  'g:caseGasket': {
    tr: 'Gövde ile ara gövde arasında conta yoktur: yüzeyler silikon sızdırmazlık macunuyla (FIPG) birleştirilir; ara gövde ile transfer arasında ise kâğıt conta vardır. Şanzıman ile transfer ayrı yağ hacimleridir.',
    en: 'There is no gasket between case and adapter: the faces are joined with formed-in-place silicone (FIPG); between adapter and transfer there is a paper gasket. Gearbox and transfer are separate oil volumes.',
    pn: v('FIPG 08826-00090 · transfer contası: EPC, şasi numarasıyla', 'FIPG 08826-00090 · transfer gasket: EPC, by chassis number'),
  },
  'g:caseBolts': {
    tr: 'Ara gövdeyi ana gövdeye bağlayan cıvatalar; boyları farklıdır, söküldüğü sırayla takılır.',
    en: 'The bolts that hold the adapter to the main case; they come in different lengths and go back where they came from.',
    pn: v("EPC'den şasi numarasıyla", 'EPC, by chassis number'),
  },
  'g:drainPlug': {
    tr: 'Boşaltma tapası gövdenin altındadır; pulu her açılışta yenilenir. Çıkan yağdaki parlak talaş dişli ya da rulman aşınmasının ilk işaretidir.',
    en: 'The drain plug is on the bottom of the case; its washer is renewed each time. Bright swarf in the old oil is the first sign of gear or bearing wear.',
    pn: v('90341-18057 · pulu 90430-18008', '90341-18057 · gasket 90430-18008'),
  },
  'g:fillPlug': {
    tr: 'Dolum tapası gövdenin yan yüzündedir ve yağ seviyesini belirler: yağ tapa deliğinin alt kenarına kadar doldurulur.',
    en: 'The filler plug on the side of the case sets the oil level: fill to the bottom edge of its hole.',
    pn: '90341-18019',
  },
  'g:breather': {
    tr: 'Havalandırma tapası vites kolu yuvasının üzerindedir, yağ hacminin en yüksek noktası; ısınan şanzımanın içindeki basıncı dışarı verir. Tıkanırsa yağ keçelerden dışarı itilir; derin suda su alabilecek nokta burasıdır.',
    en: 'The breather sits on the shift lever retainer, the highest point of the oil space, and lets the pressure of a warming gearbox out. Blocked, it pushes oil past the seals; in deep water this is where water can get in.',
    pn: '90930-03075',
  },
  'g:oil': {
    tr: 'Şanzıman yağı dolum tapası deliğinin alt kenarına kadar durur; ara mil ve dişliler içine dalar, dönerken yağı yataklara ve senkromeçlere sıçratır. 75W-90 GL-4 (GL-5 de verilir). Kapasite: LN106 el kitabı aktarımı 3.9 L, başka listelerde 2.2–2.4 L; doğrulanmadı. Cam görünümde seviye görünür.',
    en: "The gear oil stands at the bottom edge of the filler hole; the countershaft and gears dip into it and splash it onto the bearings and synchronisers as they turn. 75W-90 GL-4 (GL-5 also given). Capacity: 3.9 L quoted from the LN106 manual, 2.2–2.4 L in other lists; unverified. The glass view shows the level.",
    pn: v('kapasite kaynaklara göre değişir', 'capacity differs between sources'),
  },
  'g:backupSwitch': {
    tr: 'Geri vites müşiri ara gövdenin yanındadır; 5-R çatal mili geri vitese kayınca pimi iter ve geri vites lambalarını yakar.',
    en: 'The back-up light switch sits on the side of the adapter; when the 5-R fork shaft slides into reverse it pushes the switch pin and lights the reversing lamps.',
    pn: '84210-12040 → 84210-52050',
  },
  'g:mount': {
    tr: 'Şanzıman takozu motor-şanzıman bloğunun arka desteğidir: lastik yastık titreşimi keser, braketi şasi traversine oturur. Kopuk bir takoz vites değiştirirken tüm bloğun kıpırdamasına yol açar.',
    en: 'The transmission mount is the rear support of the engine-gearbox block: a rubber cushion that cuts vibration, its bracket on the frame crossmember. A torn mount lets the whole block lurch on every shift.',
    pn: '12371-54060',
  },
  'g:rail12': {
    tr: '1-2 çatal mili gövdenin üstünde öne arkaya kayar; üzerinde 1-2 çatalı ve kol yuvası (başlık) vardır. Kilit bilyası üç çentiğinden birine oturur: 1, boş, 2. Gerçek G52\'de beş çatal mili vardır; burada kumanda üç mil olarak sadeleştirilmiştir.',
    en: 'The 1-2 fork shaft slides fore and aft in the top of the case; it carries the 1-2 fork and a shift head. The detent ball drops into one of its three notches: 1st, neutral, 2nd. The real G52 has five fork shafts; the linkage is simplified to three here.',
    pn: '33242-35022',
  },
  'g:rail34': {
    tr: '3-4 çatal mili ortadaki mildir; boşta vites kolunun ucu bu milin başlığında bekler.',
    en: 'The 3-4 fork shaft is the centre one; in neutral the lever\'s tip rests in this shaft\'s head.',
    pn: '33243-35042',
  },
  'g:rail5R': {
    tr: '5-R çatal mili 5. ve geri vitesi kumanda eder: arkaya kayınca 5. vites çatalını, öne kayınca geri vites başlığını götürür. Geri vites müşirine basan kısım bu mildedir.',
    en: 'The 5-R fork shaft works 5th and reverse: back it carries the 5th fork, forward the reverse shift head. The part that presses the back-up switch is on this shaft.',
    pn: v('No.3 33244-35021 → -35050 · No.4 33245-35040 → -35080 · No.5 33246-35020', 'No.3 33244-35021 → -35050 · No.4 33245-35040 → -35080 · No.5 33246-35020'),
  },
  'g:fork12': {
    tr: '1-2 vites çatalı (No.1) milinden aşağı iner ve 1-2 bileziğinin oyuğunu iki yanından kavrar; mil kayınca bileziği dişliye iter.',
    en: 'The 1-2 shift fork No.1 drops from its shaft and grips the 1-2 sleeve\'s groove on both sides; as the shaft slides it pushes the sleeve onto the gear.',
    pn: '33212-35023',
  },
  'g:fork34': {
    tr: '3-4 vites çatalı (No.2) 3-4 bileziğini kaydırır. Çatalın bileziğe sürtünen uçları aşınır; aşınan çatal vitesin tam oturmamasına ve atmasına yol açar.',
    en: 'The 3-4 shift fork No.2 moves the 3-4 sleeve. The fork\'s pads that rub the sleeve wear; a worn fork stops the gear seating fully and lets it jump out.',
    pn: '33213-35032 → 33213-35033',
  },
  'g:fork5': {
    tr: '5. vites çatalı (No.3) uzundur: milinden aşağı, ana milin yanından geçip ara gövdenin içinde ara mil üzerindeki No.3 bileziğini kaydırır.',
    en: 'The 5th shift fork No.3 is long: it reaches down from its shaft past the mainshaft to move the No.3 sleeve on the countershaft inside the adapter.',
    pn: '33214-35020 → 33214-35040',
  },
  'g:forkPins': {
    tr: 'Yaylı (yarık) pimler çatalları ve başlıkları millerine sabitler; sökerken dışarı sürülür, takarken yenisi kullanılır. İki başlık cıvatayla bağlıdır.',
    en: 'Slotted spring pins fix the forks and heads to their shafts; they are driven out on disassembly and new ones go in. Two heads are held by bolts.',
    pn: v('90254-05001 ×3 · cıvatalar 90105-06052 ×2', '90254-05001 ×3 · bolts 90105-06052 ×2'),
  },
  'g:shiftHeads': {
    tr: 'Çatal başlıkları millerin arka uçlarındaki yuvalardır; vites kolunun alt ucu yana kayarak birini seçer, öne arkaya iterek o mili kaydırır. H deseninin mekanik karşılığı budur.',
    en: 'The shift heads are the slotted blocks on the shafts\' rear ends; the lever\'s lower tip picks one by moving sideways and slides that shaft by moving fore and aft. This is the H pattern in metal.',
    pn: v("EPC'den şasi numarasıyla", 'EPC, by chassis number'),
  },
  'g:detents': {
    tr: 'Kilit bilyaları ve yayları her çatal milini çentiklerinde tutar: vitesin "oturma" hissi ve yerinde kalması bunlardandır. Yayların üzerini dişli tapalar kapatır. Zayıf yay vitesin atmasına yol açar.',
    en: 'The detent balls and springs hold each fork shaft in its notches: the click of a gear seating and its staying put come from them. Threaded plugs close over the springs. A weak spring lets a gear jump out.',
    pn: v('bilya 90360-10003 ×6 · yaylar 90501-14123, 90501-14132 ×3, 90501-10061 · tapalar 90341-12008 ×6', 'balls 90360-10003 ×6 · springs 90501-14123, 90501-14132 ×3, 90501-10061 · plugs 90341-12008 ×6'),
  },
  'g:interlock': {
    tr: 'Kilitleme pimleri ve bilyası miller arasında yatar; bir mil kayınca komşularını kilitler. Aynı anda iki vitesin takılması böyle engellenir.',
    en: 'The interlock pins and ball lie between the shafts; when one shaft slides it locks its neighbours. That is what stops two gears engaging at once.',
    pn: v('pimler 90361-10002 / 90361-10003 · bilya 90360-10003 · No.2 pimler 90250-05020 ×2', 'pins 90361-10002 / 90361-10003 · ball 90360-10003 · No.2 pins 90250-05020 ×2'),
  },
  'g:revHead': {
    tr: 'Geri vites başlığı 5-R mili üzerindedir; mil geri vites için öne kayınca pimi geri vites kolunun üst ucunu götürür. 5\'ten R\'ye yanlışlıkla geçişi vites kolu yuvasındaki yaylı kısıtlama pimi zorlaştırır.',
    en: 'The reverse shift head sits on the 5-R shaft; when the shaft goes forward for reverse its pin takes the top of the reverse arm with it. A spring-loaded restrict pin in the lever retainer resists an accidental 5-to-R move.',
    pn: v('33231-35040 → -35070 · kısıtlama pimi 33280-35020 → -35021 (sağ) / 33280-35030 → -35031 (sol)', '33231-35040 → -35070 · restrict pin 33280-35020 → -35021 (RH) / 33280-35030 → -35031 (LH)'),
  },
  'g:revArm': {
    tr: 'Geri vites kolu gövde duvarındaki brakete pimlenmiş bir manivelâdır: üst ucu başlığın pimiyle öne gidince alt ucundaki pabuç ara dişlinin oyuğunu arkaya çeker ve dişliyi 1-2 bileziğinin geri vites dişlerine sokar.',
    en: 'The reverse shift arm is a lever pinned to a bracket on the case wall: as the head\'s pin takes its top forward, the shoe at its bottom pulls the idler\'s groove back and slides the gear into the reverse teeth on the 1-2 sleeve.',
    pn: v('kol 33221-28010 · pabuç 33225-35030 · braket 33228-28010 · geri çatalı 33211-28010', 'arm 33221-28010 · shoe 33225-35030 · bracket 33228-28010 · reverse fork 33211-28010'),
  },
  'g:leverRetainer': {
    tr: 'Vites kolu yuvası (kontrol muhafazası) ara gövdenin üstüne cıvatalanır ve kolun küresel mafsalını taşır; kol bu yuvanın içinde her yöne eğilir. Havalandırma tapası ve geri vites kısıtlama pimi de buradadır.',
    en: 'The shift lever retainer (control housing) bolts to the top of the adapter and carries the lever\'s ball joint; the lever tilts in every direction inside it. The breather and the reverse restrict pin live here too.',
    pn: v('33506-60020 → -60030 · iç kol yuvası 33521-35090', '33506-60020 → -60030 · inner lever housing 33521-35090'),
  },
  'g:leverRetGasket': {
    tr: 'Yuva contası ve dört cıvatası; yuva söküldüğünde yağ sızmasın diye yenilenir.',
    en: 'The retainer gasket and its four bolts; renewed when the retainer comes off so it does not weep oil.',
    pn: '33584-60010',
  },
  'g:leverSeat': {
    tr: 'Plastik küresel yatak (burç) kolun küresini sarar; aşındığında kol boşlar ve sallanır. Ucuz bir parçadır, kol boşluğunun ilk çaresidir.',
    en: 'The plastic ball seat bush wraps the lever\'s ball; worn, the lever gets sloppy and rattles. A cheap part and the first cure for lever play.',
    pn: '33548-31010',
  },
  'g:leverCap': {
    tr: 'Baskı kapağı ve yayı küreyi yatağına bastırır ve kolun titreşimini alır; kapak yuvaya bayonet gibi çevrilerek kilitlenir.',
    en: 'The cap and spring press the ball into its seat and damp the lever\'s vibration; the cap locks into the retainer with a bayonet turn.',
    pn: v("EPC'den şasi numarasıyla", 'EPC, by chassis number'),
  },
  'g:bootInner': {
    tr: 'İç toz körüğü yuvanın ağzını kapatır; tozu ve suyu küreden uzak tutar. Yırtılınca kol kumu çeker ve yatak hızla aşınır.',
    en: 'The inner dust boot closes the retainer\'s mouth and keeps dust and water off the ball. Torn, the lever draws in grit and the seat wears fast.',
    pn: '33555-60030',
  },
  'g:lever': {
    tr: 'Vites kolu küresinin etrafında eğilen bir manivelâdır: topuzu sola götürünce alt ucu sağa gider ve 1-2 milinin başlığını bulur; öne itince alt uç geriye gider ve mili kaydırır. Uzun kol küçük kuvvetle bilezik ve halkaları kaydırır. Kabinde neredeyse dik durur, hafifçe geriye ve sürücüye yatar; transfer kolu körüğünün hemen arkasından çıkar (1990 model pikap kabin fotoğrafı).',
    en: 'The gear lever is a lever about its ball: move the knob left and its lower tip goes right into the 1-2 shaft\'s head; push forward and the tip goes back, sliding the shaft. The long lever moves sleeve and rings with little effort. In the cab it stands nearly upright with a slight lean back and toward the driver; the transfer lever comes up right behind its boot (a 1990 pickup cab photo).',
    pn: v('33530-35180 (sağdan direksiyon; soldan için EPC)', '33530-35180 (RHD; LHD: EPC)'),
  },
  'g:bootOuter': {
    tr: 'Konsol körüğü kabin tabanındaki deliği kapatır; kolla birlikte eğilir, motor sesini ve sıcağı kabinden uzak tutar.',
    en: 'The console boot closes the hole in the cab floor; it flexes with the lever and keeps engine noise and heat out of the cab.',
    pn: v("EPC'den şasi numarasıyla", 'EPC, by chassis number'),
  },
  'g:knob': {
    tr: 'Vites topuzu kolun ucuna vidalıdır ve 5 ileri 1 geri H desenini taşır: 1-2 solda, 3-4 ortada, 5 sağ önde, R sağ arkada. Elin dokunduğu tek şanzıman parçasıdır. Son iki hane rengi gösterir.',
    en: 'The gear knob screws onto the lever and carries the five-forward H pattern: 1-2 left, 3-4 centre, 5 right-forward, R right-back. It is the only gearbox part a hand ever touches. The last two digits are the colour.',
    pn: v('33504-35030-xx (renk) · siyah 33504-14050-01', '33504-35030-xx (colour) · black 33504-14050-01'),
  },
};
