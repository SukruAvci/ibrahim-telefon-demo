SITE.then(function (S) {
const $ = s => document.querySelector(s);
const STEPS = ["Teslim Alındı", "Arıza Tespiti", "Parça Bekliyor", "Onarımda", "Teslime Hazır", "Teslim Edildi"];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const wa = msg => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
const form = $("#durumForm"), err = $("#durumHata"), out = $("#durumSonuc"), btn = $("#durumBtn"), none = $("#durumYok");
const key = S.turnstileSiteKey || "";
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const fromLink = new URLSearchParams(location.search).get("fis");
if (fromLink) $("#fis").value = fromLink.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
if (!key && !local) { form.hidden = true; none.hidden = false; return; }
let token = "", widget = null;
if (key) {
window.tsHazir = () => {
widget = window.turnstile.render("#ts", {
sitekey: key, language: "tr", theme: "light",
callback: t => { token = t; err.textContent = ""; },
"expired-callback": () => { token = ""; },
"error-callback": () => { token = ""; }
});
};
const s = document.createElement("script");
s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=tsHazir";
s.async = true;
s.onerror = down;
document.head.appendChild(s);
}
form.addEventListener("submit", async e => {
e.preventDefault();
err.textContent = "";
const code = $("#fis").value.toUpperCase().replace(/\s+/g, "");
const last4 = $("#son4").value.trim();
if (!code || !/^\d{4}$/.test(last4)) { err.textContent = "Fiş numarasını ve telefonunuzun son 4 hanesini (4 rakam) yazın."; return; }
if (key && !token) { err.textContent = "Lütfen önce güvenlik doğrulamasını tamamlayın."; return; }
btn.disabled = true; btn.textContent = "Sorgulanıyor…";
try {
const r = await fetch("/api/sorgula", {
method: "POST", headers: { "Content-Type": "application/json" },
body: JSON.stringify({ ticket_code: code, phone_last4: last4, token })
});
const d = await r.json().catch(() => null);
if (r.ok && d && d.ok) show(d.kayit);
else if (!d || r.status >= 500) down();
else { out.hidden = true; err.textContent = d.error; }
} catch (x) {
down();
} finally {
btn.disabled = false; btn.textContent = "Durumu göster";
token = ""; // Turnstile yanıtı tek kullanımlıktır
if (widget !== null && window.turnstile) window.turnstile.reset(widget);
}
});
function down() {
err.textContent = "Sorgulama şu an yanıt vermiyor. Durumu WhatsApp'tan sorabilirsiniz.";
none.hidden = false;
}
function show(k) {
const at = STEPS.indexOf(k.status);
const when = new Date(k.updated_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const ready = k.status === "Teslime Hazır";
out.innerHTML = `
<div class="durum-bas">
<h2 tabindex="-1">${esc(k.device_model)}</h2>
<p class="muted">Fiş ${esc(k.ticket_code)} · ${esc(k.customer_name)} · Son güncelleme: ${esc(when)}</p>
</div>
<p class="durum-simdi${ready ? " hazir" : ""}">${esc(k.status)}${ready ? " · Dükkândan alabilirsiniz" : ""}</p>
<ol class="durum-adim" aria-label="Tamir aşamaları">${STEPS.map((s, j) =>
`<li class="${j < at ? "gecti" : j === at ? "simdi" : ""}"${j === at ? ' aria-current="step"' : ""}><span>${s}</span></li>`).join("")}</ol>
${k.issue_summary ? `<p><b>Arıza:</b> ${esc(k.issue_summary)}</p>` : ""}
${k.estimated_note ? `<p><b>Not:</b> ${esc(k.estimated_note)}</p>` : ""}
<a class="btn btn-accent" href="${wa(`Merhaba, ${k.ticket_code} numaralı fişle bıraktığım ${k.device_model} hakkında bilgi almak istiyorum.`)}" target="_blank" rel="noopener noreferrer">WhatsApp'tan sor</a>`;
out.hidden = false;
none.hidden = true;
out.querySelector("h2").focus({ preventScroll: true });
out.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
});
