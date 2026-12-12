// The maintenance procedures played on the truck: a row of the BAKIM list starts an animated job on its part
// (maint-procs.js), step by step, with a caption per step. Every step moves the real parts: a plug unscrews and
// backs out along its thread, a filter spins off, a cover lifts, a wheel comes off and lies on the ground, a
// reservoir's level rises; a drain or a pour is a particle stream (flow.js). Two hands in black latex gloves do
// the work: the right hand grips the tool (a ratchet, a torque wrench, a cross wrench, a filter cup, a grease gun,
// a spanner, pliers, a screwdriver, a mallet, a feeler, a rag...) where a mechanic holds it and the left hand steadies
// the head, holds the can under the bowl, pumps the lever, pulls the drum; free hands press, twist, point, wipe.
// Parts that stay on at the real service but hide the work step back to a ghost (translucent, in place) instead of
// vanishing. The parts are never re-built: each mesh is wrapped once in a group whose matrix is a world-space
// transform conjugated into the mesh's parent frame, so the modules' own posing (explode, spin, the sprung mass)
// carries on underneath. Positions and axes in the procedure data are in the vehicle frame (x right, y up, z
// forward, in metres); truck.js mirrors x into the world, so the player negates x.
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
FLOW_COLORS.solvent ||= '#cfe3ef';
const LEVEL_COL = {oil: '#c98b1e', coolant: '#2ec27e', atf: '#e0453a', brake: '#e8d27a', dot3: '#e8d27a', fuel: '#f0b429', water: '#7cc4ff', grease: '#d9c585'};
const GHOST_A = 0.12; // a part stepped back for the view

