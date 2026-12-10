// The LN106's electrical system as a line diagram: an SVG over the stage (the ŞEMA overlay) that draws every circuit
// the truck carries — the power source (battery, fusible links, ignition switch), charging, starting, glow, fuel cut
// and fuel heater, meter and senders (fuel, temperature, oil, brake, 4WD, back-up, fuel filter water), wiper and
// washer, headlamps, tail lamps, turn and hazard, stop, horn, dome lamp and key buzzer, heater blower, radio and
// lighter — as ladders from the B+, ACC, IG1 and ST buses down to ground, with the fuse, relay, ground and bulb
// inventory beside them. The glow ladder is the 3L's fixed-delay type (Toyota 2L-T/3L supplement, Jan. 1990, ST-8:
// timer → one glow relay, GLOW fusible link → bus bar, lamp ≈ 6 s; no water sensor, no resistor, no second relay);
// the starter relay's terminals are the supplement's ST-9 (B · Mg · ST · E), the fuel heater's vacuum switch its FU-2. frame(on, s) lights (yellow) the
// wires and parts carrying current from the live state: the driver (ign, engineOn, crank, glow), the lights (lights.js
// state), the wiper (wiper.js state), the gear, the parking brake and the pedal. Toyota switches the lamps on the
// ground side (the light switch grounds the relay coils, the dimmer grounds the filaments), and the ladders draw it
// that way. Fuse names, ratings and positions, relay places and wire colours are the 1993 Pickup FSM's (BE-6/7), the
// 1995 N130 wiring diagram's (the same N100 cab) and the N80–N110 fuse tables (autogenius); rows marked "?" were not
// confirmed for the LN106, see lights-info.js. No Toyota EWD for the 1996 LN106 itself was found online (2026-12-10).
import {tx} from './i18n.js';
import {LIGHT_SPEC} from './lights.js';

export const SCHEM_CSS = `
.schem{position:absolute;inset:0;background:rgba(18,20,24,.975);display:none;pointer-events:auto;z-index:78;font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none;touch-action:none;cursor:grab;overflow:hidden}
.schem.on{display:block}
.schem.drag{cursor:grabbing}
.schem svg{position:absolute;inset:0;width:100%;height:100%}
.schem text{fill:#c9ccd0;font-size:13px;font-weight:500;letter-spacing:.3px}
.schem .ttl{fill:#fff;font-size:24px;font-weight:800;letter-spacing:-.3px}
.schem .sub{fill:#8b8f95;font-size:12px;font-weight:600;letter-spacing:1.2px}
.schem .hd{fill:#fff;font-size:13.5px;font-weight:700;letter-spacing:1px}
.schem .wc{fill:#8b8f95;font-size:10px;font-weight:600;letter-spacing:.2px}
.schem .wc.on{fill:#ffd23f}
.schem .w{stroke:#555a62;stroke-width:1.8;fill:none}
.schem .w.on{stroke:#ffd23f;stroke-width:3.2}
.schem .bus{stroke:#6a6f78;stroke-width:2.8;fill:none}
.schem .bus.on{stroke:#ffd23f;stroke-width:3.8}
.schem .nd{fill:#1f2227;stroke:#8b8f95;stroke-width:1.5}
.schem .nd.on{fill:#3a3410;stroke:#ffd23f}
.schem .lamp{fill:#1f2227;stroke:#8b8f95;stroke-width:1.5}
.schem .lamp.on{fill:#ffd23f;stroke:#fff3b0}
.schem .lamp.on.red{fill:#ff3b3b;stroke:#ffb0b0}
.schem .lamp.on.amber{fill:#ffa21f;stroke:#ffd9a0}
.schem .lamp.on.blue{fill:#4f9cff;stroke:#bcd8ff}
.schem .gnd{stroke:#8b8f95;stroke-width:1.8;fill:none}
.schem .gnd.on{stroke:#ffd23f}
.schem .tbl text{font-size:11.5px}
.schem .tbl .on{fill:#ffd23f}
.schem .close{position:absolute;right:18px;top:14px;padding:6px 12px;border:1px solid #8b8f95;color:#fff;font-size:10px;font-weight:700;letter-spacing:1px;cursor:pointer;background:transparent}
.schem .close:hover{border-color:#fff}
.schem .zoom{position:absolute;right:18px;top:44px;color:#8b8f95;font-size:9px;font-weight:600;letter-spacing:1px;text-align:right;pointer-events:none}
`;

const live = (s) => s.d.ign !== 'LOCK';
const run = (s) => !!s.d.engineOn;
const cranking = (s) => s.d.ign === 'START' || !!s.d.crank;
const glowing = (s) => live(s) && (s.d.glow ?? 0) > 0.5;
const acc = (s) => s.d.ign === 'ON'; // ACC is live at ACC and ON, dropped at START; the sim's key has no ACC stop
const yes = () => true;
const no = () => false; // loads the sim has no state for (doors, fuel heater): drawn, never lit
const hv = (s) => !!(s.hv && s.hv.running); // the heater blower (heater.js): the motor runs at ON / START with the fan switch off OFF

