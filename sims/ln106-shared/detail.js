// The detail window: the parts the visitor picked, alone, in a window of their own over the page. Every mesh of
// those parts is shown through a light twin that copies the original's world matrix each frame, so the parts keep
// turning and keep their places relative to each other while the page runs on behind. Drag orbits, Shift-drag or
// the right button pans, the wheel zooms; left alone the view turns slowly. The list beside the view names each
// part and says what it is for; a name lights its part.
import * as THREE from 'three';
import {tx} from './i18n.js';

const V3 = THREE.Vector3;
const el = (h) => {
  const d = document.createElement('div');
  d.innerHTML = h.trim();
  return d.firstElementChild;
};
export const DETAIL_CSS = `
.modal{position:absolute;inset:0;background:rgba(236,238,240,.9);display:none;pointer-events:auto;z-index:80}
.modal.on{display:block}
.mpanel{position:absolute;left:110px;top:50px;width:1380px;height:800px;background:rgba(250,250,251,.98);border:1px solid #e1e3e6;box-shadow:0 10px 40px rgba(20,22,26,.14)}
.mhead{position:absolute;left:0;right:0;top:0;height:46px;border-bottom:1px solid #e1e3e6;display:flex;align-items:center;padding:0 16px;gap:14px}
.mhead b{font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase}
.mhead .mt{font-size:9.6px;font-weight:500;letter-spacing:1.2px;color:#8b8f95;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.mhead .tb{position:static;height:24px;font-size:8.8px}
.mhead .tb.on{background:#16181b;color:#fff;border-color:#16181b}
.mgl{position:absolute;left:0;top:46px;width:1000px;height:722px;display:block;cursor:grab;background:#f1f2f4}
.mgl.drag{cursor:grabbing}
.mlist{position:absolute;left:1000px;top:46px;width:380px;height:722px;border-left:1px solid #e1e3e6;overflow-y:auto;padding:10px 14px 16px 14px;pointer-events:auto}
.mlist::-webkit-scrollbar{width:6px}
.mlist::-webkit-scrollbar-thumb{background:#d4d6da;border-radius:3px}
.mitem{padding:9px 10px 9px 12px;border-left:3px solid #e1e3e6;margin-bottom:8px;cursor:pointer;background:#fff;border-top:1px solid #eef0f2;border-right:1px solid #eef0f2;border-bottom:1px solid #eef0f2}
.mitem:hover{border-left-color:#8b8f95}
.mitem.on{border-left-color:#d6182b}
.mitem .n{font-size:11.5px;font-weight:700;letter-spacing:-.1px;line-height:1.25}
.mitem .n em{font-style:normal;display:block;font-size:7.8px;font-weight:600;letter-spacing:1.3px;color:#8b8f95;text-transform:uppercase;margin-top:2px}
.mitem .t{margin-top:5px;font-size:9.2px;line-height:1.45;color:#16181b}
.mitem .e{margin-top:3px;font-size:8.4px;line-height:1.45;color:#8b8f95}
.mitem .p{margin-top:4px;font-size:7.8px;font-weight:600;letter-spacing:.6px;color:#d6182b;text-transform:uppercase}
.mitem .p b{color:#16181b;font-family:'JetBrains Mono',monospace;font-weight:600;letter-spacing:.1px;text-transform:none}
.mitem .rm{float:right;font-size:8px;letter-spacing:1px;color:#8b8f95;text-transform:uppercase;margin-left:8px}
.mitem .rm:hover{color:#d6182b}
.mfoot{position:absolute;left:0;width:1000px;bottom:0;height:32px;border-top:1px solid #e1e3e6;display:flex;align-items:center;padding:0 16px;font-size:8.2px;font-weight:600;letter-spacing:1.3px;color:#8b8f95;text-transform:uppercase;white-space:nowrap}
`;

