"use strict";

RESSAMLAR.push(
  (() => {
    const DESENLER = {
      deniz: "gelgit",
      gol: "gelgit",
      orman: "taraklı",
      ova: "taraklı",
      col: "gelgit",
      uzay: "bülbül",
      sehir: "taraklı",
      koy: "battal",
      dag: "battal",
    };

    function renkSec(tarif, zar) {
      const { palet } = tarif;
      const temel = [
        palet.gok[0],
        palet.gok[1],
        palet.gok[2],
        palet.gok[3],
        palet.vurgu,
        palet.uzak,
        palet.yakin,
        palet.isik,
      ];
      const krem = karistir([244, 234, 214], palet.isik, 0.3);
      return {
        zemin: tarif.karanlik ? karistir(palet.gok[0], palet.yakin, 0.4) : krem,
        sira: [temel[1], krem, temel[2], temel[4], temel[0], temel[3], temel[6], temel[5], krem, temel[2]],
        krem,
        zar,
      };
    }

    function daireKur(x, y, r, adet) {
      const noktalar = new Float32Array(adet * 2);
      for (let i = 0; i < adet; i++) {
        noktalar[i * 2] = x + Math.cos((i / adet) * TAM_TUR) * r;
        noktalar[i * 2 + 1] = y + Math.sin((i / adet) * TAM_TUR) * r;
      }
      return noktalar;
    }

    function damlaDusur(damlalar, x, y, r, renk, koseSayisi) {
      for (const { noktalar } of damlalar) {
        for (let i = 0; i < noktalar.length; i += 2) {
          const dx = noktalar[i] - x;
          const dy = noktalar[i + 1] - y;
          const itme = Math.sqrt(1 + (r * r) / (dx * dx + dy * dy + 1e-6));
          noktalar[i] = x + dx * itme;
          noktalar[i + 1] = y + dy * itme;
        }
      }
      damlalar.push({ renk, noktalar: daireKur(x, y, r, koseSayisi) });
    }

    function cek(damlalar, { x, y, yonX, yonY, guc, keskinlik, aralik }) {
      for (const { noktalar } of damlalar) {
        for (let i = 0; i < noktalar.length; i += 2) {
          let uzaklik = Math.abs((noktalar[i] - x) * -yonY + (noktalar[i + 1] - y) * yonX);
          if (aralik) uzaklik = aralik / 2 - Math.abs((uzaklik % aralik) - aralik / 2);
          const kayma = guc * Math.exp(-uzaklik / keskinlik);
          noktalar[i] += yonX * kayma;
          noktalar[i + 1] += yonY * kayma;
        }
      }
    }

    function dondur(damlalar, x, y, yaricap, aci) {
      for (const { noktalar } of damlalar) {
        for (let i = 0; i < noktalar.length; i += 2) {
          const dx = noktalar[i] - x;
          const dy = noktalar[i + 1] - y;
          const a = aci * Math.exp(-((Math.hypot(dx, dy) / yaricap) ** 2) * 1.6);
          noktalar[i] = x + dx * Math.cos(a) - dy * Math.sin(a);
          noktalar[i + 1] = y + dx * Math.sin(a) + dy * Math.cos(a);
        }
      }
    }

    function salla(damlalar, en, tohum, guc) {
      const g = gurultuKur(tohum);
      for (const { noktalar } of damlalar) {
        for (let i = 0; i < noktalar.length; i += 2) {
          const [x, y] = [noktalar[i] / en, noktalar[i + 1] / en];
          noktalar[i] += (g(x * 2.4, y * 2.4) + g(x * 7, y * 7) * 0.3) * guc;
          noktalar[i + 1] += (g(x * 2.4 + 50, y * 2.4) + g(x * 7 + 50, y * 7) * 0.3) * guc;
        }
      }
    }

    function deseniUygula(damlalar, desen, W, H, zar) {
      const ters = zar.sans(0.5) ? 1 : -1;
      if (desen === "gelgit" || desen === "taraklı") {
        for (let i = 0; i < 2; i++) {
          const yatay = i === 0;
          const ayar = {
            x: 0,
            yonX: yatay ? 1 : 0,
            yonY: yatay ? 0 : 1,
            guc: yatay ? 190 : 120,
            keskinlik: yatay ? 34 : 52,
            aralik: yatay ? 210 : 330,
          };
          cek(damlalar, { ...ayar, y: 0 });
          cek(damlalar, { ...ayar, x: yatay ? 0 : 165, y: yatay ? 105 : 0, guc: -ayar.guc });
        }
      }
      if (desen === "taraklı") {
        cek(damlalar, { x: 0, y: 0, yonX: 0, yonY: ters, guc: 85, keskinlik: 11, aralik: 62 });
        cek(damlalar, { x: 31, y: 0, yonX: 0, yonY: -ters, guc: 26, keskinlik: 9, aralik: 62 });
      }
      if (desen === "bülbül") {
        for (let i = 0; i < 9; i++)
          dondur(damlalar, zar.sayi() * W, zar.sayi() * H, zar.arasi(130, 300), zar.arasi(2.5, 5) * (i % 2 ? 1 : -1));
      }
    }

    function ucCek(damlalar, x, y, r, ucX, guc, genislik) {
      for (const { noktalar } of damlalar) {
        for (let i = 0; i < noktalar.length; i += 2) {
          const yukarida = yumusakGecis(-0.35, 0.9, (y - noktalar[i + 1]) / r);
          const pay = Math.exp(-(((noktalar[i] - ucX) / genislik) ** 2)) * yukarida;
          noktalar[i + 1] -= guc * pay;
          noktalar[i] += (ucX - x) * 0.35 * pay;
        }
      }
    }

    function yaprakKur(x1, y1, x2, y2, bukum, kalinlik, renk) {
      const N = 60;
      const noktalar = new Float32Array(N * 4);
      const [dx, dy] = [x2 - x1, y2 - y1];
      for (let i = 0; i < N * 2; i++) {
        const t = i < N ? i / (N - 1) : (N * 2 - 1 - i) / (N - 1);
        const yan =
          Math.sin(t * Math.PI) * bukum +
          (i < N ? 1 : -1) * Math.sin(Math.min(1, t * 1.05 + 0.05) * Math.PI) ** 0.7 * kalinlik;
        noktalar[i * 2] = x1 + dx * t - dy * yan;
        noktalar[i * 2 + 1] = y1 + dy * t + dx * yan;
      }
      return { renk, noktalar };
    }

    function laleYap(x, y, boyu, renkler, zar) {
      const egim = zar.arasi(-0.1, 0.1) * boyu;
      const alt = [x + egim, y + boyu * 0.98];
      const parcalar = [yaprakKur(x, y + boyu * 0.12, alt[0], alt[1], 0.04, 0.012, renkler.sap)];
      for (const yan of [-1, 1]) {
        const uc = [x + yan * boyu * zar.arasi(0.24, 0.32), y + boyu * zar.arasi(0.2, 0.36)];
        parcalar.push(yaprakKur(alt[0], alt[1], uc[0], uc[1], yan * 0.2, 0.075, renkler.sap));
        parcalar.push(
          yaprakKur(
            alt[0],
            alt[1] - boyu * 0.05,
            uc[0] - yan * boyu * 0.02,
            uc[1] + boyu * 0.08,
            yan * 0.2,
            0.026,
            renkler.yaprakIci,
          ),
        );
      }
      const cicek = [];
      const r = boyu * 0.15;
      [renkler.dis, renkler.krem, renkler.dis, renkler.ic, renkler.dis].forEach((renk, i) => {
        const yari = r * [1, 0.8, 0.72, 0.42, 0.3][i];
        const damla = { renk, noktalar: daireKur(x, y, yari, 420) };
        for (let n = 1; n < damla.noktalar.length; n += 2) damla.noktalar[n] = y + (damla.noktalar[n] - y) * 1.12;
        cicek.push(damla);
      });
      ucCek(cicek, x, y, r, x, boyu * 0.17, r * 0.34);
      for (const yan of [-1, 1]) ucCek(cicek, x, y, r, x + yan * r * 0.86, boyu * 0.2, r * 0.3);
      return [...parcalar, ...cicek];
    }
    function damlalariBoya(c, damlalar, olcek, damar) {
      c.save();
      c.scale(olcek, olcek);
      c.lineJoin = "round";
      for (const { renk, noktalar } of damlalar) {
        c.beginPath();
        for (let i = 0; i < noktalar.length; i += 2) c.lineTo(noktalar[i], noktalar[i + 1]);
        c.closePath();
        c.fillStyle = css(renk);
        c.fill();
        c.strokeStyle = css(carp(renk, 0.62), damar);
        c.lineWidth = 0.9;
        c.stroke();
      }
      c.restore();
    }

    function kagitDokusu(c, en, boy, tarif) {
      const g = gurultuKur(tarif.tohum ^ 0xeb);
      c.save();
      c.globalCompositeOperation = "soft-light";
      yumusakKatman(c, 0, 0, en, boy, 480, (u, v) => {
        const x = (u * en) / boy;
        const d = katmanliGurultu(g, x * 5, v * 5, 5) + katmanliGurultu(g, x * 60, v * 60, 2) * 0.5;
        return d > 0 ? [255, 255, 255, sinirla(d * 0.7)] : [0, 0, 0, sinirla(-d * 0.8)];
      });
      c.restore();
      kumla(c, en, boy, 0.05, tarif.tohum);
    }

    function ciz(c, en, boy, tarif) {
      const olcek = Math.sqrt(en * boy) / 1000;
      const [W, H] = [en / olcek, boy / olcek];
      const zar = zarKur(tarif.tohum);
      const renkler = renkSec(tarif, zar);
      const desen = DESENLER[tarif.yer] || zar.sec(["battal", "gelgit", "taraklı", "bülbül"]);
      const { tip } = yerlesimKur(en, boy);

      c.fillStyle = css(renkler.zemin);
      c.fillRect(0, 0, en, boy);
      const damlalar = [];
      const adet = 230;
      for (let i = 0; i < adet; i++) {
        const buyuk = i < 14 ? 2.1 : i < 50 ? 1.2 : i < 130 ? 0.55 : 0.26;
        let x = zar.sayi() * W;
        let y = zar.sayi() * H;
        if (i > 40 && zar.sans(0.75)) {
          if (tip === "bilgisayar") x = W * (0.34 + zar.sayi() * 0.66);
          else y = H * (0.36 + zar.sayi() * 0.64);
        }
        const kume = i % 4 === 3 ? 3 : 1;
        for (let n = 0; n < kume; n++)
          damlaDusur(
            damlalar,
            x,
            y,
            zar.arasi(26, 78) * buyuk * (1 - n * 0.22),
            renkler.sira[(i + n * 3) % renkler.sira.length],
            i < 50 ? 300 : 120,
          );
      }
      salla(damlalar, 1000, tarif.tohum ^ 5, desen === "battal" ? 130 : 60);
      deseniUygula(damlalar, desen, W, H, zar);
      salla(damlalar, 1000, tarif.tohum ^ 6, 34);
      damlalariBoya(c, damlalar, olcek, 0.55);

      if (tarif.varMi("cicek") || tarif.mevsim === "ilkbahar") cicekleriCiz(c, W, H, olcek, tarif, renkler, zar, tip);
      kagitDokusu(c, en, boy, tarif);
    }

    function cicekleriCiz(c, W, H, olcek, tarif, renkler, zar, tip) {
      c.fillStyle = css(renkler.zemin, 0.62);
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
      const { palet } = tarif;
      const ton = tarif.renkler.length ? RENK_KELIMELERI[tarif.renkler[0]].ton : 25;
      const kirmizi = ton === undefined ? palet.gok[1] : oklchten(0.55, 0.17, ton);
      const boya = { sap: [46, 98, 78], yaprakIci: [104, 156, 112], dis: kirmizi, ic: palet.vurgu, krem: renkler.krem };
      const orta = tip === "bilgisayar" ? W * 0.68 : W * 0.5;
      const boyu = tip === "bilgisayar" ? H * 0.72 : H * 0.42;
      const y = tip === "bilgisayar" ? H * 0.3 : H * 0.52;
      const ara = tip === "bilgisayar" ? 0.42 : 0.31;
      for (const [dx, dy, kat] of [
        [-ara, 0.22, 0.74],
        [ara, 0.16, 0.8],
        [0, 0, 1],
      ]) {
        damlalariBoya(c, laleYap(orta + dx * boyu, y + dy * boyu, boyu * kat, boya, zar), olcek, 0.5);
      }
    }

    return { kimlik: "ebru", ad: "Ebru", aciklama: "Damla ve tarakla yapılan geleneksel ebru", nesnesiz: true, ciz };
  })(),
);
