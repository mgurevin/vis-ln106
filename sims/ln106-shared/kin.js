// Toyota Hilux LN106 (1988-97, 3L 2.8 diesel, double cab 4x4, leaf-sprung live axles front and rear, G52 5-speed +
// Aisin gear-driven two-speed transfer, manual free-wheeling hubs) drivetrain kinematics.
// One source of numbers: every shaft speed, gauge, chart and label reads from SPEC and the functions below, and the
// same functions pose the parts. Units: metres, seconds, rpm where named; vehicle frame x right, y up, z forward.
// Part names are bilingual, Turkish first: {tr, en}.

export const SPEC = {
  // 3L: EEC rating for the European / Turkish LHD trucks (JIS net: 91 PS, 188 Nm)
  engine: {code: '3L', cc: 2779, bore: 96, stroke: 96, cyl: 4, cr: 22.2, kw: 64, ps: 87, pRpm: 3800, nm: 178, tRpm: 2400, idle: 700, max: 4400, fire: [1, 3, 4, 2], clutch: 236},
  // G52: 5 forward, constant mesh, 4th direct; tooth counts chosen so each ratio reproduces the catalogue figure to
  // three decimals ((counter driven / input) × (mainshaft gear / counter gear))
  gearbox: {
    code: 'G52',
    ratios: {1: 3.928, 2: 2.333, 3: 1.451, 4: 1.0, 5: 0.851, R: 4.743},
    input: [18, 30], // input gear : counter driven gear
    pairs: {1: [14, 33], 2: [25, 35], 3: [31, 27], 5: [47, 24], R: [13, 37]}, // [counter gear, mainshaft gear]
    C: 0.085, // centre distance, input/main shaft to countershaft
  },
  // Aisin gear-driven two-speed transfer (RF1A family), part-time, 2H / 4H / 4L; low = (39/23) × (47/35) = 2.277
  transfer: {code: 'RF1A', hi: 1.0, lo: 2.277, input: [23, 39], low: [35, 47], front: [30, 36, 30], C: 0.075},
  final: {ratio: 41 / 9, ring: 41, pinion: 9, rear: 8, front: 8}, // 41 : 9 = 4.556 per the EPC (LN106R-PRMRS), Toyota 8-inch ring gear front and rear
  tyre: {size: '205R16', dia: 0.735, r: 0.3675, circ: 2.31},
  wheelbase: 2.84,
  track: {f: 1.43, r: 1.41},
  // steering: recirculating-ball power gear, pitman arm, drag link to the left knuckle arm, tie rod behind the axle.
  // rMin: the catalogue's minimum turning radius (JDM 1988 double cab SR 4WD 3L, WB 2,840: 6.4 m; NZ 1996 chassis cab
  // 12.8 m kerb to kerb) — the lock angles are DERIVED from it with the bicycle model, no Toyota figure for the live
  // axle was found. ratio: the overall steering ratio is not published for this generation; the 1979 Hilux 4WD gear was
  // a variable 20.5–23.5:1, so 20.5 is used and marked unconfirmed. trapezoid: the knuckle arms' tie-rod balls, a
  // inboard and b behind the kingpin (metres) — chosen so the linkage's inner/outer split follows Ackermann.
  steer: {rMin: 6.4, ratio: 20.5, trapezoid: {a: 0.075, b: 0.2}},
  mass: 1580,
  gvm: 2730,
  // load scenarios (truck.js suspStep): a bed load at the bed's centre, a trailer's tongue load on the tow ball; the
  // presets the page offers (kg) and where they act (metres, sprung frame)
  // the LN106R 3L 4×4 dual cab per the Australian Redbook-derived listings: kerb 1565 kg, GVM 2730, payload 1165, GCM 4230,
  // towing 1500 kg braked / 600 unbraked; the ball load 150 kg is the 10 % rule (the Hayman Reese bar's own rating is 180)
  load: {bed: [300, 500], tongue: 150, tow: {braked: 1500, unbraked: 600, ball: 150}, payload: 1165, at: {bed: {z: -1.7, y: 0.95}, tongue: {z: -2.72, y: 0.55}}},
  eta: 0.9, // driveline efficiency used for the wheel torque readout
};
export const GEARS = ['R', 'N', 1, 2, 3, 4, 5];
export const RANGES = ['2H', '4H', '4L'];
export const RPM_MAX = SPEC.engine.max;
export const PLAY = 10; // the shafts turn at 1/10 of real speed on screen; every readout stays real

