"use strict";

RESSAMLAR.push(
  (() => {
    const GOZ = 1.7;
    const DUVAR = 8;

    function sahneKur(c, en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const { palet } = tarif;
      const ton = oklche(palet.gok[2]).ton;
      const secili = tarif.renkler.map((ad) => RENK_KELIMELERI[ad].ton).filter((t) => t !== undefined);
      const tonlar = secili.length
        ? [secili[0], secili[1] ?? secili[0] + 150, secili[0] - 35, 75]
        : [350, 205, 300, 75];
      return {
        c,
        en,
        boy,
        tarif,
        palet,
        b: yerlesim.birim,
        tip: yerlesim.tip,
        kx: en * (yerlesim.tip === "bilgisayar" ? 0.63 : 0.52),
        ky: boy * (yerlesim.tip === "bilgisayar" ? 0.68 : 0.7),
        odak: Math.sqrt(en * boy) * 0.62,
        neonlar: tonlar.map((t, i) => oklchten(i === 3 ? 0.82 : 0.72, 0.21, t)),
        gece: karistir(palet.gok[0], oklchten(0.16, 0.05, ton), 0.4),
        pus: karistir(palet.gok[2], oklchten(0.52, 0.17, tonlar[0]), 0.5),
        zar: zarKur(tarif.tohum ^ 0xce),
      };
    }

    const ekrana = (s, x, y, z) => [s.kx + (x * s.odak) / z, s.ky - ((y - GOZ) * s.odak) / z];
    const pusla = (s, renk, z) => karistir(renk, s.pus, 1 - Math.exp(-((z / 62) ** 1.25)));

    function dortgen(s, noktalar, renk) {
      s.c.fillStyle = renk;
      s.c.beginPath();
      noktalar.forEach(([x, y, z]) => s.c.lineTo(...ekrana(s, x, y, z)));
      s.c.fill();
    }

    function gokyuzu(s) {
      const { c, en, boy, palet, tarif } = s;
      c.fillStyle = dikeyGecis(c, 0, s.ky, [
        carp(s.gece, 0.75),
        karistir(palet.gok[0], palet.gok[1], 0.6),
        karistir(palet.gok[1], s.pus, 0.45),
        s.pus,
      ]);
      c.fillRect(0, 0, en, boy);
      if (tarif.karanlik) yildizlariCiz(c, en, boy, zarKur(tarif.tohum ^ 3), 160, s.ky * 0.5, s.b);
      const g = gurultuKur(tarif.tohum ^ 0x41);
      yumusakKatman(c, 0, 0, en, s.ky, 320, (u, v) => {
        const d = katmanliGurultu(g, u * 3 * (en / s.ky), v * 5, 5);
        return [...karistir(s.pus, s.neonlar[0], v * 0.5), yumusakGecis(-0.1, 0.5, d) * (0.15 + v * 0.5)];
      });
      const r = 150 * s.b;
      const [x, y] = [s.kx, s.ky - r * (s.tip === "bilgisayar" ? 2.2 : 3)];
      if (tarif.yer === "uzay" || tarif.varMi("gezegen") || tarif.varMi("ay") || !tarif.karanlik || s.zar.sans(0.6)) {
        parilti(c, x, y, r * 3.4, s.neonlar[0], 0.5);
        c.fillStyle = dikeyGecis(c, y - r, y + r, [
          karistir(palet.isik, [255, 255, 255], 0.3),
          karistir(s.neonlar[3], s.neonlar[0], 0.35),
          s.neonlar[0],
        ]);
        daire(c, x, y, r);
      }
      if (tarif.yer === "dag") daglar(s, g);
      c.fillStyle = dikeyGecis(c, s.ky, boy, [pusla(s, s.gece, 60), s.gece, carp(s.gece, 0.55)]);
      c.fillRect(0, s.ky, en, boy - s.ky);
    }

    function daglar(s, g) {
      const { c, en } = s;
      for (let k = 0; k < 2; k++) {
        const sirt = (x) => s.ky - (sirtGurultusu(g, (x / en) * 2.6 + k * 5, k, 5) * 0.26 - k * 0.05) * s.boy;
        c.beginPath();
        c.moveTo(0, s.ky);
        for (let x = 0; x <= en; x += 4 * s.b) c.lineTo(x, sirt(x));
        c.lineTo(en, s.ky);
        c.fillStyle = css(karistir(s.gece, s.pus, 0.55 - k * 0.25));
        c.fill();
        c.strokeStyle = css(s.neonlar[1], 0.55);
        c.lineWidth = 1.6 * s.b;
        c.stroke();
      }
    }

    function uzakKuleler(s) {
      const { c, zar, b } = s;
      for (let k = 0; k < 3; k++) {
        for (let x = s.kx - 520 * b; x < s.kx + 520 * b; ) {
          const g = zar.arasi(26, 70) * b;
          const orta = Math.exp(-(((x - s.kx) / (300 * b)) ** 2));
          const h = (zar.arasi(60, 200) + orta * zar.arasi(60, 260)) * b * (1 - k * 0.22);
          c.fillStyle = css(karistir(s.pus, s.gece, 0.25 + k * 0.2));
          c.fillRect(x, s.ky - h, g, h);
          for (let n = 0; n < h / (5 * b); n++) {
            if (zar.sans(0.45)) continue;
            c.fillStyle = css(zar.sans(0.7) ? s.palet.vurgu : s.neonlar[1], zar.arasi(0.25, 0.75));
            c.fillRect(x + zar.sayi() * (g - 4 * b), s.ky - zar.sayi() * h, zar.arasi(1.5, 5) * b, 1.6 * b);
          }
          if (zar.sans(0.3)) {
            c.fillRect(x + g / 2, s.ky - h - 34 * b, 1.5 * b, 34 * b);
            parilti(c, x + g / 2, s.ky - h - 34 * b, 9 * b, [255, 90, 90], 0.9);
          }
          x += g * zar.arasi(0.8, 1.3);
        }
      }
    }

    function binalariKur(s, yan) {
      const { zar } = s;
      const binalar = [];
      for (let z = 5.5; z < 105; ) {
        const uzunluk = zar.arasi(8, 17);
        const sakin = s.tip === "bilgisayar" && yan < 0;
        binalar.push({
          yan,
          z1: z,
          z2: z + uzunluk,
          x: DUVAR + zar.arasi(-0.9, 1.6),
          h: zar.arasi(22, 62) + (z < 24 ? 14 : 0),
          isikli: zar.arasi(0.16, 0.42) * (sakin ? 0.55 : 1),
          sakin,
        });
        z += uzunluk;
      }
      return binalar;
    }

    function binaCiz(s, bina) {
      const { yan, z1, z2, x, h } = bina;
      const { zar } = s;
      const duvarRengi = karistir(s.gece, s.palet.gok[1], zar.arasi(0.15, 0.5));
      dortgen(
        s,
        [
          [yan * x, 0, z1],
          [yan * x, h, z1],
          [yan * (x + 30), h, z1],
          [yan * (x + 30), 0, z1],
        ],
        css(pusla(s, carp(duvarRengi, 0.6), z1)),
      );
      const [a, bb] = [ekrana(s, yan * x, 0, z1)[0], ekrana(s, yan * x, 0, z2)[0]];
      const gecis = s.c.createLinearGradient(a, 0, bb, 0);
      gecis.addColorStop(0, css(pusla(s, duvarRengi, z1)));
      gecis.addColorStop(1, css(pusla(s, duvarRengi, z2)));
      dortgen(
        s,
        [
          [yan * x, 0, z1],
          [yan * x, h, z1],
          [yan * x, h, z2],
          [yan * x, 0, z2],
        ],
        gecis,
      );
      pencereler(s, bina);
      dukkan(s, bina);
      if (zar.sans(bina.sakin ? 0.15 : 0.4))
        neonCizgi(
          s,
          [
            [yan * x, h, z1],
            [yan * x, 6, z1],
          ],
          zar.sec(s.neonlar),
          0.09,
          z1,
        );
      if (zar.sans(bina.sakin ? 0.25 : 0.75) && z1 > 9) tabela(s, bina);
    }

    function pencereler(s, { yan, z1, z2, x, h, isikli }) {
      const { zar, c } = s;
      const kat = 3.3;
      const aralik = z1 > 55 ? 3.4 : 2.1;
      const seritli = zar.sans(0.35);
      const tonu = zar.sans(0.6) ? s.palet.vurgu : karistir(s.neonlar[1], [255, 255, 255], 0.4);
      for (let y = 5.4; y < h - 1.5; y += kat) {
        const katYanik = seritli && zar.sans(0.32);
        for (let z = z1 + 0.6; z < z2 - aralik * 0.7; z += aralik) {
          const yanik = katYanik || zar.sans(isikli);
          const guc = yanik ? zar.arasi(0.45, 1) : 0.1;
          const renk = pusla(
            s,
            yanik ? karistir(tonu, s.gece, zar.arasi(0, 0.35)) : karistir(s.gece, s.pus, 0.4),
            z * 0.8,
          );
          const [ax, ay] = ekrana(s, yan * x, y + 1.9, z);
          if (ay > s.boy || ax < -200 || ax > s.en + 200) continue;
          c.fillStyle = css(renk, guc);
          c.beginPath();
          c.lineTo(ax, ay);
          c.lineTo(...ekrana(s, yan * x, y + 1.9, z + aralik * 0.7));
          c.lineTo(...ekrana(s, yan * x, y, z + aralik * 0.7));
          c.lineTo(...ekrana(s, yan * x, y, z));
          c.fill();
          if (z < 24) pencereDetayi(s, yan * x, y, z, aralik * 0.7, renk);
        }
      }
    }

    function pencereDetayi(s, x, y, z, w, renk) {
      const koyu = css(pusla(s, carp(s.gece, 0.7), z));
      const serit = (y1, y2, za, zb, boya) =>
        dortgen(
          s,
          [
            [x, y2, za],
            [x, y2, zb],
            [x, y1, zb],
            [x, y1, za],
          ],
          boya,
        );
      serit(y + s.zar.arasi(0.5, 1.5), y + 1.9, z, z + w, css(karistir(renk, s.gece, 0.55), 0.7));
      serit(y, y + 1.9, z + w * 0.47, z + w * 0.53, koyu);
      serit(y + 1.2, y + 1.28, z, z + w, koyu);
      serit(y - 0.16, y, z - 0.08, z + w + 0.08, css(pusla(s, karistir(s.gece, s.pus, 0.35), z)));
    }

    function dukkan(s, { yan, z1, z2, x, sakin }) {
      const { zar, c } = s;
      if (zar.sans(sakin ? 0.6 : 0.2) || (sakin && z1 < 12)) return;
      const renk = zar.sec([s.palet.vurgu, ...s.neonlar]);
      const zi = z1 + 1.2;
      const zs = z2 - 1.2;
      const serit = (y1, y2, za, zb, boya) =>
        dortgen(
          s,
          [
            [yan * x, y2, za],
            [yan * x, y2, zb],
            [yan * x, y1, zb],
            [yan * x, y1, za],
          ],
          boya,
        );
      const cam = pusla(s, karistir(renk, [255, 255, 255], 0.3), z1);
      serit(
        0.4,
        3.2,
        zi,
        zs,
        dikeyGecis(c, ekrana(s, 0, 3.2, zi)[1], ekrana(s, 0, 0.4, zi)[1], [
          karistir(cam, s.gece, 0.1),
          karistir(cam, s.gece, 0.45),
          karistir(cam, s.gece, 0.75),
        ]),
      );
      for (const y of [1.15, 1.75, 2.35]) serit(y, y + 0.06, zi, zs, css(s.gece, 0.6));
      for (let z = zi; z < zs - 0.4; z += zar.arasi(0.35, 1.1)) {
        const raf = zar.sec([0.42, 1.21, 1.81]);
        serit(
          raf,
          raf + zar.arasi(0.2, 0.5),
          z,
          z + zar.arasi(0.15, 0.35),
          css(karistir(s.gece, zar.sec(s.neonlar), 0.25), 0.8),
        );
      }
      for (let z = zi; z <= zs; z += (zs - zi) / 4) serit(0.3, 3.3, z - 0.05, z + 0.05, css(carp(s.gece, 0.6)));
      neonCizgi(
        s,
        [
          [yan * x, 3.6, zi],
          [yan * x, 3.6, zs],
        ],
        renk,
        0.1,
        z1,
      );
      const [px, py] = ekrana(s, yan * (x - 0.6), 1.4, (zi + zs) / 2);
      c.save();
      c.globalCompositeOperation = "screen";
      parilti(c, px, py, (5.5 * s.odak) / ((zi + zs) / 2), renk, 0.5);
      c.restore();
    }

    function neonBoya(c, ciz, renk, kalinlik) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round";
      c.lineJoin = "round";
      for (const [kat, guc] of [
        [9, 0.05],
        [5, 0.1],
        [2.6, 0.25],
        [1.2, 0.9],
      ]) {
        c.lineWidth = kalinlik * kat;
        c.strokeStyle = css(renk, guc);
        ciz();
      }
      c.lineWidth = kalinlik * 0.55;
      c.strokeStyle = css([255, 255, 255], 0.85);
      ciz();
      c.restore();
    }

    function neonCizgi(s, noktalar, renk, kalinlik, z) {
      const { c } = s;
      const ekran = noktalar.map((n) => ekrana(s, ...n));
      const cizim = () => {
        c.beginPath();
        ekran.forEach(([x, y]) => c.lineTo(x, y));
        c.stroke();
      };
      neonBoya(c, cizim, pusla(s, renk, z * 0.5), Math.max(0.8 * s.b, (kalinlik * s.odak) / z));
    }

    function tabela(s, { yan, x, z1, z2 }) {
      const { zar, c } = s;
      const z = zar.arasi(z1 + 1, z2 - 1);
      const en = zar.arasi(1.2, 2.1);
      const adet = zar.tam(2, 5);
      const y = zar.arasi(5, 15);
      const renk = zar.sec(s.neonlar);
      const [x1, y1] = ekrana(s, yan * (x - 0.3), y + adet * en, z);
      const [x2, y2] = ekrana(s, yan * (x - 0.3 - en), y, z);
      const [sol, genislik] = [Math.min(x1, x2), Math.abs(x2 - x1)];
      c.fillStyle = css(carp(renk, 0.16), 0.92);
      c.fillRect(sol, y1, genislik, y2 - y1);
      const k = genislik * 0.05;
      const cizim = () => c.strokeRect(sol + k, y1 + k, genislik - k * 2, y2 - y1 - k * 2);
      neonBoya(c, cizim, pusla(s, renk, z * 0.6), k * 0.7);
      const harfRengi = pusla(s, zar.sans(0.4) ? renk : zar.sec(s.neonlar), z * 0.6);
      for (let i = 0; i < adet; i++)
        isaret(s, sol + genislik * 0.24, y1 + genislik * (i + 0.24), genislik * 0.52, harfRengi);
      c.save();
      c.globalCompositeOperation = "screen";
      parilti(c, sol + genislik / 2, (y1 + y2) / 2, (y2 - y1) * 1.1, renk, 0.38);
      c.restore();
    }

    function isaret(s, x, y, boyu, renk) {
      const { zar, c } = s;
      const cizgiler = Array.from({ length: zar.tam(3, 5) }, () => {
        const [a, d] = [zar.tam(0, 2), zar.tam(0, 2)];
        const yatay = zar.sans(0.5);
        return yatay ? [0, a / 2, zar.sans(0.5) ? 1 : 0.5, a / 2] : [d / 2, 0, d / 2, zar.sans(0.6) ? 1 : 0.5];
      });
      const cizim = () => {
        c.beginPath();
        for (const [ax, ay, bx, by] of cizgiler) {
          c.moveTo(x + ax * boyu, y + ay * boyu);
          c.lineTo(x + bx * boyu, y + by * boyu);
        }
        c.stroke();
      };
      neonBoya(c, cizim, renk, boyu * 0.055);
    }

    function neonSiluet(s, ad, x, y, boyu, renk) {
      const { c } = s;
      c.save();
      c.globalCompositeOperation = "screen";
      parilti(c, x, y - boyu / 2, boyu * 1.05, renk, 0.42);
      c.restore();
      siluetBoya(c, ad, x, y, boyu, css(carp(renk, 0.25), 0.72));
      siluetle(c, ad, x, y, boyu, (yol, olcek) =>
        neonBoya(c, () => c.stroke(yol), renk, Math.max(1.5 * s.b, boyu * 0.0085) / olcek),
      );
    }

    function nesneTabelalari(s) {
      const { tarif, b, en } = s;
      nesnelerinYeri(tarif, "orta").forEach((ad, i) => {
        const boyu = SILUETLER[ad].boy * 210 * b;
        neonSiluet(
          s,
          ad,
          s.kx + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 230 * b,
          s.ky + 4 * b,
          boyu,
          s.neonlar[(i + 1) % 3],
        );
      });
      const asilan = [
        ...nesnelerinYeri(tarif, "gok"),
        ...nesnelerinYeri(tarif, "su"),
        ...nesnelerinYeri(tarif, "on").filter((ad) => !["araba", "gezgin", "kedi", "kopek"].includes(ad)),
      ];
      asilan.slice(0, 3).forEach((ad, i) => {
        const yer =
          s.tip === "bilgisayar"
            ? [
                [0.86, 0.42],
                [0.42, 0.4],
                [0.64, 0.2],
              ][i]
            : [
                [0.72, 0.42],
                [0.24, 0.52],
                [0.5, 0.26],
              ][i];
        const boyu = Math.min(SILUETLER[ad].boy * 210, 270) * b;
        neonSiluet(s, ad, en * yer[0], s.boy * yer[1] + boyu / 2, boyu, s.neonlar[i % 3]);
      });
    }

    function islakYol(s) {
      const { c, en, boy, ky, tarif } = s;
      const kanal = tarif.yer === "deniz" || tarif.yer === "gol";
      const h = boy - ky;
      const ayna = tuvalYap(en / 2, h / 2);
      const a = ayna.getContext("2d");
      const g = gurultuKur(tarif.tohum ^ 0x6e);
      const sikisma = 0.8;
      for (let y = 0; y < ayna.height; y++) {
        const kaynakY = ky - (y * 2 + 2) / sikisma;
        if (kaynakY < 0) break;
        const dalga = g(3, y * (kanal ? 0.35 : 0.12)) * (kanal ? 5 : 2) * (0.4 + y / 90) * s.b;
        a.drawImage(c.canvas, 0, kaynakY, en, 2, dalga, y, ayna.width, 1.6);
      }
      const kenar = ((DUVAR - 0.95) / GOZ) * h;
      c.save();
      c.beginPath();
      c.moveTo(s.kx, ky);
      c.lineTo(s.kx + kenar, boy);
      c.lineTo(s.kx - kenar, boy);
      c.clip();
      c.fillStyle = dikeyGecis(c, ky, boy, [pusla(s, s.gece, 60), s.gece, carp(s.gece, 0.55)]);
      c.fillRect(0, ky, en, h);
      a.globalCompositeOperation = "destination-in";
      yumusakKatman(a, 0, 0, ayna.width, ayna.height, 420, (u, v) => {
        const derin = 1 / (v + 0.06);
        const birikinti = kanal
          ? 1
          : yumusakGecis(-0.2, 0.25, katmanliGurultu(g, (u - s.kx / en) * derin * 1.2 + 20, derin * 1.6, 4));
        return [0, 0, 0, (0.38 + birikinti * 0.55) * (1 - v * 0.35)];
      });
      c.imageSmoothingQuality = "high";
      c.drawImage(ayna, 0, ky, en, h);
      c.save();
      c.globalAlpha = 0.4;
      c.globalCompositeOperation = "screen";
      const serit = tuvalYap(en / 10, 10);
      serit.getContext("2d").drawImage(ayna, 0, 0, serit.width, serit.height);
      c.drawImage(serit, 0, ky, en, h);
      c.restore();
      c.restore();
      if (!kanal) yolCizgileri(s);
    }

    function yolCizgileri(s) {
      for (let z = 5; z < 70; z += 5)
        dortgen(
          s,
          [
            [-0.09, 0, z],
            [0.09, 0, z],
            [0.09, 0, z + 2.4],
            [-0.09, 0, z + 2.4],
          ],
          css(s.palet.isik, 0.32 * Math.exp(-z / 40)),
        );
      for (const yan of [-1, 1])
        neonCizgi(
          s,
          [
            [yan * 5.6, 0, 3],
            [yan * 5.6, 0, 90],
          ],
          s.neonlar[1],
          0.012,
          6,
        );
      for (let x = -5; x < 5.2; x += 1.25)
        dortgen(
          s,
          [
            [x, 0, 9.6],
            [x + 0.62, 0, 9.6],
            [x + 0.62, 0, 12.4],
            [x, 0, 12.4],
          ],
          css(s.palet.isik, 0.16),
        );
    }

    function arabalar(s) {
      const { zar, c, tarif, b } = s;
      if (tarif.yer === "deniz" || tarif.yer === "gol") return;
      const adet = tarif.varMi("araba") ? 9 : 4;
      const konumlar = Array.from({ length: adet }, (_, i) => 17 + ((i + zar.arasi(0.1, 0.8)) * 66) / adet).reverse();
      for (const z of konumlar) {
        const gelen = zar.sans(0.5);
        const x = gelen ? -2.8 : 2.8;
        const renk = gelen ? [255, 244, 220] : [255, 52, 60];
        const olcek = s.odak / z;
        const [px, py] = ekrana(s, x, 0, z);
        c.fillStyle = css(pusla(s, carp(s.gece, 0.5), z * 0.6));
        c.beginPath();
        c.roundRect(px - 0.95 * olcek, py - 1.05 * olcek, 1.9 * olcek, 1.0 * olcek, 0.22 * olcek);
        c.roundRect(px - 0.7 * olcek, py - 1.55 * olcek, 1.4 * olcek, 0.7 * olcek, 0.25 * olcek);
        c.fill();
        c.save();
        c.globalCompositeOperation = "lighter";
        for (const yan of [-1, 1]) {
          const [lx, ly] = [px + yan * 0.68 * olcek, py - 0.65 * olcek];
          parilti(c, lx, ly, (gelen ? 1.9 : 1.5) * olcek, renk, 0.6);
          c.fillStyle = css(karistir(renk, [255, 255, 255], 0.5));
          c.fillRect(lx - 0.17 * olcek, ly - 0.06 * olcek, 0.34 * olcek, 0.12 * olcek);
          c.fillStyle = dikeyGecisli(c, lx, py, 3.4 * olcek, renk);
          c.fillRect(lx - 0.14 * olcek, py, 0.28 * olcek, 3.4 * olcek);
        }
        c.restore();
      }
      if (tarif.varMi("araba")) onNesne(s, "araba", s.kx + 300 * b, 180 * b);
    }

    function dikeyGecisli(c, x, y, h, renk) {
      const gecis = c.createLinearGradient(0, y, 0, y + h);
      gecis.addColorStop(0, css(renk, 0.55));
      gecis.addColorStop(1, css(renk, 0));
      return gecis;
    }

    function onNesne(s, ad, x, boyu) {
      const { c, b } = s;
      const y = s.boy * (s.tip === "bilgisayar" ? 0.94 : 0.9);
      const koyu = css(carp(s.gece, 0.55));
      c.save();
      c.translate(0, y * 2 - 6 * b);
      c.scale(1, -1);
      c.globalAlpha = 0.45;
      siluetBoya(c, ad, x, y, boyu, koyu);
      c.restore();
      siluetBoya(c, ad, x + 1 * b, y - 2.2 * b, boyu, css(karistir(s.neonlar[0], s.pus, 0.4), 0.9));
      siluetBoya(c, ad, x, y, boyu, koyu);
    }

    function kablolar(s) {
      const { zar, c } = s;
      for (let i = 0; i < 6; i++) {
        const z = zar.arasi(12, 46);
        const y = zar.arasi(9, 17);
        const [x1, y1] = ekrana(s, -DUVAR, y, z);
        const [x2, y2] = ekrana(s, DUVAR, y + zar.arasi(-2, 2), z);
        const sarkma = (1.7 * s.odak) / z;
        c.strokeStyle = css(pusla(s, carp(s.gece, 0.4), z), 0.9);
        c.lineWidth = Math.max(0.8 * s.b, (0.05 * s.odak) / z);
        c.beginPath();
        c.moveTo(x1, y1);
        c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sarkma * 2, x2, y2);
        c.stroke();
        if (i % 2) continue;
        for (let k = 1; k < 8; k++) {
          const t = k / 8;
          const px = x1 + (x2 - x1) * t;
          const py = y1 + (y2 - y1) * t + sarkma * 4 * t * (1 - t);
          c.save();
          c.globalCompositeOperation = "lighter";
          parilti(c, px, py + (0.3 * s.odak) / z, (1 * s.odak) / z, s.palet.vurgu, 0.9);
          c.restore();
        }
      }
    }

    function ucanAraclar(s) {
      const { zar, c, b } = s;
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) {
        const x = s.kx + zar.arasi(-260, 260) * b;
        const y = s.ky - zar.arasi(170, 620) * b;
        const uzunluk = zar.arasi(30, 130) * b;
        const renk = zar.sec(s.neonlar);
        const iz = c.createLinearGradient(x, 0, x + uzunluk, 0);
        iz.addColorStop(0, css(renk, 0.75));
        iz.addColorStop(1, css(renk, 0));
        c.fillStyle = iz;
        c.fillRect(x, y, uzunluk, 1.8 * b);
        parilti(c, x, y + b, 13 * b, renk, 1);
      }
      c.restore();
    }

    function ciz(c, en, boy, tarif) {
      const s = sahneKur(c, en, boy, tarif);
      gokyuzu(s);
      uzakKuleler(s);
      ucanAraclar(s);
      c.save();
      c.globalCompositeOperation = "screen";
      parilti(c, s.kx, s.ky, 620 * s.b, s.pus, 0.8);
      c.restore();
      const binalar = [...binalariKur(s, -1), ...binalariKur(s, 1)].sort((p, q) => q.z1 - p.z1);
      nesnelerinYeri(tarif, "orta").length &&
        nesneTabelalari({ ...s, tarif: { ...tarif, nesneler: nesnelerinYeri(tarif, "orta") } });
      for (const bina of binalar) binaCiz(s, bina);
      kablolar(s);
      nesneTabelalari({
        ...s,
        tarif: { ...tarif, nesneler: tarif.nesneler.filter((ad) => !NESNE_YERI.orta.includes(ad)) },
      });
      islakYol(s);
      arabalar(s);
      nesnelerinYeri(tarif, "on")
        .filter((ad) => ["gezgin", "kedi", "kopek"].includes(ad))
        .forEach((ad, i) => onNesne(s, ad, s.kx + (i ? -210 : 40) * s.b, SILUETLER[ad].boy * 250 * s.b));
      sisCiz(c, en, s.ky - 20 * s.b, boy * 0.2, s.pus, 0.4, tarif.tohum ^ 0x8);
      havaCiz(c, en, boy, tarif, s.b);
      kumla(c, en, boy, 0.045, tarif.tohum);
    }

    return { kimlik: "neon", ad: "Neon Şehir", aciklama: "Islak sokaklar ve parlayan tabelalar", ciz };
  })(),
);
