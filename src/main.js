import * as THREE from 'three';
import { createScene } from './scene.js';
import { buildHumanoid } from './humanoid.js';
import { buildActuator, setCablesVisible } from './actuator.js';
import { COMPONENT_INFO } from './content/components.js';
import { renderPanel } from './panel.js';
import { CanBus } from './canbus.js';
import { COMPONENT_TYPES, CATEGORY_LABELS, COMPONENT_CATEGORY } from './componentTypes.js';
import { JOINT_DEFS } from './anatomy.js';

// ---------------------------------------------------------------------------
// Orkestrasyon (orchestrator). Sahne + insansı robot + aktüatörler + CAN +
// bilgi paneli + katman anahtarları + Eklem Laboratuvarı.
// ---------------------------------------------------------------------------

const canvas = document.getElementById('scene');
const labelContainer = document.getElementById('labels');
const ctx = createScene(canvas, labelContainer);
const { scene, camera, controls } = ctx;

// --- insansı robot ----------------------------------------------------------
const humanoid = buildHumanoid();
scene.add(humanoid.robot);
scene.add(humanoid.skeleton);

// --- CAN hattı --------------------------------------------------------------
humanoid.refreshCanPositions();
const can = new CanBus(scene);
can.setNodes(humanoid.canNodes.map((n) => ({ name: n.name, position: n.position.clone(), role: n.role })));
can.build();

// --- Eklem Laboratuvarı (standalone patlatılmış aktüatör) -------------------
const lab = new THREE.Group();
lab.name = 'JointLab';
lab.visible = false;
scene.add(lab);
let labActuator = null;
let jointLabOpen = false;

// --- durum ------------------------------------------------------------------
let clickables = [];
let selected = null;
let selectionBox = null;
let cablesVisible = true;
let canVisible = true;
let anatomyVisible = false;
let skeletonVisible = false;
let exploded = false;
let explodeCurrent = 0;
let explodeTarget = 0;
const anatomyLabels = [];

// --- bilgi paneli -----------------------------------------------------------
const panelEl = document.getElementById('infopanel');
const tooltipEl = document.getElementById('tooltip');
const hudEl = document.getElementById('hud-mode');
const statsEl = document.getElementById('stats');

function infoFor(key) {
  return COMPONENT_INFO[key] || COMPONENT_INFO[COMPONENT_CATEGORY[key]] || null;
}

function showPanel(key, instanceName, extraTechnical) {
  const base = infoFor(key) || {};
  const info = { ...base };
  if (extraTechnical && extraTechnical.length) {
    info.technical = [...(base.technical || []), ...extraTechnical];
  }
  renderPanel(panelEl, info, {
    instanceName,
    onClose: clearSelection,
    onFocus: () => { if (selected) focusOn(selected); },
  });
}

function clearSelection() {
  selected = null;
  if (selectionBox) { scene.remove(selectionBox); selectionBox = null; }
  renderPanel(panelEl, null, {});
}

function jointInfo(joint) {
  const base = COMPONENT_INFO.joint || {};
  const tech = [
    { label: 'Eklem anahtarı', value: joint.key },
    { label: 'Anatomik karşılık', value: joint.anatomy },
    { label: 'Eksen', value: `lokal ${joint.axis}` },
    { label: 'ROM (robot, °)', value: `${joint.romDeg[0]} … ${joint.romDeg[1]}` },
  ];
  if (joint.humanRom) tech.push({ label: 'İnsan ROM (yaklaşık)', value: joint.humanRom });
  return { ...base, title: joint.name, anatomy: joint.anatomy, technical: [...(base.technical || []), ...tech] };
}

function selectJoint(joint) {
  select(joint.pivot);
  renderPanel(panelEl, jointInfo(joint), {
    instanceName: `${joint.name} · ${joint.short || ''}`.trim(),
    onClose: clearSelection,
    onFocus: () => focusOn(joint.pivot),
    extraActions: [{ label: '💥 Bu eklemi patlat', onClick: () => toggleExplode(true) }],
  });
}

// --- seçim + vurgulama ------------------------------------------------------
function select(obj) {
  selected = obj;
  if (selectionBox) scene.remove(selectionBox);
  const box = new THREE.Box3().setFromObject(obj);
  if (!box.isEmpty()) {
    selectionBox = new THREE.Box3Helper(box, 0x4fd1ff);
    scene.add(selectionBox);
  }
}

