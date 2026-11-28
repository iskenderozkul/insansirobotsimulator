// src/canbus.js
// ---------------------------------------------------------------------------
// CAN (Controller Area Network) veri yolu 3B görselleştirmesi.
//
// Kullanım:
//   import { CanBus } from './canbus.js';
//   const can = new CanBus(scene);                 // THREE.Scene
//   can.setNodes([
//     { name: 'Ana Kontrolcü',  position: new THREE.Vector3(0, 1.0, 0.05),
//       key: 'canNode', role: 'controller' },
//     { name: 'Diz Sürücüsü',   position: new THREE.Vector3(0.1, 0.5, 0),
//       key: 'canNode', role: 'driver' },
//     // ... her eklem sürücüsü
//   ]);
//   can.build();          // omurga + dal hatları + sonlandırma + düğümler
//   can.setVisible(true);
//   can.update(dt);       // her kare; dt saniye
//
// Tıklanabilir nesneler `userData.componentKey` =
//   'canBus' | 'canNode' | 'canCable'
// ve `userData.name` taşır. `can.clickables` raycast kaydı için hazırdır.
//
// Yalnızca 3B; CSS2DRenderer / CSS etiket yok. İsimler Türkçe.
// ---------------------------------------------------------------------------

import * as THREE from 'three';

// --- Türkçe sabit isimler ---------------------------------------------------
const NAMES = {
  bus: 'CAN veri yolu',
  canH: 'CAN_H iletkeni',          // CAN_H (CAN yüksek)
  canL: 'CAN_L iletkeni',          // CAN_L (CAN düşük)
  pair: 'CAN örgülü çift',         // twisted pair
  jacket: 'Koruyucu kılıf',        // shielded jacket
  jacketLine: 'Koruyucu kılıf dış hattı',
  termination: '120Ω sonlandırma direnci',
  terminationStart: '120Ω sonlandırma direnci (başlangıç ucu)',
  terminationEnd: '120Ω sonlandırma direnci (bitiş ucu)',
  drop: 'Dal hattı',               // drop stub
  node: 'CAN düğümü',
  mainNode: 'Ana kontrolcü CAN düğümü',
  pulseData: 'Veri darbesi',       // data frame pulse
  pulseArbitration: 'Arbitraj darbesi', // arbitration pulse
  cables: 'CAN kabloları',
  nodes: 'CAN düğümleri',
  pulses: 'CAN darbeleri',
};

// --- Varsayılan renkler -----------------------------------------------------
const COLORS = {
  canH: 0xe8c14a,       // CAN_H sarı (repo ile uyumlu)
  canL: 0x3a7bd5,       // CAN_L mavi
  jacket: 0x9aa3b2,     // koruyucu kılıf gümüş
  drop: 0xb8c0cc,
  termination: 0xd9b44a, // direnç rengi
  node: 0x38bdf8,
  mainNode: 0xf59e0b,
  driverNode: 0x38bdf8,
  controllerNode: 0xf59e0b,
  pulseData: 0x4ade80,      // veri = yeşil
  pulseArbitration: 0xfbbf24, // arbitraj = amber
};

const UNIT_X = new THREE.Vector3(1, 0, 0);
const UNIT_Y = new THREE.Vector3(0, 1, 0);
const NOOP_RAYCAST = function () {};

// --- yardımcılar ------------------------------------------------------------
function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }

function wrap01(x) { const r = x % 1; return r < 0 ? r + 1 : r; }

function toVector3(value, fallback = new THREE.Vector3()) {
  if (!value) return fallback.clone();
  if (value.isVector3) return value.clone();
  if (Array.isArray(value)) {
    return new THREE.Vector3(
      Number(value[0]) || 0,
      Number(value[1]) || 0,
      Number(value[2]) || 0,
    );
  }
  if (typeof value === 'object') {
    return new THREE.Vector3(
      Number(value.x) || 0,
      Number(value.y) || 0,
      Number(value.z) || 0,
    );
  }
  return fallback.clone();
}

