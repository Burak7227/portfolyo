"use strict";

const RESSAMLAR = [];

const NESNE_YERI = {
  on: ["kedi", "kopek", "kurt", "ayi", "geyik", "at", "deve", "gezgin", "kilic", "ates", "cicek", "araba"],
  orta: ["ev", "kale", "cami", "tapinak", "piramit", "degirmen", "fener", "palmiye", "kaktus", "agac", "cam"],
  su: ["gemi", "balik", "balina"],
  gok: ["kus", "kelebek", "ejderha", "roket", "ucak", "balon"],
};

function nesnelerinYeri(tarif, yer) {
  return siluetNesneleri(tarif).filter((ad) => NESNE_YERI[yer].includes(ad));
}

const ISIK_GUCU = {
  gece: { ortam: 0.5, gunes: 0.42 },
  alacakaranlik: { ortam: 0.62, gunes: 0.45 },
  sabah: { ortam: 0.62, gunes: 0.75 },
  gunduz: { ortam: 0.72, gunes: 0.85 },
  gunbatimi: { ortam: 0.55, gunes: 0.9 },
};

function gokyuzuBoya(c, en, boy, ufukY, palet) {
  const gecis = c.createLinearGradient(0, 0, 0, ufukY);
  [0, 0.42, 0.76, 1].forEach((yer, i) => gecis.addColorStop(yer, css(palet.gok[i])));
  c.fillStyle = gecis;
  c.fillRect(0, 0, en, boy);
}

function yildizlariCiz(c, en, boy, zar, adet, altSinir, birim) {
  for (let i = 0; i < adet; i++) {
    const x = zar.sayi() * en;
    const y = zar.sayi() ** 1.15 * altSinir;
    const parlaklik = zar.sayi() ** 5;
    const solma = 1 - yumusakGecis(altSinir * 0.6, altSinir, y);
    const yaricap = (0.5 + parlaklik * 1.5) * birim;
    const sicak = zar.sayi();
    const renk = sicak > 0.8 ? [255, 226, 196] : sicak < 0.3 ? [196, 216, 255] : [255, 255, 255];
    c.fillStyle = css(renk, (0.25 + parlaklik * 0.75) * solma);
    daire(c, x, y, yaricap);
    if (parlaklik > 0.55) parilti(c, x, y, yaricap * 7, renk, 0.4 * solma);
  }
}

function samanyoluCiz(c, en, ufukY, tarif, guc) {
  const g = gurultuKur(tarif.tohum ^ 0x77);
  const [koyu, acik] = [tarif.palet.gok[2], karistir(tarif.palet.isik, tarif.palet.vurgu, 0.25)];
  yumusakKatman(c, 0, 0, en, ufukY, 360, (u, v) => {
    const x = (u * en) / ufukY;
    const egik = x * 0.62 + v * 0.8;
    const uzaklik = (x * 0.79 - v * 0.62 - 0.28 * (en / ufukY) + g(egik * 1.4, 3) * 0.12) / 0.2;
    const kusak = Math.exp(-uzaklik * uzaklik);
    const bulut = katmanliGurultu(g, x * 3.2, v * 3.2, 5) * 0.9 + 0.5;
    const toz = yumusakGecis(
      0.05,
      0.5,
      Math.abs(katmanliGurultu(g, x * 2.2 + 40, v * 2.2, 4)) * 2.2 + Math.abs(uzaklik) * 0.5,
    );
    const renk = karistir(koyu, acik, sinirla(bulut * toz));
    return [...renk, sinirla(kusak * bulut * (0.35 + 0.65 * toz)) * guc * (1 - v * 0.6)];
  });
}

