// TOYOTA HILUX LN106, the drivetrain film: the truck (truck.js) on the road (stage.js) under the bilingual console
// (console.js). The driver runs the drive cycle in kin.js (launch, 1-2-3-4, hubs, 4H, brake, 4L crawl) while an
// operator walks the views, turns the housings to glass, isolates subsystems, shows the ghost body and the labels.
// Every shaft angle is integrated once at load from the cascade, so the film is a pure function of t.
import {runSim} from 'teardown-kit/runtime.js';
import {createConsole} from './console.js';
import {cascade, CYCLE_DUR, cycleAt, PARTS, phaseAt, PLAY, START, TICKS} from './kin.js';
import {createTruckStage} from './stage.js';
import {L} from './truck.js';
import {WHEEL_PARTS} from './wheelend.js';
import {REST_RISE, SUSP_PARTS} from './suspension.js';
import {BRAKE_PARTS, BRAKE_KEYS} from './brakes.js';
import {MAINT, MAINT_PARTS, MAINT_KEYS} from './maintenance.js';
import {GEARBOX_PARTS} from './gearbox.js';
import {TRANSFER_PARTS} from './transfer.js';
import {CLUTCH_PARTS} from './clutch.js';
import {PROP_PARTS} from './propshaft.js';
import {AXLE_PARTS, CARRIER_PARTS} from './axle.js';
import {PEDAL_PARTS} from './pedals.js';
import {STEERING_PARTS} from './steering.js';
import {HANDBRAKE_PARTS} from './handbrake.js';
import {FLUID_PARTS} from './fluids.js';
import {ALT_PARTS, ENGINE_PARTS, INJPUMP_PARTS, STARTER_PARTS} from './engine.js';
import {EXHAUST_PARTS} from './exhaust.js';
import {DASH_PARTS} from './dash.js';
import {WIPER_PARTS} from './wiper.js';
import {HEATER_PARTS} from './heater.js';
import {BODY_PARTS} from './body.js';
import {LIGHT_PARTS} from './lights.js';
import {FUSEBOX_PARTS} from './fusebox.js';
import {ELEC_VIEWS, FUSE_PARTS, WIRING_PARTS} from './electrical.js';
import {EXTRA_NAMES, frontOf, INFO} from './parts-info.js';
import {ps, tx} from './i18n.js';

// the part-by-part modules: key prefix, rows, the film's explode event and the pose field it drives; sub: a unit
// inside another module (its own list and set-apart, the parent's prefix)
export const MODS = {
  engine: {pre: 'e:', list: ENGINE_PARTS, ev: 'eexplode', pose: 'enExplode'},
  alternator: {pre: 'e:', list: ALT_PARTS, ev: 'aexplode', pose: 'alExplode', sub: 'engine'},
  starter: {pre: 'e:', list: STARTER_PARTS, ev: 'mexplode', pose: 'srExplode', sub: 'engine'},
  injpump: {pre: 'e:', list: INJPUMP_PARTS, ev: 'ipexplode', pose: 'ipExplode', sub: 'engine'},
  clutch: {pre: 'c:', list: CLUTCH_PARTS, ev: 'cexplode', pose: 'clExplode'},
  pedals: {pre: 'k:', list: PEDAL_PARTS, ev: 'kexplode', pose: 'pdExplode'},
  gearbox: {pre: 'g:', list: GEARBOX_PARTS, ev: 'gexplode', pose: 'gbExplode'},
  transfer: {pre: 't:', list: TRANSFER_PARTS, ev: 'texplode', pose: 'tcExplode'},
  props: {pre: 'p:', list: PROP_PARTS, ev: 'pexplode', pose: 'psExplode'},
  rearAxle: {pre: 'r:', list: AXLE_PARTS.rear, ev: 'rexplode', pose: 'raExplode'},
  frontAxle: {pre: 'f:', list: AXLE_PARTS.front, ev: 'fexplode', pose: 'faExplode'},
  rearDiff: {pre: 'r:', list: CARRIER_PARTS, ev: 'rdexplode', pose: 'rdExplode', sub: 'rearAxle'},
  frontDiff: {pre: 'f:', list: CARRIER_PARTS, ev: 'fdexplode', pose: 'fdExplode', sub: 'frontAxle'},
  suspension: {pre: 'u:', list: SUSP_PARTS, ev: 'uexplode', pose: 'suExplode'},
  steering: {pre: 's:', list: STEERING_PARTS, ev: 'sexplode', pose: 'stExplode'},
  handbrake: {pre: 'h:', list: HANDBRAKE_PARTS, ev: 'hexplode', pose: 'hbExplode'},
  fluids: {pre: 'y:', list: FLUID_PARTS, ev: 'yexplode', pose: 'flExplode'},
  exhaust: {pre: 'x:', list: EXHAUST_PARTS, ev: 'xexplode', pose: 'exExplode'},
  dash: {pre: 'd:', list: DASH_PARTS, ev: 'dexplode', pose: 'dsExplode'},
  wiper: {pre: 'v:', list: WIPER_PARTS, ev: 'vexplode', pose: 'wpExplode'},
  lights: {pre: 'a:', list: LIGHT_PARTS, ev: 'aexplode', pose: 'ltExplode'},
  fusebox: {pre: 'b:', list: FUSEBOX_PARTS, ev: 'bexplode', pose: 'fbExplode'},
  heater: {pre: 'i:', list: HEATER_PARTS, ev: 'iexplode', pose: 'hvExplode'},
  panels: {pre: 'o:', list: BODY_PARTS, ev: 'oexplode', pose: 'bdExplode'},
  // the whole electrical system: a list of full keys across the modules (no set-apart of its own)
  wiring: {pre: '', list: WIRING_PARTS, ev: 'wrexplode', pose: 'wrExplode', keys: WIRING_PARTS.map(([k]) => k)},
  // the battery-to-fuses chain across the modules, with the blocks opened: relay block No.2 (SİGORTA) and junction block No.1 (BLOK); both set the b: parts apart
  fuses: {pre: '', list: FUSE_PARTS, ev: 'bexplode', pose: 'fbExplode', keys: FUSE_PARTS.map(([k]) => k)},
  junction: {pre: '', list: FUSE_PARTS, ev: 'jexplode', pose: 'jbExplode', keys: FUSE_PARTS.map(([k]) => k)},
  // the service brake across the modules (pedals.js, engine.js, the wheel ends, dash.js): the pedal box's hydraulics set apart with it
  brakes: {pre: '', list: BRAKE_PARTS, ev: 'nexplode', pose: 'brExplode', keys: BRAKE_KEYS},
  // the maintenance schedule across the modules: the plugs, filters, belts and reservoirs by interval (no set-apart of its own)
  maintenance: {pre: '', list: MAINT_PARTS, ev: 'mtexplode', pose: 'mtExplode', keys: MAINT_KEYS, names: false}, // its rows read interval · action, so they never name a label
};
export const MOD_BY_PRE = Object.fromEntries(
  Object.entries(MODS)
    .filter(([, m]) => !m.sub)
    .map(([view, m]) => [m.pre, {...m, view}]),
);
/** is anything set apart in this pose: the truck, a wheel end or one of the modules */
export const isExploded = (pose) => pose.explode > 0.5 || pose.wheelExplode > 0.5 || Object.values(MODS).some((m) => pose[m.pose] > 0.5);
export const DURATION = START.dur + 59.4; // the start (6.4 s) and the drive cycle (30 s), then the truck stands while the front axle and the wheel ends come apart
export const DEFAULTS = {duration: DURATION, fps: 60, theme: 'light', hud: {enabled: false, title: 'ln106', subtitle: ''}, director: {enabled: false}, watermark: ''};
export const D2R = Math.PI / 180;
export const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const ss = (a, b, t) => smoother((t - a) / (b - a));

