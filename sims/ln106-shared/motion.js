// Rigid-body helpers for the suspension motion. The truck's sprung mass (the frame and everything on it) is one group
// that heaves, pitches and rolls; the unsprung parts (axles, wheels, what bolts to them) stay on the ground. Each
// module gets D⁻¹ in its own frame (`st.D = {f, r}`, one per axle, THREE.Matrix4) and either PINS a group to the
// ground (its pose under the moving group becomes what it was at rest) or AIMS a span (a hose, a shock, a rod) from
// its anchor to its tip, one end sprung and the other not.
import * as THREE from 'three';

const M4 = THREE.Matrix4;
const V3 = THREE.Vector3;
const Z = new V3(0, 0, 1);
const _p = new M4();
const _t = new M4();
const _s = new M4();
const _r = new M4();
const _q = new THREE.Quaternion();
const _qz = new THREE.Quaternion();
const _a = new V3();
const _b = new V3();
const _one = new V3(1, 1, 1);

/** the product of g's parents' matrices up to (not including) `top`, each refreshed from its position/rotation/scale */
export const chainMatrix = (g, top, out = _p) => {
  out.identity();
  const chain = [];
  for (let p = g.parent; p && p !== top; p = p.parent) chain.push(p);
  for (let i = chain.length - 1; i >= 0; i--) {
    const p = chain[i];
    if (p.matrixAutoUpdate) p.updateMatrix();
    out.multiply(p.matrix);
  }
  return out;
};

/**
 * pin g to the ground: with Dm = D⁻¹ (in `top`'s frame) and P = the chain between top and g, the group's matrix
 * becomes P⁻¹·Dm·P·R, R being its own pose from position/quaternion/scale (its explode offset included)
 */
export const pin = (g, Dm, top) => {
  g.updateMatrix();
  g.matrixAutoUpdate = false;
  if (g.parent === top) {
    g.matrix.premultiply(Dm);
  } else {
    const P = chainMatrix(g, top);
    _t.copy(P).invert().multiply(Dm).multiply(P);
    g.matrix.premultiply(_t);
  }
  g.matrixWorldNeedsUpdate = true;
};

/**
 * aim a span: g was built with its anchor at a0 and its tip at b0 (in its parent's frame, g at the identity); now
 * the anchor is at a1 and the tip at b1. The group turns about its anchor; with `stretch` it also scales along its
 * rest direction so the tip lands on b1 (a hose, a cable); without, its length stays (a rod on a pivot)
 */
export const aim = (g, a0, b0, a1, b1, stretch = false) => {
  _a.subVectors(b0, a0);
  const l0 = _a.length();
  _a.normalize();
  _b.subVectors(b1, a1);
  const l1 = _b.length();
  _b.normalize();
  _q.setFromUnitVectors(_a, _b);
  g.matrixAutoUpdate = false;
  const M = g.matrix;
  M.makeTranslation(a1.x, a1.y, a1.z);
  M.multiply(_r.makeRotationFromQuaternion(_q));
  if (stretch && l0 > 1e-6) {
    // scale along the rest direction: R(z→a)·diag(1, 1, l1/l0)·R(z→a)⁻¹
    _qz.setFromUnitVectors(Z, _a);
    _s.makeRotationFromQuaternion(_qz);
    _t.makeScale(1, 1, l1 / l0);
    _s.multiply(_t).multiply(_r.makeRotationFromQuaternion(_qz).invert());
    M.multiply(_s);
  }
  M.multiply(_t.makeTranslation(-a0.x, -a0.y, -a0.z));
  g.matrixWorldNeedsUpdate = true;
};

/** a point moved by Dm (a new vector) */
export const moved = (p, Dm) => new V3(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]).applyMatrix4(Dm);

/** D⁻¹ expressed in the frame of a child group that sits at a translation t under the top: T(−t)·Dm·T(t) */
export const inFrameOf = (Dm, g, out = new M4()) => {
  const t = g.position;
  out.makeTranslation(-t.x, -t.y, -t.z).multiply(Dm).multiply(_t.makeTranslation(t.x, t.y, t.z));
  return out;
};

export const IDENTITY = new M4();
export const ONE = _one;
