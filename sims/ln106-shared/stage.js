// The LN106's stage: a pale cool studio over a tarmac road (a centre line, edge lines and a speckle drawn in a shader),
// soft shadows, GTAO kept off the ground. frame(state, cam) poses the truck, slides the road under it by the distance
// driven and draws one frame. The ghost body (cab, bed, frame) is a fresnel shell the truck builds; its opacity is
// driven here.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {Pass} from 'three/addons/postprocessing/Pass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {buildTruck} from './truck.js';

const V3 = THREE.Vector3;
export const COL = {bg: '#eef0f2', ground: '#d9dcdf', mark: '#f6f7f8', shadow: '#4a5058'};

const GROUND_VERT = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const GROUND_FRAG = /* glsl */ `uniform vec3 uG; uniform vec3 uM; uniform vec3 uBg; uniform float uRoll; uniform vec3 uC; varying vec3 vW;
  void main(){
    // road frame: x across, z along the truck; the road slides under the truck by uRoll (metres driven, toward -z)
    float z = vW.z + uRoll;
    float x = vW.x;
    float m = 0.0;
    // a dashed centre line, 0.12 wide, 3 m on 6 m off, 1.8 m to the left of the truck
    float cz = mod(z, 9.0);
    m = max(m, step(abs(x + 1.85), 0.06) * step(cz, 3.0));
    // a solid edge line to the right of the truck
    m = max(m, step(abs(x - 1.85), 0.06));
    // a faint texture so the tarmac reads as a surface moving
    float n = fract(sin(dot(floor(vec2(x, z) * 30.0), vec2(12.9898, 78.233))) * 43758.5453);
    float n2 = fract(sin(dot(floor(vec2(x, z) * 6.0), vec2(26.65, 41.3))) * 12345.678);
    vec3 col = mix(uG * (0.975 + 0.04 * n + 0.02 * n2), uM, m * 0.9);
    float d = length(vW.xz - uC.xz);
    gl_FragColor = vec4(mix(col, uBg, smoothstep(7.0, 20.0, d)), 1.0);
  }`;

