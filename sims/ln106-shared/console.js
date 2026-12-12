// The LN106 drivetrain console, laid out at 1600 x 900, in the page's language with the other language small after
// it: the title and the speed / rpm readout top left, the G52 ratio table and the power-flow chain below it, the
// transport bottom left; the driver panel (gear, range, hubs, clutch), the 3L torque curve and the road-speed chart
// on the right (a wheel view swaps them for the picked wheel end's parts list) with the camera / wheel / cutaway /
// overlay toggles under them; the drive-cycle timeline bottom centre; the selection strip and the part card above
// it; callouts with thin leaders into the machine; the language switch top right. update(s) redraws every live part
// from the frame's state. Build it again after a language change.
import {I18N, ps, tx} from './i18n.js';
import {GEARS, gearRatio, kmhPer1000, powerAt, RANGES, RPM_MAX, SPEC, speedOf, torqueAt} from './kin.js';
import {WHEEL_PARTS} from './wheelend.js';
import {GEARBOX_PARTS} from './gearbox.js';
import {TRANSFER_PARTS} from './transfer.js';
import {CLUTCH_PARTS} from './clutch.js';
import {PROP_PARTS} from './propshaft.js';
import {AXLE_PARTS, CARRIER_PARTS, SIDE_TEETH, SPIDER_TEETH} from './axle.js';
import {PEDAL_PARTS} from './pedals.js';
import {STEERING_PARTS} from './steering.js';
import {HANDBRAKE_PARTS} from './handbrake.js';
import {FLUID_PARTS} from './fluids.js';
import {ALT_PARTS, ENGINE_PARTS, STARTER_PARTS} from './engine.js';
import {EXHAUST_PARTS} from './exhaust.js';
import {DASH_PARTS} from './dash.js';
import {WIPER_PARTS, WIPER_MODES, WIPER_TXT} from './wiper.js';
import {HEATER_PARTS, FAN_MODES, FAN_TXT, TEMP_TXT, HMODE_TXT, INLET_TXT} from './heater.js';
import {SUSP_PARTS, SUSP_SPEC} from './suspension.js';
import {BRAKE_PARTS, BRAKE_SPEC} from './brakes.js';
import {MAINT_PARTS, MAINT_SUB} from './maintenance.js';
import {LIGHT_PARTS, LIGHT_TXT, TURN_TXT, BEAM_TXT} from './lights.js';
import {FUSE_PARTS, WIRING_PARTS} from './electrical.js';

export const C = {ink: '#16181b', mute: '#8b8f95', faint: '#c9ccd0', line: '#e1e3e6', panel: 'rgba(248,248,249,.94)', red: '#d6182b', blue: '#3d8fe0', grey: '#9ba0a6', green: '#2fa36b'};
export const CAMS = ['hero', 'side', 'under', 'panels', 'engine', 'clutch', 'gearbox', 'transfer', 'props', 'rearAxle', 'rearDiff', 'frontAxle', 'frontDiff', 'suspension', 'pedals', 'steering', 'handbrake', 'brakes', 'maintenance', 'fluids', 'exhaust', 'dash', 'alternator', 'starter', 'injpump', 'wiper', 'lights', 'heater', 'wiring', 'fuses', 'junction'];
export const CAM_TXT = {
  hero: ['GENEL', 'HERO'],
  side: ['YAN', 'SIDE'],
  under: ['ALT', 'UNDER'],
  engine: ['MOTOR', 'ENGINE'],
  clutch: ['DEBRİYAJ', 'CLUTCH'],
  gearbox: ['ŞANZIMAN', 'GEARBOX'],
  transfer: ['TRANSFER', 'TRANSFER'],
  props: ['ŞAFTLAR', 'PROPS'],
  rearAxle: ['ARKA AKS', 'REAR AXLE'],
  rearDiff: ['ARKA DİF', 'REAR DIFF'],
  frontAxle: ['ÖN AKS', 'FRONT AXLE'],
  frontDiff: ['ÖN DİF', 'FRONT DIFF'],
  pedals: ['PEDAL', 'PEDALS'],
  steering: ['DİREKSİYON', 'STEERING'],
  handbrake: ['EL FRENİ', 'HANDBRAKE'],
  fluids: ['SIVILAR', 'FLUIDS'],
  exhaust: ['EGZOZ', 'EXHAUST'],
  dash: ['GÖSTERGE', 'DASH'],
  lights: ['IŞIK', 'LIGHTS'],
  wiring: ['TESİSAT', 'WIRING'],
  fuses: ['SİGORTA', 'FUSES'],
  junction: ['BLOK', 'J/BLOCK'],
  alternator: ['ALTERNATÖR', 'ALTERNATOR'],
  starter: ['MARŞ', 'STARTER'],
  injpump: ['POMPA', 'INJ PUMP'],
  wiper: ['SİLECEK', 'WIPER'],
  heater: ['KALORİFER', 'HEATER'],
  panels: ['KAPORTA', 'BODY'],
  suspension: ['SÜSPANSİYON', 'SUSPENSION'],
  brakes: ['FRENLER', 'BRAKES'],
  maintenance: ['BAKIM', 'SERVICE'],
};
// the views whose parts list replaces the charts: the module's rows, the order hint and the sub-title
export const LISTS = {lights: LIGHT_PARTS, wiring: WIRING_PARTS, fuses: FUSE_PARTS, junction: FUSE_PARTS, wiper: WIPER_PARTS, heater: HEATER_PARTS, suspension: SUSP_PARTS, brakes: BRAKE_PARTS, maintenance: MAINT_PARTS, engine: ENGINE_PARTS, alternator: ALT_PARTS, starter: STARTER_PARTS, clutch: CLUTCH_PARTS, gearbox: GEARBOX_PARTS, transfer: TRANSFER_PARTS, props: PROP_PARTS, rearAxle: AXLE_PARTS.rear, frontAxle: AXLE_PARTS.front, rearDiff: CARRIER_PARTS, frontDiff: CARRIER_PARTS, pedals: PEDAL_PARTS, steering: STEERING_PARTS, handbrake: HANDBRAKE_PARTS, fluids: FLUID_PARTS, exhaust: EXHAUST_PARTS, dash: DASH_PARTS};
const LIST_HINT = {lights: ['KOLDAN LAMBAYA', 'STALK TO LAMPS'], wiring: ['AKÜDEN TOPRAĞA', 'BATTERY TO GROUND'], fuses: ['AKÜDEN SİGORTAYA', 'BATTERY TO FUSES'], junction: ['AKÜDEN SİGORTAYA', 'BATTERY TO FUSES'], wiper: ['KOLDAN SÜPÜRGEYE', 'LEVER TO BLADES'], heater: ['KUMANDADAN ÇIKIŞA', 'CONTROL TO OUTLETS'], suspension: ['ŞASİDEN AKSA', 'FRAME TO AXLE'], brakes: ['PEDALDAN KAMPANAYA', 'PEDAL TO DRUMS'], engine: ['KARTERDEN FANA', 'PAN TO FAN'], alternator: ['KASNAKTAN FIRÇAYA', 'PULLEY TO BRUSHES'], starter: ['PİNYONDAN KAPAĞA', 'PINION TO END COVER'], clutch: ['VOLANDAN PEDALA', 'FLYWHEEL TO PEDAL'], gearbox: ['ÖNDEN ARKAYA', 'FRONT TO BACK'], transfer: ['ÖNDEN ARKAYA', 'FRONT TO BACK'], props: ['TRANSFERDEN AKSA', 'TRANSFER TO AXLE'], rearAxle: ['FLANŞTAN KOVANA', 'FLANGE TO HOUSING'], frontAxle: ['FLANŞTAN KOVANA', 'FLANGE TO HOUSING'], pedals: ['DUVARDAN AKSA', 'FIREWALL TO AXLE'], steering: ['SİMİTTEN ROTA', 'WHEEL TO TIE ROD'], handbrake: ['KOLDAN KAMPANAYA', 'LEVER TO DRUMS'], fluids: ['DEPODAN MOTORA', 'TANK TO ENGINE'], exhaust: ['HAVADAN KUYRUĞA', 'INLET TO TAIL PIPE'], dash: ['KONTAKTAN GÖSTERGEYE', 'KEY TO GAUGES'], rearDiff: ['FLANŞTAN SOMUNLARA', 'FLANGE TO NUTS'], frontDiff: ['FLANŞTAN SOMUNLARA', 'FLANGE TO NUTS'], maintenance: ['ARALIĞA GÖRE', 'BY INTERVAL']};
const LIST_SUB = {lights: ['H4 · FLAŞÖR 85/DK · STOP · KORNA', 'H4 · FLASHER 85/MIN · STOP · HORN'], wiring: ['12 V · EKSİ ŞASİ · ERİYEN BAĞLANTI', '12 V · NEGATIVE GROUND · FUSIBLE LINK'], fuses: ['R/B No.2 · SAĞ ÇAMURLUK', 'R/B No.2 · RIGHT APRON'], junction: ['J/B No.1 · SOL DİZ PANELİ', 'J/B No.1 · LEFT KICK PANEL'], wiper: ['2 HIZ · ARALIKLI · 20 A', '2-SPEED · INT · 20 A'], heater: ['4 KADEME · TELLİ KUMANDA · 30 A', '4-SPEED · CABLE CONTROL · 30 A'], suspension: ['ÖN 5 · ARKA 7 YAPRAK · YAY AKSIN ÜSTÜNDE · TORK ÇUBUĞU', 'FRONT 5 · REAR 7 LEAVES · SPRING OVER AXLE · TORQUE ROD'], brakes: ['Ø302 DİSK · Ø295 KAMPANA · 9" TAKVİYE · LSPV', 'Ø302 DISC · Ø295 DRUM · 9" BOOSTER · LSPV'], engine: ['3L · 2779 cc · 96×96', '3L · 2779 cc · 96×96'], alternator: ['40 / 55 A · HARİCİ REGÜLATÖR', '40 / 55 A · EXTERNAL REGULATOR'], starter: ['2.0 kW · REDÜKSİYONLU', '2.0 kW · GEAR REDUCTION'], clutch: ['Ø236 DİYAFRAM', 'Ø236 DIAPHRAGM'], gearbox: ['G52', 'G52'], transfer: ['RF1A', 'RF1A'], props: ['ARKA 2 PARÇA · ÖN', 'REAR 2-PIECE · FRONT'], rearAxle: ['8" · 41:9', '8" · 41:9'], frontAxle: ['8" · 41:9', '8" · 41:9'], pedals: ['FREN · GAZ · DEBRİYAJ', 'BRAKE · THROTTLE · CLUTCH'], steering: ['HİDROLİK · DOLAŞAN BİLYE', 'POWER · RECIRCULATING BALL'], handbrake: ['TEL · EŞİTLEYİCİ', 'CABLE · EQUALIZER'], fluids: ['YAKIT · SOĞUTMA', 'FUEL · COOLANT'], exhaust: ['HAVA · EGZOZ', 'AIR · EXHAUST'], dash: ['KONTAK · MARŞ · MÜŞİRLER', 'IGNITION · STARTER · SENDERS'], rearDiff: ['8 İNÇ · 41:9 · 2 İSTAVROZ', '8-INCH · 41:9 · 2-PINION'], frontDiff: ['8 İNÇ · 41:9 · 2 İSTAVROZ', '8-INCH · 41:9 · 2-PINION'], maintenance: MAINT_SUB};
export const CUTS = ['solid', 'glass', 'explode'];
export const CUT_TXT = {solid: ['KATI', 'SOLID'], glass: ['CAM', 'GLASS'], explode: ['PATLATILMIŞ', 'EXPLODED']};
export const OVERLAYS = ['labels', 'body', 'isolate', 'charts', 'brake', 'park', 'flow', 'schematic'];
export const OV_TXT = {labels: ['ETİKET', 'LABELS'], body: ['GÖVDE', 'BODY'], isolate: ['İZOLE', 'ISOLATE'], charts: ['GRAFİK', 'CHARTS'], brake: ['FREN', 'BRAKE'], park: ['PARK', 'PARK'], flow: ['AKIŞ', 'FLOW'], schematic: ['ŞEMA', 'DIAGRAM']};
export const WHEELS = ['FL', 'FR', 'RL', 'RR'];
export const WHEEL_TXT = {FL: ['ÖN SOL', 'FRONT L'], FR: ['ÖN SAĞ', 'FRONT R'], RL: ['ARKA SOL', 'REAR L'], RR: ['ARKA SAĞ', 'REAR R']};
const WHEEL_NAME = {FL: ['ÖN SOL', 'FRONT LEFT'], FR: ['ÖN SAĞ', 'FRONT RIGHT'], RL: ['ARKA SOL', 'REAR LEFT'], RR: ['ARKA SAĞ', 'REAR RIGHT']};
export const HUB_TXT = {FREE: ['SERBEST', 'FREE'], LOCK: ['KİLİTLİ', 'LOCK']};
export const IGN_TXT = {LOCK: ['KAPALI', 'OFF'], ON: ['AÇIK', 'ON'], START: ['MARŞ', 'START']};
// a pair in the page's order
const CSS = `
#app{font-family:Inter,system-ui,sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.ui{position:absolute;inset:0;pointer-events:none}
.pn{position:absolute;background:${C.panel};border:1px solid ${C.line};box-shadow:0 1px 2px rgba(20,22,26,.04)}
.rcol{position:absolute;left:1296px;top:602px;width:268px;box-sizing:border-box;padding:6px 9px 7px;background:${C.panel};border:1px solid ${C.line};box-shadow:0 1px 2px rgba(20,22,26,.04)}
.rcol .grp+.grp{margin-top:2px}
.rcol .gb{display:flex;flex-wrap:wrap;gap:2px 4px;margin-top:3px}
.rcol .tb{position:static;height:18px;padding:0 4px;font-size:8.3px;letter-spacing:.6px}
.cp{font-size:9.6px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;white-space:nowrap}
.mu{color:${C.mute}}
.cp.sub{max-width:152px;overflow:hidden;text-overflow:ellipsis}
.cp.sub.sm{font-size:7.8px;letter-spacing:.9px;padding-top:1px}
.tb{position:absolute;height:19px;padding:0 7px;display:flex;align-items:center;justify-content:center;font-size:8.8px;font-weight:600;letter-spacing:.9px;text-transform:uppercase;border:1px solid ${C.line};background:#fff;color:${C.ink};white-space:nowrap}
.tb2{position:absolute;height:27px;padding:0 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid ${C.line};background:#fff;color:${C.ink};white-space:nowrap;line-height:1.15}
.tb2 b{font-size:8.4px;font-weight:700;letter-spacing:.8px;text-transform:uppercase}
.tb2 i{font-style:normal;font-size:6.8px;font-weight:500;letter-spacing:.9px;text-transform:uppercase;color:${C.mute}}
.tb2.on i{color:rgba(255,255,255,.72)}
.call{position:absolute;white-space:nowrap;text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 4px #fff,0 0 6px rgba(255,255,255,.9)}
.call b{display:block;font-size:11.5px;font-weight:600;letter-spacing:.1px}
.call span{display:block;font-size:8.6px;font-weight:500;letter-spacing:1.4px;color:${C.mute};text-transform:uppercase;margin-top:2px}
.cur{position:absolute;left:0;top:0;z-index:50;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}
.ring{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:1.5px solid ${C.red};opacity:0;z-index:49}
.flow{position:absolute;left:46px;width:226px;display:flex;align-items:center;height:14px;font-size:8.2px;letter-spacing:.9px;text-transform:uppercase;font-weight:600}
.flow i{display:block;width:7px;height:7px;border-radius:50%;margin-right:7px;flex:none}
.flow em{font-style:normal;color:${C.mute};font-weight:500;margin-left:5px;font-size:7.6px}
.flow b{margin-left:auto;font-weight:700;font-size:9px;font-variant-numeric:tabular-nums}
.plist{position:absolute;left:1322px;top:330px;width:238px;height:265px;overflow-y:auto;overflow-x:hidden;pointer-events:auto;scrollbar-width:thin}
.prow{position:relative;height:13px;display:flex;align-items:center;font-size:8.2px;font-weight:600;letter-spacing:.2px;white-space:nowrap;overflow:hidden;padding-left:7px}
.prow i{display:block;width:14px;flex:none;font-style:normal;font-family:'JetBrains Mono',monospace;font-size:7px;color:${C.mute}}
.prow em{font-style:normal;font-weight:500;color:${C.mute};font-size:6.8px;letter-spacing:.6px;text-transform:uppercase;margin-left:5px;overflow:hidden;text-overflow:ellipsis}
.prow.on{color:${C.red}}
.prow.on i{color:${C.red}}
.prow.sel{background:rgba(214,24,43,.07)}
.selwrap{position:absolute;left:430px;bottom:${900 - 746}px;width:740px;display:flex;flex-direction:column;align-items:stretch;gap:6px;pointer-events:none}
.selbar{display:none;flex-wrap:wrap;align-items:center;gap:5px;pointer-events:none}
.selbar.on{display:flex}
.chip{display:flex;align-items:center;gap:6px;height:20px;padding:0 8px;background:#fff;border:1px solid ${C.red};color:${C.ink};font-size:8.6px;font-weight:600;letter-spacing:.3px;white-space:nowrap}
.chip u{text-decoration:none;color:${C.red};font-weight:700;cursor:pointer;pointer-events:auto}
.chip em{font-style:normal;color:${C.mute};font-size:7px;letter-spacing:.8px;text-transform:uppercase}
.selbar .tb{position:static;height:22px;pointer-events:auto;cursor:pointer}
.card{position:relative;width:740px;min-height:96px;padding:12px 16px 12px 16px;background:${C.panel};border:1px solid ${C.line};border-left:3px solid ${C.red};box-shadow:0 2px 8px rgba(20,22,26,.08);display:none}
.card.on{display:block}
.card .nm{font-size:15px;font-weight:700;letter-spacing:-.1px;line-height:1.2}
.card .nm em{font-style:normal;font-size:9px;font-weight:600;letter-spacing:1.4px;color:${C.mute};text-transform:uppercase;margin-left:10px}
.card .pno{margin-top:5px;font-size:8.6px;font-weight:600;letter-spacing:.8px;color:${C.red};text-transform:uppercase}
.card .pno b{color:${C.ink};font-family:'JetBrains Mono',monospace;font-weight:600;letter-spacing:.2px;text-transform:none}
.card .tr{margin-top:6px;font-size:10.4px;line-height:1.5;color:${C.ink};max-width:700px}
.card .en{margin-top:4px;font-size:9.2px;line-height:1.5;color:${C.mute};max-width:700px}
.card .cl{position:absolute;right:12px;top:10px;font-size:7.6px;font-weight:600;letter-spacing:1.2px;color:${C.mute};text-transform:uppercase}
.proc{display:none;position:relative;width:740px;box-sizing:border-box;padding:9px 14px 9px 14px;background:${C.panel};border:1px solid ${C.line};border-left:3px solid ${C.ink};box-shadow:0 2px 8px rgba(20,22,26,.08);pointer-events:auto}
.proc.on{display:block}
.selwrap.job .card{display:none}
.proc .ph{display:flex;align-items:center;gap:8px}
.proc .pw{font-size:7.6px;font-weight:600;letter-spacing:1.2px;color:${C.red};text-transform:uppercase;white-space:nowrap}
.proc .pt{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
.proc .pn{font-family:'JetBrains Mono',monospace;font-size:8.6px;color:${C.mute};white-space:nowrap}
.proc .pb{display:flex;gap:4px}
.proc .pb .tb{position:static;height:20px;cursor:pointer;pointer-events:auto}
.proc .ps{margin-top:6px;font-size:11.5px;line-height:1.45;font-weight:600}
.proc .po{margin-top:2px;font-size:9px;line-height:1.45;color:${C.mute}}
.proc .pbar{margin-top:7px;height:5px;background:#e6e7e9;cursor:pointer;pointer-events:auto}
.proc .pbar i{display:block;height:5px;background:${C.red};width:0;pointer-events:none}
.proc .pst{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}
.proc .pst i{font-style:normal;font-family:'JetBrains Mono',monospace;font-size:8px;min-width:17px;height:15px;padding:0 3px;display:flex;align-items:center;justify-content:center;border:1px solid ${C.line};background:#fff;color:${C.mute};cursor:pointer;pointer-events:auto;box-sizing:border-box}
.proc .pst i.done{border-color:${C.ink};color:${C.ink}}
.proc .pst i.on{background:${C.red};border-color:${C.red};color:#fff}
.proc .pst i:hover{border-color:${C.red}}
.hov{position:absolute;padding:3px 7px;background:${C.ink};color:#fff;font-size:9px;font-weight:600;letter-spacing:.4px;white-space:nowrap;transform:translate(14px,-26px);display:none;z-index:60}
.hov em{font-style:normal;color:rgba(255,255,255,.7);font-size:7.6px;letter-spacing:1px;text-transform:uppercase;margin-left:6px}
.lang{position:absolute;right:35px;top:33px;display:flex;border:1px solid ${C.line};background:#fff;pointer-events:auto;cursor:pointer}
.lang span{padding:3px 8px;font-size:9px;font-weight:700;letter-spacing:1.2px}
.lang span.on{background:${C.ink};color:#fff}
`;
const el = (h) => {
  const d = document.createElement('div');
  d.innerHTML = h.trim();
  return d.firstElementChild;
};
const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
export const KMH_MAX = 160;

