// What every clutch part is for, Turkish first and English after, keyed c:<key> with the keys of clutch.js
// CLUTCH_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, G52, 1988-99), groups 1301,
// 3101, 3102, 3103, 3105 and 3302, read in December 2026; "→" marks a superseded number, "⇄" two interchangeable
// ones. A pn given as {tr, en} carries a word that needs translating. The pedal, its shaft and the master-to-hose
// tube are listed for right-hand drive only; the left-hand-drive numbers were not found.
const v = (tr, en) => ({tr, en});
export const CL_INFO = {
  'c:flywheel': {
    tr: 'Volan krankın arka ucuna cıvatalıdır: dört silindirin darbeli dönüşünü ataletiyle düzeltir, debriyaj diskinin sürtünme yüzeyini taşır ve marş dişlisini üzerinde tutar. Üç pim baskı kapağını volana merkezler.',
    en: "The flywheel bolts to the crank's rear end: its inertia smooths the four cylinders' pulses, it carries the clutch disc's friction face and holds the starter ring gear. Three dowel pins centre the clutch cover on it.",
    pn: v('13405-54070 · pimler 90250-08054, 3×', '13405-54070 · dowels 90250-08054, 3×'),
  },
  'c:ringGear': {
    tr: 'Marş dişlisi volanın çevresine ısıtılarak geçirilmiş ayrı bir çelik halkadır; marş motorunun dişlisi buraya girer ve motoru döndürür. Modelde 118 diş.',
    en: "The starter ring gear is a separate steel ring shrunk onto the flywheel's rim; the starter motor's pinion engages here and turns the engine. 118 teeth in the model.",
    pn: '13453-54010',
  },
  'c:flywheelBolts': {
    tr: 'Sekiz M12 cıvata volanı krank flanşına çeker; belirli torkla ve çapraz sırayla sıkılır.',
    en: 'Eight M12 bolts hold the flywheel to the crank flange, torqued in a cross pattern.',
    pn: '90105-12109, 8×',
  },
  'c:pilotBearing': {
    tr: 'Pilot rulmanı krankın arka ucundaki yuvada oturur ve şanzıman giriş milinin burnunu taşır; giriş mili motor ekseninde bu rulman üzerinde döner. 12 mm bilyalı rulman, EPC\'de debriyaj grubunda listelenir.',
    en: "The pilot bearing sits in the crank's rear end and carries the gearbox input shaft's nose, keeping it on the engine's axis. A 12 mm ball bearing, listed in the EPC's clutch group.",
    pn: '90363-12002 → 90363-12024',
  },
  'c:facings': {
    tr: 'İki balata halkası (Ø236) yastık sacının iki yüzüne perçinlidir; biri volana, öteki baskı plakasına sürtünür. Debriyajın aşınan parçasıdır: perçin başları yüzeye çıkınca disk değişir. Disk komple satılır.',
    en: 'Two facing rings (Ø236) are riveted to both faces of the cushion plate; one rubs on the flywheel, the other on the pressure plate. The wearing part of the clutch: when the rivet heads reach the surface the disc is replaced. The disc is sold complete.',
    pn: v('disk komple 31250-35220 → 35221 → 35222', 'disc assy 31250-35220 → 35221 → 35222'),
  },
  'c:discPlate': {
    tr: 'Dalgalı yastık sacı balataları taşır ve kavrama anında hafifçe esneyerek yumuşak bir tutuş verir. İki yan sac göbeğin flanşını sarar; durdurma pimleri burulma açısını sınırlar.',
    en: 'The wavy cushion plate carries the facings and flexes a little as the clutch bites, giving a soft take-up. Two side plates wrap the hub flange; stop pins limit the torsional travel.',
    pn: v('disk komplenin parçası', 'part of the disc assy'),
  },
  'c:discHub': {
    tr: 'Frezeli göbek giriş milinin üzerinde kayar ve diski mile bağlar: motorun torku balatalardan göbeğe, göbekten mile geçer. Pedala basılınca disk mil üzerinde serbestçe kayarak baskıdan kurtulur.',
    en: 'The splined hub slides on the input shaft and ties the disc to it: engine torque goes from the facings into the hub and on into the shaft. With the pedal down the disc slides free on the shaft.',
    pn: v('disk komplenin parçası', 'part of the disc assy'),
  },
  'c:torsionSprings': {
    tr: 'Göbek ile yastık sacı arasına yerleştirilmiş altı helezon yay motorun tork darbelerini yutar ve şanzımanın dişli gürültüsünü azaltır; rölantide gelen tıkırtı çoğu kez yorgun yaylardandır.',
    en: "Six coil springs between the hub and the cushion plate absorb the engine's torque pulses and quieten the gearbox's rattle; a clatter at idle is often tired springs.",
    pn: v('disk komplenin parçası', 'part of the disc assy'),
  },
  'c:pressurePlate': {
    tr: 'Dökme demir baskı plakası diski volana sıkıştırır. Üç kulakla kapağa bağlıdır ve onunla döner; diyafram yayı onu diske doğru iter, baskı rulmanı yayın parmaklarına basınca geri çekilir. Kapak komple satılır.',
    en: 'The cast-iron pressure plate clamps the disc to the flywheel. Three lugs tie it to the cover so it turns with it; the diaphragm spring pushes it onto the disc and it backs off when the release bearing presses the fingers. The cover is sold complete.',
    pn: v('baskı komple 31210-35100 → 35101', 'cover assy 31210-35100 → 35101'),
  },
  'c:diaphragm': {
    tr: 'Konik diyafram yayı kapağa dokuz perçinli dayanakla tutunur: dış kenarı baskı plakasını iter, 18 parmağı merkeze uzanır. Parmaklar ileri bastırılınca yay devrilir ve baskı kalkar; bu yüzden pedal kuvveti küçüktür.',
    en: 'The conical diaphragm spring is held in the cover by nine fulcrum rivets: its outer edge pushes the pressure plate, its 18 fingers reach the centre. Press the fingers forward and the spring flips over, lifting the clamp; that is why the pedal effort is small.',
    pn: v('baskı komplenin parçası', 'part of the cover assy'),
  },
  'c:coverShell': {
    tr: 'Preslenmiş çelik kapak volana cıvatalıdır, diyafram yayı ve baskı plakasını taşır ve onlarla birlikte döner. Üç pim onu volana merkezler; sökülüp takılırken balans işaretleri hizalanır.',
    en: 'The pressed-steel cover shell bolts to the flywheel, carries the diaphragm and the pressure plate and turns with them. Three dowels centre it on the flywheel; the balance marks are lined up on refitting.',
    pn: v('baskı komplenin parçası', 'part of the cover assy'),
  },
  'c:coverBolts': {
    tr: 'Altı M8 cıvata kapağı volana çeker; diyafram eğilmesin diye çapraz sırayla kademeli sıkılır.',
    en: 'Six M8 bolts hold the cover to the flywheel, tightened a turn at a time in a cross pattern so the diaphragm is not distorted.',
    pn: '90119-08079, 6×',
  },
  'c:releaseBearing': {
    tr: 'Baskı rulmanı dönen diyafram parmakları ile dönmeyen çatal arasındaki yataktır: ön yüzü parmaklara basar, kendisi göbeğin üzerinde döner. Pedala basıldığında ses yapıyorsa aşınmıştır. Göbekle birlikte tek parça satılır.',
    en: 'The release bearing is the bearing between the spinning diaphragm fingers and the stationary fork: its face presses the fingers while it turns on its hub. A whine with the pedal down means it is worn. Sold with its hub as one assy.',
    pn: v('rulman ve göbek 31230-35060 → 35061', 'bearing & hub 31230-35060 → 35061'),
  },
  'c:releaseHub': {
    tr: 'Rulman göbeği şanzıman ön kapağının kovanı üzerinde kayar ve çatalın iki ucuna yay kelepçeleriyle tutunur; çatal onu ileri ittikçe rulman parmaklara yaklaşır.',
    en: "The bearing hub slides on the front retainer's sleeve and is held to the fork's two tips by spring clips; as the fork pushes it forward the bearing meets the fingers.",
    pn: v('kelepçeler 31232-35020 (A tipi) · 31232-35030 (B tipi)', 'clips 31232-35020 (type A) · 31232-35030 (type B)'),
  },
  'c:fork': {
    tr: 'Debriyaj çatalı muhafazanın yan duvarındaki küresel pim üzerinde salınan bir manivelâdır: dış ucunu alt merkezin itme çubuğu arkaya iter, iki çatal ucu baskı rulmanını öne götürür. Kol oranı pedal kuvvetini azaltır.',
    en: "The release fork is a lever rocking on a ball stud in the housing wall: the release cylinder's pushrod drives its outer end back, the two prongs carry the release bearing forward. Its lever ratio cuts the pedal effort.",
    pn: '31204-35050',
  },
  'c:forkSupport': {
    tr: 'Küresel mafsal pimi muhafazaya vidalıdır; çatal üzerinde bir yay klipsiyle tutulur ve bu küre üzerinde döner. Gresi kuruyunca pedal kesik kesik gelir.',
    en: 'The ball stud screws into the housing; the fork rides on it, held by a spring clip, and pivots about the ball. When its grease dries the pedal gets notchy.',
    pn: '31236-30060',
  },
  'c:forkBoot': {
    tr: 'Lastik körük çatalın muhafazadan çıktığı deliği kapatır; toz ve suyu baskı rulmanından uzak tutar.',
    en: 'The rubber boot closes the hole where the fork leaves the housing, keeping dust and water off the release bearing.',
    pn: '31126-20070',
  },
  'c:housing': {
    tr: 'Alüminyum debriyaj muhafazası motor bloğu ile şanzıman gövdesi arasındaki ayrı dökümdür: volanı ve debriyajı sarar, şanzımanı motora taşır, çatalın mafsalını ve alt merkezi üzerinde tutar. İki numara birbirinin yerine geçer.',
    en: 'The aluminium clutch housing is the separate casting between the block and the gearbox case: it wraps the flywheel and clutch, hangs the gearbox on the engine and carries the fork pivot and the release cylinder. The two numbers are interchangeable.',
    pn: '31111-35031 ⇄ 31111-35032',
  },
  'c:housingBolts': {
    tr: 'Muhafazayı arkadan şanzıman gövdesine sekiz cıvata bağlar (çizimden); motora bağlayan cıvatalar ve sağ-sol destek sacları motor gruplarında listelenir. Dört pim gövdeyi merkezler.',
    en: 'Eight bolts hold the housing to the gearbox case (from the drawing); the bolts to the engine and the RH/LH stiffener plates are listed in the engine groups. Four dowels centre the case.',
    pn: v('91651-61045, 8× (gövdeye) · pimler 90250-12002, 4× · destek sacları 33118-35031 / 33119-25020', '91651-61045, 8× (to the case) · dowels 90250-12002, 4× · stiffeners 33118-35031 / 33119-25020'),
  },
  'c:underCover': {
    tr: 'Muhafazanın alt açıklığını kapatan sac debriyajı yol kirinden korur; sökülünce volan dişlisi ve balans işaretleri görülür. EPC bu araç için ayrı bir satır vermez.',
    en: "The plate over the housing's lower opening keeps road dirt off the clutch; with it off the ring gear and the timing marks can be seen. The EPC lists no separate row for this vehicle.",
    pn: v("EPC'de ayrı satır yok", 'no separate EPC row'),
  },
  'c:releaseCylinder': {
    tr: 'Alt merkez (çalıştırma silindiri) muhafazanın sol yanına iki cıvatayla bağlıdır: üst merkezden gelen hidrolik basınç pistonunu iter, piston da itme çubuğuyla çatalı. Tamir takımı keçe ve pistonu içerir.',
    en: "The release (slave) cylinder bolts to the housing's left side: hydraulic pressure from the master pushes its piston, and the piston drives the fork through the pushrod. A repair kit holds the cup and piston.",
    pn: v('31470-30221 → 30222 · tamir takımı 04313-12030 → 17010', '31470-30221 → 30222 · repair kit 04313-12030 → 17010'),
  },
  'c:rcPushrod': {
    tr: 'İtme çubuğu pistondan çatalın dış ucuna uzanır; körüğü silindirin ağzını kapatır. Çubuk ayarlı değildir, boşluk kendiliğinden alınır.',
    en: "The pushrod runs from the piston to the fork's outer end; its boot closes the cylinder mouth. The rod is not adjustable: the free play takes itself up.",
    pn: v('çubuk 31473-22010 → 35050 · körük 31476-22010', 'rod 31473-22010 → 35050 · boot 31476-22010'),
  },
  'c:rcBleeder': {
    tr: 'Hava alma vidası silindirin en üst noktasındadır: gevşetilip pedala basılınca hidrolikteki hava buradan çıkar. Kapağı kiri dışarıda tutar.',
    en: "The bleeder plug is at the cylinder's highest point: loosened while the pedal is pumped, it lets the air out of the hydraulics. Its cap keeps the dirt out.",
    pn: v('vida 47547-12010 · kapak 31478-30010', 'plug 47547-12010 · cap 31478-30010'),
  },
  'c:rcBolts': {
    tr: 'İki M8×25 cıvata alt merkezi muhafazaya bağlar.',
    en: 'Two M8×25 bolts hold the release cylinder to the housing.',
    pn: '91611-60825 → 91611-B0825, 2×',
  },
  'c:hose': {
    tr: 'Esnek hortum şasiye bağlı boru ile motorla birlikte hareket eden boru arasındaki köprüdür; motor takozlarında kıpırdasa da hidrolik hat kopmaz. Şasideki braket onu taşır.',
    en: 'The flexible hose bridges the tube on the frame and the tube that moves with the engine, so the line survives the engine rocking on its mounts. A bracket on the frame carries it.',
    pn: v('hortum 96814-50260 · braket 31484-35121', 'hose 96814-50260 · bracket 31484-35121'),
  },
  'c:tube': {
    tr: 'İki çelik boru: üst merkezden şasideki hortum braketine inen boru ve hortumdan alt merkeze giden kısa boru. Hidrolik yağ pedal kuvvetini bu hat boyunca iletir.',
    en: 'Two steel tubes: one down from the master cylinder to the hose bracket on the frame, a short one from the hose to the release cylinder. The fluid carries the pedal force along this line.',
    pn: v('31481-35290 (üst merkez-hortum, sağdan direksiyon) · 31482-35150 (hortum-alt merkez)', '31481-35290 (master to hose, RHD) · 31482-35150 (hose to release cylinder)'),
  },
  'c:masterCylinder': {
    tr: 'Üst merkez (debriyaj merkezi) torpido duvarına iki somunla bağlıdır: pedal itme çubuğunu içeri bastıkça pistonu hidrolik yağı boruya basar. Pedalın yere inmesi çoğu kez burada kaçıran keçedir.',
    en: 'The clutch master cylinder bolts to the firewall on two nuts: as the pedal pushes the rod in, its piston forces fluid down the tube. A pedal that sinks to the floor is usually a cup leaking here.',
    pn: v('31410-35270 → 35271 · conta 31415-10010 · tamir takımı 04311-22040 → 12060 → 60150 → 12110', '31410-35270 → 35271 · gasket 31415-10010 · repair kit 04311-22040 → 12060 → 60150 → 12110'),
  },
  'c:reservoir': {
    tr: 'Depo üst merkezin üstünde oturur ve hidrolik yağı (fren hidroliği) tutar; şamandırası seviyeyi gösterir, kapağı havalıklıdır. Seviye düşüyorsa hat bir yerden kaçırıyordur.',
    en: 'The reservoir sits on the master cylinder and holds the fluid (brake fluid); its float shows the level, its cap is vented. A falling level means the line leaks somewhere.',
    pn: v('31402-35030 → 35090 · kapak 47230-20040 · şamandıra 31426-30011', '31402-35030 → 35090 · cap 47230-20040 · float 31426-30011'),
  },
  'c:mcPushrod': {
    tr: 'İtme çubuğu pedal kolundaki çatala pimle bağlıdır ve pedal indikçe üst merkez pistonunu iter; körük silindirin ağzını kapatır. Çubuğun boyu pedal boşluğunu ayarlar.',
    en: "The pushrod is pinned to the clevis on the pedal arm and drives the master cylinder piston as the pedal goes down; its boot closes the cylinder mouth. The rod's length sets the pedal free play.",
    pn: v('çubuk 31451-35080 · çatal 31404-35020 → 35021 → 28020 · pim 90249-08018 → 47148-34010 · körük 31454-24010 → 16010', 'rod 31451-35080 · clevis 31404-35020 → 35021 → 28020 · pin 90249-08018 → 47148-34010 · boot 31454-24010 → 16010'),
  },
  'c:pedal': {
    tr: 'Debriyaj pedalı kabinde bir mil üzerinde salınır; ayağın kuvvetini kol oranıyla çarparak itme çubuğuna verir. Sürücünün debriyajla tek temasıdır. Soldan direksiyonlu araçta pedal ve silindirler sol taraftadır; EPC sağdan direksiyon numarasını verir.',
    en: "The clutch pedal swings on a shaft in the cab and feeds the foot's force, multiplied by its lever ratio, into the pushrod. It is the driver's only contact with the clutch. On an LHD truck the pedal and cylinders sit on the left; the EPC gives the RHD number.",
    pn: v('31301-35120 (sağdan direksiyon) · lastik 31321-14020 · mil 91121-51060', '31301-35120 (RHD) · pad 31321-14020 · shaft 91121-51060'),
  },
  'c:pedalSpring': {
    tr: 'Geri getirme yayı pedalı üst dayanağına çeker; iki burç ve bilezik pedalı milinde yataklar, lastik tampon ve dayanak cıvatası üst konumu belirler.',
    en: 'The return spring pulls the pedal back to its stop; two bushes and a collar bear it on its shaft, and the rubber cushion with the stopper bolt sets the top position.',
    pn: v('yay 90507-14030 · burçlar 90386-13007, 2× · tampon 90541-06008 → 06032 → 06036 · dayanak cıvatası 90101-10369', 'spring 90507-14030 · bushes 90386-13007, 2× · cushion 90541-06008 → 06032 → 06036 · stopper bolt 90101-10369'),
  },
};
