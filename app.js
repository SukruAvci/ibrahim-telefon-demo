(function () {
  const S = window.SHOP;
  const $ = (s, r = document) => r.querySelector(s);
  const tl = n => n.toLocaleString("tr-TR") + " ₺";
  const wa = msg => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
  // Gerçek fiyat varsa o; yoksa ve demo açıksa örnek fiyat; ikisi de yoksa null.
  const prices = r => r.prices || (window.DEMO_PRICES && DEMO_TABLE[r.id]) || null;
  const isDemo = r => !r.prices && !!prices(r);
  const hasPrices = REPAIRS.some(r => prices(r));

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
  if (S.rating) $("#proofRating").innerHTML = `Google'da <b>${score} ★</b> (${S.rating.count} yorum)`;
  else $("#proofRating").remove();

  // ---- Açık / kapalı durumu ----
  const days = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  function status() {
    const now = new Date(), d = S.hours[now.getDay()], cur = now.getHours() * 60 + now.getMinutes();
    const el = $("#status");
    if (d && cur >= toMin(d[0]) && cur < toMin(d[1])) {
      el.innerHTML = `Açık<span class="more"> · ${d[1]}'e kadar</span>`; el.className = "status open";
      return;
    }
    el.className = "status closed";
    const set = more => { el.innerHTML = `Kapalı<span class="more"> · ${more}</span>`; };
    if (d && cur < toMin(d[0])) { set(`${d[0]}'da açılır`); return; }
    for (let i = 1; i <= 7; i++) {
      const n = S.hours[(now.getDay() + i) % 7];
      if (n) { set(`${i === 1 ? "Yarın" : days[(now.getDay() + i) % 7]} ${n[0]}'da açılır`); return; }
    }
  }
  status();

  const order = [1, 2, 3, 4, 5, 6, 0], today = new Date().getDay();
  $("#hoursTable").innerHTML = order.map(i => {
    const d = S.hours[i];
    return `<tr class="${i === today ? "today" : ""}"><th>${days[i]}</th><td>${d ? d.join(" – ") : "Kapalı"}</td></tr>`;
  }).join("");

  // ---- Chip yardımcıları ----
  function chips(root, items, selected, onPick, extraCls = "") {
    root.innerHTML = "";
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip " + extraCls;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(it.value === selected));
      b.textContent = it.label;
      b.onclick = () => onPick(it.value);
      root.appendChild(b);
    });
  }

  // ---- Hizmet kartları ----
  const priceLine = r => prices(r) ? `${tl(Math.min(...prices(r)))}'den başlayan${isDemo(r) ? ' <span class="demo-tag">örnek</span>' : ""}` : r.diag ? "Teşhisle belirlenir" : "Fiyat için yazın";
  $("#svcGrid").innerHTML = REPAIRS.map(r => `
    <a class="svc-card" href="#fiyat">
      <span class="svc-ico" aria-hidden="true">${r.icon}</span>
      <h3>${r.name}</h3>
      <p><b>${priceLine(r)}</b></p>${r.mins ? `\n      <p>${r.mins}</p>` : ""}
    </a>`).join("");

  // ---- Fiyat hesaplayıcı ----
  $("#estTitle").textContent = hasPrices ? "Üç tıkta tahmini fiyat." : "Modelini seç, fiyatı söyleyelim.";
  $("#estLead").textContent = hasPrices
    ? "Kesin fiyat cihazı gördükten sonra netleşir. Bu rakam aradığınız aralığı bilmeniz içindir."
    : "Marka, model ve sorunu seçin; hazır mesajı WhatsApp'a taşıyalım, fiyatı hemen söyleyelim.";

  const tierIdx = { pro: 0, mid: 1, eco: 2 };
  const brands = [...new Set(MODELS.map(m => m.brand))];
  const st = { brand: null, model: null, repair: null };

  function renderEstimator() {
    chips($("#brandChips"), brands.map(b => ({ label: b, value: b })), st.brand, v => {
      st.brand = v; st.model = null; renderEstimator();
    });
    const models = MODELS.filter(m => m.brand === st.brand);
    const mRoot = $("#modelChips");
    if (!st.brand) mRoot.innerHTML = `<span class="hint">Önce marka seçin</span>`;
    else chips(mRoot, models.map(m => ({ label: m.name, value: m.name })), st.model, v => { st.model = v; renderEstimator(); });

    const rRoot = $("#repairChips");
    if (!st.model) rRoot.innerHTML = `<span class="hint">Sonra model seçin</span>`;
    else chips(rRoot, REPAIRS.map(r => ({ label: r.name, value: r.id })), st.repair, v => { st.repair = v; renderEstimator(); });

    renderResult();
  }

  function renderResult() {
    const box = $("#result");
    if (!st.model || !st.repair) { box.className = "result"; box.innerHTML = ""; return; }
    requestAnimationFrame(() => box.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    const model = MODELS.find(m => m.name === st.model && m.brand === st.brand);
    const rep = REPAIRS.find(r => r.id === st.repair);
    const device = model.brand === "Diğer" ? model.name : `${model.brand} ${model.name}`;
    const msg = `Merhaba, ${device} cihazımda "${rep.name}" konusunda fiyat ve süre öğrenmek istiyorum.`;
    const meta = rep.mins ? `Tahmini süre: ${rep.mins} · ` : "";
    box.className = "result on";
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
    const lo = Math.round(mid * 0.9 / 50) * 50, hi = Math.round(mid * 1.1 / 50) * 50;
    const demo = isDemo(rep);
    box.innerHTML = `
      <div><div class="r-label">${device} · ${rep.name}${demo ? ' <span class="demo-tag">Örnek fiyat</span>' : ""}</div>
      <div class="r-price">${tl(lo)} – ${tl(hi)}</div>
      <div class="r-meta">${meta}${S.warrantyMonths} ay garanti · Onayınız olmadan işlem yapılmaz${demo ? "<br>Bu rakam örnektir; gerçek fiyatlar dükkândan girilecek." : ""}</div></div>
      <a class="btn btn-accent" href="${wa(msg)}" target="_blank" rel="noopener">Kesin fiyat için yaz</a>`;
  }
  renderEstimator();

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
      : stock.sample ? "Bu kartlar ÖRNEKTİR; gerçek stok eklenince otomatik değişir. Güncel stok için bize yazın."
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
      ? `<div class="rev-empty"><div><p class="eyebrow">Müşteri yorumları</p><h2>Google'da <span class="stars">${score} ★</span> · ${S.rating.count} değerlendirme</h2></div><a class="btn btn-ink" href="${link}" target="_blank" rel="noopener">Yorumları gör</a></div>`
      : `<p class="eyebrow">Müşteri yorumları</p><h2>Çevreden duyduklarınız.</h2>`;
    const list = REVIEWS.length
      ? `<div class="rev">${REVIEWS.map(r => `<blockquote><p>${r.text}</p><footer>${"★".repeat(r.stars)} · ${r.name}</footer></blockquote>`).join("")}</div>`
      : "";
    $("#reviews").innerHTML = head + list;
  }

  // ---- SSS ----
  $("#faqList").innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");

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
