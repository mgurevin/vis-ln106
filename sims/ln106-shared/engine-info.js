// What every engine part is for, Turkish first and English after, keyed e:<key> with the keys of engine.js
// ENGINE_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, 1988-99) in groups 1104
// (cylinder head), 1105 (block), 1106 (timing cover & rear end plate), 1107 (mounting), 1201 (ventilation hose), 1301
// (crankshaft & piston), 1302 (camshaft & valve), 1501-1503 (oil pump, filter, cooler), 1601 (water pump), 1605
// (V-belt), 1701 (manifold), 1901 (glow plug), 1903-1905 (alternator, starter, vacuum pump), 1603 (fan belt adjusting bar), 2201-2202 (injection
// nozzle, injection pump), read on partsouq in December 2026; "→" marks a superseded number. A pn given as {tr, en}
// carries a word that needs translating. Torques and clearances are the 2L/3L repair manual's. The layout follows
// the manual, the EPC figures and owners' photographs (pass of 2026-12-10): intake, injection pump, oil filter and cooler,
// water outlet and power steering pump on the left, exhaust and alternator on the right; the starter's side, the exact
// routes and every dimension are the model's, said so where it matters.
const v = (tr, en) => ({tr, en});
export const EN_INFO = {
  'e:oilPan': {
    tr: 'Yağ karteri motor yağının haznesidir: bloğun altına contayla cıvatalı sac kap. Çalışmazken bütün yağ burada toplanır; pompa süzgeçten çeker, soğutucu ve filtreden geçirip yataklara basar, yağ geri süzülür.',
    en: "The oil pan is the engine oil's reservoir: a pressed-steel pan bolted under the block on a gasket. All the oil collects here at rest; the pump draws it through the strainer, pushes it through the cooler and filter to the bearings, and it drains back.",
    pn: v('12101-54132 → 54133 · karter contası 1105 grubunda okunmadı', '12101-54132 → 54133 · pan gasket not read in group 1105'),
  },
  'e:oilStrainer': {
    tr: 'Emiş süzgeci karterin dibine yakın durur, borusu bloktaki pompa kanalına çıkar: kaba pislik pompaya girmeden tutulur. Contası ve iki saplamayla bloğa bağlıdır.',
    en: "The strainer sits near the pan's floor, its pipe rising to the pump passage in the block: coarse dirt is kept out of the pump. A gasket and two studs hold it to the block.",
    pn: v('15104-54130 · conta 15149-54012 → 54030 · saplamalar 92122-40816 ×2', '15104-54130 · gasket 15149-54012 → 54030 · studs 92122-40816 ×2'),
  },
  'e:oilDrain': {
    tr: 'Boşaltma tapası karterin en alçak noktasındadır; her yağ değişiminde pulu yenilenir.',
    en: "The drain plug sits at the pan's lowest point; its washer is renewed at every oil change.",
    pn: v('90341-12012 · pul 90430-12027 → 12031', '90341-12012 · gasket 90430-12027 → 12031'),
  },
  'e:engineOil': {
    tr: "Motor yağı: filtreyle 5.8 L, SAE 20W-40 API CD (kılavuz ekinin değeri; önceki 5.3 L bir forum aktarımıydı). Seviye çubuğunun iki çizgisi arasında tutulur; cam görünümde karterdeki hacim görünür.",
    en: "Engine oil: 5.8 L with filter, SAE 20W-40 API CD (the manual supplement's figure; the earlier 5.3 L was a forum quote). Kept between the dipstick's marks; the glass view shows the volume in the pan.",
    pn: v('kapasite: kılavuz eki, filtreyle 5.8 L', 'capacity: manual supplement, 5.8 L with filter'),
  },
  'e:oilPump': {
    tr: 'Trokoid (iç dişli) yağ pompası triger dişli kutusunun içinde, krank burnunun üzerindedir: krank iç rotoru doğrudan döndürür, dış rotor eksantrik kovanında birlikte döner ve aralarındaki boşluklar süzgeçten emilen yağı taşır. Tahliye valfi basıncı sınırlar; kapak plakası pompanın önünü kapatır.',
    en: "The trochoid (gerotor) oil pump sits in the timing gear case on the crank's nose: the crank drives the inner rotor directly, the outer rotor turns with it in its offset bore and the chambers between them carry the oil drawn from the strainer. The relief valve limits the pressure; the cover plate closes the pump's front.",
    pn: v('kapak 15115-54021 · iç rotor 15121-54020 · dış rotor 15122-54020 · tahliye valfi 15131-54010 · yayı 15132-54010 · tapası 15133-54010', 'cover 15115-54021 · drive rotor 15121-54020 · driven rotor 15122-54020 · relief valve 15131-54010 · spring 15132-54010 · plug 15133-54010'),
  },
  'e:mainBearings': {
    tr: 'Beş ana yatak kepi krankı bloğun yatak yuvalarına bağlar; her kepi iki cıvata tutar. İçlerindeki ince çelik sırtlı kusinetler kaymalı yataktır: krank muylusu yağ filminde döner, metal metale değmez. Kepler bloğun parçasıdır, ayrı satılmaz.',
    en: 'Five main bearing caps clamp the crank into the saddles of the block, two bolts each. The thin steel-backed shells inside are plain bearings: the journal turns on an oil film and metal never touches metal. The caps belong to the block and are not sold apart.',
    pn: v('cıvatalar 90910-02061 ×10 · kusinet takımları 11704-54061 / 11705-54061 → 54080', 'bolts 90910-02061 ×10 · bearing sets 11704-54061 / 11705-54061 → 54080'),
  },
  'e:thrustWasher': {
    tr: 'Eksenel yatak pulları No.3 ana yatağın iki yanındadır: krankın ileri geri kaymasını (debriyaj basınca gelen kuvveti) karşılar. Standart ve kalın (O/S) ölçüleri vardır.',
    en: "The thrust washers sit either side of the No.3 main bearing: they take the crank's end float (the push of the clutch). Standard and oversize thicknesses are listed.",
    pn: v('11011-54020 STD · O/S 11012 / 11013-54020', '11011-54020 STD · O/S 11012 / 11013-54020'),
  },
  'e:crankshaft': {
    tr: 'Krank mili pistonların gidip gelmesini dönmeye çevirir: dört kol muylusu düz düzlemde (1 ve 4 üstte iken 2 ve 3 altta), beş ana muylu, sekiz karşı ağırlık. Arka flanşına volan, ön burnuna triger kasnağı ve V kayış kasnağı takılır. Önden bakınca saat yönünde döner; ateşleme sırası 1-3-4-2.',
    en: 'The crankshaft turns the pistons\' reciprocation into rotation: four pins in one plane (1 and 4 up while 2 and 3 are down), five main journals, eight counterweights. The flywheel bolts to its rear flange, the timing pulley and the V-belt pulley sit on its nose. It turns clockwise seen from the front; firing order 1-3-4-2.',
    pn: v('13401-54060 → 54061 · volan cıvataları 90105-12109 ×8 · volan pimleri 90250-08054 ×3 · volan dişlisi 13453-54010 (volan c:flywheel 13405-54070)', '13401-54060 → 54061 · flywheel bolts 90105-12109 ×8 · flywheel pins 90250-08054 ×3 · ring gear 13453-54010 (the flywheel is c:flywheel 13405-54070)'),
  },
  'e:rearSeal': {
    tr: 'Arka krank keçesi flanşın hemen önünde, bloğa cıvatalı alüminyum tutucunun içindedir: dönen flanşa dudağıyla sürtünür ve karter yağını debriyaj muhafazasından uzak tutar. Tutucu bloğa contayla oturur.',
    en: "The rear oil seal sits just ahead of the flange in an aluminium retainer bolted to the block: its lip rides on the turning flange and keeps the crankcase oil out of the clutch housing. The retainer sits on a gasket.",
    pn: v('keçe 90311-85006 → 85009 · tutucu 11381-54020 → 54030 · conta 11383-54030 · pimler 90253-11021 ×2', 'seal 90311-85006 → 85009 · retainer 11381-54020 → 54030 · gasket 11383-54030 · pins 90253-11021 ×2'),
  },
  'e:endPlate': {
    tr: 'Arka uç plakası blok ile debriyaj muhafazası arasındaki sac levhadır; muhafaza ona ve bloğa cıvatalanır. Alt kenarındaki toz keçesi volan boşluğunu kapatır.',
    en: 'The rear end plate is the steel sheet between the block and the clutch housing; the housing bolts through it to the block. The dust seal at its lower edge closes the flywheel cavity.',
    pn: v('11355-54070 · toz keçesi 11354-54010 · pimler 90250-10192 ×2', '11355-54070 · dust seal 11354-54010 · pins 90250-10192 ×2'),
  },
  'e:conRods': {
    tr: 'Biyel piston pimini krank muylusuna bağlar: üst gözünde bronz burç, alt gözünde iki yarım kusinet, kepi iki cıvata ve somunla (54 N·m + 90°). Krank döndükçe biyel salınır; modelde uzunluğu her karede piston konumundan çizilir.',
    en: 'The connecting rod links the piston pin to the crank pin: a bronze bush in its small end, two half shells in the big end, the cap on two bolts and nuts (54 N·m + 90°). The rod swings as the crank turns; the model draws it from the piston position every frame.',
    pn: v('13201-59105 → 59106 ×4 · kusinet takımları 13204-54041 / 13205-54041 → 54042 · cıvatalar 13265-54020 → 54021 ×8 · somunlar 90179-10123 ×8 · burç 90999-73115 ×4', '13201-59105 → 59106 ×4 · bearing sets 13204-54041 / 13205-54041 → 54042 · bolts 13265-54020 → 54021 ×8 · nuts 90179-10123 ×8 · bush 90999-73115 ×4'),
  },
  'e:pistons': {
    tr: 'Ø96 alüminyum pistonlar yanma basıncını alır ve biyel üzerinden krankı iter; dolaylı püskürtmeli 3L\'de yanma odası kapaktaki türbülans odasındadır, piston tepesi sığ bir çukur taşır. Pim tam yüzerdir: hem pistonda hem biyel burcunda döner, iki emniyet segmanı tutar. Sıkıştırma 22.2:1.',
    en: 'The Ø96 aluminium pistons take the combustion pressure and push the crank round through the rods; on the indirect-injection 3L the chamber is the swirl chamber in the head, so the crown carries only a shallow bowl. The pin is full-floating, turning in both the piston and the rod bush, held by two snap rings. Compression 22.2:1.',
    pn: v('STD piston numarası okunmadı (katalogda O/S 0.50: 13103-54101 ×4) · emniyet segmanları 90521-31001 ×8', 'STD piston number not read (catalogue shows O/S 0.50: 13103-54101 ×4) · snap rings 90521-31001 ×8'),
  },
  'e:pistonRings': {
    tr: 'Her pistonda üç segman: iki kompresyon segmanı yanma gazını tutar, alttaki yağ segmanı silindir duvarındaki yağı kazıyıp deliklerinden kartere döndürür. Takım halinde satılır; standart ve 0.50 büyük boy.',
    en: 'Three rings per piston: two compression rings hold the combustion gas, the oil ring below scrapes the oil off the bore and returns it through its slots. Sold as a set; standard and 0.50 oversize.',
    pn: v('13011-54120 STD · 13013-54120 O/S 0.50', '13011-54120 STD · 13013-54120 O/S 0.50'),
  },
  'e:block': {
    tr: 'Dökme demir blok dört silindiri (96 × 96 mm, 2779 cc), su ceketini, yağ galerisini ve ana yatak yuvalarını taşır. Sağ alt yanında su boşaltma musluğu, iki yanında su ceketinin kör tapaları, üstünde kapak kılavuz pimleri vardır; sol yüzünün alt ortasında yağ filtresi braketinin oval conta yüzü (çıplak 3L blok fotoğrafları), ana yatak perdelerinde piston soğutma memeleri (e:oilNozzles). Cam görünümde içindeki krank ve pistonlar okunur.',
    en: 'The cast-iron block carries the four cylinders (96 × 96 mm, 2779 cc), the water jacket, the oil gallery and the main bearing saddles. The water drain cock is low on its right face, the jacket\'s tight plugs on both faces, the head\'s dowels on top; low in the middle of its left face the oval gasket pad of the oil filter bracket (bare 3L block photographs), in the main bearing webs the piston cooling nozzles (e:oilNozzles). The glass view shows the crank and pistons inside.',
    pn: v('11401-59505 · boşaltma musluğu 96431-53828 · tapası 96432-23814 · kör tapalar 96411-42500 ×2, 96411-43500 ×4, 96411-45000 · kapak pimleri 90253-15005 ×2 · yağ orifisi 11448-54020 · filtre saplamaları PNC 11425 ×2', '11401-59505 · drain cock 96431-53828 · its plug 96432-23814 · tight plugs 96411-42500 ×2, 96411-43500 ×4, 96411-45000 · head dowels 90253-15005 ×2 · oil orifice 11448-54020 · filter studs PNC 11425 ×2'),
  },
  'e:oilNozzles': {
    tr: 'Dört piston soğutma memesi ana yatak perdelerine vidalıdır: ana yağ galerisinden aldığı yağı, basınç çek valfini açınca pistonun alt yüzüne püskürtür; piston tacını ve pim bölgesini soğutur, segman bölgesinin yağlanmasına yardım eder. EPC\'nin 3L blok çizimi (110622) dört meme ve dört valf listeler; yerleri ve biçimleri kılavuzun yağ memesi şemasına göre modelindir. (Daha önce \'memesiz\' sanılmıştı; düzeltildi.)',
    en: 'Four piston cooling nozzles screw into the main bearing webs: oil from the main gallery sprays the piston\'s underside once the pressure opens the check valve; it cools the crown and the pin area and helps lubricate the ring belt. The EPC\'s 3L block drawing (110622) lists four nozzles and four valves; their places and shapes follow the manual\'s oil-nozzle figure and are the model\'s. (Earlier taken as \'no nozzles\'; corrected.)',
    pn: v('memeler PNC 15708 ×4 · çek valfleri PNC 15605 ×4 (tam numaralar okunmadı)', 'nozzles PNC 15708 ×4 · check valves PNC 15605 ×4 (full numbers not read)'),
  },
  'e:timingCase': {
    tr: 'Triger dişli kutusu bloğun ön yüzüne cıvatalı alüminyum dökümdür: yağ pompasının gövdesi ve ön krank keçesinin yuvasıdır, triger kayışının arka duvarını oluşturur. Su pompası ve enjeksiyon pompası da ona bağlanır.',
    en: "The timing gear case is the aluminium casting on the block's front face: it is the oil pump's body and the seat of the front crankshaft seal, and forms the back wall behind the timing belt. The water pump and the injection pump mount on it too.",
    pn: v('11311-54050 → 54051 / 54052 · keçe 90311-42026 · saplamalar 92132-60828 ×2 · ön plaka contası 11312-54021 · pimler 90253-11021 ×2', '11311-54050 → 54051 / 54052 · seal 90311-42026 · studs 92132-60828 ×2 · front plate gasket 11312-54021 · pins 90253-11021 ×2'),
  },
  'e:crankTimingPulley': {
    tr: 'Krank triger kasnağı dişli kayışı krank burnundan alır; kama ile krank üzerinde konumlanır, kılavuz plakası kayışın öne kaymasını engeller. Eksantrik ve enjeksiyon pompası kasnakları iki kat dişli olduğundan yarı devirde dönerler.',
    en: "The crankshaft timing pulley drives the toothed belt from the crank's nose; a key locates it on the crank, the guide plate keeps the belt from walking forward. The cam and injection pump pulleys have twice its teeth, so they turn at half speed.",
    pn: v('13521-54030 · kama 95161-20622 → 30622 · kayış kılavuzu 13566-54040', '13521-54030 · key 95161-20622 → 30622 · belt guide 13566-54040'),
  },
  'e:crankPulley': {
    tr: 'Krank kasnağı iki V kanallıdır: arka kanal hidrolik direksiyon pompasının kayışını, ön kanal fan ve alternatör kayışını taşır. Dış çevresindeki zaman işareti kapaktaki ibre ile hizalanır. Klimalı araçta ikinci bir kasnak eklenir.',
    en: "The crankshaft pulley has two V-grooves: the rear one carries the power steering pump's belt, the front one the fan and alternator belt. The timing mark on its rim lines up with the pointer on the cover. Air-conditioned trucks add a second pulley.",
    pn: v('13408-54070 → 54080 · cıvata 90119-14031 → 90901-19028 · klima kasnağı No.2 88451-35030', '13408-54070 → 54080 · bolt 90119-14031 → 90901-19028 · A/C pulley No.2 88451-35030'),
  },
  'e:mounts': {
    tr: 'Motor iki ön takoz üzerinde durur: bloğun yanlarındaki braketler kauçuk izolatörlere, izolatörler şasi ayaklarına cıvatalıdır; kauçuk titreşimi keser. Arka izolatör şanzımanın altındadır (şanzıman modülünde değil, çizilmedi). Stabilizatörler kalkışta sallanmayı sınırlar.',
    en: 'The engine stands on two front mounts: brackets on the block\'s sides bolt to rubber insulators, the insulators to frame pedestals; the rubber cuts the vibration. The rear insulator is under the gearbox (not drawn). The stabilizers limit the rocking under load.',
    pn: v('braketler ön No.1 sağ 12311-54090 → 54091, sol 12312-54021 · izolatörler 12361-54121 ×2 · stabilizatörler 12381-54020 ×2 · arka izolatör 12371-54060', 'brackets front No.1 RH 12311-54090 → 54091, LH 12312-54021 · insulators 12361-54121 ×2 · stabilizers 12381-54020 ×2 · rear insulator 12371-54060'),
  },
  'e:headGasket': {
    tr: 'Kapak contası blok ile kapak arasında yanma basıncını, suyu ve yağı ayırır. Dizelde piston çıkıntısına göre kalınlık seçilir. Numarası okunmadı: 1104 grubunun kardeş sayfaları yalnız kapak satırlarını gösterdi.',
    en: 'The head gasket seals combustion pressure, water and oil between block and head. On the diesel its thickness is chosen from the piston protrusion. Number not read: the sibling pages of group 1104 showed only the head rows.',
    pn: v('PNC 11115, numara okunmadı', 'PNC 11115, number not read'),
  },
  'e:head': {
    tr: 'Alüminyum kapak çapraz akışlıdır: emme kanalları soldan, egzoz kanalları sağdan (dört yuvarlak kanal, çift saplamalı) çıkar. Altında dört türbülans odası ve supap oturma yüzeyleri, içinde supap gaytları ve itici yuvaları, üstünde eksantrik yatakları vardır. Enjektörler ve kızdırma bujileri soldaki eğik omzundan odaya girer. Ön yüzünün sol köşesindeki döküm yastık termostat yuvasını taşır (y:waterOutlet); üst flanşına kaldırma kancaları cıvatalıdır (e:hangers). Arka üstteki yarım daire tapa eksantrik yuvasını kapatır.',
    en: 'The aluminium head is cross-flow: intake ports leave to the left, exhaust ports to the right (four round ports with stud pairs). Below it the four swirl chambers and the valve seats, inside the guides and lifter bores, on top the cam bearings. The injectors and glow plugs enter the chambers through its sloped left shoulder. The cast pad at the left corner of its front face carries the thermostat housing (y:waterOutlet); the hanger brackets bolt to its top flange (e:hangers). The semicircular plug at the rear closes the cam bore.',
    pn: v('11101-54130 → 54131 · yarım daire tapa 11183-54020 · kör tapalar 96411-43000, 96411-42500 ×7, 96411-44500 ×2 · borular 90440-15003 ×4 · pimler 90253-11021 ×10', '11101-54130 → 54131 · semicircular plug 11183-54020 · tight plugs 96411-43000, 96411-42500 ×7, 96411-44500 ×2 · tubes 90440-15003 ×4 · pins 90253-11021 ×10'),
  },
  'e:headBolts': {
    tr: 'On sekiz kapak cıvatası kapağı bloğa bağlar: ortadaki iki sırada on No.1, dışta dört No.1 daha, dört köşede uzun No.2 (kılavuz: No.1 107 mm, No.2 127 mm). Kılavuz sıkma 78 N·m, ardından iki kez 90° (açı sıkma).',
    en: 'Eighteen head bolts hold the head down: ten No.1 in the two middle rows, four more No.1 outboard, the four long No.2 at the corners (manual: No.1 107 mm, No.2 127 mm). The manual torques them to 78 N·m, then two further 90° turns.',
    pn: v('90910-02080 ×14 (No.1) · 90910-02081 ×4 (No.2)', '90910-02080 ×14 (No.1) · 90910-02081 ×4 (No.2)'),
  },
  'e:swirlChambers': {
    tr: 'Türbülans odası dolaylı püskürtmeli dizelin kalbidir: kapağın altına sokulan ısıya dayanıklı çelik kap, dar bir boğazla silindire açılır. Piston yükselirken hava boğazdan odaya hızla dolup döner; enjektör yakıtı bu dönen havaya püskürtür, kızdırma bujisi soğukta tutuşturur. Şimler çıkıntıyı ayarlar, pim odayı döndürmez.',
    en: 'The swirl chamber is the heart of the indirect-injection diesel: a heat-resisting steel insert pressed into the head\'s underside, opening to the cylinder through a narrow throat. As the piston rises the air rushes through the throat and spins in the chamber; the injector sprays into this swirl and the glow plug lights it when cold. Shims set the protrusion, the pin keeps the insert from turning.',
    pn: v('11106-54120 ×4 · şimler 11165-54030 (T 0.03) ×8 · pimler 90250-02046 ×4', '11106-54120 ×4 · shims 11165-54030 (T 0.03) ×8 · pins 90250-02046 ×4'),
  },
  'e:valveGuides': {
    tr: 'Gayt burçları kapağa preslenmiş dökme demir kovanlardır; supap sapı içlerinde kayar ve merkezlenir. Emme ve egzoz için aynı numaralar, kapakta ayrı konumlar.',
    en: 'The guide bushes are cast-iron sleeves pressed into the head; the valve stems slide and centre in them. The same numbers serve intake and exhaust, in their own positions in the head.',
    pn: v('emme 11122-54020 / 11123-54020 → 11122-17020 / 11123-17020 ×4 · egzoz aynı numaralar ×4', 'intake 11122-54020 / 11123-54020 → 11122-17020 / 11123-17020 ×4 · exhaust the same numbers ×4'),
  },
  'e:intakeValves': {
    tr: 'Emme supabı her silindirin ön supabıdır (modelde): açıldığında hava sol taraftaki manifolddan silindire dolar. Başı egzozdan büyüktür; kam onu yaklaşık 9 mm iter (model değeri), yay geri kapatır. Soğukta boşluk 0.20-0.30 mm.',
    en: 'The intake valve is the front valve of each cylinder (in the model): open, air fills the cylinder from the manifold on the left. Its head is larger than the exhaust\'s; the cam lifts it about 9 mm (model value), the spring closes it. Cold clearance 0.20-0.30 mm.',
    pn: '13711-54020 ×4',
  },
  'e:exhaustValves': {
    tr: 'Egzoz supabı her silindirin arka supabıdır (modelde): yanmış gaz sağdaki manifolda çıkar. Isıya dayanıklı çelikten, başı emmeden küçük. Soğukta boşluk 0.40-0.50 mm.',
    en: 'The exhaust valve is the rear valve of each cylinder (in the model): the burnt gas leaves to the manifold on the right. Heat-resisting steel, its head smaller than the intake\'s. Cold clearance 0.40-0.50 mm.',
    pn: '13715-54040 ×4',
  },
  'e:valveSprings': {
    tr: 'Supap yayı supabı oturma yüzeyine bastırır ve kam indirdikten sonra geri çeker. Altında çelik oturma pulu, gaytın tepesinde sapı saran keçe kapaktaki yağın yanma odasına sızmasını önler. Modelde yay supapla birlikte kısalır.',
    en: 'The valve spring holds the valve on its seat and returns it after the cam has lifted it. A steel seat washer sits under it; the stem seal on top of the guide keeps the oil in the cover out of the chamber. The model shortens the spring with the valve.',
    pn: v('90504-49001 ×8 · oturma pulları 90201-23003 ×8 · keçeler 90913-02053 → 02110 ×8', '90504-49001 ×8 · seat washers 90201-23003 ×8 · stem seals 90913-02053 → 02110 ×8'),
  },
  'e:retainers': {
    tr: 'Yay tablası yayın üstünde oturur; iki yarım tırnak (konik kilit) supap sapındaki oluğa geçip tablayı sapa bağlar. Yay bu tabla üzerinden supabı çeker.',
    en: 'The retainer sits on top of the spring; two half keepers (cone locks) drop into the groove on the stem and tie the retainer to the valve. The spring pulls the valve through this retainer.',
    pn: v('tablalar 13741-54020 ×8 · tırnaklar 90913-03014 ×16', 'retainers 13741-54020 ×8 · keepers 90913-03014 ×16'),
  },
  'e:lifters': {
    tr: '3L\'de külbütör yoktur: kam doğrudan ters kova biçimli iticiye basar, itici supap sapına. Kova çapı ~41 mm (kılavuz: 40.96-40.97 mm). Supap boşluğu kovanın içine konan ayar şimiyle (2.50-3.30 mm, 0.05 adım, 17 kalınlık) ayarlanır; şim değiştirilir, ayar vidası yoktur.',
    en: 'The 3L has no rocker arms: the cam presses straight on an inverted-bucket lifter, the lifter on the valve stem. The bucket is about 41 mm across (manual: 40.96-40.97 mm). Valve clearance is set with the adjusting shim inside the bucket (2.50-3.30 mm in 0.05 steps, 17 thicknesses); shims are swapped, there is no screw.',
    pn: v('iticiler 13751-54010 ×8 · şimler 13753-54010 … 54490 (T01-T49)', 'lifters 13751-54010 ×8 · shims 13753-54010 … 54490 (T01-T49)'),
  },
  'e:camshaft': {
    tr: 'Tek üstten eksantrik mili sekiz kamla sekiz supabı doğrudan iticiler üzerinden açar; beş muylusu kapaktaki yataklarda döner (kılavuz: No.1 muylu Ø35, ötekiler Ø28). Triger kayışı onu krankın yarı devrinde çevirir: her krank turunda her silindirde bir supap çifti sırayla çalışır. Modelde kamlar ateşleme sırasına göre dizilmiştir ve supapları kaldırır.',
    en: 'The single overhead camshaft opens the eight valves through the lifters with its eight lobes; its five journals turn in the head\'s bearings (manual: No.1 journal Ø35, the rest Ø28). The timing belt drives it at half crank speed: over two crank turns every valve works once. The model sets the lobes to the firing order and lifts the valves from them.',
    pn: v('13501-54070 · yataklar 11802 / 11803 / 11804-54020 → 54021 · kama 90280-05004', '13501-54070 · bearings 11802 / 11803 / 11804-54020 → 54021 · woodruff key 90280-05004'),
  },
  'e:camCaps': {
    tr: 'Beş yatak kepi eksantriği kapağın üstündeki yataklara bağlar, her biri iki cıvatayla (25 N·m); kepler kapakla birlikte işlenir, ayrı satılmaz. Halka pimler kepleri konumlar.',
    en: 'Five bearing caps hold the cam in the saddles on top of the head, two bolts each (25 N·m); the caps are machined with the head and not sold apart. Ring pins locate them.',
    pn: v('cıvatalar 90105-08166 ×10 · halka pimler 90253-11021 ×10', 'bolts 90105-08166 ×10 · ring pins 90253-11021 ×10'),
  },
  'e:camSeal': {
    tr: 'Eksantrik keçesi kapağın ön yüzüne dört cıvatayla bağlı tutucu plakanın içinde, kasnağın arkasındadır: kapaktaki yağın triger kayışına akmasını engeller. Yağ kayışı bozar; keçe sızdırırsa kayışla birlikte değiştirilir.',
    en: 'The cam seal sits in the retainer plate held to the head\'s front face by four bolts, behind the pulley: it keeps the oil in the cover off the timing belt. Oil ruins the belt; a weeping seal is renewed with it.',
    pn: v('tutucu 11382-54020 · keçe 90311-32017 → 32020 · conta 11384-54030 · pimler 90253-11021 ×2', 'retainer 11382-54020 · seal 90311-32017 → 32020 · gasket 11384-54030 · pins 90253-11021 ×2'),
  },
  'e:camPulley': {
    tr: 'Eksantrik triger kasnağı kayıştan hareketi alır; krank kasnağının iki katı dişi vardır (yarı devir). Kaması eksantrik burnuna oturur, cıvatası tutar; zaman işareti kapaktaki işaretle hizalanarak kayış takılır.',
    en: 'The camshaft timing pulley takes the drive from the belt; it has twice the crank pulley\'s teeth (half speed). Its key sits in the cam\'s nose, the bolt holds it; the belt is fitted with its mark against the mark on the cover.',
    pn: v('13523-54040 · kama 90280-05004', '13523-54040 · key 90280-05004'),
  },
  'e:camCover': {
    tr: 'Silindir kapak kapağı iki parçadır (EPC MAK533 çizimi): kapağın üstüne contayla oturan döküm No.1 çerçeve dört cıvatayla (keçeli pullarla) bağlanır; onun üstüne sac No.2 üst kapak ikinci contayla oturur ve kenarındaki on saplamanın kapak somunlarıyla tutulur. Eksantriği ve supap takımını örter, sıçrayan yağı içeride tutar; üstünde yağ dolum boğazı ve havalandırma ayırıcısı vardır. (Önceki sürüm tek parça ve iki somunlu çizilmişti.)',
    en: 'The cylinder head cover is in two pieces (EPC figure MAK533): the cast No.1 frame sits on the head on a gasket and is held by four bolts with seal washers; the pressed No.2 top sits on it on a second gasket and is held by the cap nuts on the ten studs round its rim. It closes over the cam and valve train and keeps the splashing oil in; the oil filler neck and the ventilation separator are on top. (The earlier version was drawn one-piece with two nuts.)',
    pn: v('No.1 kapak PNC 11201 · No.2 kapak PNC 11212 · contalar 11213-54050 (No.1) ve PNC 11224 (No.2) · kapak somunları PNC 11201A ×10 · saplamalar PNC 11158 (çizimden; tam numaralar yalnız No.1 contası için okundu)', 'No.1 cover PNC 11201 · No.2 cover PNC 11212 · gaskets 11213-54050 (No.1) & PNC 11224 (No.2) · cap nuts PNC 11201A ×10 · studs PNC 11158 (from the figure; the full number was read only for the No.1 gasket)'),
  },
  'e:oilFiller': {
    tr: "Dolum kapağı külbütör kapağının arka yarısında, orta hatta yakındır (sahip fotoğrafları); contası buharı içeride tutar. Yağ buradan konur, seviye soldaki çubuktan okunur.",
    en: "The filler cap sits on the rear half of the cam cover near the centre line (owners' photographs); its gasket keeps the vapour in. Oil goes in here, the level is read on the dipstick to the left.",
    pn: v('12180-70020 · conta 12195-70010', '12180-70020 · gasket 12195-70010'),
  },
  'e:hangers': {
    tr: 'İki motor kaldırma kancası kapağın üst flanşına cıvatalıdır: biri sağ önde, öteki sol arkada; motor vinçle çapraz iki noktadan dengede kalkar. Kıvrık sac braketlerdir, delikli kulakları yukarı bakar. Yerleri EPC\'nin montaj grubundaki ön ve arka kanca satırlarına göre, biçimleri modelindir.',
    en: 'Two engine hangers bolt to the head\'s top flange, one at the right front, the other at the left rear: the engine lifts level from the two diagonal points on a crane. They are bent steel brackets with the eyed lug up. Their places follow the front and rear hanger rows in the EPC\'s mounting group; the shapes are the model\'s.',
    pn: v('ön kanca PNC 12281 · arka kanca PNC 12282 (numaralar okunmadı)', 'front hanger PNC 12281 · rear hanger PNC 12282 (numbers not read)'),
  },
  'e:ventHose': {
    tr: "Karter havalandırma hortumu kapaktaki ayırıcıdan emme dirseğinin önündeki hava hortumuna gider: segmanlardan kaçan karter gazları emilen havaya karışıp yanmaya döner (3L'de manifolda değil, hava hortumuna). İki kelepçe.",
    en: "The ventilation hose runs from the separator on the cover to the air hose just ahead of the intake elbow: the blow-by past the rings joins the intake air and goes back to combustion (on the 3L into the air hose, not the manifold). Two clamps.",
    pn: v('12261-54080 · kelepçeler 90467-18003 ×2', '12261-54080 · clamps 90467-18003 ×2'),
  },
  'e:dipstick': {
    tr: "Seviye çubuğu bloğun sol yanındaki kılavuz borudan kartere iner; tutamağı sol arkada, torpido duvarına yakın durur (sahip fotoğrafları). Ucundaki iki çizgi alt ve üst seviyedir; kılavuz boru bir destekle emme manifoldunun saplamasına bağlıdır.",
    en: "The level gauge drops through a guide tube on the block's left side into the pan; its handle stands at the left rear near the firewall (owners' photographs). The two marks at its tip are the low and full levels; a support ties the guide to a stud of the intake manifold.",
    pn: v('çubuk 15301-54080 · kılavuz 11452-54090 · destek 90929-01203', 'gauge 15301-54080 · guide 11452-54090 · support 90929-01203'),
  },
  'e:timingBelt': {
    tr: 'Dişli triger kayışı krank kasnağından eksantrik ve enjeksiyon pompası kasnaklarını yarı devirde çevirir; iki rulo onu gerer ve yönlendirir. Zamanlama bu kayışa bağlıdır: kaçırırsa supaplar ve püskürtme kayar. Dizelde kopması pistonların supaplara çarpmasıdır; kılavuz periyodik değişim ister (modelde kayış sabit çizilir, kasnaklar döner).',
    en: 'The toothed timing belt drives the cam and injection pump pulleys at half crank speed from the crank pulley; two idlers tension and guide it. The timing lives in this belt: a jumped tooth shifts the valves and the injection. On a diesel a snapped belt means pistons meeting valves; the manual sets a change interval (the model draws the belt still, the pulleys turn).',
    pn: '13568-54070 → 13568-59065',
  },
  'e:idler1': {
    tr: 'Rulo No.1 gergi rulosudur: kolu kutuya pimli, gergi yayı onu kayışa doğru çeker; kayış takılırken kol serbest bırakılır, yay gerer, cıvata kilitler. Krank ile pompa kasnağı arasındaki alt sol kolda durur.',
    en: 'Idler No.1 is the tensioner: its arm pivots on the case and the tension spring pulls it against the belt; fitting the belt, the arm is freed, the spring tensions, the bolt locks. It sits on the lower left run between the crank and the pump pulley.',
    pn: v('13505-54020 → 54021 · yay 90506-18060 · yay braketi 13558-54020', '13505-54020 → 54021 · spring 90506-18060 · spring bracket 13558-54020'),
  },
  'e:idler2': {
    tr: 'Rulo No.2 sabittir: krank ile eksantrik kasnağı arasındaki sağ kolda kayışı su pompasının çevresinden geçirir ve sarım açısını artırır.',
    en: 'Idler No.2 is fixed: on the right run between the crank and the cam pulley it leads the belt round the water pump and adds wrap.',
    pn: '13503-54030',
  },
  'e:timingCover1': {
    tr: 'Alt triger kapağı krank kasnağını, ruloları ve enjeksiyon pompası kasnağını örter; kayışı toz, su ve yağdan korur. Sol kenarındaki oyuktan su pompasının giriş ağzı dışarı çıkar; sol üst yüzündeki panjur yarıkları pompa kasnağının arkasını havalandırır (3L ön fotoğrafları). Alt kenarındaki zaman ibresi krank kasnağının işaretiyle hizalanır (üst ölü nokta). Kılavuz: 11 cıvata.',
    en: 'The lower timing cover shields the crank pulley, the idlers and the injection pump pulley; it keeps dust, water and oil off the belt. The water pump\'s inlet stub comes out through the notch in its left edge; the louvres in its upper left face vent the back of the pump pulley (3L front photographs). The timing pointer at its bottom edge lines up with the mark on the crank pulley (TDC). Manual: 11 bolts.',
    pn: v('11321-54020 → 54021 · conta 11328-54021 · ibre 11391-54020 · arka kapak contası 11329-54021 · tapa 90341-18004', '11321-54020 → 54021 · gasket 11328-54021 · pointer 11391-54020 · rear cover gasket 11329-54021 · plug 90341-18004'),
  },
  'e:timingCover2': {
    tr: 'Üst triger kapağı eksantrik kasnağını ve kayışın üst kollarını örten, yukarıya doğru daralan küçük bir sac kalkandır; alt kapağın üst kenarına biner, dört cıvatayla bağlanır. Termostat yuvası sol kenarının dışında, arkasında kalır. Kayış kontrolü için önce bu çıkarılır.',
    en: 'The upper timing cover is a small steel shield over the cam pulley and the belt\'s upper runs, narrowing upward; it laps the lower cover\'s top edge and is held by four bolts. The thermostat housing stands outside its left edge, behind it. It comes off first to inspect the belt.',
    pn: '11322-54020 → 54021',
  },
  'e:injPumpPulley': {
    tr: 'Enjeksiyon pompası kasnağı triger kayışından pompa milini krankın yarı devrinde çevirir; dört silindirli pompa her turda dört püskürtme yapar. Somunu pompa miline sıkar; kayış değişiminde işareti kapaktaki işarete getirilir.',
    en: "The injection pump pulley drives the pump shaft from the timing belt at half crank speed; the four-cylinder pump delivers four injections a turn. Its nut clamps it on the pump shaft; at a belt change its mark goes to the mark on the case.",
    pn: '13603-54030',
  },
  'e:injPump': {
    tr: 'VE tipi dağıtıcı enjeksiyon pompası (Denso, Bosch lisanslı) motorun solunda triger kutusuna flanşlıdır: flanşın iki yarığından geçen iki saplama ve somun (zaman ayarı için gevşetilip döndürülür), gövdenin altındaki destek bloğun sol yüzüne dayanır. Tek pistonu hem pompalar hem döner: her turda dört çıkışa sırayla yüksek basınçlı yakıt dağıtır; regülatör gaz koluna göre miktarı, zaman ayarlayıcı devire göre avansı belirler. Filtreden gelen yakıt sol yüzündeki rakordan girer, fazlası taşma rakorundan depoya döner (sıvılar modülü hortumları buraya getirir). Altında yağ filtresi ve soğutucusu durur.',
    en: 'The VE distributor injection pump (Denso under Bosch licence) flanges to the timing case on the left of the engine: two studs and nuts through the flange\'s two slots (slackened to turn the pump for timing), the stay under the body braced to the block\'s left face. One plunger both pumps and turns: every revolution it meters high-pressure fuel to the four outlets in turn; the governor sets the quantity from the throttle lever, the timer the advance from speed. Fuel from the filter enters the union on its left face, the surplus returns to the tank from the overflow union (the fluids module brings its hoses here). The oil filter and cooler sit below it.',
    pn: v('22100-54850 → 54860 (hidrolik direksiyon / takometre alıcılı: 54870 / 54880 — bu araçta hidrolik direksiyon vardır; Hong Kong 5B030) · destek 22811-54041 → 54042 · filtre-pompa borusu 23811-54150 → 54151 · hortum 90447-14062 (L 530, sağdan direksiyon)', '22100-54850 → 54860 (with PS / tacho pick-up: 54870 / 54880 — this truck has power steering; Hong Kong 5B030) · stay 22811-54041 → 54042 · filter-to-pump pipe 23811-54150 → 54151 · hose 90447-14062 (L 530, RHD)'),
  },
  // ---- the injection pump's inside (Bosch VE technical instruction, 4th ed. 1999; 2L/3L/5L repair manual RM520E; Denso test sheet 096000-352)
  'e:ipShaft': {
    tr: 'Tahrik mili kasnaktan kama ile döner (krank devrinin yarısı, tahrik tarafından bakınca saat yönünde); kanatlı besleme pompasının rotorunu taşır, regülatörü bir dişli çiftiyle çevirir ve ucundaki tırnaklar boyunduruk üzerinden kam plakasını sürer.',
    en: 'The drive shaft is keyed to the pulley (half crank speed, clockwise from the drive end); it carries the vane supply pump\'s rotor, turns the governor through a gear pair and its end dogs drive the cam plate through the yoke.',
    pn: v('pompa alt parçası; Toyota ayrı satmaz, Denso servis parçası (?)', 'a pump internal; not sold apart by Toyota, a Denso service part (?)'),
  },
  'e:ipVanePump': {
    tr: 'Kanatlı besleme pompası: eksantrik halkanın içinde dönen rotorun dört kanadı yakıtı emer ve pompanın içine basar; basınç devirle yükselir ve avans tertibatını da sürer. Besleme basıncı Denso test fişinde 0,2 kgf/cm² giriş ile ölçülür.',
    en: 'The vane supply pump: four vanes in a rotor turning inside the eccentric ring draw fuel in and press it into the pump\'s interior; the pressure rises with speed and also drives the timing device. The Denso test sheet feeds it at 0.2 kgf/cm².',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipPressureValve': {
    tr: 'Basınç kontrol valfi: yaylı bir sürgü, iç basınç yükselince fazlasını besleme pompasının emişine geri bırakır; iç basınç böylece devire bağlı kalır.',
    en: 'The pressure control valve: a spring-loaded spool that lets the surplus back to the supply pump\'s inlet as the interior pressure rises, so the pressure follows speed.',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipGovGears': {
    tr: 'Tahrik milindeki küçük dişli üstteki regülatör milinin büyük dişlisini çevirir (regülatör mili hızlandırılır); ağırlıklar bu mile bağlıdır.',
    en: 'The small gear on the drive shaft turns the larger one on the governor shaft above (the governor shaft runs faster); the flyweights sit on that shaft.',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipFlyweights': {
    tr: 'Dört ağırlık devirle açılır ve kayar kovanı eksen boyunca kollara iter; regülatör yayları karşı koyar. Mekanik regülatör rölantiyi (6/7-9/7 d/dk... kılavuz: 650–750 d/dk M/T) ve en yüksek devri (yüksüz 4270–4530 GEN) böyle tutar.',
    en: 'The four weights spread with speed and push the sliding sleeve along the shaft against the levers; the governor springs resist. That is how the mechanical governor holds idle (650–750 rpm M/T per the manual) and the maximum (4,270–4,530 rpm no-load, GEN).',
    pn: v('pompa alt parçası (?) · rölanti 650–750, yüksüz en yüksek 4270–4530 d/dk (RM520E, GEN pazarı)', 'a pump internal (?) · idle 650–750, no-load maximum 4,270–4,530 rpm (RM520E, GEN market)'),
  },
  'e:ipLevers': {
    tr: 'Marş kolu, germe kolu ve ayar kolu M2 pimi etrafında döner; gaz kolu milinin yayı bir yandan, kovan öte yandan iter, kolun ucundaki bilye kontrol bileziğini piston üstünde kaydırır. Rölanti vidası, en yüksek devir vidası ve tam yük vidası bu kolların yolunu sınırlar.',
    en: 'The starting, tensioning and adjusting levers pivot on pin M2; the throttle shaft\'s spring pushes from one side, the sleeve from the other, and the ball at the lever\'s end slides the control collar on the plunger. The idle, maximum-speed and full-load screws limit the levers\' travel.',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipGovCover': {
    tr: 'Regülatör kapağı yayları ve kolları örter; üstündeki taşma kısıcısı (küçük delikli rakor) pompanın içindeki fazla yakıtı dönüş borusuyla depoya bırakır — yakıt pompayı soğutur ve havasını alır.',
    en: 'The governor cover closes over the springs and levers; the overflow restriction on it (a union with a small orifice) lets the surplus fuel in the pump back to the tank by the return line — the fuel cools and bleeds the pump.',
    pn: v('pompa alt parçası (?) · dönüş hattı 23760-54030 sızdırma rayına', 'a pump internal (?) · the return line to the leak-off rail 23760-54030'),
  },
  'e:ipCamPlate': {
    tr: 'Kam plakası mille birlikte döner ve dört lobu makara halkasının makaralarına tırmandıkça pistonu dağıtıcı başa doğru iter: her turda dört basma, silindir sırası 1-3-4-2. Piston strokunun ÜÖN\'deki kısmı ACSD\'li 3L\'de 0,54–0,66 mm ölçülür (zaman ayarı).',
    en: 'The cam plate turns with the shaft and, as its four lobes climb the roller ring\'s rollers, pushes the plunger toward the distributor head: four deliveries a turn, firing order 1-3-4-2. The plunger\'s stroke at TDC is set to 0.54–0.66 mm on a 3L with the ACSD (the timing).',
    pn: v('pompa alt parçası (?) · piston stroku ÜÖN 0,54–0,66 mm ACSD\'li, 0,84–0,96 mm ACSD\'siz (RM520E)', 'a pump internal (?) · plunger stroke at TDC 0.54–0.66 mm with ACSD, 0.84–0.96 mm without (RM520E)'),
  },
  'e:ipRollerRing': {
    tr: 'Makara halkası gövdede dönmez; avans tertibatının kayar bloğu pimiyle halkayı birkaç derece çevirir ve lobların makaralara varma anı — basma başlangıcı — öne alınır.',
    en: 'The roller ring does not turn with the shaft; the timing device\'s sliding block turns it a few degrees through its pin, so the moment the lobes meet the rollers — the start of delivery — comes earlier.',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipPlungerSprings': {
    tr: 'İki geri getirme yayı kam plakasını makaralara bastırır ve pistonu geri çeker; lob geçince emiş stroku bunlarla olur.',
    en: 'Two return springs hold the cam plate on the rollers and pull the plunger back; the filling stroke after each lobe is theirs.',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipPlunger': {
    tr: 'Tek piston hem döner hem gidip gelir: geri giderken emiş yarığı doluş kanalıyla buluşur ve oda dolar; ileri giderken yarık kapanır, dağıtıcı yarığı dört çıkıştan birine denk gelir ve yakıt o basma valfinden boruya gider. Kesme deliği kontrol bileziğinin kenarını geçince basınç düşer ve basma biter.',
    en: 'One plunger both turns and reciprocates: on the way back its metering slot meets the filling passage and the chamber fills; on the way forward the slot closes, the distributor slot lines up with one of the four outlets and the fuel goes through that delivery valve to its pipe. When the cut-off bore passes the control collar\'s edge the pressure collapses and delivery ends.',
    pn: v('pompa alt parçası (?) · 3L pompası Denso VE4/10F1950RND352 (10 mm piston ?)', 'a pump internal (?) · the 3L pump is Denso VE4/10F1950RND352 (10 mm plunger ?)'),
  },
  'e:ipHeadBushing': {
    tr: 'Dağıtıcı baş burcu pistonla alıştırılmış bir çifttir (ayrı değiştirilmez); doluş kanalı ve dört çıkış kanalı içindedir.',
    en: 'The distributor head bushing is lapped with the plunger as a pair (never changed apart); the filling passage and the four outlet ports are in it.',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipControlCollar': {
    tr: 'Kontrol bileziği pistonun üstünde kayar: kesme deliği bileziğin kenarını ne kadar geç geçerse o kadar çok yakıt basılır. Gaz pedalı kol milini, regülatör kolları da bileziği oynatır; marşta marş kolu bileziği fazla yakıta çeker.',
    en: 'The control collar slides on the plunger: the later the cut-off bore passes its edge, the more fuel is delivered. The accelerator moves the lever shaft, the governor levers move the collar; at the start the starting lever pulls it to excess fuel.',
    pn: v('pompa alt parçası (?)', 'a pump internal (?)'),
  },
  'e:ipDeliveryValves': {
    tr: 'Dört basma valfi dağıtıcı başın çıkışlarını tutar: basma sırasında açılır, sonra kapanır ve geri çekme pistonu borudaki basıncı enjektörün kapanma basıncının altına indirir ki enjektör damlatmasın.',
    en: 'The four delivery valves hold the distributor head\'s outlets: they open during delivery, then close, and their retraction piston drops the line pressure below the injector\'s closing pressure so the injector does not dribble.',
    pn: v('pompa alt parçası (?) · boru somunları 24,5 N·m · enjektör açma basıncı yeni 151–159, kullanılmış 145–155 kgf/cm² (tractortechspecs, ?)', 'a pump internal (?) · pipe nuts 24.5 N·m · injector opening pressure new 151–159, used 145–155 kgf/cm² (tractortechspecs, ?)'),
  },
  'e:ipTimer': {
    tr: 'Avans tertibatı pompanın altında enine yatar: besleme basıncı bir yanda pistonu yaya karşı iter, piston kayar bloğu ve pimiyle makara halkasını çevirir. Yaklaşık 300 pompa devrinden başlar, en çok ~12° kam (24° krank) öne alır.',
    en: 'The timing device lies across the bottom of the pump: the supply pressure on one side pushes the piston against its spring, and the piston turns the roller ring through the sliding block and pin. It starts at about 300 pump rpm and advances up to ~12° cam (24° crank).',
    pn: v('pompa alt parçası (?) · ~300 pompa d/dk\'dan, en çok ~12° kam (Bosch VE kılavuzu)', 'a pump internal (?) · from ~300 pump rpm, up to ~12° cam (Bosch VE instruction)'),
  },
  'e:ipACSD': {
    tr: 'Soğuk marş tertibatı: soğutma suyu dolaşan balmumu kapsülü soğukken kısadır, kolu bilyeli pimle makara halkasını avansa çevirir ve rölanti yükseltme kolu gaz kolunu biraz açar; motor ısınınca balmumu uzar ve ikisi geri çekilir. Ayar: kol saat yönünün tersine ~20°, 8,5–10 mm plaka (RM520E).',
    en: 'The cold start device: the coolant-warmed wax capsule is short when cold, its lever turns the roller ring to advance through the ball pin and the idle-up lever opens the throttle lever a little; as the engine warms the wax extends and both withdraw. Setting: lever ~20° counter-clockwise, 8.5–10 mm plate (RM520E).',
    pn: v('pompa alt parçası (?) · 3L ACSD\'li ve ACSD\'siz gelir; LN106L hangisi ? · 2 hortum soğutma devresinden', 'a pump internal (?) · the 3L came with and without the ACSD; which for LN106L ? · two hoses off the coolant circuit'),
  },
  'e:injPipes': {
    tr: 'Dört çelik enjeksiyon borusu pompanın dağıtıcı başındaki çıkışlardan kapağın üstünden enjektörlere gider; hepsi aynı uzunluktadır ki basınç dalgası her silindire aynı anda varsın. Lastikli kelepçeler ikişer ikişer titreşimini keser.',
    en: 'Four steel injection pipes run from the outlets on the pump\'s distributor head over the top of the head to the injectors; all are the same length so the pressure wave reaches every cylinder alike. Rubber-lined clamps hold them in pairs against vibration.',
    pn: v('No.1 23701-54140 · No.2 23702-54140 · No.3 23703-54100 · No.4 23704-54100 · kelepçeler No.1 23741-54010 ×2, 23741-56010 ×4 · No.2 23742-54010 ×2', 'No.1 23701-54140 · No.2 23702-54140 · No.3 23703-54100 · No.4 23704-54100 · clamps No.1 23741-54010 ×2, 23741-56010 ×4 · No.2 23742-54010 ×2'),
  },
  'e:nozzles': {
    tr: 'Enjektörler kapağın sol omzundan eğik girip türbülans odasına açılır: tutucunun içindeki yay memenin iğnesini kapalı tutar, pompadan gelen basınç 151-159 kg/cm² (kılavuz) değerini aşınca iğne kalkar ve yakıt odadaki dönen havaya püskürür (DN12SD12 kademeli meme). Ayar pulları açılma basıncını, oturma ve pulu kapaktaki sızdırmazlığı sağlar; somun tutucuyu kapağa sıkar.',
    en: 'The injectors enter at a slant through the head\'s left shoulder and open into the swirl chambers: the spring in the holder keeps the nozzle needle shut until the pump\'s pressure passes 151-159 kg/cm² (manual), then the needle lifts and the fuel sprays into the swirling air (DN12SD12 throttling nozzle). The adjusting washers set the opening pressure, the seat and its gasket seal the head; the nut clamps the holder down.',
    pn: v('tutucu ve meme takımı 23600-59105 ×4 · meme 23620-59045 · somun 23624-64040 → 64041 · yay 23618-54080 · pim 23619-64010 · ara parça 23629-54080 · ayar pulları 23631…23635-640xx (T 0.90-1.95) · oturma 11176-64010 · contası 11177-64010 · halka somunu 23628-64010 · pulu 23654-64010', 'holder & nozzle set 23600-59105 ×4 · nozzle 23620-59045 · retaining nut 23624-64040 → 64041 · spring 23618-54080 · pin 23619-64010 · distance piece 23629-54080 · adjusting washers 23631…23635-640xx (T 0.90-1.95) · seat 11176-64010 · seat gasket 11177-64010 · ring packing nut 23628-64010 · washer 23654-64010'),
  },
  'e:leakPipe': {
    tr: 'Sızıntı borusu enjektörlerin üstündeki banjo rakorları birbirine bağlar: iğneden geçen az miktardaki yakıt buradan toplanır ve hortumla pompanın taşma rakoruna, oradan depoya döner. Yüksek rakım versiyonunda ikinci boru farklıdır.',
    en: 'The leakage pipe links the banjo unions on top of the injectors: the little fuel that leaks past the needles collects here and returns by hose to the pump\'s overflow union and on to the tank. The high-altitude version has a different No.2 pipe.',
    pn: v('23760-54030 · No.2 23764-54080 → 54090 (yüksek rakım) · hortum 95333-04020 · kelepçeler 96132-30400 → 51000', '23760-54030 · No.2 23764-54080 → 54090 (high altitude) · hose 95333-04020 · clips 96132-30400 → 51000'),
  },
  'e:glowPlugs': {
    tr: 'Kızdırma bujileri enjektörlerin yanından türbülans odalarına girer: ısıtma teli soğuk motorda odayı kızdırır ki ilk püskürtülen yakıt tutuşsun; gösterge lambası sönünce marşa basılır. Bara dördünü birbirine bağlar. LN106 3L sabit gecikmeli tiptir: kızdırma rölesi (sağ çamurluktaki röle kutusunda; yeri modelin) akımı verir, sol diz panelindeki zamanlayıcı lambayı ve röleyi sabit süre sonra keser; emme manifoldunun üstündeki kızdırma direnci akımı sınırlar, bujiler 11 V\'luktur (12 V değil). Sıkma 12.5-13 N·m. Not: NGK Y-531J bu motora değil 1KD/2KD\'ye uyar.',
    en: 'The glow plugs enter the swirl chambers beside the injectors: the element heats the chamber on a cold engine so the first fuel lights; the dash lamp goes out, the starter is turned. The bus bar links the four. The LN106 3L has the fixed-delay type: the glow relay (in the relay box on the right fender; its place is the model\'s) feeds the current, the timer in the left kick panel cuts the lamp and the relay after a set time; the glow resistor on the intake manifold limits the current, the plugs are 11 V (not 12 V). Torque 12.5-13 N·m. Note: NGK Y-531J fits the 1KD/2KD, not this engine.',
    pn: v('19850-54090 → 54120 ×4 (11 V) · bara 19871-54020 · somunlar 90179-04019 ×4 · röle 28610-54370 → 64110 → 67010 · zamanlayıcı PNC 28521', '19850-54090 → 54120 ×4 (11 V) · connector 19871-54020 · nuts 90179-04019 ×4 · relay 28610-54370 → 64110 → 67010 · timer PNC 28521'),
  },
  'e:intakeManifold': {
    tr: 'Emme manifoldu kapağın solunda dört kanalı tek bir gövdede toplar; hava filtresinden gelen körüklü hortum ARKA ucundaki giriş dirseğine takılır (LN1xx motor bölmesi fotoğrafları: hortum sol arkadaki filtre kutusundan ileri değil, dirseğe doğru arkaya gider; önceki sürümde dirsek ön uçtaydı). Doğal emişli 3L\'de kelebek yoktur: hava serbest girer, miktarı pompa belirler. Karter havalandırma hortumu dirseğin hemen önündeki hava hortumuna girer; kızdırma direnci 2-3. kanallar arasında üstüne vidalıdır. Filtre kutusu egzoz modülündedir (x:).',
    en: 'The intake manifold on the left of the head gathers the four ports in one log; the corrugated hose from the air cleaner fits the inlet elbow on its REAR end (LN1xx engine bay photographs: from the cleaner at the left rear the hose runs to the elbow, not forward; the earlier version had the elbow at the front). The naturally aspirated 3L has no throttle plate: air enters freely, the pump meters the fuel. The ventilation hose enters the air hose just ahead of the elbow; the glow resistor screws to its top between runners 2 and 3. The cleaner is in the exhaust module (x:).',
    pn: v('17101-54110 · conta 17177-54020 → 54021 · saplamalar 90116-08220 ×2', '17101-54110 · gasket 17177-54020 → 54021 · studs 90116-08220 ×2'),
  },
  'e:exhaustManifold': {
    tr: 'Dökme demir egzoz manifoldu kapağın sağında dört kanalı toplayıcıya indirir; toplayıcı 3. ve 4. silindirlerin arasından aşağı döner ve flanşı üç saplamayla ön egzoz borusuna bağlanır (boru 1702 grubunda, yalnız ilk parçası çizildi; çıkışın yeri LN106 turbo kiti kılavuzunun fabrika manifoldu fotoğraflarından, kesin değil). Üstündeki üç nervürlü sac ısı kalkanı yanındaki parçaları ve kaputu ısıdan korur.',
    en: 'The cast-iron exhaust manifold on the right of the head brings the four ports down to the collector; the collector turns down between cylinders 3 and 4 and its flange meets the front exhaust pipe on three studs (pipe in group 1702, only its first run drawn; the outlet\'s place follows the stock-manifold photographs in an LN106 turbo-kit guide, not certain). The three-ribbed sheet heat insulator over it protects the neighbouring parts and the bonnet.',
    pn: v('17141-54110 · conta 17173-54030 · ısı kalkanı 17167-54090 · saplamalar kapağa 90116-10141 ×2, boruya 90116-10088 ×3', '17141-54110 · gasket 17173-54030 · heat insulator 17167-54090 · studs to head 90116-10141 ×2, to pipe 90116-10088 ×3'),
  },
  'e:waterPump': {
    tr: 'Su pompası triger kutusunun önüne, kayış döngüsünün içine altı cıvatayla flanşlıdır (EPC MAK408); mili kapakların arasından öne çıkar ve V kayışıyla döner (trigerle değil). Giriş dökümü kutu içinden SOLA aşağı iner ve alt kapağın sol kenarındaki oyuktan dışarı çıkar: ağzına alt hortum No.2 geçer, üstündeki meme baypas hortumunu, altındaki kalorifer dönüş borusunu alır. Çarkı radyatörden gelen suyu bloğun su ceketine basar; su kapağın sol ön köşesindeki çıkıştan üst hortumla radyatöre döner. Bu 1993 (−9408) motorda termostat çıkış yuvasındadır (EPC MAB775J); 08/1994 sonrası motorlar termostatı pompa girişine aldı (kılavuz CO-2). Girişin solda oluşu 2L-TE kesit resminden ve EPC\'nin kısa alt hortumundan çıkarımdır.',
    en: 'The water pump flanges to the front of the timing case inside the belt loop on six bolts (EPC MAK408); its shaft comes forward between the covers and is turned by the V-belt (not the timing belt). Its inlet casting runs down to the LEFT inside the case and out through the notch in the lower cover\'s left edge: lower hose No.2 slides over its stub, the nipple on top takes the by-pass hose, the one below the heater return pipe. Its impeller pushes the water from the radiator into the block\'s jacket; the water leaves through the outlet at the head\'s left front corner and returns to the radiator by the upper hose. On this 1993 (-9408) engine the thermostat is in the outlet housing (EPC MAB775J); from 08/1994 the thermostat moved to the pump inlet (manual CO-2). The inlet\'s left side is inferred from a 2L-TE cutaway and the EPC\'s short lower hose.',
    pn: v('16100-59155 → 59255 · conta 16271-54020 → 54030 · cıvatalar 90105-08176 ×6 · kasnak oturağı 16171 · kaplin 16210 (dört somun)', '16100-59155 → 59255 · gasket 16271-54020 → 54030 · bolts 90105-08176 ×6 · pulley seat 16171 · coupling 16210 (four nuts)'),
  },
  'e:fanPulley': {
    tr: 'Fan kasnağı su pompası milinin üzerindedir: V kayışını alır, pompayı döndürür ve dört saplamasıyla viskoz kavramayı taşır. Kasnak oturağı onu mile bağlar. Krank kasnağından küçük olduğu için krankın yaklaşık 1.3 katı döner (model oranı).',
    en: 'The fan pulley rides on the water pump\'s shaft: it takes the V-belt, turns the pump and carries the fluid coupling on four studs. The pulley seat ties it to the shaft. Smaller than the crank pulley, it turns about 1.3 times crank speed (model ratio).',
    pn: v('16371-54030 · oturak 16171-41170 · saplamalar 92122-40816 ×4', '16371-54030 · seat 16171-41170 · studs 92122-40816 ×4'),
  },
  'e:fluidCoupling': {
    tr: 'Viskoz fan kavraması kasnakla fan arasındadır: içindeki silikon yağ soğukken kayar, fan yavaş döner ve güç yemez; radyatörden gelen hava ısınınca bimetal valf yağı çalışma odasına verir ve fan kasnağa yakın hızda döner. Kanatlı gövdesi ısıyı dışarı verir.',
    en: 'The fluid coupling sits between the pulley and the fan: its silicone oil slips while cold, the fan idles and takes little power; when the air off the radiator warms the bimetal valve lets the oil into the working chamber and the fan turns near pulley speed. The finned body sheds the heat.',
    pn: '16210-54150',
  },
  'e:fan': {
    tr: 'Yedi kanatlı fan radyatörden hava çeker ve davlumbazın içinde döner; kavrama sayesinde yalnız gerektiğinde tam hızlanır. Kanat numarası okunmadı (1601 grubunun okunan sayfaları yalnız kasnak ve kavramayı listeledi).',
    en: 'The seven-blade fan draws air through the radiator and turns inside the shroud; thanks to the coupling it only runs up when needed. The blade\'s number was not read (the pages read in group 1601 list only the pulley and coupling).',
    pn: v('kanat numarası okunmadı', 'blade number not read'),
  },
  'e:vBelt': {
    tr: 'Fan ve alternatör kayışı krank kasnağının ön kanalından su pompası kasnağına ve alternatöre döner; alternatör kendi askısında kaydırılarak gerilir. Hidrolik direksiyon pompasının kayışı ayrıdır (arka kanal, direksiyon modülünde).',
    en: 'The fan and alternator belt runs from the crank pulley\'s front groove round the water pump pulley and the alternator; the alternator slides on its hanger to tension it. The power steering pump has its own belt (rear groove, in the steering module).',
    pn: v('90916-02209 → 02211 · direksiyon pompası kayışı 99332-00830 (sağdan direksiyon) · klima 99332-11260', '90916-02209 → 02211 · PS pump belt 99332-00830 (RHD) · A/C 99332-11260'),
  },
  'e:altPulley': {
    tr: "Kasnak rotor milinin ön ucuna somunla sıkılır ve V kayışından döner: Ø168 krank kasnağı ile Ø88 alternatör kasnağı rotoru krankın yaklaşık 1.9 katı hızda döndürür (rölantide ≈1700, 4400 d/dk'da ≈8400 d/dk; çaplar modelindir). Tek V kanal; kayış alternatör askısında kaydırılarak gerilir.",
    en: "The pulley is clamped on the rotor shaft's front end by its nut and runs off the V-belt: the Ø168 crank pulley and the Ø88 alternator pulley turn the rotor at about 1.9 times crank speed (≈1700 rpm at idle, ≈8400 at 4400; the diameters are the model's). One V-groove; the belt is tensioned by sliding the alternator on its hanger.",
    pn: v('kasnak 27411-54350 · boşluk bileziği 27412-57060 · somunu 1903 grubunda okunmadı', 'pulley 27411-54350 · space collar 27412-57060 · nut not read in group 1903'),
  },
  'e:altFan': {
    tr: 'Sac fan kasnağın hemen arkasında rotor miline geçmelidir ve rotorla döner: havayı arka gövdenin yarıklarından çeker, stator ve redresörün üzerinden geçirir, ön gövdenin pencerelerinden dışarı atar. Kanat sayısı modelindir (10).',
    en: "The pressed-steel fan sits just behind the pulley on the rotor shaft and turns with it: it draws air in through the rear frame's slots, over the stator and the rectifier, and throws it out of the drive end frame's windows. The blade count is the model's (10).",
    pn: '27441-56090',
  },
  'e:altFrontFrame': {
    tr: 'Ön gövde (tahrik ucu çerçevesi) dökme alüminyumdur: burnunda rotorun ön bilyalı rulmanı tutucu plaka ve keçe kapaklarıyla oturur, alt kulağı mafsal cıvatasıyla brakete, üst kulağı ayar çubuğuna bağlanır; üç geçme cıvatası onu statorun üzerinden arka gövdeye sıkar. Pencereleri soğutma havasının çıkışıdır. CAM görünümünde içindeki rotor ve stator görünür.',
    en: "The drive end frame is cast aluminium: the rotor's front ball bearing sits in its nose under the retainer plate and felt covers, its lower ear takes the pivot bolt to the bracket and its upper ear the adjusting bar; three through bolts clamp it over the stator to the rear frame. Its windows are the cooling air's way out. GLASS shows the rotor and stator inside.",
    pn: v('ön gövde 27310-54110 → 54111 · ön rulman 90099-10137 · tutucu plaka 27312-57060 · keçe kapakları 27313-57060 / 27315-57060 · keçe pulları 90099-02209 ×2 · geçme cıvataları standart parça, numarası okunmadı', 'drive end frame 27310-54110 → 54111 · front bearing 90099-10137 · retainer plate 27312-57060 · felt covers 27313-57060 / 27315-57060 · felt washers 90099-02209 ×2 · through bolts standard parts, number not read'),
  },
  'e:altRotor': {
    tr: 'Rotor dönen mıknatıstır: iki pençe plakası arasındaki alan sargısına akım fırçalar ve kolektör (kayma) halkaları üzerinden verilir, pençeler sırayla kuzey ve güney kutup olur (modelde 12 pençe). Rotor statorun içinde kayış hızında dönünce alanı stator sargılarını keser ve üç fazlı alternatif gerilim doğar. Mil önde rulmanda, arkada burçta döner; arka ucu vakum pompasının rotorunu sürer. Alan akımını harici regülatör keser ve verir (e:altWire).',
    en: "The rotor is the turning magnet: current reaches the field coil between the two claw plates through the brushes and slip rings, and the claws become north and south poles in turn (12 claws in the model). Turning inside the stator at belt speed, its field sweeps the stator windings and a three-phase alternating voltage rises. The shaft runs in the front bearing and the rear bush; its rear end drives the vacuum pump's rotor. The external regulator switches the field current (e:altWire).",
    pn: v('rotor 27330-56141 · bileziği 27333-57060 · segmanı 90099-07103', 'rotor 27330-56141 · collar 27333-57060 · snap ring 90099-07103'),
  },
  'e:altStator': {
    tr: "Stator sabit sac paket ve oluklarına sarılı üç fazlı sargıdır; ön ve arka gövdenin arasına sıkıştırılır. Rotorun dönen alanı sargılarda alternatif gerilim doğurur, üç fazın uçları redresöre gider. Anma akımı: EPC genel pazar alternatörünü 12 V 40 A etiketler (27020-54343 → 54344, 01/1991–02/1992), Japonya tipleri 55 A'dır; daha önce yazılan \"08/1991'den 70 A\" için kaynak yok, kaldırıldı. Stator 08/1988–08/1995 arası 27410-54190, sonra 27410-54340.",
    en: "The stator is the fixed laminated core with the three-phase winding laid in its slots; it is clamped between the two frames. The rotor's turning field raises an alternating voltage in the windings and the three phases' ends go to the rectifier. Rating: the EPC tags the general-market alternator 12 V 40 A (27020-54343 → 54344, 01/1991–02/1992), the Japan types are 55 A; the earlier \"70 A from 08/1991\" had no source and is withdrawn. The stator is 27410-54190 from 08/1988 to 08/1995, then 27410-54340.",
    pn: v('stator 27410-54190 → 54340 · alternatör komple 27020-54343 → 54344 (40 A, genel pazar) · Japonya 55 A: 27020-54352 → 54353 → 54354', 'stator 27410-54190 → 54340 · alternator assy 27020-54343 → 54344 (40 A, general market) · Japan 55 A: 27020-54352 → 54353 → 54354'),
  },
  'e:altRearFrame': {
    tr: "Arka gövde (redresör ucu çerçevesi) rotorun arka burcunu (EPC'de rulman değil burç), içinde redresör plakasını ve duvarının arkasında fırça yuvasını taşır; yarıkları fanın emişidir. Üç geçme cıvatası buradan ön gövdeye uzanır. Vakum pompası bu gövdenin arkasına cıvatalıdır ve mil ona buradan çıkar.",
    en: "The rectifier end frame carries the rotor's rear bush (a bush in the EPC, not a bearing), the rectifier plate inside and the brush holder behind its wall; its slots are the fan's intake. The three through bolts run from here to the drive end frame. The vacuum pump bolts to this frame's back and the shaft leaves it there.",
    pn: v('arka gövde 27350-54190 · burç 27351-56013 · yalıtkanlar 27387-54310, 27387-54010 ×2', 'rectifier end frame 27350-54190 · bush 27351-56013 · insulators 27387-54310, 27387-54010 ×2'),
  },
  'e:altRectifier': {
    tr: 'Redresör, soğutucu plakaya basılı altı silisyum diyottur (üç artı, üç eksi): statorun üç fazlı alternatif akımını doğru akıma çevirir. Çıkış gövdeden yalıtılmış B saplamasından kabloyla regülatöre ve aküye gider; eksi taraf gövdeye şaselidir. Fanın havası plakayı soğutur. Diyotların yeri ve sayısı modelindir.',
    en: "The rectifier is six silicon diodes pressed into a heat sink plate (three positive, three negative): it turns the stator's three-phase alternating current into direct current. The output leaves at the B stud, insulated from the frame, by the lead to the regulator and the battery; the negative side is earthed to the frame. The fan's air cools the plate. The diodes' places and count are the model's.",
    pn: v('redresör yuvası 27357-54190 · kablo ucu 27036-54250', 'rectifier holder 27357-54190 · lead terminal 27036-54250'),
  },
  'e:altBrushes': {
    tr: 'İki karbon fırça yaylarıyla kolektör halkalarına basar ve regülatörden gelen alan akımını dönen rotora verir; aşındıkça yaylar onları izler. Yuva arka gövdenin duvarına vidalıdır ve fırça kapağının altında durur. Fırçalar aşınma parçasıdır: EPC ikisini ayrı satırda listeler.',
    en: "Two carbon brushes press on the slip rings under their springs and feed the field current from the regulator into the turning rotor; the springs follow them as they wear. The holder screws to the rear frame's wall and sits under the brush cover. The brushes are wear items: the EPC lists the two on their own row.",
    pn: v('fırça yuvası 27370-54250 · fırçalar 27371-54412 ×2 · yayları 27372-56070 ×2', 'brush holder 27370-54250 · brushes 27371-54412 ×2 · springs 27372-56070 ×2'),
  },
  'e:altBrushCover': {
    tr: 'Plastik arka kapak fırça yuvasını ve kolektör halkalarını toz ve sudan korur; vakum pompası onun arkasına takılır. CAM görünümünde saydamlaşır ve fırçalar görünür.',
    en: 'The plastic rear cover keeps dust and water off the brush holder and the slip rings; the vacuum pump mounts behind it. It goes to glass in GLASS and the brushes show.',
    pn: '27388-54342',
  },
  'e:altBracket': {
    tr: 'Alternatör bloğun sağ ön köşesindeki brakete alt kulağından mafsal cıvatasıyla asılır ve üst kulağından ayar çubuğuna bağlanır; krank çizgisinin üstünde, su pompasıyla krank kasnağının arasında durur (EPC kayış şeması MAB777C: AL sağda, CK ile WP arasında; 3L ön fotoğraflarında kayış krank kasnağından ona doğru yukarı tırmanır — önceki sürüm onu krankın altına koymuştu). Çubuğun cıvatası gevşetilip alternatör dışa çevrilince V kayışı gerilir, sonra cıvata sıkılır (sehim değeri kılavuzun). Ayar çubuğu EPC\'de radyatör grubunda (1603) "fan kayışı ayar çubuğu" olarak listelenir; braket için 3L\'de ayrı bir satır (PNC 12511) bulunmadı.',
    en: 'The alternator hangs on the bracket at the block\'s right front corner by the pivot bolt through its lower ear and is held by the adjusting bar at its upper ear; it sits above the crank line between the water pump and the crank pulley (EPC belt diagram MAB777C: AL on the right between CK and WP; in the 3L front photographs the belt climbs from the crank pulley up to it — the earlier version had it below the crank). Slacken the bar\'s bolt, swing the alternator out and the V-belt tightens, then tighten the bolt (the deflection figure is the manual\'s). The EPC lists the adjusting bar in the radiator group (1603) as the "fan belt adjusting bar"; no separate bracket row (PNC 12511) was found for the 3L.',
    pn: v('ayar çubuğu 16381-54060 (1603 grubu, 08/1988–09/1998) · braket: 3L için EPC satırı bulunmadı', 'adjusting bar 16381-54060 (group 1603, 08/1988–09/1998) · bracket: no EPC row found for the 3L'),
  },
  'e:vacuumPump': {
    tr: 'Dizelde emme manifoldunda vakum olmadığı için fren takviyesinin vakumunu bu kanatlı pompa üretir: alternatör arka gövdesinin arkasına cıvatalıdır, rotoru rotor milinin kuyruğuyla döner, dört kanadı eksantrik bölmede havayı emip çek valf üzerinden takviyeye vakum verir (CAM görünümünde rotor ve kanatlar görünür). Motor yağıyla yağlanır: giriş hortumu bloktan yağ getirir, çıkış hortumu kartere döndürür. Takviyeye giden hortum pedallar modülünde (k:vacuumHose).',
    en: "A diesel has no manifold vacuum, so this vane pump makes the brake booster's: it bolts to the back of the alternator's rear frame, its rotor turns on the rotor shaft's tail, its four blades draw air round the eccentric chamber and give the booster vacuum through the check valve (GLASS shows the rotor and blades). It runs on engine oil: the inlet hose brings oil from the block, the outlet hose returns it to the pan. The hose to the booster is the pedals module's (k:vacuumHose).",
    pn: v('29300-54090 → 54091 (08/1991) · kanatlar 29331-56070 ×4 · çek valf 29369-56070 · yağ giriş hortumu 90923-02077 → 02118 · çıkış hortumu 29611-54030 → 54050 · contalar 96740-02063, 90099-14055 · pim 29311-76010 · pul 29364-66010', '29300-54090 → 54091 (08/1991) · blades 29331-56070 ×4 · check valve 29369-56070 · oil inlet hose 90923-02077 → 02118 · outlet hose 29611-54030 → 54050 · packings 96740-02063, 90099-14055 · dowel 29311-76010 · washer 29364-66010'),
  },
  'e:stPinion': {
    tr: "Pinyon kavrama milinin ucunda frezede kayar: MARŞ'ta mıknatıs şalterinin plançeri onu kavramayla birlikte 18 mm (model) öne sürer, dişleri volan dişlisine girer ve volanı çevirir; 11 diş 118 dişli çemberle 10.7:1 oran verir, pinyon volanın ters yönünde döner. Anahtar bırakılınca geri yayı çeker; durdurucu bilezik milin ucunda ileri hareketi sınırlar. Diş sayısını EPC vermez: 11, yenileme marşlarının ilanlarındandır (doğrulanmadı); çemberin 118 dişi modelindir.",
    en: "The pinion slides on splines at the end of the clutch shaft: in START the magnet switch's plunger throws it forward with the clutch, 18 mm in the model, its teeth enter the ring gear and turn the flywheel; 11 teeth on the 118-tooth ring give 10.7:1, the pinion turning the opposite way to the flywheel. When the key is released the return spring draws it back; the stop collar on the shaft's end limits the throw. The EPC gives no tooth count: 11 is from replacement-starter listings (unverified); the ring's 118 teeth are the model's.",
    pn: v('pinyon 28251-54070 · geri yayı 28165-26040 · durdurucu bilezik okunmadı', 'pinion 28251-54070 · return spring 28165-26040 · stop collar not read'),
  },
  'e:stClutch': {
    tr: "Tek yön (makaralı) kavrama pinyonu motora tek yönde bağlar: armatür volanı çevirirken makaralar sıkışır ve tork geçer; motor çalışıp volan pinyonu daha hızlı sürmeye kalkınca makaralar serbest kalır ve armatür aşırı devirden korunur. Dış yuvarlağı 30 dişli kavrama dişlisidir, redüksiyonun büyük dişlisi; ara dişliden tahrik alır ve kayarken dişliden çıkmasın diye uzundur. Çıkış mili pinyonu taşır; plançer onu arkadan çelik bilye ve yay üzerinden iter. Diş sayıları modelindir.",
    en: "The overrunning (roller) clutch couples the pinion to the motor one way: while the armature turns the flywheel the rollers jam and torque passes; once the engine fires and the flywheel tries to drive the pinion faster, the rollers free and the armature is saved from overspeed. Its outer race is the 30-tooth clutch gear, the reduction's large gear; the idle gear drives it and it is long so that it stays in mesh as it slides. The output shaft carries the pinion; the plunger pushes it from behind through a steel ball and spring. The tooth counts are the model's.",
    pn: '28011-54070',
  },
  'e:stIdleGear': {
    tr: "Ara dişli armatür dişlisi ile kavrama dişlisi arasında döner ve 10:16:30 dişle (model) 3:1 redüksiyonu kurar: armatür küçük ve hızlı, pinyon yavaş ve kuvvetli döner; redüksiyonlu marş 2.0 kW'ı böylece hafif bir gövdeden verir. Kendi mili üzerinde tutuculu beş gevşek makarada döner (EPC: makara ×5 ve tutucu), kutunun içinde greslidir.",
    en: "The idle gear turns between the armature's gear and the clutch gear and with 10:16:30 teeth (the model's) sets the 3:1 reduction: the armature small and fast, the pinion slow and strong; the reduction starter so gives its 2.0 kW from a light body. It runs on five loose rollers in a retainer on its own shaft (EPC: rollers ×5 and retainer), greased inside the case.",
    pn: v('ara dişli 28254-54070 (PNC 28252) · makaralar 28228-26040 ×5 · tutucu 28229-26040', 'idle gear 28254-54070 (PNC 28252) · rollers 28228-26040 ×5 · retainer 28229-26040'),
  },
  'e:stDriveHousing': {
    tr: "Tahrik yuvası (redüksiyon dişli kutusu) dökme alüminyumdur: içinde armatür dişlisi, ara dişli ve kavrama dişlisi döner; flanşı debriyaj muhafazasının sol alt duvarındaki yuvaya iki cıvatayla oturur, kavrama ve pinyon yuvanın deliğinden volan dişlisine uzanır. Arkasına gövde (yoke) ve mıknatıs şalteri cıvatalıdır. CAM görünümünde dişli takımı görünür. Muhafazadaki yuva ve bağlantı modelindir.",
    en: "The drive housing (reduction gear case) is cast aluminium: the armature gear, idle gear and clutch gear turn inside it; its flange sits on the boss low on the clutch housing's left wall with two bolts, the clutch and pinion reaching through the boss's bore to the ring gear. The yoke and the magnet switch bolt to its back. GLASS shows the gear train. The boss and the mounting are the model's.",
    pn: v('tahrik yuvası 28115-54070 (PNC 28110) · O-ring 90099-14058 · bağlantı cıvataları standart parça', 'drive housing 28115-54070 (PNC 28110) · O-ring 90099-14058 · mounting bolts standard parts'),
  },
  'e:stArmature': {
    tr: "Armatür marşın dönen kısmıdır: sac paketin oluklarındaki kalın sargılar kolektör dilimlerine bağlıdır; fırçalardan gelen akım kolektör üzerinden sargılara girer ve kutup ayakkabılarının alanında mili döndürür. Milin ön ucuna 10 dişli (model) tahrik dişlisi işlenmiştir ve ara dişliyi sürer; iki ucu iki rulmanda döner (EPC No.1 ve No.2). Marşta armatür pinyonun 3, krankın yaklaşık 32 katı hızda döner (220 d/dk krankta ≈7100 d/dk; oranlar modelindir).",
    en: "The armature is the starter's turning part: the heavy windings in the laminated core's slots connect to the commutator segments; current from the brushes enters the windings through the commutator and turns the shaft in the pole shoes' field. The drive gear (10 teeth in the model) is cut on the shaft's front end and drives the idle gear; its two ends run in two bearings (EPC No.1 and No.2). While cranking the armature turns three times the pinion and about 32 times the crank (≈7100 rpm at 220 crank rpm; the ratios are the model's).",
    pn: v('armatür 28160-54070 → 54071 (08/1989) · rulmanlar 28253-54070 (No.1), 90099-10131 (No.2)', 'armature 28160-54070 → 54071 (08/1989) · bearings 28253-54070 (No.1), 90099-10131 (No.2)'),
  },
  'e:stYoke': {
    tr: "Gövde (yoke) çelik borudur ve manyetik devrenin dış yoludur: içine vidalı dört kutup ayakkabısı ve çevrelerindeki alan sargıları (kalın yassı bakır) armatürün döneceği alanı kurar. Alan sargıları armatürle seridir: mıknatıs şalterinin C ucundan gelen ana akım önce sargılardan, sonra fırçalarla armatürden geçer; yüzlerce amper. EPC gövdeyi sargılarıyla tek parça listeler.",
    en: "The yoke is a steel tube and the outer path of the magnetic circuit: the four pole shoes screwed inside it and the field coils round them (heavy flat copper) set up the field the armature turns in. The field coils are in series with the armature: the main current from the magnet switch's C terminal passes first through the coils, then through the brushes and the armature; hundreds of amperes. The EPC lists the yoke with its coils as one.",
    pn: v('gövde (alan sargılı) 28120-54070', 'yoke (with field coils) 28120-54070'),
  },
  'e:stBrushes': {
    tr: "Dört karbon fırça yaylarıyla kolektöre basar: ikisi alan sargılarından gelen artı taraftır, ikisi şaseye bağlıdır. Yuva plakası arka kapakla gövde arasında sıkışır. Fırçalar aşındıkça yaylar onları izler; dört yay EPC'de standart parçadır.",
    en: 'Four carbon brushes press on the commutator under their springs: two carry the positive side from the field coils, two are earthed. The holder plate is clamped between the end cover and the yoke. The springs follow the brushes as they wear; the four springs are a standard EPC part.',
    pn: v('fırça yuvası 28140-54070 · yayları 90099-17115 ×4 · fırçalar için ayrı satır okunmadı', 'brush holder 28140-54070 · springs 90099-17115 ×4 · no separate row read for the brushes'),
  },
  'e:stEndCover': {
    tr: 'Arka kapak (kolektör ucu) armatürün arka rulmanını taşır ve fırça yuvasını kapatır; iki uzun geçme cıvatası kapaktan gövde boyunca tahrik yuvasına uzanır ve marşı tek parça yapar.',
    en: "The end cover (commutator end) carries the armature's rear bearing and closes over the brush holder; two long through bolts run from the cover along the yoke into the drive housing and make the starter one piece.",
    pn: v('kapak 28199-77090 → 46080 (04/1991) · geçme cıvataları standart parça, numarası okunmadı', 'end cover 28199-77090 → 46080 (04/1991) · through bolts standard parts, number not read'),
  },
  'e:stMagnetSwitch': {
    tr: "Mıknatıs şalteri kavrama milinin ekseninde, tahrik yuvasının arkasındadır (redüksiyonlu tipte çatal kolu yoktur: plançer kavramayı doğrudan iter). Kontak MARŞ'a çevrilince röle 50 ucuna akım verir; çekme ve tutma bobinleri plançeri öne çeker, plançer çelik bilye üzerinden kavrama ve pinyonu volana sürer, kursunun sonunda arkasındaki kontak diski 30 ucunu (akü kablosu) C ucuna (motor kablosu) bağlar ve ana akım motora geçer. Anahtar bırakılınca bobin akımı kesilir, yay plançeri ve pinyonu geri çeker. 30 ucu arka kapaktaki kalın saplamadır (kırmızı kılıf), 50 ucu gövdenin dış yanındaki yassı uçtur. AKIŞ katmanı marşta akımı sarıyla izler.",
    en: "The magnet switch lies on the clutch shaft's axis behind the drive housing (the reduction type has no shift lever: the plunger pushes the clutch directly). With the key in START the relay feeds terminal 50; the pull-in and hold-in coils draw the plunger forward, the plunger throws clutch and pinion into the ring gear through a steel ball, and at the end of its stroke the contact plate behind it bridges terminal 30 (the battery cable) to terminal C (the motor lead) and the main current flows to the motor. When the key is released the coil current stops and the spring draws plunger and pinion back. Terminal 30 is the heavy stud on the rear cap (red boot), terminal 50 the spade on the case's outer side. FLOW traces the current in yellow while cranking.",
    pn: v('mıknatıs şalteri 28150-54070 → 54110 → 54181 (04/1991) · plançer 28235-35080 · kapağı 28159-54170, contası 28175-10040 · uç takımları 28226-54080 (akü) / 28226-72010 (motor) · motor kablosu 28139-54070 → 54170, kelepçesi 28169-54070 · marş komple 28100-54070 → 54180 → 54170 (08/1990, 12 V 2.0 kW) → 54290 (08/1993)', 'magnet switch 28150-54070 → 54110 → 54181 (04/1991) · plunger 28235-35080 · cover 28159-54170, gasket 28175-10040 · terminal kits 28226-54080 (battery) / 28226-72010 (motor) · motor lead 28139-54070 → 54170, clamp 28169-54070 · starter assy 28100-54070 → 54180 → 54170 (08/1990, 12 V 2.0 kW) → 54290 (08/1993)'),
  },
  'e:oilCooler': {
    tr: 'Su soğutmalı yağ soğutucusu bloğun SOL yüzünde, yağ filtresi braketinin arka portunda durur: pompadan gelen yağ filtreye giderken yuvarlak plaka paketinde soğutma suyuyla ısı değiştirir; iki contayla brakete, dört somunla, iki hortumla su ceketine bağlıdır. EPC\'nin 3L yağ soğutucusu çizimi (MA7112-D) onu filtre braketinin üstünde gösterir; çıplak 3L blok fotoğraflarında braket yüzü sol tarafta, 2-3. silindirlerin hizasında alçaktadır (önceki sürüm sağa çizmişti).',
    en: 'The water-cooled oil cooler sits on the block\'s LEFT face on the rear port of the oil filter bracket: on its way to the filter the oil from the pump exchanges heat with the coolant in the round plate stack; two gaskets to the bracket, four nuts, two hoses to the water jacket. The EPC\'s 3L oil cooler figure (MA7112-D) shows it on the filter bracket; the bare 3L block photographs put the bracket face low on the left side at cylinders 2-3 (the earlier version drew it on the right).',
    pn: v('15710-54050 · contalar 15710C ×2 (15785-54010) · somunlar 90179-08150 ×4', '15710-54050 · gaskets 15710C ×2 (15785-54010) · nuts 90179-08150 ×4'),
  },
  'e:oilFilter': {
    tr: 'Tam akışlı kartuş filtre bloğun sol yüzündeki nervürlü oval döküm braketin ön rakoruna vidalanır, enjeksiyon pompasının altında sola bakar; braketin içinde baypas ve çek valfler vardır, arka portunda soğutucu durur. Braket dokuz cıvata ve iki saplamayla bloğa bağlıdır (EPC 150147-A). Her yağ değişiminde yenilenir.',
    en: 'The full-flow spin-on filter screws onto the front union of the ribbed oval cast bracket on the block\'s left face, pointing left under the injection pump; the by-pass and check valves sit in the bracket, the cooler on its rear port. Nine bolts and two studs hold the bracket to the block (EPC 150147-A). Renewed at every oil change.',
    pn: v('15600-41010 → 90915-40002 · rakor 90404-19011 · braket 15609-54042 · conta 15692-54030 → 54050 · cıvatalar 91511-80825 ×9 · saplamalar PNC 11425 ×2 (90116-08157)', '15600-41010 → 90915-40002 · union 90404-19011 · bracket 15609-54042 · gasket 15692-54030 → 54050 · bolts 91511-80825 ×9 · studs PNC 11425 ×2 (90116-08157)'),
  },
  'e:heaterHoses': {
    tr: "Kalorifer hortumları kabindeki kalorifer radyatörünü motorun su ceketine bağlar: gidiş hortumu silindir kapağının arka ucundaki rakordan torpido duvarındaki su vanasına gider (vana kumanda kablosuyla ısıyı kapatır), dönüş hortumu duvardan çıkıp çelik boruya iner. Hortumlar duvardaki lastik geçişlerden kabine girer; soldan direksiyonluda geçişler yolcu tarafında, yani sağdadır. Su ceket basıncıyla sürekli dolaşır; AKIŞ açıkken izi görünür.",
    en: "The heater hoses join the heater core in the cab to the engine's water jacket: the supply hose runs from the union at the head's rear end to the water valve on the firewall (the valve shuts the heat by its control cable), the return hose leaves the wall and drops to the steel pipe. The hoses pass into the cab through rubber grommets in the wall; on the LHD truck they sit on the passenger side, the right. The water circulates all the time on the jacket's pressure; with FLOW on its trace shows.",
    pn: v('gidiş hortumları 87245-89279 (A) · 87245-89281 (B) · 87245-89243 (C, LHD) · 87245-89232 (E, vana–duvar) · dönüş 87245-89242 (A) · 87245-89282 (B) · 87245-89280 (E) · su vanası 87240-89125 (LHD) · lastik geçişler 90480-36005 ×2 · rakor 87251-89113 · petek i: 87107-89116', 'inlet hoses 87245-89279 (A) · 87245-89281 (B) · 87245-89243 (C, LHD) · 87245-89232 (E, valve–wall) · outlet 87245-89242 (A) · 87245-89282 (B) · 87245-89280 (E) · water valve 87240-89125 (LHD) · grommets 90480-36005 ×2 · union 87251-89113 · core i: 87107-89116'),
  },
  'e:heaterPipe': {
    tr: 'Çelik kalorifer dönüş borusu torpido duvarından gelen hortumu alır, bloğun sağ yanında kapağın hemen altından (egzoz manifoldunun altından) ileri gider, ön köşeden aşağı iner, triger kutusunun altından sola geçer ve su pompası giriş ağzının alt memesine bağlanır: kalorifer radyatöründen dönen soğumuş su böylece pompanın emişine katılır. Bloğun sağ yüzüne iki kulakla cıvatalıdır (LN106 turbo kiti kılavuzunun fotoğrafları bu boruyu kapak altında gösterir; önü geçen kısım modelin).',
    en: 'The steel heater return pipe takes the hose from the firewall, runs forward along the block\'s right side just under the head (under the exhaust manifold), drops at the front corner, crosses to the left under the timing case and joins the lower nipple of the water pump\'s inlet stub: the cooled water coming back from the heater core thus rejoins the pump\'s suction. Two tabs bolt it to the block\'s right face (the LN106 turbo-kit guide\'s photographs show this pipe under the head; the run across the front is the model\'s).',
    pn: '87208-89143 (No.1) · 87208-89144 (No.2, dallı / branched)',
  },
  'e:battery': {
    tr: "Akü 80D26R (12 V, 260 × 173 × 225 mm) sağ ön köşede, iç çamurluğun tablasında durur; kelepçe çubuğu ve iki J cıvata onu tablaya bastırır. Artı kutbu kırmızı kapaklıdır. Kızdırma bujilerine ve marşa büyük akımı verir, alternatör onu şarj eder. Sağ taraf bir sağdan direksiyonlu aracın fotoğraflarından okunmuştur ve 1995 LN106 LHD fotoğrafından (Brezilya: önünde yıkayıcı deposu, arkasında röle bloğu No.2; LHD için doğrulandı); soğuk iklim versiyonunda ikinci akü sol ön köşededir.",
    en: "The battery 80D26R (12 V, 260 × 173 × 225 mm) stands on the tray on the right inner fender at the front corner; the clamp bar and two J-bolts press it to the tray. The positive post wears a red cover. It feeds the heavy current to the glow plugs and the starter, the alternator charges it. The right side is read from photographs of an RHD truck and from a 1995 LN106 LHD photo (Brazil: the washer jar ahead of it, relay block No.2 behind; confirmed for LHD); the cold-climate version carries a second battery in the left front corner.",
    pn: v('akü 80D26R (PNC 28800) · tabla 74431-89110 · kelepçe 74404-89115 · cıvata 74451-89103 · kutup kapağı 82821-12150', 'battery 80D26R (PNC 28800) · tray 74431-89110 · clamp 74404-89115 · bolt 74451-89103 · terminal cover 82821-12150'),
  },
  'e:battCables': {
    tr: "Artı kablo aküden sağ çamurluk boyunca geriye, torpido duvarının önünden motorun arkasından geçerek soldaki marşın mıknatıs şalterine iner; marş akımı (yüzlerce amper) bu kalın kablodan geçer. Eksi kablo bloğun sağ yüzüne, yağ soğutucusunun altına bağlanır (su girişi yuvasından ve kayışlardan uzak); kısa şase kablosu aküyü çamurluğa bağlar ki gövde ve motor aynı potansiyelde olsun. Güzergâh modelindir.",
    en: "The positive cable runs from the battery back along the right fender, across in front of the firewall behind the engine and down to the magnet switch of the starter on the left; the starter current (hundreds of amperes) passes through this heavy cable. The negative cable bolts to the block's right face under the oil cooler (clear of the inlet housing and the belts); a short earth strap ties the battery to the fender so body and engine share one potential. The route is the model's.",
    pn: v('artı kablo PNC 82122 · eksi kablo PNC 82123 · şase kablosu PNC 82164 (numaralar okunmadı)', 'positive cable PNC 82122 · negative cable PNC 82123 · earth strap PNC 82164 (numbers not read)'),
  },
  'e:altWire': {
    tr: "Alternatörün B ucundan çıkan kablo şarj akımını sağ iç çamurluktaki harici regülatöre, oradan sigorta kutusuna ve aküye taşır. Bu alternatörde regülatör gövdede değildir: harici regülatör alan akımını keserek gerilimi 14 V civarında tutar. Regülatör 27700-72030, sonra 27700-63010; EPC alternatörü genel pazarda 40 A, Japonya tiplerinde 55 A etiketler (70 A için kaynak yok).",
    en: "The lead from the alternator's B terminal carries the charging current to the external regulator on the right inner fender, then to the fuse box and the battery. On this alternator the regulator is not on the body: the external regulator chops the field current to hold about 14 V. The regulator is 27700-72030, later 27700-63010; the EPC tags the alternator 40 A for the general market and 55 A for the Japan types (no source for 70 A).",
    pn: v('regülatör 27700-72030 → 63010 · kablo ucu 27036-54250 · tesisat 8212 grubu', 'regulator 27700-72030 → 63010 · lead terminal 27036-54250 · harness, group 8212'),
  },
  'e:glowWire': {
    tr: "Kızdırma kablosu dört bujiyi bağlayan baranın arka ucundan çıkar, emme manifoldunun üstündeki kızdırma direncinden (bazı varyantlarda) geçer ve torpido duvarı üst kenarındaki motor tesisatına katılır; tesisat onu sağdaki röle kutusuna götürür. Röle kapanınca aküden gelen 12 V bu kablodan dört bujiye dağılır.",
    en: "The glow lead leaves the rear end of the bus bar that links the four plugs, passes the glow resistor on top of the intake manifold (fitted on some variants) and joins the engine harness along the firewall's top edge, which carries it to the relay box on the right. When the relay closes, the battery's 12 V reaches the four plugs through this lead.",
    pn: v('bara 19871-54020 · direnç PNC 19860 · kablo tesisatta (8212 grubu)', 'bus bar 19871-54020 · resistor PNC 19860 · lead in the harness (group 8212)'),
  },
  'e:tempSender': {
    tr: 'Su sıcaklık müşiri termostat yuvasının üstüne vidalıdır (kapağın sol ön köşesi); suyun sıcaklığını hararet göstergesine direnç olarak bildirir (termistör: soğukta yüksek, sıcakta düşük direnç). Tek kablosu emme manifoldunun üstünden motor tesisatıyla pano tesisatına, oradan göstergenin bimetal alıcısına gider; alıcının öteki ucu IG1 beslemesindedir, müşir toprak tarafındadır. AKIŞ katmanı kontak açıkken bu kabloyu sarıyla gösterir. Arıza: müşir soketi çıkarılınca ibre dipte kalır, soket topraklanınca tepeye vurur.',
    en: 'The water temperature sender screws into the top of the thermostat housing (the head\'s left front corner); it reports the coolant\'s temperature to the gauge as a resistance (a thermistor: high when cold, low when hot). Its single wire runs over the intake manifold with the engine harness to the cowl wire and the gauge\'s bimetal receiver; the receiver\'s other end is on the IG1 feed, the sender is the ground side. The FLOW layer shows the wire in yellow with the key on. Fault check: with the sender unplugged the needle stays at the bottom, with the plug grounded it swings to the top.',
    pn: v('su sıcaklık müşiri PNC 83420 (LN106 satırı okunamadı; 3L için 83420-20040 piyasa listeleri, doğrulanmadı)', 'water temperature sender PNC 83420 (the LN106 row could not be read; aftermarket lists 83420-20040 for the 3L, not verified)'),
  },
  'e:oilSwitch': {
    tr: 'Yağ basınç müşiri ana yağ galerisinin arka çıkışına vidalıdır; kılavuz arka portu söyler, bloğun sol yanı modelin seçimidir (?). Basınç yokken kontağı kapalıdır ve gösterge grubundaki yağ lambasını toprağa bağlayarak yakar; motor çalışıp basınç ~0.3 bar\'ı geçince kontak açılır, lamba söner. Kontak AÇIK, motor duruyorken lamba yanar (normal). Kablosu kapağın arkasından motor tesisatına katılır.',
    en: 'The oil pressure switch screws into the rear port of the main oil gallery; the manual names the rear port, the block\'s left side is the model\'s choice (?). With no pressure its contact is closed and grounds the oil lamp in the meter, lighting it; once the engine runs and the pressure passes ~0.3 bar the contact opens and the lamp goes out. Key ON with the engine stopped lights the lamp (normal). Its wire joins the engine harness behind the head.',
    pn: v('yağ basınç müşiri PNC 83530 (3L için 83530-28020 piyasa listeleri, doğrulanmadı)', 'oil pressure switch PNC 83530 (aftermarket lists 83530-28020 for the 3L, not verified)'),
  },
  'e:fuelCutSolenoid': {
    tr: 'Yakıt kesme solenoidi enjeksiyon pompasının dağıtıcı başına vidalıdır: kontak AÇIK\'ta IG1 beslemesiyle (ENGINE sigortası) çekilir ve yakıt yolunu açar, kontak kapanınca yay valfi kapatır ve motor yakıtsız kalıp durur (dizelde motoru durduran tek şey budur). Arıza: solenoid beslenmezse motor marşa basıldığı halde çalışmaz; uçtan 12 V kontrol edilir.',
    en: "The fuel cut solenoid screws into the injection pump's distributor head: with the key at ON the IG1 feed (ENGINE fuse) pulls it in and opens the fuel passage; with the key off the spring closes the valve and the engine stops for want of fuel (on the diesel this is the only thing that stops it). Fault check: an unfed solenoid cranks without firing; check for 12 V at the terminal.",
    pn: v('yakıt kesme solenoidi 22390-6A510 · kablosu 22751-54311', 'fuel cut solenoid 22390-6A510 · its wire 22751-54311'),
  },
  'e:sensorWires': {
    tr: 'Motor tesisatı torpido duvarının üst kenarı boyunca uzanır ve sağ çamurluktaki sigorta-röle kutusuna iner; su sıcaklık müşirinin, yağ basınç müşirinin ve yakıt kesme solenoidinin kablolarını (ayrı parçalar) toplayıp pano tesisatına ve röle bloğuna taşır. Duvara iki klipsle tutturulur.',
    en: "The engine harness runs along the firewall's top edge and drops to the fuse and relay box on the right fender; it gathers the water temperature sender's, the oil pressure switch's and the fuel cut solenoid's wires (separate parts) and carries them to the cowl wire and the relay block. Two clips hold it to the wall.",
    pn: v('motor tesisatı PNC 82121 (82121-89219, 88/09–90/08 → 82121-89312; EPC Japonya LN10#)', 'engine harness PNC 82121 (82121-89219, 88/09–90/08 → 82121-89312; Japan EPC LN10#)'),
  },
  'e:fuseBox': {
    tr: "Röle bloğu No.2 (FSM BE-6; EWD \"R/B No.2 engine compartment right\") sağ iç çamurlukta akünün hemen arkasındadır: 1995 LN106 LHD fotoğrafı (Brezilya) ile sağdan direksiyonlu LN106/LN130 fotoğrafları aynı sırayı gösterir — önden arkaya yıkayıcı deposu, akü, röle bloğu. Gövdesi ve çamurluk braketi bu parçadır; üstündeki eriyen bağlantılar (GEN 80 · AM1 · AM2), altı bıçak sigorta, far rölesi ve yuvalar fusebox.js'nin b: parçalarıdır (SİGORTA görünümünde kapak kalkar). Dizelin kızdırma ve marş röleleri bloğun içinde değil yanındadır. Kapağın dizel LN106 yazısı bulunamadı; sıra 1993 Pickup'ın.",
    en: "Relay block No.2 (FSM BE-6; EWD \"R/B No.2 engine compartment right\") sits on the right inner fender right behind the battery: the 1995 LN106 LHD photo (Brazil) and the RHD LN106/LN130 photos show the same order, front to rear washer jar, battery, relay block. Its body and apron bracket are this part; the fusible links on its top (GEN 80 · AM1 · AM2), the six blade fuses, the headlight relay and the sockets are fusebox.js's b: parts (the lid lifts in the FUSES view). The diesel's glow and starter relays sit beside the block, not in it. The diesel LN106's lid legend was not found; the order is the 1993 Pickup's.",
    pn: v('röle bloğu PNC 82660 (82660-35030 LN106R EPC; LN106L numarası okunmadı) · kapaklar 82662-35390 / 82663-35010', 'relay block PNC 82660 (82660-35030 LN106R EPC; LN106L number not read) · covers 82662-35390 / 82663-35010'),
  },
  'e:glowRelay': {
    tr: "Kızdırma rölesi büyük buji akımını (dört buji, başta ~50 A) anahtarlar: kızdırma zamanlayıcısı bobinini çeker, kontağı GLOW eriyen bağlantısından (80 A, ihracat EWD) baraya verir. Sağdan direksiyonlu 3L / 2L-T forumları onu sağ iç çamurlukta, marş rölesinin önünde kare bir röle olarak tarif eder; 1995 LN106 LHD fotoğrafında akünün yanında, bloğun bitişiğinde mavi soketli büyük bir röle görünür (etiketi okunmuyor). Burada bloğun iç yanına kondu. Uçları (2L-T/3L ek kılavuzu ST-5, Toyota 01/1990): B akü (GLOW eriyen bağlantısından), G bara, E/g bobin (zamanlayıcıdan); bobin gerilimlenince B–G kapanır. Numarası: LN106R EPC 28610-54370 → -64110 → -67010 (bir Avustralya satıcısı -64110'u 3L'li LN86/LN106/LN111/LN130, 08/1991–07/1997 için listeler); parça siteleri 28610-54280 / -54300 listeler — hangisinin LN106L'ye ait olduğu doğrulanmadı.",
    en: "The glow relay switches the heavy plug current (four plugs, ~50 A at first): the glow timer pulls its coil, its contact feeds the bus bar from the GLOW fusible link (80 A, export EWD). RHD 3L / 2L-T forums describe it as a square relay on the right inner fender ahead of the starter relay; the 1995 LN106 LHD photo shows a large relay with a blue connector beside the battery next to the block (its label unreadable). Placed inboard of the block here. Terminals (2L-T/3L supplement ST-5, Toyota 01/1990): B battery (from the GLOW fusible link), G bus bar, E/g coil (from the timer); B–G closes when the coil is energised. Number: LN106R EPC 28610-54370 → -64110 → -67010 (an Australian dealer lists -64110 for 3L LN86/LN106/LN111/LN130, 08/1991–07/1997); parts sites list 28610-54280 / -54300 — which belongs to the LN106L is not verified.",
    pn: v('28610-54370 → 28610-64110 → 28610-67010 (LN106R EPC) · 28610-54280 / -54300 (parça siteleri) · GLOW eriyen bağlantı 80 A', '28610-54370 → 28610-64110 → 28610-67010 (LN106R EPC) · 28610-54280 / -54300 (parts sites) · GLOW fusible link 80 A'),
  },
};
