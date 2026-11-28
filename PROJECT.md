# insansirobotsimulator — Proje Dosyası

## 🎯 Amacımız ne?

İnsanlara **insansı robot (humanoid) bileşenlerini** 3B olarak gösteren, her parçanın
**üzerine tıklanınca ne işe yaradığını + teknik detaylarını** açıklayan, **insan anatomisi
tarzı** bir 3D simülatör hazırlamak.

Özellikle istenenler:

- **Eklemler (joints)** — revolute eklem, eksen, ROM (hareket açıklığı), insan anatomi karşılığı.
- **Motor** — BLDC/PMSM; stator, rotor, mil; Kt, KV, nominal/peak tork, akım, hız, pole-pair.
- **Redüktör** — özellikle **sikloidal (cycloidal) reducer**; sabit pim halkası, sikloidal disk,
  eksantrik, çıkış pimleri; **tipik indirgeme oranı ~50:1** (aralık ~15:1–100:1; harmonic ~100:1).
- **Sürücü (driver)** — FOC motor sürücü kartı; 3-faz, current/torque kontrol, CAN arayüzü.
- **Encoder** — mutlak magnetik encoder; bit; protokol (SPI/SSI/BiSS-C/ABZ); motor vs çıkış.
- **Tork konvertörü** — hidrokinetik tork konvertörü + insansı robotlarda tork dönüşümü/tork sensörü açıklaması.
- **Fren** — sürücüsüz (spring-applied) elektrikle çözümlenen **holding fren**.
- **CAN iletişimi** — CAN 2.0A/2.0B, CAN FD, CANopen; CAN_H/CAN_L, 120Ω sonlandırma, düğüm, mesaj.
- **Kameralar** — stereo RGB, derinlik (depth), **LiDAR**, IMU; örnek ürün spec'leri (tipik; datasheet doğrula).
- **Kontrolcüler** — ana SoC + safety MCU; gerçek zamanlı servo döngüsü; CAN/EtherCAT master.
- **Kablolar** — güç, CAN çifti, 3-faz motor, encoder, konnektör, shield, bend-radius, harness.
- **Mümkün olduğu kadar çok 3B detay.**

Çoklu-ajan (multi-agent) çalışma: **orkestratör** + paralel alt-ajanlar; bitince **git push**.

---

## ✅ Ne yapıldı? (Şu ana kadar)

**Proje iskeleti (orkestratör):**

- Vite + Three.js (r187) + vanilla ES module; TypeScript yok; harici 3B asset yok.
- `index.html`, `package.json` (scripts: `dev/build/preview`, `type: module`), `.gitignore`, `README.md`, `PROJECT.md`.
- **Git repo** `main` dalı, remote `origin = https://github.com/iskenderozkul/insansirobotsimulator.git`. (Push son adımda.)

**Sahne / mimari:**

- `src/scene.js` — `WebGLRenderer` + `CSS2DRenderer`, `PerspectiveCamera`, `OrbitControls`, PCFSoft shadow,
  ACES tone mapping, hemisphere + directional (key/rim/fill) ışık, zemin + `GridHelper`, `Raycaster`, resize.
- `src/humanoid.js` — **prosedürel insansı robot**: pelvis, bel, gövde, kafa + sensörler, kollar, bacaklar, eller;
  anatomik iskelet katmanı; **31 revolute eklem**; her eklemde tam aktüatör istifi.
- `src/anatomy.js` — eklem tanımları + **insan anatomi eşlemesi + ROM**; anatomik kemik listesi.
- `src/actuator.js` — **drivetrain istifi** (motor→fren→encoder→tork sensörü→tork konvertörü→sikloidal reducer→çıkış),
  stator/rotor/mıknatıs, **sikloidal disk (loblu extrude)**, sabit pim halkası, eksantrik + rulman, çıkış pimleri,
  contalar, FOC sürücü PCB + MOSFET + MCU + konnektörler, **kablolar**; **explode (patlatma)** desteği.
