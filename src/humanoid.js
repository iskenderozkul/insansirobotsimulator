import * as THREE from 'three';
import { buildActuator } from './actuator.js';
import { JOINT_DEFS, getJoint, BONES } from './anatomy.js';

// ---------------------------------------------------------------------------
// Prosedürel insansı robot (humanoid) + anatomik iskelet katmanı.
// Her revolute eklem bir pivot THREE.Group + tam aktüatör istifi içerir.
// ---------------------------------------------------------------------------

const ROBOT_MAT = new THREE.MeshStandardMaterial({ color: 0xcfd6e4, metalness: 0.55, roughness: 0.45 });
const ROBOT_ACCENT = new THREE.MeshStandardMaterial({ color: 0x3a6ea5, metalness: 0.5, roughness: 0.4 });
const ROBOT_DARK = new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: 0.6, roughness: 0.5 });
const SENSOR_MAT = new THREE.MeshStandardMaterial({ color: 0x11161f, metalness: 0.3, roughness: 0.6 });
const GLASS_MAT = new THREE.MeshStandardMaterial({ color: 0x0a1420, metalness: 0.9, roughness: 0.1, emissive: 0x05203a, emissiveIntensity: 0.4 });
const BONE_MAT = new THREE.MeshStandardMaterial({ color: 0xf0e9d8, metalness: 0.1, roughness: 0.75, transparent: true, opacity: 0.92 });

function tag(obj, key, name) {
  obj.userData.componentKey = key;
  obj.userData.name = name;
  obj.userData.instanceName = name;
  obj.castShadow = true; obj.receiveShadow = true;
  return obj;
}