// the fuse inventory: block, name, rating, source, what it feeds; "?" = only an aggregator table names it for the diesel
export const FUSE_TABLE = [
  ['JB', 'ENGINE', '10 A', 'IG1', ['regülatör IG, yakıt kesme', 'regulator IG, fuel cut']],
  ['JB', 'IGN', '7.5 A', 'IG2', ['ateşleme devresi (benzinli)', 'ignition (petrol)']],
  ['JB', 'TAIL', '15 A', 'RÖLE', ['park, kuyruk, plaka, aydınlatma', 'clearance, tail, licence, illumination']],
  ['JB', 'WIPER', '20 A', 'IG1', ['silecek ve yıkayıcı', 'wiper & washer']],
  ['JB', 'GAUGE', '10 A', 'IG1', ['gösterge, ikazlar, geri vites, 4WD', 'meter, warnings, back-up, 4WD']],
  ['JB', 'STOP', '15 A', 'B+', ['fren lambaları', 'stop lamps']],
  ['JB', 'RADIO', '7.5 A', 'ACC', ['radyo', 'radio']],
  ['JB', 'CIG', '15 A', 'ACC', ['çakmak', 'cigarette lighter']],
  ['JB', 'TURN', '10 A', 'IG1', ['sinyal flaşörü', 'turn signal flasher']],
  ['RB', 'CHARGE', '7.5 A', 'B+', ['şarj ikazı, regülatör', 'charge warning, regulator']],
  ['RB', 'ECD ?', '15 A', 'B+', ['dizel yakıt ısıtıcı / kesme', 'diesel fuel heater / cut']],
  ['RB', 'HAZ-HORN', '15 A', 'B+', ['dörtlü flaşör, korna', 'hazard flasher, horn']],
  ['RB', 'DOME', '15 A', 'B+', ['tavan lambası, saat', 'dome lamp, clock']],
  ['RB', 'HEAD RH', '10 A', 'RÖLE', ['sağ far', 'right headlamp']],
  ['RB', 'HEAD LH', '10 A', 'RÖLE', ['sol far', 'left headlamp']],
  ['RB', 'GEN · AM1 · AM2', '80 · 40 · 30', 'FL', ['H tipi eriyen bağlantılar', 'H-type fusible links']],
  ['FL', 'GLOW', '80 A', 'FL', ['kızdırma rölesi kontağı → bara (akü yanı ?)', 'glow relay contact → bus bar (by the battery ?)']],
  ['FL', 'MAIN', '—', 'FL', ['akü → far rölesi, HAZ-HORN, DOME', 'battery → headlight relay, HAZ-HORN, DOME']],
  ['RB3', 'HEATER', '30 A', 'RÖLE', ['kalorifer fan motoru', 'heater blower motor']],
  ['RB3', 'A/C ?', '10 A', 'IG1', ['klima kumandası (varsa)', 'A/C control (if fitted)']],
];
export const BLOCK_TXT = {
  JB: ['SİGORTALAR · J/B No.1 (SOL DİZ PANELİ)', 'FUSES · J/B No.1 (LEFT KICK PANEL)'],
  RB: ['R/B No.2 (MOTOR BÖLMESİ SAĞ ÖN)', 'R/B No.2 (ENGINE ROOM RIGHT FRONT)'],
  FL: ['ERİYEN BAĞLANTILAR (AKÜ YANI)', 'FUSIBLE LINKS (BY THE BATTERY)'],
  RB3: ['R/B No.3 (PANONUN SAĞ UCU)', 'R/B No.3 (RIGHT END OF THE DASH)'],
};
export const RELAY_TABLE = [
  [['Far kontrol rölesi 90987-02006', 'Headlight control relay 90987-02006'], ['R/B No.2 B, sağ ön', 'R/B No.2 B, right front']],
  [['Kuyruk lambası rölesi 90987-01003', 'Tail lamp relay 90987-01003'], ['J/B No.1 B, sol diz paneli', 'J/B No.1 B, left kick panel']],
  [['Korna rölesi 90987-01003', 'Horn relay 90987-01003'], ['J/B No.1 C', 'J/B No.1 C']],
  [['Marş rölesi S41 28300-54070 · B · Mg · ST · E', 'Starter relay S41 28300-54070 · B · Mg · ST · E'], ['Sağ çamurluk, bloğun yanı ?', 'Right apron beside the block ?']],
  [['Kızdırma rölesi 28610-54370 → -64110', 'Glow relay 28610-54370 → -64110'], ['Sağ çamurluk, bloğun iç yanı; B · G · E · g', 'Right apron inboard of the block; B · G · E · g']],
  [['Kızdırma zamanlayıcısı 28521-54450 → -54560', 'Pre-heating timer 28521-54450 → -54560'], ['Pano arkası, sol diz paneli üstü (LHD yeri ?)', 'Behind the dash above the left kick panel (LHD place ?)']],
  [['Yakıt ısıtıcı rölesi 90987-02004 ?', 'Fuel heater relay 90987-02004 ?'], ['R/B No.2 C (LJ kılavuzu rölesiz: vakum şalteri)', 'R/B No.2 C (the LJ manual has no relay: a vacuum switch)']],
  [['Kalorifer rölesi', 'Heater relay'], ['R/B No.3 A, panonun sağ ucu', 'R/B No.3 A, right end of the dash']],
  [['Anahtar / ışık ikaz zili ?', 'Key / light reminder buzzer ?'], ['Pano arkası (ihracat donanımına göre)', 'Behind the dash (by export spec)']],
  [['Sinyal flaşörü 81980-12070', 'Turn flasher 81980-12070'], ['Pano arkası (yeri ?)', 'Behind the dash (place ?)']],
  [['Aralıklı silecek rölesi', 'Intermittent wiper relay'], ['Silecek şalterinin içinde', 'Inside the wiper switch']],
  [['Kısa/uzun rölesi: YOK', 'Dimmer relay: NONE'], ['yalnız Kanada DRL', 'Canada DRL only']],
];
export const GROUND_TABLE = [
  ['IE · G200', ['sol diz paneli: şalterler, gösterge, flaşör, far dönüşü', 'left kick panel: switches, meter, flasher, headlamp return']],
  ['EB · G100', ['sol çamurluk: sol park/sinyal, yıkayıcı', 'left apron: left clearance/turn, washer']],
  ['EA', ['radyatör solu', 'left of the radiator']],
  ['IF · G201', ['sağ diz paneli: sağ ön sinyal (EWD), fan', 'right kick panel: right front turn (EWD), blower']],
  ['motor', ['blok → şasi şeridi; akü eksisi → blok', 'block → frame strap; battery − → block']],
  ['arka ?', ['arka lambalar, plaka (yeri yayımlanmadı)', 'rear lamps, licence (place not published)']],
];

