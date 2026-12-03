(function () {
const DAYS = ["pazar", "pazartesi", "sali", "carsamba", "persembe", "cuma", "cumartesi"];
const KEY = "cerez-tercihi"; // "kabul" | "red" (yalnızca tercih kaydı; çerez değildir)
const C = document.currentScript && document.currentScript.dataset.config || "data/site-config.json?v=dbf12dc9";
window.SITE = fetch(C).then(r => {
if (!r.ok) throw new Error("site-config.json okunamadı: " + r.status);
return r.json();
}).then(cfg => {
const S = Object.assign({}, cfg);
S.hours = {};
DAYS.forEach((d, i) => { S.hours[i] = cfg.hours && cfg.hours[d] || null; });
S.telHref = "tel:+90" + String(S.phone).replace(/\D/g, "").replace(/^0/, "");
window.SHOP = S;
const go = () => { announce(S); consent(S); };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
return S;
});
window.SITE.catch(e => console.error(e));
function announce(S) {
const a = S.announcement;
if (!a || !a.enabled || !String(a.text || "").trim()) return;
const el = document.createElement("div");
el.className = "duyuru";
el.setAttribute("role", "note");
el.innerHTML = '<div class="wrap"></div>';
el.firstChild.textContent = a.text;
document.body.prepend(el);
}
let adsOn = false;
function consent(S) {
const ads = S.googleAds || {};
if (!/^AW-\d{6,}$/.test(ads.id || "")) return;
document.documentElement.classList.add("ads-ready");
document.querySelectorAll("[data-cookie-prefs]").forEach(b => {
b.hidden = false;
b.addEventListener("click", () => banner(ads, true));
});
let choice = null;
try { choice = localStorage.getItem(KEY); } catch (e) { /* gizli sekme */ }
if (choice === "kabul") loadAds(ads);
else if (choice !== "red") banner(ads, false);
trackClicks(ads);
}
function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* kaydedilemezse her ziyarette sorulur */ } }
function banner(ads, fromLink) {
let box = document.getElementById("cerezBant");
if (box) { box.querySelector("button").focus(); return; }
box = document.createElement("section");
box.id = "cerezBant";
box.className = "cerez-bant";
box.setAttribute("aria-label", "Çerez tercihi");
box.innerHTML =
'<p><b>Çerez tercihiniz</b> Reklamlarımızın işe yarayıp yaramadığını ölçmek için, yalnızca onay verirseniz Google Ads çerezleri kullanılır (Google, ABD dahil yurt dışındaki sunucularında işler). Reddederseniz hiçbir reklam veya ölçüm betiği yüklenmez; site aynı şekilde çalışır. <a href="cerez.html">Çerez Politikası</a></p>' +
'<div class="cerez-btns"><button type="button" class="btn btn-line" data-c="red">Reddet</button><button type="button" class="btn btn-line" data-c="kabul">Kabul et</button></div>';
document.body.appendChild(box);
box.addEventListener("click", e => {
const b = e.target.closest("[data-c]");
if (!b) return;
const v = b.dataset.c, was = adsOn;
save(v);
box.remove();
if (v === "kabul") loadAds(ads);
else if (was) revoke();
});
if (fromLink) box.querySelector("button").focus();
}
function loadAds(ads) {
if (adsOn) return;
adsOn = true;
window.dataLayer = window.dataLayer || [];
window.gtag = function () { window.dataLayer.push(arguments); };
const denied = { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
gtag("consent", "default", denied);
gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
gtag("js", new Date());
gtag("config", ads.id);
const s = document.createElement("script");
s.async = true;
s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ads.id);
document.head.appendChild(s);
}
function revoke() {
if (window.gtag) gtag("consent", "update", { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(n => /^_g(cl|a)/.test(n)).forEach(n => {
const host = location.hostname.replace(/^www\./, "");
[location.hostname, "." + host, ""].forEach(d => {
document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? "; domain=" + d : ""}`;
});
});
location.reload();
}
function trackClicks(ads) {
const conv = ads.conversions || {};
document.addEventListener("click", e => {
const a = e.target.closest && e.target.closest("a[href]");
if (!a || !adsOn || !window.gtag) return;
const href = a.getAttribute("href");
const label = /^tel:/.test(href) ? conv.call : /^https:\/\/wa\.me\//.test(href) ? conv.whatsapp : "";
if (label) gtag("event", "conversion", { send_to: `${ads.id}/${label}`, transport_type: "beacon" });
}, true);
}
})();
