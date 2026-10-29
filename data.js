// Dükkan sahibinin düzenleyeceği TEK dosya: bilgiler, fiyatlar, ürünler burada.

window.SHOP = {
  name: "İbrahim Telefon",
  district: "Ufuktepe, Keçiören",
  phone: "0506 051 74 06",
  whatsapp: "905060517406", // başında + olmadan, ülke koduyla
  address: "Osmangazi Caddesi No:22/A, Ufuktepe, Keçiören / Ankara",
  street: "Osmangazi Caddesi No:22/A", city: "Keçiören", region: "Ankara", postalCode: "06280",
  // Ticari bilgiler: doldurursanız sayfa altında ve gizlilik sayfasında görünür, boşsa hiç gösterilmez.
  legal: { title: "", taxOffice: "", taxNo: "" },
  // Tıklama ölçümü (çerezsiz, ücretsiz): goatcounter.com'da hesap açıp site kodunu buraya yazın. Boşsa ölçüm kapalıdır.
  analytics: { goatcounter: "" },
  lat: 40.0089997, lng: 32.8573411, // Google Haritalar kaydından
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=40.0089997,32.8573411",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=40.0089997,32.8573411",
  // Stok listesini Google E-Tablolar'dan okumak için: Dosya > Paylaş > Web'de yayınla > CSV bağlantısını buraya yapıştırın.
  // Sütunlar için stok-sablon.csv dosyasına bakın. Boşsa aşağıdaki PHONES listesi kullanılır.
  stockSheetUrl: "",
  reviewUrl: "", // Google "yorum yaz" bağlantısı; boşsa harita bağlantısı kullanılır
  rating: { score: 5.0, count: 375 }, // Google kaydından; güncel değilse değiştirin
  warrantyMonths: 1, // yapılan tamirlere verilen garanti
  // 0 = Pazar ... 6 = Cumartesi; null = kapalı.
  hours: {
    0: null,
    1: ["09:30", "23:00"], 2: ["09:30", "23:00"], 3: ["09:30", "23:00"],
    4: ["09:30", "23:00"], 5: ["09:30", "23:00"], 6: ["10:00", "23:00"]
  }
};

// tier: pro | mid | eco → fiyat tablosunu belirler (fiyatlar girilince kullanılır)
window.MODELS = [
  { brand: "Apple", name: "iPhone 15 serisi", tier: "pro" },
  { brand: "Apple", name: "iPhone 14 serisi", tier: "pro" },
  { brand: "Apple", name: "iPhone 13 serisi", tier: "mid" },
  { brand: "Apple", name: "iPhone 12 serisi", tier: "mid" },
  { brand: "Apple", name: "iPhone 11 ve eski", tier: "eco" },
  { brand: "Apple", name: "Modelimi bilmiyorum", tier: null },
  { brand: "Samsung", name: "Galaxy S serisi", tier: "pro" },
  { brand: "Samsung", name: "Galaxy A serisi", tier: "mid" },
  { brand: "Samsung", name: "Galaxy M / diğer", tier: "eco" },
  { brand: "Samsung", name: "Modelimi bilmiyorum", tier: null },
  { brand: "Xiaomi", name: "Xiaomi / Mi serisi", tier: "mid" },
  { brand: "Xiaomi", name: "Redmi serisi", tier: "eco" },
  { brand: "Xiaomi", name: "Modelimi bilmiyorum", tier: null },
  { brand: "Diğer", name: "Diğer telefon", tier: "eco" },
  { brand: "Diğer", name: "Tablet", tier: "eco" }
];

// prices: [pro, mid, eco] TL (orta nokta; ekranda ±%10 aralık gösterilir).
// prices: null ise fiyat gösterilmez, müşteri WhatsApp'a yönlendirilir.
// diag: true ise "önce teşhis gerekir" mesajı gösterilir.
// mins: "30–60 dk" gibi süre yazılırsa gösterilir; boşsa gösterilmez.
// hint: müşterinin kendi şikâyetiyle kısa açıklama (hizmet kartında görünür).
// group: hesaplayıcıdaki arıza grubu (sik · teshis · diger).
// device: bu bir arıza değil cihaz türüdür; yalnızca hizmet kartı olur, tıklanınca o cihazı seçer.
window.REPAIRS = [
  { id: "ekran",   name: "Ekran değişimi",         hint: "Kırık, çizgili ya da dokunmatik çalışmıyor", group: "sik", mins: "", prices: null },
  { id: "batarya", name: "Batarya değişimi",       hint: "Çabuk bitiyor, şişti, kendini kapatıyor", group: "sik", mins: "", prices: null },
  { id: "sarj",    name: "Şarj soketi değişimi",   hint: "Şarj almıyor, kablo oynuyor", group: "sik", mins: "", prices: null },
  { id: "anakart", name: "Anakart tamiri",         hint: "Açılmıyor, logoda takılıyor", group: "teshis", mins: "", prices: null, diag: true },
  { id: "su",      name: "Suya düşen, ıslanan cihaz", hint: "Su, çay ya da başka bir sıvı değdi", group: "teshis", mins: "", prices: null, diag: true },
  { id: "yazilim", name: "Kayıt ve yazılım işleri", hint: "Donuyor, güncelleme ya da kayıt sorunu", group: "diger", mins: "", prices: null },
  { id: "guc",     name: "Güç tuşu tamiri",        hint: "Tuş basmıyor ya da takılı kaldı", group: "diger", mins: "", prices: null },
  { id: "ses",     name: "Hoparlör ve mikrofon",   hint: "Ses gelmiyor, karşı taraf duymuyor", group: "diger", mins: "", prices: null },
  { id: "tablet",  name: "Tablet tamiri",          hint: "Tablette ekran, batarya, şarj", device: { brand: "Diğer", model: "Tablet" } }
];