// ------------------------------------------------------------ engine
// torque curve of the 3L (Nm against rpm): smooth through the EEC catalogue points, 178 Nm at 2,400, 64 kW at 3,800
const T_PTS = [[500, 105], [700, 118], [1200, 152], [1800, 172], [2400, 178], [3000, 173], [3400, 167], [3800, 161], [4100, 148], [4400, 132]];
export const torqueAt = (rpm) => {
  const r = Math.min(T_PTS[T_PTS.length - 1][0], Math.max(T_PTS[0][0], rpm));
  let i = 0;
  while (i < T_PTS.length - 2 && T_PTS[i + 1][0] < r) i++;
  const [x0, y0] = T_PTS[i];
  const [x1, y1] = T_PTS[i + 1];
  const k = (r - x0) / (x1 - x0);
  const s = k * k * (3 - 2 * k);
  return y0 + (y1 - y0) * s;
};
export const powerAt = (rpm) => (torqueAt(rpm) * rpm * 2 * Math.PI) / 60 / 1000; // kW

// ------------------------------------------------------------ ratios
export const gearRatio = (g) => (g === 'N' ? 0 : SPEC.gearbox.ratios[g]);
export const rangeRatio = (r) => (r === '4L' ? SPEC.transfer.lo : SPEC.transfer.hi);
export const IC = SPEC.gearbox.input[1] / SPEC.gearbox.input[0]; // countershaft reduction
/** total reduction engine → wheel for a gear and range (0 in neutral) */
export const totalRatio = (g, r) => gearRatio(g) * rangeRatio(r) * SPEC.final.ratio;
/** km/h at an engine speed, gear and range */
export const speedOf = (rpm, g, r) => {
  const i = totalRatio(g, r);
  return i ? ((rpm / i) * SPEC.tyre.circ * 60) / 1000 : 0;
};
/** engine rpm that a road speed demands in a gear and range */
export const rpmOf = (kmh, g, r) => {
  const i = totalRatio(g, r);
  return i ? ((kmh * 1000) / 60 / SPEC.tyre.circ) * i : 0;
};
/** km/h per 1,000 rpm */
export const kmhPer1000 = (g, r) => speedOf(1000, g, r);

// ------------------------------------------------------------ the shaft cascade
/**
 * Every rotating member's speed in rev/s from the driver's state. clutch 1 engaged, 0 released; hubs 'LOCK' | 'FREE';
 * kmh the road speed. Signs: + turns the way the engine does, seen from the front (every shaft here is drawn so
 * that its positive sense matches: counter and idler members take their own signs in the geometry).
 */
// ------------------------------------------------------------ steering geometry
/** the lock angles the turning radius implies: the outer front wheel's path has radius rMin at full lock */
export const STEER = (() => {
  const L = SPEC.wheelbase;
  const t = SPEC.track.f;
  const Rc = Math.sqrt(SPEC.steer.rMin ** 2 - L * L) - t / 2; // the centreline radius at full lock
  const meanMax = Math.atan(L / Rc);
  const wheelMax = meanMax * SPEC.steer.ratio;
  return {Rc, meanMax, inMax: Math.atan(L / (Rc - t / 2)), outMax: Math.atan(L / (Rc + t / 2)), wheelMax, lockToLock: (2 * wheelMax) / (2 * Math.PI)};
})();
/**
 * the turn a steering input k (−1 full left … +1 full right) makes: the mean (bicycle) steer angle, the path
 * curvature, the centreline radius, each front wheel's Ackermann angle (dL, dR signed, + right; dIn, dOut), the
 * steering wheel's angle (+ clockwise), and every wheel's speed factor on its own path (f) with the front mean mF
 */