// ------------------------------------------------------------ the operator's script
// view: a camera; glass: housings to glass on/off; solo: a subsystem isolated (null clears); body: the ghost body;
// labels: the callouts; explode: the whole truck set apart; <x>explode: one module's own set-apart (MODS); mpart: the
// lit module part by full key (null clears); wheel / wexplode / part: the wheel ends'
// the start, seen from the driver's seat: the key, the lamps, the glow, the cranking, the needles waking
const START_SCRIPT = [
  {t: 0, view: 'dash', body: 1, labels: 1, flow: 1, glass: 0, solo: ['dash', 'steering', 'pedals', 'handbrake', 'engine'], mpart: 'd:key'},
  {t: 1.0, mpart: 'd:warnLamps'},
  {t: 1.9, mpart: 'd:glowTimer'},
  {t: 2.6, mpart: 'd:stWire'},
  {t: 3.8, mpart: 'd:tacho'},
  {t: 4.9, mpart: 'd:tempGauge'},
];
// the drive and the teardown, timed from the launch (START.dur later in the film)
const DRIVE_SCRIPT = [
  {t: 0, view: 'hero', body: 1, labels: 1, flow: 1, solo: null, mpart: null},
  {t: 2.6, view: 'engine', glass: 1, solo: ['engine', 'clutch']},
  {t: 3.1, mpart: 'e:crankshaft'},
  {t: 3.6, eexplode: 1},
  {t: 4.2, mpart: 'e:pistons'},
  {t: 4.8, mpart: 'e:camshaft'},
  {t: 5.4, eexplode: 0, mpart: 'e:injPump'},
  {t: 6.2, view: 'clutch', glass: 1, mpart: null},
  {t: 6.8, solo: ['engine', 'clutch']},
  {t: 7.4, cexplode: 1},
  {t: 7.9, mpart: 'c:facings'},
  {t: 8.6, mpart: 'c:fork'},
  {t: 9.2, cexplode: 0, mpart: 'c:pedal'},
  {t: 9.8, view: 'pedals', solo: ['pedals', 'clutch', 'engine'], mpart: null},
  {t: 10.3, kexplode: 1},
  {t: 10.7, mpart: 'k:brakePedal', brake: 1},
  {t: 11.3, mpart: 'k:booster', brake: 0},
  {t: 11.7, kexplode: 0, mpart: 'k:accelCable'},
  {t: 12, view: 'steering', solo: ['steering', 'frontAxle', 'w:FL', 'w:FR'], mpart: null},
  {t: 12.5, mpart: 's:wheel'},
  {t: 13, sexplode: 1},
  {t: 13.5, mpart: 's:gearBox'},
  {t: 14.1, mpart: 's:dragLink'},
  {t: 14.6, sexplode: 0, mpart: 's:psPump'},
  {t: 15.2, view: 'gearbox', solo: ['gearbox'], mpart: null},
  {t: 16.2, mpart: 'g:oil'},
  {t: 17, gexplode: 1},
  {t: 17.5, mpart: 'g:sleeve34'},
  {t: 18.3, mpart: 'g:counter'},
  {t: 19.1, gexplode: 0, mpart: 'g:lever'},
  {t: 20.4, view: 'transfer', solo: ['transfer'], mpart: null},
  {t: 21, texplode: 1},
  {t: 21.4, mpart: 't:hlSleeve'},
  {t: 22.1, mpart: 't:idlerGear'},
  {t: 22.7, texplode: 0, mpart: 't:lever'},
  {t: 23.2, view: 'rearAxle', solo: ['rearAxle', 'rearProp'], mpart: null},
  {t: 23.5, mpart: 'r:oil'},
  {t: 23.8, rexplode: 1},
  {t: 24.3, mpart: 'r:pinion'},
  {t: 25, mpart: 'r:spiderGears'},
  {t: 25.5, rexplode: 0, mpart: 'r:carrier'},
  {t: 26, view: 'handbrake', solo: ['handbrake', 'rearAxle', 'w:RL', 'w:RR'], mpart: null},
  {t: 26.4, mpart: 'h:lever', park: 1},
  {t: 27, hexplode: 1},
  {t: 27.4, mpart: 'h:equalizer'},
  {t: 28, hexplode: 0, mpart: 'h:cable2'},
  {t: 28.5, park: 0},
  {t: 28.7, view: 'props', solo: ['rearProp', 'frontProp'], mpart: null},
  {t: 29.2, pexplode: 1},
  {t: 29.6, mpart: 'p:cbBearing'},
  {t: 30.2, mpart: 'p:sleeveYoke'},
  {t: 30.7, pexplode: 0, mpart: null},
  {t: 31, view: 'under', solo: null},
  {t: 32.9, view: 'fluids', solo: ['fluids', 'engine']},
  {t: 33.4, mpart: 'y:tank'},
  {t: 34.1, mpart: 'y:fuelFilter'},
  {t: 34.8, mpart: 'y:radiator'},
  {t: 35.5, mpart: null},
  {t: 35.8, view: 'exhaust', solo: ['exhaust', 'engine'], mpart: 'x:airCleaner'},
  {t: 36.5, mpart: 'x:frontPipe'},
  {t: 37.3, mpart: 'x:muffler'},
  {t: 38.1, mpart: 'x:tailPipe'},
  {t: 38.6, mpart: null},
  {t: 38.8, view: 'frontAxle', solo: ['frontAxle', 'frontProp', 'w:FL', 'w:FR']},
  {t: 39.4, fexplode: 1},
  {t: 39.8, mpart: 'f:ring'},
  {t: 40.5, mpart: 'f:shaftL'},
  {t: 41.1, fexplode: 0, mpart: null},
  {t: 41.6, view: 'wheel', wheel: 'FL', solo: ['w:FL'], glass: 0},
  {t: 42.6, wexplode: 1},
  {t: 43.4, part: 'pads', brake: 1},
  {t: 44.4, part: 'disc', brake: 0},
  {t: 45.2, part: 'bearingIn'},
  {t: 46, part: 'lockRing'},
  {t: 46.8, part: 'birfield'},
  {t: 47.8, view: 'wheel', wheel: 'RR', solo: ['w:RR'], part: null, wexplode: 0},
  {t: 48.8, wexplode: 1},
  {t: 49.6, part: 'shoes', brake: 1},
  {t: 50.8, part: 'cylinder', brake: 0},
  {t: 51.6, part: 'bearing'},
  {t: 52.4, part: 'drum'},
  {t: 53.2, view: 'side', solo: null, part: null, wexplode: 0, explode: 1},
  {t: 56.4, view: 'hero', explode: 0, glass: 0},
];
export const SCRIPT = [...START_SCRIPT, ...DRIVE_SCRIPT.map((e) => ({...e, t: Math.round((e.t + START.dur) * 100) / 100}))];

export const VIEW_LIST = ['hero', 'side', 'under', 'panels', 'engine', 'alternator', 'starter', 'injpump', 'clutch', 'pedals', 'steering', 'handbrake', 'brakes', 'maintenance', 'fluids', 'exhaust', 'dash', 'wiper', 'lights', 'heater', 'wiring', 'fuses', 'junction', 'gearbox', 'transfer', 'props', 'rearAxle', 'rearDiff', 'frontAxle', 'frontDiff', 'suspension', 'wheel'];