function focusOn(obj) {
  const box = new THREE.Box3().setFromObject(obj);
  if (box.isEmpty()) return;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const dist = Math.max(size.x, size.y, size.z, 0.1) * 2.2 + 0.4;
  const dir = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
  camera.position.copy(center).addScaledVector(dir, dist);
  controls.target.copy(center);
  controls.update();
}

// --- tıklama ----------------------------------------------------------------
function pickableRoot(obj) {
  let o = obj;
  while (o) {
    if (o.userData && o.userData.componentKey) return o;
    o = o.parent;
  }
  return null;
}

function onPointerDown(event) {
  if (event.button !== 0) return;
  ctx.setPointerFromEvent(event);
  const hits = ctx.raycaster.intersectObjects(clickables, false);
  const hit = hits.find((h) => h.object.visible);
  if (!hit) { return; }
  const obj = pickableRoot(hit.object);
  if (!obj) return;
  const key = obj.userData.componentKey;
  const name = obj.userData.name || obj.userData.instanceName || key;

  // eklem pivotu mu?
  if (key === 'joint' && obj.userData.jointKey) {
    const joint = humanoid.joints.find((j) => j.key === obj.userData.jointKey);
    if (joint) { selectJoint(joint); return; }
  }
  select(obj);
  showPanel(key, name);
}