// Bir vektöre dik, normalize birim vektör (tangenta dik kalıcı çerçeve için).
function anyPerp(t) {
  const a = new THREE.Vector3();
  if (Math.abs(t.x) < 0.9) a.set(1, 0, 0); else a.set(0, 1, 0);
  a.addScaledVector(t, -a.dot(t));
  if (a.lengthSq() < 1e-10) {
    a.set(0, 0, 1).addScaledVector(t, -a.dot(t));
  }
  if (a.lengthSq() < 1e-10) return new THREE.Vector3(1, 0, 0);
  return a.normalize();
}

// Eğri boyunca örnek al; paralel taşımayla kararlı (t, perp1, perp2) çerçeve.
function sampleFrames(curve, segments) {
  const n = Math.max(1, segments | 0);
  const points = [];
  const tangents = [];
  const perps = [];
  const perps2 = [];
  let prevPerp = null;

  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p = curve.getPointAt(u, new THREE.Vector3());
    const t = curve.getTangentAt(u, new THREE.Vector3());
    if (t.lengthSq() < 1e-12) t.copy(UNIT_Y); else t.normalize();

    let perp;
    if (!prevPerp) {
      perp = anyPerp(t);
    } else {
      perp = prevPerp.clone();
      perp.addScaledVector(t, -perp.dot(t));
      if (perp.lengthSq() < 1e-10) perp = anyPerp(t);
      perp.normalize();
    }
    const perp2 = new THREE.Vector3().crossVectors(t, perp).normalize();

    points.push(p);
    tangents.push(t);
    perps.push(perp);
    perps2.push(perp2);
    prevPerp = perp.clone();
  }
  return { points, tangents, perps, perps2, count: n };
}

// Eğri üzerinde `point`e en yakın örnek (örnekleme ile).
function nearestOnCurve(curve, point, samples = 240) {
  let best = new THREE.Vector3();
  let bestDist = Infinity;
  let bestU = 0;
  const tmp = new THREE.Vector3();
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    curve.getPointAt(u, tmp);
    const d = tmp.distanceToSquared(point);
    if (d < bestDist) { bestDist = d; best.copy(tmp); bestU = u; }
  }
  return { point: best.clone(), u: bestU, distance: Math.sqrt(bestDist) };
}

function disposeMaterial(material) {
  if (!material) return;
  if (Array.isArray(material)) { material.forEach((m) => m && m.dispose && m.dispose()); return; }
  if (material.dispose) material.dispose();
}

function disposeObject(obj) {
  obj.traverse((o) => {
    if (o.geometry && o.geometry.dispose) o.geometry.dispose();
    if (o.material) disposeMaterial(o.material);
  });
}

function clearGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    disposeObject(child);
  }
}

// --- varsayılan CAN ağı -----------------------------------------------------
// Ana kontrolcü (gövde) + tipik eklem sürücüleri; omurga gövdeden aşağı iner.
function defaultNodes() {
  return [
    { name: NAMES.mainNode, key: 'canNode', role: 'controller',
      position: new THREE.Vector3(0, 1.05, 0.04) },
    // gövde / bel
    { name: 'Bel eklem sürücüsü', key: 'canNode', role: 'driver',
      position: new THREE.Vector3(0, 0.88, 0) },
    // sol bacak
    { name: 'Sol kalça sürücüsü', key: 'canNode', role: 'driver',
      position: new THREE.Vector3(0.1, 0.82, 0) },
    { name: 'Sol diz sürücüsü', key: 'canNode', role: 'driver',
      position: new THREE.Vector3(0.1, 0.5, 0.02) },
    { name: 'Sol ayak bileği sürücüsü', key: 'canNode', role: 'driver',
      position: new THREE.Vector3(0.1, 0.08, 0) },
    // sağ bacak
    { name: 'Sağ kalça sürücüsü', key: 'canNode', role: 'driver',
      position: new THREE.Vector3(-0.1, 0.82, 0) },
    { name: 'Sağ diz sürücüsü', key: 'canNode', role: 'driver',
      position: new THREE.Vector3(-0.1, 0.5, 0.02) },
    { name: 'Sağ ayak bileği sürücüsü', key: 'canNode', role: 'driver',
      position: new THREE.Vector3(-0.1, 0.08, 0) },
  ];
}

