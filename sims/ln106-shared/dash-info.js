// What every dash, ignition and starter-circuit part is for, Turkish first and English after, keyed d:<key> with the
// keys of dash.js DASH_PARTS. The part numbers (pn) are the Toyota EPC listings read in December 2026 for
// LN106R-PRMRS (RHD, general market, 1988-08 – 1999-09) in groups 8301 (meter), 8401 (switches, relays, timer), 8202
// (wiring), 1904 (starter), 1901 (glow plugs), 6765 (lock cylinders), 4501 (column) and 5501 (instrument panel);
// "→" marks a superseded number, "/" an early and a late number. The LHD truck (LN106L) shares the switches, relays,
// timer, starter and gauges; its harnesses, speedometer cable and tacho-cluster circuit plate differ and were not
// read. Not in the EPC and therefore inferred: the dial scales (0-160, 0-5,000), the lamp order, the key's position
// on the column (owner reports), the cowl grommet's place and the terminal names (Toyota wiring-diagram convention).
const v = (tr, en) => ({tr, en});
export const DS_INFO = {
  'd:keyCylinder': {
    tr: 'Kontak kilit silindiri direksiyon kolonunun sağ yanında, kolon kapaklarının içinde durur; anahtar yuvası sürücüye bakar. Silindir kontak şalterinin rotorunu çevirir ve direksiyon kilidinin sürgüsünü yönetir: LOCK konumunda anahtar çekilince sürgü ana mildeki yarığa oturur. Silindir ve anahtar seti EPC\'de ayrı satırdır; kapı ve depo kapağı silindirleriyle birlikte tam takım da vardır. Kolondaki yer sahibi fotoğraflarına göredir, EPC yerleşimi yazmaz.',
    en: 'The lock cylinder sits on the right side of the steering column inside the column covers, its keyway facing the driver. The cylinder turns the ignition switch\'s rotor and works the steering lock\'s bolt: with the key out in LOCK the bolt drops into the slot in the main shaft. The cylinder-and-key set is its own EPC row; a full set with the door and fuel lid cylinders exists too. Its place on the column follows owners\' photographs; the EPC does not give the layout.',
    pn: v('silindir ve anahtar seti 69057-35030 → 69057-35031 · tam kilit seti 69005-35220 → 69005-35221 (torpido gözü anahtarlı 69005-35240)', 'cylinder & key set 69057-35030 → 69057-35031 · full lock set 69005-35220 → 69005-35221 (with glove box key 69005-35240)'),
  },
  'd:key': {
    tr: 'Anahtarın dört konumu vardır: LOCK (çekilir, direksiyon kilitli), ACC (aksesuar), ON (IG: gösterge, kızdırma zamanlayıcısı, yakıt kesme solenoidi beslenir) ve yaylı START (ST ucu marş rölesini çeker). Simülasyonda anahtar kontak durumuyla döner: kapalı 0°, açık 60°, marş 90°; otomatik turda sürüş döngüsü anahtarla başlar: 1.0 s açık, 2.6 s marş, 3.8 s motor çalışır.',
    en: 'The key has four positions: LOCK (removable, steering locked), ACC (accessory), ON (IG: meter, glow timer and fuel cut solenoid fed) and the spring-loaded START (the ST terminal pulls in the starter relay). In the simulation the key turns with the ignition state: off 0°, on 60°, start 90°; the auto tour\'s drive cycle begins with the key: ON at 1.0 s, START at 2.6 s, the engine fires at 3.8 s.',
    pn: v('boş anahtar 90999-00130 (ana, 2 adet) · 90999-00137 (yedek) · 90999-00132 (koruyuculu)', 'key blank 90999-00130 (master, ×2) · 90999-00137 (sub) · 90999-00132 (with protector)'),
  },
  'd:steeringLock': {
    tr: 'Direksiyon kilidi gövdesi kolon borusuna kelepçelenir ve iki kopan başlı cıvatayla sıkılır: sıkılırken başları kırılır, böylece sökülemez (değiştirmek için matkapla delinir). Gövde silindiri, şalteri ve kilit sürgüsünü taşır. Parça numarası kolon grubundandır.',
    en: 'The steering lock body clamps round the column tube and is tightened with two shear bolts whose heads snap off, so it cannot be unbolted (it is drilled out for replacement). The body carries the cylinder, the switch and the lock bolt. The number is from the column group.',
    pn: v('kopan başlı cıvata 45897-12020 ×2 · kolon borusu 45870-35111 (sağdan direksiyon)', 'shear bolt 45897-12020 ×2 · column tube 45870-35111 (RHD)'),
  },
  'd:keyBezel': {
    tr: 'Anahtar yuvasının çevresindeki çerçeve (bezel): EPC\'de gösterge paneli grubunda "BEZEL SUB-ASSY, STARTER SWITCH" olarak listelenir, kolon kapağındaki anahtar deliğini tamamlar. Kolon kapakları orta gri (TRIM 1#) renktedir.',
    en: 'The trim ring round the keyway: the EPC lists it in the instrument panel group as "BEZEL SUB-ASSY, STARTER SWITCH"; it finishes the key hole in the column cover. The column covers are medium gray (TRIM 1#).',
    pn: v('55408-89104 → 55408-89105 · kolon kapakları 45286-35260-B0 (üst) / 45287-35200-B0 (alt)', '55408-89104 → 55408-89105 · column covers 45286-35260-B0 (upper) / 45287-35200-B0 (lower)'),
  },
  'd:ignSwitch': {
    tr: 'Kontak şalteri silindirin arkasına takılır ve rotorunu silindirin kuyruğu çevirir. Toyota şema geleneğiyle uçları: AM1/AM2 akü beslemesi (eriyen bağlantı ve sigorta kutusu üzerinden), ACC aksesuar, IG1/IG2 kontak (gösterge, zamanlayıcı, solenoid), ST marş (yalnız START\'ta). Kablosu pano tesisatının bağlantı bloğuna gider. EPC adı "SWITCH ASSY, IGNITION OR STARTER"; uç adları EPC\'de yoktur.',
    en: 'The ignition switch mounts behind the cylinder and the cylinder\'s tail turns its rotor. Terminals by Toyota wiring convention: AM1/AM2 battery feed (through the fusible link and fuse box), ACC accessory, IG1/IG2 ignition (meter, timer, solenoid), ST start (in START only). Its lead goes to the cowl wire\'s junction block. The EPC name is "SWITCH ASSY, IGNITION OR STARTER"; terminal names are not in the EPC.',
    pn: v('84450-35090 (1988-08 – 1991-08) → 84450-35130 (1992-08 –)', '84450-35090 (1988-08 – 1991-08) → 84450-35130 (1992-08 –)'),
  },
  'd:fusibleLink': {
    tr: 'Akünün artı kutbundan çıkan ana besleme eriyen bağlantıdan (60 A, sarı, erkek uçlu) geçer: kısa devrede kablo yerine bu bağlantı yanar. Sağ çamurluktaki sigorta ve röle kutusuna gider; oradan AM1/AM2 kontak şalterine, sigortalar da IG devrelerine ayrılır. 1994-08\'den sonra eriyen bağlantı bloğu ayrı parçadır; önceki kamyonlarda hat içi bağlantıdır. Sigorta değerleri 7.5 · 10 · 15 · 20 · 30 A; AM1/AM2 değerleri EPC\'de yoktur.',
    en: 'The main feed off the battery positive passes through the fusible link (60 A, yellow, male terminal): in a short it is the link that burns, not the cable. It runs to the fuse and relay box on the right fender; AM1/AM2 go on to the ignition switch, the fuses split the IG circuits. From 1994-08 the fusible link block is its own part; earlier trucks use an in-line link. Fuse ratings 7.5 · 10 · 15 · 20 · 30 A; the AM1/AM2 ratings are not in the EPC.',
    pn: v('eriyen bağlantı 90982-08202 (60 A sarı) · 90982-08203 (80 A siyah, 1994-08 –) · blok 82620-35020 (1994-08 –) · sigortalar 90982-09005/-09002/-09003/-09004/-07011', 'fusible link 90982-08202 (60 A yellow) · 90982-08203 (80 A black, 1994-08 –) · block 82620-35020 (1994-08 –) · fuses 90982-09005/-09002/-09003/-09004/-07011'),
  },
  'd:cowlHarness': {
    tr: 'Motor bölmesi ana tesisatı sigorta kutusundan torpido duvarının üst kenarı boyunca sola gider ve kabine bir lastik geçişten girer; motor tesisatı (müşirler, kızdırma, alternatör) buna bağlanır. Soldan direksiyonlu kamyonda geçiş sürücü tarafında, takviyenin solunda ve yakıt filtresinin sağındadır (fotoğraf doğrulaması yok; EPC geçiş parçasını adlandırmaz). Numaralar sağdan direksiyonlu LN106R içindir; LN106L (soldan direksiyon) numarası okunmadı.',
    en: 'The engine room main wire runs from the fuse box along the firewall\'s top edge to the left and enters the cab through a rubber grommet; the engine wire (senders, glow, alternator) plugs into it. On the LHD truck the pass-through is on the driver\'s side, left of the booster and right of the fuel filter (not confirmed by a photograph; the EPC does not name the grommet). The numbers are for the RHD LN106R; the LHD LN106L number was not read.',
    pn: v('82111-89171 (1988-08 – 1990-08) → 82111-35800 (1991-08 –), sağdan direksiyon · motor tesisatı 82121-89222 → 82121-35512', '82111-89171 (1988-08 – 1990-08) → 82111-35800 (1991-08 –), RHD · engine wire 82121-89222 → 82121-35512'),
  },
  'd:ipHarness': {
    tr: 'Bu nesilde ayrı bir gösterge paneli tesisatı yoktur: pano (cowl) tesisatı torpidonun arkasında bağlantı bloğundan gösterge soketlerine, kontak şalterine, kızdırma zamanlayıcısına, sinyal flaşörüne ve kolon anahtarlarına dağılır. Göstergenin iki soketi baskılı devre plakasının arkasına takılır. Aydınlatma reostalı sürümü ayrı numaradır.',
    en: 'There is no separate instrument panel wire on this generation: the cowl wire fans out behind the dash from the junction block to the meter connectors, the ignition switch, the glow timer, the turn flasher and the column switches. The meter\'s two connectors plug into the back of the printed circuit plate. The version with the illumination rheostat is its own number.',
    pn: v('pano tesisatı 82131-89691 / 82131-89693 (kaloriferli) → 82131-3G412 (1994-08 –) · aydınlatma kontrollü 82135-35050 · flaşör 81980-12070 → 81980-32010', 'cowl wire 82131-89691 / 82131-89693 (with heater) → 82131-3G412 (1994-08 –) · with illumination control 82135-35050 · flasher 81980-12070 → 81980-32010'),
  },
  'd:starterRelay': {
    tr: 'Marş rölesi ilk LN106\'dan beri vardır ve motor bölmesindeki röle bloğunda durur: kontak şalterinin ST ucundan gelen küçük akım bobini çeker, kontak akü beslemesini marşın 50 ucuna verir. Böylece şalterin kontakları mıknatıs şalterinin bobin akımını taşımaz. Debriyaj marş emniyet şalteri bu pazarda yoktur (EPC\'de satır yok).',
    en: 'A starter relay exists from the first LN106 and sits in the engine room relay block: the small current from the switch\'s ST terminal pulls its coil, its contact passes battery feed to the starter\'s terminal 50. The switch\'s contacts therefore never carry the magnet switch\'s coil current. There is no clutch start switch in this market (no EPC row).',
    pn: v('28300-54070 (1988-08 – 1991-08) → 28341-11040 (1992-08 – 1995-08) → 28300-54110 (1995-08 –) · tutucu 85959-35020 · röle bloğu 82660-35030, kapakları 82662-35390 / 82663-35010', '28300-54070 (1988-08 – 1991-08) → 28341-11040 (1992-08 – 1995-08) → 28300-54110 (1995-08 –) · holder 85959-35020 · relay block 82660-35030, covers 82662-35390 / 82663-35010'),
  },
  'd:stWire': {
    tr: 'Marş kumanda kablosu röleden motor arkasında artı akü kablosunun yanında aşağı iner ve mıknatıs şalterinin 50 ucuna (küçük yassı uç) takılır; 30 ucu ise akü artı kablosunun bağlandığı kalın saplamadır. MARŞ\'ta 50 ucundaki bobin pinyonu volana iter ve 30→C kontağını kapatır: 12 V 2.0 kW redüksiyonlu marş motoru krankı 200-250 d/dk ile çevirir. AKIŞ katmanı marş sırasında akü kablosunu (kalın) ve kumanda kablosunu (ince) sarıyla gösterir.',
    en: 'The starter control wire drops from the relay behind the engine beside the positive battery cable and plugs onto the magnet switch\'s terminal 50 (the small spade); terminal 30 is the thick stud the battery positive bolts to. In START the coil at 50 throws the pinion into the flywheel and closes the 30→C contact: the 12 V 2.0 kW gear-reduction starter turns the crank at 200-250 rpm. The FLOW overlay shows the battery cable (thick) and the control wire (thin) in yellow while cranking.',
    pn: v('marş motoru 28100-54070 → 28100-54180 (12 V 2.0 kW) · mıknatıs şalteri 28150-54070 → 28150-54110 · marş kablosu No.1 28139-54070 · akü artı kablosu 82122-89117 → 82122-35340', 'starter 28100-54070 → 28100-54180 (12 V 2.0 kW) · magnet switch 28150-54070 → 28150-54110 · starter lead No.1 28139-54070 · battery positive cable 82122-89117 → 82122-35340'),
  },
  'd:glowTimer': {
    tr: 'Kızdırma zamanlayıcısı pano arkasındaki röle grubunda (EPC "INSTRUMENT PANEL & COWL RELAY") durur. 3L\'de sistem sabit süreli ve dirençsizdir: kontak açılınca zamanlayıcı tek kızdırma rölesini çeker, 12 V dört adet 11 V\'luk hızlı ısınan bujiye baradan gider; göstergedeki kızdırma lambası yaklaşık 6 s yanar (3L tamir kitabı). Zamanlayıcı için ayrı su sıcaklığı sensörü ve ikinci röle yoktur (EPC: "bu araca uygulanmaz").',
    en: 'The preheating timer sits in the relay group behind the dash (EPC "INSTRUMENT PANEL & COWL RELAY"). On the 3L the system is fixed-delay and without a resistor: with the key on the timer pulls the single glow relay and 12 V goes along the bus bar to the four 11 V quick-heat plugs; the glow lamp in the meter stays lit about 6 s (3L repair manual). There is no separate coolant sensor for the timer and no second relay (EPC: "does not apply").',
    pn: v('zamanlayıcı 28521-54370 → 28521-54420 (1988-08 – 1990-09) / 28521-54450 → 28521-54560 (1991-08 –) · braket 28529-54170 → 28529-54380 · kızdırma rölesi 28610-54300 → 28610-64110 · buji 19850-54090 ×4 · bara 19871-54020', 'timer 28521-54370 → 28521-54420 (1988-08 – 1990-09) / 28521-54450 → 28521-54560 (1991-08 –) · bracket 28529-54170 → 28529-54380 · glow relay 28610-54300 → 28610-64110 · plug 19850-54090 ×4 · bus bar 19871-54020'),
  },
  'd:clusterCase': {
    tr: 'Bu kamyonun EPC\'sinde tek parça gösterge grubu (83800) yoktur: grup kasa, baskılı devre plakası, kilometre saati, iki alıcı gösterge, cam ve lensler olarak ayrı satılır. Kasa kolonun üstünde panodaki yuvasına vidalanır; arkasındaki esnek baskılı devre 21 ampul duyunu ve iki soketi birbirine bağlar. Takometreli donanımın kasası ve plakası ayrıdır.',
    en: 'This truck\'s EPC has no one-piece combination meter (83800): the cluster is sold as case, printed circuit plate, speedometer, two receiver gauges, glass and lenses. The case screws into its opening in the dash above the column; the flexible printed circuit on its back links the 21 bulb sockets and the two connectors. The tacho grade has its own case and plate.',
    pn: v('kasa 83132-89309 (standart) / 83132-89321 (1994-08 –) / 83132-89502 (takometreli) · devre plakası 83247-89327 / 83247-89353 / 83247-89524 (takometreli, sağdan direksiyon)', 'case 83132-89309 (std) / 83132-89321 (1994-08 –) / 83132-89502 (with tacho) · circuit plate 83247-89327 / 83247-89353 / 83247-89524 (with tacho, RHD)'),
  },
  'd:clusterLens': {
    tr: 'Göstergenin ön camı akriliktir ve EPC\'de "GLASS, SPEEDOMETER" adıyla geçer; arkasında ikaz lambalarının renkli lensleri (No.1-No.5) ve cam lastiği vardır. Simülasyonda cam saydam çizilir; listeden seçilebilir, sahnede tıklanmaz.',
    en: 'The meter\'s front glass is acrylic and the EPC calls it "GLASS, SPEEDOMETER"; behind it sit the coloured lenses of the warning lamps (No.1-No.5) and the glass grommet. Drawn translucent here; pick it from the list, it does not take a click in the scene.',
    pn: v('cam 83138-89305 / 83138-89301 (günlük sayaçlı) / 83138-89512 (takometreli) · lensler 83145-89546 · 83145-89560 · 83145-89530 · 83145-89524 · 83145-89564 · lastik 83145-89318', 'glass 83138-89305 / 83138-89301 (with trip) / 83138-89512 (with tacho) · lenses 83145-89546 · 83145-89560 · 83145-89530 · 83145-89524 · 83145-89564 · grommet 83145-89318'),
  },
  'd:speedo': {
    tr: 'Kilometre saati mekaniktir: transfer kutusundaki 19 dişli sürülen dişliden tel, göstergedeki mıknatısı döndürür; alüminyum çanağa indüklenen girdap akımı ibreyi yaya karşı hıza orantılı çeker. Aynı tel kilometre sayacını ve (seçenekli) günlük sayacı sürer. Kadran 0-160 km/sa çizildi; EPC ölçeği vermez (160/180 doğrulanmadı). İbre canlı sayfada aracın hızını okur.',
    en: 'The speedometer is mechanical: the cable from the 19-tooth driven gear in the transfer spins a magnet in the head; the eddy current it induces in an aluminium cup pulls the needle against a hairspring in proportion to speed. The same cable drives the odometer and the (optional) trip meter. The dial is drawn 0-160 km/h; the EPC gives no scale (160 or 180 unconfirmed). The needle reads the truck\'s speed on the live page.',
    pn: v('83110-89305 (km/sa) · 83110-89306 (günlük sayaçlı) · 83110-89321 (takometre ve günlük sayaçlı) · 1994-08 –: 83110-3D290 / 83110-3D370 · sürülen dişli 33482-39025 (N=19)', '83110-89305 (km/h) · 83110-89306 (with trip) · 83110-89321 (with tacho & trip) · 1994-08 –: 83110-3D290 / 83110-3D370 · driven gear 33482-39025 (N=19)'),
  },
  'd:tacho': {
    tr: 'Devir saati yalnız takometreli donanımda vardır (standart LN106 göstergesinde yok). Dizelde ateşleme sinyali olmadığından devir bir algılayıcıdan okunur (EPC notu "W(TACHO METER PICK UP)"; algılayıcının numarası okunmadı). Kadran 0-5 ×1000 d/dk çizildi, kızıl bölge 3L\'nin 4400 d/dk sınırından başlar; gerçek kadran ölçeği EPC\'de yoktur.',
    en: 'The tachometer comes only with the tacho grade (the standard LN106 meter has none). A diesel has no ignition pulse, so the engine speed is read from a pickup (EPC note "W(TACHO METER PICK UP)"; the pickup\'s number was not read). The dial is drawn 0-5 ×1,000 rpm with the red zone from the 3L\'s 4,400 rpm limit; the real dial scale is not in the EPC.',
    pn: v('83242-89514 (takometre, motor, 1988-08 – 1991-08)', '83242-89514 (engine tachometer, 1988-08 – 1991-08)'),
  },
  'd:fuelGauge': {
    tr: 'Yakıt göstergesi bimetal alıcıdır: depodaki şamandıranın direnci ısıtıcı telin akımını ayarlar, ısınan bimetal ibreyi büker. Bu yüzden ağır tepki verir ve kontak kapanınca E\'ye düşer; simülasyonda kontak açıkken sabit 5/8 gösterir. Depo sağdadır, kablosu şasi tesisatıyla gelir.',
    en: 'The fuel gauge is a bimetal receiver: the resistance of the float sender in the tank sets the current through a heater coil, and the warming bimetal bends the needle. Hence the slow response and the fall to E with the key off; the simulation holds it at 5/8 with the key on. The tank is on the right; its wire comes with the frame harness.',
    pn: v('83243-89311 (standart) / 83243-89313 (1991-08 –) / 83243-89502, 83243-34020 (takometreli) · şamandıra 83320-80119, contası 83361-20030', '83243-89311 (std) / 83243-89313 (1991-08 –) / 83243-89502, 83243-34020 (with tacho) · sender 83320-80119, gasket 83361-20030'),
  },
  'd:tempGauge': {
    tr: 'Hararet göstergesi de bimetal alıcıdır; su çıkışı yuvasındaki termistör müşirin direnci sıcaklıkla düşer, akım artar, ibre H\'ye yaklaşır. Simülasyonda motor çalışmaya başladıktan sonra ibre yavaşça yükselir (ısınma hızlandırılmıştır). Yağ basıncı için gösterge yoktur, yalnız lamba müşiri (EPC: yağ basıncı sender\'ı "uygulanmaz").',
    en: 'The water temperature gauge is a bimetal receiver too; the thermistor sender in the water outlet housing drops its resistance as the coolant warms, the current rises and the needle moves toward H. In the simulation the needle climbs slowly once the engine runs (warm-up sped up). There is no oil pressure gauge, only the lamp switch (EPC: the oil pressure sender "does not apply").',
    pn: v('83244-89317 (standart) / 83244-89403 (1991-08 –) / 83244-89504, 83244-34120 (takometreli) · su sıcaklığı müşiri 83420-20020 → 83420-16040 · yağ basıncı müşiri 83530-30060 → 83530-60030', '83244-89317 (std) / 83244-89403 (1991-08 –) / 83244-89504, 83244-34120 (with tacho) · water temperature sender 83420-20020 → 83420-16040 · oil pressure switch 83530-30060 → 83530-60030'),
  },
  'd:warnLamps': {
    tr: 'İki sütun ikaz lambası (sıra çıkarımdır, EPC lamba dizilişini vermez). Sol: YAĞ (basınç müşiri; kontak açık, motor dururken yanar), ŞARJ (alternatör L ucu; motor çalışınca söner), KIZDIRMA (zamanlayıcı; ~6 s), FREN (el freni müşiri ve vakum ikaz müşiri: motor dururken vakum yok, lamba yanar). Sağ: 4WD (transferdeki müşir, 4H/4L\'de yeşil), YAKITTA SU (filtre kabındaki seviye müşiri), SİNYAL, UZUN FAR. Lambalar kontak ve sürüş durumuyla yanar.',
    en: 'Two columns of warning lamps (the order is inferred; the EPC gives no lamp layout). Left: OIL (pressure switch; lit with the key on and the engine stopped), CHARGE (alternator L terminal; out once the engine runs), GLOW (timer; about 6 s), BRAKE (parking brake switch and the vacuum warning switch: no vacuum with the engine stopped, so the lamp is on). Right: 4WD (the switch on the transfer, green in 4H/4L), WATER IN FUEL (level switch in the filter bowl), TURN, HIGH BEAM. They light from the ignition and driving state.',
    pn: v('4WD müşiri 84222-35050 · vakum ikaz müşiri 83390-30020 → 83390-30100 · el freni müşiri 84550-35010 · su seviye müşiri 84461-35060 (contası 23344-64010) · yağ basıncı müşiri 83530-30060 → 83530-60030', '4WD switch 84222-35050 · vacuum warning switch 83390-30020 → 83390-30100 · parking brake switch 84550-35010 · water level switch 84461-35060 (gasket 23344-64010) · oil pressure switch 83530-30060 → 83530-60030'),
  },
  'd:bulbs': {
    tr: 'Gösterge arkasında 21 ampul duyu vardır: dört yeşil kapaklı 3.4 W aydınlatma ampulü kadranları yeşilimsi aydınlatır, on bir 1.2 W ikaz ampulü ve beş 3.4 W ampul. Duylar baskılı devreye çevrilerek takılır. Aydınlatma reostası (ayrı parça) kadran ışığını kısar.',
    en: 'Behind the meter sit 21 bulb sockets: four green-capped 3.4 W illumination bulbs light the dials greenish, eleven 1.2 W indicator bulbs and five 3.4 W bulbs. The sockets twist into the printed circuit. The illumination rheostat (its own part) dims the dial light.',
    pn: v('duylar 83101-14040 (A, 7) · 83101-14030 (B, 9) · 83101-20040 (C, 5) · ampuller 83109-24020 (12 V 3.4 W yeşil kapak, 4) · 90981-11018 (12 V 1.2 W, 11) · 99132-12034 (12 V 3.4 W, 5) · reosta 84119-20082', 'sockets 83101-14040 (A, 7) · 83101-14030 (B, 9) · 83101-20040 (C, 5) · bulbs 83109-24020 (12 V 3.4 W green cap, 4) · 90981-11018 (12 V 1.2 W, 11) · 99132-12034 (12 V 3.4 W, 5) · rheostat 84119-20082'),
  },
  'd:buzzer': {
    tr: 'Hız ikaz zili göstergenin arkasına cıvatalanır ve 100 km/sa üstünde çalar (sahibi: "100\'ün üstünde çınlıyor"); hız sinyalini kilometre teli hattındaki devir dedektörü verir. Bu pazarın kamyonlarına özgü bir Japon pazarı mirasıdır. Simülasyonda sürüş döngüsü 100 km/sa\'yı aşmaz.',
    en: 'The speed-warning buzzer bolts to the back of the meter and chimes above 100 km/h (owner: "dings over 100"); the speed signal comes from the revolution detector in the speedometer cable line. A Japanese-market inheritance on these trucks. The drive cycle here never passes 100 km/h.',
    pn: v('zil 83248-20010 (1988-08 – 1989-08) · 86650-89105 (takometreli, 1994-08 –) · devir dedektörü 83180-30011', 'buzzer 83248-20010 (1988-08 – 1989-08) · 86650-89105 (with tacho, 1994-08 –) · revolution detector 83180-30011'),
  },
  'd:fuelSenderWire': {
    tr: 'Şamandıra kablosu depo üstündeki şamandıra flanşından çıkar, sağ kuşağın iç yüzü boyunca öne gelir ve torpido duvarında motor bölmesi ana tesisatına katılır; oradan pano tesisatıyla yakıt göstergesine ulaşır. EPC\'de bu kablo şasi tesisatıdır (arka lambaları da besler); geri vites ikaz zilli sürümü ayrı numaradır.',
    en: 'The sender wire leaves the float flange on top of the tank, comes forward along the right rail\'s inner face and joins the engine room main wire at the firewall; from there the cowl wire carries it to the fuel gauge. In the EPC this is the frame wire (it also feeds the rear lamps); the version with the back-up buzzer is its own number.',
    pn: v('şasi tesisatı 82164-35300 · 82164-35360 (geri vites zilli) · şamandıra 83320-80119', 'frame wire 82164-35300 · 82164-35360 (with back buzzer) · sender 83320-80119'),
  },
  'd:backupWire': {
    tr: 'Geri vites lamba müşiri G52\'nin sol yanındadır (uzatma kutusunda, R vitesinin çatal miliyle kapanır); kablosu tünelin solundan torpido duvarına çıkar ve ana tesisata katılır. GAUGE 10 A sigortasından (IG1) gelen besleme müşirden geçip şasi tesisatıyla arka lambaların geri vites flamanlarına gider; ABD aracındaki geri vites rölesi LN106 listesinde yoktur. AKIŞ katmanı geri viteste bu kabloyu sarıyla gösterir.',
    en: "The back-up lamp switch is on the G52's left side (in the extension housing, closed by the reverse shift fork shaft); its wire climbs the left of the tunnel to the firewall and joins the main wire. The feed from the GAUGE 10 A fuse (IG1) passes the switch and goes by the frame wire to the rear lamps' back-up filaments; the US truck's back-up relay is not in the LN106 list. The FLOW layer shows this wire in yellow in reverse.",
    pn: v('geri vites müşiri 84210-12040 (LN10#, 88/09–) → 84210-52050 · kabloları motor tesisatı 82121 ve şasi tesisatı 82164 içinde', 'back-up switch 84210-12040 (LN10#, 88/09–) → 84210-52050 · its wires are in the engine harness 82121 and the frame wire 82164'),
  },
  'd:fwdWire': {
    tr: '4WD gösterge müşiri transferin arka kapağındadır: ön tahrik devreye girince (4H/4L) kapanır ve gösterge grubundaki 4WD lambasını toprağa bağlar. Kablosu tünel boyunca öne gelip geri vites kablosuyla aynı demette torpido duvarına çıkar. AKIŞ katmanı 4H/4L\'de bu kabloyu sarıyla gösterir.',
    en: "The 4WD indicator switch is on the transfer's rear cover: when the front drive engages (4H/4L) it closes and grounds the 4WD lamp in the meter. Its wire runs forward along the tunnel and climbs to the firewall in the same bundle as the back-up wire. The FLOW layer shows it in yellow in 4H/4L.",
    pn: v('4WD müşiri 84222-35050 · kablosu motor tesisatı 82121 içinde', '4WD switch 84222-35050 · its wire is in the engine harness 82121'),
  },
  'd:stopWire': {
    tr: 'Fren lambası müşiri pedal braketindedir; kablosu kabin içinde doğrudan bağlantı bloğuna gider: STOP 15 A sigortasından (sürekli) gelen G-R hat müşirin bir ucuna, öteki ucundan G-W hat şasi tesisatıyla arka lambaların stop flamanlarına. AKIŞ katmanı frende bu kabloyu sarıyla gösterir.',
    en: "The stop lamp switch is on the pedal bracket; its wire runs inside the cab straight to the junction block: the G-R line from the STOP 15 A fuse (always hot) to one terminal, the G-W line from the other by the frame wire to the rear lamps' stop filaments. The FLOW layer shows this wire in yellow under braking.",
    pn: v('fren lambası müşiri 84340-30030 (şasi -0039768\'e kadar) → 84340-32050 · kablosu pano tesisatı 82131 içinde', 'stop lamp switch 84340-30030 (to frame -0039768) → 84340-32050 · its wire is in the cowl wire 82131'),
  },
  'd:parkSwitch': {
    tr: 'El freni ikaz müşiri çekme kolunun kılavuz borusu braketindedir: kol çekilince pimi serbest kalır, devre kapanır ve göstergedeki FREN lambası yanar. Simülasyonda PARK katmanı açıkken lamba yanar ve kablo sarıyla izlenir.',
    en: 'The parking brake switch sits on the pull handle\'s guide tube bracket: with the handle out its plunger is released, the circuit closes and the BRAKE lamp in the meter lights. In the simulation the lamp lights with the PARK overlay on and the wire traces yellow.',
    pn: v('84550-35010', '84550-35010'),
  },
  'd:vacuumSwitch': {
    tr: 'Dizelde emme manifoldu vakumu olmadığından fren takviyesini alternatörün arkasındaki vakum pompası besler; vakum ikaz müşiri takviye hattında durur ve vakum düşükse (motor çalışmıyorken) FREN lambasını yakar. Böylece lamba hem el frenini hem vakum eksikliğini bildirir.',
    en: 'A diesel has no intake vacuum, so the vacuum pump on the back of the alternator feeds the brake booster; the vacuum warning switch sits in the booster line and lights the BRAKE lamp while vacuum is low (engine not running). The one lamp thus reports both the parking brake and a lack of vacuum.',
    pn: v('83390-30020 (1988-08 – 1991-08) → 83390-30100 (1991-08 –)', '83390-30020 (1988-08 – 1991-08) → 83390-30100 (1991-08 –)'),
  },
  'd:clusterHood': {
    tr: 'Gösterge kaplama paneli No.1 göstergenin üstünü ve yanlarını saran başlıktır; göstergeyi sökmek için sürücü tarafı üst panelleri ve kalorifer kumanda çerçevesi çıkarılır, sonra gösterge vidaları, soketler ve kilometre teli (önce duvardaki iki klips) ayrılır. Numara sağdan direksiyon içindir.',
    en: 'The instrument cluster finish panel No.1 is the hood over and beside the meter; to remove the meter the driver-side upper panels and the heater control bezel come off, then the meter screws, the connectors and the speedometer cable (its two firewall clips first). The number is the RHD one.',
    pn: v('55411-89114 (sağdan direksiyon)', '55411-89114 (RHD)'),
  },
  'd:dashPanel': {
    tr: 'Gösterge paneli (torpido) ve üstündeki emniyet pedi orta gri (TRIM 1#) renktedir; burada saydam bağlam olarak çizilir, tıklamayı geçirir. Panelde üç havalandırma ızgarası, saat, boş anahtar delik kapakları ve kalorifer kumandası vardır. Soldan direksiyonlu kabinde gösterge ve kolon solda, el freni çekme kolu kolonun sağında, pano alt kenarındadır.',
    en: 'The instrument panel and the safety pad on top are medium gray (TRIM 1#); drawn here as see-through context that lets clicks pass. The panel carries three registers (vents), the clock, blank switch-hole covers and the heater control. In the LHD cab the meter and column are on the left, the parking brake pull handle right of the column at the dash\'s lower edge.',
    pn: v('panel 55301-89123-B0 · ped 55401-89123-B0 · ızgaralar 55650-89113 / 55660-89108-B0 / 55670-89116 ×2 · saat 83910-89108 (sağdan direksiyon) · kör kapaklar 55539-89105 / 55539-89104', 'panel 55301-89123-B0 · pad 55401-89123-B0 · registers 55650-89113 / 55660-89108-B0 / 55670-89116 ×2 · clock 83910-89108 (RHD) · blank covers 55539-89105 / 55539-89104'),
  },
};