// ------------------------------------------------------------ angles, integrated once from the cascade
const DT = 1 / 240;
// dRL…dFR: each wheel's turn beyond its axle's mean through a curve (the differential's split); dFLa, dFRa: the
// front inner shafts' beyond the front carrier's (only while the hubs tie them to the wheels)
const KEYS = ['crank', 'input', 'counter', 'f1', 'f2', 'f3', 'f5', 'fR', 'main', 'tCounter', 'tLow', 'out', 'front', 'fIdler', 'rearProp', 'frontProp', 'wheel', 'wheelF', 'axleF', 'dist', 'dRL', 'dRR', 'dFL', 'dFR', 'dFLa', 'dFRa'];
/** a fresh set of angle accumulators */
export const newAngles = () => {
  const a = Object.fromEntries(KEYS.map((k) => [k, 0]));
  a.crank = 0.4;
  return a;
};
/** advance every accumulator by dt seconds of the cascade c (driver state s), the shafts shown at 1/play speed */
export const stepAngles = (acc, c, s, dt, play = PLAY) => {
  const w = (rps) => (rps * 2 * Math.PI * dt) / play;
  acc.crank += w(c.engine);
  acc.input += w(c.input);
  acc.counter += w(c.counter);
  acc.f1 += w(c.gearsOnMain[1]);
  acc.f2 += w(c.gearsOnMain[2]);
  acc.f3 += w(c.gearsOnMain[3]);
  acc.f5 += w(c.gearsOnMain[5]);
  acc.fR += w(c.gearsOnMain.R);
  acc.main += w(c.main);
  acc.tCounter += w(c.tCounter);
  acc.tLow += w(c.tLowOut);
  acc.out += w(c.rearOut);
  acc.front += w(c.frontOut);
  acc.fIdler += w(c.frontIdler);
  acc.rearProp += w(c.rearProp);
  acc.frontProp += w(c.frontProp);
  acc.wheel += w(c.rearWheel);
  acc.wheelF += w(c.frontWheel);
  acc.axleF += w(c.frontAxle);
  const W = c.wheels || {RL: c.rearWheel, RR: c.rearWheel, FL: c.frontWheel, FR: c.frontWheel};
  acc.dRL += w(W.RL - c.rearWheel);
  acc.dRR += w(W.RR - c.rearWheel);
  acc.dFL += w(W.FL - c.frontWheel);
  acc.dFR += w(W.FR - c.frontWheel);
  acc.dFLa += w((c.shaftFL ?? c.frontAxle) - c.frontAxle);
  acc.dFRa += w((c.shaftFR ?? c.frontAxle) - c.frontAxle);
  acc.dist += ((s.kmh / 3.6) * dt) / play;
  return acc;
};
/** the accumulators as the pose wants them: with the free gears gathered */
export const withFree = (o) => ({...o, free: {1: o.f1, 2: o.f2, 3: o.f3, 5: o.f5, R: o.fR}});
const TABLE = {};
{
  const n = Math.ceil((DURATION + 1) / DT) + 2;
  for (const k of KEYS) TABLE[k] = new Float64Array(n);
  const acc = newAngles();
  for (let i = 0; i < n; i++) {
    for (const k of KEYS) TABLE[k][i] = acc[k];
    const s = cycleAt((i + 0.5) * DT);
    stepAngles(acc, cascade(s), s, DT);
  }
}
const look = (A, t) => {
  const u = Math.max(0, Math.min(A.length - 2, t / DT));
  const i = Math.floor(u);
  return A[i] + (A[i + 1] - A[i]) * (u - i);
};
/** every member's angle (radians) at film time t, and the distance driven */
export const anglesAt = (t, scale = 1) => {
  const o = {};
  for (const k of KEYS) o[k] = look(TABLE[k], t) * scale;
  return withFree(o);
};
export const VIEW_SOLO = {
  hero: null,
  side: null,
  under: null,
  engine: ['engine', 'clutch'],
  alternator: ['engine', 'clutch'],
  starter: ['engine', 'clutch'],
  injpump: ['engine', 'fluids'],
  clutch: ['engine', 'clutch', 'pedals'],
  pedals: ['pedals', 'clutch', 'engine'],
  gearbox: ['gearbox'],
  transfer: ['transfer'],
  props: ['rearProp', 'frontProp'],
  rearAxle: ['rearAxle', 'rearProp', 'suspension'],
  frontAxle: ['frontAxle', 'frontProp', 'w:FL', 'w:FR', 'suspension'],
  rearDiff: ['rearAxle', 'rearProp', 'suspension'],
  frontDiff: ['frontAxle', 'frontProp', 'w:FL', 'w:FR', 'suspension'],
  steering: ['steering', 'frontAxle', 'w:FL', 'w:FR', 'suspension'],
  handbrake: ['handbrake', 'rearAxle', 'w:RL', 'w:RR', 'suspension'],
  fluids: ['fluids', 'engine'],
  exhaust: ['exhaust', 'engine'],
  dash: ['dash', 'steering', 'pedals', 'handbrake', 'engine'],
  wiper: ['wiper', 'dash', 'steering'],
  lights: ['lights', 'dash', 'steering', 'wiper'],
  heater: ['heater', 'dash', 'steering', 'pedals', 'wiper'],
  panels: ['panels', 'lights', 'frame'], // the lamps sit in the panels' openings; the rails stay as a ghost under the mounts
  suspension: ['suspension', 'frontAxle', 'rearAxle', 'frame'],
  brakes: ['pedals', 'engine', 'frontAxle', 'rearAxle', 'suspension', 'w:FL', 'w:FR', 'w:RL', 'w:RR', 'frame'],
  maintenance: null, // the whole truck: the service points are everywhere
  fuses: ['fusebox', 'engine', 'dash', 'lights', 'wiper', 'steering'],
  junction: ['fusebox', 'dash', 'lights', 'wiper', 'steering', 'pedals'],
};

// ------------------------------------------------------------ the display state at film time t
const flips = (key) => SCRIPT.filter((e) => e[key] !== undefined);
const lastSet = (key, t, def) => {
  const e = flips(key).filter((x) => x.t <= t).pop();
  return e ? e[key] : def;
};
const lastAt = (key, t) => flips(key).filter((x) => x.t <= t).pop()?.t ?? -9;
export const wheelAt = (t) => lastSet('wheel', t, 'FL');
export const partAt = (t) => lastSet('part', t, null);
export const modPartAt = (t) => lastSet('mpart', t, null); // the lit module part, full key ('g:lever')
/** an eased 0..1 for an on/off key, from its last flip */
export const eased = (key, t, dur = 0.8, def = 0) => {
  const on = lastSet(key, t, def);
  const prevE = flips(key).filter((x) => x.t <= t);
  const prev = prevE.length > 1 ? prevE[prevE.length - 2][key] : def;
  const k = ss(lastAt(key, t), lastAt(key, t) + dur, t);
  return prev + (on - prev) * k;
};
export const soloAt = (t) => lastSet('solo', t, null);
export const soloFade = (t) => {
  // 1 once the rest has gone; eases over 0.7 s after a solo change
  const e = flips('solo').filter((x) => x.t <= t).pop();
  if (!e || !e.solo) return 0;
  return ss(e.t + 0.3, e.t + 1.0, t);
};
export const viewAt = (t) => {
  const e = SCRIPT.filter((x) => x.view && x.t <= t).pop();
  return [e.t, e.view];
};