// ------------------------------------------------------------ the hands: black latex gloves (a thin, slightly glossy skin), a cuff and a sleeve stub
const LATEX = new THREE.MeshStandardMaterial({color: '#141517', roughness: 0.34, metalness: 0.04});
const CUFF = new THREE.MeshStandardMaterial({color: '#1b1c1f', roughness: 0.6, metalness: 0});
const SLEEVE = new THREE.MeshStandardMaterial({color: '#2b3a50', roughness: 0.92, metalness: 0});
// four fingers (x across the palm, the index on the thumb side at −x of the right hand), lengths and radii
const FINGERS = [
  {x: -0.03, L: 0.072, r: 0.0084},
  {x: -0.01, L: 0.08, r: 0.0088},
  {x: 0.01, L: 0.074, r: 0.0084},
  {x: 0.03, L: 0.06, r: 0.0076},
];
// curl per joint (radians) for the fingers (one triple for all, or one per finger) and the thumb
const POSES = {
  grip: {f: [1.12, 1.22, 0.8], t: [0.95, 0.7]},
  hold: {f: [0.62, 0.72, 0.5], t: [0.55, 0.4]}, // round a bottle, a drum rim, a shaft
  fist: {f: [1.4, 1.45, 1.0], t: [1.0, 0.8]},
  flat: {f: [0.1, 0.1, 0.08], t: [0.2, 0.1]},
  cup: {f: [0.45, 0.5, 0.4], t: [0.4, 0.35]},
  pinch: {f: [[0.55, 0.7, 0.45], [1.25, 1.35, 0.9], [1.3, 1.4, 0.9], [1.35, 1.4, 0.9]], t: [0.78, 0.68]},
  point: {f: [[0.0, 0.05, 0.05], [1.35, 1.4, 0.9], [1.4, 1.4, 0.9], [1.4, 1.4, 0.9]], t: [0.9, 0.8]},
};
// where the palm centre sits for a pose, from the anchor point (the bar in the fist, the surface under the palm, the fingertip)
const POSE_OFF = {grip: [0.022, -0.05], hold: [0.0, -0.045], fist: [0.03, -0.04], flat: [0.013, 0.0], cup: [0.013, 0.0], pinch: [0.004, -0.1], point: [0.014, -0.115]};
const noPick = (m) => {
  m.userData.noPick = true;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
/** a hand in its own frame: fingers along +z, the back of the hand +y (the palm faces −y), the thumb at −x; the left hand is the mirror */
function buildHand(side) {
  const g = new THREE.Group();
  g.name = `hand:${side}`;
  const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = noPick(new THREE.Mesh(geo, mat));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  mesh(g, new THREE.BoxGeometry(0.082, 0.026, 0.09), LATEX, 0, 0, 0); // the palm, heel at z −0.045, knuckles at +0.045
  mesh(g, new THREE.SphereGeometry(0.03, 12, 10), LATEX, 0, -0.002, -0.04).scale.set(1.35, 0.42, 0.6); // the heel
  const arm = new THREE.Group(); // the forearm stub, hinged at the wrist: aimed each frame toward the viewer's side and downward, as a reaching arm
  arm.position.set(0, 0, -0.045);
  g.add(arm);
  mesh(arm, new THREE.CylinderGeometry(0.028, 0.031, 0.06, 16), CUFF, 0, 0, -0.03).rotation.x = Math.PI / 2; // the glove cuff
  mesh(arm, new THREE.CylinderGeometry(0.031, 0.035, 0.1, 16), SLEEVE, 0, 0.002, -0.11).rotation.x = Math.PI / 2; // the sleeve
  g.userData.arm = arm;
  const joints = FINGERS.map((f) => {
    const segs = [0.42, 0.32, 0.26].map((k) => k * f.L);
    let parent = g;
    const js = [];
    for (let k = 0; k < 3; k++) {
      const j = new THREE.Group();
      j.position.set(k ? 0 : f.x, 0, k ? segs[k - 1] : 0.045);
      parent.add(j);
      const cap = mesh(j, new THREE.CapsuleGeometry(f.r * (1 - 0.1 * k), segs[k], 3, 10), LATEX, 0, 0, segs[k] / 2);
      cap.rotation.x = Math.PI / 2;
      js.push(j);
      parent = j;
    }
    return js;
  });
  // the thumb: from the index side of the heel, angled out and forward, two joints
  const tb = new THREE.Group();
  tb.position.set(-0.036, -0.005, -0.012);
  tb.rotation.set(0.25, -0.95, 0.4);
  g.add(tb);
  const t1 = new THREE.Group();
  tb.add(t1);
  mesh(t1, new THREE.CapsuleGeometry(0.0098, 0.044, 3, 10), LATEX, 0, 0, 0.022).rotation.x = Math.PI / 2;
  const t2 = new THREE.Group();
  t2.position.set(0, 0, 0.044);
  t1.add(t2);
  mesh(t2, new THREE.CapsuleGeometry(0.0088, 0.034, 3, 10), LATEX, 0, 0, 0.017).rotation.x = Math.PI / 2;
  if (side === 'L') g.scale.x = -1;
  g.userData.pose = (name) => {
    const P = POSES[name] || POSES.grip;
    joints.forEach((js, i) => {
      const c = Array.isArray(P.f[0]) ? P.f[i] : P.f;
      js.forEach((j, k) => (j.rotation.x = c[k]));
    });
    t1.rotation.x = P.t[0];
    t2.rotation.x = P.t[1];
  };
  g.userData.pose('grip');
  return g;
}

// ------------------------------------------------------------ the tools, built with the nose at the origin and the body along +y
const steel = new THREE.MeshStandardMaterial({color: '#d4d7db', roughness: 0.3, metalness: 1, envMapIntensity: 0.7});
const dark = new THREE.MeshStandardMaterial({color: '#5e636a', roughness: 0.4, metalness: 0.9, envMapIntensity: 0.6});
const grip = new THREE.MeshStandardMaterial({color: '#d6182b', roughness: 0.7, metalness: 0});
const blackPl = new THREE.MeshStandardMaterial({color: '#232427', roughness: 0.65, metalness: 0});
const plastic = new THREE.MeshStandardMaterial({color: '#2c5f9e', roughness: 0.5, metalness: 0, transparent: true, opacity: 0.85});
const redPl = new THREE.MeshStandardMaterial({color: '#c8302a', roughness: 0.5, metalness: 0, transparent: true, opacity: 0.85});
const panMat = new THREE.MeshStandardMaterial({color: '#2b2d31', roughness: 0.6, metalness: 0.3});
const paint = new THREE.MeshStandardMaterial({color: '#b8232a', roughness: 0.45, metalness: 0.2});
const yellow = new THREE.MeshStandardMaterial({color: '#e2b219', roughness: 0.6, metalness: 0});
const cloth = new THREE.MeshStandardMaterial({color: '#aebccb', roughness: 1, metalness: 0});
const wood = new THREE.MeshStandardMaterial({color: '#b8894f', roughness: 0.8, metalness: 0});
const greaseM = new THREE.MeshStandardMaterial({color: '#d9c585', roughness: 0.35, metalness: 0});
const PI2 = Math.PI / 2;
// kind: build(g), grips: the hands' anchors in the tool frame {side, P, r (the bar's radius), curl (the hand's x), up (the back of the hand), pose, parent (a named child)}
const KINDS = {};
const kind = (name, build, grips = []) => (KINDS[name] = {build, grips});
const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => {
  const m = noPick(new THREE.Mesh(geo, mat));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
};
// a ratchet handle: the head above the socket, the bar along +x
const ratchet = (g, y) => {
  mesh(g, new THREE.CylinderGeometry(0.016, 0.016, 0.014, 20), dark, 0, y, 0);
  mesh(g, new THREE.BoxGeometry(0.19, 0.009, 0.013), steel, 0.105, y, 0);
  mesh(g, new THREE.BoxGeometry(0.07, 0.013, 0.017), blackPl, 0.17, y, 0);
};
const R_BAR = (x, y, r = 0.008) => ({side: 'R', P: [x, y, 0], r, curl: [1, 0, 0], up: [0, 1, 0], pose: 'grip'});
const L_HEAD = (y) => ({side: 'L', P: [0, y, 0], curl: [1, 0, 0], up: [0, 1, 0], pose: 'flat'});
const R_BARREL = (y, r, pose = 'grip') => ({side: 'R', P: [0, y, 0], r, curl: [0, 1, 0], up: [1, 0, 0], pose});
kind('socket', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.0125, 0.0125, 0.03, 16), dark, 0, 0.015, 0);
  ratchet(g, 0.037);
}, [R_BAR(0.165, 0.037), L_HEAD(0.045)]);
kind('torque', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.014, 0.014, 0.03, 16), dark, 0, 0.015, 0);
  mesh(g, new THREE.CylinderGeometry(0.016, 0.016, 0.014, 20), dark, 0, 0.037, 0);
  mesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.34, 12), steel, 0.19, 0.037, 0).rotation.z = PI2;
  mesh(g, new THREE.CylinderGeometry(0.011, 0.011, 0.1, 12), blackPl, 0.33, 0.037, 0).rotation.z = PI2;
}, [R_BAR(0.32, 0.037, 0.011), L_HEAD(0.045)]);
kind('cup', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.044, 0.046, 0.028, 24, 1, true), dark, 0, 0.014, 0).material.side = THREE.DoubleSide;
  mesh(g, new THREE.CylinderGeometry(0.046, 0.046, 0.004, 24), dark, 0, 0.03, 0);
  ratchet(g, 0.04);
}, [R_BAR(0.165, 0.04)]);
kind('cross', (g) => {
  // the cross wrench: the working socket at the nose along y, the far socket at the end of the same arm, the cross arm along x
  for (const [x, y, rz] of [[0, 0.02, 0], [0, 0.34, 0], [0.17, 0.18, PI2], [-0.17, 0.18, PI2]]) mesh(g, new THREE.CylinderGeometry(0.016, 0.016, 0.04, 16), dark, x, y, 0).rotation.z = rz;
  mesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.3, 10), steel, 0, 0.18, 0);
  mesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.3, 10), steel, 0, 0.18, 0).rotation.z = PI2;
}, [{side: 'R', P: [0.14, 0.18, 0], r: 0.007, curl: [1, 0, 0], up: [0, 0, 1], pose: 'grip'}, {side: 'L', P: [-0.14, 0.18, 0], r: 0.007, curl: [1, 0, 0], up: [0, 0, -1], pose: 'grip'}]);
kind('spanner', (g) => {
  mesh(g, new THREE.TorusGeometry(0.013, 0.0045, 8, 20), steel, 0, 0.005, 0).rotation.x = PI2;
  mesh(g, new THREE.BoxGeometry(0.16, 0.006, 0.012), steel, 0.095, 0.005, 0);
  mesh(g, new THREE.TorusGeometry(0.011, 0.004, 8, 20), steel, 0.18, 0.005, 0).rotation.x = PI2;
}, [R_BAR(0.14, 0.005, 0.006)]);
kind('screwdriver', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.003, 0.002, 0.12, 8), steel, 0, 0.06, 0);
  mesh(g, new THREE.CylinderGeometry(0.014, 0.012, 0.09, 12), grip, 0, 0.165, 0);
}, [R_BARREL(0.165, 0.014)]);
kind('pliers', (g) => {
  mesh(g, new THREE.BoxGeometry(0.006, 0.034, 0.007), steel, -0.004, 0.017, 0);
  mesh(g, new THREE.BoxGeometry(0.006, 0.034, 0.007), steel, 0.004, 0.017, 0);
  mesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.012, 12), dark, 0, 0.034, 0).rotation.x = PI2;
  mesh(g, new THREE.BoxGeometry(0.008, 0.11, 0.011), grip, -0.016, 0.09, 0).rotation.z = 0.14;
  mesh(g, new THREE.BoxGeometry(0.008, 0.11, 0.011), grip, 0.016, 0.09, 0).rotation.z = -0.14;
}, [R_BARREL(0.095, 0.018)]);
kind('tweezers', (g) => {
  mesh(g, new THREE.BoxGeometry(0.004, 0.1, 0.0015), steel, -0.004, 0.05, 0).rotation.z = 0.08;
  mesh(g, new THREE.BoxGeometry(0.004, 0.1, 0.0015), steel, 0.004, 0.05, 0).rotation.z = -0.08;
}, [{side: 'R', P: [0, 0.075, 0], curl: [1, 0, 0], up: [0, 0, 1], pose: 'pinch'}]);
kind('mallet', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.026, 0.026, 0.085, 18), blackPl, 0, 0.026, 0).rotation.z = PI2;
  mesh(g, new THREE.CylinderGeometry(0.011, 0.012, 0.26, 12), wood, 0, 0.18, 0);
}, [R_BARREL(0.2, 0.012)]);
kind('prybar', (g) => {
  mesh(g, new THREE.BoxGeometry(0.02, 0.05, 0.005), steel, 0, 0.025, 0);
  mesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.42, 10), steel, 0, 0.26, 0);
}, [R_BARREL(0.3, 0.008), {side: 'L', P: [0, 0.43, 0], r: 0.008, curl: [0, 1, 0], up: [-1, 0, 0], pose: 'grip'}]);
kind('grease', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10), steel, 0, 0.006, 0); // the coupler on the nipple
  mesh(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.07, 8), steel, 0, 0.045, 0); // the rigid tube
  mesh(g, new THREE.CylinderGeometry(0.024, 0.024, 0.024, 20), dark, 0, 0.092, 0); // the head
  mesh(g, new THREE.CylinderGeometry(0.021, 0.021, 0.17, 20), steel, 0, 0.19, 0); // the barrel
  const lever = mesh(g, new THREE.BoxGeometry(0.01, 0.11, 0.006), dark, 0.03, 0.14, 0);
  lever.rotation.z = -0.3;
  g.userData.lever = lever;
}, [R_BARREL(0.2, 0.021), {side: 'L', parent: 'lever', P: [0.002, -0.02, 0], r: 0.006, curl: [0, 1, 0], up: [1, 0, 0], pose: 'grip'}]);
kind('airgun', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.003, 0.004, 0.08, 8), steel, 0, 0.04, 0);
  mesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.05, 12), dark, 0, 0.105, 0);
  mesh(g, new THREE.BoxGeometry(0.02, 0.06, 0.016), grip, 0, 0.15, 0.015);
}, [{side: 'R', P: [0, 0.15, 0.02], r: 0.01, curl: [0, 1, 0], up: [0, 0, 1], pose: 'grip'}]);
kind('spray', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.02, 8), blackPl, 0, 0.01, 0);
  mesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.03, 16), blackPl, 0, 0.035, 0);
  mesh(g, new THREE.CylinderGeometry(0.033, 0.033, 0.19, 20), steel, 0, 0.145, 0);
  mesh(g, new THREE.CylinderGeometry(0.0331, 0.0331, 0.12, 20), paint, 0, 0.145, 0);
}, [R_BARREL(0.15, 0.033, 'hold')]);
kind('feeler', (g) => {
  mesh(g, new THREE.BoxGeometry(0.011, 0.085, 0.0006), steel, 0, 0.0425, 0);
  mesh(g, new THREE.BoxGeometry(0.016, 0.035, 0.005), dark, 0, 0.1, 0);
}, [{side: 'R', P: [0, 0.1, 0], curl: [1, 0, 0], up: [0, 0, 1], pose: 'pinch'}]);
kind('ruler', (g) => {
  mesh(g, new THREE.BoxGeometry(0.013, 0.22, 0.002), steel, 0, 0.11, 0);
  for (let i = 1; i < 11; i++) mesh(g, new THREE.BoxGeometry(i % 5 ? 0.004 : 0.008, 0.0008, 0.0022), dark, i % 5 ? -0.0045 : -0.0025, 0.02 * i, 0);
}, [{side: 'R', P: [0, 0.2, 0], curl: [1, 0, 0], up: [0, 0, 1], pose: 'pinch'}]);
kind('dialGauge', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 8), steel, 0, 0.025, 0); // the stem
  mesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.03, 8), dark, 0, 0.065, 0);
  const dial = mesh(g, new THREE.CylinderGeometry(0.026, 0.026, 0.012, 24), steel, 0, 0.1, 0);
  dial.rotation.x = PI2;
  mesh(g, new THREE.CylinderGeometry(0.023, 0.023, 0.002, 24), new THREE.MeshStandardMaterial({color: '#f3f3f1', roughness: 0.6}), 0, 0.1, 0.0065).rotation.x = PI2;
  mesh(g, new THREE.BoxGeometry(0.0015, 0.02, 0.001), grip, 0, 0.108, 0.008);
});
kind('meter', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.002, 0.0012, 0.05, 8), steel, 0, 0.025, 0); // the probe tip
  mesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.07, 10), grip, 0, 0.085, 0);
  mesh(g, new THREE.CylinderGeometry(0.0015, 0.0015, 0.16, 6), dark, 0.03, 0.19, 0).rotation.z = 0.35;
  mesh(g, new THREE.BoxGeometry(0.07, 0.11, 0.03), yellow, 0.09, 0.25, 0);
}, [R_BARREL(0.085, 0.006), {side: 'L', P: [0.09, 0.24, 0], r: 0.035, curl: [0, 1, 0], up: [1, 0, 0], pose: 'hold'}]);
kind('jug', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.013, 0.013, 0.045, 16), plastic, 0, 0.0225, 0); // the spout
  mesh(g, new THREE.CylinderGeometry(0.045, 0.04, 0.14, 20), plastic, 0, 0.115, 0); // the bottle
}, [R_BARREL(0.115, 0.045, 'hold')]);
kind('pump', (g) => {
  // a pump bottle for gear oil: the hose from the nozzle (the nose) to the pump head on the bottle beside the hole
  const path = new THREE.CatmullRomCurve3([new V3(0, 0, 0), new V3(0.02, 0.02, 0.02), new V3(0.08, 0.09, 0.07), new V3(0.12, 0.1, 0.08)]);
  mesh(g, new THREE.TubeGeometry(path, 24, 0.004, 8, false), blackPl);
  mesh(g, new THREE.CylinderGeometry(0.04, 0.038, 0.16, 20), plastic, 0.12, -0.03, 0.08);
  mesh(g, new THREE.CylinderGeometry(0.013, 0.013, 0.05, 12), blackPl, 0.12, 0.075, 0.08);
  const plunger = mesh(g, new THREE.CylinderGeometry(0.022, 0.022, 0.016, 16), blackPl, 0.12, 0.108, 0.08);
  g.userData.plunger = plunger;
}, [{side: 'L', P: [0.12, -0.03, 0.08], r: 0.04, curl: [0, 1, 0], up: [-1, 0, 0], pose: 'hold'}, {side: 'R', parent: 'plunger', P: [0, 0.008, 0], curl: [1, 0, 0], up: [0, 1, 0], pose: 'flat'}]);
kind('funnel', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.007, 0.006, 0.045, 12), redPl, 0, 0.0225, 0);
  mesh(g, new THREE.CylinderGeometry(0.05, 0.008, 0.07, 20, 1, true), redPl, 0, 0.08, 0).material.side = THREE.DoubleSide;
});
kind('pan', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.17, 0.15, 0.045, 32, 1, true), panMat, 0, 0.0225, 0).material.side = THREE.DoubleSide;
  mesh(g, new THREE.CylinderGeometry(0.15, 0.15, 0.004, 32), panMat, 0, 0.002, 0);
});
kind('can', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.035, 0.033, 0.09, 20, 1, true), steel, 0, 0.045, 0).material.side = THREE.DoubleSide;
  mesh(g, new THREE.CylinderGeometry(0.033, 0.033, 0.003, 20), steel, 0, 0.0015, 0);
}, [{side: 'L', P: [0, 0.045, 0], r: 0.035, curl: [0, 1, 0], up: [-1, 0, 0], pose: 'hold'}]);
kind('tub', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.05, 0.047, 0.07, 20, 1, true), plastic, 0, 0.035, 0).material.side = THREE.DoubleSide;
  mesh(g, new THREE.CylinderGeometry(0.047, 0.047, 0.003, 20), plastic, 0, 0.0015, 0);
  mesh(g, new THREE.CylinderGeometry(0.046, 0.046, 0.04, 20), greaseM, 0, 0.022, 0);
});
kind('rag', (g) => {
  for (const [x, z, ry] of [[0, 0, 0], [0.02, 0.015, 0.5], [-0.018, 0.012, -0.4], [0.008, -0.02, 0.9]]) mesh(g, new THREE.BoxGeometry(0.085, 0.012, 0.065), cloth, x, 0.008, z).rotation.y = ry;
}, [{side: 'R', P: [0, 0.016, 0], curl: [1, 0, 0], up: [0, 1, 0], pose: 'cup'}]);
kind('brush', (g) => {
  mesh(g, new THREE.BoxGeometry(0.026, 0.02, 0.016), cloth, 0, 0.01, 0);
  mesh(g, new THREE.BoxGeometry(0.02, 0.12, 0.012), blackPl, 0, 0.08, 0);
}, [R_BARREL(0.09, 0.01)]);
kind('washer', (g) => {
  mesh(g, new THREE.TorusGeometry(0.011, 0.0017, 6, 20), steel, 0, 0.0017, 0).rotation.x = PI2;
}, [{side: 'R', P: [0, 0, 0], curl: [1, 0, 0], up: [0, 1, 0], pose: 'pinch'}]);
kind('clamp', (g) => {
  // a C-clamp pushing a caliper piston back: the fixed pad at the nose, the screw pad from above
  mesh(g, new THREE.BoxGeometry(0.03, 0.006, 0.03), steel, 0, 0.003, 0);
  mesh(g, new THREE.BoxGeometry(0.012, 0.11, 0.02), dark, -0.05, 0.05, 0);
  mesh(g, new THREE.BoxGeometry(0.06, 0.012, 0.02), dark, -0.025, 0.1, 0);
  mesh(g, new THREE.BoxGeometry(0.06, 0.012, 0.02), dark, -0.025, 0.0, 0);
  mesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.1, 10), steel, 0, 0.1, 0);
  mesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.08, 8), steel, 0, 0.145, 0).rotation.z = PI2;
}, [{side: 'R', P: [0.03, 0.145, 0], r: 0.004, curl: [1, 0, 0], up: [0, 1, 0], pose: 'grip'}]);
kind('stand', (g) => {
  mesh(g, new THREE.CylinderGeometry(0.02, 0.12, 0.03, 4), paint, 0, 0.015, 0);
  mesh(g, new THREE.BoxGeometry(0.05, 0.27, 0.05), paint, 0, 0.165, 0);
  mesh(g, new THREE.BoxGeometry(0.09, 0.02, 0.07), dark, 0, 0.31, 0);
});
kind('jack', (g) => {
  mesh(g, new THREE.BoxGeometry(0.11, 0.025, 0.11), paint, 0, 0.0125, 0);
  mesh(g, new THREE.CylinderGeometry(0.036, 0.036, 0.15, 16), paint, 0, 0.1, 0);
  mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.1, 12), steel, 0, 0.22, 0);
  mesh(g, new THREE.CylinderGeometry(0.026, 0.026, 0.012, 12), dark, 0, 0.276, 0);
  mesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.3, 8), steel, 0.07, 0.17, 0).rotation.z = 0.6;
});
kind('chock', (g) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.13, 0);
  s.lineTo(0, 0.09);
  s.closePath();
  mesh(g, new THREE.ExtrudeGeometry(s, {depth: 0.1, bevelEnabled: false}), yellow, 0, 0, -0.05);
});

