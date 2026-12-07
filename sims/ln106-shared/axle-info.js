// What every differential and axle part is for, Turkish first and English after, keyed r:<key> (rear) and f:<key>
// (front) with the keys of axle.js AXLE_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R
// (groups 4101, 4102, 4301, 4302, 1988-97), read in December 2026; "→" marks a superseded number, "…" a selective
// range. A pn given as {tr, en} carries a word that needs translating. Setup figures marked FSM are the 1993 US Pickup
// factory service manual's for the same 8-inch two-pinion differential (torques in N·m); the LN106 handbook was not read. The EPC gives one carrier assy, one gear kit
// and the same bearings, spacer, seal, flange and case for both ends (41:9 = 4.556), so the carrier texts are shared;
// the front figure omits the adjusting nuts, their locks and the lock pin, which are assumed from the rear.
const v = (tr, en) => ({tr, en});
const carrier = (front) => {
  const shaftTr = front ? 'ön şaftın' : 'arka şaftın';
  const shaftEn = front ? 'front shaft' : 'rear shaft';
  return {
    pinFlange: {
      tr: `Mahruti flanşı ${shaftTr} flanş çatalını dört cıvatayla mahrutiye bağlar; frezeyle mile geçer. Söküldüğünde çatala göre konumu işaretlenir. Salgısı en çok 0.10 mm; şaft flanşı cıvataları 74 N·m (FSM: 1993 ABD Pickup servis kitabı, aynı 8 inç diferansiyel).`,
      en: `The companion flange couples the ${shaftEn}'s flange yoke to the pinion on four bolts; it splines onto the pinion. Its position against the yoke is marked before removal. Runout 0.10 mm max; the shaft's flange bolts 74 N·m (FSM).`,
      pn: '41204-35040',
    },
    pinNut: {
      tr: "Flanş somunu mahrutiyi rulmanlarına çeker ve ezilen burç üzerinden rulman ön yükünü belirler. 1993-08'e kadar pullu kale somunu, sonra ezilerek kilitlenen somun. Her açıldığında ön yük yeniden ayarlanır: 196 N·m'den başlanır, 13 N·m adımlarla sıkılır, en çok 343 N·m; ön yük yeni rulmanda 1.9–2.5 N·m, kullanılmışta 0.9–1.3 N·m (FSM). Asla geri gevşetilmez; kaçırılırsa yeni burçla baştan başlanır.",
      en: 'The flange nut pulls the pinion into its bearings and, through the collapsible spacer, sets their preload. A castle nut with washer until 1993-08, a staked nut after. The preload is set again whenever it comes off: start at 196 N·m, tighten in 13 N·m steps, 343 N·m at most; preload 1.9–2.5 N·m on new bearings, 0.9–1.3 reused (FSM). Never backed off; overshoot means a new spacer and a fresh start.',
      pn: v("90179-20001 (kale) → 90179-20018 · pul 90201-20005 (1993-08'e kadar)", '90179-20001 (castle) → 90179-20018 · washer 90201-20005 (to 1993-08)'),
    },
    deflector: {
      tr: 'Sac toz kapağı flanşın arkasında oturur ve keçenin ağzını çamurdan korur.',
      en: "The pressed dust deflector sits behind the flange and shields the seal's lip from mud.",
      pn: '41252-35010 → 41252-35020',
    },
    pinSeal: {
      tr: 'Mahruti keçesi (38 mm) taşıyıcının burnunda oturur ve dönen flanşın etrafından yağ kaçmasını önler; en sık akan keçedir. Flanş sökülüp değiştirilir, yenisi 1.0 mm derine çakılır, sonra ön yük yeniden ayarlanır (FSM).',
      en: "The pinion seal (38 mm) sits in the carrier's nose and stops oil leaving round the turning flange; the most common leak. Replaced with the flange off, driven 1.0 mm deep, then the preload is reset (FSM).",
      pn: '90311-38035 → 90311-38047',
    },
    slinger: {
      tr: 'İnce sac sıyırıcı ön rulman ile keçe arasında mille döner ve yağı keçeden geriye savurur.',
      en: 'The thin oil slinger turns with the shaft between the front bearing and the seal, flinging oil back from the seal.',
      pn: '41214-26010',
    },
    pinBearingF: {
      tr: 'Flanş tarafındaki küçük konik makaralı rulman (30 mm delik) mahrutinin dış ucunu taşır; arkadakiyle ters yönde oturur ve ikisi birlikte ön yüklenir.',
      en: "The small tapered-roller bearing at the flange end (30 mm bore) carries the pinion's outer end; it faces the opposite way to the head bearing and the pair is preloaded together.",
      pn: '90366-30022 → 90366-30078',
    },
    spacer: {
      tr: 'Ezilen mesafe burcu iki mahruti rulmanının arasındadır: flanş somunu sıkılırken belli bir yükte kalıcı olarak kısalır ve rulman ön yükünü verir. Bir kez ezildiği için somun her açıldığında yenisi takılır.',
      en: 'The collapsible spacer sits between the two pinion bearings: as the flange nut is tightened it yields at a set load and gives the bearing preload. Crushed once, it is renewed whenever the nut comes off.',
      pn: '41231-40011',
    },
    pinBearingR: {
      tr: 'Dişlinin hemen arkasındaki büyük konik makaralı rulman (35 mm delik) ayna dişlinin itme kuvvetini taşır; dış bileziği taşıyıcıya basılıdır.',
      en: "The big tapered-roller bearing just behind the gear (35 mm bore) carries the ring gear's thrust; its outer race is pressed into the carrier.",
      pn: '90366-35044',
    },
    pinShim: {
      tr: 'Mahruti derinlik pulu dişli ile arka rulman arasında oturur ve mahrutinin ayna dişliye ne kadar yaklaştığını belirler. 22 seçmeli kalınlık (1.70–2.33 mm), doğru diş temas izi için seçilir.',
      en: 'The pinion depth washer sits between the gear and the head bearing and sets how deep the pinion runs into the ring gear. 22 selective thicknesses (1.70–2.33 mm), chosen for the right tooth contact pattern.',
      pn: '90201-35497 … 90201-35518 (Ø47)',
    },
    pinion: {
      tr: 'Mahruti (pinyon) şafttan gelen dönmeyi 90° çevirip ayna dişliye verir. 9 dişlidir; hipoid dişli olduğu için ayna dişlinin merkezinin altında çalışır, bu şaftı alçaltır. Ayna ile takım olarak değişir. Simülasyonda şaftla birlikte döner, ayna onun 9/41\'i kadar döner.',
      en: "The drive pinion turns the shaft's rotation through 90° into the ring gear. 9 teeth; as a hypoid it runs below the ring's centre, which lets the shaft sit lower. Replaced as a set with the ring. In the simulation it turns with the shaft and the ring turns 9/41 of it.",
      pn: v('dişli takımı 41201-29536 (41:9 = 4.556)', 'final gear kit 41201-29536 (41:9 = 4.556)'),
    },
    ring: {
      tr: 'Ayna dişli (tacı) 41 dişlidir, 8 inçtir ve diferansiyel kafesine on cıvatayla bağlıdır. Mahrutinin her turunda 9/41 tur döner: son küçültme 4.556. EPC bu araç için başka oran vermez. Ayna boşluğu 0.13–0.18 mm, arka yüz salgısı en çok 0.10 mm (FSM). Simülasyonda ayna iki aks milinin ortalama hızıyla döner: virajda iç teker yavaşlar, dış hızlanır, ayna ortada kalır.',
      en: 'The 41-tooth, 8-inch ring gear (crown wheel) bolts to the differential case on ten bolts. It turns 9/41 of a turn for every turn of the pinion: final reduction 4.556. The EPC lists no other ratio for this vehicle. Backlash 0.13–0.18 mm, back-face runout 0.10 mm max (FSM). In the simulation the ring turns at the mean of the two axle shafts: in a bend the inner wheel slows and the outer speeds up while the ring stays in the middle.',
      pn: v('dişli takımı 41201-29536 · taşıyıcı komple 41110-35221 → 35222 → 3D260', 'final gear kit 41201-29536 · carrier assy 41110-35221 → 35222 → 3D260'),
    },
    ringBolts: {
      tr: 'On M11 cıvata ayna dişliyi kafesin flanşına çeker; her iki cıvatanın başını bir kilit plakası (5×) kıvrılarak kilitler. Çapraz sırayla 97 N·m sıkılır; ayna takılmadan kaynar suda ısıtılır, plakalar sonra kıvrılır (FSM).',
      en: 'Ten M11 bolts hold the ring gear to the case flange; a lock plate (5 of them) is bent over each pair of bolt heads. Tightened in a cross pattern to 97 N·m; the ring is heated in boiling water before it goes on, the plates are bent after (FSM).',
      pn: v('90101-11353, 10× · kilit plakaları 41222-35020, 5×', '90101-11353, 10× · lock plates 41222-35020, 5×'),
    },
    diffCase: {
      tr: 'Diferansiyel kafesi ayna dişliyle döner ve istavroz milini taşır; aks dişlileri ve istavrozlar içindedir. İki istavrozlu açık tip, iki pencereden içi görülür. Bu araçta kilitli ya da sınırlı kaymalı diferansiyel yoktur. ARKA DİF / ÖN DİF kameraları kafesi cam gösterir: düz yolda dişliler kafesle bir bütün gibi döner; SOL / SAĞ ile dönüşe girince aks dişlileri ayrışır ve istavrozlar kendi millerinde dönmeye başlar (devirleri PARÇALAR başlığının altında okunur).',
      en: 'The differential case turns with the ring gear and carries the cross shaft; the side gears and pinion mates sit inside. Two-pinion open type with two windows. No locker or limited-slip diff on this vehicle. The REAR DIFF / FRONT DIFF cameras show the case as glass: straight ahead the gears turn as one with the case; steer with LEFT / RIGHT and the side gears part company while the pinion mates begin to spin on their shaft (speeds under the PARTS heading).',
      pn: '41311-40020',
    },
    sideGears: {
      tr: 'İki aks dişlisi aks millerine frezelidir ve istavrozlardan aldığı torku tekerleklere taşır; tork iki yana eşit bölünür. Düz yolda kafesle birlikte döner; virajda dış tekerinki hızlanır, iç tekerinki yavaşlar, ikisinin ortalaması ayna hızıdır (6.4 m yarıçaplı tam dönüşte arkada 1.14 / 0.86 kat). 16 diş (satış sonrası dişli listesi; EPC diş sayısı vermez), boşluk 0.05–0.20 mm (FSM).',
      en: 'The two side gears are splined to the axle shafts and carry the torque from the pinion mates to the wheels; it splits equally. Straight ahead they turn with the case; in a bend the outer wheel\'s speeds up and the inner\'s slows, their mean being the ring\'s speed (1.14 / 0.86 at the rear in the 6.4 m full-lock turn). 16 teeth (aftermarket gear listing; the EPC gives no count), backlash 0.05–0.20 mm (FSM).',
      pn: '41331-35011, 2×',
    },
    sideWashers: {
      tr: 'Aks dişlilerinin arkasındaki pullar dişliyi kafese yataklar; seçmeli kalınlık (1.6 / 1.7 / 1.8 mm, FSM) diş boşluğunu ayarlar. Aşınınca diferansiyel tıkırdar.',
      en: 'The washers behind the side gears bear them against the case; selective thickness (1.6 / 1.7 / 1.8 mm, FSM) sets the backlash. Worn, the differential clunks.',
      pn: '41361-40021 / 41362-40021 / 41363-40021',
    },
    spiderGears: {
      tr: 'İki istavroz (pinyon) dişlisi çapraz mil üzerinde döner ve iki aks dişlisini birbirine bağlar. Düz yolda kafesle birlikte taşınır, kendi ekseninde dönmez; virajda dönerek dış tekere fazla, iç tekere az tur verir. Hızı aks dişlilerinin hız farkının yarısı çarpı 16/10 diş oranıdır; modelde 10 diş varsayıldı (sayı bulunamadı). Ön diferansiyelde poyralar kilitliyken aynı şey olur; serbestken bütün dişliler durur.',
      en: 'The two pinion mate (spider) gears turn on the cross shaft and link the side gears. Straight ahead they ride round with the case without spinning; in a bend they spin, giving the outer wheel more turns and the inner fewer. Their speed is half the side gears\' difference times the 16/10 tooth ratio; the model assumes 10 teeth (no figure found). The front differential does the same with the hubs locked; with them free every gear stands still.',
      pn: '41341-35020, 2×',
    },
    spiderWashers: {
      tr: 'Küresel basınç pulları istavroz dişlilerinin sırtını kafese yataklar; aşınınca dişliler boşluk alır.',
      en: "The spherical thrust washers bear the pinion mates' backs against the case; worn, the gears pick up slack.",
      pn: '41351-30052, 2×',
    },
    crossPin: {
      tr: 'Tek çapraz mil kafesin içinden geçer ve iki istavroz dişlisini taşır; aks dişlilerinin arasında, ayna dişliye dik durur.',
      en: 'The single cross shaft passes through the case and carries the two pinion mates; it stands between the side gears, square to the ring gear.',
      pn: '41342-39610',
    },
    lockPin: {
      tr: 'Kilit pimi (6 mm) kafese çapraz girer ve çapraz milin dönmesini ve kaymasını önler. EPC ön figürde bu pimi listelemez.',
      en: 'The lock pin (6 mm) passes through the case and keeps the cross shaft from turning or sliding. The EPC does not list it in the front figure.',
      pn: v('90250-06085 (arka figürden)', '90250-06085 (from the rear figure)'),
    },
    sideBearings: {
      tr: 'İki konik makaralı kafes rulmanı (45 mm delik) diferansiyel kafesini iki yanından taşır ve ayna dişlinin mahrutiye göre konumunu sabit tutar.',
      en: "Two tapered-roller side bearings (45 mm bore) carry the differential case at both ends and hold the ring gear's position against the pinion.",
      pn: '90368-45066, 2×',
    },
    adjNuts: {
      tr: 'Dişli ayar somunları rulmanların dış bileziklerine dayanır: biri sıkılıp öteki gevşetilince ayna dişli mahrutiye yaklaşır ya da uzaklaşır (ayna boşluğu 0.13–0.18 mm); ikisi birlikte sıkılınca rulman ön yükü oluşur: mahrutininkine 0.4–0.6 N·m eklenir (FSM). Şim gerekmez.',
      en: "The threaded adjusting nuts bear on the bearings' outer races: tightening one and loosening the other moves the ring gear toward or away from the pinion (backlash 0.13–0.18 mm); tightening both gives the bearing preload: 0.4–0.6 N·m on top of the pinion's (FSM). No shims needed.",
      pn: v('41315-35010, 2× (ön figürde listelenmez)', '41315-35010, 2× (not listed in the front figure)'),
    },
    nutLocks: {
      tr: "Kilitler ayar somunlarının çentiklerine girer ve ayarın kaçmasını önler; 1991-02'den sonra her biri bir cıvata ve pulla tutulur, 13 N·m (FSM).",
      en: 'The locks engage the adjusting nuts\' notches and keep the setting from walking; after 1991-02 each is held by one bolt and washer, 13 N·m (FSM).',
      pn: v('41316-30010 → 35010, 2× · cıvata 91111-50814 → 91611-60814 · pul 94512-00800', '41316-30010 → 35010, 2× · bolt 91111-50814 → 91611-60814 · washer 94512-00800'),
    },
    bearingCaps: {
      tr: 'İki rulman kepi kafes rulmanlarını ve ayar somunlarını taşıyıcıya kenetler; taşıyıcıyla birlikte işlenmiştir, işaretlidir ve söküldüğü yere aynı yönde takılır. Dört M12 cıvata, 78 N·m (FSM).',
      en: 'The two bearing caps clamp the side bearings and adjusting nuts to the carrier; machined with the carrier, they are marked and go back where they came from, the same way round. Four M12 bolts, 78 N·m (FSM).',
      pn: v('taşıyıcı komplenin parçası · cıvatalar 90105-12053, 4×', 'part of the carrier sub-assy · bolts 90105-12053, 4×'),
    },
    carrier: {
      tr: `Dökme taşıyıcı (üçüncü parça) mahrutiyi, kafesi ve ayna dişliyi bir arada tutar ve banjonun ${front ? 'arkaya' : 'öne'} bakan ağzına oturur. Diferansiyel bir bütün olarak buradan çıkar; ön ve arka taşıyıcı aynı numaradır.`,
      en: `The cast carrier (third member) holds pinion, case and ring gear together and sits in the banjo's ${front ? 'rearward' : 'forward'}-facing mouth. The whole differential comes out here as one unit; front and rear carriers share one number.`,
      pn: v('41101-35030 → 35031 · komple 41110-35221 → 35222 → 3D260', '41101-35030 → 35031 · assy 41110-35221 → 35222 → 3D260'),
    },
    carrierGasket: {
      tr: 'Taşıyıcı ile banjo arasındaki conta yağı tutar; ön ve arka aynı contadır. Conta takımı keçeleri de içerir.',
      en: 'The gasket between carrier and banjo keeps the oil in; the same gasket front and rear. The gasket kit includes the seals.',
      pn: v('42181-60020 · takım 04412-25060 → 35120', '42181-60020 · kit 04412-25060 → 35120'),
    },
    carrierNuts: {
      tr: 'Banjonun ağzındaki on saplama (8 kısa, 2 uzun) taşıyıcı flanşından geçer; on somun ve pul taşıyıcıyı çeker. Taşıyıcı bu somunlar sökülerek bütün olarak çıkarılır; 25 N·m (FSM).',
      en: "Ten studs in the banjo's mouth (8 short, 2 long) pass through the carrier flange; ten nuts and washers pull it home. The carrier comes out whole once these nuts are off; 25 N·m (FSM).",
      pn: v('saplamalar 90116-08235 → 08329, 8× · 90116-08233, 2× · somun 90170-08204 · pul 94512-00800, 10×', 'studs 90116-08235 → 08329, 8× · 90116-08233, 2× · nuts 90170-08204 · washers 94512-00800, 10×'),
    },
  };
};
export const AX_INFO = {};
for (const [k, o] of Object.entries(carrier(false))) AX_INFO[`r:${k}`] = o;
for (const [k, o] of Object.entries(carrier(true))) AX_INFO[`f:${k}`] = o;
Object.assign(AX_INFO, {
  'r:housing': {
    tr: 'Arka aks kovanı (banjo) diferansiyeli ve aks millerini barındırır, yaprak yaylarla şasiye bağlıdır; aks milleriyle birlikte rijit aksı oluşturur. Boruların içindeki iki saptırıcı yağı tekerleklere kaçmadan geri yollar. Soldan ve sağdan direksiyonlu araçlarda aynı kovan.',
    en: 'The rear axle housing (banjo) holds the differential and shafts and sits on the leaf springs; with the shafts it forms the live axle. Two deflectors inside the tubes send the oil back before it reaches the wheel ends. The same housing for LHD and RHD.',
    pn: v('42110-35410 · saptırıcılar 42139-40010, 2×', '42110-35410 · deflectors 42139-40010, 2×'),
  },
  'r:breather': {
    tr: 'Havalık kovanın üstündedir ve ısınan yağın basıncını atar; tıkanırsa basınç keçeleri dışarı iter ve yağ fren kampanalarına sızar.',
    en: 'The breather on top of the housing lets the pressure of the warming oil out; blocked, it pushes oil past the seals into the brake drums.',
    pn: '90930-03031',
  },
  'r:fillPlug': {
    tr: 'Dolum tapası taşıyıcı tarafındadır; yağ seviyesi deliğin alt kenarıdır. 18 mm, conta pulludur.',
    en: 'The filler plug is on the carrier side; the oil level is the bottom of its hole. 18 mm, with a gasket.',
    pn: v('90341-18049 → 90341-18006 · conta 12157-10010', '90341-18049 → 90341-18006 · gasket 12157-10010'),
  },
  'r:drainPlug': {
    tr: 'Boşaltma tapası kovanın altındadır; hipoid dişli yağı buradan boşaltılır.',
    en: 'The drain plug is at the bottom of the housing; the hypoid gear oil drains here.',
    pn: v('90341-18057 · conta 12157-10010', '90341-18057 · gasket 12157-10010'),
  },
  'r:oil': {
    tr: 'Arka diferansiyel yağı dolum tapası deliğinin alt kenarına kadar durur; ayna dişli içine dalıp pinyon dişlerine ve yataklara taşır, borularda birikeni saptırıcılar geri gönderir. Hipoid SAE 90 GL-5, −18 °C altında 80W-90; 2.2 L (FSM tablosu, aynı 8 inç diferansiyel; LN105 listesi de 2.2 L; LN106 el kitabı değeri okunmadı). Dolum tapası 49 N·m. Cam görünümde seviye görünür.',
    en: 'The rear differential oil stands at the bottom edge of the filler hole; the ring gear dips into it and carries it to the pinion teeth and bearings, and the deflectors send back what runs into the tubes. Hypoid SAE 90 GL-5, 80W-90 below −18 °C; 2.2 L (FSM table, the same 8-inch unit; the LN105 sheet also says 2.2 L; the LN106 handbook figure was not read). Filler plug 49 N·m. The glass view shows the level.',
    pn: v('2.2 L servis kitabı tablosundan, LN106 için doğrudan doğrulanmadı', '2.2 L from the service manual table, not confirmed for the LN106 itself'),
  },
  'f:housing': {
    tr: 'Ön aks kovanı da rijittir: diferansiyel ağzı sağa kaymış ve arkaya bakar, boruların ucunda kingpin yataklarında dönen aks başları vardır. Yaprak yaylarla şasiye bağlıdır. EPC sağdan direksiyon numarasını verir. Direksiyon: sol aks başı kolu çekme kolunu ve rot milini taşır; modelde tam dönüşte iç teker 33.4°, dış 26.3° (6.4 m dönüş yarıçapından türetildi, katalog kilit açısı bulunamadı).',
    en: 'The front axle housing is a live axle too: the differential mouth sits offset to the right and faces the rear, and steering knuckles turn on kingpin bearings at the tube ends. It hangs on leaf springs. The EPC gives the RHD number. Steering: the left knuckle arm carries the drag link and the tie rod; in the model the inner wheel turns 33.4° and the outer 26.3° at full lock (derived from the 6.4 m turning radius; no catalogue lock angle was found).',
    pn: v('43110-35050 (sağdan direksiyon; soldan için EPC)', '43110-35050 (RHD; LHD: EPC)'),
  },
  'f:shaftL': {
    tr: 'Sol iç aks mili diferansiyelin aks dişlisinden sol aks başındaki Birfield mafsalına uzanır; diferansiyel sağda olduğu için uzun olan budur. İki ucu frezelidir, segmanlarla tutulur. Poyralar serbestken dönmez. Dönüşte iç tekerin mili yavaşlar, dışınki hızlanır (ÖN DİF okuması); mil Birfield\'ın yıldızında biter, aks başının direksiyonla dönmesine katılmaz.',
    en: "The left inner axle shaft runs from the differential's side gear to the Birfield joint in the left knuckle; with the differential offset right this is the long one. Splined at both ends, held by snap rings. It stands still with the hubs free. In a bend the inner wheel's shaft slows and the outer's speeds up (FRONT DIFF readout); the shaft ends at the Birfield's star and takes no part in the knuckle's steering swing.",
    pn: v('43412-35010 · segmanlar 90520-28036 (diferansiyel ucu) · 90520-27091 (Birfield ucu)', '43412-35010 · snap rings 90520-28036 (diff end) · 90520-27091 (Birfield end)'),
  },
  'f:shaftR': {
    tr: 'Sağ iç aks mili kısa olandır: diferansiyel sağa kaymış olduğu için sağ aks başına yolu kısadır. Sağ ve sol farklı numaradır; EPC boylarını vermez. Dönüşte iki mil farklı hızda döner (ÖN DİF okuması).',
    en: 'The right inner axle shaft is the short one: with the differential offset right it has little way to go to the right knuckle. Right and left carry different numbers; the EPC gives no lengths. In a bend the two shafts turn at different speeds (FRONT DIFF readout).',
    pn: v('43411-35010 · segmanlar 90520-28036 · 90520-27091', '43411-35010 · snap rings 90520-28036 · 90520-27091'),
  },
  'f:innerSeals': {
    tr: 'Boruların ucundaki keçeler (33 mm) diferansiyel yağını aks başı küresinin yağından ayırır; mil keçenin içinde döner.',
    en: "The seals at the tube ends (33 mm) keep the differential oil apart from the knuckle's; the shaft turns inside them.",
    pn: '90311-33085, 2×',
  },
  'f:breather': {
    tr: 'Havalık ön kovanın üstündedir; su geçişlerinde soğuyan kovan içine su çekmesin diye hortumla yukarı alınabilir.',
    en: 'The breather on top of the front housing; for water crossings it can be extended upward with a hose so the cooling housing does not draw water in.',
    pn: '90930-03031',
  },
  'f:fillPlug': {
    tr: 'Ön kovanın dolum tapası; yağ seviyesi deliğin alt kenarıdır.',
    en: "The front housing's filler plug; the oil level is the bottom of its hole.",
    pn: v('90341-18049 · conta 12157-10010', '90341-18049 · gasket 12157-10010'),
  },
  'f:drainPlug': {
    tr: 'Ön kovanın boşaltma tapası, en alt noktada.',
    en: "The front housing's drain plug, at the lowest point.",
    pn: v('90341-18057 · conta 12157-10010', '90341-18057 · gasket 12157-10010'),
  },
  'f:oil': {
    tr: 'Ön diferansiyel yağı da dolum tapası hizasındadır: rijit ön aks için 2.3 L (el kitabı aktarımı), hipoid SAE 90 GL-5. Poyralar serbestken dişliler dönmez, yağ durur. Boru uçlarındaki keçeler bu yağı aks başı gresinden ayırır. 4H/4L\'de tam dönüşte ön lastikler sürtünür: ön diferansiyel ön tekerleri arka aksın ortalama hızına bağlar, oysa önler daha geniş yaydan gider (panelde SÜRTME yüzdesi).',
    en: 'The front differential oil also stands at the filler plug: 2.3 L for the rigid front axle (quoted from the manual), hypoid SAE 90 GL-5. With the hubs free the gears do not turn and the oil rests. The seals at the tube ends keep it apart from the knuckle grease. In 4H/4L at full lock the front tyres scrub: the front differential ties the front wheels to the rear axle\'s mean speed while they run on a wider arc (SCRUB percentage on the panel).',
    pn: v('kapasite forum aktarımı, doğrulanmadı', 'capacity quoted via a forum, unverified'),
  },
});
