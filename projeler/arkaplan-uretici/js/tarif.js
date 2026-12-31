"use strict";

const PALETLER = {
  gece: [
    { gok: "#050a1d #0d1c42 #1f3c74 #4f76a6", isik: "#e8f0ff", uzak: "#46689a", yakin: "#050a14", vurgu: "#ffc46b" },
    { gok: "#0a0620 #1f1549 #453273 #8a6da2", isik: "#ffeaf4", uzak: "#685790", yakin: "#090614", vurgu: "#ffb27a" },
    { gok: "#03121d #07303f #12596a #5a9d9f", isik: "#e6fff6", uzak: "#43858d", yakin: "#030d12", vurgu: "#ffd27a" },
  ],
  sabah: [
    { gok: "#3b5a8d #8995ba #e2b5a8 #ffe1b6", isik: "#fff1d0", uzak: "#b7a9bb", yakin: "#1b2436", vurgu: "#ff9e6b" },
    { gok: "#2f6179 #7ca7ae #e4cfb1 #fff0cf", isik: "#fff9e0", uzak: "#a6bab6", yakin: "#14272d", vurgu: "#f08a5d" },
  ],
  gunduz: [
    { gok: "#2165ac #5599d4 #9fcaea #e0f0f5", isik: "#fff9e4", uzak: "#a0c1d9", yakin: "#12303a", vurgu: "#f2a154" },
    { gok: "#1b7897 #51abbc #a4d8d6 #ecf7ec", isik: "#fffbe6", uzak: "#9bc8c9", yakin: "#0f3336", vurgu: "#f0a35a" },
  ],
  gunbatimi: [
    { gok: "#2a1d50 #7b3068 #e0625c #ffb866", isik: "#ffe6a8", uzak: "#b4637c", yakin: "#170d1f", vurgu: "#ffcf70" },
    { gok: "#1c2b57 #68497f #df806b #ffd18c", isik: "#ffefc0", uzak: "#ad7f90", yakin: "#141428", vurgu: "#ffc476" },
    { gok: "#35133a #8d2b43 #e7683d #ffc152", isik: "#fff0b4", uzak: "#b5564c", yakin: "#1a0911", vurgu: "#ffd36a" },
  ],
  alacakaranlik: [
    { gok: "#0c1439 #333272 #885a96 #ea9b87", isik: "#ffe0cf", uzak: "#786297", yakin: "#090b1c", vurgu: "#ffbd6e" },
    { gok: "#0a1f3d #1f4d72 #6b90a2 #f0c19c", isik: "#fff0d8", uzak: "#6d8ea3", yakin: "#07131f", vurgu: "#ffb765" },
  ],
};

const KARANLIK_KATEGORILER = ["uzay", "neon", "masal", "canli"];

const DUYGU_ETKISI = {
  sakin: { canlilik: 0.8, aciklik: 0.02 },
  gizemli: { ton: 295, canlilik: 1.1, guc: 0.4 },
  karanlik: { canlilik: 0.6, aciklik: -0.08 },
  neseli: { canlilik: 1.25, aciklik: 0.03 },
  epik: { canlilik: 1.15, aciklik: -0.03 },
  huzunlu: { ton: 250, canlilik: 0.55, guc: 0.5 },
};

function rengiEtkile(renk, etki, guc) {
  const o = oklche(renk);
  if (etki.ton !== undefined) {
    const fark = ((etki.ton - o.ton + 540) % 360) - 180;
    o.ton += fark * guc;
    o.canlilik = o.canlilik * (1 - guc) + Math.max(0.045, o.canlilik) * guc;
  }
  o.canlilik *= 1 + ((etki.canlilik ?? 1) - 1) * guc;
  o.aciklik = sinirla(o.aciklik + (etki.aciklik ?? 0) * guc, 0.03, 0.99);
  return oklchten(o.aciklik, Math.min(0.24, o.canlilik), o.ton);
}

function tonuDondur(renk, derece) {
  const o = oklche(renk);
  return oklchten(o.aciklik, o.canlilik, o.ton + derece);
}