function buildTools(scene, centreOf) {
  const G = new THREE.Group();
  G.name = 'procTools';
  scene.add(G);
  const pool = {}; // instances by kind (a step may hold two spanners)
  const instance = (name) => {
    const K = KINDS[name];
    if (!K) return null;
    const list = (pool[name] ||= []);
    let g = list.find((x) => !x.userData.busy);
    if (!g) {
      g = new THREE.Group();
      g.name = `tool:${name}`;
      K.build(g);
      G.add(g);
      list.push(g);
    }
    g.userData.busy = true;
    g.visible = true;
    return g;
  };
  const hands = {R: buildHand('R'), L: buildHand('L')};
  for (const h of Object.values(hands)) {
    h.visible = false;
    G.add(h);
  }
  const UP = new V3(0, 1, 0);
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const bx = new V3();
  const by = new V3();
  const bz = new V3();
  const bm = new THREE.Matrix4();
  const tV = new V3();
  const wp = new V3();
  const wq = new THREE.Quaternion();
  const BACK = new V3(0, 0, -1);
  const IDENT = new THREE.Quaternion();
  let items = []; // {g, pos, axis, qBase, motion, t, amp, follow, lever, plunger}
  /** place a hand under `parent` at anchor P (parent frame): x = curl, y = up (the back of the hand), z = fingers */
  const placeHand = (side, parent, P, curl, up, pose, armDir = null) => {
    const h = hands[side];
    h.userData.armDir = armDir; // a forearm direction the step fixes (world); else toward the viewer
    if (h.parent !== parent) parent.add(h);
    h.visible = true;
    bx.copy(curl).normalize();
    by.copy(up).addScaledVector(bx, -bx.dot(up)).normalize();
    bz.crossVectors(bx, by);
    bm.makeBasis(bx, by, bz);
    h.quaternion.setFromRotationMatrix(bm);
    const off = POSE_OFF[pose] || POSE_OFF.grip;
    h.position.copy(P).addScaledVector(by, off[0]).addScaledVector(bz, off[1]);
    h.userData.pose(pose);
    h.userData.side = side;
    return h;
  };
  const wanted = (spec, side) => {
    const w = spec.hands;
    if (w == null || w === 'both') return true;
    if (w === 'none') return false;
    return w === side;
  };
  const show = (specs, base) => {
    hide();
    const free = [];
    for (const spec of specs) {
      if (spec.kind === 'hand') {
        free.push(spec);
        continue;
      }
      const g = instance(spec.kind);
      if (!g) continue;
      const pos = spec.abs ? vW(spec.abs) : (spec.part ? centreOf(spec.part) : base).clone().add(vW(spec.at || [0, 0, 0]));
      const axis = vW(spec.axis || [0, 1, 0]).normalize();
      q.setFromUnitVectors(UP, axis);
      q2.setFromAxisAngle(axis, (spec.roll || 0) * (Math.PI / 180));
      const it = {g, pos, axis, qBase: q2.clone().multiply(q), motion: spec.motion || null, t: 0, amp: spec.amp ?? 1, follow: spec.follow && spec.part ? {part: spec.part, at: vW(spec.at || [0, 0, 0])} : null, lever: g.userData.lever || null, plunger: g.userData.plunger || null};
      items.push(it);
      for (const gr of KINDS[spec.kind].grips) {
        if (!wanted(spec, gr.side)) continue;
        const parent = gr.parent ? g.userData[gr.parent] : g;
        const P = new V3(gr.P[0], gr.P[1], gr.P[2]);
        const up = new V3(gr.up[0], gr.up[1], gr.up[2]);
        // a bar's radius widens the fist: the palm centre sits r + 12 mm off the bar
        if (gr.r && (gr.pose === 'grip' || gr.pose === 'hold')) P.addScaledVector(up, gr.pose === 'hold' ? gr.r + 0.012 : Math.max(0, gr.r - 0.008));
        placeHand(gr.side, parent, P, new V3(gr.curl[0], gr.curl[1], gr.curl[2]), up, gr.pose || 'grip');
      }
    }
    // a free hand takes its side away from any tool grip
    for (const spec of free) {
      const side = spec.side === 'L' ? 'L' : 'R';
      const pos = spec.abs ? vW(spec.abs) : (spec.part ? centreOf(spec.part) : base).clone().add(vW(spec.at || [0, 0, 0]));
      const up = vW(spec.axis || [0, 1, 0]).normalize();
      let fwd = spec.fwd ? vW(spec.fwd) : vW(Math.abs(up.x) > 0.9 ? [0, 0, -1] : [1, 0, 0]);
      fwd.addScaledVector(up, -up.dot(fwd)).normalize();
      const curl = new V3().crossVectors(up, fwd);
      const h = placeHand(side, G, pos, curl, up, spec.pose || 'flat', spec.arm ? vW(spec.arm).normalize() : null);
      h.position.copy(pos); // the free hand's anchor is the palm itself: the pose offset is applied to the base below
      const off = POSE_OFF[spec.pose || 'flat'] || POSE_OFF.flat;
      const base0 = pos.clone().addScaledVector(up, off[0]).addScaledVector(fwd, off[1]);
      items.push({g: h, pos: base0, axis: up.clone(), qBase: h.quaternion.clone(), motion: spec.motion || null, t: 0, amp: spec.amp ?? 1, follow: spec.follow && spec.part ? {part: spec.part, at: vW(spec.at || [0, 0, 0]), off: base0.clone().sub(pos)} : null, hand: true});
    }
    for (const it of items) place(it, 0, 0, 0, 0);
  };
  const place = (it, theta, along, sx, sz) => {
    q2.setFromAxisAngle(it.axis, theta);
    it.g.quaternion.copy(q2).multiply(it.qBase);
    it.g.position.copy(it.pos);
    if (along) it.g.position.addScaledVector(it.axis, along);
    if (sx || sz) it.g.position.add(tV.set(sx, 0, sz).applyQuaternion(it.g.quaternion));
  };
  const hide = () => {
    for (const it of items) if (!it.hand) it.g.visible = it.g.userData.busy = false;
    for (const h of Object.values(hands)) {
      h.visible = false;
      if (h.parent !== G) G.add(h);
    }
    items = [];
  };
  const tick = (dt, eye) => {
    for (const it of items) {
      it.t += dt;
      const t = it.t;
      const m = it.motion;
      const a = it.amp;
      let theta = 0;
      let along = 0;
      let sx = 0;
      let sz = 0;
      if (it.follow) it.pos.copy(centreOf(it.follow.part)).add(it.follow.at).add(it.follow.off || tV.set(0, 0, 0));
      if (m === 'ratchet') theta = 0.55 * Math.sin(2 * Math.PI * 1.1 * t) * a; // the handle swings back and forth
      else if (m === 'twist') theta = 0.9 * Math.sin(2 * Math.PI * 0.6 * t) * a;
      else if (m === 'spin') theta = 2 * Math.PI * 0.45 * t * a; // cranking round and round
      else if (m === 'rock') theta = 0.18 * Math.sin(2 * Math.PI * 0.8 * t) * a;
      else if (m === 'press') along = -0.007 * (0.5 - 0.5 * Math.cos(2 * Math.PI * 1.4 * t)) * a;
      else if (m === 'pump') along = -0.004 * (0.5 - 0.5 * Math.cos(2 * Math.PI * 1.6 * t)) * a;
      else if (m === 'tap') along = 0.035 * Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * 1.3 * t), 0.6) * a; // the mallet draws back and strikes
      else if (m === 'pull') along = 0.012 * (0.5 - 0.5 * Math.cos(2 * Math.PI * 0.9 * t)) * a;
      else if (m === 'slide') sz = 0.012 * Math.sin(2 * Math.PI * 0.8 * t) * a;
      else if (m === 'wipe') {
        sx = 0.018 * Math.cos(2 * Math.PI * 1.1 * t) * a;
        sz = 0.012 * Math.sin(2 * Math.PI * 1.1 * t) * a;
      } else if (m === 'circle') {
        sx = 0.012 * Math.cos(2 * Math.PI * 0.5 * t) * a;
        sz = 0.012 * Math.sin(2 * Math.PI * 0.5 * t) * a;
      }
      place(it, theta, along, sx, sz);
      const k = 0.5 - 0.5 * Math.cos(2 * Math.PI * 1.6 * t);
      if (it.lever) it.lever.rotation.z = -0.3 - (m === 'pump' ? 0.5 * k : 0);
      if (it.plunger) it.plunger.position.y = 0.108 - (m === 'pump' ? 0.022 * k : 0);
    }
    // the forearms: from the wrist toward the viewer's side and down (the elbow below the eyes), the wrist bent 60° at most
    if (eye) {
      for (const h of Object.values(hands)) {
        if (!h.visible) continue;
        h.getWorldPosition(wp);
        h.getWorldQuaternion(wq);
        if (h.userData.armDir) tV.copy(h.userData.armDir);
        else {
          tV.copy(eye).sub(wp);
          tV.y -= 0.5;
        }
        tV.normalize().applyQuaternion(wq.invert());
        q.setFromUnitVectors(BACK, tV);
        const ang = BACK.angleTo(tV);
        if (ang > 1.0) q.slerp(IDENT, 1 - 1.0 / ang);
        h.userData.arm.quaternion.slerp(q, 0.25);
      }
    }
  };
  return {group: G, show, hide, tick, hands};
}

