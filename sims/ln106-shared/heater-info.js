// What every heater and ventilation part is for, Turkish first and English after, keyed i:<key> with the keys of
// heater.js HEATER_PARTS. Part numbers (pn) read in December 2026 from the Toyota EPC rows for LN106L-PRMRS (catalogue
// 671350 HILUX/4RUNNER 4WD, market GR: 3L, 5-speed, LHD, double cab, GEN; the Megazip mirror, groups 87-12, 87-15,
// 87-16, 84-01, 55-51 — one catalogue only, the others refused automated reading, so check against the VIN before
// ordering). "→" marks a superseded number. The layout comes from the 1993 Toyota Pickup FSM (AC-34…37, BE-6/7,
// BO-32…37: the same N100 cab, LHD), the 1989–95 4Runner FSM's description pages (AC-7…10) and the EPC figures; the
// blower's speeds, the resistor's ohms and the core's exact size are not published for the LN106 (an aftermarket core
// for the 1989–95 Pickup measures 219 × 143 × 32 mm), so the simulation's figures for these are marked.
const v = (tr, en) => ({tr, en});
export const HV_INFO = {
  'i:ctrlPanel': {
    tr: 'Kumanda, orta konsolda iki orta ızgaranın altında ve radyonun üstündedir (FSM BO-32: radyo sökülürken önce kumanda çıkar). Dört düğmeli (55905A ×4) tek bir plastik çerçeveye (55910) üç kaydırma kolu, döner fan şalteri ve kablo bağlantıları toplanmıştır; önündeki isim plakası (55519) bu araçta ısı ve mod yarıklarını solda, kısa hava giriş yarığını ortada, LO••HI fan kadranını ve sağda klima düğmesinin kör penceresini taşır (klima fabrika seçeneğiydi, bu araçta yok). Her kol bir teli çeker; teller fabrikada TAZE / BUĞU / SOĞUK / SOĞUK konumlarında ayarlanır (FSM AC-36). Kolu sürükle: panodaki kapaklar ve su vanası kıpırdar.',
    en: 'The control sits in the centre stack under the two centre registers and above the radio (FSM BO-32: the control comes out before the radio). One plastic frame (55910) with four knobs (55905A ×4) carries the three slide levers, the rotary fan switch and the cable anchors; its name plate (55519) on this truck has the temperature and mode slots on the left, the short air inlet slot in the middle, the LO••HI fan dial and, on the right, the blank window for the A/C switch (a factory option, not on this truck). Each lever pulls one cable; the cables are set at the factory at FRESH / DEF / COOL / COOL (FSM AC-36). Drag a lever: the doors in the dash and the water valve move.',
    pn: v('kumanda 55910-35090 (10/93–; -35100 ?) · düğmeler 55905-89115 ×4 · isim plakası 55519-35150 (02/93–) · tel geçişi 90480-13024 · vidalar 90167-50028 ×3', 'control 55910-35090 (10/93–; -35100 ?) · knobs 55905-89115 ×4 · name plate 55519-35150 (02/93–) · cable grommet 90480-13024 · screws 90167-50028 ×3'),
  },
  'i:fanSwitch': {
    tr: 'Döner şalter kumandanın arkasına vidalıdır; KAPALI, LO, M1, M2, HI konumları vardır (FSM AC-37 süreklilik tablosu: 1, 2, 5, 6, 8 uçları). Şalter motorun artı değil TOPRAK tarafındadır: akım röleden motora, motordan dirence, dirençten şalter üzerinden şaseye gider; LO–M2 direncin sarımlarından, HI doğrudan. Şalterin 3–4 uçları aydınlatma içindir (TAIL). Kadranı çevir: ŞEMA\'da fan basamağı ve 3B\'de motor çarkı izler.',
    en: 'The rotary switch screws to the back of the control; its positions are OFF, LO, M1, M2, HI (FSM AC-37 continuity table: terminals 1, 2, 5, 6, 8). The switch is on the motor\'s EARTH side, not its feed: the current runs relay → motor → resistor → switch → body; LO–M2 through the resistor\'s coils, HI direct. Terminals 3–4 are the illumination (TAIL). Turn the dial: the ŞEMA ladder and the 3D wheel follow.',
    pn: v('84732-89113 (LHD, –01/97) → 84732-35030', '84732-89113 (LHD, –01/97) → 84732-35030'),
  },
  'i:ctrlBulb': {
    tr: 'Kumandanın plakasını arkadan aydınlatan küçük ampul; park lambalarıyla birlikte TAIL sigortasından beslenir (FSM AC-37: şalterin 3–4 uçları), yeşil filtreli. Bu modelin EPC\'sinde ayrı listelenmez (kumanda takımının içinde sayılır): ?. Park ışığını yak (O): ampul yeşil yanar.',
    en: 'The small bulb lighting the control\'s plate from behind; fed from the TAIL fuse with the parking lamps (FSM AC-37: the switch\'s terminals 3–4), green-filtered. The EPC lists none separately for this model (counted inside the control assembly): ?. Switch the tail lamps on (O): the bulb lights green.',
    pn: v('ayrı numara yok (kumanda 55910-35090 içinde) ?', 'no separate number (inside control 55910-35090) ?'),
  },
  'i:inletCable': {
    tr: 'Bowden teli: kumandanın hava giriş kolundan pano desteğinin önü boyunca sağa, röle bloğu No.3\'ün solundan geçip fan üst gövdesindeki kapak koluna. TAZE konumunda ayarlanır (FSM AC-36). Kol TAZE\'de kapak iç hava ağzını, İÇ\'te duvardaki taze hava ağzını kapatır.',
    en: 'A Bowden cable: from the control\'s air inlet lever along the front of the dash brace to the right, past relay block No.3\'s left, to the door lever on the blower\'s upper case. Set at FRESH (FSM AC-36). At FRESH the flap shuts the recirc opening, at RECIRC the fresh opening in the wall.',
    pn: v('55908-35030 (10/93–; ← 55908-89106)', '55908-35030 (10/93–; ← 55908-89106)'),
  },
  'i:tempCable': {
    tr: 'Isı kolundan kalorifer ünitesinin ön yüzündeki hava karışım kapağı koluna giden tel; SOĞUK\'ta ayarlanır. Aynı kol ikinci bir teli de (su vanası) çeker; iki tel birlikte ısıyı belirler: SOĞUK\'ta hava radyatöre uğramaz ve vana kapalıdır, SICAK\'ta hava radyatörden geçer ve vana açıktır.',
    en: 'The cable from the temperature lever to the air-mix door lever on the heater unit\'s front face; set at COOL. The same lever pulls a second cable (the water valve); together they set the heat: at COLD the air skips the core and the valve is shut, at HOT the air crosses the core and the valve is open.',
    pn: v('55909-35030 (LHD, 08/91–; ← 55909-89111)', '55909-35030 (LHD, 08/91–; ← 55909-89111)'),
  },
  'i:valveCable': {
    tr: 'Isı kolundan çıkan ikinci tel: pano desteği boyunca sağa, birleştirme gövdesinin üstünden torpido duvarındaki lastik geçişe ve motor tarafındaki su vanasına (e: kalorifer hortumları kartı). Vana SOĞUK\'ta kapalı ayarlanır (FSM AC-36 / AC-51); motor bölmesinde teli duvar ortasındaki klips tutar (Haynes).',
    en: 'The second cable off the temperature lever: along the dash brace to the right, over the joining case to the grommet in the firewall and the water valve on the engine side (see e: heater hoses). The valve is set shut at COOL (FSM AC-36 / AC-51); a clip at the middle of the firewall holds the cable in the engine bay (Haynes).',
    pn: v('55907-35020 (LHD, 08/91–; ← 55907-89117) · vana 87240-89125', '55907-35020 (LHD, 08/91–; ← 55907-89117) · valve 87240-89125'),
  },
  'i:modeCable': {
    tr: 'Mod kolundan kalorifer ünitesinin sol yüzündeki kola giden tel (EPC adı "buğu kapağı teli"); BUĞU konumunda ayarlanır. Kol, çubuklarla üç mod kapağını birden çevirir: YÜZ, İKİ YÖN, AYAK, AYAK·BUĞU, BUĞU.',
    en: 'The cable from the mode lever to the lever on the heater unit\'s left face (the EPC calls it the "defroster damper cable"); set at DEF. The lever turns the three mode doors at once through its rods: FACE, BI-LEVEL, FOOT, FOOT·DEF, DEF.',
    pn: v('55906-35040 (10/93–; ← 55906-89111 → 55906-35010)', '55906-35040 (10/93–; ← 55906-89111 → 55906-35010)'),
  },
  'i:heaterLead': {
    tr: 'Devre (FSM AC-34, BE-7): IG1 → kalorifer rölesinin bobini; rölenin kontağı (AM1 üzerinden akü) → HEATER 30 A sigortası → fan motoru → direnç → fan şalteri → şase (IF, sağ diz paneli). Röle ve sigorta panonun sağ ucundaki röle bloğu No.3\'tedir (b: sigorta kutuları), motor hemen altında: besleme kısa iner; motorun toprak ucu dirence, direncin dört teli pano desteği boyunca orta konsoldaki şaltere, şalterin toprağı yine destek boyunca sağ diz panelinin cıvatasına gider. Kontak ON\'da sarı iz röleden motora kadar yanar, fan açıkken motordan şaseye kadar; HI\'da direnç atlanır.',
    en: 'The circuit (FSM AC-34, BE-7): IG1 → the heater relay\'s coil; the relay\'s contact (battery via AM1) → HEATER 30 A fuse → blower motor → resistor → blower switch → ground (IF, right kick panel). Relay and fuse sit in relay block No.3 at the dash\'s right end (b: fuse boxes), the motor right below it: the feed drops straight down; the motor\'s earth lead goes to the resistor, the resistor\'s four wires along the dash brace to the switch in the centre stack, the switch\'s ground back along the brace to the bolt on the right kick panel. With the key ON the yellow trace runs from the relay to the motor, with the fan on from the motor to ground; at HI the resistor is skipped.',
    pn: v('pano tesisatının parçası (ayrı numara yok) · röle 90987-02006 ? · sigorta HEATER 30 A', 'part of the instrument panel harness (no separate number) · relay 90987-02006 ? · fuse HEATER 30 A'),
  },
  'i:cowlPlenum': {
    tr: 'Ön camın dibindeki kaput arkası sacındaki ızgaradan giren taze hava, kaput arkası kutusunda (plenum) toplanır; kutu su ve yaprağı alta atar, hava torpido duvarının üst sağındaki dikdörtgen ağızdan fan üst gövdesine geçer. 1996 kalorifer donanımlı araçta ayrı bir giriş kanalı yoktur (EPC\'deki 55841 kanal seti yalnız kalorifersiz araçlar ve 08/91 öncesi içindir). Modelde kutu sağ uçta kısa bir sandık olarak çizildi; gerçekte kaputun arkası boyunca uzanır.',
    en: 'Fresh air entering through the grille in the cowl panel at the windshield\'s base collects in the cowl plenum; the box drops water and leaves to the ground, the air passes the rectangular opening in the firewall\'s upper right into the blower\'s upper case. The 1996 heater-equipped truck has no separate inlet duct (the EPC\'s 55841 duct set is for the no-heater trucks and before 08/91). The model draws the plenum as a short box at the right end; the real one runs the cowl\'s width.',
    pn: v('gövde sacının parçası (ayrı numara yok)', 'part of the body shell (no separate number)'),
  },
  'i:inletBox': {
    tr: 'Fan ünitesinin üst gövdesi salyangozun üstüne oturur ve hava giriş kutusunu oluşturur: arkadaki ağız köpük contayla duvardaki taze hava deliğine, öndeki ızgaralı ağız kabine (torpido gözünün arkasına) bakar; kapak ikisi arasında seçim yapar. Ünite torpido gözünün altındadır, direnç ve kapak koluna torpido gözü sökülerek ulaşılır (FSM AC-34, Haynes).',
    en: 'The blower\'s upper case sits on the scroll and forms the air inlet box: its rear opening seals with foam to the fresh air hole in the wall, its grilled front opening faces the cab (behind the glove box); the flap chooses between them. The unit sits under the glove box; the resistor and the door lever are reached with the glove box out (FSM AC-34, Haynes).',
    pn: v('üst gövde 87111-35020 (07/90–) · fan ünitesi komple 87130-35020 (08/91–; ← 87130-89115) · somun 90179-06069', 'upper case 87111-35020 (07/90–) · blower assembly 87130-35020 (08/91–; ← 87130-89115) · nut 90179-06069'),
  },
  'i:inletDoor': {
    tr: 'Üst gövdenin içinde, üstten menteşeli köpük yüzlü kapak: TAZE\'de öne yatıp iç hava ağzını, İÇ\'te arkaya yatıp duvardaki taze hava ağzını kapatır. Mili gövdenin sol yüzünden çıkar, kolunu hava giriş teli çeker. Buğulanmada TAZE, dış koku ve tozda İÇ seçilir; uzun süre İÇ cam buğusunu artırır.',
    en: 'The foam-faced flap inside the upper case, hinged at the top: at FRESH it leans forward over the recirc opening, at RECIRC back over the fresh opening in the wall. Its shaft comes out of the case\'s left face; the air inlet cable pulls its lever. FRESH clears fogging, RECIRC keeps out outside smell and dust; long RECIRC fogs the glass.',
    pn: v('üst gövdenin parçası (87111-35020) · kol kelepçesi 87126-12050', 'part of the upper case (87111-35020) · lever clamp 87126-12050'),
  },
  'i:blowerCase': {
    tr: 'Salyangoz gövde: alt gövde (motorun oturduğu tabla ve çıkış ağzı) ile üst gövdenin alt yarısı, flanşta vidalarla birleşir. Çark havayı üstten alır, teğetsel ağız sola, birleştirme gövdesine verir. Gövde panonun sağ ucundaki braketine iki kulakla asılıdır. Soldan direksiyonlu araçta fan sağda, yolcu tarafındadır.',
    en: 'The scroll case: the lower case (the motor\'s seat and the outlet mouth) and the lower half of the upper case, screwed together at the flange. The wheel takes air from above, the tangential mouth sends it left into the joining case. Two ears hang the case on the dash\'s right end bracket. On the LHD truck the blower is on the right, the passenger side.',
    pn: v('alt gövde 87111-35120 (08/91–; ← 87111-35030) · vidalar 90119-06446 ×2', 'lower case 87111-35120 (08/91–; ← 87111-35030) · screws 90119-06446 ×2'),
  },
  'i:blowerWheel': {
    tr: 'Sirocco çarkı: çok sayıda öne eğik kısa kanat, plastik, motor miline somunla geçer. Düşük basınçta çok hava verir, sessizdir. Hızları Toyota yayımlamaz; benzetimde LO 1000, M1 1600, M2 2300, HI 3000 d/dk (dönemin dört kademeli Toyota fanlarının tipik değerleri). Çark 08/89\'dan sonra motorla birlikte satılır.',
    en: 'The sirocco wheel: many short forward-curved blades, plastic, nutted on the motor shaft. Lots of air at low pressure, quiet. Toyota publishes no speeds; the simulation spins it at LO 1000, M1 1600, M2 2300, HI 3000 rpm (typical of the era\'s four-step Toyota blowers). After 08/89 the wheel comes with the motor.',
    pn: v('87105-32020 (–08/89), sonra motorla (87103-17020)', '87105-32020 (–08/89), then with the motor (87103-17020)'),
  },
  'i:blowerMotor': {
    tr: 'Fırçalı DC motor, mili yukarı, gövdesi salyangozun altından sarkar; üç vidayla alt gövdeye bağlıdır (Haynes: sökmek için diz paneli de alınabilir). Soğutma hortumu salyangozdan aldığı havayı motorun içinden geçirir. İki uçlu soketi: besleme röleden, toprak dirence. FSM yalnız 12 V\'ta "düzgün dönüş" kontrolü ister; akım ve güç yayımlanmamıştır.',
    en: 'A brushed DC motor, shaft up, its can hanging below the scroll; three screws hold it to the lower case (Haynes: the kick panel may have to come out). The cooling tube passes scroll air through the can. Its two-pin connector: feed from the relay, earth to the resistor. The FSM only checks "smooth running" at 12 V; current and power are not published.',
    pn: v('87103-17020 (12/90–01/97; ← 87103-89101, → 87103-42020) · tutucu 87124-10010', '87103-17020 (12/90–01/97; ← 87103-89101, → 87103-42020) · fastener 87124-10010'),
  },
  'i:resistor': {
    tr: 'Seramik tabanlı tel sarımlı direnç, alt gövdenin yan deliğine iki vidayla oturur; sarımları hava akımının içindedir ki ısısını fan soğutsun (fan dönmeden LO\'da kalsa yanar). Dört uçludur: motorun toprak ucu girer, üç seri sarımın arasından LO, M1, M2 uçları şaltere çıkar; HI motoru doğrudan şaltere bağlar (FSM AC-37). Ohm değerleri yayımlanmamıştır.',
    en: 'A wire-wound resistor on a ceramic base, two screws into the lower case\'s side hole; its coils sit in the air stream so the fan cools them (it burns if left at LO with the wheel stalled). Four terminals: the motor\'s earth lead in, LO, M1, M2 taps between the three series coils out to the switch; HI ties the motor straight to the switch (FSM AC-37). The ohm values are not published.',
    pn: v('87138-35030 (08/91–; ← 87138-89105)', '87138-35030 (08/91–; ← 87138-89105)'),
  },
  'i:linkDuct': {
    tr: 'Klimasız araçta fan ünitesiyle kalorifer ünitesi arasındaki boşluğu dolduran birleştirme gövdesi; iki ucu köpük contalı. Soldan ve sağdan direksiyonlu araçlar için ayrı parça numarası vardır (EPC NE1066F ※1 RHD / ※2 LHD): fan hangi yandaysa kutu o yana döner. Klimalı araçta aynı yere soğutucu ünite (evaporatör) girer.',
    en: 'On the no-A/C truck the joining case fills the gap between blower and heater unit; foam seals at both ends. LHD and RHD have different part numbers (EPC NE1066F ※1 RHD / ※2 LHD): the case turns toward whichever side the blower is on. With A/C the cooling unit (evaporator) takes this place.',
    pn: v('87211-89116 (LHD)', '87211-89116 (LHD)'),
  },
  'i:heaterCase': {
    tr: 'Kalorifer ünitesi panonun ortasında, orta konsolun arkasında torpido duvarına üç cıvatayla asılıdır (Haynes §11). Alt ve üst gövde yarımları flanşta klipslenir; radyatör alt gövdedeki yuvasına üstten iner. Giriş sağ yüzde (birleştirme gövdesinden), yüz ve buğu çıkışları üstte, alt kanala geçiş altta. Klimalı araçta tahliye hortumu da olur, kaloriferde yoktur.',
    en: 'The heater unit hangs at the dash\'s centre behind the centre stack on three bolts to the firewall (Haynes §11). The lower and upper case halves clip at the flange; the core drops into its slot in the lower case from above. The inlet is on the right face (from the joining case), the face and defroster outlets on top, the passage to the lower duct below. An A/C unit has a drain hose too, the heater none.',
    pn: v('ünite komple 87150-89114 (08/88–06/01) · üst gövde 87111-35020 · alt gövde 87111-35120 · cıvatalar 90119-06446', 'unit assembly 87150-89114 (08/88–06/01) · upper case 87111-35020 · lower case 87111-35120 · bolts 90119-06446'),
  },
  'i:heaterCore': {
    tr: 'Bakır-pirinç petek: iki depo arasında düz borular ve ince kanatlar; soğutma suyu borulardan geçer, hava kanatlar arasından. Motor suyu 86–90 °C termostatla dolaşır; kalorifer devresi ≈0,9 L alır (3L: 8,1 L kalorifersiz, 9,0 L kaloriferli, CO-5). Petek dik durur, boruları duvara bakan depodan çıkar. OEM ölçüsü yayımlanmaz; 1989–95 Pickup için yan sanayi petek 219 × 143 × 32 mm. Yıllarca akmazsa da sızdırmaya başlayınca halı ıslanır ve cam yağlı buğulanır.',
    en: 'A copper-brass core: straight tubes and thin fins between two tanks; the coolant runs in the tubes, the air between the fins. The engine\'s water circulates behind an 86–90 °C thermostat; the heater circuit holds ≈0.9 L (3L: 8.1 L without, 9.0 L with the heater, CO-5). The core stands vertically, its pipes off the tank facing the wall. No OEM size is published; an aftermarket core for the 1989–95 Pickup is 219 × 143 × 32 mm. When one finally leaks the carpet gets wet and the glass fogs greasy.',
    pn: v('87107-89116 (LHD, 08/88–06/01) · tutma yayı 87116-89101 (–12/90) · O-ring 96761-19016', '87107-89116 (LHD, 08/88–06/01) · retaining spring 87116-89101 (–12/90) · O-ring 96761-19016'),
  },
  'i:corePipes': {
    tr: 'Petekten duvara iki şekilli boru: üstteki giriş (su vanasından gelen hortum), alttaki çıkış (dönüş hortumu). Boruları birbirine kelepçeler tutar; duvardaki iki lastik geçişten motor tarafına geçip 16 mm iç çaplı hortumlara bağlanırlar (e: kalorifer hortumları). Peteğin geçmesi için hortumlar motor tarafında sökülür.',
    en: 'Two formed pipes from the core to the wall: the upper inlet (the hose from the water valve), the lower outlet (the return hose). Clamps hold the pipes together; they pass the two rubber grommets in the wall to the engine side and take the 16 mm ID hoses (e: heater hoses). The hoses come off on the engine side to change the core.',
    pn: v('bağlantı 87156-34010 · kelepçe 87398-35010 · bant 87398-89104 · kelepçe 87398-89105 · lastik geçişler 90480-36005 ×2', 'connector 87156-34010 · clamp 87398-35010 · band 87398-89104 · clamp 87398-89105 · grommets 90480-36005 ×2'),
  },
  'i:mixDoor': {
    tr: 'Hava karışım kapağı peteğin önündedir (4Runner FSM AC-9 kapak şeması): SOĞUK\'ta peteğin yüzüne yatıp hava yı üstteki baypastan geçirir, SICAK\'ta kalkıp baypası kapatır ve tüm hava petekten geçer; aralarda karışım. Su vanası aynı kolla kapandığından SOĞUK\'ta petek zaten soğuktur. Fabrika ayarı SOĞUK\'tadır (teli gergin). Kapağın mili ön yüzden çıkar, kolunu ısı teli çeker.',
    en: 'The air-mix door sits ahead of the core (4Runner FSM AC-9 damper diagram): at COLD it lies over the core\'s face and sends the air through the by-pass above, at HOT it rises to shut the by-pass and all the air crosses the core; in between it mixes. Since the water valve shuts on the same lever the core is cold anyway at COLD. Factory setting at COOL (cable taut). Its shaft comes out of the front face; the temperature cable pulls the lever.',
    pn: v('üst gövdenin parçası (87111-35020) · kol kelepçesi 87126-89101', 'part of the upper case (87111-35020) · lever clamp 87126-89101'),
  },
  'i:modeDoors': {
    tr: 'Üç kapak çıkışları paylaştırır (FSM AC-35 tablosu): YÜZ orta + yan ızgaralar; İKİ YÖN orta + yan + ayak; AYAK yan + ayak (+ azıcık buğu); AYAK·BUĞU yan + ayak + buğu; BUĞU yan + buğu. Yan ızgaralar her modda açıktır (kendi kapağı yoktur). Sol yüzdeki kol çubuklarla üç mili birden çevirir; fabrika ayarı BUĞU\'da. Tuşlarla modu değiştir: kapaklar dönerken hava izleri yön değiştirir.',
    en: 'Three doors share the outlets out (FSM AC-35 table): FACE centre + side registers; BI-LEVEL centre + side + foot; FOOT side + foot (+ a little defroster); FOOT·DEF side + foot + def; DEF side + def. The side registers are open in every mode (no door of their own). The lever on the left face turns all three shafts through its rods; factory setting at DEF. Change the mode with the keys: the air traces switch outlets as the doors swing.',
    pn: v('üst ve alt gövdenin parçası (87111-35020 / -35120)', 'part of the upper & lower cases (87111-35020 / -35120)'),
  },
  'i:defDuct': {
    tr: 'Buğu çözücü ağzı: ünitenin arka üst çıkışına oturan geniş plastik kanal, ön cam dibindeki iki uzun yarıktan havayı cama üfler. Isıtılmış kuru hava camın iç yüzündeki buğuyu alır; dışarıdaki buzu ancak motor ısındıktan sonra çözer. Bu pazarın aracında yan (kapı camı) buğu ağızları yoktur: EPC 55842 yalnız Avustralya içindir.',
    en: 'The defroster nozzle: a wide plastic duct seated on the unit\'s rear top outlet, blowing through the two long slots at the windshield\'s base onto the glass. Heated dry air clears the fog inside; it only melts ice outside once the engine is warm. This market\'s truck has no side (door glass) demister outlets: EPC 55842 is for Australia only.',
    pn: v('55950-89108 (LHD, 08/88–09/99)', '55950-89108 (LHD, 08/88–09/99)'),
  },
  'i:centerDuct': {
    tr: 'Ünitenin ön üst (yüz) çıkışından panonun üst kenarının arkasındaki dağıtıcıya giden kanal; dağıtıcı iki orta ızgarayı ve iki uçtaki yan kanalları besler. Kanalın gidişi modelin.',
    en: 'The duct from the unit\'s front top (face) outlet to the manifold behind the dash\'s top edge; the manifold feeds the two centre registers and the side ducts at its ends. The duct\'s run is the model\'s.',
    pn: v('55835-89109 (LHD)', '55835-89109 (LHD)'),
  },
  'i:centerRegisters': {
    tr: 'Gösterge kaplama panelindeki iki orta ızgara (EPC: "register No.3" ×2): yatay kanatlar yukarı-aşağı, düğmeli dikey kanat sağa-sola yönlendirir; kapatılabilir. YÜZ ve İKİ YÖN modlarında hava alır.',
    en: 'The two centre registers in the cluster finish panel (EPC: "register No.3" ×2): horizontal fins aim up and down, the knobbed vertical vane left and right; they can be shut. They get air in FACE and BI-LEVEL.',
    pn: v('55670-89115 ×2 (kaloriferli; ← 55670-89117)', '55670-89115 ×2 (with heater; ← 55670-89117)'),
  },
  'i:sideDucts': {
    tr: 'Beş parça kanal panonun altından iki uca uzanır (EPC 873896A): No.1 dağıtıcıdan çıkış, No.2 uzun çapraz kanal, No.3 sağ (yolcu) uç kanalı ve ızgara boynu; No.5 sol (sürücü) uç kanalı ve No.4 ızgara çerçevesi. Modelde sol kanal göstergenin, sağ kanal röle bloğu No.3\'ün önünden geçirildi; gerçek gidişleri okunmadı. Yan ızgaralar her modda hava alır.',
    en: 'Five duct pieces run under the dash to the two ends (EPC 873896A): No.1 off the manifold, No.2 the long cross duct, No.3 the right (passenger) end duct and register neck; No.5 the left (driver) end duct with the No.4 register frame. The model routes the left duct behind the cluster and the right ahead of relay block No.3; the real runs were not read. The side registers get air in every mode.',
    pn: v('55843-89115 (No.1) · 55844-89112 (No.2) · 55845-89107 (No.3) · 55846-89108 (No.4) · 55847-89114 (No.5)', '55843-89115 (No.1) · 55844-89112 (No.2) · 55845-89107 (No.3) · 55846-89108 (No.4) · 55847-89114 (No.5)'),
  },
  'i:sideRegisters': {
    tr: 'Pano uçlarındaki iki yan ızgara: No.1 sürücü ucunda, No.2 (döşeme rengine göre numaralı) yolcu ucunda. Kapı camlarına ve yüze üfler; her modda açık olduğundan buğu modunda kapı camlarını da bunlar tutar.',
    en: 'The two side registers at the dash ends: No.1 at the driver\'s end, No.2 (numbered by trim colour) at the passenger\'s. They blow at the door glass and the face; open in every mode, they keep the door glass clear in DEF too.',
    pn: v('No.1 55650-89112 (LHD) · No.2 55660-89107-B0 (orta gri döşeme, 09/91–)', 'No.1 55650-89112 (LHD) · No.2 55660-89107-B0 (medium gray trim, 09/91–)'),
  },
  'i:footDucts': {
    tr: 'Ünitenin altına vidalanan alt kanal (EPC "hava kanalı No.1") havayı iki yana, tünelin iki yanındaki ayak boşluklarına verir: solda sürücünün, sağda fan motorunun önünden inip yolcunun ayaklarına. Isıtılmış hava aşağıdan verilir ki kabin dipten ısınsın (AYAK, AYAK·BUĞU, İKİ YÖN).',
    en: 'The lower duct screwed under the unit (EPC "air duct No.1") sends the air to both sides, into the footwells beside the tunnel: left to the driver\'s feet, right past the blower motor down to the passenger\'s. Heated air is fed low so the cab warms from the floor (FOOT, FOOT·DEF, BI-LEVEL).',
    pn: v('87211-89113 · vidalar 90159-60213 ×4', '87211-89113 · screws 90159-60213 ×4'),
  },
  'i:dashRight': {
    tr: 'Bağlam: panonun sağ yarısı ve kaplama yüzeyi, torpido gözü kapağının çizgisi (fan ünitesi altındadır), orta konsoldaki radyo yuvası (kumandanın altında) ve kabin boyunca uzanan pano destek borusu (teller ve tesisat önüne klipslenir). Saydam çizildi ki arkasındaki üniteler görünsün.',
    en: 'Context: the dash\'s right half and its deck, the outline of the glove box lid (the blower is under it), the radio opening in the centre stack (under the control) and the dash brace tube across the cab (the cables and harness clip to its front). Drawn see-through so the units behind show.',
    pn: v('pano 55301 grubu · torpido gözü 55550 · destek 55330 (numaralar okunmadı)', 'dash group 55301 · glove box 55550 · brace 55330 (numbers not read)'),
  },
};
