// The phone console: the page's state drawn in CSS pixels over the stage, which covers the whole screen (the 1600 x
// 900 console is hidden on a phone). A top bar with the title, the speed / rpm / gear readout, the tour chip, the
// language switch and a close; a bottom bar with three tabs: KAMERA (the views and the wheel ends), GÖRÜNÜM (the
// cutaway and the overlays) and SÜRÜCÜ (auto / manual, pause, restart, the timeline or the throttle, the playback
// speed, the gears, range, hubs and ignition); the part card on the right with DETAY; the callouts scaled from the
// stage. The chrome starts hidden: a tap on empty road shows or hides it, a tap on a part shows it with the card. In
// portrait a full-screen note with a turning phone asks for landscape. update(s) takes the same state the console
// gets; build() again after a language change.
import {CAM_TXT, CAMS, CUT_TXT, CUTS, HUB_TXT, IGN_TXT, OV_TXT, OVERLAYS, WHEEL_TXT, WHEELS} from './console.js';
import {I18N, ps, tx} from './i18n.js';
import {GEARS, RANGES, RPM_MAX} from './kin.js';
import {WIPER_MODES, WIPER_TXT} from './wiper.js';
import {FAN_MODES, FAN_TXT, TEMP_MODES, TEMP_TXT, HMODES, HMODE_TXT, INLETS, INLET_TXT} from './heater.js';
import {LIGHT_MODES, LIGHT_TXT, BEAM_TXT, TURN_TXT} from './lights.js';
import {MAINT, MAINT_ROWS} from './maintenance.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const el = (h) => {
  const d = document.createElement('div');
  d.innerHTML = h.trim();
  return d.firstElementChild;
};
const fmt = (n) => Number(n).toLocaleString('en-US', {maximumFractionDigits: 0});
const mmss = (s) => `00:${String(Math.floor(Math.max(0, s))).padStart(2, '0')}`;
const SAFE_X = 'padding-left:calc(10px + env(safe-area-inset-left));padding-right:calc(10px + env(safe-area-inset-right))';

