// What every fuel and cooling part is for, Turkish first and English after, keyed y:<key> with the keys of
// fluids.js FLUID_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, double cab TW1,
// 1988-99), groups 7751 (fuel tank & tube), 2302 (fuel filter) and 1603 (radiator & water outlet), read on partsouq
// in December 2026; "→" marks a superseded number. A pn given as {tr, en} carries a word that needs translating.
// The filter cap and support rows are the right-hand-drive ones. The tank is on the RIGHT between the rail and the
// propshaft ahead of the rear axle: the owner's word, confirmed by an underside photograph of a JDM double-cab LN106
// (single cabs carry it on the left). The filter is on the left inner fender (the LHD place is the model's), the
// thermostat in the water inlet housing at the pump (manual CO-2). The 65 L capacity is from dealer listings.
const v = (tr, en) => ({tr, en});
export const FL_INFO = {
  'y:tank': {
    tr: "Yakıt deposu çelik sacdan, çift kabinde sağ şasi kuşağı ile şaft arasında, arka aksın hemen önünde asılıdır: sahibin sözü, bir JDM çift kabin LN106'nın alt fotoğrafıyla ve 'şaftın sağında' diyen yedek parça listeleriyle doğrulandı (tek kabinde depo soldadır). Kapasite 65 L (4×4). Modeldeki depo şasi elemanlarının bıraktığı boşluğa göre çizilmiştir ve gerçeğinden küçüktür. Üstünde emiş flanşı, şamandıra ve havalandırma valfi, dışında dolum boğazı, altında tahliye tapası bulunur.",
    en: "The fuel tank is pressed steel, hung on the double cab between the right rail and the propshaft just ahead of the rear axle: the owner's word, confirmed by an underside photograph of a JDM double-cab LN106 and by parts listings that say 'right of the drive shaft' (single cabs carry it on the left). Capacity 65 L (4×4). The model's tank is drawn to the space the frame members leave and is smaller than the real one. On top sit the suction flange, the sender and the breather valve; the filler neck is outboard, the drain plug below.",
    pn: v('77001-35971 → 359A2 (LN106 çift kabin, TW1) · conta 90430-12245 · tapa 90105-12018', '77001-35971 → 359A2 (LN106 double cab, TW1) · gasket 90430-12245 · plug 90105-12018'),
  },
  'y:tankBands': {
    tr: "Çift kabin deposunda kuşak yoktur: depo, üst kenarını çevreleyen flanşla kuşağın ve traverslerin braketlerine beş cıvatayla asılır (EPC 7751). Flanş sacın kıvrımıdır; cıvatalar üstten sıkılır. Askı çubuğu iki travers arasında iç tarafı taşır.",
    en: "The double-cab tank has no bands: it hangs by the flange round its upper edge on five bolts to the brackets of the rail and the crossmembers (EPC 7751). The flange is a fold of the sheet; the bolts tighten from above. The hanger bar between the two crossmembers carries the inboard side.",
    pn: v('cıvatalar 90119-08667 ×5', 'bolts 90119-08667 ×5'),
  },
  'y:tankProtector': {
    tr: 'Alt koruyucu sac deponun altını taş ve dallardan korur; deponun altına cıvatalıdır.',
    en: 'The lower protector shields the tank\'s underside from stones and brush; it bolts under the tank.',
    pn: '77161-35070',
  },
  'y:fillerPipe': {
    tr: 'Dolum borusu deponun boğazından yukarı ve dışa, kasa yan sacındaki dolum ağzına çıkar; arka kapının hemen arkasındaki kapak altında kapağı bulunur. Çift kabinde boru kısa ve diktir.',
    en: 'The filler pipe rises from the tank\'s neck up and outward to the opening in the bed side, under the lid just behind the rear door, where the cap sits. On the double cab the pipe is short and steep.',
    pn: v('boru 77201-35340 · ağız kapağı 77305-89107', 'pipe 77201-35340 · opening lid 77305-89107'),
  },
  'y:fillerHose': {
    tr: 'Lastik hortum depo boğazı ile dolum borusunu birleştirir; depo ile gövde arasındaki hareketi alır, iki ucu kelepçelidir.',
    en: 'The rubber hose joins the tank\'s neck to the filler pipe; it takes up the movement between tank and body and is clamped at both ends.',
    pn: '77213-35210',
  },
  'y:breather': {
    tr: 'Havalandırma çek valfi depoda hava alır verir: yakıt çekildikçe hava girer, dolumda taşmayı dolum borusuna geri verir; devrilmede yakıtın akmasını engeller. Hortumları valfi depoya ve dolum borusunun üstüne bağlar.',
    en: 'The breather check valve lets the tank breathe: air comes in as fuel is drawn, overflow during filling goes back to the filler pipe, and fuel cannot run out if the truck rolls over. Its hoses join the valve to the tank and to the top of the filler pipe.',
    pn: v('çek valf 90917-10054 · hortum 90446-12031 · depo hortumu No.1 90445-21883 (L=320)', 'check valve 90917-10054 · hose 90446-12031 · tank hose No.1 90445-21883 (L=320)'),
  },
  'y:suctionTube': {
    tr: 'Emiş borusu deponun üst flanşından dibe iner ve ucundaki tel filtreyle yakıtı alır; aynı flanş dönüş borusunu da taşır. Flanş deponun üstüne contayla vidalıdır. CAM görünümünde depo içindeki boru ve filtre görünür.',
    en: 'The suction tube drops from the flange on the tank\'s top to the bottom and draws fuel through the mesh filter at its end; the same flange carries the return stub. It screws to the tank on a gasket. The GLASS view shows the tube and filter inside the tank.',
    pn: v('boru 77203-35240 · filtre 77023-22040 · conta 77169-14020', 'tube 77203-35240 · filter 77023-22040 · gasket 77169-14020'),
  },
  'y:fuelSender': {
    tr: 'Şamandıra yakıt seviyesiyle yüzer; kolu bir reostayı sürer ve gösterge grubundaki yakıt saatine direnç olarak seviyeyi bildirir. Flanşı deponun üstündedir.',
    en: 'The float rides on the fuel level; its arm drives a rheostat and reports the level to the fuel gauge in the combination meter as a resistance. Its flange sits on the tank\'s top.',
    pn: v('numara okunmadı (8301/8302 grubu)', 'number not read (group 8301/8302)'),
  },
  'y:mainTube': {
    tr: "Ana boru yakıtı depodan motora taşır: emiş flanşından kısa bir hortumla kuşağa iner, çelik boru olarak sağ kuşağın iç yüzünde ileri gider, döşeme köşesinden yukarı çıkar, torpido duvarının motor tarafında debriyaj muhafazasının üstünden sola geçer ve sol iç çamurluktaki filtrenin kapağına girer. Enjeksiyon pompasının içindeki besleme pompası yakıtı bu borudan çeker. Boru numaraları çift kabine özeldir; duvar üstündeki geçiş güzergâhı modelindir.",
    en: "The main tube carries fuel from the tank to the engine: a short hose from the suction flange down to the rail, steel tube forward along the inner face of the right rail, up the floor's corner, across the engine side of the firewall above the clutch housing to the left and into the cap of the filter on the left inner fender. The feed pump inside the injection pump draws through it. The tube numbers are double-cab specific; the crossing along the wall is the model's route.",
    pn: v('boru 77251-35730 (çift kabin) · depo hortumu 90445-14146 (L=680) · motor hortumu 77251C (L=240) · 95333-06010 (L=100)', 'tube 77251-35730 (double cab) · tank hose 90445-14146 (L=680) · engine hose 77251C (L=240) · 95333-06010 (L=100)'),
  },
  'y:returnTube': {
    tr: "Dönüş borusu enjeksiyon pompasının taşma valfinden ve enjektörlerden sızan fazla yakıtı depoya geri götürür: soldaki pompadan hortumla torpido duvarına iner, ana borunun hemen altında duvar boyunca sağa geçer, köşeden kuşağa iner ve sağ kuşakta ana boruya paralel geri gider; uçlarında hortumlar vardır. Dizel pompası gereğinden fazla yakıt çeker, fazlası böylece döner ve pompayı soğutur.",
    en: "The return tube takes the excess fuel from the injection pump's overflow valve and the injector leak-offs back to the tank: a hose from the pump on the left down to the firewall, steel tube across the wall just below the main tube to the right, down the corner to the rail and back along the right rail parallel to the main tube, with hoses at its ends. The diesel pump draws more fuel than it injects; the surplus goes round and cools the pump.",
    pn: v('boru 77255-35610 (çift kabin) · depo hortumu 90445-12225 (L=610) · pompa hortumu 77277A (L=330) · çek valf 90917-10054', 'tube 77255-35610 (double cab) · tank hose 90445-12225 (L=610) · pump hose 77277A (L=330) · check valve 90917-10054'),
  },
  'y:fuelFilter': {
    tr: "Yakıt filtresi motor bölmesinin sol arka köşesindedir: sağdan direksiyonlu araçta torpido duvarının solunda (fotoğraf, EPC); soldan direksiyonluda o yeri fren takviyesi ve merkezler aldığı için modelde sol iç çamurluğa, hava filtresi kutusunun arkasına alınmıştır (LHD braketi EPC'de ayrı listelenir, yeri doğrulanmadı). Üstte portlu kapak ve el pompası (hava alma, ilk dolum), altta vidalanan eleman; ayrı bir çökeltme kabı yoktur. Yakıt elemanın kağıdından geçerek enjeksiyon pompasına temiz gider; su dipte birikir.",
    en: "The fuel filter sits in the left rear corner of the engine bay: on the RHD truck at the left of the firewall (photograph, EPC); on the LHD truck the booster and the master cylinders take that place, so the model puts it on the left inner fender behind the air cleaner case (the LHD bracket is listed separately in the EPC, its place not verified). The cap with the ports and the hand priming pump on top (bleeding, first fill), the screw-on element below; there is no separate sedimenter. Fuel passes through the element's paper to reach the injection pump clean; water collects at the bottom.",
    pn: v('eleman 23303-64020 · kapak 23301-54410 (yakıt ısıtıcılı: 54420) · destek 23921-54270 (sağdan direksiyon)', 'element 23303-64020 · cap 23301-54410 (with fuel heater: 54420) · support 23921-54270 (RHD)'),
  },
  'y:filterDrain': {
    tr: 'Elemanın dibindeki tahliye tapası biriken suyu boşaltır; O-ring sızdırmazlığı sağlar. Su seviye müşiri aynı dipte durur ve su yükselince gösterge panelindeki uyarı lambasını yakar.',
    en: 'The drain plug at the element\'s bottom lets the collected water out; the O-ring seals it. The water level switch sits in the same bottom and lights the warning lamp in the dash when water rises.',
    pn: v('tapa 23322-64010 · O-ring 23344-54010 · müşir 84461-35060 (sağdan direksiyon) · contası 23344-64010', 'plug 23322-64010 · O-ring 23344-54010 · switch 84461-35060 (RHD) · its gasket 23344-64010'),
  },
  'y:filterHose': {
    tr: "Hortum filtre kapağının iç çıkışından debriyaj üst merkezinin önünden ve fren takviyesinin altından geçerek enjeksiyon pompasının giriş rakoruna (banjo) iner; motorun takozlar üzerindeki hareketini alır. Güzergâh modelindir.",
    en: "The hose runs from the filter cap's inboard outlet ahead of the clutch master cylinder and under the booster to the injection pump's inlet banjo; it takes up the engine's movement on its mounts. The route is the model's.",
    pn: v('77259-35190 (L=200, sağdan direksiyon)', '77259-35190 (L=200, RHD)'),
  },
  'y:fuel': {
    tr: "Dizel yakıt depoda durur; CAM görünümünde sarımsı gövde olarak seviyesinde görünür. Yakıt besleme pompasıyla filtreye, oradan enjeksiyon pompasına gider; fazlası dönüş borusuyla depoya döner. AKIŞ açıkken ana ve dönüş borularında izi görünür.",
    en: "The diesel sits in the tank; the GLASS view shows it as a yellowish body at its level. The feed pump draws it to the filter and on to the injection pump; the surplus comes back through the return tube. With FLOW on its trace runs in the main and return tubes.",
    pn: v('kapasite 65 L (4×4 çift kabin)', 'capacity 65 L (4×4 double cab)'),
  },
  'y:radiator': {
    tr: "Radyatör fanın önünde, ön traversin üstünde durur: alüminyum/bakır çekirdek borular ve kanatçıklardan oluşur, üstte giriş haznesi, altta çıkış haznesi, yanlarda taşıyıcı direkler. Sıcak su üstten girer, çekirdekten inerken fanın çektiği havaya ısısını verir ve alttan su pompasına döner. Giriş ağzı sağ üsttedir (kapağın sağ ön köşesindeki su çıkışından ~300 mm'lik hortumla), çıkış ağzı sol altta, dolum boğazı solda. Çıkışın solda oluşu parça boylarından çıkarımdır (alt hat hortum No.1 + çelik boru No.7 + hortum No.2 diye üç parçadır, 595 mm'lik hortumla), fotoğrafla doğrulanmadı.",
    en: "The radiator stands ahead of the fan over the front crossmember: a core of tubes and fins, the inlet tank on top, the outlet tank below, carrier columns at the sides. Hot coolant enters at the top, gives its heat to the air the fan draws as it falls through the core and returns to the water pump from the bottom. The inlet stub is at the upper right (a hose of about 300 mm from the water outlet on the head's right front corner), the outlet stub at the lower left, the filler neck on the left. The left outlet is inferred from the part lengths (the lower run is three pieces, hose No.1 + steel pipe No.7 + hose No.2, with a 595 mm hose), not confirmed by a photograph.",
    pn: v("16400-54630 (LN106 genel / soldan direksiyon) · sağdan direksiyon CBU: 16400-54640", "16400-54630 (LN106 GEN / LHD) · RHD CBU: 16400-54640"),
  },
  'y:radCap': {
    tr: 'Radyatör kapağı dolum boğazında basınç valfidir: sistemi yaklaşık 0,9 bar\'da tutar ki su daha yüksek sıcaklıkta kaynamasın; fazla basıncı taşma memesinden yedek depoya salar, soğurken vakum valfi suyu geri alır.',
    en: 'The radiator cap is the pressure valve on the filler neck: it holds the system at about 0.9 bar so the coolant boils hotter, vents excess through the overflow nipple to the reserve tank and draws it back through its vacuum valve as the engine cools.',
    pn: '16401-63010',
  },
  'y:upperHose': {
    tr: "Üst hortum su çıkışından (silindir kapağının sağ ön köşesi, üst triger kapağının yanı) sıcak suyu radyatörün sağ üst giriş ağzına götürür: yaklaşık 300 mm'lik kalın lastik hortum, fanın kenarının dışından düz ileri gider, iki ucu kelepçelidir.",
    en: "The upper hose carries hot coolant from the water outlet (the head's right front corner beside the upper timing cover) to the radiator's upper right inlet stub: a thick rubber hose of about 300 mm, straight ahead outside the fan's rim, clamped at both ends.",
    pn: v("16571-54270 (Gates kiti: 300 mm, iç çap 33) · kelepçe 90467-37003 ×2", "16571-54270 (Gates kit: 300 mm, 33 mm bore) · clamps 90467-37003 ×2"),
  },
  'y:lowerHose': {
    tr: "Alt hat soğumuş suyu radyatörün sol alt çıkışından sağdaki su girişi yuvasına (termostat) döndürür ve üç parçadır: hortum No.2 yuvanın sağa bakan ağzından kasnakların arkasından sağa çıkar, alternatörün yanından direksiyon hidroliği hortumlarının içinden aşağı iner; çelik radyatör borusu No.7 krank kasnağının altından sola geçer (bir askıyla triger kutusunun alt kenarına); hortum No.1 hidrolik borularının üstünden radyatörün sol alt ağzına çıkar. Dört kelepçe. Emme tarafında olduğu için hortumların içinde çökmeyi önleyen yay vardır. Uzun hortum (Gates kitinde 595 mm) ve araya giren çelik boru, çıkışın yuvadan uzakta, solda olduğunu düşündürür; güzergâh modelindir.",
    en: "The lower run returns the cooled coolant from the radiator's lower left outlet to the water inlet housing (thermostat) on the right, in three pieces: hose No.2 leaves the housing's right-facing stub behind the pulleys, drops past the alternator inside the power steering hoses; the steel radiator pipe No.7 crosses to the left under the crank pulley (one stay to the timing case's lower edge); hose No.1 climbs over the steering lines to the radiator's lower left stub. Four clamps. On the suction side the hoses carry a spring inside so they cannot collapse. The long hose (595 mm in the Gates kit) and the steel pipe between suggest the outlet is far from the housing, on the left; the route is the model's.",
    pn: v("hortum No.1 16572-54260 · boru No.7 16577-54121 · hortum No.2 PNC 16573 · kelepçeler 90467-37002 / 90467-41001", "hose No.1 16572-54260 · pipe No.7 16577-54121 · hose No.2 PNC 16573 · clamps 90467-37002 / 90467-41001"),
  },
  'y:waterOutlet': {
    tr: "Su çıkışı silindir kapağının ön yüzüne, sağ ön köşeye (üst triger kapağının sağ yanına) contayla cıvatalı döküm bir dirsektir: kapaktan çıkan sıcak su buradan üst hortuma gider. 3L'de termostat burada DEĞİL, pompanın yanındaki su girişi yuvasındadır (kılavuz CO-2); çıkışın alt memesi baypas hortumunu, sağ yanındaki yuva su sıcaklık müşirini taşır (e:sensorWires). Kapak önündeki yeri triger kapaklarının dışında kalacak şekilde seçildi; fotoğrafla doğrulanmadı.",
    en: "The water outlet is a cast elbow bolted on a gasket to the head's front face at its right front corner, beside the upper timing cover: the hot water leaving the head goes from here into the upper hose. On the 3L the thermostat is NOT here but in the water inlet housing beside the pump (manual CO-2); the outlet's lower nipple takes the by-pass hose and the boss on its right side the water temperature sender (e:sensorWires). Its place on the head's front was chosen to clear the timing covers; not confirmed by a photograph.",
    pn: v("çıkış 16331-54090 · conta 16341-54030", "outlet 16331-54090 · gasket 16341-54030"),
  },
  'y:thermostat': {
    tr: "Termostat su girişi yuvasının içinde, su pompasının girişindedir (kılavuz CO-2: emiş tarafında termostat). Yuva alt triger kapağının sağ kenarının yanında, V kayışlarının arkasında, pompanın kutu içinden sağa inen giriş borusunun flanşına üç cıvatayla ve contayla bağlıdır; sağa bakan ağzı alt hortumu, üstündeki meme baypası alır. 88 °C'de açılan mum termostat soğukken radyatörden gelen yolu kapatır ve su baypas hortumuyla kısa devre yaparak motorda dolaşır; ısınınca açılır, arkasındaki baypas valfi baypası kapatır ve tüm su radyatörden geçer.",
    en: "The thermostat sits inside the water inlet housing at the water pump's inlet (manual CO-2: a suction-side thermostat). The housing stands beside the right edge of the lower timing cover, behind the V-belts, bolted on three bolts and a gasket to the flange of the pump's inlet casting that comes down to the right inside the case; its right-facing stub takes the lower hose, the nipple on top the by-pass. The wax thermostat opens at 88 °C: while cold it closes the way from the radiator and the water short-circuits through the by-pass hose, circulating in the engine; once hot it opens, the by-pass valve on its back shuts the by-pass and all the water passes the radiator.",
    pn: v("termostat 90916-03072 · yuva 16333-54122 · conta 16343-54030", "thermostat 90916-03072 · housing 16333-54122 · gasket 16343-54030"),
  },
  'y:bypassHose': {
    tr: "Baypas hortumu su çıkışının alt memesini su girişi yuvasının üst memesine bağlar: termostat kapalıyken pompa suyu radyatöre değil bu kısa yoldan kapağa geri basar, motor hızlı ısınır. Alt triger kapağının sağ kenarı boyunca, kayışların arkasından dümdüz iner. İki kelepçe.",
    en: "The by-pass hose joins the water outlet's lower nipple to the top nipple of the inlet housing: with the thermostat shut the pump pushes the water back to the head along this short way instead of the radiator, so the engine warms quickly. It drops straight down along the right edge of the lower timing cover, behind the belts. Two clamps.",
    pn: v("PNC 16261 (numara okunmadı) · kelepçeler 90467-16xxx", "PNC 16261 (number not read) · clamps 90467-16xxx"),
  },
  'y:reserveTank': {
    tr: 'Yedek su deposu radyatörün solunda bir kaba asılıdır; kapağın taşırdığı suyu toplar ve soğurken geri verir, böylece sistem hep dolu kalır. Kapağının deliği atmosfere açıktır.',
    en: 'The reserve tank hangs beside the radiator on the left; it collects what the cap vents and gives it back as the system cools, so the radiator stays full. Its cap is open to the air.',
    pn: v('depo 16470-54120 · kapak 16405-54180 · destek 16473-54240', 'tank 16470-54120 · cap 16405-54180 · support 16473-54240'),
  },
  'y:reserveHose': {
    tr: 'İnce hortum radyatör kapağının taşma memesinden yedek deponun kapağına gider; ikinci hortum deponun havalandırmasıdır ve aşağı sarkar. Küçük kelepçelerle tutulur.',
    en: 'The thin hose runs from the radiator cap\'s overflow nipple to the reserve tank\'s cap; the second hose is the tank\'s breather and hangs down. Small clamps hold them.',
    pn: v('hortum 90445-12078 (L=600) · No.2 16483-55020 · havalandırma 85338-71030 · kelepçe 90467-11085 ×2', 'hose 90445-12078 (L=600) · No.2 16483-55020 · breather 85338-71030 · clamps 90467-11085 ×2'),
  },
  'y:fanShroud': {
    tr: 'Fan davlumbazı radyatörün arkasında fanı çevreler: fanın çektiği havanın çekirdeğin tamamından geçmesini sağlar, kenarlardan kaçmasını önler. İki parçadır: konik No.1 ve düz sac No.2.',
    en: 'The fan shroud surrounds the fan behind the radiator: it makes the air the fan draws pass through the whole core instead of slipping round the edges. Two pieces: the conical No.1 and the flat No.2.',
    pn: '16711-54290 · 16712-54200',
  },
  'y:coolant': {
    tr: 'Soğutma suyu (su + etilen glikol antifriz) radyatörde, motor su ceketinde ve yedek depoda dolaşır; CAM görünümünde yeşil gövde olarak görünür. Kapasite kılavuzda yaklaşık 9 litre (doğrulanmadı).',
    en: 'The coolant (water with ethylene-glycol antifreeze) circulates through the radiator, the engine\'s water jacket and the reserve tank; the GLASS view shows it as a green body. Capacity about 9 litres per the manual (unverified).',
    pn: v('~9 L (doğrulanmadı)', '~9 L (unverified)'),
  },
};
