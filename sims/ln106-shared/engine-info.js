// What every engine part is for, Turkish first and English after, keyed e:<key> with the keys of engine.js
// ENGINE_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, 1988-99) in groups 1104
// (cylinder head), 1105 (block), 1106 (timing cover & rear end plate), 1107 (mounting), 1201 (ventilation hose), 1301
// (crankshaft & piston), 1302 (camshaft & valve), 1501-1503 (oil pump, filter, cooler), 1601 (water pump), 1605
// (V-belt), 1701 (manifold), 1901 (glow plug), 1903-1905 (alternator, starter, vacuum pump), 2201-2202 (injection
// nozzle, injection pump), read on partsouq in December 2026; "→" marks a superseded number. A pn given as {tr, en}
// carries a word that needs translating. Torques and clearances are the 2L/3L repair manual's. The layout follows
// the manual and owners' photographs: intake and injection pump on the left, exhaust, oil filter and alternator on
// the right; the starter's side, the exact routes and every dimension are the model's, said so where it matters.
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
    tr: 'Motor yağı: 4×4 için filtreyle 5.3 L, SAE 20W-40 API CD (el kitabından aktarılan değer, doğrulanmadı). Seviye çubuğunun iki çizgisi arasında tutulur; cam görünümde karterdeki hacim görünür.',
    en: "Engine oil: 5.3 L with filter on the 4WD, SAE 20W-40 API CD (as quoted from the owner's manual, unverified). Kept between the dipstick's marks; the glass view shows the volume in the pan.",
    pn: v('kapasite forum aktarımı, doğrulanmadı', 'capacity quoted via a forum, unverified'),
  },
  'e:oilPump': {
    tr: 'Trokoid (iç dişli) yağ pompası triger dişli kutusunun içinde, krank burnunun üzerindedir: krank iç rotoru doğrudan döndürür, dış rotor eksantrik kovanında birlikte döner ve aralarındaki boşluklar süzgeçten emilen yağı taşır. Tahliye valfi basıncı sınırlar; kapak plakası pompanın önünü kapatır.',
    en: "The trochoid (gerotor) oil pump sits in the timing gear case on the crank's nose: the crank drives the inner rotor directly, the outer rotor turns with it in its offset bore and the chambers between them carry the oil drawn from the strainer. The relief valve limits the pressure; the cover plate closes the pump's front.",
    pn: v('kapak 15115-54021 · iç rotor 15121-54020 · dış rotor 15122-54020 · tahliye valfi 15131-54010 · yayı 15132-54010 · tapası 15133-54010', 'cover 15115-54021 · drive rotor 15121-54020 · driven rotor 15122-54020 · relief valve 15131-54010 · spring 15132-54010 · plug 15133-54010'),
  },
  'e:oilNozzles': {
    tr: 'Her silindirin altında bir yağ nozulu ana galeriden piston etekinin altına yağ püskürtür: piston tepesini soğutur ve pimi yağlar. Çek valfi düşük basınçta kapanır ki rölantide galeri boşalmasın.',
    en: 'An oil nozzle under each cylinder sprays oil from the main gallery up under the piston skirt: it cools the crown and lubricates the pin. The check valve closes at low pressure so the gallery does not drain at idle.',
    pn: v('15708-54060 ×4 · çek valfler 15605-54010 ×4', '15708-54060 ×4 · check valves 15605-54010 ×4'),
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
    tr: 'Dökme demir blok dört silindiri (96 × 96 mm, 2779 cc), su ceketini, yağ galerisini ve ana yatak yuvalarını taşır. Sağ alt yanında su boşaltma musluğu, iki yanında su ceketinin kör tapaları, üstünde kapak kılavuz pimleri vardır. Cam görünümde içindeki krank ve pistonlar okunur.',
    en: 'The cast-iron block carries the four cylinders (96 × 96 mm, 2779 cc), the water jacket, the oil gallery and the main bearing saddles. The water drain cock is low on its right face, the jacket\'s tight plugs on both faces, the head\'s dowels on top. The glass view shows the crank and pistons inside.',
    pn: v('11401-59505 · boşaltma musluğu 96431-53828 · tapası 96432-23814 · kör tapalar 96411-42500 ×2, 96411-43500 ×4, 96411-45000 · kapak pimleri 90253-15005 ×2 · yağ orifisi 11448-54020', '11401-59505 · drain cock 96431-53828 · its plug 96432-23814 · tight plugs 96411-42500 ×2, 96411-43500 ×4, 96411-45000 · head dowels 90253-15005 ×2 · oil orifice 11448-54020'),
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
    tr: 'Alüminyum kapak çapraz akışlıdır: emme kanalları soldan, egzoz kanalları sağdan çıkar. Altında dört türbülans odası ve supap oturma yüzeyleri, içinde supap gaytları ve itici yuvaları, üstünde eksantrik yatakları vardır. Enjektörler ve kızdırma bujileri soldaki eğik omzundan odaya girer. Arka üstteki yarım daire tapa eksantrik yuvasını kapatır.',
    en: 'The aluminium head is cross-flow: intake ports leave to the left, exhaust ports to the right. Below it the four swirl chambers and the valve seats, inside the guides and lifter bores, on top the cam bearings. The injectors and glow plugs enter the chambers through its sloped left shoulder. The semicircular plug at the rear closes the cam bore.',
    pn: v('11101-54130 → 54131 · yarım daire tapa 11183-54020 · kör tapalar 96411-43000, 96411-42500 ×7, 96411-44500 ×2 · borular 90440-15003 ×4 · pimler 90253-11021 ×10', '11101-54130 → 54131 · semicircular plug 11183-54020 · tight plugs 96411-43000, 96411-42500 ×7, 96411-44500 ×2 · tubes 90440-15003 ×4 · pins 90253-11021 ×10'),
  },
  'e:headBolts': {
    tr: 'On sekiz kapak cıvatası kapağı bloğa bağlar: ortadaki iki sırada on No.1, dışta dört No.1 daha, dört köşede uzun No.2. Kılavuz sıkma 78 N·m, ardından iki kez 90° (açı sıkma).',
    en: 'Eighteen head bolts hold the head down: ten No.1 in the two middle rows, four more No.1 outboard, the four long No.2 at the corners. The manual torques them to 78 N·m, then two further 90° turns.',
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
    tr: '3L\'de külbütör yoktur: kam doğrudan ters kova biçimli iticiye basar, itici supap sapına. Supap boşluğu kovanın içine konan ayar şimiyle (2.50-3.30 mm, 0.05 adım, 17 kalınlık) ayarlanır; şim değiştirilir, ayar vidası yoktur.',
    en: 'The 3L has no rocker arms: the cam presses straight on an inverted-bucket lifter, the lifter on the valve stem. Valve clearance is set with the adjusting shim inside the bucket (2.50-3.30 mm in 0.05 steps, 17 thicknesses); shims are swapped, there is no screw.',
    pn: v('iticiler 13751-54010 ×8 · şimler 13753-54010 … 54490 (T01-T49)', 'lifters 13751-54010 ×8 · shims 13753-54010 … 54490 (T01-T49)'),
  },
  'e:camshaft': {
    tr: 'Tek üstten eksantrik mili sekiz kamla sekiz supabı doğrudan iticiler üzerinden açar; beş muylusu kapaktaki yataklarda döner. Triger kayışı onu krankın yarı devrinde çevirir: her krank turunda her silindirde bir supap çifti sırayla çalışır. Modelde kamlar ateşleme sırasına göre dizilmiştir ve supapları kaldırır.',
    en: 'The single overhead camshaft opens the eight valves through the lifters with its eight lobes; its five journals turn in the head\'s bearings. The timing belt drives it at half crank speed: over two crank turns every valve works once. The model sets the lobes to the firing order and lifts the valves from them.',
    pn: v('13501-54070 · yataklar 11802 / 11803 / 11804-54020 → 54021 · kama 90280-05004', '13501-54070 · bearings 11802 / 11803 / 11804-54020 → 54021 · woodruff key 90280-05004'),
  },
  'e:camCaps': {
    tr: 'Beş yatak kepi eksantriği kapağın üstündeki yataklara bağlar, her biri iki cıvatayla (25 N·m); kepler kapakla birlikte işlenir, ayrı satılmaz. Halka pimler kepleri konumlar.',
    en: 'Five bearing caps hold the cam in the saddles on top of the head, two bolts each (25 N·m); the caps are machined with the head and not sold apart. Ring pins locate them.',
    pn: v('cıvatalar 90105-08166 ×10 · halka pimler 90253-11021 ×10', 'bolts 90105-08166 ×10 · ring pins 90253-11021 ×10'),
  },
  'e:camSeal': {
    tr: 'Eksantrik keçesi kapağın ön yüzündeki tutucunun içinde, kasnağın arkasındadır: kapaktaki yağın triger kayışına akmasını engeller. Yağ kayışı bozar; keçe sızdırırsa kayışla birlikte değiştirilir.',
    en: 'The cam seal sits in the retainer on the head\'s front face, behind the pulley: it keeps the oil in the cover off the timing belt. Oil ruins the belt; a weeping seal is renewed with it.',
    pn: v('tutucu 11382-54020 · keçe 90311-32017 → 32020 · conta 11384-54030 · pimler 90253-11021 ×2', 'retainer 11382-54020 · seal 90311-32017 → 32020 · gasket 11384-54030 · pins 90253-11021 ×2'),
  },
  'e:camPulley': {
    tr: 'Eksantrik triger kasnağı kayıştan hareketi alır; krank kasnağının iki katı dişi vardır (yarı devir). Kaması eksantrik burnuna oturur, cıvatası tutar; zaman işareti kapaktaki işaretle hizalanarak kayış takılır.',
    en: 'The camshaft timing pulley takes the drive from the belt; it has twice the crank pulley\'s teeth (half speed). Its key sits in the cam\'s nose, the bolt holds it; the belt is fitted with its mark against the mark on the cover.',
    pn: v('13523-54040 · kama 90280-05004', '13523-54040 · key 90280-05004'),
  },
  'e:camCover': {
    tr: 'Silindir kapak kapağı eksantriği ve supap takımını örter, sıçrayan yağı içeride tutar; contası kapağa oturur, iki saplama üzerindeki kapak somunlarıyla bağlanır. Üstünde yağ dolum boğazı ve havalandırma ayırıcısı vardır.',
    en: 'The cylinder head cover closes over the cam and valve train and keeps the splashing oil in; its gasket sits on the head, two cap nuts on studs hold it. The oil filler neck and the ventilation separator are on top.',
    pn: v('11210-54040 → 54041 · conta 11213-54050 · kapak somunları 90179-06171 ×2 · saplamalar 90116-06089 ×2', '11210-54040 → 54041 · gasket 11213-54050 · cap nuts 90179-06171 ×2 · studs 90116-06089 ×2'),
  },
  'e:oilFiller': {
    tr: 'Dolum kapağı külbütör kapağının üstündedir; contası buharı içeride tutar.',
    en: 'The filler cap sits on the cam cover; its gasket keeps the vapour in.',
    pn: v('12180-70020 · conta 12195-70010', '12180-70020 · gasket 12195-70010'),
  },
  'e:ventHose': {
    tr: 'Karter havalandırma hortumu kapaktaki ayırıcıdan emme manifolduna gider; segmanlardan kaçan karter gazları yanmaya döner. İki kelepçe.',
    en: 'The ventilation hose runs from the separator on the cover to the intake manifold; the blow-by gases past the rings go back to combustion. Two clamps.',
    pn: v('12261-54100 · kelepçeler 90467-18003 ×2', '12261-54100 · clamps 90467-18003 ×2'),
  },
  'e:dipstick': {
    tr: 'Seviye çubuğu bloğun sol yanındaki kılavuz borudan kartere iner; ucundaki iki çizgi alt ve üst seviyedir. Kılavuz boru bir destekle emme manifoldunun saplamasına bağlıdır (kılavuz). Konumu modelin okumasıdır.',
    en: "The level gauge drops through a guide tube on the block's left side into the pan; the two marks at its tip are the low and full levels. A support ties the guide to a stud of the intake manifold (manual). Its place is the model's reading.",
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
    tr: 'Alt triger kapağı krank kasnağını, ruloları ve enjeksiyon pompası kasnağını örter; kayışı toz, su ve yağdan korur. Alt kenarındaki zaman ibresi krank kasnağının işaretiyle hizalanır (üst ölü nokta). Kılavuz: 11 cıvata.',
    en: 'The lower timing cover shields the crank pulley, the idlers and the injection pump pulley; it keeps dust, water and oil off the belt. The timing pointer at its bottom edge lines up with the mark on the crank pulley (TDC). Manual: 11 bolts.',
    pn: v('11321-54020 → 54021 · conta 11328-54021 · ibre 11391-54020 · arka kapak contası 11329-54021 · tapa 90341-18004', '11321-54020 → 54021 · gasket 11328-54021 · pointer 11391-54020 · rear cover gasket 11329-54021 · plug 90341-18004'),
  },
  'e:timingCover2': {
    tr: 'Üst triger kapağı eksantrik kasnağını örter; dört cıvatayla alt kapağa ve kapağa bağlanır. Kayış kontrolü için önce bu çıkarılır.',
    en: 'The upper timing cover shields the cam pulley; four bolts hold it to the lower cover and the head. It comes off first to inspect the belt.',
    pn: '11322-54020 → 54021',
  },
  'e:injPumpPulley': {
    tr: 'Enjeksiyon pompası kasnağı triger kayışından pompa milini krankın yarı devrinde çevirir; dört silindirli pompa her turda dört püskürtme yapar. Somunu pompa miline sıkar; kayış değişiminde işareti kapaktaki işarete getirilir.',
    en: "The injection pump pulley drives the pump shaft from the timing belt at half crank speed; the four-cylinder pump delivers four injections a turn. Its nut clamps it on the pump shaft; at a belt change its mark goes to the mark on the case.",
    pn: '13603-54030',
  },
  'e:injPump': {
    tr: 'VE tipi dağıtıcı enjeksiyon pompası (Denso, Bosch lisanslı) motorun solunda triger kutusuna flanşlıdır, desteği bloğa dayanır. Tek pistonu hem pompalar hem döner: her turda dört çıkışa sırayla yüksek basınçlı yakıt dağıtır; regülatör gaz koluna göre miktarı, zaman ayarlayıcı devire göre avansı belirler. Filtreden gelen yakıt sol yüzündeki rakordan girer, fazlası taşma rakorundan depoya döner (sıvılar modülü hortumları buraya getirir).',
    en: 'The VE distributor injection pump (Denso under Bosch licence) flanges to the timing case on the left of the engine, its stay braced to the block. One plunger both pumps and turns: every revolution it meters high-pressure fuel to the four outlets in turn; the governor sets the quantity from the throttle lever, the timer the advance from speed. Fuel from the filter enters the union on its left face, the surplus returns to the tank from the overflow union (the fluids module brings its hoses here).',
    pn: v('22100-54850 → 54860 (hidrolik direksiyon / takometre alıcılı: 54870 / 54880; Hong Kong 5B030) · destek 22811-54041 → 54042 · filtre-pompa borusu 23811-54150 → 54151 · hortum 90447-14062 (L 530, sağdan direksiyon)', '22100-54850 → 54860 (with PS / tacho pick-up: 54870 / 54880; Hong Kong 5B030) · stay 22811-54041 → 54042 · filter-to-pump pipe 23811-54150 → 54151 · hose 90447-14062 (L 530, RHD)'),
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
    tr: 'Kızdırma bujileri enjektörlerin yanından türbülans odalarına girer: 12 voltluk ısıtma teli soğuk motorda odayı kızdırır ki ilk püskürtülen yakıt tutuşsun; gösterge lambası sönünce marşa basılır. Bara dördünü birbirine bağlar, röle akımı kesince soğur. Sıkma 12.5-13 N·m.',
    en: 'The glow plugs enter the swirl chambers beside the injectors: the 12-volt heating element heats the chamber on a cold engine so the first fuel lights; the dash lamp goes out, the starter is turned. The bus bar links the four; the relay cuts the current afterwards. Torque 12.5-13 N·m.',
    pn: v('19850-54090 ×4 (12 V) · bara 19871-54020 · somunlar 90179-04019 ×4', '19850-54090 ×4 (12 V) · connector 19871-54020 · nuts 90179-04019 ×4'),
  },
  'e:intakeManifold': {
    tr: 'Emme manifoldu kapağın solunda dört kanalı tek bir gövdede toplar; hava filtresinden gelen boru üst arka dirseğine takılır (filtre çizilmedi, 1703 grubu). Doğal emişli 3L\'de kelebek yoktur: hava serbest girer, miktarı pompa belirler. Karter havalandırma hortumu da buraya bağlanır.',
    en: 'The intake manifold on the left of the head gathers the four ports in one log; the pipe from the air cleaner fits its rear elbow (cleaner not drawn, group 1703). The naturally aspirated 3L has no throttle plate: air enters freely, the pump meters the fuel. The ventilation hose joins here too.',
    pn: v('17101-54110 · conta 17177-54020 → 54021 · saplamalar 90116-08220 ×2', '17101-54110 · gasket 17177-54020 → 54021 · studs 90116-08220 ×2'),
  },
  'e:exhaustManifold': {
    tr: 'Dökme demir egzoz manifoldu kapağın sağında dört kanalı toplayıcıya indirir; flanşı üç saplamayla ön egzoz borusuna bağlanır (boru 1702 grubunda, yalnız ilk parçası çizildi). Üstündeki sac ısı kalkanı yanındaki parçaları ve kaputu ısıdan korur.',
    en: 'The cast-iron exhaust manifold on the right of the head brings the four ports down to the collector; its flange meets the front exhaust pipe on three studs (pipe in group 1702, only its first run drawn). The sheet heat insulator over it protects the neighbouring parts and the bonnet.',
    pn: v('17141-54110 · conta 17173-54030 · ısı kalkanı 17167-54090 · saplamalar kapağa 90116-10141 ×2, boruya 90116-10088 ×3', '17141-54110 · gasket 17173-54030 · heat insulator 17167-54090 · studs to head 90116-10141 ×2, to pipe 90116-10088 ×3'),
  },
  'e:waterPump': {
    tr: 'Su pompası triger kutusunun önüne, kayış döngüsünün içine flanşlıdır; mili kapakların arasından öne çıkar ve V kayışıyla döner (trigerle değil). Çarkı radyatörden gelen suyu alt hortumdan alıp bloğun su ceketine basar; su kapaktan termostatlı çıkışa, oradan üst hortumla radyatöre döner.',
    en: 'The water pump flanges to the front of the timing case inside the belt loop; its shaft comes forward between the covers and is turned by the V-belt (not the timing belt). Its impeller takes the water from the radiator through the lower hose and pushes it into the block\'s jacket; the water leaves the head through the thermostat outlet and returns to the radiator by the upper hose.',
    pn: v('16100-59155 → 59255 · conta 16271-54020 → 54030', '16100-59155 → 59255 · gasket 16271-54020 → 54030'),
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
  'e:alternator': {
    tr: 'Alternatör motorun sağ alt önünde V kayışıyla döner (konum: kılavuz ve fotoğraflar, orta güvenle). Kasnağın arkasındaki fan gövdeyi soğutur; rotor içeride döner, stator sargılarında üç fazlı akım doğar, redresör doğrultur, regülatör gerilimi 14 V civarında tutar; fırçalar rotora akımı verir. Vakum pompası arka ucuna takılıdır.',
    en: 'The alternator turns on the V-belt low on the engine\'s right front (position from the manual and photographs, medium confidence). The fan behind the pulley cools the body; the rotor spins inside, three-phase current rises in the stator windings, the rectifier straightens it, the regulator holds about 14 V; the brushes feed the rotor. The vacuum pump hangs on its rear end.',
    pn: v('27020-54343 → 54344 · regülatör 27700-72030 · ön gövde 27310-54110 → 54111 · rulman 90099-10137 · kasnak 27411-54350 · fan 27441-56090 · stator 27410-54190 → 54340 · rotor 27330-56141 · fırça yuvası 27370-54250, fırçalar 27371-54412 ×2, yayları 27372-56070 · redresör 27357-54190 · arka gövde 27350-54190 · fırça kapağı 27388-54342 · kablo ucu 27036-54250', '27020-54343 → 54344 · regulator 27700-72030 · drive end frame 27310-54110 → 54111 · bearing 90099-10137 · pulley 27411-54350 · fan 27441-56090 · stator 27410-54190 → 54340 · rotor 27330-56141 · brush holder 27370-54250, brushes 27371-54412 ×2, springs 27372-56070 · rectifier 27357-54190 · rectifier end frame 27350-54190 · brush cover 27388-54342 · lead terminal 27036-54250'),
  },
  'e:vacuumPump': {
    tr: 'Dizelde emme manifoldunda vakum olmadığı için fren takviyesinin vakumunu bu kanatlı pompa üretir: alternatörün rotor miliyle döner, dört kanadı havayı emip çek valf üzerinden takviyeye vakum verir. Motor yağıyla yağlanır: giriş hortumu bloktan yağ getirir, çıkış hortumu kartere döndürür. Takviyeye giden hortum pedallar modülünde (k:vacuumHose).',
    en: 'A diesel has no manifold vacuum, so this vane pump makes the brake booster\'s: it turns on the alternator\'s rotor shaft, its four blades draw air and give the booster vacuum through the check valve. It runs on engine oil: the inlet hose brings oil from the block, the outlet hose returns it to the pan. The hose to the booster is the pedals module\'s (k:vacuumHose).',
    pn: v('29300-54091 · kanatlar 29331-56070 ×4 · çek valf 29369-56070 · yağ giriş hortumu 90923-02077 · çıkış hortumu 29611-54030 · contalar 96740-02063, 90099-14055 · pim 29311-76010 · pul 29364-66010', '29300-54091 · blades 29331-56070 ×4 · check valve 29369-56070 · oil inlet hose 90923-02077 · outlet hose 29611-54030 · packings 96740-02063, 90099-14055 · dowel 29311-76010 · washer 29364-66010'),
  },
  'e:starter': {
    tr: 'Marş motoru debriyaj muhafazasının sağ altında, pinyonu volan dişlisinin karşısındadır (yanı modelin varsayımı). Anahtar çevrilince mıknatıs şalteri önce pinyonu ara dişli üzerinden volana sürer, sonra ana akımı verir: armatür döner, redüksiyonlu marş volanı çevirir; motor çalışınca tek yön kavraması pinyonu korur ve yay geri çeker.',
    en: 'The starter sits low on the right of the clutch housing, its pinion facing the ring gear (its side is the model\'s assumption). At the key the magnet switch first drives the pinion through the idle gear into the ring gear, then closes the main current: the armature spins and the reduction starter turns the flywheel; once the engine fires the one-way clutch saves the pinion and the spring pulls it back.',
    pn: v('28100-54170 → 54290 · tahrik yuvası 28115-54070 · mıknatıs şalteri 28150-54181 · kavrama 28011-54070 · pinyon 28251-54070 · ara dişli 28254-54070 · tutucu 28229-26040 · makaralar 28228-26040 ×5 · gövde 28120-54070 · armatür 28160-54071 · rulmanlar 28253-54070 / 90099-10131 · fırça yuvası 28140-54070 · yayları 90099-17115 ×4 · kapak 28199-46080 · kablo 28139-54170 · plancer 28235-35080', '28100-54170 → 54290 · drive housing 28115-54070 · magnet switch 28150-54181 · clutch 28011-54070 · pinion 28251-54070 · idle gear 28254-54070 · retainer 28229-26040 · rollers 28228-26040 ×5 · yoke 28120-54070 · armature 28160-54071 · bearings 28253-54070 / 90099-10131 · brush holder 28140-54070 · springs 90099-17115 ×4 · end cover 28199-46080 · lead wire 28139-54170 · plunger 28235-35080'),
  },
  'e:oilCooler': {
    tr: 'Su soğutmalı yağ soğutucusu bloğun sağ yüzünde, filtre braketinin altındadır: pompadan gelen yağ filtreye giderken içindeki plakalarda soğutma suyuyla ısı değiştirir. İki contayla bloğa, iki hortumla su ceketine bağlıdır. Yanı kılavuzun yerleşiminden okunmuştur (orta güven).',
    en: 'The water-cooled oil cooler sits on the block\'s right face under the filter bracket: the oil from the pump exchanges heat with the coolant in its plates on its way to the filter. Two gaskets to the block, two hoses to the water jacket. Its side is read from the manual\'s layout (medium confidence).',
    pn: v('15710-54050 · contalar 15785-54010 ×2', '15710-54050 · gaskets 15785-54010 ×2'),
  },
  'e:oilFilter': {
    tr: 'Tam akışlı kartuş filtre soğutucu gövdesindeki brakete rakorla vidalanır; içinde baypas ve çek valfler vardır. Her yağ değişiminde yenilenir; braket iki saplamayla bloğa bağlıdır.',
    en: 'The full-flow spin-on filter screws onto the union in the bracket on the cooler housing; by-pass and check valves sit inside. Renewed at every oil change; two studs hold the bracket to the block.',
    pn: v('15600-41010 → 90915-40002 · rakor 90404-19011 · braket 15609-54042 · conta 15692-54030 → 54050 · saplamalar 90116-08157 ×2', '15600-41010 → 90915-40002 · union 90404-19011 · bracket 15609-54042 · gasket 15692-54030 → 54050 · studs 90116-08157 ×2'),
  },
};
