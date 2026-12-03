(function () {
const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26]; // M seviyesi, sürüm 1–10
const NUM_BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const FORMAT_M = 0; // M seviyesinin biçim bitleri
const bit = (x, i) => ((x >>> i) & 1) !== 0;
function rawModules(v) {
let r = (16 * v + 128) * v + 64;
if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
return r;
}
const dataCodewords = v => Math.floor(rawModules(v) / 8) - ECC_PER_BLOCK[v] * NUM_BLOCKS[v];
function mul(x, y) {
let z = 0;
for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
return z;
}
function rsDivisor(deg) {
const r = new Array(deg).fill(0); r[deg - 1] = 1;
let root = 1;
for (let i = 0; i < deg; i++) {
for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
root = mul(root, 2);
}
return r;
}
function rsRemainder(data, div) {
const r = div.map(() => 0);
for (const b of data) {
const f = b ^ r.shift(); r.push(0);
div.forEach((c, i) => { r[i] ^= mul(c, f); });
}
return r;
}
function encode(text) {
const bytes = Array.from(new TextEncoder().encode(text));
let ver = 0;
for (let v = 1; v <= 10; v++) {
const cc = v <= 9 ? 8 : 16;
if (4 + cc + bytes.length * 8 <= dataCodewords(v) * 8) { ver = v; break; }
}
if (!ver) throw new Error("QR: metin çok uzun (en çok ~200 bayt)");
const size = ver * 4 + 17;
const bits = [];
const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
put(4, 4); put(bytes.length, ver <= 9 ? 8 : 16); bytes.forEach(b => put(b, 8));
const cap = dataCodewords(ver) * 8;
put(0, Math.min(4, cap - bits.length));
put(0, (8 - bits.length % 8) % 8);
for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
const data = [];
for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
const nb = NUM_BLOCKS[ver], ecLen = ECC_PER_BLOCK[ver], raw = Math.floor(rawModules(ver) / 8);
const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDivisor(ecLen);
const blocks = [];
for (let i = 0, k = 0; i < nb; i++) {
const d = data.slice(k, k + shortLen - ecLen + (i < nShort ? 0 : 1));
k += d.length;
const ec = rsRemainder(d, div);
if (i < nShort) d.push(0);
blocks.push(d.concat(ec));
}
const all = [];
for (let i = 0; i < blocks[0].length; i++)
blocks.forEach((b, j) => { if (i !== shortLen - ecLen || j >= nShort) all.push(b[i]); });
const m = [], fn = [];
for (let y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
const set = (x, y, dark) => { m[y][x] = dark; fn[y][x] = true; };
for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
const finder = (cx, cy) => {
for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
}
};
finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
const align = [];
if (ver > 1) {
const n = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2;
align.push(6);
for (let p = size - 7; align.length < n; p -= step) align.splice(1, 0, p);
}
align.forEach((ax, i) => align.forEach((ay, j) => {
if ((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) return;
for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
}));
const format = mask => {
const d = FORMAT_M << 3 | mask;
let r = d;
for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
const b = (d << 10 | r) ^ 0x5412;
for (let i = 0; i <= 5; i++) set(8, i, bit(b, i));
set(8, 7, bit(b, 6)); set(8, 8, bit(b, 7)); set(7, 8, bit(b, 8));
for (let i = 9; i < 15; i++) set(14 - i, 8, bit(b, i));
for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(b, i));
for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(b, i));
set(8, size - 8, true);
};
format(0);
if (ver >= 7) {
let r = ver;
for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
const b = ver << 12 | r;
for (let i = 0; i < 18; i++) { const a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit(b, i)); set(c, a, bit(b, i)); }
}
let i = 0;
for (let right = size - 1; right >= 1; right -= 2) {
if (right === 6) right = 5;
for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
if (!fn[y][x] && i < all.length * 8) { m[y][x] = bit(all[i >>> 3], 7 - (i & 7)); i++; }
}
}
const MASKS = [
(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
(x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
(x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
];
const applyMask = k => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[k](x, y)) m[y][x] = !m[y][x]; };
const penalty = () => {
let score = 0;
const addHist = (len, h) => { if (h[0] === 0) len += size; h.pop(); h.unshift(len); };
const count = h => {
const n = h[1], core = n > 0 && h[2] === n && h[3] === n * 3 && h[4] === n && h[5] === n;
return (core && h[0] >= n * 4 && h[6] >= n ? 1 : 0) + (core && h[6] >= n * 4 && h[0] >= n ? 1 : 0);
};
const line = get => {
let color = false, run = 0; const h = [0, 0, 0, 0, 0, 0, 0];
for (let k = 0; k < size; k++) {
if (get(k) === color) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
else { addHist(run, h); if (!color) score += count(h) * 40; color = get(k); run = 1; }
}
if (color) { addHist(run, h); run = 0; }
run += size; addHist(run, h);
score += count(h) * 40;
};
for (let y = 0; y < size; y++) line(x => m[y][x]);
for (let x = 0; x < size; x++) line(y => m[y][x]);
let dark = 0;
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
if (m[y][x]) dark++;
if (x < size - 1 && y < size - 1) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) score += 3; }
}
const total = size * size;
return score + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
};
let best = 0, bestScore = Infinity;
for (let k = 0; k < 8; k++) {
applyMask(k); format(k);
const s = penalty();
if (s < bestScore) { best = k; bestScore = s; }
applyMask(k);
}
applyMask(best); format(best);
return m;
}
function svg(text, title) {
const m = encode(text), n = m.length, q = 4;
let d = "";
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) d += `M${x + q} ${y + q}h1v1h-1z`;
const t = String(title || "").replace(/[<>&"]/g, "");
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + q * 2} ${n + q * 2}" shape-rendering="crispEdges" role="img" aria-label="${t}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
window.QR = { encode, svg };
})();