function onPointerMove(event) {
  ctx.setPointerFromEvent(event);
  const hits = ctx.raycaster.intersectObjects(clickables, false);
  const hit = hits.find((h) => h.object.visible);
  if (hit) {
    const obj = pickableRoot(hit.object);
    tooltipEl.textContent = obj ? (obj.userData.name || obj.userData.componentKey) : '';
    tooltipEl.style.left = `${event.clientX + 12}px`;
    tooltipEl.style.top = `${event.clientY + 12}px`;
    tooltipEl.classList.add('visible');
    canvas.style.cursor = 'pointer';
  } else {
    tooltipEl.classList.remove('visible');
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointermove', onPointerMove);

// --- tıklanabilirleri topla -------------------------------------------------
function rebuildClickables() {
  clickables = [];
  const roots = [humanoid.robot, humanoid.skeleton, can.group, lab];
  for (const root of roots) {
    root.traverse((o) => {
      if (o.isMesh && o.userData.componentKey) clickables.push(o);
      else if (!o.isMesh && o.userData.componentKey === 'joint') clickables.push(o);
      else if (!o.isMesh && (o.userData.componentKey === 'canNode' || o.userData.componentKey === 'canBus')) clickables.push(o);
    });
  }
}

// --- anatomi etiketleri -----------------------------------------------------
function buildAnatomyLabels() {
  for (const joint of humanoid.joints) {
    const lbl = ctx.makeLabel(joint.anatomy, 'label anatomy');
    lbl.position.set(0, 0, 0);
    lbl.visible = false;
    joint.pivot.add(lbl);
    anatomyLabels.push(lbl);
  }
  humanoid.skeleton.traverse((o) => {
    if (o.isMesh) {
      const lbl = ctx.makeLabel(o.userData.name || '', 'label anatomy');
      lbl.visible = false;
      o.add(lbl);
      anatomyLabels.push(lbl);
    }
  });
}
function setAnatomyVisible(v) { anatomyVisible = v; for (const l of anatomyLabels) l.visible = v; }

// --- katmanlar --------------------------------------------------------------
function applyExplode(t) {
  for (const j of humanoid.joints) if (j.actuator.setExploded) j.actuator.setExploded(t);
  if (labActuator && labActuator.setExploded) labActuator.setExploded(t);
}

function toggleExplode(v) {
  exploded = v === undefined ? !exploded : v;
  explodeTarget = exploded ? 1 : 0;
  document.getElementById('btn-explode').classList.toggle('active', exploded);
}

function setCables(v) {
  cablesVisible = v;
  setCablesVisible(humanoid.robot, v);
  if (labActuator) setCablesVisible(lab, v);
  document.getElementById('btn-cables').classList.toggle('active', v);
}

// --- Eklem Laboratuvarı -----------------------------------------------------
function toggleJointLab() {
  jointLabOpen = !jointLabOpen;
  lab.visible = jointLabOpen;
  humanoid.robot.visible = !jointLabOpen;
  humanoid.skeleton.visible = !jointLabOpen ? skeletonVisible : false;
  can.setVisible(!jointLabOpen && canVisible);
  document.getElementById('btn-jointlab').classList.toggle('active', jointLabOpen);
  hudEl.textContent = jointLabOpen ? 'Eklem Laboratuvarı · patlatılmış aktüatör' : 'İnsanoid · tam vücut';

  if (jointLabOpen) {
    if (!labActuator) {
      labActuator = buildActuator({ name: 'Eklem Laboratuvarı', size: 0.22, ratio: 50, ringPins: 39 });
      lab.add(labActuator);
      labActuator.setExploded(1);
      setCablesVisible(lab, cablesVisible);
    }
    clearSelection();
    rebuildClickables();
    camera.position.set(0.9, 0.5, 1.1);
    controls.target.set(0, 0, 0);
    controls.update();
    showPanel('reducer', 'Eklem Laboratuvarı · sikloidal aktüatör', [
      { label: 'Görünüm', value: 'Patlatılmış (exploded) drivetrain istifi' },
      { label: 'Sıra', value: 'Motor → Fren → Encoder → Tork sensörü → Tork konvertörü → Sikloidal reducer → Çıkış' },
    ]);
  } else {
    clearSelection();
    rebuildClickables();
    camera.position.set(1.8, 1.5, 2.4);
    controls.target.set(0, 0.9, 0);
    controls.update();
  }
}

// --- UI wiring --------------------------------------------------------------
document.getElementById('btn-anatomy').addEventListener('click', (e) => {
  setAnatomyVisible(!anatomyVisible); e.currentTarget.classList.toggle('active', anatomyVisible);
});
document.getElementById('btn-skeleton').addEventListener('click', (e) => {
  skeletonVisible = !skeletonVisible; humanoid.setSkeletonVisible(skeletonVisible && !jointLabOpen);
  e.currentTarget.classList.toggle('active', skeletonVisible); rebuildClickables();
});
document.getElementById('btn-cables').addEventListener('click', (e) => setCables(!cablesVisible));
document.getElementById('btn-can').addEventListener('click', (e) => {
  canVisible = !canVisible; can.setVisible(canVisible && !jointLabOpen); e.currentTarget.classList.toggle('active', canVisible);
});
document.getElementById('btn-explode').addEventListener('click', () => toggleExplode());
document.getElementById('btn-reset').addEventListener('click', () => {
  clearSelection(); setAnatomyVisible(false); skeletonVisible = false; humanoid.setSkeletonVisible(false);
  document.getElementById('btn-anatomy').classList.remove('active');
  document.getElementById('btn-skeleton').classList.remove('active');
  toggleExplode(false);
  camera.position.set(1.8, 1.5, 2.4); controls.target.set(0, 0.9, 0); controls.update();
});
document.getElementById('btn-jointlab').addEventListener('click', toggleJointLab);
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') clearSelection(); });

// --- sidebar listeleri ------------------------------------------------------
function buildSidebar() {
  const jointList = document.getElementById('joint-list');
  for (const j of humanoid.joints) {
    const item = document.createElement('button');
    item.className = 'list-item';
    item.innerHTML = `<span class="list-label">${j.short || j.name}</span><span class="list-meta">${j.axis}</span>`;
    item.title = j.anatomy;
    item.addEventListener('click', () => { if (jointLabOpen) toggleJointLab(); selectJoint(j); focusOn(j.pivot); });
    jointList.appendChild(item);
  }
  const compList = document.getElementById('component-list');
  for (const key of COMPONENT_TYPES) {
    const info = COMPONENT_INFO[key];
    const cat = COMPONENT_CATEGORY[key];
    const item = document.createElement('button');
    item.className = 'list-item';
    const label = info ? info.title : key;
    item.innerHTML = `<span class="list-label">${label}</span><span class="list-meta">${CATEGORY_LABELS[cat] || cat || ''}</span>`;
    item.addEventListener('click', () => { selected = null; renderPanel(panelEl, infoFor(key), { instanceName: label, onClose: clearSelection }); });
    compList.appendChild(item);
  }
}

// --- başlat -----------------------------------------------------------------
buildAnatomyLabels();
buildSidebar();
setCables(true);
can.setVisible(true);
rebuildClickables();
renderPanel(panelEl, null, {});
statsEl.textContent = `${humanoid.joints.length} eklem · ${clickables.length} tıklanabilir parça · ${JOINT_DEFS.length} tanım`;

const clock = new THREE.Clock();
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  // patlatma yumuşatma
  if (Math.abs(explodeCurrent - explodeTarget) > 0.0005) {
    explodeCurrent += (explodeTarget - explodeCurrent) * Math.min(1, dt * 6);
    applyExplode(explodeCurrent);
  }
  can.update(dt);
  // seçim kutusunu güncelle
  if (selectionBox && selected) { const b = new THREE.Box3().setFromObject(selected); selectionBox.box.copy(b); }
  ctx.render();
  requestAnimationFrame(animate);
}
animate();