export const turnOf = (k = 0) => {
  const L = SPEC.wheelbase;
  const tf = SPEC.track.f;
  const tr = SPEC.track.r;
  const mean = Math.max(-1, Math.min(1, k)) * STEER.meanMax;
  const wheel = mean * SPEC.steer.ratio;
  if (Math.abs(mean) < 1e-6) return {k: 0, mean: 0, wheel, kappa: 0, R: Infinity, dIn: 0, dOut: 0, dL: 0, dR: 0, f: {RL: 1, RR: 1, FL: 1, FR: 1}, mF: 1};
  const kappa = Math.tan(mean) / L; // 1/m, + right
  const R = 1 / Math.abs(kappa);
  const dIn = Math.atan(L / (R - tf / 2));
  const dOut = Math.atan(L / (R + tf / 2));
  const right = kappa > 0;
  const f = {
    RL: 1 + (kappa * tr) / 2,
    RR: 1 - (kappa * tr) / 2,
    FL: Math.hypot(1 + (kappa * tf) / 2, kappa * L),
    FR: Math.hypot(1 - (kappa * tf) / 2, kappa * L),
  };
  return {k, mean, wheel, kappa, R, dIn, dOut, dL: right ? dOut : -dIn, dR: right ? dIn : -dOut, f, mF: (f.FL + f.FR) / 2};
};

export const cascade = ({rpm, kmh, gear, range, clutch, hubs, steer = 0, inputFree = 0}) => {
  const ig = gearRatio(gear);
  const it = rangeRatio(range);
  const iF = SPEC.final.ratio;
  const wheel = (kmh * 1000) / 3600 / SPEC.tyre.circ; // rev/s
  const prop = wheel * iF; // rear propshaft and transfer output
  const main = prop * it; // gearbox mainshaft (transfer input)
  const engine = rpm / 60;
  // the input shaft: with the engine while the clutch is in, driven by the road through the engaged gear with it out,
  // coasting in neutral with it out
  const input = clutch > 0.5 ? engine : ig ? main * ig : inputFree;
  const counter = input / IC;
  const fourWD = range !== '2H';
  const locked = hubs === 'LOCK';
  // the turn: each wheel on its own path. The rear differential splits the propshaft's mean between its two
  // wheels. Locked hubs in 2H: the front carrier is free, so it follows the front wheels' mean (mF > 1 in a turn)
  // and the front shaft is driven at that. In 4H / 4L with the hubs locked the front carrier is tied to the
  // transfer, so the front wheels are forced to the rear's mean and the tyres scrub (the factors divided by mF)
  const T = turnOf(steer);
  const tied = fourWD && locked;
  const fFL = tied ? T.f.FL / T.mF : T.f.FL;
  const fFR = tied ? T.f.FR / T.mF : T.f.FR;
  const fm = fourWD ? 1 : locked ? T.mF : 0; // the front driveline's speed as a share of the rear's
  const frontProp = prop * fm; // free hubs let the front diff and shaft stand still
  const frontWheel = wheel;
  const frontAxle = fm ? wheel * fm : 0;
  const wheels = {RL: wheel * T.f.RL, RR: wheel * T.f.RR, FL: wheel * fFL, FR: wheel * fFR};
  const gearsOnMain = {};
  for (const g of [1, 2, 3, 5, 'R']) {
    const [nc, nm] = SPEC.gearbox.pairs[g];
    gearsOnMain[g] = counter * (nc / nm) * (g === 'R' ? -1 : 1) * -1; // counter turns opposite the input
  }
  const tin = SPEC.transfer.input;
  const tlo = SPEC.transfer.low;
  const tCounter = main * (tin[0] / tin[1]);
  return {
    engine,
    input,
    counter: -counter,
    gearsOnMain,
    main,
    tCounter: -tCounter,
    tLowOut: tCounter * (tlo[0] / tlo[1]), // the low gear on the output shaft, always meshing
    rearOut: prop,
    frontOut: prop * fm,
    frontIdler: -prop * fm * (SPEC.transfer.front[0] / SPEC.transfer.front[1]),
    rearProp: prop,
    frontProp,
    rearPinion: prop,
    frontPinion: frontProp,
    rearWheel: wheel,
    frontWheel,
    rearAxle: wheel,
    frontAxle,
    wheels, // each wheel's own speed (rev/s) on its path through the turn
    shaftFL: locked ? wheels.FL : frontAxle, // the front inner shafts: with the wheels when the hubs are locked, else with the carrier
    shaftFR: locked ? wheels.FR : frontAxle,
    turn: {...T, tied, scrub: tied ? T.mF - 1 : 0},
    wheelTorque: torqueAt(rpm) * ig * it * iF * SPEC.eta,
    tractive: (torqueAt(rpm) * ig * it * iF * SPEC.eta) / SPEC.tyre.r,
    total: ig * it * iF,
  };
};

