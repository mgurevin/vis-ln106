// The LN106's electrical system as a line diagram: an SVG over the stage (the ŞEMA overlay) that draws every circuit
// the model carries — the power source (battery, fusible links, ignition switch), charging, starting, glow, meter and
// senders, wiper and washer, headlamps, tail lamps, turn and hazard, stop and back-up — as ladders from the B+ and IG1
// buses down to ground, with the fuse, relay, ground and bulb inventory beside them. frame(on, s) lights (yellow) the
// wires and parts carrying current from the live state: the driver (ign, engineOn, crank, glow), the lights (lights.js
// state), the wiper (wiper.js state), the gear, the parking brake and the pedal. Toyota switches the lamps on the
// ground side (the light switch grounds the relay coils, the dimmer grounds the filaments), and the ladders draw it
// that way. Fuse names, ratings and positions, relay places and wire colours are the 1993 Pickup FSM's (BE-6/7) and
// the 1995 N130 wiring diagram's (the same N100 cab); rows marked "?" were not confirmed for the LN106, see lights-info.js.
import {tx} from './i18n.js';
import {LIGHT_SPEC} from './lights.js';

export const SCHEM_CSS = `
.schem{position:absolute;inset:0;background:rgba(18,20,24,.975);display:none;pointer-events:auto;z-index:78;font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}
.schem.on{display:block}
.schem svg{position:absolute;inset:0;width:100%;height:100%}
.schem text{fill:#c9ccd0;font-size:10.5px;font-weight:500;letter-spacing:.3px}
.schem .ttl{fill:#fff;font-size:17px;font-weight:800;letter-spacing:-.3px}
.schem .sub{fill:#8b8f95;font-size:9.5px;font-weight:600;letter-spacing:1px}
.schem .hd{fill:#fff;font-size:10.5px;font-weight:700;letter-spacing:.8px}
.schem .wc{fill:#8b8f95;font-size:8px;font-weight:600;letter-spacing:.2px}
.schem .wc.on{fill:#ffd23f}
.schem .w{stroke:#555a62;stroke-width:1.4;fill:none}
.schem .w.on{stroke:#ffd23f;stroke-width:2.6}
.schem .bus{stroke:#6a6f78;stroke-width:2.2;fill:none}
.schem .bus.on{stroke:#ffd23f;stroke-width:3}
.schem .nd{fill:#1f2227;stroke:#8b8f95;stroke-width:1.2}
.schem .nd.on{fill:#3a3410;stroke:#ffd23f}
.schem .lamp{fill:#1f2227;stroke:#8b8f95;stroke-width:1.2}
.schem .lamp.on{fill:#ffd23f;stroke:#fff3b0}
.schem .lamp.on.red{fill:#ff3b3b;stroke:#ffb0b0}
.schem .lamp.on.amber{fill:#ffa21f;stroke:#ffd9a0}
.schem .lamp.on.blue{fill:#4f9cff;stroke:#bcd8ff}
.schem .gnd{stroke:#8b8f95;stroke-width:1.4;fill:none}
.schem .gnd.on{stroke:#ffd23f}
.schem .tbl text{font-size:9px}
.schem .tbl .on{fill:#ffd23f}
.schem .close{position:absolute;right:18px;top:14px;padding:6px 12px;border:1px solid #8b8f95;color:#fff;font-size:10px;font-weight:700;letter-spacing:1px;cursor:pointer;background:transparent}
.schem .close:hover{border-color:#fff}
`;

