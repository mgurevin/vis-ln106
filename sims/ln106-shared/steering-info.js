// What every steering part is for, Turkish first and English after, keyed s:<key> with the keys of steering.js
// STEERING_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, 1988-99), groups 4501
// (steering column & shaft), 4504 (steering wheel), 4505 (front steering gear & link, power steering diagrams),
// 4502 (vane pump & reservoir), 4503 (power steering tube) and 8301 (meter, speedometer drive cable), read on
// partsouq in December 2026; "→" marks a superseded number. A pn given as {tr, en} carries a word that needs
// translating. The column, gear, drag link and knuckle arm rows are the right-hand-drive ones (the catalogue model is
// RHD); the left-hand-drive numbers were not read. Positions are the model's: the gear on the left rail ahead of
// the axle, the pump on the right of the engine, the reservoir on the right inner fender.
const v = (tr, en) => ({tr, en});
export const ST_INFO = {
  's:wheel': {
    tr: 'Direksiyon simidi 380 mm çapında, iki kollu; sürücünün döndürme kuvvetini ana mile verir. Göbeği milin konik ucuna oturur ve tek somunla tutulur. SOL / DÜZ / SAĞ düğmeleri (tuşlar , . C) simidi döndürür: tam dönüşte 605° (1.7 tur), bir uçtan ötekine 3.4 tur; sürüş döngüsü 8-12 s\'de sağa kavis alır, 20-27 s\'de sola tam döner. Bu sayılar 6.4 m en küçük dönüş yarıçapından (JDM katalog) ve 20.5 genel orandan türetildi; LN106 için katalog oranı bulunamadı (1979 Hilux 4WD kutusu 20.5–23.5 değişken). Simit boşluğu en çok 30 mm (servis kitabı).',
    en: 'The 380 mm two-spoke steering wheel hands the driver\'s torque to the main shaft. Its hub sits on the shaft\'s taper and is held by one nut. The LEFT / STRAIGHT / RIGHT buttons (keys , . C) turn it: 605° (1.7 turns) at full lock, 3.4 turns lock to lock; the drive cycle bends right at 8-12 s and turns full left at 20-27 s. The figures derive from the 6.4 m minimum turning radius (JDM catalogue) and an overall ratio of 20.5; no catalogue ratio was found for the LN106 (the 1979 Hilux 4WD gear is a variable 20.5–23.5). Free play 30 mm max (service manual).',
    pn: '45100-35270 → 45100-35281',
  },
  's:pad': {
    tr: 'Göbek pedi korna düğmesidir: basıldığında kontak yayı üzerinden korna devresini kapatır. Altında simidi mile bağlayan somun bulunur.',
    en: 'The hub pad is the horn button: pressed, it closes the horn circuit through the contact spring. Under it is the nut that holds the wheel on the shaft.',
    pn: v('korna düğmesi 45130-35240-03 (gri, 88/09–90/07) → 45130-35241-03 (90/08–91/08) · kontak plakası 45105-35040 → -35041 · takoz 90540-08014 ×4 · ara parça 90561-03001 ×4 · somun 90179-12086 (EPC 4504 LN106-PRMSS; önceki kartın 45112-35100 / 45142-35050 numaraları bu figürde yok)', 'horn button 45130-35240-03 (grey, 88/09–90/07) → 45130-35241-03 (90/08–91/08) · contact plate 45105-35040 → -35041 · cushion 90540-08014 ×4 · spacer 90561-03001 ×4 · nut 90179-12086 (EPC 4504 LN106-PRMSS; the earlier card\'s 45112-35100 / 45142-35050 are not in this figure)'),
  },
  's:mainShaft': {
    tr: 'Ana mil kolon borusunun içinde döner: üstte bir bilyeli yatak, altta bir burç üzerinde. Simidin dönüşünü torpido duvarındaki kardan mafsalına taşır; simitle aynı açıyı döner.',
    en: 'The main shaft turns inside the column tube on a ball bearing at the top and a bush at the bottom. It carries the wheel\'s rotation to the universal joint at the firewall, turning through the same angle as the wheel.',
    pn: v('45210-35140 · yatak 90363-18010 · burç 45273-16010', '45210-35140 · bearing 90363-18010 · bush 45273-16010'),
  },
  's:columnTube': {
    tr: 'Kolon borusu ana mili sarar ve onu gösterge paneli taşıyıcısına asılı tutar; alt ucundaki yatak yuvası torpido duvarına yaklaşır. Pedalların arasından, debriyaj ile fren pedalı kollarının ortasından geçer.',
    en: 'The column tube wraps the main shaft and hangs it from the dash brace; the bearing housing at its lower end comes down to the firewall. It passes between the pedals, midway between the clutch and brake pedal arms.',
    pn: v('45870-35111 (sağdan direksiyon)', '45870-35111 (RHD)'),
  },
  's:columnCovers': {
    tr: 'Üst ve alt plastik kapaklar simidin hemen arkasında kolonu, kontak anahtarını ve kumanda kollarının tabanını örter.',
    en: 'The upper and lower plastic covers hide the column, the ignition switch and the base of the stalks just behind the wheel.',
    pn: v('PNC 45286 / 45287 (tam numara okunmadı)', 'PNC 45286 / 45287 (full numbers not read)'),
  },
  's:columnBracket': {
    tr: 'Üst braket kolon borusunu kelepçeler ve gösterge paneli taşıyıcı kirişine cıvatalar; kolonun ağırlığını ve sürücünün simide bindirdiği kuvveti gövdeye verir.',
    en: 'The upper bracket clamps the column tube and bolts it to the dash reinforcement beam; it carries the column\'s weight and the loads the driver puts on the wheel into the body.',
    pn: v('numara okunmadı (4501 grubu)', 'number not read (group 4501)'),
  },
  's:holeCover': {
    tr: 'Kolon deliği kapağı torpido duvarındaki açıklığı lastik bir manşonla kapatır: motor sesi, ısı ve su kabine girmez; mil içinden serbestçe döner.',
    en: 'The column hole cover seals the opening in the firewall with a rubber sleeve: engine noise, heat and water stay out of the cab while the shaft turns freely through it.',
    pn: '45025-35170',
  },
  's:interShaft': {
    tr: 'Ara mil No.2 iki kardan mafsalıyla kolonu direksiyon kutusunun giriş miline bağlar; mafsallar kolon ile kutu arasındaki açı farkını alır. Lastik koruyucu torpido duvarı tarafındaki mafsalı örter. Modelde iki mafsal arasında simitle aynı açıyı döner (kardan mafsalları ortalamada 1:1).',
    en: 'Intermediate shaft No.2 joins the column to the gear\'s input shaft through two universal joints, which take up the angle between column and gear. The rubber protector covers the joint at the firewall end. In the model it turns through the wheel\'s angle between the two joints (universal joints average 1:1).',
    pn: v('45860-35090 → 45860-35100 · koruyucu 45636-35030', '45860-35090 → 45860-35100 · protector 45636-35030'),
  },
  's:gearBox': {
    tr: 'Hidrolik direksiyon kutusu dolaşan bilyeli tiptir: giriş mili üzerindeki sonsuz vida bilyeli somunu ileri geri sürer, somunun dişleri sektör milini döndürür. Pompanın basıncı somunu piston gibi iterek sürücünün kuvvetine eklenir. Gövde sol şasi kuşağının dışına, ön aksın önüne cıvatalıdır. Sonsuz vida ön yükü 0.3–0.5 N·m, toplam 0.5–0.9 N·m (servis kitabı). Modelde 605° simit, çekme kolu üzerinden sektör milini sağa 16°, sola 37° döndürür; eşitsizlik aks başı kolunun çekme koluna açısından gelir, kutunun gerçek oranı değildir (kutu içi yaklaşık kuruldu).',
    en: 'The power steering gear is the recirculating-ball type: the worm on the input shaft drives the ball nut back and forth and the nut\'s rack teeth turn the sector shaft. Pump pressure pushes the nut like a piston, adding to the driver\'s effort. The housing bolts to the outside of the left rail ahead of the front axle. Worm preload 0.3–0.5 N·m, total 0.5–0.9 N·m (service manual). In the model 605° at the wheel swings the sector shaft 16° to the right and 37° to the left through the drag link; the inequality comes from the knuckle arm\'s angle to the link, not from the gear\'s true ratio (the gear\'s internals are approximate).',
    pn: v('kutu komple 44110-35180 (sağdan direksiyon) · gövde 44107-35130 · conta takımı 04445-35100', 'gear assy 44110-35180 (RHD) · housing 44107-35130 · gasket kit 04445-35100'),
  },
  's:valveBody': {
    tr: 'Kontrol valfi giriş milinin ucundaki burulma çubuğuyla çalışan döner valftir: sürücü döndürdükçe pompa basıncını bilyeli somunun (güç pistonunun) bir yüzüne yönlendirir. Basınç ve dönüş rakorları valf gövdesinin üzerindedir.',
    en: 'The control valve is a rotary valve worked by the torsion bar at the end of the input shaft: as the driver turns, it routes pump pressure to one face of the ball nut (the power piston). The pressure and return unions sit on the valve body.',
    pn: v('valf ve bilyeli somun 44120-35170 · rakor yuvaları 90410-06005 · O-ring 90301-64005 · piston halkası 90562-67002', 'valve w/ ball nut 44120-35170 · union seats 90410-06005 · O-ring 90301-64005 · piston ring 90562-67002'),
  },
  's:sectorShaft': {
    tr: 'Sektör (çapraz) mili bilyeli somunun dişlerinden dönüş alır ve alttan çıkarak pitman kolunu taşır; iğneli yataklarda döner, yan kapaktaki ayar vidası dişli boşluğunu ayarlar. Modelde pitman koluyla birlikte salınır; bilyeli somun bu sırada sonsuz vida boyunca kayar.',
    en: 'The sector (cross) shaft takes its rotation from the ball nut\'s teeth and leaves the housing at the bottom to carry the pitman arm; it turns in needle bearings and the adjusting screw in the side cover sets the mesh. In the model it swings with the pitman arm while the ball nut slides along the worm.',
    pn: v('mil 44111-60010 · yan kapak 44108-60010 · ayar vidası 45357-22010 · kilit somunu 44142-22020 · iğneli yatak 90364-32001 · keçe 90311-32015', 'shaft 44111-60010 · side cover 44108-60010 · adjusting screw 45357-22010 · lock nut 44142-22020 · needle bearing 90364-32001 · oil seal 90311-32015'),
  },
  's:gearBracket': {
    tr: 'Braket direksiyon kutusunu şasi kuşağının dış yüzüne bağlar; dört cıvatayla kuşağa, kutunun kulaklarına da ayrı cıvatalarla tutunur.',
    en: 'The bracket ties the steering gear to the outer face of the frame rail: four bolts into the rail, separate bolts into the housing\'s ears.',
    pn: v('45312-35120 (hidrolik direksiyonlu, sağdan direksiyon)', '45312-35120 (with power steering, RHD)'),
  },
  's:pitmanArm': {
    tr: 'Pitman kolu sektör milinin frezeli ucuna oturur ve büyük bir somunla sıkılır; aşağı sarkar ve ucundaki bilye ile rotu ileri geri çeker. Sektör milinin birkaç derecelik dönüşü kolun ucunda santimetrelere dönüşür. Modelde kol sektör milinden 10 cm aşağı iner, sol kuşağın altından içeri kıvrılıp bilyesini çekme kolunun hizasına getirir; direksiyon döndükçe salınımı izlenir.',
    en: 'The pitman arm sits on the sector shaft\'s splines and is pulled up by a large nut; it hangs down and pushes or pulls the drag link with the ball at its end. A few degrees of sector rotation become centimetres at the arm\'s tip. In the model the arm drops 10 cm from the sector shaft and cranks inboard under the left rail to bring its ball in line with the drag link; its swing follows the wheel.',
    pn: v('45401-35140 (hidrolik direksiyonlu) · somun 90170-22058', '45401-35140 (with power steering) · nut 90170-22058'),
  },
  's:dragLink': {
    tr: 'Rot (çekme kolu) pitman kolunun bilyesinden geriye, sol aks başının direksiyon koluna uzanır; iki ucunda yaylı bilye yuvaları, vidalı tapalar ve toz keçeleri vardır. Pitman kolunun hareketini aks başına verir, aks başı tekerleği kingpin ekseni etrafında döndürür. Sol aks başı kolunun yay plakası üzerinden içeri yükselen dalındaki bilyeye bağlanır; iki ucu küresel mafsaldır, model kolun salınımını çözer.',
    en: 'The drag link runs rearward from the pitman arm\'s ball to the steering arm of the left knuckle; at both ends are spring-loaded ball seats, screw plugs and dust seals. It carries the pitman arm\'s motion to the knuckle, which swings the wheel about the kingpin axis. It meets the ball on the left knuckle arm\'s inboard branch over the spring plate; both ends are ball joints and the model solves the link\'s swing.',
    pn: v('45440-35070 (sağdan direksiyon) · toz keçesi 45447-35020 · bilye yuvası, yay ve tapa 4505 grubunda', '45440-35070 (RHD) · dust seal 45447-35020 · ball seat, spring & plug in group 4505'),
  },
  's:tieRod': {
    tr: 'Rot mili aksın arkasında iki aks başı direksiyon kolunu birbirine bağlar; sol tekerlek dönerken sağ tekerleği de döndürür. İki ucu diştir; rot başları içine vidalanır ve mil döndürülerek ön düzen (toe) ayarlanır. Model sağ aks başının açısını rot milinin boyundan çözer: dış teker 26.3° iken iç teker 34.7° döner (Ackermann; ideal 33.4°). Aks başı kolları kingpin ekseninden 7.5 cm içeri, 20 cm geriye uzanır.',
    en: 'The tie rod joins the two knuckle steering arms behind the axle, so the right wheel follows the left. Both ends are threaded: the tie rod ends screw into it and turning the rod sets the toe. The model solves the right knuckle\'s angle from the rod\'s length: with the outer wheel at 26.3° the inner turns 34.7° (Ackermann; ideal 33.4°). The knuckle arms reach 7.5 cm inboard and 20 cm back from the kingpin axes.',
    pn: v('45461-35120 · aks başı kolları 45612-35130 (sol) / 45601-35070 (sağ)', '45461-35120 · knuckle arms 45612-35130 (LH) / 45601-35070 (RH)'),
  },
  's:tieRodEnds': {
    tr: 'Rot başları konik saplamalı bilyeli mafsallardır: saplama aks başı kolundaki delikten geçer ve kale somunuyla (kopilyalı) tutulur; dişli gövdeleri mile vidalanır ve kelepçelerle kilitlenir. Sol ve sağ dişler ters yönlüdür.',
    en: 'The tie rod ends are ball joints with tapered studs: the stud passes through the knuckle arm\'s eye and is held by a castle nut with a cotter pin; their threaded shanks screw into the rod and are locked by clamps. Left and right threads run opposite ways.',
    pn: v('sağ 45046-39255 → 45046-39256 · sol 45047-39155 → 45047-39156 · kelepçe 45466-55020 · kale somunu 90171-14042', 'RH 45046-39255 → 45046-39256 · LH 45047-39155 → 45047-39156 · clamp 45466-55020 · castle nut 90171-14042'),
  },
  's:damper': {
    tr: 'Direksiyon amortisörü aks kovanı ile rot mili arasına yatay bağlanmış bir hidrolik sönümleyicidir; tekerleklerin yoldan aldığı darbelerin simide titreşim olarak gelmesini ve "shimmy" salınımını söndürür. Uçları lastik takozlar ve pullarla tutulur. Modelde mili rot miliyle birlikte uzayıp kısalır.',
    en: 'The steering damper is a hydraulic damper fitted horizontally between the axle housing and the tie rod; it kills the kick the wheels pick up from the road before it reaches the steering wheel and damps shimmy. Its ends are held in rubber cushions with retainers. In the model its rod strokes with the tie rod.',
    pn: v('45700-39035 · lastik 90948-01001 · pul 90948-02003 / 90948-02006 · somun 94182-10800 / 90171-12028', '45700-39035 · cushion 90948-01001 · retainers 90948-02003 / 90948-02006 · nuts 94182-10800 / 90171-12028'),
  },
  's:psPump': {
    tr: 'Kanatlı pompa motorun SOL önünde, triger kapağının sol kenarının dışında ve krank hizasında durur; krank kasnağından V kayışıyla döner (EPC kayış şeması MAB777C: VP solda, CK hizasında — önceki sürüm onu sağa çizmişti). Depodan emdiği yağı yaklaşık 70-80 bar\'a basar ve basınç hattıyla direksiyon kutusunun kontrol valfine gönderir. Akış kontrol valfi devirle değişen debiyi sabitler. Braketi içe doğru bloğun sol yüzüne cıvatalıdır.',
    en: 'The vane pump sits at the front LEFT of the engine, outside the timing cover\'s left edge level with the crank; the V-belt from the crank pulley turns it (EPC belt diagram MAB777C: VP on the left level with CK — the earlier version drew it on the right). It draws fluid from the reservoir, raises it to roughly 70-80 bar and sends it down the pressure line to the gear\'s control valve. A flow-control valve evens out the delivery as engine speed changes. Its bracket bolts inboard to the block\'s left face.',
    pn: v('44320-35440 · emiş rakoru 44337-30010 · basınç rakoru 44308-35060 (O-ring 90301-22001)', '44320-35440 · suction union 44337-30010 · pressure union 44308-35060 (O-ring 90301-22001)'),
  },
  's:psPulley': {
    tr: 'Pompa kasnağı pompa miline kama ile oturur; V kayışı krank kasnağının ikinci kanalından sola gelir (EPC 44310A). Kayış gerginliği pompa braketinin ayar yarığından verilir.',
    en: 'The pump pulley sits on the pump shaft on a key; the V-belt comes from the second groove of the crank pulley to the left (EPC 44310A). Belt tension is set at the pump bracket\'s adjusting slot.',
    pn: v('kasnak 44311-22070 · kama 90280-05008 · V kayışı PNC 44310A (numara okunmadı)', 'pulley 44311-22070 · key 90280-05008 · V-belt PNC 44310A (number not read)'),
  },
  's:psReservoir': {
    tr: 'Yağ deposu pompadan ayrı, sol iç çamurluğa lastik takozlarla asılı bir kutudur, hava filtresi kutusunun önünde; kapağının altındaki süzgeç dönen yağı filtreler, kapaktaki çubukla seviye okunur. Emiş hortumuyla pompayı besler, dönüş hattı yağı buraya getirir. Yeri: sağdan direksiyonlu LN1xx fotoğraflarında sol çamurluktadır; soldan direksiyonlu bu araç için 1995 Brezilya fotoğrafı sağ çamurluk diye okunmuştu — pompa solda olduğuna göre depo da solda çizildi (?).',
    en: 'The reservoir is a separate can hung on the left inner fender in rubber cushions, ahead of the air cleaner case; the strainer under its cap filters the returning fluid and the dipstick in the cap reads the level. It feeds the pump through the suction hose and takes the return line back. Place: the RHD LN1xx photographs show it on the left apron; for this LHD truck a 1995 Brazilian photo had been read as the right apron — with the pump on the left the reservoir is drawn on the left too (?).',
    pn: v('44360-35091 → 44360-35092 · kapak 44305-22040 / 44305-35010', '44360-35091 → 44360-35092 · cap 44305-22040 / 44305-35010'),
  },
  's:psFluid': {
    tr: 'Direksiyon hidroliği ATF Dexron II\'dir (kılavuzun belirttiği yağ). CAM görünümünde depodaki seviye kırmızımsı gövde olarak görünür; kutu ve hatlar da bu yağla doludur. Kapasite okunmadı.',
    en: 'The steering fluid is ATF Dexron II, as the manual specifies. The GLASS view shows the level in the reservoir as a reddish body; the gear and lines are full of the same fluid. The capacity was not read.',
    pn: v('ATF Dexron II (kılavuz)', 'ATF Dexron II (manual)'),
  },
  's:suctionHose': {
    tr: 'Emiş hortumu depodan sol çamurluk boyunca içe ve aşağı, pompanın üst rakoruna iner; basınçsız geniş kesitli lastik hortumdur, iki ucu kelepçelidir.',
    en: 'The suction hose drops from the reservoir inboard and down along the left apron to the pump\'s upper union; a wide, low-pressure rubber hose with a clamp at each end.',
    pn: v('44348-35130 · kelepçe 90460-26001', '44348-35130 · clamps 90460-26001'),
  },
  's:pressureLine': {
    tr: 'Basınç hattı pompanın alt rakorundan çıkan yüksek basınç hortumuyla başlar, sol yaprak yayın iç yanından şasi kirişinin altına iner, çelik boruyla ön traverse kadar ileri gider ve kutunun dışından yukarı dönerek kontrol valfinin üst rakoruna girer. Pompanın tüm basıncını taşır; hortum kısmı motorun titreşimini alır. Güzergâh modelindir.',
    en: 'The pressure line starts as a high-pressure hose off the pump\'s lower union, drops inboard of the left leaf spring under the frame rail, continues as a steel tube forward to the front crossmember and turns up outside the gear into the control valve\'s upper union. It carries the pump\'s full pressure; the hose section takes up the engine\'s movement. The route is the model\'s.',
    pn: v('boru 44410-35170 · hortum 44411-35330', 'tube 44410-35170 · hose 44411-35330'),
  },
  's:returnLine': {
    tr: 'Dönüş hattı valfin alt rakorundan çıkar, kutunun yanından yukarı döner ve hortumla deponun ön girişine gelir; basınçsızdır, kelepçelidir. Yağ depoda süzülüp yeniden pompaya gider.',
    en: 'The return line leaves the valve\'s lower union, turns up beside the gear and reaches the reservoir\'s front inlet through the hose; it is unpressurised and clamped. The fluid is strained in the reservoir and goes round again.',
    pn: v('boru 44416-35090 · hortum 44412-35120 · depo giriş hortumu 90447-18036 · kelepçe 90460-01001', 'tube 44416-35090 · hose 44412-35120 · reservoir inlet hose 90447-18036 · clamps 90460-01001'),
  },
  's:speedoCable': {
    tr: 'Kilometre saati teli transfer kutusunun üstündeki sürülen dişli kovanından çıkar, tünelin yanından torpido duvarındaki lastikten geçer ve gösterge grubunun arkasına tırtıllı somunla bağlanır. İçindeki esnek mil çıkış şaftının dönüşünü (6/19 oranla) saate taşır; saat bu dönüşten hızı ve kilometreyi üretir.',
    en: 'The speedometer cable leaves the driven-gear sleeve on top of the transfer case, runs beside the tunnel through a grommet in the firewall and screws to the back of the combination meter with a knurled nut. The flexible shaft inside carries the output shaft\'s rotation (at 6/19) to the meter, which makes speed and distance from it.',
    pn: v('83710-89174 (LN106, sağdan direksiyon) · takometreli: 83710-89199', '83710-89174 (LN106, RHD) · with tachometer: 83710-89199'),
  },
};
