// What every part is for, Turkish first and English after, shown on the card when a part is clicked. Drivetrain
// parts are keyed as in kin.js PARTS (plus a few more named here); wheel-end parts as front:<key> / rear:<key>
// with the keys of wheelend.js WHEEL_PARTS; the module parts (c:, k:, g:, t:, p:, r:, f:) come from their own info files.
import {GB_INFO} from './gearbox-info.js';
import {TC_INFO} from './transfer-info.js';
import {CL_INFO} from './clutch-info.js';
import {PS_INFO} from './propshaft-info.js';
import {AX_INFO} from './axle-info.js';
import {PD_INFO} from './pedals-info.js';

export const EXTRA_NAMES = {
  idler: {tr: 'Geri vites ara dişlisi', en: 'Reverse idler gear'},
  tieRod: {tr: 'Rot mili', en: 'Tie rod'},
  fan: {tr: 'Fan ve kasnak', en: 'Fan & pulley'},
  body: {tr: 'Karoser (çift kabin)', en: 'Body (double cab)'},
  gear: {tr: 'Vites dişlisi', en: 'Speed gear'},
};
/** a front-axle key ('fPinBearings') reads the rear one's text with the side in its name */
export const frontOf = (key) => (key.length > 1 && key[0] === 'f' && key[1] === key[1].toUpperCase() ? key[1].toLowerCase() + key.slice(2) : null);

