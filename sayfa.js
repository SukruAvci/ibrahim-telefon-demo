// Alt sayfalar (KVKK, çerez politikası): dükkân bilgilerini data.js'ten doldurur.
(function () {
  const S = window.SHOP, $ = s => document.querySelector(s);
  document.querySelectorAll("[data-shop]").forEach(el => {
    const k = el.dataset.shop;
    el.textContent = k === "initial" ? S.name[0] : S[k];
  });
  document.querySelectorAll("[data-call]").forEach(a => a.href = "tel:" + S.phone.replace(/\s/g, ""));
  document.querySelectorAll("[data-wa]").forEach(a => {
    a.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(a.dataset.wa || "Merhaba, bilgi almak istiyorum.")}`;
    a.target = "_blank"; a.rel = "noopener noreferrer";
  });
  document.querySelectorAll("#yr").forEach(el => el.textContent = new Date().getFullYear());
  const L = S.legal || {};
  const info = [L.title, L.taxOffice && `${L.taxOffice} V.D.`, L.taxNo && `VKN: ${L.taxNo}`].filter(Boolean).join(", ");
  const li = $("#legalInfo"); if (li) li.textContent = info ? ` (${info})` : "";
  const em = $("#emailLine");
  if (em) { if (S.email) { const a = $("#emailLink"); a.href = "mailto:" + S.email; a.textContent = S.email; } else em.remove(); }
  document.querySelectorAll("[data-rating]").forEach(el => {
    el.textContent = S.rating ? `${S.rating.score.toLocaleString("tr-TR", { minimumFractionDigits: 1 })} ★ (${S.rating.count} yorum)` : "puanınız";
  });
})();
