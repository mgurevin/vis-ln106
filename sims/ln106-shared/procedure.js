// The maintenance procedures played on the truck: a row of the BAKIM list starts a short animated job on its part
// (maint-procs.js), step by step, with a caption per step. Every step moves the real parts: a plug unscrews and
// backs out along its thread, a filter spins off, a cover lifts, a reservoir's level rises; a drain or a pour is a
// particle stream (flow.js); simple tools (a socket wrench, a filter cup, a grease gun, a feeler gauge, a bottle, a
// pan, a hand) appear where the work is. The parts are never re-built: each mesh is wrapped once in a group whose
// matrix is a world-space transform conjugated into the mesh's parent frame, so the modules' own posing (explode,
// spin, the sprung mass) carries on underneath. Positions and axes in the procedure data are in the vehicle frame
// (x right, y up, z forward, in metres); truck.js mirrors x into the world, so the player negates x.
import * as THREE from 'three';
import {flowMat, FLOW_COLORS, makeFlow} from './flow.js';
import {MAINT} from './maintenance.js';
import {PROCS} from './maint-procs.js';
import {tx} from './i18n.js';

const V3 = THREE.Vector3;
const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const ss = (a, b, t) => smoother((t - a) / (b - a));
/** a vehicle-frame triple → a world vector (x mirrored) */
export const vW = (v) => new V3(-v[0], v[1], v[2]);
const ONE = new V3(1, 1, 1);
FLOW_COLORS.grease ||= '#d9c585';
FLOW_COLORS.water ||= '#7cc4ff';
FLOW_COLORS.dot3 ||= '#e8d27a';
const LEVEL_COL = {oil: '#c98b1e', coolant: '#2ec27e', atf: '#e0453a', brake: '#e8d27a', dot3: '#e8d27a', fuel: '#f0b429', water: '#7cc4ff', grease: '#d9c585'};