const v2 = (tr, en) => ({tr, en});
export const INFO = {
  // ------------------------------------------------------------ engine and clutch
  engine: {
    tr: '2.8 litrelik dört silindirli 3L dizel, yanma basıncını pistonlar üzerinden krank miline dönme hareketi olarak verir. 64 kW ve 178 Nm üretir; aşağıdaki her şeyin kaynağıdır.',
    en: 'The 2.8-litre four-cylinder 3L diesel turns combustion pressure into crankshaft rotation through its pistons. 64 kW and 178 Nm, the source of everything downstream.',
  },
  crank: {
    tr: 'Krank mili pistonların ileri geri hareketini dönmeye çevirir. Arka ucunda volan, ön ucunda kasnak ve fan bulunur; önden bakınca saat yönünde döner.',
    en: 'The crankshaft converts the pistons\' reciprocation into rotation. The flywheel sits on its rear end, the pulley and fan on the front; it turns clockwise seen from the front.',
  },
  piston: {
    tr: 'Pistonlar yanma basıncını alır ve biyeller üzerinden krank muylularını iter. Ateşleme sırası 1-3-4-2; her krank turunda iki silindir güç verir.',
    en: 'The pistons take the combustion pressure and push the crank pins through the connecting rods. Firing order 1-3-4-2; two cylinders fire every crank turn.',
  },
  fan: {
    tr: 'Fan ve kasnak krankla birlikte döner; radyatörden hava çekerek motoru soğutur.',
    en: 'The fan and pulley turn with the crank, drawing air through the radiator to cool the engine.',
  },
  oilPan: {
    tr: 'Yağ karteri motor yağının haznesidir: bloğun altına contayla cıvatalı sac kap, içinde yağ pompasının emiş süzgeci. Yağın tamamı çalışmazken burada toplanır; pompa süzgeçten çeker, soğutucu ve filtreden geçirip yataklara basar.',
    en: "The oil pan is the engine oil's reservoir: a pressed-steel pan bolted under the block on a gasket, the oil pump's pick-up strainer inside. All the oil collects here at rest; the pump draws it through the strainer and pushes it through the cooler and filter to the bearings.",
    pn: v2('12101-54132 · süzgeç 15104-54130 · süzgeç contası 15149-54012', '12101-54132 · strainer 15104-54130 · strainer gasket 15149-54012'),
  },
  oilDrain: {
    tr: 'Boşaltma tapası karterin en alçak noktasındadır; her yağ değişiminde pulu yenilenir.',
    en: "The drain plug sits at the pan's lowest point; its washer is renewed at every oil change.",
    pn: v2('90341-12012 · pul 90430-12027', '90341-12012 · gasket 90430-12027'),
  },
  engineOil: {
    tr: 'Motor yağı: 4×4 için filtreyle 5.3 L, SAE 20W-40 API CD (el kitabından aktarılan değer). Seviye çubuğunun alt ve üst çizgileri arasında tutulur; cam görünümde karterdeki hacim görünür.',
    en: "Engine oil: 5.3 L with filter on the 4WD, SAE 20W-40 API CD (as quoted from the owner's manual). Kept between the dipstick's marks; the glass view shows the volume in the pan.",
    pn: v2('kapasite forum aktarımı, doğrulanmadı', 'capacity quoted via a forum, unverified'),
  },
  dipstick: {
    tr: 'Seviye çubuğu bloğun sol yanındaki kılavuz borudan kartere iner; ucundaki iki çizgi alt ve üst seviyedir. Kılavuz boru bir destekle bloğa bağlıdır. Hangi yanda olduğu modelin varsayımıdır.',
    en: "The level gauge drops through a guide tube on the block's left side into the pan; the two marks at its tip are the low and full levels. A support holds the guide to the block. Its side is the model's assumption.",
    pn: v2('çubuk 15301-54080 · kılavuz 11452-54090 · destek 90929-01203', 'gauge 15301-54080 · guide 11452-54090 · support 90929-01203'),
  },
  oilFiller: {
    tr: 'Dolum kapağı külbütör kapağının üstündedir; contası buharı içeride tutar.',
    en: 'The filler cap sits on the cam cover; its gasket keeps the vapour in.',
    pn: v2('12180-70020 · conta 12195-70010', '12180-70020 · gasket 12195-70010'),
  },
  oilFilter: {
    tr: 'Tam akışlı kartuş filtre soğutucu gövdesindeki brakete rakorla vidalanır; içinde baypas ve çek valfler vardır. Her yağ değişiminde yenilenir.',
    en: 'The full-flow spin-on filter screws onto the union in the bracket on the cooler housing; by-pass and check valves sit inside. Renewed at every oil change.',
    pn: v2('15600-41010 → 90915-40002 · rakor 90404-19011 · braket 15609-54042 · conta 15692-54030 → 54050', '15600-41010 → 90915-40002 · union 90404-19011 · bracket 15609-54042 · gasket 15692-54030 → 54050'),
  },
  oilCooler: {
    tr: 'Su soğutmalı yağ soğutucusu bloğun yanında filtre braketinin altındadır: yağ filtreye giderken soğutma suyuyla ısı değiştirir. İki contayla bloğa, iki hortumla su devresine bağlıdır. Yanı modelin varsayımıdır.',
    en: "The water-cooled oil cooler sits on the block's side under the filter bracket: the oil exchanges heat with the coolant on its way to the filter. Two gaskets to the block, two hoses to the water circuit. Its side is the model's assumption.",
    pn: v2('15710-54050 · contalar 15785-54010, 2×', '15710-54050 · gaskets 15785-54010, 2×'),
  },
  ventHose: {
    tr: 'Karter havalandırma hortumu külbütör kapağındaki ayırıcıdan emme manifolduna gider; karter gazları yanmaya döner. İki kelepçe.',
    en: 'The ventilation hose runs from the separator on the cam cover to the intake manifold; crankcase gases go back to combustion. Two clamps.',
    pn: v2('12261-54100 · kelepçeler 90467-18003, 2×', '12261-54100 · clamps 90467-18003, 2×'),
  },
  clutch: {
    tr: 'Debriyaj motoru şanzımandan ayırıp bağlar: Ø236 disk volan ile baskı plakası arasında sıkışır, göbeği giriş miline frezelidir. Pedal, üst merkez, hidrolik hat, alt merkez, çatal, baskı rulmanı, diyafram parmakları: baskı kalkar, disk serbest kalır. DEBRİYAJ görünümünde 31 parçası tek tek listelenir.',
    en: 'The clutch couples and uncouples engine and gearbox: the Ø236 disc is pinched between flywheel and pressure plate, its hub splined to the input shaft. Pedal, master cylinder, hydraulic line, release cylinder, fork, release bearing, diaphragm fingers: the clamp lifts and the disc runs free. The CLUTCH view lists its 31 parts one by one.',
    pn: v2('disk 31250-35220 → 35222 · baskı 31210-35100 → 35101 · rulman 31230-35060 → 35061', 'disc 31250-35220 → 35222 · cover 31210-35100 → 35101 · bearing 31230-35060 → 35061'),
  },
  gear: {
    tr: 'Ana mildeki vites dişlileri boşta döner ve ara milden sürekli tahrik alır. Seçilen vitesin dişlisi senkromeç bileziğiyle mile kilitlenir; oran, ara mil çifti ile bu çiftin diş sayılarının çarpımıdır.',
    en: 'The speed gears on the mainshaft run free and are driven all the time by the countershaft. The selected gear is locked to the shaft by its synchroniser sleeve; the ratio is the input pair times this pair\'s tooth counts.',
  },
  // ------------------------------------------------------------ gearbox
  gearbox: {
    tr: 'G52 beş ileri bir geri şanzıman motor devrini altı orana böler: 3.928, 2.333, 1.451, 1.000, 0.851 ve geri 4.743. Devri düşürdüğü kadar torku çarpar.',
    en: 'The G52 five-speed gearbox divides engine speed through six ratios: 3.928, 2.333, 1.451, 1.000, 0.851 and reverse 4.743. It multiplies torque by as much as it divides speed.',
  },
  input: {
    tr: 'Giriş mili debriyaj diskiyle döner; ucundaki 18 dişli sabit dişli ara milin 30 dişlisini sürer. 4. viteste 3-4 bileziği onu doğrudan ana mile kilitler: oran 1.000.',
    en: 'The input shaft turns with the clutch disc; its 18-tooth gear drives the countershaft\'s 30-tooth gear. In 4th the 3-4 sleeve locks it straight to the mainshaft: ratio 1.000.',
  },
  counter: {
    tr: 'Ara mil (layşaft) giriş dişlisinden 30/18 oranında ters yönde döner. Üzerindeki dişliler sabittir ve ana mildeki boşta dönen dişlileri her zaman döndürür; sabit kavramalı kutu budur.',
    en: 'The countershaft turns the opposite way at 30/18 from the input gear. Its gears are fixed and keep the free gears on the mainshaft turning at all times; that is what constant mesh means.',
  },
  main: {
    tr: 'Ana mil şanzımanın çıkışıdır. Senkromeç bileziği hangi dişliyi kilitlerse o oranda döner, arkasında transfer kutusunun giriş dişlisini taşır.',
    en: 'The mainshaft is the gearbox output. It turns at whichever ratio the synchroniser sleeve locks and carries the transfer case\'s input gear at its tail.',
  },
  synchro: {
    tr: 'Senkromeç bileziği ana mile frezelidir. Çatal onu kaydırınca pirinç halka önce dişlinin hızını mile eşitler, sonra bilezik dişlinin köpek dişlerine geçer ve o dişliyi mile kilitler. Üç bilezik: 1-2, 3-4, 5-R.',
    en: 'The synchroniser sleeve is splined to the mainshaft. When the fork slides it, the brass ring first matches the gear\'s speed to the shaft, then the sleeve rides onto the gear\'s dog teeth and locks it to the shaft. Three sleeves: 1-2, 3-4, 5-R.',
  },
  idler: {
    tr: 'Geri vites ara dişlisi ara mil ile ana mil arasına girer ve dönüş yönünü ters çevirir; geri viteste tekerlekler bu yüzden geri döner.',
    en: 'The reverse idler sits between countershaft and mainshaft and reverses the direction of rotation; that is why the wheels turn backwards in reverse.',
  },
  // ------------------------------------------------------------ transfer
  transfer: {
    tr: 'RF1A transfer kutusu şanzıman çıkışını arka şafta ve seçilirse ön şafta dağıtır; 2.277 oranlı arazi (düşük) kademesi de buradadır. Dişli tahriklidir, zinciri yoktur; yağı şanzımandan ayrıdır. Tek kolla 2H / 4H / N / 4L. TRANSFER görünümünde 58 parçası tek tek listelenir.',
    en: 'The RF1A transfer case splits the gearbox output to the rear shaft and, when selected, the front; the 2.277 low range lives here. Gear-driven, no chain; its oil is separate from the gearbox. One lever: 2H / 4H / N / 4L. The TRANSFER view lists its 58 parts one by one.',
    pn: v2('36100-35330 → -35331 · PTO ağızlı 36100-35370 → -35371 · conta takımı 04362-35040 → -35041', '36100-35330 → -35331 · with PTO mouth 36100-35370 → -35371 · gasket kit 04362-35040 → -35041'),
  },
  // ------------------------------------------------------------ shafts
  rearProp: {
    tr: 'Arka şaft transfer çıkışını arka diferansiyel mahrutisine taşır. Çift kabinde iki parçalıdır: ara şaft askı yatağıyla şasi traversine asılır, arka parça kayar mafsalla uzar kısalır; üç kardan mafsalı. ŞAFTLAR görünümünde iki şaftın 27 parçası listelenir.',
    en: 'The rear propeller shaft carries the transfer output to the rear pinion. On the double cab it is two pieces: the intermediate shaft hangs from a frame crossmember on the centre bearing, the rear piece lengthens and shortens on its slip joint; three universal joints. The PROP SHAFTS view lists the two shafts\' 27 parts.',
    pn: '37100-35510 → 37100-35500',
  },
  frontProp: {
    tr: "Ön şaft transfer kutusunun sağ alt çıkışından ön diferansiyele gider; kayar mafsalı transfer tarafındadır. 2H'de ve poyralar serbestken durur; poyralar kilitliyse tekerlekler onu geri döndürür.",
    en: "The front propeller shaft runs from the transfer's lower-right output to the front differential; its slip joint is at the transfer end. In 2H with free hubs it stands still; with the hubs locked the wheels back-drive it.",
    pn: '37140-35060',
  },
  // ------------------------------------------------------------ axles
  rearDiff: {
    tr: 'Arka diferansiyel mahruti ve ayna dişliyle son küçültmeyi yapar: 41:9 = 4.556 (EPC; bu araç için 4.300 listelenmez). Virajda dış teker daha hızlı dönmelidir; istavroz dişlileri bu farka izin verir. Taşıyıcı (üçüncü parça) banjonun ön ağzına on somunla oturur. ARKA AKS görünümünde 30 parçası listelenir.',
    en: "The rear differential makes the final reduction through pinion and ring gear: 41:9 = 4.556 (EPC; no 4.300 is listed for this vehicle). In a bend the outer wheel must turn faster; the spider gears allow the difference. The carrier (third member) sits in the banjo's front mouth on ten nuts. The REAR AXLE view lists its 30 parts.",
    pn: v2('taşıyıcı komple 41110-35222 → 3D260 · kovan 42110-35410', 'carrier assy 41110-35222 → 3D260 · housing 42110-35410'),
  },
  frontDiff: {
    tr: 'Ön diferansiyel arkadakiyle aynı 8 inç 41:9 taşıyıcıyı ters çevrilmiş kullanır: mahruti arkadan girer, ayna dişli solda kalır. Sağa kaymış olduğu için sol iç aks mili uzundur. ÖN AKS görünümünde 33 parçası listelenir.',
    en: 'The front differential uses the same 8-inch 41:9 carrier as the rear, turned round: the pinion enters from behind and the ring gear sits on the left. Offset to the right, so the left inner axle shaft is the long one. The FRONT AXLE view lists its 33 parts.',
    pn: v2('taşıyıcı komple 41110-35222 → 3D260 · kovan 43110-35050 (sağdan direksiyon)', 'carrier assy 41110-35222 → 3D260 · housing 43110-35050 (RHD)'),
  },
  tieRod: {
    tr: 'Rot mili iki aks başını birbirine bağlar: direksiyon kutusu birini çevirince ikisi birlikte döner.',
    en: 'The tie rod links the two knuckles: when the steering box turns one, both turn together.',
  },
  leaf: {
    tr: 'Yaprak yaylar aksı şasiye bağlar ve yükü taşır. Aks ile şasi arasındaki mesafe değiştikçe kardan açıları ve kayar mafsal uzunluğu değişir.',
    en: 'The leaf springs hang the axle from the frame and carry the load. As the axle-to-frame distance changes, so do the U-joint angles and the slip yoke\'s length.',
  },
  frame: {
    tr: 'Merdiven şasi: iki boyuna kiriş ve traversler. Motor, şanzıman, askı yatağı ve yaylar buna bağlanır; kabin ve kasa üzerine oturur.',
    en: 'The ladder frame: two side rails and crossmembers. Engine, gearbox, centre bearing and springs mount to it; the cab and bed sit on top.',
  },
  body: {
    tr: 'Çift kabin karoseri ve kasa şasinin üzerine oturur; dört kapı, 2840 mm dingil mesafesi.',
    en: 'The double-cab body and bed sit on the frame; four doors, 2,840 mm wheelbase.',
  },
  hub: {tr: 'Tekere tıklayın: teker ucu parça parça açılır.', en: 'Click the wheel: the wheel end opens part by part.'},
  tyre: {tr: 'Tekere tıklayın: teker ucu parça parça açılır.', en: 'Click the wheel: the wheel end opens part by part.'},
  knuckle: {tr: 'Aks başı; ayrıntı için ön tekere tıklayın.', en: 'The steering knuckle; click a front wheel for the detail.'},
  cv: {tr: 'Birfield mafsalı; ayrıntı için ön tekere tıklayın.', en: 'The Birfield joint; click a front wheel for the detail.'},

  // ------------------------------------------------------------ front wheel end
  'front:axleInner': {
    tr: 'İç aks mili diferansiyelden gelir ve aks başı küresinin içinde Birfield mafsalının yıldızına frezelidir (27 freze). Tekerin direksiyonla dönmesinden etkilenmez.',
    en: 'The inner axle shaft comes from the differential and is splined (27 splines) to the Birfield\'s star inside the swivel ball. It is unaffected by the wheel steering.',
  },
  'front:birfield': {
    pn: '43405-60015 (mafsal + aks ucu · joint with stub)',
    tr: 'Birfield (Rzeppa) sabit hızlı mafsal: iç yıldız, altı bilye, kafes ve çan. Tekerlek 30° dönmüşken bile dönmeyi sarsıntısız iletir; dönme merkezi kingpin ekseni üzerindedir.',
    en: 'The Birfield (Rzeppa) constant-velocity joint: inner star, six balls, cage and bell. It transmits rotation smoothly even with the wheel steered 30°; its centre sits on the kingpin axis.',
  },
  'front:ball': {
    tr: 'Aks başı küresi ön aks kovanının ucudur. Aks başı bu kürenin üzerinde kingpin yataklarıyla döner; kürenin içi yağ doludur ve keçeyle kapatılır.',
    en: 'The swivel ball is the end of the front axle housing. The knuckle turns on this ball on its kingpin bearings; the ball is full of grease and sealed by a felt.',
  },
  'front:knucklePlug': {
    pn: '90345-53020 (her aks başında 1 · 1 per knuckle)',
    tr: 'Aks başı gres tapası aks başı gövdesinin üstündedir; küre buradan molibden disülfürlü gresle doldurulur. Burada yağ değil gres çalışır.',
    en: 'The knuckle grease plug sits on top of the knuckle housing; the swivel is filled with molybdenum-disulphide grease through it. Grease, not oil, works in here.',
  },
  'front:grease': {
    pn: 'MoS₂ lityum gres · MoS₂ lithium grease',
    tr: 'Küre dolgusu: Birfield mafsalı ve kingpin yatakları bu gres içinde çalışır; diferansiyel yağından boru ucundaki keçe ayırır. Gresin su alıp grileşmesi keçelerin bittiğini söyler.',
    en: "The swivel's grease charge: the Birfield joint and the kingpin bearings run in it; the seal at the tube end keeps the differential oil apart. Grey, watery grease says the seals are gone.",
  },
  'front:kingpin': {
    pn: '90366-17001 / 90366-17007 · Koyo HR30303J (TR0305C)',
    tr: 'Kingpin konik makaralı yatakları (17×47) kürenin üstünde ve altında dikey bir eksen oluşturur; aks başı direksiyon açısını bu eksende alır. Ön yükleri şimlerle ayarlanır.',
    en: 'The kingpin tapered-roller bearings (17×47) sit above and below the ball on a vertical axis; the knuckle takes its steering angle about it. Their preload is set with shims.',
  },
  'front:knuckle': {
    tr: 'Aks başı (knuckle) kürenin üzerinde döner, mil ucunu ve kaliperi taşır. Üstündeki rot kolu rot başı üzerinden direksiyondan hareket alır.',
    en: 'The steering knuckle turns on the ball and carries the spindle and the caliper. The steering arm on top takes its motion from the steering through the tie rod end.',
  },
  'front:spindle': {
    pn: '43401-60012 (teyit edin · verify by VIN)',
    tr: 'Mil ucu (spindle) aks başına cıvatalı, dönmeyen içi boş bir akstır: dışında poyra rulmanları döner, içinden aks mili ucu geçer. Tekerin ağırlığı buradan aks başına iner.',
    en: 'The spindle is a hollow, non-rotating stub bolted to the knuckle: the hub bearings turn on its outside, the axle stub passes through its bore. The wheel\'s weight comes down through it.',
  },
  'front:shield': {
    tr: 'Toz sacı diskin iç yüzünü çamur ve taştan korur ve kaliper bölgesine su sıçramasını azaltır.',
    en: 'The dust shield keeps mud and stones off the disc\'s inner face and reduces water splashing onto the caliper.',
  },
  'front:seal': {
    tr: 'Keçe poyranın iç ucunu kapatır: rulman gresini içeride, su ve çamuru dışarıda tutar.',
    en: 'The oil seal closes the inner end of the hub: it keeps the bearing grease in and water and mud out.',
  },
  'front:bearingIn': {
    pn: '90368-49084 · Koyo JLM104948 / JLM104910',
    tr: 'İç konik makaralı rulman (50×82×21.5) poyranın arka yatağıdır. Konik olduğu için hem düşey yükü hem de virajdaki yanal kuvveti taşır; dış rulmanla birlikte somunla ön yüklenir.',
    en: 'The inner tapered-roller bearing (50×82×21.5) is the hub\'s rear bearing. Being tapered it carries the vertical load and the side force in a bend; with the outer bearing it is preloaded by the nut.',
  },
  'front:hub': {
    pn: '43502-60020 (9/1988-8/1991) · bijon · stud 90942-02052',
    tr: 'Poyra iki rulman üzerinde mil ucunda döner. Flanşındaki altı bijon (6×139.7) jantı, arka yüzü fren diskini, dış burnu kilitli poyrayı taşır. Kilit serbestken aks dönmez ama poyra döner.',
    en: 'The hub turns on the spindle on its two bearings. Its flange\'s six studs (6×139.7) carry the rim, its rear face the disc, its outer snout the locking hub. With the lock free the axle stands still while the hub turns.',
  },
  'front:disc': {
    pn: 'OE: EPC (şasi no ile) · muadil · aftermarket: Bendix / DBA 302 mm',
    tr: 'Havalı fren diski Ø302 × 20 mm, poyraya cıvatalıdır ve tekerle döner. İki plaka arasındaki kanatçıklar hava çekerek ısıyı atar; balatalar iki yüzünü sıkınca aracı yavaşlatır. Aşınma sınırı 19 mm.',
    en: 'The ventilated brake disc, Ø302 × 20 mm, is bolted to the hub and turns with the wheel. Vanes between its two plates pump air to shed heat; the pads clamping its faces slow the truck. Wear limit 19 mm.',
  },
  'front:pads': {
    pn: 'muadil · aftermarket: Bendix DB1149 ailesi · family',
    tr: 'Fren balataları çelik sırt üzerine sürtünme malzemesidir, diskin iki yanında durur. Pedala basılınca pistonlar onları diske bastırır; hareket enerjisi ısıya dönüşür. FREN düğmesi bunu gösterir.',
    en: 'The brake pads are friction material on a steel backing, one each side of the disc. Pressing the pedal, the pistons squeeze them onto the disc; motion becomes heat. The FREN button shows it.',
  },
  'front:caliper': {
    pn: '47730-35080 (sağ · RH) / 47750-35080 (sol · LH)',
    tr: 'Sabit kaliper aks başına cıvatalıdır ve diski kavrar; her yanda iki adet Ø43 mm piston vardır. Hidrolik basınç dört pistonu birden iter, balatalar diski iki taraftan eşit sıkar.',
    en: 'The fixed caliper is bolted to the knuckle and straddles the disc, with two Ø43 mm pistons on each side. Hydraulic pressure pushes all four, so the pads clamp the disc equally from both sides.',
  },
  'front:bearingOut': {
    pn: '90368-45087 · Koyo LM102949 / LM102910',
    tr: 'Dış konik makaralı rulman (45×73×19.5) poyranın ön yatağıdır; içle birlikte iki konik yatak tekerin her yöndeki yükünü mil ucuna aktarır.',
    en: 'The outer tapered-roller bearing (45×73×19.5) is the hub\'s front bearing; together the two tapered bearings pass the wheel\'s loads in every direction to the spindle.',
  },
  'front:hubNut': {
    pn: 'ayar ve kilit somunu · adjusting & lock nut 43521-60011 ×2, yıldız pul · star washer 90215-42025, tırnaklı pul · claw washer 90214-42030',
    tr: 'Somun takımı rulman ön yükünü ayarlar: 54 mm ayar somunu sıkılıp geri bırakılır, yıldız kilit pulu takılır, kilit somunu üstüne sıkılır ve pulun tırnakları her iki somuna kıvrılır. Çok sıkı ısınır, gevşek ise teker sallanır.',
    en: 'The nut stack sets the bearing preload: the 54 mm adjusting nut is tightened and backed off, the star lock washer goes on, the lock nut is tightened over it and the washer\'s tabs are bent onto both nuts. Too tight runs hot, too loose and the wheel rocks.',
  },
  'front:stub': {
    pn: '43405-60015 ile birlikte · comes with the Birfield assembly',
    tr: 'Aks mili ucu Birfield çanının devamıdır, mil ucunun içinden geçer ve ucundaki 30 freze kilitli poyranın iç göbeğini taşır. Tekerin tahrik yolu buradan geçer.',
    en: 'The axle stub continues from the Birfield bell, passes through the spindle and carries the locking hub\'s inner hub on its 30 splines at the end. The wheel\'s drive path runs through it.',
  },
  'front:lockInner': {
    tr: 'İç göbek aks mili ucunun frezesine oturur ve bir segmanla tutulur; dış yüzü dişlidir. Kavrama bileziği bu dişlere geçince aks ile poyra birleşir.',
    en: 'The inner hub sits on the axle stub\'s splines and is held by a snap ring; its outside is toothed. When the clutch ring slides onto these teeth, axle and hub become one.',
  },
  'front:lockRing': {
    pn: 'Aisin poyra takımının parçası · part of the Aisin hub kit',
    tr: 'Kavrama bileziği kilitli poyranın asıl parçasıdır: dış dişleri her zaman gövdenin iç dişlerindedir. LOCK\'ta içeri kayar ve iç göbeğin dişlerini de kavrar, poyra aksla döner; FREE\'de geri çekilir ve ön aks tekerden ayrılır.',
    en: 'The clutch ring is the working part of the locking hub: its external teeth always sit in the body\'s internal teeth. In LOCK it slides inboard to engage the inner hub\'s teeth too, so the hub turns with the axle; in FREE it withdraws and the front axle is disconnected from the wheel.',
  },
  'front:lockSpring': {
    tr: 'Baskı yayı kavrama bileziğini FREE konumuna geri iter; kadran çevrilince kam yaya karşı bileziği içeri bastırır. Dişler diş üstüne gelirse yay bekler, teker biraz dönünce bilezik oturur.',
    en: 'The compression spring pushes the clutch ring back to FREE; turning the dial, the cam presses the ring inboard against it. If tooth meets tooth the spring waits, and the ring drops in once the wheel turns a little.',
  },
  'front:lockBody': {
    pn: 'Aisin manuel poyra takımı, 30 freze, 6 cıvata · Aisin manual hub kit, 30-spline, 6-bolt (EPC: şasi no ile · by VIN)',
    tr: 'Kilitli poyra gövdesi poyranın burnuna altı konik pul ve somunla bağlıdır, yani tekerle döner. İç dişleri kavrama bileziğini taşır; gövde-bilezik-iç göbek zinciri kilidi oluşturur.',
    en: 'The locking hub body bolts to the hub\'s snout with six cone washers and nuts, so it turns with the wheel. Its internal teeth carry the clutch ring; body, ring and inner hub form the lock.',
  },
  'front:dial': {
    pn: 'Aisin poyra takımının parçası · part of the Aisin hub kit',
    tr: 'Kapak altı M6 cıvatayla gövdeye bağlıdır ve kumanda kadranını taşır. Kadran çeyrek tur çevrilince içindeki kam bileziği iter: FREE ↔ LOCK. Bilyalı tespit kadranı konumda tutar.',
    en: 'The cover bolts to the body with six M6 bolts and carries the control handle. A quarter turn of the dial drives its cam against the ring: FREE ↔ LOCK. A ball detent holds the dial in position.',
  },
  'front:rim': {
    tr: 'Çelik jant 16 × 6 inç, altı bijonla poyra flanşına oturur. Lastiğin topuklarını taşır; iç çapı 406 mm.',
    en: 'The 16 × 6-inch steel rim sits on the hub flange on six studs. It carries the tyre\'s beads; 406 mm bore.',
  },
  'front:nuts': {
    tr: 'Altı bijon somunu jantı poyra flanşına sıkar. Konik oturma yüzeyi jantı merkezler.',
    en: 'Six wheel nuts clamp the rim to the hub flange. Their conical seats centre the rim.',
  },
  'front:tyre': {
    pn: '205R16C 8PR (örn. · e.g. Bridgestone, Lassa) · jant · rim 16×6 6×139.7',
    tr: 'Lastik 205R16: yuvarlanma çapı 735 mm, çevresi 2.31 m. Her turda aracı 2.31 m ilerletir; hız göstergesi de bu çevreden hesaplanır.',
    en: 'The 205R16 tyre: rolling diameter 735 mm, circumference 2.31 m. Every turn moves the truck 2.31 m; the speed readout comes from that circumference.',
  },

  'front:spindleBolts': {
    pn: 'EPC (şasi no ile) · by VIN',
    tr: 'Altı cıvata mil ucunu ve toz sacını aks başına bağlar. Mil ucu sökülünce aks mili ucu ve Birfield dışarı alınabilir.',
    en: 'Six bolts hold the spindle and the dust shield to the knuckle. With the spindle off, the axle stub and Birfield can come out.',
  },
  'front:calBolts': {
    pn: 'EPC (şasi no ile) · by VIN',
    tr: 'İki cıvata kaliperi aks başının kulaklarına bağlar; balata değişiminde çoğu zaman yalnızca balata pimleri sökülür, bu cıvatalar kaliper sökümünde açılır.',
    en: 'Two bolts hold the caliper to the knuckle\'s ears; a pad change usually needs only the pad pins, these bolts come out to remove the caliper.',
  },
  'front:snapRing': {
    pn: 'EPC (şasi no ile) · by VIN',
    tr: 'Aks ucu segmanı iç göbeği aks mili ucunda tutar; boşluğu 0.2 mm\'den az olmalı, gerekirse kalınlık şimiyle ayarlanır.',
    en: 'The axle shaft snap ring holds the inner hub on the axle stub; its clearance should be under 0.2 mm, adjusted with a thickness shim if needed.',
  },
  'front:lockNuts': {
    pn: 'konik pul ve somun ×6 · cone washers & nuts ×6 (EPC)',
    tr: 'Altı konik pul ve somun kilitli poyra gövdesini poyranın saplamalarına çeker (31 N·m). Konik pullar gövdeyi merkezler; sökerken somunun üstüne vurup pulu gevşetmek gerekir.',
    en: 'Six cone washers and nuts pull the locking hub body onto the hub\'s studs (31 N·m). The cone washers centre the body; to remove, tap the nut to free the washer.',
  },
  'front:coverBolts': {
    pn: 'M6 ×6 (EPC)',
    tr: 'Altı M6 cıvata kapağı ve kadranı gövdeye bağlar (10 N·m); arada yıldız conta vardır. Poyra kilidini sökmeden önce açılan ilk parçadır.',
    en: 'Six M6 bolts hold the cover and dial to the body (10 N·m), with a star gasket between. The first thing undone when the locking hub comes apart.',
  },
  'rear:plateNuts': {
    pn: 'EPC (şasi no ile) · by VIN',
    tr: 'Dört somun tutucu plakayı ve fren tablasını kovan flanşına çeker. Bu dört somun sökülünce aks mili rulmanıyla birlikte dışarı çekilir.',
    en: 'Four nuts pull the retainer plate and the backing plate onto the housing flange. With these four off, the axle shaft pulls out with its bearing.',
  },
  'front:ballSeal': {
    pn: 'keçe takımı · seal kit (keçe, lastik, sac · felt, rubber, steel) + 8 cıvata · bolts: EPC',
    tr: 'Küre keçe takımı aks başının arka ağzını kürenin üzerinde kapatır: içte keçe, ortada lastik dudak, dışta sac tutucu, sekiz cıvatayla. Kürenin yağını içeride, çamuru dışarıda tutar; aşınınca küre paslanır ve kingpin gıcırdar.',
    en: 'The swivel ball seal set closes the knuckle\'s rear mouth on the ball: felt inside, a rubber lip in the middle, a steel retainer outside, with eight bolts. It keeps the ball\'s grease in and mud out; worn, the ball rusts and the kingpins squeak.',
  },
  'front:kpShims': {
    pn: 'şim takımı · shim set (0.1-0.5 mm): EPC',
    tr: 'Kingpin kapaklarının altındaki şimler yatakların ön yükünü ve aks başının yüksekliğini ayarlar; kapak contaları yağ sızıntısını keser. Yatak değişiminde şimler yeniden hesaplanır.',
    en: 'The shims under the kingpin caps set the bearing preload and the knuckle\'s height; the cap gaskets stop oil weeping. Shims are re-figured whenever the bearings are renewed.',
  },
  'front:spindleBush': {
    pn: 'burç · bushing 43 mm, keçe · seal, basınç pulu · thrust washer: EPC',
    tr: 'Mil ucunun içinde bronz bir burç aks mili ucunu taşır, keçe gresi tutar, basınç pulu Birfield çanının mil ucuna sürtmesini önler. Burç aşınırsa aks ucu titrer ve keçe akar.',
    en: 'Inside the spindle a bronze bushing carries the axle stub, a seal keeps the grease and a thrust washer stops the Birfield bell rubbing the spindle. A worn bushing lets the stub wobble and the seal leak.',
  },
  'front:discBolts': {
    pn: 'EPC (şasi no ile) · by VIN',
    tr: 'Altı cıvata fren diskini poyranın arka yüzüne çeker; disk poyra sökülmeden değişmez. Montajda yıldız sırayla sıkılır ki disk salgı yapmasın.',
    en: 'Six bolts hold the brake disc to the back of the hub; the disc does not come off without the hub. Tightened in a star pattern so the disc runs true.',
  },
  'front:padPins': {
    pn: 'pim takımı · pin kit (2 pim, yay, şimler · 2 pins, spring, shims): EPC / muadil',
    tr: 'İki pim balataları kaliperde tutar; yay balataları titretmez, şimler fren gıcırtısını keser. Balata değişiminde pimler çekilir, balatalar yukarı alınır.',
    en: 'Two pins hold the pads in the caliper; the spring stops them rattling, the shims cut brake squeal. For a pad change the pins are pulled and the pads lift out.',
  },
  'front:calSeals': {
    pn: 'kaliper tamir takımı · caliper seal kit (4 keçe, 4 körük · 4 seals, 4 boots), hava alma vidası · bleeder: EPC / muadil',
    tr: 'Her pistonun bir kare kesitli keçesi (basıncı tutar ve pistonu geri çeker) ve bir toz körüğü vardır; hava alma vidası sistemdeki havayı atmak içindir. Körük yırtılırsa piston paslanır ve kaliper sıkışır.',
    en: 'Each piston has a square-section seal (holds pressure and retracts the piston) and a dust boot; the bleeder screw lets air out of the system. A torn boot rusts the piston and the caliper sticks.',
  },
  'front:lockGasket': {
    pn: 'gövde contası · body gasket, kapak yıldız contası · cover star gasket: Aisin takımı · kit',
    tr: 'İki conta kilitli poyrayı sızdırmaz yapar: gövde ile poyra flanşı arasında düz conta, kapak ile gövde arasında yıldız conta. Her sökümde yenilenir; yoksa su girer ve kilit tutukluk yapar.',
    en: 'Two gaskets seal the locking hub: a flat one between body and hub flange, a star gasket between cover and body. Renewed at every strip; without them water gets in and the lock sticks.',
  },
  'rear:outerSeal': {
    pn: 'dış keçe · outer seal: EPC (rulman takımıyla · with the bearing kit)',
    tr: 'Dış keçe tutucu plakanın içinde tutucu bileziğin üzerinde çalışır; rulman gresini içeride, su ve tozu dışarıda tutar. İç keçeyle birlikte rulman takımının parçasıdır.',
    en: 'The outer seal sits in the retainer plate and runs on the retainer collar; it keeps the bearing grease in and water and dust out. With the inner seal it is part of the bearing kit.',
  },
  'rear:bpGasket': {
    pn: 'EPC (şasi no ile) · by VIN',
    tr: 'Fren tablası ile kovan flanşı arasındaki conta diferansiyel yağının fren tarafına sızmasını önler; plaka her söküldüğünde yenilenir.',
    en: 'The gasket between the backing plate and the housing flange keeps differential oil out of the brakes; renewed whenever the plate comes off.',
  },
  'rear:holdDown': {
    pn: 'tutma pimi takımı · hold-down kit (pim, yay, kapak · pin, spring, cup) ×2: EPC / muadil',
    tr: 'Her pabucu tablaya bir pim, bir yay ve bir kapak tutar: pabuç tablaya yaslı kalır ama açılıp kapanabilir. Pabuç değişiminde kapak bastırılıp çeyrek tur çevrilerek çıkarılır.',
    en: 'A pin, a spring and a cup hold each shoe against the plate: the shoe stays flat yet can move out and back. For a shoe change the cup is pressed in and turned a quarter to release.',
  },
  'rear:wcSeals': {
    pn: 'fren merkezi tamir takımı · wheel cylinder kit (2 lastik, 2 körük · 2 cups, 2 boots), hava alma vidası · bleeder: EPC / muadil',
    tr: 'İki lastik (kap) pistonların arkasında hidrolik basıncı tutar, iki körük toz ve suyu dışarıda bırakır; hava alma vidası üsttedir. Lastik eskiyince fren hidroliği pabuçlara sızar ve pedal yumuşar.',
    en: 'Two rubber cups hold the hydraulic pressure behind the pistons, two boots keep dust and water out; the bleeder screw is on top. A tired cup leaks fluid onto the shoes and the pedal goes soft.',
  },
  // ------------------------------------------------------------ rear wheel end
  'rear:axleShaft': {
    tr: 'Yarı yüzer aks mili diferansiyel aks dişlisinden tekere kadar uzanır: hem torku taşır hem de ucundaki rulmanla tekerin yükünü. Kırılırsa teker gövdeyle birlikte çıkabilir; bu yüzden ağır kamyonlarda tam yüzer aks kullanılır.',
    en: 'The semi-floating axle shaft runs from the differential side gear to the wheel: it carries the torque and, on the bearing at its end, the wheel\'s load too. If it breaks the wheel can leave with it, which is why heavy trucks use full-floating axles.',
  },
  'rear:seal': {
    tr: 'Keçe aks mili ile kovan arasında diferansiyel yağını içeride tutar ve fren tablasına yağ sızmasını önler; yağlı balata fren tutmaz.',
    en: 'The oil seal between shaft and housing keeps the differential oil in and off the brake backing plate; an oily lining will not brake.',
  },
  'rear:housing': {
    tr: 'Aks kovanı flanşı kovanın kaynaklı ucudur; fren tablası ve rulman tutucu plaka dört cıvatayla buraya bağlanır.',
    en: 'The housing end flange is the welded end of the axle tube; the backing plate and the bearing retainer plate bolt to it with four bolts.',
  },
  'rear:bearing': {
    pn: '90363-40020 · Koyo 6308-2RS C3',
    tr: 'Bilyalı rulman (40×90×23, 6308 tipi) aks milinin üzerine preslidir ve kovanın içinde oturur: tekerin düşey yükü ve virajdaki yanal kuvvet buradan kovana geçer.',
    en: 'The ball bearing (40×90×23, a 6308) is pressed onto the shaft and sits in the housing: the wheel\'s vertical load and the side force in a bend pass through it into the housing.',
  },
  'rear:collar': {
    pn: 'bilezik · collar 42423-20010 · segman · snap ring 90520-36045',
    tr: 'Tutucu bilezik rulmanın arkasına sıkı geçmeyle preslenir ve rulmanı mil üzerinde tutar; aynı zamanda keçenin çalıştığı yüzeydir. Sökmek için kesilir ya da yarılır.',
    en: 'The retainer collar is pressed on behind the bearing with an interference fit and holds the bearing on the shaft; it is also the surface the oil seal runs on. It is cut or split to remove.',
  },
  'rear:retainer': {
    tr: 'Tutucu plaka rulmanın dış bileziğini kovanda tutar; fren tablasıyla birlikte kovan flanşına cıvatalıdır. Mil dışarı bu plaka sökülünce çekilir.',
    en: 'The retainer plate holds the bearing\'s outer race in the housing; it bolts to the housing flange together with the backing plate. The shaft is pulled out once this plate is unbolted.',
  },
  'rear:backing': {
    tr: 'Fren tablası dönmeyen çelik bir plakadır: pabuçlar, fren merkezi, yaylar ve el freni kolu üzerine takılıdır. Frenleme torkunu kovana iletir.',
    en: 'The backing plate is a fixed steel plate: shoes, wheel cylinder, springs and hand-brake lever all mount on it. It passes the braking torque into the housing.',
  },
  'rear:shoes': {
    pn: 'muadil · aftermarket: Protex / Bendix 295 × 50',
    tr: 'İki pabuç (295 × 50 balata) kampananın içinde durur. Fren merkezi üstten ikisini açar; öncü pabuç dönüşle birlikte kampanaya kendini sıkıştırır, izleyici pabuç daha az tutar. Balata 6 mm\'den 1 mm\'ye aşınabilir.',
    en: 'Two shoes (295 × 50 linings) sit inside the drum. The wheel cylinder spreads them from the top; the leading shoe wedges itself into the drum with the rotation, the trailing one grips less. The lining wears from 6 mm down to 1 mm.',
  },
  'rear:cylinder': {
    pn: 'muadil · aftermarket: LPR 22.2 mm (sol = sağ · LH = RH)',
    tr: 'Fren merkezi Ø22.2 mm çift pistonlu silindirdir, tablanın üstünde pabuç uçlarının arasında durur. Hidrolik basınç iki pistonu dışarı iter ve pabuçları kampanaya açar.',
    en: 'The wheel cylinder is a Ø22.2 mm twin-piston cylinder at the top of the plate between the shoe tips. Hydraulic pressure pushes its two pistons out and spreads the shoes onto the drum.',
  },
  'rear:springs': {
    tr: 'Geri getirme yayları pedal bırakılınca pabuçları kampanadan çeker ve pistonları geri iter; alttaki yay pabuçları ankraja bastırır.',
    en: 'The return springs pull the shoes off the drum when the pedal is released and push the pistons back; the lower spring holds the shoes down on the anchor.',
  },
  'rear:adjuster': {
    tr: 'Ayar çubuğu ve yıldız çarkı pabuçların kampanaya mesafesini (0.6 mm) ayarlar. El freni çekildikçe otomatik ayar kolu çarkı bir diş çevirir ve aşınmayı alır.',
    en: 'The adjuster strut and star wheel set the shoe-to-drum clearance (0.6 mm). Each pull of the hand brake lets the automatic lever turn the wheel a notch and take up wear.',
  },
  'rear:handbrake': {
    tr: 'El freni kolu izleyici pabuca pimlidir; tel çekilince kol pabuçları mekanik olarak kampanaya açar, hidrolik gerekmez. Park freni budur.',
    en: 'The hand-brake lever is pinned to the trailing shoe; when the cable pulls, the lever spreads the shoes mechanically onto the drum, no hydraulics needed. This is the parking brake.',
  },
  'rear:flange': {
    pn: 'bijon · wheel stud 90942-02052',
    tr: 'Aks flanşı milin dövme ucudur ve altı bijonu taşır; kampana ve jant bu flanşa oturur. Tork mil → flanş → bijonlar → jant yoluyla tekere geçer.',
    en: 'The axle flange is the forged end of the shaft and carries the six studs; the drum and rim sit on it. Torque goes shaft → flange → studs → rim into the wheel.',
  },
  'rear:drum': {
    pn: 'OE: EPC · muadil · aftermarket: RDA / Protex Ø295',
    tr: 'Fren kampanası Ø295 mm dökme demir bir çanaktır, flanşa oturur ve tekerle döner. Pabuçlar içten ona sürtünür; ısınınca genleşir, bu yüzden uzun inişlerde fren tutuşu azalır. Aşınma sınırı Ø297.',
    en: 'The Ø295 mm cast-iron brake drum sits on the flange and turns with the wheel. The shoes rub its inside; it expands when hot, which is why braking fades on long descents. Wear limit Ø297.',
  },
  'rear:rim': {
    tr: 'Çelik jant 16 × 6 inç, altı bijonla aks flanşına oturur ve kampanayı da yerinde tutar.',
    en: 'The 16 × 6-inch steel rim sits on the axle flange on six studs and holds the drum in place as well.',
  },
  'rear:nuts': {
    tr: 'Altı bijon somunu jantı ve kampanayı flanşa sıkar.',
    en: 'Six wheel nuts clamp the rim and the drum to the flange.',
  },
  'rear:tyre': {
    tr: 'Lastik 205R16: yuvarlanma çevresi 2.31 m. Arka lastikler 2H\'de tek tahrik tekerleridir; 4H/4L\'de dördü birden çeker.',
    en: 'The 205R16 tyre: 2.31 m rolling circumference. The rear tyres are the only driven ones in 2H; in 4H/4L all four pull.',
  },
};
Object.assign(INFO, GB_INFO, TC_INFO, CL_INFO, PD_INFO, PS_INFO, AX_INFO);
