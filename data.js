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
window.HERO_PHOTOS = {
ekran:   { src: "assets/images/arka-cam-hasari.webp",   alt: "Camı kırılmış, tamir tezgâhında bekleyen mavi bir telefon" },
anakart: { src: "assets/images/anakart-mikroskop.webp", alt: "Mikroskop altında onarılan bir telefon anakartı" }
};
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
["Garanti veriyor musunuz?", "Evet, yaptığımız tamirlere {garanti} ay işçilik garantisi veriyoruz. Sıvı teması ve fiziksel darbeden kaynaklanan arızalar garanti kapsamı dışındadır. Kapsamı işlemden önce söyleriz. Bu garanti, 6502 sayılı Tüketicinin Korunması Hakkında Kanun'dan doğan yasal haklarınızı kısıtlamaz."],
["Verilerim silinir mi?", "Ekran, batarya gibi işlemlerde verilere dokunulmaz. Yine de tamirden önce yedek almanızı öneririz; yazılım işlemlerinde bu gerekir."],
["Cihazımı adresimden alıyor musunuz?", "Ankara içinde adresinizden alıp tamirden sonra teslim ediyoruz. Ayrıntı için arayın ya da WhatsApp'tan yazın."],
["Telefon alım satımı ve takas yapıyor musunuz?", "Evet, sıfır ve ikinci el telefon alım satımı ve takas yapıyoruz. Aradığınız modeli ya da satmak, takas etmek istediğiniz telefonu WhatsApp'tan yazın, durumunu ve fiyatını konuşalım."]
];