// ------------------------------------------------------------ the tools, built with the nose at the origin and the body along +y
function buildTools(scene) {
  const G = new THREE.Group();
  G.name = 'procTools';
  scene.add(G);
  const steel = new THREE.MeshStandardMaterial({color: '#d4d7db', roughness: 0.3, metalness: 1, envMapIntensity: 0.7});
  const dark = new THREE.MeshStandardMaterial({color: '#5e636a', roughness: 0.4, metalness: 0.9, envMapIntensity: 0.6});
  const grip = new THREE.MeshStandardMaterial({color: '#d6182b', roughness: 0.7, metalness: 0});
  const glove = new THREE.MeshStandardMaterial({color: '#3b5a8a', roughness: 0.85, metalness: 0});
  const plastic = new THREE.MeshStandardMaterial({color: '#2c5f9e', roughness: 0.5, metalness: 0, transparent: true, opacity: 0.85});
  const panMat = new THREE.MeshStandardMaterial({color: '#2b2d31', roughness: 0.6, metalness: 0.3});
  const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.position.set(x, y, z);
    m.userData.noPick = true;
    parent.add(m);
    return m;
  };
  const kinds = {};
  const kind = (name, build) => {
    const g = new THREE.Group();
    g.visible = false;
    g.name = `tool:${name}`;
    build(g);
    G.add(g);
    kinds[name] = g;
  };
  // a ratchet handle: the head above the socket, the bar along +x
  const ratchet = (g, y) => {
    mesh(g, new THREE.CylinderGeometry(0.016, 0.016, 0.014, 20), dark, 0, y, 0);
    mesh(g, new THREE.BoxGeometry(0.19, 0.009, 0.013), steel, 0.105, y, 0);
    mesh(g, new THREE.BoxGeometry(0.07, 0.013, 0.017), grip, 0.17, y, 0);
  };
  kind('socket', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.0125, 0.0125, 0.03, 16), dark, 0, 0.015, 0);
    ratchet(g, 0.037);
  });
  kind('torque', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.014, 0.014, 0.03, 16), dark, 0, 0.015, 0);
    mesh(g, new THREE.CylinderGeometry(0.016, 0.016, 0.014, 20), dark, 0, 0.037, 0);
    mesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.34, 12), steel, 0.19, 0.037, 0).rotation.z = Math.PI / 2;
    mesh(g, new THREE.CylinderGeometry(0.011, 0.011, 0.1, 12), grip, 0.33, 0.037, 0).rotation.z = Math.PI / 2;
  });
  kind('cup', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.044, 0.046, 0.028, 24, 1, true), dark, 0, 0.014, 0).material.side = THREE.DoubleSide;
    mesh(g, new THREE.CylinderGeometry(0.046, 0.046, 0.004, 24), dark, 0, 0.03, 0);
    ratchet(g, 0.04);
  });
  kind('grease', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10), steel, 0, 0.006, 0); // the coupler on the nipple
    mesh(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.07, 8), steel, 0, 0.045, 0); // the rigid tube
    mesh(g, new THREE.CylinderGeometry(0.024, 0.024, 0.024, 20), dark, 0, 0.092, 0); // the head
    mesh(g, new THREE.CylinderGeometry(0.021, 0.021, 0.17, 20), steel, 0, 0.19, 0); // the barrel
    const lever = mesh(g, new THREE.BoxGeometry(0.01, 0.11, 0.006), dark, 0.03, 0.14, 0);
    lever.rotation.z = -0.3;
    g.userData.lever = lever;
  });
  kind('airgun', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.003, 0.004, 0.08, 8), steel, 0, 0.04, 0);
    mesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.05, 12), dark, 0, 0.105, 0);
    mesh(g, new THREE.BoxGeometry(0.02, 0.06, 0.016), grip, 0, 0.15, 0.015);
  });
  kind('feeler', (g) => {
    mesh(g, new THREE.BoxGeometry(0.011, 0.085, 0.0006), steel, 0, 0.0425, 0);
    mesh(g, new THREE.BoxGeometry(0.016, 0.035, 0.005), dark, 0, 0.1, 0);
  });
  kind('jug', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.013, 0.013, 0.045, 16), plastic, 0, 0.0225, 0); // the spout
    mesh(g, new THREE.CylinderGeometry(0.045, 0.04, 0.14, 20), plastic, 0, 0.115, 0); // the bottle
    mesh(g, new THREE.TorusGeometry(0.03, 0.006, 8, 16), plastic, 0.05, 0.12, 0).rotation.y = Math.PI / 2;
  });
  kind('pan', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.17, 0.15, 0.045, 32, 1, true), panMat, 0, 0.0225, 0).material.side = THREE.DoubleSide;
    mesh(g, new THREE.CylinderGeometry(0.15, 0.15, 0.004, 32), panMat, 0, 0.002, 0);
  });
  kind('hand', (g) => {
    mesh(g, new THREE.BoxGeometry(0.07, 0.016, 0.085), glove, 0, 0.012, 0.015); // the palm
    for (let i = 0; i < 4; i++) mesh(g, new THREE.BoxGeometry(0.014, 0.014, 0.05), glove, -0.026 + i * 0.0175, 0.011, 0.08);
    mesh(g, new THREE.BoxGeometry(0.016, 0.014, 0.045), glove, 0.045, 0.011, 0.03).rotation.y = -0.6; // the thumb
    mesh(g, new THREE.CylinderGeometry(0.02, 0.022, 0.09, 12), glove, 0, 0.035, -0.06).rotation.x = Math.PI / 2 - 0.2; // the wrist
  });
  kind('ruler', (g) => {
    mesh(g, new THREE.BoxGeometry(0.013, 0.22, 0.002), steel, 0, 0.11, 0);
    for (let i = 1; i < 11; i++) mesh(g, new THREE.BoxGeometry(i % 5 ? 0.004 : 0.008, 0.0008, 0.0022), dark, i % 5 ? -0.0045 : -0.0025, 0.02 * i, 0);
  });
  kind('dialGauge', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 8), steel, 0, 0.025, 0); // the stem
    mesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.03, 8), dark, 0, 0.065, 0);
    const dial = mesh(g, new THREE.CylinderGeometry(0.026, 0.026, 0.012, 24), steel, 0, 0.1, 0);
    dial.rotation.x = Math.PI / 2;
    mesh(g, new THREE.CylinderGeometry(0.023, 0.023, 0.002, 24), new THREE.MeshStandardMaterial({color: '#f3f3f1', roughness: 0.6}), 0, 0.1, 0.0065).rotation.x = Math.PI / 2;
    mesh(g, new THREE.BoxGeometry(0.0015, 0.02, 0.001), grip, 0, 0.108, 0.008);
  });
  kind('meter', (g) => {
    mesh(g, new THREE.CylinderGeometry(0.002, 0.0012, 0.05, 8), steel, 0, 0.025, 0); // the probe tip
    mesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.07, 10), grip, 0, 0.085, 0);
    mesh(g, new THREE.CylinderGeometry(0.0015, 0.0015, 0.16, 6), dark, 0.03, 0.19, 0).rotation.z = 0.35;
    mesh(g, new THREE.BoxGeometry(0.07, 0.11, 0.03), new THREE.MeshStandardMaterial({color: '#f0c419', roughness: 0.6}), 0.09, 0.25, 0);
  });
  const UP = new V3(0, 1, 0);
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  let cur = null; // {g, pos, axis, roll, motion, t}
  const show = (spec, base) => {
    hide();
    const g = kinds[spec.kind];
    if (!g) return;
    const pos = spec.abs ? vW(spec.abs) : base.clone().add(vW(spec.at || [0, 0, 0]));
    const axis = vW(spec.axis || [0, 1, 0]).normalize();
    cur = {g, pos, axis, roll: (spec.roll || 0) * (Math.PI / 180), motion: spec.motion || null, t: 0, amp: spec.amp ?? 1};
    g.visible = true;
    place(0);
  };
  const place = (theta) => {
    if (!cur) return;
    const {g, pos, axis} = cur;
    q.setFromUnitVectors(UP, axis);
    q2.setFromAxisAngle(axis, cur.roll + theta);
    g.quaternion.copy(q2).multiply(q);
    g.position.copy(pos);
  };
  const hide = () => {
    if (cur) cur.g.visible = false;
    cur = null;
  };
  const tick = (dt) => {
    if (!cur) return;
    cur.t += dt;
    const t = cur.t;
    const m = cur.motion;
    let theta = 0;
    let along = 0;
    let side = 0;
    if (m === 'ratchet') theta = 0.55 * Math.sin(2 * Math.PI * 1.1 * t) * cur.amp; // the handle swings back and forth
    else if (m === 'twist') theta = 0.9 * Math.sin(2 * Math.PI * 0.6 * t) * cur.amp;
    else if (m === 'press') along = -0.007 * (0.5 - 0.5 * Math.cos(2 * Math.PI * 1.4 * t)) * cur.amp;
    else if (m === 'pump') along = -0.004 * (0.5 - 0.5 * Math.cos(2 * Math.PI * 1.6 * t)) * cur.amp;
    else if (m === 'slide') side = 0.012 * Math.sin(2 * Math.PI * 0.8 * t) * cur.amp;
    else if (m === 'pour') theta = 0;
    place(theta);
    if (along) cur.g.position.addScaledVector(cur.axis, along);
    if (side) cur.g.position.addScaledVector(new V3(0, 0, 1).applyQuaternion(cur.g.quaternion), side);
    if (cur.g.userData.lever) cur.g.userData.lever.rotation.z = -0.3 - (m === 'pump' ? 0.5 * (0.5 - 0.5 * Math.cos(2 * Math.PI * 1.6 * t)) : 0);
  };
  return {group: G, show, hide, tick};
}

