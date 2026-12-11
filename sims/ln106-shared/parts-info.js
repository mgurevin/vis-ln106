// What every part is for, Turkish first and English after, shown on the card when a part is clicked. Drivetrain
// parts are keyed as in kin.js PARTS (plus a few more named here); wheel-end parts as front:<key> / rear:<key>
// with the keys of wheelend.js WHEEL_PARTS; the module parts (e:, c:, k:, g:, t:, p:, r:, f:, s:, h:, y:) come from their own info files.
import {GB_INFO} from './gearbox-info.js';
import {TC_INFO} from './transfer-info.js';
import {CL_INFO} from './clutch-info.js';
import {PS_INFO} from './propshaft-info.js';
import {AX_INFO} from './axle-info.js';
import {PD_INFO} from './pedals-info.js';
import {ST_INFO} from './steering-info.js';
import {HB_INFO} from './handbrake-info.js';
import {FL_INFO} from './fluids-info.js';
import {EX_INFO} from './exhaust-info.js';
import {EN_INFO} from './engine-info.js';
import {DS_INFO} from './dash-info.js';
import {WP_INFO} from './wiper-info.js';
import {HV_INFO} from './heater-info.js';
import {BD_INFO} from './body-info.js';
import {SU_INFO} from './suspension-info.js';
import {LT_INFO} from './lights-info.js';
import {FB_INFO} from './fusebox-info.js';

