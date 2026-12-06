// What every propeller shaft part is for, Turkish first and English after, keyed p:<key> with the keys of
// propshaft.js PROP_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (group 3701, both
// figures, 1988-97), read in December 2026; "→" marks a superseded number, "…" a selective range. A pn given as
// {tr, en} carries a word that needs translating. The EPC counts one spider kit for the front shaft and two, later
// three, for the rear; the drawings show two and three joints, which the model follows.
const v = (tr, en) => ({tr, en});
const SPIDER = v('istavroz takımı 04371-35031 → 35050 · kaplar 37402-30021 (kırmızı) / 30011, 4× · segmanlar 90520-26038 … 26046', 'spider kit 04371-35031 → 35050 · cups 37402-30021 (red) / 30011, 4× · snap rings 90520-26038 … 26046');
export const PS_INFO = {
  'p:rFlangeYoke1': {
    tr: 'Arka şaftın ilk flanş çatalı transferin arka çıkış flanşına dört cıvatayla bağlanır; iki kulağı ilk kardan mafsalının istavrozunu taşır. Üç flanş çatalı da aynı parçadır.',
    en: "The rear shaft's first flange yoke bolts to the transfer's rear output flange on four bolts; its two ears carry the first universal joint's cross. All three flange yokes are the same part.",
    pn: '37315-35040',
  },
  'p:uj1': {
    tr: 'Kardan mafsalı iki mil açı yaparken de dönmeyi iletir: istavrozun dört muylusu iğneli rulmanlı kaplar içinde döner, kaplar segmanlarla kulaklarda tutulur. Segman kalınlığı seçmelidir (2.125–2.475 mm, 8 işaret) ve eksenel boşluğu ayarlar; gresörlükten yağlanır.',
    en: "A universal joint carries rotation across an angle between two shafts: the cross's four trunnions turn in needle-bearing cups held in the ears by snap rings. The snap rings come in selective thicknesses (2.125–2.475 mm, 8 marks) to set the end float; a grease nipple feeds it.",
    pn: SPIDER,
  },
  'p:iShaft': {
    tr: 'Ara şaft transferden askı yatağına uzanan ilk parçadır: önde kaynaklı mafsal çatalı, ortada çelik boru, arkada askı yatağının oturduğu ve orta flanşın frezeyle geçtiği mil. Komple olarak satılır.',
    en: 'The intermediate shaft is the first piece, from the transfer to the centre bearing: a welded joint yoke in front, the steel tube, and at the back the stub the centre bearing sits on and the centre flange splines onto. Sold as an assembly.',
    pn: v('37120-35420 → 35410 · komple iki parçalı şaft 37100-35510 → 35500', '37120-35420 → 35410 · complete two-piece shaft 37100-35510 → 35500'),
  },
  'p:cbBearing': {
    tr: 'Askı yatağı kapalı bilyalı rulmandır; ara şaftın arka ucunu taşır ve iki parçalı şaftın ortasını şasiye asar. Milin üzerinde onunla döner, lastik takoz içinde durur. Rulman, takoz ve braket tek parça olarak satılır.',
    en: "The centre support bearing is a sealed ball bearing; it carries the intermediate shaft's rear end and hangs the middle of the two-piece shaft from the frame. It turns on the shaft inside a rubber cushion. Bearing, cushion and bracket come as one assembly.",
    pn: v('37230-35080 → 35100 · pul 90201-26005', '37230-35080 → 35100 · washer 90201-26005'),
  },
  'p:cbCovers': {
    tr: 'İki sac toz kapağı rulmanın iki yanını örter; su ve çamur rulmanın keçelerine ulaşmadan burada durur.',
    en: "Two pressed dust covers shield both sides of the bearing; water and mud stop here before they reach the bearing's seals.",
    pn: v('askı yatağı komplesinin parçası', 'part of the centre bearing assy'),
  },
  'p:cbCushion': {
    tr: 'Lastik takoz rulmanı braket içinde yüzdürür: şaftın küçük açı ve uzunluk değişimlerine izin verir ve titreşimi şasiden ayırır. Takoz çökünce şaft gürültüsü kabine geçer.',
    en: "The rubber cushion floats the bearing in its bracket: it allows the shaft's small angle and length changes and keeps vibration out of the frame. A collapsed cushion lets shaft noise into the cab.",
    pn: v('askı yatağı komplesinin parçası', 'part of the centre bearing assy'),
  },
  'p:cbBracket': {
    tr: 'Çelik braket takozu kucaklar ve iki cıvatayla şasi traversine asılır. Şaft hizası bu braketin konumuyla ayarlanır; yanlış hiza mafsal açılarını eşitsiz yapar ve titreşim verir.',
    en: "The steel bracket cradles the cushion and hangs from the frame crossmember on two bolts. Shaft alignment is set by this bracket's position; misalignment makes the joint angles unequal and brings vibration.",
    pn: v('askı yatağı komplesinin parçası', 'part of the centre bearing assy'),
  },
  'p:cbBolts': {
    tr: 'İki M10 cıvata (50 mm) braketi traverse bağlar.',
    en: 'Two M10 bolts (50 mm) hold the bracket to the crossmember.',
    pn: '90119-10316, 2×',
  },
  'p:cbFlange': {
    tr: 'Orta flanş ara şaftın frezeli ucuna geçer ve M18 somunla sıkılır; arka şaftın flanş çatalı ona dört cıvatayla bağlanır. Somun aynı zamanda askı yatağını mile çeker.',
    en: "The centre flange splines onto the intermediate shaft's stub and is pulled up by an M18 nut; the rear shaft's flange yoke bolts to it on four bolts. The nut also clamps the centre bearing onto the shaft.",
    pn: v('37304-35041 · somun 90179-18009 · pul 90201-18182', '37304-35041 · nut 90179-18009 · washer 90201-18182'),
  },
  'p:rFlangeYoke2': {
    tr: 'Arka şaft parçasının ön flanş çatalı orta flanşa dört cıvatayla bağlanır ve ikinci kardan mafsalını taşır.',
    en: "The rear piece's front flange yoke bolts to the centre flange on four bolts and carries the second universal joint.",
    pn: '37315-35040',
  },
  'p:uj2': {
    tr: 'İkinci kardan mafsalı askı yatağının hemen arkasındadır; şaftın kırılma noktasıdır: ara şaft şasiye bağlı sabit açıda dururken arka parça aksla birlikte yaylanır.',
    en: "The second universal joint sits just behind the centre bearing; it is the shaft's hinge: the intermediate shaft holds a fixed angle on the frame while the rear piece rides with the axle.",
    pn: SPIDER,
  },
  'p:sleeveYoke': {
    tr: 'Kayar mafsal manşonu içi frezeli bir kovandır: arka şaftın frezeli mili içinde kayar. Aks yaylandıkça şaftın gereken uzunluğu değişir; manşon bunu karşılar. Arka şaft için ayrı satılmaz; öndeki manşon aynı parçadır.',
    en: "The sleeve yoke is an internally splined sleeve the rear shaft's splined stub slides in. As the axle rides on its springs the shaft's required length changes; the sleeve takes it up. Not sold separately for the rear shaft; the front shaft's is the same part.",
    pn: v('arka şaft komplesinin parçası (ön: 37302-35050)', 'part of the rear shaft assy (front: 37302-35050)'),
  },
  'p:slipDust': {
    tr: 'Toz kapağı manşonun ağzına vidalıdır ve keçesiyle kayan frezeyi kapatır; freze gresörlükten yağlanır, kuru kalınca kalkışta tok bir ses verir.',
    en: "The dust cover screws onto the sleeve's mouth and, with its seal, closes the sliding splines; a grease nipple feeds them, and dry splines clunk on take-off.",
    pn: v('37305-35020 · gresörlük 96451-00600', '37305-35020 · grease nipple 96451-00600'),
  },
  'p:rShaft': {
    tr: 'Arka şaft parçası: manşonda kayan frezeli mil, çelik boru ve diferansiyel tarafındaki kaynaklı çatal. Yüksek hızda döndüğü için balanslıdır. Komple satılır.',
    en: 'The rear piece: the splined stub that slides in the sleeve, the steel tube and the welded yoke at the differential end. It turns fast, so it is balanced. Sold as an assembly.',
    pn: '37110-35520 → 37110-35250',
  },
  'p:uj3': {
    tr: 'Üçüncü kardan mafsalı arka diferansiyelin mahruti flanşının önündedir; aks yaylandıkça açısı en çok değişen mafsaldır.',
    en: "The third universal joint sits ahead of the rear differential's pinion flange; it is the joint whose angle changes most as the axle moves.",
    pn: SPIDER,
  },
  'p:rFlangeYoke3': {
    tr: 'Arka flanş çatalı şaftın dönmesini mahruti flanşına verir; dört cıvatayla bağlıdır ve sökülürken işaretlenip aynı konumda takılır ki balans bozulmasın.',
    en: "The rear flange yoke hands the shaft's rotation to the pinion flange; four bolts hold it, and it is marked before removal so it goes back in the same position and the balance holds.",
    pn: '37315-35040',
  },
  'p:rFlangeBolts': {
    tr: 'Her flanş birleşiminde dört M10×1.0 cıvata, somun ve pul: transfer flanşında, orta flanşta (27 mm) ve mahruti flanşında. Toplam 12.',
    en: 'Four M10×1.0 bolts, nuts and washers at each flange joint: at the transfer flange, the centre flange (27 mm) and the pinion flange. Twelve in all.',
    pn: v('cıvata 90105-10085 · somun 90179-10059 · pul 90204-10002 → 90560-10H00, 8 + 4', 'bolts 90105-10085 · nuts 90179-10059 · washers 90204-10002 → 90560-10H00, 8 + 4'),
  },
  'p:balanceWeights': {
    tr: 'Fabrikada şaft döndürülerek balanslanır ve gereken yere 2–60 g arası sac ağırlıklar kaynaklanır. Bir ağırlık düşerse şaft hızla titrer.',
    en: 'At the factory the shaft is spun and balanced, and 2–60 g pressed weights are welded where needed. Lose one and the shaft shakes with speed.',
    pn: v('90937-01132 … 90937-01274 (31 seçmeli ağırlık)', '90937-01132 … 90937-01274 (31 selective weights)'),
  },
  'p:fFlangeYoke1': {
    tr: 'Ön şaftın arka flanş çatalı transferin sağ alt ön çıkış flanşına dört cıvatayla bağlanır.',
    en: "The front shaft's rear flange yoke bolts to the transfer's lower-right front output flange on four bolts.",
    pn: '37315-35040',
  },
  'p:fuj1': {
    tr: 'Ön şaftın transfer tarafındaki kardan mafsalı; yapısı arkadakilerle aynıdır.',
    en: "The front shaft's universal joint at the transfer end; the same construction as the rear ones.",
    pn: SPIDER,
  },
  'p:fSleeveYoke': {
    tr: "Ön şaftın kayar mafsalı transfer tarafındadır: manşon ilk mafsalın çatalıyla tek parçadır ve şaftın frezeli mili üzerinde kayar. 2H'de ve poyralar serbestken bütün ön şaft durur.",
    en: "The front shaft's slip joint is at the transfer end: the sleeve is one piece with the first joint's yoke and slides over the shaft's splined stub. In 2H with the hubs free the whole front shaft stands still.",
    pn: '37302-35050',
  },
  'p:fSlipDust': {
    tr: 'Ön manşonun toz kapağı ve keçesi; arkadakiyle aynı parçadır.',
    en: "The front sleeve's dust cover and seal; the same part as the rear's.",
    pn: v('37305-35020 · gresörlük 96451-00600', '37305-35020 · grease nipple 96451-00600'),
  },
  'p:fShaft': {
    tr: "Ön şaft tek parçadır: frezeli mil, boru ve ön diferansiyel tarafındaki kaynaklı çatal. Arka şafttan incedir çünkü yalnız 4H/4L'de yüklenir. Bütün üretim boyunca tek numarayla komple satılır.",
    en: 'The front shaft is one piece: splined stub, tube and the welded yoke at the front differential. Thinner than the rear shaft, as it is loaded only in 4H/4L. Sold complete under one number for the whole run.',
    pn: '37140-35060',
  },
  'p:fuj2': {
    tr: 'Ön şaftın diferansiyel tarafındaki kardan mafsalı; ön aks yaylandıkça açısı değişir.',
    en: "The front shaft's universal joint at the differential; its angle changes as the front axle moves.",
    pn: SPIDER,
  },
  'p:fFlangeYoke2': {
    tr: 'Ön flanş çatalı ön diferansiyelin arkaya bakan mahruti flanşına dört cıvatayla bağlanır. Çizimde şaftla tek parçadır.',
    en: "The front flange yoke bolts to the front differential's rearward-facing pinion flange on four bolts. On the drawing it is integral with the shaft.",
    pn: v('ön şaft komplesinin parçası', 'part of the front shaft assy'),
  },
  'p:fFlangeBolts': {
    tr: 'Ön şaftın iki flanşında dörder M10×1.0 cıvata, somun ve pul.',
    en: "Four M10×1.0 bolts, nuts and washers at each of the front shaft's two flanges.",
    pn: v('cıvata 90105-10085 · somun 90179-10059 · pul 90204-10002 → 90560-10H00, 8×', 'bolts 90105-10085 · nuts 90179-10059 · washers 90204-10002 → 90560-10H00, 8×'),
  },
  'p:fGuard': {
    tr: 'Sac toz muhafazası ön şaftın kayar mafsalını alttan sarar ve bir destekle şasiye bağlıdır; taş ve çamuru frezeden uzak tutar.',
    en: "The sheet-metal dust cover wraps the front shaft's slip joint from below and hangs from the frame on a stay; it keeps stones and mud off the splines.",
    pn: v('37701-35031 · No.2 37713-35021 · destek 37702-35030', '37701-35031 · No.2 37713-35021 · stay 37702-35030'),
  },
};