export function buildHumanoid() {
  const robot = new THREE.Group();
  robot.name = 'HumanoidRobot';
  const skeleton = new THREE.Group();
  skeleton.name = 'Skeleton';
  skeleton.visible = false;

  const joints = [];         // eklem kayıtları (sidebar için)
  const canNodes = [];       // CAN düğümleri

  // ---- yardımcılar -------------------------------------------------------
  function link(len, rTop, rBot, mat, key, name, parent, pos = [0, 0, 0]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 24), mat);
    m.position.set(...pos);
    tag(m, key, name);
    parent.add(m);
    return m;
  }
  function block(w, h, d, mat, key, name, parent, pos = [0, 0, 0]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(...pos);
    tag(m, key, name);
    parent.add(m);
    return m;
  }

  // revolute eklem + aktüatör
  function makeJoint(key, parent, position, actuatorSize, axis) {
    const info = getJoint(key) || { key, name: key, anatomy: key, axis: axis || 'X', romDeg: [-90, 90] };
    const pivot = new THREE.Group();
    pivot.name = key;
    pivot.position.set(...position);
    tag(pivot, 'joint', info.name);
    pivot.userData.jointKey = key;
    pivot.userData.anatomy = info.anatomy;
    pivot.userData.axis = info.axis;
    pivot.userData.romDeg = info.romDeg;
    parent.add(pivot);

    const act = buildActuator({ name: info.name, size: actuatorSize, ratio: 50 });
    // aktüatörü ekleme noktasına göre konumla (küçük ofset)
    act.position.set(0, 0, 0);
    pivot.add(act);

    const rec = { key, name: info.name, anatomy: info.anatomy, short: info.short || info.name,
      axis: info.axis, romDeg: info.romDeg, humanRom: info.humanRom, pivot, actuator: act };
    joints.push(rec);
    canNodes.push({ name: `${info.name} · sürücü`, position: new THREE.Vector3(), role: 'joint-driver', ref: pivot });
    return pivot;
  }

  // ---- PELVİS + GÖVDE ----------------------------------------------------
  const HIP_Y = 0.95;
  const pelvis = block(0.30, 0.16, 0.22, ROBOT_DARK, 'link', 'Pelvis (kalça bloğu)', robot, [0, HIP_Y, 0]);

  // bel eklemi
  const waistPivot = makeJoint('waist', robot, [0, HIP_Y + 0.08, 0], 0.05, 'Y');
  const torso = new THREE.Group(); waistPivot.add(torso);

  // gövde kabuğu (belden omuza)
  block(0.34, 0.42, 0.22, ROBOT_MAT, 'link', 'Gövde (torso kabuğu)', torso, [0, 0.24, 0]);
  block(0.30, 0.12, 0.20, ROBOT_ACCENT, 'link', 'Göğüs plakası', torso, [0, 0.42, 0.02]);
  // ana kontrolcü
  block(0.20, 0.10, 0.12, ROBOT_DARK, 'controller', 'Ana Kontrolcü (SoC + Safety MCU)', torso, [0, 0.26, 0.13]);
  tag(torso, 'link', 'Gövde');
  // CAN omurga (gövde içi)
  const canSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0xe8c14a, metalness: 0.3, roughness: 0.6 }));
  canSpine.position.set(0.12, 0.24, -0.06); tag(canSpine, 'canBus', 'CAN omurgası (gövde)'); torso.add(canSpine);

  // ---- OMUZLAR + KOLLAR --------------------------------------------------
  const SHOULDER_Y = 0.44;
  const SHOULDER_X = 0.20;
  buildArm('R', +1, torso, SHOULDER_X, SHOULDER_Y);
  buildArm('L', -1, torso, SHOULDER_X, SHOULDER_Y);

  function buildArm(side, s, parent, sx, sy) {
    const P = side === 'R' ? 'Sağ' : 'Sol';
    // köprücük + scapula işaretleri
    block(0.14, 0.03, 0.03, ROBOT_DARK, 'bone', `${P} Köprücük Kemiği`, parent, [s * sx * 0.5, sy + 0.02, 0.02]);
    // omuz yaw
    const shYaw = makeJoint(`${side}ShoulderYaw`, parent, [s * sx, sy, 0], 0.045, 'Y');
    const shPitch = makeJoint(`${side}ShoulderPitch`, shYaw, [0, 0, 0], 0.045, 'X');
    const shRoll = makeJoint(`${side}ShoulderRoll`, shPitch, [0, 0, 0], 0.045, 'Z');
    // üst kol
    const upperArm = new THREE.Group(); shRoll.add(upperArm);
    const UA = 0.28;
    link(UA, 0.045, 0.04, ROBOT_MAT, 'link', `${P} Üst Kol (humerus link)`, upperArm, [0, -UA / 2, 0]);
    // dirsek
    const elbow = makeJoint(`${side}Elbow`, upperArm, [0, -UA, 0], 0.04, 'X');
    const forearmRot = makeJoint(`${side}ForearmRot`, elbow, [0, 0, 0], 0.038, 'Y');
    const forearm = new THREE.Group(); forearmRot.add(forearm);
    const FA = 0.26;
    link(FA, 0.04, 0.035, ROBOT_MAT, 'link', `${P} Ön Kol (radius/ulna link)`, forearm, [0, -FA / 2, 0]);
    // bilek 3 DOF
    const wristPitch = makeJoint(`${side}WristPitch`, forearm, [0, -FA, 0], 0.032, 'X');
    const wristYaw = makeJoint(`${side}WristYaw`, wristPitch, [0, 0, 0], 0.032, 'Y');
    const wristRoll = makeJoint(`${side}WristRoll`, wristYaw, [0, 0, 0], 0.032, 'Z');
    buildHand(side, s, wristRoll);
  }

  function buildHand(side, s, parent) {
    const P = side === 'R' ? 'Sağ' : 'Sol';
    const hand = new THREE.Group(); parent.add(hand);
    block(0.05, 0.10, 0.04, ROBOT_DARK, 'hand', `${P} El (hand)`, hand, [0, -0.06, 0]);
    // parmaklar
    const fingerNames = ['Başparmak', 'İşaret', 'Orta', 'Yüzük', 'Serçe'];
    for (let i = 0; i < 5; i++) {
      const fx = (i - 2) * 0.012;
      const len = i === 0 ? 0.05 : 0.07;
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, len, 8), ROBOT_MAT);
      f.position.set(fx, -0.12 - len / 2, i === 0 ? 0.02 : 0);
      if (i === 0) f.rotation.z = s * 0.6;
      tag(f, 'finger', `${P} ${fingerNames[i]} Parmağı`);
      f.userData.jointKey = null;
      hand.add(f);
    }
  }

  // ---- BACAKLAR ----------------------------------------------------------
  buildLeg('R', +1, robot, HIP_Y);
  buildLeg('L', -1, robot, HIP_Y);

  function buildLeg(side, s, parent, hipY) {
    const P = side === 'R' ? 'Sağ' : 'Sol';
    const hipX = 0.11 * s;
    const hipYaw = makeJoint(`${side}HipYaw`, parent, [hipX, hipY, 0], 0.05, 'Y');
    const hipRoll = makeJoint(`${side}HipRoll`, hipYaw, [0, 0, 0], 0.05, 'Z');
    const hipPitch = makeJoint(`${side}HipPitch`, hipRoll, [0, 0, 0], 0.05, 'X');
    const thigh = new THREE.Group(); hipPitch.add(thigh);
    const TH = 0.42;
    link(TH, 0.055, 0.05, ROBOT_MAT, 'link', `${P} Uyluk (femur link)`, thigh, [0, -TH / 2, 0]);
    // diz
    const knee = makeJoint(`${side}Knee`, thigh, [0, -TH, 0], 0.05, 'X');
    const shin = new THREE.Group(); knee.add(shin);
    const SH = 0.42;
    link(SH, 0.05, 0.045, ROBOT_MAT, 'link', `${P} Baldır (tibia link)`, shin, [0, -SH / 2, 0]);
    // patella işareti
    const pat = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), ROBOT_DARK);
    pat.position.set(0, 0.02, 0.05); tag(pat, 'bone', `${P} Patella (diz kapağı)`); knee.add(pat);
    // ayak bileği 2 DOF
    const anklePitch = makeJoint(`${side}AnklePitch`, shin, [0, -SH, 0], 0.04, 'X');
    const ankleRoll = makeJoint(`${side}AnkleRoll`, anklePitch, [0, 0, 0], 0.04, 'Z');
    // ayak
    const foot = new THREE.Group(); ankleRoll.add(foot);
    block(0.10, 0.05, 0.24, ROBOT_DARK, 'link', `${P} Ayak`, foot, [0, -0.03, 0.06]);
  }

  // ---- KAFA + SENSÖRLER --------------------------------------------------
  const neckYaw = makeJoint('neckYaw', torso, [0, 0.50, 0], 0.035, 'Y');
  const neckPitch = makeJoint('neckPitch', neckYaw, [0, 0, 0], 0.035, 'X');
  const head = new THREE.Group(); neckPitch.add(head);
  const headR = 0.12;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(headR, 24, 24), ROBOT_MAT);
  skull.position.set(0, headR + 0.04, 0); tag(skull, 'link', 'Kafa kabuğu'); head.add(skull);
  // yüz paneli
  block(0.14, 0.06, 0.02, SENSOR_MAT, 'controller', 'Yüz ekranı / HMI', head, [0, headR + 0.04, headR * 0.92]);
  // gözler: stereo RGB kamera çifti
  const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 16), GLASS_MAT);
  eyeL.rotation.x = Math.PI / 2; eyeL.position.set(-0.045, headR + 0.05, headR * 0.98);
  tag(eyeL, 'cameraStereo', 'Sol Stereo Kamera (göz)'); head.add(eyeL);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.045; tag(eyeR, 'cameraStereo', 'Sağ Stereo Kamera (göz)'); head.add(eyeR);
  // derinlik sensörü (kafa önü)
  const depth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.02), SENSOR_MAT);
  depth.position.set(0, headR + 0.10, headR * 0.9); tag(depth, 'depthSensor', 'Derinlik Sensörü (Depth)'); head.add(depth);
  // LiDAR (kafa tepesi)
  const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 20), SENSOR_MAT);
  lidar.position.set(0, headR + headR + 0.06, 0); tag(lidar, 'lidar', 'LiDAR (kafa tepesi)'); head.add(lidar);
  // IMU
  const imu = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.02), ROBOT_DARK);
  imu.position.set(0, headR + 0.04, -headR * 0.5); tag(imu, 'imu', 'IMU (ivmeölçer + jiroskop)'); head.add(imu);
  // kulak mikrofonları
  for (const s of [+1, -1]) {
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.015, 12), SENSOR_MAT);
    mic.rotation.z = Math.PI / 2; mic.position.set(s * headR * 1.02, headR + 0.04, 0);
    tag(mic, 'microphone', `Mikrofon (${s > 0 ? 'sağ' : 'sol'})`); head.add(mic);
  }

  // main controller CAN node
  canNodes.unshift({ name: 'Ana Kontrolcü (CAN master)', position: new THREE.Vector3(0, HIP_Y + 0.3, 0.13), role: 'controller', ref: null });

  // ---- İSKELET KATMANI (anatomik, illüstratif) ---------------------------
  buildSkeleton(skeleton, HIP_Y);

  // CAN düğüm dünya pozisyonlarını hesapla (sonra main scene'de update)
  function refreshCanPositions() {
    robot.updateMatrixWorld(true);
    for (const n of canNodes) {
      if (n.ref) {
        n.ref.getWorldPosition(n.position);
      }
    }
  }

  return {
    robot, skeleton, joints, canNodes,
    refreshCanPositions,
    setSkeletonVisible(v) { skeleton.visible = v; },
  };
}

