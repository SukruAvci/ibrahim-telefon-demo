window.MODELS = [
{ brand: "Apple", name: "iPhone 17 serisi" },
{ brand: "Apple", name: "iPhone 16 serisi" },
{ brand: "Apple", name: "iPhone 15 serisi" },
{ brand: "Apple", name: "iPhone 14 serisi" },
{ brand: "Apple", name: "iPhone 13 serisi" },
{ brand: "Apple", name: "iPhone 12 serisi" },
{ brand: "Apple", name: "iPhone 11 ve eski" },
{ brand: "Apple", name: "Modelimi bilmiyorum", unknown: true },
{ brand: "Samsung", name: "Galaxy S serisi" },
{ brand: "Samsung", name: "Galaxy A serisi" },
{ brand: "Samsung", name: "Galaxy Z (katlanır)" },
{ brand: "Samsung", name: "Galaxy M / diğer" },
{ brand: "Samsung", name: "Modelimi bilmiyorum", unknown: true },
{ brand: "Xiaomi", name: "Xiaomi / Mi serisi" },
{ brand: "Xiaomi", name: "Redmi Note serisi" },
{ brand: "Xiaomi", name: "Redmi serisi" },
{ brand: "Xiaomi", name: "Poco serisi" },
{ brand: "Xiaomi", name: "Modelimi bilmiyorum", unknown: true },
{ brand: "Diğer", name: "Diğer telefon" },
{ brand: "Diğer", name: "Tablet" }
];
window.REPAIRS = [
{ id: "ekran",   name: "Ekran değişimi",         hint: "Kırık, çizgili ya da dokunmatik çalışmıyor", group: "sik", mins: "" },
{ id: "batarya", name: "Batarya değişimi",       hint: "Çabuk bitiyor, şişti, kendini kapatıyor", group: "sik", mins: "" },
{ id: "sarj",    name: "Şarj soketi değişimi",   hint: "Şarj almıyor, kablo oynuyor", group: "sik", mins: "" },
{ id: "anakart", name: "Anakart tamiri",         hint: "Açılmıyor, logoda takılıyor", group: "teshis", mins: "", diag: true },
{ id: "su",      name: "Suya düşen, ıslanan cihaz", hint: "Su, çay ya da başka bir sıvı değdi", group: "teshis", mins: "", diag: true },
{ id: "yazilim", name: "Yazılım işleri",         hint: "Donuyor, yavaşladı ya da güncelleme sorunu", group: "diger", mins: "" },
{ id: "guc",     name: "Güç tuşu tamiri",        hint: "Tuş basmıyor ya da takılı kaldı", group: "diger", mins: "" },
{ id: "ses",     name: "Hoparlör ve mikrofon",   hint: "Ses gelmiyor, karşı taraf duymuyor", group: "diger", mins: "" },
{ id: "tablet",  name: "Tablet tamiri",          hint: "Tablette ekran, batarya, şarj", device: { brand: "Diğer", model: "Tablet" } }
];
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
