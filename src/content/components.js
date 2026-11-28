// İnsansı robot simülatörü — bileşen bilgi veritabanı.
// Anahtarlar src/componentTypes.js içindeki COMPONENT_TYPES listesiyle birebir eşleşir.
// Tüm metinler Türkçe'dir. Sayısal değerler "tipik/örnek" niteliğindedir;
// kesin değerler için üreticinin güncel datasheet'i kontrol edilmelidir.
// Hiçbir datasheet URL'si uydurulmamıştır; veriler web'den doğrulanmamıştır.

export const COMPONENT_INFO = {
  // ----------------------------- YAPISAL / ANATOMİK -----------------------------

  joint: {
    key: "joint",
    title: "Eklem (Revolute Joint / Dönel Eklem)",
    short: "İki bağı (link/kemik) birbirine bağlayan ve tek bir eksen etrafında sınırlı dönme sağlayan mekanik dönel eklem.",
    category: "structure",
    whatItDoes:
      "İnsansı robotun hareket kabiliyetini sağlayan temel mekanik birimdir; iki katı bağ arasında yalnızca bir eksen etrafında dönmeye (revolute) izin verir ve diğer tüm serbestlikleri kısıtlar. " +
      "Hareket, genellikle içindeki aktüatör (BLDC/PMSM motor + sikloidal/harmonik reducer) tarafından üretilir; eksen, sıfır konum ve yazılım/fiziksel sınırlarla güvenli çalışma aralığı (ROM) tanımlanır. " +
      "İnsan eklemiyle benzerlik kurulur: omuz, dirsek, bilek, kalça, diz, ayak bileği, boyun ve omurga eklemleri; insan genelde çoklu eksenli kombine hareket yaparken robotta her serbestlik ayrı revolute eklemle modellenir. " +
      "Eklem rijitliği, uyumluluk (compliance) ve backlash, hem hassasiyeti hem de güvenli temas davranışını belirler.",
    technical: [
      { label: "Tür", value: "Revolute (dönel); tek eksen; diğer 5 serbestlik kısıtlı (katı bağlantı)." },
      { label: "Eksen (axis)", value: "Dönme ekseni vektörü eklem çerçevesinde tanımlanır (örn. X/Y/Z); joint frame orijini dönme merkezindedir." },
      { label: "Eklem sınırları (joint limits)", value: "Minimum ve maksimum açı (rad/derece); yazılım sınırı + fiziksel mekanik stop; tipik güvenlik payı (margin) bırakılır." },
      { label: "Sıfır konum (zero position)", value: "Referans açı; genelde homing/encoder referansıyla belirlenir; URDF/MJCF'te axis ve origin ile tanımlı." },
      { label: "ROM (Range of Motion)", value: "Toplam hareket aralığı = max − min; robot tasarımı insan ROM'unun alt kümesi olabilir; tipik örnekler anatomy alanında." },
      { label: "Backlash (gecikme / boşluk)", value: "Eklem mekanizmasında dişli reducer ve kaldırım boşluğu; sikloidal ~0.1–0.5° tipik; harmonik ~arc-min tipik; sıfıra yakın = hassas." },
      { label: "Rijitlik (stiffness)", value: "Eklem torsiyonel rijitliği Nm/rad; series-elastic (SEA) ile kasıtlı düşük rijitlik; tipik robot ekleminde yüksek." },
      { label: "Uyumluluk (compliance)", value: "Aktif (yazılım impedans/admitans kontrol) veya pasif (elastik eleman); güvenli insan-robot etkileşimi için temas uyumluluğu." },
      { label: "Backdrive", value: "Dış kuvvetin eklemi geri sürmesi; yüksek reducer oranı backdrive'ı zorlaştırır; güç kesilince düşmeyi önlemek için holding brake." },
      { label: "Holding brake", value: "Spring-applied, electrically-released fren; güç kesilince kapanır; power-off safe; eklem kilidi ve güvenlik." },
    ],
    exampleProducts: [],
    notes: [
      "Fiziksel mekanik stop'lara yazılım sınırlarından önce güvenme; sensör hatasında çarpışmayı önlemek için katmanlı koruma.",
      "Sıfır konum ve eksen hatası kalibrasyonu kritik; encoder homing yapılmazsa mutlak açı bilinmez.",
      "Backlash hassas kuvvet kontrolünü sınırlar; kritik eklemlerde düşük-backlash reducer + çıkış-tarafı tork sensörü tercih et.",
      "Compliance güvenli temas için iyidir ama hassas konum için zor; impedans kontrolle dengele.",
      "Sürekli tork sınırı ile zirve (peak) tork sınırını karıştırma; termal sınır sürekli çalışmayı belirler.",
    ],
    anatomy:
      "İnsan eklem ROM örnekleri (tipik/örnek; kişiye göre değişir; derece). " +
      "Omuz: fleksiyon/ekstansiyon ~180°, abdüksiyon ~180°, addüksiyon ~50°, iç/dış rotasyon ~90°/~90° (glenohumeral + skapular katkı). " +
      "Dirsek: fleksiyon ~150°, ekstansiyon ~0° (hiper ~10°), ön kol dönme (supinasyon ~85°, pronasyon ~80°; dirsek fleksiyonuna göre değişir). " +
      "Bilek: dorsifleksiyon ~20°, palmarfleksiyon ~60°, radial deviasyon ~15°, ulnar deviasyon ~30°. " +
      "Kalça: fleksiyon ~120°, ekstansiyon ~20°, abdüksiyon ~45°, addüksiyon ~30°, iç rotasyon ~45°, dış rotasyon ~45°. " +
      "Diz: fleksiyon ~135°, ekstansiyon ~0° (hiper ~5°). " +
      "Ayak bileği: dorsifleksiyon ~20°, plantarfleksiyon ~50°, inversiyon ~30°, eversiyon ~15°. " +
      "Boyun: fleksiyon ~50°, ekstansiyon ~60°, lateral fleksiyon ~45°, rotasyon ~80° (atlanto-aksial + diğer servikal). " +
      "Omurga: lomber fleksiyon ~60°, ekstansiyon ~25°; torakal rotasyon sınırlı; lomber + torakal + servikal toplam fleksiyon ~150° tipik.",
  },

  bone: {
    key: "bone",
    title: "Kemik (İskelet Elemanı)",
    short: "İnsan iskeletinin yapısal birimi; robotta buna karşılık gelen katı, hafif ve dayanıklı yapı elemanıdır.",
    category: "structure",
    whatItDoes:
      "İnsanda kemik, kaslara bağlanma noktası sağlar, organları korur ve mineral depo eder; eklemler arasındaki katı segmenttir. " +
      "Robotta 'bone' karşılığı, iki eklem arasındaki katı yapısal elemandır; malzemesi ve şekli kütle, atalet ve dayanımı belirler. " +
      "İnsan iskeleti hafif ve dayanıklı bir kompozittir (kortikal + sünger kemik); robot kemiği benzer şekilde hafiflik ve rijitlik dengesi için monokok, ekstrüde veya karbon kompozit olabilir. " +
      "Hafif kemik, aktüatörün iş yükünü azaltır ve eklem hızlandırma kabiliyetini artırır.",
    technical: [
      { label: "İşlev", value: "İskelet elemanı / katı segment; eklemlere yapısal bağlanma; koruma; atalet taşıma." },
      { label: "Malzeme seçenekleri", value: "CFRP (karbon lif prepreg; yüksek rijitlik/ağırlık), alüminyum 7075 (üstün dayanım), titanyum Ti-6Al-4V (yüksek mukavemet/ağırlık, korozyon dayanımı), çelik, termoplastik kompozit." },
      { label: "Yoğunluk (tipik)", value: "CFRP ~1.5 g/cm³, alüminyum 7075 ~2.81 g/cm³, titanyum ~4.43 g/cm³, çelik ~7.85 g/cm³; kesin datasheet kontrol." },
      { label: "Mukavemet (tipik)", value: "Alüminyum 7075 çekme ~570 MPa; titanyum ~900–1100 MPa; CFRP yönlendirmeye bağlı; tasarım güvenlik katsayısı; üretici datasheet." },
      { label: "Kütle (mass)", value: "Segment kütlesi kg; hafiflik aktüatör tork yükünü azaltır; toplam robot kütlesi." },
      { label: "Kütle merkezi / atalet", value: "COM konumu ve atalet tensörü denge ve dinamik için gerekli; FEA ile doğrula." },
      { label: "Şekil / imalat", value: "Monokok, sandviç panel, ekstrüde profil, CNC freze, CFRP prepreg layup, metal 3D baskı (SLM/DMLS)." },
      { label: "Montaj", value: "Flanş, bolt pattern, enjeksiyon noktaları, kaynak, yapıştırıcı; kablo/rulman geçişleri." },
    ],
    exampleProducts: [
      "Karbon lif prepreg paneller (örnek)",
      "Alüminyum 7075 ekstrüde profil (örnek)",
      "Ti-6Al-4V titanyum parça (örnek)",
      "Metal 3D baskı (SLM/DMLS) segment (örnek)",
    ],
    notes: [
      "CFRP yönlendirilmiş lif; yük yönüne göre layup planla; delme/dikiş stres konsantrasyonu yaratabilir.",
      "Alüminyum 7075 işlenebilirliği iyidir; korozyon koruması ve anodize; 5052 vs 7075 seçimi yük gereği.",
      "Titanyum işleme zor ve pahalı; yüksek mukavemet/ağırlık ve korozyon gerektiğinde.",
      "Montaj boşlukları ve titreşim; bolt gevşemesi; thread-locker; kritik eklemlerde tork anahtarı.",
      "Hafiflik ile rijitlik dengesi; fazla esnek segment konum hassasiyetini düşürür.",
    ],
    anatomy: "İnsan kemiği kortikal (dış dayanıklı) + sünger (iç hafif) kompozit; mineralize koljen; epifiz/diafiz; robot kemiği bu hafif-dayanıklı kompozit ilkeyle tasarlanır.",
  },

  link: {
    key: "link",
    title: "Bağ / Link (Robot Segmenti)",
    short: "İki eklem arasındaki katı bağlantı; kütle, atalet ve montaj noktalarını taşıyan robot segmentidir.",
    category: "structure",
    whatItDoes:
      "Robot kinematiğinde 'link', iki ardışık eklem arasındaki katı bağdır; hareket zinciri bu bağlar ve eklemlerle kurulur. " +
      "Link'in kütlesi, kütle merkezi ve atalet tensörü dinamik modelin (rigid body dynamics) temelidir; hafif ve rijit link daha iyi kontrol sağlar. " +
      "İnsan anatomisinde kol, ön kol, üst bacak, alt bacak, torso gibi segmentler buna karşılık gelir. " +
      "Montaj, kablo geçişi ve sensör/aktüatör yerleşimi link tasarımının parçasıdır.",
    technical: [
      { label: "Kinematik rol", value: "İki eklem arası katı dönüşüm; DH parametresi / homojen transform; URDF link." },
      { label: "Kütle (mass)", value: "kg; toplam robot kütlesine katkı; aktüatör tork yükünü artırır." },
      { label: "Kütle merkezi (COM)", value: "Link çerçevesinde COM konumu; denge ve ters dinamik." },
      { label: "Atalet (inertia tensor)", value: "Ixx, Iyy, Izz, Ixy, Ixz, Iyz (kg·m²); COM etrafında; dinamik simülasyon için." },
      { label: "Malzeme", value: "CFRP, alüminyum 7075, titanyum, çelik, termoplastik kompozit; rijitlik/ağırlık." },
      { label: "Montaj (mounting)", value: "Flanş bolt pattern, pim + bolt, kaynak, press-fit; eksen hizalama; kilit elemanı." },
      { label: "Kablo kanalı", value: "Gömme kanalı, kablo koruması, strain relief; eklem hareketinde bükülme yarıçapı." },
      { label: "Sensör/aktüatör yerleşimi", value: "IMU, encoder, kuvvet sensörü, kamera montaj noktaları; kalibrasyon referansı." },
    ],
    exampleProducts: [],
    notes: [
      "Atalet hataları simülasyon-gerçek farkı yaratır; CAD'den doğrula.",
      "Kablo yönetimi eklem ROM'unu kısıtlamasın; yeterli döngü/servis bırak.",
      "Montaj geometrisi eksen hizalamasını etkiler; hizalama toleransları kontrol.",
      "Link esnemesi titreşim kaynağı; rijitlik ve sönümleme.",
    ],
    anatomy: "İnsan segmenti (kol, ön kol, bacak vb.); kemik + kas + tendon; robot link'i bu katı segmentin katı-gövde karşılığıdır.",
  },

  // ----------------------------- AKTÜATÖR İÇ YAPISI -----------------------------

  motor: {
    key: "motor",
    title: "BLDC/PMSM Motor (Elektrik Motoru)",
    short: "İnsansı eklemleri süren üç fazlı fırçasız DC / senkron motor; kalıcı mıknatıslı rotor ve elektronik komütasyonla yüksek verim ve tork yoğunluğu sağlar.",
    category: "actuator",
    whatItDoes:
      "Elektrik akımını mekanik torka dönüştüren aktüatörün ilk kademesidir; insan kasının karşılığıdır. " +
      "İnsansı robotlarda BLDC (brushless DC) veya PMSM (permanent magnet synchronous motor) kullanılır; fırça yoktur, komütasyon sürücü (driver) FOC ile elektronik yapılır. " +
      "İnsansı eklemlerde genelde 'frameless' (kasasız) tork motor veya yüksek tork yoğunluklu inrunner/outrunner motor tercih edilir; motor milinin üzerine sikloidal reducer bağlanır. " +
      "Performansı Kt (tork sabiti), KV (hız sabiti), nominal/zirve tork ve akım, nominal hız, kutup çifti sayısı, faz direnci/endüktansı ve termal sınırlarla karakterize edilir.",
    technical: [
      { label: "Kt (tork sabiti)", value: "Nm/A tipik; motor torku = Kt × faz akımı (DC payı); kesin datasheet." },
      { label: "KV (hız sabiti)", value: "rpm/V tipik; boşta hız = KV × gerilim (yaklaşık); Kt ile ters ilişki (aynı birim sisteminde Kt ∝ 1/KV); kesin datasheet." },
      { label: "Nominal tork", value: "Sürekli (rated) tork Nm tipik; termal sınır altında; kesin datasheet." },
      { label: "Zirve tork (peak)", value: "Kısa süreli zirve tork Nm tipik; sürekli torktan yüksek; thermal headroom; kesin datasheet." },
      { label: "Nominal akım", value: "Rated current A tipik; zirve akım (peak) A; kesin datasheet." },
      { label: "Nominal hız", value: "Rated speed rpm tipik; boşta hız; reducer sonrası eklem hızı düşer." },
      { label: "Pole pairs (kutup çifti)", value: "Kutup çifti sayısı tipik 4–7 insansı eklem; elektriksel frekans = mekanik hız × pole pairs; FOC komütasyon." },
      { label: "Stator", value: "Sargılı dişli çekirdek; yuva sayısı; üç faz; slotless/slotted; ısınma." },
      { label: "Rotor", value: "Kalıcı mıknatıs (NdFeB); inrunner / outrunner; surface/internal PM; rotor ataleti." },
      { label: "Faz direnci / endüktans", value: "Faz direnci R (ohm), faz endüktansı L (mH) tipik; sürücü akım kontrolü ve termal; kesin datasheet." },
      { label: "Termal", value: "Sıcaklık sınırı °C; sargı/rotor sınıfı; termal direnç; soğutma; termal modeli; tipik 80–130°C sargı sınırı." },
      { label: "Frameless / torque motor", value: "Kasasız tork motor; ince; reducer'a doğrudan entegre; insansı eklem tipik; inrunner/outrunner." },
    ],
    exampleProducts: [
      "Frameless BLDC tork motor (örnek; marka bağımsız)",
      "Maxon EC serisi BLDC (örnek)",
      "Kollmorgen / TQ Systems tork motor (örnek)",
      "Moteus / ODrive uyumlu BLDC (örnek)",
    ],
    notes: [
      "Sayısal değerler tipiktir; kesin Kt, KV, akım, hız ve termal sınır üreticinin datasheet'inden kontrol edilmeli.",
      "Sürekli tork ile zirve tork karıştırılmamalı; termal yönetim sürekli çalışmayı sınırlar.",
      "FOC sürücü gerektirir; doğru pole pairs ve encoder ayarı komütasyon için şart.",
      "Reducer sonrası eklem torku ~R × verim artar; motor seçimi reducer oranıyla birlikte.",
      "Sıcaklık sensörü ve sürücü koruması (overcurrent, overtemp, fault) ekle.",
    ],
    anatomy: "İnsan kası: kalıcı mıknatıs≈kas proteini; sargı≈sinir uyarımı; tork üretimi; kasın içinde çalışır; robot motoru eklemin aktüatörüdür.",
  },

  motorStator: {
    key: "motorStator",
    title: "Stator (Durağan Sargılı Çekirdek)",
    short: "Motorun durağan kısmı; üç faz sargıları ve dişli demir çekirdeğiyle rotor üzerinde dönen manyetik alan üretir.",
    category: "actuator",
    whatItDoes:
      "Stator, motorun sabit kısmıdır; üç faz sargıları ve lamine demir çekirdeği rotoru çevreler ve sürücüden gelen akımla manyetik alan oluşturur. " +
      "Sürücü, stator fazlarına FOC ile akım verir; rotor üzerindeki kalıcı mıknatıslarla etkileşim tork üretir. " +
      "İnsan kasında stator'a benzer sabit iskelet/kemik üzerine kas bağlantısı karşılığı; stator ısınması motorun termal sınırını belirler. " +
      "Stator kalitesi (laminasyon, sargı doldurma, sınıf izolasyon) verim ve tork yoğunluğunu etkiler.",
    technical: [
      { label: "Rol", value: "Durağan; manyetik alan üretir; sargılar; sabit çekirdek." },
      { label: "Sargı", value: "Üç faz; bobin sayısı; doldurma (fill factor); bakır kesit; seri/paralel; star/delta bağlantı." },
      { label: "Çekirdek", value: "Lamine silisyum çeliği; dişli; yuvalı/slotless; histerezis ve kenar akım kayıplarını azaltır." },
      { label: "Yuva sayısı", value: "Stator slot sayısı; pole pairs ile uyum; cogging tork; kesin datasheet." },
      { label: "Faz direnci / endüktans", value: "R (ohm), L (mH) tipik; akım kontrol; termal; kesin datasheet." },
      { label: "İzolasyon sınıfı", value: "Sargı izolasyonu (örn. 130°C/155°C sınıfı); sıcaklık güvenliği; kesin datasheet." },
      { label: "Impregnasyon", value: "Varnish/epoxy dolgu; ısı transferi; nem; mekanik kilit." },
      { label: "Soğutma", value: "Doğal taşınım, zorlanmış hava, su soğutma; stator ısınması termal sınır." },
    ],
    exampleProducts: [],
    notes: [
      "Stator ısınması sargı izolasyonunu bozar; termal sınıra dikkat.",
      "Doldurma oranı tork yoğunluğu ve ısınmayı etkiler.",
      "Faz bağlantısı ve sürücü uyumu kontrol; yanlış komütasyon titreşim.",
      "Kesin R/L değerleri datasheet; kesin değer üreticiden.",
    ],
    anatomy: "Sabit iskelet/kemik üzerine bağlanan kas; sinir uyarımı stator sargılarına karşılık.",
  },

  motorRotor: {
    key: "motorRotor",
    title: "Rotor (Dönen Kısım + Mıknatıslar + Yataklar)",
    short: "Motorun dönen kısmı; kalıcı mıknatısları ve yataklarıyla stator manyetik alanında döner.",
    category: "actuator",
    whatItDoes:
      "Rotor, motorun dönen kısmıdır; kalıcı mıknatıslar stator sargılarının ürettiği manyetik alanla etkileşerek tork oluşturur. " +
      "Mil (shaft) üzerinde oturur, yataklarla desteklenir ve reducer'a aktarılır. " +
      "İnsan kasında rotor, kasın içindeki kasılan dönen eleman gibi düşünülebilir; ancak anatomik birebir karşılık yoktur. " +
      "Mıknatıs malzemesi, rotor ataleti ve air gap (boşluk) tork ve verimi etkiler.",
    technical: [
      { label: "Rol", value: "Döner; kalıcı mıknatıs; manyetik alan; tork üretimi." },
      { label: "Kalıcı mıknatıs", value: "NdFeB tipik; uzaklaştırma dayanımı Br; Curie sıcaklığı; manyetizasyon; kesin datasheet." },
      { label: "Inrunner / outrunner", value: "Inrunner: rotor içte döner; outrunner: rotor dışta (kovan) döner; outrunner düşük hız/yüksek tork eğilimi." },
      { label: "Air gap", value: "Stator-rotor manyetik boşluğu; küçük boşluk verimi artırır; mekanik tolerans." },
      { label: "Rotor ataleti", value: "Dönen kütle ataleti; hızlandırma kabiliyeti; reducer giriş tarafı." },
      { label: "Yataklar", value: "Rulman; radyal/aksiyel; preload; sızdırmazlık; mil oturma." },
      { label: "Pole pairs", value: "Rotor kutup çifti sayısı; komütasyon; kesin datasheet." },
      { label: "Curie sıcaklığı", value: "Mıknatıs manyetizasyon kaybı sıcaklığı; termal sınır; kesin datasheet." },
    ],
    exampleProducts: [],
    notes: [
      "Rotor ısınması mıknatıs Curie sıcaklığını aşmamalı.",
      "Air gap küçük ama mekanik tolerans ve runout güvenli; teması önle.",
      "Rotor ataleti dinamik modeli etkiler.",
      "Kesin mıknatıs özellikleri datasheet; üreticiden.",
    ],
    anatomy: "Doğrudan anatomik karşılık yoktur; dönen kas elemanı benzetimi.",
  },

  motorShaft: {
    key: "motorShaft",
    title: "Motor Mili (Shaft)",
    short: "Motorun dönen milidir; rotoru taşır ve gücü reducer/eksantrik girişine aktarır.",
    category: "actuator",
    whatItDoes:
      "Mil, rotoru döndürür, yataklarla desteklenir ve mekanik gücü çıkışa aktarır; insansı eklemde genelde sikloidal reducer'ın eksantrik sürüşüne bağlanır. " +
      "Çap, kalınlık, malzeme ve yüzey kalitesi titreşim ve ömrü etkiler; anahtar/dişli oturma ve sızdırmazlık yüzeyi mil tasarımının parçasıdır. " +
      "İnsan anatomisinde doğrudan karşılık yoktur; tendon/kemik iletim benzetimi.",
    technical: [
      { label: "Çap", value: "Mil çapı mm; yatak oturma; tipik humanoid mil çapı küçük; kesin datasheet." },
      { label: "Kalınlık / uzunluk", value: "Mil uzunluğu; rotor + reducer için; kırılma/ esneme." },
      { label: "Malzeme", value: "Çelik (düşük karbon, çelik özellikleri); durulmuş; yüzey sertleştirme." },
      { label: "Oturma", value: "Press-fit, anahtar (key), D-flat, dişli, kurma; eksantrik sürüş; reducer coupling." },
      { label: "Sızdırmazlık yüzeyi", value: "Lip seal teması için oluk/yüzey; korozyon koruması." },
      { label: "Yatak oturma", value: "Rulman inner ring press-fit; mil toleransı; ömür." },
      { label: "Runout / eksentriklik", value: "Mil salınımı; air gap ve titreşim; tolerans." },
      { label: "Güç aktarımı", value: "Eksantrik (eccentric) sürüş; sikloidal reducer giriş; tork aktarımı." },
    ],
    exampleProducts: [],
    notes: [
      "Mil hasarı ve eğilmesi titreşim yaratır; hizalama.",
      "Sızdırmazlık yüzeyi zarar görmemeli.",
      "Kesin toleranslar datasheet/uretim.",
    ],
    anatomy: "Tendon/kemik iletim benzetimi; doğrudan anatomik karşılık yoktur.",
  },

  brake: {
    key: "brake",
    title: "Fren (Spring-Applied Electrically-Released Holding Brake)",
    short: "Güç kesilince yayla kapanan, elektrikle açılan tutma freni; eklem kilidi ve güvenlik için kullanılır.",
    category: "actuator",
    whatItDoes:
      "Spring-applied, electrically-released fren; enerji yokken yayla kapanır (tutma), korumalı gerilim uygulandığında açılır. " +
      "Power-off safe'tir: elektrik/güç kesintisinde eklem kilitlenir, robot düşmez veya geri sürülmez. " +
      "Backdrive koruması sağlar; motor milinde veya reducer çıkışında yerleştirilebilir. " +
      "İnsan anatomisinde antagonist kas/tendon ve kemik kilidi benzetimi; ancak sürekli tork üretimi için değil, tutma/güvenlik için tasarlanır.",
    technical: [
      { label: "Tür", value: "Spring-applied; electrically-released; holding brake; pasif kapanma." },
      { label: "Fren torku", value: "Nm tipik; statik tutma; eklem torkuna göre seç; kesin datasheet." },
      { label: "Kapanma (engagement) süresi", value: "ms tipik; güç kesilince kapanma; power-off safe; kesin datasheet." },
      { label: "Açılma süresi", value: "ms tipik; korumalı bobin gerilimi; kesin datasheet." },
      { label: "Bobin gerilimi", value: "DC gerilim (örn. 24V tipik); kesin datasheet." },
      { label: "Yerleşim", value: "Motor milinde (motor shaft) veya reducer çıkışında; backdrive koruma konumu." },
      { label: "Sürekli kullanım", value: "Tasarımı sürekli dönme için değil; tutma/güvenlik; sürekli sürtünme ömrü kısa." },
      { label: "Güvenlik", value: "Emergency stop; power-off safe; backdrive; insan-robot teması; sertifika gereksinimleri." },
      { label: "Aşınma", value: "Fren disk/pad aşınması; çalışma sayısı; bakım; kesin datasheet." },
    ],
    exampleProducts: [
      "Spring-applied electrically-released holding brake (örnek)",
      "Motor entegre fren (örnek)",
    ],
    notes: [
      "Sürekli duty için tasarlanmamıştır; tutma ve güvenlik için kullan.",
      "Power-off safe; güç kesintisinde kapanır.",
      "Backdrive koruması; eklem düşmeyi önler.",
      "Motor vs output shaft yerleşimi trade-off; çıkış tarafı daha yüksek tork.",
      "Sertifika/güvenlik kategorisi (functional safety) insanla birlikte çalışmada incele.",
    ],
    anatomy: "Antagonist kas + tendon + kemik kilidi benzetimi; ancak sürekli duty değil tutma.",
  },

  encoder: {
    key: "encoder",
    title: "Encoder (Pozisyon Sensörü)",
    short: "Motor veya çıkış açısını ölçen sensör; mutlak manyetik encoder veya resolver; FOC komütasyon ve kapalı döngü kontrol için.",
    category: "actuator",
    whatItDoes:
      "Rotor veya eklem açısını ölçer; sürücü FOC komütasyonu ve kapalı döngü pozisyon/hız kontrolü için kullanır. " +
      "Mutlak manyetik encoder, güç kesintisinde konumu korur ve homing gerektirmez; artımlı ABZ çıkışı hız ve dönüş sayımı sağlar. " +
      "Motor-tarafı (motor-side) encoder komütasyon için; çıkış-tarafı (output-side) encoder eklem açısı ve backlash sonrası konum için. " +
      "İnsan propriosepsiyonuna (kas spindle, Golgi tendon, eklem reseptörü) benzer.",
    technical: [
      { label: "Tür", value: "Mutlak manyetik (absolute magnetic); artımlı ABZ; resolver; optik; kapalı." },
      { label: "Çözünürlük", value: "bit tipik; örn. AS5600 12-bit, AS5048A 14-bit (örnek); resolver sin/cos; kesin datasheet." },
      { label: "Protokoller", value: "SPI, SSI, BiSS-C, PWM, ABZ, UART, I2C; kesin datasheet." },
      { label: "Örnek parçalar", value: "AS5048A 14-bit SPI (örnek), AS5600 12-bit (örnek), TLE5012B (örnek), resolver (örnek); kesin datasheet." },
      { label: "Doğruluk / hata", value: "INL/DNL, toplam birikimli hata; arc-min/derece tipik; kesin datasheet." },
      { label: "Histerezis", value: "Manyetik histerezis; sıfır konum hatası; kalibrasyon." },
      { label: "Sıcaklık", value: "Sıcaklık sürüklenmesi; sıcaklık sensörü; kesin datasheet." },
      { label: "Motor-tarafı vs çıkış-tarafı", value: "Motor encoder komütasyon; output encoder eklem açısı; backlash; gear'lı sistemde output daha doğru." },
      { label: "Komütasyon", value: "FOC için elektriksel açı; pole pairs; auto-calibration; sensorless alternatif." },
      { label: "Homing", value: "Artımlı sistemde homing gereksinimi; mutlak encoder homing azaltır; referans kalibrasyon." },
    ],
    exampleProducts: [
      "AS5048A 14-bit mutlak manyetik SPI encoder (örnek)",
      "AS5600 12-bit manyetik encoder (örnek)",
      "TLE5012B manyetik encoder (örnek)",
      "Resolver (örnek)",
    ],
    notes: [
      "Kesin çözünürlük, doğruluk ve protokol datasheet; kesin değer üreticiden.",
      "Manyetik malzeme/offset kalibrasyonu; histerezis.",
      "Motor-tarafı ve çıkış-tarafı encoder birlikte kullanılabilir.",
      "Artımlı (ABZ) sistemde homing şart; mutlak encoder kolaylaştırır.",
      "EMC; kablo uzunluğu ve shielding.",
    ],
    anatomy: "Propriosepsiyon: muscle spindle, Golgi tendon organı, eklem reseptörü; robot encoder benzetimi.",
  },

  torqueSensor: {
    key: "torqueSensor",
    title: "Tork Sensörü (Torque Sensor)",
    short: "Mil üzerindeki torku ölçen sensör; kuvvet kontrolü, uyumluluk ve insan-robot etkileşimi için.",
    category: "actuator",
    whatItDoes:
      "Mil boyunca iletilen torku ölçer; strain gauge (gerinim ölçer) veya manyetik tork sensörü teknolojisi kullanılabilir. " +
      "Kuvvet/konum kontrolü, impedans kontrolü, series-elastic actuator ve güvenli insan-robot etkileşimi için geri bildirim sağlar. " +
      "Genelde çıkış miline (output shaft) yerleştirilir; eklem torkunu ve temas kuvvetini ölçmek için. " +
      "İnsan Golgi tendon organı (tendon kuvvetini ölçer) benzetimi.",
    technical: [
      { label: "Teknoloji", value: "Strain gauge (gerinim ölçer); manyetik tork sensörü; optik; kesin datasheet." },
      { label: "Aralık (range)", value: "Nm tipik; nominal tork; aşırı yük koruma; kesin datasheet." },
      { label: "Doğruluk", value: "% tipik; nonlinearity, hysteresis, temperature drift; kesin datasheet." },
      { label: "Kalibrasyon", value: "Üretici kalibrasyonu; periyodik kalibrasyon; sıfır ayarı." },
      { label: "Yerleşim", value: "Çıkış milinde (output shaft); motor-tarafı vs çıkış-tarafı; backlash etkisi." },
      { label: "Örnekleme", value: "Hz; real-time kuvvet kontrolü için yüksek hız; filtreleme." },
      { label: "Kullanım", value: "Kuvvet kontrolü; compliance; temasta güvenlik; series-elastic; kuvvet/tork ölçümü." },
      { label: "Sıcaklık", value: "Sıcaklık sürüklenmesi; kompanzasyon; kesin datasheet." },
    ],
    exampleProducts: [],
    notes: [
      "Kesin aralık, doğruluk, kalibrasyon datasheet; kesin değer üreticiden.",
      "Çıkış miline yerleştirilince reducer sonrası tork ölçülür.",
      "Sıfır sürüklenme ve sıcaklık kompanzasyonu.",
      "Real-time kuvvet kontrolü için yeterli bant genişliği.",
      "Aşırı yük koruma.",
    ],
    anatomy: "Golgi tendon organı: tendon kuvvetini ölçer; kas spindle konumdan farklı.",
  },

  torqueConverter: {
    key: "torqueConverter",
    title: "Tork Konvertörü",
    short: "İki ayrı anlamı dürüstçe ayırır: (a) hidrokinetik tork konvertörü (sıvı süspansiyon + tork çoğaltma), (b) insansı robotlarda 'tork konvertörü' genelde reducer + tork sensörü ile tork dönüşümü/yönetimi; series-elastic actuator.",
    category: "actuator",
    whatItDoes:
      "Tork konvertörü terimi iki ayrı şeyi ifade edebilir; bu giriş her ikisini dürüstçe ayırır. " +
      "(a) Hidrokinetik tork konvertörü: pompa (pump), türbin (turbine) ve stator (reaktör) ile hidrokinetik sıvı süspansiyon; fluid coupling; tork çoğaltma; kayma (slip); stall tork oranı ~1.8–3.0 tipik; otomotivde yaygın; insansı robotlarda TİPİK DEĞİL. " +
      "(b) İnsansı robotlarda 'tork konvertörü' genelde tork dönüşümü ve yönetimi anlamına gelir: sikloidal/harmonik reducer torku ~R×verim artırır + çıkış-tarafı tork sensörü ile ölçer; series-elastic actuator (SEA) ile kasıtlı uyumluluk. " +
      "Bu giriş hidrokinetik mekanizma ile insansı eklemdeki tork dönüşümünü karıştırmaz; hangisi kastedildiğini netleştirir.",
    technical: [
      { label: "Anlam (a) Hidrokinetik", value: "Pompa + türbin + stator; sıvı süspansiyon; fluid coupling; tork çoğaltma; kayma (slip); stall tork oranı ~1.8–3.0 tipik." },
      { label: "Stall tork oranı", value: "Stall'da çıkış/ giriş tork oranı tipik ~1.8–3.0 (örnek); kesin datasheet." },
      { label: "Kayma (slip)", value: "Giriş/çıkış hız farkı; kuplajda sıfır, konvertörde slip; verim kaybı." },
      { label: "Uygulama", value: "Otomotiv (AT gearbox); ağır ekipman; insansı robotlarda tipik DEĞİL." },
      { label: "Anlam (b) İnsansı eklem", value: "Tork dönüşümü = reducer (~R×verim) + tork sensörü; series-elastic actuator." },
      { label: "Reducer + sensör", value: "Sikloidal/harmonik reducer + çıkış-tarafı tork sensörü; kuvvet kontrolü; compliance." },
      { label: "Series-Elastic Actuator (SEA)", value: "Motor-reducer ile eklem arası elastik eleman + tork sensörü; uyumluluk; güvenli; kuvvet kontrolü." },
      { label: "Dürüstlük notu", value: "'Tork konvertörü' kelimesi hidrokinetik mekanizma ile insansı tork dönüşümü arasında karıştırılır; ikisi farklı." },
    ],
    exampleProducts: [],
    notes: [
      "Hidrokinetik tork konvertörü insansı robotlarda tipik değildir; otomotivde yaygın.",
      "İnsansı eklemde tork dönüşümü reducer + tork sensörü ile; SEA kuvvet kontrolü.",
      "Stall tork oranı ~1.8–3.0 tipik (hidrokinetik); kesin datasheet.",
      "Kayma verim kaybı; ısınma.",
      "Terim netleştirmek önemli; iki anlamı karıştırma.",
    ],
    anatomy: "Hidrokinetik süspansiyonun biyolojik karşılığı sınırlı; insansı eklem tork dönüşümü reducer + kas-tendon uyumluluğu (SEA) benzetimi.",
  },

  // --------------------------------- REDÜKTÖR ---------------------------------

  reducer: {
    key: "reducer",
    title: "Redüktör / İndirgeyici (Cycloidal / Sikloidal Reducer)",
    short: "Motor hızını düşürüp torku artıran mekanik hız indirgeyici; insansı eklemlerde sikloidal (cycloidal) reducer yaygın.",
    category: "reducer",
    whatItDoes:
      "Reducer, motor çıkış hızını düşürür (ω_out daha yavaş) ve torku artırır; insan kasının kemik üzerindeki mekanik avantajının mekanik karşılığıdır. " +
      "Neden gerekli: BLDC/PMSM motorlar yüksek hızda düşük tork üretir; insansı eklemler düşük hızda yüksek tork ister; reducer hız-tork dönüşümü sağlar ve backdrive'ı zorlaştırır. " +
      "İnsansı robotlarda sikloidal (cycloidal) reducer tercih edilir; kompakt, yüksek tork kapasitesi, yüksek şok dayanımı, düşük backlash, yüksek verim (~90–95% tipik). " +
      "Harmonik reducer (strain wave) karşılaştırılabilir; sikloidal hakkında detaylar aşağıda.",
    technical: [
      { label: "Neden gerekli", value: "Motor yüksek hız/düşük tork; eklem düşük hız/yüksek tork; hız-tork dönüşümü; backdrive zorlaşır." },
      { label: "İndirgeme oranı R", value: "R = ω_in/ω_out; çıkış daha yavaş; tork ~R × verim; kesin üretici verisi." },
      { label: "Tipik oranlar", value: "İnsansı eklemde yaygın ~50:1; sikloidal tek-stadyum ~10:1–100:1; örnek 15:1, 30:1, 50:1, 100:1; harmonik ~100:1; kesin datasheet." },
      { label: "Rasyo hakkında dürüstlük", value: "İndirgeme oranı R = ω_in/ω_out. Sikloidal reducerda oran sabit halka pim sayısı, disk lob sayısı ve çıkış pim sayısına bağlıdır; ticari reducerlarda tek-stadyum tipik R ≈ 10:1–100:1, insansı eklemlerde yaygın ~50:1. Kesin değer üretici verisinden; basit kural: lob sayısı = pim sayısı − 1." },
      { label: "Basit kural", value: "Lob sayısı = pim sayısı − 1 (Z_disc = Z_ring − 1; +1 varyantı); kapalı biçim oran formülü uydurma." },
      { label: "Backlash", value: "Çok küçük; sikloidal ~0.1–0.5° tipik; harmonik ~arc-min; hassas; kesin datasheet." },
      { label: "Verim", value: "~90–95% tipik sikloidal; yüksek; kesin datasheet." },
      { label: "Profil", value: "Epiçevre/hipoçevre (epicycloid/hypocycloid) konjugat profil; çok diş teması; düzgün çıkış." },
      { label: "Eksantrik giriş", value: "Eccentric input; mil ofset; sürücü; dönen disk." },
      { label: "Sabit halka pimi", value: "Fixed ring with pins; Z_ring; kasa; precision." },
      { label: "Çıkış pimi", value: "Output pins; output shaft; yük taşıma." },
      { label: "Kompakt / şok", value: "Kompakt; yüksek şok dayanımı; sürekli tork; overload." },
    ],
    exampleProducts: [
      "Sikloidal (cycloidal) reducer (örnek)",
      "Harmonik drive / strain-wave reducer (örnek)",
      "Neugart / Harmonic Drive tarzı reducer (örnek)",
    ],
    notes: [
      "İndirgeme oranı R = ω_in/ω_out; çıkış daha yavaş, tork ~R×verim.",
      "Tipik insansı ~50:1; 15/30/50/100 örnek; kesin datasheet.",
      "Rasyo formülü uydurma; kesin üretici verisi; basit kural lob = pim − 1.",
      "Backlash hassas kuvvet kontrolünü sınırlar; düşük-backlash seç.",
      "Verim ~90–95%; ısınma; yağlama; sızdırmazlık.",
      "Harmonik drive ~100:1 karşılaştır; seçim yük/ backlash/ hacim.",
    ],
    anatomy: "Kasın kemik üzerindeki mekanik avantajı; tendon oranı; insansı eklem tork artırma benzetimi.",
  },

  reducerRing: {
    key: "reducerRing",
    title: "Sabit Pim Halkası (Fixed Pin Ring / Ring Gear)",
    short: "Sikloidal reducerin dışındaki sabit halka; iç yüzeyine Z_ring adet sabit pim yerleştirilir.",
    category: "reducer",
    whatItDoes:
      "Sikloidal reducerin sabit kasasıdır; iç yüzeyinde sabit pimler (Z_ring) bulunur; dönen eksantrik sürücü ve disk bu pimlerle mesh olur. " +
      "Halka, diskin dönmesini kısıtlar; diskin epiçevre/hipoçevre profili sabit pimlerle temas eder. " +
      "Pim sayısı Z_ring, disk lob sayısını belirler (Z_disc = Z_ring − 1; +1 varyantı); çıkış oranı bu sayılara ve çıkış pim sayısına bağlıdır.",
    technical: [
      { label: "Rol", value: "Sabit kasa; sabit pim halkası; mesh; kısıt." },
      { label: "Z_ring", value: "Sabit halka pim sayısı; kesin datasheet; lob sayısı = pim sayısı − 1." },
      { label: "Pim", value: "Sertleştirilmiş çelik pim; yağlama; precision; kesin datasheet." },
      { label: "Malzeme", value: "Çelik, düşük karbon, kasa; sertleştirme; korozyon." },
      { label: "Halka pim oturma", value: "Press-fit; kasa; hizalama; tolerans." },
      { label: "Kasa bağlantı", value: "Eklem kasasına montaj; bolt; flanş." },
      { label: "Temas", value: "Disk profili + pim; çok temas; yük dağılımı." },
      { label: "Hizalama", value: "Konsantrik; eksantrik mil hizalama; runout." },
    ],
    exampleProducts: [],
    notes: [
      "Pim sayısı Z_ring; lob sayısı = pim sayısı − 1 (+1 varyantı).",
      "Kesin oran üretici verisi; formül uydurma.",
      "Pim hassasiyeti backlash; precision.",
      "Yağlama; aşınma; sızdırmazlık.",
    ],
    anatomy: "Sabit kemik/eklem kasasına benzer sabit referans.",
  },

  reducerDisc: {
    key: "reducerDisc",
    title: "Sikloidal Disk (Cycloidal Disc)",
    short: "Sikloidal profilli dönen disk; sabit halka pimleriyle mesh olur ve eksantrik sürücüyle hareket eder.",
    category: "reducer",
    whatItDoes:
      "Sikloidal reducerin çekirdek elemanıdır; dış konturu epiçevre/hipoçevre (epicycloid/hypocycloid) konjugat profildir. " +
      "Eksantrik mil ile ofset sürülür; sabit halka pimleriyle çok diş teması kurar; çıkış pimleri disk üzerindeki deliklerden geçer ve çıkış taşıyıcıya yük aktarır. " +
      "Disk lob sayısı Z_disc = Z_ring − 1 (tek-stadyum; +1 varyantı mümkün); çıkış oranı kesin üretici verisidir. " +
      "Düzgün çıkış, küçük backlash ve yüksek şok dayanımı sağlar.",
    technical: [
      { label: "Profil", value: "Epiçevre/hipoçevre konjugat; sikloidal; kesin üretici verisi." },
      { label: "Lob sayısı", value: "Z_disc = Z_ring − 1 (veya +1 varyantı); basit kural lob = pim − 1." },
      { label: "Çok temas", value: "Aynı anda birden çok diş teması; yük dağılımı; düzgün çıkış." },
      { label: "Eksantrik sürüş", value: "Eccentric input; mil ofset miktarı; diskin titreyen hareketi." },
      { label: "Çıkış pim delikleri", value: "Output pin holes; çıkış pimi; kondisyon; kesin datasheet." },
      { label: "Malzeme", value: "Çelik; sertleştirme; aşınma; korozyon; kesin datasheet." },
      { label: "Backlash", value: "Küçük; disk-pim clearance; precision." },
      { label: "Atalet", value: "Disk ataleti; titreyen hareket; reducer dinamik." },
    ],
    exampleProducts: [],
    notes: [
      "Profil precision kritik; üretici verisi.",
      "Lob = pim − 1; kapalı oran formülü uydurma.",
      "Çıkış pim delikleri; yağlama; aşınma.",
      "Eksantrik sürüş hizalama.",
    ],
    anatomy: "Dönen kas elemanı benzetimi; anatomik doğrudan karşılık yoktur.",
  },

  reducerPin: {
    key: "reducerPin",
    title: "Halka Pimi (Ring Pin / Fixed Pin)",
    short: "Sikloidal reducerin sabit halkasına yerleştirilen, disk profiliyle mesh olan sertleştirilmiş pim.",
    category: "reducer",
    whatItDoes:
      "Sabit halka iç yüzeyine monte edilen sabit pimdir; dönen sikloidal disk profiliyle temas eder. " +
      "Pimler halkaya press-fit veya kaynak ile oturur; precision ve yağlama önemlidir. " +
      "Pim sayısı Z_ring disk lob sayısını belirler; oran kesin üretici verisidir.",
    technical: [
      { label: "Rol", value: "Sabit pim; mesh; yük taşıma." },
      { label: "Çap", value: "mm tipik; kesin datasheet." },
      { label: "Malzeme", value: "Sertleştirilmiş çelik; korozyon; kesin datasheet." },
      { label: "Oturma", value: "Press-fit; pim halkası; tolerans." },
      { label: "Temas", value: "Disk profiliyle; yağlama; aşınma." },
      { label: "Sayı", value: "Z_ring; lob = pim − 1." },
      { label: "Precision", value: "Hizalama; backlash; tolerans." },
      { label: "Yağlama", value: "Grease/oil; sızdırmazlık." },
    ],
    exampleProducts: [],
    notes: ["Pim hassasiyeti backlash; precision.", "Yağlama; aşınma.", "Kesin oran üreticiden."],
    anatomy: "Sabit eklem kasası elemanı benzetimi.",
  },

  reducerOutputPin: {
    key: "reducerOutputPin",
    title: "Çıkış Pimi / Çıkış Rulmanı (Output Pin / Output Bearing)",
    short: "Sikloidal disk üzerindeki deliklerden geçen, çıkış taşıyıcısını sürüşen ve yük taşıyan pim/rulman.",
    category: "reducer",
    whatItDoes:
      "Dönen sikloidal disk üzerindeki deliklerden geçer; çıkış taşıyıcıyı (output carrier) sürüşer ve eklem çıkışına tork aktarır. " +
      "Çıkış pimi, diskin eksantrik titreyen hareketini düzgün dönüşe dönüştürür; çıkış miline/rulmana yüklenir. " +
      "Yük kapasitesi ve precision kritiktir; holding brake genelde çıkış tarafına yerleştirilebilir.",
    technical: [
      { label: "Rol", value: "Çıkış pimi; output carrier sürüş; yük; düzgün dönüş." },
      { label: "Çap", value: "mm tipik; kesin datasheet." },
      { label: "Malzeme", value: "Sertleştirilmiş çelik; rulman; kesin datasheet." },
      { label: "Rulman", value: "Output bearing; radyal/aksiyel; kesin datasheet." },
      { label: "Çıkış mil", value: "Output shaft; eklem bağlantı; holding brake." },
      { label: "Yük", value: "Radyal/aksiyel; ömür; kesin datasheet." },
      { label: "Precision", value: "Backlash; hizalama." },
      { label: "Yağlama", value: "Grease/oil; sızdırmazlık." },
    ],
    exampleProducts: [],
    notes: ["Çıkış yükü kapasitesi; ömür.", "Holding brake yerleşimi.", "Kesin datasheet.", "Yağlama; sızdırmazlık."],
    anatomy: "Çıkış kuvvet aktarımı benzetimi.",
  },

  eccentric: {
    key: "eccentric",
    title: "Eksantrik Mil (Eccentric Shaft + Bearing)",
    short: "Sikloidal reducer girişini sürüşen, milin eksenini küçük miktar kaydıran eksantrik mil + rulman.",
    category: "reducer",
    whatItDoes:
      "Motor mili ile sikloidal disk arasında ofset (eksantriklik) sağlar; motor döndüğünde diski eksantrik olarak sürüşer. " +
      "Eksantrik mil üzerine rulman oturur; disk bu rulmanla eksantrik döner. " +
      "Eksantriklik miktarı küçük ve hassastır; hizalama ve yağlama kritik; backlash ve runout etkilenir.",
    technical: [
      { label: "Rol", value: "Giriş sürüş; ofset; eksantrik." },
      { label: "Eksantriklik", value: "Mil eksen ofseti mm tipik; kesin datasheet." },
      { label: "Mil", value: "Çelik; yatak oturma; kesin datasheet." },
      { label: "Rulman", value: "Eksantrik rulman; radyal; preload; kesin datasheet." },
      { label: "Hizalama", value: "Konsantrik + ofset; runout; tolerans." },
      { label: "Yağlama", value: "Grease/oil; sızdırmazlık." },
      { label: "Giriş", value: "Motor mili bağlantı; coupling; kesin datasheet." },
      { label: "Dinamik", value: "Eksantrik hareket; reducer dinamik; titreyen hareket." },
    ],
    exampleProducts: [],
    notes: ["Eksantriklik precision.", "Rulman + yağlama.", "Hizalama.", "Kesin datasheet."],
    anatomy: "Mekanik ofset iletim benzetimi.",
  },

  bearing: {
    key: "bearing",
    title: "Rulman (Bearing)",
    short: "Dönen elemanları destekleyen mekanik parça; radyal ve aksiyel yükleri taşır.",
    category: "reducer",
    whatItDoes:
      "Dönen mil, rotor veya diski sabit kasaya göre destekler; sürtünmeyi azaltır; radyal ve aksiyel yükleri taşır. " +
      "İnsan eklem kapsülü ve sinoviyal sıvı benzetimi; ancak mekanik rulman sürtünmeyle çalışır. " +
      "Tür, preload, sızdırmazlık, yağlama ve ömür (L10) seçimi kritiktir.",
    technical: [
      { label: "Tür", value: "Deep groove, angular contact, needle, cross-roller, tapered roller, ball; kesin datasheet." },
      { label: "Yük", value: "Radyal + aksiyel; dinamik/static; kesin datasheet." },
      { label: "Preload", value: "Ön yükleme; rijitlik; backlash; kesin datasheet." },
      { label: "Sızdırmazlık", value: "Shield/seal; grease; dust; kesin datasheet." },
      { label: "Yağlama", value: "Grease/oil; sızdırmazlık; ömür." },
      { label: "Ömür L10", value: "Saat; yük hız; kesin datasheet." },
      { label: "Sıcaklık", value: "Sınıf; genleşme; kesin datasheet." },
      { label: "Mil oturma", value: "Press-fit; tolerans; kilit." },
      { label: "Humanoid", value: "Eklem reducer; motor; kompakt; yüksek hız." },
    ],
    exampleProducts: [],
    notes: ["Tür seçimi yük; preload; backlash.", "Yağlama; sızdırmazlık; ömür.", "Sıcaklık; hizalama.", "Kesin datasheet."],
    anatomy: "Eklem kapsülü + sinoviyal sıvı benzetimi.",
  },

  seal: {
    key: "seal",
    title: "Conta / Sızdırmazlık (Seal)",
    short: "Mekanik parçalar arasında yağ, toz ve su sızmasını engelleyen sızdırmazlık elemanı.",
    category: "reducer",
    whatItDoes:
      "Reducer, rulman ve mil arasında yağ tutar; toz/su girişini engeller; sızdırmazlık ömrü ve verimi korur. " +
      "Dinamik (dönen mil) ve statik contalar; lip seal, O-ring, gasket, labyrinth, V-ring. " +
      "İnsan eklem sinoviyal membran ve kapsül benzetimi; ancak hareketli conta mekaniktir.",
    technical: [
      { label: "Tür", value: "Lip seal, O-ring, gasket, labyrinth, V-ring, mechanical seal; kesin datasheet." },
      { label: "Malzeme", value: "Nitrile, FKM, silicone, PTFE, polyurethane; sıcaklık; kesin datasheet." },
      { label: "Dinamik / statik", value: "Dönen mil vs sabit yüzey." },
      { label: "Mil yüzeyi", value: "Yüzey pürüzlülük; korozyon koruması; oluk." },
      { label: "Sıcaklık", value: "Sınıf; kesin datasheet." },
      { label: "Basınç", value: "Yağ basıncı; toz; su; IP koruma." },
      { label: "Sürtünme", value: "Verim kaybı; ısınma; sıvı tutma." },
      { label: "IP derecesi", value: "Dust/water; insansı eklem; kesin test." },
    ],
    exampleProducts: [],
    notes: ["Yağ sızdırmazlığı; toz/su; IP.", "Sürtünme verim; aşınma.", "Mil yüzeyi.", "Sıcaklık; kesin datasheet."],
    anatomy: "Sinoviyal membran + eklem kapsülü benzetimi.",
  },

  // --------------------------------- ELEKTRONİK ---------------------------------

  driver: {
    key: "driver",
    title: "Motor Sürücü / FOC Driver",
    short: "BLDC/PMSM motoru süren üç faz inverter; FOC ile akım kontrolü, SVPWM, tork/hız/pozisyon modları; CAN/EtherCAT.",
    category: "electronic",
    whatItDoes:
      "Motor stator fazlarına üç faz sinüsoidal/FOC akım veren elektronik sürücüdür; köprü MOSFET/IGBT inverter. " +
      "FOC (field-oriented control) ile akım vektör kontrolü; SVPWM; tork/current mode, velocity mode, position mode. " +
      "CAN veya EtherCAT gibi haberleşme; koruma (overcurrent, overtemp, fault); 24/48V tipik bara. " +
      "İnsan sinir sisteminin kasa sinyal vermesi benzetimi; sürücü aktüatörün elektronik sürücüsüdür.",
    technical: [
      { label: "FOC", value: "Field-oriented control; akım vektör; d-q; Clarke/Park; tork lineerliği." },
      { label: "Üç faz çıkış", value: "BLDC faz; inverter; MOSFET; SVPWM." },
      { label: "Current sensing", value: "Faz akımı ölçüm; ADC; akım kontrol; kesin datasheet." },
      { label: "SVPWM", value: "Space-vector PWM; verim; harmonik." },
      { label: "Tork/current mode", value: "Tork kontrol; akım komutu; kuvvet kontrolü." },
      { label: "Velocity mode", value: "Hız kontrolü; PI; ramp." },
      { label: "Position mode", value: "Pozisyon kontrolü; cascade; sınır." },
      { label: "Haberleşme", value: "CAN; EtherCAT; UART; kesin datasheet." },
      { label: "Bus voltage", value: "24V / 48V tipik; kesin datasheet." },
      { label: "Koruma", value: "Overcurrent, overtemp, undervoltage, fault; watchdog; safe." },
      { label: "Rejenerasyon", value: "Fren; back-EMF; geri besleme; kesin datasheet." },
    ],
    exampleProducts: [
      "FOC motor driver (örnek)",
      "ODrive tarzı sürücü (örnek; iddia yok)",
      "SimpleFOC (örnek)",
      "Moteus (örnek)",
    ],
    notes: [
      "Örnekler markalar; kesin uyum datasheet; iddia yok.",
      "24/48V tipik; kesin güç.",
      "Koruma; güvenlik.",
      "FOC + encoder ayarı.",
      "Termal; current limit.",
    ],
    anatomy: "Sinir sistemi kas sinyali benzetimi.",
  },

  controller: {
    key: "controller",
    title: "Ana Kontrolcü / Safety MCU",
    short: "İnsansı robotun beyni; yüksek seviye planlama + real-time servo + güvenlik MCU; CAN/EtherCAT master.",
    category: "electronic",
    whatItDoes:
      "Robotun ana hesaplama ve kontrol birimidir; yüksek seviye planlama (MPC/WBC), gerçek zamanlı eklem servo (kHz), güvenlik. " +
      "Ana SoC + safety MCU ayrımı yaygın; CAN master / EtherCAT master; real-time OS. " +
      "İnsan beyni + omurilik + güvenlik refleksleri benzetimi. " +
      "Örnek SoC sınıfları (örnek; kesin seçim datasheet): Jetson-class, x86, RK3588-class.",
    technical: [
      { label: "Ana SoC", value: "Jetson-class (örnek), x86, RK3588-class (örnek); yüksek seviye; MPC/WBC; kesin seçim." },
      { label: "Safety MCU", value: "Ayrı güvenlik mikrodenetleyici; watchdog; e-stop; functional safety; kesin datasheet." },
      { label: "Real-time loop", value: "kHz servo loop tipik; RTOS; determinizm; kesin hedef." },
      { label: "CAN master", value: "CAN 2.0A/B; CAN FD; CANopen master; kesin datasheet." },
      { label: "EtherCAT master", value: "EtherCAT; real-time fieldbus; kesin datasheet." },
      { label: "Yüksek seviye", value: "MPC; WBC (whole-body control); planning; perception; ROS2." },
      { label: "Watchdog", value: "Güvenlik; reset; heartbeat." },
      { label: "E-stop", value: "Emergency stop; safe state; power-off brake." },
    ],
    exampleProducts: [
      "Jetson-class SoC (örnek)",
      "x86 SBC (örnek)",
      "RK3588-class SoC (örnek)",
      "Safety MCU (örnek)",
    ],
    notes: [
      "Örnekler sınıf; kesin seçim datasheet; iddia yok.",
      "Real-time + safety ayrımı.",
      "kHz servo; determinizm.",
      "CAN/EtherCAT master.",
      "Watchdog; e-stop.",
    ],
    anatomy: "Beyni + omurilik + güvenlik refleksleri benzetimi.",
  },

  // --------------------------------- İLETİŞİM ---------------------------------

  canBus: {
    key: "canBus",
    title: "CAN Hattı (CAN Bus)",
    short: "Çoklu düğüm, hata dayanıklı seri veri yolu; CAN 2.0A/2.0B ve CAN FD; CANopen; 120Ω sonlandırma.",
    category: "comm",
    whatItDoes:
      "İnsansı robotta aktüatörler, sensörler ve kontrolcüleri birbirine bağlayan seri veri yoludur. " +
      "CAN 2.0A (11-bit ID) ve CAN 2.0B (29-bit ID); klasik 8-byte; ~1 Mbit/s tipik; CAN FD 64-byte + dual bitrate. " +
      "Arbitration (öncelik); CRC; ACK; hata tespiti; CANopen (CiA 301 PDO/SDO/NMT). " +
      "Fiziksel: twisted pair shielded; CAN_H/CAN_L; 120Ω sonlandırma; humanoid wiring; bus length; node count.",
    technical: [
      { label: "Standard", value: "CAN 2.0A / 2.0B; CAN FD; kesin kullanım." },
      { label: "ID", value: "11-bit (2.0A) / 29-bit (2.0B); arbitration öncelik; kesin atama." },
      { label: "Veri", value: "Klasik 8-byte; CAN FD 64-byte + dual bitrate; kesin." },
      { label: "Bitrate", value: "Klasik ~1 Mbit/s tipik; CAN FD dual bitrate; kesin." },
      { label: "Arbitration", value: "Non-destructive; ID öncelik; collision-free." },
      { label: "CRC", value: "CRC; hata tespit; ACK; retransmit." },
      { label: "ACK", value: "Alıcı ACK; hata durumu." },
      { label: "CANopen", value: "CiA 301; PDO; SDO; NMT; heartbeat; kesin profil." },
      { label: "Sonlandırma", value: "120Ω iki uç; twisted pair shielded; kesin." },
      { label: "CAN_H / CAN_L", value: "Diferansiyel çift; shield; drain; kesin." },
      { label: "Bus length", value: "Hıza göre; humanoid wiring; kesin." },
      { label: "Nodes", value: "Çoklu düğüm; node ID; kesin." },
    ],
    exampleProducts: [],
    notes: [
      "120Ω sonlandırma iki uç; shield grounding.",
      "Bitrate/bus length; EMC.",
      "CANopen profil; node ID.",
      "CAN FD vs klasik.",
    ],
    anatomy: "Sinir sistemi sinyal yolu benzetimi.",
  },

  canNode: {
    key: "canNode",
    title: "CAN Düğümü (CAN Node)",
    short: "CAN hattına bağlı her bir cihaz; benzersiz node ID ile iletişim kurar.",
    category: "comm",
    whatItDoes:
      "CAN hattındaki aktüatör, sensör veya kontrolcü gibi her bir katılımcıdır. " +
      "Her düğümün benzersiz node ID'si ve rolü vardır; CANopen'ta PDO/SDO, NMT, heartbeat. " +
      "Master/slave veya peer-to-peer; arbitration ile çakışma yönetimi. " +
      "İnsan sinir sisteminde her nöron/organ benzetimi.",
    technical: [
      { label: "Node ID", value: "Benzersiz; CANopen node ID; kesin atama." },
      { label: "Rol", value: "Aktüatör, sensör, kontrolcü, master, slave; kesin." },
      { label: "CANopen", value: "PDO; SDO; NMT; heartbeat; kesin profil." },
      { label: "Adresleme", value: "ID atama; kesin." },
      { label: "Galvanik", value: "İzolasyon; shield; kesin." },
      { label: "Heartbeat", value: "CANopen heartbeat; node durumu." },
      { label: "Bootup", value: "CANopen NMT bootup." },
      { label: "Bus load", value: "Düğüm sayısı; bitrate; kesin." },
    ],
    exampleProducts: [],
    notes: ["Node ID çakışma; CANopen.", "Heartbeat; NMT.", "İzolasyon; EMC.", "Bus load."],
    anatomy: "Biyolojik sinir/nöron benzetimi.",
  },

  cable: {
    key: "cable",
    title: "Kablo (Cable)",
    short: "Sinyal ve güç ileten izole tel; kesit, akım, gerilim, shield, bükülme, eklem geçişi ve EMC özellikleri.",
    category: "comm",
    whatItDoes:
      "Elektrik akımını ve sinyali iletir; kesit (AWG), akım, gerilim izolasyonu, shield, çift. " +
      "İnsansı robotta eklem hareketiyle bükülme; bend radius; strain relief; routing through joints; harness; EMC. " +
      "Sinyal kabloları, güç kabloları ve kombinasyon; konnektör. " +
      "İnsan sinir + damar benzetimi; ancak robot kablo fiziksel yönetimi gerektirir.",
    technical: [
      { label: "Kesit", value: "AWG; mm²; akım; kesin datasheet." },
      { label: "Akım", value: "A tipik; sürekli/zirve; kesin datasheet." },
      { label: "Gerilim", value: "İzolasyon; kesin datasheet." },
      { label: "Shield", value: "Shielded; twisted pair; EMC; kesin datasheet." },
      { label: "Bend radius", value: "Minimum bükülme yarıçapı; esneklik; dynamic flex; kesin datasheet." },
      { label: "Eklem geçişi", value: "Routing through joints; servis; döngü; strain relief." },
      { label: "Harness", value: "Kablo demeti; koruma; yönetim." },
      { label: "Strain relief", value: "Zorlama azaltma; bağlantı koruma." },
      { label: "Konnektör", value: "Connector; locking; kesin." },
      { label: "EMC", value: "Shield; twisted; grounding; kesin." },
    ],
    exampleProducts: [],
    notes: [
      "Bend radius; dynamic flex; eklem ROM.",
      "Strain relief; harness.",
      "EMC; shield.",
      "Kesin datasheet.",
    ],
    anatomy: "Sinir + damar benzetimi; fiziksel kablo yönetimi robota özel.",
  },

  powerCable: {
    key: "powerCable",
    title: "Güç Kablosu (Power Cable)",
    short: "Motor ve elektronik için yüksek akım/gerilim taşıyan kablo; kesit, izolasyon, esneklik, strain relief.",
    category: "comm",
    whatItDoes:
      "Motor fazları, güç bara ve elektronik için güç taşır; akım kaybı, ısınma ve EMC önemlidir. " +
      "Humanoid'de 24/48V tipik; motor faz kablosu; güç dağıtımı; fuse. " +
      "Esnek (flexible silicone) ve bend radius; eklem hareketi; strain relief; shielding. " +
      "İnsan kas/damar benzetimi; ancak elektrik güç.",
    technical: [
      { label: "Kesit", value: "AWG; mm²; akım; kesin datasheet." },
      { label: "Akım", value: "Sürekli/zirve; kesin datasheet." },
      { label: "Gerilim", value: "24V/48V tipik; izolasyon; kesin datasheet." },
      { label: "İzolasyon", value: "Silicone; PVC; sınıf; kesin datasheet." },
      { label: "Esneklik", value: "Flexible; dynamic flex; bend radius; kesin datasheet." },
      { label: "Routing", value: "Eklem geçişi; strain relief; servis." },
      { label: "Fuse", value: "Koruma; kesin." },
      { label: "EMC", value: "Shield; grounding; motor PWM gürültüsü; kesin." },
      { label: "Motor faz", value: "Üç faz; reducer sonrası; kesin." },
    ],
    exampleProducts: [],
    notes: ["Kesit; akım; ısınma.", "Esneklik; bend; strain relief.", "Fuse; EMC.", "24/48V; kesin datasheet."],
    anatomy: "Damar + kas benzetimi.",
  },

  canCable: {
    key: "canCable",
    title: "CAN Kablosu (CAN Pair: CAN_H / CAN_L)",
    short: "CAN için 120Ω twisted pair shielded kablo; CAN_H/CAN_L diferansiyel çift; sonlandırma.",
    category: "comm",
    whatItDoes:
      "CAN_H ve CAN_L diferansiyel sinyal çifti; shielded twisted pair; 120Ω karakteristik empedans tipik. " +
      "İki uçta 120Ω sonlandırma; shield grounding; drain wire; EMC; bus length. " +
      "CAN 2.0A/2.0B ve CAN FD; kesin hız. " +
      "İnsan sinir çifti benzetimi.",
    technical: [
      { label: "Çift", value: "CAN_H / CAN_L; diferansiyel; twisted pair." },
      { label: "Shield", value: "Shielded; drain wire; grounding; EMC." },
      { label: "Empedans", value: "120Ω karakteristik tipik; kesin datasheet." },
      { label: "Sonlandırma", value: "120Ω iki uç; kesin." },
      { label: "Bitrate", value: "~1 Mbit/s klasik; CAN FD; kesin." },
      { label: "Kesit", value: "AWG; kesin datasheet." },
      { label: "Length", value: "Bus length; bitrate; kesin." },
      { label: "EMC", value: "Motor PWM; shield; kesin." },
    ],
    exampleProducts: [],
    notes: ["120Ω sonlandırma; twisted; shielded.", "EMC.", "Length; bitrate.", "Kesin datasheet."],
    anatomy: "Sinir çifti benzetimi.",
  },

  connector: {
    key: "connector",
    title: "Konnektör (Connector)",
    short: "Kablo ve cihaz arasında ayrılabilir elektrik bağlantı; pim sayısı, akım, gerilim, kilitleme, shield, kesin örnekler.",
    category: "comm",
    whatItDoes:
      "Kabloları ve cihazları ayrılabilir şekilde bağlar; pin sayısı, akım, gerilim, kilitleme (locking), keying, shield. " +
      "İnsansı robotta eklem servisi, kablo geçişi, blind mate; EMC; strain relief. " +
      "Örnek stiller (örnek; kesin datasheet): Molex Micro-Fit, JAE, Hirose DF, Samtec; sealed/IP. " +
      "İnsan sinir bağlantı benzetimi.",
    technical: [
      { label: "Pin sayısı", value: "kesin datasheet." },
      { label: "Akım", value: "Pin başına; kesin datasheet." },
      { label: "Gerilim", value: "İzolasyon; kesin datasheet." },
      { label: "Kilitleme", value: "Locking; blind mate; kesin." },
      { label: "Keying", value: "Yanlış bağlantıyı önleme." },
      { label: "Shield", value: "EMC; shielding; kesin." },
      { label: "Örnek stiller", value: "Molex Micro-Fit (örnek), JAE (örnek), Hirose DF (örnek), Samtec (örnek); kesin datasheet." },
      { label: "Sealed / IP", value: "Toz/su; IP; kesin." },
      { label: "Strain relief", value: "Zorlama; kesin." },
      { label: "Bend radius", value: "kesin datasheet." },
    ],
    exampleProducts: [
      "Molex Micro-Fit (örnek)",
      "JAE konnektör (örnek)",
      "Hirose DF (örnek)",
      "Samtec (örnek)",
    ],
    notes: [
      "Örnek stiller; kesin datasheet; iddia yok.",
      "Locking; keying; EMC.",
      "Sealed; IP.",
      "Strain relief; bend.",
    ],
    anatomy: "Sinir bağlantı benzetimi.",
  },

  // ----------------------------------- SENSÖR -----------------------------------

  cameraRgb: {
    key: "cameraRgb",
    title: "RGB Kamera",
    short: "Görsel algı için renkli kamera; çözünürlük, kare hızı, lens, arayüz örnekleri (tipik).",
    category: "sensor",
    whatItDoes:
      "Renkli görüntü üreten kamera; insan gözünün renk algısı benzetimi. " +
      "İnsansı robotta navigasyon, nesne algısı, insan takibi, manipülasyon. " +
      "Çözünürlük, FPS, global/rolling shutter, FOV, lens, arayüz (MIPI CSI/USB), IR. " +
      "Sayısal örnekler tipiktir; kesin datasheet kontrol.",
    technical: [
      { label: "Çözünürlük", value: "Örnek 1920×1080 tipik; kesin datasheet." },
      { label: "FPS", value: "Örnek 30/60 tipik; kesin datasheet." },
      { label: "Shutter", value: "Global vs rolling; kesin datasheet." },
      { label: "FOV", value: "Lens; kesin datasheet." },
      { label: "Arayüz", value: "MIPI CSI; USB; kesin datasheet." },
      { label: "Renk", value: "RGB; kesin datasheet." },
      { label: "IR", value: "İsteğe bağlı; kesin datasheet." },
      { label: "Lens", value: "C-mount; M12; kesin datasheet." },
    ],
    exampleProducts: ["RGB kamera (örnek)", "USB webcam (örnek)", "MIPI CSI kamera (örnek)"],
    notes: ["Örnekler tipik; kesin datasheet.", "Shutter; FPS.", "EMC; montaj."],
    anatomy: "İnsan gözünün renk algısı benzetimi.",
  },

  cameraStereo: {
    key: "cameraStereo",
    title: "Stereo Kamera Çifti",
    short: "İki senkron RGB kamera; baseline ile disparity tabanlı derinlik; insan binoküler görü benzetimi.",
    category: "sensor",
    whatItDoes:
      "İki kamerayla stereo çift; baseline (kamera arası mesafe); senkron; disparity → derinlik. " +
      "İnsan binoküler görü benzetimi. " +
      "Çözünürlük, FPS, baseline, FOV, IMU opsiyonel; kalibrasyon. " +
      "Örnekler tipik; kesin datasheet.",
    technical: [
      { label: "Stereo çift", value: "İki kamera; senkron; kesin datasheet." },
      { label: "Baseline", value: "Kamera arası mesafe mm; derinlik; kesin datasheet." },
      { label: "Çözünürlük", value: "kesin datasheet." },
      { label: "FPS", value: "kesin datasheet." },
      { label: "Disparity", value: "Stereo eşleme; derinlik; kesin." },
      { label: "Kalibrasyon", value: "Intrinsic/extrinsic; kesin." },
      { label: "IMU", value: "Opsiyonel; kesin datasheet." },
      { label: "FOV", value: "kesin datasheet." },
    ],
    exampleProducts: ["Stereo kamera çifti (örnek)", "Stereo derinlik kamera (örnek)"],
    notes: ["Baseline; kalibrasyon.", "Senkron.", "Kesin datasheet."],
    anatomy: "İnsan binoküler görü.",
  },

  depthSensor: {
    key: "depthSensor",
    title: "Derinlik Sensörü (Depth Sensor)",
    short: "Derinlik haritası üreten sensör; structured light, IR stereo veya ToF; örnek Intel RealSense D435i (örnek değerler).",
    category: "sensor",
    whatItDoes:
      "3D derinlik üretir; structured light, IR stereo veya ToF; insan görsel derinlik benzetimi. " +
      "Örnek Intel RealSense D435i (örnek; kesin datasheet kontrol): depth 1280×720@90 tipik, ~0.3–3 m yaklaşık (uzun menzil ~10 m'e kadar örnek), FOV ~87°×58°, IR, IMU. " +
      "Ayrıca ToF ve structured light alternatifleri. " +
      "Sayısal değerler örnektir; kesin datasheet.",
    technical: [
      { label: "Teknoloji", value: "Structured light; IR stereo; ToF; kesin datasheet." },
      { label: "Örnek D435i", value: "Intel RealSense D435i örnek; depth 1280×720@90; ~0.3–3 m yaklaşık; uzun ~10 m; FOV ~87°×58°; IR; IMU; kesin datasheet." },
      { label: "Menzil", value: "Min/max; kesin datasheet." },
      { label: "FOV", value: "kesin datasheet." },
      { label: "FPS", value: "kesin datasheet." },
      { label: "IMU", value: "Opsiyonel; kesin datasheet." },
      { label: "IR", value: "Projektör; kesin datasheet." },
      { label: "Arayüz", value: "USB; kesin datasheet." },
    ],
    exampleProducts: ["Intel RealSense D435i (örnek)", "ToF kamera (örnek)", "Structured light sensör (örnek)"],
    notes: ["Örnek D435i; kesin datasheet.", "Menzil; ışık.", "Kalibrasyon.", "EMC."],
    anatomy: "Görsel derinlik algısı benzetimi.",
  },

  lidar: {
    key: "lidar",
    title: "LiDAR",
    short: "Lazer ile 3D nokta bulutu üreten uzaklık sensörü; örnek Livox Mid-360 (örnek değerler).",
    category: "sensor",
    whatItDoes:
      "Lazer tarama ile 3D nokta bulutu; navigasyon, haritalama, kaçınma; insan görme + uzaklık benzetimi. " +
      "Örnek Livox Mid-360 (örnek; kesin datasheet kontrol): 360° yatay FOV, dikey -7°..+52°, ~40 m, ~200k pts/s, 10 Hz, built-in IMU, non-repetitive scanning. " +
      "Menzil/FOV değişir; kesin datasheet.",
    technical: [
      { label: "Örnek Mid-360", value: "Livox Mid-360 örnek; 360° yatay; dikey -7°..+52°; ~40 m; ~200k pts/s; 10 Hz; built-in IMU; non-repetitive; kesin datasheet." },
      { label: "FOV", value: "kesin datasheet." },
      { label: "Menzil", value: "kesin datasheet." },
      { label: "Puan oranı", value: "pts/s; kesin datasheet." },
      { label: "FPS", value: "Hz; kesin datasheet." },
      { label: "IMU", value: "built-in; kesin datasheet." },
      { label: "Tarama", value: "non-repetitive; kesin datasheet." },
      { label: "Arayüz", value: "Ethernet; kesin datasheet." },
    ],
    exampleProducts: ["Livox Mid-360 (örnek)", "Spinning LiDAR (örnek)", "Solid-state LiDAR (örnek)"],
    notes: ["Örnek Mid-360; kesin datasheet.", "Menzil/FOV değişir.", "EMC; montaj.", "Kalibrasyon."],
    anatomy: "Uzaklık algısı benzetimi.",
  },

  imu: {
    key: "imu",
    title: "IMU (Ataletsel Ölçüm Birimi; 6-DoF)",
    short: "3 eksenli ivmeölçer + 3 eksenli jiroskop; 6-DoF; denge ve durum kestirimi; örnek BMI055/BMI088/ICM-42688-P.",
    category: "sensor",
    whatItDoes:
      "6-DoF ataletsel sensör; lineer ivme + açısal hız; insan vestibüler sistem (denge organı) benzetimi. " +
      "İnsansı robotta denge, orientation, state estimation (sensor fusion); eklem/oynak durum. " +
      "Örnekler (örnek; kesin datasheet): BMI055, BMI088, ICM-42688-P. " +
      "Bias, noise, calibration, temperature; output rate.",
    technical: [
      { label: "DoF", value: "6-DoF; 3-axis accel + 3-axis gyro." },
      { label: "Örnek parçalar", value: "BMI055 (örnek), BMI088 (örnek), ICM-42688-P (örnek); kesin datasheet." },
      { label: "Bias", value: "Offset; calibration; drift; kesin datasheet." },
      { label: "Noise", value: "Density; ARW/VRW; kesin datasheet." },
      { label: "Kalibrasyon", value: "Bias; scale; axis alignment; temperature; kesin." },
      { label: "Output rate", value: "Hz; kesin datasheet." },
      { label: "Sıcaklık", value: "Kompanzasyon; kesin datasheet." },
      { label: "Fusion", value: "Kalman/complementary; orientation; denge; kesin." },
    ],
    exampleProducts: ["BMI055 (örnek)", "BMI088 (örnek)", "ICM-42688-P (örnek)"],
    notes: ["Örnekler; kesin datasheet.", "Bias/noise; kalibrasyon.", "Sensor fusion.", "Denge/state estimation."],
    anatomy: "Vestibüler sistem (kulak içi denge organı).",
  },

  microphone: {
    key: "microphone",
    title: "Mikrofon (Microphone; Opsiyonel)",
    short: "Ses girişi; MEMS mikrofon; konuşma, çevre sesi; opsiyonel; insan kulak benzetimi.",
    category: "sensor",
    whatItDoes:
      "Ses sinyalini elektrik sinyaline çevirir; konuşma arayüzü, çevre algısı; opsiyonel bileşen. " +
      "İnsan kulak/işitme benzetimi. " +
      "MEMS; sample rate; noise; beamforming; placement; EMC. " +
      "Örnekler tipik; kesin datasheet.",
    technical: [
      { label: "Tür", value: "MEMS; elektret; kesin datasheet." },
      { label: "Sample rate", value: "kHz; kesin datasheet." },
      { label: "Noise", value: "dB; kesin datasheet." },
      { label: "Beamforming", value: "Çoklu mikrofon; kesin." },
      { label: "Placement", value: "Kulak/boyun/torso; EMC; kesin." },
      { label: "Arayüz", value: "I2S; analog; kesin datasheet." },
      { label: "Opsiyonel", value: "Gerekli değil." },
      { label: "Motor gürültüsü", value: "Aktüatör gürültüsü; sönüm; kesin." },
    ],
    exampleProducts: ["MEMS mikrofon (örnek)", "Mikrofon dizisi (örnek)"],
    notes: ["Opsiyonel.", "Gürültü; EMC.", "Kesin datasheet."],
    anatomy: "İnsan kulak/işitme benzetimi.",
  },

  // ------------------------------------ EL ------------------------------------

  hand: {
    key: "hand",
    title: "El (Humanoid Hand)",
    short: "İnsansı el; çoklu serbestlik; tendon veya doğrudan sürüş; kavrama ve dokunsal sensör.",
    category: "hand",
    whatItDoes:
      "İnsansı robotun efektörü; nesne kavrama, manipülasyon; insan eliyle karşılaştırma. " +
      "DoF sayısı; tendon-driven vs direct drive; kavrama kuvveti; uyumluluk; tactile sensör. " +
      "İnsan el anatomisi; robot eli benzeri kinematik.",
    technical: [
      { label: "DoF", value: "Serbestlik sayısı; kesin tasarım." },
      { label: "Sürüş", value: "Tendon-driven vs direct drive; kesin." },
      { label: "Kavrama", value: "Power grasp; precision pinch; kesin." },
      { label: "Kuvvet", value: "Grip force N tipik; kesin datasheet." },
      { label: "Payload", value: "Taşıma; kesin." },
      { label: "Compliance", value: "Uyumluluk; güvenli; kesin." },
      { label: "Tactile", value: "Dokunsal sensör; kesin." },
      { label: "Anatomi", value: "İnsan el; kinematik; kesin." },
    ],
    exampleProducts: ["Robot el (örnek)", "Tendon-driven el (örnek)", "Direct-drive el (örnek)"],
    notes: ["Tendon vs direct drive.", "DoF; kuvvet.", "Tactile.", "Compliance.", "Kesin datasheet."],
    anatomy: "İnsan el.",
  },

  finger: {
    key: "finger",
    title: "Parmak (Finger)",
    short: "El parmağı; birden çok eklem; tendon sürüş; dokunsal sensör; kavrama.",
    category: "hand",
    whatItDoes:
      "El parmağı; birden çok revolute eklem; tendon-driven veya direct drive; kavrama; tactile. " +
      "İnsan parmak anatomisi; MCP/PIP/DIP eklemleri. " +
      "Kuvvet, compliance, sensör.",
    technical: [
      { label: "Eklemler", value: "MCP/PIP/DIP tipik insan; robot benzeri; kesin tasarım." },
      { label: "DoF", value: "kesin tasarım." },
      { label: "Sürüş", value: "Tendon-driven; direct drive; kesin." },
      { label: "Tactile", value: "Dokunsal sensör; kesin." },
      { label: "Kuvvet", value: "kesin datasheet." },
      { label: "Compliance", value: "kesin." },
      { label: "Bağlantı", value: "El kasası; kesin." },
      { label: "Anatomi", value: "İnsan parmak." },
    ],
    exampleProducts: ["Robot parmak (örnek)", "Tendon-driven parmak (örnek)"],
    notes: ["Tendon; tactile.", "Eklemler.", "Kuvvet.", "Kesin datasheet."],
    anatomy: "İnsan parmak; MCP/PIP/DIP.",
  },
};
