import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Aktüatör (eklem sürücüsü) iç yapısı.
// Tek bir revolute eklem için tam "drivetrain" istifi:
//   motor -> fren -> encoder -> tork sensörü -> tork konvertörü -> sikloidal reducer -> çıkış
// Her parça ayrı tıklanabilir THREE mesh olarak döner; patlatma (explode) için
// userData.explodeOffset ve userData.explodeBase saklanır.
// ---------------------------------------------------------------------------

const MAT = {
  housing: new THREE.MeshStandardMaterial({ color: 0x8a94a6, metalness: 0.85, roughness: 0.35 }),
  housingDark: new THREE.MeshStandardMaterial({ color: 0x39414f, metalness: 0.7, roughness: 0.5 }),
  stator: new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 0.6, roughness: 0.45 }), // bakır sargı
  rotor: new THREE.MeshStandardMaterial({ color: 0x5a6577, metalness: 0.9, roughness: 0.3 }),
  magnet: new THREE.MeshStandardMaterial({ color: 0xc0473f, metalness: 0.4, roughness: 0.5 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xd3d9e2, metalness: 1.0, roughness: 0.22 }),
  shaft: new THREE.MeshStandardMaterial({ color: 0xe6ebf2, metalness: 1.0, roughness: 0.18 }),
  pcb: new THREE.MeshStandardMaterial({ color: 0x1f6b3a, metalness: 0.3, roughness: 0.6 }),
  chip: new THREE.MeshStandardMaterial({ color: 0x14181f, metalness: 0.2, roughness: 0.7 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x22262e, metalness: 0.1, roughness: 0.9 }),
  brake: new THREE.MeshStandardMaterial({ color: 0x9c2b2b, metalness: 0.6, roughness: 0.5 }),
  brakePad: new THREE.MeshStandardMaterial({ color: 0x2a2d34, metalness: 0.3, roughness: 0.8 }),
  sensor: new THREE.MeshStandardMaterial({ color: 0x2f6fb0, metalness: 0.5, roughness: 0.4 }),
  converter: new THREE.MeshStandardMaterial({ color: 0x7a4fb0, metalness: 0.6, roughness: 0.4 }),
  connector: new THREE.MeshStandardMaterial({ color: 0xe8c14a, metalness: 0.4, roughness: 0.5 }),
  powerCable: new THREE.MeshStandardMaterial({ color: 0xd23b3b, metalness: 0.2, roughness: 0.7 }),
  powerCableN: new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.2, roughness: 0.7 }),
  canCable: new THREE.MeshStandardMaterial({ color: 0xe8c14a, metalness: 0.3, roughness: 0.6 }),
  canCableL: new THREE.MeshStandardMaterial({ color: 0x3a7bd5, metalness: 0.3, roughness: 0.6 }),
  signalCable: new THREE.MeshStandardMaterial({ color: 0x3aa856, metalness: 0.2, roughness: 0.7 }),
};

function mesh(geometry, material, key, name, parent, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...position);
  m.rotation.set(...rotation);
  m.castShadow = true;
  m.receiveShadow = true;
  m.userData.componentKey = key;
  m.userData.name = name;
  m.userData.instanceName = name;
  parent.add(m);
  return m;
}

// K-loblu kapalı eğri (sikloidal disk schematic profili) -> extrude edilmiş şekil
function lobedShape(lobes, rOuter, rInner, samples = 240) {
  const pts = [];
  const mid = (rOuter + rInner) / 2;
  const amp = (rOuter - rInner) / 2;
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    // yumuşak lob profili (schematic; gerçek konjuge profil sadeleştirilmiş)
    const r = mid + amp * Math.cos(lobes * t);
    pts.push(new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r));
  }
  const shape = new THREE.Shape(pts);
  return shape;
}

function tubeFromPoints(points, radius, material, key, name, parent, closed = false, tubularSegments = 24) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'catmullrom', 0.5);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, 6, closed);
  return mesh(geo, material, key, name, parent);
}

/**
 * Bir revolute eklem için tam aktüatör istifi kurar.
 * @param {object} opts { name, size, ratio, motorRatedTorque, showCables, showConverter }
 * @returns {THREE.Group & {parts: THREE.Object3D[], setExploded(t), update(dt), cables: THREE.Object3D[]}}
 */