function ayCiz(c, x, y, yaricap, renk, tohum) {
  parilti(c, x, y, yaricap * 7, renk, 0.4);
  const g = gurultuKur(tohum ^ 0xa1);
  yumusakKatman(c, x - yaricap, y - yaricap, yaricap * 2, yaricap * 2, 420, (u, v) => {
    const dx = u * 2 - 1;
    const dy = v * 2 - 1;
    const r = Math.hypot(dx, dy);
    if (r > 1) return [...renk, 0];
    const deniz = yumusakGecis(-0.05, 0.3, katmanliGurultu(g, dx * 1.5 + 3, dy * 1.5, 4));
    const krater = katmanliGurultu(g, dx * 7, dy * 7, 3) * 0.12;
    const golge = 0.8 + 0.2 * Math.sqrt(1 - r * r) + (dx * -0.05 + dy * -0.04);
    return [...carp(renk, (1 - deniz * 0.2 + krater) * golge), yumusakGecis(1, 0.975, r)];
  });
}

function gunesCiz(c, x, y, yaricap, palet) {
  parilti(c, x, y, yaricap * 14, palet.isik, 0.5);
  parilti(c, x, y, yaricap * 5, palet.isik, 0.75);
  c.fillStyle = css(karistir(palet.isik, [255, 255, 255], 0.55));
  daire(c, x, y, yaricap);
}

function bulutlariCiz(c, en, ufukY, tarif, isikX, miktar, guc = 1) {
  const { palet } = tarif;
  const g = gurultuKur(tarif.tohum ^ 0xb1);
  const golge = karistir(palet.gok[1], palet.uzak, 0.55);
  const aydinlik = karistir(palet.gok[3], palet.isik, tarif.karanlik ? 0.18 : 0.6);
  const esik = 0.34 - miktar * 0.5;
  yumusakKatman(c, 0, 0, en, ufukY, 520, (u, v) => {
    const yukseklik = 1 - v;
    const olcek = 1 / (yukseklik + 0.22);
    const x = ((u - 0.5) * en * olcek * 1.5) / ufukY + 7;
    const y = olcek * 1.7;
    const yogunluk = katmanliGurultu(g, x, y, 6);
    const ortu = yumusakGecis(esik, esik + 0.42, yogunluk);
    if (ortu <= 0) return [0, 0, 0, 0];
    const isigaDogru = katmanliGurultu(g, x + (isikX - u) * 0.28, y - 0.16, 4);
    const isikli = sinirla(0.42 + (yogunluk - isigaDogru) * 1.5 + (1 - ortu) * 0.3);
    const yakinlik = Math.exp(-(((u - isikX) * 2.4) ** 2)) * 0.35;
    const renk = karistir(golge, aydinlik, sinirla(isikli + yakinlik * (1 - ortu * 0.4)));
    return [
      ...renk,
      ortu * guc * yumusakGecis(-0.02, 0.22, yukseklik) * (0.55 + 0.45 * yumusakGecis(1, 0.5, yukseklik)),
    ];
  });
}

function sisCiz(c, en, y, yukseklik, renk, guc, tohum) {
  const g = gurultuKur(tohum);
  const oran = en / yukseklik;
  yumusakKatman(c, 0, y - yukseklik / 2, en, yukseklik, 300, (u, v) => {
    const kenar = Math.sin(v * Math.PI) ** 1.5;
    const doku = 0.55 + katmanliGurultu(g, u * oran * 0.55, v * 1.6, 4) * 0.95;
    return [...renk, sinirla(kenar * doku) * guc];
  });
}