// ------------------------------------------------------------ the drive cycle the film and the auto tour run
// A pure function of tau (seconds): the driver launches in 2H, shifts up through the box, brakes to a stop, selects
// 4L and crawls. Each event is held until the next. Speeds come out of the gearing, never typed: v follows the engine
// in gear, and across a shift the road speed is carried over while the engine drops to the matched rpm.
const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const ss = (a, b, t) => smoother((t - a) / (b - a));
export const SHIFT = 0.55; // seconds the clutch is out for a shift
// [t, gear, range, rpm the engine reaches by the next event (ramped from the matched rpm), hubs]
export const CYCLE = [
  {t: 0, gear: 1, range: '2H', hubs: 'FREE', rpm: 900, launch: true},
  {t: 0.8, gear: 1, range: '2H', hubs: 'FREE', rpm: 3300},
  {t: 4.2, gear: 2, range: '2H', hubs: 'FREE', rpm: 3300},
  {t: 7.4, gear: 3, range: '2H', hubs: 'FREE', rpm: 3100},
  {t: 10.6, gear: 4, range: '2H', hubs: 'FREE', rpm: 2600},
  {t: 12.4, gear: 4, range: '2H', hubs: 'LOCK', rpm: 2600},
  {t: 13.0, gear: 4, range: '4H', hubs: 'LOCK', rpm: 2600},
  {t: 14.6, gear: 4, range: '4H', hubs: 'LOCK', rpm: 800, brake: true},
  {t: 18.6, gear: 1, range: '4L', hubs: 'LOCK', rpm: 850, stop: true},
  {t: 19.6, gear: 1, range: '4L', hubs: 'LOCK', rpm: 2100},
  {t: 27.6, gear: 1, range: '4L', hubs: 'LOCK', rpm: 800, brake: true},
];
const DRIVE_DUR = 30;
// the start, ahead of the drive: key ON at 1.0 s (the glow lamp for 6 s per the 3L manual), START at 2.6 s, the engine
// fires at 3.8 s and settles to the fast idle; the lever goes into 1st over the last shift time
export const START = {dur: 6.4, on: 1.0, crank: 2.6, fire: 3.8, glow: 6.0, crankRpm: 220};
export const CYCLE_DUR = START.dur + DRIVE_DUR;
// the steering through the drive cycle (drive time, seconds): a gentle right curve in 3rd and 4th while the rear
// differential alone splits the drive, then full left lock through the low-range crawl with the hubs locked, where
// the front wheels are tied to the rear's mean and scrub
const STEER_SEG = [
  {t0: 8.0, t1: 12.0, k: 0.35},
  {t0: 20.4, t1: 26.8, k: -1},
];
/** the steering input (−1 … 1) at a drive time: each segment ramps in and out over 1.4 s, as fast as the wheel is turned */
export const steerAt = (tau) => STEER_SEG.reduce((s, e) => s + e.k * (ss(e.t0 - 0.7, e.t0 + 0.7, tau) - ss(e.t1 - 0.7, e.t1 + 0.7, tau)), 0);
// the wiper lever through the drive cycle (drive time): LOW through the launch and the first two shifts, then off (the
// motor parks the arms), INT while the hubs are locked and 4H selected, and a pull on the lever (the washer, with its
// three sweeps after) as the low-range crawl begins
const WIPE_SEG = [
  {t0: 1.0, t1: 7.4, mode: 'LO'},
  {t0: 12.4, t1: 18.6, mode: 'INT'},
];
const WASH_SEG = [{t0: 20.8, t1: 22.3}];
export const wiperAt = (tau) => WIPE_SEG.find((e) => tau >= e.t0 && tau < e.t1)?.mode ?? 'OFF';
export const washAt = (tau) => WASH_SEG.some((e) => tau >= e.t0 && tau < e.t1);
// the lights through the drive cycle (drive time): the tail lamps from the launch, the headlamps from the first shift,
// a flash-to-pass in 2nd, high beam through the right curve, the right turn signal with the curve and the left with the
// low-range crawl, the hazard flashers while braking to the stop and standing (lights.js)
const LIGHT_SEG = [
  {t0: 0.0, t1: 2.4, light: 'TAIL'},
  {t0: 2.4, t1: 99, light: 'HEAD'},
];
const BEAM_SEG = [{t0: 9.2, t1: 11.6}];
const FLASH_SEG = [{t0: 5.0, t1: 5.5}];
const TURN_SEG = [
  {t0: 7.0, t1: 12.2, turn: 'R'},
  {t0: 19.4, t1: 26.9, turn: 'L'},
];
const HAZARD_SEG = [{t0: 15.6, t1: 19.2}];
const HORN_SEG = [{t0: 14.0, t1: 14.2}, {t0: 14.35, t1: 14.6}]; // two short beeps before the hazard stop (lights.js)
const inSeg = (segs, tau) => segs.find((e) => tau >= e.t0 && tau < e.t1);
const FAN_SEG = [{t0: 1.0, t1: 21.5, fan: 'LO'}, {t0: 21.5, t1: 99, fan: 'M1'}]; // the heater fan (heater.js): LO once rolling, M1 after the hubs' stop; the levers stay at SICAK · AYAK·BUĞU · TAZE
/** the heater control at a drive time: fan OFF/LO/M1/M2/HI, the temperature, mode and air inlet levers */
export const heaterAt = (tau) => ({fan: inSeg(FAN_SEG, tau)?.fan ?? 'OFF', temp: 'HOT', hmode: 'FOOTDEF', inlet: 'FRESH'});
/** the light and signal controls at a drive time: light OFF/TAIL/HEAD, beam LO/HI, flash, turn L/OFF/R, hazard */
export const lightsAt = (tau) => ({
  light: inSeg(LIGHT_SEG, tau)?.light ?? 'OFF',
  beam: inSeg(BEAM_SEG, tau) ? 'HI' : 'LO',
  flash: !!inSeg(FLASH_SEG, tau),
  turn: inSeg(TURN_SEG, tau)?.turn ?? 'OFF',
  hazard: !!inSeg(HAZARD_SEG, tau),
  horn: !!inSeg(HORN_SEG, tau),
});
const START_PHASES = [
  [0, {tr: 'KONTAK KAPALI · MOTOR DURUYOR', en: 'KEY OFF · ENGINE STOPPED'}],
  [START.on, {tr: 'KONTAK AÇIK · KIZDIRMA', en: 'KEY ON · GLOW'}],
  [START.crank, {tr: 'MARŞ', en: 'CRANKING'}],
  [START.fire, {tr: 'MOTOR ÇALIŞTI · RÖLANTİ', en: 'ENGINE FIRES · IDLE'}],
];
const DRIVE_PHASES = [
  [0, {tr: 'RÖLANTİ · 1. VİTES', en: 'IDLE · 1ST GEAR'}],
  [0.8, {tr: 'KALKIŞ', en: 'LAUNCH'}],
  [4.2, {tr: '2. VİTESE GEÇİŞ', en: 'SHIFT TO 2ND'}],
  [7.4, {tr: '3. VİTESE GEÇİŞ', en: 'SHIFT TO 3RD'}],
  [8.4, {tr: 'SAĞA KAVİS · DİFERANSİYEL BÖLÜYOR', en: 'RIGHT CURVE · THE DIFFERENTIAL SPLITS'}],
  [10.6, {tr: '4. VİTES · DİREKT', en: '4TH · DIRECT DRIVE'}],
  [12.4, {tr: 'POYRALAR KİLİTLİ', en: 'HUBS LOCKED'}],
  [13.0, {tr: '4H SEÇİLDİ · ÖN ŞAFT DÖNÜYOR', en: '4H SELECTED · FRONT SHAFT TURNS'}],
  [14.6, {tr: 'FRENLEME', en: 'BRAKING'}],
  [18.6, {tr: 'DURUŞTA 4L SEÇİLDİ', en: '4L SELECTED AT A STANDSTILL'}],
  [19.6, {tr: 'ARAZİ VİTESİ · 1. VİTES 4L', en: 'LOW RANGE CRAWL · 1ST 4L'}],
  [20.8, {tr: '4L · SOLA TAM DÖNÜŞ · ÖN LASTİKLER SÜRTÜYOR', en: '4L · FULL LEFT LOCK · FRONT TYRES SCRUB'}],
  [27.6, {tr: 'DURUŞ', en: 'STOP'}],
];
export const PHASES = [...START_PHASES, ...DRIVE_PHASES.map(([t, p]) => [t + START.dur, p])];
export const phaseAt = (tau) => PHASES.filter(([a]) => a <= tau).pop()[1];
/** the timeline's ticks: the start's moments, then the drive cycle's events */
export const TICKS = [0, START.on, START.crank, START.fire, ...CYCLE.map((e) => e.t + START.dur)];

