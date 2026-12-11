// The LN106's remaining fluid systems, part by part: the fuel tank on the RIGHT ahead of the rear axle (the owner's word,
// confirmed by an underside photograph of a JDM double-cab LN106), hung by its flange on five bolts, with its lower
// protector, filler pipe and hose up to the lid behind the rear door, breather valve and hoses, suction tube with its
// in-tank filter, the fuel gauge sender; the main fuel tube along the right rail and across the firewall to the fuel
// filter on the left inner fender (with its priming cap, drain plug and water-level switch; the LHD place is the
// model's), the hose on to the injection pump, the return tube back to the tank, and the diesel in the tank; the
// radiator ahead of the fan with its cap, the upper hose from the cast water outlet on the head, the lower run in three
// pieces (hose, radiator pipe No.7, hose) to the water inlet housing at the pump that holds the thermostat and its
// by-pass valve (manual CO-2), the by-pass hose, the reserve tank with its hoses, the fan shroud, and the coolant in
// the radiator and reserve tank. Frame: the truck's (+x right, +y up, +z forward,
// ground y = 0); every part is a group tagged `y:<key>` with a base position and an explode vector; update(st) sets
// the parts apart with st.explode. The tank and radiator shells use HOUSE materials, so they go to glass in the
// x-ray and show the fuel and coolant inside (bodies that clicks pass through, picked from the list). The tank assembly
// is drawn on the left and mirrored to the right in one group; the lines are drawn where they run. Flow traces
// (flow.js) ride the feed, return and coolant circuits when st.flow is on.
import * as THREE from 'three';
import {cylY, cylZ, ringZ, smoother} from './gearbox.js';
import {flowSet} from './flow.js';

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);
const Z = new V3(0, 0, 1);

// key, Turkish name, English name; from the tank to the engine, then the cooling side
export const FLUID_PARTS = [
  ['tank', 'Yakıt deposu (sağ, arka aks önünde)', 'Fuel tank (right, ahead of the rear axle)'],
  ['tankBands', 'Depo askı flanşı ve cıvataları ×5 (bu depoda kuşak yok)', 'Tank hanger flange & bolts ×5 (no bands on this tank)'],
  ['tankProtector', 'Depo alt koruyucu sacı', 'Tank lower protector'],
  ['fillerPipe', 'Dolum borusu, dolum ağzı kapağı ve kapak menteşesi', 'Filler pipe, filler opening lid & hinge'],
  ['fillerHose', 'Depo–dolum borusu hortumu ve kelepçeleri', 'Tank-to-filler-pipe hose & clamps'],
  ['breather', 'Depo havalandırma çek valfi ve hortumları', 'Tank breather check valve & hoses'],
  ['suctionTube', 'Emiş borusu, contası ve depo içi filtresi', 'Suction tube, gasket & in-tank filter'],
  ['fuelSender', 'Yakıt seviye göstergesi şamandırası (sender)', 'Fuel gauge sender & float'],
  ['mainTube', 'Yakıt ana borusu: depodan sağ kuşak boyunca, torpido duvarından soldaki filtreye, hortumları', 'Fuel main tube: tank along the right rail, across the firewall to the filter on the left, & hoses'],
  ['returnTube', 'Yakıt dönüş borusu: pompadan torpido duvarından sağ kuşağa ve depoya, hortumları', 'Fuel return tube: pump across the firewall to the right rail and the tank, & hoses'],
  ['fuelFilter', 'Yakıt filtresi (sol iç çamurluk, torpido köşesi): kapak (el pompalı), eleman ve desteği', 'Fuel filter (left inner fender, firewall corner): cap (with priming pump), element & support'],
  ['filterDrain', 'Filtre tahliye tapası, O-ringi ve su seviye müşiri', 'Filter drain plug, O-ring & water level switch'],
  ['filterHose', 'Filtreden enjeksiyon pompasına yakıt hortumu ve banjosu', 'Fuel hose: filter to the injection pump, & banjo'],
  ['fuel', 'Dizel yakıt · depoda', 'Diesel fuel · in the tank'],
  ['radiator', 'Radyatör: çekirdek, üst ve alt hazneler, yan direkler', 'Radiator: core, upper & lower tanks, side columns'],
  ['radCap', 'Radyatör kapağı ve dolum boğazı', 'Radiator cap & filler neck'],
  ['upperHose', 'Üst radyatör hortumu: sol öndeki su çıkışından radyatörün sol üst girişine, kelepçeleri', "Upper radiator hose: the water outlet at the left front to the radiator's upper left inlet, clamps"],
  ['lowerHose', 'Alt radyatör hattı: hortum No.1, radyatör borusu No.7, hortum No.2, kelepçeleri', 'Lower radiator run: hose No.1, radiator pipe No.7, hose No.2, clamps'],
  ['thermostat', 'Termostat (su çıkışı yuvasının içinde, kapağın sol ön köşesi) ve keçesi', "Thermostat (inside the water outlet housing at the head's left front corner) & its seal"],
  ['bypassHose', 'Baypas hortumu: termostat yuvasından alt kapağın solundan su pompası girişine, kelepçeleri', "By-pass hose: thermostat housing down the lower cover's left to the water pump inlet, clamps"],
  ['waterOutlet', 'Su çıkışı: termostat yuvası, kapağı ve hortum ağzı (kapağın sol ön köşesi), contası, cıvata ve somunları', "Water outlet: thermostat housing, its cap & hose stub (the head's left front corner), gasket, bolts & nuts"],
  ['reserveTank', 'Radyatör yedek su deposu, kapağı ve desteği', 'Radiator reserve tank, cap & support'],
  ['reserveHose', 'Yedek depo hortumları ve kelepçeleri', 'Reserve tank hoses & clamps'],
  ['fanShroud', 'Fan davlumbazı No.1 ve No.2', 'Fan shroud No.1 & No.2'],
  ['coolant', 'Soğutma suyu (antifriz) · radyatör ve yedek depoda', 'Coolant (antifreeze) · in the radiator & reserve tank'],
];

