// What every body panel is, Turkish first and English after, keyed o:<key> with the keys of body.js BODY_PARTS. Part
// numbers read in December 2026 from the Toyota EPC mirror electronicpartscatalogue.com, catalogue 671350 (HILUX /
// 4RUNNER 4WD, area GR), configuration LN106L-PRMRS (3L, LHD, body TW1 double cab standard, GEN, CBU, 08.1988–08.1997):
// the site prints Toyota's five-digit PNC base and hides the suffix, so a number reads "53301-?"; where the Thai
// 2WD Mighty-X body catalogues (FPI 1993/1994, same cab) print a full number it is given as a cross-reference with "?"
// (its LN106 fitment is not verified). Groups 5253 (rear bumper), 5354 (hood lock & hinge), 6551/6554 (rear body
// assembly / side panel) and 6558 (rear body mounting) refused the reader (HTTP 429), so those stay "?". Dimensions
// from the carsales 1990–96 LN106R sheets and the ADAC VW Taro (= Hilux 4WD double cab) sheet: 4720 long (4855 on
// two older sheets), 1690 wide, 1805 tall, wheelbase 2850 (2840 pre-1991 — the model's), track 1420/1400, kerb 1565 kg,
// GVM 2730 kg. Photos: the Wikimedia Commons 1996 LN106R and 1993 LN86R double cabs (user OSX, public domain).
const v = (tr, en) => ({tr, en});
const PN = (tr, en) => v(tr, en);
export const BD_INFO = {
  'o:hood': {
    tr: 'Kaput arkadan menteşelidir: iki menteşe cowl üstündedir, kilit öndeki radyatör desteğindeki kaput kilidi desteğine (53217) oturur, kaput–radyatör desteği contası (53381) ve kaput–cowl contası (53383) ile kapanır; çamurluk üstündeki lastik takozlar (53384/53385/53386) yüksekliğini ayarlar. İç yüzünde ısı yalıtım keçesi (53341, klipsleri gövde rengine göre) vardır. Modelde iki eğik levha: ön yüz y 0,98\'den cowl\'da 1,17\'ye çıkar.',
    en: 'The hood hinges at the rear: two hinges on the cowl, the lock drops onto the hood-lock brace (53217) at the radiator support, the hood-to-radiator-support seal (53381) and the hood-to-cowl seal (53383) close it; the rubber bumpers on the fenders (53384/53385/53386) set its height. The insulator pad (53341, clips colour-coded to the body) is on its underside. Drawn as two tilted plates, y 0.98 at the front face rising to 1.17 at the cowl.',
    pn: PN('kaput 53301-? (grup 5353; FPI 53301-89124 Mighty-X 1989–96 ?) · keçe 53341-? · conta 53381-? · takozlar 53384/53385/53386-? · kilit desteği 53217-? · menteşe ve kilit grubu 5354 okunamadı ?', 'hood 53301-? (group 5353; FPI 53301-89124 Mighty-X 1989–96 ?) · insulator 53341-? · seal 53381-? · bumpers 53384/53385/53386-? · lock brace 53217-? · hinge & lock group 5354 not read ?'),
  },
  'o:grille': {
    tr: 'Radyatör ızgarası GEN/V pazarlarında kaplamalı (PLATED), DLX/STD\'de boyasız kalıp (NO PAINT REQ.) olarak gelir; krom, gri, siyah ve "altın" yüzeyler listelenir — plastik kalıp olduğu kaynakta yazmaz (?). Toyota amblemli ızgara 1991 sonu makyajıyla geldi (EPC 08.1991 ayrımı), 1994\'te ön yüz yenilendi (FPI 1993–95 ızgara numaraları).',
    en: 'The radiator grille comes PLATED on GEN/V markets and NO PAINT REQ. (moulded-in colour) on DLX/STD; chrome, grey, black and "gold" finishes are listed — no source says it is a plastic moulding (?). The Toyota-emblem grille came with the late-1991 facelift (EPC split 08.1991), the 1994 front was new again (FPI 1993–95 grille numbers).',
    pn: PN('53111-? (grup 5351; FPI 53111-35070 / -35060 / -35080 1992–93, 53111-35280 / -35250 / -35350 1994–95 ?)', '53111-? (group 5351; FPI 53111-35070 / -35060 / -35080 1992–93, 53111-35280 / -35250 / -35350 1994–95 ?)'),
  },
  'o:frontBumper': {
    tr: 'Ön tampon çubuğu (52111) kaplamalı ya da boyasız gelir; iki uç parçası (52112/52113) köşeleri döner, iki kol (52011/52012) şasi kirişlerinin ucuna cıvatalanır, yan braketler (52145) ve contalar (52543/52544) çamurluğa dayanır. Altındaki etek (53911) siyahtır. Dönüş lambaları tamponun içindedir (a: lambalar).',
    en: 'The front bumper bar (52111) comes plated or unpainted; two end extensions (52112/52113) turn the corners, two arms (52011/52012) bolt to the frame rails\' ends, side brackets (52145) and seals (52543/52544) meet the fenders. The valance under it (53911) is black. The turn lamps sit in the bumper (a: lights).',
    pn: PN('çubuk 52111-? · uçlar 52112/52113-? · kollar 52011/52012-? · braketler 52145-? · contalar 52543/52544-? · etek 53911-? (FPI 53911-35010 ?) · FPI tampon 52101-89107/8 siyah, -89109 krom, -35240 delikli krom 1989–93 ?', 'bar 52111-? · extensions 52112/52113-? · arms 52011/52012-? · brackets 52145-? · seals 52543/52544-? · valance 53911-? (FPI 53911-35010 ?) · FPI bumper 52101-89107/8 black, -89109 chrome, -35240 chrome with hole 1989–93 ?'),
  },
  'o:fenderR': {
    tr: 'Ön çamurluklar cıvatalı servis panelleridir (apron contaları ve klipsleriyle), 10/1988–09/1997 arası LN106 dahil doğrudan yedek satılır. Davlumbaz (53875A) tekerlek yuvasını örter, ön çamurluk arkasındaki paçalık 76621. Modelde dış sac tekerlek kemeriyle kesilmiş, üst flanş kaput çizgisini izler; far ve park lambası boşluğu ön yüzde (a:).',
    en: 'The front fenders are bolt-on service panels (with their apron seals and clips); direct replacements are sold for 10/1988–09/1997 including the LN106. The liner (53875A) closes the wheel well, the mud guard behind it is 76621. Drawn as the outer skin with the wheel arch cut and a top flange along the hood line; the headlamp and clearance lamp openings are in the front face (a:).',
    pn: PN('çamurluk 53801-? (grup 5353; FPI 53811-04040 YN85 1989–93 ?) · davlumbaz 53875A-? (FPI 53875-89100 ?) · apron contası 53736F-? · paçalık 76621-?', 'fender 53801-? (group 5353; FPI 53811-04040 YN85 1989–93 ?) · liner 53875A-? (FPI 53875-89100 ?) · apron seal 53736F-? · mud guard 76621-?'),
  },
  'o:fenderL': {
    tr: 'Sol ön çamurluk sağın aynasıdır; EPC\'de W(RADIO) anten delikli çeşitleri vardır. Davlumbaz 53876A, apron contası 53737H, paçalık 76622.',
    en: 'The left front fender mirrors the right; the EPC lists W(RADIO) antenna-hole variants. Liner 53876A, apron seal 53737H, mud guard 76622.',
    pn: PN('çamurluk 53802-? (FPI 53812-04040 YN85 1989–93 ?) · davlumbaz 53876A-? (FPI 53876-89100 ?) · apron contası 53737H-? · paçalık 76622-?', 'fender 53802-? (FPI 53812-04040 YN85 1989–93 ?) · liner 53876A-? (FPI 53876-89100 ?) · apron seal 53737H-? · mud guard 76622-?'),
  },
  'o:apronR': {
    tr: 'Çamurluk iç paneli (apron, "hood ledge") motor bölmesinin yan duvarıdır: radyatör desteğinden cowl\'a uzanır, üst flanşına çamurluk cıvatalanır, alt kenarı tekerlek yuvasını örter. Sağ apronda akü tablası, yıkayıcı deposu ve röle bloğu No.2 durur; EPC\'de W(WINCH) ve W(WINCH & POWER STEERING) çeşitleri vardır.',
    en: 'The fender apron ("hood ledge") is the engine room\'s side wall: from the radiator support to the cowl, the fender bolts to its top flange, its lower edge closes the wheel well. The right apron carries the battery tray, the washer jar and relay block No.2; the EPC lists W(WINCH) and W(WINCH & POWER STEERING) variants.',
    pn: PN('53701-? (grup 5355; FPI 53701-89220 Mighty-X ?)', '53701-? (group 5355; FPI 53701-89220 Mighty-X ?)'),
  },
  'o:apronL': {
    tr: 'Sol apron hava filtresini (soğuk hava kanalı aprondan çamurluk boşluğuna geçer, x:), fren merkezini ve kaloriferi besleyen hortumları taşır; EPC\'de "LHD CBU BRAZIL SPEC" çeşidi de vardır.',
    en: 'The left apron carries the air cleaner (the cool-air duct passes through it into the fender cavity, x:), the brake master and the heater hoses; the EPC also lists an "LHD CBU BRAZIL SPEC" variant.',
    pn: PN('53702-? (FPI 53702-89272 ?)', '53702-? (FPI 53702-89272 ?)'),
  },
  'o:radSupport': {
    tr: 'Radyatör destek panelleri (sağ/sol, "W(BODY RUST PROTECTING)" çeşitleriyle) ve ön travers (57104) motor bölmesinin ön duvarını kurar: radyatör ve fan davlumbazı buraya asılır, kaput kilidi desteği üst elemana, kornalar ön yüze (a:). Modelde ızgaranın 13 cm arkasında bir çerçeve.',
    en: 'The radiator support panels (RH/LH, with "W(BODY RUST PROTECTING)" variants) and the front cross member (57104) form the engine room\'s front wall: the radiator and fan shroud hang here, the hood lock brace on the upper member, the horns on the front face (a:). Drawn as a frame 13 cm behind the grille.',
    pn: PN('53211-? / 53212-? · travers 57104-? · köşebentler 57167/57168-? (FPI radyatör desteği 53200-35020 1989–93 ?)', '53211-? / 53212-? · cross member 57104-? · gussets 57167/57168-? (FPI radiator support 53200-35020 1989–93 ?)'),
  },
  'o:cowl': {
    tr: 'Cowl paneli ön camın dibindeki kutudur: havalandırma ızgarası (louver, 55781) taze havayı kalorifer fanının hava kutusuna alır (i:), silecek pivotları onun altından çıkar (v:), yan panelleri (55713/55714) A direklerine bağlanır. Torpido duvarı yalıtımı (55210) duvarın kabin yüzündedir.',
    en: 'The cowl panel is the box at the windshield\'s base: its ventilator louver (55781) takes fresh air into the blower\'s inlet box (i:), the wiper pivots come up through it (v:), its sides (55713/55714) tie into the A pillars. The dash panel insulator (55210) is on the firewall\'s cab face.',
    pn: PN('cowl 55701-? · yanlar 55713/55714-? · louver 55781-? · yalıtım 55210-? (grup 5553 / 5355)', 'cowl 55701-? · sides 55713/55714-? · louver 55781-? · insulator 55210-? (groups 5553 / 5355)'),
  },
  'o:windshield': {
    tr: 'Ön cam lamine, lastiğiyle (56121) cowl\'dan tavan traversine oturur; modelde 0,95→0,47 m arasında 45° eğimli bir levha. Kapı ve arka camlar 3,5 mm temperlidir (EPC *TEM,T=3.5).',
    en: 'The windshield is laminated, seated in its weatherstrip (56121) from the cowl to the roof header; drawn as a plate sloping about 45° from z 0.95 to 0.47. The door and back glasses are 3.5 mm tempered (EPC *TEM,T=3.5).',
    pn: PN('cam 56111-? · lastik 56121-? (grup 5553)', 'glass 56111-? · weatherstrip 56121-? (group 5553)'),
  },
  'o:roof': {
    tr: 'Tavan paneli çift kabine özeldir (LN10#,RN10#,YN106..TW1); ön cam üst traversi (63102) ve tavan yan rayları (61211/61212) iskeletidir. Tavan 1,79 m\'de çizildi; yaylanan kütle dinlenmede 80 mm yukarıda olduğundan yere göre 1,87 — kaynak yüksekliği 1,805 (?).',
    en: 'The roof panel is the double cab\'s own (LN10#,RN10#,YN106..TW1); the windshield header (63102) and the roof side rails (61211/61212) are its skeleton. Drawn at 1.79 m; with the sprung mass 80 mm up at rest that is 1.87 above the ground against the sheets\' 1.805 (?).',
    pn: PN('tavan 63111-? (FPI 63111-89122 "4 kapı 4WD" 1992–93 ?) · travers 63102-? · yan raylar 61211/61212-?', 'roof 63111-? (FPI 63111-89122 "4 door 4WD" 1992–93 ?) · header 63102-? · side rails 61211/61212-?'),
  },
  'o:doorFR': {
    tr: 'Ön kapı gövdesi (67001) dış sacıyla (67111) birlikte, cam çerçevesi A direği boyunca eğimli; camı (68101, 3,5 mm temperli), alt cam çerçevesi (67401), kapı kontrolü (68610), dış kolu arka kenarda. Modelde 0,60→−0,17 m, kemer çizgisi 1,28, çerçeve 1,72.',
    en: 'The front door shell (67001) with its outer skin (67111), the window frame slanting along the A pillar; its glass (68101, 3.5 mm tempered), lower frame (67401), door check (68610), the outside handle at the back edge. Drawn from z 0.60 to −0.17, belt line 1.28, frame top 1.72.',
    pn: PN('kapı 67001-? · dış sac 67111-? (FPI 67111-89207 1992–93 ?) · cam 68101-? · alt çerçeve 67401-? · kontrol 68610-? (grup 6751)', 'door 67001-? · outer panel 67111-? (FPI 67111-89207 1992–93 ?) · glass 68101-? · lower frame 67401-? · check 68610-? (group 6751)'),
  },
  'o:doorFL': {
    tr: 'Sürücü kapısı (LHD): gövde 67002, dış sac 67112, cam 68102, alt çerçeve 67402; kilit silindiri sürücü tarafında. Dış ayna kapının ön üst köşesindedir.',
    en: 'The driver\'s door (LHD): shell 67002, outer panel 67112, glass 68102, lower frame 67402; the key cylinder is on this side. The outer mirror sits on the door\'s front top corner.',
    pn: PN('kapı 67002-? · dış sac 67112-? (FPI 67112-89212 ?) · cam 68102-? · alt çerçeve 67402-?', 'door 67002-? · outer panel 67112-? (FPI 67112-89212 ?) · glass 68102-? · lower frame 67402-?'),
  },
  'o:doorRR': {
    tr: 'Arka kapılar çift kabine (TW1) özel parçalardır; B direğine menteşeli, C (çeyrek kilit) direğine kilitlenir. Dış sac 67113, cam 68103. 2WD LN85/LN86 için 67003-89107 (08.1988–04.1994) listelenir; LN106\'nın son eki okunamadı.',
    en: 'The rear doors are double cab (TW1) parts; hinged on the B pillar, latched to the C (quarter lock) pillar. Outer panel 67113, glass 68103. For the 2WD LN85/LN86 67003-89107 (08.1988–04.1994) is listed; the LN106 suffix was not readable.',
    pn: PN('kapı 67003-? (2WD 67003-89107 ?) · dış sac 67113-? · cam 68103-? (grup 6755)', 'door 67003-? (2WD 67003-89107 ?) · outer panel 67113-? · glass 68103-? (group 6755)'),
  },
  'o:doorRL': {
    tr: 'Sol arka kapı: gövde 67004, dış sac 67114, cam 68104. Modelde −0,21→−0,86 m, ön kapıdan kısa (fotoğraflar: çift kabinde arka kapı belirgin dar).',
    en: 'The left rear door: shell 67004, outer panel 67114, glass 68104. Drawn from z −0.21 to −0.86, shorter than the front door (the photos: the double cab\'s rear door is visibly narrower).',
    pn: PN('kapı 67004-? (2WD 67004-89107 ?) · dış sac 67114-? · cam 68104-?', 'door 67004-? (2WD 67004-89107 ?) · outer panel 67114-? · glass 68104-?'),
  },
  'o:pillars': {
    tr: 'Kabin iskeleti: ön direk dış panelleri (61027/61028) ön camın yanlarından cowl yanlarına (61101/61102) iner; orta direk (61301/61302) çift kabinin B direğidir, ön kapı menteşelerini ve arka kapı kilitlerini taşır; çeyrek kilit direği (61511/61512) arka kapının kilit direğidir, kabin arka direk iç panelleri (61531/61532) arkadadır.',
    en: 'The cab\'s skeleton: the front pillar outers (61027/61028) run down the windshield\'s sides to the cowl sides (61101/61102); the centre pillar (61301/61302) is the double cab\'s B pillar carrying the rear door hinges and the front door strikers; the quarter lock pillar (61511/61512) is the rear door\'s lock pillar, the cab rear pillar inners (61531/61532) behind it.',
    pn: PN('A 61027/61028-? · cowl yanı 61101/61102-? · B 61301/61302-? · C 61511/61512-? · arka iç 61531/61532-? (grup 6151)', 'A 61027/61028-? · cowl side 61101/61102-? · B 61301/61302-? · C 61511/61512-? · rear inner 61531/61532-? (group 6151)'),
  },
  'o:rockers': {
    tr: 'Marşpiyel dış panelleri kapı altlarında kabin tabanını kapatır; takviyeleri (61418/61419, 61425/61426) iç yüzdedir. Kabin takozlarının dış sırası bunların altına düşmez, şasi kirişine oturur.',
    en: 'The rocker outer panels close the cab floor under the doors; their reinforcements (61418/61419, 61425/61426) are inside. The cab mounts do not sit under them but on the frame rails inboard.',
    pn: PN('61411-? / 61412-? · takviyeler 61418/61419, 61425/61426-?', '61411-? / 61412-? · reinforcements 61418/61419, 61425/61426-?'),
  },
  'o:floorPan': {
    tr: 'Kabin tabanı şasi kirişlerinin üstünde (0,72) uzanır, ortasında şanzıman ve transfer için tünel (0,93); taban paneli grubu (58xx) bu okumada açılmadı, numaralar ve tünel boyutu "?". Sürücü/yolcu pedal kutusu ve torpido duvarı pedals.js\'te (k:).',
    en: 'The cab floor lies over the frame rails (0.72) with the tunnel over the gearbox and transfer (0.93); the floor panel group (58xx) was not opened in this read, so numbers and the tunnel\'s size are "?". The firewall is in pedals.js (k:).',
    pn: PN('taban paneli grubu okunmadı ?', 'floor panel group not read ?'),
  },
  'o:backPanel': {
    tr: 'Kabin arka paneli (64111, TW1 GEN,V) kabini kasadan ayırır; üstte arka cam üst çerçevesi (63105) ve kabin arka direkleri. Fotoğraflarda kabin arkası ile kasa ön paneli arasında birkaç santimlik boşluk vardır — gövde ve kasa ayrı yapılardır.',
    en: 'The cab back panel (64111, TW1 GEN,V) divides the cab from the bed; the back window upper frame (63105) and the cab rear pillars above. The photos show a few centimetres\' gap between the cab back and the bed\'s header — the cab and the bed are separate structures.',
    pn: PN('arka panel 64111-? · cam üst çerçevesi 63105-? (grup 6153)', 'back panel 64111-? · window upper frame 63105-? (group 6153)'),
  },
  'o:backWindow': {
    tr: 'Arka cam takımı (64810): iki köşe camı sabit (64813/64814), ortada iki sürgülü cam (64807/64809, 3,5 mm temperli) ve kilidi (69370) — çift kabinin ortadan açılır arka camı.',
    en: 'The back window assembly (64810): two fixed corner glasses (64813/64814), two sliding centre glasses (64807/64809, 3.5 mm tempered) and the lock (69370) — the double cab\'s centre-opening back window.',
    pn: PN('64810-? · sürgülü camlar 64807/64809-? · köşe camları 64813/64814-? · kilit 69370-?', '64810-? · sliding glasses 64807/64809-? · corner glasses 64813/64814-? · lock 69370-?'),
  },
  'o:mirrors': {
    tr: 'Dış aynalar kapı üstüne vidalı (LHD: 87910 sağ / 87940 sol; TYPE 1 "ATOMA" ve TYPE 3, boyasız siyah), kapakları 87915/87945, contaları 87911/87941, aynaları 87917/87947; iç ayna 87810. Fotoğraflarda siyah, köşeli kapı aynaları.',
    en: 'The outer mirrors screw to the door tops (LHD: 87910 RH / 87940 LH; TYPE 1 "ATOMA" and TYPE 3, unpainted black), covers 87915/87945, gaskets 87911/87941, glasses 87917/87947; inner mirror 87810. The photos show black, squared door mirrors.',
    pn: PN('87910-? / 87940-? (FPI 87910-35041 / 87940-35021 siyah 1995–96, 87910-35291 / 87940-35400 krom ?) · kapaklar 87915/87945-? · camlar 87917/87947-?', '87910-? / 87940-? (FPI 87910-35041 / 87940-35021 black 1995–96, 87910-35291 / 87940-35400 chrome ?) · covers 87915/87945-? · glasses 87917/87947-?'),
  },
  'o:cabMounts': {
    tr: 'Çift kabin (TW1 GEN) sekiz noktadan şasiye oturur: No.1–No.4 yastıkları, her biri üst ve alt lastik yastık (sandviç), her numaradan iki adet — her yanda dört. Yükseklikleri (kiriş üstü–taban) yayımlanmamış; modelde 0,665\'teki kiriş üstü ile 0,72\'deki taban arasında 55 mm. 08.1988–09.1999 aynı parçalar; tek kabin yalnız No.1–No.2 kullanır.',
    en: 'The double cab (TW1 GEN) sits on the frame at eight points: cushions No.1–No.4, each an upper and a lower rubber (a sandwich), two of each number — four a side. Their heights (rail top to floor) are not published; drawn as 55 mm between the rail\'s top at 0.665 and the floor at 0.72. The same parts 08.1988–09.1999; the single cab uses No.1–No.2 only.',
    pn: PN('üst/alt No.1 52201/52202-? · No.2 52203/52204-? · No.3 52205D/52206A-? · No.4 52205F/52206B-? (grup 5251, her biri ×2) · Transgold SK1962 / krenbits takım ?', 'upper/lower No.1 52201/52202-? · No.2 52203/52204-? · No.3 52205D/52206A-? · No.4 52205F/52206B-? (group 5251, two of each) · Transgold SK1962 / krenbits kit ?'),
  },
  'o:headerBoard': {
    tr: 'Kasa ön paneli (65470) kasanın kabine bakan duvarıdır; kabin arkasından birkaç santim açıktadır. Çift kabinin kasası tek kabinden kısadır (Taro: yük alanı 2,1 m² / 3,0 m²); 1990–97 çift kabin kasaları aynıdır, kasa 1997 sonunda değişti (ExplorOz).',
    en: 'The header board (65470) is the bed\'s wall facing the cab, a few centimetres clear of the cab back. The double cab\'s bed is shorter than the single cab\'s (Taro: 2.1 m² against 3.0 m² of load area); the 1990–97 double cab tubs are the same, the tub changed late 1997 (ExplorOz).',
    pn: PN('65470-? (grup 6553)', '65470-? (group 6553)'),
  },
  'o:bedFloor': {
    tr: 'Kasa tabanı: orta taban paneli (65311), arka taban takviyeleri (65225/65226) ve arka enine kiriş (65241); taban enine kirişlerin üstünde, kirişler kasa takozlarıyla şasiye oturur. Modelde taban 0,80\'de, şasinin arka kalkışının (0,735) üstünde. Kasa iç ölçüleri (boy/en/derinlik) bu okumada bulunamadı (?).',
    en: 'The bed floor: the centre floor panel (65311), the rear floor reinforcements (65225/65226) and the rear cross sill (65241); the floor rides on cross sills, the sills on the bed mounts. Drawn at 0.80, over the frame\'s rear kick-up (0.735). The bed\'s inner length/width/depth were not found in this read (?).',
    pn: PN('taban 65311-? · takviyeler 65225/65226-? · enine kiriş 65241-? (grup 6552)', 'floor 65311-? · reinforcements 65225/65226-? · cross sill 65241-? (group 6552)'),
  },
  'o:bedSideR': {
    tr: 'Kasa yan paneli tek parça dış duvardır (bu nesilde kaynak dikişsiz "one-piece" kasa duvarı, Wikipedia); EPC\'de yan panel ve kasa takımı grupları (6554/6551) okunamadı, beklenen PNC 65601/65602 (?). Köşe uç paneli 65505 (FPI 65505-891110, YN85 1995–97 ?), arka paçalık 76625. Arka lambalar köşede (a:).',
    en: 'The bed side panel is a one-piece outer wall (this generation\'s seamless cargo-box walls, Wikipedia); the EPC\'s side panel and rear body assembly groups (6554/6551) would not load, expected PNC 65601/65602 (?). Corner panel end 65505 (FPI 65505-891110, YN85 1995–97 ?), rear mud guard 76625. The rear lamps sit in the corner (a:).',
    pn: PN('yan panel 65601-? (grup 6554 okunamadı ?) · köşe ucu 65505-891110 ? · paçalık 76625-?', 'side panel 65601-? (group 6554 not read ?) · corner end 65505-891110 ? · mud guard 76625-?'),
  },
  'o:bedSideL': {
    tr: 'Sol kasa yan paneli sağın aynasıdır; yakıt dolum kapağı (77305 "LID SUB-ASSY, FUEL FILLER OPENING", TW1) arka kapının arkasında bu paneldedir (fluids.js y: dolum borusu). Köşe ucu 65506, paçalık 76626.',
    en: 'The left bed side mirrors the right; the fuel filler lid (77305 "LID SUB-ASSY, FUEL FILLER OPENING", TW1) is in this panel behind the rear door (fluids.js y: filler pipe). Corner end 65506, mud guard 76626.',
    pn: PN('yan panel 65602-? (grup 6554 okunamadı ?) · köşe ucu 65506-891110 ? · dolum kapağı 77305-? · paçalık 76626-?', 'side panel 65602-? (group 6554 not read ?) · corner end 65506-891110 ? · filler lid 77305-? · mud guard 76626-?'),
  },
  'o:wheelHouses': {
    tr: 'Kasa içindeki tekerlek davlumbazları (65635/65636) tabandan yükselir ve yan panelin iç duvarına kaynaklıdır; lastik (205R16, yarıçap 0,3675) altlarında sıçrar. Modelde 0,55 yarıçaplı yarım silindirler.',
    en: 'The rear wheel house plates (65635/65636) rise from the floor and weld to the side panel\'s inner wall; the tyre (205R16, radius 0.3675) jounces under them. Drawn as half cylinders of 0.55 radius.',
    pn: PN('65635-? / 65636-? (grup 6552)', '65635-? / 65636-? (group 6552)'),
  },
  'o:tailgate': {
    tr: 'Bagaj kapağı (65700) iki menteşeyle (66110, 05.1989 sağ/sol ayrımı) aşağı açılır; iki mandal (66170), iki zincir ve kancaları (66280, 66283/66284, 09.1999\'a kadar) ve 06.1992\'den iki askı teli (65770, stoperleri 65778), sağ/sol kilitler (65780/65790), orta kol (69090, 06.1992→, 06.1993\'ten krom paketi), üst ray (65710), stoperler (65737). GEN/V CBU 08.1988–01.1994 ve 01.1994–08.1997 çeşitleri, TOYOTA yazılı/yazısız; orta kol LN106\'yı tanıtan ayrıntıdır (roughtrax).',
    en: 'The tailgate (65700) drops on two hinges (66110, RH/LH split 05.1989); two latches (66170), two chains with hooks (66280, 66283/66284, to 09.1999) and from 06.1992 two stays (65770, stoppers 65778), RH/LH locks (65780/65790), the centre handle (69090, 06.1992→, chrome package from 06.1993), top rail (65710), stoppers (65737). GEN/V CBU variants 08.1988–01.1994 and 01.1994–08.1997, with or without the TOYOTA mark; the centre handle is a known LN106 tell (roughtrax).',
    pn: PN('65700-? (FPI 65700-89156-6 YN100 1993–94 ?) · menteşeler 66110-? · mandallar 66170-? ×2 · zincirler 66280-? ×2 · askılar 65770-? ×2 · kilitler 65780/65790-? · orta kol 69090-? · üst ray 65710-?', '65700-? (FPI 65700-89156-6 YN100 1993–94 ?) · hinges 66110-? · latches 66170-? ×2 · chains 66280-? ×2 · stays 65770-? ×2 · locks 65780/65790-? · centre handle 69090-? · top rail 65710-?'),
  },
  'o:rearBumper': {
    tr: 'Arka tampon grubu (5253) bu okumada açılmadı; beklenen PNC 52151 (?). Plaka lambaları tamponun üst kenarında, plaka ön yüzünde (a: lambalar). Modelde 1,7 m krom çubuk ve şasiye iki kol.',
    en: 'The rear bumper group (5253) would not load in this read; expected PNC 52151 (?). The licence lamps sit on its top edge, the plate on its face (a: lights). Drawn as a 1.7 m chrome bar with two arms to the frame.',
    pn: PN('52151-? (grup 5253 okunamadı ?)', '52151-? (group 5253 not read ?)'),
  },
  'o:mudguards': {
    tr: 'Paçalıklar: ön çamurlukların arkasında 76621/76622, kasanın arkasında 76625/76626, braketleri 76645–76648. Fotoğraflarda arka paçalıklarda "4WD" yazısı.',
    en: 'The mud guards: 76621/76622 behind the front fenders, 76625/76626 behind the bed, brackets 76645–76648. The photos show "4WD" lettering on the rear flaps.',
    pn: PN('ön 76621/76622-? · arka 76625/76626-? · braketler 76645–76648-?', 'front 76621/76622-? · rear 76625/76626-? · brackets 76645–76648-?'),
  },
  'o:bedMounts': {
    tr: 'Kasa kendi takozlarıyla şasiye cıvatalanır: EPC\'de bu konfigürasyon için ayrı "Rear Body Mounting" grubu (6558) vardır, sayfa açılmadı — nokta sayısı ve yastık tipi "?". Modelde her yanda üç: kalkıştan önce 0,665\'teki kiriş üstüne braket + yastık, kalkıştan sonra 0,735\'e yastık. Yedek takımlar satılır (Transgold SK1962, kabinle birlikte).',
    en: 'The bed bolts to the frame on its own mounts: the EPC has a separate "Rear Body Mounting" group (6558) for this configuration, which would not load — count and cushion type "?". Drawn as three a side: a bracket plus cushion on the rail\'s top at 0.665 ahead of the kick-up, a cushion on 0.735 behind it. Replacement kits are sold (Transgold SK1962, with the cab\'s).',
    pn: PN('grup 6558 okunamadı ?', 'group 6558 not read ?'),
  },
};