// Basitleştirilmiş anatomik iskelet (illüstratif katman)
function buildSkeleton(group, hipY) {
  const b = (geo, name, pos, rot) => {
    const m = new THREE.Mesh(geo, BONE_MAT);
    m.position.set(...pos); if (rot) m.rotation.set(...rot);
    tag(m, 'bone', name); group.add(m); return m;
  };
  // kafatası
  b(new THREE.SphereGeometry(0.11, 16, 16), 'Kafatası (Skull)', [0, hipY + 0.5 + 0.12, 0]);
  // servikal
  for (let i = 0; i < 7; i++) b(new THREE.CylinderGeometry(0.02, 0.02, 0.025, 8), `Servikal C${i + 1}`, [0, hipY + 0.42 + i * 0.025, 0]);
  // torasik + lomber
  for (let i = 0; i < 12; i++) b(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), `Torasik T${i + 1}`, [0, hipY + 0.18 + i * 0.028, -0.02]);
  for (let i = 0; i < 5; i++) b(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8), `Lomber L${i + 1}`, [0, hipY + 0.02 + i * 0.03, -0.02]);
  // sakrum + pelvis
  b(new THREE.BoxGeometry(0.08, 0.10, 0.05), 'Sakrum', [0, hipY - 0.05, -0.02]);
  b(new THREE.BoxGeometry(0.30, 0.10, 0.18), 'Pelvis (Kalça Kemiği)', [0, hipY, 0]);
  for (const s of [+1, -1]) {
    const P = s > 0 ? 'Sağ' : 'Sol';
    // kol
    b(new THREE.CylinderGeometry(0.025, 0.02, 0.28, 10), `${P} Humerus`, [s * 0.20, hipY + 0.28, 0], [0, 0, s * 0.05]);
    b(new THREE.CylinderGeometry(0.02, 0.018, 0.26, 10), `${P} Radius`, [s * 0.24, hipY + 0.02, 0.02], [0, 0, s * 0.05]);
    b(new THREE.CylinderGeometry(0.02, 0.018, 0.26, 10), `${P} Ulna`, [s * 0.24, hipY + 0.02, -0.02], [0, 0, s * 0.05]);
    b(new THREE.BoxGeometry(0.05, 0.10, 0.03), `${P} El Kemikleri`, [s * 0.26, hipY - 0.13, 0]);
    // kol ucu kürek/köprücük
    b(new THREE.BoxGeometry(0.10, 0.12, 0.02), `${P} Kürek Kemiği (Scapula)`, [s * 0.12, hipY + 0.42, -0.09]);
    b(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), `${P} Köprücük Kemiği`, [s * 0.10, hipY + 0.44, 0.03], [0, 0, Math.PI / 2]);
    // bacak
    b(new THREE.CylinderGeometry(0.04, 0.032, 0.42, 12), `${P} Femur`, [s * 0.11, hipY - 0.24, 0]);
    b(new THREE.SphereGeometry(0.025, 10, 10), `${P} Patella`, [s * 0.11, hipY - 0.45, 0.04]);
    b(new THREE.CylinderGeometry(0.032, 0.025, 0.42, 12), `${P} Tibia`, [s * 0.11, hipY - 0.66, 0.01]);
    b(new THREE.CylinderGeometry(0.015, 0.012, 0.40, 8), `${P} Fibula`, [s * 0.15, hipY - 0.66, -0.01]);
    b(new THREE.BoxGeometry(0.10, 0.05, 0.24), `${P} Ayak Kemikleri`, [s * 0.11, hipY - 0.88, 0.06]);
  }
}
