// A geometry probe: the truck on its stage with no console, posed by the drive cycle at t, the camera from
// cfg.probe {view, az, el, d, tx, ty, tz, glass, solo, body, explode}. For review stills only.
import {runSim} from 'teardown-kit/runtime.js';
import {camAt, DEFAULTS, poseAt, VIEW_FN, D2R} from '../ln106-shared/film.js';
import {createTruckStage} from '../ln106-shared/stage.js';

runSim({...DEFAULTS, probe: {}}, async ({cfg, canvas, capture}) => {
  const st = createTruckStage({canvas});
  const resize = () => st.resize(1600, 900, capture ? devicePixelRatio || 1 : Math.min(devicePixelRatio || 1, 2));
  resize();
  const P = cfg.probe || {};
  window.LN = st;
  return {
    resize,
    render(t) {
      const pose = poseAt(t);
      if (P.glass !== undefined) pose.glass = P.glass;
      if (P.solo !== undefined) pose.solo = P.solo;
      if (P.solo !== undefined) pose.fade = 1;
      if (P.body !== undefined) pose.body = P.body;
      if (P.explode !== undefined) pose.explode = P.explode;
      for (const k of ['wheelSel', 'wheelExplode', 'brake', 'wheelPart', 'hubLock']) if (P[k] !== undefined) pose[k] = P[k];
      const base = P.view ? VIEW_FN[P.view](0) : camAt(t);
      const cam = {...base, ...Object.fromEntries(Object.entries(P).filter(([k]) => ['tx', 'ty', 'tz', 'az', 'el', 'd', 'sx', 'sy'].includes(k)))};
      st.frame(pose, {...cam, az: cam.az * D2R, el: cam.el * D2R});
      return {};
    },
  };
});