export const EXTRA_NAMES = {
  idler: {tr: 'Geri vites ara dişlisi', en: 'Reverse idler gear'},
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
  clutch: {
    tr: 'Debriyaj motoru şanzımandan ayırıp bağlar: Ø236 disk volan ile baskı plakası arasında sıkışır, göbeği giriş miline frezelidir. Pedal, üst merkez, hidrolik hat, alt merkez, çatal, baskı rulmanı, diyafram parmakları: baskı kalkar, disk serbest kalır. DEBRİYAJ görünümünde 31 parçası tek tek listelenir.',
    en: 'The clutch couples and uncouples engine and gearbox: the Ø236 disc is pinched between flywheel and pressure plate, its hub splined to the input shaft. Pedal, master cylinder, hydraulic line, release cylinder, fork, release bearing, diaphragm fingers: the clamp lifts and the disc runs free. The CLUTCH view lists its 31 parts one by one.',
    pn: v2('disk 31250-35220 → 35222 · baskı 31210-35100 → 35101 · rulman 31230-35060 → 35061', 'disc 31250-35220 → 35222 · cover 31210-35100 → 35101 · bearing 31230-35060 → 35061'),
  },
  gear: {
    tr: 'Ana mildeki vites dişlileri boşta döner ve ara milden sürekli tahrik alır. Seçilen vitesin dişlisi senkromeç bileziğiyle mile kilitlenir; oran, ara mil çifti ile bu çiftin diş sayılarının çarpımıdır.',
    en: 'The speed gears on the mainshaft run free and are driven all the time by the countershaft. The selected gear is locked to the shaft by its synchroniser sleeve; the ratio is the input pair times this pair\'s tooth counts.',
  },
  fluids: {
    tr: 'Yakıt ve soğutma sistemi: sağdaki depodan sağ kuşak boyunca filtreye ve enjeksiyon pompasına giden yakıt, pompadan depoya dönüş; radyatör, hortumlar, termostat ve yedek depo. SIVILAR görünümünde (tuş Y) parça parça listelenir; AKIŞ katmanı yakıtı ve soğutma suyunu hareket hâlinde gösterir.',
    en: 'The fuel and cooling systems: fuel from the tank on the right along the right rail to the filter and the injection pump, the return to the tank; radiator, hoses, thermostat and reserve tank. The FLUIDS view (key Y) lists them part by part; the FLOW overlay shows the fuel and coolant moving.',
  },
  exhaust: {
    tr: 'Hava girişi ve egzoz: sol far arkasındaki giriş borusu, sol iç çamurluktaki yuvarlak hava filtresi ve emme manifolduna giden körüklü hortum; sağdaki egzoz manifoldundan ön boru, şaftın üzerinden sola geçen orta boru, sol kuşak içindeki susturucu ve aksın üzerinden sol arkaya çıkan kuyruk borusu. EGZOZ görünümünde (tuş Z) listelenir; AKIŞ katmanı havayı ve egzoz gazını hareket hâlinde gösterir.',
    en: 'The air intake and exhaust: the inlet pipe behind the left headlight, the round air cleaner on the left inner fender and the corrugated hose to the intake manifold; off the exhaust manifold on the right the front pipe, the centre pipe crossing over the propshaft to the left, the muffler inside the left rail and the tail pipe over the axle to the left rear. The EXHAUST view (key Z) lists them; the FLOW overlay shows the air and the exhaust gas moving.',
  },
  wiper: {
    tr: 'Silecek ve yıkayıcı: kolonun sağındaki kol, kapak içindeki şalter ve kablosu, bağlantı bloğundaki WIPER 20 A sigortası, geçiş lastiğinden çıkıp torpido duvarı üstünden motora giden kablo, duvarın sağında kaput arkası altındaki iki hızlı motor, krank kolu ve iki bağlantı çubuğuyla iki silecek mili, cam üzerindeki kollar ve 425 mm süpürgeler; sağ öndeki yıkayıcı deposu, pompası, kablosu, hortumu ve iki memesi. SİLECEK düğmeleri (V tuşu kolu bir kademe indirir, U yıkar) kolu oynatır: motor döner, sağ mil kolu ~94° sallanır, paralel çubuk sol mili birlikte taşır; KAPALI\'da motor park kontağına kadar döner ve kollar aşağıda durur. Sarı izler o an akım taşıyan kabloları gösterir.',
    en: 'The wiper and washer: the stalk on the column\'s right, the switch under the cover and its lead, the WIPER 20 A fuse in the junction block, the wire out through the grommet and along the firewall top to the two-speed motor on the firewall\'s right under the cowl, the crank arm and two link rods to the two pivots, the arms and 425 mm blades on the glass; the washer jar, pump, wire, hose and two nozzles at the right front. The WIPER buttons (V steps the lever down, U washes) move the stalk: the motor turns, the right pivot lever rocks ~94°, the parallel rod carries the left pivot with it; OFF, the motor runs on to the park contact and the arms rest down. The yellow traces show the wires carrying current at that moment.',
    pn: v2('motor 85110-89142 (LHD) · bağlantı 85160-89127 · şalter 84652-35200 · depo 85331-89136', 'motor 85110-89142 (LHD) · link 85160-89127 · switch 84652-35200 · jar 85331-89136'),
  },
  panels: {
    tr: 'Kaporta: şasi üstüne ayrı ayrı oturan kabin (sekiz lastik takoz) ve kasa (kendi takozları); cıvatalı ön çamurluklar, arkadan menteşeli kaput, cowl ve ön cam, dört kapı (arka kapılar çift kabine özel), tavan, arka panel ve sürgülü arka cam, tek parça kasa duvarları, zincirli ve askılı bagaj kapağı, kaplamalı tamponlar ve ızgara. Ölçüler: 4720 × 1690 × 1805, dingil mesafesi 2840. Paneller yalnız bu görünümde gösterilir; hayalet gövde geri kalan görünümlerde yerini korur. Renk: sahibinin turuncusu — 1989–97 listelerinde fabrika turuncusu yok (4J8 "turuncumsu altın" 1989–91 tek yakın kod), sonradan boya (?).',
    en: 'The body: the cab (eight rubber mounts) and the bed (its own mounts) sitting separately on the frame; bolt-on front fenders, the rear-hinged hood, the cowl and windshield, four doors (the rear doors double cab only), the roof, the back panel with its sliding window, one-piece bed walls, the tailgate on chains and stays, plated bumpers and grille. 4720 × 1690 × 1805, wheelbase 2840. The panels show in this view only; the ghost shell keeps its place elsewhere. Colour: the owner\'s orange — no factory orange on the 1989–97 lists (4J8 "orangish gold" 1989–91 the one near code), a respray (?).',
    pn: v2('Toyota EPC 671350, LN106L-PRMRS (TW1): gruplar 5251–5355, 5553, 6151–6153, 6552–6553, 6751–6755, 7751, 8101–8701; son ekler gizli, bazı gruplar okunamadı (?)', 'Toyota EPC 671350, LN106L-PRMRS (TW1): groups 5251–5355, 5553, 6151–6153, 6552–6553, 6751–6755, 7751, 8101–8701; suffixes hidden, some groups unreadable (?)'),
  },
  heater: {
    tr: 'Kalorifer ve havalandırma: orta konsolda ızgaraların altındaki kumanda (ısı, mod ve hava giriş kolları, KAPALI · LO · M1 · M2 · HI fan düğmesi, TAIL\'den yanan ampul), dört kumanda teli, torpido gözünün altındaki fan ünitesi (üst gövdede taze / iç hava kapağı, salyangoz, sirocco çark, sarkan motor, yan deliğe vidalı direnç), birleştirme gövdesi, orta konsolun arkasında torpido duvarına asılı kalorifer ünitesi (dik petek ve duvara giden iki borusu, önündeki hava karışım kapağı, yüz · buğu · ayak mod kapakları, alt kanal), buğu çözücü ağzı, orta ve yan ızgara kanalları, ayak ağızları; R/B No.3\'teki HEATER 30 A sigortası ve rölesinden motora, motordan direnç ve şalter üzerinden sağ diz paneli toprağına giden tesisat (FSM AC-34: şalter toprak tarafında). KALORİFER kamerası ve ı · ö · ü · ç tuşları (fan · ısı · mod · giriş) kumandayı sürer; AKIŞ açıkken mavi / turuncu hava izleri ızgaradan açık çıkışlara koşar, kontak açıkken sarı iz tesisatı gösterir, ŞEMA\'da fan basamağı yanar. Yerleşim 1993 Pickup / 1989–95 4Runner servis kitaplarından, numaralar LN106L-PRMRS EPC satırlarından; kanalların gidişi ve fan hızları modelin.',
    en: 'The heater and ventilation: the control in the centre stack under the registers (temperature, mode and air inlet levers, the OFF · LO · M1 · M2 · HI fan knob, the bulb lit from TAIL), four control cables, the blower unit under the glove box (the fresh / recirc door in its upper case, the scroll, the sirocco wheel, the motor hanging below, the resistor screwed into the side hole), the joining case, the heater unit hung on the firewall behind the centre stack (the vertical core and its two pipes to the wall, the air-mix door ahead of it, the face · def · foot mode doors, the lower duct), the defroster nozzle, the centre and side register ducts, the foot mouths; the wiring from the HEATER 30 A fuse and relay in R/B No.3 to the motor and from the motor through the resistor and switch to the right kick panel ground (FSM AC-34: the switch on the earth side). The KALORİFER camera and the ı · ö · ü · ç keys (fan · temperature · mode · inlet) drive the control; with FLOW on the blue / orange air traces run from the grille to the open outlets, with the key on the yellow trace shows the wiring, and the blower rung lights in ŞEMA. Layout from the 1993 Pickup / 1989–95 4Runner manuals, numbers from the LN106L-PRMRS EPC rows; the ducts\' runs and the fan\'s speeds are the model\'s.',
    pn: v2('fan ünitesi 87130-35020 · motor 87103-17020 · direnç 87138-35030 · ünite 87150-89114 · petek 87107-89116 · kumanda 55910-35090 · şalter 84732-89113 · su vanası 87240-89125', 'blower 87130-35020 · motor 87103-17020 · resistor 87138-35030 · unit 87150-89114 · core 87107-89116 · control 55910-35090 · switch 84732-89113 · water valve 87240-89125'),
  },
  lights: {
    tr: 'Aydınlatma ve sinyal: kombine şalterin sol kolu (sinyal yukarı-aşağı, ucunda far anahtarı KAPALI · PARK · FAR, ileri uzun far, geri selektör). Toyota lambaları toprak tarafından anahtarlar: anahtar far ve kuyruk rölelerinin bobinini, dimmer kısa/uzun flamanlarını topraklar. Far rölesi ile HEAD LH · HEAD RH · HAZ-HORN sigortaları motor bölmesi sağ öndeki röle bloğu No.2\'de, kuyruk rölesi ile TAIL · STOP · TURN sigortaları sol diz panelindeki bağlantı bloğu No.1\'de; dörtlü şalteri panonun üst ortasında, flaşör panonun arkasında. Motor bölmesi ana tesisatının lamba kolu röle bloğundan ön panel üstünden sola geçip sol çamurluktan kabine girer; şasi tesisatı arka kombine lambalara iner. Sarı izler o an akım taşıyan hattı gösterir; ŞEMA katmanı aynı devreleri çizgi şeması olarak verir. Korna: simit pedi kontak plakası (84312-12040) üzerinden bağlantı bloğu No.1 C yuvasındaki korna rölesinin bobinini topraklar; röle HAZ-HORN 15 A\'dan radyatör desteğindeki kornaları besler (kontak gerekmez).',
    en: 'Lighting and signals: the combination switch\'s left stalk (turn up and down, the light switch OFF · TAIL · HEAD at its tip, push for high beam, pull to flash). Toyota switches the lamps on the ground side: the switch grounds the headlight and tail relay coils, the dimmer grounds the low or high filaments. The headlight relay with the HEAD LH · HEAD RH · HAZ-HORN fuses sit in relay block No.2 at the engine room\'s right front, the tail relay with the TAIL · STOP · TURN fuses in junction block No.1 at the left kick panel; the hazard switch at the top centre of the dash, the flasher behind it. The engine room main wire\'s lamp branch runs from the relay block across the front panel to the left and into the cab along the left apron; the frame wire runs down to the rear combination lamps. The yellow traces show the line carrying current now; the DIAGRAM overlay draws the same circuits as a line diagram. Horn: the wheel pad grounds, through the contact plate (84312-12040), the coil of the horn relay in junction block No.1 slot C; the relay feeds the horns on the radiator support from HAZ-HORN 15 A (no key needed).',
    pn: v2('kombine şalter 84310-35300 · dimmer şalteri 84140-35090 · far anahtarı 84112-39615 · far rölesi 90987-02006 · kuyruk rölesi 90987-01003 · flaşör 81980-12070 · dörtlü şalteri 84332-89115 · far 81110/81150-89157 · park 81610/81620-89173 · ön sinyal 81510/81520-89133 · arka lamba 81550/81560-89163 · plaka 81270-89126 · korna rölesi 90987-01003 · korna kontak plakası 84312-12040 · korna 86520-89108 → -89112 (tek, kalın sesli)', 'combination switch 84310-35300 · dimmer switch 84140-35090 · light switch 84112-39615 · headlight relay 90987-02006 · tail relay 90987-01003 · flasher 81980-12070 · hazard switch 84332-89115 · headlamp 81110/81150-89157 · clearance 81610/81620-89173 · front turn 81510/81520-89133 · rear lamp 81550/81560-89163 · licence 81270-89126 · horn relay 90987-01003 · horn contact plate 84312-12040 · horn 86520-89108 → -89112 (one, low-pitched)'),
  },
  wiring: {
    tr: 'Elektrik tesisatı bir bütün olarak: 12 V eksi şasili sistem; akü (sağ ön), artı kutuptaki eriyen bağlantı, motor bölmesi sigorta-röle kutusu, torpido duvarı geçişinden pano tesisatı ve bağlantı bloğu No.1 (sigortalar), kontak şalteri (AM1 → ACC · IG1 · ST), marş rölesi ve mıknatıs şalteri, alternatör ve harici regülatör, kızdırma zamanlayıcısı, rölesi ve bujileri, korna rölesi ve kornalar, müşirler (hararet, yağ basıncı, yakıt seviyesi, geri vites, 4WD, el freni, vakum, fren lambası), gösterge grubu ve ikaz lambaları, silecek ve yıkayıcı devresi, aydınlatma ve sinyal devreleri, topraklamalar. TESİSAT görünümü bunları öteki parçaları soluklaştırarak gösterir; ŞEMA katmanı aynı devreleri çizgi şeması olarak akımla birlikte çizer.',
    en: 'The electrical system as a whole: 12 V negative-ground; the battery (right front), the fusible link at its positive post, the engine room fuse and relay box, the cowl wire through the firewall grommet and junction block No.1 (fuses), the ignition switch (AM1 → ACC · IG1 · ST), the starter relay and magnet switch, the alternator and external regulator, the glow timer, relay and plugs, the horn relay and horns, the senders and switches (temperature, oil pressure, fuel level, back-up, 4WD, parking brake, vacuum, stop lamp), the meter and warning lamps, the wiper and washer circuit, the lighting and signal circuits, the grounds. The WIRING view shows them with every other part faded; the DIAGRAM overlay draws the same circuits as a line diagram with the current on it.',
    pn: v2('akü 80D26R · eriyen bağlantı bloğu 82620-89101 · bağlantı bloğu No.1 82670-89110 · motor bölmesi ana tesisatı 82111-89169 · pano tesisatı 82131-89689 · şasi tesisatı 82164-89171 · kombine şalter 84310-35300', 'battery 80D26R · fusible link block 82620-89101 · junction block No.1 82670-89110 · engine room main wire 82111-89169 · cowl wire 82131-89689 · frame wire 82164-89171 · combination switch 84310-35300'),
  },
  fusebox: {
    tr: 'Sigorta ve röle blokları (1993 Pickup FSM BE-6/7, 1995 EWD s.19–22): motor bölmesinde sağ çamurlukta akünün arkasındaki röle bloğu No.2 — üstünde GEN 80 · AM1 40 · AM2 30 A H tipi eriyen bağlantılar, CHARGE 7.5 · ECD? 15 · HAZ-HORN 15 · DOME 15 · HEAD RH 10 · HEAD LH 10 A bıçak sigortalar, far rölesi B, yakıt ısıtıcı rölesi C, boş A ve D yuvaları, altında EB1/EB2 soketleri, kapağı; kabinde sol diz panelindeki bağlantı bloğu No.1 — yüzünde 3×3 sigorta sırası ENGINE 10 · IGN 7.5 · TAIL 15 / WIPER 20 · GAUGE 10 · STOP 15 / RADIO 7.5 · CIG 15 · TURN 10 A, boş 10–14 yuvaları, kuyruk rölesi B, korna rölesi C, boş A yuvası, sigorta pensi, üstünde 1A–1D soketleri; panonun sağ ucunda röle bloğu No.3 — A/C? 10 · HEATER 30 A ve kalorifer rölesi. Sarı nokta, sigortanın o anda gerilimli olduğunu söyler: sürekli (B+), ACC, IG1/IG2 (kontak) ya da röleden (TAIL, HEAD, kalorifer). Dizelin kızdırma ve marş röleleri bloğun yanında ayrı rölelerdir. Yuva sırası ve amperler ABD 1993 Pickup\'ın; dizel LN106 kapağının yazısı bulunamadı, farklar "?" ile işaretli.',
    en: 'The fuse and relay blocks (1993 Pickup FSM BE-6/7, 1995 EWD pp.19–22): relay block No.2 on the right apron behind the battery in the engine room — the GEN 80 · AM1 40 · AM2 30 A H-type fusible links on its top, the CHARGE 7.5 · ECD? 15 · HAZ-HORN 15 · DOME 15 · HEAD RH 10 · HEAD LH 10 A blade fuses, the headlight relay B, the fuel heater relay C, the empty sockets A and D, connectors EB1/EB2 underneath, its lid; junction block No.1 at the left kick panel in the cab — the 3×3 fuse rows ENGINE 10 · IGN 7.5 · TAIL 15 / WIPER 20 · GAUGE 10 · STOP 15 / RADIO 7.5 · CIG 15 · TURN 10 A on its face, the empty slots 10–14, the tail relay B, the horn relay C, the empty socket A, the fuse puller, connectors 1A–1D on top; relay block No.3 at the right end of the dash — A/C? 10 · HEATER 30 A and the heater relay. A yellow dot says the fuse carries voltage right now: always (B+), ACC, IG1/IG2 (the key) or through a relay (TAIL, HEAD, heater). The diesel\'s glow and starter relays are separate relays beside the block. Slot order and ratings are the US 1993 Pickup\'s; the diesel LN106 lid legend was not found, the differences are marked "?".',
    pn: v2('röle bloğu No.2 82660-35030 (LN106R) · bağlantı bloğu No.1 82670-89110 · sigortalar 90982-09002 (10) / -09003 (15) / -09004 (20) / -09005 (7.5) · eriyen bağlantılar 90982-08203 (80) / -08202 (60) / -08188 (30) · sigorta pensi 82616-89102 · röleler 90987-02006 (far) · 90987-01003 (kuyruk, korna) · 90987-02004 (yakıt ısıtıcı)', 'relay block No.2 82660-35030 (LN106R) · junction block No.1 82670-89110 · fuses 90982-09002 (10) / -09003 (15) / -09004 (20) / -09005 (7.5) · fusible links 90982-08203 (80) / -08202 (60) / -08188 (30) · fuse puller 82616-89102 · relays 90987-02006 (head) · 90987-01003 (tail, horn) · 90987-02004 (fuel heater)'),
  },
  dash: {
    tr: 'Gösterge paneli, kontak ve marş devresi: kolonun sağındaki kontak silindiri ve şalteri, aküdeki eriyen bağlantı, sigorta kutusundan torpido duvarına ana tesisat, pano tesisatı, marş rölesi ve mıknatıs şalterine kumanda kablosu, kızdırma zamanlayıcısı; gösterge grubu (kilometre saati, devir saati, yakıt ve hararet göstergeleri, ikaz lambaları, zil) ve müşirlerin kabloları. GÖSTERGE kamerası kontaktan göstergeye 26 parçayı listeler; AKIŞ katmanı canlı kabloları sarıyla izler.',
    en: 'The dash, ignition and starter circuit: the lock cylinder and switch on the column\'s right, the fusible link at the battery, the main wire from the fuse box to the firewall, the cowl wire, the starter relay and its control wire to the magnet switch, the glow timer; the combination meter (speedometer, tachometer, fuel and temperature gauges, warning lamps, buzzer) and the senders\' wires. The DASH camera lists 26 parts from the key to the gauges; the FLOW overlay traces the live wires in yellow.',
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
  suspension: {
    tr: 'Süspansiyon: önde ve arkada yaprak yaylı rijit akslar, iki yay da aksın ÜSTÜNDE (EPC 4803/4804: U cıvatalar paketin üstünden dolanır, oturak borunun altında). Ön paket 5, arka paket 7 yaprak; her yayın ön gözü sabit askıda, arka gözü küpede; amortisörler alt gözü borunun altındaki oturağın kulağında, aksın arkasında şasi yanına eğik; takozlar yayın üstünde (uzun) ve şasi altında (küçük). Bu araçta viraj demiri YOK (EPC: tüm satırlar "uygulanmaz"); ön aksta tek bir tork çubuğu aks gövdesinden şasiye sargıyı önler. Modelde yaylar sabittir: aks hareketi, yaylanma ve gövde yatışı canlandırılmaz; göz aralıkları, amortisör eğimi ve tork çubuğunun yanı modelindir. SÜSPANSİYON görünümü 26 parçayı listeler. Hareket benzetimi: TÜMSEK iki tekere 40 mm, SOL/SAĞ TEKER tek tekere 80 mm yarım sinüs — aks öteki tekerin temas noktası etrafında ≈3° eğilir, önce ön sonra arka aks. YÜK: kasada 300 / 500 kg (kasa ortası, arka aksın 0,28 m gerisinde) ya da çeki topunda 150 kg römork top yükü (aksın 1,3 m gerisinde; çeki 1500 kg frenli / 600 frensiz, top yükü %10 kuralı). Yay sabitleri Toyota\'ca yayımlanmamış; standart yük satış sonrası eşdeğerinden alındı: ön ≈44 N/mm, arka iki kademeli ≈40 N/mm + 40 mm\'den sonra ≈68 N/mm (OME CS009FA / CS009R, ?); boş 1565 kg, GVM 2730, yük 1165 kg (Redbook türevi listeler). Amortisör strokları KYB 344054 165 mm / 344254 211 mm (?); Toyota\'nın yolculuk/eğim rakamı bulunamadı.',
    en: 'Suspension: leaf-sprung live axles front and rear, both springs OVER the axle (EPC 4803/4804: the U-bolts loop over the pack, the seat is under the tube). Front pack 5 leaves, rear 7; each spring\'s front eye in a fixed hanger, the rear on a shackle; the shocks\' lower eyes on the ears of the seats under the tubes, leaning behind the axles to the rails\' sides; bump stops on the packs (tall) and under the rails (small). NO stabilizer bar on this vehicle (EPC: every row "does not apply"); a single torque rod from the front axle housing to the frame resists wind-up. The springs are static in the model: no axle travel, bounce or body roll is animated; eye spacing, shock lean and the torque rod\'s side are the model\'s. The SUSPENSION view lists its 26 parts. Motion: BUMP lifts both wheels 40 mm, LEFT/RIGHT WHEEL one wheel 80 mm (a half-sine) — the axle tilts ≈3° about the other wheel\'s contact, front axle first, then the rear. LOAD: 300 / 500 kg in the bed (its centre, 0.28 m behind the rear axle) or a 150 kg trailer ball load on the tow ball (1.3 m behind the axle; towing 1500 kg braked / 600 unbraked, the 10 % ball rule). Toyota publishes no spring rates; the standard-load aftermarket equivalents are used: front ≈ 44 N/mm, rear two-stage ≈ 40 N/mm + ≈ 68 N/mm past 40 mm (OME CS009FA / CS009R, ?); kerb 1565 kg, GVM 2730, payload 1165 kg (Redbook-derived listings). Shock strokes KYB 344054 165 mm / 344254 211 mm (?); no Toyota travel or articulation figure was found.',
    pn: v2('EPC 4803 ön / 4804 arka satırları (LN106-PRMRS, 1995-08 ve 1997-08) kartlarda; sağdan direksiyon satırları "?"', 'EPC 4803 front / 4804 rear rows (LN106-PRMRS, 1995-08 and 1997-08) on the cards; RHD-only rows "?"'),
  },
  brakes: {
    tr: 'Fren sistemi bir bütün olarak: fren pedalı (yükseklik 145–150 mm, boşluk 3–6 mm) itme çubuğuyla vakum takviyesini, takviye tandem ana silindiri iter (ön/arka ayrımı; çapı Toyota kaynaklarında yok, satış sonrası 23.81 mm); vakumu alternatörün arkasındaki motor tahrikli pompa çek valfli hortumdan çeker (EPC bir vakum deposu da listeler; modelde yok). Ön devre: borular sol şasi üzerinden 3 yollu bağlantıya, iki esnek hortumla aks braketlerine, kısa borularla sabit 4 pistonlu "S12+12" kaliperlere (disk 20 mm, sınır 18 mm; balata 9.5 mm, sınır 1.5 mm; Ø302 satış sonrası ölçüsü). Arka devre: sol şasi boyunca yük algılayan oransal ve baypas valfine (LSP&BV: yük yayı küpeyle arka aks gövdesine bağlı, 800 kg aks yükünde 7845 kPa öne karşılık 3923 kPa arkaya), esnek hortumla aksa, tee bağlantısından iki boruyla Ø295 (sınır 297) kampanalardaki çift pistonlu tekerlek silindirlerine; balata 6.0 mm, sınır 1.0 mm. FREN düğmesi (b) pedala basar; AKIŞ açıkken pembe noktalar hidroliği, mor noktalar takviyeden pompaya çekilen havayı gösterir. FRENLER görünümü parçaları pedaldan kampanaya sıralar; sağ teker uçları sol ile aynıdır.',
    en: 'The brake system as a whole: the pedal (height 145–150 mm, free play 3–6 mm) pushes the vacuum booster through its rod, the booster the tandem master cylinder (front/rear split; bore not in Toyota sources, aftermarket 23.81 mm); the engine-driven pump behind the alternator draws the booster down through a hose with a check valve (the EPC also lists a vacuum reservoir; not modelled). Front circuit: tubes over the left rail to the 3-way, flexible hoses to the axle brackets and short tubes to the fixed four-piston "S12+12" calipers (disc 20 mm, limit 18; pad 9.5 mm, limit 1.5; Ø302 is the aftermarket size). Rear circuit: along the left rail to the load-sensing proportioning and by-pass valve (LSP&BV: its load spring shackled to the rear axle housing; at 800 kg axle load 7845 kPa front gives 3923 kPa rear), a flexible hose to the axle, a tee and two tubes to the twin-piston wheel cylinders in the Ø295 (limit 297) drums; lining 6.0 mm, limit 1.0. The BRAKE button (b) presses the pedal; with FLOW on, pink dots show the fluid and violet dots the air drawn from the booster to the pump. The BRAKES view lists the parts pedal to drums; the right wheel ends match the left.',
    pn: v2('kaynak: 1993 Pickup kılavuzu BR bölümü (4WD ön disk, arka kampana, LSP&BV, A-27/28) + EPC 47-xx satırları (JDM LN106/107-PRMSS, sağdan direksiyon: "?"); takviye çapı ve tek/çift diyafram bulunamadı (model 9" tek diyafram, ?)', 'source: 1993 Pickup manual BR section (4WD front disc, rear drum, LSP&BV, A-27/28) + EPC 47-xx rows (JDM LN106/107-PRMSS, RHD: "?"); booster diameter and single/tandem not found (the model\'s 9" single diaphragm, ?)'),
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
    tr: 'Birfield (Rzeppa) sabit hızlı mafsal: iç yıldız, altı bilye, kafes ve çan. Tekerlek 30° dönmüşken bile dönmeyi sarsıntısız iletir; dönme merkezi kingpin ekseni üzerindedir. Modelde mafsal ikiye ayrılır: yıldız ve kafes iç milin ucunda sabit durur, çan aks başıyla döner; tam dönüşte 33° kırılır (Birfield\'ın tezgâh sınırı yaklaşık 30°, forum).',
    en: 'The Birfield (Rzeppa) constant-velocity joint: inner star, six balls, cage and bell. It transmits rotation smoothly even with the wheel steered 30°; its centre sits on the kingpin axis. The model splits the joint: star and cage stay with the inner shaft, the bell swings with the knuckle; 33° of articulation at full lock (the Birfield\'s bench limit is about 30°, forum).',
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
    tr: 'Aks başı (knuckle) kürenin üzerinde kingpin ekseni etrafında döner, mil ucunu ve kaliperi taşır. Üstündeki kol kingpin ekseninden 7.5 cm içeri, 20 cm geriye uzanır ve ucunda rot başını taşır; sol kolun yay plakası üzerinden içeri yükselen ikinci dalı çekme kolunun bilyesini alır. Direksiyon döndükçe aks başı, mil ucu, poyra, disk, kaliper ve Birfield çanı birlikte döner; tam dönüşte iç teker 33.4°, dış 26.3° (6.4 m dönüş yarıçapından türetildi).',
    en: 'The steering knuckle turns on the ball about the kingpin axis and carries the spindle and the caliper. The arm on top reaches 7.5 cm inboard and 20 cm back from the kingpin axis and carries the tie rod end at its tip; the left arm\'s second branch rises inboard over the spring plate and takes the drag link\'s ball. As the wheel is steered the knuckle, spindle, hub, disc, caliper and Birfield bell swing together; 33.4° inner and 26.3° outer at full lock (derived from the 6.4 m turning radius).',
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
    pn: v2('OE: EPC (şasi no ile) · muadil · aftermarket: Bendix / DBA 302 mm · EPC: 43512-35170 (doğrulandı) · kılavuz: 20.0 mm, sınır 18.0, salgı 0.09', 'OE: EPC (şasi no ile) · muadil · aftermarket: Bendix / DBA 302 mm · EPC: 43512-35170 (verified) · manual: 20.0 mm, limit 18.0, runout 0.09'),
    tr: 'Havalı fren diski Ø302 × 20 mm, poyraya cıvatalıdır ve tekerle döner. İki plaka arasındaki kanatçıklar hava çekerek ısıyı atar; balatalar iki yüzünü sıkınca aracı yavaşlatır. Aşınma sınırı 19 mm.',
    en: 'The ventilated brake disc, Ø302 × 20 mm, is bolted to the hub and turns with the wheel. Vanes between its two plates pump air to shed heat; the pads clamping its faces slow the truck. Wear limit 19 mm.',
  },
  'front:pads': {
    pn: v2('muadil · aftermarket: Bendix DB1149 ailesi · family · EPC: balata takımı 04491-35160 · şim takımı 04945-35040 · pim 90240-06158 (doğrulandı)', 'muadil · aftermarket: Bendix DB1149 ailesi · family · EPC: pad kit 04491-35160 · shim kit 04945-35040 · pin 90240-06158 (verified)'),
    tr: 'Fren balataları çelik sırt üzerine sürtünme malzemesidir, diskin iki yanında durur. Pedala basılınca pistonlar onları diske bastırır; hareket enerjisi ısıya dönüşür. FREN düğmesi bunu gösterir.',
    en: 'The brake pads are friction material on a steel backing, one each side of the disc. Pressing the pedal, the pistons squeeze them onto the disc; motion becomes heat. The FREN button shows it.',
  },
  'front:caliper': {
    pn: v2('47730-35080 (sağ · RH) / 47750-35080 (sol · LH) · EPC: 47730-35080 sağ / 47750-35080 sol · piston 47731-35010 · keçe takımı 04479-35010 (LN106 doğrulandı)', '47730-35080 (sağ · RH) / 47750-35080 (sol · LH) · EPC: 47730-35080 RH / 47750-35080 LH · piston 47731-35010 · seal kit 04479-35010 (LN106 verified)'),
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
    pn: v2('muadil · aftermarket: Protex / Bendix 295 × 50 · EPC: pabuç takımı 04495-35151 (doğrulandı) · kılavuz: balata 6.0 mm, sınır 1.0 · EPC: 47043-35150 sağ / 47044-35140 sol (doğrulandı)', 'muadil · aftermarket: Protex / Bendix 295 × 50 · EPC: shoe kit 04495-35151 (verified) · manual: lining 6.0 mm, limit 1.0 · EPC: 47043-35150 RH / 47044-35140 LH (verified)'),
    tr: 'İki pabuç (295 × 50 balata) kampananın içinde durur. Fren merkezi üstten ikisini açar; öncü pabuç dönüşle birlikte kampanaya kendini sıkıştırır, izleyici pabuç daha az tutar. Balata 6 mm\'den 1 mm\'ye aşınabilir.',
    en: 'Two shoes (295 × 50 linings) sit inside the drum. The wheel cylinder spreads them from the top; the leading shoe wedges itself into the drum with the rotation, the trailing one grips less. The lining wears from 6 mm down to 1 mm.',
  },
  'rear:cylinder': {
    pn: v2('muadil · aftermarket: LPR 22.2 mm (sol = sağ · LH = RH) · EPC: 47550-35170 → 47550-35190 (1995-03\'ten) · takım 04474-35080 (doğrulandı; çap Toyota kaynağında yok)', 'muadil · aftermarket: LPR 22.2 mm (sol = sağ · LH = RH) · EPC: 47550-35170 → 47550-35190 (from 1995-03) · kit 04474-35080 (verified; bore not in Toyota sources)'),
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
    pn: v2('bijon · wheel stud 90942-02052 · EPC: 47061-60011 sağ / 47062-60011 sol · ayar kolu 47643-60010 / 47644-60010 (doğrulandı)', 'bijon · wheel stud 90942-02052 · EPC: 47061-60011 RH / 47062-60011 LH · adjust lever 47643-60010 / 47644-60010 (verified)'),
    tr: 'Aks flanşı milin dövme ucudur ve altı bijonu taşır; kampana ve jant bu flanşa oturur. Tork mil → flanş → bijonlar → jant yoluyla tekere geçer.',
    en: 'The axle flange is the forged end of the shaft and carries the six studs; the drum and rim sit on it. Torque goes shaft → flange → studs → rim into the wheel.',
  },
  'rear:drum': {
    pn: v2('OE: EPC · muadil · aftermarket: RDA / Protex Ø295 · EPC: 42431-35170 (doğrulandı) · kılavuz: Ø295.0, sınır 297.0', 'OE: EPC · muadil · aftermarket: RDA / Protex Ø295 · EPC: 42431-35170 (verified) · manual: Ø295.0, limit 297.0'),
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
INFO.fuses = INFO.fusebox; // the SİGORTA and BLOK views share the blocks' card
INFO.junction = INFO.fusebox;
Object.assign(INFO, EN_INFO, GB_INFO, TC_INFO, CL_INFO, PD_INFO, ST_INFO, HB_INFO, FL_INFO, EX_INFO, DS_INFO, WP_INFO, HV_INFO, SU_INFO, LT_INFO, FB_INFO, PS_INFO, AX_INFO, BD_INFO);
