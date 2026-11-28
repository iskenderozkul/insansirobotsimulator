// Sahnede tıklanabilir bileşen türleri. Bu anahtarlar iki yerde kullanılır:
//  1) THREE objelerinde: object.userData.componentKey
//  2) İçerik veritabanında: src/content/components.js -> COMPONENT_INFO[key]
export const COMPONENT_TYPES = [
  // Yapısal / anatomik
  'joint',        // eklem (revolute joint, pivot)
  'bone',         // kemik (iskelet elemanı)
  'link',         // bağ (robot link / segment)
  // Aktüatör iç yapısı
  'motor',        // BLDC/PMSM elektrik motor (genel)
  'motorStator',  // stator (durağan sargılı çekirdek)
  'motorRotor',   // rotor (dönen mıknatıs + yataklar)
  'motorShaft',   // motor mili
  'brake',        // sürücüsüz spring-applied holding fren
  'encoder',      // pozisyon sensörü (motor gölgesi / çıkış)
  'torqueSensor', // tork sensörü
  'torqueConverter', // hidrokinetik tork konvertörü
  'reducer',      // indirgeyici (genel; sikloidal)
  'reducerRing',  // sabit pim halkası
  'reducerDisc',  // sikloidal disk
  'reducerPin',   // halka pimi
  'reducerOutputPin', // çıkış pimi / rulman
  'eccentric',    // eksantrik mil + rulman
  'bearing',      // rulman
  'seal',         // conta / sızdırmazlık
  // Elektronik
  'driver',       // motor sürücü (FOC PCB)
  'controller',   // ana kontrolcü / safety MCU
  'canBus',       // CAN hattı
  'canNode',      // CAN düğümü
  'cable',        // kablo
  'powerCable',   // güç kablosu
  'canCable',     // CAN çifti (CAN_H/CAN_L)
  'connector',    // konnektör
  // Sensörler
  'cameraRgb',    // RGB kamera
  'cameraStereo', // stereo kamera çifti
  'depthSensor',  // derinlik sensörü
  'lidar',        // LiDAR
  'imu',          // IMU (ivmeölçer + jiroskop)
  'microphone',   // mikrofon (opsiyonel)
  // El
  'hand',         // el
  'finger',       // parmak
];

// Kategori etiketleri (arayüz için)
export const CATEGORY_LABELS = {
  structure: 'Yapı / Anatomi',
  actuator: 'Aktüatör',
  reducer: 'Redüktör',
  electronic: 'Elektronik',
  comm: 'İletişim',
  sensor: 'Sensör',
  hand: 'El',
};

// Hangi kategoriye ait
export const COMPONENT_CATEGORY = {
  joint: 'structure', bone: 'structure', link: 'structure',
  motor: 'actuator', motorStator: 'actuator', motorRotor: 'actuator',
  motorShaft: 'actuator', brake: 'actuator', encoder: 'actuator',
  torqueSensor: 'actuator', torqueConverter: 'actuator',
  reducer: 'reducer', reducerRing: 'reducer', reducerDisc: 'reducer',
  reducerPin: 'reducer', reducerOutputPin: 'reducer', eccentric: 'reducer',
  bearing: 'reducer', seal: 'reducer',
  driver: 'electronic', controller: 'electronic',
  canBus: 'comm', canNode: 'comm', cable: 'comm', powerCable: 'comm',
  canCable: 'comm', connector: 'comm',
  cameraRgb: 'sensor', cameraStereo: 'sensor', depthSensor: 'sensor',
  lidar: 'sensor', imu: 'sensor', microphone: 'sensor',
  hand: 'hand', finger: 'hand',
};
