// A procedural engine sound for the live page: the 3L's four-stroke four firing twice a revolution (rpm/30 Hz),
// each firing a low thump through the block and exhaust plus the short high "clatter" of indirect-injection
// combustion, over a mechanical hiss that rises with speed; the idle fires unevenly, the load deepens the thump,
// cranking is the starter's whine with the compression huffs at 220 rpm. Everything is synthesised in an
// AudioWorklet (loaded from a blob so the page stays one file); nothing is sampled. It starts on a user gesture
// (the SES button, the key or the chip) because browsers require one, and it is silent in the film page.
const WORKLET = `
class Diesel extends AudioWorkletProcessor {
  constructor() {
    super();
    this.rpm = 0; this.load = 0; this.on = false; this.crank = false; this.vol = 0;
    this.ph = 0; this.seed = 123456789;
    this.thumpA = 0; this.thumpP = 0; this.thumpF = 60;
    this.clatA = 0; this.cl1 = 0; this.cl2 = 0;
    this.lp = 0; this.lp2 = 0; this.hiss = 0; this.whine = 0; this.g = 0;
    this.jit = 1; this.ampJ = 1;
    this.port.onmessage = (e) => Object.assign(this, e.data);
  }
  rnd() { let x = this.seed; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.seed = x >>> 0; return (this.seed / 4294967296) * 2 - 1; }
  process(inputs, outputs) {
    const out = outputs[0][0]; const sr = sampleRate; const dt = 1 / sr;
    const target = this.on || this.crank ? this.vol : 0;
    for (let i = 0; i < out.length; i++) {
      this.g += (target - this.g) * 0.0005; // a soft fade in and out
      if (this.g < 0.0005) { out[i] = 0; continue; }
      const rpm = this.crank ? 220 : this.rpm;
      const f = (rpm / 30) * this.jit; // firings per second
      this.ph += f * dt;
      if (this.ph >= 1) {
        this.ph -= 1;
        // the next firing's unevenness: a rough idle, steadier under load and speed
        const rough = 0.09 * (1 - Math.min(1, (rpm - 600) / 1400)) * (1 - 0.6 * this.load) + 0.015;
        this.jit = 1 + rough * this.rnd();
        this.ampJ = 1 + 0.35 * rough * this.rnd() * 4;
        const comp = this.crank ? 0.35 : 1;
        this.thumpA = (0.55 + 0.45 * this.load) * this.ampJ * comp;
        this.thumpP = 0;
        this.thumpF = 48 + 22 * this.load + rpm * 0.01;
        this.clatA = this.crank ? 0.12 : (0.5 + 0.25 * this.load) * (1 - 0.45 * Math.min(1, rpm / 3000)) * this.ampJ;
      }
      const n = this.rnd();
      // the thump: a damped sine that decays faster at speed
      this.thumpP += this.thumpF * 2 * Math.PI * dt;
      const tDec = Math.exp(-dt * (26 + rpm * 0.012));
      this.thumpA *= tDec;
      const thump = Math.sin(this.thumpP) * this.thumpA;
      // the clatter: a 2-4 kHz band of noise, decaying in a few milliseconds
      this.clatA *= Math.exp(-dt * 420);
      const bp = n - this.cl1; this.cl1 += (n - this.cl1) * 0.42; this.cl2 += (bp - this.cl2) * 0.18;
      const clat = (bp - this.cl2) * this.clatA * 0.9;
      // the mechanical hiss and the whine: noise through a low-pass that opens with speed, a faint gear tone
      this.lp += (n - this.lp) * Math.min(0.9, 0.02 + rpm * 0.00009);
      this.lp2 += (this.lp - this.lp2) * 0.5;
      const hiss = this.lp2 * (0.05 + rpm * 0.00009) * (this.crank ? 0.5 : 1);
      this.whine += (this.crank ? 1250 : rpm * 0.9 + 400) * 2 * Math.PI * dt;
      const whine = Math.sin(this.whine) * (this.crank ? 0.09 : 0.012 + 0.02 * Math.min(1, rpm / 4000));
      let v = thump + clat + hiss + whine;
      v = Math.tanh(v * 1.6) * this.g * 0.9; // a soft limiter
      out[i] = v;
    }
    return true;
  }
}
registerProcessor('diesel', Diesel);
`;

export function makeEngineSound() {
  let ctx = null;
  let node = null;
  let gain = null;
  let ready = false;
  let wanted = false;
  let last = {rpm: 0, load: 0, on: false, crank: false, vol: 0.6};
  const boot = async () => {
    if (ctx) return ctx.resume();
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const url = URL.createObjectURL(new Blob([WORKLET], {type: 'application/javascript'}));
    await ctx.audioWorklet.addModule(url);
    node = new AudioWorkletNode(ctx, 'diesel', {numberOfInputs: 0, outputChannelCount: [1]});
    gain = ctx.createGain();
    gain.gain.value = 1;
    node.connect(gain).connect(ctx.destination);
    ready = true;
    node.port.postMessage(last);
    return ctx.resume();
  };
  return {
    /** toggles the sound; returns the new state (true = playing) */
    toggle: async () => {
      wanted = !wanted;
      if (wanted) {
        try {
          await boot();
        } catch (e) {
          wanted = false;
        }
      } else if (ctx) await ctx.suspend();
      return wanted;
    },
    on: () => wanted,
    /** per frame: the engine's speed, its load 0..1, whether it runs, whether the starter cranks */
    set: (s) => {
      const next = {...last, ...s};
      const same = next.on === last.on && next.crank === last.crank && Math.abs(next.rpm - last.rpm) < 1 && Math.abs(next.load - last.load) < 0.01 && next.vol === last.vol;
      last = next;
      if (ready && wanted && !same) node.port.postMessage(last);
    },
    /** what the worklet was last told (for the page's checks) */
    state: () => ({...last, ready, ctx: ctx ? ctx.state : 'none'}),
  };
}
