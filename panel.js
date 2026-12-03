SITE.then(function (S) {
const $ = (s, r = document) => r.querySelector(s);
const API = "/api/admin/kayitlar";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const base = S.siteUrl && !/ALAN-ADI/.test(S.siteUrl) ? S.siteUrl : location.origin + "/";
const trackUrl = code => new URL("durum?fis=" + encodeURIComponent(code), base).href;
const shareWa = text => "https://wa.me/?text=" + encodeURIComponent(text); // kişiyi WhatsApp'ta siz seçersiniz
const when = t => new Date(t).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
let STATUSES = ["Teslim Alındı", "Arıza Tespiti", "Parça Bekliyor", "Onarımda", "Teslime Hazır", "Teslim Edildi"];
$(".logo-mark").textContent = S.name[0];
async function call(method, url, body) {
let r;
try {
r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" });
} catch (e) {
throw new Error("Bağlantı kurulamadı ya da oturum süresi doldu. Sayfayı yenileyin.");
}
const d = await r.json().catch(() => null);
if (r.status === 401) throw new Error("Oturum yok ya da süresi doldu. Sayfayı yenileyip yeniden giriş yapın.");
if (!d || !d.ok) throw new Error((d && d.error) || "Sunucu hatası (" + r.status + ").");
return d;
}
const list = $("#liste"), listErr = $("#listeHata"), q = $("#ara");
async function load() {
listErr.textContent = "";
try {
const d = await call("GET", API + (q.value.trim() ? "?q=" + encodeURIComponent(q.value.trim()) : ""));
if (d.durumlar) STATUSES = d.durumlar;
list.innerHTML = d.kayitlar.length ? d.kayitlar.map(card).join("") : `<li class="panel-bos muted">Kayıt yok.</li>`;
} catch (e) { listErr.textContent = e.message; }
}
function card(k) {
return `<li class="panel-kart" data-kod="${esc(k.ticket_code)}">
<div class="panel-kart-bas"><b>${esc(k.ticket_code)}</b><span class="muted">${esc(when(k.updated_at))}</span></div>
<p class="panel-kim">${esc(k.customer_name)} · ${esc(k.device_model)} · son 4: ${esc(k.phone_last4)}</p>
${k.issue_summary ? `<p class="muted panel-ariza">${esc(k.issue_summary)}</p>` : ""}
<label>Durum<select name="status">${STATUSES.map(s => `<option${s === k.status ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
<label>Müşteriye not<input name="estimated_note" maxlength="300" value="${esc(k.estimated_note)}" autocomplete="off"></label>
<div class="cta-row">
<button class="btn btn-ink btn-sm" type="button" data-is="kaydet">Kaydet</button>
<a class="btn btn-line btn-sm" target="_blank" rel="noopener noreferrer" href="${shareWa(`Merhaba, ${k.device_model} cihazınızın durumu: ${k.status}. Fiş no: ${k.ticket_code}. Takip: ${trackUrl(k.ticket_code)} · ${S.name}`)}">Müşteriye bildir</a>
<button class="btn btn-line btn-sm panel-sil" type="button" data-is="sil">Sil</button>
</div>
<p class="panel-hata" role="alert"></p>
</li>`;
}
list.addEventListener("click", async e => {
const b = e.target.closest("[data-is]");
if (!b) return;
const li = b.closest("[data-kod]"), code = li.dataset.kod, msg = $(".panel-hata", li);
msg.textContent = "";
b.disabled = true;
try {
if (b.dataset.is === "kaydet") {
await call("PATCH", API, { ticket_code: code, status: $("select", li).value, estimated_note: $("input[name=estimated_note]", li).value });
msg.textContent = "Kaydedildi.";
await load();
} else if (confirm(`${code} kaydı silinsin mi? Bu işlem geri alınamaz.`)) {
await call("DELETE", API + "?kod=" + encodeURIComponent(code));
await load();
}
} catch (x) { msg.textContent = x.message; }
b.disabled = false;
});
let t;
q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(load, 250); });
$("#yenile").addEventListener("click", load);
const form = $("#yeniForm"), formErr = $(".panel-hata", form);
form.addEventListener("submit", async e => {
e.preventDefault();
formErr.textContent = "";
const data = Object.fromEntries(new FormData(form));
const btn = $("button[type=submit]", form);
btn.disabled = true;
try {
const d = await call("POST", API, data);
const k = d.kayit;
const text = `Merhaba, ${k.device_model} cihazınızı teslim aldık. Fiş no: ${k.ticket_code}. Durumunu ${trackUrl(k.ticket_code)} adresinden telefonunuzun son 4 hanesiyle takip edebilirsiniz. ${S.name}`;
$("#mesajMetin").textContent = text;
$("#mesajWa").href = shareWa(text);
$("#mesajKutu").hidden = false;
form.reset();
q.value = "";
await load();
} catch (x) { formErr.textContent = x.message; }
btn.disabled = false;
});
$("#mesajKopya").addEventListener("click", async () => {
try { await navigator.clipboard.writeText($("#mesajMetin").textContent); $("#mesajKopya").textContent = "Kopyalandı"; }
catch (e) { $("#mesajKopya").textContent = "Kopyalanamadı"; }
});
load();
});
