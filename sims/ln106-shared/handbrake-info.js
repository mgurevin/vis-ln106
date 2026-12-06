// What every parking brake part is for, Turkish first and English after, keyed h:<key> with the keys of
// handbrake.js HANDBRAKE_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, 1988-99),
// group 4601 (parking brake & cable), read on partsouq in December 2026. A pn given as {tr, en} carries a word
// that needs translating. The lever and cable No.1 rows are the right-hand-drive ones (the catalogue model is RHD);
// the left-hand-drive numbers were not read. The route (pulley under the floor, intermediate lever ahead of the rear
// axle, cable No.2 under the pinion nose) is the model's reading of the catalogue, not a measured one.
const v = (tr, en) => ({tr, en});
export const HB_INFO = {
  'h:lever': {
    tr: 'El freni kolu tünelin solunda, sürücü koltuğunun yanında döşemeye cıvatalı pivot etrafında döner; yukarı çekildiğinde pivotun altındaki kısa kol tel No.1\'i ileri çeker. Mandal dişlisi koldaki pimle kilitlenir ve kol çekili kalır. PARK düğmesi (tuş N) kolu çeker: arka kampana pabuçları açılır.',
    en: 'The parking brake lever sits left of the tunnel beside the driver\'s seat and turns about a pivot bolted to the floor; pulled up, the short arm below the pivot draws cable No.1 forward. The ratchet locks with the pin in the lever and holds it up. The PARK button (key N) pulls the lever: the rear drum shoes spread.',
    pn: v('46110-35230 (sağdan direksiyon)', '46110-35230 (RHD)'),
  },
  'h:releaseButton': {
    tr: 'Tutamağın ucundaki düğme kolun içinden geçen basma pimine basar; pim mandalı dişliden kaldırır ve kol iner. Burç pimi yataklar, titreşim yayı dişlinin boşta takırdamasını önler.',
    en: 'The button at the grip\'s end presses the plunger pin running inside the lever; the pin lifts the pawl off the ratchet and the lever comes down. The bush bears the pin, the anti-rattle spring keeps the pawl from chattering when released.',
    pn: v('pim 46114-20010 · burç 90386-11195 · titreşim yayı 46144-30020', 'pin 46114-20010 · bush 90386-11195 · anti-rattle 46144-30020'),
  },
  'h:leverBracket': {
    tr: 'Taban braketi kolun pivot pimini ve mandal dişlisini taşır, döşemeye cıvatalıdır. Yanındaki saydam döşeme parçası bağlam içindir: kabin döşemesi bu yükseklikte, tünelin solundadır.',
    en: 'The base bracket carries the lever\'s pivot pin and the ratchet plate and bolts to the floor. The see-through floor patch beside it is context: the cab floor at this height, left of the tunnel.',
    pn: v('kol komplesinin parçası (46110) · döşeme 5810 grubu okunmadı', 'part of the lever assy (46110) · floor group 5810 not read'),
  },
  'h:cable1': {
    tr: 'Tel No.1 kolun kısa kolundan döşemedeki lastikten geçer, döşeme altındaki makaranın üzerinden dönüp sol şasi kuşağı boyunca geriye, ara kolun alt ucuna gider; orada dişli ucu ayar somunlarıyla tutulur. Kol çekilince bu tel ara kolu öne çeker.',
    en: 'Cable No.1 leaves the lever\'s short arm through a grommet in the floor, turns over the pulley under the floor and runs rearward along the left rail to the foot of the intermediate lever, where its threaded end is held by the adjusting nuts. Pulling the lever draws the intermediate lever forward with it.',
    pn: v('46410-35460 (sağdan direksiyon)', '46410-35460 (RHD)'),
  },
  'h:pulley': {
    tr: 'Makara teli kolun önünden aşağı inip geriye dönerken 180° çevirir; sürtünmeyi azaltır. Braketi döşeme altına ve şasiye bağlıdır, pimi makarayı yataklar.',
    en: 'The pulley turns the cable through 180° as it comes down ahead of the lever and heads rearward, keeping friction low. Its bracket mounts under the floor against the frame; the pin bears the pulley.',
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
