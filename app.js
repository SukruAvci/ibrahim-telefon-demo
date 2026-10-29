(function () {
  const S = window.SHOP;
  const $ = (s, r = document) => r.querySelector(s);
  const tl = n => n.toLocaleString("tr-TR") + " ₺";
  const wa = msg => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
  // Gerçek fiyat varsa o; yoksa ve demo açıksa örnek fiyat; ikisi de yoksa null.
  const prices = r => r.prices || (window.DEMO_PRICES && DEMO_TABLE[r.id]) || null;
  const isDemo = r => !r.prices && !!prices(r);
  const hasPrices = REPAIRS.some(r => prices(r));
  // Kartlar ve hesaplayıcı aynı aralığı gösterir: orta nokta ±%10, 50 TL'ye yuvarlı.
  const range = mid => [Math.round(mid * 0.9 / 50) * 50, Math.round(mid * 1.1 / 50) * 50];

  // Tek çizgi stilinde ikonlar (24px ızgara, 1.8 çizgi).
  const svg = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    ekran:   '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9.5 7.5l3 3-2 2 3.5 4"/>',
    batarya: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3M6.5 10v4M9.5 10v4"/>',
    sarj:    '<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21"/>',
    anakart: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
    su:      '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    yazilim: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    guc:     '<path d="M12 3v8"/><path d="M7.05 6.5a7 7 0 1 0 9.9 0"/>',
    ses:     '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    tablet:  '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M10.5 18h3"/>'
  };
  const GROUPS = [["sik", "Sık yapılanlar"], ["teshis", "Önce teşhis gerekir"], ["diger", "Diğer"]];
  const faults = REPAIRS.filter(r => !r.device);

  // ---- Genel bağlamalar ----
  document.querySelectorAll("[data-shop]").forEach(el => {
    const k = el.dataset.shop;
    el.textContent = k === "warranty" ? S.warrantyMonths : k === "initial" ? S.name[0] : S[k];
  });
  $("#yr").textContent = new Date().getFullYear();
  document.querySelectorAll("[data-call]").forEach(a => a.href = "tel:" + S.phone.replace(/\s/g, ""));
  document.querySelectorAll("[data-wa]").forEach(a => a.href = wa("Merhaba, bilgi almak istiyorum."));
  document.querySelectorAll("[data-maps]").forEach(a => a.href = S.directionsUrl || S.mapsUrl);
  $("#mapFrame").src = `https://www.google.com/maps?q=${S.lat},${S.lng}&z=17&output=embed`;

  // ---- Galeri ----
  $("#gallery").innerHTML = GALLERY.map(g =>
    `<figure><img src="${g.src}" alt="${g.alt}" loading="lazy"><figcaption>${g.cap}</figcaption></figure>`).join("");

  const score = S.rating && S.rating.score.toLocaleString("tr-TR", { minimumFractionDigits: 1 });

  // ---- Açık / kapalı durumu ----
  const days = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  // Saat ekleri okunuşun son sözcüğüne göre: "23:00'e", "20:00'ye", "09:30'da", "13:00'te".
  const DAT = { 0: "'a", 1: "'e", 2: "'ye", 3: "'e", 4: "'e", 5: "'e", 6: "'ya", 7: "'ye", 8: "'e", 9: "'a", 10: "'a", 20: "'ye", 30: "'a", 40: "'a", 50: "'ye" };
  const LOC = { 0: "'da", 1: "'de", 2: "'de", 3: "'te", 4: "'te", 5: "'te", 6: "'da", 7: "'de", 8: "'de", 9: "'da", 10: "'da", 20: "'de", 30: "'da", 40: "'ta", 50: "'de" };
  const ek = (t, map) => { const [h, m] = t.split(":").map(Number); const n = m || h; return t + map[n % 10 || n]; };
  const dat = t => ek(t, DAT), loc = t => ek(t, LOC);
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  // Dükkânın saati: ziyaretçinin cihazı başka saat diliminde olsa da İstanbul saatine göre.
  const shopNow = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), min: +p.hour * 60 + +p.minute };
  };
  function status() {
    const { day, min: cur } = shopNow(), d = S.hours[day];
    const el = $("#status");
    // .more masaüstünde, .short dar ekranda görünür
    const put = (head, more, short) => { el.innerHTML = `${head}<span class="more"> · ${more}</span><span class="short"> · ${short}</span>`; };
    if (d && cur >= toMin(d[0]) && cur < toMin(d[1])) {
      put("Açık", `${dat(d[1])} kadar`, d[1]); el.className = "status open";
      return;
    }
    el.className = "status closed";
    if (d && cur < toMin(d[0])) { put("Kapalı", `${loc(d[0])} açılır`, d[0]); return; }
    for (let i = 1; i <= 7; i++) {
      const n = S.hours[(day + i) % 7];
      if (n) { put("Kapalı", `${i === 1 ? "Yarın" : days[(day + i) % 7]} ${loc(n[0])} açılır`, n[0]); return; }
    }
    el.textContent = "Kapalı";
  }
  status();
  setInterval(status, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) status(); });

  const order = [1, 2, 3, 4, 5, 6, 0], today = shopNow().day;
  $("#hoursTable").innerHTML = order.map(i => {
    const d = S.hours[i];
    return `<tr class="${i === today ? "today" : ""}"><th scope="row">${days[i]}</th><td>${d ? d.join(" – ") : "Kapalı"}</td></tr>`;
  }).join("");

  // ---- İlk ekran kanıt fişi: dükkânın gerçek farkları, veriden ----
  const openDays = order.filter(i => S.hours[i]);
  const closes = [...new Set(openDays.map(i => S.hours[i][1]))];
  const contiguous = openDays.every((d, k) => k === 0 || order.indexOf(d) === order.indexOf(openDays[k - 1]) + 1);
  const fis = [];
  if (S.rating) fis.push(['<path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9 6.75 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',
    `<strong class="fis-big">${score} ★</strong>`, `Google'da ${S.rating.count} yorum`]);
  if (closes.length === 1) fis.push(['<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    `<strong>${dat(closes[0])} kadar açık</strong>`, contiguous ? `${days[openDays[0]]}–${days[openDays[openDays.length - 1]]}` : "Saatler aşağıda"]);
  fis.push(['<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    "<strong>Adresinizden alalım</strong>",
    `Ankara içi · <a href="${wa("Merhaba, cihazımı adresimden almanızı istiyorum. Semtim ve cihazım: ")}" target="_blank" rel="noopener">Adresimden alın</a>`]);
  fis.push([ICONS.anakart, "<strong>Kart tamiri</strong>", "Mikroskop altında"]);
  $("#heroFis").innerHTML = fis.map(([icon, head, sub]) => `<li>${svg(icon)}${head}<span>${sub}</span></li>`).join("");

  // ---- Chip yardımcıları ----
  // Seçim sonrası grup yeniden çizilir; odağı aynı çipe geri ver (fareyle tıklamada görünür halka çıkmaz).
  function refocus(groupId, value) {
    const again = [...document.querySelectorAll(`#${groupId} .chip`)].find(c => c.dataset.v === value);
    if (again) again.focus({ preventScroll: true });
  }
  // Radyo grubu kuralı: grup tek sekme durağıdır (seçili ya da ilk çip), ok tuşları grup içinde gezer.
  function rove(group) {
    const cs = [...group.querySelectorAll(".chip")];
    const on = cs.find(c => c.getAttribute("aria-checked") === "true") || cs[0];
    cs.forEach(c => { c.tabIndex = c === on ? 0 : -1; });
  }
  function chips(root, items, selected, onPick, extraCls = "") {
    root.innerHTML = "";
    const group = root.closest('[role="radiogroup"]');
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip " + extraCls;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(it.value === selected));
      b.dataset.v = it.value;
      b.textContent = it.label;
      b.onclick = () => { const id = group && group.id; onPick(it.value); if (id) refocus(id, it.value); };
      root.appendChild(b);
    });
    if (group) rove(group);
  }
  document.addEventListener("keydown", e => {
    const chip = e.target.closest && e.target.closest(".chip");
    const group = chip && chip.closest('[role="radiogroup"]');
    if (!group) return;
    const cs = [...group.querySelectorAll(".chip")];
    let i = cs.indexOf(chip);
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (e.key === "Home") i = 0;
    else if (e.key === "End") i = cs.length - 1;
    else if (step) i = (i + step + cs.length) % cs.length;
    else return;
    e.preventDefault();
    cs[i].click();
  });

  // ---- Hizmet kartları ----
  const priceLine = r => prices(r) ? `${tl(range(Math.min(...prices(r)))[0])}'den başlayan` : r.diag ? "Teşhisle belirlenir" : "Fiyat için yazın";
  $("#svcGrid").innerHTML = REPAIRS.map(r => `
    <a class="svc-card" href="#fiyat" data-repair="${r.id}">
      <span class="svc-ico">${svg(ICONS[r.id] || "")}</span>
      <h3>${r.name}</h3>
      <p class="svc-hint">${r.hint}</p>
      <p><b>${priceLine(r)}</b></p>${r.mins ? `\n      <p>${r.mins}</p>` : ""}
    </a>`).join("");
  // Örnek fiyat uyarısı kart başına değil, bölümde bir kez.
  if (REPAIRS.some(isDemo)) $("#svcNote").innerHTML = `<span class="demo-tag">Örnek</span> Kartlardaki fiyatlar örnektir; kesin fiyat cihaz görüldükten sonra verilir.`;
  else $("#svcNote").remove();

  // ---- Fiyat hesaplayıcı ----
  $("#estTitle").textContent = hasPrices ? "Üç tıkta tahmini fiyat." : "Modelini seç, fiyatı söyleyelim.";
  $("#estLead").textContent = hasPrices
    ? "Kesin fiyat cihazı gördükten sonra netleşir. Bu rakam aradığınız aralığı bilmeniz içindir."
    : "Marka, model ve sorunu seçin; hazır mesajı WhatsApp'a taşıyalım, fiyatı hemen söyleyelim.";

  const tierIdx = { pro: 0, mid: 1, eco: 2 };
  const brands = [...new Set(MODELS.map(m => m.brand))];
  const st = { brand: null, model: null, repair: null };

  // Yeni çıkan adımı görünür alana getir; mobil alt çubuk payını CSS'teki scroll-padding-bottom sağlar.
  const smoothScroll = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveal = el => requestAnimationFrame(() => el.scrollIntoView({ block: "nearest", behavior: smoothScroll ? "smooth" : "auto" }));

  function renderEstimator() {
    chips($("#brandChips"), brands.map(b => ({ label: b, value: b })), st.brand, v => {
      st.brand = v; st.model = null; renderEstimator();
    });
    const models = MODELS.filter(m => m.brand === st.brand);
    const mRoot = $("#modelChips");
    if (!st.brand) mRoot.innerHTML = `<span class="hint">Önce marka seçin</span>`;
    else chips(mRoot, models.map(m => ({ label: m.name, value: m.name })), st.model, v => {
      st.model = v; renderEstimator();
      if (!st.repair) reveal($("#repairChips")); // arıza zaten seçiliyse renderResult sonucu gösterir
    });

    const rRoot = $("#repairChips");
    const preset = REPAIRS.find(r => r.id === st.repair);
    if (!st.model) rRoot.innerHTML = preset
      ? `<span class="hint">Seçilen: <b>${preset.name}</b> · önce marka ve model seçin</span>`
      : `<span class="hint">Sonra model seçin</span>`;
    else {
      rRoot.innerHTML = "";
      GROUPS.forEach(([g, label]) => {
        const items = faults.filter(r => r.group === g);
        if (!items.length) return;
        const box = document.createElement("div");
        box.className = "chip-group";
        box.innerHTML = `<span class="chip-group-label">${label}</span><div class="chips"></div>`;
        rRoot.appendChild(box); // önce ekle: chips() radyo grubunu (#repairChips) bulabilsin
        chips(box.lastChild, items.map(r => ({ label: r.name, value: r.id })), st.repair, v => { st.repair = v; renderEstimator(); });
      });
    }

    renderResult();
  }

  function renderResult() {
    const box = $("#result");
    if (!st.model || !st.repair) { box.className = "result"; box.innerHTML = ""; return; }
    reveal(box);
    const model = MODELS.find(m => m.name === st.model && m.brand === st.brand);
    const rep = REPAIRS.find(r => r.id === st.repair);
    const device = model.brand === "Diğer" ? model.name : `${model.brand} ${model.name}`;
    const msg = `Merhaba, ${device} cihazımda "${rep.name}" konusunda fiyat ve süre öğrenmek istiyorum.`;
    const meta = rep.mins ? `Tahmini süre: ${rep.mins} · ` : "";
    box.className = "result on";
    if (!model.tier) {
      const ask = `Merhaba, ${model.brand} telefonumun modelini bilmiyorum. "${rep.name}" konusunda fiyat öğrenmek istiyorum.`;
      box.innerHTML = `
        <div><div class="r-label">${model.brand} · ${rep.name}</div>
        <div class="r-price r-small">Modeli birlikte bulalım</div>
        <div class="r-meta">Model adı telefonun Ayarlar › Telefon hakkında bölümünde yazar. Bulamazsanız arka yüzünün fotoğrafını WhatsApp'tan gönderin.</div></div>
        <a class="btn btn-accent" href="${wa(ask)}" target="_blank" rel="noopener">WhatsApp'tan yaz</a>`;
      return;
    }
    const pr = prices(rep);
    if (!pr) {
      box.innerHTML = `
        <div><div class="r-label">${device} · ${rep.name}</div>
        <div class="r-price r-small">${rep.diag ? "Önce teşhis gerekir" : "Fiyatı hemen söyleyelim"}</div>
        <div class="r-meta">${rep.diag
          ? "Cihazı görmeden net fiyat vermek doğru olmaz. Bize yazın ya da getirin."
          : "Modeli ve sorunu iletin, fiyatı söyleyelim. Onayınız olmadan işlem yapılmaz."}</div></div>
        <a class="btn btn-accent" href="${wa(msg)}" target="_blank" rel="noopener">WhatsApp'tan yaz</a>`;
      return;
    }
    const mid = pr[tierIdx[model.tier]];
    const [lo, hi] = range(mid);
    const demo = isDemo(rep);
    box.innerHTML = `
      <div><div class="r-label">${device} · ${rep.name}${demo ? ' <span class="demo-tag">Örnek fiyat</span>' : ""}</div>
      <div class="r-price">${tl(lo)} – ${tl(hi)}</div>
      <div class="r-meta">${meta}${S.warrantyMonths} ay garanti · Onayınız olmadan işlem yapılmaz${demo ? "<br>Örnek rakamdır; dükkânın güncel fiyatı farklı olabilir." : ""}</div></div>
      <a class="btn btn-accent" href="${wa(msg)}" target="_blank" rel="noopener">WhatsApp'tan kesin fiyat al</a>`;
  }
  renderEstimator();

  // Hizmet kartı hesaplayıcıya o arızayı seçili götürür (bağlantı #fiyat'a kaydırır).
  $("#svcGrid").addEventListener("click", e => {
    const card = e.target.closest("[data-repair]");
    if (!card) return;
    const r = REPAIRS.find(x => x.id === card.dataset.repair);
    if (r.device) { st.brand = r.device.brand; st.model = r.device.model; st.repair = null; }
    else st.repair = r.id;
    renderEstimator();
    if (r.device) reveal($("#repairChips"));
  });

  // ---- Alım · satım · aksesuar ----
  $("#infoRow").innerHTML = [
    ["Aradığınız model yok mu?", "Aradığınız modeli yazın, stokta olup olmadığını ve fiyatını söyleyelim.", "Merhaba, telefon almak istiyorum. Aradığım model: "],
    ["Telefonunuzu mu satacaksınız?", "Modelini ve durumunu yazın, teklif verelim.", "Merhaba, telefonumu satmak istiyorum. Model ve durumu: "],
    ["Aksesuar", "Şarj aleti, kablo ve diğer telefon aksesuarları. İhtiyacınızı yazın.", "Merhaba, aksesuar almak istiyorum. Aradığım ürün: "]
  ].map(([t, p, m]) => `
    <article class="card info">
      <h3>${t}</h3>
      <p>${p}</p>
      <a class="btn btn-sm btn-accent" href="${wa(m)}" target="_blank" rel="noopener">WhatsApp'tan yaz</a>
    </article>`).join("");

  // Google E-Tablolar CSV'si: marka,model,hafiza,sinif,pil,fiyat,garanti,durum,foto,yenilenmis
  function parseCsv(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const [head, ...body] = rows.filter(r => r.some(x => x.trim()));
    const keys = head.map(h => h.trim().toLowerCase());
    return body.map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] || "").trim()])));
  }
  const colors = ["#2f3e55", "#3b6b5a", "#4a3f63", "#6b3f4e", "#3d5a7a", "#5a6b3d"];
  const fromRow = (r, i) => ({
    brand: r.marka, name: r.model, storage: r.hafiza, grade: r.sinif || "A", battery: Number(r.pil) || "–",
    price: Number(String(r.fiyat).replace(/\D/g, "")), warranty: Number(r.garanti) || S.warrantyMonths,
    image: r.foto, color: colors[i % colors.length], refurb: /^(evet|e|1|true)$/i.test(r.yenilenmis)
  });

  async function loadStock() {
    let list = PHONES.slice();
    if (S.stockSheetUrl) {
      try {
        const res = await fetch(S.stockSheetUrl, { cache: "no-store" });
        if (res.ok) list = parseCsv(await res.text())
          .filter(r => r.marka && r.model && !/sat[ıi]ld[ıi]|yok/i.test(r.durum || ""))
          .map(fromRow);
      } catch (e) { /* tablo açılamazsa yerel listeye düşülür */ }
    }
    const sample = !list.length && window.SAMPLE_STOCK;
    return { list: sample ? PHONES_SAMPLE : list, sample };
  }

  let stock = { list: [], sample: false }, fSel = "Tümü";
  function renderPhones() {
    const list = stock.list;
    const fBrands = ["Tümü", ...new Set(list.map(p => p.brand))];
    const filter = $("#phoneFilter");
    if (fBrands.length > 2) chips(filter, fBrands.map(b => ({ label: b, value: b })), fSel, v => { fSel = v; renderPhones(); }, "chip-dark");
    else filter.innerHTML = "";

    $("#stockNote").textContent = !list.length ? ""
      : stock.sample ? "Bu kartlar örnektir; güncel stok için bize yazın. Sınıflar: A+ sıfır gibi · A çok iyi · B hafif kullanım izli."
      : "Pil sağlığı ve kozmetik sınıf her cihaz için yazılıdır. A+ sıfır gibi · A çok iyi · B hafif kullanım izli.";

    if (!list.length) {
      $("#phoneGrid").innerHTML = `<article class="card info"><h3>Güncel stok için bize yazın</h3><p>Elimizdeki telefonları ve fiyatlarını WhatsApp'tan hemen iletelim.</p><a class="btn btn-sm btn-accent" href="${wa("Merhaba, elinizdeki telefonların listesini öğrenmek istiyorum.")}" target="_blank" rel="noopener">WhatsApp'tan yaz</a></article>`;
      return;
    }
    $("#phoneGrid").innerHTML = list.filter(p => fSel === "Tümü" || p.brand === fSel).map(p => {
      const msg = `Merhaba, sitenizdeki ${p.brand} ${p.name} ${p.storage} (${p.grade}) cihaz hakkında bilgi almak istiyorum.`;
      const art = p.image ? `<img src="${p.image}" alt="${p.brand} ${p.name}" loading="lazy">` : "<i></i>";
      return `
      <article class="card">
        <div class="card-art" style="--c:${p.color || "#2f3e55"}">${art}<span class="grade g-${p.grade.replace("+", "p")}">${p.grade}</span></div>
        <h3>${p.brand} ${p.name}</h3>
        <p class="spec">${p.storage} · Pil %${p.battery} · ${p.warranty} ay garanti</p>
        <div class="card-foot"><b class="price">${tl(p.price)}</b><a class="btn btn-sm btn-accent" href="${wa(msg)}" target="_blank" rel="noopener">Bilgi al</a></div>
        ${stock.sample ? `<span class="ribbon ribbon-sample">Örnek</span>` : p.refurb ? `<span class="ribbon">Yenilenmiş ürün</span>` : ""}
      </article>`;
    }).join("");
  }
  loadStock().then(s => { stock = s; renderPhones(); });

  // ---- Yorumlar ----
  if (REVIEWS.length || S.rating) {
    $("#yorumlar").hidden = false;
    const link = S.reviewUrl || S.mapsUrl;
    const head = S.rating
      ? `<div class="rev-empty"><div><h2>Google'da <span class="stars">${score} ★</span> · ${S.rating.count} değerlendirme</h2></div><a class="btn btn-ink" href="${link}" target="_blank" rel="noopener">Yorumları gör</a></div>`
      : `<h2>Çevreden duyduklarınız.</h2>`;
    const list = REVIEWS.length
      ? `<div class="rev">${REVIEWS.map(r => `<blockquote><p>${r.text}</p><footer>${"★".repeat(r.stars)} · ${r.name}</footer></blockquote>`).join("")}</div>`
      : "";
    $("#reviews").innerHTML = head + list;
  }

  // ---- SSS ----
  // {garanti} gibi yer tutucular data.js'teki değerden doldurulur; veri sorusu hesaplayıcıdan bağlantıyla açılır.
  $("#faqList").innerHTML = FAQ.map(([q, a]) =>
    `<details${/veriler/i.test(q) ? ' id="sss-veri"' : ""}><summary>${q}</summary><p>${a.replace(/\{garanti\}/g, S.warrantyMonths)}</p></details>`).join("");
  const openFromHash = () => { const d = location.hash && document.querySelector(`details${location.hash}`); if (d) d.open = true; };
  window.addEventListener("hashchange", openFromHash);
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#sss-"]');
    const d = a && document.querySelector(`details${a.getAttribute("href")}`);
    if (d) d.open = true;
  });
  openFromHash();

  // ---- Ticari bilgi satırı (doldurulduysa) ----
  const L = S.legal || {};
  const legalLine = [L.title, L.taxOffice && `${L.taxOffice} V.D.`, L.taxNo && `VKN: ${L.taxNo}`].filter(Boolean).join(" · ");
  if (legalLine) $("#legalLine").textContent = legalLine; else $("#legalLine").remove();

  // ---- Yerel arama için yapılandırılmış veri (schema.org) ----
  const dayEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const byHours = {};
  Object.entries(S.hours).forEach(([d, h]) => { if (h) (byHours[h.join("-")] = byHours[h.join("-")] || { opens: h[0], closes: h[1], dayOfWeek: [] }).dayOfWeek.push(dayEn[d]); });
  const ld = {
    "@context": "https://schema.org",
    "@type": "MobilePhoneStore",
    name: S.name,
    url: new URL(".", location.href).href,
    image: new URL("images/paylasim.jpg", location.href).href,
    telephone: "+" + S.whatsapp,
    address: { "@type": "PostalAddress", streetAddress: S.street, addressLocality: S.city, addressRegion: S.region, postalCode: S.postalCode, addressCountry: "TR" },
    geo: { "@type": "GeoCoordinates", latitude: S.lat, longitude: S.lng },
    openingHoursSpecification: Object.values(byHours).map(h => ({ "@type": "OpeningHoursSpecification", ...h })),
    areaServed: { "@type": "AdministrativeArea", name: S.region },
    hasMap: S.mapsUrl
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json"; ldTag.textContent = JSON.stringify(ld);
  document.head.appendChild(ldTag);

  // ---- Tıklama ölçümü (GoatCounter, çerezsiz). Site kodu girilmediyse hiçbir şey yüklenmez. ----
  const gc = S.analytics && S.analytics.goatcounter;
  if (gc) {
    const s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = `https://${gc}.goatcounter.com/count`;
    document.head.appendChild(s);
  }
  const clickName = a => {
    const kind = a.getAttribute("href").startsWith("tel:") ? "ara" : /wa\.me/.test(a.href) ? "whatsapp" : a.hasAttribute("data-maps") ? "yol-tarifi" : null;
    if (!kind) return null;
    const where = a.closest(".top") ? "ust" : a.closest(".dock") ? "alt-cubuk" : (a.closest("section[id]") || {}).id || "sayfa";
    return `${kind}/${where}`;
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]"), name = a && clickName(a);
    if (name && window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "tikla/" + name, title: name, event: true });
  });
})();