- `src/componentTypes.js` — tıklanabilir bileşen anahtarları + kategoriler.
- `src/content/components.js` — **içerik veritabanı** (`COMPONENT_INFO`): her tür için ne işe yarar +
  teknik tablo + örnek ürünler + notlar + anatomi; Türkçe; sayılar **tipik/örnek**.
- `src/canbus.js` — **CAN hattı 3B görselleştirme**: CAN_H/CAN_L ikiz hat, shield, 120Ω sonlandırma,
  düğüm + drop-stub, hareketli mesaj pulsları (data/arbitration), `setVisible/update/setNodes/build`.
- `src/panel.js` — bilgi paneli (`renderPanel`): başlık, kategori, örnek, teknik tablo, notlar, anatomi, aksiyonlar; XSS-safe.
- `src/style.css` — koyu teknik tema; responsive.
- `src/main.js` — **orkestratör**: sahne + olaylar + raycast seçim + Box3Helper vurgu + tooltip +
  katman anahtarları + sidebar + **Eklem Laboratuvarı** + patlatma + kamera odak + CAN güncelleme.

**Özellikler (UI):** 🦴 Anatomi · 🦴 İskelet · 🔌 Kablolar · 📡 CAN · 💥 Patlat · 🎯 Sıfırla · 🔬 Eklem Lab;
sol tık seç, sürükle döndür, tekerlek zoom, sağ tık kaydır, Esc kapat.

**Doğrulama:** `npm run build` başarılı; in-app tarayıcıda sayfa açıldı, **0 konsol hatası**,
31 eklem + **3444 tıklanabilir parça**, panel render + patlatma + Eklem Lab test edildi.

**Çoklu-ajan orkestrasyonu:** orkestratör olarak disjoint dosyalarda 4 paralel `general` alt-ajan koşturuldu:
`src/content/components.js`, `src/panel.js`, `src/style.css`, `src/canbus.js`. Başarısız/hızlı kalan işler
orkestratör tarafından devralınır; proje durdurulmadan tamamlanır.

---

## 📋 Ne yapılacak? (Sıradaki adımlar)

1. `npm run build` ile **doğrulama**; ES modül hatalarını giderme. (Vite build + runtime kontrol.) ✅
2. **Teknik doğruluk geçişi**: sayısal spec'leri "tipik/örnek + datasheet doğrula" notuyla sunmak;
   sikloidal oran formülünü **uydurmadan** anlatmak; CAN/CANopen + örnek ürünleri netleştirmek. ✅
3. **Push**: `git add -A` → `commit` → `git push -u origin main`.
   (Remote ayarlı; **kimlik doğrulama/token yoksa** push başarısız olur → kullanıcıya bildir.)
4. **(İsteğe bağlı geliştirmeler):**
   - Gerçek sikloidal **konjuge profil** (hypocycloid) geometrisi (şu an schematic loblu profil).
   - Eklem **kinematik animasyonu** (ROM içinde hareket), **kas/tendon** katmanı, **dokunsal sensör**.
   - **EtherCAT** hattı + mesaj içeriği örnekleri; **CANopen** PDO/SDO tablosu.
   - Kamera/LiDAR **FOV konisi** görselleştirme; derinlik nokta bulutu; sensör "görüş" modu.
   - **Eklem motor/reducer sürükleyerek** canlı tork/hız hesabı; **Kt·I·R·verim** gösterimi.
   - **English UI** toggle; mobil; screenshot/export.
   - **TR/EN çift dil** içerik; **anatomi ROM** kaynak notu.

---

## 🛠️ Komutlar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/
npm run preview
```

## ⚠️ Teknik doğruluk

Sayılar **tipik/örnektir**; üretici datasheet'i ile doğrulayın. Sensör örnekleri (RealSense D435i,
Livox Mid-360) örnek ürünlerdir. Sikloidal oran ~50:1 insansı eklemlerde **yaygındır**; kesin oran
yapıya bağlıdır. CAN değerleri standart katman bilgisidir; uygulama özelinde doğrulayın.