// ------------------------------------------------------------ views: target (metres), azimuth from +z toward +x, elevation, distance; u = seconds on
const VIEW_FN_MODEL = {
  hero: (u) => ({tx: 0.1, ty: 0.5, tz: -0.1, az: 38 + 2.2 * u, el: 17, d: 6.6, sx: 20, sy: 20}),
  side: (u) => ({tx: 0, ty: 0.5, tz: -0.1, az: 90 - 1.5 * u, el: 7 + 0.4 * u, d: 7.6, sx: 0, sy: 10}),
  under: (u) => ({tx: 0, ty: 0.45, tz: -0.1, az: 60 - 3 * u, el: -21, d: 6.2, sx: 0, sy: 0}),
  engine: (u) => ({tx: 0.0, ty: 0.78, tz: 1.3, az: 62 + 2.5 * u, el: 18, d: 2.7, sx: 0, sy: 10}), // from the left front: the intake side with the injection pump, pipes and nozzles, the timing covers and fan
  alternator: (u) => ({tx: 0.27, ty: 0.53, tz: 1.68, az: 24 + 10 * Math.sin(u / 5), el: -6, d: 0.7, sx: 0, sy: 0}), // from the right front, below the fan: the pulley, the frames and the vacuum pump behind
  injpump: (u) => ({tx: -0.3, ty: 0.84, tz: 1.42, az: -45 + 8 * Math.sin(u / 5), el: 25, d: 0.6, sx: 0, sy: 0}), // from the left front, above the inner fender's air cleaner: the pump's body with its head and governor housing; in the x-ray the body is glass and the inside shows, set apart the body lifts and the inside fans out along the axis
  starter: (u) => ({tx: -0.18, ty: 0.49, tz: 0.92, az: -112 + 8 * Math.sin(u / 5), el: -10, d: 0.85, sx: 0, sy: 0}), // from the left, a little behind and below: the yoke and the magnet switch side by side, the pinion at the housing's boss
  clutch: (u) => ({tx: -0.16, ty: 0.68, tz: 0.88, az: -112 + 2.5 * u, el: 14, d: 2.4, sx: 0, sy: 10}), // from the left and behind: the housing flank, release cylinder, line and pedal
  pedals: (u) => ({tx: -0.38, ty: 0.88, tz: 0.92, az: -138 + 2 * u, el: 14, d: 1.7, sx: 0, sy: 10}), // from the driver's door: the pedals on their bracket, the booster and masters through the wall
  gearbox: (u) => ({tx: 0.0, ty: 0.76, tz: 0.4, az: 80 + 2 * u, el: 16, d: 2.55, sx: 0, sy: 12}), // the lever and knob in frame
  transfer: (u) => ({tx: 0.02, ty: 0.74, tz: -0.04, az: 118 + 2 * u, el: 18, d: 2.35, sx: 0, sy: 12}), // the lever and knob in frame
  props: (u) => ({tx: 0.1, ty: 0.42, tz: 0.0, az: 58 + 2 * u, el: 10, d: 4.4, sx: 0, sy: 8}), // both shafts, transfer to axles
  rearAxle: (u) => ({tx: 0.0, ty: 0.4, tz: -1.3, az: 32 + 2.5 * u, el: 18, d: 2.5, sx: 0, sy: 10}),
  frontAxle: (u) => ({tx: 0.1, ty: 0.42, tz: 1.4, az: 212 + 2.5 * u, el: 21, d: 3.1, sx: 0, sy: 10}),
  rearDiff: (u) => ({tx: 0.03, ty: 0.37, tz: -1.4, az: 38 + 7 * Math.sin(u / 5), el: 16, d: 0.95, sx: 0, sy: 0}), // close on the third member from the front left: pinion nose, ring gear, case and gears
  frontDiff: (u) => ({tx: 0.2, ty: 0.37, tz: 1.42, az: 218 + 7 * Math.sin(u / 5), el: 18, d: 0.95, sx: 0, sy: 0}), // close on the front third member from behind, on the right of the offset housing
  steering: (u) => ({tx: -0.3, ty: 0.72, tz: 1.15, az: -52 + 2.5 * u, el: 22, d: 3.0, sx: 0, sy: 10}), // from the left front, above: wheel, column, gear, linkage and the pump side
  handbrake: (u) => ({tx: -0.25, ty: 0.58, tz: -0.4, az: -122 + 2.5 * u, el: 22, d: 3.7, sx: 0, sy: 8}), // from the left rear, above: the pull handle under the dash, the cable along the rail, the drums
  fluids: (u) => ({tx: 0.1, ty: 0.62, tz: 0.5, az: 62 - 2 * u, el: 17, d: 5.4, sx: 0, sy: 10}), // the whole right flank: tank and lines to the filter, radiator and hoses
  exhaust: (u) => ({tx: -0.05, ty: 0.45, tz: -0.1, az: -118 + 2 * u, el: 9, d: 6.0, sx: 0, sy: 6}), // the left flank, low: air cleaner and hose above, the centre pipe, muffler and tail pipe along the left rail
  wiper: (u) => ({tx: -0.05, ty: 1.3, tz: 0.75, az: 24 - 2 * u, el: 26, d: 3.0, sx: 0, sy: 2}), // from ahead and above, a little to the left: the arms on the glass, the motor and rods under the cowl, the stalk on the column behind
  dash: (u) => ({tx: -0.45, ty: 1.12, tz: 0.62, az: -165 + 1.5 * u, el: 13, d: 1.2, sx: 0, sy: 0}),
  panels: (u) => ({tx: 0, ty: 0.95, tz: -0.2, az: -40 + 2 * u, el: 16, d: 7.4, sx: 0, sy: 10}), // the whole truck from the driver's front quarter, as the owner's photos
  heater: (u) => ({tx: 0.32, ty: 1.0, tz: 0.72, az: 198 + 2 * u, el: 12, d: 1.65, sx: 0, sy: 0}), // from the passenger seat: the control panel face on, the blower nearest, the heater unit behind the centre stack
  suspension: (u) => ({tx: 0, ty: 0.42, tz: 0.05, az: 62 - 2 * u, el: 7, d: 5.4, sx: 0, sy: 8}), // low from the left front: both leaf packs, the shocks and the bar under the frame
  brakes: (u) => ({tx: -0.05, ty: 0.5, tz: 0.3, az: 80 - 2 * u, el: 5, d: 5.8, sx: 0, sy: 8}), // from the left: the pedal box through the wall, the tubes along the left rail to both axles
  maintenance: (u) => ({tx: 0, ty: 0.55, tz: 0.25, az: 48 - 3 * u, el: 18, d: 7.0, sx: 0, sy: 10}), // the whole truck from the left front, a little high: the plugs, filters and reservoirs all round it
  lights: (u) => ({tx: 0, ty: 0.85, tz: 0.5, az: 34 + 2 * u, el: 13, d: 7.0, sx: 0, sy: 10}), // the whole truck from the left front, low: the headlamps and turn lamps lit, the rear lamps behind, the ghost body round them
  wiring: (u) => ({tx: 0, ty: 0.8, tz: 0.3, az: 42 + 1.5 * u, el: 26, d: 7.2, sx: 0, sy: 10}), // from higher: every harness, fuse box, relay and lamp with the rest of the truck faded // from the driver's seat: the meter through the wheel, the key on the column's right, the handle at the dash edge
  fuses: (u) => ({tx: 0.6, ty: 1.0, tz: 1.46, az: -40 + 2 * u, el: 48, d: 0.8, sx: 0, sy: 0}), // relay block No.2 from the right front, above: the lid lifted, the links and fuses in their rows, the relays beside them, the battery ahead
  junction: (u) => ({tx: -0.69, ty: 0.98, tz: 0.8, az: -111 + 1.5 * u, el: 4, d: 0.96, sx: 0, sy: 0}), // junction block No.1 at the left kick panel seen across the cab from above the tunnel, behind the dash: the face with its fuse rows, the relays, the connectors on top
  // a wheel end from ahead (front) or behind (rear), the axis running across the screen so the exploded stack reads
  wheel: (u, sel = 'FL') => {
    const sx = sel.endsWith('L') ? -1 : 1;
    const front = sel.startsWith('F');
    const x = sx * ((front ? L.XF : L.XR) + 0.3);
    const az = front ? sx * (32 - 1.5 * u) : 180 - sx * (32 - 1.5 * u);
    return {tx: x, ty: 0.37, tz: front ? L.ZF : L.ZR, az, el: 14, d: 2.7, sx: 0, sy: 0};
  },
};
/** the views in three.js's world: truck.js mirrors the vehicle frame in x (its +x, the truck's right, renders at −x), so the targets, azimuths and screen shifts mirror too */
export const VIEW_FN = Object.fromEntries(
  Object.entries(VIEW_FN_MODEL).map(([k, f]) => [
    k,
    (...a) => {
      const c = f(...a);
      return {...c, tx: -c.tx, az: -c.az, sx: -(c.sx ?? 0)};
    },
  ]),
);
export const soloFor = (view, sel = 'FL') => (view === 'wheel' ? [`w:${sel}`] : VIEW_SOLO[view] ?? null);
/** close views look inside: the ghost body and the frame step back so the rails do not cross the mechanism */
// the sprung mass rests REST_RISE above the drawn pose (suspension.js): a view aimed at something on the frame looks that
// much higher; the whole-truck, axle, wheel and suspension views aim where they always did
const UNSPRUNG_VIEWS = new Set(['hero', 'side', 'under', 'rearAxle', 'rearDiff', 'frontAxle', 'frontDiff', 'suspension', 'brakes', 'wheel', 'props']);
export const camTargetAt = (v, u, wheel) => {
  const t = VIEW_FN[v](u, wheel);
  if (!UNSPRUNG_VIEWS.has(v)) t.ty += REST_RISE;
  return t;
};