// the circuits: a ladder each from its source bus down through fuse, relay, switch and load to ground. An item is
// {t: fuse|relay|sw|lamp|load, l: [tr, en], w: [tr, en] wire note, cls: lamp colour, on: (s) → bool}; {par: [[...], ...]}
// draws branches side by side, each ending at ground, or joining again below with join: true. Labels may hold '\n'.
export const CIRCUITS = [
  {id: 'charge', src: 'IG1', span: 1, l: ['ŞARJ', 'CHARGING'], items: [
    {t: 'fuse', l: ['ENGINE 10 A', 'ENGINE 10 A'], on: live},
    {t: 'sw', l: ['Regülatör IG · F · L · N', 'Regulator IG · F · L · N'], on: live},
    {par: [
      [{t: 'load', l: ['Alternatör B\n→ ALT 80 A → akü', 'Alternator B\n→ ALT 80 A → battery'], on: run}],
      [{t: 'lamp', l: ['Şarj lambası', 'Charge lamp'], cls: 'red', on: (s) => live(s) && !run(s)}],
    ]},
  ]},
  {id: 'start', src: 'ST', span: 1, l: ['MARŞ', 'STARTER'], items: [
    {t: 'relay', l: ['Marş rölesi S41\nbobin ST → E · kontak B → Mg', 'Starter relay S41\ncoil ST → E · contact B → Mg'], w: ['ek kılavuz ST-9', 'supplement ST-9'], on: cranking},
    {t: 'sw', l: ['Mıknatıs şalteri 50 · C · 30', 'Magnet switch 50 · C · 30'], w: ['akü kablosu → 30', 'battery cable → 30'], on: cranking},
    {t: 'load', l: ['Marş motoru', 'Starter motor'], on: cranking},
  ]},
  {id: 'glow', src: 'IG1', span: 1, l: ['KIZDIRMA (SABİT GECİKME)', 'GLOW (FIXED DELAY)'], items: [
    {t: 'fuse', l: ['ENGINE 10 A', 'ENGINE 10 A'], on: live},
    {t: 'sw', l: ['Kızdırma zamanlayıcısı\n28521-54560 · IG · ST · L · G · E ?', 'Pre-heating timer\n28521-54560 · IG · ST · L · G · E ?'], w: ['su sensörü yok · ≈ 6 s', 'no water sensor · ≈ 6 s'], on: live},
    {par: [
      [{t: 'relay', l: ['Kızdırma rölesi\nGLOW 80 A → bara', 'Glow relay\nGLOW 80 A → bus'], w: ['B ← eriyen · G → bara', 'B ← link · G → bus'], on: glowing}, {t: 'load', l: ['Bujiler ×4\n11 V', 'Plugs ×4\n11 V'], on: glowing}],
      [{t: 'lamp', l: ['Kızdırma\nlambası', 'Glow\nlamp'], cls: 'amber', on: glowing}],
    ]},
  ]},
  {id: 'meter', src: 'IG1', span: 3, l: ['GÖSTERGE · MÜŞİRLER', 'METER · SENDERS'], items: [
    {t: 'fuse', l: ['GAUGE 10 A', 'GAUGE 10 A'], on: live},
    {t: 'load', l: ['Gösterge grubu\n(soketler B · C · D)', 'Combination meter\n(connectors B · C · D)'], on: live},
    {par: [
      [{t: 'sw', l: ['Yakıt\nşamandırası', 'Fuel\nsender'], on: live}],
      [{t: 'sw', l: ['Hararet\nmüşiri', 'Temp\nsender'], on: live}],
      [{t: 'sw', l: ['Yağ basınç\nmüşiri', 'Oil pressure\nswitch'], on: (s) => live(s) && !run(s)}, {t: 'lamp', l: ['Yağ', 'Oil'], cls: 'red', on: (s) => live(s) && !run(s)}],
      [{t: 'sw', l: ['El freni ·\nseviye · vakum', 'Park · level\n· vacuum sw.'], on: (s) => live(s) && (s.park || !run(s))}, {t: 'lamp', l: ['Fren', 'Brake'], cls: 'red', on: (s) => live(s) && (s.park || !run(s))}],
      [{t: 'sw', l: ['Yakıt filtresi\nsu müşiri', 'Fuel filter\nwater switch'], on: no}, {t: 'lamp', l: ['Filtre', 'Filter'], cls: 'amber', on: no}],
      [{t: 'sw', l: ['4WD müşiri\n(transfer)', '4WD switch\n(transfer)'], on: (s) => live(s) && s.range !== '2H'}, {t: 'lamp', l: ['4WD', '4WD'], cls: 'amber', on: (s) => live(s) && s.range !== '2H'}],
      [{t: 'sw', l: ['Geri vites\nmüşiri G52', 'Back-up\nswitch G52'], w: ['B-O', 'B-O'], on: (s) => s.lt.backup}, {t: 'lamp', l: ['Geri ×2', 'Back-up ×2'], on: (s) => s.lt.backup}],
    ]},
  ]},
  {id: 'fuel', src: 'IG1', span: 1, l: ['YAKIT KESME · ISITICI', 'FUEL CUT · HEATER'], items: [
    {t: 'fuse', l: ['ENGINE 10 A', 'ENGINE 10 A'], on: live},
    {par: [
      [{t: 'load', l: ['Yakıt kesme\nsolenoidi (pompa)', 'Fuel cut\nsolenoid (pump)'], w: ['kontak kapanınca keser', 'cuts at LOCK'], on: live}],
      [{t: 'sw', l: ['Vakum şalteri ?\n(filtre tıkalı)', 'Vacuum switch ?\n(filter waxed)'], w: ['ek kılavuz FU-2 (LJ)', 'supplement FU-2 (LJ)'], on: no}, {t: 'load', l: ['Yakıt ısıtıcısı\n(filtre başı)', 'Fuel heater\n(filter head)'], on: no}],
    ]},
  ]},
  {id: 'wiper', src: 'IG1', span: 1, l: ['SİLECEK · YIKAYICI', 'WIPER · WASHER'], items: [
    {t: 'fuse', l: ['WIPER 20 A', 'WIPER 20 A'], on: live},
    {t: 'sw', l: ['Silecek şalteri\n+B · +1 · +2 · S · W', 'Wiper switch\n+B · +1 · +2 · S · W'], on: live},
    {par: [
      [{t: 'load', l: ['Silecek motoru\n+1 yavaş · +2 hızlı', 'Wiper motor\n+1 low · +2 high'], on: (s) => !!(s.wip && s.wip.running)}],
      [{t: 'load', l: ['Yıkayıcı\npompası', 'Washer\npump'], on: (s) => !!(s.wip && s.wip.washing)}],
    ]},
  ]},
  {id: 'head', src: 'B', span: 1, l: ['FARLAR', 'HEADLAMPS'], items: [
    {t: 'relay', l: ['Far rölesi 3→4\nbobin ← anahtar\nFAR · selektör', 'Headlight relay 3→4\ncoil ← switch\nHEAD · flash'], w: ['MAIN FL · R-L', 'MAIN FL · R-L'], on: (s) => s.lt.head !== 'OFF'},
    {par: [
      [{t: 'fuse', l: ['HEAD LH 10 A', 'HEAD LH 10 A'], w: ['R-G', 'R-G'], on: (s) => s.lt.head !== 'OFF'}, {t: 'lamp', l: ['Sol H4', 'Left H4'], w: ['R-W', 'R-W'], on: (s) => s.lt.head !== 'OFF'}],
      [{t: 'fuse', l: ['HEAD RH 10 A', 'HEAD RH 10 A'], w: ['R-G', 'R-G'], on: (s) => s.lt.head !== 'OFF'}, {t: 'lamp', l: ['Sağ H4', 'Right H4'], w: ['R-B', 'R-B'], on: (s) => s.lt.head !== 'OFF'}],
    ], join: true},
    {t: 'sw', l: ['Dimmer\nB-6 kısa · B-5 uzun → B-13', 'Dimmer\nB-6 low · B-5 high → B-13'], w: ['R-G kısa · R-Y uzun', 'R-G low · R-Y high'], on: (s) => s.lt.head !== 'OFF'},
    {t: 'lamp', l: ['Uzun far ikazı\n(kısa hat ↔ toprak)', 'High beam lamp\n(low line ↔ ground)'], cls: 'blue', on: (s) => s.lt.head === 'HI'},
  ], gnd: 'IE'},
  {id: 'tail', src: 'B', span: 1, l: ['PARK · KUYRUK', 'TAIL · CLEARANCE'], items: [
    {t: 'relay', l: ['Kuyruk rölesi 2→3\nbobin ← anahtar PARK · FAR', 'Tail relay 2→3\ncoil ← switch TAIL · HEAD'], w: ['GEN FL · W', 'GEN FL · W'], on: (s) => s.lt.tail},
    {t: 'fuse', l: ['TAIL 15 A', 'TAIL 15 A'], w: ['G', 'G'], on: (s) => s.lt.tail},
    {par: [
      [{t: 'lamp', l: ['Ön park ×2', 'Clearance ×2'], cls: 'amber', on: (s) => s.lt.tail}],
      [{t: 'lamp', l: ['Kuyruk ×2', 'Tail ×2'], cls: 'red', on: (s) => s.lt.tail}],
      [{t: 'lamp', l: ['Plaka ×2', 'Licence ×2'], on: (s) => s.lt.tail}],
      [{t: 'lamp', l: ['Aydınlatma\n→ reosta', 'Illumination\n→ rheostat'], on: (s) => s.lt.tail}],
    ]},
  ]},
  {id: 'turn', src: 'IG1', span: 1, l: ['SİNYAL · DÖRTLÜ', 'TURN · HAZARD'], items: [
    {t: 'fuse', l: ['TURN 10 A (IG1)\ndörtlü: HAZ-HORN 15 A (B+)', 'TURN 10 A (IG1)\nhazard: HAZ-HORN 15 A (B+)'], w: ['G-B · L-W', 'G-B · L-W'], on: (s) => live(s) || s.lt.hazard},
    {t: 'sw', l: ['Dörtlü şalteri 10→7 / 8→7', 'Hazard switch 10→7 / 8→7'], on: (s) => live(s) || s.lt.hazard},
    {t: 'relay', l: ['Flaşör B · L · E', 'Flasher B · L · E'], w: ['G → B', 'G → B'], on: (s) => s.lt.turn !== 'OFF' || s.lt.hazard},
    {t: 'sw', l: ['Sinyal şalteri\nB-3 → B-9 sol · B-8 sağ\n(dörtlüde 9 → 5 · 6)', 'Turn switch\nB-3 → B-9 left · B-8 right\n(hazard: 9 → 5 · 6)'], w: ['L-R', 'L-R'], on: (s) => s.lt.blink && (s.lt.turn !== 'OFF' || s.lt.hazard)},
    {par: [
      [{t: 'lamp', l: ['Sol: ön · yan ·\narka · gösterge', 'Left: front · side ·\nrear · meter'], w: ['G-B', 'G-B'], cls: 'amber', on: (s) => s.lt.indL}],
      [{t: 'lamp', l: ['Sağ: ön · yan ·\narka · gösterge', 'Right: front · side ·\nrear · meter'], w: ['G-Y', 'G-Y'], cls: 'amber', on: (s) => s.lt.indR}],
    ]},
  ]},
  {id: 'stop', src: 'B', span: 1, l: ['FREN LAMBASI', 'STOP LAMPS'], items: [
    {t: 'fuse', l: ['STOP 15 A (sürekli)', 'STOP 15 A (always hot)'], w: ['GEN FL', 'GEN FL'], on: yes},
    {t: 'sw', l: ['Fren lambası müşiri\n(pedal, 84340)', 'Stop lamp switch\n(pedal, 84340)'], w: ['G-R', 'G-R'], on: (s) => s.lt.stop},
    {t: 'lamp', l: ['Arka stop ×2 (soket 4)', 'Rear stop ×2 (pin 4)'], w: ['G-W', 'G-W'], cls: 'red', on: (s) => s.lt.stop},
  ]},
  {id: 'horn', src: 'B', span: 1, l: ['KORNA', 'HORN'], items: [
    {t: 'fuse', l: ['HAZ-HORN 15 A\n(R/B No.2 5→6, sürekli)', 'HAZ-HORN 15 A\n(R/B No.2 5→6, always hot)'], w: ['MAIN FL · L-W → EB1-6', 'MAIN FL · L-W → EB1-6'], on: yes},
    {t: 'relay', l: ['Korna rölesi H8 2→3\n(J/B No.1 C)\nbobin 1 ← C16-5 şalter ← ped', 'Horn relay H8 2→3\n(J/B No.1 C)\ncoil 1 ← C16-5 switch ← pad'], w: ['G-R bobin · O korna', 'G-R coil · O horn'], on: (s) => !!s.lt.horn},
    {t: 'load', l: ['Korna H4 86520\n(tek; I19 → IB3-11)', 'Horn H4 86520\n(one; I19 → IB3-11)'], on: (s) => !!s.lt.horn},
  ], gnd: 'EA'},
  {id: 'dome', src: 'B', span: 1, l: ['TAVAN · İKAZ ZİLİ', 'DOME · BUZZER'], items: [
    {t: 'fuse', l: ['DOME 15 A (sürekli)', 'DOME 15 A (always hot)'], w: ['R/B No.2 4 · MAIN FL', 'R/B No.2 4 · MAIN FL'], on: yes},
    {par: [
      [{t: 'sw', l: ['Tavan şalteri\nDOOR·ON·OFF', 'Dome switch\nDOOR·ON·OFF'], on: no}, {t: 'lamp', l: ['Tavan lambası', 'Dome lamp'], on: no}, {t: 'sw', l: ['Kapı müşirleri\n(toprak tarafı)', 'Door switches\n(ground side)'], on: no}],
      [{t: 'load', l: ['İkaz zili ?\nsürücü kapısı\n+ anahtar', 'Key buzzer ?\ndriver door\n+ key switch'], on: no}],
    ]},
  ]},
  {id: 'heater', src: 'B', span: 1, l: ['KALORİFER FANI', 'HEATER BLOWER'], items: [
    {t: 'relay', l: ['Kalorifer rölesi\n(R/B No.3 A) bobin ← IG1', 'Heater relay\n(R/B No.3 A) coil ← IG1'], w: ['GEN FL', 'GEN FL'], on: live},
    {t: 'fuse', l: ['HEATER 30 A', 'HEATER 30 A'], on: live},
    {t: 'load', l: ['Fan motoru', 'Blower motor'], on: hv},
    {t: 'sw', l: ['Direnç LO · M1 · M2\n+ fan şalteri (HI doğrudan)', 'Resistor LO · M1 · M2\n+ blower switch (HI direct)'], w: ['toprak tarafı', 'earth side'], on: hv},
  ], gnd: 'IF'},
  {id: 'acc', src: 'ACC', span: 1, l: ['AKSESUAR', 'ACCESSORY'], items: [
    {par: [
      [{t: 'fuse', l: ['RADIO 7.5 A', 'RADIO 7.5 A'], on: acc}, {t: 'load', l: ['Radyo', 'Radio'], on: acc}],
      [{t: 'fuse', l: ['CIG 15 A', 'CIG 15 A'], on: acc}, {t: 'load', l: ['Çakmak', 'Cig. lighter'], on: acc}],
    ]},
  ]},
];

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** build the diagram over `app`; returns {frame(on, s), rebuild(), setOnClose(fn), shown}. The drawing is a 2400×1700
 * SVG fitted to the stage: the wheel zooms about the pointer (1–6×), a drag pans, two fingers pinch, a double click
 * resets, so a dense ladder reads up close; the inventory tables sit to the right of the circuits */
