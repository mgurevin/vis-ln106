// The service brake as one list across the modules, pedal to drums: the pedal box's hydraulics live in pedals.js
// (k:), the vacuum pump on the alternator in engine.js (e:), the disc and drum brakes in the wheel ends (w:) and
// the warning lamp in dash.js (d:). The FRENLER view lists them in the fluid's order: pedal, booster and its
// vacuum, master cylinder and reservoir, the front circuit (tubes, hoses, caliper tubes, the left front disc brake)
// and the rear circuit (tube, LSPV, hose, axle tubes, the left rear drum brake), then the lamp. The right-hand
// wheel ends mirror the left ones (pick a wheel in the TEKER view for either).
import {PEDAL_PARTS} from './pedals.js';
import {WHEEL_PARTS} from './wheelend.js';
import {ENGINE_PARTS} from './engine.js';
import {DASH_PARTS} from './dash.js';

const pick = (pre, list, keys, tag = null) =>
  keys.map((k) => {
    const e = list.find(([x]) => x === k);
    if (!e) throw new Error(`brakes.js: no part ${pre}${k}`);
    return [pre + k, tag ? `${tag[0]}: ${e[1]}` : e[1], tag ? `${tag[1]}: ${e[2]}` : e[2]];
  });

// full key, Turkish name, English name
export const BRAKE_PARTS = [
  ...pick('k:', PEDAL_PARTS, ['brakePedal', 'brakeSpring', 'stopSwitch', 'boosterRod', 'booster', 'vacuumHose', 'vacuumTank']),
  ...pick('e:', ENGINE_PARTS, ['vacuumPump']),
  ...pick('k:', PEDAL_PARTS, ['brakeMaster', 'brakeReservoir', 'frontTubes', 'frontHoses', 'caliperTubes']),
  ...pick('w:FL:', WHEEL_PARTS.front, ['disc', 'pads', 'padPins', 'caliper', 'calSeals', 'calBolts'], ['Sol ön', 'Left front']),
  ...pick('k:', PEDAL_PARTS, ['rearTube', 'lspv', 'lspvSpring', 'rearHose', 'axleTubes']),
  ...pick('w:RL:', WHEEL_PARTS.rear, ['backing', 'shoes', 'holdDown', 'cylinder', 'wcSeals', 'springs', 'adjuster', 'drum'], ['Sol arka', 'Left rear']),
  ...pick('d:', DASH_PARTS, ['warnLamps']),
];
export const BRAKE_KEYS = BRAKE_PARTS.map(([k]) => k);

// the figures the cards and the readout quote (the 1993 Pickup FSM BR section, 4WD; the wheel ends' lists): the
// booster's size, the master's split, the disc and drum sizes
export const BRAKE_SPEC = {booster: 9, split: 'front/rear', discDia: 302, discT: 20, drumDia: 295, lining: 50, pistons: 4, pistonDia: 43, wcDia: 22.2};