export function buildActuator(opts = {}) {
  const {
    name = 'Aktüatör',
    size = 0.05,            // kasa yarıçapı (m)
    ratio = 50,             // sikloidal reducer indirgeme oranı
    showCables = true,
    showConverter = true,
    ringPins = 39,          // sabit halka pim sayısı (tipik Z_ring)
  } = opts;

  const r = size;                 // kasa yarıçapı
  const len = size * 2.2;         // toplam boy
  const group = new THREE.Group();
  group.name = name;
  group.userData.componentKey = 'joint';
  group.userData.isActuator = true;
  group.userData.ratio = ratio;

  const parts = [];
  const cables = [];
  const P = (geo, mat, key, pname, pos, rot, explode) => {
    const m = mesh(geo, mat, key, pname, group, pos, rot);
    m.userData.explodeBase = m.position.clone();
    m.userData.explodeOffset = (explode || new THREE.Vector3()).clone();
    parts.push(m);
    return m;
  };

  // ---- Kasa (housing) ----------------------------------------------------
  P(new THREE.CylinderGeometry(r, r, len, 40, 1, true), MAT.housingDark, 'reducer',
    `${name} · reducer kasası`, [0, 0, 0], [0, 0, 0], new THREE.Vector3(0, 0, 0));
  // kasa kapakları
  P(new THREE.CylinderGeometry(r, r, len * 0.08, 40), MAT.housing, 'reducer',
    `${name} · kasa kapağı (arka)`, [0, -len / 2, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.5, 0));
  P(new THREE.CylinderGeometry(r, r, len * 0.08, 40), MAT.housing, 'reducer',
    `${name} · kasa kapağı (ön)`, [0, len / 2, 0], [0, 0, 0], new THREE.Vector3(0, len * 0.5, 0));

  // ---- Motor (BLDC/PMSM) -------------------------------------------------
  const motorLen = len * 0.42;
  const motorR = r * 0.62;
  // stator
  P(new THREE.CylinderGeometry(motorR, motorR, motorLen * 0.7, 32), MAT.stator, 'motorStator',
    `${name} · stator (sargılı çekirdek)`, [0, -len * 0.18, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.55, 0));
  // stator slot işaretleri (ince halkalar)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    P(new THREE.BoxGeometry(motorR * 0.12, motorLen * 0.72, motorR * 0.12), MAT.chip,
      'motorStator', `${name} · stator sargı dişi ${i + 1}`,
      [Math.cos(a) * motorR * 0.98, -len * 0.18, Math.sin(a) * motorR * 0.98],
      [0, -a, 0], new THREE.Vector3(Math.cos(a) * r * 0.3, -len * 0.55, Math.sin(a) * r * 0.3));
  }
  // rotor halkası
  P(new THREE.CylinderGeometry(motorR * 0.95, motorR * 0.95, motorLen * 0.5, 32, 1, true), MAT.rotor,
    'motorRotor', `${name} · rotor`, [0, -len * 0.18, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.5, 0));
  // rotor mıknatısları (pole marks)
  const polePairs = 7;
  for (let i = 0; i < polePairs * 2; i++) {
    const a = (i / (polePairs * 2)) * Math.PI * 2;
    P(new THREE.BoxGeometry(motorR * 0.12, motorLen * 0.52, motorR * 0.12), i % 2 ? MAT.magnet : MAT.chip,
      'motorRotor', `${name} · rotor mıknatısı ${i + 1}`,
      [Math.cos(a) * motorR * 1.0, -len * 0.18, Math.sin(a) * motorR * 1.0],
      [0, -a, 0], new THREE.Vector3(Math.cos(a) * r * 0.25, -len * 0.5, Math.sin(a) * r * 0.25));
  }
  // motor kasası
  P(new THREE.CylinderGeometry(motorR * 1.12, motorR * 1.12, motorLen, 32), MAT.housing, 'motor',
    `${name} · motor kasası (BLDC/PMSM)`, [0, -len * 0.18, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.62, 0));
  // motor mili
  P(new THREE.CylinderGeometry(r * 0.12, r * 0.12, len * 0.5, 16), MAT.shaft, 'motorShaft',
    `${name} · motor mili`, [0, -len * 0.02, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.1, 0));

  // ---- Motor freni (spring-applied holding brake) -----------------------
  P(new THREE.CylinderGeometry(motorR * 1.15, motorR * 1.15, len * 0.06, 32), MAT.brake, 'brake',
    `${name} · sürücüsüz holding fren`, [0, -len * 0.42, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.75, 0));
  P(new THREE.CylinderGeometry(motorR * 0.9, motorR * 0.9, len * 0.02, 24), MAT.brakePad, 'brake',
    `${name} · fren balatası`, [0, -len * 0.45, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.8, 0));

  // ---- Motor gölgesi encoder --------------------------------------------
  P(new THREE.CylinderGeometry(motorR * 0.5, motorR * 0.5, len * 0.05, 24), MAT.sensor, 'encoder',
    `${name} · motor encoder (mutlak magnetik)`, [0, -len * 0.44, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.9, 0));
  P(new THREE.CylinderGeometry(r * 0.14, r * 0.14, len * 0.03, 16), MAT.steel, 'encoder',
    `${name} · encoder magnetik dişli`, [0, -len * 0.46, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.95, 0));

  // ---- Tork konvertörü ---------------------------------------------------
  if (showConverter) {
    P(new THREE.CylinderGeometry(r * 0.45, r * 0.45, len * 0.12, 24), MAT.converter, 'torqueConverter',
      `${name} · tork konvertörü`, [0, -len * 0.06, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.05, r * 0.9));
  }

  // ---- Sikloidal reducer -------------------------------------------------
  const redR = r * 0.95;
  const redLen = len * 0.22;
  const redY = len * 0.18;
  const discLobes = ringPins - 1;
  // sabit pim halkası (ring gear pins)
  const ringPinCount = ringPins;
  for (let i = 0; i < ringPinCount; i++) {
    const a = (i / ringPinCount) * Math.PI * 2;
    P(new THREE.CylinderGeometry(redR * 0.06, redR * 0.06, redLen, 8), MAT.steel, 'reducerPin',
      `${name} · halka pimi ${i + 1}/${ringPinCount}`,
      [Math.cos(a) * redR * 0.97, redY, Math.sin(a) * redR * 0.97],
      [0, 0, 0], new THREE.Vector3(Math.cos(a) * r * 0.5, redY, Math.sin(a) * r * 0.5));
  }
  // sabit halka tabanı
  P(new THREE.TorusGeometry(redR * 0.97, redR * 0.05, 8, 48), MAT.steel, 'reducerRing',
    `${name} · sabit pim halkası`, [0, redY, 0], [Math.PI / 2, 0, 0], new THREE.Vector3(0, redY, -r * 0.4));
  // sikloidal disk (lobed extrude, schematic)
  const discShape = lobedShape(discLobes, redR * 0.9, redR * 0.72);
  const discGeo = new THREE.ExtrudeGeometry(discShape, { depth: redLen * 0.6, bevelEnabled: true, bevelThickness: redLen * 0.03, bevelSize: redLen * 0.03, bevelSegments: 1, curveSegments: 48 });
  discGeo.translate(0, 0, -redLen * 0.3);
  // disk XZ düzleminde: extrude Z'de; döndür
  const discMesh = P(discGeo, MAT.rotor, 'reducerDisc', `${name} · sikloidal disk (${discLobes} lob)`,
    [redR * 0.12, redY, 0], [Math.PI / 2, 0, 0], new THREE.Vector3(redR * 0.6, redY, 0)); // eksantrik kayma
  // eksantrik mil
  P(new THREE.CylinderGeometry(redR * 0.14, redR * 0.14, redLen * 1.3, 16), MAT.shaft, 'eccentric',
    `${name} · eksantrik mil`, [0, redY, 0], [0, 0, 0], new THREE.Vector3(0, redY + len * 0.3, 0));
  P(new THREE.TorusGeometry(redR * 0.16, redR * 0.05, 8, 24), MAT.steel, 'bearing',
    `${name} · eksantrik rulmanı`, [redR * 0.12, redY, 0], [Math.PI / 2, 0, 0], new THREE.Vector3(redR * 0.4, redY, 0));
  // çıkış pimleri
  const outPins = 6;
  for (let i = 0; i < outPins; i++) {
    const a = (i / outPins) * Math.PI * 2;
    P(new THREE.CylinderGeometry(redR * 0.07, redR * 0.07, redLen * 1.1, 8), MAT.shaft, 'reducerOutputPin',
      `${name} · çıkış pimi ${i + 1}/${outPins}`,
      [Math.cos(a) * redR * 0.4, redY + redLen * 0.5, Math.sin(a) * redR * 0.4],
      [0, 0, 0], new THREE.Vector3(Math.cos(a) * r * 0.3, redY + redLen * 0.8, Math.sin(a) * r * 0.3));
  }
  // çıkış flanşı + tork sensörü + çıkış rulmanı + conta
  P(new THREE.CylinderGeometry(r * 0.85, r * 0.85, len * 0.05, 32), MAT.housing, 'reducer',
    `${name} · çıkış flanşı`, [0, len * 0.45, 0], [0, 0, 0], new THREE.Vector3(0, len * 0.55, 0));
  P(new THREE.TorusGeometry(r * 0.55, r * 0.04, 8, 32), MAT.sensor, 'torqueSensor',
    `${name} · tork sensörü (çıkış mili)`, [0, len * 0.42, 0], [Math.PI / 2, 0, 0], new THREE.Vector3(0, len * 0.5, r * 0.4));
  P(new THREE.TorusGeometry(r * 0.5, r * 0.05, 8, 32), MAT.steel, 'bearing',
    `${name} · çıkış rulmanı`, [0, len * 0.4, 0], [Math.PI / 2, 0, 0], new THREE.Vector3(0, len * 0.45, 0));
  P(new THREE.TorusGeometry(r * 0.98, r * 0.03, 8, 40), MAT.rubber, 'seal',
    `${name} · conta (seal)`, [0, len * 0.49, 0], [Math.PI / 2, 0, 0], new THREE.Vector3(0, len * 0.6, 0));
  // çıkış mili
  P(new THREE.CylinderGeometry(r * 0.2, r * 0.2, len * 0.18, 16), MAT.shaft, 'motorShaft',
    `${name} · çıkış mili`, [0, len * 0.55, 0], [0, 0, 0], new THREE.Vector3(0, len * 0.75, 0));

  // ---- Motor sürücüsü (FOC driver PCB) ----------------------------------
  const pcbY = -len * 0.5 - r * 0.25;
  P(new THREE.BoxGeometry(r * 1.5, r * 0.06, r * 1.2), MAT.pcb, 'driver',
    `${name} · FOC sürücü kartı`, [0, pcbY, 0], [0, 0, 0], new THREE.Vector3(0, -len * 0.3, r * 1.3));
  P(new THREE.BoxGeometry(r * 0.3, r * 0.08, r * 0.3), MAT.chip, 'driver',
    `${name} · güç MOSFET`, [r * 0.45, pcbY + r * 0.07, r * 0.3], [0, 0, 0], new THREE.Vector3(0, -len * 0.3, r * 1.4));
  P(new THREE.BoxGeometry(r * 0.25, r * 0.07, r * 0.25), MAT.chip, 'driver',
    `${name} · MCU (kontrol)`, [-r * 0.4, pcbY + r * 0.07, -r * 0.25], [0, 0, 0], new THREE.Vector3(0, -len * 0.3, r * 1.4));
  // konnektörler
  P(new THREE.BoxGeometry(r * 0.3, r * 0.12, r * 0.18), MAT.connector, 'connector',
    `${name} · konnektör (güç)`, [r * 0.9, pcbY, r * 0.3], [0, 0, 0], new THREE.Vector3(r * 0.6, -len * 0.3, r * 1.5));
  P(new THREE.BoxGeometry(r * 0.3, r * 0.12, r * 0.18), MAT.connector, 'connector',
    `${name} · konnektör (CAN)`, [r * 0.9, pcbY, -r * 0.3], [0, 0, 0], new THREE.Vector3(r * 0.6, -len * 0.3, r * 1.5));
  P(new THREE.BoxGeometry(r * 0.3, r * 0.12, r * 0.18), MAT.connector, 'connector',
    `${name} · konnektör (motor fazı)`, [-r * 0.9, pcbY, 0], [0, 0, 0], new THREE.Vector3(-r * 0.6, -len * 0.3, r * 1.5));

  // ---- Kablolar ----------------------------------------------------------
  if (showCables) {
    // güç (+ / -)
    const pwrA = tubeFromPoints([
      new THREE.Vector3(r * 0.9, pcbY, r * 0.3), new THREE.Vector3(r * 1.3, pcbY - r * 0.2, r * 0.6),
      new THREE.Vector3(r * 1.5, -len * 0.2, r * 0.4), new THREE.Vector3(r * 1.1, -len * 0.18, 0),
    ], r * 0.025, MAT.powerCable, 'powerCable', `${name} · güç kablosu (+)`, group);
    const pwrB = tubeFromPoints([
      new THREE.Vector3(r * 0.9, pcbY, r * 0.3), new THREE.Vector3(r * 1.25, pcbY - r * 0.25, r * 0.55),
      new THREE.Vector3(r * 1.45, -len * 0.22, r * 0.35), new THREE.Vector3(r * 1.1, -len * 0.18, r * 0.08),
    ], r * 0.025, MAT.powerCableN, 'powerCable', `${name} · güç kablosu (−)`, group);
    // CAN çifti
    const canA = tubeFromPoints([
      new THREE.Vector3(r * 0.9, pcbY, -r * 0.3), new THREE.Vector3(r * 1.3, pcbY - r * 0.2, -r * 0.6),
      new THREE.Vector3(r * 1.5, 0, -r * 0.5), new THREE.Vector3(r * 1.2, len * 0.2, -r * 0.3),
    ], r * 0.02, MAT.canCable, 'canCable', `${name} · CAN_H`, group);
    const canB = tubeFromPoints([
      new THREE.Vector3(r * 0.9, pcbY, -r * 0.3), new THREE.Vector3(r * 1.25, pcbY - r * 0.25, -r * 0.55),
      new THREE.Vector3(r * 1.45, 0, -r * 0.45), new THREE.Vector3(r * 1.2, len * 0.2, -r * 0.25),
    ], r * 0.02, MAT.canCableL, 'canCable', `${name} · CAN_L`, group);
    // motor faz kablosu
    const phase = tubeFromPoints([
      new THREE.Vector3(-r * 0.9, pcbY, 0), new THREE.Vector3(-r * 0.7, -len * 0.18, 0),
      new THREE.Vector3(-r * 0.3, -len * 0.18, 0), new THREE.Vector3(0, -len * 0.18, 0),
    ], r * 0.02, MAT.signalCable, 'cable', `${name} · motor faz kablosu (3-faz)`, group);
    // encoder sinyali
    const enc = tubeFromPoints([
      new THREE.Vector3(-r * 0.5, -len * 0.44, 0), new THREE.Vector3(-r * 0.8, -len * 0.35, r * 0.3),
      new THREE.Vector3(-r * 0.85, pcbY + r * 0.05, r * 0.2), new THREE.Vector3(-r * 0.5, pcbY + r * 0.08, 0),
    ], r * 0.015, MAT.signalCable, 'cable', `${name} · encoder sinyal kablosu`, group);
    [pwrA, pwrB, canA, canB, phase, enc].forEach((c) => {
      c.userData.explodeBase = c.position.clone();
      c.userData.explodeOffset = new THREE.Vector3(0, 0, r);
      parts.push(c); cables.push(c);
    });
  }

  group.userData.parts = parts;
  group.userData.cables = cables;

  let exploded = 0;
  group.setExploded = (t) => {
    exploded = t;
    for (const p of parts) {
      const base = p.userData.explodeBase || p.position;
      const off = p.userData.explodeOffset || new THREE.Vector3();
      p.position.set(base.x + off.x * t, base.y + off.y * t, base.z + off.z * t);
    }
  };
  group.isExploded = () => exploded;
  group.update = () => {};

  return group;
}

export function setCablesVisible(root, visible) {
  root.traverse((o) => {
    if (o.userData && (o.userData.componentKey === 'powerCable' ||
      o.userData.componentKey === 'canCable' || o.userData.componentKey === 'cable' ||
      o.userData.componentKey === 'canBus')) {
      o.visible = visible;
    }
  });
}
