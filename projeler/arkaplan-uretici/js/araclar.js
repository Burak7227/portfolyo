"use strict";

const TAM_TUR = Math.PI * 2;

function ozetle(metin) {
  let ozet = 2166136261;
  for (const harf of metin) {
    ozet ^= harf.codePointAt(0);
    ozet = Math.imul(ozet, 16777619);
  }
  return ozet >>> 0;
}

function zarKur(tohum) {
  let durum = tohum >>> 0;
  function sayi() {
    durum = (durum + 0x6d2b79f5) | 0;
    let t = Math.imul(durum ^ (durum >>> 15), 1 | durum);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    sayi,
    arasi: (enAz, enCok) => enAz + (enCok - enAz) * sayi(),
    tam: (enAz, enCok) => Math.floor(enAz + (enCok - enAz + 1) * sayi()),
    sans: (olasilik) => sayi() < olasilik,
    sec: (dizi) => dizi[Math.floor(sayi() * dizi.length)],
  };
}

const YONLER = Array.from({ length: 16 }, (_, i) => [Math.cos((i * TAM_TUR) / 16), Math.sin((i * TAM_TUR) / 16)]);

function gurultuKur(tohum) {
  const zar = zarKur(tohum);
  const sira = new Uint8Array(512);
  for (let i = 0; i < 256; i++) sira[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(zar.sayi() * (i + 1));
    [sira[i], sira[j]] = [sira[j], sira[i]];
  }
  for (let i = 0; i < 256; i++) sira[i + 256] = sira[i];

  function kose(kare, x, y) {
    const yon = YONLER[kare & 15];
    return yon[0] * x + yon[1] * y;
  }

  return function gurultu(x, y) {
    const tx = Math.floor(x);
    const ty = Math.floor(y);
    const kx = x - tx;
    const ky = y - ty;
    const a = sira[tx & 255] + (ty & 255);
    const b = sira[(tx + 1) & 255] + (ty & 255);
    const u = kx * kx * kx * (kx * (kx * 6 - 15) + 10);
    const v = ky * ky * ky * (ky * (ky * 6 - 15) + 10);
    const ust = kose(sira[a], kx, ky) * (1 - u) + kose(sira[b], kx - 1, ky) * u;
    const alt = kose(sira[a + 1], kx, ky - 1) * (1 - u) + kose(sira[b + 1], kx - 1, ky - 1) * u;
    return (ust * (1 - v) + alt * v) * 1.5;
  };
}

function katmanliGurultu(gurultu, x, y, kat) {
  let toplam = 0;
  let guc = 0.5;
  for (let i = 0; i < kat; i++) {
    toplam += gurultu(x, y) * guc;
    x = x * 2.03 + 17.3;
    y = y * 2.03 + 9.1;
    guc *= 0.5;
  }
  return toplam;
}

function sirtGurultusu(gurultu, x, y, kat) {
  let toplam = 0;
  let guc = 0.5;
  let onceki = 1;
  for (let i = 0; i < kat; i++) {
    let deger = 1 - Math.abs(gurultu(x, y));
    deger *= deger;
    toplam += deger * guc * onceki;
    onceki = deger;
    x = x * 2.07 + 5.7;
    y = y * 2.07 + 13.9;
    guc *= 0.5;
  }
  return toplam;
}

function sinirla(deger, enAz = 0, enCok = 1) {
  return deger < enAz ? enAz : deger > enCok ? enCok : deger;
}

function yumusakGecis(bas, son, deger) {
  const t = sinirla((deger - bas) / (son - bas));
  return t * t * (3 - 2 * t);
}

function hexten(hex) {
  const sayi = parseInt(hex.slice(1), 16);
  return [sayi >> 16, (sayi >> 8) & 255, sayi & 255];
}

function css(renk, saydamlik = 1) {
  return `rgb(${renk[0] | 0} ${renk[1] | 0} ${renk[2] | 0} / ${saydamlik})`;
}

function karistir(a, b, oran) {
  return [a[0] + (b[0] - a[0]) * oran, a[1] + (b[1] - a[1]) * oran, a[2] + (b[2] - a[2]) * oran];
}

function carp(renk, kat) {
  return [Math.min(255, renk[0] * kat), Math.min(255, renk[1] * kat), Math.min(255, renk[2] * kat)];
}

function isikla(yuzey, isik) {
  return [(yuzey[0] * isik[0]) / 255, (yuzey[1] * isik[1]) / 255, (yuzey[2] * isik[2]) / 255];
}

