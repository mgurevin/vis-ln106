// The LN106 drivetrain as a page you drive: the film's truck, road and console run in real time, in the browser's
// language (TR / EN, switched top right). Left alone it plays the film's script as an auto tour with the operator's
// cursor while the driver runs the drive cycle, looped; a click, drag, wheel or key hands the camera and the looks to
// the visitor. Touching the driver panel switches to manual driving. Any part can be clicked: it lights red, joins
// the selection and gets its card; a whole view's group can be selected at once; DETAY opens the picked parts alone
// in a window of their own. 40 s of quiet hands the page back to the tour. On a phone the stage covers the screen and
// the console gives way to the phone chrome (mobile.js): hidden until a tap, with the detail window full screen; in
// portrait a note asks for landscape.
import * as THREE from 'three';
import {warmComposer} from 'teardown-kit/warm.js';
import {CAMS, createConsole, CUTS, OVERLAYS, WHEELS} from './console.js';
import {createDetail, DETAIL_CSS} from './detail.js';
import {createMobile, MOBILE_CSS} from './mobile.js';
import {anglesAt, camAt, CLOSE, D2R, describe, DURATION, isExploded, makeConsoleFrame, makeCursor, modPartAt, MODS, newAngles, partAt, poseAt, soloFor, ss, stepAngles, VIEW_FN, camTargetAt, viewAt, wheelAt, withFree} from './film.js';
import {I18N, langFromBrowser, rememberLang, setLang, tx} from './i18n.js';
import {cascade, cycleAt, GEARS, PLAY, RANGES, rpmOf, RPM_MAX, SHIFT, SPEC, speedOf, START} from './kin.js';
import {createTruckStage} from './stage.js';
import {WIPER_MODES} from './wiper.js';
import {FAN_MODES, TEMP_MODES, HMODES, INLETS} from './heater.js';
import {LIGHT_MODES} from './lights.js';
import {ELEC_VIEWS, FUSE_KEYS, WIRING_KEYS, isElecKey} from './electrical.js';
import {createSchematic, SCHEM_CSS} from './schematic.js';
import {makeEngineSound} from './sound.js';
import {createProcedures} from './procedure.js';

const W = 1600;
const H = 900;
const IDLE = 40;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
const PLAYS = [1 / 40, 1 / 20, 1 / 10, 1 / 5, 1 / 2, 1];
const playText = (p) => (p >= 1 ? tx('1× HIZ', '1× SPEED') : tx(`1 / ${Math.round(1 / p)} HIZ`, `1 / ${Math.round(1 / p)} SPEED`));
const ALL_SUBS = ['engine', 'clutch', 'pedals', 'steering', 'handbrake', 'fluids', 'exhaust', 'dash', 'wiper', 'lights', 'heater', 'panels', 'gearbox', 'transfer', 'rearProp', 'rearAxle', 'frontProp', 'frontAxle', 'suspension', 'w:FL', 'w:FR', 'w:RL', 'w:RR'];

const CSS = (top) => `
html,body{background:#eceef0;overflow:hidden;overscroll-behavior:none;-webkit-text-size-adjust:100%}
#app{position:absolute!important;inset:auto!important;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
#gl{touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#gl.drag{cursor:grabbing}
.tb,.tb2{pointer-events:auto;cursor:pointer}
.tb:hover,.tb2:hover{filter:brightness(.95)}
.hit{position:absolute;pointer-events:auto;cursor:pointer}
.hit.ew{cursor:ew-resize}
.prow{pointer-events:auto;cursor:pointer}
.prow:hover{color:#d6182b}
.tourchip{position:absolute;left:800px;top:60px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:21px;padding:0 11px;border:1px solid #e1e3e6;background:rgba(255,255,255,.95);color:#16181b;font:600 8.8px Inter,sans-serif;letter-spacing:1.3px;white-space:nowrap;cursor:pointer;pointer-events:auto}
.tourchip i{display:block;width:6px;height:6px;border-radius:50%;background:#d6182b}
.tourchip.on i{animation:blink 1.2s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
${DETAIL_CSS}
${SCHEM_CSS}
${MOBILE_CSS}
`;

