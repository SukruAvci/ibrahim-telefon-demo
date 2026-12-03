SITE.then(function (S) {
const $ = s => document.querySelector(s);
document.querySelectorAll("[data-shop]").forEach(el => {
el.textContent = el.dataset.shop === "initial" ? S.name[0] : S[el.dataset.shop];
});
const base = S.siteUrl && !/ALAN-ADI/.test(S.siteUrl) ? S.siteUrl : new URL(".", location.href).href;
const url = new URL(base);
url.searchParams.set("utm_source", "qr");
url.searchParams.set("utm_medium", "dukkan");
$("#qr").innerHTML = QR.svg(url.href, `${S.name} web sitesi: ${url.host}`);
$("#kartUrl").textContent = (url.host + url.pathname).replace(/\/$/, "");
$("#hedef").textContent = "QR'ın açtığı adres: " + url.href;
const btns = document.querySelectorAll("[data-boyut]");
btns.forEach(b => b.addEventListener("click", () => {
btns.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
$("#kart").className = "kart " + b.dataset.boyut;
}));
$("#yazdir").addEventListener("click", () => window.print());
});
