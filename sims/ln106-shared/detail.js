// The detail window: the parts the visitor picked, alone, in a window of their own over the page. Every mesh of
// those parts is shown through a light twin that copies the original's world matrix each frame, so the parts keep
// turning and keep their places relative to each other while the page runs on behind. The camera answers like the
// page's own: a drag orbits (the parts follow the pointer), Shift, the right or middle button or a second finger pans
// in the camera's plane, the wheel and a pinch zoom toward the cursor, a double-click or double-tap brings that point
// to the centre, closer; a click on a part lights it in the list; left alone the view turns slowly. On a phone the
// window fills the screen, the view left and the list right.
import * as THREE from 'three';
import {tx} from './i18n.js';

const V3 = THREE.Vector3;
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const D_MIN = 0.05;
const D_MAX = 30;
const el = (h) => {
  const d = document.createElement('div');
  d.innerHTML = h.trim();
  return d.firstElementChild;
};
export const DETAIL_CSS = `
.modal{position:absolute;inset:0;background:rgba(236,238,240,.9);display:none;pointer-events:auto;z-index:80;font-family:Inter,system-ui,sans-serif;color:#16181b;-webkit-font-smoothing:antialiased}
.modal.on{display:block}
.mpanel{position:absolute;left:110px;top:50px;width:1380px;height:800px;background:rgba(250,250,251,.98);border:1px solid #e1e3e6;box-shadow:0 10px 40px rgba(20,22,26,.14)}
.mhead{position:absolute;left:0;right:0;top:0;height:46px;border-bottom:1px solid #e1e3e6;display:flex;align-items:center;padding:0 16px;gap:14px}
.mhead b{font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase}
.mhead .mt{font-size:9.6px;font-weight:500;letter-spacing:1.2px;color:#8b8f95;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.mhead .tb{position:static;height:24px;font-size:8.8px}
.mhead .tb.on{background:#16181b;color:#fff;border-color:#16181b}
.mgl{position:absolute;left:0;top:46px;width:1000px;height:722px;display:block;cursor:grab;background:#f1f2f4;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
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
/* a phone: the window fills the screen in CSS pixels, the view left, the list right */
.modal.mob{position:fixed;background:#fafafb;z-index:90;-webkit-user-select:none;user-select:none;touch-action:manipulation}
.modal.mob .mpanel{left:0;top:0;width:100%;height:100%;border:0;box-shadow:none;background:#fafafb}
.modal.mob .mhead{height:44px;gap:8px;padding:0 calc(10px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left))}
.modal.mob .mhead b{font-size:12px}
.modal.mob .mhead .mt{font-size:9px}
.modal.mob .mhead .tb{height:30px;font-size:9.5px;padding:0 10px;letter-spacing:.9px}
.modal.mob .mgl{top:44px;left:0;width:60%;height:calc(100% - 44px)}
.modal.mob .mlist{left:60%;top:44px;width:40%;height:calc(100% - 44px);padding:8px calc(10px + env(safe-area-inset-right)) calc(10px + env(safe-area-inset-bottom)) 10px}
.modal.mob .mitem{padding:9px 10px 10px 12px}
.modal.mob .mitem .n{font-size:13px}
.modal.mob .mitem .t{font-size:11px;margin-top:6px}
.modal.mob .mitem .p{font-size:9px}
.modal.mob .mitem .rm{font-size:9.5px;padding:3px 0 3px 6px}
.modal.mob .mfoot{display:none}
`;

/**
 * app: the stage root the window is drawn in; truck: the page's truck (meshesOf, update); env: the page's
 * environment texture for the metals; describe(key) → {name, sub, tr, en}; onRemove(key) takes a part out of the
 * selection from the list.
 */