export function runLive() {
  setLang(langFromBrowser());
  const applyDocLang = () => {
    document.documentElement.lang = I18N.lang;
    document.title = tx('Hilux LN106 · Aktarma Organları', 'Hilux LN106 · Drivetrain');
  };
  applyDocLang();
  const top = Number(document.body.dataset.top || 0);
  const style = document.createElement('style');
  style.textContent = CSS(top);
  document.head.appendChild(style);
  const app = document.getElementById('app');
  const canvas = document.createElement('canvas');
  canvas.id = 'gl';
  app.appendChild(canvas);
  const st = createTruckStage({canvas});

  // ------------------------------------------------------------ quality tiers
  const TIERS = [
    {samples: 8, ao: true, shadow: 4096, pr: 2},
    {samples: 4, ao: false, shadow: 2048, pr: 1.5},
    {samples: 2, ao: false, shadow: 1024, pr: 1},
  ];
  const coarse = matchMedia('(pointer: coarse)').matches;
  const light = coarse || Math.min(innerWidth, innerHeight) < 700;
  let tier = light ? 2 : 0;
  let scale = 1;
  let detail = null;
  let proc = null; // the maintenance job player (procedure.js): a BAKIM row clicked plays the job step by step
  let schem = null; // the ŞEMA overlay: the electrical system as a line diagram (schematic.js)
  // ------------------------------------------------------------ a phone: the stage covers the screen, the console gives way to the phone chrome
  const Q = new URLSearchParams(location.search);
  const isMobile = () => (Q.has('desktop') ? false : Q.has('mobile') ? true : coarse && Math.min(innerWidth, innerHeight) <= 600);
  const isPortrait = () => innerHeight > innerWidth && (isMobile() || (coarse && innerWidth <= 840));
  let mobile = isMobile();
  let portrait = false;
  let mob = null; // the phone chrome
  let mobUI = false; // the phone chrome shown
  let mview = {x: 0, y: 0, s: 1}; // where the 1600 x 900 stage sits in CSS pixels
  const showChrome = (on) => {
    mobUI = on;
    if (mob) mob.setVisible(on);
  };
  const fit = () => {
    mobile = isMobile();
    portrait = isPortrait();
    document.body.classList.toggle('phone', mobile);
    document.body.classList.toggle('portrait', portrait);
    const h = innerHeight - top;
    // a phone's screen is covered edge to edge (the console is gone); a desktop window boxes the whole stage
    scale = mobile ? Math.max(innerWidth / W, h / H) : Math.min(innerWidth / W, h / H);
    mview = {x: (innerWidth - W * scale) / 2, y: top + (h - H * scale) / 2, s: scale};
    app.style.transform = `translate(${mview.x}px, ${mview.y}px) scale(${scale})`;
    st.resize(W, H, clamp((devicePixelRatio || 1) * scale, 0.75, TIERS[tier].pr));
    if (detail) {
      detail.setMobile(mobile);
      detail.setScale(scale);
    }
    if (mob) mob.layout(mview, mobile);
  };
  // the first tap in landscape asks the phone for full screen (where the browser allows it) and keeps it landscape
  let fsAsked = false;
  const fullscreen = () => {
    if (fsAsked || !mobile || portrait || document.fullscreenElement) return;
    fsAsked = true;
    const d = document.documentElement;
    const fn = d.requestFullscreen || d.webkitRequestFullscreen;
    if (!fn) return;
    Promise.resolve()
      .then(() => fn.call(d, {navigationUI: 'hide'}))
      .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'))
      .catch(() => {});
  };
  addEventListener('pointerup', fullscreen, true);
  const applyTier = () => {
    const {pr, ...q} = TIERS[tier];
    st.setQuality(q);
    fit();
  };
  applyTier();
  addEventListener('resize', fit);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', fit);
  const toStage = (cx, cy) => {
    const r = app.getBoundingClientRect();
    return [(cx - r.left) / scale, (cy - r.top) / scale];
  };

  // ------------------------------------------------------------ state
  let T = 0;
  let view = 'hero';
  let viewAt0 = 0;
  const off = {az: 0, el: 0, k: 1, px: 0, py: 0, pz: 0}; // the visitor's orbit, zoom and pan over the view's own camera
  let camTgt = null; // the camera target the last frame headed to, for the pan and zoom maths
  const cam = {...VIEW_FN.hero(0)};
  let cut = 'solid';
  const look = {glass: 0, explode: 0, body: 1, panels: 0, fade: 0, wide: 1, wexplode: 0, brake: 0, park: 0, flow: 1, eflow: 0, only: 0, lid: 0, mod: Object.fromEntries(Object.keys(MODS).map((k) => [k, 0]))};
  let onlyKeys = WIRING_KEYS; // the set the ghost-fade keeps solid: the TESİSAT view's parts, or the SİGORTA/BLOK views' battery-to-fuses chain
  const ov = {labels: 1, body: 1, frame: 1, isolate: 0, charts: 1, brake: 0, park: 0, flow: 1, schematic: 0};
  let wheel = 'FL'; // the picked wheel end
  let selected = []; // the picked parts, full keys, in the order picked
  let lit = null; // the part the card shows (the last one picked)
  let hover = null; // {key, x, y} under the pointer
  let hidden = false;
  let paused = false;
  let playI = 2;
  let auto = true;
  let tau = 0;
  let ring = {t: -9, x: 0, y: 0};
  // steer: the wheel's target, −1 full left, 0 straight, +1 full right; steerK follows it at the rate a driver turns
  // the wheel, centre to lock in STEER_T seconds
  const drv = {gear: 1, range: '2H', hubs: 'FREE', rpm: 900, rpmTarget: 900, kmh: 0, clutch: 1, shiftT: -9, shiftFrom: null, shiftRpm0: 0, ign: 'ON', engineOn: true, onT: -99, startT: -99, fireT: -99, steer: 0, steerK: 0, wiper: 'OFF', washT: -99, light: 'OFF', beam: 'LO', turn: 'OFF', hazard: false, flashT: -99, horn: false, fan: 'OFF', temp: 'HOT', hmode: 'FOOTDEF', inlet: 'FRESH'};
  const STEER_T = 1.4;
  const snd = makeEngineSound(); // the procedural diesel, off until the visitor turns it on (a gesture must start the audio)
  const sndPrev = {rpm: null};
  let acc = newAngles();
  const playScale = () => PLAYS[playI] * PLAY;
  const pulse = (x, y) => (ring = {t: T, x, y});

  // the selection
  const isSel = (k) => selected.includes(k);
  const toggleSel = (k) => {
    if (isSel(k)) {
      selected = selected.filter((x) => x !== k);
      if (lit === k) lit = selected[selected.length - 1] || null;
    } else {
      selected = [...selected, k];
      lit = k;
    }
    if (detail && detail.open) detail.refresh(selected);
  };
  const clearSel = () => {
    selected = [];
    lit = null;
    if (detail && detail.open) detail.hide();
    if (proc) proc.stop();
  };
  // a maintenance row: the job plays (procedure.js) with its part picked; a row without a procedure just joins the selection
  const startProc = (k) => {
    if (!proc || !proc.start(k)) return toggleSel(k);
    selected = [k];
    lit = k;
    if (detail && detail.open) detail.refresh(selected);
  };
  const groupOf = (v) => (v === 'wheel' ? [`w:${wheel}`] : soloFor(v, wheel) || ALL_SUBS);
  const selectGroup = () => {
    const m = MODS[view];
    selected = m && m.keys ? m.keys.slice() : m && m.sub ? m.list.map(([k]) => m.pre + k) : st.truck.keysOf(groupOf(view));
    lit = selected[0] || null;
    if (detail && detail.open) detail.refresh(selected);
  };
  // the parts list on the right shows one wheel end's or one module's parts by short key
  const listPrefix = () => (view === 'wheel' ? `w:${wheel}:` : MODS[view] ? MODS[view].pre : null);
  const shortParts = () => {
    const pre = listPrefix();
    return pre != null ? selected.filter((k) => k.startsWith(pre)).map((k) => k.slice(pre.length)) : [];
  };
  const wheelPartsMap = () => {
    const m = {};
    for (const k of selected) if (k.startsWith('w:')) (m[k.split(':')[1]] ||= []).push(k.split(':')[2]);
    return m;
  };

  // ------------------------------------------------------------ the tour
  const AP = {on: true, t0: 0, loop: 0};
  let lastInput = 0;
  const startTour = () => {
    AP.on = true;
    AP.t0 = T;
    AP.loop = 0;
    auto = true;
    paused = false;
    playI = 2;
    Object.assign(off, {az: 0, el: 0, k: 1, px: 0, py: 0, pz: 0});
    Object.assign(ov, {labels: 1, body: 1, frame: 1, isolate: 0, charts: 1, brake: 0, park: 0, flow: 1});
    selected = [];
    lit = null;
    if (detail) detail.hide();
    if (proc) proc.stop(true);
    if (mobile) showChrome(false);
  };
  const takeOver = () => {
    lastInput = T;
    if (!AP.on) return;
    AP.on = false;
    const cyc = (T - AP.t0) % DURATION;
    const [t0, v] = viewAt(cyc);
    view = v;
    viewAt0 = T - (cyc - t0);
    tau = cyc;
    wheel = wheelAt(cyc);
    const fp = modPartAt(cyc) || (partAt(cyc) ? `w:${wheel}:${partAt(cyc)}` : null);
    selected = fp ? [fp] : [];
    lit = fp;
  };
  const goManual = () => {
    takeOver();
    if (!auto) return;
    auto = false;
    const d = cycleAt(tau);
    Object.assign(drv, {gear: d.gear, range: d.range, hubs: d.hubs, rpm: d.rpm, rpmTarget: Math.max(SPEC.engine.idle, d.rpm), kmh: d.kmh, clutch: 1, shiftT: -9, shiftFrom: null});
    // the ignition as the cycle left it: the key, the glow timer's start, the cranking and the firing moments
    Object.assign(drv, {ign: d.ign ?? 'ON', engineOn: d.engineOn ?? true, onT: d.ign === 'LOCK' ? T - 99 : T - (tau - START.on), startT: d.crank ? T - (tau - START.crank) : -99, fireT: T - (d.runT ?? 60)});
    if (d.gear !== 'N' && d.clutch < 0.5) drv.rpmTarget = clamp(rpmOf(d.kmh, d.gear, d.range), SPEC.engine.idle, RPM_MAX);
    drv.steerK = d.steer ?? 0;
    drv.wiper = d.wiper ?? 'OFF';
    drv.washT = d.wash ? T : -99;
    drv.fan = d.fan ?? 'OFF';
    drv.temp = d.temp ?? 'HOT';
    drv.hmode = d.hmode ?? 'FOOTDEF';
    drv.inlet = d.inlet ?? 'FRESH';
    drv.light = d.light ?? 'OFF';
    drv.beam = d.beam ?? 'LO';
    drv.turn = d.turn ?? 'OFF';
    drv.hazard = !!d.hazard;
    drv.horn = false; // the pad is released as the hand takes over
    drv.flashT = d.flash ? T : -99;
    drv.steer = Math.abs(drv.steerK) < 0.5 ? 0 : Math.sign(drv.steerK);
    const A = anglesAt(tau, playScale());
    acc = newAngles();
    for (const k in acc) acc[k] = A[k];
  };
  const goAuto = (restart) => {
    takeOver();
    auto = true;
    if (restart) tau = 0;
  };
  addEventListener('pointerdown', (e) => {
    if (e.target.closest('.tourchip') || e.target.closest('.modal')) return;
    // on a phone the drag, pinch, wheel or pick itself takes over; a tap on the road or the chrome does not
    if (mobile && (e.target === canvas || e.target.closest('.mchrome') || e.target.closest('.rot'))) return;
    takeOver();
  });

  // ------------------------------------------------------------ the manual driver
  // the ignition: KAPALI (LOCK) stops the engine, AÇIK (ON) feeds the meter and starts the glow timer, MARŞ (START)
  // cranks for a second at 220 rpm and the engine fires; the key springs back to ON
  const setIgn = (k) => {
    if (k === 'START') {
      if (drv.engineOn || drv.ign === 'START') return;
      if (drv.ign === 'LOCK') drv.onT = T;
      drv.ign = 'START';
      drv.startT = T;
    } else if (k === 'ON') {
      if (drv.ign === 'ON') return;
      if (drv.ign === 'LOCK') drv.onT = T;
      drv.ign = 'ON';
    } else {
      drv.ign = 'LOCK';
      drv.engineOn = false;
    }
  };
  const lowBlocked = () => Math.abs(drv.kmh) > 10;
  const setSteer = (k) => (drv.steer = clamp(k, -1, 1));
  // the wiper lever: its four positions; the washer, a pull on the lever at T (wiper.js runs the pump 1.5 s)
  const setWiper = (k) => (drv.wiper = WIPER_MODES.includes(k) ? k : 'OFF');
  const wash = () => (drv.washT = T);
  // the heater control (heater.js): the fan switch's five positions, the temperature, mode and air inlet levers; a step round each list
  const setFan = (k) => (drv.fan = FAN_MODES.includes(k) ? k : 'OFF');
  const setTemp = (k) => (drv.temp = TEMP_MODES.includes(k) ? k : 'HOT');
  const setHMode = (k) => (drv.hmode = HMODES.includes(k) ? k : 'FOOTDEF');
  const setInlet = (k) => (drv.inlet = INLETS.includes(k) ? k : 'FRESH');
  const stepOf = (list, cur) => list[(list.indexOf(cur) + 1) % list.length];
  // the left stalk: the light switch at its tip, the dimmer, a pull for flash-to-pass at T (lights.js holds the high beams
  // 0.7 s), the turn signal (the same side pressed again cancels), and the hazard switch on the dash
  const setLight = (k) => (drv.light = LIGHT_MODES.includes(k) ? k : 'OFF');
  const setBeam = (k) => (drv.beam = k === 'HI' ? 'HI' : 'LO');
  const flash = () => (drv.flashT = T);
  const setTurn = (k, toggle = false) => (drv.turn = k === 'L' || k === 'R' ? (toggle && drv.turn === k ? 'OFF' : k) : 'OFF');
  const setHazard = (on) => (drv.hazard = on == null ? !drv.hazard : !!on);
  const setHorn = (on) => (drv.horn = !!on); // momentary: held while the button, the key or the chip is down
  const shiftTo = (g) => {
    if (g === drv.gear) return;
    const dirChange = (g === 'R') !== (drv.gear === 'R') && drv.gear !== 'N' && g !== 'N';
    if (dirChange && Math.abs(drv.kmh) > 8) return;
    if (g === 'R' && Math.abs(drv.kmh) > 8) return;
    drv.shiftFrom = drv.gear;
    drv.gear = g;
    drv.shiftT = T;
    drv.shiftRpm0 = drv.rpm;
    drv.clutch = 0;
  };
  const setRange = (r) => {
    if (r === drv.range) return;
    const lowChange = (r === '4L') !== (drv.range === '4L');
    if (lowChange && lowBlocked()) return;
    drv.range = r;
    if (lowChange) {
      drv.shiftFrom = drv.gear;
      drv.shiftT = T;
      drv.shiftRpm0 = drv.rpm;
      drv.clutch = 0;
    }
  };
  const stepDriver = (dt) => {
    const idle = SPEC.engine.idle;
    drv.steerK += clamp(drv.steer - drv.steerK, -dt / STEER_T, dt / STEER_T);
    if (drv.ign === 'START' && T - drv.startT >= 1.0) {
      drv.ign = 'ON';
      drv.engineOn = true;
      drv.fireT = T;
      drv.rpmTarget = Math.max(drv.rpmTarget, idle);
    }
    const crank = drv.ign === 'START';
    const engTarget = drv.engineOn ? drv.rpmTarget : crank ? START.crankRpm : 0; // what the engine itself does: runs, is cranked, or stands
    const sign = drv.gear === 'R' ? -1 : 1;
    const inGear = drv.gear !== 'N';
    const shifting = T < drv.shiftT + SHIFT;
    if (shifting) {
      drv.clutch = 0;
      drv.kmh *= 1 - 0.01 * dt;
      const target = !drv.engineOn ? engTarget : inGear ? clamp(rpmOf(Math.abs(drv.kmh), drv.gear, drv.range), idle, RPM_MAX) : drv.rpmTarget;
      const k = ss(drv.shiftT + 0.05, drv.shiftT + SHIFT, T);
      drv.rpm = drv.shiftRpm0 + (target - drv.shiftRpm0) * k;
      drv.rpmTarget = target;
    } else {
      drv.clutch = Math.min(1, drv.clutch + dt / 0.25);
      if (inGear) {
        drv.rpm += (engTarget - drv.rpm) * (1 - Math.exp(-dt / 0.5));
        drv.kmh = sign * speedOf(drv.rpm, drv.gear, drv.range);
      } else {
        drv.rpm += (engTarget - drv.rpm) * (1 - Math.exp(-dt / 0.35));
        drv.kmh *= Math.exp(-dt / 7);
        if (Math.abs(drv.kmh) < 0.3) drv.kmh = 0;
      }
    }
    return {
      gear: drv.gear,
      range: drv.range,
      hubs: drv.hubs,
      clutch: drv.clutch,
      rpm: drv.rpm,
      kmh: drv.kmh,
      shift: shifting ? {from: drv.shiftFrom, to: drv.gear, k: (T - drv.shiftT) / SHIFT} : null,
      ign: drv.ign,
      engineOn: drv.engineOn,
      crank,
      glow: drv.ign !== 'LOCK' && T - drv.onT < START.glow ? 1 : 0,
      runT: drv.engineOn ? T - drv.fireT : 0,
      steer: drv.steerK,
      wiper: drv.wiper,
      washT: drv.washT,
      fan: drv.fan,
      temp: drv.temp,
      hmode: drv.hmode,
      inlet: drv.inlet,
      light: drv.light,
      beam: drv.beam,
      turn: drv.turn,
      hazard: drv.hazard,
      flashT: drv.flashT,
      horn: drv.horn,
    };
  };

  // ------------------------------------------------------------ picking: what is under the pointer
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitAt = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, st.camera);
    const hits = ray.intersectObjects(st.truck.pickables, false);
    for (const h of hits) {
      const o = h.object;
      let p = o;
      let vis = true;
      while (p) {
        if (!p.visible) vis = false;
        p = p.parent;
      }
      if (!vis) continue;
      const m = o.material;
      if (m.transparent && m.opacity < 0.5) continue;
      return h;
    }
    return null;
  };
  const under = (cx, cy) => hitAt(cx, cy)?.object.userData.part ?? null;
  const setView = (v) => {
    if (proc && v !== 'maintenance') proc.stop();
    view = v;
    viewAt0 = T;
    Object.assign(off, {az: 0, el: 0, k: 1, px: 0, py: 0, pz: 0});
  };
  const setWheel = (w) => {
    wheel = w;
    setView('wheel');
  };
  // a click: a tyre, rim or wheel nuts open that wheel end; any other part joins the selection with its card
  const pickAt = (cx, cy) => {
    const key = under(cx, cy);
    if (!key) return false;
    if (key.startsWith('w:')) {
      const [, wn, k] = key.split(':');
      if (['tyre', 'rim', 'nuts'].includes(k) && view !== 'wheel') {
        setWheel(wn);
        return true;
      }
      wheel = wn;
    }
    toggleSel(key);
    return true;
  };

  // ------------------------------------------------------------ the phone chrome's hands on the page
  const switchLang = (l) => {
    if (!l || l === I18N.lang) return;
    setLang(l);
    rememberLang(l);
    applyDocLang();
    lastInput = T;
    buildUI();
    if (detail && detail.open) detail.refresh(selected);
  };
  // the load presets (kin.js SPEC.load): the key, the bed load and the tongue load in kg
  const LOADS = ['empty', ...SPEC.load.bed.map((kg) => `bed${kg}`), 'trailer'];
  const loadOf = (k) => (!k || k === 'empty' ? {bed: 0, tongue: 0} : k === 'trailer' ? {bed: 0, tongue: SPEC.load.tongue} : {bed: +k.slice(3), tongue: 0});

  const mobAct = {
    touch: () => (lastInput = T),
    setView: (k) => {
      takeOver();
      setView(k);
    },
    setWheel: (k) => {
      takeOver();
      setWheel(k);
    },
    setCut: (k) => {
      takeOver();
      cut = k;
    },
    toggleOv: (k) => {
      takeOver();
      ov[k] = ov[k] ? 0 : 1;
    },
    pause: () => {
      takeOver();
      paused = !paused;
    },
    bump: (side = 'both') => {
      takeOver();
      ov.bumpAt = T; // a road bump under the front axle, then the rear: both wheels, or the left or the right one only
      ov.bumpSide = side;
    },
    bumpL: () => mobAct.bump('L'),
    maint: (k) => {
      takeOver();
      startProc(k);
    },
    procPrev: () => {
      takeOver();
      if (proc) proc.prev();
    },
    procNext: () => {
      takeOver();
      if (proc) proc.next();
    },
    procPause: () => {
      takeOver();
      if (proc) proc.pause();
    },
    procReplay: () => {
      takeOver();
      if (proc) proc.replay();
    },
    procGoto: (i) => {
      takeOver();
      if (proc) proc.goto(i);
    },
    procSeek: (i, u) => {
      takeOver();
      if (proc) proc.seek(i, u);
    },
    procClose: () => {
      takeOver();
      clearSel();
    },
    bumpR: () => mobAct.bump('R'),
    load: (k) => {
      // the load scenarios: empty, a bed load (kg), a trailer's tongue load on the tow ball (kin.js SPEC.load)
      takeOver();
      ov.load = k == null ? LOADS[(LOADS.indexOf(ov.load || 'empty') + 1) % LOADS.length] : k;
    },
    suspGain: () => {
      takeOver();
      ov.suspGain = {1: 2, 2: 3, 3: 1}[ov.suspGain || 1];
    },
    restart: () => goAuto(true),
    autoToggle: () => (auto ? goManual() : goAuto(false)),
    sound: () => snd.toggle(),
    shiftTo: (g) => {
      goManual();
      shiftTo(g);
    },
    setRange: (r) => {
      goManual();
      setRange(r);
    },
    setHubs: (h) => {
      goManual();
      drv.hubs = h;
    },
    setIgn: (k) => {
      goManual();
      setIgn(k);
    },
    setSteer: (k) => {
      goManual();
      setSteer(k);
    },
    setWiper: (k) => {
      goManual();
      setWiper(k);
    },
    wash: () => {
      goManual();
      wash();
    },
    setFan: (k) => {
      goManual();
      setFan(k);
    },
    setTemp: (k) => {
      goManual();
      setTemp(k);
    },
    setHMode: (k) => {
      goManual();
      setHMode(k);
    },
    setInlet: (k) => {
      goManual();
      setInlet(k);
    },
    setLight: (k) => {
      goManual();
      setLight(k);
    },
    setBeam: (k) => {
      goManual();
      setBeam(k);
    },
    flash: () => {
      goManual();
      flash();
    },
    setTurn: (k) => {
      goManual();
      setTurn(k);
    },
    setHazard: () => {
      goManual();
      setHazard();
    },
    setHorn: (on) => {
      if (on) goManual();
      setHorn(on);
    },
    throttle: (k) => {
      goManual();
      drv.rpmTarget = clamp(k * RPM_MAX, SPEC.engine.idle, RPM_MAX);
    },
    scrub: (k) => {
      takeOver();
      if (!auto) goAuto(false);
      tau = k * (DURATION - 0.001);
    },
    cyclePlay: () => {
      takeOver();
      playI = (playI + 1) % PLAYS.length;
    },
    setLang: (l) => switchLang(l),
    tour: () => {
      lastInput = T;
      if (AP.on) takeOver();
      else startTour();
    },
    detail: () => {
      takeOver();
      if (selected.length) detail.show(selected);
    },
    group: () => {
      takeOver();
      selectGroup();
    },
    remove: (k) => {
      takeOver();
      toggleSel(k);
    },
    clear: () => {
      takeOver();
      clearSel();
    },
    hide: () => showChrome(false),
  };

  // ------------------------------------------------------------ the console, built in the page's language and rebuilt on a switch
  let ui;
  let tourCursor;
  let frameConsole;
  let tourChip;
  const buildUI = () => {
    if (ui) ui.root.remove();
    ui = createConsole(app);
    // on a phone the frame's state goes to the phone chrome instead of the console
    const consoleUpdate = ui.update;
    ui.update = (s) => (mobile ? mob.update(s, {tour: AP.on}) : consoleUpdate(s));
    if (mob) mob.build();
    else mob = createMobile(mobAct);
    mob.layout(mview, mobile);
    mob.setVisible(mobUI);
    tourCursor = makeCursor(ui);
    frameConsole = makeConsoleFrame(ui, st);
    tourChip = document.createElement('div');
    tourChip.className = 'tourchip';
    ui.root.appendChild(tourChip);
    tourChip.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      lastInput = T;
      if (AP.on) takeOver();
      else startTour();
    });
    const pulseBtn = (k) => ui.spots[k] && pulse(...ui.spots[k]);
    for (const k of CAMS)
      ui.btn[k].addEventListener('click', () => {
        takeOver();
        pulseBtn(k);
        setView(k);
      });
    for (const k of CUTS)
      ui.btn[k].addEventListener('click', () => {
        takeOver();
        pulseBtn(k);
        cut = k;
      });
    for (const k of OVERLAYS)
      ui.btn[k].addEventListener('click', () => {
        takeOver();
        pulseBtn(k);
        ov[k] = ov[k] ? 0 : 1;
      });
    for (const k of WHEELS)
      ui.btn[k].addEventListener('click', () => {
        takeOver();
        pulseBtn(k);
        setWheel(k);
      });
    ui.btn.pause.addEventListener('click', () => {
      takeOver();
      pulseBtn('pause');
      paused = !paused;
    });
    ui.btn.restart.addEventListener('click', () => {
      pulseBtn('restart');
      goAuto(true);
    });
    ui.btn.auto.addEventListener('click', () => {
      pulseBtn('auto');
      if (auto) goManual();
      else goAuto(false);
    });
    ui.btn.sound.addEventListener('click', () => {
      pulseBtn('sound');
      snd.toggle();
    });
    for (const r of RANGES)
      ui.btn[r].addEventListener('click', () => {
        goManual();
        pulseBtn(r);
        setRange(r);
      });
    for (const h of ['FREE', 'LOCK'])
      ui.btn[h].addEventListener('click', () => {
        goManual();
        pulseBtn(h);
        drv.hubs = h;
      });
    for (const k of ['LOCK', 'ON', 'START'])
      ui.btn[`ign${k}`].addEventListener('click', () => {
        goManual();
        pulseBtn(`ign${k}`);
        setIgn(k);
      });
    for (const [k, side] of [['bumpBoth', 'both'], ['bumpL', 'L'], ['bumpR', 'R']])
      ui.btn[k].addEventListener('click', () => {
        pulseBtn(k);
        mobAct.bump(side);
      });
    for (const k of LOADS)
      ui.btn[`load_${k}`].addEventListener('click', () => {
        pulseBtn(`load_${k}`);
        mobAct.load(k);
      });
    for (const [k, v] of [['steerL', -1], ['steerC', 0], ['steerR', 1]])
      ui.btn[k].addEventListener('click', () => {
        goManual();
        pulseBtn(k);
        setSteer(v);
      });
    for (const k of WIPER_MODES)
      ui.btn[`wiper${k}`].addEventListener('click', () => {
        goManual();
        pulseBtn(`wiper${k}`);
        setWiper(k);
      });
    ui.btn.wash.addEventListener('click', () => {
      goManual();
      pulseBtn('wash');
      wash();
    });
    for (const k of FAN_MODES)
      ui.btn[`fan${k}`].addEventListener('click', () => {
        goManual();
        pulseBtn(`fan${k}`);
        setFan(k);
      });
    for (const [name, list, key, set] of [['hvTemp', TEMP_MODES, 'temp', setTemp], ['hvMode', HMODES, 'hmode', setHMode], ['hvInlet', INLETS, 'inlet', setInlet]])
      ui.btn[name].addEventListener('click', () => {
        goManual();
        pulseBtn(name);
        set(stepOf(list, drv[key]));
      });
    for (const k of LIGHT_MODES)
      ui.btn[`light${k}`].addEventListener('click', () => {
        goManual();
        pulseBtn(`light${k}`);
        setLight(k);
      });
    for (const k of ['LO', 'HI'])
      ui.btn[`beam${k}`].addEventListener('click', () => {
        goManual();
        pulseBtn(`beam${k}`);
        setBeam(k);
      });
    for (const k of ['L', 'OFF', 'R'])
      ui.btn[`turn${k}`].addEventListener('click', () => {
        goManual();
        pulseBtn(`turn${k}`);
        setTurn(k);
      });
    ui.btn.turnHAZARD.addEventListener('click', () => {
      goManual();
      pulseBtn('turnHAZARD');
      setHazard();
    });
    ui.btn.turnFLASH.addEventListener('click', () => {
      goManual();
      pulseBtn('turnFLASH');
      flash();
    });
    // the horn: pressed while the pointer is down on the button, released with it
    ui.btn.horn.addEventListener('pointerdown', (e) => {
      goManual();
      pulseBtn('horn');
      setHorn(true);
      try {
        ui.btn.horn.setPointerCapture(e.pointerId); // the release reaches the button even if the pointer slides off it
      } catch (_) {}
    });
    for (const ev of ['pointerup', 'pointercancel']) ui.btn.horn.addEventListener(ev, () => setHorn(false));
    ui.btn.lang.addEventListener('click', (e) => switchLang(e.target.dataset.l));
    // the H pattern: a slot per gear
    for (const g of GEARS) {
      const [x, y] = ui.slotXY(g);
      const d = document.createElement('div');
      d.className = 'hit';
      Object.assign(d.style, {left: `${x - 12}px`, top: `${y - 12}px`, width: '24px', height: '24px', borderRadius: '50%'});
      d.addEventListener('click', () => {
        goManual();
        pulse(x, y);
        shiftTo(g);
      });
      ui.root.appendChild(d);
    }
    // the parts list: a row joins or leaves the selection
    ui.partsBox.addEventListener('click', (e) => {
      const row = e.target.closest('.prow');
      if (!row) return;
      takeOver();
      const pre = listPrefix();
      if (pre == null) return;
      if (view === 'maintenance') startProc(row.dataset.k);
      else toggleSel(pre + row.dataset.k);
      pulse(...ui.partSpot(row.dataset.k));
    });
    // the job strip: previous / pause / next / replay / close
    ui.procBox.addEventListener('click', (e) => {
      if (!proc || !proc.active) return;
      const bar = e.target.closest('.pbar');
      if (bar) {
        // the bar scrubs the whole job: a click lands in a step at a fraction of it
        takeOver();
        const r = bar.getBoundingClientRect();
        const n = proc.state().n;
        const x = Math.max(0, Math.min(n - 1e-4, ((e.clientX - r.left) / Math.max(1, r.width)) * n));
        proc.seek(Math.floor(x), x - Math.floor(x));
        return;
      }
      const b = e.target.closest('[data-proc]');
      if (!b) return;
      takeOver();
      const a = b.dataset.proc;
      if (a === 'close') clearSel();
      else if (a === 'goto') proc.goto(Number(b.dataset.i));
      else if (proc[a]) proc[a]();
    });
    // the selection strip: chips, the group, detail and clear
    ui.selbar.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-rm]');
      if (rm) {
        takeOver();
        toggleSel(rm.dataset.rm);
        return;
      }
      if (e.target.closest('[data-detail]')) {
        takeOver();
        if (selected.length) detail.show(selected);
        return;
      }
      if (e.target.closest('[data-group]')) {
        takeOver();
        selectGroup();
        return;
      }
      if (e.target.closest('[data-clear]')) {
        takeOver();
        clearSel();
      }
    });
    // sliders
    const slider = (knobAt, apply, onDown) => {
      const [x0, y] = knobAt(0);
      const [x1] = knobAt(1);
      const d = document.createElement('div');
      d.className = 'hit ew';
      Object.assign(d.style, {left: `${x0 - 8}px`, top: `${y - 11}px`, width: `${x1 - x0 + 16}px`, height: '22px'});
      const move = (e) => {
        const [x] = toStage(e.clientX, e.clientY);
        apply(clamp((x - x0) / (x1 - x0), 0, 1));
        lastInput = T;
      };
      d.addEventListener('pointerdown', (e) => {
        onDown ? onDown() : takeOver();
        d.setPointerCapture(e.pointerId);
        const up = () => {
          removeEventListener('pointermove', move);
          removeEventListener('pointerup', up);
        };
        addEventListener('pointermove', move);
        addEventListener('pointerup', up);
        move(e);
      });
      ui.root.appendChild(d);
    };
    slider(ui.speedKnob, (k) => (drv.rpmTarget = clamp(k * RPM_MAX, SPEC.engine.idle, RPM_MAX)), goManual);
    slider(ui.playKnob, (k) => (playI = Math.round(k * (PLAYS.length - 1))));
    slider(
      ui.timeline,
      (k) => {
        if (!auto) goAuto(false);
        tau = k * (DURATION - 0.001);
      },
      () => {
        takeOver();
        if (!auto) goAuto(false);
      },
    );
    if (schem) schem.rebuild();
  };
  buildUI();
  detail = createDetail(app, st.truck, st.scene.environment, describe, (k) => toggleSel(k));
  proc = createProcedures({
    truck: st.truck,
    scene: st.scene,
    hooks: {
      // the service state: by hand, standing, the engine off (on when the job says so), hubs free, no pedal held
      start: (def) => {
        goManual();
        paused = false;
        setIgn('LOCK');
        shiftTo('N');
        drv.kmh = 0;
        drv.rpm = 0;
        drv.rpmTarget = SPEC.engine.idle;
        drv.hubs = 'FREE';
        ov.brake = 0;
        ov.park = 0;
        ov.flow = 0; // the flow traces would hide the job's own streams
        if (def.engine === 'on') setIgn('START');
      },
      stop: () => {
        setIgn('LOCK');
        shiftTo('N');
      },
      // a step's drive: the key, the engine, the revs, the gear, the hubs (the pedals, the lever and the wheel animate in the player)
      drive: (d) => {
        if (d.ign) setIgn(d.ign);
        if (d.engine === true) setIgn('START');
        else if (d.engine === false) setIgn('LOCK');
        if (d.rpm != null) drv.rpmTarget = d.rpm;
        if (d.gear != null) shiftTo(d.gear);
        if (d.hubs) drv.hubs = d.hubs;
      },
    },
  });
  schem = createSchematic(app);
  schem.setOnClose(() => {
    takeOver();
    ov.schematic = 0;
  });
  detail.setMobile(mobile);
  detail.setScale(scale);

  // ------------------------------------------------------------ keys, orbit, zoom, hover, click
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (detail.open && e.key !== 'Escape') return;
    const key = e.key.toLowerCase();
    const vi = /^[0-9]$/.test(key) ? (key === '0' ? 9 : Number(key) - 1) : -1;
    if (proc && proc.active && (key === 'arrowright' || key === 'arrowleft' || key === 'home' || key === 'end' || key === ' ')) {
      // while a job plays the arrows step through it, Home/End jump to the ends, Space pauses
      takeOver();
      e.preventDefault();
      if (key === 'arrowright') proc.next();
      else if (key === 'arrowleft') proc.prev();
      else if (key === 'home') proc.goto(0);
      else if (key === 'end') proc.goto(proc.state().n - 1);
      else proc.pause();
    } else if (vi >= 0 && CAMS[vi]) {
      takeOver();
      setView(CAMS[vi]);
    } else if (key === 'p') {
      takeOver();
      setView('pedals');
    } else if (key === 's') {
      takeOver();
      setView('steering');
    } else if (key === 'e') {
      takeOver();
      setView('handbrake');
    } else if (key === 'y') {
      takeOver();
      setView('fluids');
    } else if (key === 'z') {
      takeOver();
      setView('exhaust');
    } else if (key === '*' || key === "'") {
      // the engine sound on / off (* on a Turkish Q keyboard, ' on a US one)
      snd.toggle();
    } else if (key === '=' || key === '+') {
      takeOver();
      setView('maintenance');
    } else if (key === 'k') {
      takeOver();
      setView('dash');
    } else if (key === 'm') {
      goManual();
      if (drv.engineOn || drv.ign === 'START') setIgn('LOCK');
      else setIgn('START');
    } else if (key === ',' || key === '<' || key === '.' || key === '>' || key === 'c') {
      // the steering: , turns left, . right, c straightens
      goManual();
      setSteer(key === ',' || key === '<' ? -1 : key === 'c' ? 0 : 1);
    } else if (key === 'v') {
      // the wiper lever: a notch down each press, round to off
      goManual();
      setWiper(WIPER_MODES[(WIPER_MODES.indexOf(drv.wiper) + 1) % WIPER_MODES.length]);
    } else if (key === 'u') {
      goManual();
      wash();
    } else if (key === 'ı' || key === ';') {
      // the heater: ı steps the fan switch round, ö the temperature lever, ü the mode lever, ç the air inlet (; [ ' ] on a non-Turkish keyboard)
      goManual();
      setFan(stepOf(FAN_MODES, drv.fan));
    } else if (key === 'ö' || key === '[') {
      goManual();
      setTemp(stepOf(TEMP_MODES, drv.temp));
    } else if (key === 'ü' || key === "'") {
      goManual();
      setHMode(stepOf(HMODES, drv.hmode));
    } else if (key === 'ç' || key === ']') {
      goManual();
      setInlet(stepOf(INLETS, drv.inlet));
    } else if (key === 'j') {
      // the light switch: a notch round each press, OFF → TAIL → HEAD → OFF
      goManual();
      setLight(LIGHT_MODES[(LIGHT_MODES.indexOf(drv.light) + 1) % LIGHT_MODES.length]);
    } else if (key === 'o') {
      goManual();
      setBeam(drv.beam === 'HI' ? 'LO' : 'HI');
    } else if (key === 'q' || key === 't') {
      // the turn signal: q left, t right; the same side again cancels
      goManual();
      setTurn(key === 'q' ? 'L' : 'R', true);
    } else if (key === 'enter') {
      if (e.repeat) return;
      goManual();
      setHorn(true);
    } else if (key === 'ş' || key === '/') {
      takeOver();
      ov.schematic = ov.schematic ? 0 : 1;
    } else if (key === 'f') {
      takeOver();
      ov.flow = ov.flow ? 0 : 1;
    } else if (key === 'n') {
      takeOver();
      ov.park = ov.park ? 0 : 1;
    } else if (key === ' ') {
      takeOver();
      paused = !paused;
    } else if (key === 'h') {
      takeOver();
      hidden = !hidden;
    } else if (key === 'g') {
      takeOver();
      cut = cut === 'glass' ? 'solid' : 'glass';
    } else if (key === 'x') {
      takeOver();
      cut = cut === 'explode' ? 'solid' : 'explode';
    } else if (key === 'i') {
      takeOver();
      ov.isolate = ov.isolate ? 0 : 1;
    } else if (key === 'l') {
      takeOver();
      ov.labels = ov.labels ? 0 : 1;
    } else if (key === 'escape') {
      if (detail.open) return;
      if (ov.schematic) {
        takeOver();
        ov.schematic = 0;
        return;
      }
      takeOver();
      clearSel();
    } else if (key === 'd') {
      takeOver();
      if (selected.length) detail.show(selected);
    } else if (key === 'a') {
      takeOver();
      selectGroup();
    } else if (key === 'ğ' || key === '\\') {
      takeOver();
      ov.suspGain = {1: 2, 2: 3, 3: 1}[ov.suspGain || 1]; // the suspension motion's display scale ×1 → ×2 → ×3
    } else if (key === '-' || key === '_') {
      takeOver();
      ov.bumpAt = T; // a road bump under the front axle, then the rear
      ov.bumpSide = 'both';
    } else if (key === '(' || key === ')') {
      takeOver();
      ov.bumpAt = T; // a single wheel's bump: the left ( or the right ) wheels, front then rear
      ov.bumpSide = key === '(' ? 'L' : 'R';
    } else if (key === '&') {
      mobAct.load();
    } else if (key === 'b') {
      takeOver();
      ov.brake = ov.brake ? 0 : 1;
    } else if (key === 'w') {
      takeOver();
      setWheel(WHEELS[(WHEELS.indexOf(wheel) + 1) % WHEELS.length]);
    } else if (key === 'r') {
      goAuto(true);
    } else if (key === 'arrowup') {
      goManual();
      drv.rpmTarget = clamp(drv.rpmTarget + 200, SPEC.engine.idle, RPM_MAX);
    } else if (key === 'arrowdown') {
      goManual();
      drv.rpmTarget = clamp(drv.rpmTarget - 200, SPEC.engine.idle, RPM_MAX);
    } else if (key === 'arrowright' || key === 'arrowleft') {
      goManual();
      const order = ['R', 'N', 1, 2, 3, 4, 5];
      const i = order.indexOf(drv.gear);
      const j = clamp(i + (key === 'arrowright' ? 1 : -1), 0, order.length - 1);
      shiftTo(order[j]);
    } else return;
    e.preventDefault();
  });
  addEventListener('keyup', (e) => {
    if (e.key === 'Enter') setHorn(false);
  });
  addEventListener('blur', () => setHorn(false));
  // ------------------------------------------------------------ the camera by hand
  // a drag orbits (the scene follows the pointer); Shift, the right or middle button or a second finger pans; the
  // wheel and a pinch zoom toward the cursor; a double-click brings that point of the truck to the centre, closer
  const ZOOM_MIN = 0.12;
  const ZOOM_MAX = 3;
  const camBasis = () => {
    // the heading camera's right and up in world space, and metres per on-screen pixel at the target's depth
    const az = camTgt.az * D2R;
    const el = camTgt.el * D2R;
    const sa = Math.sin(az);
    const ca = Math.cos(az);
    const se = Math.sin(el);
    const ce = Math.cos(el);
    const dNow = camTgt.d * (off.k / (camTgt.k || off.k)); // the distance after the zooms since that frame
    const mpp = (2 * dNow * Math.tan((st.camera.fov * D2R) / 2)) / Math.max(1, canvas.getBoundingClientRect().height);
    return {right: [ca, 0, -sa], up: [-sa * se, ce, -ca * se], mpp};
  };
  const panBy = (dx, dy) => {
    if (!camTgt) return;
    const {right, up, mpp} = camBasis();
    off.px = clamp(off.px + (-right[0] * dx + up[0] * dy) * mpp, -8, 8);
    off.py = clamp(off.py + (-right[1] * dx + up[1] * dy) * mpp, -8, 8);
    off.pz = clamp(off.pz + (-right[2] * dx + up[2] * dy) * mpp, -8, 8);
  };
  const zoomAt = (f, cx, cy) => {
    const k1 = clamp(off.k * f, ZOOM_MIN, ZOOM_MAX);
    const g = k1 / off.k;
    if (camTgt && Math.abs(g - 1) > 1e-4) {
      // keep the point under the cursor still: slide the target toward it by the share the zoom takes away, measured
      // at the distance before the zoom; the zoom is about the target's own image, which the view offset (sx, sy)
      // moves off the canvas centre
      const r = canvas.getBoundingClientRect();
      const v = st.camera.view;
      const ccx = r.left + (st.size.w / 2 - (v && v.enabled ? v.offsetX : 0)) * (r.width / st.size.w);
      const ccy = r.top + (st.size.h / 2 - (v && v.enabled ? v.offsetY : 0)) * (r.height / st.size.h);
      panBy(-(1 - g) * (cx - ccx), -(1 - g) * (cy - ccy));
    }
    off.k = k1;
  };
  const focusAt = (cx, cy) => {
    const h = hitAt(cx, cy);
    if (!h || !camTgt) return false;
    off.px = clamp(h.point.x - (camTgt.tx - off.px), -8, 8);
    off.py = clamp(h.point.y - (camTgt.ty - off.py), -8, 8);
    off.pz = clamp(h.point.z - (camTgt.tz - off.pz), -8, 8);
    off.k = clamp(off.k * 0.6, ZOOM_MIN, ZOOM_MAX);
    return true;
  };
  const ptrs = new Map(); // the pointers down on the canvas: id → {x, y}
  let drag = null; // {mode: 'orbit' | 'pan' | 'pinch', x, y, moved, dist}
  const pinchOf = () => {
    const [a, b] = [...ptrs.values()];
    return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, dist: Math.hypot(a.x - b.x, a.y - b.y)};
  };
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => e.button === 1 && e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    canvas.classList.add('drag');
    if (ptrs.size >= 2) {
      drag = {mode: 'pinch', ...pinchOf(), moved: 99};
      return;
    }
    const pan = e.button === 1 || e.button === 2 || e.shiftKey || e.ctrlKey || e.metaKey;
    drag = {mode: pan ? 'pan' : 'orbit', x: e.clientX, y: e.clientY, moved: 0};
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || !ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (drag.mode === 'pinch') {
      if (ptrs.size < 2) return;
      const p = pinchOf();
      if (drag.dist > 0 && p.dist > 0) zoomAt(drag.dist / p.dist, p.x, p.y);
      panBy(p.x - drag.x, p.y - drag.y);
      Object.assign(drag, p);
    } else {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (drag.mode === 'pan') panBy(dx, dy);
      else {
        // a drag across the whole canvas turns the view 300° and tilts it 150°
        const r = canvas.getBoundingClientRect();
        off.az -= dx * (300 / Math.max(1, r.width));
        off.el = clamp(off.el + dy * (150 / Math.max(1, r.height)), -40, 60);
      }
      drag.moved += Math.hypot(dx, dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
    if (drag.mode !== 'orbit' || drag.moved > 6) takeOver();
    lastInput = T;
  });
  let lastTap = {t: -9, x: 0, y: 0, key: null};
  let tapTimer = 0;
  // a single tap: picks the part under it; on a phone, empty road shows or hides the chrome
  const tapAt = (x, y) => {
    if (!mobile) {
      pickAt(x, y);
      return;
    }
    if (under(x, y)) {
      takeOver();
      pickAt(x, y);
      showChrome(true);
    } else showChrome(!mobUI);
  };
  const endDrag = (e, cancel = false) => {
    if (e) ptrs.delete(e.pointerId);
    if (drag && e && !cancel && drag.mode === 'orbit' && drag.moved < 4) {
      const now = performance.now();
      if (mobile || e.pointerType === 'touch') {
        // a finger: wait for a second tap before acting, so a double-tap only focuses
        if (tapTimer) {
          clearTimeout(tapTimer);
          tapTimer = 0;
          takeOver();
          focusAt(e.clientX, e.clientY);
        } else {
          const [x, y] = [e.clientX, e.clientY];
          tapTimer = setTimeout(() => {
            tapTimer = 0;
            tapAt(x, y);
          }, 280);
        }
      } else if (now - lastTap.t < 350 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 12) {
        // the second click of a double-click: give back the first click's selection toggle and focus the camera instead
        if (lastTap.key) toggleSel(lastTap.key);
        focusAt(e.clientX, e.clientY);
        lastTap = {t: -9, x: 0, y: 0, key: null};
      } else {
        const key = under(e.clientX, e.clientY);
        const was = key ? selected.includes(key) : false;
        pickAt(e.clientX, e.clientY);
        lastTap = {t: now, x: e.clientX, y: e.clientY, key: key && selected.includes(key) !== was ? key : null};
      }
    }
    if (ptrs.size >= 2) drag = {mode: 'pinch', ...pinchOf(), moved: 99};
    else if (ptrs.size === 1) {
      const [p] = ptrs.values();
      drag = {mode: 'orbit', x: p.x, y: p.y, moved: 99};
    } else {
      drag = null;
      canvas.classList.remove('drag');
    }
  };
  canvas.addEventListener('pointerup', (e) => endDrag(e));
  canvas.addEventListener('pointercancel', (e) => endDrag(e, true));
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      takeOver();
      zoomAt(Math.exp(e.deltaY * 0.0012), e.clientX, e.clientY);
    },
    {passive: false},
  );
  let hoverAt = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (drag || AP.on) return;
    const now = performance.now();
    if (now - hoverAt < 60) return;
    hoverAt = now;
    const key = under(e.clientX, e.clientY);
    const [x, y] = toStage(e.clientX, e.clientY);
    hover = key ? {key, x, y} : null;
    canvas.style.cursor = key ? 'pointer' : '';
  });
  canvas.addEventListener('pointerleave', () => (hover = null));

  // ------------------------------------------------------------ the frame
  startTour();
  let last = performance.now();
  const perf = {n: 0, sum: 0, slow: 0, age: 0};
  const frame = (now) => {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    T += dt;
    if (tier < TIERS.length - 1) {
      perf.age += dt;
      if (perf.age > 0.6) {
        perf.sum += dt;
        perf.n++;
        if (perf.sum >= 0.5 && perf.n >= 6) {
          perf.slow = perf.sum / perf.n > 0.022 ? perf.slow + 1 : 0;
          perf.sum = 0;
          perf.n = 0;
          if (perf.slow >= (perf.age < 6 ? 1 : 2)) {
            tier++;
            applyTier();
            Object.assign(perf, {age: 0, slow: 0});
          }
        }
      }
    }

    let tgt;
    let cursor;
    let since;
    let pose;
    if (AP.on) {
      const c = T - AP.t0;
      const loop = Math.floor(c / DURATION);
      const cyc = c - loop * DURATION;
      if (loop > AP.loop) AP.loop = loop;
      tau = cyc;
      const [t0, v] = viewAt(cyc);
      view = v;
      since = cyc - t0;
      tgt = camAt(cyc);
      pose = poseAt(cyc);
      pose.angles = anglesAt(cyc, playScale());
      pose.dist = pose.angles.dist;
      look.wide = CLOSE.has(view) ? 0 : 1;
      cut = isExploded(pose) ? 'explode' : pose.glass > 0.5 ? 'glass' : 'solid';
      Object.assign(look, {glass: pose.glass, explode: pose.explode, body: pose.body / 0.85, fade: pose.fade, wexplode: pose.wheelExplode, brake: pose.brake, park: pose.park});
      for (const k in MODS) look.mod[k] = pose[MODS[k].pose];
      ov.isolate = pose.solo ? 1 : 0;
      ov.body = pose.body > 0.3 ? 1 : 0;
      ov.brake = pose.brake > 0.5 ? 1 : 0;
      ov.park = pose.park > 0.5 ? 1 : 0;
      ov.flow = pose.flow > 0.5 ? 1 : 0;
      look.flow = pose.flow;
      wheel = pose.wheelSel;
      const fp = pose.modPart || (pose.wheelPart ? `w:${pose.wheelSel}:${pose.wheelPart}` : null);
      selected = fp ? [fp] : [];
      lit = fp;
      hover = null;
      cursor = tourCursor(cyc);
      if (AP.loop > 0 && cyc < 0.8) {
        const end = tourCursor(DURATION - 0.01);
        const k = ss(0, 0.8, cyc);
        cursor = {...cursor, x: end.x + (cursor.x - end.x) * k, y: end.y + (cursor.y - end.y) * k};
      }
    } else {
      if (T - lastInput > IDLE && !detail.open && (!proc || !proc.active || proc.state().done)) startTour();
      since = T - viewAt0;
      tgt = proc && proc.active ? {...proc.camOf(), sy: -0.1 * innerHeight} : camTargetAt(view, since, wheel); // the job's part sits above the centre, clear of the strip
      tgt.az += off.az;
      tgt.el = clamp(tgt.el + off.el, -30, 80);
      tgt.d *= off.k;
      tgt.tx += off.px;
      tgt.ty += off.py;
      tgt.tz += off.pz;
      let d;
      let A;
      if (auto) {
        if (!paused) tau = (tau + dt) % DURATION;
        d = cycleAt(tau);
        A = anglesAt(tau, playScale());
      } else {
        d = stepDriver(paused ? 0 : dt);
        if (!paused) stepAngles(acc, cascade(d), d, dt, 1 / PLAYS[playI]);
        A = withFree(acc);
      }
      // the engine sound follows the drive, auto cycle or manual: the speed, whether the engine runs or the starter
      // cranks, and a load guessed from the speed's rise (pulling) in gear, light in neutral; silent while paused
      {
        const running = d.engineOn ?? (auto ? d.rpm > 300 : drv.engineOn);
        const cranking = d.crank ?? (auto ? d.ign === 'START' : drv.ign === 'START');
        const dr = sndPrev.rpm == null || dt <= 0 ? 0 : (d.rpm - sndPrev.rpm) / dt; // rpm/s
        sndPrev.rpm = d.rpm;
        const load = !running ? 0 : d.gear !== 'N' && Math.abs(d.kmh ?? 0) > 0.5 ? clamp(0.3 + dr / 1500, 0.12, 1) : clamp(0.12 + (d.rpm - SPEC.engine.idle) / RPM_MAX, 0.12, 0.6);
        snd.set(paused ? {on: false, crank: false} : {rpm: d.rpm, load, on: running, crank: cranking});
      }
      const k = 1 - Math.exp(-dt / 0.3);
      const wv = view === 'wheel';
      look.glass += ((cut === 'glass' ? 1 : 0) - look.glass) * k;
      // the set-apart goes to the wheel end, the module or the whole truck, whichever the view is
      look.explode += ((cut === 'explode' && !wv && !MODS[view] ? 1 : 0) - look.explode) * (1 - Math.exp(-dt / 0.5));
      look.wexplode += ((cut === 'explode' && wv ? 1 : 0) - look.wexplode) * (1 - Math.exp(-dt / 0.5));
      for (const m in MODS) look.mod[m] += ((cut === 'explode' && view === m ? 1 : 0) - look.mod[m]) * (1 - Math.exp(-dt / 0.5));
      look.brake += ((ov.brake ? 1 : 0) - look.brake) * (1 - Math.exp(-dt / 0.15));
      look.park += ((ov.park ? 1 : 0) - look.park) * (1 - Math.exp(-dt / 0.25));
      look.flow += ((ov.flow ? 1 : 0) - look.flow) * k;
      // the yellow current particles only in the electrical views or while an electrical part is picked
      look.eflow += ((ELEC_VIEWS.has(view) || selected.some(isElecKey) ? 1 : 0) - look.eflow) * k;
      look.body += ((ov.body ? 1 : 0) - look.body) * k;
      look.panels += ((view === 'panels' ? 1 : 0) - look.panels) * (1 - Math.exp(-dt / 0.4)); // the body panels only in the KAPORTA view
      look.fade += ((ov.isolate ? 1 : 0) - look.fade) * k;
      const onlySet = view === 'wiring' ? WIRING_KEYS : view === 'fuses' || view === 'junction' ? FUSE_KEYS : null;
      if (onlySet) onlyKeys = onlySet;
      look.only += ((onlySet ? 1 : 0) - look.only) * k;
      look.lid += ((view === 'fuses' || view === 'junction' ? 1 : 0) - look.lid) * (1 - Math.exp(-dt / 0.4));
      look.wide += ((CLOSE.has(view) ? 0 : 1) - look.wide) * (1 - Math.exp(-dt / 0.5));
      const solo = ov.isolate ? soloFor(view, wheel) : null;
      pose = {
        angles: A,
        dist: A.dist,
        gear: d.gear,
        range: d.range,
        hubs: d.hubs,
        clutch: d.clutch,
        glass: look.glass,
        body: 0.85 * look.body * (0.3 + 0.7 * look.wide),
        panels: look.panels,
        frame: ov.frame * (0.22 + 0.78 * look.wide),
        solo: solo || (look.fade > 0.01 && soloFor(view, wheel) ? soloFor(view, wheel) : null),
        fade: look.fade,
        explode: look.explode,
        wheelSel: wheel,
        wheelExplode: look.wexplode,
        ...Object.fromEntries(Object.entries(MODS).map(([m, d]) => [d.pose, look.mod[m]])),
        wheelPart: lit && lit.startsWith(`w:${wheel}:`) ? lit.split(':')[2] : null,
        wheelParts: wheelPartsMap(),
        parts: selected.filter((x) => !x.startsWith('w:')),
        brake: look.brake,
        park: look.park,
        flow: look.flow,
        eflow: look.eflow,
        time: T,
        hubLock: d.hubs === 'LOCK' ? 1 : 0,
        steer: d.steer ?? 0,
        suspGain: ov.suspGain || 1,
        bumpAt: ov.bumpAt ?? null,
        bumpSide: ov.bumpSide || 'both',
        load: loadOf(ov.load),
        driver: d,
        only: look.only > 0.01 ? onlyKeys : null, // the TESİSAT view keeps the electrical parts solid, the SİGORTA/BLOK views the battery-to-fuses chain; the rest fades
        onlyK: look.only,
        lid: look.lid, // relay block No.2's lid and the kick panel trim lift in the fuse views
      };
      if (!solo && look.fade < 0.02) pose.solo = null;
      // the maintenance job being played: its parts, tools and streams move in procedure.js; its hand on the pedals,
      // the parking brake and the steering comes through here
      if (proc) {
        const pr = proc.tick(dt, paused, st.camera.position);
        if (pr) {
          pose.park = Math.max(pose.park, pr.drive.park);
          pose.brake = Math.max(pose.brake, pr.drive.brake);
          if (pr.drive.clutch > 0.001) pose.clutch = Math.min(pose.clutch, 1 - pr.drive.clutch);
          pose.steer = pr.drive.steer;
        }
      }
      const rk = Math.max(0, 1 - (T - ring.t) / 0.55);
      cursor = {x: -99, y: -99, press: false, ring: rk, ringX: ring.x, ringY: ring.y};
    }
    if (mobile) tgt = {...tgt, sx: proc && proc.active ? -0.2 * innerWidth : 0, sy: 0}; // on the phone the job's part sits left of the card
    camTgt = {...tgt, k: off.k};
    const kc = 1 - Math.exp(-dt / (AP.on ? 0.18 : 0.45));
    cam.az += wrap(tgt.az - cam.az) * kc;
    for (const key of ['tx', 'ty', 'tz', 'el', 'd', 'sx', 'sy']) cam[key] += (tgt[key] - cam[key]) * kc;
    if (portrait && window.SIM_SHOWN) {
      // the rotate note covers the page: keep the clock, skip the draw
      requestAnimationFrame(frame);
      return;
    }
    st.frame(pose, {...cam, az: cam.az * D2R, el: cam.el * D2R});
    detail.tick(dt);

    ui.root.style.display = hidden ? 'none' : '';
    if (schem) schem.frame(ov.schematic && !AP.on, {d: pose.driver, gear: pose.gear, range: pose.range, park: (pose.park ?? 0) > 0.5, brake: (pose.brake ?? 0) > 0.5, lt: st.truck.lightsState(), wip: st.truck.wiperState(), hv: st.truck.heaterState()});
    frameConsole(T, {
      pose,
      cam: view,
      cursor,
      since,
      live: AP.on
        ? null
        : {
            overlays: {...ov},
            auto,
            tau: auto ? tau : 0,
            playText: playText(PLAYS[playI]),
            playK: playI / (PLAYS.length - 1),
            paused,
            sound: snd.on(),
            suspGain: ov.suspGain || 1,
            loadK: ov.load || 'empty',
            proc: proc ? proc.state() : null,
            cut,
            lowBlocked: !auto && lowBlocked(),
            scale,
            wheel,
            part: lit,
            litShort: lit && listPrefix() && lit.startsWith(listPrefix()) ? lit.slice(listPrefix().length) : null,
            parts: shortParts(),
            selected: selected.map((k) => describe(k)).filter(Boolean),
            hover: hover ? {...hover, ...(describe(hover.key) || {})} : null,
          },
    });
    if (tourChip.classList.contains('on') !== AP.on || !tourChip.firstChild) {
      tourChip.classList.toggle('on', AP.on);
      tourChip.innerHTML = AP.on ? `<i></i>${tx('OTOMATİK TUR · DEVRALMAK İÇİN TIKLA', 'AUTO TOUR · CLICK TO TAKE OVER')}` : `▶ ${tx('TURA DÖN', 'RESUME TOUR')}`;
    }
    if (!window.SIM_SHOWN) {
      window.SIM_SHOWN = true;
      dispatchEvent(new Event('simframe'));
    }
    requestAnimationFrame(frame);
  };
  warmComposer(st.renderer, st.composer, st.scene, st.camera).then(() => requestAnimationFrame(frame));
  window.LIVE = {st, cam, startTour, takeOver, drv, sound: snd, pickAt, under, selectGroup, toggleSel, showChrome, get mobile() {
    return mobile;
  }, get chrome() {
    return mobUI;
  }, get mob() {
    return mob;
  }, get detail() {
    return detail;
  }, get proc() {
    return proc;
  }, get selected() {
    return selected.slice();
  }, get wheel() {
    return wheel;
  }, get view() {
    return view;
  }, get T() {
    return T;
  }, get lang() {
    return I18N.lang;
  }, get off() {
    return off; // the visitor's camera offsets (orbit, zoom, pan), for tests
  }};
}
