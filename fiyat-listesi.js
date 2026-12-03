SITE.then(function (S) {
const box = document.getElementById("plBox");
if (!box) return;
const wa = msg => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fold = s => String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
.replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/i̇/g, "i");
const MAX = 40;
function fallback() {
box.innerHTML = `<div class="pl-ask"><div><h3>Fiyatı WhatsApp'tan soralım</h3>
<p class="muted">Cihazınızın modelini ve sorunu yazın; güncel parça durumuna göre fiyatı ve süreyi hemen söyleyelim.</p></div>
<a class="btn btn-accent" href="${wa("Merhaba, tamir fiyatı öğrenmek istiyorum. Cihazım ve sorunu: ")}" target="_blank" rel="noopener noreferrer">WhatsApp'tan fiyat sor</a></div>`;
}
const ctl = new AbortController();
const timer = setTimeout(() => ctl.abort(), 6000);
fetch("/api/fiyatlar", { signal: ctl.signal, headers: { Accept: "application/json" } })
.then(r => r.ok ? r.json() : null)
.then(d => {
clearTimeout(timer);
if (!d || !d.ok || !Array.isArray(d.items) || !d.items.length) return fallback();
render(d.items);
})
.catch(fallback);
function render(items) {
const rows = items.map(x => ({ ...x, key: fold([x.marka, x.model, x.ariza].join(" ")) }));
box.innerHTML = `
<label class="pl-search"><span class="sr-only">Marka, model veya arıza ara</span>
<input type="search" id="plQ" placeholder="Ara: iphone 13 ekran, redmi batarya…" autocomplete="off" enterkeyhint="search"></label>
<p class="pl-count muted" id="plCount" aria-live="polite"></p>
<ul class="pl-list" id="plList"></ul>`;
const list = box.querySelector("#plList"), count = box.querySelector("#plCount"), q = box.querySelector("#plQ");
const draw = () => {
const words = fold(q.value).split(/\s+/).filter(Boolean);
const hit = rows.filter(r => words.every(w => r.key.includes(w)));
count.textContent = !hit.length ? "Eşleşen kayıt yok. Modelinizi WhatsApp'tan yazın, fiyatı söyleyelim."
: hit.length > MAX ? `${hit.length} sonuçtan ilk ${MAX} tanesi. Aramayı daraltın.` : `${hit.length} sonuç`;
list.innerHTML = hit.slice(0, MAX).map(r => {
const dev = [r.marka, r.model].filter(Boolean).join(" ");
const msg = `Merhaba, ${dev ? dev + " cihazımda " : ""}${r.ariza} için fiyat teklifi almak istiyorum.${r.fiyat ? ` Listede tahmini ${r.fiyat} görünüyor.` : ""}`;
return `<li class="pl-row">
<div class="pl-what"><b>${esc(dev || "Tüm modeller")}</b><span>${esc(r.ariza)}</span></div>
<div class="pl-price"><b>${esc(r.fiyat || "Sorunuz")}</b>${r.sure ? `<span>${esc(r.sure)}</span>` : ""}</div>
<a class="btn btn-line btn-sm" href="${wa(msg)}" target="_blank" rel="noopener noreferrer">Teklif al<span class="sr-only">: ${esc(dev)} ${esc(r.ariza)}</span></a>
</li>`;
}).join("");
};
q.addEventListener("input", draw);
draw();
}
});
