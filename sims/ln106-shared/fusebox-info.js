// What every fuse, link, relay and socket of the blocks is for, Turkish first and English after, keyed b:<key> with
// the keys of fusebox.js FUSEBOX_PARTS. Read in December 2026: the 1993 Toyota Pickup repair manual's BE-6 (the three
// blocks' faces, slot by slot) and BE-7 (what feeds each fuse: GEN · AM1 · AM2 · MAIN and the ignition switch), the
// 1995 4Runner electrical wiring diagram pp.19–22 (the blocks' places and faces, the same N100 cab), the US 1989–95
// owner's-manual fuse drawings, the export diesel EWD pages photographed on ih8mud (GLOW 80 A · ALT 80 A · AM1 40 A ·
// AM2 30 A · IGN 7.5 A · ENGINE 15 A for the LN ex-Europe), the Toyota Japan EPC rows for LN10# and the 1995 LN106 LHD
// engine-bay photograph (Brazil). The diesel LN106's own lid legends were NOT found: slot order, names and ratings are
// the 1993 Pickup's (USA petrol) and every diesel difference is marked "?". "model" marks a place the simulation chose.
const v = (tr, en) => ({tr, en});
export const FB_INFO = {
  // ------------------------------------------------------------ relay block No.2
  'b:rbLid': {
    tr: 'Röle bloğu No.2\'nin kapağı: üstünde sigorta şeması basılı, iki tırnakla bloğa oturur. Sigortaya bakmak için kapak kaldırılır; SİGORTA görünümü bunu kendiliğinden yapar. Dizel LN106 kapağının yazısı bulunamadı; ABD benzinli (1989–95) kapağında 1 CHARGE · 2 EFI · 3 HAZ-HORN · 4 DOME · 5 HEAD RH · 6 HEAD LH · 7 HEAD HI RH · 8 HEAD HI LH · 9 GEN 80 A · 10 AM1 40 A / AM2 30 A yazar; dizelde EFI yerine GLOW 80 A eriyen bağlantısı beklenir (ihracat EWD).',
    en: 'Relay block No.2\'s lid: the fuse chart is printed on it, two tabs hold it on the block. Lift it to read the fuses; the FUSES view does this by itself. The diesel LN106 lid\'s legend was not found; the US petrol (1989–95) lid reads 1 CHARGE · 2 EFI · 3 HAZ-HORN · 4 DOME · 5 HEAD RH · 6 HEAD LH · 7 HEAD HI RH · 8 HEAD HI LH · 9 GEN 80 A · 10 AM1 40 A / AM2 30 A; the diesel should carry a GLOW 80 A link in place of EFI (export EWD).',
    pn: v('kapak 82662-35390 ? (LN106R EPC, röle bloğu 82660-35030 ile) · uyarı plakası 82683-89104', 'cover 82662-35390 ? (LN106R EPC, with relay block 82660-35030) · caution plate 82683-89104'),
  },
  'b:rbLinkGen': {
    tr: 'GEN (ALT) 80 A H tipi eriyen bağlantı, yuva 9: alternatörün B ucundan gelen şarj akımı ve akü beslemesi buradan geçer; BE-7\'ye göre kalorifer rölesini, kuyruk rölesinin 2 ucunu, STOP ve REAR ANTI LOCK sigortalarını ve AM1 bağlantısını besler. Yandığında alternatör şarj etmez, park/kuyruk ve fren lambaları söner. Dizel ihracat EWD\'si onu "ALT 80 A" yazar.',
    en: 'GEN (ALT) 80 A H-type fusible link, slot 9: the alternator\'s B-terminal charging current and the battery feed pass here; per BE-7 it feeds the heater relay, the tail relay\'s pin 2, the STOP and REAR ANTI LOCK fuses and the AM1 link. Blown, the alternator does not charge and the tail and stop lamps go out. The export diesel EWD labels it "ALT 80 A".',
    pn: v('80 A 90982-08203 / -08253 (EPC Japonya 82210C, dizel)', '80 A 90982-08203 / -08253 (Japan EPC 82210C, diesel)'),
  },
  'b:rbLinkAm1': {
    tr: 'AM1 H tipi eriyen bağlantı, yuva 11: GEN bağlantısından kontak şalterinin AM1 ucuna gider; şalter ACC\'de onu RADIO ve CIG\'e, ON/START\'ta IG1 hattına (GAUGE · WIPER · TURN · ENGINE) verir. 1993 Pickup 40 A (elektrikli camlı 60 A); dizel LN106 için ihracat EWD 40 A yazar, EPC 60 A bağlantı da listeler ("?").',
    en: 'AM1 H-type fusible link, slot 11: from the GEN link to the ignition switch\'s AM1; at ACC the switch passes it to RADIO and CIG, at ON/START to the IG1 line (GAUGE · WIPER · TURN · ENGINE). 1993 Pickup 40 A (60 A with power windows); the export EWD gives 40 A for the diesel LN106, the EPC also lists a 60 A link ("?").',
    pn: v('60 A 90982-08202 (EPC, dizel) · 40 A numarası okunmadı', '60 A 90982-08202 (EPC, diesel) · 40 A number not read'),
  },
  'b:rbLinkAm2': {
    tr: 'AM2 30 A H tipi eriyen bağlantı, yuva 12: MAIN hattından kontak şalterinin AM2 ucuna gider; şalter ON/START\'ta onu IG2 hattına (IGN 7.5 A) ve ST\'ye verir, marş rölesinin bobini de buradan beslenir. İhracat dizel EWD: AM2 30 A.',
    en: 'AM2 30 A H-type fusible link, slot 12: from the MAIN line to the ignition switch\'s AM2; at ON/START the switch passes it to the IG2 line (IGN 7.5 A) and to ST, which feeds the starter relay\'s coil. Export diesel EWD: AM2 30 A.',
    pn: v('30 A 90982-08188 (EPC Japonya 82210C)', '30 A 90982-08188 (Japan EPC 82210C)'),
  },
  'b:fuseCharge': {
    tr: 'CHARGE 7.5 A, yuva 1, sürekli gerilimli (MAIN): şarj ikaz lambası devresini ve regülatörün IG/L hattını besler. Yandığında şarj lambası yanmaz ve harici regülatörlü alternatör uyarılmayabilir — şarj yok.',
    en: 'CHARGE 7.5 A, slot 1, always hot (MAIN): feeds the charge warning lamp circuit and the regulator\'s IG/L line. Blown, the charge lamp stays dark and an externally regulated alternator may not be excited — no charge.',
    pn: v('7.5 A kahverengi 90982-09005', '7.5 A brown 90982-09005'),
  },
  'b:fuseEcd': {
    tr: 'Yuva 2: benzinlide MFI (EFI) 15 A; dizel LN106 için yalnız bir toplayıcı tablo "ECD 15 A" yazar — yakıt ısıtıcısı / yakıt kesme devresi olabilir, Toyota belgesi bulunamadı ("?"). Mavi 15 A sigorta çizildi.',
    en: 'Slot 2: MFI (EFI) 15 A on petrol trucks; for the diesel LN106 only an aggregator table says "ECD 15 A" — perhaps the fuel heater / fuel cut circuit, no Toyota document found ("?"). Drawn as a blue 15 A fuse.',
    pn: v('15 A mavi 90982-09003', '15 A blue 90982-09003'),
  },
  'b:fuseHazHorn': {
    tr: 'HAZ-HORN 15 A, yuva 3, sürekli gerilimli (MAIN; BE-7): dörtlü flaşör şalterinin 8 ucunu ve L-W kabloyla EB1 soketinin 6 ucundan korna rölesinin 2 ucunu besler. Bu yüzden dörtlü ve korna kontak kapalıyken de çalışır. Yandığında dörtlü ve korna susar, sinyal (TURN sigortası) çalışır.',
    en: 'HAZ-HORN 15 A, slot 3, always hot (MAIN; BE-7): feeds the hazard switch\'s pin 8 and, by the L-W wire through connector EB1 pin 6, the horn relay\'s pin 2. So hazard and horn work with the key off. Blown, hazard and horn die while the turn signal (TURN fuse) still works.',
    pn: v('15 A mavi 90982-09003', '15 A blue 90982-09003'),
  },
  'b:fuseDome': {
    tr: 'DOME 15 A, yuva 4, sürekli gerilimli (MAIN): tavan lambası, saat, anahtar ikaz zili ve kapı şalterleri. Kontak kapalıyken akü boşalmasının ilk şüphelisi bu devredir.',
    en: 'DOME 15 A, slot 4, always hot (MAIN): dome lamp, clock, key reminder buzzer and door switches. The first suspect when the battery drains with the key off.',
    pn: v('15 A mavi 90982-09003', '15 A blue 90982-09003'),
  },
  'b:fuseHeadR': {
    tr: 'HEAD RH 10 A, yuva 5: far kontrol rölesinin 4 ucundan (R-G) sağ farın ortak ucuna. Yalnız röle çekiliyken (FAR ya da SELEKTÖR) gerilimlidir; sarı nokta bunu gösterir. Her far kendi sigortasındadır, biri yansa diğeri yanar.',
    en: 'HEAD RH 10 A, slot 5: from the headlight relay\'s pin 4 (R-G) to the right headlamp\'s common pin. Live only with the relay pulled in (HEAD or FLASH); the yellow dot shows it. Each headlamp has its own fuse, so one blown leaves the other lit.',
    pn: v('10 A kırmızı 90982-09002', '10 A red 90982-09002'),
  },
  'b:fuseHeadL': {
    tr: 'HEAD LH 10 A, yuva 6: far kontrol rölesinin 4 ucundan sol farın ortak ucuna; kısa/uzun seçimi toprak tarafında dimmerde yapılır, sigorta ikisine de ortaktır.',
    en: 'HEAD LH 10 A, slot 6: from the headlight relay\'s pin 4 to the left headlamp\'s common pin; low/high is chosen on the ground side at the dimmer, the fuse is common to both.',
    pn: v('10 A kırmızı 90982-09002', '10 A red 90982-09002'),
  },
  'b:rbSlot78': {
    tr: 'Yuvalar 7 ve 8 boş: Kanada gündüz farlı araçlarda HEAD HI RH / HEAD HI LH 10 A burada durur (dimmer röleli devre). ABD ve ihracat araçta uzun far aynı HEAD sigortalarından geçer.',
    en: 'Slots 7 and 8 empty: Canadian daytime-running-light trucks carry HEAD HI RH / HEAD HI LH 10 A here (the dimmer-relay circuit). US and export trucks run high beam through the same HEAD fuses.',
    pn: v('—', '—'),
  },
  'b:rbSlot10': {
    tr: 'Yuva 10 boş; 1993 Pickup BE-6\'da da boştur. Dizel LN106\'da GLOW 80 A eriyen bağlantısı burada olabilir (ihracat EWD bir GLOW bağlantısı sayar, yerini vermez) — "?".',
    en: 'Slot 10 empty; empty on the 1993 Pickup\'s BE-6 too. On the diesel LN106 the GLOW 80 A fusible link may sit here (the export EWD counts a GLOW link without placing it) — "?".',
    pn: v('GLOW 80 A olasılığı: 90982-08203 / -08253', 'possible GLOW 80 A: 90982-08203 / -08253'),
  },
  'b:rbRelayA': {
    tr: 'A yuvası boş: kısa/uzun (dimmer) rölesi yalnız Kanada araçlarında takılıdır (BE-6 "Headlight Dimmer Relay (Canada)"). ABD ve LN10# EPC listesinde yoktur; farların kısa/uzun seçimi dimmer şalteriyle toprak tarafında yapılır.',
    en: 'Socket A empty: the dimmer relay is fitted only on Canadian trucks (BE-6 "Headlight Dimmer Relay (Canada)"). Absent on the US truck and in the LN10# EPC list; low/high is switched on the ground side by the dimmer switch.',
    pn: v('—', '—'),
  },
  'b:headRelay': {
    tr: '4 uçlu far kontrol rölesi, röle bloğu No.2 B yuvası (FSM BE-6; EWD "R/B No.2 engine compartment right"). 1—2 bobin, 3—4 kontak: MAIN eriyen bağlantısı (R-L) 3\'e ve bobinin 2\'sine gelir; 4 (R-G) HEAD LH ve HEAD RH sigortalarına çıkar; bobinin 1 ucu (R-W) far anahtarının B-4\'üne ve dimmerin B-12\'sine gider, FAR ve SELEKTÖR\'de topraklanır. ABD/genel araçta kısa/uzun rölesi YOKTUR; LN10# EPC listesinde de yalnız bu röle geçer.',
    en: 'A 4-pin headlight control relay in relay block No.2 socket B (FSM BE-6; EWD "R/B No.2 engine compartment right"). 1—2 coil, 3—4 contact: the MAIN fusible link (R-L) comes to 3 and to coil pin 2; 4 (R-G) goes out to the HEAD LH and HEAD RH fuses; coil pin 1 (R-W) goes to the light switch\'s B-4 and the dimmer\'s B-12, grounded at HEAD and FLASH. The USA/general truck has NO dimmer relay; the LN10# EPC list has only this relay too.',
    pn: v('far rölesi 90987-02006 (LN10#, 88/09–, EPC Japonya; amayama LN106 ve toyota-general LN106L snippet)', 'headlamp relay 90987-02006 (LN10#, 88/09–, Japan EPC; amayama LN106 and toyota-general LN106L snippets)'),
  },
  'b:rbRelayC': {
    tr: 'C yuvası: 1993 Pickup\'ta MFI (EFI) ana rölesi (yuvarlak). Dizel LN106\'nın EPC listesi bu blokta bir yakıt ısıtıcı rölesi 90987-02004 sayar; Avrupa spesifikasyonu dizel EWD\'sinde yakıt ısıtıcı (F34), rölesi (F35) ve vakum şalteri vardır. Burada bu röle C\'ye kondu; yuvası doğrulanmadı ("?").',
    en: 'Socket C: the MFI (EFI) main relay (round) on the 1993 Pickup. The diesel LN106\'s EPC list counts a fuel heater relay 90987-02004 in this block; the Europe-spec diesel EWD has the fuel heater (F34), its relay (F35) and a vacuum switch. Placed in C here; its socket is not verified ("?").',
    pn: v('yakıt ısıtıcı rölesi 90987-02004 (EPC LN10#)', 'fuel heater relay 90987-02004 (EPC LN10#)'),
  },
  'b:rbRelayD': {
    tr: 'D yuvası: 1993 Pickup BE-6 ABD benzinlinin marş rölesini buraya koyar (yuvarlak, 5 uç). Dizel LN106 için ihracat EWD marş rölesini (S41) ayrı bir parça sayar ve sağdan direksiyonlu 3L forumları onu çamurlukta, kızdırma rölesinin yanında tarif eder; model marş rölesini bloğun yanına koydu, yuvayı boş bıraktı ("?").',
    en: 'Socket D: the 1993 Pickup\'s BE-6 puts the US petrol truck\'s starter relay here (round, 5-pin). For the diesel LN106 the export EWD counts the starter relay (S41) as a separate part and RHD 3L forums describe it on the apron beside the glow relay; the model puts the starter relay beside the block and leaves the socket empty ("?").',
    pn: v('marş rölesi d:starterRelay kartında', 'starter relay on the d:starterRelay card'),
  },
  'b:rbConnectors': {
    tr: 'EB1 ve EB2 soketleri bloğun altındadır (EWD s.22): motor bölmesi ana tesisatı (82111) ve farlara giden lamba kolu buradan girer; HAZ-HORN beslemesi EB1-6\'dan L-W kabloyla korna rölesine iner. Bloğun iç baskı devresi sigortaları ve röle yuvalarını bu uçlara bağlar.',
    en: 'Connectors EB1 and EB2 are under the block (EWD p.22): the engine room main wire (82111) and the lamp branch to the headlamps plug in here; the HAZ-HORN feed leaves EB1-6 on the L-W wire to the horn relay. The block\'s printed circuit joins the fuses and relay sockets to these pins.',
    pn: v('motor bölmesi ana tesisatı 82111-89169', 'engine room main wire 82111-89169'),
  },
  // ------------------------------------------------------------ junction block No.1
  'b:jbBody': {
    tr: 'Bağlantı bloğu No.1 sol diz panelinde, panonun altında dikine durur; yüzü kabine bakar (FSM BE-6 "Junction Block No.1"; EWD s.19 "left kick panel"; ABD 1989–95 kullanım kılavuzu çizimi sürücü tarafı diz paneli). İçindeki baskılı devre plakası dokuz sigortayı, üç röle yuvasını ve üstteki 1A–1D soketlerini birbirine bağlar. Modelde daha önce gösterge arkasında çizilmişti; bu sürümde doğru yerine, diz paneline alındı.',
    en: 'Junction block No.1 stands upright at the left kick panel under the dash, its face toward the cabin (FSM BE-6 "Junction Block No.1"; EWD p.19 "left kick panel"; the US 1989–95 owner\'s-manual drawing, driver\'s-side kick panel). Its printed circuit plate ties the nine fuses, the three relay sockets and the 1A–1D connectors on top together. The model used to draw it behind the meter; this version puts it at the kick panel where it belongs.',
    pn: v('bağlantı bloğu No.1 82670-89110 (08.1989–08.1997 LN10#, 112, 8#, YN10#, 8#) · ABD 1990 82670-89108', 'junction block No.1 82670-89110 (08.1989–08.1997 LN10#, 112, 8#, YN10#, 8#) · US 1990 82670-89108'),
  },
  'b:jbCover': {
    tr: 'Sol diz paneli kaplaması bloğun kapağıdır: bir plastik pano, klipslerle gövdeye tutunur, sigortaya bakmak için çekilip alınır. BLOK görünümü onu kendiliğinden kaydırır. Ayrı bir sigorta kapağı numarası LN106 için bulunamadı.',
    en: 'The left kick panel trim is the block\'s cover: a plastic panel held by clips, pulled off to reach the fuses. The J/BLOCK view slides it aside by itself. No separate fuse cover number was found for the LN106.',
    pn: v('diz paneli kaplaması 62111/62112 grubu (numara okunmadı)', 'kick panel trim, group 62111/62112 (number not read)'),
  },
  'b:jbConnectors': {
    tr: '1A–1D soketleri bloğun üstündedir (EWD s.20): pano tesisatı (82131) buradan girer; kombine şalterin, göstergenin, flaşörün, kontak şalterinin ve kızdırma zamanlayıcısının hatları bu soketlerden sigortalara dağılır. Pano tesisatı torpido duvarı geçiş lastiğinden sol direk boyunca iner.',
    en: 'Connectors 1A–1D are on top of the block (EWD p.20): the cowl wire (82131) plugs in here; the combination switch\'s, meter\'s, flasher\'s, ignition switch\'s and glow timer\'s lines fan out from these connectors to the fuses. The cowl wire comes down the left pillar from the firewall grommet.',
    pn: v('pano tesisatı 82131-89689', 'cowl wire 82131-89689'),
  },
  'b:fuseEngine': {
    tr: 'ENGINE 10 A, yuva 1, kontak ON/START\'ta (IG1; BE-7): regülatörün IG ucunu, yakıt kesme solenoidini ve kızdırma zamanlayıcısını besler. İhracat dizel EWD bu sigortayı 15 A yazar ("?"). Yandığında motor çalışmaz (yakıt kesme kapalı kalır) ve kızdırma lambası yanmaz.',
    en: 'ENGINE 10 A, slot 1, hot at ON/START (IG1; BE-7): feeds the regulator\'s IG terminal, the fuel cut solenoid and the glow timer. The export diesel EWD gives this fuse 15 A ("?"). Blown, the engine will not run (the fuel cut stays shut) and the glow lamp stays dark.',
    pn: v('10 A kırmızı 90982-09002 (ihracat dizel 15 A ?)', '10 A red 90982-09002 (export diesel 15 A ?)'),
  },
  'b:fuseIgn': {
    tr: 'IGN 7.5 A, yuva 2, kontak ON/START\'ta (IG2, AM2 bağlantısından; BE-7): benzinlide ateşleme bobini ve ECU; ihracat dizel EWD\'de de IGN 7.5 A vardır, kızdırma zamanlayıcısının IG2 ucu olasıdır ("?").',
    en: 'IGN 7.5 A, slot 2, hot at ON/START (IG2, from the AM2 link; BE-7): the ignition coil and ECU on petrol trucks; the export diesel EWD has an IGN 7.5 A too, probably the glow timer\'s IG2 feed ("?").',
    pn: v('7.5 A kahverengi 90982-09005', '7.5 A brown 90982-09005'),
  },
  'b:fuseTail': {
    tr: 'TAIL 15 A, yuva 3: kuyruk lambası rölesinin 3 ucundan beslenir, yalnız far anahtarı PARK ya da FAR\'dayken gerilimlidir. Ön park, kuyruk ve plaka lambalarını, gösterge aydınlatmasını, dörtlü ve kalorifer düğmelerinin aydınlatmasını besler (yeşil "G" hattı).',
    en: 'TAIL 15 A, slot 3: fed from the tail lamp relay\'s pin 3, live only with the light switch at TAIL or HEAD. Feeds the front clearance, tail and licence lamps, the meter illumination and the hazard and heater switch illumination (the green "G" line).',
    pn: v('15 A mavi 90982-09003', '15 A blue 90982-09003'),
  },
  'b:fuseWiper': {
    tr: 'WIPER 20 A, yuva 4, kontak ON/START\'ta (IG1): silecek motoru ve yıkayıcı pompası aynı sigortadadır; şemada başka sigorta yoktur. Anahtar LOCK veya ACC\'de silecek çalışmaz. 20 A bıçak sigorta sarıdır.',
    en: 'WIPER 20 A, slot 4, hot at ON/START (IG1): the wiper motor and the washer pump share this fuse; the diagram shows no other. With the key at LOCK or ACC the wipers do not run. A 20 A blade fuse is yellow.',
    pn: v('20 A sarı 90982-09004', '20 A yellow 90982-09004'),
  },
  'b:fuseGauge': {
    tr: 'GAUGE 10 A, yuva 5, kontak ON/START\'ta (IG1): gösterge grubu (yakıt, hararet), ikaz lambaları (yağ, fren, el freni, 4WD, kızdırma), geri vites lambaları ve geri vites şalteri. Yandığında göstergeler ölür, geri vites lambaları yanmaz.',
    en: 'GAUGE 10 A, slot 5, hot at ON/START (IG1): the meter (fuel, temperature), the warning lamps (oil, brake, parking brake, 4WD, glow), the back-up lamps and the back-up switch. Blown, the gauges die and the back-up lamps stay dark.',
    pn: v('10 A kırmızı 90982-09002', '10 A red 90982-09002'),
  },
  'b:fuseStop': {
    tr: 'STOP 15 A, yuva 6, sürekli gerilimli (GEN bağlantısından; BE-7): fren pedalındaki şaltere, oradan şasi tesisatıyla arka lambaların fren flamanlarına. Kontak kapalıyken de fren lambaları yanar.',
    en: 'STOP 15 A, slot 6, always hot (from the GEN link; BE-7): to the switch on the brake pedal, then by the frame wire to the rear lamps\' stop filaments. The stop lamps work with the key off.',
    pn: v('15 A mavi 90982-09003', '15 A blue 90982-09003'),
  },
  'b:fuseRadio': {
    tr: 'RADIO 7.5 A, yuva 7, kontak ACC ve ON\'da (AM1 → şalter ACC ucu; MARŞ\'ta kesilir): radyo ve saatin aydınlatması.',
    en: 'RADIO 7.5 A, slot 7, hot at ACC and ON (AM1 → the switch\'s ACC terminal; dropped at START): the radio and the clock illumination.',
    pn: v('7.5 A kahverengi 90982-09005', '7.5 A brown 90982-09005'),
  },
  'b:fuseCig': {
    tr: 'CIG 15 A, yuva 8, kontak ACC ve ON\'da: çakmak (ve varsa aksesuar prizi).',
    en: 'CIG 15 A, slot 8, hot at ACC and ON: the cigarette lighter (and the accessory socket if fitted).',
    pn: v('15 A mavi 90982-09003', '15 A blue 90982-09003'),
  },
  'b:fuseTurn': {
    tr: 'TURN 10 A, yuva 9, kontak ON/START\'ta (IG1): dörtlü şalterinin 10 ucundan (G-B) flaşörün B ucuna; sinyal yalnız kontak açıkken çalışır, dörtlü ise HAZ-HORN\'dan beslenir ve anahtarsız da çalışır.',
    en: 'TURN 10 A, slot 9, hot at ON/START (IG1): through the hazard switch\'s pin 10 (G-B) to the flasher\'s B; the turn signal works only with the key on, the hazard is fed from HAZ-HORN and works without it.',
    pn: v('10 A kırmızı 90982-09002', '10 A red 90982-09002'),
  },
  'b:jbSpare': {
    tr: 'Yuvalar 10–13: 1993 Pickup\'ta 10 REAR ANTILOCK 15 A (arka ABS), 12 ECM-IG 20 A (benzinli ECU), 11 ve 13 boş. Dizel LN106\'da arka ABS ve ECU yoktur; ihracat EWD bu yuvalara bir şey koymaz — boş çizildi ("?").',
    en: 'Slots 10–13: on the 1993 Pickup 10 REAR ANTILOCK 15 A (rear ABS), 12 ECM-IG 20 A (petrol ECU), 11 and 13 empty. The diesel LN106 has neither rear ABS nor an ECU; the export EWD puts nothing here — drawn empty ("?").',
    pn: v('—', '—'),
  },
  'b:jbSlot14': {
    tr: 'Yuva 14: POWER 30 A yalnız elektrikli cam ve kapı kilitli araçlarda takılır (BE-6). PRMSS çift kabin dizelde bu donanım beklenmez; boş çizildi.',
    en: 'Slot 14: POWER 30 A is fitted only with power windows and door locks (BE-6). Not expected on the PRMSS double-cab diesel; drawn empty.',
    pn: v('—', '—'),
  },
  'b:relaySlotA': {
    tr: 'A yuvası: 1993 Pickup\'ta geri vites rölesi (ABD, otomatik şanzıman) ya da DRL rölesi No.4 (Kanada). LN106 düz şanzımanlıdır ve geri vites lambalarını GAUGE sigortasından şalterle doğrudan besler; yuva boş çizildi.',
    en: 'Socket A: the back-up relay (USA, automatic) or DRL relay No.4 (Canada) on the 1993 Pickup. The LN106 is a manual and feeds its back-up lamps straight from the GAUGE fuse through the switch; the socket is drawn empty.',
    pn: v('—', '—'),
  },
  'b:tailRelay': {
    tr: '3 uçlu röle, bağlantı bloğu No.1\'in B yuvasında (FSM BE-6/10). 1—2 bobin, 2—3 kontak: GEN 80 A eriyen bağlantısı (W) 2\'ye gelir, 3 TAIL 15 A sigortasına çıkar; bobinin 1 ucu far anahtarına (R-B / R-L) gider ve anahtar PARK ya da FAR\'da onu topraklar. Korna rölesi aynı parçadır; ikisi yer değiştirilerek denenir.',
    en: 'A 3-pin relay in junction block No.1\'s socket B (FSM BE-6/10). 1—2 coil, 2—3 contact: the GEN 80 A fusible link (W) comes to 2, 3 goes out to the TAIL 15 A fuse; coil pin 1 goes to the light switch (R-B / R-L), which grounds it at TAIL or HEAD. The horn relay is the same part, so the two can be swapped to test.',
    pn: v('kuyruk lambası rölesi 90987-01003 (toyota-general LN106L ve amayama LN106, snippet; EPC Japonya aynı numarayı 85916N korna rölesi olarak listeler)', 'tail lamp relay 90987-01003 (toyota-general LN106L and amayama LN106, snippet; the Japan EPC lists the same number as 85916N horn relay)'),
  },
  'b:hornRelay': {
    tr: 'Korna rölesi (EWD H8) bağlantı bloğu No.1\'in sağ kenarındaki en alt yuvadadır; 1993 Pickup BE-6 bunu C yuvası adlandırır. Üç ucu: 2 = besleme, HAZ-HORN 15 A\'dan L-W kabloyla EB1-6 üzerinden (sürekli B+); 1 = bobin, G-R kabloyla kolondaki korna şalterine (C16-5), ped topraklayınca çeker; 3 = kontak çıkışı, O (turuncu) kabloyla kornaya. Test: 2\'de her zaman akü gerilimi; 1\'in toprağa sürekliliği yalnız pede basılıyken; 2–3 pede basılınca kapanır.',
    en: 'The horn relay (EWD H8) sits in the lowest socket on the right edge of junction block No.1; the 1993 Pickup\'s BE-6 calls it socket C. Three terminals: 2 = feed, L-W from HAZ-HORN 15 A through EB1-6 (always hot B+); 1 = coil, G-R to the horn switch on the column (C16-5), pulls in when the pad grounds it; 3 = contact output, O (orange) to the horn. Test: battery voltage at 2 at all times; continuity from 1 to ground only with the pad pressed; 2–3 closes with the pad pressed.',
    pn: v('korna rölesi 90987-01003 (EPC 8401 85916N, 88/09–; 1995 EWD s.19–20) · röle braketi 85999-12050', 'horn relay 90987-01003 (EPC 8401 85916N, 88/09–; 1995 EWD pp.19–20) · relay bracket 85999-12050'),
  },
  'b:fusePuller': {
    tr: 'Sigorta pensi: beyaz plastik kıskaç, bloğun yüzündeki klipsinde durur; bıçak sigorta elle zor çekilir, pensle alınır. EPC bağlantı bloğu grubunda listeler.',
    en: 'The fuse puller: a white plastic clip standing in its holder on the block\'s face; blade fuses are hard to pull by hand, the puller takes them. The EPC lists it with the junction block.',
    pn: v('sigorta pensi 82616-89102', 'fuse puller 82616-89102'),
  },
  // ------------------------------------------------------------ relay block No.3
  'b:rb3Body': {
    tr: 'Röle bloğu No.3 panonun sağ ucundadır, torpido gözünün arkasında (FSM BE-6; EWD s.19 "R/B No.3 right end of the dash"; ABD kullanım kılavuzu "yolcu tarafı"). İki sigorta ve kalorifer rölesini taşır. Tam yeri ve braketi model.',
    en: 'Relay block No.3 is at the right end of the dash, behind the glove box (FSM BE-6; EWD p.19 "R/B No.3 right end of the dash"; US owner\'s manual "passenger side"). It carries two fuses and the heater relay. Its exact place and bracket are the model\'s.',
    pn: v('numara okunmadı (82660 grubu)', 'number not read (group 82660)'),
  },
  'b:fuseAC': {
    tr: 'A/C 10 A, yuva 1: klima kumanda devresi; yalnız klimalı araçta takılıdır. LN106\'nın klimalı olup olmadığı bilinmiyor ("?"); kontak ON\'da gerilimli çizildi.',
    en: 'A/C 10 A, slot 1: the air-conditioner control circuit; fitted only with A/C. Whether this LN106 has A/C is unknown ("?"); drawn live at ON.',
    pn: v('10 A kırmızı 90982-09002', '10 A red 90982-09002'),
  },
  'b:fuseHeater': {
    tr: 'HEATER 30 A, yuva 2: kalorifer rölesinin kontağından fan motoruna ve hız direncine. Röle kontak ON\'da çekildiği için sigorta da o zaman gerilimlidir. 30 A bıçak sigorta yeşildir.',
    en: 'HEATER 30 A, slot 2: from the heater relay\'s contact to the blower motor and its speed resistor. The relay pulls in at ON, so the fuse is live then. A 30 A blade fuse is green.',
    pn: v('30 A yeşil (numara okunmadı)', '30 A green (number not read)'),
  },
  'b:heaterRelay': {
    tr: 'Kalorifer rölesi, röle bloğu No.3 A yuvası (BE-6/7): kontağı GEN eriyen bağlantısından (5 → 3) HEATER sigortasını besler, bobini IG1\'de çeker. Fan motoru akımı böylece kontak şalterinden geçmez.',
    en: 'The heater relay in relay block No.3 socket A (BE-6/7): its contact feeds the HEATER fuse from the GEN fusible link (5 → 3), its coil pulls in on IG1. The blower current thus bypasses the ignition switch.',
    pn: v('röle 90987-02006 ? (4 uç)', 'relay 90987-02006 ? (4-pin)'),
  },
};
