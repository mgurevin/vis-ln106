// Moving particles that show where a fluid goes: diesel from the tank to the injectors and back, coolant round the
// block and radiator, air into the manifold, exhaust gas out to the tail pipe. A flow is an instanced string of
// small spheres spaced along a curve through the given points; update(t, on, k) slides them along at `speed`
// circuits per second times k (the drive cycle's rpm factor) and fades them with `on` (the AKIŞ / FLOW overlay).
// They draw without the depth test, so they read through hoses, pipes and housings like an x-ray trace; clicks
// pass through them (noPick) and the AO pass leaves them out (the caller pushes them to aoSkip).
import * as THREE from 'three';

const V3 = THREE.Vector3;

export const FLOW_COLORS = {fuel: '#f0b429', ret: '#c98a1c', coolant: '#1fbf7a', hot: '#ff7a3d', air: '#7cc4ff', gas: '#8d939b', oil: '#c9942b', elec: '#ffd23f', brake: '#ff5c8a', vac: '#b7a6ff', atf: '#ff4a3d'};
/** one shared material per fluid kind (M.flow<Kind>), bright, unlit, drawn over everything */
export const flowMat = (M, kind) => {
  const key = `flow_${kind}`;
  M[key] ||= new THREE.MeshBasicMaterial({color: FLOW_COLORS[kind] || '#fff', transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, toneMapped: false});
  M[key].userData.flow = true;
  return M[key];
};

/**
 * parent: the group the particles live in (their coordinates are the parent's); pts: the route; opts: {n: particles,
 * r: radius, mat, speed: circuits per second at k = 1, closed, phase, gas: true for puffs that grow along the route}.
 * Returns {mesh, update(t, on, k)}.
 */
export function makeFlow(parent, pts, {n = 24, r = 0.006, mat, speed = 0.2, closed = false, phase = 0, gas = false, aoSkip = null} = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p.clone() : new V3(...p))), closed, 'centripetal');
  curve.arcLengthDivisions = Math.max(200, pts.length * 40);
  const geo = new THREE.SphereGeometry(r, 8, 6);
  const im = new THREE.InstancedMesh(geo, mat, n);
  im.frustumCulled = false;
  im.castShadow = false;
  im.receiveShadow = false;
  im.renderOrder = 8;
  im.userData.noPick = true;
  im.userData.flow = true;
  im.visible = false;
  parent.add(im);
  if (aoSkip) aoSkip.push(im);
  const m4 = new THREE.Matrix4();
  const p = new V3();
  const s = new V3();
  const q = new THREE.Quaternion();
  const update = (t, on = 1, k = 1) => {
    const vis = on > 0.02;
    im.visible = vis;
    if (!vis) return;
    for (let i = 0; i < n; i++) {
      let u = (i / n + phase + t * speed * k) % 1;
      if (u < 0) u += 1;
      curve.getPointAt(u, p);
      const sc = (gas ? 0.6 + 1.2 * u : 1) * (0.6 + 0.4 * on);
      s.set(sc, sc, sc);
      m4.compose(p, q, s);
      im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  return {mesh: im, curve, update};
}

/** a set of flows updated together: add(pts, opts) and update(t, on, k) */
export function flowSet(parent, M, aoSkip = null) {
  const flows = [];
  return {
    add: (kind, pts, opts = {}) => {
      const f = makeFlow(parent, pts, {mat: flowMat(M, kind), aoSkip, ...opts});
      flows.push(f);
      return f;
    },
    update: (t, on, k = 1) => {
      for (const f of flows) f.update(t, on, k);
    },
    flows,
  };
}
