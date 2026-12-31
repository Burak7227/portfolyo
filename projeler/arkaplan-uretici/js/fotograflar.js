"use strict";

const FOTOGRAFLAR = [
  { ad: "deniz-gunbatimi", yer: "deniz", zaman: ["gunbatimi", "sabah"] },
  { ad: "deniz-gunduz", yer: "deniz", zaman: ["gunduz"], hava: ["firtina", "yagmur", "ruzgar", "sis"] },
  { ad: "deniz-gece", yer: "deniz", zaman: ["gece", "alacakaranlik"] },
  { ad: "gol-gunduz", yer: "gol", zaman: ["gunduz"] },
  { ad: "gol-gunbatimi", yer: "gol", zaman: ["gunbatimi"] },
  { ad: "gol-sabah", yer: "gol", zaman: ["sabah", "alacakaranlik", "gece"], hava: ["sis"] },
  { ad: "selale", yer: "gol", zaman: ["gunduz"], soz: /^(şelale|çağlayan|selale|caglayan)/ },
  { ad: "orman-gunduz", yer: "orman", zaman: ["gunduz", "sabah", "gunbatimi"] },
  { ad: "orman-sis", yer: "orman", zaman: ["gece", "alacakaranlik"], hava: ["sis", "yagmur", "firtina"] },
  { ad: "orman-kar", yer: "orman", zaman: ["gunduz"], hava: ["kar"] },
  { ad: "orman-sonbahar", yer: "orman", zaman: ["sabah"], mevsim: "sonbahar" },
  { ad: "dag-gunduz", yer: "dag", zaman: ["gunduz"] },
  { ad: "dag-gunbatimi", yer: "dag", zaman: ["gunbatimi", "sabah", "alacakaranlik"], hava: ["sis", "kar"] },
  { ad: "dag-gece", yer: "dag", zaman: ["gece"], nesne: "yildiz" },
  { ad: "col", yer: "col", zaman: ["gunduz", "gunbatimi", "sabah"] },
  { ad: "sehir-gece", yer: "sehir", zaman: ["gece", "alacakaranlik", "gunbatimi"] },
  { ad: "istanbul-galata", yer: "sehir", zaman: ["gunbatimi", "gunduz", "sabah"], soz: /^(i̇|i)?stanbul/, gokHizi: 0 },
  { ad: "istanbul-cami", yer: "sehir", zaman: ["gunduz", "sabah"], nesne: "cami", gokHizi: 0.4 },
  { ad: "ova-gunbatimi", yer: "ova", zaman: ["gunbatimi", "alacakaranlik"], kardes: "koy" },
  { ad: "ova-gunduz", yer: "ova", zaman: ["gunduz", "sabah"], kardes: "koy" },
  { ad: "ova-cicek", yer: "ova", zaman: ["gunduz"], nesne: "cicek", mevsim: "ilkbahar" },
  { ad: "uzay-bulutsu", yer: "uzay", zaman: ["gece"] },
  { ad: "uzay-dunya", yer: "uzay", zaman: ["gece"], nesne: "gezegen" },
  { ad: "aurora", yer: "dag", zaman: ["gece"], nesne: "aurora" },
];

const BENZER_ZAMAN = {
  gece: "alacakaranlik",
  alacakaranlik: "gece",
  sabah: "gunbatimi",
  gunbatimi: "sabah",
  gunduz: "sabah",
};

function fotografPuani(foto, tarif, yazilanZaman) {
  let puan = 0;
  if (tarif.yer) puan += foto.yer === tarif.yer ? 10 : foto.kardes === tarif.yer ? 8 : 0;
  if (foto.nesne) puan += tarif.varMi(foto.nesne) ? 9 : -2;
  if (foto.soz) puan += tarif.kelimeler.some((kelime) => foto.soz.test(kelime.yazi)) ? 5 : -2;
  if (foto.zaman.includes(tarif.zaman)) puan += yazilanZaman ? 5 : 1;
  else if (foto.zaman.includes(BENZER_ZAMAN[tarif.zaman])) puan += yazilanZaman ? 2 : 0;
  if (tarif.hava && foto.hava?.includes(tarif.hava)) puan += 4;
  if (tarif.hava !== "kar" && foto.ad === "orman-kar") puan -= 6;
  if (tarif.mevsim && foto.mevsim === tarif.mevsim) puan += 6;
  else if (foto.mevsim) puan -= 1;
  return puan;
}

function fotografSec(tarif) {
  const yazilanZaman = tarif.kelimeler.some((kelime) => kelime.anlam?.tur === "zaman" || kelime.anlam?.yan.zaman);
  const sirali = FOTOGRAFLAR.map((foto) => ({ foto, puan: fotografPuani(foto, tarif, yazilanZaman) })).sort(
    (a, b) => b.puan - a.puan,
  );
  const yakinlar = sirali.filter(({ puan }) => puan >= sirali[0].puan - (yazilanZaman ? 1 : 2));
  return yakinlar[(tarif.sira - 1) % yakinlar.length].foto;
}

function fotografiTaniyorMu(tarif) {
  if (tarif.bilinmeyen.length) return false;
  const foto = fotografSec(tarif);
  if (tarif.hava && !foto.hava?.includes(tarif.hava)) return false;
  const yerUyar = !tarif.yer || foto.yer === tarif.yer || foto.kardes === tarif.yer;
  const havada = ["yildiz", "gunes", "bulut", "ay"];
  return yerUyar && !tarif.renkler.length && tarif.nesneler.every((ad) => ad === foto.nesne || havada.includes(ad));
}

const gelenFotograflar = new Map();

function fotografGeldi(ad, foto, maske) {
  gelenFotograflar.get(ad)?.bitir({ foto, maske });
}

function resimAc(adres) {
  const resim = new Image();
  resim.src = adres;
  return resim.decode().then(() => resim);
}

async function maskeyiAc(adres) {
  const resim = await resimAc(adres);
  const n = resim.width;
  const yari = n / 2;
  const k = tuvalYap(n, n).getContext("2d", { willReadFrequently: true });
  k.drawImage(resim, 0, 0);
  const { data } = k.getImageData(0, 0, n, n);
  const veri = new Uint8Array(yari * yari * 4);
  for (let kanal = 0; kanal < 4; kanal++) {
    for (let y = 0; y < yari; y++) {
      const satir = (y + (kanal > 1 ? yari : 0)) * n + (kanal % 2 ? yari : 0);
      for (let x = 0; x < yari; x++) veri[(y * yari + x) * 4 + kanal] = data[(satir + x) * 4];
    }
  }
  return { en: yari, boy: yari, veri };
}

function fotografYukle(ad) {
  if (!gelenFotograflar.has(ad)) {
    const kayit = {};
    kayit.soz = new Promise((bitir, hata) => {
      kayit.bitir = bitir;
      const betik = Object.assign(document.createElement("script"), { src: `fotolar/${ad}.js` });
      betik.onerror = () => {
        gelenFotograflar.delete(ad);
        hata(new Error(`${ad} fotoğrafı yüklenemedi`));
      };
      document.head.append(betik);
    }).then(async ({ foto, maske }) => ({ resim: await resimAc(foto), maske: await maskeyiAc(maske) }));
    gelenFotograflar.set(ad, kayit);
  }
  return gelenFotograflar.get(ad).soz;
}