function isMainRole(role) {
  const r = (role || '').toLowerCase();
  return r === 'main' || r === 'master' || r === 'ana' || r === 'ana kontrolcü' ||
    r.includes('controller') || r.includes('kontrolcü') || r.includes('kontrolör') ||
    r.includes('ana kontrol') || r.includes('main');
}

// ===========================================================================
export class CanBus {
  /**
   * @param {THREE.Scene|THREE.Object3D} scene eklenecek sahne / ebeveyn
   * @param {object} [options]
   */
  constructor(scene, options = {}) {
    this.scene = scene || null;

    // Kök grup: tüm CAN hattı tek nesne; kendisi de tıklanabilir 'canBus'.
    this.group = new THREE.Group();
    this.group.name = NAMES.bus;

    this.busGroup = new THREE.Group();
    this.busGroup.name = NAMES.cables;
    this.nodeGroup = new THREE.Group();
    this.nodeGroup.name = NAMES.nodes;
    this.pulseGroup = new THREE.Group();
    this.pulseGroup.name = NAMES.pulses;
    this.pulseGroup.renderOrder = 999;
    this.group.add(this.busGroup, this.nodeGroup, this.pulseGroup);

    const ud = this.group.userData;
    ud.componentKey = 'canBus';
    ud.name = NAMES.bus;
    ud.instanceName = NAMES.bus;
    ud.isCanBus = true;
    ud.protocol = 'CAN 2.0B (ISO 11898)';
    ud.bitrateKbps = options.bitrateKbps ?? 500;
    ud.terminationOhm = 120;
    this.userData = ud; // can.userData...

    // Tıklanabilir nesneler (raycast kaydı için)
    this.clickables = [];

    // Girdi düğümleri
    this._nodes = [];

    // Kurulmuş eğriler / omurga
    this.curve = null;          // CatmullRomCurve3: omurga merkez hattı
    this.curveCanH = null;      // CAN_H iletken eğrisi
    this.curveCanL = null;      // CAN_L iletken eğrisi
    this.curveJacket = null;    // koruyucu kılıf dış hattı
    this.backboneCurve = null;  // alias -> this.curve

    // Darbeler (mesaj çerçevesi görseli)
    this._pulses = [];
    this._pulseGeo = null;
    this._tmp = new THREE.Vector3();

    // ---- ayarlanabilir parametreler (makul varsayılanlar) ----
    this.speed = options.speed ?? 0.12;          // eğri boyu / saniye (darbe hızı)
    this.pulseCount = options.pulseCount ?? 6;   // N darbe
    this.pulseRadius = options.pulseRadius ?? 0.008;
    this.wireRadius = options.wireRadius ?? 0.004;     // ince tüp yarıçapı
    this.pairSpacing = options.pairSpacing ?? 0.012;   // CAN_H/CAN_L toplam aralık
    this.jacketMargin = options.jacketMargin ?? 0.004; // kılıf payı
    this.dropRadius = options.dropRadius ?? 0.0022;    // dal hattı yarıçapı
    this.nodeMarkerSize = options.nodeMarkerSize ?? 0.02;
    this.terminationLength = options.terminationLength ?? 0.024;
    this.terminationWidth = options.terminationWidth ?? 0.02;
    this.segmentLength = options.segmentLength ?? 0.02; // omurga örnek adımı (m)
    this.minSegments = options.minSegments ?? 8;
    this.maxSegments = options.maxSegments ?? 512;
    this.radialSegments = options.radialSegments ?? 8;
    this.twistedPair = options.twistedPair ?? true;    // örgülü çift (2 ince paralel tüp)
    this.terminationOhm = options.terminationOhm ?? 120;

    this.dataColor = options.dataColor ?? COLORS.pulseData;
    this.arbitrationColor = options.arbitrationColor ?? COLORS.pulseArbitration;
    this.canHColor = options.canHColor ?? COLORS.canH;
    this.canLColor = options.canLColor ?? COLORS.canL;
    this.jacketColor = options.jacketColor ?? COLORS.jacket;
    this.dropColor = options.dropColor ?? COLORS.drop;
    this.terminationColor = options.terminationColor ?? COLORS.termination;
    this.nodeColor = options.nodeColor ?? COLORS.node;
    this.mainNodeColor = options.mainNodeColor ?? COLORS.mainNode;

    if (this.scene && this.scene.add) this.scene.add(this.group);
  }