function paletKur(zaman, renkler, duygular, bilinmeyenOzeti, zar) {
  const ham = zar.sec(PALETLER[zaman]);
  const palet = { gok: ham.gok.split(" ").map(hexten) };
  for (const ad of ["isik", "uzak", "yakin", "vurgu"]) palet[ad] = hexten(ham[ad]);

  function uygula(etki, guc) {
    palet.gok = palet.gok.map((renk) => rengiEtkile(renk, etki, guc));
    palet.uzak = rengiEtkile(palet.uzak, etki, guc);
    palet.yakin = rengiEtkile(palet.yakin, etki, guc);
    palet.isik = rengiEtkile(palet.isik, { ton: etki.ton, canlilik: etki.canlilik }, guc * 0.5);
  }

  if (bilinmeyenOzeti) {
    const donus = ((bilinmeyenOzeti % 1000) / 1000) * 110 - 55;
    palet.gok = palet.gok.map((renk) => tonuDondur(renk, donus));
    for (const ad of ["isik", "uzak", "yakin"]) palet[ad] = tonuDondur(palet[ad], donus);
  }
  for (const duygu of duygular) uygula(DUYGU_ETKISI[duygu], DUYGU_ETKISI[duygu].guc ?? 0.8);
  if (renkler.length) uygula(RENK_KELIMELERI[renkler[0]], 0.82);
  if (renkler.length > 1) {
    const ikinci = RENK_KELIMELERI[renkler[1]];
    palet.gok[3] = rengiEtkile(palet.gok[3], ikinci, 0.9);
    palet.gok[2] = rengiEtkile(palet.gok[2], ikinci, 0.6);
    palet.vurgu = rengiEtkile(palet.vurgu, ikinci, 0.8);
  }
  return palet;
}

function zamanSec(kategori, nesneler, mevsim, zar) {
  if (mevsim === "yaz") return zar.sec(["gunduz", "gunbatimi"]);
  if (nesneler.includes("gunes") || nesneler.includes("gokkusagi")) return zar.sec(["gunduz", "sabah", "gunbatimi"]);
  if (KARANLIK_KATEGORILER.includes(kategori)) return zar.sec(["gece", "gece", "alacakaranlik"]);
  return zar.sec(["gece", "sabah", "gunduz", "gunbatimi", "alacakaranlik", "gunbatimi"]);
}

const PLATFORMLAR = {
  telefon: { ad: "Telefon", en: 1080, boy: 2400 },
  tablet: { ad: "Tablet", en: 2048, boy: 2732 },
  bilgisayar: { ad: "Bilgisayar", en: 1920, boy: 1080 },
  bilgisayar2k: { ad: "Bilgisayar", en: 2560, boy: 1440 },
};

function tarifKur(metin, kategori, platform, sira) {
  const cozum = metniCoz(metin);
  const anlamlar = cozum.filter((k) => k.anlam).map((k) => k.anlam);
  const bilinmeyen = cozum.filter((k) => !k.anlam).map((k) => k.yazi);
  const degerler = (tur) => [...new Set(anlamlar.filter((a) => a.tur === tur).map((a) => a.deger))];
  const yanAnlam = (tur) => anlamlar.map((a) => a.yan[tur]).find(Boolean);

  const kelimeMetni = cozum.map((k) => k.yazi).join(" ");
  const tohum = ozetle([kelimeMetni, kategori, platform, sira].join("|"));
  const zar = zarKur(tohum);

  const nesneler = degerler("nesne");
  const yerler = degerler("yer");
  if (!yerler.length && yanAnlam("yer")) yerler.push(yanAnlam("yer"));
  const mevsim = degerler("mevsim")[0] || null;
  const zaman = degerler("zaman")[0] || yanAnlam("zaman") || zamanSec(kategori, nesneler, mevsim, zar);
  const hava = degerler("hava")[0] || yanAnlam("hava") || null;
  const renkler = degerler("renk");
  const duygular = degerler("duygu");
  const bilinmeyenOzeti = bilinmeyen.length ? ozetle(bilinmeyen.join(" ")) : 0;

  return {
    kelimeler: cozum,
    bilinmeyen,
    yerler,
    yer: yerler[0] || null,
    zaman,
    hava,
    mevsim,
    nesneler,
    renkler,
    duygular,
    sira,
    tohum,
    olcu: PLATFORMLAR[platform],
    karanlik: zaman === "gece" || zaman === "alacakaranlik",
    palet: paletKur(zaman, renkler, duygular, bilinmeyenOzeti, zar),
    varMi: (ad) => nesneler.includes(ad) || yerler.includes(ad) || hava === ad || mevsim === ad,
    yerSec: (secenekler) => yerler[0] || zarKur(tohum ^ 0x51ed).sec(secenekler),
  };
}

const GOK_NESNELERI = ["ay", "yildiz", "gunes", "bulut", "aurora", "gokkusagi", "gezegen"];

function siluetNesneleri(tarif) {
  return tarif.nesneler.filter((ad) => !GOK_NESNELERI.includes(ad));
}