/**
 * app: the stage root the window is drawn in; truck: the page's truck (meshesOf, update); env: the page's
 * environment texture for the metals; describe(key) → {name, sub, tr, en}; onRemove(key) takes a part out of the
 * selection from the list.
 */
export function createDetail(app, truck, env, describe, onRemove) {
  const root = el(`<div class="modal"><div class="mpanel">
    <div class="mhead"><b>${tx('DETAY · DETAIL', 'DETAIL · DETAY')}</b><span class="mt"></span><div class="tb" data-rot>${tx('DÖNDÜR · AUTO ROTATE', 'AUTO ROTATE · DÖNDÜR')}</div><div class="tb" data-fit>${tx('ORTALA · FIT', 'FIT · ORTALA')}</div><div class="tb" data-x>${tx('KAPAT · CLOSE', 'CLOSE · KAPAT')} ✕</div></div>
    <canvas class="mgl"></canvas>
    <div class="mlist"></div>
    <div class="mfoot">${tx('SÜRÜKLE: DÖNDÜR &nbsp;·&nbsp; SHIFT+SÜRÜKLE / SAĞ TUŞ: KAYDIR &nbsp;·&nbsp; TEKERLEK: YAKINLAŞ &nbsp;·&nbsp; ESC: KAPAT &nbsp;&nbsp;/&nbsp;&nbsp; DRAG TO ORBIT · SHIFT-DRAG TO PAN · SCROLL TO ZOOM', 'DRAG TO ORBIT &nbsp;·&nbsp; SHIFT-DRAG / RIGHT BUTTON TO PAN &nbsp;·&nbsp; SCROLL TO ZOOM &nbsp;·&nbsp; ESC CLOSES &nbsp;&nbsp;/&nbsp;&nbsp; SÜRÜKLE: DÖNDÜR · SHIFT+SÜRÜKLE: KAYDIR · TEKERLEK: YAKINLAŞ')}</div>
  </div></div>`);
  app.appendChild(root);
  const canvas = root.querySelector('.mgl');
  const list = root.querySelector('.mlist');
  const title = root.querySelector('.mt');
  const W = 1000;
  const H = 722;
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  renderer.setClearColor('#f1f2f4', 1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  // a PMREM texture belongs to the renderer that made it, so the window bakes its own studio: the page's soft boxes
  {
    const es = new THREE.Scene();
    es.background = new THREE.Color('#d6d9dd');
    const box = (w, h, pos, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 1, 1).multiplyScalar(k), side: THREE.DoubleSide}));
      m.position.copy(pos);
      m.lookAt(0, 0, 0);
      es.add(m);
    };
    box(14, 14, new V3(0, 16, 2), 2.5);
    box(3, 16, new V3(-14, 5, 6), 3.2);
    box(3, 16, new V3(14, 5, -4), 2.2);
    box(20, 2, new V3(0, 2, 16), 1.5);
    const g = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({color: '#c3c6cb', side: THREE.DoubleSide}));
    g.rotation.x = -Math.PI / 2;
    g.position.y = -2;
    es.add(g);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(es, 0.02).texture;
    pm.dispose();
  }
  void env;
  scene.environmentIntensity = 1.0;
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.01, 100);
  const sun = new THREE.DirectionalLight('#ffffff', 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.003;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#ffffff', '#c9ccd1', 1.3));
  const group = new THREE.Group();
  scene.add(group);
  // a soft shadow catcher under the selection
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({color: '#4a5058', opacity: 0.18}));
  shade.rotation.x = -Math.PI / 2;
  shade.receiveShadow = true;
  scene.add(shade);

  const HL = new Map();
  const hlOf = (m) => {
    if (!HL.has(m)) {
      const h = m.clone();
      h.emissive = new THREE.Color('#d6182b');
      h.emissiveIntensity = 0.5;
      HL.set(m, h);
    }
    return HL.get(m);
  };
  let open = false;
  let keys = [];
  let clones = [];
  const lit = new Set();
  const orbit = {az: 0.6, el: 0.35, d: 2, auto: true, idle: 0};
  const centre = new V3();
  const pan = new V3();
  let scale = 1;
  const box = new THREE.Box3();
  const bx = new THREE.Box3();
  const tmp = new V3();

  const setScale = (s) => {
    scale = s;
    renderer.setPixelRatio(Math.min(2, (devicePixelRatio || 1) * scale));
    renderer.setSize(W, H, false);
  };
  setScale(1);

  const fit = () => {
    box.makeEmpty();
    for (const c of clones) {
      bx.setFromObject(c.userData.src);
      if (!bx.isEmpty()) box.union(bx);
    }
    if (box.isEmpty()) return;
    box.getCenter(centre);
    pan.set(0, 0, 0);
    const r = Math.max(0.08, box.getSize(tmp).length() / 2);
    orbit.d = (r / Math.sin((camera.fov * Math.PI) / 360)) * 1.0;
    shade.position.y = box.min.y - 0.002;
    shade.position.x = centre.x;
    shade.position.z = centre.z;
  };
  const renderList = () => {
    list.innerHTML = keys
      .map((k) => {
        const d = describe(k) || {name: k, sub: '', tr: '', en: ''};
        const pn = d.pn ? `<b>${d.pn}</b>` : `<b>${tx("EPC'den şasi numarasıyla doğrulayın", 'check the EPC with your VIN')}</b>`;
        return `<div class="mitem" data-k="${k}"><span class="rm" data-rm="${k}">${tx('ÇIKAR', 'REMOVE')} ✕</span><div class="n">${d.name}</div><div class="p">${tx('PARÇA NO', 'PART NO')} ${pn}</div><div class="t">${d.p || ''}</div></div>`;
      })
      .join('');
    title.textContent = `${keys.length} ${tx('PARÇA', keys.length > 1 ? 'PARTS' : 'PART')} · ${keys.map((k) => (describe(k) || {}).name).filter(Boolean).join(' · ')}`;
  };
  const build = (ks) => {
    for (const c of clones) group.remove(c);
    clones = [];
    lit.clear();
    keys = ks.slice();
    for (const k of keys) {
      for (const m of truck.meshesOf(k)) {
        const c = new THREE.Mesh(m.geometry, m.userData.mat0 || m.material);
        c.matrixAutoUpdate = false;
        c.castShadow = true;
        c.receiveShadow = true;
        c.userData = {src: m, key: k};
        group.add(c);
        clones.push(c);
      }
    }
    renderList();
  };
  const show = (ks) => {
    root.querySelector('.mhead b').textContent = tx('DETAY', 'DETAIL');
    root.querySelector('[data-rot]').textContent = tx('KENDİLİĞİNDEN DÖN', 'AUTO ROTATE');
    root.querySelector('[data-fit]').textContent = tx('ORTALA', 'FIT');
    root.querySelector('[data-x]').textContent = tx('KAPAT', 'CLOSE') + ' ✕';
    root.querySelector('.mfoot').innerHTML = tx('SÜRÜKLE: DÖNDÜR &nbsp;·&nbsp; SHIFT+SÜRÜKLE / SAĞ TUŞ: KAYDIR &nbsp;·&nbsp; TEKERLEK: YAKINLAŞ &nbsp;·&nbsp; ESC: KAPAT', 'DRAG TO ORBIT &nbsp;·&nbsp; SHIFT-DRAG / RIGHT BUTTON TO PAN &nbsp;·&nbsp; SCROLL TO ZOOM &nbsp;·&nbsp; ESC CLOSES');
    build(ks);
    open = true;
    root.classList.add('on');
    orbit.auto = true;
    orbit.idle = 0;
    orbit.az = 0.6;
    orbit.el = 0.35;
    // the matrices are a frame old at most; fit once they are in place
    for (const c of clones) c.matrix.copy(c.userData.src.matrixWorld);
    fit();
  };
  const hide = () => {
    open = false;
    root.classList.remove('on');
  };
  /** the selection changed while the window is up: rebuild, keep the camera */
  const refresh = (ks) => {
    if (!open) return;
    if (!ks.length) {
      hide();
      return;
    }
    build(ks);
    for (const c of clones) c.matrix.copy(c.userData.src.matrixWorld);
  };

  // ------------------------------------------------------------ controls
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    drag = {x: e.clientX, y: e.clientY, pan: e.shiftKey || e.button === 2};
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('drag');
    orbit.auto = false;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.x) / scale;
    const dy = (e.clientY - drag.y) / scale;
    if (drag.pan) {
      // pan in the camera's plane
      const right = new V3(Math.cos(orbit.az), 0, -Math.sin(orbit.az));
      const up = new V3(0, 1, 0);
      const k = orbit.d * 0.0011;
      pan.addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
    } else {
      orbit.az -= dx * 0.008;
      orbit.el = Math.min(1.45, Math.max(-1.45, orbit.el + dy * 0.006));
    }
    drag = {...drag, x: e.clientX, y: e.clientY};
    orbit.idle = 0;
  });
  const up = () => {
    drag = null;
    canvas.classList.remove('drag');
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      orbit.d = Math.min(30, Math.max(0.05, orbit.d * Math.exp(e.deltaY * 0.0012)));
      orbit.idle = 0;
    },
    {passive: false},
  );
  root.addEventListener('pointerdown', (e) => e.stopPropagation());
  root.addEventListener('wheel', (e) => e.stopPropagation(), {passive: true});
  root.querySelector('[data-x]').addEventListener('click', hide);
  root.querySelector('[data-fit]').addEventListener('click', fit);
  const rotBtn = root.querySelector('[data-rot]');
  rotBtn.addEventListener('click', () => (orbit.auto = !orbit.auto));
  let litKey = null;
  list.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      onRemove(rm.dataset.rm);
      return;
    }
    const it = e.target.closest('.mitem');
    if (!it) return;
    litKey = litKey === it.dataset.k ? null : it.dataset.k;
    for (const n of list.querySelectorAll('.mitem')) n.classList.toggle('on', n.dataset.k === litKey);
  });
  addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') hide();
  });

  // ------------------------------------------------------------ the frame
  const tick = (dt) => {
    if (!open) return;
    for (const c of clones) {
      c.matrix.copy(c.userData.src.matrixWorld);
      const base = c.userData.src.userData.mat0 || c.userData.src.material;
      c.material = c.userData.key === litKey ? hlOf(base) : base;
      // what the page hides (solo, explode) still shows here; only truly transparent parts stay see-through
    }
    orbit.idle += dt;
    if (orbit.auto && orbit.idle > 1.5) orbit.az += dt * 0.25;
    rotBtn.classList.toggle('on', orbit.auto);
    const t = tmp.copy(centre).add(pan);
    camera.position.set(t.x + orbit.d * Math.cos(orbit.el) * Math.sin(orbit.az), t.y + orbit.d * Math.sin(orbit.el), t.z + orbit.d * Math.cos(orbit.el) * Math.cos(orbit.az));
    camera.lookAt(t);
    camera.near = Math.max(0.005, orbit.d * 0.01);
    camera.far = orbit.d * 20 + 10;
    camera.updateProjectionMatrix();
    sun.position.set(t.x - 1.2 * orbit.d, t.y + 1.8 * orbit.d, t.z + 1.0 * orbit.d);
    sun.target.position.copy(t);
    sun.target.updateMatrixWorld();
    const ext = Math.max(0.3, orbit.d * 0.8);
    Object.assign(sun.shadow.camera, {left: -ext, right: ext, top: ext, bottom: -ext, near: 0.1, far: orbit.d * 6 + 2});
    sun.shadow.camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  return {show, hide, refresh, tick, setScale, fit, get open() {
    return open;
  }};
}
