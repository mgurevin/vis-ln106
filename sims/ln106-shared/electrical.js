// The electrical lists that span the modules, by full key ('e:battery'): WIRING_PARTS for the TESİSAT view (every
// electrical part of the truck) and FUSE_PARTS for the SİGORTA and BLOK views (the feed from the battery through the
// fusible links to relay block No.2, along the main wire to junction block No.1 at the left kick panel and to relay
// block No.3, with every fuse and relay of fusebox.js in its block's order). Built from the modules' own rows so the
// names stay in one place.
import {ENGINE_PARTS} from './engine.js';
import {DASH_PARTS} from './dash.js';
import {WIPER_PARTS} from './wiper.js';
import {HEATER_PARTS} from './heater.js';
import {PEDAL_PARTS} from './pedals.js';
import {FLUID_PARTS} from './fluids.js';
import {GEARBOX_PARTS} from './gearbox.js';
import {TRANSFER_PARTS} from './transfer.js';
import {STEERING_PARTS} from './steering.js';
import {LIGHT_PARTS} from './lights.js';
import {FUSEBOX_PARTS} from './fusebox.js';

// every electrical part of the truck, by full key, for the TESİSAT view: the engine's battery, cables, charging, starting
// and glow parts and its senders; the whole dash module; the wiper's electrics; the stop lamp switch; the lights; the blocks
const pick = (pre, list, keys) => list.filter(([k]) => keys.includes(k)).map(([k, tr, en]) => [pre + k, tr, en]);
export const WIRING_PARTS = [
  ...pick('e:', ENGINE_PARTS, ['battery', 'battCables', 'fuseBox', 'glowRelay', 'altWire', 'glowWire', 'sensorWires', 'tempSender', 'oilSwitch', 'fuelCutSolenoid', 'glowPlugs', 'altPulley', 'altFan', 'altFrontFrame', 'altRotor', 'altStator', 'altRearFrame', 'altRectifier', 'altBrushes', 'altBrushCover', 'altBracket', 'stPinion', 'stClutch', 'stIdleGear', 'stDriveHousing', 'stArmature', 'stYoke', 'stBrushes', 'stEndCover', 'stMagnetSwitch']),
  ...pick('d:', DASH_PARTS, DASH_PARTS.map(([k]) => k)),
  ...pick('s:', STEERING_PARTS, ['pad']),
  ...pick('k:', PEDAL_PARTS, ['stopSwitch', 'brakeReservoir']),
  ...pick('y:', FLUID_PARTS, ['fuelSender', 'filterDrain']),
  ...pick('g:', GEARBOX_PARTS, ['backupSwitch']),
  ...pick('t:', TRANSFER_PARTS, ['fwSwitch']),
  ...pick('v:', WIPER_PARTS, ['stalk', 'combSwitch', 'switchLead', 'motorWire', 'motor', 'ground', 'washerTank', 'washerWire']),
  ...pick('i:', HEATER_PARTS, ['fanSwitch', 'ctrlBulb', 'heaterLead', 'blowerMotor', 'resistor']),
  ...LIGHT_PARTS.map(([k, tr, en]) => ['a:' + k, tr, en]),
  ...FUSEBOX_PARTS.map(([k, tr, en]) => ['b:' + k, tr, en]),
];
export const WIRING_KEYS = new Set(WIRING_PARTS.map(([k]) => k));

// the battery-to-fuses chain, in the order the current takes it; each row is looked up in its module's list
const ROWS = {'e:': ENGINE_PARTS, 'd:': DASH_PARTS, 'v:': WIPER_PARTS, 'i:': HEATER_PARTS, 'a:': LIGHT_PARTS, 'b:': FUSEBOX_PARTS};
const seq = (keys) =>
  keys.map((full) => {
    const r = ROWS[full.slice(0, 2)].find(([k]) => k === full.slice(2));
    if (!r) throw new Error(`electrical.js: no row for ${full}`);
    return [full, r[1], r[2]];
  });
export const FUSE_PARTS = seq([
  'e:battery', 'e:battCables', 'd:fusibleLink', 'e:fuseBox', 'b:rbLid', 'b:rbLinkGen', 'b:rbLinkAm1', 'b:rbLinkAm2', 'b:fuseCharge', 'b:fuseEcd', 'b:fuseHazHorn', 'b:fuseDome', 'b:fuseHeadR', 'b:fuseHeadL', 'b:rbSlot78', 'b:rbSlot10', 'b:rbRelayA', 'b:headRelay', 'b:rbRelayC', 'b:rbRelayD', 'b:rbConnectors', 'e:glowRelay', 'd:starterRelay',
  'd:cowlHarness', 'd:ipHarness', 'b:jbBody', 'b:jbCover', 'b:jbConnectors', 'b:fuseEngine', 'b:fuseIgn', 'b:fuseTail', 'b:fuseWiper', 'b:fuseGauge', 'b:fuseStop', 'b:fuseRadio', 'b:fuseCig', 'b:fuseTurn', 'b:jbSpare', 'b:jbSlot14', 'b:relaySlotA', 'b:tailRelay', 'b:hornRelay', 'b:fusePuller', 'a:flasher', 'd:glowTimer', 'a:cabGround',
  'b:rb3Body', 'b:fuseAC', 'b:fuseHeater', 'b:heaterRelay',
]);
export const FUSE_KEYS = new Set(FUSE_PARTS.map(([k]) => k));

/** the views whose story is the electrics: the current particles (AKIŞ, yellow) draw only in these, or while an
 * electrical part is picked; in the general views they covered the whole truck once the lamp, wiper, dash and fuse
 * wires were in */
export const ELEC_VIEWS = new Set(['wiring', 'fuses', 'junction', 'lights', 'wiper', 'heater', 'dash', 'alternator', 'starter', 'engine']);
export const isElecKey = (k) => /^[abvd]:/.test(k) || WIRING_KEYS.has(k);

