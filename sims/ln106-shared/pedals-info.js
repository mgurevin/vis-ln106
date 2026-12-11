// What every pedal-box and brake-line part is for, Turkish first and English after, keyed k:<key> with the keys of
// pedals.js PEDAL_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, G52, 1988-99),
// groups 4701 (brake pedal & bracket), 4702 (master cylinder), 4703 (booster), 4708 (brake tubes, hoses, LSPV),
// 7851 (accelerator link & cable), 1105 (vacuum pump) and 1905 (alternator), read on partsouq in December 2026; "→"
// marks a superseded number. A pn given as {tr, en} carries a word that needs translating. The pedal, bracket and
// booster rows are the right-hand-drive ones; the left-hand-drive numbers were not found.
const v = (tr, en) => ({tr, en});
export const PD_INFO = {
  'k:firewall': {
    tr: 'Torpido duvarı motor bölmesini kabinden ayıran sac paneldir: pedal braketi, fren takviyesi, debriyaj üst merkezi ve gaz bağlantısı ona cıvatalıdır; pedal tabanı eğimle döşemeye iner. Şanzıman tüneli kesiği sağdadır. Modelde saydam bir bağlam paneli, parça değildir.',
    en: 'The firewall is the sheet panel between the engine bay and the cab: the pedal bracket, brake booster, clutch master cylinder and accelerator link all bolt to it; the toe board slopes down to the floor. The transmission tunnel is cut out on the right. In the model a see-through context panel, not a part.',
    pn: v('gövde sacı, bağlam (5510 grubu okunmadı)', 'body panel, context (group 5510 not read)'),
  },
  'k:pedalBracket': {
    tr: 'Pedal askı braketi torpido duvarına ve gösterge paneli taşıyıcısına cıvatalı preslenmiş çelik bir kutudur; debriyaj ve fren pedallarının ortak milini, fren lambası müşirini ve dayanak tamponlarını taşır.',
    en: 'The pedal hanger bracket is a pressed-steel box bolted to the firewall and the dash brace; it carries the shaft the clutch and brake pedals share, the stop-lamp switch and the stop cushions.',
    pn: v('55106-89131 (sağdan direksiyon)', '55106-89131 (RHD)'),
  },
  'k:pedalShaft': {
    tr: 'Tek mil iki pedalı da yataklar: debriyaj pedalı solda, fren pedalı sağda, her biri kendi plastik burçları üzerinde döner. Mil braketin yan saclarından geçer ve somunla tutulur.',
    en: 'One shaft bears both pedals: the clutch pedal on the left, the brake pedal on the right, each turning on its own plastic bushes. The shaft passes through the bracket\'s side plates and is held by a nut.',
    pn: v('91121-51060 (sağdan direksiyon) · burçlar 90386-13007', '91121-51060 (RHD) · bushes 90386-13007'),
  },
  'k:brakePedal': {
    tr: 'Fren pedalı ortak mil üzerinde salınır; kolu ayağın kuvvetini yaklaşık 4:1 oranla takviye itme çubuğuna verir. Lastiği debriyaj pedalınınkiyle aynıdır. Sürüş döngüsünde FREN fazında ve FREN düğmesiyle basılır.',
    en: 'The brake pedal swings on the shared shaft; its arm feeds the foot\'s force, about 4:1, into the booster operating rod. Its pad is the same as the clutch pedal\'s. It goes down in the drive cycle\'s BRAKE phase and with the BRAKE button.',
    pn: v('47101-35290 (sağdan direksiyon) · lastik 31321-14020', '47101-35290 (RHD) · pad 31321-14020'),
  },
  'k:brakeSpring': {
    tr: 'Geri getirme yayı pedalı üst dayanağına çeker; lastik tampon üst konumu belirler ve kolun brakete vurmasını önler.',
    en: 'The return spring pulls the pedal back to its stop; the rubber cushion sets the top position and keeps the arm from knocking on the bracket.',
    pn: v('yay 90507-14020 · tampon 4701 grubunda', 'spring 90507-14020 · cushion in group 4701'),
  },
  'k:stopSwitch': {
    tr: 'Fren lambası müşiri braketin ön flanşına vidalıdır; pedal yukarıdayken kolun tırnağı pistonunu içeri basar, pedal inince piston çıkar ve arka fren lambaları yanar. Pedal boşluğunu müşirin konumu ayarlar.',
    en: 'The stop lamp switch screws into the bracket\'s front flange; with the pedal up the arm\'s tab holds its plunger in, as the pedal goes down the plunger comes out and the rear brake lamps light. Its position sets the pedal\'s free play.',
    pn: v('8434 grubu (okunmadı)', 'group 8434 (not read)'),
  },
  'k:boosterRod': {
    tr: 'Takviye itme çubuğu pedal kolundaki çatala pimle bağlıdır ve torpido duvarından geçerek takviyenin kontrol valfini iter; körüğü deliği kapatır. Çubuğun boyu pedal boşluğunu ayarlar.',
    en: 'The booster operating rod is pinned to the clevis on the pedal arm and passes through the firewall to push the booster\'s control valve; its boot closes the hole. The rod\'s length sets the pedal free play.',
    pn: v('çatal 47264-22010 · pim 90249-10064 · körük 47265-20050', 'clevis 47264-22010 · pin 90249-10064 · boot 47265-20050'),
  },
  'k:booster': {
    tr: 'Vakum servo iki odalı bir diyafram kutusudur: vakum pompasının emdiği hava diyaframın önünde, pedala basılınca arkasına atmosfer basıncı dolar ve ayak kuvvetine ekler. Dizelde emme manifoldu vakumu olmadığı için vakum alternatördeki pompadan gelir; çek valf motor durunca vakumu tutar.',
    en: 'The vacuum servo is a two-chamber diaphragm can: the pump\'s vacuum sits ahead of the diaphragm and, as the pedal goes down, atmosphere fills the back and adds to the foot\'s force. A diesel has no inlet-manifold vacuum, so it comes from the pump on the alternator; the check valve holds it when the engine stops.',
    pn: v('44610-3D120 → 3D121 (LN100/106/107, sağdan direksiyon satırı ?) · çek valf No.1 44730-60050 · çap ve tek/çift diyafram bulunamadı', '44610-3D120 → 3D121 (LN100/106/107, RHD row ?) · check valve No.1 44730-60050 · diameter and single/tandem not found'),
  },
  'k:vacuumHose': {
    tr: 'İki vakum hortumu: takviyenin çek valfinden hava filtresinin üzerinden sol davlumbazdaki vakum deposuna, depodan motor kapağı üzerinden alternatörün arkasındaki vakum pompasına; kelepçelerle tutulur. Çatlak bir hortum pedalı sertleştirir.',
    en: 'Two vacuum hoses: from the booster\'s check valve over the air cleaner to the vacuum tank on the left apron, and from the tank over the cam cover to the vacuum pump behind the alternator, held by clips. A cracked hose makes the pedal hard.',
    pn: v('bağlantıdan çek valfe hortum 44773-35500 · pompa bağlantısı 90405-09150 (doğrulandı) · EPC vakum deposu 44704-35070 da listeler (modelde yok)', 'union-to-check-valve hose 44773-35500 · pump union 90405-09150 (verified) · the EPC also lists vacuum reservoir 44704-35070 (not modelled)'),
  },
  'k:vacuumTank': {
    tr: 'Vakum deposu dizelde pompanın ürettiği vakumu biriktirir: motor çalışırken depo dolar, art arda birkaç frende takviyenin boşalttığı havayı pompa yetişmeden depo karşılar. Üst ağzı takviyeye, yan ağzı pompaya gider. EPC\'de listelidir; aracın üstündeki yeri bulunamadı, modeldeki yer (sol davlumbaz, hava filtresi ile hidrolik deposu arasında) varsayımdır.',
    en: 'On the diesel the vacuum tank stores what the pump draws: it fills while the engine runs and covers a few quick brake applications before the pump catches up. Its top port goes to the booster, the side port to the pump. The EPC lists it; where it sits on the LN106 was not found, so the model\'s place (left apron between the air cleaner and the PS reservoir) is an assumption.',
    pn: v('vakum deposu 44704-35070 (EPC satırı) · yeri doğrulanmadı ?', 'vacuum tank 44704-35070 (EPC row) · location unconfirmed ?'),
  },
  'k:brakeMaster': {
    tr: 'Tandem ana silindir takviyenin önüne cıvatalıdır: iki piston arka arkaya iki ayrı devreyi (ön, arka) basar; biri kaçırırsa öteki fren yapmayı sürdürür. Çıkışlar sol yanındadır.',
    en: 'The tandem master cylinder bolts to the booster\'s front: two pistons in line pressurise two separate circuits (front, rear), so one leaking still leaves the other braking. The outlets are on its left side.',
    pn: v('47201-35750 → 3D050 → 3D161 (1994-08\'den, LN106/107; sağdan direksiyon satırı ?) · çap Toyota kaynağında yok', '47201-35750 → 3D050 → 3D161 (from 1994-08, LN106/107; RHD row ?) · bore not in Toyota sources'),
  },
  'k:brakeReservoir': {
    tr: 'Saydam depo ana silindirin üstünde iki boyunla oturur ve iki devrenin hidroliğini ayrı bölmelerde tutar; kapağındaki şamandıralı seviye müşiri hidrolik azalınca gösterge lambasını yakar.',
    en: 'The translucent reservoir sits on the master cylinder on two necks and holds the two circuits\' fluid in separate chambers; the float level switch in its cap lights the warning lamp as the fluid drops.',
    pn: v('47202-35220 → 47202-35321 (1994-08) · kapak 84460-35040 → 47230-20140 (seviye müşirli) · süzgeç 47299-24010 (?)', '47202-35220 → 47202-35321 (1994-08) · cap 84460-35040 → 47230-20140 (with level switch) · strainer 47299-24010 (?)'),
  },
  'k:frontTubes': {
    tr: 'Ön devre çelik boruları: ana silindirden sol şasi kirişinin üstündeki 3 yollu bağlantıya, oradan sol hortum braketine (No.1) ve ön traversin arkasından sağ kirişe geçip sağ hortum braketine (No.2). Kelepçelerle kirişe bağlıdır.',
    en: 'The front circuit\'s steel tubes: from the master to the 3-way on the left rail\'s top, then to the left hose bracket (No.1) and, across the back of the front crossmember to the right rail, to the right hose bracket (No.2). Clamped to the rails.',
    pn: v('47311 · 47312 · 47313 (No.1–3) · 3 yollu 90413-10194 / 90412-10108', '47311 · 47312 · 47313 (No.1–3) · 3-ways 90413-10194 / 90412-10108'),
  },
  'k:frontHoses': {
    tr: 'İki esnek hortum şasiden aksa iner: ön aks yaprak yaylar üzerinde hareket eder, boru bunu kaldıramaz. Şasi braketi kirişin dış yüzünde, aks braketi kovan borusunun üstündedir.',
    en: 'Two flexible hoses drop from the frame to the axle: the front axle moves on its leaf springs and a rigid tube could not follow. The frame bracket is on the rail\'s outer face, the axle bracket on the tube\'s top.',
    pn: v('hortum 90947-02583 → 02383, 2× · braketler 47351-35120 / 47353-35080', 'hose 90947-02583 → 02383, 2× · brackets 47351-35120 / 47353-35080'),
  },
  'k:caliperTubes': {
    tr: 'Aks braketinden kalipere giden kısa çelik borular: aks üzerinde kaliper aksla birlikte hareket ettiği için esnek hortuma gerek kalmaz. Sağ ve sol ayrı numaradır.',
    en: 'Short steel tubes from the axle bracket to the caliper: the caliper moves with the axle, so no hose is needed here. Left and right carry their own numbers.',
    pn: '47341-35120 / 47343-35120',
  },
  'k:rearTube': {
    tr: 'Arka devre borusu ana silindirin arka çıkışından sol şasi kirişinin üstü boyunca aksa kadar iner (No.1–3), LSPV\'ye girer ve LSPV\'den traversin altındaki hortum braketine çıkar (No.4). Kelepçe ve yalıtkanlarla kirişe tutturulur.',
    en: 'The rear circuit\'s tube runs from the master\'s rear outlet along the left rail\'s top to the axle (No.1–3), enters the LSPV and leaves it for the hose bracket under the crossmember (No.4). Clamps and insulators hold it to the rail.',
    pn: v('47321 … 47325 (No.1–5) · ara bağlantı 90413-10162 · kelepçe/yalıtkan 47393-35060', '47321 … 47325 (No.1–5) · way 90413-10162 · clamp/insulator 47393-35060'),
  },
  'k:lspv': {
    tr: 'Yük algılayan oransal valf şasiye bağlıdır ve arka frenlere giden basıncı yüke göre kısar: boş kasada arka tekerlerin erken kilitlenmesini önler, yüklüyken tam basınç verir. Hava alma vidası üstündedir.',
    en: 'The load-sensing proportioning valve bolts to the frame and limits the pressure to the rear brakes by load: with an empty bed it keeps the rear wheels from locking early, laden it passes full pressure. Its bleeder is on top.',
    pn: v('47910-35130 → 47910-35140 (1991-08\'den, doğrulandı) · braket 47931-35080 · hava alma 47547-27020 · kapak 31478-30010', '47910-35130 → 47910-35140 (from 1991-08, verified) · bracket 47931-35080 · bleeder 47547-27020 · cap 31478-30010'),
  },
  'k:lspvSpring': {
    tr: 'Valfin kolu bir yayla aks kovanındaki brakete bağlıdır: yük binince şasi aksa yaklaşır, yay gevşer ve kol valfi daha çok açar. Zemberek halkaları iki ucu bağlar; yayın boyu ayardır.',
    en: 'The valve\'s lever hangs on a spring from a bracket on the axle housing: as load comes on, the frame drops toward the axle, the spring slackens and the lever opens the valve further. Shackles link both ends; the spring\'s length is the adjustment.',
    pn: v('yay 47920-35080 · zemberekler 47935-35020 / 47936-35030 · aks braketi 47933-35070 → 35071', 'spring 47920-35080 · shackles 47935-35020 / 47936-35030 · axle bracket 47933-35070 → 35071'),
  },
  'k:rearHose': {
    tr: 'Arka esnek hortum traversin altındaki braketten aks kovanındaki tee bağlantısına iner; arka aksın yaprak yaylar üzerindeki hareketini karşılar.',
    en: 'The rear flexible hose drops from the bracket under the crossmember to the tee on the axle housing, taking up the rear axle\'s travel on its leaf springs.',
    pn: '96940-34406 → 96940-34405',
  },
  'k:axleTubes': {
    tr: 'Aks kovanının üstünde iki çelik boru tee bağlantısından tekerlek silindirlerine gider: sol kısa, sağ uzun ve banjo kubbesinin arkasından aşar. Fren tablasından geçerek silindirin arkasına bağlanırlar.',
    en: 'Two steel tubes on the axle housing run from the tee to the wheel cylinders: the left short, the right long and over the back of the banjo\'s dome. They pass through the backing plate into the cylinder\'s rear.',
    pn: v('arka boru takımının No.4 / No.5\'i (47321 … 47325)', 'No.4 / No.5 of the rear tube set (47321 … 47325)'),
  },
  'k:accelPedal': {
    tr: 'Gaz pedalı torpido duvarındaki küçük askıdan sarkan bir koldur; alt ucundaki uzun lastik pabuç tabana yakın durur. Kolun ortasındaki küre ara çubuğu iter. Motor devriyle birlikte iner.',
    en: 'The accelerator pedal is an arm hanging from a small hanger on the firewall; the long rubber pad at its foot sits near the floor. The ball midway on the arm drives the connecting rod. It goes down with engine rpm.',
    pn: '78120-89146',
  },
  'k:accelLink': {
    tr: 'Ara çubuk torpido duvarındaki lastik geçişten geçip motor tarafındaki manivelânın alt koluna bağlanır; manivelâ duvara cıvatalı brakette döner ve üst kolu gaz telini çeker. Pedal kuvveti ve hareketi burada tele çevrilir.',
    en: 'The connecting rod passes through a grommet in the firewall to the bellcrank\'s lower arm on the engine side; the bellcrank turns in a bracket bolted to the wall and its upper arm pulls the cable. Pedal force and travel become cable pull here.',
    pn: v('bağlantı 78100-22101 → 35071 · ara çubuk 78104-22140', 'link 78100-22101 → 35071 · connecting rod 78104-22140'),
  },
  'k:accelCable': {
    tr: 'Gaz teli dış kılıf içinde kayan çelik bir iç teldir: kılıfın iki ucu ayar somunlarıyla manivelâ braketine ve pompadaki desteğe sabittir, iç tel manivelâdan pompanın gaz koluna çekişi iletir. Boşluğu ayar somunlarıyla alınır.',
    en: 'The accelerator cable is a steel inner wire sliding in an outer casing: the casing\'s ends are fixed by adjusting nuts to the link bracket and to the support on the pump, the wire carries the pull from the bellcrank to the pump\'s throttle lever. The slack is taken up at the nuts.',
    pn: '78180-89150',
  },
  'k:cableSupport': {
    tr: 'Tel desteği enjeksiyon pompasının yanına cıvatalı bir sactır ve kılıfın pompa ucunu tutar; iç tel pompanın gaz koluna takılır. Kol pompanın yakıt ayar manşonunu döndürür: teldeki çekiş ne kadarsa motor o kadar yakıt alır.',
    en: 'The cable support is a plate bolted to the injection pump\'s side holding the casing\'s pump end; the wire hooks to the pump\'s throttle lever. The lever turns the pump\'s metering sleeve: the engine gets as much fuel as the cable pulls.',
    pn: v('destek 78472-35010 · gaz kolu pompa komplenin parçası (2210)', 'support 78472-35010 · throttle lever part of the pump assy (2210)'),
  },
};
