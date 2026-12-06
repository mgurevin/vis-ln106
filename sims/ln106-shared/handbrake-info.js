// What every parking brake part is for, Turkish first and English after, keyed h:<key> with the keys of
// handbrake.js HANDBRAKE_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, 1988-99),
// group 4601 (parking brake & cable), read on partsouq in December 2026. A pn given as {tr, en} carries a word
// that needs translating. The control is the under-dash pull handle (EPC 46104 "handle sub-assy, parking brake
// control"); the handle and cable No.1 rows are the right-hand-drive ones (the catalogue model is RHD), the LHD handle
// 46104-35030 is listed for the same generation's US pickups and not confirmed for the LN106. The route (pulley under
// the floor, intermediate lever ahead of the rear axle, cable No.2 under the pinion nose) and the handle's exact
// place right of the column are the model's reading of the catalogue and of owners' descriptions, not measured.
const v = (tr, en) => ({tr, en});
export const HB_INFO = {
  'h:lever': {
    tr: 'El freni torpido altından çekilen T tutamaklı koldur; LN106\'da döşemeye monte kol yoktur. Tutamak direksiyon kolonunun sağında, panonun alt kenarının hemen altında, vites kollarının sol önündedir (1990 model soldan direksiyon pikap kabin fotoğrafında kol vites körüklerinin sol üstünde, pano kenarında görünür): sürücü kolu kendine doğru çeker, çubuk kılavuz borusunda kayar ve üstündeki kilit dişlerine borudaki mandal takılır, kol çekili kalır. Çubuğun ön ucundan tel No.1 döşemeye iner. PARK düğmesi (tuş N) kolu yaklaşık 9 cm çeker: arka kampana pabuçları açılır.',
    en: 'The parking brake is an under-dash pull handle with a T-grip; the LN106 has no floor-mounted lever. The grip sits right of the steering column just under the lower edge of the dash, left-front of the gear levers (a 1990 LHD pickup cab photo shows it up at the dash edge, upper left of the lever boots): the driver pulls it rearward, the rod slides in its guide tube and the pawl in the tube catches the ratchet teeth on top of the rod, holding it out. Cable No.1 drops from the rod\'s front end to the floor. The PARK button (key N) pulls the handle about 9 cm: the rear drum shoes spread.',
    pn: v('46110-35230 (sağdan direksiyon; EPC adı "handle sub-assy, parking brake control") · soldan direksiyon: aynı neslin ABD pikaplarında 46104-35030, LN106 için doğrulanmadı', '46110-35230 (RHD; EPC name "handle sub-assy, parking brake control") · LHD: 46104-35030 on the same generation\'s US pickups, not confirmed for the LN106'),
  },
  'h:releaseButton': {
    tr: 'Bırakmak için tutamak hafifçe çekilip çevrilir: tutamağa bağlı plancer pimi çubuğun içinde döner ve mandalı dişlerden kaldırır, çubuk içeri kayar. O-ring burcu pimi çubuğun ön ucunda yataklar, titreşim yayı pimi mandala doğru bastırır ki boşta takırdamasın.',
    en: 'To release, the grip is pulled slightly and twisted: the plunger pin fixed to the grip turns inside the rod and lifts the pawl off the teeth, and the rod slides home. The O-ring bush bears the pin at the rod\'s front end; the anti-rattle spring loads the pin toward the pawl so it does not chatter.',
    pn: v('pim 46114-20010 · O-ring burç 90386-11195 · titreşim yayı 46144-30020', 'pin 46114-20010 · O-ring bush 90386-11195 · anti-rattle 46144-30020'),
  },
  'h:leverBracket': {
    tr: 'Kolun kılavuz borusu ve braketi gösterge paneli takviyesine, torpido altına cıvatalıdır; boru çubuğu taşır ve mandalı içinde tutar. Saydam plaka bağlam içindir: panonun alt kenarı, kolonun sağında. Braket kol komplesinin parçasıdır, EPC ayrı numara vermez.',
    en: 'The handle\'s guide tube and bracket bolt to the instrument panel reinforcement under the dash; the tube carries the rod and houses the pawl. The see-through plate is context: the lower edge of the dash, right of the column. The bracket is part of the handle assembly; the EPC gives it no separate number.',
    pn: v('kol komplesinin parçası (46104) · pano 5530 grubu okunmadı', 'part of the handle assy (46104) · dash group 5530 not read'),
  },
  'h:cable1': {
    tr: 'Tel No.1 çekme çubuğunun ön ucundan neredeyse dik aşağı iner, döşemedeki lastikten geçer, döşeme altındaki makaranın önünden dolanıp geriye döner ve sol şasi kuşağı boyunca ara kolun alt ucuna gider; orada dişli ucu ayar somunlarıyla tutulur. Kol çekilince bu tel ara kolu öne çeker.',
    en: 'Cable No.1 drops almost vertically from the front end of the pull rod, passes through a grommet in the floor, wraps the front of the pulley under the floor and turns rearward along the left rail to the foot of the intermediate lever, where its threaded end is held by the adjusting nuts. Pulling the handle draws the intermediate lever forward with it.',
    pn: v('46410-35460 (sağdan direksiyon)', '46410-35460 (RHD)'),
  },
  'h:pulley': {
    tr: 'Makara teli dikeyden yataya, 90° çevirir: kolun altından inen tel makaranın önünden dolanıp kuşak boyunca geriye gider; sürtünme düşük kalır. Braketi sol kuşağın iç yüzüne bağlıdır, pimi makarayı yataklar.',
    en: 'The pulley turns the cable from vertical to horizontal, through 90°: the wire coming down from the handle wraps the pulley\'s front and heads rearward along the rail, keeping friction low. Its bracket mounts on the left rail\'s inner face; the pin bears the pulley.',
    pn: v('makara 46471-20010 · braket 46473-35020 · pim 90240-08070', 'pulley 46471-20010 · bracket 46473-35020 · pin 90240-08070'),
  },
  'h:interLever': {
    tr: 'Ara kol sol kuşağın altındaki brakete üstten pimlenmiş, aşağı sarkan bir kaldıraçtır: tel No.1 alt ucundan, eşitleyici ortasından tutar; böylece koldaki çekiş iki katına yakın kuvvetle tel No.2\'ye geçer. Geri getirme yayı kol bırakıldığında kaldıracı geri çeker.',
    en: 'The intermediate lever hangs from a pin in a bracket under the left rail: cable No.1 pulls its foot, the equalizer sits halfway up, so the pull from the hand lever reaches cable No.2 with nearly twice the force. The return spring draws the lever back when the hand lever is released.',
    pn: v('ara kol 46301-35190 · yay 90507-20011', 'lever 46301-35190 · spring 90507-20011'),
  },
  'h:equalizer': {
    tr: 'Eşitleyici ara kola pimlenmiş iki yarım parçadan oluşan bir kızaktır; tel No.2 içinden kayar. Ara kol öne gittikçe teli ortasından çeker ve iki kampanaya eşit kuvvet dağıtır: bir taraf önce dayanırsa tel kızakta kayarak dengeyi bulur.',
    en: 'The equalizer is a saddle of two halves pinned to the intermediate lever; cable No.2 slides through it. As the lever moves forward it pulls the cable at its middle and shares the force equally between the drums: if one side bottoms first, the cable slides in the saddle until both are even.',
    pn: v('46341-35030 ×2 · pim 90240-08040 · burç 90385-12029', '46341-35030 ×2 · pin 90240-08040 · bushes 90385-12029'),
  },
  'h:adjustNuts': {
    tr: 'İki ayar somunu tel No.1\'in dişli ucunu ara kolun ayağında tutar; biri ayar, diğeri kilittir. El freninin kaç diş çekildiği (kılavuz: 7-9 diş, 196 N) buradan ayarlanır.',
    en: 'The two adjusting nuts hold cable No.1\'s threaded end at the foot of the intermediate lever, one to adjust and one to lock. The lever\'s travel (manual: 7-9 clicks at 196 N) is set here.',
    pn: '46441-30030 ×2',
  },
  'h:cable2': {
    tr: 'Tel No.2 tek parçadır: sol fren tablasındaki kılavuzdan çıkar, yaprak yayın üstünden ve aks kovanının önünden eşitleyiciye gelir, pinyon burnunun altından sağa geçer ve sağ tablanın kılavuzuna girer. Her ucu kampana içindeki el freni koluna pimlenir; o kol pabuçları kampanaya dayar.',
    en: 'Cable No.2 is one piece: it leaves the guide on the left backing plate, passes over the leaf spring and ahead of the axle housing to the equalizer, crosses under the pinion nose to the right and enters the right plate\'s guide. Each end pins to the hand-brake lever inside the drum, which spreads the shoes against it.',
    pn: v('46420-35490 · pimler 90240-08059', '46420-35490 · pins 90240-08059'),
  },
  'h:guideLevers': {
    tr: 'Kılavuz destekleri fren tablalarının iç yüzünde, altta arkadadır: tel No.2\'nin kılıfını tutar ve iç teli kampana içindeki kola yönlendirir. Sol ve sağ parçalar ayrıdır.',
    en: 'The guide supports sit on the inner face of the backing plates, low and aft: they anchor cable No.2\'s sheath and lead the inner wire to the lever inside the drum. Left and right are separate parts.',
    pn: v('sol 46479-35010 · sağ 46469-35020', 'LH 46479-35010 · RH 46469-35020'),
  },
};