export const MOBILE_CSS = `
.mchrome{position:fixed;inset:0;pointer-events:none;z-index:70;display:none;font-family:Inter,system-ui,sans-serif;color:#16181b;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
body.phone .mchrome{display:block}
body.phone .ui{display:none!important}
.mtop,.mbot,.mcard{transition:opacity .25s,transform .25s,visibility .25s}
.mchrome:not(.on) .mtop{opacity:0;visibility:hidden;transform:translateY(-100%)}
.mchrome:not(.on) .mbot{opacity:0;visibility:hidden;transform:translateY(100%)}
.mchrome:not(.on) .mcard{opacity:0;visibility:hidden;transform:translateX(16px)}
.mtop{position:absolute;left:0;right:0;top:0;height:46px;display:flex;align-items:center;gap:10px;${SAFE_X};background:rgba(248,248,249,.94);border-bottom:1px solid #e1e3e6;pointer-events:auto}
.mttl{display:flex;flex-direction:column;line-height:1.1;white-space:nowrap}
.mttl b{font-size:13px;font-weight:700;letter-spacing:-.1px}
.mttl b i{font-style:normal;color:#d6182b}
.mttl span{font-size:7.2px;font-weight:600;letter-spacing:1.2px;color:#8b8f95;text-transform:uppercase;margin-top:3px}
.mrd{display:flex;align-items:baseline;gap:4px;margin-left:10px;white-space:nowrap}
.mrd b{font-size:22px;font-weight:800;letter-spacing:-1px;line-height:1}
.mrd b.red{color:#d6182b}
.mrd i{font-style:normal;font-size:7.2px;font-weight:600;letter-spacing:1px;color:#8b8f95;text-transform:uppercase;margin-right:9px}
.mact{margin-left:auto;display:flex;align-items:center;gap:7px}
.mbtn{height:30px;min-width:30px;padding:0 10px;display:flex;align-items:center;justify-content:center;gap:5px;border:1px solid #e1e3e6;background:#fff;color:#16181b;font-size:9.5px;font-weight:600;letter-spacing:.9px;text-transform:uppercase;white-space:nowrap;cursor:pointer;pointer-events:auto;flex:none;box-sizing:border-box}
.mbtn.on{background:#16181b;color:#fff;border-color:#16181b}
.mbtn.red.on{background:#d6182b;border-color:#d6182b}
.mbtn.green.on{background:#2fa36b;border-color:#2fa36b}
.mbtn.dis{opacity:.4}
.mtour i{display:block;width:6px;height:6px;border-radius:50%;background:#c9ccd0}
.mtour.on{background:#fff;color:#16181b;border-color:#e1e3e6}
.mtour.on i{background:#d6182b;animation:blink 1.2s steps(2) infinite}
.mlang{display:flex;border:1px solid #e1e3e6;background:#fff;pointer-events:auto;cursor:pointer}
.mlang span{padding:0 9px;height:28px;display:flex;align-items:center;font-size:10px;font-weight:700;letter-spacing:1.2px}
.mlang span.on{background:#16181b;color:#fff}
.mbot{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;background:rgba(248,248,249,.94);border-top:1px solid #e1e3e6;padding-bottom:env(safe-area-inset-bottom);pointer-events:auto}
.mstrip,.mrow{display:flex;align-items:center;gap:5px;height:42px;${SAFE_X};overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;flex:none}
.mstrip::-webkit-scrollbar,.mrow::-webkit-scrollbar{display:none}
.mrow{height:40px}
.mrow+.mrow{border-top:1px solid #eef0f2}
.mdrv{display:flex;flex-direction:column}
.lb{font-size:7.2px;font-weight:600;letter-spacing:1.2px;color:#8b8f95;text-transform:uppercase;white-space:nowrap;margin:0 2px 0 4px;flex:none}
.sep{width:1px;height:22px;background:#e1e3e6;flex:none;margin:0 4px}
.mtabs{display:flex;height:34px;border-top:1px solid #e1e3e6;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}
.mtabs span{flex:1;display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#8b8f95;border-right:1px solid #e1e3e6;cursor:pointer}
.mtabs span:last-child{border-right:0}
.mtabs span.on{color:#16181b;box-shadow:inset 0 2px 0 #d6182b}
.msl{position:relative;height:30px;flex:1 0 110px;min-width:110px;max-width:260px;touch-action:none;pointer-events:auto;cursor:ew-resize}
.msl i{position:absolute;left:8px;right:8px;top:14px;height:2px;background:#e1e3e6}
.msl em{position:absolute;left:8px;top:14px;height:2px;background:#d6182b}
.msl b{position:absolute;top:8px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#fff;border:2px solid #d6182b;box-sizing:border-box}
.mtime{font-family:'JetBrains Mono',monospace;font-size:9px;color:#8b8f95;white-space:nowrap;flex:none}
.mphase{font-size:11px;font-weight:700;color:#d6182b;white-space:nowrap;flex:none;max-width:150px;overflow:hidden;text-overflow:ellipsis;margin-left:4px}
.mcard{position:absolute;right:calc(8px + env(safe-area-inset-right));top:54px;width:min(300px,42vw);max-height:calc(100% - 150px);background:rgba(250,250,251,.97);border:1px solid #e1e3e6;border-left:3px solid #d6182b;box-shadow:0 2px 10px rgba(20,22,26,.1);padding:10px 12px;display:none;flex-direction:column;pointer-events:auto;box-sizing:border-box}
.mcard.on{display:flex}
.mcard .nm{font-size:13px;font-weight:700;line-height:1.2}
.mcard .pno{margin-top:4px;font-size:8.5px;font-weight:600;letter-spacing:.8px;color:#d6182b;text-transform:uppercase}
.mcard .pno b{color:#16181b;font-family:'JetBrains Mono',monospace;font-weight:600;letter-spacing:.2px;text-transform:none}
.mcard .tr{margin-top:6px;font-size:10.5px;line-height:1.45;overflow-y:auto;min-height:0;-webkit-overflow-scrolling:touch}
.mcard .cnt{font-size:7.8px;letter-spacing:1px;color:#8b8f95;text-transform:uppercase;margin-top:7px}
.mcard .acts{display:flex;gap:5px;margin-top:7px;flex-wrap:wrap}
.mcard .acts .mbtn{height:26px;font-size:8.5px;padding:0 8px}
.mcard.job .tr,.mcard.job .cnt{display:none}
.mproc{display:none;flex-direction:column;margin-top:7px;border-top:1px solid #eef0f2;padding-top:6px;flex:none}
.mproc.on{display:flex}
.mproc .pw{font-size:7.6px;font-weight:600;letter-spacing:1.2px;color:#d6182b;text-transform:uppercase}
.mproc .ps{margin-top:3px;font-size:11px;line-height:1.4;font-weight:600;max-height:30vh;overflow-y:auto}
.mproc .pbar{margin-top:5px;height:6px;background:#e6e7e9;cursor:pointer}
.mproc .pbar i{display:block;height:6px;background:#d6182b;width:0;pointer-events:none}
.mproc .mst{display:flex;flex-wrap:wrap;gap:3px;margin-top:5px}
.mproc .mst i{font-style:normal;font-family:'JetBrains Mono',monospace;font-size:8.5px;min-width:20px;height:18px;padding:0 3px;display:flex;align-items:center;justify-content:center;border:1px solid #e1e3e6;background:#fff;color:#8b8f95;cursor:pointer;box-sizing:border-box}
.mproc .mst i.done{border-color:#16181b;color:#16181b}
.mproc .mst i.on{background:#d6182b;border-color:#d6182b;color:#fff}
.mproc .acts{margin-top:6px}
.mrows .mbtn{text-transform:none;letter-spacing:.2px;font-size:9px;max-width:230px;overflow:hidden;text-overflow:ellipsis;display:block;line-height:30px}
.mrows .mbtn i{font-style:normal;color:#8b8f95;font-family:'JetBrains Mono',monospace;font-size:8px;margin-right:4px}
.mrows .mbtn.on i{color:rgba(255,255,255,.7)}
.mcall{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mcallg{position:absolute;inset:0}
.mcallg div{position:absolute;white-space:nowrap;text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 4px #fff,0 0 6px rgba(255,255,255,.9)}
.mcallg b{display:block;font-size:10px;font-weight:600}
.mhint{position:absolute;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:7px 14px;background:rgba(22,24,27,.86);color:#fff;font-size:10px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;white-space:nowrap;opacity:0;transition:opacity .4s}
.mhint.on{opacity:1}
.rot{position:fixed;inset:0;z-index:300;background:#eceef0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;font-family:Inter,system-ui,sans-serif;color:#16181b;-webkit-user-select:none;user-select:none}
body.portrait .rot{display:flex}
.rot .dev{transform-origin:60px 63px;animation:rotph 2.8s ease-in-out infinite}
@keyframes rotph{0%,16%{transform:rotate(0)}44%,72%{transform:rotate(90deg)}100%{transform:rotate(0)}}
.rot b{font-size:15px;font-weight:700;letter-spacing:-.1px}
.rot span{display:block;margin-top:6px;font-size:8.6px;font-weight:600;letter-spacing:1.4px;color:#8b8f95;text-transform:uppercase}
.rot .ttl{font-size:9px;font-weight:600;letter-spacing:1.6px;color:#8b8f95;text-transform:uppercase}
.rot .ttl i{display:block;width:34px;height:3px;background:#d6182b;margin:0 auto 10px}
`;