/** the driver's state through the start: key off, on (glow), cranking, fired; neutral until the shift into 1st at the end */
const startAt = (tau) => {
  const ign = tau < START.on ? 'LOCK' : tau < START.crank ? 'ON' : tau < START.fire ? 'START' : 'ON';
  const crank = ign === 'START';
  const engineOn = tau >= START.fire;
  const rpm = tau < START.crank ? 0 : tau < START.fire ? START.crankRpm * ss(START.crank, START.crank + 0.4, tau) : START.crankRpm + (900 - START.crankRpm) * ss(START.fire, START.fire + 1.2, tau);
  const glow = ign !== 'LOCK' && tau - START.on < START.glow ? 1 : 0;
  const base = {range: '2H', hubs: 'FREE', rpm, kmh: 0, ign, engineOn, crank, glow, runT: engineOn ? tau - START.fire : 0, steer: 0, wiper: 'OFF', wash: false, light: 'OFF', beam: 'LO', flash: false, turn: 'OFF', hazard: false, horn: false, fan: 'OFF', temp: 'HOT', hmode: 'FOOTDEF', inlet: 'FRESH', braking: tau >= START.on};
  const tShift = START.dur - SHIFT;
  if (tau >= tShift) return {...base, gear: 1, clutch: 0, shift: {from: 'N', to: 1, k: (tau - tShift) / SHIFT}};
  return {...base, gear: 'N', clutch: 1, shift: null};
};
/** the driver's state at tau: gear, range, hubs, clutch (0..1), rpm, kmh, the shift under way if any, and the ignition (ign, engineOn, crank, glow, runT) */
export const cycleAt = (tau) => {
  tau = Math.max(0, Math.min(CYCLE_DUR, tau));
  if (tau < START.dur) return startAt(tau);
  const d = driveAt(tau - START.dur);
  return {...d, steer: steerAt(tau - START.dur), wiper: wiperAt(tau - START.dur), wash: washAt(tau - START.dur), ...lightsAt(tau - START.dur), ...heaterAt(tau - START.dur), ign: 'ON', engineOn: true, crank: false, glow: tau - START.on < START.glow ? 1 : 0, runT: tau - START.fire};
};
const driveAt = (tau) => {
  tau = Math.max(0, Math.min(DRIVE_DUR, tau));
  let i = 0;
  while (i < CYCLE.length - 1 && CYCLE[i + 1].t <= tau) i++;
  const ev = CYCLE[i];
  const prev = CYCLE[i - 1];
  const next = CYCLE[i + 1];
  const end = next ? next.t : DRIVE_DUR;
  const u = tau - ev.t;
  const g = ev.gear;
  const r = ev.range;
  // the road speed carried into this event: what the previous event's engine made at its end
  const carry = (e, pe) => {
    if (!e || e.launch || e.stop) return 0;
    if (e.brake) return speedOf(e.rpm, e.gear, e.range);
    // the previous event ended at its target rpm in its gear
    return pe ? (pe.brake ? 0 : speedOf(pe.rpm, pe.gear, pe.range)) : 0;
  };
  if (ev.launch) {
    // standing, clutch out, the engine at a fast idle
    return {gear: g, range: r, hubs: ev.hubs, clutch: 0, rpm: ev.rpm, kmh: 0, shift: null, launching: false, braking: u < 0.3};
  }
  if (ev.stop) {
    // standing in 4L 1st, clutch out, engine settling to the fast idle
    return {gear: g, range: r, hubs: ev.hubs, clutch: 0, rpm: ev.rpm, kmh: 0, shift: null, braking: true};
  }
  if (ev.brake) {
    // braking to a stop in gear; the clutch comes out once the engine would fall under 1,000 rpm and the engine
    // settles to the idle this event names
    const v0 = speedOf(prev.rpm, prev.gear, prev.range);
    const dur = end - ev.t - 0.4;
    const vAt = (uu) => v0 * (1 - ss(0, dur, uu));
    const kmh = vAt(u);
    const rpmIn = rpmOf(kmh, g, r);
    // the moment the engine crosses 1,000 rpm on the way down (bisection on the monotonic decay)
    let lo = 0;
    let hi = dur;
    for (let k = 0; k < 28; k++) {
      const m = (lo + hi) / 2;
      if (rpmOf(vAt(m), g, r) > 1000) lo = m;
      else hi = m;
    }
    const uOut = (lo + hi) / 2;
    const out = u >= uOut;
    const rpm = out ? ev.rpm + (1000 - ev.rpm) * Math.exp(-(u - uOut) / 0.45) : rpmIn;
    return {gear: g, range: r, hubs: ev.hubs, clutch: out ? 0 : 1, rpm, kmh, shift: null, braking: true};
  }
  const vIn = prev && prev.launch ? 0 : prev && prev.stop ? 0 : speedOf(prev.rpm, prev.gear, prev.range);
  // a gear change or a high/low range change needs the clutch; 2H <-> 4H shifts on the fly
  const same = prev && prev.gear === g && (prev.range === '4L') === (r === '4L');
  const fromStand = prev && (prev.launch || prev.stop);
  if (fromStand) {
    // the launch: the clutch comes in over a second while the engine climbs, the road speed follows the slip
    const k = ss(0, 1.1, u);
    const rpmFree = prev.rpm + (1500 - prev.rpm) * k;
    const kmhLock = speedOf(rpmFree, g, r) * k;
    const kk = ss(1.1, end - ev.t, u);
    const rpm = u < 1.1 ? rpmFree : 1500 + (ev.rpm - 1500) * kk;
    const kmh = u < 1.1 ? kmhLock : speedOf(rpm, g, r);
    return {gear: g, range: r, hubs: ev.hubs, clutch: Math.min(1, k * 1.0), rpm, kmh, shift: null, launching: u < 1.1};
  }
  if (!same && u < SHIFT) {
    // the shift: clutch out, the engine falls toward the rpm the new gear asks for at this road speed
    const kmh = vIn * (1 - 0.004 * u);
    const target = rpmOf(kmh, g, r);
    const k = ss(0.05, SHIFT, u);
    return {gear: g, range: r, hubs: ev.hubs, clutch: 0, rpm: prev.rpm + (target - prev.rpm) * k, kmh, shift: {from: prev.gear, to: g, k: u / SHIFT}};
  }
  // in gear: the engine climbs to this event's rpm, the road follows
  const t0 = same ? 0 : SHIFT;
  const rpm0 = same ? prev.rpm : rpmOf(vIn * (1 - 0.004 * SHIFT), g, r);
  const rpm = rpm0 + (ev.rpm - rpm0) * ss(t0, end - ev.t, u);
  return {gear: g, range: r, hubs: ev.hubs, clutch: 1, rpm, kmh: speedOf(rpm, g, r), shift: null};
};

