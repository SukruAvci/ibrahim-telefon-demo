// Dükkan sahibinin düzenleyeceği TEK dosya: bilgiler, fiyatlar, ürünler burada.

window.SHOP = {
  name: "İbrahim Telefon",
  district: "Ufuktepe, Keçiören",
  phone: "0506 051 74 06",
  whatsapp: "905060517406", // başında + olmadan, ülke koduyla
  address: "Osmangazi Caddesi No:22/A, Ufuktepe, Keçiören / Ankara",
  street: "Osmangazi Caddesi No:22/A", city: "Keçiören", region: "Ankara", postalCode: "06280",
  email: "", // YAYINDAN ÖNCE ZORUNLU: sayfa altında ve KVKK metninde görünür
  // Ticari bilgiler: doldurursanız sayfa altında ve KVKK metninde görünür, boşsa gösterilmez.
  // YAYINDAN ÖNCE ZORUNLU: title (ticari unvan, ör. "İbrahim ... - İbrahim Telefon").
  legal: { title: "", taxOffice: "", taxNo: "" },
  lat: 40.0089997, lng: 32.8573411, // Google Haritalar kaydından
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=40.0089997,32.8573411",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=40.0089997,32.8573411",
  // İşletmenin Google Haritalar profili ("Google Yorumlarımızı İnceleyin" düğmesi). Google'da işletmeyi açıp
  // "Paylaş > Bağlantıyı kopyala" ile alınan kesin bağlantıyı buraya yapıştırın. Şimdilik ad + adres araması.
  reviewUrl: "https://www.google.com/maps/search/?api=1&query=Telefoncum%20Osmangazi%20Caddesi%2022%2FA%20Ke%C3%A7i%C3%B6ren%20Ankara",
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
  { id: "yazilim", name: "Yazılım işleri",         hint: "Donuyor, yavaşladı ya da güncelleme sorunu", group: "diger", mins: "", prices: null },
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

// Dükkân fotoğrafları: YALNIZCA dükkânın kendisinin çektiği / Google işletme kaydına kendisinin eklediği fotoğraflar.
// Dosyalar assets/images/ klasöründe (EXIF temizlenmiş WebP). src boş bırakılırsa yerinde "Fotoğraf eklenecek" alanı görünür.
// İlk ekran fotoğrafı index.html içinde: assets/images/tezgah.webp
window.GALLERY = [
  { src: "assets/images/dukkan-ic.webp",         alt: "Dükkânın içi: raflarda telefon aksesuarları", cap: "Dükkânımız" },
  { src: "assets/images/anakart-mikroskop.webp", alt: "Mikroskop altında bir telefon anakartı",        cap: "Anakart onarımı" },
  { src: "assets/images/arka-cam-hasari.webp",   alt: "Arka camı kırılmış mavi bir telefon",           cap: "Arka cam hasarı" },
  { src: "assets/images/raf-telefon.webp",       alt: "Elde tutulan telefon, arkada ekran koruyucu rafları", cap: "Telefon ve aksesuar rafı" },
  { src: "assets/images/sarj-aletleri.webp",     alt: "Yığın hâlinde şarj aletleri ve kablolar",       cap: "Şarj aletleri" }
];

window.FAQ = [
  ["Fiyat nasıl belirleniyor?", "Modelinize ve arızaya göre değişir. Modelinizi ve sorunu WhatsApp'tan yazın, fiyatı söyleyelim. Siz onaylamadan işleme başlamayız."],
  ["Tamir ne kadar sürer?", "Arızaya ve parçanın stokta olup olmadığına göre değişir. Cihazı gördükten sonra süreyi söyleriz."],
  ["Garanti veriyor musunuz?", "Evet, yaptığımız tamirlere {garanti} ay işçilik garantisi veriyoruz. Sıvı teması ve fiziksel darbeden kaynaklanan arızalar garanti kapsamı dışındadır. Kapsamı işlemden önce söyleriz."],
  ["Verilerim silinir mi?", "Ekran, batarya gibi işlemlerde verilere dokunulmaz. Yine de tamirden önce yedek almanızı öneririz; yazılım işlemlerinde bu gerekir."],
  ["Cihazımı adresimden alıyor musunuz?", "Ankara içinde adresinizden alıp tamirden sonra teslim ediyoruz. Ayrıntı için arayın ya da WhatsApp'tan yazın."],
  ["Telefon alım satımı ve takas yapıyor musunuz?", "Evet, sıfır ve ikinci el telefon alım satımı ve takas yapıyoruz. Aradığınız modeli ya da satmak, takas etmek istediğiniz telefonu WhatsApp'tan yazın, durumunu ve fiyatını konuşalım."]
];
