"use strict";

RESSAMLAR.push(
  (() => {
    function bulutsuCiz(c, en, boy, tarif, yerlesim) {
      const { palet } = tarif;
      const g = gurultuKur(tarif.tohum);
      const ana = oklche(palet.gok[2]).ton;
      const renkler = [
        oklchten(0.42, 0.13, ana),
        oklchten(0.56, 0.17, ana + 48),
        oklchten(0.66, 0.15, ana - 55),
        karistir(palet.isik, palet.vurgu, 0.35),
      ];
      if (tarif.renkler.length) renkler[1] = palet.gok[2];
      const oran = en / boy;
      const [mx, my] = [yerlesim.odakX * oran, yerlesim.tip === "bilgisayar" ? 0.5 : 0.56];
      c.save();
      c.globalCompositeOperation = "screen";
      yumusakKatman(c, 0, 0, en, boy, 760, (u, v) => {
        const x = u * oran;
        const bx = katmanliGurultu(g, x * 1.7 + 3, v * 1.7, 4);
        const by = katmanliGurultu(g, x * 1.7 + 40, v * 1.7 + 9, 4);
        const gaz = katmanliGurultu(g, x * 2.3 + bx * 2.1, v * 2.3 + by * 2.1, 6) + 0.5;
        const iplik = sirtGurultusu(g, x * 2.1 + by * 1.7, v * 2.1 + bx * 1.7, 5);
        const toz = yumusakGecis(0.02, 0.3, katmanliGurultu(g, x * 2.8 - by * 1.4 + 70, v * 2.8 + bx * 1.4, 5) + 0.12);
        const capraz = (x - mx) * 0.55 + (v - my) * 0.9;
        const yogun =
          Math.exp(-((capraz / 0.42) ** 2)) * 0.85 + Math.exp(-(((x - mx) ** 2 + (v - my) ** 2) / 0.09)) * 0.5;
        const guc = sinirla(gaz * 1.25 - 0.18) ** 1.6 * yogun * (0.28 + 0.72 * toz);
        let renk = karistir(renkler[0], renkler[1], sinirla(bx * 1.6 + 0.5));
        renk = karistir(renk, renkler[2], sinirla(by * 1.8 + 0.2) * 0.8);
        const parlak = yumusakGecis(0.55, 1.05, iplik) * guc;
        renk = karistir(renk, renkler[3], sinirla(parlak * 1.5));
        return [...renk, sinirla(guc * 1.5 + parlak * 0.6)];
      });
      c.restore();
    }

    function yildizTozu(c, en, boy, tarif, yerlesim) {
      const zar = zarKur(tarif.tohum ^ 0x57);
      const g = gurultuKur(tarif.tohum);
      const b = yerlesim.birim;
      const adet = tarif.varMi("yildiz") ? 3600 : 2200;
      for (let i = 0; i < adet; i++) {
        const [x, y] = [zar.sayi() * en, zar.sayi() * boy];
        const sik = g((x / boy) * 2, (y / boy) * 2) * 0.5 + 0.5;
        if (zar.sayi() > sik + 0.25) continue;
        const parlak = zar.sayi() ** 7;
        c.fillStyle = css(zar.sans(0.3) ? [255, 222, 190] : [214, 226, 255], 0.2 + parlak * 0.8);
        daire(c, x, y, (0.45 + parlak * 1.5) * b);
      }
      for (let i = 0; i < 9; i++) {
        const [x, y] = [zar.sayi() * en, zar.sayi() * boy];
        const r = zar.arasi(12, 42) * b;
        const renk = zar.sec([tarif.palet.isik, tarif.palet.vurgu, [190, 214, 255]]);
        c.save();
        c.globalCompositeOperation = "screen";
        parilti(c, x, y, r * 2.2, renk, 0.65);
        for (const aci of [0, Math.PI / 2]) {
          c.save();
          c.translate(x, y);
          c.rotate(aci);
          const kol = c.createLinearGradient(-r * 1.6, 0, r * 1.6, 0);
          kol.addColorStop(0, css(renk, 0));
          kol.addColorStop(0.5, css([255, 255, 255], 0.9));
          kol.addColorStop(1, css(renk, 0));
          c.fillStyle = kol;
          c.fillRect(-r * 1.6, -0.6 * b, r * 3.2, 1.2 * b);
          c.restore();
        }
        c.fillStyle = "#fff";
        daire(c, x, y, 1.9 * b);
        c.restore();
      }
    }

    function yuzeySec(tarif, g) {
      const { palet } = tarif;
      const ton = oklche(palet.gok[2]).ton;
      const kara = {
        orman: [72, 112, 66],
        ova: [118, 138, 74],
        koy: [118, 138, 74],
        dag: [126, 112, 100],
        kar: [226, 236, 246],
      };
      const dunya = (x, y, z) => {
        const yukselti = katmanliGurultu(g, x * 1.7 + z + 4, y * 1.7 - z, 7);
        const bulut = yumusakGecis(0.02, 0.4, katmanliGurultu(g, x * 2.2 + y * 1.4 + 30, y * 4 + z, 6));
        const esik = tarif.yer === "deniz" ? 0.16 : -0.04;
        const deniz = karistir(
          oklchten(0.3, 0.09, ton),
          oklchten(0.5, 0.11, ton - 20),
          yumusakGecis(esik - 0.3, esik, yukselti),
        );
        const toprak = karistir(
          kara[tarif.hava === "kar" ? "kar" : tarif.yer] || kara.orman,
          [168, 148, 112],
          yumusakGecis(esik, esik + 0.35, yukselti),
        );
        const kutup = yumusakGecis(0.74, 0.86, Math.abs(y) + yukselti * 0.2);
        const renk = karistir(yukselti > esik ? toprak : deniz, [240, 246, 252], kutup);
        return karistir(renk, [250, 250, 252], bulut * 0.85);
      };
      const gazDevi = (x, y, z) => {
        const kivrim = katmanliGurultu(g, x * 1.6 + z, y * 6, 4) * 0.12;
        const serit = katmanliGurultu(g, 3, (y + kivrim) * 6.5, 4) + 0.5;
        const ince = katmanliGurultu(g, x * 2.4 + z * 2, (y + kivrim * 2) * 26, 3) * 0.4;
        const koyu = oklchten(0.42, 0.09, ton + 20);
        const acik = karistir(palet.vurgu, palet.isik, 0.55);
        return karistir(koyu, acik, sinirla(serit * 1.2 - 0.1 + ince));
      };
      const kayalik = (x, y, z) => {
        const d = katmanliGurultu(g, x * 2.2 + z, y * 2.2, 7) + 0.5;
        const kumlu = tarif.yer === "col" ? [206, 128, 78] : [150, 132, 128];
        return karistir(carp(kumlu, 0.42), karistir(kumlu, palet.isik, 0.25), sinirla(d * 1.2));
      };
      if (tarif.varMi("gezegen") && !tarif.yerler.some((y) => y !== "uzay")) return gazDevi;
      if (["deniz", "gol", "orman", "ova", "koy"].includes(tarif.yer) || tarif.hava === "kar") return dunya;
      if (["col", "dag", "sehir"].includes(tarif.yer)) return kayalik;
      return zarKur(tarif.tohum ^ 0x99).sans(0.6) ? gazDevi : dunya;
    }

    function gezegenCiz(c, x, y, r, tarif, isikAcisi, yuzey) {
      const { palet } = tarif;
      const hava = karistir(palet.isik, palet.gok[2], 0.45);
      const isik = [Math.cos(isikAcisi) * 0.84, Math.sin(isikAcisi) * 0.84, 0.42];
      c.save();
      c.globalCompositeOperation = "screen";
      parilti(c, x + isik[0] * r * 0.25, y + isik[1] * r * 0.25, r * 1.75, hava, 0.42);
      c.restore();
      const sehirli = tarif.yer === "sehir" || tarif.varMi("sehir");
      const zar = gurultuKur(tarif.tohum ^ 0x1c);
      yumusakKatman(c, x - r, y - r, r * 2, r * 2, 1100, (u, v) => {
        const [dx, dy] = [u * 2 - 1, v * 2 - 1];
        const d2 = dx * dx + dy * dy;
        if (d2 >= 1) return [0, 0, 0, 0];
        const dz = Math.sqrt(1 - d2);
        const aydinlik = yumusakGecis(-0.12, 0.9, dx * isik[0] + dy * isik[1] + dz * isik[2]);
        let renk = isikla(
          yuzey(dx * 0.94 + dy * 0.34, dy * 0.94 - dx * 0.34, dz),
          karistir(palet.isik, [255, 255, 255], 0.5),
        );
        renk = carp(renk, 0.025 + aydinlik * 1.12);
        const kenar = (1 - dz) ** 2.6 * (0.12 + aydinlik * 1.1);
        renk = karistir(renk, hava, sinirla(kenar));
        if (sehirli && aydinlik < 0.3) {
          const isiklar = yumusakGecis(0.28, 0.5, zar(dx * 34, dy * 34) * 0.7 + zar(dx * 7, dy * 7) * 0.5);
          renk = karistir(renk, palet.vurgu, isiklar * (1 - aydinlik / 0.3) * 0.9);
        }
        return [...renk, yumusakGecis(1, 0.988, Math.sqrt(d2))];
      });
    }

    function halkaCiz(c, x, y, r, tarif, onde, egim) {
      const zar = zarKur(tarif.tohum ^ 0x2b);
      c.save();
      c.translate(x, y);
      c.rotate(egim);
      for (let i = 0; i < 90; i++) {
        const yari = r * (1.32 + (i / 90) * 1.02);
        const bosluk = i > 52 && i < 59 ? 0.06 : 1;
        c.strokeStyle = css(karistir(tarif.palet.vurgu, tarif.palet.isik, zar.sayi()), zar.arasi(0.12, 0.62) * bosluk);
        c.lineWidth = r * 0.0125;
        c.beginPath();
        c.ellipse(0, 0, yari, yari * 0.24, 0, onde ? 0 : Math.PI, onde ? Math.PI : TAM_TUR);
        c.stroke();
      }
      c.restore();
    }

    function takimyildizCiz(c, ad, x, y, boyu, tarif, b) {
      const yol = document.createElementNS("http://www.w3.org/2000/svg", "path");
      yol.setAttribute("d", SILUETLER[ad].yol.split("Z")[0] + "Z");
      const uzunluk = yol.getTotalLength();
      const zar = zarKur(tarif.tohum ^ ozetle(ad));
      const adet = 26;
      const noktalar = Array.from({ length: adet }, (_, i) => {
        const p = yol.getPointAtLength(((i + zar.arasi(-0.2, 0.2)) / adet) * uzunluk);
        return [x + ((p.x - 50) * boyu) / 100, y + ((p.y - 50) * boyu) / 100];
      });
      const { isik } = tarif.palet;
      c.save();
      c.globalCompositeOperation = "screen";
      siluetBoya(c, ad, x, y + boyu / 2, boyu, css(isik, 0.07));
      c.strokeStyle = css(isik, 0.5);
      c.lineWidth = 1.3 * b;
      c.beginPath();
      noktalar.forEach(([px, py]) => c.lineTo(px, py));
      c.closePath();
      c.stroke();
      for (const [px, py] of noktalar) {
        const r = zar.arasi(1.6, 4) * b;
        parilti(c, px, py, r * 6, isik, 0.7);
        c.fillStyle = "#fff";
        daire(c, px, py, r);
      }
      c.restore();
    }

    function roketCiz(c, x, y, boyu, tarif) {
      const { palet } = tarif;
      c.save();
      c.translate(x, y);
      c.rotate(0.72);
      const iz = c.createLinearGradient(0, boyu * 0.4, 0, boyu * 4.2);
      iz.addColorStop(0, css(palet.vurgu, 0.85));
      iz.addColorStop(0.25, css(palet.vurgu, 0.25));
      iz.addColorStop(1, css(palet.isik, 0));
      c.fillStyle = iz;
      c.beginPath();
      c.moveTo(-boyu * 0.07, boyu * 0.42);
      c.quadraticCurveTo(-boyu * 0.02, boyu * 2, 0, boyu * 4.2);
      c.quadraticCurveTo(boyu * 0.02, boyu * 2, boyu * 0.07, boyu * 0.42);
      c.fill();
      delikleriBoya(c, "roket", 0, boyu / 2, boyu, css(palet.vurgu));

      siluetle(c, "roket", 0, boyu / 2, boyu, (yol) => {
        const g2 = c.createLinearGradient(25, 0, 78, 0);
        g2.addColorStop(0, css(karistir(palet.isik, [255, 255, 255], 0.4)));
        g2.addColorStop(0.55, css(palet.uzak));
        g2.addColorStop(1, css(palet.gok[0]));
        c.fillStyle = g2;
        c.fill(yol, "evenodd");
      });
      c.restore();
    }

    function yuzeyiCiz(c, en, boy, tarif, yerlesim, isikYonu) {
      const g = gurultuKur(tarif.tohum ^ 0x6d);
      const { palet } = tarif;
      const b = yerlesim.birim;
      const sirtlar = [0, 1, 2].map((i) => (x) => {
        const t = x / en;
        const kenar = Math.abs(t - 0.45) ** 1.4 * 0.16;
        return (
          boy * (0.86 + i * 0.05 - kenar * (1 - i * 0.2)) -
          sirtGurultusu(g, t * (2.4 + i) * (en / boy + 0.6) + i * 9, i, 6) * boy * (0.1 - i * 0.02)
        );
      });
      const yapilar = nesnelerinYeri(tarif, "orta");
      sirtlar.forEach((sirt, i) => {
        const renk = karistir(palet.yakin, palet.gok[2], [0.42, 0.2, 0.05][i]);
        if (i === 1) {
          yapilar.forEach((ad, n) => {
            const x = en * (yerlesim.odakX - 0.02 - n * 0.24);
            const boyu = SILUETLER[ad].boy * 150 * b;
            const y = Math.max(sirt(x), sirt(x - boyu * 0.45), sirt(x + boyu * 0.45)) + 6 * b;
            parilti(c, x, y - boyu * 0.4, boyu * 1.1, palet.vurgu, 0.3);
            delikleriBoya(c, ad, x, y, boyu, css(palet.vurgu));
            siluetBoya(c, ad, x, y, boyu, css(renk));
          });
        }
        const acik = karistir(renk, karistir(palet.isik, palet.vurgu, 0.3), 0.42 - i * 0.08);
        kabartmaliSirt(c, en, {
          sirt,
          alt: boy,
          koyu: carp(renk, 0.5),
          acik,
          pus: i < 2 ? karistir(palet.gok[2], renk, 0.4) : carp(renk, 0.4),
          pusGucu: 0.6,
          isikYonu,
          tohum: tarif.tohum ^ (i + 5),
          olcek: (210 + i * 90) * b,
          b,
        });
      });
      return sirtlar[2];
    }

    function ciz(c, en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const b = yerlesim.birim;
      const zar = zarKur(tarif.tohum ^ 0x42);
      const { palet } = tarif;
      c.fillStyle = dikeyGecis(c, 0, boy, [carp(palet.gok[0], 0.5), carp(palet.gok[0], 0.9), carp(palet.gok[0], 0.55)]);
      c.fillRect(0, 0, en, boy);
      bulutsuCiz(c, en, boy, tarif, yerlesim);
      yildizTozu(c, en, boy, tarif, yerlesim);

      const isikAcisi = zar.sec([-2.5, -0.7, -2.2, -0.9]);
      const yuzeyli =
        ["dag", "col", "sehir", "orman", "koy", "ova"].includes(tarif.yer) || nesnelerinYeri(tarif, "orta").length > 0;
      const r = Math.min(en, boy) * (yerlesim.tip === "bilgisayar" ? zar.arasi(0.22, 0.29) : zar.arasi(0.29, 0.37));
      const x = en * (yerlesim.odakX + zar.arasi(-0.05, 0.05));
      const y = boy * (yerlesim.tip === "bilgisayar" ? 0.44 : 0.5);
      const yuzey = yuzeySec(tarif, gurultuKur(tarif.tohum ^ 0x88));
      const halkali = tarif.varMi("gezegen") || zar.sans(0.55);
      const egim = zar.arasi(-0.5, -0.2);
      if (halkali) halkaCiz(c, x, y, r, tarif, false, egim);
      gezegenCiz(c, x, y, r, tarif, isikAcisi, yuzey);
      if (halkali) halkaCiz(c, x, y, r, tarif, true, egim);
      const uydu = { ...tarif, yer: "dag", hava: null, varMi: () => false, tohum: tarif.tohum ^ 0x7 };
      gezegenCiz(
        c,
        x - r * zar.arasi(1.5, 1.9),
        y + r * zar.arasi(0.9, 1.35),
        r * zar.arasi(0.13, 0.22),
        uydu,
        isikAcisi,
        yuzeySec(uydu, gurultuKur(uydu.tohum)),
      );

      const zemin = yuzeyli ? yuzeyiCiz(c, en, boy, tarif, yerlesim, Math.cos(isikAcisi) > 0 ? 1 : -1) : null;
      const yildizlasan = siluetNesneleri(tarif).filter((ad) => ad !== "roket" && !NESNE_YERI.orta.includes(ad));
      yildizlasan.slice(0, 3).forEach((ad, i) => {
        const boyu = Math.min(en, boy) * (yerlesim.tip === "bilgisayar" ? 0.36 : 0.44) * (i ? 0.7 : 1);
        const yer =
          yerlesim.tip === "bilgisayar"
            ? [
                [0.33, 0.36],
                [0.16, 0.66],
                [0.5, 0.78],
              ][i]
            : [
                [0.42, 0.24],
                [0.3, 0.76],
                [0.74, 0.8],
              ][i];
        takimyildizCiz(c, ad, en * yer[0], boy * yer[1], boyu, tarif, b);
      });
      if (tarif.varMi("roket")) roketCiz(c, x - r * 0.75, y + r * 0.72, 120 * b, tarif);
      if (zemin && zar.sans(0.5)) parilti(c, x, boy * 0.86, 500 * b, palet.uzak, 0.12);
      kumla(c, en, boy, 0.04, tarif.tohum);
    }

    return { kimlik: "uzay", ad: "Uzay", aciklama: "Bulutsular, gezegenler ve takımyıldızlar", ciz };
  })(),
);