const live = (s) => s.d.ign !== 'LOCK';
const run = (s) => !!s.d.engineOn;
const cranking = (s) => s.d.ign === 'START' || !!s.d.crank;
const glowing = (s) => live(s) && (s.d.glow ?? 0) > 0.5;
const yes = () => true;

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
  ['RB', 'GLOW ?', '80 A', 'B+', ['kızdırma bujileri (eriyen)', 'glow plugs (fusible)']],
  ['RB', 'GEN · AM1 · AM2', '80 · 40 · 30', 'FL', ['H tipi eriyen bağlantılar', 'H-type fusible links']],
];
export const RELAY_TABLE = [
  [['Far kontrol rölesi 90987-02006', 'Headlight control relay 90987-02006'], ['R/B No.2 B, sağ ön', 'R/B No.2 B, right front']],
  [['Kuyruk lambası rölesi 90987-01003', 'Tail lamp relay 90987-01003'], ['J/B No.1 B, sol diz paneli', 'J/B No.1 B, left kick panel']],
  [['Korna rölesi 90987-01003', 'Horn relay 90987-01003'], ['J/B No.1 C', 'J/B No.1 C']],
  [['Marş rölesi 28300-54070', 'Starter relay 28300-54070'], ['R/B No.2 D', 'R/B No.2 D']],
  [['Kızdırma rölesi 28610-54280 / -54300', 'Glow relay 28610-54280 / -54300'], ['Sağ çamurluk, bloğun yanı', 'Right apron by the block']],
  [['Yakıt ısıtıcı rölesi 90987-02004', 'Fuel heater relay 90987-02004'], ['R/B No.2', 'R/B No.2']],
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
    {t: 'relay', l: ['Marş rölesi', 'Starter relay'], on: cranking},
    {t: 'sw', l: ['Mıknatıs şalteri 50 · C · 30', 'Magnet switch 50 · C · 30'], w: ['akü kablosu → 30', 'battery cable → 30'], on: cranking},
    {t: 'load', l: ['Marş motoru', 'Starter motor'], on: cranking},
  ]},
  {id: 'glow', src: 'IG1', span: 1, l: ['KIZDIRMA', 'GLOW'], items: [
    {t: 'sw', l: ['Kızdırma zamanlayıcısı', 'Glow timer'], on: live},
    {t: 'relay', l: ['Kızdırma rölesi\nGLOW 80 A → bara', 'Glow relay\nGLOW 80 A → bus bar'], on: glowing},
    {par: [
      [{t: 'load', l: ['Kızdırma bujileri ×4', 'Glow plugs ×4'], on: glowing}],
      [{t: 'lamp', l: ['Kızdırma lambası', 'Glow lamp'], cls: 'amber', on: glowing}],
    ]},
  ]},
  {id: 'meter', src: 'IG1', span: 2, l: ['GÖSTERGE · MÜŞİRLER', 'METER · SENDERS'], items: [
    {t: 'fuse', l: ['GAUGE 10 A', 'GAUGE 10 A'], on: live},
    {t: 'load', l: ['Gösterge grubu (soketler B · C · D)', 'Combination meter (connectors B · C · D)'], on: live},
    {par: [
      [{t: 'sw', l: ['Yakıt\nşamandırası', 'Fuel\nsender'], on: live}],
      [{t: 'sw', l: ['Hararet\nmüşiri', 'Temp\nsender'], on: live}],
      [{t: 'sw', l: ['Yağ basınç\nmüşiri', 'Oil pressure\nswitch'], on: (s) => live(s) && !run(s)}, {t: 'lamp', l: ['Yağ', 'Oil'], cls: 'red', on: (s) => live(s) && !run(s)}],
      [{t: 'sw', l: ['El freni ·\nvakum müşiri', 'Park · vacuum\nswitch'], on: (s) => live(s) && (s.park || !run(s))}, {t: 'lamp', l: ['Fren', 'Brake'], cls: 'red', on: (s) => live(s) && (s.park || !run(s))}],
      [{t: 'sw', l: ['4WD müşiri\n(transfer)', '4WD switch\n(transfer)'], on: (s) => live(s) && s.range !== '2H'}, {t: 'lamp', l: ['4WD', '4WD'], cls: 'amber', on: (s) => live(s) && s.range !== '2H'}],
      [{t: 'sw', l: ['Geri vites\nmüşiri G52', 'Back-up\nswitch G52'], w: ['B-O', 'B-O'], on: (s) => s.lt.backup}, {t: 'lamp', l: ['Geri ×2', 'Back-up ×2'], on: (s) => s.lt.backup}],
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
    {t: 'relay', l: ['Far rölesi 3→4\nbobin ← anahtar FAR · selektör', 'Headlight relay 3→4\ncoil ← switch HEAD · flash'], w: ['MAIN FL · R-L', 'MAIN FL · R-L'], on: (s) => s.lt.head !== 'OFF'},
    {par: [
      [{t: 'fuse', l: ['HEAD LH 10 A', 'HEAD LH 10 A'], w: ['R-G', 'R-G'], on: (s) => s.lt.head !== 'OFF'}, {t: 'lamp', l: ['Sol H4', 'Left H4'], w: ['R-W', 'R-W'], on: (s) => s.lt.head !== 'OFF'}],
      [{t: 'fuse', l: ['HEAD RH 10 A', 'HEAD RH 10 A'], w: ['R-G', 'R-G'], on: (s) => s.lt.head !== 'OFF'}, {t: 'lamp', l: ['Sağ H4', 'Right H4'], w: ['R-B', 'R-B'], on: (s) => s.lt.head !== 'OFF'}],
    ], join: true},
    {t: 'sw', l: ['Dimmer: B-6 kısa · B-5 uzun → B-13', 'Dimmer: B-6 low · B-5 high → B-13'], w: ['R-G kısa · R-Y uzun', 'R-G low · R-Y high'], on: (s) => s.lt.head !== 'OFF'},
    {t: 'lamp', l: ['Uzun far ikazı (kısa hat ↔ toprak)', 'High beam lamp (low line ↔ ground)'], cls: 'blue', on: (s) => s.lt.head === 'HI'},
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
    {t: 'fuse', l: ['TURN 10 A  ·  dörtlü: HAZ-HORN 15 A (B+)', 'TURN 10 A  ·  hazard: HAZ-HORN 15 A (B+)'], w: ['G-B · L-W', 'G-B · L-W'], on: (s) => live(s) || s.lt.hazard},
    {t: 'sw', l: ['Dörtlü şalteri 10→7 / 8→7', 'Hazard switch 10→7 / 8→7'], on: (s) => live(s) || s.lt.hazard},
    {t: 'relay', l: ['Flaşör B · L · E', 'Flasher B · L · E'], w: ['G → B', 'G → B'], on: (s) => s.lt.turn !== 'OFF' || s.lt.hazard},
    {t: 'sw', l: ['Sinyal şalteri B-3 → B-9 sol · B-8 sağ\n(dörtlüde 9 → 5 · 6)', 'Turn switch B-3 → B-9 left · B-8 right\n(hazard: 9 → 5 · 6)'], w: ['L-R', 'L-R'], on: (s) => s.lt.blink && (s.lt.turn !== 'OFF' || s.lt.hazard)},
    {par: [
      [{t: 'lamp', l: ['Sol: ön · yan ·\narka · gösterge', 'Left: front · side ·\nrear · meter'], w: ['G-B', 'G-B'], cls: 'amber', on: (s) => s.lt.indL}],
      [{t: 'lamp', l: ['Sağ: ön · yan ·\narka · gösterge', 'Right: front · side ·\nrear · meter'], w: ['G-Y', 'G-Y'], cls: 'amber', on: (s) => s.lt.indR}],
    ]},
  ]},
  {id: 'horn', src: 'B', span: 1, l: ['KORNA', 'HORN'], items: [
    {t: 'fuse', l: ['HAZ-HORN 15 A\n(R/B No.2 5→6, sürekli)', 'HAZ-HORN 15 A\n(R/B No.2 5→6, always hot)'], w: ['MAIN FL · L-W → EB1-6', 'MAIN FL · L-W → EB1-6'], on: yes},
    {t: 'relay', l: ['Korna rölesi H8 2→3 (J/B No.1 C)\nbobin 1 ← C16-5 korna şalteri ← ped', 'Horn relay H8 2→3 (J/B No.1 C)\ncoil 1 ← C16-5 horn sw ← pad'], w: ['G-R → bobin · O → kornalar', 'G-R → coil · O → horns'], on: (s) => !!s.lt.horn},
    {par: [
      [{t: 'load', l: ['Kalın korna H4\n86520 (IB3-11)', 'Low horn H4\n86520 (IB3-11)'], on: (s) => !!s.lt.horn}],
      [{t: 'load', l: ['İnce korna H5 ?\n(I19, ihracat?)', 'High horn H5 ?\n(I19, export?)'], on: (s) => !!s.lt.horn}],
    ]},
  ], gnd: 'EA'},
  {id: 'stop', src: 'B', span: 1, l: ['FREN LAMBASI', 'STOP LAMPS'], items: [
    {t: 'fuse', l: ['STOP 15 A (sürekli)', 'STOP 15 A (always hot)'], w: ['GEN FL', 'GEN FL'], on: yes},
    {t: 'sw', l: ['Fren lambası müşiri\n(pedal, 84340)', 'Stop lamp switch\n(pedal, 84340)'], w: ['G-R', 'G-R'], on: (s) => s.lt.stop},
    {t: 'lamp', l: ['Arka stop ×2 (soket 4)', 'Rear stop ×2 (pin 4)'], w: ['G-W', 'G-W'], cls: 'red', on: (s) => s.lt.stop},
  ]},
];

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** build the diagram over `app`; returns {frame(on, s), rebuild(), setOnClose(fn), shown} */
export function createSchematic(app) {
  const root = document.createElement('div');
  root.className = 'schem';
  app.appendChild(root);
  let onClose = null;
  let dyn = []; // [{el, on(s)}]
  const build = () => {
    dyn = [];
    const out = [];
    const o = (x) => out.push(x);
    const dynEl = (on) => `data-d="${dyn.push({on}) - 1}"`;
    const srcOn = (src) => (src === 'B' ? yes : src === 'IG1' ? live : cranking);
    const label = (x, y, txt, size, anchor = 'middle', cls = '') => {
      const lines = String(txt).split('\n');
      const y0 = y - ((lines.length - 1) * size * 1.15) / 2;
      return `<text class="${cls}" x="${x}" y="${y0}" text-anchor="${anchor}" font-size="${size}">${lines.map((ln, i) => `<tspan x="${x}" dy="${i ? size * 1.15 : 0}">${esc(ln)}</tspan>`).join('')}</text>`;
    };
    // the power source, top left: battery → fusible links → B+ bus; AM1 → ignition switch → IG1 and ST buses
    const BUS = {B: 150, IG1: 172, ST: 194};
    o(`<text class="ttl" x="40" y="40">${esc(tx('ELEKTRİK ŞEMASI', 'ELECTRICAL DIAGRAM'))}</text>`);
    o(`<text class="sub" x="40" y="58">${esc(tx('HILUX LN106 · 12 V · EKSİ ŞASİ · SARI: O AN AKIM TAŞIYAN HAT · LAMBALAR TOPRAK TARAFINDAN ANAHTARLANIR', 'HILUX LN106 · 12 V · NEGATIVE GROUND · YELLOW: THE LINE CARRYING CURRENT NOW · LAMPS ARE SWITCHED ON THE GROUND SIDE'))}</text>`);
    o(`<text class="sub" x="40" y="72">${esc(tx('KAYNAK: 1993 PICKUP FSM BE-6…23 · 1995 N130 EWD (RENKLER) · EPC LN10# · "?" LN106 İÇİN DOĞRULANMADI', 'SOURCE: 1993 PICKUP FSM BE-6…23 · 1995 N130 EWD (COLOURS) · EPC LN10# · "?" NOT CONFIRMED FOR THE LN106'))}</text>`);
    o(`<rect class="nd" ${dynEl(yes)} x="40" y="96" width="92" height="30" rx="2"/>${label(86, 115, tx('AKÜ 12 V', 'BATTERY 12 V'), 10.5)}`);
    o(`<rect class="nd" ${dynEl(yes)} x="150" y="96" width="120" height="30" rx="2"/>${label(210, 109, tx('ERİYEN BAĞLANTILAR', 'FUSIBLE LINKS'), 10)}${label(210, 121, 'MAIN · GEN 80 · AM1 40 · AM2 30', 7.5, 'middle', 'wc')}`);
    o(`<line class="w" ${dynEl(yes)} x1="132" y1="111" x2="150" y2="111"/>`);
    o(`<line class="w" ${dynEl(yes)} x1="270" y1="111" x2="290" y2="111"/><line class="w" ${dynEl(yes)} x1="290" y1="111" x2="290" y2="${BUS.B}"/>`);
    o(`<rect class="nd" ${dynEl(live)} x="320" y="96" width="150" height="30" rx="2"/>${label(395, 109, tx('KONTAK ŞALTERİ', 'IGNITION SWITCH'), 10.5)}${label(395, 121, 'AM1 (W-L) → ACC (L-R) · IG1 (B-Y) · ST', 7.5, 'middle', 'wc')}`);
    o(`<line class="w" ${dynEl(yes)} x1="290" y1="111" x2="320" y2="111"/>`);
    o(`<line class="w" ${dynEl(live)} x1="400" y1="126" x2="400" y2="${BUS.IG1}"/>`);
    o(`<line class="w" ${dynEl(cranking)} x1="440" y1="126" x2="440" y2="${BUS.ST}"/>`);
    for (const [k, y] of Object.entries(BUS)) {
      o(`<line class="bus" ${dynEl(srcOn(k))} x1="290" y1="${y}" x2="1210" y2="${y}"/><text class="hd" x="1218" y="${y + 4}">${k === 'B' ? 'B+' : k}</text>`);
    }
    // the circuits: five columns a row, a circuit may span two
    const X0 = 300;
    const CW = 152; // six columns a row
    const Y0 = [222, 548];
    const draw = (items, x, y, w, depth, ground = true) => {
      // draws a chain from (x, y) downward; returns the y it ends at
      let cy = y;
      for (const it of items) {
        if (it.par) {
          const n = it.par.length;
          const bw = w / n;
          const xs = it.par.map((_, i) => x - w / 2 + bw * (i + 0.5));
          const ends = it.par.map((br, i) => {
            o(`<line class="w" ${dynEl(br[0].on)} x1="${x}" y1="${cy}" x2="${xs[i]}" y2="${cy + 10}"/>`);
            return draw(br, xs[i], cy + 10, bw, depth + 1, !it.join);
          });
          if (!it.join) return Math.max(...ends);
          const jy = Math.max(...ends) + 8;
          it.par.forEach((br, i) => o(`<line class="w" ${dynEl(br[br.length - 1].on)} x1="${xs[i]}" y1="${ends[i]}" x2="${xs[i]}" y2="${jy}"/>`));
          o(`<line class="w" ${dynEl((s) => it.par.some((br) => br[br.length - 1].on(s)))} x1="${xs[0]}" y1="${jy}" x2="${xs[n - 1]}" y2="${jy}"/>`);
          cy = jy;
          continue;
        }
        const lbl = tx(...it.l);
        const lines = lbl.split('\n');
        const size = depth ? 8.5 : 9.6;
        o(`<line class="w" ${dynEl(it.on)} x1="${x}" y1="${cy}" x2="${x}" y2="${cy + 12}"/>`);
        if (it.w) o(`<text class="wc" ${dynEl(it.on)} x="${x + 4}" y="${cy + 9}">${esc(tx(...it.w))}</text>`);
        cy += 12;
        if (it.t === 'lamp') {
          const longest = Math.max(...lines.map((l) => l.length));
          const fs = Math.min(size, Math.max(6.5, (w - 4) / (longest * 0.56)));
          o(`<circle class="lamp ${it.cls || ''}" ${dynEl(it.on)} cx="${x}" cy="${cy + 9}" r="8"/>`);
          o(label(x, cy + 30, lbl, fs));
          cy += 30 + lines.length * fs * 1.15;
        } else {
          const longest = Math.max(...lines.map((l) => l.length));
          const h = 14 + lines.length * size * 1.15;
          let fs = size;
          let bw = longest * fs * 0.56 + 14;
          if (bw > w - 6) {
            fs = Math.max(6.5, ((w - 6 - 14) / longest) * (1 / 0.56));
            bw = w - 6;
          }
          bw = Math.max(bw, 54);
          const rx = it.t === 'relay' ? 8 : 2;
          o(`<rect class="nd" ${dynEl(it.on)} x="${x - bw / 2}" y="${cy}" width="${bw}" height="${h}" rx="${rx}"/>`);
          o(label(x, cy + h / 2 + fs * 0.36, lbl, fs));
          if (it.t === 'fuse') o(`<line class="w" x1="${x - bw / 2 + 4}" y1="${cy + 3}" x2="${x - bw / 2 + 10}" y2="${cy + 3}" opacity=".6"/><line class="w" x1="${x + bw / 2 - 10}" y1="${cy + 3}" x2="${x + bw / 2 - 4}" y2="${cy + 3}" opacity=".6"/>`);
          cy += h;
        }
      }
      if (!ground) return cy;
      const last = items[items.length - 1].on;
      o(`<line class="w" ${dynEl(last)} x1="${x}" y1="${cy}" x2="${x}" y2="${cy + 10}"/>`);
      o(`<path class="gnd" ${dynEl(last)} d="M${x - 9} ${cy + 10} h18 M${x - 6} ${cy + 14} h12 M${x - 3} ${cy + 18} h6"/>`);
      return cy + 20;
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
      o(`<text class="wc" x="${x}" y="${y + 12}" text-anchor="middle">${c.src === 'B' ? 'B+' : c.src}${c.gnd ? ` → ${c.gnd}` : ''}</text>`);
      if (row === 0) o(`<line class="w" ${dynEl(srcOn(c.src))} x1="${x}" y1="${BUS[c.src]}" x2="${x}" y2="${y - 12}"/>`);
      else o(`<circle class="nd" ${dynEl(srcOn(c.src))} cx="${x}" cy="${y - 20}" r="3"/><line class="w" ${dynEl(srcOn(c.src))} x1="${x}" y1="${y - 17}" x2="${x}" y2="${y - 12}"/>`);
      draw(c.items, x, y + 16, w - 14, 0);
      col += c.span;
    }
    // the inventory: fuses by block, relays, grounds, bulbs
    const TX = 1262;
    let ty = 100;
    o(`<g class="tbl">`);
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('SİGORTALAR · J/B No.1 (SOL DİZ PANELİ)', 'FUSES · J/B No.1 (LEFT KICK PANEL)'))}</text>`);
    let block = 'JB';
    for (const [blk, n, a, src, feeds] of FUSE_TABLE) {
      if (blk !== block) {
        block = blk;
        ty += 20;
        o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('R/B No.2 (MOTOR BÖLMESİ SAĞ ÖN)', 'R/B No.2 (ENGINE ROOM RIGHT FRONT)'))}</text>`);
      }
      ty += 13;
      const on = src === 'B+' || src === 'FL' ? yes : src === 'RÖLE' ? (n.startsWith('HEAD') ? (s) => s.lt.head !== 'OFF' : (s) => s.lt.tail) : src === 'ACC' ? (s) => live(s) && s.d.ign !== 'LOCK' : live;
      o(`<text ${dynEl(on)} x="${TX}" y="${ty}" font-weight="700">${esc(n)}</text><text x="${TX + 92}" y="${ty}">${esc(a)}</text><text class="wc" x="${TX + 150}" y="${ty}">${esc(src === 'RÖLE' ? tx('röle', 'relay') : src)}</text><text class="wc" x="${TX + 182}" y="${ty}">${esc(tx(...feeds))}</text>`);
    }
    ty += 24;
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('RÖLELER', 'RELAYS'))}</text>`);
    for (const [n, where] of RELAY_TABLE) {
      ty += 13;
      o(`<text x="${TX}" y="${ty}" font-weight="700">${esc(tx(...n))}</text><text class="wc" x="${TX + 196}" y="${ty}">${esc(tx(...where))}</text>`);
    }
    ty += 24;
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('TOPRAKLAR', 'GROUNDS'))}</text>`);
    for (const [n, what] of GROUND_TABLE) {
      ty += 13;
      o(`<text x="${TX}" y="${ty}" font-weight="700">${esc(n)}</text><text class="wc" x="${TX + 62}" y="${ty}">${esc(tx(...what))}</text>`);
    }
    ty += 24;
    o(`<text class="hd" x="${TX}" y="${ty}">${esc(tx('AMPULLER', 'BULBS'))}</text>`);
    const BULB_TXT = {head: ['far', 'headlamp'], clearance: ['ön park', 'clearance'], frontTurn: ['ön sinyal', 'front turn'], side: ['yan tekrarlayıcı', 'side repeater'], tail: ['stop/kuyruk', 'stop/tail'], rearTurn: ['arka sinyal', 'rear turn'], backup: ['geri vites', 'back-up'], licence: ['plaka', 'licence']};
    for (const [k, val] of Object.entries(LIGHT_SPEC.bulbs)) {
      ty += 12;
      o(`<text class="wc" x="${TX}" y="${ty}">${esc(tx(...(BULB_TXT[k] || [k, k])))} · ${esc(val)}</text>`);
    }
    o(`</g>`);
    o(`<text class="sub" x="40" y="884">${esc(tx('TUŞ / : ŞEMA · ESC: KAPAT · KATMANLAR › ŞEMA · RENKLER 1995 EWD (LN106 FARKLI OLABİLİR) · B SİYAH · R KIRMIZI · G YEŞİL · L MAVİ · W BEYAZ · Y SARI · O TURUNCU · İKİNCİ HARF ŞERİT', 'KEY / : DIAGRAM · ESC: CLOSE · OVERLAYS › DIAGRAM · COLOURS 1995 EWD (THE LN106 MAY DIFFER) · B BLACK · R RED · G GREEN · L BLUE · W WHITE · Y YELLOW · O ORANGE · SECOND LETTER STRIPE'))}</text>`);
    root.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">${out.join('')}</svg><div class="close">${esc(tx('KAPAT', 'CLOSE'))}</div>`;
    root.querySelector('.close').addEventListener('click', () => onClose && onClose());
    for (const el of root.querySelectorAll('[data-d]')) dyn[Number(el.dataset.d)].el = el;
  };
  build();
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