export function createTruckStage({canvas}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COL.bg);
  scene.fog = new THREE.Fog(COL.bg, 10, 26);
  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.05, 90);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, samples: 8}));
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 4, 4);
  gtao.output = GTAOPass.OUTPUT.Default;
  gtao.blendIntensity = 0.7;
  gtao.updateGtaoMaterial({radius: 0.08, distanceExponent: 1.4, thickness: 0.7, scale: 1.0, samples: 16, distanceFallOff: 1.0, screenSpaceRadius: false});
  gtao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16});
  class Toggle extends Pass {
    constructor(fn) {
      super();
      this.needsSwap = false;
      this.fn = fn;
    }
    render() {
      this.fn();
    }
  }
  // the ground, its shadow catcher, the ghost shells and the glass housings stay out of the AO pass
  const aoSkip = (v) => () => {
    ground.visible = v;
    shade.visible = v;
    for (const o of truck.aoSkip) o.visible = v ? o.userData.on !== false : false;
  };
  composer.addPass(new Toggle(aoSkip(false)));
  composer.addPass(gtao);
  composer.addPass(new Toggle(aoSkip(true)));
  composer.addPass(new OutputPass());

  {
    // a cool studio: a big top softbox, two side strips, a low kicker, a grey floor card
    const env = new THREE.Scene();
    env.background = new THREE.Color('#d6d9dd');
    const box = (w, h, pos, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 1, 1).multiplyScalar(k), side: THREE.DoubleSide}));
      m.position.copy(pos);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    box(14, 14, new V3(0, 16, 2), 2.5);
    box(3, 16, new V3(-14, 5, 6), 3.2);
    box(3, 16, new V3(14, 5, -4), 2.2);
    box(20, 2, new V3(0, 2, 16), 1.5);
    const g = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({color: '#c3c6cb', side: THREE.DoubleSide}));
    g.rotation.x = -Math.PI / 2;
    g.position.y = -2;
    env.add(g);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.02).texture;
    scene.environmentIntensity = 0.95;
    pm.dispose();
  }
  const SUN_DIR = new V3(-0.4, 0.85, 0.35).normalize();
  const sun = new THREE.DirectionalLight('#ffffff', 2.2);
  sun.castShadow = true;
  const EXT = 3.4;
  Object.assign(sun.shadow.camera, {left: -EXT, right: EXT, top: EXT, bottom: -EXT, near: 0.5, far: 30});
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.radius = 9;
  sun.shadow.blurSamples = 20;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.003;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#ffffff', '#c9ccd1', 0.7));

  const groundMat = new THREE.ShaderMaterial({
    vertexShader: GROUND_VERT,
    fragmentShader: GROUND_FRAG,
    uniforms: {uG: {value: new THREE.Color(COL.ground)}, uM: {value: new THREE.Color(COL.mark)}, uBg: {value: new THREE.Color(COL.bg)}, uRoll: {value: 0}, uC: {value: new V3()}},
    toneMapped: false,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), groundMat);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({color: COL.shadow, opacity: 0.26, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8}),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.receiveShadow = true;
  scene.add(shade);

  const truck = buildTruck();
  scene.add(truck.root);

  const size = {w: 1600, h: 900};
  const resize = (w, h, pr) => {
    size.w = w;
    size.h = h;
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const tmp = new V3();
  const right = new V3().crossVectors(new V3(0, 1, 0), SUN_DIR).normalize();
  const upL = new V3().crossVectors(SUN_DIR, right);
  let texel = (2 * EXT) / sun.shadow.mapSize.x;

  // st: the truck's pose (see truck.update) plus dist (metres driven); cam: {tx, ty, tz, az, el, d (radians, metres), sx, sy}
  const frame = (st, cam) => {
    truck.update(st);
    groundMat.uniforms.uRoll.value = st.dist ?? 0;
    const {tx, ty, tz} = cam;
    camera.position.set(tx + cam.d * Math.cos(cam.el) * Math.sin(cam.az), ty + cam.d * Math.sin(cam.el), tz + cam.d * Math.cos(cam.el) * Math.cos(cam.az));
    camera.lookAt(tx, ty, tz);
    camera.setViewOffset(size.w, size.h, -(cam.sx ?? 0), -(cam.sy ?? 0), size.w, size.h);
    camera.updateMatrixWorld();
    groundMat.uniforms.uC.value.set(tx, 0, tz);
    // the shadow camera follows the view target in texel steps so the soft edge never crawls
    tmp.set(tx, 0.5, tz);
    const rr = Math.round(tmp.dot(right) / texel) * texel;
    const uu = Math.round(tmp.dot(upL) / texel) * texel;
    sun.target.position.copy(right).multiplyScalar(rr).addScaledVector(upL, uu).addScaledVector(SUN_DIR, tmp.dot(SUN_DIR));
    sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 12);
    sun.target.updateMatrixWorld();
    composer.render();
  };
  const pv = new V3();
  const project = (x, y, z) => {
    pv.set(x, y, z).project(camera);
    if (pv.z > 1) return null;
    return [(pv.x * 0.5 + 0.5) * size.w, (-pv.y * 0.5 + 0.5) * size.h];
  };
  const setQuality = ({samples, ao, shadow}) => {
    if (samples !== undefined)
      for (const t of [composer.renderTarget1, composer.renderTarget2]) {
        t.samples = samples;
        t.dispose();
      }
    if (ao !== undefined) gtao.enabled = ao;
    if (shadow !== undefined) {
      sun.shadow.mapSize.set(shadow, shadow);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      texel = (2 * EXT) / shadow;
    }
  };
  return {renderer, scene, camera, truck, composer, gtao, sun, resize, frame, project, size, setQuality};
}
