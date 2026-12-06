// What every fuel and cooling part is for, Turkish first and English after, keyed y:<key> with the keys of
// fluids.js FLUID_PARTS. The part numbers (pn) are the Toyota EPC listings for the LN106R (3L, double cab TW1,
// 1988-99), groups 7751 (fuel tank & tube), 2302 (fuel filter) and 1603 (radiator & water outlet), read on partsouq
// in December 2026; "→" marks a superseded number. A pn given as {tr, en} carries a word that needs translating.
// The filter cap and support rows are the right-hand-drive ones. Positions are the model's: the tank on the left
// between the rail and the propshaft ahead of the rear axle (the spare wheel takes the space behind it on a Hilux),
// the filter on the left of the firewall, the radiator ahead of the fan. Capacities are not from the catalogue.
const v = (tr, en) => ({tr, en});
export const FL_INFO = {
  'y:tank': {
    tr: 'Yakıt deposu çelik sacdan, sol şasi kuşağı ile şaft arasında, arka aksın önünde asılıdır; kabin arkasındaki bu konumun gerçek depo kapasitesi yaklaşık 65 litredir (doğrulanmadı). Modeldeki depo şasi elemanlarının bıraktığı boşluğa göre çizilmiştir ve gerçeğinden küçüktür. Üstünde emiş flanşı, şamandıra ve havalandırma valfi, dışında dolum boğazı, altında tahliye tapası bulunur.',
    en: 'The fuel tank is pressed steel, hung between the left rail and the propshaft ahead of the rear axle; the real tank in this position behind the cab holds about 65 litres (unverified). The model\'s tank is drawn to the space the frame members leave and is smaller than the real one. On top sit the suction flange, the sender and the breather valve; the filler neck is outboard, the drain plug below.',
    pn: v('77001-35971 (LN106 çift kabin) · conta 90430-12245 · tapa 90105-12018', '77001-35971 (LN106 double cab) · gasket 90430-12245 · plug 90105-12018'),
  },
  'y:tankBands': {
    tr: 'İki çelik bant deponun altından geçer: dış uçları kuşağın alt flanşına, iç uçları iki travers arasına uzanan askı braketine cıvatalıdır. Depo bu bantların üzerinde durur; lastik şeritler sacı korur.',
    en: 'Two steel bands pass under the tank: their outer ends bolt to the rail\'s lower flange, the inner ends to a hanger bracket spanning the two crossmembers. The tank rests on these bands; rubber strips protect the sheet.',
    pn: v('bant numaraları 7751 grubunda okunmadı', 'band numbers not read in group 7751'),
  },
  'y:tankProtector': {
    tr: 'Alt koruyucu sac deponun altını taş ve dallardan korur; bantların dışına cıvatalıdır.',
    en: 'The lower protector shields the tank\'s underside from stones and brush; it bolts outside the bands.',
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
    tr: 'Ana boru yakıtı depodan motora taşır: emiş flanşından kısa bir hortumla kuşağa iner, çelik boru olarak sol kuşağın iç yüzünde ileri gider, torpido duvarının önünden yukarı çıkıp filtreye girer. Enjeksiyon pompasının içindeki besleme pompası yakıtı bu borudan çeker.',
    en: 'The main tube carries fuel from the tank to the engine: a short hose from the suction flange down to the rail, then steel tube forward along the inner face of the left rail, up the front of the firewall into the filter. The feed pump inside the injection pump draws through it.',
    pn: v('boru 77251-35730 · hortum No.2 90445-14146 (L=680) · 95333-06010 (L=100)', 'tube 77251-35730 · hose No.2 90445-14146 (L=680) · 95333-06010 (L=100)'),
  },
  'y:returnTube': {
    tr: 'Dönüş borusu enjeksiyon pompasının taşma valfinden ve enjektörlerden sızan fazla yakıtı depoya geri götürür; ana boruya paralel, biraz altında gider. Uçlarında hortumlar vardır. Dizel pompası gereğinden fazla yakıt çeker, fazlası böylece döner ve pompayı soğutur.',
    en: 'The return tube takes the excess fuel from the injection pump\'s overflow valve and the injector leak-offs back to the tank, running parallel to and a little below the main tube with hoses at its ends. The diesel pump draws more fuel than it injects; the surplus goes round and cools the pump.',
    pn: v('boru 77255-35610 · hortum 90445-12225 (L=610) · pompa hortumu 90447-12110 (L=330)', 'tube 77255-35610 · hose 90445-12225 (L=610) · pump hose 90447-12110 (L=330)'),
  },
  'y:fuelFilter': {
    tr: 'Yakıt filtresi torpido duvarının sol tarafında bir brakete asılıdır: üstte portlu kapak ve el pompası (hava alma, ilk dolum), altta vidalanan eleman. Yakıt elemanın kağıdından geçerek enjeksiyon pompasına temiz gider; su dipte birikir.',
    en: 'The fuel filter hangs on a bracket at the left of the firewall: the cap with the ports and the hand priming pump on top (bleeding, first fill), the screw-on element below. Fuel passes through the element\'s paper to reach the injection pump clean; water collects at the bottom.',
    pn: v('eleman 23303-64020 · kapak 23301-54410 (sağdan direksiyon) · destek 23921-54270 (sağdan direksiyon)', 'element 23303-64020 · cap 23301-54410 (RHD) · support 23921-54270 (RHD)'),
  },
  'y:filterDrain': {
    tr: 'Elemanın dibindeki tahliye tapası biriken suyu boşaltır; O-ring sızdırmazlığı sağlar. Su seviye müşiri aynı dipte durur ve su yükselince gösterge panelindeki uyarı lambasını yakar.',
    en: 'The drain plug at the element\'s bottom lets the collected water out; the O-ring seals it. The water level switch sits in the same bottom and lights the warning lamp in the dash when water rises.',
    pn: v('tapa 23322-64010 · O-ring 23344-54010 · müşir 84461-35060 (sağdan direksiyon) · contası 23344-64010', 'plug 23322-64010 · O-ring 23344-54010 · switch 84461-35060 (RHD) · its gasket 23344-64010'),
  },
  'y:filterHose': {
    tr: 'Kısa hortum filtre kapağının çıkışından enjeksiyon pompasının giriş rakoruna (banjo) iner; motorun hareketini alır.',
    en: 'The short hose runs from the filter cap\'s outlet down to the injection pump\'s inlet banjo; it takes up the engine\'s movement.',
    pn: v('77259-35190 (L=200, sağdan direksiyon)', '77259-35190 (L=200, RHD)'),
  },
  'y:fuel': {
    tr: 'Dizel yakıt depoda durur; CAM görünümünde sarımsı gövde olarak seviyesinde görünür. Yakıt besleme pompasıyla filtreye, oradan enjeksiyon pompasına gider; fazlası dönüş borusuyla depoya döner.',
    en: 'The diesel sits in the tank; the GLASS view shows it as a yellowish body at its level. The feed pump draws it to the filter and on to the injection pump; the surplus comes back through the return tube.',
    pn: v('kapasite ~65 L (doğrulanmadı)', 'capacity ~65 L (unverified)'),
  },
  'y:radiator': {
    tr: 'Radyatör fanın önünde, ön traversin üstünde durur: alüminyum/bakır çekirdek borular ve kanatçıklardan oluşur, üstte giriş haznesi, altta çıkış haznesi, yanlarda taşıyıcı direkler. Sıcak su üstten girer, çekirdekten inerken fanın çektiği havaya ısısını verir ve alttan su pompasına döner.',
    en: 'The radiator stands ahead of the fan over the front crossmember: a core of tubes and fins, the inlet tank on top, the outlet tank below, carrier columns at the sides. Hot coolant enters at the top, gives its heat to the air the fan draws as it falls through the core and returns to the water pump from the bottom.',
    pn: v('16400-54630 (LN106 genel / soldan direksiyon) · sağdan direksiyon CBU: 16400-54640', '16400-54630 (LN106 GEN / LHD) · RHD CBU: 16400-54640'),
  },
  'y:radCap': {
    tr: 'Radyatör kapağı dolum boğazında basınç valfidir: sistemi yaklaşık 0,9 bar\'da tutar ki su daha yüksek sıcaklıkta kaynamasın; fazla basıncı taşma memesinden yedek depoya salar, soğurken vakum valfi suyu geri alır.',
    en: 'The radiator cap is the pressure valve on the filler neck: it holds the system at about 0.9 bar so the coolant boils hotter, vents excess through the overflow nipple to the reserve tank and draws it back through its vacuum valve as the engine cools.',
    pn: '16401-63010',
  },
  'y:upperHose': {
    tr: 'Üst hortum su çıkışından radyatörün üst haznesine sıcak suyu götürür; kalın lastik hortumdur, iki ucu kelepçelidir.',
    en: 'The upper hose carries hot coolant from the water outlet to the radiator\'s upper tank; a thick rubber hose clamped at both ends.',
    pn: v('16571-54270 · kelepçe 90467-37003 ×2', '16571-54270 · clamps 90467-37003 ×2'),
  },
  'y:lowerHose': {
    tr: 'Alt hortum soğumuş suyu radyatörün alt haznesinden su pompasının giriş borusuna döndürür; emme tarafında olduğu için içinde çökmeyi önleyen yay bulunur.',
    en: 'The lower hose returns the cooled coolant from the radiator\'s lower tank to the water pump\'s inlet pipe; on the suction side it carries a spring inside so it cannot collapse.',
    pn: v('16572-54260 (soldan direksiyon / genel) · kelepçe 90467-37002 (radyatör) / 90467-41001 (motor)', '16572-54260 (LHD / GEN) · clamps 90467-37002 (radiator) / 90467-41001 (engine)'),
  },
  'y:waterOutlet': {
    tr: 'Su çıkışı silindir kapağının önündedir ve termostatı taşır: 88 °C\'de açılan mum termostat soğukken suyu motorda tutar, ısınınca radyatöre yolu açar. Yuva ile kapak arasında contalar vardır.',
    en: 'The water outlet sits on the front of the head and holds the thermostat: the wax thermostat opens at 88 °C, keeping the coolant in the engine while cold and opening the way to the radiator when hot. Gaskets seal the housing and the outlet.',
    pn: v('çıkış 16331-54090 · yuva 16333-54122 · termostat 90916-03072 · contalar 16341-54030 / 16343-54030', 'outlet 16331-54090 · housing 16333-54122 · thermostat 90916-03072 · gaskets 16341-54030 / 16343-54030'),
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