// ------------------------------------------------------------ parts, bilingual
export const PARTS = {
  engine: {tr: 'Motor 3L', en: '3L engine · 2.8 diesel'},
  clutch: {tr: 'Debriyaj', en: 'Clutch'},
  input: {tr: 'Giriş mili', en: 'Input shaft'},
  counter: {tr: 'Ara mil', en: 'Countershaft'},
  main: {tr: 'Ana mil', en: 'Mainshaft'},
  synchro: {tr: 'Senkromeç bileziği', en: 'Synchroniser sleeve'},
  gearbox: {tr: 'Şanzıman G52', en: 'G52 gearbox · 5-speed'},
  transfer: {tr: 'Transfer kutusu RF1A', en: 'RF1A transfer case'},
  rearProp: {tr: 'Arka şaft', en: 'Rear propeller shaft'},
  rearDiff: {tr: 'Arka diferansiyel', en: 'Rear differential'},
  knuckle: {tr: 'Aks başı (küre)', en: 'Steering knuckle · swivel ball'},
  frontProp: {tr: 'Ön şaft', en: 'Front propeller shaft'},
  frontDiff: {tr: 'Ön diferansiyel', en: 'Front differential'},
  cv: {tr: 'Birfield (CV) mafsalı', en: 'Birfield CV joint'},
  hub: {tr: 'Kilitli poyra', en: 'Locking hub'},
  tyre: {tr: 'Lastik 205R16', en: 'Tyre 205R16'},
  leaf: {tr: 'Yaprak yay', en: 'Leaf spring'},
  suspension: {tr: 'Süspansiyon: yaylar, amortisörler, viraj demiri', en: 'Suspension: springs, shocks, stabilizer'},
  brakes: {tr: 'Fren sistemi', en: 'Brake system'},
  frame: {tr: 'Şasi', en: 'Ladder frame'},
  fluids: {tr: 'Yakıt ve soğutma', en: 'Fuel & cooling'},
  exhaust: {tr: 'Hava girişi ve egzoz', en: 'Air intake & exhaust'},
  dash: {tr: 'Gösterge paneli ve kontak', en: 'Dash & ignition'},
  wiper: {tr: 'Silecek ve yıkayıcı', en: 'Wiper & washer'},
  heater: {tr: 'Kalorifer ve havalandırma', en: 'Heater & ventilation'},
  lights: {tr: 'Aydınlatma ve sinyal', en: 'Lighting & signals'},
  wiring: {tr: 'Elektrik tesisatı', en: 'Electrical system'},
  fusebox: {tr: 'Sigorta ve röle blokları', en: 'Fuse & relay blocks'},
  fuses: {tr: 'Röle bloğu No.2: sigortalar ve eriyen bağlantılar', en: 'Relay block No.2: fuses & fusible links'},
  junction: {tr: 'Bağlantı bloğu No.1 (sol diz paneli)', en: 'Junction block No.1 (left kick panel)'},
};
export const RANGE_LABEL = {'2H': {tr: 'ARKA ÇEKİŞ', en: 'REAR DRIVE'}, '4H': {tr: '4×4 YÜKSEK', en: '4WD HIGH'}, '4L': {tr: '4×4 DÜŞÜK', en: '4WD LOW'}};