/**
 * truck: the page's truck (meshesOf, partAt, M, aoSkip); scene: the stage's scene (tools, streams and level boxes live
 * in world space); hooks: {start(def), stop(), drive(d)} on the page: the service state (engine off, standing) when a
 * job starts, the page's own state back when it ends, and the driver's inputs a step asks for.
 */
export function createProcedures({truck, scene, hooks}) {
  const M = truck.M;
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
      mw.multiplyMatrices(W.parent.matrixWorld, m.matrix); // the wrapper's own move left out: the rest centre, as the truck places it now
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
  /** the part's centre now, as moved by its steps so far (a hand that follows a moving part, a tool on a lifted hub) */
  const centreNow = new V3();
  const centreOf = (key) => {
    const s = partState(key);
    measure(s); // the rest centre (the turn is about it, so the centre itself only carries the move)
    return centreNow.copy(s.c).add(s.off);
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
  const tools = buildTools(scene, centreOf);

  // ------------------------------------------------------------ ghosts: a part stepped back for the view, in place
  const GH = new Map(); // source material → its ghost twin
  const ghosted = new Map(); // mesh → what it was
  const white = new THREE.Color('#ffffff');
  const ghostOf = (mat, a) => {
    const id = mat.uuid + '@' + a.toFixed(3);
    let g = GH.get(id);
    if (!g) {
      g = mat.clone();
      g.transparent = true;
      g.opacity = a;
      g.depthWrite = false;
      if (g.color) g.color.lerp(white, 0.3);
      if (g.emissiveIntensity != null) g.emissiveIntensity = 0;
      g.userData.a = a; // the ghost's own alpha
      g.userData.a0 = mat.transparent ? mat.opacity : 1; // where the fade starts from
      GH.set(id, g);
    }
    return g;
  };
  // the truck's own update resets each mesh to userData.mat0 every frame, so the ghost is set as mat0 too, and put back on unghost
  const setGhost = (key, on) => {
    const mats = [];
    const ms = meshesOf(key);
    const aPart = GHOST_A * Math.min(1, 3 / Math.max(1, ms.length)); // a part of many stacked meshes (a radiator core) thins out per mesh
    for (const m of ms) {
      if (on) {
        if (ghosted.has(m)) {
          mats.push(m.material);
          continue;
        }
        const mat0 = m.userData.mat0 || m.material;
        ghosted.set(m, {mat0, cs: m.castShadow, ro: m.renderOrder});
        const gm = ghostOf(mat0, mat0.transparent ? Math.min(aPart, 0.05) : aPart); // a fluid body inside all but goes
        m.userData.mat0 = gm;
        m.material = gm;
        m.castShadow = false;
        m.renderOrder = 3;
        mats.push(gm);
      } else {
        const r = ghosted.get(m);
        if (!r) continue;
        m.userData.mat0 = r.mat0;
        m.material = r.mat0;
        m.castShadow = r.cs;
        m.renderOrder = r.ro;
        ghosted.delete(m);
      }
    }
    return mats;
  };
  const clearGhosts = () => {
    for (const [m, r] of ghosted) {
      m.userData.mat0 = r.mat0;
      m.material = r.mat0;
      m.castShadow = r.cs;
      m.renderOrder = r.ro;
    }
    ghosted.clear();
    for (const g of GH.values()) g.opacity = g.userData.a;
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
    // the ghosts: a part stepped back for the view fades over the step, one brought back fades in and is restored at the end
    if (cur.solid) for (const k of cur.solid) setGhost(k, false);
    cur.fading = [];
    cur.solid = null;
    if (st.ghost) for (const k of [].concat(st.ghost)) for (const gm of setGhost(k, true)) if (!cur.fading.includes(gm)) cur.fading.push(gm);
    if (st.solid) {
      cur.solid = [].concat(st.solid);
      cur.unfading = [];
      for (const k of cur.solid) for (const m of meshesOf(k)) if (ghosted.has(m) && !cur.unfading.includes(m.material)) cur.unfading.push(m.material);
    } else cur.unfading = [];
    clearFluids();
    if (st.fluid) for (const f of [].concat(st.fluid)) addFluid(f, f.part ? centreOf(f.part).clone() : cur.base);
    const items = [].concat(st.tool || []).concat([].concat(st.hand || []).map((h) => ({...h, kind: 'hand'})));
    tools.show(items, cur.base);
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
    const ef = ss(0, 0.45, u);
    for (const gm of cur.fading) gm.opacity = gm.userData.a0 - (gm.userData.a0 - gm.userData.a) * ef;
    for (const gm of cur.unfading) gm.opacity = gm.userData.a + (gm.userData.a0 - gm.userData.a) * ef;
    if (cur.solid && u >= 1) {
      for (const k of cur.solid) setGhost(k, false);
      cur.solid = null;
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
  const shortOf = (s) => {
    const m = /^(.{8,72}?[.;:!?])(\s|$)/.exec(s || '');
    let t = m ? m[1] : (s || '').slice(0, 72);
    if (t.length > 72) t = t.slice(0, 70) + '…';
    return t.replace(/[.;:]$/, '');
  };

  const start = (key) => {
    const def = PROCS[key];
    if (!def) return false;
    stop(true);
    const base = partState(key);
    measure(base); // the rest centre now (the sprung mass may have settled since the first wrap)
    cur = {key, def, steps: def.steps, i: 0, t: 0, u: 0, base: base.c.clone(), playing: true, done: false, s0: {}, lv: null, fluidOn: 0, a0: {...anim}, fading: [], unfading: [], solid: null, labels: def.steps.map((st) => tx(shortOf(st.tr), shortOf(st.en)))};
    hooks.start(def);
    enter(0);
    return true;
  };
  const stop = (quiet = false) => {
    if (!cur) return;
    clearFluids();
    clearLevels();
    clearGhosts();
    tools.hide();
    resetParts();
    Object.assign(anim, {park: 0, brake: 0, clutch: 0, steer: 0});
    const was = cur;
    cur = null;
    if (!quiet) hooks.stop(was.def);
  };
  const goto = (i, u = 0) => {
    if (!cur) return;
    i = Math.max(0, Math.min(cur.steps.length - 1, i));
    // rebuild the state from the start so a rewind lands exactly where that step begins
    resetParts();
    clearLevels();
    clearGhosts();
    cur.solid = null;
    Object.assign(anim, {park: 0, brake: 0, clutch: 0, steer: 0});
    for (let j = 0; j < i; j++) {
      enter(j);
      applyStep(cur.steps[j], 1);
      for (const s of PS.values()) applyPart(s); // the wrappers carry the replayed moves before the next step measures them
    }
    enter(i);
    if (u > 0) cur.t = u * (cur.steps[i].dur ?? 3.5);
    cur.done = false;
    cur.playing = true;
  };
  /** scrub to a fraction of a step without changing the play state */
  const seek = (i, u) => {
    if (!cur) return;
    const was = cur.playing;
    goto(i, u);
    cur.playing = was;
    cur.done = false;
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
    const t = c.part ? (c.now ? centreOf(c.part).clone() : partState(c.part).c.clone()) : c.abs ? vW(c.abs) : cur.base.clone();
    if (c.at) t.add(vW(c.at));
    return {tx: t.x, ty: t.y, tz: t.z, az: c.az ?? 90, el: c.el ?? 20, d: c.d ?? 0.8, sx: 0, sy: 0};
  };
  const tick = (dt, paused, eye) => {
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
    tools.tick(paused ? 0 : dt, eye); // the arms still turn with the camera while paused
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
    return {key: cur.key, title: mt ? tx(mt.row[0], mt.row[1]) : cur.key, when: mt ? tx(mt.when[0], mt.when[1]) : '', i: cur.i, n: cur.steps.length, u: cur.u, tr, en, playing: cur.playing, done: cur.done, labels: cur.labels};
  };
  return {start, stop, next, prev, replay, pause, goto, seek, tick, state, camOf, get active() {
    return !!cur;
  }, get key() {
    return cur ? cur.key : null;
  }, anim, tools, PS, PROCS};
}
