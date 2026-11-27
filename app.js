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
  // Her bölümün kendi hazır mesajı data-wa içinde; boşsa genel mesaj.
  document.querySelectorAll("[data-wa]").forEach(a => {
    a.href = wa(a.dataset.wa || "Merhaba, bilgi almak istiyorum.");
    a.target = "_blank"; a.rel = "noopener noreferrer";
  });
  document.querySelectorAll("[data-maps]").forEach(a => a.href = S.directionsUrl || S.mapsUrl);

  // ---- Galeri ----
  // Fotoğraf yolu boşsa yerine boş alan çizilir (yalnızca dükkânın kendi fotoğrafları, assets/images/).
  $("#gallery").innerHTML = GALLERY.map(g => g.src
    ? `<figure><img src="${g.src}" alt="${g.alt}" loading="lazy"><figcaption>${g.cap}</figcaption></figure>`
    : `<figure class="slot"><span>Fotoğraf eklenecek</span><figcaption>${g.cap}</figcaption></figure>`).join("");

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
    `Ankara içi · <a href="${wa("Merhaba, cihazımı adresimden almanızı istiyorum. Semtim ve cihazım: ")}" target="_blank" rel="noopener noreferrer">Adresimden alın</a>`]);
  fis.push(['<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    "<strong>Verileriniz silinmeden onarım</strong>", `Ekran, batarya, soket işlerinde · <a href="#sss-veri">Ayrıntı</a>`]);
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
  // selected bir dizi ise çipler onay kutusu gibi davranır (çoklu seçim, her çip ayrı sekme durağı).
  function chips(root, items, selected, onPick, extraCls = "") {
    root.innerHTML = "";
    const multi = Array.isArray(selected);
    const group = root.closest(multi ? '[role="group"]' : '[role="radiogroup"]');
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip " + extraCls;
      b.setAttribute("role", multi ? "checkbox" : "radio");
      b.setAttribute("aria-checked", String(multi ? selected.includes(it.value) : it.value === selected));
      b.dataset.v = it.value;
      b.textContent = it.label;
      b.onclick = () => { const id = group && group.id; onPick(it.value); if (id) refocus(id, it.value); };
      root.appendChild(b);
    });
    if (group && !multi) rove(group);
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
  const st = { brand: null, model: null, repairs: [] }; // repairs: seçilen arıza id'leri, REPAIRS sırasıyla
  const toggleRepair = id => {
    st.repairs = st.repairs.includes(id) ? st.repairs.filter(x => x !== id) : faults.filter(r => r.id === id || st.repairs.includes(r.id)).map(r => r.id);
  };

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
      if (!st.repairs.length) reveal($("#repairChips")); // arıza zaten seçiliyse renderResult sonucu gösterir
    });

    const rRoot = $("#repairChips");
    const preset = faults.filter(r => st.repairs.includes(r.id));
    if (!st.model) rRoot.innerHTML = preset.length
      ? `<span class="hint">Seçilen: <b>${preset.map(r => r.name).join(", ")}</b> · önce marka ve model seçin</span>`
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
        chips(box.lastChild, items.map(r => ({ label: r.name, value: r.id })), st.repairs, v => { toggleRepair(v); renderEstimator(); });
      });
    }

    renderResult();
  }

  // Bir ya da birden fazla arıza: her biri ayrı satır, fiyatı bilinenler toplanır, teşhis gerekenler ayrıca belirtilir.
  function renderResult() {
    const box = $("#result");
    const reps = faults.filter(r => st.repairs.includes(r.id));
    if (!st.model || !reps.length) { box.className = "result"; box.innerHTML = ""; return; }
    // Yalnızca sonuç ilk kez açılınca kaydır; ikinci, üçüncü arıza seçilirken sayfa zıplamasın.
    if (!box.classList.contains("on")) reveal(box);
    const model = MODELS.find(m => m.name === st.model && m.brand === st.brand);
    const device = model.brand === "Diğer" ? model.name : `${model.brand} ${model.name}`;
    const names = reps.map(r => r.name);
    const list = names.length === 1 ? `"${names[0]}"` : names.join(", ");
    const many = reps.length > 1;
    const msg = many
      ? `Merhaba, ${device} cihazımda şu işler için fiyat ve süre öğrenmek istiyorum: ${list}.`
      : `Merhaba, ${device} cihazımda ${list} konusunda fiyat ve süre öğrenmek istiyorum.`;
    box.className = "result on" + (many ? " multi" : "");
    const btn = (m, label) => `<a class="btn btn-accent" href="${wa(m)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    if (!model.tier) {
      const ask = `Merhaba, ${model.brand} telefonumun modelini bilmiyorum. ${many ? `Şu işler için fiyat öğrenmek istiyorum: ${list}.` : `${list} konusunda fiyat öğrenmek istiyorum.`}`;
      box.innerHTML = `
        <div><div class="r-label">${model.brand} · ${names.join(" + ")}</div>
        <div class="r-price r-small">Modeli birlikte bulalım</div>
        <div class="r-meta">Model adı telefonun Ayarlar › Telefon hakkında bölümünde yazar. Bulamazsanız arka yüzünün fotoğrafını WhatsApp'tan gönderin.</div></div>
        ${btn(ask, "WhatsApp'tan yaz")}`;
      return;
    }
    const rows = reps.map(r => {
      const pr = prices(r);
      const rg = pr && range(pr[tierIdx[model.tier]]);
      return { r, rg, demo: isDemo(r), text: rg ? `${tl(rg[0])} – ${tl(rg[1])}` : r.diag ? "Önce teşhis" : "Fiyat için yazın" };
    });
    const priced = rows.filter(x => x.rg), open = rows.filter(x => !x.rg);
    const demo = rows.some(x => x.demo);
    const meta = `${S.warrantyMonths} ay işçilik garantisi (sıvı teması ve darbe hariç) · Onayınız olmadan işlem yapılmaz`;
    const demoNote = demo ? "<br>Örnek rakamdır; dükkânın güncel fiyatı farklı olabilir." : "";

    if (!many) {
      const x = rows[0], rep = x.r;
      const mins = rep.mins ? `Tahmini süre: ${rep.mins} · ` : "";
      box.innerHTML = x.rg ? `
        <div><div class="r-label">${device} · ${rep.name}${x.demo ? ' <span class="demo-tag">Örnek fiyat</span>' : ""}</div>
        <div class="r-price">${x.text}</div>
        <div class="r-meta">${mins}${meta}${demoNote}</div></div>
        ${btn(msg, "WhatsApp'tan kesin fiyat al")}` : `
        <div><div class="r-label">${device} · ${rep.name}</div>
        <div class="r-price r-small">${rep.diag ? "Önce teşhis gerekir" : "Fiyatı hemen söyleyelim"}</div>
        <div class="r-meta">${rep.diag
          ? "Cihazı görmeden net fiyat vermek doğru olmaz. Bize yazın ya da getirin."
          : "Modeli ve sorunu iletin, fiyatı söyleyelim. Onayınız olmadan işlem yapılmaz."}</div></div>
        ${btn(msg, "WhatsApp'tan yaz")}`;
      return;
    }

    const sum = priced.reduce((a, x) => [a[0] + x.rg[0], a[1] + x.rg[1]], [0, 0]);
    const head = priced.length
      ? `<div class="r-price">${tl(sum[0])} – ${tl(sum[1])}${open.length ? '<span class="r-plus"> + teşhis</span>' : ""}</div>`
      : `<div class="r-price r-small">Önce teşhis gerekir</div>`;
    const why = open.length
      ? `${open.map(x => x.r.name).join(", ")} için fiyat cihaz görülünce netleşir${priced.length ? "; toplam yalnızca fiyatı belli işleri kapsar" : ""}. `
      : "";
    box.innerHTML = `
      <div class="r-body"><div class="r-label">${device} · ${reps.length} işlem${demo ? ' <span class="demo-tag">Örnek fiyat</span>' : ""}</div>
      <ul class="r-lines">${rows.map(x => `<li><span>${x.r.name}</span><b>${x.text}</b></li>`).join("")}</ul>
      <div class="r-label">${priced.length ? "Tahmini toplam" : ""}</div>
      ${head}
      <div class="r-meta">${why}Birden fazla iş birlikte yapılınca toplam değişebilir. ${meta}${demoNote}</div></div>
      ${btn(msg, priced.length && !open.length ? "WhatsApp'tan kesin fiyat al" : "WhatsApp'tan yaz")}`;
  }
  renderEstimator();

  // Hizmet kartı hesaplayıcıya o arızayı seçili götürür (bağlantı #fiyat'a kaydırır).
  $("#svcGrid").addEventListener("click", e => {
    const card = e.target.closest("[data-repair]");
    if (!card) return;
    const r = REPAIRS.find(x => x.id === card.dataset.repair);
    if (r.device) { st.brand = r.device.brand; st.model = r.device.model; st.repairs = []; }
    else if (!st.repairs.includes(r.id)) toggleRepair(r.id); // karttan gelen arıza seçilene eklenir
    renderEstimator();
    if (r.device) reveal($("#repairChips"));
  });

  // ---- Google yorumları: sitede yorum metni gösterilmez, işletmenin Google profiline yönlendirilir ----
  document.querySelectorAll("[data-reviews]").forEach(a => a.href = S.reviewUrl || S.mapsUrl);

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
  if (S.email) { $("#emailLink").href = "mailto:" + S.email; $("#emailLink").textContent = S.email; } else $("#emailLine").remove();
})();