export function createSchematic(app) {
  const W = 2400;
  const H = 1700;
  const root = document.createElement('div');
  root.className = 'schem';
  app.appendChild(root);
  let onClose = null;
  let dyn = []; // [{el, on(s)}]
  let vp = null; // the zoomed group
  const Z = {k: 1, x: 0, y: 0};
  const apply = () => vp && vp.setAttribute('transform', `translate(${Z.x.toFixed(1)} ${Z.y.toFixed(1)}) scale(${Z.k.toFixed(3)})`);
  const build = () => {
    dyn = [];
    const out = [];
    const o = (x) => out.push(x);
    const dynEl = (on) => `data-d="${dyn.push({on}) - 1}"`;
    const srcOn = (src) => (src === 'B' ? yes : src === 'IG1' ? live : src === 'ACC' ? acc : cranking);
    const label = (x, y, txt, size, anchor = 'middle', cls = '') => {
      const lines = String(txt).split('\n');
      const y0 = y - ((lines.length - 1) * size * 1.15) / 2;
      return `<text class="${cls}" x="${x}" y="${y0}" text-anchor="${anchor}" font-size="${size}">${lines.map((ln, i) => `<tspan x="${x}" dy="${i ? size * 1.15 : 0}">${esc(ln)}</tspan>`).join('')}</text>`;
    };
    // the power source, top left: battery → fusible links → B+ bus; AM1 → ignition switch → ACC, IG1 and ST buses
    const BUS = {B: 214, ACC: 238, IG1: 262, ST: 286};
    o(`<text class="ttl" x="60" y="56">${esc(tx('ELEKTRİK ŞEMASI', 'ELECTRICAL DIAGRAM'))}</text>`);
    o(`<text class="sub" x="60" y="80">${esc(tx('HILUX LN106 · 12 V · EKSİ ŞASİ · SARI: O AN AKIM TAŞIYAN HAT · LAMBALAR TOPRAK TARAFINDAN ANAHTARLANIR', 'HILUX LN106 · 12 V · NEGATIVE GROUND · YELLOW: THE LINE CARRYING CURRENT NOW · LAMPS ARE SWITCHED ON THE GROUND SIDE'))}</text>`);
    o(`<text class="sub" x="60" y="98">${esc(tx('KAYNAK: 1993 PICKUP FSM BE-6…23 · 1995 N130 EWD (RENKLER) · 2L-T/3L EK KILAVUZU 01/1990 ST-8 · ST-9 · CH-2 · FU-2 · N80–N110 SİGORTA TABLOLARI · EPC LN10# · "?" LN106 İÇİN DOĞRULANMADI', 'SOURCE: 1993 PICKUP FSM BE-6…23 · 1995 N130 EWD (COLOURS) · 2L-T/3L SUPPLEMENT 01/1990 ST-8 · ST-9 · CH-2 · FU-2 · N80–N110 FUSE TABLES · EPC LN10# · "?" NOT CONFIRMED FOR THE LN106'))}</text>`);
    o(`<rect class="nd" ${dynEl(yes)} x="60" y="132" width="130" height="42" rx="3"/>${label(125, 158, tx('AKÜ 12 V', 'BATTERY 12 V'), 13)}`);
    o(`<rect class="nd" ${dynEl(yes)} x="210" y="132" width="180" height="42" rx="3"/>${label(300, 150, tx('ERİYEN BAĞLANTILAR', 'FUSIBLE LINKS'), 12.5)}${label(300, 167, 'MAIN · GEN 80 · AM1 40 · AM2 30', 9.5, 'middle', 'wc')}`);
    o(`<line class="w" ${dynEl(yes)} x1="190" y1="153" x2="210" y2="153"/>`);
    o(`<line class="w" ${dynEl(yes)} x1="390" y1="153" x2="420" y2="153"/><line class="w" ${dynEl(yes)} x1="420" y1="153" x2="420" y2="${BUS.B}"/>`);
    o(`<rect class="nd" ${dynEl(live)} x="470" y="132" width="230" height="42" rx="3"/>${label(585, 150, tx('KONTAK ŞALTERİ', 'IGNITION SWITCH'), 13)}${label(585, 167, 'AM1 (W-L) → ACC (L-R) · IG1 (B-Y) · ST', 9.5, 'middle', 'wc')}`);
    o(`<line class="w" ${dynEl(yes)} x1="420" y1="153" x2="470" y2="153"/>`);
    o(`<line class="w" ${dynEl(acc)} x1="500" y1="174" x2="500" y2="${BUS.ACC}"/>`);
    o(`<line class="w" ${dynEl(live)} x1="560" y1="174" x2="560" y2="${BUS.IG1}"/>`);
    o(`<line class="w" ${dynEl(cranking)} x1="630" y1="174" x2="630" y2="${BUS.ST}"/>`);
    for (const [k, y] of Object.entries(BUS)) {
      o(`<line class="bus" ${dynEl(srcOn(k))} x1="420" y1="${y}" x2="1770" y2="${y}"/><text class="hd" x="1780" y="${y + 5}">${k === 'B' ? 'B+' : k}</text>`);
    }
    // the circuits: six columns a row, three rows, a circuit may span more; each column has room for a two-line box
    const X0 = 430;
    const CW = 222;
    const Y0 = [330, 790, 1250];
    const draw = (items, x, y, w, depth, ground = true) => {
      // draws a chain from (x, y) downward; returns the y it ends at
      let cy = y;
      for (const it of items) {
        if (it.par) {
          const n = it.par.length;
          const bw = w / n;
          const xs = it.par.map((_, i) => x - w / 2 + bw * (i + 0.5));
          const ends = it.par.map((br, i) => {
            o(`<line class="w" ${dynEl(br[0].on)} x1="${x}" y1="${cy}" x2="${xs[i]}" y2="${cy + 12}"/>`);
            return draw(br, xs[i], cy + 12, bw, depth + 1, !it.join);
          });
          if (!it.join) return Math.max(...ends);
          const jy = Math.max(...ends) + 10;
          it.par.forEach((br, i) => o(`<line class="w" ${dynEl(br[br.length - 1].on)} x1="${xs[i]}" y1="${ends[i]}" x2="${xs[i]}" y2="${jy}"/>`));
          o(`<line class="w" ${dynEl((s) => it.par.some((br) => br[br.length - 1].on(s)))} x1="${xs[0]}" y1="${jy}" x2="${xs[n - 1]}" y2="${jy}"/>`);
          cy = jy;
          continue;
        }
        const lbl = tx(...it.l);
        const lines = lbl.split('\n');
        const size = depth ? 11 : 12.5;
        o(`<line class="w" ${dynEl(it.on)} x1="${x}" y1="${cy}" x2="${x}" y2="${cy + 16}"/>`);
        if (it.w) o(`<text class="wc" ${dynEl(it.on)} x="${x + 5}" y="${cy + 12}">${esc(tx(...it.w))}</text>`);
        cy += 16;
        if (it.t === 'lamp') {
          const longest = Math.max(...lines.map((l) => l.length));
          const fs = Math.min(size, Math.max(8, (w - 4) / (longest * 0.56)));
          o(`<circle class="lamp ${it.cls || ''}" ${dynEl(it.on)} cx="${x}" cy="${cy + 11}" r="10"/>`);
          o(label(x, cy + 36 + ((lines.length - 1) * fs * 1.15) / 2, lbl, fs));
          cy += 40 + lines.length * fs * 1.15;
        } else {
          const longest = Math.max(...lines.map((l) => l.length));
          const h = 18 + lines.length * size * 1.15;
          let fs = size;
          let bw = longest * fs * 0.56 + 18;
          if (bw > w - 6) {
            fs = Math.max(8, ((w - 6 - 18) / longest) * (1 / 0.56));
            bw = w - 6;
          }
          bw = Math.max(bw, 70);
          const rx = it.t === 'relay' ? 10 : 3;
          o(`<rect class="nd" ${dynEl(it.on)} x="${x - bw / 2}" y="${cy}" width="${bw}" height="${h}" rx="${rx}"/>`);
          o(label(x, cy + h / 2 + fs * 0.36, lbl, fs));
          if (it.t === 'fuse') o(`<line class="w" x1="${x - bw / 2 + 5}" y1="${cy + 4}" x2="${x - bw / 2 + 13}" y2="${cy + 4}" opacity=".6"/><line class="w" x1="${x + bw / 2 - 13}" y1="${cy + 4}" x2="${x + bw / 2 - 5}" y2="${cy + 4}" opacity=".6"/>`);
          cy += h;
        }
      }
      if (!ground) return cy;
      const last = items[items.length - 1].on;
      o(`<line class="w" ${dynEl(last)} x1="${x}" y1="${cy}" x2="${x}" y2="${cy + 12}"/>`);
      o(`<path class="gnd" ${dynEl(last)} d="M${x - 12} ${cy + 12} h24 M${x - 8} ${cy + 17} h16 M${x - 4} ${cy + 22} h8"/>`);
      return cy + 26;
    };
    let col = 0;
    let row = 0;
    for (const c of CIRCUITS) {
      if (col + c.span > 6) {
        col = 0;
        row++;
      }
      const w = CW * c.span;
      const x = X0 + CW * col + w / 2;
      const y = Y0[row];
      o(`<text class="hd" x="${x}" y="${y}" text-anchor="middle">${esc(tx(...c.l))}</text>`);
      o(`<text class="wc" x="${x}" y="${y + 15}" text-anchor="middle">${c.src === 'B' ? 'B+' : c.src}${c.gnd ? ` → ${c.gnd}` : ''}</text>`);
      if (row === 0) o(`<line class="w" ${dynEl(srcOn(c.src))} x1="${x}" y1="${BUS[c.src]}" x2="${x}" y2="${y - 16}"/>`);
      else o(`<circle class="nd" ${dynEl(srcOn(c.src))} cx="${x}" cy="${y - 26}" r="4"/><line class="w" ${dynEl(srcOn(c.src))} x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 16}"/>`);
      draw(c.items, x, y + 22, w - 16, 0);
      col += c.span;
    }
    // the inventory: fuses by block, relays, grounds, bulbs
    const TX = 1830;
    let ty = 132;
    o(`<g class="tbl">`);
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx(...BLOCK_TXT.JB))}</text>`);
    let block = 'JB';
    for (const [blk, n, a, src, feeds] of FUSE_TABLE) {
      if (blk !== block) {
        block = blk;
        ty += 28;
        o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx(...BLOCK_TXT[blk]))}</text>`);
      }
      ty += 18;
      const on = src === 'B+' || src === 'FL' ? yes : src === 'RÖLE' ? (n.startsWith('HEAD') ? (s) => s.lt.head !== 'OFF' : n === 'HEATER' ? live : (s) => s.lt.tail) : src === 'ACC' ? acc : live;
      o(`<text ${dynEl(on)} x="${TX}" y="${ty}" font-weight="700">${esc(n)}</text><text x="${TX + 128}" y="${ty}">${esc(a)}</text><text class="wc" x="${TX + 212}" y="${ty}">${esc(src === 'RÖLE' ? tx('röle', 'relay') : src)}</text><text class="wc" x="${TX + 256}" y="${ty}">${esc(tx(...feeds))}</text>`);
    }
    ty += 32;
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('RÖLELER', 'RELAYS'))}</text>`);
    for (const [n, where] of RELAY_TABLE) {
      ty += 18;
      o(`<text x="${TX}" y="${ty}" font-weight="700">${esc(tx(...n))}</text><text class="wc" x="${TX + 300}" y="${ty}">${esc(tx(...where))}</text>`);
    }
    ty += 32;
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('TOPRAKLAR', 'GROUNDS'))}</text>`);
    for (const [n, what] of GROUND_TABLE) {
      ty += 18;
      o(`<text x="${TX}" y="${ty}" font-weight="700">${esc(n)}</text><text class="wc" x="${TX + 96}" y="${ty}">${esc(tx(...what))}</text>`);
    }
    ty += 32;
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('AMPULLER', 'BULBS'))}</text>`);
    const BULB_TXT = {head: ['far', 'headlamp'], clearance: ['ön park', 'clearance'], frontTurn: ['ön sinyal', 'front turn'], side: ['yan tekrarlayıcı', 'side repeater'], tail: ['stop/kuyruk', 'stop/tail'], rearTurn: ['arka sinyal', 'rear turn'], backup: ['geri vites', 'back-up'], licence: ['plaka', 'licence']};
    for (const [k, val] of Object.entries(LIGHT_SPEC.bulbs)) {
      ty += 16;
      o(`<text class="wc" x="${TX}" y="${ty}">${esc(tx(...(BULB_TXT[k] || [k, k])))} · ${esc(val)}</text>`);
    }
    o(`</g>`);
    o(`<text class="sub" x="60" y="${H - 32}">${esc(tx('TEKERLEK: YAKINLAŞ · SÜRÜKLE: KAYDIR · ÇİFT TIKLA: SIFIRLA · TUŞ / : ŞEMA · ESC: KAPAT · RENKLER 1995 EWD (LN106 FARKLI OLABİLİR) · B SİYAH · R KIRMIZI · G YEŞİL · L MAVİ · W BEYAZ · Y SARI · O TURUNCU · İKİNCİ HARF ŞERİT', 'WHEEL: ZOOM · DRAG: PAN · DOUBLE CLICK: RESET · KEY / : DIAGRAM · ESC: CLOSE · COLOURS 1995 EWD (THE LN106 MAY DIFFER) · B BLACK · R RED · G GREEN · L BLUE · W WHITE · Y YELLOW · O ORANGE · SECOND LETTER STRIPE'))}</text>`);
    root.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"><g class="vp">${out.join('')}</g></svg><div class="close">${esc(tx('KAPAT', 'CLOSE'))}</div><div class="zoom"></div>`;
    vp = root.querySelector('.vp');
    apply();
    root.querySelector('.close').addEventListener('click', () => onClose && onClose());
    for (const el of root.querySelectorAll('[data-d]')) dyn[Number(el.dataset.d)].el = el;
  };
  build();

  // ---- zoom and pan: the drawing is letterboxed with "meet", so a client point maps through the fitted scale
  const toSvg = (cx, cy) => {
    const r = root.getBoundingClientRect();
    const s = Math.min(r.width / W, r.height / H);
    return [(cx - r.left - (r.width - W * s) / 2) / s, (cy - r.top - (r.height - H * s) / 2) / s, s];
  };
  const clampZ = () => {
    Z.k = Math.min(6, Math.max(1, Z.k));
    Z.x = Math.min(0, Math.max(W * (1 - Z.k), Z.x));
    Z.y = Math.min(0, Math.max(H * (1 - Z.k), Z.y));
  };
  const zoomHint = () => {
    const el = root.querySelector('.zoom');
    if (el) el.textContent = Z.k > 1.01 ? `${Z.k.toFixed(1)}×` : '';
  };
  const zoomAt = (cx, cy, f) => {
    const [px, py] = toSvg(cx, cy);
    const k0 = Z.k;
    Z.k = Math.min(6, Math.max(1, Z.k * f));
    const g = Z.k / k0;
    Z.x = px - (px - Z.x) * g;
    Z.y = py - (py - Z.y) * g;
    clampZ();
    apply();
    zoomHint();
  };
  root.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0022));
    },
    {passive: false}
  );
  const P = new Map(); // pointerId → [x, y]
  let pinch = null; // {d, k} at the second finger's touch
  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.close')) return;
    e.stopPropagation();
    root.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    root.classList.add('drag');
    if (P.size === 2) {
      const [a, b] = [...P.values()];
      pinch = {d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: Z.k};
    }
  });
  root.addEventListener('pointermove', (e) => {
    const prev = P.get(e.pointerId);
    if (!prev) return;
    e.stopPropagation();
    const cur = [e.clientX, e.clientY];
    if (P.size === 2 && pinch) {
      const pts = [...P.values()];
      const pm = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
      P.set(e.pointerId, cur);
      const [a, b] = [...P.values()];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const s = toSvg(0, 0)[2];
      Z.x += (m[0] - pm[0]) / s;
      Z.y += (m[1] - pm[1]) / s;
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoomAt(m[0], m[1], ((pinch.k * d) / Math.max(1, pinch.d)) / Z.k);
      return;
    }
    const s = toSvg(0, 0)[2];
    Z.x += (cur[0] - prev[0]) / s;
    Z.y += (cur[1] - prev[1]) / s;
    P.set(e.pointerId, cur);
    clampZ();
    apply();
  });
  const up = (e) => {
    P.delete(e.pointerId);
    if (P.size < 2) pinch = null;
    if (!P.size) root.classList.remove('drag');
  };
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  root.addEventListener('dblclick', (e) => {
    if (e.target.closest('.close')) return;
    Z.k = 1;
    Z.x = 0;
    Z.y = 0;
    apply();
    zoomHint();
  });

  let shown = false;
  const frame = (on, s) => {
    if (!!on !== shown) {
      shown = !!on;
      root.classList.toggle('on', shown);
    }
    if (!shown || !s || !s.lt || !s.d) return;
    for (const d of dyn) if (d.el) d.el.classList.toggle('on', !!d.on(s));
  };
  return {
    frame,
    rebuild: build,
    setOnClose: (fn) => (onClose = fn),
    get shown() {
      return shown;
    },
  };
}
