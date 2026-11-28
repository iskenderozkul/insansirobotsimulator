# insansirobotsimulator

**İnsan anatomisi tarzı 3D insansı robot (humanoid) simülatörü.**
İnsansı robotun bütün bileşenlerini 3B olarak gösterir; **üzerine tıklayınca ne işe yaradığını ve teknik detaylarını** gösterir.

> Web, Vite + Three.js ile sıfırdan prosedürel (kodla üretilmiş) geometriyle kurulmuştur; harici 3B model/asset gerekmez.

---

## Öne çıkanlar

- **Tam vücut insansı robot**, insan anatomisi tarzı isimlendirme (servikal, lomber, pelvis, femur, humerus, omuz/dirsek/bilek/kalça/diz/ayak bileği…).
- **31 revolute eklem**, her biri insan ROM (hareket açıklığı) ile eşleştirilmiş.
- **Her eklem için tam drivetrain istifi** (patlatılabilir / exploded view):
  `BLDC/PMSM motor → spring-applied holding fren → motor encoder → tork sensörü → tork konvertörü → sikloidal (cycloidal) reducer → çıkış`.
- **Sikloidal reducer detayı**: sabit pim halkası, sikloidal disk (loblu profil), eksantrik mil + rulman, çıkış pimleri, contalar, tipik **50:1** indirgeme oranı (insansı eklemlerde yaygın; aralık ~15:1–100:1).
- **Motor iç yapısı**: stator (sargılı çekirdek), rotor (mıknatıslar + pole marks), motor mili.
- **FOC motor sürücü kartı** (PCB + MOSFET + MCU + konnektörler).
- **CAN hattı görselleştirme**: CAN_H/CAN_L ikiz hat, 120Ω sonlandırma, her eklem sürücüsü + ana kontrolcü düğüm, hareketli mesaj pulsları.
- **Kablolar**: güç (+/−), CAN çifti, 3-faz motor, encoder sinyal; konnektörler; aç/kapa.
- **Sensörler**: stereo RGB kamera (gözler), derinlik sensörü, LiDAR, IMU, mikrofon.
- **Anatomi katmanı**, **iskelet katmanı**, **anatomik etiketler**.
- **Eklem Laboratuvarı**: tek eklem patlatılmış ayrıntılı görünüm.
- **Tıkla → bilgi paneli**: ne işe yarar + teknik tablo + örnek ürünler + notlar + anatomi karşılığı + odakla.

## Teknik doğruluk notu

Sayısal değerler **tipik / örnek** olarak sunulur ve üretici datasheet'i ile doğrulanmalıdır. Örneğin:

- **Sikloidal reducer oranı**: insansı eklemlerde yaygın **50:1**; tipik aralık ~15:1–100:1; karşılaştırma harmonic (strain-wave) ~100:1. Kesin oran sabit halka pim sayısı / disk lob sayısı / çıkış pim sayısı yapısına bağlıdır. (Sabit halka N pim, disk N−1 lob sık görülür.)
- **CAN**: klasik CAN 2.0A/2.0B, 11/29-bit ID, 8 bayt, 1 Mbit/s; CAN FD 64 bayt + çift hız; CANopen (CiA 301); 120Ω sonlandırma her iki uç; gölgeli ikiz hat. Bu projede örnek mesajlar/spec'ler açıklamadır.
- **Sensör örnekleri** (örn. RealSense D435i, Livox Mid-360) örnek ürünlerdir; model/versiyona göre değişir.

Detaylı içerik: `src/content/components.js`.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # üretim derlemesi -> dist/
npm run preview
```

## Kontroller

- **Sol tık** bileşen seç · **sürükle** döndür · **tekerlek** zoom · **sağ tık** kaydır · **Esc** seçimi kapat.
- Üst çubuk: 🦴 Anatomi · 🦴 İskelet · 🔌 Kablolar · 📡 CAN · 💥 Patlat · 🎯 Sıfırla · 🔬 Eklem Lab.
- Sol panel: eklem listesi + bileşen türleri. Sağ panel: teknik bilgi.

## Mimari

```
index.html
src/
  main.js            # orkestrasyon (orchestrator): sahne + olaylar + katmanlar + panel
  scene.js           # Three.js renderer + CSS2D + kamera + ışık + raycast
  humanoid.js        # prosedürel insansı robot + anatomik iskelet
  actuator.js        # eklem drivetrain istifi (motor/reducer/encoder/…) + sikloidal disk + explode
  anatomy.js         # eklem tanımları + insan anatomi eşlemesi + ROM
  componentTypes.js  # tıklanabilir bileşen anahtarları + kategoriler
  content/components.js # bileşen içerik veritabanı (ne işe yarar + teknik detay, TR)
  canbus.js          # CAN hattı 3B görselleştirme
  panel.js           # bilgi paneli render
  style.css
```

---

## English

Human-anatomy-style 3D **humanoid robot simulator**. Every component is clickable with a description + technical details. Highlights: full-body humanoid, 31 revolute joints, per-joint drivetrain (BLDC/PMSM motor, spring-applied holding brake, encoder, torque sensor, torque converter, **cycloidal reducer ~50:1**, FOC driver), **CAN bus** visualization, cables, stereo/depth/LiDAR/IMU sensors, anatomy + skeleton layers, exploded **Joint Lab**. Numeric specs are typical/examples — verify with datasheets.

```bash
npm install && npm run dev
```
