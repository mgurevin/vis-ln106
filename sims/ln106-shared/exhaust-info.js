// What every air intake and exhaust part is for, Turkish first and English after, keyed x:<key> with the keys of
// exhaust.js EXHAUST_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106 3L double cab (JDM twin
// LN106-PRMSS and the LHD LN106L-PRMRS where they differ), groups 1703 (air cleaner) and 1702/1740 (exhaust pipe),
// read in December 2026; "→" marks a superseded number, "PNC" a position whose full number was not read. The route
// is read from underside photographs of a JDM double-cab LN106 (front pipe right, cross run behind the transfer,
// muffler left of the propshaft, tail pipe out at the rear left) and agrees with the EPC drawing; the 3L has no
// centre pipe, catalyst or resonator. The pipe diameter is a visual estimate (about 45-50 mm).
const v = (tr, en) => ({tr, en});
export const EX_INFO = {
  'x:airInlet': {
    tr: "Soğuk hava kanalı filtre kutusunun dışa bakan giriş ağzından başlar: kısa hortum No.3 ağzın üzerinden iç çamurluk sacındaki delikten (lastik burçla) çamurluk boşluğuna geçer; orada ara boru ve soğuk hava hortumu tekerlek yuvasının üstünden öne, sol farın arkasındaki aşağı dönük kanal ağzına gider. Güzergah Safari SS106HF snorkel montaj kılavuzundan (iç çamurluk deliği iç duvar üst kenarının 70 mm altında); ağzın tam yeri tahmini (?). Motor bölmesinin sıcak havası yerine dışarıdan serin hava almak dolgu verimini ve gücü artırır; ağız aşağı dönüktür ki yağmur ve sıçrama girmesin.",
    en: "The cool-air duct starts at the cleaner case's outboard-facing inlet snout: the short hose No.3 over the snout passes through a hole in the inner guard (with a rubber grommet) into the fender cavity; there the pipe and the cool-air hose run forward over the wheel well to the down-turned duct mouth behind the left headlight. The route follows the Safari SS106HF snorkel fitting guide (the inner-guard hole 70 mm below the inner wall's top edge); the mouth's exact place is a guess (?). Outside air instead of the engine bay's hot air improves the charge and the power; the mouth turns down so rain and splash stay out.",
    pn: v('kanal 53207-89108 · bağlantı 17805-89106 · soğuk hava hortumu 17882-89122 · boru 17878-89101 · hortum No.3 17883-89107', 'duct 53207-89108 · connector 17805-89106 · cool-air hose 17882-89122 · pipe 17878-89101 · hose No.3 17883-89107'),
  },
  'x:airCleaner': {
    tr: "Yuvarlak, üstten açılır sac hava filtresi kutusu sol iç çamurluğa braketle bağlıdır: hava alttaki girişten gelir, elemanın dışından içine geçer ve kapaktaki çıkış ağzından hortuma gider. Kapak kelebek somun ve yay klipslerle tutulur; eleman buradan değişir. Yeri (sol taraf, motorun arka yarısı hizasında) fotoğraflardan okunmuştur. İhraç LN106R/L bazı pazarlarda yatay silindir kutu kullanır.",
    en: "The round, top-loading pressed-steel air cleaner case brackets to the left inner fender: air enters through the low inlet, passes from outside the element to inside and leaves through the outlet on the cap into the hose. The cap is held by a wing nut and spring clips; the element changes from here. Its place (left side, level with the engine's rear half) is read from photographs. Export LN106R/L trucks in some markets use a horizontal cylindrical housing.",
    pn: v('kutu 17700-54620 (JDM 17700-54480) · kapak 17705-54250', 'case 17700-54620 (JDM 17700-54480) · cap 17705-54250'),
  },
  'x:airElement': {
    tr: "Kağıt eleman halka biçimindedir; hava dıştan içe geçerken tozu tutar. Dizel motor yakıtı değil havayı kısar, bu yüzden tıkanan eleman gücü ve dumanı doğrudan etkiler; kılavuz 40 bin km'de değişim ister.",
    en: "The paper element is a ring; it holds the dust as the air passes from outside to inside. A diesel meters fuel, not air, so a clogged element costs power and makes smoke at once; the manual asks for a change at 40,000 km.",
    pn: v('17801-54060 (yatay kutuda 17801-54080 → 54120)', '17801-54060 (horizontal housing: 17801-54080 → 54120)'),
  },
  'x:airHose': {
    tr: 'Filtre kutusunun yan çıkışından emme manifoldunun ARKA ucundaki giriş dirseğine hava üç parçayla gider: hortum No.1 (bir ucu kalıp dirsek, ortası körüklü, öbür ucu düz; bir LN106 hortumunun satış fotoğrafına göre), ara boru ve kısa hortum No.2. Hortum çıkıştan içe doğru fren merkezinin önünden geçer, sonra dirseğe doğru arkaya döner (LN1xx motor bölmesi fotoğrafları: körüklü hortum kapak kapağının üstünden dirseğe iner). Hortumlar çıkış ağzının, borunun uçlarının ve dirseğin üzerine geçer; dört kelepçe. Körük motorun takozları üzerindeki hareketini alır. Karter havalandırma hortumu dirseğin hemen önünde hortumun üstüne nipelle girer. Snorkel montaj kılavuzu bu hattı tek bir lastik kanal diye anar; EPC üç parça sayar (?).',
    en: 'From the cleaner case\'s side outlet to the inlet elbow on the REAR end of the intake manifold the air runs in three pieces: hose No.1 (a moulded elbow at one end, a bellows in the middle, a straight end; after a sale photograph of an LN106 hose), the pipe and the short hose No.2. The hose goes inboard from the outlet ahead of the brake master cylinder, then turns back toward the elbow (LN1xx engine bay photographs: the corrugated hose comes down over the head cover to the elbow). The hoses slide over the outlet stub, the pipe\'s ends and the elbow; four clamps. The bellows takes up the engine\'s movement on its mounts. The crankcase ventilation hose enters the top of the hose just ahead of the elbow through a nipple. A snorkel fitting guide calls this run one rubber duct; the EPC counts three pieces (?).',
    pn: v('hortum No.1 17881-54350 · boru 17885-54180 · hortum No.2 17882-54340', 'hose No.1 17881-54350 · pipe 17885-54180 · hose No.2 17882-54340'),
  },
  'x:frontPipe': {
    tr: "Ön egzoz borusu manifoldun alt flanşına üç saplama ve contayla bağlanır, debriyaj muhafazasının sağından aşağı iner ve şanzıman ile transfer kutusunun sağ yanı boyunca geriye gider (alt fotoğraf). 3L'de katalizör ve rezonatör yoktur. 08/1994'ten sonra numarası değişir.",
    en: "The front exhaust pipe bolts to the manifold's lower flange on three studs with a gasket, drops down the right of the bell housing and runs back along the right side of the gearbox and transfer case (underside photograph). The 3L has no catalyst or resonator. Its number changes from 08/1994.",
    pn: v('17410-54730 → 54731 (JDM) · ihraç 17410-54721, 08/1994 sonrası 17410-5B190 · manifold contası 90917-06041 · ön braket 17571-54360', '17410-54730 → 54731 (JDM) · export 17410-54721, from 08/1994 17410-5B190 · manifold gasket 90917-06041 · front bracket 17571-54360'),
  },
  'x:crossover': {
    tr: "Ön borunun arka kısmı transfer kutusunun arkasında enine döner, arka şaftın üzerinden sola geçer (bu geçişte örgülü esnek parça motorun ve şanzımanın hareketini alır) ve şaftın solunda iki cıvatalı flanşla kuyruk borusu komplesine eklenir. Alt fotoğraf bu çapraz geçişi gösterir; depo sağda olduğu için susturucu soldadır.",
    en: "The front pipe's rear section turns transversely behind the transfer case, crosses over the rear propshaft to the left (the braided flex section in this run takes up the movement of engine and gearbox) and joins the tail pipe assembly left of the shaft at a two-bolt flange. The underside photograph shows this crossover; with the tank on the right, the muffler is on the left.",
    pn: v('17410 komplesinin parçası · flanş contası 90917-06047 → 06045 · arka braket 17562-54110 + 17572-54060, takozu 94180-40800', 'part of the 17410 assembly · flange gasket 90917-06047 → 06045 · rear bracket 17562-54110 + 17572-54060, cushion 94180-40800'),
  },
  'x:muffler': {
    tr: "Susturucu oval saç gövdeli, içi bölmeli ve delikli borulu bir kutudur: gazın darbeleri bölmelerde genişleyip söner. Sol kuşağın içinde, şafta yakın, arka aksın hemen önünde lastik askılarda sarkar; kuyruk borusuyla tek parçadır (17430). Arka diferansiyel kilitli ve 08/1994 sonrası araçlarda numarası farklıdır.",
    en: "The muffler is an oval sheet-steel box with baffles and perforated tubes inside: the gas pulses expand and die away in its chambers. It hangs on rubber hangers inside the left rail close to the shaft, just ahead of the rear axle, in one piece with the tail pipe (17430). Trucks with the rear differential lock and those from 08/1994 carry a different number.",
    pn: v('17430-5B160 → 5B161 (JDM) · arka dif. kilidi 17430-5B240 · 08/1994 sonrası 17430-5B630 · ihraç 17430-5B500', '17430-5B160 → 5B161 (JDM) · RR diff lock 17430-5B240 · from 08/1994 17430-5B630 · export 17430-5B500'),
  },
  'x:tailPipe': {
    tr: "Kuyruk borusu susturucudan arka aksın üzerinden geçer (aks yaylanırken boruya değmemesi için yukarıda tutulur), yedek lastiğin solundan gider ve sol arka köşede, tamponun altında aşağı-dışa dönük biter (arka fotoğraf). Gaz burada atmosfere çıkar.",
    en: "The tail pipe leaves the muffler, passes over the rear axle (kept high so the axle never touches it on the bump), runs left of the spare wheel and ends under the bumper at the left rear corner, turned down and out (rear photograph). Here the gas leaves to the air.",
    pn: v('17430 komplesi · arka braket 17575-54020 · takoz 17585-71010', '17430 assembly · rear bracket 17575-54020 · cushion 17585-71010'),
  },
  'x:exhaustClamps': {
    tr: "Manifold flanşının üç somunu ve kuyruk borusu flanşının iki yaylı cıvatası boruları birbirine tutar; yaylar boru ısınıp uzarken flanşın sızdırmaz kalmasını sağlar. Susturucu kuyruk borusuyla tek parça olduğu için boyunlarında kelepçe yoktur.",
    en: "The three nuts of the manifold flange and the two spring-loaded bolts of the tail pipe flange hold the pipes together; the springs keep the flange tight as the pipe grows hot. The muffler is one piece with the tail pipe, so its necks carry no clamps.",
    pn: v('manifold somunları 90179-10070 ×3 · flanş cıvataları 90105-10xxx ×2 (okunmadı) · yayları 90501-xxxxx', 'manifold nuts 90179-10070 ×3 · flange bolts 90105-10xxx ×2 (not read) · springs 90501-xxxxx'),
  },
  'x:hangers': {
    tr: "Lastik halkalar şasideki braketlerle borulara kaynaklı pimler arasında asılıdır; boruyu taşır, titreşimi gövdeye geçirmez ve ısı genleşmesine izin verir. Şanzıman yanında ön boru braketi, flanşın arkasında, susturucunun arkasında ve kuyruk borusunda birer askı vardır.",
    en: "Rubber rings hang between brackets on the frame and pins welded to the pipes; they carry the pipe, keep vibration out of the body and let it grow with heat. The front pipe's bracket beside the gearbox, one hanger behind the flange, one behind the muffler and one at the tail pipe.",
    pn: v('askı braketleri 17503-35120, 17563-35020 ×2, 17565-35010 ×2, 17566-35030 · lastikler 17565 (PNC)', 'hanger brackets 17503-35120, 17563-35020 ×2, 17565-35010 ×2, 17566-35030 · rubbers 17565 (PNC)'),
  },
  'x:heatShields': {
    tr: "Isı kalkanları sıcak borunun yanındaki parçaları korur: ön borunun şasi tarafında kuşağı ve hortumları (kalkan No.1), susturucunun üstünde döşeme sacını (ön ve arka döşeme izolatörleri). İnce alüminize sacdır, cıvatalıdır.",
    en: "The heat insulators protect what sits next to the hot pipe: the rail and hoses on the frame side of the front pipe (insulator No.1), the floor pan over the muffler (front and rear floor insulators). Thin aluminised sheet, bolted on.",
    pn: v('ön boru kalkanı No.1 PNC 17551 · döşeme izolatörleri 58151-89116 (ön), 58322-89103 (arka)', 'front pipe insulator No.1 PNC 17551 · floor insulators 58151-89116 (front), 58322-89103 (rear)'),
  },
};