function kabartmaliSirt(
  c,
  en,
  { sirt, alt, koyu, acik, pus, pusGucu = 0.8, isikYonu, tohum, olcek, b, kar, sertlik = 1 },
) {
  const yol = new Path2D();
  let ust = alt;
  yol.moveTo(0, alt);
  for (let x = 0; x <= en + 2 * b; x += 2 * b) {
    const y = sirt(x);
    ust = Math.min(ust, y);
    yol.lineTo(x, y);
  }
  yol.lineTo(en, alt);
  const boyu = alt - ust;
  const g = gurultuKur(tohum);
  c.save();
  c.clip(yol);
  yumusakKatman(c, 0, ust, en, boyu, 620, (u, v) => {
    const [x, y] = [(u * en) / olcek, (v * boyu) / olcek];
    const kivrim = g(x * 1.6, y * 1.6 + 7) * 0.35;
    const sol = sirtGurultusu(g, x - 0.02 * isikYonu + kivrim, y * 0.8 + kivrim, 5);
    const sag = sirtGurultusu(g, x + 0.02 * isikYonu + kivrim, y * 0.8 + kivrim, 5);
    const derinlik = (v * boyu - (sirt(u * en) - ust)) / boyu;
    let renk = karistir(koyu, acik, sinirla(0.4 + (sol - sag) * 3.2 * sertlik));
    if (kar)
      renk = karistir(
        renk,
        carp(kar, 0.72 + sinirla(0.3 + (sol - sag) * 3)),
        yumusakGecis(0.34, 0.1, derinlik + (0.5 - sol) * 0.5),
      );
    return [...karistir(renk, pus, yumusakGecis(0, 1, v) * pusGucu), 1];
  });
  c.restore();
}

function camCiz(c, x, y, boy, zar, koyu, isikli, isikYonu = 1) {
  const kat = Math.round(sinirla(boy / 14, 7, 26));
  const sol = [];
  const sag = [];
  const egim = zar.arasi(-0.012, 0.012);
  for (let i = 1; i <= kat; i++) {
    const t = i / kat;
    const genislik = boy * 0.21 * t ** 0.85;
    const dalY = y - boy * (1 - t * 0.93);
    const ic = genislik * zar.arasi(0.28, 0.5);
    const a = genislik * zar.arasi(0.68, 1.12);
    const b = genislik * zar.arasi(0.68, 1.12);
    const kayma = boy * egim * (1 - t) * 4;
    const sarkma = (boy / kat) * zar.arasi(0.1, 0.45);
    sol.push([x + kayma - a, dalY + sarkma], [x + kayma - ic, dalY - (boy / kat) * 0.12]);
    sag.push([x + kayma + b, dalY + sarkma], [x + kayma + ic, dalY - (boy / kat) * 0.12]);
  }
  c.fillStyle = koyu;
  c.beginPath();
  c.moveTo(x + boy * egim * 4, y - boy);
  for (const [px, py] of sol) c.lineTo(px, py);
  c.lineTo(x - boy * 0.014, y - boy * 0.07);
  c.lineTo(x - boy * 0.016, y);
  c.lineTo(x + boy * 0.016, y);
  c.lineTo(x + boy * 0.014, y - boy * 0.07);
  for (const [px, py] of sag.reverse()) c.lineTo(px, py);
  c.fill();
  if (!isikli) return;
  c.fillStyle = isikli;
  const yan = isikYonu > 0 ? sag : sol;
  for (const [px, py] of yan) {
    if (Math.abs(px - x) < boy * 0.02 || zar.sans(0.2)) continue;
    const uzunluk = (px - x) * zar.arasi(0.35, 0.6);
    c.beginPath();
    c.moveTo(px, py);
    c.quadraticCurveTo(px - uzunluk * 0.4, py - boy * 0.014, px - uzunluk, py - boy * 0.016);
    c.quadraticCurveTo(px - uzunluk * 0.4, py - boy * 0.002, px, py);
    c.fill();
  }
}