  // -- düğümler --------------------------------------------------------------
  /**
   * CAN düğümlerini ayarla. Sıra omurga sırasıdır (gövde -> eklemler).
   * @param {Array<{name:string, position:THREE.Vector3, key?:string, role?:string}>} nodes
   */
  setNodes(nodes) {
    const list = Array.isArray(nodes) ? nodes : [];
    this._nodes = list
      .filter((n) => n != null)
      .map((n) => ({
        name: n.name != null ? String(n.name) : NAMES.node,
        position: toVector3(n.position),
        key: n.key != null ? String(n.key) : 'canNode',
        role: n.role != null ? String(n.role) : '',
      }));
    return this;
  }

  getNodes() { return this._nodes.map((n) => ({ ...n, position: n.position.clone() })); }

  // -- kurulum ---------------------------------------------------------------
  /**
   * Omurgayı, CAN_H/CAN_L çiftini, kılıfı, sonlandırmayı, dal hatlarını,
   * düğüm işaretçilerini ve darbeleri kurar.
   */
  build() {
    this._clearBuilt();

    const nodes = this._nodes.length ? this._nodes : defaultNodes();
    this._builtNodes = nodes;

    // Omurga noktaları: verilen sırada, yumuşak CatmullRomCurve3.
    const points = nodes.map((n) => n.position.clone());
    if (points.length === 0) {
      points.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.01, 0, 0));
    } else if (points.length === 1) {
      points.push(points[0].clone().add(new THREE.Vector3(this.pairSpacing * 4, 0, 0)));
    }

    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
    curve.arcLengthDivisions = 200;
    this.curve = curve;
    this.backboneCurve = curve;

    const segments = this._segmentCount(curve);
    const frames = sampleFrames(curve, segments);

    const halfPair = Math.max(1e-4, this.pairSpacing / 2);
    const wireR = Math.max(1e-4, this.wireRadius);
    const jacketR = halfPair + wireR + Math.max(0, this.jacketMargin);

    // CAN_H / CAN_L: iki ince paralel tüp (örgülü çift).
    const hPts = [];
    const lPts = [];
    const jacketPts = [];
    for (let i = 0; i < frames.points.length; i++) {
      const p = frames.points[i];
      const perp = frames.perps[i];
      hPts.push(p.clone().addScaledVector(perp, halfPair));
      lPts.push(p.clone().addScaledVector(perp, -halfPair));
      jacketPts.push(p.clone().addScaledVector(perp, jacketR));
    }

    const curveCanH = new THREE.CatmullRomCurve3(hPts, false, 'centripetal', 0.5);
    const curveCanL = new THREE.CatmullRomCurve3(lPts, false, 'centripetal', 0.5);
    const curveJacket = new THREE.CatmullRomCurve3(jacketPts, false, 'centripetal', 0.5);
    curveCanH.arcLengthDivisions = 200;
    curveCanL.arcLengthDivisions = 200;
    curveJacket.arcLengthDivisions = 200;
    this.curveCanH = curveCanH;
    this.curveCanL = curveCanL;
    this.curveJacket = curveJacket;

    // CAN_H tüpü
    const canHMat = new THREE.MeshStandardMaterial({
      color: this.canHColor, metalness: 0.3, roughness: 0.55,
    });
    const canH = this._makeTube(curveCanH, segments, wireR, canHMat, NAMES.canH, this.busGroup);
    canH.userData.canLine = 'CAN_H';
    canH.userData.pairRole = 'CAN_H';
    canH.userData.isConductor = true;
    canH.userData.isTwistedPair = !!this.twistedPair;

    // CAN_L tüpü
    const canLMat = new THREE.MeshStandardMaterial({
      color: this.canLColor, metalness: 0.3, roughness: 0.55,
    });
    const canL = this._makeTube(curveCanL, segments, wireR, canLMat, NAMES.canL, this.busGroup);
    canL.userData.canLine = 'CAN_L';
    canL.userData.pairRole = 'CAN_L';
    canL.userData.isConductor = true;
    canL.userData.isTwistedPair = !!this.twistedPair;

    // Koruyucu kılıf dış hattı (shielded jacket outer line).
    const jacketGeo = new THREE.BufferGeometry().setFromPoints(jacketPts);
    const jacketMat = new THREE.LineBasicMaterial({
      color: this.jacketColor, transparent: true, opacity: 0.55,
    });
    const jacket = new THREE.Line(jacketGeo, jacketMat);
    jacket.name = NAMES.jacketLine;
    jacket.userData.componentKey = 'canCable';
    jacket.userData.name = NAMES.jacket;
    jacket.userData.instanceName = NAMES.jacket;
    jacket.userData.isShieldedJacket = true;
    jacket.userData.canLine = 'Koruyucu kılıf';
    this.busGroup.add(jacket);
    this._addClickable(jacket);
    this.shieldedJacket = jacket;

    // 120 Ω sonlandırma direnci: her iki uçta.
    const termMat = new THREE.MeshStandardMaterial({
      color: this.terminationColor, metalness: 0.25, roughness: 0.55,
    });
    const termStart = this._makeTermination(curve, true, termMat);
    const termEnd = this._makeTermination(curve, false, termMat.clone());
    this.busGroup.add(termStart, termEnd);
    this._addClickable(termStart);
    this._addClickable(termEnd);
    this.terminations = [termStart, termEnd];

    // Dal hatları + düğüm işaretçileri.
    this._buildDropsAndNodes(nodes, curveCanH, curveCanL);

    // Darbeler (mesaj çerçeveleri).
    this._buildPulses();

    return this;
  }

  // -- görünürlük ------------------------------------------------------------
  setVisible(visible) { this.group.visible = !!visible; return this; }
  isVisible() { return this.group.visible; }

  // -- hız / darbe ayarları --------------------------------------------------
  setSpeed(speed) { const v = Number(speed); this.speed = Number.isFinite(v) ? v : 0; return this; }
  setPulseSpeed(speed) { return this.setSpeed(speed); }
  getSpeed() { return this.speed; }
  get pulseSpeed() { return this.speed; }
  set pulseSpeed(v) { this.setSpeed(v); }

  setPulseCount(count) {
    const n = Number.isFinite(count) ? count : 0;
    this.pulseCount = clamp(Math.floor(n), 0, 256);
    if (this.curve) this._buildPulses();
    return this;
  }

  setDataColor(color) { this.dataColor = color; if (this.curve) this._buildPulses(); return this; }
  setArbitrationColor(color) { this.arbitrationColor = color; if (this.curve) this._buildPulses(); return this; }

  // -- animasyon -------------------------------------------------------------
  /**
   * Darbeleri omurga boyunca ilerlet.
   * @param {number} dt saniye
   */
  update(dt) {
    if (!this.curve || this._pulses.length === 0) return this;
    let step = Number(dt);
    if (!Number.isFinite(step)) step = 0;
    const speed = Number.isFinite(this.speed) ? this.speed : 0;
    const curve = this.curve;
    for (let i = 0; i < this._pulses.length; i++) {
      const p = this._pulses[i];
      p.t = wrap01(p.t + step * speed);
      curve.getPointAt(p.t, this._tmp);
      p.mesh.position.copy(this._tmp);
    }
    return this;
  }

  // -- temizlik --------------------------------------------------------------
  dispose() {
    this._clearBuilt();
    if (this.scene && this.scene.remove) this.scene.remove(this.group);
    this.scene = null;
    this.clickables = [];
  }

  // =========================================================================
  // iç yardımcılar
  // =========================================================================
  _segmentCount(curve) {
    let length = 0;
    try { length = curve.getLength(); } catch { length = 0; }
    if (!Number.isFinite(length) || length <= 0) return this.minSegments;
    const s = Math.ceil(length / Math.max(1e-4, this.segmentLength));
    return clamp(s, this.minSegments, this.maxSegments);
  }

  _makeTube(curve, segments, radius, material, name, parent) {
    const geo = new THREE.TubeGeometry(
      curve,
      Math.max(1, segments | 0),
      radius,
      Math.max(3, this.radialSegments | 0),
      false,
    );
    const m = new THREE.Mesh(geo, material);
    m.name = name;
    m.userData.componentKey = 'canCable';
    m.userData.name = name;
    m.userData.instanceName = name;
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    this._addClickable(m);
    return m;
  }

  _makeTermination(curve, atStart, material) {
    const u = atStart ? 0 : 1;
    const point = curve.getPointAt(u, new THREE.Vector3());
    const tangent = curve.getTangentAt(u, new THREE.Vector3());
    if (tangent.lengthSq() < 1e-12) tangent.copy(UNIT_Y); else tangent.normalize();
    const outward = atStart ? tangent.clone().negate() : tangent.clone();

    const len = Math.max(1e-4, this.terminationLength);
    const wid = Math.max(1e-4, this.terminationWidth);
    const box = new THREE.Mesh(new THREE.BoxGeometry(len, wid, wid), material);
    const name = atStart ? NAMES.terminationStart : NAMES.terminationEnd;
    box.name = name;
    box.position.copy(point);
    box.quaternion.setFromUnitVectors(UNIT_X, outward);
    box.userData.componentKey = 'canCable';
    box.userData.name = name;
    box.userData.instanceName = name;
    box.userData.isTermination = true;
    box.userData.terminationOhm = this.terminationOhm;
    box.userData.terminationEnd = atStart ? 'start' : 'end';
    box.userData.resistanceOhm = this.terminationOhm;
    box.castShadow = true;
    box.receiveShadow = true;
    return box;
  }

  _buildDropsAndNodes(nodes, curveCanH, curveCanL) {
    const dropMat = new THREE.MeshStandardMaterial({
      color: this.dropColor, metalness: 0.2, roughness: 0.6,
    });
    const size = Math.max(1e-4, this.nodeMarkerSize);

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const pos = node.position.clone();

      // dal hattı: düğümden en yakın CAN iletkenine ince tüp
      const h = nearestOnCurve(curveCanH, pos);
      const l = nearestOnCurve(curveCanL, pos);
      const target = h.distance <= l.distance ? h : l;
      const targetCanLine = h.distance <= l.distance ? 'CAN_H' : 'CAN_L';

      const from = pos.clone();
      const to = target.point.clone();
      // sıfır uzunluklu dal hattını önle
      if (from.distanceToSquared(to) < 1e-10) {
        to.add(new THREE.Vector3(0, 0, this.dropRadius * 2));
      }
      const dropCurve = new THREE.CatmullRomCurve3([from, to], false, 'centripetal', 0.5);
      const dropGeo = new THREE.TubeGeometry(dropCurve, 4, Math.max(1e-4, this.dropRadius), 6, false);
      const drop = new THREE.Mesh(dropGeo, dropMat);
      const dropName = `${NAMES.drop} · ${node.name}`;
      drop.name = dropName;
      drop.userData.componentKey = 'canCable';
      drop.userData.name = dropName;
      drop.userData.instanceName = dropName;
      drop.userData.connectedTo = targetCanLine;
      drop.userData.nodeName = node.name;
      drop.userData.isDropStub = true;
      drop.castShadow = true;
      this.busGroup.add(drop);
      this._addClickable(drop);

      // düğüm işaretçisi: küçük kutu
      const main = isMainRole(node.role);
      const markerMat = new THREE.MeshStandardMaterial({
        color: main ? this.mainNodeColor : this.nodeColor,
        metalness: 0.4, roughness: 0.45,
        emissive: main ? new THREE.Color(this.mainNodeColor) : new THREE.Color(this.nodeColor),
        emissiveIntensity: 0.12,
      });
      const marker = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), markerMat);
      marker.name = node.name || NAMES.node;
      marker.position.copy(pos);
      marker.userData.componentKey = 'canNode';
      marker.userData.name = node.name || NAMES.node;
      marker.userData.instanceName = node.name || NAMES.node;
      marker.userData.key = node.key || 'canNode';
      marker.userData.role = node.role || '';
      marker.userData.isMainController = main;
      marker.userData.nodeIndex = i;
      marker.castShadow = true;
      marker.receiveShadow = true;
      this.nodeGroup.add(marker);
      this._addClickable(marker);
    }
  }

  _buildPulses() {
    this._clearPulses();
    if (!this.curve) return;
    const count = clamp(this.pulseCount | 0, 0, 256);
    if (count <= 0) return;

    const radius = Math.max(1e-4, this.pulseRadius);
    this._pulseGeo = new THREE.SphereGeometry(radius, 12, 10);

    for (let i = 0; i < count; i++) {
      const arbitration = (i % 2) === 1;
      const color = arbitration ? this.arbitrationColor : this.dataColor;
      const name = arbitration ? NAMES.pulseArbitration : NAMES.pulseData;

      const pulseMat = new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0.95, depthWrite: false,
      });
      const mesh = new THREE.Mesh(this._pulseGeo, pulseMat);
      mesh.name = name;
      mesh.userData.name = name;
      mesh.userData.isPulse = true;
      mesh.userData.pulseKind = arbitration ? 'arbitration' : 'data';
      mesh.renderOrder = 999;
      mesh.frustumCulled = false;

      // parlama halesi
      const haloMat = new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0.25, depthWrite: false,
      });
      const halo = new THREE.Mesh(this._pulseGeo, haloMat);
      halo.scale.setScalar(2.2);
      halo.renderOrder = 998;
      halo.frustumCulled = false;
      mesh.add(halo);

      // darbeler tıklanabilir değil; raycast'i kapat
      mesh.raycast = NOOP_RAYCAST;
      halo.raycast = NOOP_RAYCAST;

      const t = i / count;
      mesh.position.copy(this.curve.getPointAt(wrap01(t), new THREE.Vector3()));
      this.pulseGroup.add(mesh);
      this._pulses.push({ mesh, t, kind: arbitration ? 'arbitration' : 'data' });
    }
  }

  _clearPulses() {
    clearGroup(this.pulseGroup);
    if (this._pulseGeo) { this._pulseGeo.dispose(); this._pulseGeo = null; }
    this._pulses = [];
  }

  _addClickable(obj) { if (obj) this.clickables.push(obj); }

  _clearBuilt() {
    clearGroup(this.busGroup);
    clearGroup(this.nodeGroup);
    this._clearPulses();
    this.clickables = [];
    this._addClickable(this.group);
    this.curve = null;
    this.backboneCurve = null;
    this.curveCanH = null;
    this.curveCanL = null;
    this.curveJacket = null;
    this.terminations = [];
    this.shieldedJacket = null;
  }
}

export default CanBus;