export const CLOSE = new Set(['engine', 'alternator', 'starter', 'injpump', 'clutch', 'pedals', 'steering', 'handbrake', 'dash', 'heater', 'fuses', 'junction', 'gearbox', 'transfer', 'props', 'rearAxle', 'frontAxle', 'rearDiff', 'frontDiff', 'wheel']); // the wiper view stays wide: the ghost glass must show under the blades
const VIEWS = SCRIPT.filter((e) => e.view).map((e) => [e.t, e.view]);
export const blend = (a, b, k, backOff = true) => {
  const o = {};
  for (const key in b) o[key] = key === 'az' ? a.az + ((((b.az - a.az + 540) % 360) - 180) * k) : a[key] + (b[key] - a[key]) * k;
  const swing = Math.min(1, Math.abs(((b.az - a.az + 540) % 360) - 180) / 90);
  if (backOff) o.d += Math.max(0, Math.max(a.d, b.d) + 1.1 * swing - o.d) * Math.sin(Math.PI * k);
  return o;
};
export const camAt = (t) => {
  let i = 0;
  while (i < VIEWS.length - 1 && VIEWS[i + 1][0] <= t) i++;
  const view = (j, tt) => camTargetAt(VIEWS[j][1], tt - VIEWS[j][0], wheelAt(VIEWS[j][0] + 0.001));
  const cur = view(i, t);
  if (i === 0) return cur;
  const k = ss(VIEWS[i][0], VIEWS[i][0] + 1.7, t);
  if (k >= 1) return cur;
  return blend(view(i - 1, t), cur, k);
};

/** the truck's pose at film time t: angles, the driver's state and the display state */
/** 1 in a wide view, 0 in a close one, eased over the camera move */
export const wideAt = (t) => {
  let i = 0;
  while (i < VIEWS.length - 1 && VIEWS[i + 1][0] <= t) i++;
  const cur = CLOSE.has(VIEWS[i][1]) ? 0 : 1;
  if (i === 0) return cur;
  const prev = CLOSE.has(VIEWS[i - 1][1]) ? 0 : 1;
  return prev + (cur - prev) * ss(VIEWS[i][0], VIEWS[i][0] + 1.2, t);
};
export const poseAt = (t) => {
  const s = cycleAt(t);
  const A = anglesAt(t);
  const wide = wideAt(t);
  return {
    angles: A,
    dist: A.dist,
    gear: s.gear,
    range: s.range,
    hubs: s.hubs,
    clutch: s.clutch,
    glass: eased('glass', t, 0.8),
    body: 0.85 * eased('body', t, 1.0) * (0.3 + 0.7 * wide),
    frame: 0.22 + 0.78 * wide,
    solo: soloAt(t),
    fade: soloFade(t),
    explode: eased('explode', t, 1.2),
    wheelSel: wheelAt(t),
    wheelExplode: eased('wexplode', t, 1.0),
    wheelPart: partAt(t),
    ...Object.fromEntries(Object.values(MODS).map((m) => [m.pose, eased(m.ev, t, 1.0)])),
    modPart: modPartAt(t),
    parts: modPartAt(t) ? [modPartAt(t)] : [],
    brake: eased('brake', t, 0.35),
    park: eased('park', t, 0.6),
    flow: eased('flow', t, 0.5),
    eflow: ELEC_VIEWS.has(viewAt(t)) ? 1 : 0,
    time: t,
    hubLock: s.hubs === 'LOCK' ? 1 : 0,
    steer: s.steer ?? 0,
    driver: s,
  };
};