export function createDetail(app, truck, env, describe, onRemove) {
  const root = el(`<div class="modal"><div class="mpanel">
    <div class="mhead"><b>${tx('DETAY', 'DETAIL')}</b><span class="mt"></span><div class="tb" data-rot>${tx('KENDİLİĞİNDEN DÖN', 'AUTO ROTATE')}</div><div class="tb" data-fit>${tx('ORTALA', 'FIT')}</div><div class="tb" data-x>${tx('KAPAT', 'CLOSE')} ✕</div></div>
    <canvas class="mgl"></canvas>
    <div class="mlist"></div>
    <div class="mfoot"></div>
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
  let mob = false; // on a phone: the window fills the screen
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

  // ------------------------------------------------------------ size: 1000 x 722 stage pixels scaled with the page, or the phone's own box
  const layout = () => {
    if (!open) return;
    const cw = mob ? Math.max(1, canvas.clientWidth) : W;
    const ch = mob ? Math.max(1, canvas.clientHeight) : H;
    renderer.setPixelRatio(Math.min(2, (devicePixelRatio || 1) * (mob ? 1 : scale)));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
  };
  const setScale = (s) => {
    scale = s;
    layout();
  };
  const setMobile = (on) => {
    if (on === mob) return;
    mob = on;
    root.classList.toggle('mob', on);
    (on ? document.body : app).appendChild(root);
    const sm = on ? 1024 : 2048;
    sun.shadow.mapSize.set(sm, sm);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    layout();
  };
  addEventListener('resize', layout);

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
    root.querySelector('.mfoot').innerHTML = tx('SÜRÜKLE: DÖNDÜR &nbsp;·&nbsp; SHIFT / SAĞ TUŞ: KAYDIR &nbsp;·&nbsp; TEKERLEK: İMLECE YAKINLAŞ &nbsp;·&nbsp; ÇİFT TIKLA: ODAKLA &nbsp;·&nbsp; TIKLA: LİSTEDE GÖSTER &nbsp;·&nbsp; ESC: KAPAT', 'DRAG TO ORBIT &nbsp;·&nbsp; SHIFT / RIGHT BUTTON PANS &nbsp;·&nbsp; SCROLL ZOOMS AT THE CURSOR &nbsp;·&nbsp; DOUBLE-CLICK FOCUSES &nbsp;·&nbsp; CLICK LIGHTS A PART &nbsp;·&nbsp; ESC CLOSES');
    build(ks);
    open = true;
    root.classList.add('on');
    layout();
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

  // ------------------------------------------------------------ controls: the page's own, on the window's camera
  const rect = () => canvas.getBoundingClientRect();
  const basis = () => {
    // the camera's right and up in world space, and metres per on-screen pixel at the target's depth
    const sa = Math.sin(orbit.az);
    const ca = Math.cos(orbit.az);
    const se = Math.sin(orbit.el);
    const ce = Math.cos(orbit.el);
    const mpp = (2 * orbit.d * Math.tan((camera.fov * D2R) / 2)) / Math.max(1, rect().height);
    return {right: new V3(ca, 0, -sa), up: new V3(-sa * se, ce, -ca * se), mpp};
  };
  const panBy = (dx, dy) => {
    const {right, up, mpp} = basis();
    pan.addScaledVector(right, -dx * mpp).addScaledVector(up, dy * mpp);
    orbit.idle = 0;
  };
  const zoomAt = (f, cx, cy) => {
    const d1 = clamp(orbit.d * f, D_MIN, D_MAX);
    const g = d1 / orbit.d;
    if (Math.abs(g - 1) > 1e-4) {
      // keep the point under the cursor still: slide the target toward it by the share the zoom takes away
      const r = rect();
      panBy(-(1 - g) * (cx - (r.left + r.width / 2)), -(1 - g) * (cy - (r.top + r.height / 2)));
    }
    orbit.d = d1;
    orbit.idle = 0;
  };
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitAt = (cx, cy) => {
    const r = rect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(clones, false);
    return hits.length ? hits[0] : null;
  };
  const focusAt = (cx, cy) => {
    const h = hitAt(cx, cy);
    if (!h) return false;
    pan.copy(h.point).sub(centre);
    orbit.d = clamp(orbit.d * 0.6, D_MIN, D_MAX);
    orbit.idle = 0;
    return true;
  };
  let litKey = null;
  const light = (k) => {
    litKey = litKey === k ? null : k;
    for (const n of list.querySelectorAll('.mitem')) n.classList.toggle('on', n.dataset.k === litKey);
    if (litKey) {
      const n = list.querySelector(`.mitem[data-k="${litKey}"]`);
      if (n) n.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }
  };
  const ptrs = new Map(); // the pointers down on the canvas: id → {x, y}
  let drag = null; // {mode: 'orbit' | 'pan' | 'pinch', x, y, moved, dist}
  const pinchOf = () => {
    const [a, b] = [...ptrs.values()];
    return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, dist: Math.hypot(a.x - b.x, a.y - b.y)};
  };
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => e.button === 1 && e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    canvas.classList.add('drag');
    orbit.auto = false;
    orbit.idle = 0;
    if (ptrs.size >= 2) {
      drag = {mode: 'pinch', ...pinchOf(), moved: 99};
      return;
    }
    const pn = e.button === 1 || e.button === 2 || e.shiftKey || e.ctrlKey || e.metaKey;
    drag = {mode: pn ? 'pan' : 'orbit', x: e.clientX, y: e.clientY, moved: 0};
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || !ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (drag.mode === 'pinch') {
      if (ptrs.size < 2) return;
      const p = pinchOf();
      if (drag.dist > 0 && p.dist > 0) zoomAt(drag.dist / p.dist, p.x, p.y);
      panBy(p.x - drag.x, p.y - drag.y);
      Object.assign(drag, p);
    } else {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (drag.mode === 'pan') panBy(dx, dy);
      else {
        // a drag across the whole view turns it 300° and tilts it 150°
        const r = rect();
        orbit.az -= (dx * 300 * D2R) / Math.max(1, r.width);
        orbit.el = clamp(orbit.el + (dy * 150 * D2R) / Math.max(1, r.height), -1.45, 1.45);
      }
      drag.moved += Math.hypot(dx, dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
    orbit.idle = 0;
  });
  let lastTap = {t: -9, x: 0, y: 0, key: null};
  const endDrag = (e, cancel = false) => {
    if (e) ptrs.delete(e.pointerId);
    if (drag && e && !cancel && drag.mode === 'orbit' && drag.moved < 4) {
      const now = performance.now();
      if (now - lastTap.t < 350 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 12) {
        // the second click of a double-click: give the first click's highlight back and focus the camera instead
        if (lastTap.key) light(lastTap.key);
        focusAt(e.clientX, e.clientY);
        lastTap = {t: -9, x: 0, y: 0, key: null};
      } else {
        const h = hitAt(e.clientX, e.clientY);
        const k = h ? h.object.userData.key : null;
        const was = litKey;
        if (k) light(k);
        lastTap = {t: now, x: e.clientX, y: e.clientY, key: k && litKey !== was ? k : null};
      }
    }
    if (ptrs.size >= 2) drag = {mode: 'pinch', ...pinchOf(), moved: 99};
    else if (ptrs.size === 1) {
      const [p] = ptrs.values();
      drag = {mode: 'orbit', x: p.x, y: p.y, moved: 99};
    } else {
      drag = null;
      canvas.classList.remove('drag');
    }
  };
  canvas.addEventListener('pointerup', (e) => endDrag(e));
  canvas.addEventListener('pointercancel', (e) => endDrag(e, true));
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      zoomAt(Math.exp(e.deltaY * 0.0012), e.clientX, e.clientY);
    },
    {passive: false},
  );
  root.addEventListener('pointerdown', (e) => e.stopPropagation());
  root.addEventListener('wheel', (e) => e.stopPropagation(), {passive: true});
  root.querySelector('[data-x]').addEventListener('click', hide);
  root.querySelector('[data-fit]').addEventListener('click', fit);
  const rotBtn = root.querySelector('[data-rot]');
  rotBtn.addEventListener('click', () => (orbit.auto = !orbit.auto));
  list.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      onRemove(rm.dataset.rm);
      return;
    }
    const it = e.target.closest('.mitem');
    if (!it) return;
    light(it.dataset.k);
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
  return {show, hide, refresh, tick, setScale, setMobile, fit, get open() {
    return open;
  }};
}
