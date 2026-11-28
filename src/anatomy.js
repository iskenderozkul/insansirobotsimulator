// İnsan anatomisi eşlemesi + eklem tanımları (Türkçe).
// ROM = Range of Motion (hareket açıklığı). Human = insandaki yaklaşık değer.
// NOT: Sayılar tipik/örnektir; robotun gerçek limitleri üretici verisine bağlıdır.

export const JOINT_DEFS = [];

function def(d) { JOINT_DEFS.push(d); return d; }

// --- Boyun / servikal -------------------------------------------------------
def({ key: 'neckYaw', name: 'Boyun Dönüş', short: 'Boyun (Servikal) · Yaw',
  anatomy: 'Boyun (servikal omurlar C1–C7) · axial rotasyon', axis: 'Y',
  romDeg: [-80, 80], humanRom: '±80° (insanda axial rotasyon ~80°)',
  notes: 'Kafayı sağa/sola döndürür. İnsanda atlas (C1) ile aks (C2) bu hareketi üretir.' });
def({ key: 'neckPitch', name: 'Boyun Eğilme', short: 'Boyun (Servikal) · Pitch',
  anatomy: 'Boyun (servikal) · flexion/extension', axis: 'X',
  romDeg: [-60, 50], humanRom: 'flexion ~50°, extension ~60°',
  notes: 'Kafayı öne (flexion) / arkaya (extension) eğer. Kamera çalışma açısını belirler.' });

// --- Bel / omurga -----------------------------------------------------------
def({ key: 'waist', name: 'Bel Dönüş', short: 'Bel (Bel Omurları) · Yaw',
  anatomy: 'Bel omurları (lumbar L1–L5) + sakral · torsiyon', axis: 'Y',
  romDeg: [-45, 45], humanRom: '±~45° (lomber torsiyon sınırlıdır)',
  notes: 'Gövdeyi döndürür. İnsanda lomber torsiyon sınırlıdır; robotta serbest olabilir.' });

// --- Kol (sağ/sol) ----------------------------------------------------------
function arm(side, sName) {
  const P = side === 'R' ? 'Sağ' : 'Sol';
  def({ key: `${side}ShoulderYaw`, name: `${P} Omuz Dönüş`, short: `${P} Omuz · Yaw`,
    anatomy: `${P} omuz (glenohumeral) · iç/dış rotasyon + scapula`, axis: 'Y',
    romDeg: [-90, 90], humanRom: 'iç/dış rotasyon ±~45–90°',
    notes: 'Kolu uzun eksen etrafında döndürür. İnsanda scapulothoracic eklem de katkı verir.' });
  def({ key: `${side}ShoulderPitch`, name: `${P} Omuz Eğilme`, short: `${P} Omuz · Pitch`,
    anatomy: `${P} omuz (glenohumeral) · flexion/extension`, axis: 'X',
    romDeg: [-30, 180], humanRom: 'flexion ~180°, extension ~60°',
    notes: 'Kolu öne/yukarı kaldırır (flexion) ve geri indirir. Deltoid + biceps bölgesi.' });
  def({ key: `${side}ShoulderRoll`, name: `${P} Omuz Yana Açma`, short: `${P} Omuz · Roll`,
    anatomy: `${P} omuz (glenohumeral) · abduction/adduction`, axis: 'Z',
    romDeg: [-30, 150], humanRom: 'abduction ~180°, adduction ~30°',
    notes: 'Kolu yana açar. İnsanda ~90° scapula katkısıyla 180° abduction.' });
  def({ key: `${side}Elbow`, name: `${P} Dirsek`, short: `${P} Dirsek · Flexion`,
    anatomy: `${P} dirsek (humeroulnar) · flexion/extension`, axis: 'X',
    romDeg: [0, 145], humanRom: 'flexion ~145°, extension 0°',
    notes: 'Ön kolu katlar. Biceps/triceps. İnsanda hiper-ekstansiyon ~0–10°.' });
  def({ key: `${side}ForearmRot`, name: `${P} Ön Kol Dönüş`, short: `${P} Ön Kol · Pronasyon`,
    anatomy: `${P} ön kol · pronasyon/supinasyon (radioulnar)`, axis: 'Y',
    romDeg: [-85, 85], humanRom: 'supination ~85°, pronation ~85°',
    notes: 'Avucu yukarı/aşağı çevirir. İnsanda radius ulna etrafında döner.' });
  def({ key: `${side}WristPitch`, name: `${P} Bilek Eğilme`, short: `${P} Bilek · Pitch`,
    anatomy: `${P} bilek (karpal) · flexion/extension`, axis: 'X',
    romDeg: [-70, 80], humanRom: 'flexion ~80°, extension ~70°',
    notes: 'Bileği eğer. El kavrama ve kuvvet uygulama için kritik.' });
  def({ key: `${side}WristYaw`, name: `${P} Bilek Sapma`, short: `${P} Bilek · Yaw`,
    anatomy: `${P} bilek (karpal) · radial/ulnar deviation`, axis: 'Y',
    romDeg: [-30, 20], humanRom: 'radial ~20°, ulnar ~30°',
    notes: 'Eli yana eğer (radial/ulnar sapma).' });
  def({ key: `${side}WristRoll`, name: `${P} Bilek Dönüş`, short: `${P} Bilek · Roll`,
    anatomy: `${P} bilek · ek robot ekseni (3-DOF bilek)`, axis: 'Z',
    romDeg: [-45, 45], humanRom: 'insanda ayrı eksen yok (pronasyonla birleşik)',
    notes: 'Robotlar için ek 3. bilek ekseni; insanda bu hareket ön kol pronasyonundan gelir.' });
}
arm('R', 'Sağ'); arm('L', 'Sol');