// ------------------------------------------------------------ labels: which parts each view names
export const LABELS = {
  hero: ['engine', 'gearbox', 'transfer', 'rearProp', 'rearDiff', 'frontProp', 'frontDiff', 'tyre', 'u:rMainLeaf', 'frame'],
  side: ['engine', 'clutch', 'gearbox', 'transfer', 'rearProp', 'p:cbBearing', 'rearDiff', 'frontProp', 'frontDiff', 'u:rMainLeaf'],
  under: ['rearProp', 'p:cbBearing', 'frontProp', 'rearDiff', 'frontDiff', 'transfer', 'r:housing', 'f:housing', 'p:sleeveYoke', 'p:uj3'],
  engine: ['e:block', 'e:crankshaft', 'e:pistons', 'e:camshaft', 'e:injPump', 'e:nozzles', 'e:intakeManifold', 'e:timingCover1', 'e:fan', 'e:oilPan', 'e:dipstick', 'c:flywheel'],
  alternator: ['e:altPulley', 'e:altFan', 'e:altFrontFrame', 'e:altRotor', 'e:altStator', 'e:altRearFrame', 'e:altRectifier', 'e:altBrushes', 'e:altBrushCover', 'e:vacuumPump', 'e:altBracket', 'e:vBelt', 'e:altWire'],
  starter: ['e:stPinion', 'e:stClutch', 'e:stIdleGear', 'e:stDriveHousing', 'e:stArmature', 'e:stYoke', 'e:stBrushes', 'e:stEndCover', 'e:stMagnetSwitch', 'c:ringGear', 'e:battCables', 'd:stWire'],
  injpump: ['e:injPumpPulley', 'e:ipShaft', 'e:ipVanePump', 'e:ipGovGears', 'e:ipFlyweights', 'e:ipLevers', 'e:ipGovCover', 'e:ipCamPlate', 'e:ipRollerRing', 'e:ipPlunger', 'e:ipControlCollar', 'e:ipDeliveryValves', 'e:ipTimer', 'e:ipACSD', 'e:fuelCutSolenoid'],
  clutch: ['c:flywheel', 'c:facings', 'c:pressurePlate', 'c:releaseBearing', 'c:fork', 'g:input', 'c:releaseCylinder', 'c:hose', 'c:masterCylinder', 'c:pedal'],
  pedals: ['c:pedal', 'k:brakePedal', 'k:accelPedal', 'k:pedalBracket', 'k:booster', 'k:brakeMaster', 'c:masterCylinder', 'k:accelLink', 'k:accelCable', 'k:vacuumHose', 'k:frontTubes', 'k:rearTube'],
  gearbox: ['g:input', 'g:counter', 'g:main', 'g:sleeve34', 'g:fork34', 'g:lever', 'g:knob', 'g:case', 'g:fillPlug', 'g:drainPlug', 'g:breather', 'g:oil', 'g:adapter', 'transfer'],
  transfer: ['t:inputGear', 't:counterGear', 't:lowGear', 't:hlSleeve', 't:fwSleeve', 't:idlerGear', 't:frontFlange', 't:rearFlange', 't:lever', 't:knob', 't:fillPlug', 't:drainPlug', 't:breather', 'frontProp', 'rearProp'],
  props: ['p:rFlangeYoke1', 'p:uj1', 'p:iShaft', 'p:cbBearing', 'p:cbFlange', 'p:sleeveYoke', 'p:rShaft', 'p:uj3', 'p:fSleeveYoke', 'p:fShaft', 'p:fGuard', 'transfer'],
  rearAxle: ['rearDiff', 'r:ring', 'r:pinion', 'r:spiderGears', 'r:sideGears', 'r:carrier', 'r:housing', 'r:fillPlug', 'r:drainPlug', 'r:breather', 'r:oil', 'u:rMainLeaf', 'p:uj3', 'p:sleeveYoke', 'p:cbBearing'],
  frontAxle: ['frontDiff', 'f:ring', 'f:pinion', 'f:shaftL', 'cv', 'knuckle', 'hub', 'f:housing', 'f:fillPlug', 'f:breather', 'w:FL:knucklePlug', 'frontProp', 'tyre'],
  rearDiff: ['r:pinFlange', 'r:pinion', 'r:pinBearingF', 'r:spacer', 'r:ring', 'r:ringBolts', 'r:diffCase', 'r:sideGears', 'r:spiderGears', 'r:crossPin', 'r:sideBearings', 'r:adjNuts', 'r:bearingCaps', 'r:carrier'],
  frontDiff: ['f:pinFlange', 'f:pinion', 'f:pinBearingF', 'f:spacer', 'f:ring', 'f:ringBolts', 'f:diffCase', 'f:sideGears', 'f:spiderGears', 'f:crossPin', 'f:sideBearings', 'f:adjNuts', 'f:bearingCaps', 'f:carrier', 'f:shaftL', 'f:shaftR'],
  steering: ['s:wheel', 's:columnTube', 's:interShaft', 's:gearBox', 's:pitmanArm', 's:dragLink', 's:tieRod', 's:damper', 's:psPump', 's:psReservoir', 's:pressureLine', 's:speedoCable'],
  handbrake: ['h:lever', 'h:cable1', 'h:pulley', 'h:interLever', 'h:equalizer', 'h:cable2', 'h:guideLevers', 'w:RL:handbrake', 'w:RL:drum', 'rearDiff'],
  fluids: ['y:tank', 'y:fillerPipe', 'y:mainTube', 'y:returnTube', 'y:fuelFilter', 'y:filterHose', 'y:radiator', 'y:radCap', 'y:upperHose', 'y:lowerHose', 'y:waterOutlet', 'y:reserveTank', 'engine'],
  exhaust: ['x:airInlet', 'x:airCleaner', 'x:airHose', 'e:intakeManifold', 'e:exhaustManifold', 'x:frontPipe', 'x:crossover', 'x:muffler', 'x:tailPipe', 'x:hangers', 'x:heatShields'],
  dash: ['d:key', 'd:ignSwitch', 'd:speedo', 'd:tacho', 'd:fuelGauge', 'd:tempGauge', 'd:warnLamps', 'd:glowTimer', 'd:ipHarness', 'd:parkSwitch', 's:wheel', 'h:lever'],
  wiper: ['v:stalk', 'v:combSwitch', 'b:fuseWiper', 'v:motorWire', 'v:motor', 'v:crank', 'v:linkRod1', 'v:pivotL', 'v:armL', 'v:bladeL', 'v:washerTank', 'v:nozzles'],
  panels: ['o:hood', 'o:grille', 'o:frontBumper', 'o:fenderL', 'o:apronL', 'o:cowl', 'o:windshield', 'o:roof', 'o:doorFL', 'o:doorRL', 'o:pillars', 'o:rockers', 'o:mirrors', 'o:cabMounts', 'o:backPanel', 'o:headerBoard', 'o:bedSideL', 'o:wheelHouses', 'o:tailgate', 'o:rearBumper', 'o:mudguards', 'o:bedMounts'],
  heater: ['i:ctrlPanel', 'i:fanSwitch', 'i:tempCable', 'i:inletBox', 'i:blowerMotor', 'i:resistor', 'i:heaterCore', 'i:mixDoor', 'i:modeDoors', 'i:defDuct', 'i:centerRegisters', 'i:footDucts'],
  suspension: ['u:fMainLeaf', 'u:fLeaves', 'u:fHanger', 'u:fShackle', 'u:fUBolts', 'u:fPlate', 'u:fShocks', 'u:fBumpStops', 'u:tRod', 'u:rMainLeaf', 'u:rShackle', 'u:rShocks', 'u:rUBolts'],
  brakes: ['k:brakePedal', 'k:booster', 'k:vacuumHose', 'e:vacuumPump', 'k:brakeMaster', 'k:brakeReservoir', 'k:frontTubes', 'k:frontHoses', 'w:FL:caliper', 'w:FL:disc', 'k:lspv', 'k:rearHose', 'k:axleTubes', 'w:RL:drum', 'w:RL:cylinder'],
  maintenance: ['e:oilDrain', 'e:oilFilter', 'x:airElement', 'y:fuelFilter', 'e:vBelt', 'k:brakeReservoir', 'c:reservoir', 's:psReservoir', 'y:reserveTank', 'g:fillPlug', 't:fillPlug', 'r:fillPlug', 'f:fillPlug', 'w:FL:knucklePlug', 'p:uj1', 'e:timingBelt'],
  lights: ['a:lightStalk', 'b:fuseTail', 'a:flasher', 'a:hazardSwitch', 'b:headRelay', 'a:frontHarness', 'a:headlampL', 'a:frontTurnL', 'a:sideTurnL', 'a:rearHarness', 'a:rearLampL', 'a:licenceLamp'],
  wiring: ['e:battery', 'd:fusibleLink', 'e:fuseBox', 'b:headRelay', 'd:ipHarness', 'd:ignSwitch', 'e:altWire', 'e:stMagnetSwitch', 'e:glowPlugs', 'b:fuseTail', 'a:headlampL', 'a:rearLampL'],
  fuses: ['e:battery', 'd:fusibleLink', 'e:fuseBox', 'b:rbLid', 'b:rbLinkGen', 'b:rbLinkAm1', 'b:fuseHazHorn', 'b:fuseHeadL', 'b:headRelay', 'b:rbRelayC', 'e:glowRelay', 'd:starterRelay'],
  junction: ['d:cowlHarness', 'd:ipHarness', 'b:jbBody', 'b:jbConnectors', 'b:fuseEngine', 'b:fuseTail', 'b:fuseWiper', 'b:fuseStop', 'b:fuseTurn', 'b:tailRelay', 'b:hornRelay', 'a:flasher'],
};
/** name and purpose of a part by its full key: 'w:FL:disc', 'gear:3' or a drivetrain key */
export const describe = (key) => {
  if (!key) return null;
  let nm;
  let info;
  if (key.startsWith('w:')) {
    const [, wn, k] = key.split(':');
    const kind = wn.startsWith('F') ? 'front' : 'rear';
    const row = WHEEL_PARTS[kind].find((r) => r[0] === k);
    if (!row) return null;
    nm = {tr: row[1], en: row[2]};
    info = INFO[`${kind}:${k}`] || {};
  } else if (key[1] === ':' && MOD_BY_PRE[key.slice(0, 2)]) {
    const k = key.slice(2);
    const row = MOD_BY_PRE[key.slice(0, 2)].list.find((r) => r[0] === k);
    if (!row) return null;
    nm = {tr: row[1], en: row[2]};
    info = INFO[key] || {};
  } else if (key.startsWith('gear:')) {
    const g = key.slice(5);
    nm = {tr: g === 'R' ? 'Geri vites dişlisi' : `${g}. vites dişlisi`, en: g === 'R' ? 'Reverse gear' : `${g}${g === '1' ? 'st' : g === '2' ? 'nd' : g === '3' ? 'rd' : 'th'} gear`};
    info = INFO.gear;
  } else {
    nm = PARTS[key] || EXTRA_NAMES[key];
    info = INFO[key];
    const base = frontOf(key);
    if (base && (PARTS[base] || EXTRA_NAMES[base])) {
      const bn = PARTS[base] || EXTRA_NAMES[base];
      if (!nm) nm = {tr: `Ön ${bn.tr.charAt(0).toLowerCase()}${bn.tr.slice(1)}`, en: `Front ${bn.en.charAt(0).toLowerCase()}${bn.en.slice(1)}`};
      if (!info) info = INFO[base];
    }
    if (!nm) return null;
    info = info || {};
  }
  const n = ps(nm);
  const d = ps(info);
  // a service point's card carries its schedule line
  const mt = MAINT[key];
  if (mt) d.p = `${d.p ? d.p + ' ' : ''}${tx('BAKIM', 'SERVICE')}: ${tx(mt.tr, mt.en)}${mt.qty ? ` · ${mt.qty}` : ''}${mt.grade ? ` · ${mt.grade}` : ''}${mt.src ? ` (${tx('kaynak', 'source')}: ${mt.src})` : ''}`;
  // a part number given as {tr, en} carries a word that needs the page's language
  const pn = info.pn && typeof info.pn === 'object' ? tx(info.pn.tr, info.pn.en) : info.pn;
  return {key, name: n.p, sub: n.s, p: d.p, s: d.s, tr: info.tr, en: info.en, pn};
};
/** the full key of the film's lit wheel part, or the live page's own */
export const fullPart = (pose, live) => (live ? live.part : pose.modPart ? pose.modPart : pose.wheelPart ? `w:${pose.wheelSel}:${pose.wheelPart}` : null);