function agacCiz(c, x, y, boy, zar, govde, koyu, isikli, isikYonu = 1) {
  const uclar = [];
  c.strokeStyle = govde;
  c.lineCap = "round";
  function dal(dx, dy, aci, uzunluk, kalinlik, derinlik) {
    const ux = dx + Math.cos(aci) * uzunluk;
    const uy = dy + Math.sin(aci) * uzunluk;
    c.lineWidth = kalinlik;
    c.beginPath();
    c.moveTo(dx, dy);
    c.quadraticCurveTo(dx + Math.cos(aci + 0.2) * uzunluk * 0.5, dy + Math.sin(aci + 0.2) * uzunluk * 0.5, ux, uy);
    c.stroke();
    if (derinlik <= 2) uclar.push([ux, uy]);
    if (derinlik === 0) return;
    const adet = derinlik > 2 ? 3 : 2;
    for (let i = 0; i < adet; i++) {
      dal(ux, uy, aci + zar.arasi(-0.75, 0.75), uzunluk * zar.arasi(0.62, 0.8), kalinlik * 0.62, derinlik - 1);
    }
  }
  dal(x, y, -Math.PI / 2 + zar.arasi(-0.08, 0.08), boy * 0.3, boy * 0.05, 4);
  if (!koyu) return;
  for (const [sira, renk] of [koyu, isikli].entries()) {
    c.fillStyle = renk;
    for (const [ux, uy] of uclar) {
      const adet = sira ? 5 : 4;
      for (let i = 0; i < adet; i++) {
        const yaricap = boy * (sira ? zar.arasi(0.008, 0.02) : zar.arasi(0.03, 0.06));
        const kx = ux + zar.arasi(-0.055, 0.055) * boy + (sira ? isikYonu * boy * 0.018 : 0);
        const ky = uy + zar.arasi(-0.05, 0.04) * boy - (sira ? boy * 0.022 : 0);
        daire(c, kx, ky, yaricap);
      }
    }
  }
}

function havaCiz(c, en, boy, tarif, birim) {
  const zar = zarKur(tarif.tohum ^ 0x4a7a);
  if (tarif.hava === "kar") {
    for (let i = 0; i < 420; i++) {
      const yakinlik = zar.sayi() ** 3;
      c.fillStyle = `rgb(255 255 255 / ${0.75 - yakinlik * 0.5})`;
      daire(c, zar.sayi() * en, zar.sayi() * boy, (0.8 + yakinlik * 5.5) * birim);
    }
  }
  if (tarif.hava === "yagmur" || tarif.hava === "firtina") {
    c.lineCap = "round";
    const renk = karistir(tarif.palet.gok[3], [255, 255, 255], 0.5);
    for (let i = 0; i < 520; i++) {
      const yakinlik = zar.sayi() ** 2;
      const uzunluk = (18 + yakinlik * 60) * birim;
      const x = zar.sayi() * en * 1.1;
      const y = zar.sayi() * boy;
      c.strokeStyle = css(renk, 0.1 + yakinlik * 0.18);
      c.lineWidth = (0.6 + yakinlik * 1.1) * birim;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - uzunluk * 0.2, y + uzunluk);
      c.stroke();
    }
  }
}

function simsekCiz(c, x, y, uzunluk, zar, renk, birim, derinlik = 0) {
  const noktalar = [[x, y]];
  let [px, py] = [x, y];
  const adim = uzunluk / 14;
  for (let i = 0; i < 14; i++) {
    px += zar.arasi(-1, 1) * adim * 0.75;
    py += adim * zar.arasi(0.7, 1.2);
    noktalar.push([px, py]);
    if (derinlik < 2 && zar.sans(0.2))
      simsekCiz(c, px, py, uzunluk * zar.arasi(0.2, 0.45), zar, renk, birim * 0.6, derinlik + 1);
  }
  for (const [kalinlik, guc] of [
    [14, 0.07],
    [6, 0.18],
    [1.8, 0.95],
  ]) {
    c.strokeStyle = css(renk, guc);
    c.lineWidth = kalinlik * birim;
    c.lineJoin = "round";
    c.beginPath();
    noktalar.forEach(([nx, ny]) => c.lineTo(nx, ny));
    c.stroke();
  }
}

function gokkusagiCiz(c, en, boy, x, y, yaricap, guc) {
  const renkler = [20, 50, 90, 145, 230, 275, 305].map((ton) => oklchten(0.8, 0.13, ton));
  const kalinlik = yaricap * 0.018;
  c.save();
  c.globalCompositeOperation = "screen";
  renkler.forEach((renk, i) => {
    c.strokeStyle = css(renk, guc);
    c.lineWidth = kalinlik * 1.7;
    c.beginPath();
    c.arc(x, y, yaricap - i * kalinlik, Math.PI, TAM_TUR);
    c.stroke();
  });
  c.restore();
}