// DEMO: gerçek fiyatlar girilene kadar hesaplayıcının nasıl çalıştığını göstermek için ÖRNEK fiyatlar.
// Sonuçta "Örnek fiyat" etiketi çıkar. Gerçek fiyatları REPAIRS içindeki prices alanına yazınca bunlar devre dışı kalır.
// Yayından önce DEMO_PRICES = false yapın. Sıra: [üst model, orta model, alt model]
window.DEMO_PRICES = true;
window.DEMO_TABLE = {
  ekran:   [9000, 5500, 2500],
  batarya: [2500, 1600, 800],
  sarj:    [2000, 1300, 700],
  yazilim: [600, 500, 400],
  guc:     [1200, 800, 500],
  ses:     [1200, 800, 500],
  tablet:  [2500, 2000, 1500]
};

// Satışa hazır telefonlar. Gerçek stoğu buraya (ya da Google E-Tablolar'a, yukarıya bakın) girin.
// grade: A+ (sıfır gibi) · A (çok iyi) · B (hafif izli). refurb: true ise "Yenilenmiş ürün" etiketi basılır.
// image: "images/iphone13.jpg" gibi bir fotoğraf yolu (boşsa çizim gösterilir).
// Örnek kayıt:
// { brand: "Apple", name: "iPhone 13", storage: "128 GB", grade: "A", battery: 91, price: 21500, warranty: 3, image: "", refurb: false }
window.PHONES = [];

// Gerçek stok girilene kadar vitrin düzenini göstermek için ÖRNEK kartlar.
// Siteyi yayına almadan önce SAMPLE_STOCK = false yapın (stok girildiğinde zaten otomatik kapanır).
window.SAMPLE_STOCK = true;
window.PHONES_SAMPLE = [
  { brand: "Apple",   name: "iPhone 13",     storage: "128 GB", grade: "A",  battery: 91, price: 21500, warranty: 3, color: "#2f3e55" },
  { brand: "Apple",   name: "iPhone 12",     storage: "64 GB",  grade: "B",  battery: 86, price: 15900, warranty: 3, color: "#3b6b5a" },
  { brand: "Apple",   name: "iPhone 14 Pro", storage: "256 GB", grade: "A+", battery: 94, price: 38900, warranty: 3, color: "#4a3f63" },
  { brand: "Samsung", name: "Galaxy S22",    storage: "128 GB", grade: "A",  battery: 89, price: 16500, warranty: 3, color: "#6b3f4e" },
  { brand: "Samsung", name: "Galaxy A54",    storage: "128 GB", grade: "A+", battery: 96, price: 12900, warranty: 3, color: "#3d5a7a" },
  { brand: "Xiaomi",  name: "Redmi Note 12", storage: "128 GB", grade: "B",  battery: 85, price: 5900,  warranty: 3, color: "#5a6b3d" }
];

// Dükkândan kareler (images/ klasöründeki dosyalar). Yenisini eklemek için dosyayı klasöre atıp buraya satır yazın.
window.GALLERY = [
  { src: "images/dukkan-ic.jpg",         alt: "Dükkânın içi: raflarda telefon aksesuarları", cap: "Dükkânımız" },
  { src: "images/anakart-mikroskop.jpg", alt: "Mikroskop altında bir telefon anakartı",        cap: "Anakart onarımı" },
  { src: "images/arka-cam-hasari.jpg",   alt: "Arka camı kırılmış mavi iPhone",                cap: "Arka cam hasarı" },
  { src: "images/raf-telefon.jpg",       alt: "Elde tutulan telefon, arkada ekran koruyucu rafları", cap: "Telefon ve aksesuar rafı" },
  { src: "images/sarj-aletleri.jpg",     alt: "Yığın hâlinde şarj aletleri ve kablolar",       cap: "Şarj aletleri" }
];

window.FAQ = [
  ["Fiyat nasıl belirleniyor?", "Modelinize ve arızaya göre değişir. Modelinizi ve sorunu WhatsApp'tan yazın, fiyatı söyleyelim. Siz onaylamadan işleme başlamayız."],
  ["Tamir ne kadar sürer?", "Arızaya ve parçanın stokta olup olmadığına göre değişir. Cihazı gördükten sonra süreyi söyleriz."],
  ["Garanti veriyor musunuz?", "Evet, yaptığımız tamirlere {garanti} ay garanti veriyoruz. Kapsamını işlemden önce söyleriz."],
  ["Verilerim silinir mi?", "Ekran, batarya gibi işlemlerde verilere dokunulmaz. Yine de tamirden önce yedek almanızı öneririz; yazılım işlemlerinde bu gerekir."],
  ["Cihazımı adresimden alıyor musunuz?", "Ankara içinde adresinizden alıp tamirden sonra teslim ediyoruz. Ayrıntı için arayın ya da WhatsApp'tan yazın."],
  ["Telefon alım satımı yapıyor musunuz?", "Evet, sıfır ve ikinci el telefon alım satımı yapıyoruz. Aradığınız modeli ya da satmak istediğinizi yazın, durumunu ve fiyatını konuşalım."]
];

// Gerçek müşteri yorumlarını buraya ekleyin (Google'dan izinle kopyalayın).
window.REVIEWS = [
  // { name: "Ayşe K.", text: "…", stars: 5 }
];