const WHEEL_LABELS = {
  front: ['tyre', 'hub', 'disc', 'caliper', 'lockBody', 'knuckle', 'birfield', 'bearingIn'],
  rear: ['tyre', 'drum', 'shoes', 'cylinder', 'axleShaft', 'bearing', 'backing', 'flange'],
};
const MOD_NAMES = Object.fromEntries(
  Object.values(MODS)
    .filter((m) => m.names !== false)
    .flatMap((m) => m.list.map(([k, tr, en]) => [`${m.pre}${k}`, {tr, en}])),
);
/** a callout carries the bare name: what follows the first "(", ":" or ";" (numbers, places, terminals) stays on the
 * list row and the card, and a name longer than a label column is cut at a word with an ellipsis */
export const shortName = (s) => {
  // parenthesised asides go first ("Pano (cowl) tesisatı" → "Pano tesisatı"), then the clause after ":" or ";" unless
  // the head alone says too little ("C yuvası: yakıt ısıtıcı rölesi"), then a list's first item
  let t = (s || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  const m = t.match(/^([^:;]*?)\s*([:;])\s*(.*)$/s);
  if (m) t = m[1].length < 10 && m[2] === ':' && !/\d/.test(m[1]) ? `${m[1]}: ${m[3].split(/[,;:]/)[0]}` : m[1];
  const c = t.indexOf(', ');
  if (c >= 8) t = t.slice(0, c);
  t = t.replace(/[,\s]+$/, '').trim() || s || '';
  if (t.length > 30) {
    const cut = t.lastIndexOf(' ', 28);
    t = `${(cut > 12 ? t.slice(0, cut) : t.slice(0, 28)).replace(/\s+(ve|ile|and|of|to|the|&)$/i, '').replace(/[,:\s]+$/, '')}…`;
  }
  return t;
};
export function makeLabels(st) {
  const ALL_NAMES = {...PARTS, ...EXTRA_NAMES, ...MOD_NAMES};
  return (view, o, ctx = {}) => {
    if (o < 0.02) return [];
    let keys = LABELS[view] || [];
    let names = ALL_NAMES;
    if (view === 'wheel') {
      const sel = ctx.wheel || 'FL';
      const kind = sel.startsWith('F') ? 'front' : 'rear';
      names = Object.fromEntries(WHEEL_PARTS[kind].map(([k, tr, en]) => [`w:${sel}:${k}`, {tr, en}]));
      // a lit part gets the only label; otherwise the main pieces
      keys = (ctx.part ? [ctx.part] : WHEEL_LABELS[kind]).map((k) => `w:${sel}:${k}`);
    }
    // a clicked drivetrain part gets its own label wherever the camera is
    if (ctx.partKey && !ctx.partKey.startsWith('w:') && view !== 'wheel') {
      const d = describe(ctx.partKey);
      if (d) {
        names = {...names, [ctx.partKey]: {tr: d.name, en: d.name}};
        keys = [...keys.filter((k) => k !== ctx.partKey), ctx.partKey];
      }
    }
    const pts = keys
      .map((k) => ({k, at: k === ctx.partKey ? st.truck.partAt(k) : st.truck.at(k)}))
      .filter((x) => x.at)
      .map((x) => ({k: x.k, at: st.project(...x.at)}))
      .filter((x) => x.at && x.at[0] > 300 && x.at[0] < 1300 && x.at[1] > 110 && x.at[1] < 560);
    // two columns, stacked by height so no two labels touch
    const Lc = pts.filter((x) => x.at[0] < 800).sort((a, b) => a.at[1] - b.at[1]);
    const Rc = pts.filter((x) => x.at[0] >= 800).sort((a, b) => a.at[1] - b.at[1]);
    const out = [];
    const stack = (col, x, w) => {
      let y = 128;
      for (const c of col) {
        y = Math.max(y, Math.min(520, c.at[1] - 10));
        out.push({name: shortName(ps(names[c.k]).p), sub: '', at: c.at, label: [x, y], w, o});
        y += 36;
      }
    };
    stack(Lc, 318, 170);
    stack(Rc, 1112, 170);
    return out;
  };
}

// ------------------------------------------------------------ the operator's pointer
const REST = [[840, 470], [720, 420], [920, 520], [780, 380]];
export function makeCursor(ui) {
  const EV = SCRIPT.filter((e) => e.t > 0).flatMap((e) => {
    if (e.part) ui.buildParts(wheelAt(e.t));
    const out = [];
    let dt = 0;
    if (e.view && e.view !== 'wheel') out.push({t: e.t, spot: ui.spots[e.view]}), (dt += 0.4);
    if (e.glass !== undefined) out.push({t: e.t + dt, spot: ui.spots[e.glass ? 'glass' : 'solid']}), (dt += 0.4);
    if (e.solo !== undefined) out.push({t: e.t + dt, spot: ui.spots.isolate}), (dt += 0.4);
    if (e.explode !== undefined) out.push({t: e.t + dt, spot: ui.spots.explode}), (dt += 0.4);
    if (e.body !== undefined) out.push({t: e.t + dt, spot: ui.spots.body}), (dt += 0.4);
    if (e.labels !== undefined) out.push({t: e.t + dt, spot: ui.spots.labels}), (dt += 0.4);
    if (e.wheel !== undefined) out.push({t: e.t + dt, spot: ui.spots[e.wheel]}), (dt += 0.4);
    if (e.wexplode !== undefined) out.push({t: e.t + dt, spot: ui.spots.explode}), (dt += 0.4);
    if (e.brake !== undefined) out.push({t: e.t + dt, spot: ui.spots.brake}), (dt += 0.4);
    if (e.park !== undefined) out.push({t: e.t + dt, spot: ui.spots.park}), (dt += 0.4);
    for (const m of Object.values(MODS)) if (e[m.ev] !== undefined) out.push({t: e.t + dt, spot: ui.spots.explode}), (dt += 0.4);
    if (e.mpart && MOD_BY_PRE[e.mpart.slice(0, 2)]) {
      ui.buildParts(MOD_BY_PRE[e.mpart.slice(0, 2)].view);
      out.push({t: e.t + dt, spot: ui.partSpot(e.mpart.slice(2))});
    }
    if (e.part) out.push({t: e.t + dt, spot: ui.partSpot(e.part), part: e.part, wheel: wheelAt(e.t)});
    return out;
  });
  const WP = [[0, 900, 600]];
  EV.forEach((e, i) => {
    WP.push([e.t - 0.16, ...e.spot], [e.t + 0.2, ...e.spot]);
    WP.push([e.t + 1.3, ...REST[i % REST.length]]);
  });
  WP.sort((a, b) => a[0] - b[0]);
  return (t) => {
    let i = 0;
    while (i < WP.length - 2 && t > WP[i + 1][0]) i++;
    const [t0, x0, y0] = WP[i];
    const [t1, x1, y1] = WP[i + 1];
    const k = ss(t0, t1, t);
    const len = Math.hypot(x1 - x0, y1 - y0);
    const bow = Math.sin(Math.PI * k) * Math.min(24, len * 0.07);
    let press = false;
    let ring = 0;
    let rx = 0;
    let ry = 0;
    for (const e of EV) {
      if (t >= e.t - 0.07 && t < e.t + 0.09) press = true;
      if (t >= e.t && t < e.t + 0.55) {
        ring = 1 - (t - e.t) / 0.55;
        [rx, ry] = e.spot;
      }
    }
    return {x: x0 + (x1 - x0) * k + (len ? (-(y1 - y0) / len) * bow : 0), y: y0 + (y1 - y0) * k + (len ? ((x1 - x0) / len) * bow : 0), press, ring, ringX: rx, ringY: ry};
  };
}

// ------------------------------------------------------------ the overlay's data for a frame
export function makeConsoleFrame(ui, st) {
  const labels = makeLabels(st);
  ui.setTicks(TICKS, CYCLE_DUR);
  // pose: the truck's pose (poseAt or the live page's own); cam: the view name; live: the page's own state when driven
  return (t, {pose, cam, cursor, since, live}) => {
    const d = pose.driver;
    const casc = cascade(d);
    const labelsOn = live ? live.overlays.labels : eased('labels', t, 0.5, 0);
    const vis = labelsOn * ss(1.1, 1.7, since);
    ui.update({
      kmh: d.kmh,
      rpm: d.rpm,
      gear: d.gear,
      range: d.range,
      hubs: d.hubs,
      clutch: d.clutch,
      shift: d.shift,
      ign: d.ign ?? 'ON',
      engineOn: d.engineOn ?? true,
      glow: d.glow ?? 0,
      crank: !!d.crank,
      steer: d.steer ?? 0,
      wiper: d.wiper ?? 'OFF',
      wip: st.truck.wiperState ? st.truck.wiperState() : null,
      fan: d.fan ?? 'OFF',
      temp: d.temp ?? 'HOT',
      hmode: d.hmode ?? 'FOOTDEF',
      inlet: d.inlet ?? 'FRESH',
      hv: st.truck.heaterState ? st.truck.heaterState() : null, // the heater's state (heater.js): the fan's step and speed, the levers, whether the motor runs
      brakeOn: live ? !!live.overlays.brake : (pose.brake ?? 0) > 0.5, // the pedal: the FREN toggle on the page, the cycle's braking in the film
      parkOn: live ? !!live.overlays.park : (pose.park ?? 0) > 0.5,
      light: d.light ?? 'OFF',
      beam: d.beam ?? 'LO',
      turn: d.turn ?? 'OFF',
      hazard: !!d.hazard,
      horn: !!d.horn,
      lt: st.truck.lightsState ? st.truck.lightsState() : null,
      fb: st.truck.fuseState ? st.truck.fuseState() : null, // the fuse blocks' state (fusebox.js): the fuses carrying voltage // the lights module's state (lights.js): what is lit, the flasher's beat // the wiper module's state (wiper.js): mode, running, rpm, arm angle, sweep
      link: st.truck.link, // the steering linkage's solve (truck.js): knuckle angles, pitman swing, wheel angle
      susp: st.truck.susp ? st.truck.susp() : null, // the suspension motion (truck.js): each spring's deflection, pitch, roll, bumper contact
      casc,
      auto: live ? live.auto : true,
      tau: live ? live.tau : t,
      dur: CYCLE_DUR,
      cycleK: (live ? live.tau : t) / CYCLE_DUR,
      phase: phaseAt(live ? live.tau : t),
      playText: live ? live.playText : tx('1 / 10 HIZ', '1 / 10 SPEED'),
      playK: live ? live.playK : 0.33,
      paused: live ? live.paused : false,
      sound: live ? !!live.sound : false, // the engine sound (live page only; the film is silent)
      suspGain: live ? live.suspGain || 1 : 1, // the suspension display scale and the load preset (live page only): the chips' labels
      loadK: live ? live.loadK || 'empty' : 'empty',
      proc: live ? live.proc || null : null, // the maintenance job being played (procedure.js): the strip under the card
      cam,
      cut: live ? live.cut : isExploded(pose) ? 'explode' : pose.glass > 0.5 ? 'glass' : 'solid',
      overlays: live ? live.overlays : {labels: labelsOn > 0.5 ? 1 : 0, body: pose.body > 0.3 ? 1 : 0, frame: 1, isolate: pose.solo ? 1 : 0, charts: 1, brake: pose.brake > 0.5 ? 1 : 0, park: pose.park > 0.5 ? 1 : 0, flow: pose.flow > 0.5 ? 1 : 0, schematic: 0},
      lowBlocked: live ? live.lowBlocked : false,
      scale: live ? live.scale : 1,
      wheel: live ? live.wheel : pose.wheelSel,
      part: live ? live.litShort : pose.modPart ? pose.modPart.slice(2) : pose.wheelPart,
      parts: live ? live.parts : pose.modPart ? [pose.modPart.slice(2)] : pose.wheelPart ? [pose.wheelPart] : [],
      selected: live ? live.selected : fullPart(pose, null) ? [describe(fullPart(pose, null))].filter(Boolean) : [],
      live: !!live,
      info: describe(fullPart(pose, live)),
      hover: live ? live.hover : null,
      callouts: labels(cam, Math.max(vis, live && live.part ? 1 : 0), {wheel: live ? live.wheel : pose.wheelSel, part: pose.wheelPart, partKey: fullPart(pose, live)}),
      cursor,
    });
  };
}

export function makeFilm() {
  return async ({canvas, capture}) => {
    const st = createTruckStage({canvas});
    const resize = () => st.resize(1600, 900, capture ? devicePixelRatio || 1 : Math.min(devicePixelRatio || 1, 2));
    resize();
    const ui = createConsole(document.getElementById('app'));
    const cursorAt = makeCursor(ui);
    const frame = makeConsoleFrame(ui, st);
    window.LN = st;
    return {
      resize,
      render(t) {
        const pose = poseAt(t);
        const cam = camAt(t);
        st.frame(pose, {...cam, az: cam.az * D2R, el: cam.el * D2R});
        const [vt0, view] = viewAt(t);
        frame(t, {pose, cam: view, cursor: cursorAt(t), since: t - vt0});
        return {};
      },
    };
  };
}

export const run = () => runSim(DEFAULTS, makeFilm());