/**
 * truck: the page's truck (meshesOf, partAt, M, aoSkip); scene: the stage's scene (tools, streams and level boxes live
 * in world space); hooks: {start(def), stop(), drive(d)} on the page: the service state (engine off, standing) when a
 * job starts, the page's own state back when it ends, and the driver's inputs a step asks for.
 */
export function createProcedures({truck, scene, hooks}) {
  const M = truck.M;
  const tools = buildTools(scene);
  const PS = new Map(); // part states by key (a '#i,j' suffix picks meshes of a part)
  const LV = new Map(); // level boxes by key
  let cur = null;
  let fluids = [];
  const inv = new THREE.Matrix4();
  const Ww = new THREE.Matrix4();
  const tM = new THREE.Matrix4();
  const tS = new THREE.Matrix4();
  const tV = new V3();
  const q = new THREE.Quaternion();
  const box = new THREE.Box3();
  const bx = new THREE.Box3();
  const mw = new THREE.Matrix4();
  const anim = {park: 0, brake: 0, clutch: 0, steer: 0}; // the driver's inputs a step animates (clutch: pressed 0..1)

  const wrapOf = (m) => {
    if (m.userData.procWrap) return m.userData.procWrap;
    const P = m.parent;
    const W = new THREE.Group();
    W.matrixAutoUpdate = false;
    P.add(W);
    W.add(m);
    m.userData.procWrap = W;
    return W;
  };
  const meshesOf = (key) => {
    const h = key.indexOf('#');
    if (h < 0) return truck.meshesOf(key);
    const all = truck.meshesOf(key.slice(0, h));
    const idx = key
      .slice(h + 1)
      .split(',')
      .map(Number);
    return idx.map((i) => all[i]).filter(Boolean);
  };
  const measure = (s) => {
    box.makeEmpty();
    for (const m of s.ms) {
      // a wrapper just inserted has no world matrix yet, and the truck's own update writes some world matrices directly, so
      // the chain is not recomposed from local matrices: the box comes from the last frame's parent world matrix instead
      const W = m.parent;
      if (!W || !W.parent || !m.geometry) continue;
      m.updateMatrix();
      mw.multiplyMatrices(W.parent.matrixWorld, W.matrix).multiply(m.matrix);
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      bx.copy(m.geometry.boundingBox).applyMatrix4(mw);
      if (!bx.isEmpty()) box.union(bx);
    }
    if (box.isEmpty()) box.setFromCenterAndSize(new V3(), new V3(0.05, 0.05, 0.05));
    box.getCenter(s.c);
    s.min.copy(box.min);
    s.max.copy(box.max);
  };
  const partState = (key) => {
    let s = PS.get(key);
    if (s) return s;
    const ms = meshesOf(key);
    s = {key, ms, wraps: ms.map(wrapOf), c: new V3(), min: new V3(), max: new V3(), theta: 0, axis: new V3(0, 1, 0), off: new V3(), sy: 1, hidden: false};
    measure(s);
    PS.set(key, s);
    return s;
  };
  const applyPart = (s) => {
    const idle = s.theta === 0 && s.sy === 1 && s.off.lengthSq() === 0;
    for (let i = 0; i < s.ms.length; i++) {
      const W = s.wraps[i];
      W.visible = !s.hidden;
      if (idle) {
        W.matrix.identity();
        continue;
      }
      // the world transform: lift, turn about the part's own axis through its centre, and a y scale about its bottom
      q.setFromAxisAngle(s.axis, s.theta);
      Ww.compose(tV.copy(s.c).add(s.off), q, ONE).multiply(tM.makeTranslation(-s.c.x, -s.c.y, -s.c.z));
      if (s.sy !== 1) Ww.multiply(tM.makeTranslation(0, s.min.y, 0)).multiply(tS.makeScale(1, Math.max(0.001, s.sy), 1)).multiply(tM.makeTranslation(0, -s.min.y, 0));
      const P = W.parent;
      inv.copy(P.matrixWorld).invert();
      W.matrix.copy(inv).multiply(Ww).multiply(P.matrixWorld);
    }
  };
  const resetParts = () => {
    for (const s of PS.values()) {
      s.theta = 0;
      s.off.set(0, 0, 0);
      s.sy = 1;
      s.hidden = false;
      applyPart(s);
    }
  };

  // ------------------------------------------------------------ streams and levels
  const clearFluids = () => {
    for (const f of fluids) {
      f.mesh.parent?.remove(f.mesh);
      f.mesh.geometry.dispose();
    }
    fluids = [];
  };
  const addFluid = (f, base) => {
    const from = f.abs ? vW(f.abs) : base.clone().add(vW(f.from || [0, 0, 0]));
    const dir = vW(f.dir || [0, -1, 0]).normalize();
    const len = f.len ?? 0.2;
    const mid = from.clone().addScaledVector(dir, len * 0.5);
    if (f.sag) mid.y -= f.sag;
    const to = from.clone().addScaledVector(dir, len);
    const fl = makeFlow(scene, [from, mid, to], {n: f.n ?? Math.max(8, Math.round(len * 90)), r: f.r ?? 0.0045, mat: flowMat(M, f.kind || 'oil'), speed: f.speed ?? 0.9 / Math.max(0.05, len * 4)});
    fl.mesh.renderOrder = 9;
    fluids.push(fl);
  };
  const levelOf = (key, kind) => {
    let lv = LV.get(key);
    if (lv) return lv;
    const s = partState(key);
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({color: LEVEL_COL[kind] || '#c98b1e', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false}); // seen through the translucent bottle
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 1;
    m.userData.noPick = true;
    m.visible = false;
    scene.add(m);
    lv = {mesh: m, s, frac: 0, from: 0, to: 0, w: (s.max.x - s.min.x) * 0.7, d: (s.max.z - s.min.z) * 0.7, h0: (s.max.y - s.min.y) * 0.8, y0: s.min.y + (s.max.y - s.min.y) * 0.08};
    LV.set(key, lv);
    return lv;
  };
  const placeLevel = (lv) => {
    const h = Math.max(0.001, lv.h0 * lv.frac);
    lv.mesh.scale.set(lv.w, h, lv.d);
    lv.mesh.position.set(lv.s.c.x, lv.y0 + h / 2, lv.s.c.z);
    lv.mesh.visible = lv.frac > 0.005;
  };
  const clearLevels = () => {
    for (const lv of LV.values()) {
      lv.frac = 0;
      lv.mesh.visible = false;
    }
  };

  // ------------------------------------------------------------ the steps
  const stepKeys = (st) => (st.parts ? st.parts : st.part ? [st.part] : st.turn || st.travel || st.move || st.scaleY != null || st.hide != null ? [cur.key] : []);
  const enter = (i) => {
    const st = cur.steps[i];
    cur.i = i;
    cur.t = 0;
    cur.u = 0;
    cur.s0 = {};
    for (const k of stepKeys(st)) {
      const s = partState(k);
      cur.s0[k] = {theta: s.theta, off: s.off.clone(), sy: s.sy, hidden: s.hidden};
      if (st.axis) s.axis.copy(vW(st.axis)).normalize();
    }
    clearFluids();
    if (st.fluid) for (const f of [].concat(st.fluid)) addFluid(f, f.part ? partState(f.part).c : cur.base);
    tools.hide();
    if (st.tool) tools.show(st.tool, st.tool.part ? partState(st.tool.part).c : cur.base);
    if (st.level) {
      const lv = levelOf(st.level.part || cur.key, st.level.kind || 'oil');
      lv.from = st.level.from ?? lv.frac;
      lv.to = st.level.to ?? lv.from;
      lv.frac = lv.from;
      placeLevel(lv);
      cur.lv = lv;
    } else cur.lv = null;
    cur.a0 = {...anim};
    if (st.drive) hooks.drive(st.drive);
  };
  const applyStep = (st, u) => {
    const e = smoother(u);
    for (const k of stepKeys(st)) {
      const s = partState(k);
      const s0 = cur.s0[k];
      s.theta = s0.theta - 2 * Math.PI * (st.turn || 0) * e; // turn < 0 loosens: counter-clockwise seen from outside, the right-hand rule about the outward axis
      s.off.copy(s0.off);
      if (st.travel) s.off.addScaledVector(s.axis, st.travel * e);
      if (st.move) s.off.add(vW(st.move).multiplyScalar(e));
      if (st.scaleY != null) s.sy = s0.sy + (st.scaleY - s0.sy) * e;
      if (st.hide != null) s.hidden = e > 0.5 ? !!st.hide : s0.hidden;
    }
    if (cur.lv) {
      cur.lv.frac = cur.lv.from + (cur.lv.to - cur.lv.from) * e;
      placeLevel(cur.lv);
    }
    if (st.drive) for (const k of ['park', 'brake', 'clutch', 'steer']) if (st.drive[k] != null) anim[k] = cur.a0[k] + (st.drive[k] - cur.a0[k]) * e;
    // a stream runs through the middle of its step
    const on = st.fluidOn ?? (st.fluid ? ss(0, 0.12, u) * (1 - ss(0.82, 1, u)) : 0);
    cur.fluidOn = on;
  };

  const start = (key) => {
    const def = PROCS[key];
    if (!def) return false;
    stop(true);
    const base = partState(key);
    measure(base); // the rest centre now (the sprung mass may have settled since the first wrap)
    cur = {key, def, steps: def.steps, i: 0, t: 0, u: 0, base: base.c.clone(), playing: true, done: false, s0: {}, lv: null, fluidOn: 0, a0: {...anim}};
    hooks.start(def);
    enter(0);
    return true;
  };
  const stop = (quiet = false) => {
    if (!cur) return;
    clearFluids();
    clearLevels();
    tools.hide();
    resetParts();
    Object.assign(anim, {park: 0, brake: 0, clutch: 0, steer: 0});
    const was = cur;
    cur = null;
    if (!quiet) hooks.stop(was.def);
  };
  const goto = (i) => {
    if (!cur) return;
    i = Math.max(0, Math.min(cur.steps.length - 1, i));
    // rebuild the state from the start so a rewind lands exactly where that step begins
    resetParts();
    clearLevels();
    Object.assign(anim, {park: 0, brake: 0, clutch: 0, steer: 0});
    for (let j = 0; j < i; j++) {
      enter(j);
      applyStep(cur.steps[j], 1);
    }
    enter(i);
    cur.done = false;
    cur.playing = true;
  };
  const next = () => cur && (cur.i < cur.steps.length - 1 ? goto(cur.i + 1) : goto(cur.i));
  const prev = () => cur && goto(cur.i - 1);
  const replay = () => cur && goto(0);
  const pause = () => cur && (cur.playing = !cur.playing);

  /** world camera for the job: target at the part (or a step's own part / point), az in world degrees (0 from the
   * front, +90 from the truck's left, −90 from its right, 180 from behind) */
  const camOf = () => {
    if (!cur) return null;
    const st = cur.steps[cur.i];
    const c = {...(cur.def.cam || {}), ...(st.cam || {})};
    const t = c.part ? partState(c.part).c.clone() : c.abs ? vW(c.abs) : cur.base.clone();
    if (c.at) t.add(vW(c.at));
    return {tx: t.x, ty: t.y, tz: t.z, az: c.az ?? 90, el: c.el ?? 20, d: c.d ?? 0.8, sx: 0, sy: 0};
  };
  const tick = (dt, paused) => {
    if (!cur) return null;
    const st = cur.steps[cur.i];
    if (!paused && cur.playing) cur.t += dt;
    const dur = st.dur ?? 3.5;
    const u = Math.min(1, cur.t / dur);
    cur.u = u;
    applyStep(st, u);
    if (u >= 1 && cur.playing && !paused) {
      if (cur.i < cur.steps.length - 1) enter(cur.i + 1);
      else {
        cur.playing = false;
        cur.done = true;
      }
    }
    if (!paused) tools.tick(dt);
    const T = performance.now() / 1000;
    for (const f of fluids) f.update(T, cur.fluidOn, 1);
    for (const s of PS.values()) applyPart(s);
    return {cam: camOf(), drive: {...anim}};
  };
  /** the strip's state */
  const state = () => {
    if (!cur) return null;
    const st = cur.steps[cur.i];
    const mt = MAINT[cur.key];
    let tr = st.tr;
    let en = st.en;
    if (st.count) {
      const n = Math.round(st.count.to * smoother(cur.u));
      tr = `${tr} · ${n} ${st.count.tr}`;
      en = `${en} · ${n} ${st.count.en}`;
    }
    return {key: cur.key, title: mt ? tx(mt.row[0], mt.row[1]) : cur.key, when: mt ? tx(mt.when[0], mt.when[1]) : '', i: cur.i, n: cur.steps.length, u: cur.u, tr, en, playing: cur.playing, done: cur.done};
  };
  return {start, stop, next, prev, replay, pause, goto, tick, state, camOf, get active() {
    return !!cur;
  }, get key() {
    return cur ? cur.key : null;
  }, anim, tools, PS, PROCS};
}
