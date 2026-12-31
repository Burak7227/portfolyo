"use strict";

const PIKSEL_SATIRI = 180;
const PIKSEL_RENGI = 40;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const renkFarki = ([r, g, b], [r2, g2, b2]) => 2 * (r - r2) ** 2 + 4 * (g - g2) ** 2 + 3 * (b - b2) ** 2;

function enYakin(palet, renk) {
  let sonuc = 0;
  let enAz = Infinity;
  for (let i = 0; i < palet.length; i++) {
    const fark = renkFarki(palet[i], renk);
    if (fark < enAz) [sonuc, enAz] = [i, fark];
  }
  return sonuc;
}

function renkleriTopla(veri) {
  const kovalar = new Map();
  for (let i = 0; i < veri.length; i += 4) {
    const no = ((veri[i] >> 3) << 10) | ((veri[i + 1] >> 3) << 5) | (veri[i + 2] >> 3);
    if (!kovalar.has(no)) kovalar.set(no, [0, 0, 0, 0]);
    const kova = kovalar.get(no);
    for (let k = 0; k < 3; k++) kova[k] += veri[i + k];
    kova[3]++;
  }
  return [...kovalar.values()].map(([r, g, b, adet]) => ({
    renk: [r / adet, g / adet, b / adet],
    agirlik: Math.sqrt(adet),
  }));
}

function paletCikar(veri) {
  const renkler = renkleriTopla(veri).sort((a, b) => b.agirlik - a.agirlik);
  let palet = [renkler[0].renk];
  const farklar = renkler.map(() => Infinity);
  while (palet.length < Math.min(PIKSEL_RENGI, renkler.length)) {
    let secilen = 0;
    renkler.forEach(({ renk, agirlik }, no) => {
      farklar[no] = Math.min(farklar[no], renkFarki(palet.at(-1), renk) * agirlik);
      if (farklar[no] > farklar[secilen]) secilen = no;
    });
    palet.push(renkler[secilen].renk);
  }

  for (let tur = 0; tur < 5; tur++) {
    const toplam = palet.map(() => [0, 0, 0, 0]);
    for (const { renk, agirlik } of renkler) {
      const t = toplam[enYakin(palet, renk)];
      for (let k = 0; k < 3; k++) t[k] += renk[k] * agirlik;
      t[3] += agirlik;
    }
    palet = palet.map((renk, no) => (toplam[no][3] ? toplam[no].slice(0, 3).map((t) => t / toplam[no][3]) : renk));
  }
  return palet;
}

function canlandirRengi(veri) {
  for (let i = 0; i < veri.length; i += 4) {
    const isik = veri[i] * 0.299 + veri[i + 1] * 0.587 + veri[i + 2] * 0.114;
    for (let k = 0; k < 3; k++) {
      const doygun = isik + (veri[i + k] - isik) * 1.25;
      veri[i + k] = 128 + (doygun - 128) * 1.1;
    }
  }
}

function pikselle(c, en, boy, resim) {
  const nokta = Math.round(Math.min(en, boy) / PIKSEL_SATIRI);
  const [w, h] = [Math.ceil(en / nokta), Math.ceil(boy / nokta)];
  const ara = tuvalYap(w * 2, h * 2);
  const a = ara.getContext("2d");
  a.imageSmoothingQuality = "high";
  resmiOrt(a, resim, w * 2, h * 2);
  const kucuk = tuvalYap(w, h);
  const k = kucuk.getContext("2d");
  k.drawImage(ara, 0, 0, w, h);

  const goruntu = k.getImageData(0, 0, w, h);
  const veri = goruntu.data;
  canlandirRengi(veri);
  const palet = paletCikar(veri);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      const oynama = (BAYER[(y % 4) * 4 + (x % 4)] - 7.5) * 1.1;
      const istenen = [veri[i] + oynama, veri[i + 1] + oynama, veri[i + 2] + oynama];
      [veri[i], veri[i + 1], veri[i + 2]] = palet[enYakin(palet, istenen)];
    }
  k.putImageData(goruntu, 0, 0);
  c.imageSmoothingEnabled = false;
  c.drawImage(kucuk, 0, 0, w * nokta, h * nokta);
}
