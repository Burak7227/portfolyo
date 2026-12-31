"use strict";

const PIKSEL_SATIRI = 180;
const PIKSEL_RENGI = 32;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function paletCikar(veri) {
  const ornekler = [];
  for (let i = 0; i < veri.length; i += 12) ornekler.push([veri[i], veri[i + 1], veri[i + 2]]);

  const kutular = [ornekler];
  while (kutular.length < PIKSEL_RENGI) {
    let secilen = -1;
    let enGenis = 0;
    let kanal = 0;
    kutular.forEach((kutu, no) => {
      for (let k = 0; k < 3; k++) {
        let az = 255;
        let cok = 0;
        for (const renk of kutu) {
          if (renk[k] < az) az = renk[k];
          if (renk[k] > cok) cok = renk[k];
        }
        const genislik = (cok - az) * Math.cbrt(kutu.length);
        if (kutu.length > 1 && genislik > enGenis) [secilen, enGenis, kanal] = [no, genislik, k];
      }
    });
    if (secilen < 0) break;
    const kutu = kutular[secilen].sort((a, b) => a[kanal] - b[kanal]);
    kutular.splice(secilen, 1, kutu.slice(0, kutu.length >> 1), kutu.slice(kutu.length >> 1));
  }

  let palet = kutular.map((kutu) => [0, 1, 2].map((k) => kutu.reduce((t, renk) => t + renk[k], 0) / kutu.length));
  for (let tur = 0; tur < 5; tur++) {
    const toplam = palet.map(() => [0, 0, 0, 0]);
    for (const [r, g, b] of ornekler) {
      const t = toplam[enYakin(palet, r, g, b)];
      t[0] += r;
      t[1] += g;
      t[2] += b;
      t[3]++;
    }
    palet = palet.map((renk, no) => (toplam[no][3] ? toplam[no].slice(0, 3).map((t) => t / toplam[no][3]) : renk));
  }
  return palet;
}

function enYakin(palet, r, g, b) {
  let sonuc = 0;
  let enAz = Infinity;
  for (let i = 0; i < palet.length; i++) {
    const [pr, pg, pb] = palet[i];
    const uzaklik = 2 * (pr - r) ** 2 + 4 * (pg - g) ** 2 + 3 * (pb - b) ** 2;
    if (uzaklik < enAz) [sonuc, enAz] = [i, uzaklik];
  }
  return sonuc;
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
      const renk = palet[enYakin(palet, veri[i] + oynama, veri[i + 1] + oynama, veri[i + 2] + oynama)];
      [veri[i], veri[i + 1], veri[i + 2]] = renk;
    }
  k.putImageData(goruntu, 0, 0);
  c.imageSmoothingEnabled = false;
  c.drawImage(kucuk, 0, 0, w * nokta, h * nokta);
}
