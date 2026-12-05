"""Score for the Hilux LN106 drivetrain film: a cool bed (Em9 chords, 88 bpm) at one level the whole way, the 3L's
hum whose pitch follows the engine speed, a soft thud on every firing at the film's 1/10 playback (two per crank
turn, so the chug quickens as the driver revs), a clunk when the clutch goes out and a softer one as it comes back on
every shift, an air under each camera move, a quiet click on every button the operator presses, and one soft chord as
the low range takes up.

    python run_sfx.py sims/ln106-shared/score.py

Every time comes from ln106-film/timeline.json and sample.json, written by timeline.mjs from the same functions that
move the parts (kin.js CYCLE, cycleAt; film.js SCRIPT).
"""

import json
import os

from sfx.score_kit import airy, bed, chords, hiss, hz, rumble, thud
from sfx.synth import blip, chime, click

TIMELINE = "../ln106-film/timeline.json"
SAMPLE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ln106-film/sample.json")
OUT = os.path.join(os.environ.get("TEARDOWN_OUT", "teardown-out"), "ln106-score.wav")
TARGET_LUFS = -14.0
SEED = 21
PLAY = 10  # the shafts turn at 1/10 of real speed on screen (kin.js PLAY)

CHORDS = chords("Em9:E2 B2 D3 F#3 G3/E1", "Cmaj7:C3 E3 G3 B3/C2", "Am9:A2 E3 G3 B3 C4/A1", "D6:D3 F#3 A3 B3/D1")
MOTIF = [(0.5, hz("B4")), (1.5, hz("G4")), (2.5, hz("F#4"))]


def rpm_at(sm, t):
    u = max(0.0, min(len(sm["rpm"]) - 1.001, t * sm["fps"]))
    i = int(u)
    return sm["rpm"][i] + (sm["rpm"][i + 1] - sm["rpm"][i]) * (u - i)


def firings(sm, dur, dt=1 / 480):
    """Moments of the slowed-down firings: a four-cylinder fires twice a crank turn."""
    out, ph, t = [], 0.0, 0.0
    while t < dur:
        ph += (rpm_at(sm, t) / 60.0) * 2 / PLAY * dt
        if ph >= 1.0:
            out.append(t)
            ph -= 1.0
        t += dt
    return out


def score(mix, tl):
    dur = tl["duration"]
    with open(SAMPLE, encoding="utf8") as f:
        sm = json.load(f)
    left, right, low, drums = bed(dur, 88, CHORDS, MOTIF, motif_voice="epiano", kicks=(0, 2.5), snares=(), hats=8, swing=0.0, keys_vel=0.7, keys_lp=3600)
    mix.put_stereo(0, left, right, 0.12)
    mix.put(0, low, 0.12)
    mix.put(0, drums, 0.04)
    # the engine's hum at its real firing frequency (700 rpm: 23 Hz, 2,600 rpm: 87 Hz), under everything
    mix.put(0, rumble(dur - 0.2, lambda t: rpm_at(sm, t) / 30.0), 0.04)
    for t in firings(sm, dur - 0.3):
        mix.put(t, thud(62, 0.04, 0.22), 0.04)
    # every shift: the clutch goes out, the engine falls, the clutch comes back
    for t in tl["shifts"]:
        mix.put(t, thud(140, 0.025, 0.18), 0.06)
        mix.put(t + 0.55, thud(110, 0.03, 0.2), 0.045)
    # the operator's clicks and the air of each camera move
    for t in tl["script"]:
        mix.put(t, click(2400, 0.025), 0.055)
        mix.put(t, airy(1.2, 700, 1500, 0.6), 0.018)
    # the low range takes up: one soft chord as the crawl begins
    mix.put(19.6 + 1.1, chime([hz("E4"), hz("B4"), hz("F#5")], 1.8, 0.7), 0.05)
    # the wheel ends: a soft blip in key as each part lights, a short hiss of air as the brakes go on
    for i, t in enumerate(tl.get("parts", [])):
        mix.put(t, blip(hz(["E5", "G5", "B5", "D6"][i % 4]), 0.3, 0.1), 0.035)
    for t in tl.get("brakes", []):
        mix.put(t, hiss(0.7, 3800, 0.5), 0.02)