/**
 * M, HOUSE: the truck's materials (HOUSE.tank and HOUSE.radiator fade to glass); add: the truck's mesh helper;
 * L: the truck's layout (railX, railY, ZR, blockFront, crankY); pump: the injection pump's inlet and return
 * fittings; fanY: the fan's axis height (the water pump's); headFront: the water outlet's seat on the head's front face; pumpInlet: the water pump's inlet on the
 * block's front face. Returns {root, parts, byKey, update}.
 */
export function buildFluids({M, HOUSE, add, L, aoSkip = null, pump = {inlet: [-0.24, 0.9, 1.32], ret: [-0.21, 0.92, 1.3]}, headFront = [-0.05, 0.985, 1.62], pumpInlet = [0.14, 0.56, 1.62], fanY: fanYIn = null}) {
  const names = Object.fromEntries(FLUID_PARTS.map(([k, tr, en]) => [k, {tr, en}]));
  M.gbPlastic ||= new THREE.MeshStandardMaterial({color: '#202125', roughness: 0.42, metalness: 0.05});
  M.kHose ||= new THREE.MeshStandardMaterial({color: '#2a2b2e', roughness: 0.9, metalness: 0});
  M.kFrame ||= new THREE.MeshStandardMaterial({color: '#6e7883', roughness: 0.8, metalness: 0.1});
  M.stPlastic ||= new THREE.MeshStandardMaterial({color: '#dcdad2', roughness: 0.55, metalness: 0, transparent: true, opacity: 0.6, depthWrite: false});
  M.diesel ||= new THREE.MeshPhysicalMaterial({color: '#d9b24a', roughness: 0.25, metalness: 0, transparent: true, opacity: 0.5, depthWrite: false});
  M.coolant ||= new THREE.MeshPhysicalMaterial({color: '#2fb37a', roughness: 0.25, metalness: 0, transparent: true, opacity: 0.45, depthWrite: false});
  M.flShroud ||= new THREE.MeshStandardMaterial({color: '#1d1e21', roughness: 0.8, metalness: 0.05, side: THREE.DoubleSide});
  HOUSE.tank ||= new THREE.MeshStandardMaterial({color: '#4a4f57', roughness: 0.65, metalness: 0.35});
  HOUSE.radiator ||= new THREE.MeshStandardMaterial({color: '#2b2e33', roughness: 0.85, metalness: 0.2});
  for (const m of [HOUSE.tank, HOUSE.radiator]) m.userData.solid ||= {color: m.color.clone(), opacity: 1};
  const root = new THREE.Group();
  const tankSide = new THREE.Group(); // the tank assembly is drawn on the left and mirrored here to the right
  tankSide.scale.x = -1;
  root.add(tankSide);
  const parts = [];
  const byKey = {};
  const part = (key, parent, ex, at = [0, 0, 0]) => {
    const g = new THREE.Group();
    parent.add(g);
    const p = {key, g, ex: new V3(...ex), at: new V3(...at), base: new V3(), tr: names[key].tr, en: names[key].en, mirrored: parent === tankSide};
    if (p.mirrored) p.at.x = -p.at.x;
    parts.push(p);
    byKey[key] ||= p;
    return g;
  };
  const place = (m, x, y, z) => {
    m.position.set(x, y, z);
    return m;
  };
  const box = (parent, w, h, d, mat, x, y, z, cast = true) => place(add(parent, new THREE.BoxGeometry(w, h, d), mat, cast), x, y, z);
  const bar = (parent, a, b, r, mat = M.steelDark, seg = 12) => {
    const A = new V3(...a);
    const B = new V3(...b);
    const d = B.clone().sub(A);
    const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    return m;
  };
  const tube = (parent, pts, r, mat, seg = 8) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), false, 'centripetal');
    return add(parent, new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), r, seg, false), mat);
  };
  const clamp = (parent, p, dir, r) => {
    const m = add(parent, ringZ(r, r + 0.003, 0.008, 24), M.steelDark);
    m.position.set(...p);
    m.quaternion.setFromUnitVectors(Z, new V3(...dir).normalize());
    return m;
  };
  const noPick = (g) =>
    g.traverse((m) => {
      if (m.isMesh) m.userData.noPick = true;
    });
  const flows = flowSet(root, M, aoSkip);

  // ============================================================ the fuel tank and what sits on it
  const TX0 = -0.365; // inboard of the rail, the leaf spring and its hanger (|x| 0.378..0.45)
  const TX1 = -0.12; // clear of the centre bearing bracket and the propshaft
  const TY0 = 0.27;
  const TY1 = 0.51;
  const TZ0 = -1.06; // the raised middle hangs between the crossmembers at z −1.1 and −0.66
  const TZ1 = -0.7;
  const LZ0 = TZ0 - 0.19; // the low pressing runs on under both members: z −1.25..−0.55, ≈45 L (the real 65 L tank is 600 × 450 × 260)
  const LZ1 = TZ1 + 0.15;
  const TC = new V3((TX0 + TX1) / 2, (TY0 + TY1) / 2, (TZ0 + TZ1) / 2);
  const yStep = L.railY - 0.035; // the raised middle between the rails, up to the crossmembers' underside
  const LVL = 0.465; // the diesel's level
  const FN = new V3(TX0, 0.41, -0.98); // the filler neck out of the tank's outboard face, under the rail and under the rear spring's front half (the pack sits on the axle)
  const SF = new V3(-0.2, yStep, -0.78); // the suction/return flange on the step
  {
    const tk = part('tank', tankSide, [-0.35, -0.3, 0], [TC.x, TC.y, TC.z]);
    box(tk, TX1 - TX0, TY1 - TY0, LZ1 - LZ0, HOUSE.tank, TC.x, TC.y, (LZ0 + LZ1) / 2); // the two pressings
    box(tk, TX1 - (TX0 + 0.06), yStep - TY1, TZ1 - TZ0, HOUSE.tank, (TX0 + 0.06 + TX1) / 2, (TY1 + yStep) / 2, TC.z); // the raised middle between the crossmembers
    box(tk, TX1 - TX0 + 0.024, 0.003, LZ1 - LZ0 + 0.024, M.steelDark, TC.x, (TY0 + TY1) / 2, (LZ0 + LZ1) / 2); // the seam flange the two halves are welded on, round the middle
    place(add(tk, cylY(0.02, 0.05, 0.02, 20), HOUSE.tank), FN.x - 0.02, FN.y, FN.z).rotation.z = Math.PI / 2; // the filler neck, outboard
    place(add(tk, cylY(0.012, 0.01, 0.012, 6), M.steelDark), TC.x, TY0 - 0.004, TC.z + 0.1); // the drain plug
    const fb = part('fuel', tankSide, [0, 0.3, 0], [TC.x, LVL - 0.05, TC.z]);
    box(fb, TX1 - TX0 - 0.02, LVL - TY0 - 0.01, LZ1 - LZ0 - 0.02, M.diesel, TC.x, (TY0 + 0.01 + LVL) / 2, (LZ0 + LZ1) / 2, false);
    noPick(fb);
    // the double-cab tank hangs by the flange round its top on five bolts to the rail's and the crossmembers' brackets (EPC 7751: no bands)
    const bd = part('tankBands', tankSide, [-0.35, -0.5, 0], [TC.x, TY1 + 0.02, TZ1 - 0.09]);
    for (const z of [TZ1 + 0.012, TZ0 - 0.012]) {
      box(bd, 0.085, 0.004, 0.025, M.steelDark, TX0 + 0.018, TY1 + 0.002, z); // the flange on the low shoulder, front and rear edges
      box(bd, TX1 - TX0 - 0.06 + 0.012, 0.004, 0.025, M.steelDark, (TX0 + 0.06 + TX1) / 2 + 0.006, yStep + 0.002, z); // the flange on the raised middle
      box(bd, 0.05, 0.03, 0.004, M.kFrame, TX0 + 0.09, TY1 + 0.02, z + (z > TC.z ? 0.014 : -0.014)); // the brackets off the crossmembers, inboard of the rail
      box(bd, TX1 - TX0 - 0.048, 0.03, 0.004, M.kFrame, (TX0 + 0.06 + TX1) / 2 + 0.006, yStep - 0.012, z + (z > TC.z ? 0.014 : -0.014)); // hanging under the crossmembers
      place(add(bd, cylY(0.005, 0.012, 0.005, 6), M.steelDark), TX0 - 0.01, TY1 - 0.006, z); // the bolts: two outboard (heads under the flange, into the rail's brackets), two inboard
      place(add(bd, cylY(0.005, 0.012, 0.005, 6), M.steelDark), TX1 - 0.03, yStep + 0.01, z);
    }
    box(bd, 0.025, 0.004, TZ1 - TZ0 + 0.05, M.steelDark, TX0 - 0.012, TY1 + 0.002, TC.z); // the outboard edge of the flange, under the rail
    place(add(bd, cylY(0.005, 0.012, 0.005, 6), M.steelDark), TX0 - 0.012, TY1 - 0.006, TC.z); // the fifth bolt
    box(bd, 0.03, 0.03, TZ1 - TZ0 - 0.01, M.kFrame, TX1 + 0.012, yStep - 0.012, TC.z); // the hanger bar between the two crossmembers, under their flanges
    const pr = part('tankProtector', tankSide, [-0.35, -0.65, 0], [TC.x, TY0 - 0.04, TC.z]);
    box(pr, TX1 - TX0 + 0.05, 0.004, LZ1 - LZ0 + 0.05, M.kFrame, TC.x, TY0 - 0.009, (LZ0 + LZ1) / 2);
    // the filler: a hose off the neck, then the pipe up and out to the lid in the bed side behind the rear door
    const fh = part('fillerHose', tankSide, [-0.5, 0.1, 0], [FN.x - 0.06, FN.y + 0.1, FN.z]);
    // out under the rail and UNDER the rear spring's front half (the pack sits on the axle, 26 mm under the rail), then up outside both
    const HP = [[FN.x - 0.045, FN.y, FN.z], [FN.x - 0.09, FN.y - 0.04, FN.z], [FN.x - 0.15, FN.y - 0.035, FN.z], [FN.x - 0.165, FN.y + 0.04, FN.z], [FN.x - 0.165, FN.y + 0.13, FN.z]];
    tube(fh, HP, 0.022, M.kHose);
    clamp(fh, [FN.x - 0.05, FN.y, FN.z], [1, 0, 0], 0.022);
    clamp(fh, [FN.x - 0.165, FN.y + 0.11, FN.z], [0, 1, 0], 0.022);
    const fp = part('fillerPipe', tankSide, [-0.5, 0.3, 0], [-0.7, 0.9, FN.z]);
    const PP = [HP[HP.length - 1], [-0.6, 0.76, FN.z], [-0.72, 0.9, FN.z], [-0.79, 0.985, FN.z], [-0.825, 1.0, FN.z]];
    tube(fp, PP, 0.019, M.steelDark);
    place(add(fp, cylY(0.028, 0.012, 0.028, 24), M.gbPlastic), -0.82, 1.0, FN.z).rotation.z = Math.PI / 2; // the cap
    place(add(fp, cylY(0.065, 0.004, 0.065, 32), M.kFrame), -0.845, 1.0, FN.z).rotation.z = Math.PI / 2; // the lid in the bed side
    box(fp, 0.004, 0.02, 0.04, M.kFrame, -0.843, 1.0, FN.z + 0.07); // the hinge
    const br = part('breather', tankSide, [0, 0.4, 0], [-0.45, 0.68, TZ0 + 0.02]);
    place(add(br, cylZ(0.012, 0.03, 0.012, 16), M.gbPlastic), -0.3, yStep + 0.015, TZ0 + 0.02); // the check valve on the tank top
    tube(br, [[-0.3, yStep + 0.015, TZ0 + 0.005], [-0.3, yStep + 0.03, TZ0 + 0.04], [-0.37, 0.69, TZ0 + 0.04], [-0.47, 0.7, TZ0 + 0.04], [-0.62, 0.84, FN.z - 0.01], [-0.72, 0.905, FN.z + 0.01]], 0.005, M.kHose, 6); // ahead of the crossmember at z −1.1, over the rail
    tube(br, [[-0.3, yStep + 0.015, TZ0 + 0.035], [-0.26, yStep + 0.006, TZ0 + 0.06]], 0.005, M.kHose, 6); // the short hose into the tank
    const st = part('suctionTube', tankSide, [0, 0.45, 0], [SF.x, SF.y + 0.03, SF.z]);
    place(add(st, cylY(0.04, 0.004, 0.04, 32), M.steel), SF.x, SF.y + 0.002, SF.z); // the flange
    place(add(st, cylY(0.041, 0.002, 0.041, 32), M.rubber), SF.x, SF.y - 0.001, SF.z); // its gasket
    for (const dx of [-0.012, 0.028]) place(add(st, cylY(0.005, 0.03, 0.005, 12), M.steel), SF.x + dx, SF.y + 0.017, SF.z); // suction and return stubs
    bar(st, [SF.x - 0.012, SF.y, SF.z], [SF.x - 0.012, TY0 + 0.025, SF.z - 0.03], 0.004, M.steel, 8); // the tube down into the tank
    place(add(st, cylY(0.012, 0.025, 0.012, 16), M.brass), SF.x - 0.012, TY0 + 0.015, SF.z - 0.03); // the in-tank filter
    const fs = part('fuelSender', tankSide, [0.2, 0.45, 0], [-0.2, yStep + 0.03, -0.96]);
    place(add(fs, cylY(0.03, 0.004, 0.03, 24), M.steel), -0.17, yStep + 0.002, -0.96); // clear of the top band
    bar(fs, [-0.17, yStep - 0.005, -0.96], [-0.17, LVL + 0.01, -0.9], 0.003, M.steel, 8); // the float arm
    place(add(fs, cylY(0.012, 0.03, 0.012, 16), M.gbPlastic), -0.14, LVL + 0.005, -0.9).rotation.x = Math.PI / 2; // the float, on the level
  }

  // ============================================================ the fuel lines: along the right rail, across the firewall to the filter on the left inner fender
  const SFw = new V3(-SF.x, SF.y, SF.z); // the suction flange in the truck's frame (the tank group is mirrored)
  const SUC = [SFw.x + 0.012, SFw.y + 0.03, SFw.z]; // the suction stub's top
  const RET = [SFw.x - 0.028, SFw.y + 0.03, SFw.z]; // the return stub's top
  const FH = new V3(-0.64, 1.05, 1.0); // the filter head: left inner fender at the firewall corner, behind the air cleaner (LHD: the booster and master cylinders take the wall; the RHD truck carries it on the wall's left)
  const ZW = 0.95; // the firewall's plane
  {
    const xr = L.railX - 0.035 - 0.013; // along the right rail's inner face
    const mt = part('mainTube', root, [0.3, -0.25, 0], [xr, 0.55, 0.0]);
    const H1 = [SUC, [SFw.x + 0.05, SFw.y + 0.035, SFw.z + 0.02], [0.3, 0.59, -0.74], [xr, 0.55, -0.7]];
    tube(mt, H1, 0.0065, M.kHose, 6);
    const T1 = [[xr, 0.55, -0.7], [xr, 0.55, -0.2], [xr, 0.55, 0.4], [xr, 0.55, 0.8], [0.375, 0.62, 0.88], [0.4, 0.72, ZW], [0.44, 0.85, ZW + 0.025], [0.2, 0.85, ZW + 0.025], [-0.2, 0.85, ZW + 0.025], [-0.6, 0.85, ZW + 0.025], [-0.67, 0.95, ZW + 0.035], [-0.695, 1.03, FH.z], [-0.695, 1.05, FH.z]]; // up the floor's corner, across the firewall over the clutch housing, up to the filter cap
    tube(mt, T1, 0.004, M.steel, 6);
    clamp(mt, [SUC[0], SUC[1] - 0.002, SUC[2]], [0, 1, 0], 0.0065);
    clamp(mt, [xr, 0.55, -0.705], [0, 0, 1], 0.0065);
    for (const z of [-0.5, 0.0, 0.5]) box(mt, 0.006, 0.014, 0.01, M.kFrame, xr + 0.004, 0.54, z); // clips on the rail
    for (const x of [0.3, -0.1, -0.45]) box(mt, 0.012, 0.034, 0.006, M.kFrame, x, 0.84, ZW + 0.012); // clips on the firewall, holding both tubes
    const rt = part('returnTube', root, [0.3, -0.4, 0], [xr, 0.53, -0.3]);
    const H2 = [pump.ret, [-0.3, 0.86, 1.25], [-0.33, 0.84, 1.1], [-0.33, 0.83, 1.0], [-0.3, 0.83, ZW + 0.025]]; // down the pump's left to the firewall
    tube(rt, H2, 0.0065, M.kHose, 6);
    const T2 = [[-0.3, 0.83, ZW + 0.025], [0.0, 0.83, ZW + 0.025], [0.42, 0.83, ZW + 0.025], [0.42, 0.72, ZW - 0.005], [0.4, 0.69, 0.92], [0.378, 0.62, 0.88], [xr, 0.53, 0.86], [xr, 0.53, 0.3], [xr, 0.53, -0.3], [xr, 0.53, -0.7]]; // across the firewall under the main tube, down the corner, along the rail
    tube(rt, T2, 0.004, M.steel, 6);
    const H3 = [[xr, 0.53, -0.7], [0.3, 0.56, -0.75], [RET[0], RET[1] + 0.01, RET[2] - 0.02], RET];
    tube(rt, H3, 0.0065, M.kHose, 6);
    clamp(rt, [RET[0], RET[1] - 0.002, RET[2]], [0, 1, 0], 0.0065);
    clamp(rt, [...pump.ret], [1, -0.1, -0.2], 0.0065);
    clamp(rt, [-0.29, 0.83, ZW + 0.025], [1, 0, 0], 0.0065);
    for (const z of [0.4, -0.2]) box(rt, 0.006, 0.014, 0.01, M.kFrame, xr + 0.004, 0.52, z);
    const ff = part('fuelFilter', root, [-0.4, 0.3, 0], [FH.x, FH.y - 0.05, FH.z]);
    place(add(ff, cylY(0.05, 0.035, 0.05, 32), M.aluDark), FH.x, FH.y, FH.z); // the cap with the ports
    place(add(ff, cylY(0.018, 0.01, 0.022, 24), M.gbPlastic), FH.x, FH.y + 0.022, FH.z); // the priming pump's collar
    place(add(ff, cylY(0.012, 0.014, 0.012, 24), M.gbPlastic), FH.x, FH.y + 0.034, FH.z); // its knob
    place(add(ff, cylY(0.045, 0.14, 0.045, 32), M.alu), FH.x, FH.y - 0.0875, FH.z); // the element canister
    for (const sx of [-1, 1]) place(add(ff, cylY(0.007, 0.012, 0.007, 10), M.steel), FH.x + sx * 0.052, FH.y, FH.z).rotation.z = Math.PI / 2; // the inlet (outboard) and outlet (inboard) ports
    box(ff, 0.08, 0.1, 0.004, M.kFrame, FH.x, FH.y - 0.01, ZW + 0.012); // the support on the firewall's corner
    box(ff, 0.03, 0.02, FH.z - ZW - 0.012, M.kFrame, FH.x, FH.y - 0.01, (FH.z + ZW + 0.012) / 2); // its arm to the cap
    for (const dy of [-0.035, 0.035]) place(add(ff, cylZ(0.005, 0.006, 0.005, 6), M.steelDark), FH.x, FH.y - 0.01 + dy, ZW + 0.007);
    const fd = part('filterDrain', root, [-0.4, 0.05, 0], [FH.x, FH.y - 0.17, FH.z]);
    place(add(fd, cylY(0.007, 0.012, 0.007, 6), M.steelDark), FH.x + 0.02, FH.y - 0.163, FH.z); // the drain plug
    place(add(fd, ringZ(0.007, 0.0095, 0.002, 16), M.rubber), FH.x + 0.02, FH.y - 0.158, FH.z).rotation.x = Math.PI / 2; // its O-ring
    place(add(fd, cylY(0.012, 0.02, 0.012, 16), M.gbPlastic), FH.x - 0.018, FH.y - 0.167, FH.z); // the water level switch
    tube(fd, [[FH.x - 0.018, FH.y - 0.177, FH.z], [FH.x - 0.03, FH.y - 0.19, FH.z - 0.03], [FH.x - 0.03, FH.y - 0.17, FH.z - 0.06]], 0.002, M.kHose, 6); // its wire
    const fhs = part('filterHose', root, [-0.3, 0.45, 0.1], [-0.45, 0.98, 1.15]);
    const HF = [[FH.x + 0.055, FH.y, FH.z], [-0.57, 1.0, 1.0], [-0.575, 0.93, 1.01], [-0.56, 0.885, 1.03], [-0.46, 0.87, 1.09], [-0.37, 0.86, 1.2], [-0.31, 0.82, 1.25], [-0.29, 0.815, 1.28], pump.inlet]; // down past the clutch master cylinder, under the booster, under the return tube to the pump's inlet banjo
    tube(fhs, HF, 0.0065, M.kHose, 6);
    clamp(fhs, [FH.x + 0.06, FH.y, FH.z], [1, 0, 0], 0.0065);
    clamp(fhs, [...pump.inlet], [1, -0.3, 0.3], 0.0065);
    place(add(fhs, cylZ(0.0075, 0.014, 0.0075, 6), M.brass), ...pump.inlet); // the banjo at the pump
    // the fuel traces: feed from the tank through the filter to the pump, return from the pump to the tank
    flows.add('fuel', [[SFw.x + 0.012, TY0 + 0.03, SFw.z - 0.03], [SFw.x + 0.012, SFw.y, SFw.z], ...H1, ...T1.slice(1), [FH.x, FH.y - 0.12, FH.z], ...HF], {n: 95, r: 0.005, speed: 0.06});
    flows.add('ret', [...H2, ...T2.slice(1), ...H3.slice(1), [SFw.x - 0.028, TY0 + 0.1, SFw.z]], {n: 65, r: 0.0045, speed: 0.06});
  }

  // ============================================================ the radiator, hoses, water outlet, reserve tank, shroud
  const RZ = 2.06; // the radiator's plane, ahead of the front crossmember
  const RW = 0.53; // the core: 528 × 475 × 48 (Motorkool TIH-34004 for the LN106 2.8 D)
  const RY0 = 0.535;
  const RY1 = 1.01;
  const RC = new V3(0, (RY0 + RY1) / 2, RZ);
  const neck = new V3(-0.2, RY1 + 0.07, RZ); // the filler neck's top, the short neck standing on the top tank (the cap's top 1.092 under the hood line 1.115, body.js)
  const RT = new V3(-0.45, 0.835, 1.98); // the reserve tank's centre, its bottom just above the steering gear's bracket on the rail
  const fanY = fanYIn ?? L.crankY + 0.08; // the fan's axis (the water pump's)
  {
    const rd = part('radiator', root, [0, 0, 0.5], [RC.x + 0.2, RC.y, RC.z]);
    box(rd, RW, RY1 - RY0, 0.048, HOUSE.radiator, RC.x, RC.y, RZ); // the core
    for (const sx of [-1, 1]) box(rd, 0.05, RY0 - 0.088 - 0.37, 0.03, M.kFrame, sx * 0.25, (RY0 - 0.088 + 0.37) / 2, RZ); // the support legs from the cushions down to the No.1 crossmember
    box(rd, RW + 0.02, 0.06, 0.06, HOUSE.radiator, RC.x, RY1 + 0.03, RZ); // the upper tank
    box(rd, RW + 0.02, 0.06, 0.06, HOUSE.radiator, RC.x, RY0 - 0.03, RZ); // the lower tank
    for (const sx of [-1, 1]) box(rd, 0.02, RY1 - RY0 + 0.12, 0.045, M.kFrame, sx * (RW / 2 + 0.01), RC.y, RZ); // side columns
    for (const sx of [-1, 1]) place(add(rd, ringZ(0.0, 0.02, 0.016, 16), M.rubber), sx * 0.25, RY0 - 0.068, RZ).rotation.x = Math.PI / 2; // mounting cushions
    place(add(rd, cylZ(0.02, 0.03, 0.02, 20), HOUSE.radiator), -0.1, RY1 + 0.03, RZ - 0.045); // the inlet stub, rear face, upper LEFT beside the filler neck: the upper hose from the outlet on the head's left front corner (LN1xx bay photographs)
    place(add(rd, cylZ(0.02, 0.03, 0.02, 20), HOUSE.radiator), -0.24, RY0 - 0.03, RZ - 0.045); // the outlet stub, rear face, lower left: hose, pipe No.7 and hose back to the inlet housing on the right (inferred from the part lengths)
    const co = part('coolant', root, [0, 0.6, 0.5], [RC.x - 0.1, RC.y, RC.z]);
    box(co, RW - 0.02, RY1 - RY0 - 0.02, 0.03, M.coolant, RC.x, RC.y, RZ, false);
    box(co, RW, 0.05, 0.05, M.coolant, RC.x, RY1 + 0.03, RZ, false);
    box(co, RW, 0.05, 0.05, M.coolant, RC.x, RY0 - 0.03, RZ, false);
    place(add(co, cylY(0.036, 0.085, 0.036, 24), M.coolant, false), RT.x, RT.y - 0.03, RT.z); // in the reserve tank
    noPick(co);
    const rc = part('radCap', root, [0, 0.4, 0.5], [neck.x, neck.y + 0.03, neck.z]);
    place(add(rc, cylY(0.022, 0.015, 0.022, 24), HOUSE.radiator), neck.x, neck.y - 0.0075, neck.z); // the filler neck
    place(add(rc, cylY(0.03, 0.012, 0.03, 24), M.steel), neck.x, neck.y + 0.006, neck.z); // the cap
    place(add(rc, cylY(0.005, 0.03, 0.005, 10), HOUSE.radiator), neck.x - 0.03, neck.y, neck.z).rotation.z = Math.PI / 2; // the overflow nipple
    // the water outlet on the head's left front corner: the thermostat housing (16333) on a gasket, the wax thermostat in it, the
    // outlet cap (16331) on two studs with the upper hose stub out of the housing's left face, the by-pass nipple under it (EPC
    // MAB775J for the -9408 builds; the 8/1994 change moved the thermostat to the pump inlet). It stands outboard of the timing
    // covers, behind the belt's plane; the LN1xx bay photographs show the domed housing and the hose beside the cam cover's corner.
    const HF = headFront; // the housing's centre on the head's front face
    const wo = part('waterOutlet', root, [-0.3, 0.4, 0.2], [HF[0] - 0.03, HF[1] + 0.05, HF[2] + 0.03]);
    box(wo, 0.06, 0.07, 0.03, M.aluDark, HF[0], HF[1], HF[2] + 0.015); // the housing: a square-flanged casting, z +0..+0.03
    place(add(wo, cylZ(0.03, 0.017, 0.022, 24), M.aluDark), HF[0], HF[1] + 0.005, HF[2] + 0.0385); // the outlet cap: a shallow dome, z +0.03..+0.047
    box(wo, 0.062, 0.072, 0.002, M.enGasket, HF[0], HF[1], HF[2] + 0.001); // the gasket (16343) to the head
    for (const [dx, dy] of [[-0.024, 0.028], [0.024, 0.028], [-0.024, -0.028], [0.024, -0.028]]) place(add(wo, cylZ(0.004, 0.012, 0.004, 6), M.steelDark), HF[0] + dx, HF[1] + dy, HF[2] + 0.033); // its four bolts
    for (const dx of [-0.02, 0.02]) place(add(wo, cylZ(0.0045, 0.005, 0.0045, 6), M.steelDark), HF[0] + dx, HF[1] + 0.025, HF[2] + 0.049); // the cap's two stud nuts
    const US = [HF[0] - 0.03, HF[1] + 0.012, HF[2] + 0.025]; // the upper hose stub's root on the housing's left face
    bar(wo, US, [US[0] - 0.03, US[1], US[2]], 0.017, M.aluDark, 20); // the stub, pointing left, the hose over it
    const BP0 = [HF[0] - 0.03, HF[1] - 0.023, HF[2] + 0.02]; // the by-pass nipple's root, lower on the left face
    bar(wo, BP0, [BP0[0] - 0.022, BP0[1], BP0[2]], 0.009, M.aluDark, 12);
    const th = part('thermostat', root, [-0.3, 0.4, 0.4], [HF[0], HF[1], HF[2] + 0.015]);
    place(add(th, ringZ(0.012, 0.024, 0.012, 24), M.brass), HF[0], HF[1], HF[2] + 0.016); // the wax thermostat (16341), 88 °C, in the housing's bore
    place(add(th, cylZ(0.004, 0.02, 0.004, 8), M.steel), HF[0], HF[1], HF[2] + 0.016); // its pin
    place(add(th, cylZ(0.009, 0.004, 0.009, 16), M.steel), HF[0], HF[1] - 0.012, HF[2] + 0.008); // the by-pass valve disc on its back
    place(add(th, ringZ(0.024, 0.028, 0.002, 24), M.rubber), HF[0], HF[1], HF[2] + 0.029); // its seal ring under the cap
    // the water pump's inlet stub (engine.js) out of the lower cover's left notch takes hose No.2; the by-pass nipple on its top
    const TI = pumpInlet; // the by-pass nipple's root on the inlet stub
    const bph = part('bypassHose', root, [-0.3, 0.3, 0.2], [-0.3, 0.78, TI[2]]);
    const BP = [[BP0[0] - 0.02, BP0[1], BP0[2]], [-0.265, HF[1] - 0.02, HF[2] + 0.03], [-0.325, HF[1] - 0.03, HF[2] + 0.035], [-0.33, 0.8, HF[2] + 0.04], [-0.33, 0.72, HF[2] + 0.04], [-0.3, TI[1] + 0.04, TI[2]], [TI[0], TI[1] + 0.028, TI[2]]]; // left past the covers' corner, down outside the lower cover's edge, in to the stub
    tube(bph, BP, 0.0095, M.kHose, 8);
    clamp(bph, [BP0[0] - 0.016, BP0[1], BP0[2]], [1, 0, 0], 0.0095);
    clamp(bph, [TI[0], TI[1] + 0.024, TI[2]], [0, 1, 0], 0.0095);
    const uh = part('upperHose', root, [-0.3, 0.35, 0.2], [-0.2, RY1 + 0.05, 1.85]);
    const UH = [[US[0] - 0.012, US[1], US[2]], [-0.265, HF[1] + 0.015, HF[2] + 0.04], [-0.3, HF[1] + 0.045, 1.74], [-0.27, RY1 + 0.02, 1.86], [-0.18, RY1 + 0.035, 1.97], [-0.1, RY1 + 0.03, RZ - 0.06]]; // left off the stub, forward past the covers' corner, over the shroud's top edge to the radiator's upper left inlet beside the filler neck
    tube(uh, UH, 0.019, M.kHose);
    clamp(uh, [US[0] - 0.022, US[1], US[2]], [1, 0, 0], 0.019);
    clamp(uh, [-0.1, RY1 + 0.03, RZ - 0.065], [0, 0, 1], 0.019);
    const lh = part('lowerHose', root, [-0.3, -0.3, 0.3], [-0.26, 0.5, 1.82]);
    const PI = [TI[0] - 0.017, TI[1] - 0.025, TI[2]]; // the inlet stub's mouth
    const LH1 = [PI, [-0.285, 0.57, 1.655], [-0.3, 0.52, 1.69], [-0.29, 0.475, 1.73], [-0.27, 0.455, 1.76]]; // hose No.2: left and down off the stub, under the power steering pulley
    const LHP = [[-0.27, 0.455, 1.76], [-0.26, 0.45, 1.8], [-0.25, 0.45, 1.95]]; // the steel radiator pipe No.7 forward along the left, over the steering tubes (fitted with power steering: the pump sits in the straight hose's way)
    const LH2 = [[-0.25, 0.45, 1.95], [-0.245, 0.47, 1.99], [-0.24, RY0 - 0.03, RZ - 0.06]]; // hose No.1 up to the radiator's lower left outlet
    tube(lh, LH1, 0.019, M.kHose);
    tube(lh, LHP, 0.016, M.steelDark);
    tube(lh, LH2, 0.019, M.kHose);
    const LH = [...LH2].reverse().concat(LHP.slice(0, 2).reverse(), LH1.slice(0, -1).reverse()); // radiator → stub, for the trace
    clamp(lh, [-0.24, RY0 - 0.03, RZ - 0.065], [0, 0, 1], 0.019);
    clamp(lh, [PI[0] + 0.004, PI[1] + 0.0015, PI[2]], [1, 0.3, 0], 0.019);
    clamp(lh, [-0.268, 0.455, 1.768], [0, 0, 1], 0.019);
    clamp(lh, [-0.25, 0.45, 1.942], [0, 0, 1], 0.019);
    bar(lh, [-0.26, 0.45, 1.85], [-0.2, 0.53, 1.7], 0.004, M.kFrame, 6); // the pipe's stay up to the timing cover's lower left corner
    place(add(lh, ringZ(0.016, 0.02, 0.008, 16), M.kFrame), -0.26, 0.45, 1.85); // its clip round the pipe
    const rv = part('reserveTank', root, [-0.45, 0.3, 0.3], [RT.x, RT.y + 0.1, RT.z]);
    box(rv, 0.1, 0.24, 0.11, M.stPlastic, RT.x, RT.y, RT.z); // a tall rectangular translucent bottle, 100 × 240 × 110 (16470-54120)
    place(add(rv, cylY(0.025, 0.012, 0.028, 24), M.gbPlastic), RT.x, RT.y + 0.126, RT.z); // the flat screw cap
    box(rv, 0.106, 0.012, 0.116, M.kFrame, RT.x, RT.y + 0.02, RT.z); // the sheet bracket's band round it
    bar(rv, [RT.x + 0.045, RT.y + 0.02, RT.z], [-RW / 2 - 0.02, RT.y + 0.02, RZ], 0.006, M.kFrame, 8); // to the radiator's side column
    const rh = part('reserveHose', root, [-0.3, 0.5, 0.3], [-0.35, 0.98, 2.0]);
    tube(rh, [[neck.x - 0.045, neck.y, neck.z], [-0.33, 1.06, 2.03], [-0.36, 1.03, 2.0], [-0.44, 0.995, RT.z], [RT.x, RT.y + 0.125, RT.z]], 0.006, M.kHose, 6);
    tube(rh, [[RT.x + 0.025, RT.y + 0.12, RT.z], [RT.x + 0.06, RT.y + 0.05, RT.z], [RT.x + 0.065, RT.y - 0.11, RT.z]], 0.005, M.kHose, 6); // the breather hose, hanging (its end above the radiator support's lower member, body.js)
    clamp(rh, [neck.x - 0.044, neck.y, neck.z], [1, 0, 0], 0.006);
    clamp(rh, [RT.x, RT.y + 0.123, RT.z], [0, 1, 0], 0.006);
    flows.add('coolant', [[US[0] - 0.012, US[1], US[2]], UH[1], UH[2], UH[3], UH[4], [-0.12, 0.86, RZ - 0.005], [-0.2, 0.62, RZ - 0.005], ...LH, PI, [-0.2, 0.615, TI[2]], [-0.14, 0.66, TI[2]], [-0.03, 0.76, 1.65], [0.0, 0.78, 1.6], [0.09, 0.78, 1.4], [0.06, 0.9, 1.22], [-0.02, 0.96, 1.3], [0.08, 0.93, 1.5]], {n: 90, r: 0.0055, speed: 0.09, closed: true});
    flows.add('coolant', [[BP0[0] - 0.01, BP0[1], BP0[2]], ...BP, [TI[0], TI[1], TI[2]]], {n: 12, r: 0.0045, speed: 0.07}); // the by-pass
    const sh = part('fanShroud', root, [0, 0, 0.25], [0.2, fanY + 0.2, RZ - 0.08]);
    const cone = add(sh, new THREE.CylinderGeometry(0.225, 0.225, 0.135, 48, 1, true), M.flShroud, false); // the ring round the Ø420 fan, z 1.9..2.035
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, fanY, RZ - 0.0925);
    const shp = new THREE.Shape(); // the plate: the core's rectangle with the round opening (two-piece plastic shroud, split at the fan's axis)
    shp.moveTo(-RW / 2, RY0);
    shp.lineTo(RW / 2, RY0);
    shp.lineTo(RW / 2, RY1);
    shp.lineTo(-RW / 2, RY1);
    shp.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, fanY, 0.225, 0, Math.PI * 2, true);
    shp.holes.push(hole);
    const plate = add(sh, new THREE.ShapeGeometry(shp, 48), M.flShroud, false);
    plate.position.set(0, 0, RZ - 0.03);
    box(sh, RW, 0.006, 0.012, M.flShroud, 0, fanY, RZ - 0.03); // the split line's lip
  }

  for (const p of parts) {
    p.base.copy(p.g.position);
    p.g.traverse((m) => {
      if (m.isMesh && !m.userData.part) m.userData.part = `y:${p.key}`;
    });
  }
  const tmp = new V3();
  /** st: {explode 0..1, flow 0..1, time s, k the traces' pace} */
  const update = (st) => {
    const k = smoother(st.explode ?? 0);
    for (const p of parts) {
      tmp.copy(p.ex);
      p.g.position.copy(p.base).addScaledVector(tmp, k);
    }
    flows.update(st.time ?? 0, (st.flow ?? 0) * (1 - k), st.k ?? 1);
  };
  return {root, parts, byKey, update};
}
