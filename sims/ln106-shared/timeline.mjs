#!/usr/bin/env node
// Writes ln106-film/timeline.json: the duration, the operator's beats (film.js SCRIPT), the driver's events (kin.js
// CYCLE) and a 60 Hz sample of the drive cycle (rpm, km/h, clutch, gear) so the score can place its sounds from the
// same functions that move the parts.   node sims/ln106-shared/timeline.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CYCLE, CYCLE_DUR, cycleAt} from './kin.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// film.js imports three.js through the stage; the script's times are read from its source instead
const src = fs.readFileSync(path.join(HERE, 'film.js'), 'utf8');
const script = [...src.matchAll(/\{t: ([\d.]+), (?:view|solo|glass)/g)].map((m) => Number(m[1])).filter((t) => t > 0);
const DURATION = Number(src.match(/export const DURATION = ([\d.]+)/)[1]);
// the operator's part picks and brake presses in the wheel-end views
const parts = [...src.matchAll(/\{t: ([\d.]+), part: '/g)].map((m) => Number(m[1]));
const brakes = [...src.matchAll(/\{t: ([\d.]+),[^}]*brake: 1/g)].map((m) => Number(m[1]));
const FPS = 60;
const sample = {fps: FPS, rpm: [], kmh: [], clutch: [], gear: [], range: []};
for (let i = 0; i <= CYCLE_DUR * FPS; i++) {
  const s = cycleAt(i / FPS);
  sample.rpm.push(Math.round(s.rpm));
  sample.kmh.push(Math.round(s.kmh * 10) / 10);
  sample.clutch.push(Math.round(s.clutch * 100) / 100);
  sample.gear.push(String(s.gear));
  sample.range.push(s.range);
}
const tl = {
  duration: DURATION,
  script: [...new Set(script)].sort((a, b) => a - b),
  drive: CYCLE.filter((e) => e.t > 0).map((e) => e.t),
  shifts: CYCLE.filter((e, i) => i > 0 && !e.brake && !e.stop && (CYCLE[i - 1].gear !== e.gear || (CYCLE[i - 1].range === '4L') !== (e.range === '4L'))).map((e) => e.t),
  parts,
  brakes,
};
// the beats file holds numbers the capture turns into review stills, so the dense sample goes next to it
fs.writeFileSync(path.join(HERE, '../ln106-film/timeline.json'), JSON.stringify(tl));
fs.writeFileSync(path.join(HERE, '../ln106-film/sample.json'), JSON.stringify(sample));
console.log(`timeline.json: ${DURATION}s · script ${tl.script.join(', ')} · drive ${tl.drive.join(', ')} · shifts ${tl.shifts.join(', ')} · parts ${tl.parts.join(', ')} · brakes ${tl.brakes.join(', ')}`);