function rampadan(renkler, konum) {
  const yer = sinirla(konum) * (renkler.length - 1);
  const i = Math.min(renkler.length - 2, Math.floor(yer));
  return karistir(renkler[i], renkler[i + 1], yer - i);
}

const dogrusal = (d) => (d <= 0.04045 ? d / 12.92 : ((d + 0.055) / 1.055) ** 2.4);
const egrisel = (d) => (d <= 0.0031308 ? d * 12.92 : 1.055 * d ** (1 / 2.4) - 0.055);

function oklchten(aciklik, canlilik, ton) {
  const a = canlilik * Math.cos((ton * Math.PI) / 180);
  const b = canlilik * Math.sin((ton * Math.PI) / 180);
  const l = (aciklik + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (aciklik - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (aciklik - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((d) => egrisel(sinirla(d)) * 255);
}

function oklche(renk) {
  const [r, g, b] = renk.map((d) => dogrusal(d / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    aciklik: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    canlilik: Math.hypot(x, y),
    ton: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  };
}

function tuvalYap(en, boy) {
  const tuval = document.createElement("canvas");
  tuval.width = Math.max(1, Math.round(en));
  tuval.height = Math.max(1, Math.round(boy));
  return tuval;
}

function dikeyGecis(c, y1, y2, renkler) {
  const gecis = c.createLinearGradient(0, y1, 0, y2);
  renkler.forEach((renk, i) => gecis.addColorStop(i / (renkler.length - 1), css(renk)));
  return gecis;
}

function parilti(c, x, y, yaricap, renk, guc) {
  const gecis = c.createRadialGradient(x, y, 0, x, y, yaricap);
  gecis.addColorStop(0, css(renk, guc));
  gecis.addColorStop(0.18, css(renk, guc * 0.62));
  gecis.addColorStop(0.42, css(renk, guc * 0.24));
  gecis.addColorStop(0.7, css(renk, guc * 0.06));
  gecis.addColorStop(1, css(renk, 0));
  c.fillStyle = gecis;
  c.fillRect(x - yaricap, y - yaricap, yaricap * 2, yaricap * 2);
}

function daire(c, x, y, yaricap) {
  c.beginPath();
  c.arc(x, y, yaricap, 0, TAM_TUR);
  c.fill();
}

function yumusakKatman(c, x, y, en, boy, enFazla, boya) {
  const oran = Math.min(1, enFazla / Math.max(en, boy));
  const kucuk = tuvalYap(Math.max(8, en * oran), Math.max(8, boy * oran));
  const k = kucuk.getContext("2d");
  const resim = k.createImageData(kucuk.width, kucuk.height);
  let i = 0;
  for (let sy = 0; sy < kucuk.height; sy++) {
    for (let sx = 0; sx < kucuk.width; sx++) {
      const renk = boya(sx / (kucuk.width - 1), sy / (kucuk.height - 1));
      resim.data[i++] = renk[0];
      resim.data[i++] = renk[1];
      resim.data[i++] = renk[2];
      resim.data[i++] = renk[3] * 255;
    }
  }
  k.putImageData(resim, 0, 0);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(kucuk, x, y, en, boy);
}

function kumla(c, en, boy, guc, tohum) {
  const zar = zarKur(tohum);
  const karo = tuvalYap(256, 256);
  const k = karo.getContext("2d");
  const resim = k.createImageData(256, 256);
  for (let i = 0; i < resim.data.length; i += 4) {
    const acik = zar.sayi() > 0.5 ? 255 : 0;
    resim.data[i] = resim.data[i + 1] = resim.data[i + 2] = acik;
    resim.data[i + 3] = zar.sayi() * guc * 255;
  }
  k.putImageData(resim, 0, 0);
  c.fillStyle = c.createPattern(karo, "repeat");
  c.fillRect(0, 0, en, boy);
}

function yerlesimKur(en, boy) {
  const oran = en / boy;
  const birim = Math.sqrt(en * boy) / 1000;
  if (oran < 0.6) return { tip: "telefon", birim, ufuk: 0.6, odakX: 0.54, odakY: 0.56, isikX: 0.68, isikY: 0.36 };
  if (oran < 1) return { tip: "tablet", birim, ufuk: 0.6, odakX: 0.6, odakY: 0.55, isikX: 0.7, isikY: 0.27 };
  return { tip: "bilgisayar", birim, ufuk: 0.63, odakX: 0.69, odakY: 0.56, isikX: 0.76, isikY: 0.27 };
}