/**
 * act: what the chrome does to the page — touch(), setView(k), setWheel(k), setCut(k), toggleOv(k), pause(),
 * restart(), autoToggle(), sound(), shiftTo(g), setRange(r), setHubs(h), setIgn(k), throttle(k), scrub(k), cyclePlay(),
 * setLang(l), tour(), detail(), group(), remove(key), clear(), hide().
 */
export function createMobile(act) {
  const root = el(`<div class="mchrome"></div>`);
  const rot = el(`<div class="rot"></div>`);
  document.body.append(root, rot);
  let visible = false;
  let tab = 'cam';
  let view = {x: 0, y: 0, s: 1}; // where the 1600 x 900 stage sits in CSS pixels
  let hinted = false;
  let hintT = 0;
  let info = null;
  const N = {}; // the live nodes by data-n
  let s_ = {}; // the last state (the strip's click handlers read the job)
  let mJob = '';
  let mStep = -1;
  const chips = {}; // group → key → node
  const toCss = (x, y) => [view.x + x * view.s, view.y + y * view.s];
  const meas = document.createElement('canvas').getContext('2d');
  const widths = new Map();
  const textW = (t) => {
    if (!widths.has(t)) {
      meas.font = '600 10px Inter, system-ui, sans-serif';
      widths.set(t, meas.measureText(t).width);
    }
    return widths.get(t);
  };
  const set = (n, v) => {
    if (n && n._v !== v) {
      n._v = v;
      n.textContent = v;
    }
  };
  const html = (n, v) => {
    if (n && n._v !== v) {
      n._v = v;
      n.innerHTML = v;
    }
  };
  const on = (n, b, cls = 'on') => n && n.classList.toggle(cls, !!b);
  const knob = (n, k) => {
    if (!n) return;
    const v = clamp(k, 0, 1).toFixed(4);
    if (n._v === v) return;
    n._v = v;
    n.children[1].style.width = `calc(${v} * (100% - 16px))`;
    n.children[2].style.left = `calc(8px + ${v} * (100% - 16px))`;
  };
  const slider = (n, onK) => {
    const at = (e) => {
      const r = n.getBoundingClientRect();
      return clamp((e.clientX - r.left - 8) / Math.max(1, r.width - 16), 0, 1);
    };
    n.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      try {
        n.setPointerCapture(e.pointerId);
      } catch {}
      act.touch();
      onK(at(e));
      const mv = (ev) => {
        act.touch();
        onK(at(ev));
      };
      const up = () => {
        n.removeEventListener('pointermove', mv);
        n.removeEventListener('pointerup', up);
        n.removeEventListener('pointercancel', up);
      };
      n.addEventListener('pointermove', mv);
      n.addEventListener('pointerup', up);
      n.addEventListener('pointercancel', up);
    });
  };
  const setTab = (t) => {
    tab = t;
    for (const n of root.querySelectorAll('[data-tab]')) n.style.display = n.dataset.tab === tab ? '' : 'none';
    for (const n of root.querySelectorAll('[data-t]')) n.classList.toggle('on', n.dataset.t === tab);
  };

  const T = (pair) => tx(pair[0], pair[1]);
  const chip = (g, k, t, cls = '') => `<div class="mbtn ${cls}" data-g="${g}" data-k="${k}">${t}</div>`;
  const build = () => {
    for (const k in N) delete N[k];
    for (const k in chips) delete chips[k];
    root.innerHTML = `
      <svg class="mcall" data-n="call"></svg>
      <div class="mcallg" data-n="callg"></div>
      <div class="mtop">
        <div class="mttl"><b>Hilux LN106 <i>·</i> ${tx('Aktarma Organları', 'Drivetrain')}</b><span>${tx('TOYOTA 3L 2.8 DİZEL · G52 · 2 KADEMELİ TRANSFER · 4×4', 'TOYOTA 3L 2.8 DIESEL · G52 · 2-SPEED TRANSFER · 4×4')}</span></div>
        <div class="mrd"><b class="red" data-n="kmh">0</b><i>${tx('KM/SA', 'KM/H')}</i><b data-n="rpm">0</b><i>${tx('D/DK', 'RPM')}</i><b data-n="gear">N</b><i data-n="range">2H</i></div>
        <div class="mact">
          <div class="mbtn mtour" data-a="tour"><i></i><span data-n="tour"></span></div>
          <div class="mlang"><span class="${I18N.lang === 'tr' ? 'on' : ''}" data-l="tr">TR</span><span class="${I18N.lang === 'en' ? 'on' : ''}" data-l="en">EN</span></div>
          <div class="mbtn" data-a="hide" title="${tx('Arayüzü gizle', 'Hide the controls')}">✕</div>
        </div>
      </div>
      <div class="mcard" data-n="card">
        <div class="nm" data-n="nm"></div><div class="pno" data-n="pno"></div><div class="tr" data-n="tr"></div><div class="cnt" data-n="cnt"></div>
        <div class="mproc" data-n="mproc"><span class="pw" data-n="pw"></span><div class="mst" data-n="mst"></div><div class="ps" data-n="ps"></div><div class="pbar" data-n="pbarBox"><i data-n="pbar"></i></div><div class="acts"><div class="mbtn" data-a="pprev">◀</div><div class="mbtn" data-a="ppause" data-n="ppause">❚❚</div><div class="mbtn" data-a="pnext">▶</div><div class="mbtn" data-a="preplay">↻ ${tx('BAŞTAN', 'REPLAY')}</div></div></div>
        <div class="acts"><div class="mbtn red on" data-a="detail" data-n="det"></div><div class="mbtn" data-a="group">${tx('GRUBU SEÇ', 'SELECT GROUP')}</div><div class="mbtn" data-a="remove">${tx('ÇIKAR', 'REMOVE')}</div><div class="mbtn" data-a="clear">${tx('TEMİZLE', 'CLEAR')}</div></div>
      </div>
      <div class="mbot">
        <div class="mstrip" data-tab="cam"><span class="lb">${tx('KAMERA', 'CAMERA')}</span>${CAMS.map((k) => chip('cam', k, T(CAM_TXT[k]))).join('')}<span class="sep"></span><span class="lb">${tx('TEKER UCU', 'WHEEL END')}</span>${WHEELS.map((k) => chip('wheel', k, T(WHEEL_TXT[k]), 'red')).join('')}</div>
        <div class="mstrip mrows" data-tab="cam" data-n="mrows"><span class="lb">${tx('BAKIM · İŞİ İZLE', 'SERVICE · WATCH THE JOB')}</span>${MAINT_ROWS.map((k, i) => chip('maint', k, `<i>${String(i + 1).padStart(2, '0')}</i>${T(MAINT[k].row)}`, 'red')).join('')}</div>
        <div class="mstrip" data-tab="look"><span class="lb">${tx('KESİT', 'CUTAWAY')}</span>${CUTS.map((k) => chip('cut', k, T(CUT_TXT[k]))).join('')}<span class="sep"></span><span class="lb">${tx('KATMANLAR', 'OVERLAYS')}</span>${OVERLAYS.filter((k) => k !== 'charts')
          .map((k) => chip('ov', k, T(OV_TXT[k]), 'red'))
          .join('')}</div>
        <div class="mdrv" data-tab="drv">
          <div class="mrow"><div class="mbtn red" data-a="auto" data-n="auto"></div><div class="mbtn" data-a="pause" data-n="pause"></div><div class="mbtn" data-a="restart">⟲ ${tx('BAŞA', 'RESTART')}</div><div class="mbtn" data-a="bump">${tx('TÜMSEK', 'BUMP')}</div><div class="mbtn" data-a="bumpL">${tx('SOL TEKER', 'LEFT WHEEL')}</div><div class="mbtn" data-a="bumpR">${tx('SAĞ TEKER', 'RIGHT WHEEL')}</div><div class="mbtn" data-a="load" data-n="load">${tx('YÜK', 'LOAD')}: ${tx('BOŞ', 'EMPTY')}</div><div class="mbtn" data-a="gain" data-n="gain">${tx('YAY', 'SPRING')} ×1</div><div class="mbtn" data-a="sound" data-n="snd">♪ ${tx('SES', 'SOUND')}</div><div class="mphase" data-n="phase"></div><div class="msl" data-n="tl"><i></i><em></em><b></b></div><div class="mtime" data-n="time"></div><div class="msl" data-n="thr"><i></i><em></em><b></b></div><div class="mtime" data-n="thrv"></div><div class="mbtn" data-a="play" data-n="play" title="${tx('Oynatma hızı', 'Playback speed')}"></div></div>
          <div class="mrow"><span class="lb">${tx('VİTES', 'GEAR')}</span>${GEARS.map((g) => chip('gear', g, g)).join('')}<span class="sep"></span><span class="lb">${tx('ARALIK', 'RANGE')}</span>${RANGES.map((r) => chip('range', r, r)).join('')}<span class="sep"></span><span class="lb">${tx('ÖN POYRA', 'FRONT HUBS')}</span>${['FREE', 'LOCK']
            .map((h) => chip('hub', h, T(HUB_TXT[h])))
            .join('')}<span class="sep"></span><span class="lb">${tx('KONTAK', 'IGNITION')}</span>${['LOCK', 'ON', 'START'].map((k) => chip('ign', k, T(IGN_TXT[k]), k === 'START' ? 'red' : k === 'ON' ? 'green' : '')).join('')}<span class="sep"></span><span class="lb">${tx('DÖNÜŞ', 'STEER')}</span>${[['L', 'SOL', 'LEFT'], ['C', 'DÜZ', 'STRAIGHT'], ['R', 'SAĞ', 'RIGHT']].map(([k, a, b]) => chip('steer', k, tx(a, b))).join('')}<span class="sep"></span><span class="lb">${tx('SİLECEK', 'WIPER')}</span>${WIPER_MODES.map((k) => chip('wiper', k, T(WIPER_TXT[k]))).join('')}${chip('wash', 'W', tx('YIKA', 'WASH'), 'red')}<span class="sep"></span><span class="lb">${tx('FAR', 'LIGHTS')}</span>${LIGHT_MODES.map((k) => chip('light', k, T(LIGHT_TXT[k]))).join('')}${['LO', 'HI'].map((k) => chip('beam', k, T(BEAM_TXT[k]))).join('')}${chip('flash', 'F', T(TURN_TXT.FLASH))}<span class="sep"></span><span class="lb">${tx('SİNYAL', 'SIGNAL')}</span>${['L', 'OFF', 'R'].map((k) => chip('turn', k, T(TURN_TXT[k]))).join('')}${chip('hazard', 'H', T(TURN_TXT.HAZARD), 'red')}<div class="mbtn red" data-m="horn" data-n="horn">${tx('KORNA', 'HORN')}</div><span class="sep"></span><span class="lb">${tx('KALORİFER', 'HEATER')}</span>${FAN_MODES.map((k) => chip('fan', k, T(FAN_TXT[k]))).join('')}${TEMP_MODES.map((k) => chip('temp', k, T(TEMP_TXT[k]))).join('')}${HMODES.map((k) => chip('hmode', k, T(HMODE_TXT[k]))).join('')}${INLETS.map((k) => chip('inlet', k, T(INLET_TXT[k]))).join('')}<span class="sep"></span><span class="lb">${tx('DEBRİYAJ', 'CLUTCH')}</span><span class="mtime" data-n="clutch"></span></div>
        </div>
        <div class="mtabs"><span data-t="cam">${tx('KAMERA', 'CAMERA')}</span><span data-t="look">${tx('GÖRÜNÜM', 'LOOK')}</span><span data-t="drv">${tx('SÜRÜCÜ', 'DRIVER')}</span></div>
      </div>
      <div class="mhint" data-n="hint"></div>`;
    rot.innerHTML = `
      <div class="ttl"><i></i>Hilux LN106 · ${tx('AKTARMA ORGANLARI', 'DRIVETRAIN')}</div>
      <svg viewBox="0 0 120 120" width="132" height="132" aria-hidden="true">
        <path d="M60 12 A48 48 0 0 1 108 60" fill="none" stroke="#d6182b" stroke-width="3" stroke-linecap="round"/>
        <path d="M100 47 L108 60 L95 63" fill="none" stroke="#d6182b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="dev"><rect x="41" y="30" width="38" height="66" rx="6" fill="#fff" stroke="#16181b" stroke-width="3"/><rect x="45" y="40" width="30" height="44" fill="#eceef0"/><circle cx="60" cy="90" r="2.4" fill="#16181b"/><rect x="54" y="34.5" width="12" height="2" rx="1" fill="#16181b"/></g>
      </svg>
      <div><b>${tx('Telefonu yan çevirin', 'Turn your phone sideways')}</b><span>${tx('SİMÜLATÖR YATAY EKRANDA ÇALIŞIR', 'THE SIMULATOR RUNS IN LANDSCAPE')}</span></div>`;
    for (const n of root.querySelectorAll('[data-n]')) N[n.dataset.n] = n;
    for (const n of root.querySelectorAll('[data-g]')) (chips[n.dataset.g] ||= {})[n.dataset.k] = n;
    slider(N.tl, act.scrub);
    slider(N.thr, act.throttle);
    root.classList.toggle('on', visible);
    setTab(tab);
  };
  build();

  // ------------------------------------------------------------ taps
  const GROUP = {
    cam: (k) => act.setView(k),
    wheel: (k) => act.setWheel(k),
    cut: (k) => act.setCut(k),
    ov: (k) => act.toggleOv(k),
    gear: (k) => act.shiftTo(k === 'R' || k === 'N' ? k : Number(k)),
    range: (k) => act.setRange(k),
    hub: (k) => act.setHubs(k),
    ign: (k) => act.setIgn(k),
    steer: (k) => act.setSteer(k === 'L' ? -1 : k === 'R' ? 1 : 0),
    wiper: (k) => act.setWiper(k),
    wash: () => act.wash(),
    fan: (k) => act.setFan(k),
    temp: (k) => act.setTemp(k),
    hmode: (k) => act.setHMode(k),
    inlet: (k) => act.setInlet(k),
    light: (k) => act.setLight(k),
    beam: (k) => act.setBeam(k),
    flash: () => act.flash(),
    turn: (k) => act.setTurn(k),
    hazard: () => act.setHazard(),
    maint: (k) => act.maint(k),
  };
  const ACTION = {
    tour: () => act.tour(),
    hide: () => act.hide(),
    detail: () => act.detail(),
    group: () => act.group(),
    remove: () => info && act.remove(info.key),
    clear: () => act.clear(),
    auto: () => act.autoToggle(),
    pause: () => act.pause(),
    bump: () => act.bump(),
    bumpL: () => act.bumpL(),
    bumpR: () => act.bumpR(),
    load: () => act.load(),
    gain: () => act.suspGain(),
    restart: () => act.restart(),
    play: () => act.cyclePlay(),
    sound: () => act.sound(),
    pprev: () => act.procPrev(),
    pnext: () => act.procNext(),
    ppause: () => act.procPause(),
    preplay: () => act.procReplay(),
  };
  root.addEventListener('pointerdown', (e) => {
    act.touch();
    const h = e.target.closest('[data-m="horn"]'); // the horn chip: held while the finger is down
    if (h) {
      act.setHorn(true);
      try {
        h.setPointerCapture(e.pointerId); // the release reaches the chip even if the finger slides off it
      } catch (_) {}
    }
  });
  for (const ev of ['pointerup', 'pointercancel']) root.addEventListener(ev, (e) => {
    if (e.target.closest('[data-m="horn"]')) act.setHorn(false);
  });
  root.addEventListener('click', (e) => {
    const g = e.target.closest('[data-g]');
    if (g) {
      GROUP[g.dataset.g](g.dataset.k);
      return;
    }
    const st = e.target.closest('[data-st]');
    if (st) {
      act.procGoto(Number(st.dataset.st));
      return;
    }
    const bar = e.target.closest('[data-n="pbarBox"]');
    if (bar && s_.proc) {
      const r = bar.getBoundingClientRect();
      const n = s_.proc.n;
      const x = Math.max(0, Math.min(n - 1e-4, ((e.clientX - r.left) / Math.max(1, r.width)) * n));
      act.procSeek(Math.floor(x), x - Math.floor(x));
      return;
    }
    const a = e.target.closest('[data-a]');
    if (a) {
      ACTION[a.dataset.a]();
      return;
    }
    const l = e.target.closest('[data-l]');
    if (l) {
      act.setLang(l.dataset.l);
      return;
    }
    const t = e.target.closest('[data-t]');
    if (t) setTab(t.dataset.t);
  });

  const hint = (msg) => {
    if (!N.hint) return;
    N.hint.textContent = msg;
    N.hint.classList.add('on');
    clearTimeout(hintT);
    hintT = setTimeout(() => N.hint.classList.remove('on'), 3400);
  };
  const setVisible = (v) => {
    visible = v;
    root.classList.toggle('on', v);
  };
  /** v: the stage's box in CSS pixels {x, y, s}; mobile: the page is in phone mode */
  const layout = (v, mobile) => {
    view = v;
    if (mobile && innerWidth > innerHeight && !hinted) {
      hinted = true;
      hint(tx('KONTROLLER İÇİN DOKUN', 'TAP FOR THE CONTROLS'));
    }
  };

  // ------------------------------------------------------------ the frame: the console's state, x: {tour}
  const update = (s, x) => {
    s_ = s;
    set(N.kmh, String(Math.round(Math.abs(s.kmh))));
    set(N.rpm, fmt(Math.round(s.rpm)));
    set(N.gear, String(s.gear));
    set(N.range, s.range);
    on(N.tour.parentNode, x.tour);
    set(N.tour, x.tour ? tx('OTOMATİK TUR · DEVRAL', 'AUTO TOUR · TAKE OVER') : tx('TURA DÖN', 'RESUME TOUR'));
    if (visible) {
      for (const k in chips.cam) on(chips.cam[k], s.cam === k);
      if (N.mrows) N.mrows.style.display = tab === 'cam' && s.cam === 'maintenance' ? '' : 'none';
      for (const k in chips.maint) on(chips.maint[k], s.proc && s.proc.key === k);
      for (const k in chips.wheel) on(chips.wheel[k], s.cam === 'wheel' && s.wheel === k);
      for (const k in chips.cut) on(chips.cut[k], s.cut === k);
      for (const k in chips.ov) on(chips.ov[k], s.overlays[k]);
      if (tab === 'drv') {
        for (const k in chips.gear) on(chips.gear[k], String(s.gear) === k);
        for (const k in chips.range) on(chips.range[k], s.range === k);
        on(chips.range['4L'], s.lowBlocked, 'dis');
        for (const k in chips.hub) on(chips.hub[k], s.hubs === k);
        for (const k in chips.ign) on(chips.ign[k], s.ign === k);
        on(chips.ign.ON, s.engineOn, 'green');
        const sk = s.steer < -0.5 ? 'L' : s.steer > 0.5 ? 'R' : 'C';
        for (const k in chips.steer) on(chips.steer[k], sk === k);
        for (const k in chips.wiper) on(chips.wiper[k], (s.wiper ?? 'OFF') === k);
        on(chips.wash.W, !!(s.wip && s.wip.washing));
        for (const k in chips.light) on(chips.light[k], (s.light ?? 'OFF') === k);
        for (const k in chips.beam) on(chips.beam[k], (s.beam ?? 'LO') === k);
        on(chips.flash.F, !!(s.lt && s.lt.flash));
        for (const k in chips.turn) on(chips.turn[k], (s.turn ?? 'OFF') === k);
        on(chips.hazard.H, !!s.hazard, 'red');
        on(N.horn, !!(s.lt && s.lt.horn));
        for (const k in chips.fan) on(chips.fan[k], (s.fan ?? 'OFF') === k);
        for (const k in chips.temp) on(chips.temp[k], (s.temp ?? 'HOT') === k);
        for (const k in chips.hmode) on(chips.hmode[k], (s.hmode ?? 'FOOTDEF') === k);
        for (const k in chips.inlet) on(chips.inlet[k], (s.inlet ?? 'FRESH') === k);
        set(N.auto, s.auto ? tx('OTOMATİK SÜRÜŞ', 'AUTO DRIVE') : tx('MANUEL SÜRÜŞ', 'MANUAL DRIVING'));
        on(N.auto, s.auto);
        set(N.pause, s.paused ? `▶ ${tx('OYNAT', 'PLAY')}` : `❚❚ ${tx('DURAKLAT', 'PAUSE')}`);
        on(N.snd, !!s.sound);
        if (N.gain) set(N.gain, `${tx('YAY', 'SPRING')} ×${s.suspGain || 1}`);
        if (N.load) {
          const lk = s.loadK || 'empty';
          set(N.load, `${tx('YÜK', 'LOAD')}: ${lk === 'empty' ? tx('BOŞ', 'EMPTY') : lk === 'trailer' ? tx('RÖMORK', 'TRAILER') : `${lk.slice(3)} KG`}`);
          on(N.load, lk !== 'empty');
        }
        set(N.phase, s.auto ? ps(s.phase).p : tx('GAZ: KAYDIRICI', 'THROTTLE: THE SLIDER'));
        const sw = (n, show) => n && (n.style.display = show ? '' : 'none');
        sw(N.tl, s.auto);
        sw(N.time, s.auto);
        sw(N.thr, !s.auto);
        sw(N.thrv, !s.auto);
        if (s.auto) {
          knob(N.tl, s.cycleK);
          set(N.time, `${mmss(s.tau)} / ${mmss(s.dur)}`);
        } else {
          knob(N.thr, s.rpm / RPM_MAX);
          set(N.thrv, `${fmt(Math.round(s.rpm))} ${tx('D/DK', 'RPM')}`);
        }
        set(N.play, s.playText);
        set(N.clutch, s.clutch > 0.98 ? tx('KAVRADI', 'ENGAGED') : s.clutch < 0.02 ? tx('BASILI', 'RELEASED') : tx('KAVRIYOR', 'ENGAGING'));
      }
      // the card: the lit part, its number and what it is for
      info = s.info || null;
      on(N.card, info);
      if (info) {
        html(N.nm, info.name);
        html(N.pno, `${tx('PARÇA NO', 'PART NO')} <b>${info.pn || tx("EPC'den şasi numarasıyla doğrulayın", 'check the EPC with your VIN')}</b>`);
        set(N.tr, info.p || '');
        const n = (s.selected || []).length;
        set(N.cnt, s.live ? `${n} ${tx('PARÇA SEÇİLİ', n > 1 ? 'PARTS SELECTED' : 'PART SELECTED')}` : tx('OTOMATİK TURUN GÖSTERDİĞİ PARÇA', 'THE PART THE TOUR IS SHOWING'));
        set(N.det, `${tx('DETAY', 'DETAIL')} (${n})`);
      }
      // the maintenance job's strip in the card: the step's caption, the progress, the transport
      const pr = s.proc || null;
      if (!pr) mJob = '';
      on(N.mproc, pr);
      root.querySelector('.mcard').classList.toggle('job', !!pr); // the job strip stands in for the long text while a job plays
      if (pr) {
        if (pr.key !== mJob) {
          mJob = pr.key;
          N.mst.innerHTML = (pr.labels || []).map((l, k) => `<i data-st="${k}">${k + 1}</i>`).join('');
        }
        if (pr.i !== mStep) {
          mStep = pr.i;
          [...N.mst.children].forEach((c, k) => {
            c.classList.toggle('on', k === pr.i);
            c.classList.toggle('done', k < pr.i);
          });
        }
        set(N.pw, `${tx('İŞLEM', 'JOB')} ${pr.i + 1} / ${pr.n} · ${pr.when}`);
        set(N.ps, ps({tr: pr.tr, en: pr.en}).p);
        N.pbar.style.width = `${(((pr.i + pr.u) / pr.n) * 100).toFixed(1)}%`;
        set(N.ppause, pr.done ? '✓' : pr.playing ? '❚❚' : '▶');
      }
    }
    // callouts: the stage's labels scaled to the screen, kept on it; the left column ends where its leader starts
    let lh = '';
    let ch = '';
    for (const c of s.callouts || []) {
      if (c.o < 0.02 || !c.at) continue;
      const [ax, ay] = toCss(c.at[0], c.at[1]);
      const [lx0, ly] = toCss(c.label[0], c.label[1]);
      const right = lx0 > ax;
      const tw = textW(c.name);
      const lx = right ? Math.min(lx0, innerWidth - tw - 8) : Math.max(8, lx0 + c.w * view.s - tw);
      const ex = right ? lx - 4 : lx + tw + 4;
      const o = c.o.toFixed(2);
      lh += `<polyline points="${ax.toFixed(1)},${ay.toFixed(1)} ${ex.toFixed(1)},${(ly + 6).toFixed(1)}" fill="none" stroke="#8b8f95" stroke-width=".8" opacity="${o}"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2" fill="#d6182b" opacity="${o}"/>`;
      ch += `<div style="left:${lx.toFixed(1)}px;top:${(ly - 1).toFixed(1)}px;opacity:${o}"><b>${c.name}</b></div>`;
    }
    html(N.call, lh);
    html(N.callg, ch);
  };

  return {root, rot, build, update, layout, setVisible, hint, get visible() {
    return visible;
  }};
}
