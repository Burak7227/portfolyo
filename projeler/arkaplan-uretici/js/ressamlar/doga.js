"use strict";

RESSAMLAR.push(
  (() => {
    const SUTUN = 720;
    const ADIM = 620;
    const YAKIN = 9;
    const UZAK = 1500;
    const SU = 0;

    function dagSirti(g, x, z) {
      const kivrim = g(x * 1.3 + 20, z * 1.3) * 0.22;
      const ana = sirtGurultusu(g, x + kivrim, z - kivrim, 3);
      return ana * 1.02 + katmanliGurultu(g, x * 9, z * 9, 3) * 0.1 * ana;
    }

    const ARAZILER = {
      dag(g, x, z, yatay, odak) {
        const uzaklik = yumusakGecis(170, 760, z);
        const zirve = Math.exp(-(((yatay - odak) / 0.2) ** 2)) * Math.exp(-(((z - 900) / 260) ** 2));
        const sirt = dagSirti(g, x / 430 + 3, z / 430);
        const yamac = yumusakGecis(0.16, 0.6, Math.abs(yatay - odak + 0.12)) * yumusakGecis(20, 260, z) * 70;
        return (
          uzaklik * (sirt * 210 + zirve * (60 + sirt * 150)) +
          yamac * sirt * 1.4 +
          katmanliGurultu(g, x / 70, z / 70, 4) * 13 -
          9
        );
      },
      gol(g, x, z, yatay, odak) {
        const uzaklik = yumusakGecis(380, 980, z);
        const sirt = dagSirti(g, x / 400, z / 400);
        const kiyi = yumusakGecis(0.2, 0.75, Math.abs(yatay - odak + 0.15)) * yumusakGecis(30, 330, z);
        return uzaklik * sirt * 250 + kiyi * (12 + sirt * 66) + katmanliGurultu(g, x / 55, z / 55, 5) * 11 - 9;
      },
      orman(g, x, z) {
        const uzaklik = yumusakGecis(60, 900, z);
        return 8 + uzaklik * dagSirti(g, x / 360, z / 320) * 170 + katmanliGurultu(g, x / 90, z / 90, 5) * 26;
      },
      deniz(g, x, z, yatay, odak) {
        const kiyi = yatay - odak + 0.12 + g(z / 210, 4) * 0.2;
        const burun = yumusakGecis(0.02, 0.24, kiyi) * yumusakGecis(70, 210, z) * yumusakGecis(1300, 800, z);
        const ada = yumusakGecis(0.42, 0.7, g(x / 300 + 9, z / 300) + 0.1) * yumusakGecis(500, 700, z) * 90;
        const kaya = dagSirti(g, x / 150, z / 150);
        const kumsal = yumusakGecis(34, 9, z + yatay * 12) * 7;
        return burun * (22 + kaya * 95) + ada * kaya * 1.3 - 9 + kumsal + katmanliGurultu(g, x / 40, z / 40, 3) * 3;
      },
      col(g, x, z) {
        const kayma = g(x / 260, z / 190) * 90;
        const kumul = 1 - Math.hypot(g((x + kayma) / 230, z / 170 + 2), 0.05);
        const kucuk = 1 - Math.hypot(g((x + kayma * 2) / 95 + 7, z / 70), 0.08);
        const mesa = yumusakGecis(0.18, 0.24, g(x / 330 + 5, z / 330 + 8)) * yumusakGecis(700, 950, z) * 120;
        return 9 + kumul ** 2.6 * 60 * yumusakGecis(8, 170, z) + kucuk ** 2 * 11 + mesa;
      },
      ova(g, x, z) {
        const daglar = yumusakGecis(650, 1250, z) * dagSirti(g, x / 420, z / 420) * 210;
        return 5 + katmanliGurultu(g, x / 230, z / 170, 5) * 40 * yumusakGecis(10, 240, z) + daglar;
      },
      uzay(g, x, z) {
        const daglar = yumusakGecis(500, 1000, z) * dagSirti(g, x / 320, z / 320) * 190;
        return 6 + katmanliGurultu(g, x / 120, z / 90, 6) * 24 + daglar;
      },
    };
    ARAZILER.koy = ARAZILER.ova;
    ARAZILER.sehir = ARAZILER.gol;

    function yuzeyRenkleri(tarif) {
      const otlar = { sonbahar: "#a0702e", ilkbahar: "#7f9f45", yaz: "#7d8f42" };
      const agaclar = { sonbahar: "#a8541f", ilkbahar: "#4d7a3c" };
      return {
        ot: hexten(otlar[tarif.mevsim] || "#6d8a48"),
        agac: hexten(agaclar[tarif.mevsim] || "#33573a"),
        kaya: hexten(tarif.yer === "uzay" ? "#a08a86" : "#857b78"),
        kum: hexten("#dcae74"),
        kar: hexten("#f4f8ff"),
      };
    }

    function yuzeyRengi(yer, renkler, h, egim, doku, karli) {
      let renk;
      if (yer === "col") renk = karistir(renkler.kum, renkler.kaya, yumusakGecis(75, 110, h) * 0.8);
      else if (yer === "uzay") renk = carp(renkler.kaya, 0.85 + doku * 0.5);
      else {
        const kayalik = yumusakGecis(0.75, 1.25, egim + doku * 0.35);
        const yesil = karistir(renkler.ot, renkler.agac, yumusakGecis(6, 70, h + doku * 30));
        renk = karistir(yesil, renkler.kaya, Math.max(kayalik, yumusakGecis(110, 190, h + doku * 60) * 0.8));
        if (h < 2.5) renk = karistir(renkler.kum, renk, yumusakGecis(0.4, 2.5, h));
      }
      const karSiniri = karli ? -20 : yer === "dag" || yer === "gol" ? 130 : 9999;
      const kar = yumusakGecis(karSiniri, karSiniri + 60, h + doku * 80) * yumusakGecis(1.75, 1.0, egim + doku * 0.3);
      return kar > 0 ? karistir(renk, renkler.kar, kar) : renk;
    }

    function araziyiHesapla(tarif, yer, yerlesim, odakUzakligi) {
      const g = gurultuKur(tarif.tohum);
      const yukseklikFn = ARAZILER[yer];
      const yukseklik = new Float32Array(SUTUN * ADIM);
      const renkler = new Float32Array(SUTUN * ADIM * 3);
      const uzakliklar = Array.from({ length: ADIM }, (_, i) => YAKIN * (UZAK / YAKIN) ** ((i / (ADIM - 1)) ** 0.72));
      for (let i = 0; i < ADIM; i++) {
        const z = uzakliklar[i];
        for (let s = 0; s < SUTUN; s++) {
          const yatay = s / (SUTUN - 1);
          const x = ((yatay - 0.5) * z) / odakUzakligi;
          yukseklik[i * SUTUN + s] = yukseklikFn(g, x, z, yatay, yerlesim.odakX);
        }
      }
      boyayiHesapla(tarif, yer, yerlesim, odakUzakligi, uzakliklar, yukseklik, renkler, g);
      return { yukseklik, renkler, uzakliklar };
    }

    function pusHazirla(tarif, yerlesim) {
      const { palet } = tarif;
      const sisli = tarif.hava === "sis" ? 2.6 : tarif.hava === "yagmur" || tarif.hava === "firtina" ? 1.7 : 1;
      return function pusla(renk, z, h, yatay) {
        const uzaklik = 1 - Math.exp(-(((z * sisli) / 900) ** 1.45));
        const vadi = Math.exp(-Math.max(0, h) / 26) * yumusakGecis(120, 700, z) * 0.55 * Math.min(1.6, sisli);
        const isikta = Math.exp(-(((yatay - yerlesim.isikX) / 0.28) ** 2)) * (tarif.karanlik ? 0.12 : 0.45);
        const pus = karistir(karistir(palet.uzak, palet.gok[3], yumusakGecis(300, 1500, z)), palet.isik, isikta);
        return karistir(renk, pus, sinirla(Math.max(uzaklik * 0.94, vadi)));
      };
    }

    function boyayiHesapla(tarif, yer, yerlesim, odakUzakligi, uzakliklar, yukseklik, renkler, g) {
      const { palet } = tarif;
      const guc = ISIK_GUCU[tarif.zaman];
      const yuzeyler = yuzeyRenkleri(tarif);
      const yon = yerlesim.isikX > 0.5 ? 1 : -1;
      const ortam = carp(karistir(palet.gok[1], palet.gok[2], 0.6), guc.ortam * (tarif.karanlik ? 1 : 0.85));
      const gunes = carp(palet.isik, guc.gunes);
      const pusla = pusHazirla(tarif, yerlesim);
      for (let i = 0; i < ADIM; i++) {
        const z = uzakliklar[i];
        const onceki = Math.max(0, i - 1);
        const sonraki = Math.min(ADIM - 1, i + 1);
        for (let s = 0; s < SUTUN; s++) {
          const yer1 = i * SUTUN + s;
          const h = yukseklik[yer1];
          const sutunBoyu = z / odakUzakligi / (SUTUN - 1);
          const egimX =
            (yukseklik[i * SUTUN + Math.min(SUTUN - 1, s + 1)] - yukseklik[i * SUTUN + Math.max(0, s - 1)]) /
            (2 * sutunBoyu);
          const egimZ =
            (yukseklik[sonraki * SUTUN + s] - yukseklik[onceki * SUTUN + s]) /
            (uzakliklar[sonraki] - uzakliklar[onceki]);
          const egim = Math.hypot(egimX, egimZ);
          const x = ((s / SUTUN - 0.5) * z) / odakUzakligi;
          const doku = yer === "col" ? kumIzi(g, x, z) : katmanliGurultu(g, x / 9 + 50, z / 9, 3);
          const aydinlik =
            sinirla((-egimX * yon * (yer === "col" ? 1.5 : 0.8) + 0.5 + egimZ * 0.16) / Math.sqrt(1 + egim * egim)) **
            1.2;
          const yuzey = yuzeyRengi(yer, yuzeyler, h, egim, doku, tarif.hava === "kar");
          const isik = [ortam[0] + gunes[0] * aydinlik, ortam[1] + gunes[1] * aydinlik, ortam[2] + gunes[2] * aydinlik];
          const renk = pusla(isikla(carp(yuzey, 0.92 + doku * 0.3), isik), z, h, s / SUTUN);
          renkler.set(renk, yer1 * 3);
        }
      }
    }

    function kumIzi(g, x, z) {
      const bukulme = g(x / 26, z / 26) * 9;
      return Math.sin((x * 0.5 + z + bukulme) * 2.1) * 0.42 * yumusakGecis(130, 25, z) + g(x / 40, z / 40) * 0.2;
    }

    function araziyiCiz(sahne, arazi) {
      const { en, boy, veri, derinlik, suMu, ufukY, odak, kamera } = sahne;
      const { yukseklik, renkler, uzakliklar } = arazi;
      for (let x = 0; x < en; x++) {
        const konum = (x / (en - 1)) * (SUTUN - 1);
        const s = Math.min(SUTUN - 2, Math.floor(konum));
        const pay = konum - s;
        let ustSinir = boy;
        for (let i = 0; i < ADIM && ustSinir > 0; i++) {
          const a = i * SUTUN + s;
          const ham = yukseklik[a] * (1 - pay) + yukseklik[a + 1] * pay;
          const su = ham < SU;
          const ekranY = ufukY - ((Math.max(ham, SU) - kamera) * odak) / uzakliklar[i];
          if (ekranY >= ustSinir) continue;
          const renk = [0, 1, 2].map((k) => renkler[a * 3 + k] * (1 - pay) + renkler[(a + 1) * 3 + k] * pay);
          const bas = Math.max(0, Math.ceil(ekranY));
          for (let y = bas; y < ustSinir; y++) {
            const p = y * en + x;
            veri[p * 4] = renk[0];
            veri[p * 4 + 1] = renk[1];
            veri[p * 4 + 2] = renk[2];
            derinlik[p] = uzakliklar[i];
            suMu[p] = su ? 1 : 0;
          }
          if (bas > 0) piksele(veri, ((bas - 1) * en + x) * 4, renk, bas - ekranY);
          ustSinir = Math.min(ustSinir, bas);
        }
      }
    }

    function piksele(veri, p, renk, pay) {
      veri[p] += (renk[0] - veri[p]) * pay;
      veri[p + 1] += (renk[1] - veri[p + 1]) * pay;
      veri[p + 2] += (renk[2] - veri[p + 2]) * pay;
    }

    function agaclariDik(sahne, arazi, tarif, yer, yerlesim) {
      const yogunluk = { orman: 0.034, dag: 0.014, gol: 0.017, deniz: 0.012, ova: 0.0035, koy: 0.004, sehir: 0.012 }[
        yer
      ];
      if (!yogunluk) return;
      const zar = zarKur(tarif.tohum ^ 0xa9ac);
      const g = gurultuKur(tarif.tohum ^ 0x3c);
      const pusla = pusHazirla(tarif, yerlesim);
      const guc = ISIK_GUCU[tarif.zaman];
      const yaprak = yuzeyRenkleri(tarif).agac;
      const koyu = isikla(carp(yaprak, 0.8), carp(tarif.palet.gok[2], guc.ortam));
      const acik = isikla(karistir(yaprak, [255, 255, 255], 0.12), carp(tarif.palet.isik, guc.gunes + 0.12));
      for (let i = ADIM - 1; i > 0; i--) {
        const z = arazi.uzakliklar[i];
        if (z > 1050 || z < 42) continue;
        const adet = yogunluk * (z / sahne.oran) * (z - arazi.uzakliklar[i - 1]) + zar.sayi();
        for (let k = 0; k < Math.floor(adet); k++) {
          const yatay = zar.sayi();
          const s = Math.round(yatay * (SUTUN - 1));
          const h = arazi.yukseklik[i * SUTUN + s];
          const komsu = arazi.yukseklik[i * SUTUN + Math.min(SUTUN - 1, s + 1)];
          const egim = Math.abs(komsu - h) / (z / sahne.oran / SUTUN);
          const x = ((yatay - 0.5) * z) / sahne.oran;
          const koruluk = g(x / 70, z / 70) + (yer === "orman" ? 0.45 : 0.12);
          const boyu = zar.arasi(6, 13);
          const ton = zar.arasi(0.75, 1.2);
          if (h < 1.5 || h > 165 || egim > 1.6 || koruluk < 0) continue;
          const renkler = [koyu, acik].map((renk) => pusla(carp(renk, ton), z, h, yatay));
          if (tarif.hava === "kar") renkler[1] = karistir(renkler[1], tarif.palet.isik, 0.45);
          agaciBas(
            sahne,
            yatay * sahne.en,
            sahne.ufukY - ((h - sahne.kamera) * sahne.odak) / z,
            (boyu * sahne.odak) / z,
            z,
            renkler,
          );
        }
      }
    }

    function agaciBas(sahne, x, y, boyu, z, [koyu, acik]) {
      const { en, boy, veri, derinlik } = sahne;
      const kat = Math.max(3, Math.min(9, boyu / 7));
      for (let r = 0; r < boyu; r++) {
        const t = r / boyu;
        const dis = (t * kat) % 1;
        const yari = boyu * 0.19 * t ** 0.9 * (0.62 + 0.5 * dis) + 0.35;
        const py = Math.round(y - boyu + r);
        if (py < 0 || py >= boy) continue;
        for (let px = Math.ceil(x - yari); px <= x + yari; px++) {
          if (px < 0 || px >= en) continue;
          const p = py * en + px;
          if (derinlik[p] && derinlik[p] < z * 0.985) continue;
          const yan = (px - x) / yari;
          const isikli = sinirla(yan * sahne.isikYonu * 0.7 + 0.25 - dis * 0.35);
          piksele(veri, p * 4, karistir(koyu, acik, isikli), Math.min(1, yari - Math.abs(px - x) + 0.4));
          derinlik[p] = z;
        }
      }
    }

    function suyuCiz(sahne, tarif, yer) {
      const { en, boy, veri, suMu, ufukY, birim } = sahne;
      const { palet } = tarif;
      const g = gurultuKur(tarif.tohum ^ 0x5b);
      const derin = carp(karistir(palet.gok[0], palet.yakin, 0.35), 0.9);
      const dalgaGucu = yer === "deniz" ? 1 : 0.4;
      const isikX = sahne.isikX * en;
      for (let y = Math.max(0, Math.floor(ufukY)); y < boy; y++) {
        const uzak = (y - ufukY) / birim + 1.5;
        const dalgaBoyu = 5 + uzak ** 0.72;
        for (let x = 0; x < en; x++) {
          const p = y * en + x;
          if (!suMu[p]) continue;
          const dalga =
            g(x / birim / dalgaBoyu / 1.7, (uzak ** 0.4 * 21) / 1.7) * 0.6 +
            g(x / birim / dalgaBoyu + 40, uzak ** 0.4 * 34) * 0.4;
          const aynaY = Math.round(2 * ufukY - y - (6 + uzak * 0.2) * birim * (0.5 + dalga * dalgaGucu * 1.6));
          const ayna = (sinirla(aynaY, 0, boy - 1) * en + x) * 4;
          const bakis = sinirla(0.3 + uzak / 620 - dalga * 0.32 * dalgaGucu, 0.1, 0.8);
          const renk = karistir([veri[ayna], veri[ayna + 1], veri[ayna + 2]], derin, bakis);
          const serit = Math.exp(-(((x - isikX) / birim / (16 + uzak * 0.3)) ** 2));
          const piril = yumusakGecis(0.3, 0.55, dalga + serit * 0.3) * serit;
          const sonuc = karistir(renk, palet.isik, piril * (tarif.karanlik ? 0.55 : 0.8));
          veri[p * 4] = sonuc[0];
          veri[p * 4 + 1] = sonuc[1];
          veri[p * 4 + 2] = sonuc[2];
        }
      }
    }

    function gokyuzunuCiz(c, en, boy, tarif, yerlesim, yer) {
      const { palet } = tarif;
      const ufukY = yerlesim.ufuk * boy;
      const b = yerlesim.birim;
      const zar = zarKur(tarif.tohum ^ 0x60);
      const isikX = yerlesim.isikX * en;
      const isikY =
        (tarif.zaman === "gunbatimi" || tarif.zaman === "sabah" ? yerlesim.isikY + 0.12 : yerlesim.isikY) * boy;
      gokyuzuBoya(c, en, boy, ufukY, palet);
      if (tarif.karanlik) {
        if (tarif.zaman === "gece")
          samanyoluCiz(c, en, ufukY, tarif, tarif.varMi("yildiz") || yer === "uzay" ? 0.85 : 0.5);
        yildizlariCiz(c, en, boy, zar, tarif.varMi("yildiz") ? 900 : 520, ufukY, b);
      }
      if (yer === "uzay" || tarif.varMi("gezegen")) gezegenCiz(c, isikX, isikY, 150 * b, tarif);
      else if (tarif.karanlik) ayCiz(c, isikX, isikY, (tarif.varMi("ay") ? 62 : 40) * b, palet.isik, tarif.tohum);
      else gunesCiz(c, isikX, isikY, 34 * b, palet);
      const bulutlu =
        { sis: 0.6, yagmur: 0.95, firtina: 1, kar: 0.65 }[tarif.hava] ??
        (tarif.varMi("bulut") ? 0.75 : zar.arasi(0.2, 0.5));
      if (tarif.varMi("aurora")) auroraCiz(c, en, ufukY, tarif);
      bulutlariCiz(c, en, ufukY, tarif, yerlesim.isikX, bulutlu, tarif.karanlik ? 0.75 : 0.95);
      if (tarif.hava === "firtina") {
        const x = (yerlesim.odakX - 0.2) * en;
        parilti(c, x, ufukY * 0.45, 420 * b, palet.isik, 0.4);
        simsekCiz(c, x, ufukY * 0.3, ufukY * 0.62, zar, palet.isik, b);
      }
      if (tarif.varMi("gokkusagi")) gokkusagiCiz(c, en, boy, en * 0.42, ufukY + 40 * b, 560 * b, 0.2);
    }

    function gezegenCiz(c, x, y, r, tarif) {
      const g = gurultuKur(tarif.tohum ^ 0x91);
      const [koyu, acik] = [
        karistir(tarif.palet.gok[2], tarif.palet.vurgu, 0.3),
        karistir(tarif.palet.gok[3], tarif.palet.isik, 0.4),
      ];
      parilti(c, x, y, r * 2.4, acik, 0.35);
      yumusakKatman(c, x - r, y - r, r * 2, r * 2, 640, (u, v) => {
        const [dx, dy] = [u * 2 - 1, v * 2 - 1];
        const uzaklik = dx * dx + dy * dy;
        if (uzaklik > 1) return [0, 0, 0, 0];
        const dz = Math.sqrt(1 - uzaklik);
        const serit = katmanliGurultu(g, dx * 0.7 + dy * 0.4, (dy - dx * 0.3) * 5 + g(dx * 2, dy * 3) * 0.6, 4);
        const isik = sinirla(dx * -0.55 - dy * 0.35 + dz * 0.55);
        return [
          ...carp(karistir(koyu, acik, sinirla(serit + 0.5)), 0.08 + isik * 1.15),
          yumusakGecis(1, 0.985, Math.sqrt(uzaklik)) * 0.96,
        ];
      });
    }

    function auroraCiz(c, en, ufukY, tarif) {
      const g = gurultuKur(tarif.tohum ^ 0xc7);
      const [yesil, mor] = [oklchten(0.82, 0.19, 160), oklchten(0.6, 0.19, 300)];
      c.save();
      c.globalCompositeOperation = "screen";
      yumusakKatman(c, 0, 0, en, ufukY, 420, (u, v) => {
        let guc = 0;
        let ton = 0;
        for (let i = 0; i < 3; i++) {
          const alt = 0.55 + i * 0.13 + g(u * 2.2 + i * 9, i) * 0.22;
          const yukari = (alt - v) / 0.42;
          if (yukari < 0) continue;
          const perde = 0.55 + 0.45 * g(u * 26 + g(u * 5, i) * 3, i * 5 + v * 0.7);
          const parlak = Math.exp(-yukari * 3.2) * yumusakGecis(0, 0.05, yukari) * perde;
          guc += parlak;
          ton += parlak * yukari;
        }
        return [...karistir(yesil, mor, sinirla((ton / (guc + 0.01)) * 2.4)), sinirla(guc) * 0.85];
      });
      c.restore();
    }

    function onPlaniCiz(c, en, boy, tarif, yerlesim, yer) {
      const { palet } = tarif;
      const b = yerlesim.birim;
      const zar = zarKur(tarif.tohum ^ 0x0f);
      const g = gurultuKur(tarif.tohum ^ 0x0e);
      const koyu = karistir(palet.yakin, palet.gok[1], tarif.karanlik ? 0.05 : 0.04);
      const kenarIsigi = css(karistir(koyu, palet.isik, tarif.karanlik ? 0.14 : 0.2), 0.8);
      const telefon = yerlesim.tip === "telefon";
      const zemin = (x) =>
        boy * (telefon ? 0.955 : 0.95) - (Math.abs(x / en - 0.42) ** 1.6 * 0.16 + g((x / en) * 3, 1) * 0.014) * boy;
      if (yer !== "col" && yer !== "uzay") {
        const agacli = yer === "orman" ? 13 : yer === "deniz" ? 0 : 8;
        for (let i = 0; i < agacli; i++) {
          const sagda = zar.sans(yerlesim.tip === "bilgisayar" ? 0.7 : 0.55);
          const kenar = zar.sayi() ** 1.5 * (telefon ? 0.3 : 0.24);
          const x = (sagda ? 1.01 - kenar : kenar - 0.01) * en;
          const boyu = (sagda ? zar.arasi(300, 560) : zar.arasi(170, 360)) * b * (1 - kenar * 1.6);
          camCiz(c, x, zemin(x) + 12 * b, boyu, zar, css(koyu), kenarIsigi, x < yerlesim.isikX * en ? 1 : -1);
        }
      }
      c.fillStyle = css(koyu);
      c.beginPath();
      c.moveTo(0, boy);
      for (let x = 0; x <= en; x += 6 * b) c.lineTo(x, zemin(x));
      c.lineTo(en, boy);
      c.fill();
      if (yer !== "col" && yer !== "uzay") otlariCiz(c, en, zemin, zar, b, koyu, kenarIsigi, tarif);
      return { zemin, koyu, kenarIsigi };
    }

    function otlariCiz(c, en, zemin, zar, b, koyu, isikli, tarif) {
      const cicekli = tarif.varMi("cicek") || tarif.mevsim === "ilkbahar" || tarif.yer === "ova";
      const cicekRenkleri = [tarif.palet.vurgu, tarif.palet.gok[3], tarif.palet.isik];
      c.lineCap = "round";
      for (let i = 0; i < 620; i++) {
        const x = zar.sayi() * en;
        const y = zemin(x) + zar.arasi(0, 26) * b;
        const boyu = zar.arasi(8, 34) * b;
        const egim = zar.arasi(-0.4, 0.4) * boyu;
        c.strokeStyle = zar.sans(0.25) ? isikli : css(koyu);
        c.lineWidth = zar.arasi(0.8, 2) * b;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x, y - boyu * 0.6, x + egim, y - boyu);
        c.stroke();
        if (cicekli && zar.sans(0.3)) {
          c.fillStyle = css(zar.sec(cicekRenkleri), 0.9);
          daire(c, x + egim, y - boyu, zar.arasi(1.6, 4) * b);
        }
      }
    }

    function nesneleriCiz(c, en, boy, tarif, yerlesim, on, sahne, arazi, yer) {
      const b = yerlesim.birim;
      const { palet } = tarif;
      const zar = zarKur(tarif.tohum ^ 0x9e);
      nesnelerinYeri(tarif, "orta").forEach((ad, i) => {
        const [x, y, z] = tepeBul(sahne, arazi, yerlesim.odakX + (yer === "deniz" ? 0.13 : -0.12) + i * 0.17);
        const boyu = SILUETLER[ad].boy * 118 * b;
        const renk = css(pusHazirla(tarif, yerlesim)(karistir(on.koyu, palet.uzak, 0.12), z * 0.8, 60, x / en));
        delikleriBoya(c, ad, x, y + boyu * 0.05, boyu, css(palet.vurgu, 0.95));
        siluetBoya(c, ad, x, y + boyu * 0.05, boyu, renk);
        if (tarif.karanlik) parilti(c, x, y - boyu * 0.35, boyu * 0.9, palet.vurgu, 0.3);
      });
      nesnelerinYeri(tarif, "gok").forEach((ad, i) => {
        const suru = ad === "kus" ? 9 : ad === "balon" || ad === "kelebek" ? 4 : 1;
        for (let k = 0; k < suru; k++) {
          const boyu = SILUETLER[ad].boy * (suru > 1 ? zar.arasi(40, 100) : 125) * b;
          const x = (yerlesim.odakX - 0.2 + i * 0.16 + (suru > 1 ? zar.arasi(-0.22, 0.22) : 0)) * en;
          const y = (yerlesim.isikY + 0.09 + (suru > 1 ? zar.arasi(-0.07, 0.1) : 0)) * boy;
          siluetBoya(c, ad, x, y + boyu / 2, boyu, css(karistir(on.koyu, palet.uzak, tarif.karanlik ? 0.25 : 0.2)));
        }
      });
      nesnelerinYeri(tarif, "su").forEach((ad, i) => {
        const boyu = SILUETLER[ad].boy * 105 * b;
        const x = (yerlesim.odakX - 0.24 - i * 0.2) * en;
        const y = yerlesim.ufuk * boy + (40 + i * 30) * b;
        const renk = karistir(on.koyu, palet.uzak, 0.18);
        c.save();
        c.globalAlpha = 0.35;
        c.translate(0, y * 2 - 2 * b);
        c.scale(1, -0.8);
        siluetBoya(c, ad, x, y * 1.25, boyu, css(renk));
        c.restore();
        siluetBoya(c, ad, x, y, boyu, css(renk));
      });
      nesnelerinYeri(tarif, "on").forEach((ad, i) => {
        const x = (yerlesim.odakX - 0.1 - i * 0.17) * en;
        const boyu = SILUETLER[ad].boy * 190 * b;
        if (ad === "ates") parilti(c, x, on.zemin(x) - boyu * 0.4, 260 * b, palet.vurgu, 0.7);
        siluetBoya(c, ad, x + 2.5 * b, on.zemin(x) + 5 * b, boyu, on.kenarIsigi);
        siluetBoya(c, ad, x, on.zemin(x) + 6 * b, boyu, css(ad === "ates" ? palet.vurgu : on.koyu));
      });
    }

    function tepeBul(sahne, arazi, yatay) {
      const s = Math.round(sinirla(yatay, 0.05, 0.95) * (SUTUN - 1));
      let secilen = [Infinity, 300];
      for (let i = 0; i < ADIM; i++) {
        const z = arazi.uzakliklar[i];
        if (z < 170 || z > 560) continue;
        const h = Math.max(SU, arazi.yukseklik[i * SUTUN + s]);
        const y = sahne.ufukY - ((h - sahne.kamera) * sahne.odak) / z;
        if (y < secilen[0]) secilen = [y, z];
      }
      return [yatay * sahne.en, secilen[0], secilen[1]];
    }

    function yerlesimiCiz(c, tarif, yerlesim, sahne, arazi, yer) {
      const zar = zarKur(tarif.tohum ^ 0x7e);
      const { palet } = tarif;
      const b = yerlesim.birim;
      const pusla = pusHazirla(tarif, yerlesim);
      const adet = yer === "koy" ? 16 : 90;
      const binalar = [];
      for (let k = 0; k < adet * 6 && binalar.length < adet; k++) {
        const yatay = zar.arasi(yerlesim.odakX - 0.42, yerlesim.odakX + 0.28);
        const i = Math.floor(zar.arasi(ADIM * (yer === "koy" ? 0.5 : 0.7), ADIM * 0.84));
        const s = Math.round(sinirla(yatay) * (SUTUN - 1));
        const h = arazi.yukseklik[i * SUTUN + s];
        if (h > 1 && h < 45 && yatay > 0 && yatay < 1) binalar.push({ yatay, h, z: arazi.uzakliklar[i] });
      }
      binalar.sort((a, d) => d.z - a.z);
      for (const { yatay, h, z } of binalar) {
        const x = yatay * sahne.en;
        const y = sahne.ufukY - ((h - sahne.kamera) * sahne.odak) / z;
        const olcek = sahne.odak / z;
        const govde = css(pusla(karistir(palet.yakin, palet.gok[1], 0.35), z, 30, yatay));
        if (yer === "koy") {
          delikleriBoya(c, "ev", x, y + olcek, olcek * 11, css(palet.vurgu));
          siluetBoya(c, "ev", x, y + olcek, olcek * 11, govde, zar.sans(0.5));
          parilti(c, x, y - olcek * 3, olcek * 16, palet.vurgu, tarif.karanlik ? 0.35 : 0.1);
        } else {
          const [g1, y1] = [
            olcek * zar.arasi(5, 11),
            olcek * zar.arasi(12, 60) * Math.exp(-(((yatay - yerlesim.odakX) / 0.25) ** 2)),
          ];
          c.fillStyle = govde;
          c.fillRect(x, y - y1, g1, y1 + olcek * 3);
          c.fillStyle = css(palet.vurgu, tarif.karanlik ? 0.9 : 0.35);
          for (let p = 0; p < y1 / (3 * b); p++)
            if (zar.sans(0.6)) c.fillRect(x + zar.sayi() * (g1 - b), y - zar.sayi() * y1, 1.2 * b, 1.4 * b);
        }
      }
    }

    function ciz(c, en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const yer = tarif.yerSec(["dag", "gol", "orman", "dag", "deniz"]);
      const ufukY = yerlesim.ufuk * boy;
      gokyuzunuCiz(c, en, boy, tarif, yerlesim, yer);

      const resim = c.getImageData(0, 0, en, boy);
      const odak = Math.sqrt(en * boy) * 0.92;
      const sahne = {
        en,
        boy,
        veri: resim.data,
        derinlik: new Float32Array(en * boy),
        suMu: new Uint8Array(en * boy),
        ufukY,
        odak,
        oran: odak / en,
        kamera: { orman: 46, col: 40, ova: 30, koy: 34, uzay: 32 }[yer] || 20,
        birim: yerlesim.birim,
        isikX: yerlesim.isikX,
        isikYonu: yerlesim.isikX > 0.5 ? 1 : -1,
      };
      const arazi = araziyiHesapla(tarif, yer, yerlesim, sahne.oran);
      araziyiCiz(sahne, arazi);
      agaclariDik(sahne, arazi, tarif, yer, yerlesim);
      suyuCiz(sahne, tarif, yer);
      c.putImageData(resim, 0, 0);

      if (yer === "koy" || yer === "sehir") yerlesimiCiz(c, tarif, yerlesim, sahne, arazi, yer);
      const sisGucu = tarif.hava === "sis" ? 0.85 : yer === "orman" ? 0.6 : 0.28;
      const sisRengi = karistir(tarif.palet.gok[3], tarif.palet.uzak, tarif.karanlik ? 0.6 : 0.2);
      if (yer !== "col") sisCiz(c, en, ufukY + 10 * yerlesim.birim, boy * 0.16, sisRengi, sisGucu, tarif.tohum ^ 0x31);
      const on = onPlaniCiz(c, en, boy, tarif, yerlesim, yer);
      nesneleriCiz(c, en, boy, tarif, yerlesim, on, sahne, arazi, yer);
      havaCiz(c, en, boy, tarif, yerlesim.birim);
      kumla(c, en, boy, 0.035, tarif.tohum);
    }

    return { kimlik: "doga", ad: "Doğa", aciklama: "Üç boyutlu dağlar, göller ve ormanlar", ciz };
  })(),
);