export function createConsole(app) {
  const lang = I18N.lang;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const ui = el(`<div class="ui"></div>`);
  app.appendChild(ui);
  const add = (h) => {
    const n = el(h);
    ui.appendChild(n);
    return n;
  };
  const btn = {};
  const tr = lang === 'tr';

  // ------------------------------------------------------------ title, speed and rpm
  add(`<div style="position:absolute;left:35px;top:33px;width:43px;height:3px;background:${C.red}"></div>`);
  add(`<div style="position:absolute;left:35px;top:45px;font-size:22px;font-weight:700;letter-spacing:-.2px;line-height:1.1">Hilux LN106 <span style="color:${C.red}">·</span> ${tx('Aktarma Organları', 'Drivetrain')}</div>`);
  add(`<div class="cp" style="position:absolute;left:35px;top:73px;font-weight:500;letter-spacing:1.6px;font-size:9px">${tx('TOYOTA 3L 2.8 DİZEL &nbsp;•&nbsp; ÇİFT KABİN 4×4 &nbsp;•&nbsp; G52 + 2 KADEMELİ TRANSFER', 'TOYOTA 3L 2.8 DIESEL &nbsp;•&nbsp; DOUBLE CAB 4×4 &nbsp;•&nbsp; G52 + 2-SPEED TRANSFER')}</div>`);
  add(`<div class="cp mu" style="position:absolute;left:35px;top:86px;font-weight:500;letter-spacing:1.6px;font-size:8.4px">${tx('1988-97 · DİNGİL MESAFESİ 2840 MM · YAPRAK YAYLI RİJİT AKSLAR · MANUEL KİLİTLİ POYRA', '1988-97 · WHEELBASE 2,840 MM · LEAF-SPRUNG LIVE AXLES · MANUAL LOCKING HUBS')}</div>`);
  const kmhBig = add(`<div style="position:absolute;left:33px;top:103px;font-size:56px;font-weight:800;letter-spacing:-3.2px;color:${C.red};line-height:1"></div>`);
  const kmhUnit = add(`<div style="position:absolute;top:120px;font-size:11px;font-weight:600;letter-spacing:1.2px;line-height:1.3">${tx('KM/SA', 'KM/H')}<br><span style="color:${C.mute};font-size:8.6px">${tx('YOL HIZI', 'ROAD SPEED')}</span></div>`);
  add(`<div style="position:absolute;left:35px;top:166px;width:247px;height:9px;background:#e6e7e9"></div>`);
  const kmhFill = add(`<div style="position:absolute;left:35px;top:166px;height:9px;background:${C.red}"></div>`);
  add(`<div class="cp mu" style="position:absolute;left:35px;top:178px;font-size:8.6px;font-weight:500">0</div>`);
  add(`<div class="cp mu" style="position:absolute;left:255px;top:178px;font-size:8.6px;font-weight:500">${KMH_MAX}</div>`);
  const rpmBig = add(`<div style="position:absolute;left:34px;top:194px;font-size:24px;font-weight:700;letter-spacing:-1px;line-height:1"></div>`);
  const rpmUnit = add(`<div style="position:absolute;top:197px;font-size:9.6px;font-weight:600;letter-spacing:1.2px;line-height:1.3">${tx('D/DK', 'RPM')}<br><span style="color:${C.mute};font-size:7.8px">${tx('MOTOR', 'ENGINE')}</span></div>`);
  add(`<div style="position:absolute;left:35px;top:224px;width:247px;height:5px;background:#e6e7e9"></div>`);
  const rpmFill = add(`<div style="position:absolute;left:35px;top:224px;height:5px;background:${C.ink}"></div>`);
  add(`<div style="position:absolute;left:${35 + (3800 / RPM_MAX) * 247}px;top:222px;width:1.5px;height:9px;background:${C.red}"></div>`);
  add(`<div class="cp mu" style="position:absolute;left:35px;top:232px;font-size:8.2px;font-weight:500">0</div>`);
  add(`<div class="cp mu" style="position:absolute;left:224px;top:232px;font-size:8.2px;font-weight:500">${RPM_MAX}</div>`);

  // ------------------------------------------------------------ gearbox ratios
  add(`<div class="pn" style="left:35px;top:252px;width:247px;height:230px"></div>`);
  add(`<div class="cp" style="position:absolute;left:46px;top:263px;font-weight:700">${tx('VİTES KUTUSU · G52', 'GEARBOX · G52')}</div>`);
  add(`<div class="cp mu" style="position:absolute;right:${1600 - 271}px;top:263px;font-weight:500">${tx('5 İLERİ', '5-SPEED')}</div>`);
  add(`<div class="cp mu" style="position:absolute;left:46px;top:281px;font-size:7.6px;font-weight:500;letter-spacing:1.2px">${tx('VİTES', 'GEAR')} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ${tx('ORAN', 'RATIO')} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ${tx('KM/SA @1000 D/DK', 'KM/H @1000 RPM')}</div>`);
  const ratioRows = {};
  [1, 2, 3, 4, 5, 'R'].forEach((g, i) => {
    const y = 296 + i * 19;
    ratioRows[g] = add(`<div style="position:absolute;left:46px;top:${y}px;width:226px;height:18px;display:flex;align-items:center;font-size:10px;font-weight:600;border-bottom:1px solid ${C.line}"><span style="width:52px;display:flex;align-items:center;gap:7px"><i style="display:block;width:16px;height:2px;background:${C.line}"></i>${g}</span><span style="width:70px;font-family:'JetBrains Mono',monospace;font-weight:500;color:${C.ink}">${gearRatio(g).toFixed(3)}</span><span style="margin-left:auto;font-family:'JetBrains Mono',monospace;font-weight:500" data-k></span></div>`);
  });
  add(`<div class="cp mu" style="position:absolute;left:46px;top:414px;font-size:7.8px;font-weight:500;letter-spacing:1.2px">TRANSFER <b style="color:${C.ink}" data-tc></b> &nbsp;·&nbsp; ${tx('DİFERANSİYEL', 'FINAL DRIVE')} <b style="color:${C.ink}">${SPEC.final.ratio.toFixed(3)}</b> (${SPEC.final.ring}:${SPEC.final.pinion})</div>`);
  const tcRatio = ui.querySelector('[data-tc]');
  const totalBig = add(`<div style="position:absolute;left:45px;top:430px;font-size:30px;font-weight:800;letter-spacing:-1.4px;color:${C.red};line-height:1"></div>`);
  const totalUnit = add(`<div style="position:absolute;top:433px;font-size:9.4px;font-weight:600;letter-spacing:1.2px;line-height:1.35">${tx('TOPLAM ORAN', 'OVERALL REDUCTION')}<br><span style="color:${C.mute};font-size:7.8px">${tx('MOTOR : TEKERLEK', 'ENGINE : WHEEL')}</span></div>`);
  add(`<div style="position:absolute;left:46px;top:466px;font-size:8.4px;color:${C.mute};font-family:'JetBrains Mono',monospace">i = i<sub>${tx('vites', 'gear')}</sub> × i<sub>transfer</sub> × i<sub>${tx('dif', 'final')}</sub></div>`);

  // ------------------------------------------------------------ power flow
  add(`<div class="pn" style="left:35px;top:490px;width:247px;height:150px"></div>`);
  add(`<div class="cp" style="position:absolute;left:46px;top:501px;font-weight:700">${tx('GÜÇ AKIŞI', 'POWER FLOW')}</div>`);
  add(`<div class="cp mu" style="position:absolute;right:${1600 - 271}px;top:501px;font-weight:500">${tx('D/DK', 'RPM')}</div>`);
  const FLOW = [
    ['engine', 'MOTOR', 'ENGINE'],
    ['clutch', 'DEBRİYAJ', 'CLUTCH'],
    ['main', 'ŞANZIMAN ÇIKIŞI', 'GEARBOX OUT'],
    ['rearOut', 'TRANSFER', 'TRANSFER'],
    ['rearProp', 'ARKA ŞAFT', 'REAR SHAFT'],
    ['frontProp', 'ÖN ŞAFT', 'FRONT SHAFT'],
    ['wheel', 'TEKERLEK', 'WHEELS'],
  ];
  const flowRows = FLOW.map(([k, a, b], i) => {
    const n = add(`<div class="flow" style="top:${514 + i * 14}px"><i></i>${tx(a, b)}<b data-v></b></div>`);
    return {k, n, dot: n.querySelector('i'), v: n.querySelector('[data-v]')};
  });
  add(`<div style="position:absolute;left:46px;top:616px;width:226px;height:1px;background:${C.line}"></div>`);
  const torqueLine = add(`<div class="cp" style="position:absolute;left:46px;top:621px;font-size:8.4px;font-weight:500;letter-spacing:1px;line-height:1.5"></div>`);

  // ------------------------------------------------------------ steering: the input and what the linkage makes of it; the wiper lever under it
  add(`<div class="pn" style="left:35px;top:648px;width:247px;height:148px"></div>`);
  add(`<div class="cp" style="position:absolute;left:46px;top:657px;font-weight:700">${tx('DÖNÜŞ · SİLECEK · IŞIK · KALORİFER', 'STEERING · WIPER · LIGHTS · HEATER')}</div>`);
  for (const [i, k, a, b] of [[0, 'steerL', 'SOL', 'LEFT'], [1, 'steerC', 'DÜZ', 'STRAIGHT'], [2, 'steerR', 'SAĞ', 'RIGHT']]) btn[k] = add(`<div class="tb" style="left:${46 + i * 76}px;top:669px;width:72px;height:20px;font-size:8.6px">${tx(a, b)}</div>`);
  const steerLine1 = add(`<div class="cp" style="position:absolute;left:46px;top:692px;font-size:7.6px;font-weight:500;letter-spacing:.9px;white-space:nowrap"></div>`);
  const steerLine2 = add(`<div class="cp" style="position:absolute;left:46px;top:703px;font-size:7.6px;font-weight:500;letter-spacing:.9px;white-space:nowrap"></div>`);
  // the wiper lever's positions and the washer (wiper.js), one notch per button
  WIPER_MODES.forEach((k, i) => (btn[`wiper${k}`] = add(`<div class="tb" style="left:${46 + i * 48}px;top:715px;width:44px;height:17px;padding:0;font-size:7px;letter-spacing:.4px">${tx(...WIPER_TXT[k])}</div>`)));
  btn.wash = add(`<div class="tb" style="left:${46 + 4 * 48}px;top:715px;width:44px;height:17px;padding:0;font-size:7px;letter-spacing:.4px">${tx('YIKA', 'WASH')}</div>`);
  // the light switch (the left stalk's tip: OFF · TAIL · HEAD), the dimmer (LOW · HIGH), then the turn signal, the hazard switch and the flash-to-pass (lights.js)
  for (const [i, k] of ['OFF', 'TAIL', 'HEAD'].entries()) btn[`light${k}`] = add(`<div class="tb" style="left:${46 + i * 48}px;top:735px;width:44px;height:17px;padding:0;font-size:7px;letter-spacing:.4px">${tx(...LIGHT_TXT[k])}</div>`);
  for (const [i, k] of ['LO', 'HI'].entries()) btn[`beam${k}`] = add(`<div class="tb" style="left:${190 + i * 48}px;top:735px;width:44px;height:17px;padding:0;font-size:7px;letter-spacing:.4px">${tx(...BEAM_TXT[k])}</div>`);
  for (const [i, k, w] of [[44, 'L', 33], [80, 'OFF', 33], [116, 'R', 33], [152, 'HAZARD', 40], [195, 'FLASH', 44]]) btn[`turn${k}`] = add(`<div class="tb" style="left:${i}px;top:755px;width:${w}px;height:17px;padding:0;font-size:7px;letter-spacing:.3px">${tx(...TURN_TXT[k])}</div>`);
  btn.horn = add(`<div class="tb" style="left:242px;top:755px;width:36px;height:17px;padding:0;font-size:7px;letter-spacing:.3px">${tx('KORNA', 'HORN')}</div>`); // momentary: held while the pointer is down
  // the heater control (heater.js): the fan switch's five positions, then the temperature, mode and air inlet levers, a step per press (the button shows the lever's position)
  FAN_MODES.forEach((k, i) => (btn[`fan${k}`] = add(`<div class="tb" style="left:${i === 0 ? 46 : 80 + (i - 1) * 20}px;top:775px;width:${i === 0 ? 32 : 18}px;height:17px;padding:0;font-size:7px;letter-spacing:.3px">${tx(...FAN_TXT[k])}</div>`)));
  btn.hvTemp = add(`<div class="tb" style="left:161px;top:775px;width:38px;height:17px;padding:0;font-size:7px;letter-spacing:.3px"></div>`);
  btn.hvMode = add(`<div class="tb" style="left:202px;top:775px;width:46px;height:17px;padding:0;font-size:7px;letter-spacing:.3px"></div>`);
  btn.hvInlet = add(`<div class="tb" style="left:251px;top:775px;width:28px;height:17px;padding:0;font-size:7px;letter-spacing:.3px"></div>`);

  // ------------------------------------------------------------ transport
  add(`<div class="pn" style="left:35px;top:804px;width:259px;height:88px"></div>`);
  btn.pause = add(`<div class="tb" style="left:45px;top:812px;width:70px;height:26px;background:${C.red};color:#fff;border-color:${C.red};font-size:9.2px">❚❚ &nbsp;${tx('DURAKLAT', 'PAUSE')}</div>`);
  btn.restart = add(`<div class="tb" style="left:119px;top:812px;width:48px;height:26px;font-size:9.2px">⟲ ${tx('BAŞA', 'RESTART')}</div>`);
  btn.auto = add(`<div class="tb2" style="left:171px;top:812px;width:74px;height:26px"><b>${tx('OTOMATİK', 'AUTO DRIVE')}</b><i>${tx('SÜRÜŞ DÖNGÜSÜ', 'DRIVE CYCLE')}</i></div>`);
  btn.sound = add(`<div class="tb" style="left:249px;top:812px;width:40px;height:26px;font-size:8.4px" title="${tx('Motor sesi: yordamsal dizel (tuş *)', 'Engine sound: procedural diesel (key *)')}">♪ ${tx('SES', 'SOUND')}</div>`);
  add(`<div class="cp" style="position:absolute;left:45px;top:844px;font-weight:500">${tx('MOTOR DEVRİ', 'ENGINE SPEED')}</div>`);
  const speedVal = add(`<div class="cp" style="position:absolute;right:${1600 - 284}px;top:844px;font-weight:700"></div>`);
  const SL = {x: 46, w: 238};
  add(`<div style="position:absolute;left:${SL.x}px;top:858px;width:${SL.w}px;height:2px;background:#e1e3e6"></div>`);
  const speedKnob = add(`<div style="position:absolute;top:853px;width:9px;height:11px;margin-left:-4.5px;background:${C.red}"></div>`);
  add(`<div class="cp" style="position:absolute;left:45px;top:867px;font-weight:500">${tx('OYNATMA', 'PLAYBACK')}</div>`);
  const playVal = add(`<div class="cp" style="position:absolute;right:${1600 - 284}px;top:867px;font-weight:700"></div>`);
  add(`<div style="position:absolute;left:${SL.x}px;top:881px;width:${SL.w}px;height:2px;background:#e1e3e6"></div>`);
  const playKnob = add(`<div style="position:absolute;top:876px;width:9px;height:11px;margin-left:-4.5px;background:${C.red}"></div>`);

  // ------------------------------------------------------------ legend, top centre; the language switch, top right
  add(`<div class="cp" style="position:absolute;left:0;right:0;top:36px;text-align:center;font-weight:500;font-size:9.2px">
    <span><i style="display:inline-block;width:15px;height:2.4px;background:${C.red};vertical-align:middle;margin-right:6px"></i>${tx('TAHRİK YOLU', 'POWER PATH')}</span>
    <span style="margin-left:18px"><i style="display:inline-block;width:15px;height:2.4px;background:${C.grey};vertical-align:middle;margin-right:6px"></i>${tx('DÖNÜYOR, YÜKSÜZ', 'TURNING, UNLOADED')}</span>
    <span style="margin-left:18px"><i style="display:inline-block;width:15px;height:2.4px;background:${C.faint};vertical-align:middle;margin-right:6px"></i>${tx('DURUYOR', 'STILL')}</span></div>`);
  btn.lang = add(`<div class="lang" title="Dil · Language"><span class="${tr ? 'on' : ''}" data-l="tr">TR</span><span class="${tr ? '' : 'on'}" data-l="en">EN</span></div>`);

  // ------------------------------------------------------------ driver
  add(`<div class="pn" style="left:1318px;top:60px;width:245px;height:226px"></div>`);
  add(`<div class="cp" style="position:absolute;left:1329px;top:69px;font-weight:700">${tx('SÜRÜCÜ', 'DRIVER')}</div>`);
  add(`<div class="cp mu" style="position:absolute;right:${1600 - 1552}px;top:69px;font-weight:500">${tx('KUMANDA', 'CONTROLS')}</div>`);
  const gearBig = add(`<div style="position:absolute;left:1328px;top:82px;font-size:36px;font-weight:800;letter-spacing:-2px;line-height:1;color:${C.red}"></div>`);
  const gearSub = add(`<div style="position:absolute;left:1330px;top:120px;font-size:8.2px;font-weight:600;letter-spacing:1.1px;line-height:1.35;text-transform:uppercase"></div>`);
  const HP = {x: 1446, y: 78, dx: 36, dy: 24};
  const hp = add(`<svg style="position:absolute;left:${HP.x}px;top:${HP.y}px" width="110" height="66"></svg>`);
  const slot = {1: [0, 0], 2: [0, 2], 3: [1, 0], 4: [1, 2], 5: [2, 0], R: [2, 2], N: [1, 1]};
  const slotXY = (g) => [HP.x + 18 + slot[g][0] * HP.dx, HP.y + 8 + slot[g][1] * HP.dy];
  add(`<div class="cp mu" style="position:absolute;left:1329px;top:150px;font-size:7.8px;font-weight:500">${tx('ARALIK', 'RANGE')}</div>`);
  RANGES.forEach((r, i) => {
    btn[r] = add(`<div class="tb" style="left:${1329 + i * 58}px;top:161px;width:54px;height:20px;font-size:9.2px">${r}</div>`);
  });
  const rangeTxt = add(`<div class="cp mu" style="position:absolute;left:1503px;top:165px;font-size:7px;font-weight:500;letter-spacing:.8px;line-height:1.25;text-transform:uppercase"></div>`);
  add(`<div class="cp mu" style="position:absolute;left:1329px;top:188px;font-size:7.8px;font-weight:500">${tx('ÖN POYRA', 'FRONT HUBS')}</div>`);
  for (const [i, h] of ['FREE', 'LOCK'].entries()) btn[h] = add(`<div class="tb" style="left:${1329 + i * 88}px;top:199px;width:84px;height:20px;font-size:8.6px">${tx(HUB_TXT[h][0], HUB_TXT[h][1])}</div>`);
  add(`<div class="cp mu" style="position:absolute;left:1329px;top:226px;font-size:7.8px;font-weight:500">${tx('DEBRİYAJ', 'CLUTCH')}</div>`);
  const clutchTxt = add(`<div class="cp" style="position:absolute;right:${1600 - 1552}px;top:226px;font-size:7.8px;font-weight:700"></div>`);
  add(`<div style="position:absolute;left:1329px;top:239px;width:224px;height:5px;background:#e6e7e9"></div>`);
  const clutchFill = add(`<div style="position:absolute;left:1329px;top:239px;height:5px;background:${C.red}"></div>`);
  add(`<div class="cp mu" style="position:absolute;left:1329px;top:248px;font-size:7.8px;font-weight:500">${tx('KONTAK', 'IGNITION')}</div>`);
  const ignTxt = add(`<div class="cp" style="position:absolute;right:${1600 - 1552}px;top:248px;font-size:7.8px;font-weight:700"></div>`);
  for (const [i, k, w] of [[0, 'LOCK', 66], [1, 'ON', 66], [2, 'START', 84]]) btn[`ign${k}`] = add(`<div class="tb" style="left:${[1329, 1399, 1469][i]}px;top:258px;width:${w}px;height:20px;font-size:8.6px">${tx(IGN_TXT[k][0], IGN_TXT[k][1])}</div>`);

  // ------------------------------------------------------------ engine curves
  add(`<div class="pn" data-g="charts" style="left:1318px;top:293px;width:245px;height:143px"></div>`);
  add(`<div class="cp" data-g="charts" style="position:absolute;left:1329px;top:304px;font-weight:700">${tx('MOTOR 3L · 2779 CC', 'ENGINE 3L · 2,779 CC')}</div>`);
  add(`<div class="cp mu" data-g="charts" style="position:absolute;right:${1600 - 1552}px;top:304px;font-weight:500">${tx('EĞRİLER', 'CURVES')}</div>`);
  const engLeg = add(`<div class="cp" data-g="charts" style="position:absolute;left:1329px;top:320px;font-weight:500;font-size:8.6px"></div>`);
  const eng = add(`<svg data-g="charts" style="position:absolute;left:1326px;top:333px" width="232" height="95"></svg>`);
  add(`<div class="cp mu" data-g="charts" style="position:absolute;left:1329px;top:428px;font-size:6.4px;font-weight:500;letter-spacing:.7px">96×96 · 22.2:1 · ${SPEC.engine.nm} NM @${SPEC.engine.tRpm} · ${SPEC.engine.kw} KW @${SPEC.engine.pRpm} · EEC</div>`);

  // ------------------------------------------------------------ road speed per gear
  add(`<div class="pn" data-g="charts" style="left:1318px;top:443px;width:245px;height:156px"></div>`);
  add(`<div class="cp" data-g="charts" style="position:absolute;left:1329px;top:454px;font-weight:700">${tx('HIZ / DEVİR', 'ROAD SPEED')}</div>`);
  add(`<div class="cp mu" data-g="charts" style="position:absolute;right:${1600 - 1552}px;top:454px;font-weight:500">${tx('VİTESE GÖRE', 'PER GEAR')}</div>`);
  const spdLeg = add(`<div class="cp" data-g="charts" style="position:absolute;left:1329px;top:470px;font-weight:500;font-size:8.6px"></div>`);
  const spd = add(`<svg data-g="charts" style="position:absolute;left:1326px;top:484px" width="232" height="112"></svg>`);

  // ------------------------------------------------------------ the picked wheel end's parts, in place of the charts
  add(`<div class="pn" data-g="parts" style="left:1318px;top:293px;width:245px;height:306px"></div>`);
  add(`<div class="cp" data-g="parts" style="position:absolute;left:1329px;top:304px;font-weight:700">${tx('PARÇALAR', 'PARTS')}</div>`);
  const partsSub = add(`<div class="cp mu sub" data-g="parts" style="position:absolute;right:${1600 - 1552}px;top:304px;font-weight:500"></div>`);
  const partsHint = add(`<div class="cp mu" data-g="parts" style="position:absolute;left:1329px;top:318px;font-size:6.8px;font-weight:500;letter-spacing:.9px"></div>`);
  const partsBox = add(`<div class="plist" data-g="parts"></div>`);
  let partsFor = null;
  const partRows = {};
  // id: a wheel name (FL, FR, RL, RR) or a module view (clutch, gearbox, transfer, props, rearAxle, frontAxle)
  const buildParts = (id) => {
    const kind = LISTS[id] ? id : id && id.startsWith('F') ? 'front' : 'rear';
    if (partsFor === kind) return;
    partsFor = kind;
    const list = LISTS[kind] || WHEEL_PARTS[kind];
    partsHint.textContent = kind === 'maintenance' ? tx('ARALIĞA GÖRE · TIKLA: İŞİ İZLE · KAYDIR', 'BY INTERVAL · CLICK TO WATCH THE JOB · SCROLL') : LISTS[kind] ? tx(`${LIST_HINT[kind][0]} · TIKLA: SEÇ · KAYDIR`, `${LIST_HINT[kind][1]} · CLICK TO SELECT · SCROLL`) : tx('İÇTEN DIŞA · TIKLA: SEÇ · KAYDIR', 'INSIDE OUT · CLICK TO SELECT · SCROLL');
    for (const k in partRows) delete partRows[k];
    partsBox.innerHTML = list.map(([k, a, b], i) => `<div class="prow" data-k="${k}"><i>${String(i + 1).padStart(2, '0')}</i>${tx(a, b)}</div>`).join('');
    for (const n of partsBox.querySelectorAll('.prow')) partRows[n.dataset.k] = n;
  };
  buildParts('FL');

  // ------------------------------------------------------------ camera, wheel, cutaway, overlays
  // the right column: the groups sit in one flex column and their buttons wrap by the real text width, so the stack
  // ends above the footer however many cameras there are (25 fixed rows ran past the 900 px stage and hid the overlays)
  const rcol = add(`<div class="rcol"></div>`);
  const group = (title, keys, texts) => {
    const g = document.createElement('div');
    g.className = 'grp';
    g.innerHTML = `<div class="cp mu" style="font-weight:500">${title}</div><div class="gb"></div>`;
    const box = g.querySelector('.gb');
    for (const k of keys) {
      const b = document.createElement('div');
      b.className = 'tb';
      b.textContent = tx(texts[k][0], texts[k][1]);
      box.appendChild(b);
      btn[k] = b;
    }
    rcol.appendChild(g);
  };
  group(tx('KAMERA', 'CAMERA'), CAMS, CAM_TXT);
  group(tx('TEKER UCU · SEÇ', 'WHEEL END · PICK'), WHEELS, WHEEL_TXT);
  group(tx('KESİT', 'CUTAWAY'), CUTS, CUT_TXT);
  group(tx('KATMANLAR', 'OVERLAYS'), OVERLAYS, OV_TXT);

  // ------------------------------------------------------------ drive cycle
  add(`<div class="pn" style="left:430px;top:752px;width:740px;height:114px"></div>`);
  add(`<div class="cp" style="position:absolute;left:445px;top:763px;font-weight:700">${tx('SÜRÜŞ DÖNGÜSÜ', 'DRIVE CYCLE')}</div>`);
  add(`<div class="cp mu" style="position:absolute;left:560px;top:763px;font-weight:500">${tx('KONTAK, MARŞ, KALKIŞ, 1-2-3 KAVİS, 4, POYRA, 4H, FREN, 4L TAM DÖNÜŞ', 'KEY, START, LAUNCH, 1-2-3 CURVE, 4, HUBS, 4H, BRAKE, 4L FULL LOCK')}</div>`);
  const phaseTr = add(`<div style="position:absolute;left:445px;top:781px;width:500px;font-size:15px;font-weight:700;letter-spacing:-.1px;color:${C.red};white-space:nowrap"></div>`);
  const phaseEn = add(`<div class="cp mu" style="position:absolute;left:446px;top:802px;font-size:8.4px;font-weight:500"></div>`);
  const TL = {x: 446, w: 500};
  add(`<div style="position:absolute;left:${TL.x}px;top:826px;width:${TL.w}px;height:3px;background:#e6e7e9"></div>`);
  const tlTicks = add(`<div style="position:absolute;left:0;top:0"></div>`);
  const tlFill = add(`<div style="position:absolute;left:${TL.x}px;top:826px;height:3px;background:${C.red}"></div>`);
  const tlKnob = add(`<div style="position:absolute;top:820px;width:13px;height:13px;margin-left:-6.5px;border-radius:50%;background:#fff;border:2px solid ${C.red};box-sizing:border-box"></div>`);
  const tlTime = add(`<div class="cp mu" style="position:absolute;left:446px;top:834px;font-size:8.4px;font-weight:500;font-family:'JetBrains Mono',monospace"></div>`);
  const tlHint = add(`<div class="cp mu" style="position:absolute;right:${1600 - 946}px;top:834px;font-size:7.8px;font-weight:500"></div>`);
  // the suspension's inputs (truck.js suspStep): a road bump under both wheels, the left or the right one only (the axle
  // rolls about the other wheel's contact), then the load carried: empty, a bed load, a trailer's tongue load (kin.js SPEC.load)
  add(`<div class="cp mu" style="position:absolute;left:446px;top:850px;font-size:7.8px;font-weight:500">${tx('SÜSPANSİYON', 'SUSPENSION')}</div>`);
  for (const [i, k, a, b] of [[0, 'bumpBoth', 'TÜMSEK', 'BUMP'], [1, 'bumpL', 'SOL TEKER', 'LEFT WHEEL'], [2, 'bumpR', 'SAĞ TEKER', 'RIGHT WHEEL']]) btn[k] = add(`<div class="tb" style="left:${518 + i * 60}px;top:846px;width:56px;height:17px;padding:0;font-size:7px;letter-spacing:.3px">${tx(a, b)}</div>`);
  add(`<div class="cp mu" style="position:absolute;left:708px;top:850px;font-size:7.8px;font-weight:500">${tx('YÜK', 'LOAD')}</div>`);
  for (const [i, k, a, b, w] of [[0, 'load_empty', 'BOŞ', 'EMPTY', 34], [1, 'load_bed300', '300 KG', '300 KG', 40], [2, 'load_bed500', '500 KG', '500 KG', 40], [3, 'load_trailer', 'RÖMORK', 'TRAILER', 48]]) btn[k] = add(`<div class="tb" style="left:${[736, 774, 818, 862][i]}px;top:846px;width:${w}px;height:17px;padding:0;font-size:7px;letter-spacing:.3px">${tx(a, b)}</div>`);
  add(`<div style="position:absolute;left:968px;top:770px;width:1px;height:76px;background:${C.line}"></div>`);
  add(`<div class="cp mu" style="position:absolute;left:986px;top:770px;font-size:7.8px;font-weight:500">${tx('TEKERLEK TORKU', 'WHEEL TORQUE')}</div>`);
  const wtBig = add(`<div style="position:absolute;left:985px;top:783px;font-size:26px;font-weight:800;letter-spacing:-1.2px;line-height:1;color:${C.ink}"></div>`);
  const wtUnit = add(`<div class="cp mu" style="position:absolute;top:794px;font-size:8.4px;font-weight:600">NM</div>`);
  add(`<div class="cp mu" style="position:absolute;left:986px;top:817px;font-size:7.8px;font-weight:500">${tx('ÇEKİŞ KUVVETİ', 'TRACTIVE FORCE')}</div>`);
  const tfBig = add(`<div style="position:absolute;left:985px;top:830px;font-size:18px;font-weight:700;letter-spacing:-.6px;line-height:1"></div>`);
  const tfUnit = add(`<div class="cp mu" style="position:absolute;top:836px;font-size:8px;font-weight:600">KN · η 0.9</div>`);

  // ------------------------------------------------------------ footer
  add(`<div class="cp" style="position:absolute;left:0;right:0;top:874px;text-align:center;font-weight:500;color:${C.faint}">${tx('SÜRÜKLE: DÖNDÜR &nbsp;·&nbsp; SHIFT / SAĞ TUŞ: KAYDIR &nbsp;·&nbsp; TEKERLEK: İMLECE YAKINLAŞ &nbsp;·&nbsp; ÇİFT TIKLA: ODAKLA &nbsp;·&nbsp; TIKLA: SEÇ &nbsp;·&nbsp; , . C: DÖNÜŞ &nbsp;·&nbsp; H: ARAYÜZÜ GİZLE', 'DRAG TO ORBIT &nbsp;·&nbsp; SHIFT / RIGHT BUTTON PANS &nbsp;·&nbsp; SCROLL ZOOMS AT THE CURSOR &nbsp;·&nbsp; DOUBLE-CLICK FOCUSES &nbsp;·&nbsp; CLICK SELECTS &nbsp;·&nbsp; , . C STEER &nbsp;·&nbsp; H HIDES THE OVERLAY')}</div>`);

  // ------------------------------------------------------------ the selection strip and the part card, the hover chip
  const selwrap = add(`<div class="selwrap"><div class="selbar"></div><div class="proc"><div class="ph"><span class="pw"></span><b class="pt"></b><span class="pn"></span><div class="pb"><div class="tb" data-proc="prev" title="${tx('Önceki adım', 'Previous step')}">◀</div><div class="tb" data-proc="pause"></div><div class="tb" data-proc="next" title="${tx('Sonraki adım', 'Next step')}">▶</div><div class="tb" data-proc="replay">↻ ${tx('BAŞTAN', 'REPLAY')}</div><div class="tb" data-proc="close">✕</div></div></div><div class="pst"></div><div class="ps"></div><div class="po"></div><div class="pbar"><i></i></div></div><div class="card"><div class="cl">${tx('TEKRAR TIKLA / ESC: KAPAT', 'CLICK AGAIN / ESC TO CLOSE')}</div><div class="nm"></div><div class="pno"></div><div class="tr"></div><div class="en"></div></div></div>`);
  const selbar = selwrap.querySelector('.selbar');
  const card = selwrap.querySelector('.card');
  const proc = selwrap.querySelector('.proc');
  const procW = proc.querySelector('.pw');
  const procT = proc.querySelector('.pt');
  const procN = proc.querySelector('.pn');
  const procP = proc.querySelector('[data-proc="pause"]');
  const procS = proc.querySelector('.ps');
  const procO = proc.querySelector('.po');
  const procBar = proc.querySelector('.pbar i');
  const procSt = proc.querySelector('.pst');
  let procKey = '';
  let procJob = '';
  const cardNm = card.querySelector('.nm');
  const cardPn = card.querySelector('.pno');
  const cardTr = card.querySelector('.tr');
  const cardEn = card.querySelector('.en');
  const hov = add(`<div class="hov"></div>`);
  let cardKey = null;
  let selKey = '';

  // ------------------------------------------------------------ callouts, the pointer
  const callSvg = add(`<svg data-callouts style="position:absolute;inset:0;overflow:visible" width="1600" height="900"></svg>`);
  const callG = add(`<div data-callouts style="position:absolute;inset:0"></div>`);
  const ring = add(`<div class="ring"></div>`);
  const cur = add(`<div class="cur"><svg width="22" height="22" viewBox="0 0 34 34"><path d="M4 3 L30 13.5 L17.5 17.5 L13.5 30 Z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`);
  const centre = (n) => {
    const r = n.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const spots = Object.fromEntries(Object.entries(btn).map(([k, n]) => [k, centre(n)]));
  for (const g of GEARS) spots[`g${g}`] = slotXY(g);
  const knobX = (v) => SL.x + v * SL.w;
  const pointer = (c) => {
    cur.style.display = c.x < 0 ? 'none' : 'block';
    cur.style.transform = `translate(${(c.x - 3).toFixed(2)}px, ${(c.y - 2).toFixed(2)}px) scale(${c.press ? 0.88 : 1})`;
    ring.style.left = `${c.ringX}px`;
    ring.style.top = `${c.ringY}px`;
    ring.style.opacity = String(c.ring * 0.85);
    ring.style.transform = `scale(${(0.35 + 0.9 * (1 - c.ring)).toFixed(3)})`;
  };
  const onBtn = (k, on, col = C.ink) => {
    btn[k].style.background = on ? col : '#fff';
    btn[k].style.color = on ? '#fff' : C.ink;
    btn[k].style.borderColor = on ? col : C.line;
    btn[k].classList.toggle('on', on);
  };
  const mmss = (s) => `00:${String(Math.floor(Math.max(0, s))).padStart(2, '0')}`;

  // static curves drawn once
  const ENG = {W: 232, X: (r) => 18 + (r / RPM_MAX) * (232 - 26), YT: (t) => 78 - (t / 200) * 68, YP: (p) => 78 - (p / 80) * 68};
  let engBase = '';
  {
    let pt = '';
    let pp = '';
    for (let r = 500; r <= RPM_MAX; r += 50) {
      pt += `${r === 500 ? 'M' : 'L'}${ENG.X(r).toFixed(1)} ${ENG.YT(torqueAt(r)).toFixed(1)}`;
      pp += `${r === 500 ? 'M' : 'L'}${ENG.X(r).toFixed(1)} ${ENG.YP(powerAt(r)).toFixed(1)}`;
    }
    engBase += `<line x1="${ENG.X(0)}" x2="${ENG.X(RPM_MAX)}" y1="${ENG.YT(0)}" y2="${ENG.YT(0)}" stroke="${C.ink}" stroke-width=".8"/>`;
    for (const t of [50, 100, 150, 200]) engBase += `<line x1="${ENG.X(0)}" x2="${ENG.X(RPM_MAX)}" y1="${ENG.YT(t)}" y2="${ENG.YT(t)}" stroke="${C.line}" stroke-width=".7"/><text x="${ENG.X(0) - 3}" y="${ENG.YT(t) + 2.5}" font-size="6.4" text-anchor="end" fill="${C.mute}">${t}</text>`;
    for (const p of [20, 40, 60, 80]) engBase += `<text x="${ENG.X(RPM_MAX) + 3}" y="${ENG.YP(p) + 2.5}" font-size="6.4" fill="${C.mute}">${p}</text>`;
    for (const r of [1000, 2000, 3000, 4000]) engBase += `<text x="${ENG.X(r)}" y="${ENG.YT(0) + 9}" font-size="6.4" text-anchor="middle" fill="${C.mute}">${r}</text>`;
    engBase += `<text x="${ENG.X(0) - 3}" y="8" font-size="6.2" text-anchor="end" fill="${C.mute}">NM</text><text x="${ENG.X(RPM_MAX) + 3}" y="8" font-size="6.2" fill="${C.mute}">KW</text>`;
    engBase += `<path d="${pp}" fill="none" stroke="${C.grey}" stroke-width="1.3"/><path d="${pt}" fill="none" stroke="${C.red}" stroke-width="1.6"/>`;
    engBase += `<text x="${ENG.X(RPM_MAX)}" y="${ENG.YT(0) + 16}" font-size="6.2" letter-spacing="1" text-anchor="end" fill="${C.mute}">${tx('MOTOR DEVRİ', 'ENGINE RPM')}</text>`;
  }
  const SPD = {X: (r) => 16 + (r / RPM_MAX) * (232 - 24), Y: (v) => 94 - (v / KMH_MAX) * 86};
  let spdBase = '';
  {
    spdBase += `<line x1="${SPD.X(0)}" x2="${SPD.X(RPM_MAX)}" y1="${SPD.Y(0)}" y2="${SPD.Y(0)}" stroke="${C.ink}" stroke-width=".8"/>`;
    for (const v of [40, 80, 120, 160]) spdBase += `<line x1="${SPD.X(0)}" x2="${SPD.X(RPM_MAX)}" y1="${SPD.Y(v)}" y2="${SPD.Y(v)}" stroke="${C.line}" stroke-width=".7"/><text x="${SPD.X(0) - 3}" y="${SPD.Y(v) + 2.5}" font-size="6.4" text-anchor="end" fill="${C.mute}">${v}</text>`;
    for (const r of [1000, 2000, 3000, 4000]) spdBase += `<text x="${SPD.X(r)}" y="${SPD.Y(0) + 9}" font-size="6.4" text-anchor="middle" fill="${C.mute}">${r}</text>`;
    for (const range of ['4L', '2H']) {
      for (const g of [1, 2, 3, 4, 5]) {
        const vmax = speedOf(RPM_MAX, g, range);
        const rEnd = vmax > KMH_MAX ? (KMH_MAX / vmax) * RPM_MAX : RPM_MAX;
        spdBase += `<line x1="${SPD.X(0)}" y1="${SPD.Y(0)}" x2="${SPD.X(rEnd).toFixed(1)}" y2="${SPD.Y(speedOf(rEnd, g, range)).toFixed(1)}" stroke="${range === '2H' ? C.ink : C.faint}" stroke-width="${range === '2H' ? 1 : 0.8}" ${range === '4L' ? 'stroke-dasharray="2 2"' : ''}/>`;
        if (range === '2H') spdBase += `<text x="${(SPD.X(rEnd) + 3).toFixed(1)}" y="${(SPD.Y(speedOf(rEnd, g, range)) + 2).toFixed(1)}" font-size="6.4" font-weight="700" fill="${C.ink}">${g}</text>`;
      }
    }
    spdBase += `<text x="${SPD.X(0) - 3}" y="8" font-size="6.2" text-anchor="end" fill="${C.mute}">${tx('KM/SA', 'KM/H')}</text><text x="${SPD.X(RPM_MAX)}" y="${SPD.Y(0) + 17}" font-size="6.2" letter-spacing="1" text-anchor="end" fill="${C.mute}">${tx('KESİKLİ: 4L ARAZİ', 'DASHED: 4L LOW RANGE')}</text>`;
  }
  tlTicks.innerHTML = '';
  const partSpot = (k) => {
    const n = partRows[k];
    if (!n) return [1440, 430];
    n.scrollIntoView({block: 'center'});
    const r = n.getBoundingClientRect();
    return [r.left + 60, r.top + r.height / 2];
  };
  let lastLit = null;

  return {
    spots,
    btn,
    root: ui,
    lang,
    partSpot,
    buildParts,
    partsBox,
    selbar,
    procBox: proc,
    speedKnob: (v) => [knobX(v), 858],
    playKnob: (v) => [knobX(v), 881],
    timeline: (k) => [TL.x + k * TL.w, 827],
    TL,
    slotXY,
    setTicks(ticks, dur) {
      tlTicks.innerHTML = ticks.map((t) => `<div style="position:absolute;left:${(TL.x + (t / dur) * TL.w).toFixed(1)}px;top:823px;width:1px;height:9px;background:${C.faint}"></div>`).join('');
    },
    update(s) {
      const cs = s.casc;
      kmhBig.textContent = Math.round(Math.abs(s.kmh));
      kmhUnit.style.left = `${38 + kmhBig.getBoundingClientRect().width / (s.scale || 1) + 10}px`;
      kmhFill.style.width = `${(Math.min(1, Math.abs(s.kmh) / KMH_MAX) * 247).toFixed(1)}px`;
      rpmBig.textContent = fmt(Math.round(s.rpm));
      rpmUnit.style.left = `${38 + rpmBig.getBoundingClientRect().width / (s.scale || 1) + 8}px`;
      rpmFill.style.width = `${(Math.min(1, s.rpm / RPM_MAX) * 247).toFixed(1)}px`;
      rpmFill.style.background = s.rpm > 3800 ? C.red : C.ink;

      // ratios: the engaged gear lit, the per-1000 column for the range in use
      for (const g of [1, 2, 3, 4, 5, 'R']) {
        const row = ratioRows[g];
        const on = s.gear === g;
        row.style.color = on ? C.red : C.ink;
        row.querySelector('i').style.background = on ? C.red : C.line;
        row.querySelector('[data-k]').textContent = kmhPer1000(g, s.range).toFixed(1);
      }
      tcRatio.textContent = `${s.range} ${(s.range === '4L' ? SPEC.transfer.lo : SPEC.transfer.hi).toFixed(3)}`;
      totalBig.textContent = cs.total ? cs.total.toFixed(2) : '—';
      totalUnit.style.left = `${48 + totalBig.getBoundingClientRect().width / (s.scale || 1) + 8}px`;

      // the flow chain: red on the loaded path, grey turning unloaded, pale still
      const loaded = s.clutch > 0.5 && s.gear !== 'N';
      const fourWD = s.range !== '2H';
      const rpmOf = {engine: cs.engine * 60, clutch: cs.input * 60, main: cs.main * 60, rearOut: cs.rearOut * 60, rearProp: cs.rearProp * 60, frontProp: Math.abs(cs.frontProp) * 60, wheel: cs.rearWheel * 60};
      const state = {
        engine: rpmOf.engine > 1 ? 'load' : 'still',
        clutch: loaded ? 'load' : rpmOf.clutch > 1 ? 'free' : 'still',
        main: loaded ? 'load' : rpmOf.main > 1 ? 'free' : 'still',
        rearOut: loaded ? 'load' : rpmOf.rearOut > 1 ? 'free' : 'still',
        rearProp: loaded ? 'load' : rpmOf.rearProp > 1 ? 'free' : 'still',
        frontProp: fourWD && loaded && s.hubs === 'LOCK' ? 'load' : rpmOf.frontProp > 1 ? 'free' : 'still',
        wheel: loaded ? 'load' : rpmOf.wheel > 1 ? 'free' : 'still',
      };
      for (const r of flowRows) {
        const st = state[r.k];
        r.dot.style.background = st === 'load' ? C.red : st === 'free' ? C.grey : C.faint;
        r.n.style.color = st === 'still' ? C.mute : C.ink;
        r.v.textContent = fmt(Math.round(Math.abs(rpmOf[r.k])));
      }
      const tq = s.rpm < 300 ? 0 : torqueAt(s.rpm);
      const pw = s.rpm < 300 ? 0 : powerAt(s.rpm);
      torqueLine.innerHTML = `${tx('MOTOR TORKU', 'ENGINE TORQUE')} <b>${Math.round(tq)}</b> NM &nbsp;·&nbsp; ${tx('GÜÇ', 'POWER')} <b>${pw.toFixed(0)}</b> KW`;

      // transport
      speedVal.textContent = `${fmt(Math.round(s.rpm))} ${tx('D/DK', 'RPM')}`;
      speedKnob.style.left = `${knobX(Math.min(1, s.rpm / RPM_MAX)).toFixed(1)}px`;
      playVal.textContent = s.playText;
      playKnob.style.left = `${knobX(s.playK).toFixed(1)}px`;
      btn.pause.innerHTML = s.paused ? `▶ &nbsp;${tx('OYNAT', 'PLAY')}` : `❚❚ &nbsp;${tx('DURAKLAT', 'PAUSE')}`;
      onBtn('auto', !!s.auto, C.red);
      onBtn('sound', !!s.sound, C.red);
      btn.auto.innerHTML = s.auto ? `<b>${tx('OTOMATİK', 'AUTO DRIVE')}</b><i>${tx('SÜRÜŞ DÖNGÜSÜ', 'DRIVE CYCLE')}</i>` : `<b>${tx('MANUEL', 'MANUAL')}</b><i>${tx('OTOMATİK İÇİN TIKLA', 'CLICK FOR AUTO')}</i>`;

      // driver
      const gl = s.gear === 'N' ? 'N' : s.gear;
      gearBig.innerHTML = `${gl}<span style="font-size:15px;letter-spacing:0;color:${C.ink};margin-left:8px">${s.range}</span>`;
      const ord = (g) => (g === 1 ? 'ST' : g === 2 ? 'ND' : g === 3 ? 'RD' : 'TH');
      const gname = s.gear === 'N' ? tx('BOŞ', 'NEUTRAL') : s.gear === 'R' ? tx('GERİ', 'REVERSE') : tx(`${s.gear}. VİTES`, `${s.gear}${ord(s.gear)} GEAR`);
      gearSub.innerHTML = `${gname}<br><span class="mu">${s.shift ? `${tx('GEÇİŞ', 'SHIFTING')} ${s.shift.from} → ${s.shift.to}` : s.gear === 4 ? tx('DİREKT 1:1', 'DIRECT 1:1') : `${tx('ORAN', 'RATIO')} ${gearRatio(s.gear).toFixed(3)}`}</span>`;
      {
        let h = '';
        const [x1] = slotXY(1);
        const [x5] = slotXY(5);
        const [, yN] = slotXY('N');
        h += `<line x1="${x1 - HP.x}" x2="${x5 - HP.x}" y1="${yN - HP.y}" y2="${yN - HP.y}" stroke="${C.faint}" stroke-width="5" stroke-linecap="round"/>`;
        for (const col of [0, 1, 2]) {
          const x = 18 + col * HP.dx;
          h += `<line x1="${x}" x2="${x}" y1="${8}" y2="${8 + 2 * HP.dy}" stroke="${C.faint}" stroke-width="5" stroke-linecap="round"/>`;
        }
        for (const g of GEARS) {
          const [sx, sy] = slotXY(g);
          const on = s.gear === g;
          h += `<circle cx="${sx - HP.x}" cy="${sy - HP.y}" r="${on ? 9 : 7}" fill="${on ? C.red : '#fff'}" stroke="${on ? C.red : C.faint}" stroke-width="1.2"/><text x="${sx - HP.x}" y="${sy - HP.y + 3}" font-size="8" font-weight="700" text-anchor="middle" fill="${on ? '#fff' : C.ink}">${g}</text>`;
        }
        hp.innerHTML = h;
      }
      for (const r of RANGES) onBtn(r, s.range === r);
      const RL = {'2H': tx('ARKA<br>ÇEKİŞ', 'REAR<br>DRIVE'), '4H': tx('4×4<br>YÜKSEK', '4WD<br>HIGH'), '4L': tx('4×4<br>DÜŞÜK', '4WD<br>LOW')};
      rangeTxt.innerHTML = RL[s.range];
      for (const h of ['FREE', 'LOCK']) onBtn(h, s.hubs === h);
      btn['4L'].style.opacity = s.lowBlocked ? 0.4 : 1;
      clutchFill.style.width = `${(224 * s.clutch).toFixed(1)}px`;
      clutchTxt.textContent = s.clutch > 0.98 ? tx('KAVRADI', 'ENGAGED') : s.clutch < 0.02 ? tx('BASILI', 'RELEASED') : tx('KAVRIYOR', 'ENGAGING');
      clutchTxt.style.color = s.clutch > 0.98 ? C.ink : C.red;
      // the ignition: the key's position and what the engine is doing
      onBtn('ignLOCK', s.ign === 'LOCK');
      onBtn('ignON', s.ign === 'ON', s.engineOn ? C.green : C.ink);
      onBtn('ignSTART', s.ign === 'START', C.red);
      ignTxt.textContent = s.ign === 'LOCK' ? tx('KAPALI', 'OFF') : s.ign === 'START' ? tx('MARŞ · 220 D/DK', 'CRANKING · 220 RPM') : s.engineOn ? tx('ÇALIŞIYOR', 'RUNNING') : s.glow > 0.5 ? tx('AÇIK · KIZDIRMA', 'ON · GLOWING') : tx('AÇIK · MOTOR DURUYOR', 'ON · ENGINE OFF');
      ignTxt.style.color = s.ign === 'START' || (s.ign === 'ON' && !s.engineOn) ? C.red : C.ink;
      // the steering: the wheel's target, the linkage's solve and each wheel's speed on its path
      {
        const k = s.steer ?? 0;
        onBtn('steerL', k < -0.5, C.red);
        onBtn('steerC', Math.abs(k) <= 0.5);
        onBtn('steerR', k > 0.5, C.red);
        // the wiper lever and the washer
        for (const m of WIPER_MODES) onBtn(`wiper${m}`, (s.wiper ?? 'OFF') === m, m === 'OFF' ? C.ink : C.red);
        onBtn('wash', !!(s.wip && s.wip.washing), C.red);
        // the heater: the fan switch's position, the three levers' positions on their buttons (lit while the fan runs)
        for (const m of FAN_MODES) onBtn(`fan${m}`, (s.fan ?? 'OFF') === m, m === 'OFF' ? C.ink : C.red);
        const hvOn = !!(s.hv && s.hv.running);
        btn.hvTemp.textContent = tx(...(TEMP_TXT[s.temp] || TEMP_TXT.HOT));
        btn.hvMode.textContent = tx(...(HMODE_TXT[s.hmode] || HMODE_TXT.FOOTDEF));
        btn.hvInlet.textContent = tx(...(INLET_TXT[s.inlet] || INLET_TXT.FRESH));
      for (const k of ['empty', 'bed300', 'bed500', 'trailer']) btn[`load_${k}`].classList.toggle('on', (s.loadK || 'empty') === k);
        onBtn('hvTemp', hvOn, s.temp === 'COLD' ? C.ink : C.red);
        onBtn('hvMode', hvOn, C.red);
        onBtn('hvInlet', hvOn, C.red);
        // the lights (lights.js state in s.lt): the switch's position, the dimmer, the flasher's beat on the turn and hazard buttons
        const lt = s.lt || {};
        for (const k of ['OFF', 'TAIL', 'HEAD']) onBtn(`light${k}`, (s.light ?? 'OFF') === k, k === 'OFF' ? C.ink : C.red);
        for (const k of ['LO', 'HI']) onBtn(`beam${k}`, (s.beam ?? 'LO') === k, k === 'HI' ? C.blue : C.ink);
        for (const k of ['L', 'OFF', 'R']) onBtn(`turn${k}`, (s.turn ?? 'OFF') === k, k === 'OFF' ? C.ink : lt.blink ? C.green : C.grey);
        onBtn('turnHAZARD', !!s.hazard, lt.blink ? C.red : C.grey);
        onBtn('turnFLASH', !!lt.flash, C.blue);
        onBtn('horn', !!lt.horn, C.red);
        const lk = s.link || {dL: 0, dR: 0, wheel: 0};
        const tn = cs.turn || {R: Infinity, tied: false, scrub: 0};
        const deg = (r) => Math.abs(r) * (180 / Math.PI);
        const side = lk.wheel < -1e-4 ? tx('SOLA', 'LEFT') : lk.wheel > 1e-4 ? tx('SAĞA', 'RIGHT') : tx('DÜZ', 'STRAIGHT');
        steerLine1.innerHTML = `${tx('SİMİT', 'WHEEL')} <b>${Math.round(deg(lk.wheel))}°</b> ${side} &nbsp;·&nbsp; ${tx('TEKER SOL', 'WHEEL L')} <b>${deg(lk.dL).toFixed(1)}°</b> ${tx('SAĞ', 'R')} <b>${deg(lk.dR).toFixed(1)}°</b>`;
        const W = cs.wheels || {RL: cs.rearWheel, RR: cs.rearWheel, FL: cs.frontWheel, FR: cs.frontWheel};
        const rp = (v) => fmt(Math.round(Math.abs(v) * 60));
        steerLine2.innerHTML = `R <b>${Number.isFinite(tn.R) ? tn.R.toFixed(1) + ' M' : '∞'}</b> &nbsp;·&nbsp; ${tx('ARKA', 'REAR')} <b>${rp(W.RL)}/${rp(W.RR)}</b> ${tx('ÖN', 'FRONT')} <b>${rp(W.FL)}/${rp(W.FR)}</b> ${tx('D/DK', 'RPM')}${tn.tied && tn.scrub > 0.002 ? ` &nbsp;·&nbsp; <b style="color:${C.red}">${tx('SÜRTME', 'SCRUB')} ${(tn.scrub * 100).toFixed(0)}%</b>` : ''}`;
      }

      // engine chart
      {
        const T = s.rpm < 300 ? 0 : torqueAt(s.rpm);
        const Pw = s.rpm < 300 ? 0 : powerAt(s.rpm);
        eng.innerHTML = engBase + `<line x1="${ENG.X(s.rpm).toFixed(1)}" x2="${ENG.X(s.rpm).toFixed(1)}" y1="8" y2="${ENG.YT(0)}" stroke="${C.red}" stroke-width="1" opacity=".5"/><circle cx="${ENG.X(s.rpm).toFixed(1)}" cy="${ENG.YT(T).toFixed(1)}" r="3" fill="${C.red}"/><circle cx="${ENG.X(s.rpm).toFixed(1)}" cy="${ENG.YP(Pw).toFixed(1)}" r="2.5" fill="${C.grey}"/>`;
        engLeg.innerHTML = `<span style="color:${C.red}">—</span> ${tx('TORK', 'TORQUE')} <b>${Math.round(T)}</b> NM &nbsp; <span style="color:${C.grey}">—</span> ${tx('GÜÇ', 'POWER')} <b>${Pw.toFixed(0)}</b> KW`;
      }
      // speed chart
      {
        spd.innerHTML = spdBase + (s.gear !== 'N' ? `<line x1="${SPD.X(0)}" y1="${SPD.Y(0)}" x2="${SPD.X(RPM_MAX).toFixed(1)}" y2="${SPD.Y(Math.min(KMH_MAX, speedOf(RPM_MAX, s.gear, s.range))).toFixed(1)}" stroke="${C.red}" stroke-width="1.6" opacity=".35"/>` : '') + `<circle cx="${SPD.X(s.rpm).toFixed(1)}" cy="${SPD.Y(Math.min(KMH_MAX, Math.abs(s.kmh))).toFixed(1)}" r="3.2" fill="${C.red}"/>`;
        spdLeg.innerHTML = `${s.gear === 'N' ? tx('BOŞ · NEUTRAL', 'NEUTRAL') : `${s.gear === 'R' ? tx('GERİ', 'REVERSE') : tx(s.gear + '. VİTES', s.gear + ord(s.gear) + ' GEAR')} ${s.range}`} &nbsp;·&nbsp; <b>${kmhPer1000(s.gear, s.range).toFixed(1)}</b> ${tx('KM/SA @1000 D/DK', 'KM/H @1000 RPM')}`;
      }
      // toggles
      const wheelView = s.cam === 'wheel';
      const listId = wheelView ? s.wheel : LISTS[s.cam] ? s.cam : null;
      for (const k of CAMS) onBtn(k, s.cam === k);
      for (const k of WHEELS) onBtn(k, wheelView && s.wheel === k, C.red);
      for (const k of CUTS) onBtn(k, s.cut === k);
      for (const k of OVERLAYS) onBtn(k, !!s.overlays[k], C.red);
      // the charts give way to the parts list in a wheel or module view
      for (const n of ui.querySelectorAll('[data-g="charts"]')) n.style.visibility = s.overlays.charts && !listId ? '' : 'hidden';
      for (const n of ui.querySelectorAll('[data-g="parts"]')) n.style.visibility = listId ? '' : 'hidden';
      if (listId) {
        buildParts(listId);
        if (listId === 'rearDiff' || listId === 'frontDiff') {
          // the differential's live split: each side gear's speed and the spiders' spin about the cross pin
          const W = cs.wheels || {RL: cs.rearWheel, RR: cs.rearWheel};
          const [l, r] = listId === 'rearDiff' ? [W.RL, W.RR] : [cs.shaftFL ?? cs.frontAxle, cs.shaftFR ?? cs.frontAxle];
          const rp = (v) => fmt(Math.round(Math.abs(v) * 60));
          partsSub.textContent = `${tx('SOL', 'L')} ${rp(l)} · ${tx('SAĞ', 'R')} ${rp(r)} · ${tx('İSTAVROZ', 'SPIDER')} ${rp(((l - r) / 2) * (SIDE_TEETH / SPIDER_TEETH))} ${tx('D/DK', 'RPM')}`;
        } else if (listId === 'wiper' && s.wip) {
          // the wiper's live state: the lever's position, the motor's rate, the arms' angle over the base line
          const wp = s.wip;
          const md = tx(...(WIPER_TXT[wp.mode] || WIPER_TXT.OFF));
          const sw = `${Math.round((wp.sweep * 180) / Math.PI)}° ${tx('SÜPÜRME', 'SWEEP')}`;
          partsSub.textContent = wp.running ? `${md} · ${wp.rpm}/${tx('DK', 'MIN')} · ${tx('KOL', 'ARM')} ${Math.round((wp.alpha * 180) / Math.PI)}°` : `${md} · ${wp.live ? tx('PARKTA', 'PARKED') : tx('KONTAK KAPALI', 'KEY OFF')} · ${sw}`;
        } else if (listId === 'heater' && s.hv) {
          // the heater's live state: the fan's step and the wheel's speed (the model's figure), the three levers
          const hv = s.hv;
          const fan = `${tx('FAN', 'FAN')} ${tx(...(FAN_TXT[hv.fan] || FAN_TXT.OFF))}`;
          const lv = `${tx(...(TEMP_TXT[hv.temp] || TEMP_TXT.HOT))} · ${tx(...(HMODE_TXT[hv.mode] || HMODE_TXT.FOOTDEF))} · ${tx(...(INLET_TXT[hv.inlet] || INLET_TXT.FRESH))}`;
          const cw = hv.coolant != null ? ` · ${tx('SU', 'COOLANT')} ${hv.coolant} °C${hv.running && hv.temp !== 'COLD' && hv.warm < 0.3 ? ' · ' + tx('MOTOR SOĞUK: HAVA HENÜZ ILIK DEĞİL', 'ENGINE COLD: NO HEAT YET') : ''}` : '';
          partsSub.textContent = hv.running ? `${fan} · ~${hv.rpm}/${tx('DK', 'MIN')} · ${lv}${cw}` : `${fan}${hv.live ? '' : ' · ' + tx('KONTAK KAPALI', 'KEY OFF')} · ${lv}${cw}`;
        } else if (listId === 'brakes') {
          // the brake's live state: the pedal (the FREN toggle on the page, the cycle's braking in the film), the booster's vacuum with the engine, the parking brake
          const ped = s.brakeOn ? tx('PEDAL BASILI', 'PEDAL DOWN') : tx('PEDAL SERBEST', 'PEDAL UP');
          const vac = s.engineOn ? tx('TAKVİYEDE VAKUM VAR', 'BOOSTER VACUUM ON') : tx('VAKUM YOK · MOTOR DURUYOR', 'NO VACUUM · ENGINE OFF');
          const park = s.parkOn ? ' · ' + tx('EL FRENİ ÇEKİLİ', 'PARKING BRAKE ON') : '';
          partsSub.textContent = `${ped} · ${vac}${park}`;
        } else if (listId === 'suspension') {
          // the springs' live state (truck.js): each one's deflection from ride height (+ compressed), the body's pitch
          // (+ nose down) and roll (+ right down), the bumpers in contact, the display's scale; the rates are estimates
          const u = s.susp;
          if (u) {
            const mm = (v) => (v > 0 ? '+' : '') + v;
            const names = {fL: tx('ÖN SOL', 'FL'), fR: tx('ÖN SAĞ', 'FR'), rL: tx('ARKA SOL', 'RL'), rR: tx('ARKA SAĞ', 'RR')};
            const pitch = u.pitch > 0.05 ? tx('DALIŞ', 'DIVE') : u.pitch < -0.05 ? tx('ÇÖKME', 'SQUAT') : tx('DÜZ', 'LEVEL');
            const roll = Math.abs(u.roll) < 0.05 ? '' : ` · ${tx('YATIŞ', 'ROLL')} ${u.roll > 0 ? tx('SAĞA', 'RIGHT') : tx('SOLA', 'LEFT')} ${Math.abs(u.roll).toFixed(1)}°`;
            const contact = u.contact.length ? ` · ${tx('TAKOZ TEMAS', 'BUMPER CONTACT')}: ${u.contact.map((k) => names[k]).join(', ')}` : '';
            const bump = u.bump ? ` · ${tx('TÜMSEK', 'BUMP')}` : '';
            const ld = u.load || {};
            const loadTxt = ld.bed ? ` · ${tx('KASADA', 'BED LOAD')} ${ld.bed} KG` : ld.tongue ? ` · ${tx('RÖMORK TOP YÜKÜ', 'TRAILER BALL LOAD')} ${ld.tongue} KG` : '';
            const ar = u.axleRoll || {f: 0, r: 0};
            const axle = Math.abs(ar.f) > 0.05 || Math.abs(ar.r) > 0.05 ? ` · ${tx('AKS EĞİMİ', 'AXLE TILT')} ${tx('Ö', 'F')} ${ar.f.toFixed(1)}° / ${tx('A', 'R')} ${ar.r.toFixed(1)}°` : '';
            const gain = u.gain > 1 || u.shown < 0.95 ? ` · ${tx('GÖSTERİM', 'DISPLAY')} ×${u.shown < 0.95 ? u.shown.toFixed(1) : u.gain}` : '';
            partsSub.textContent = `${tx('ÖN', 'F')} ${mm(u.fL)}/${mm(u.fR)} · ${tx('ARKA', 'R')} ${mm(u.rL)}/${mm(u.rR)} mm · ${pitch} ${Math.abs(u.pitch).toFixed(1)}°${roll}${contact}${bump}${loadTxt}${axle}${gain} · ${tx('YAY SABİTLERİ SATIŞ SONRASI EŞDEĞERİ ?', 'SPRING RATES: AFTERMARKET EQUIVALENTS ?')}`;
          } else {
            partsSub.textContent = `${tx('ÖN', 'FRONT')} ${SUSP_SPEC.front.leaves + 1} ${tx('YAPRAK', 'LEAVES')} · ${tx('ARKA', 'REAR')} ${SUSP_SPEC.rear.leaves + 1} ${tx('YAPRAK', 'LEAVES')} · ${tx('VİRAJ DEMİRİ YOK', 'NO STABILIZER BAR')}`;
          }
        } else if (listId === 'lights' && s.lt) {
          // the lights' live state: the switch, the beam, the signal and what is lit
          const lt = s.lt;
          const head = lt.head === 'HI' ? tx('UZUN', 'HIGH') : lt.head === 'LO' ? tx('KISA', 'LOW') : lt.tail ? tx('PARK', 'TAIL') : tx('IŞIK KAPALI', 'LIGHTS OFF');
          const sig = lt.hazard ? tx('DÖRTLÜ', 'HAZARD') : lt.turn === 'L' ? tx('SOL', 'LEFT') : lt.turn === 'R' ? tx('SAĞ', 'RIGHT') : tx('SİNYAL YOK', 'NO TURN');
          const extra = [lt.stop ? tx('STOP', 'STOP') : '', lt.backup ? tx('GERİ', 'BACK-UP') : '', lt.horn ? tx('KORNA', 'HORN') : ''].filter(Boolean).join(' · ');
          partsSub.textContent = `${head} · ${sig}${lt.turn !== 'OFF' || lt.hazard ? ` ${lt.rate}/${tx('DK', 'MIN')}` : ''}${extra ? ' · ' + extra : ''}`;
        } else if (listId === 'wiring' && s.lt) {
          // the electrical system as a whole: the battery's state and the loads on it
          const lt = s.lt;
          const loads = [lt.head !== 'OFF' ? tx('FAR', 'HEAD') : '', lt.tail ? tx('PARK', 'TAIL') : '', lt.turn !== 'OFF' || lt.hazard ? tx('FLAŞÖR', 'FLASHER') : '', lt.stop ? 'STOP' : '', s.wip && s.wip.running ? tx('SİLECEK', 'WIPER') : '', s.hv && s.hv.running ? tx('KALORİFER', 'HEATER') : '', s.glow > 0.5 ? tx('KIZDIRMA', 'GLOW') : '', s.crank ? tx('MARŞ', 'STARTER') : ''].filter(Boolean);
          const src = s.ign === 'LOCK' ? tx('KAPALI', 'KEY OFF') : s.engineOn ? tx('ŞARJDA', 'CHARGING') : tx('AKÜDEN', 'ON BATTERY');
          partsSub.textContent = `12 V · ${src}${loads.length ? ' · ' + loads.join(' · ') : ''}`;
        } else if ((listId === 'fuses' || listId === 'junction') && s.fb) {
          // the blocks' live state: the key's position and how many of the block's fuses and links carry voltage (the yellow dots)
          const fb = s.fb;
          const src = s.ign === 'LOCK' ? tx('KAPALI', 'KEY OFF') : s.ign === 'ACC' ? 'ACC' : s.ign === 'START' ? tx('MARŞ', 'START') : tx('AÇIK', 'KEY ON');
          const blk = listId === 'fuses' ? ['CHARGE', 'ECD ?', 'HAZ-HORN', 'DOME', 'HEAD RH', 'HEAD LH', 'GEN', 'AM1', 'AM2'] : ['ENGINE', 'IGN', 'TAIL', 'WIPER', 'GAUGE', 'STOP', 'RADIO', 'CIG', 'TURN'];
          const live = blk.filter((n) => fb.live.includes(n));
          partsSub.textContent = `${src} · ${live.length}/${blk.length} ${tx('GERİLİMLİ', 'LIVE')}`;
        } else partsSub.textContent = LISTS[listId] ? tx(...LIST_SUB[listId]) : tx(...(WHEEL_NAME[s.wheel] || ['', '']));
        // a long live line drops to the small face and ends in an ellipsis instead of running into the PARÇALAR title
        partsSub.classList.toggle('sm', partsSub.textContent.length > 17);
        const parts = s.parts || [];
        for (const k in partRows) {
          partRows[k].classList.toggle('sel', parts.includes(k));
          partRows[k].classList.toggle('on', k === s.part);
        }
        if (s.part && s.part !== lastLit && partRows[s.part]) partRows[s.part].scrollIntoView({block: 'center'});
        lastLit = s.part;
      }

      // drive cycle
      phaseTr.textContent = s.auto ? ps(s.phase).p : tx('MANUEL SÜRÜŞ', 'MANUAL DRIVING');
      phaseEn.textContent = s.auto ? '' : tx('KONTAK, VİTES, ARALIK VE POYRAYI SEÇİN; GAZ, MOTOR DEVRİ KAYDIRICISIDIR', 'PICK IGNITION, GEAR, RANGE AND HUBS; THE THROTTLE IS THE ENGINE SPEED SLIDER');
      const kx = TL.x + s.cycleK * TL.w;
      tlFill.style.width = `${(s.cycleK * TL.w).toFixed(1)}px`;
      tlKnob.style.left = `${kx.toFixed(1)}px`;
      tlKnob.style.opacity = s.auto ? 1 : 0.25;
      tlTime.textContent = `${mmss(s.tau)} / ${mmss(s.dur)}`;
      tlHint.textContent = s.auto ? tx('SÜRÜKLEYEREK SAR', 'DRAG TO SCRUB') : tx('OTOMATİK İÇİN TIKLA', 'CLICK AUTO TO RESUME');
      wtBig.textContent = fmt(Math.round(cs.wheelTorque));
      wtUnit.style.left = `${989 + wtBig.getBoundingClientRect().width / (s.scale || 1) + 6}px`;
      tfBig.textContent = (cs.tractive / 1000).toFixed(1);
      tfUnit.style.left = `${989 + tfBig.getBoundingClientRect().width / (s.scale || 1) + 6}px`;

      // callouts: the leading name, the other language under it, a thin leader to the part
      let lh = '';
      let ch = '';
      for (const c of s.callouts) {
        if (c.o < 0.02 || !c.at) continue;
        const [ax, ay] = c.at;
        const [lx, ly] = c.label;
        const right = lx > ax;
        const ex = right ? lx - 5 : lx + c.w + 5;
        lh += `<polyline points="${ax.toFixed(1)},${ay.toFixed(1)} ${ex.toFixed(1)},${(ly + 8).toFixed(1)}" fill="none" stroke="${C.mute}" stroke-width=".8" opacity="${c.o.toFixed(2)}"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.2" fill="${C.red}" opacity="${c.o.toFixed(2)}"/>`;
        ch += `<div class="call" style="left:${lx.toFixed(1)}px;top:${(ly - 2).toFixed(1)}px;opacity:${c.o.toFixed(2)}"><b>${c.name}</b>${c.sub ? `<span>${c.sub}</span>` : ''}</div>`;
      }
      callSvg.innerHTML = lh;
      callG.innerHTML = ch;

      // the selection strip: a chip per picked part, the detail and clear buttons
      const sel = s.selected || [];
      const sk = (s.live ? 'L' : 'F') + s.cam + '|' + sel.map((x) => x.key).join('|');
      if (sk !== selKey) {
        selKey = sk;
        const gp = s.cam === 'wheel' ? WHEEL_NAME[s.wheel] || ['', ''] : s.cam && CAM_TXT[s.cam] ? CAM_TXT[s.cam] : ['', ''];
        const groupName = tx(gp[0], gp[1]);
        const chips = sel.length > 14 ? [...sel.slice(0, 14).map((x) => `<div class="chip" data-k="${x.key}">${x.name}<u data-rm="${x.key}">✕</u></div>`), `<div class="chip">+${sel.length - 14}</div>`] : sel.map((x) => `<div class="chip" data-k="${x.key}">${x.name}<u data-rm="${x.key}">✕</u></div>`);
        selbar.classList.toggle('on', !!s.live);
        selbar.innerHTML =
          chips.join('') +
          (sel.length ? `<div class="tb" data-detail style="background:${C.red};color:#fff;border-color:${C.red};margin-left:6px">${tx('DETAY', 'DETAIL')} (${sel.length})</div><div class="tb" data-clear>${tx('TEMİZLE', 'CLEAR')}</div>` : '') +
          (s.live ? `<div class="tb" data-group title="${tx('Bu görünümün bütün parçalarını seç', 'Select every part of this view')}">${tx('GRUBU SEÇ', 'SELECT GROUP')}: ${groupName}</div>` : '');
      }
      // the card: what the clicked part is for, and its number
      const info = s.info || null;
      const key = info ? info.key : null;
      if (key !== cardKey) {
        cardKey = key;
        card.classList.toggle('on', !!info);
        if (info) {
          cardNm.innerHTML = info.name;
          cardPn.innerHTML = info.pn ? `${tx('PARÇA NO', 'PART NO')} <b>${info.pn}</b>` : `${tx('PARÇA NO', 'PART NO')} <b>${tx("EPC'den şasi numarasıyla doğrulayın", 'check the EPC with your VIN')}</b>`;
          cardTr.textContent = info.p || '';
          cardEn.textContent = '';
        }
      }
      // the maintenance job's strip: the row, the step's caption in both languages, the progress, the transport
      const pr = s.proc || null;
      proc.classList.toggle('on', !!pr);
      selwrap.classList.toggle('job', !!pr); // the job strip stands in for the part card while a job plays
      if (pr) {
        const pk = `${pr.key}|${pr.i}|${pr.playing ? 1 : 0}|${pr.done ? 1 : 0}|${pr.tr}`;
        if (pr.key !== procJob) {
          // one chip per step: click to jump; the bar scrubs
          procJob = pr.key;
          procSt.innerHTML = (pr.labels || []).map((l, k) => `<i data-proc="goto" data-i="${k}" title="${String(l).replace(/"/g, '&quot;')}">${k + 1}</i>`).join('');
        }
        if (pk !== procKey) {
          procKey = pk;
          [...procSt.children].forEach((c, k) => {
            c.classList.toggle('on', k === pr.i);
            c.classList.toggle('done', k < pr.i);
          });
          procW.textContent = `${tx('İŞLEM', 'JOB')} · ${pr.when}`;
          procT.textContent = pr.title;
          procN.textContent = `${tx('ADIM', 'STEP')} ${pr.i + 1} / ${pr.n}`;
          const cap = ps({tr: pr.tr, en: pr.en});
          procS.textContent = cap.p;
          procO.textContent = cap.s;
          procP.textContent = pr.done ? `✓ ${tx('BİTTİ', 'DONE')}` : pr.playing ? '❚❚' : '▶';
        }
        procBar.style.width = `${(((pr.i + pr.u) / pr.n) * 100).toFixed(1)}%`;
      } else procKey = procJob = '';
      // the hover chip near the pointer
      if (s.hover) {
        hov.style.display = 'block';
        hov.style.left = `${s.hover.x.toFixed(0)}px`;
        hov.style.top = `${s.hover.y.toFixed(0)}px`;
        hov.innerHTML = s.hover.name;
      } else hov.style.display = 'none';
      pointer(s.cursor);
    },
    pointer,
  };
}