// --- Bacak (sağ/sol) --------------------------------------------------------
function leg(side) {
  const P = side === 'R' ? 'Sağ' : 'Sol';
  def({ key: `${side}HipYaw`, name: `${P} Kalça Dönüş`, short: `${P} Kalça · Yaw`,
    anatomy: `${P} kalça (koksa-femoral) · iç/dış rotasyon`, axis: 'Y',
    romDeg: [-45, 45], humanRom: 'iç/dış rotasyon ±~45°',
    notes: 'Uyluğu uzun eksende döndürür.' });
  def({ key: `${side}HipRoll`, name: `${P} Kalça Yana Açma`, short: `${P} Kalça · Roll`,
    anatomy: `${P} kalça · abduction/adduction`, axis: 'Z',
    romDeg: [-30, 45], humanRom: 'abduction ~45°, adduction ~30°',
    notes: 'Bacağı yana açar/kapatır. Denge (balance) için kritik.' });
  def({ key: `${side}HipPitch`, name: `${P} Kalça Eğilme`, short: `${P} Kalça · Pitch`,
    anatomy: `${P} kalça · flexion/extension`, axis: 'X',
    romDeg: [-30, 120], humanRom: 'flexion ~120°, extension ~30°',
    notes: 'Uyluğu öne/geri kaldırır. Yürüme salınımının ana ekseni.' });
  def({ key: `${side}Knee`, name: `${P} Diz`, short: `${P} Diz · Flexion`,
    anatomy: `${P} diz (tibiofemoral) · flexion/extension`, axis: 'X',
    romDeg: [0, 135], humanRom: 'flexion ~135°, extension 0°',
    notes: 'Alt bacağı katlar. İnsanda tek yönlü; robotlarda hyper-extension kilidi olabilir.' });
  def({ key: `${side}AnklePitch`, name: `${P} Ayak Bileği Eğilme`, short: `${P} Ayak Bileği · Pitch`,
    anatomy: `${P} ayak bileği (talokrural) · dorsiflexion/plantarflexion`, axis: 'X',
    romDeg: [-50, 20], humanRom: 'dorsiflexion ~20°, plantarflexion ~50°',
    notes: 'Ayağı kaldırır/indirir. İtiş (push-off) için plantarflexion.' });
  def({ key: `${side}AnkleRoll`, name: `${P} Ayak Bileği Yana`, short: `${P} Ayak Bileği · Roll`,
    anatomy: `${P} ayak bileği (subtalar) · inversion/eversion`, axis: 'Z',
    romDeg: [-25, 25], humanRom: 'inversion ~20°, eversion ~10°',
    notes: 'Ayağı içe/dışa yatırır. Zemin uyumu + denge.' });
}
leg('R'); leg('L');

// Eklem bul
export function getJoint(key) { return JOINT_DEFS.find((j) => j.key === key); }

// Yapısal anatomik kemikler (iskelet katmanı için)
export const BONES = [
  { key: 'skull', name: 'Kafatası (Skull)', shape: 'sphere' },
  { key: 'cervical', name: 'Servikal Omurlar (C1–C7)', shape: 'stack' },
  { key: 'thoracic', name: 'Torasik Omurlar (T1–T12)', shape: 'stack' },
  { key: 'lumbar', name: 'Lomber Omurlar (L1–L5)', shape: 'stack' },
  { key: 'sacrum', name: 'Sakrum', shape: 'wedge' },
  { key: 'pelvis', name: 'Pelvis (Kalça Kemiği)', shape: 'pelvis' },
  { key: 'clavicle', name: 'Köprücük Kemiği (Clavicle)', shape: 'bar' },
  { key: 'scapula', name: 'Kürek Kemiği (Scapula)', shape: 'triangle' },
  { key: 'humerus', name: 'Humerus (Üst Kol Kemiği)', shape: 'bone' },
  { key: 'radius', name: 'Radius', shape: 'bone' },
  { key: 'ulna', name: 'Ulna', shape: 'bone' },
  { key: 'femur', name: 'Femur (Uyluk Kemiği)', shape: 'bone' },
  { key: 'tibia', name: 'Tibia (İç Baldır Kemiği)', shape: 'bone' },
  { key: 'fibula', name: 'Fibula (Dış Baldır Kemiği)', shape: 'bone' },
  { key: 'patella', name: 'Patella (Diz Kapağı)', shape: 'sphere' },
  { key: 'foot', name: 'Ayak Kemikleri (Tarsal + Metatarsal)', shape: 'foot' },
  { key: 'hand', name: 'El Kemikleri (Karpal + Metakarpal + Falanks)', shape: 'hand' },
];
