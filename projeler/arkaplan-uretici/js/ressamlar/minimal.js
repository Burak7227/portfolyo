"use strict";

RESSAMLAR.push(
  (() => {
    function renkSec(tarif) {
      const { palet } = tarif;
      const yumusak = (renk, oran) => karistir(renk, palet.gok[3], oran);
      const uzak = tarif.yer === "col" ? karistir(palet.uzak, isikla([226, 170, 112], palet.isik), 0.62) : palet.uzak;
      return {
        gok: karistir(palet.gok[tarif.karanlik ? 1 : 2], palet.gok[3], tarif.karanlik ? 0.12 : 0.45),
        gokUst: karistir(palet.gok[tarif.karanlik ? 0 : 1], palet.gok[2], tarif.karanlik ? 0.35 : 0.5),
        isik: karistir(palet.isik, palet.vurgu, tarif.karanlik ? 0.08 : 0.38),
        katman: [
          yumusak(uzak, tarif.karanlik ? 0.1 : 0.3),
          karistir(uzak, palet.yakin, 0.36),
          karistir(uzak, palet.yakin, 0.64),
          karistir(uzak, palet.yakin, 0.88),
        ],
        vurgu: palet.vurgu,
      };
    }

    const BICIMLER = {
      tepe: (g, x, i) => g(x * 1.1 + i * 7, i * 3) * 0.5 + 0.5,
      dag: (g, x, i) => {
        const n = 4 + i;
        const k = Math.floor(x * n);
        const kose = (j) => (j % 2 ? 0.25 : 0.95) + g(j * 3.7 + i * 11, i) * 0.55;
        return kose(k) + (kose(k + 1) - kose(k)) * (x * n - k);
      },
      kumul: (g, x, i) => (1 - Math.abs(g(x * 1.2 + i * 5.3, i * 2))) ** 1.7,
      duz: () => 0.5,
    };

    function katmanYolu(c, en, boy, taban, genlik, bicim, g, sira) {
      c.beginPath();
      c.moveTo(0, boy);
      for (let i = 0; i <= 400; i++) c.lineTo((i / 400) * en, taban - BICIMLER[bicim](g, i / 400, sira) * genlik);
      c.lineTo(en, boy);
      c.closePath();
    }

    function golgele(k, gecisCizgisi, bas, son) {
      const gecis = k.createLinearGradient(...gecisCizgisi);
      gecis.addColorStop(0, bas);
      gecis.addColorStop(1, son);
      k.fillStyle = gecis;
      k.fillRect(0, 0, k.canvas.width, k.canvas.height);
    }

    function gokCismi(c, k, x, y, r, tarif, renk) {
      c.fillStyle = css(renk.isik);
      daire(c, x, y, r);
      k.save();
      k.beginPath();
      k.arc(x, y, r, 0, TAM_TUR);
      k.clip();
      golgele(k, [x - r * 0.5, y - r, x + r * 0.6, y + r], "rgb(255 255 255 / 0.55)", "rgb(0 0 0 / 0.5)");
      k.restore();
      if (tarif.varMi("gezegen") || tarif.yer === "uzay") {
        c.strokeStyle = css(renk.vurgu);
        c.lineWidth = r * 0.05;
        c.beginPath();
        c.ellipse(x, y, r * 1.65, r * 0.4, -0.35, -0.42, Math.PI + 0.42);
        c.stroke();
      }
    }

    function suYansimasi(c, x, y0, r, boy, renk, zar) {
      c.fillStyle = css(renk.isik);
      const adet = 13;
      for (let i = 0; i < adet; i++) {
        const t = i / adet;
        const yari = r * Math.sqrt(1 - t * t * 0.9) * zar.arasi(0.55, 1);
        const kalinlik = r * (0.05 - t * 0.022);
        const y = y0 + r * (0.12 + t * 1.75);
        if (y > boy) break;
        c.beginPath();
        c.roundRect(x - yari + zar.arasi(-0.12, 0.12) * r, y, yari * 2, kalinlik, kalinlik / 2);
        c.fill();
      }
    }

    function kumlaBirlestir(c, k, en, boy, tarif) {
      const resim = c.getImageData(0, 0, en, boy);
      const golge = k.getImageData(0, 0, en, boy).data;
      const veri = resim.data;
      let durum = tarif.tohum | 1;
      for (let i = 0; i < veri.length; i += 4) {
        durum ^= durum << 13;
        durum ^= durum >>> 17;
        durum ^= durum << 5;
        const zar = (durum >>> 0) / 4294967296;
        const fark = golge[i] / 127.5 - 1;
        const kum = Math.abs(fark) * 0.95 > zar ? 1 : 0.12;
        const guc = Math.abs(fark) * kum * (fark < 0 ? 0.5 : 0.34);
        const hedef = fark < 0 ? 0 : 255;
        const ince = (zar - 0.5) * 5;
        veri[i] += (hedef + (fark < 0 ? 14 : 0) - veri[i]) * guc + ince;
        veri[i + 1] += (hedef + (fark < 0 ? 12 : 0) - veri[i + 1]) * guc + ince;
        veri[i + 2] += (hedef + (fark < 0 ? 34 : -20) - veri[i + 2]) * guc + ince;
      }
      c.putImageData(resim, 0, 0);
    }

    function anaNesne(tarif, yer) {
      const yazilan = siluetNesneleri(tarif);
      if (yazilan.length) return yazilan.slice(0, 3);
      return [
        {
          deniz: "gemi",
          gol: "cam",
          dag: "cam",
          orman: "cam",
          col: "kaktus",
          sehir: "ev",
          koy: "ev",
          ova: "agac",
          uzay: "roket",
        }[yer],
      ];
    }

    function nesneCiz(c, k, ad, x, y, boyu, renk, govde) {
      delikleriBoya(c, ad, x, y, boyu, css(renk.vurgu));
      siluetBoya(c, ad, x, y, boyu, css(govde));
      siluetle(k, ad, x, y, boyu, (yol) => {
        k.clip(yol, "evenodd");
        const gecis = k.createLinearGradient(10, 0, 95, 30);
        gecis.addColorStop(0, "rgb(0 0 0 / 0.55)");
        gecis.addColorStop(1, "rgb(255 255 255 / 0.5)");
        k.fillStyle = gecis;
        k.fill(yol, "evenodd");
      });
    }

    function ciz(c, en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const b = yerlesim.birim;
      const yer = tarif.yerSec(["ova", "dag", "deniz", "col"]);
      const zar = zarKur(tarif.tohum ^ 0x3d);
      const g = gurultuKur(tarif.tohum ^ 0x3e);
      const renk = renkSec(tarif);
      const golge = tuvalYap(en, boy);
      const k = golge.getContext("2d", { willReadFrequently: true });
      k.fillStyle = "rgb(128 128 128)";
      k.fillRect(0, 0, en, boy);

      c.fillStyle = dikeyGecis(c, 0, boy * 0.75, [renk.gokUst, renk.gok]);
      c.fillRect(0, 0, en, boy);
      golgele(k, [0, 0, 0, boy * 0.5], "rgb(0 0 0 / 0.28)", "rgb(0 0 0 / 0)");

      const ufukY = boy * (yerlesim.tip === "bilgisayar" ? 0.66 : 0.67);
      const r = Math.min(en * 0.31, boy * 0.24) * zar.arasi(0.85, 1.1);
      const x = en * yerlesim.odakX;
      const y = ufukY - r * (yer === "deniz" || yer === "gol" ? 0.42 : zar.arasi(0.75, 1.15));
      if (tarif.karanlik) {
        c.fillStyle = css(renk.isik, 0.8);
        for (let i = 0; i < 38; i++) daire(c, zar.sayi() * en, zar.sayi() * ufukY * 0.8, zar.arasi(0.8, 2.4) * b);
      }
      gokCismi(c, k, x, y, r, tarif, renk);

      const suVar = yer === "deniz" || yer === "gol";
      const bicim = { dag: "dag", gol: "dag", col: "kumul", uzay: "kumul", deniz: "duz" }[yer] || "tepe";
      const yolCiz = (taban, genlik, tur, sira, dolgu) => {
        katmanYolu(c, en, boy, taban, genlik, tur, g, sira);
        c.fillStyle = css(dolgu);
        c.fill();
        k.save();
        katmanYolu(k, en, boy, taban, genlik, tur, g, sira);
        k.clip();
        golgele(k, [0, taban - genlik, 0, taban + boy * 0.13], "rgb(255 255 255 / 0.42)", "rgb(0 0 0 / 0.5)");
        k.restore();
      };
      const nesneler = anaNesne(tarif, yer);
      const duran = nesneler.filter((ad) => !SILUETLER[ad].ucar);
      const ucan = nesneler.filter((ad) => SILUETLER[ad].ucar);

      if (suVar) {
        if (yer === "gol") yolCiz(ufukY, boy * 0.12, "dag", 1, renk.katman[0]);
        yolCiz(ufukY, 0, "duz", 2, renk.katman[yer === "gol" ? 1 : 2]);
        suYansimasi(c, x, ufukY, r, boy, renk, zar);
        duran.forEach((ad, i) => {
          const boyu = SILUETLER[ad].boy * 120 * b;
          nesneCiz(
            c,
            k,
            ad,
            x - r * (0.15 + i * 1.1),
            ufukY + (SILUETLER[ad].yuzer ? 16 * b : 3 * b),
            boyu,
            renk,
            renk.katman[3],
          );
        });
        yolCiz(boy * 0.97, boy * 0.05, "tepe", 6, renk.katman[3]);
      } else {
        const adimlar = [ufukY, ufukY + boy * 0.09, ufukY + boy * 0.19, ufukY + boy * 0.3];
        adimlar.forEach((taban, i) => {
          if (i === 2) {
            duran.forEach((ad, n) => {
              const nx = x + (n ? (n % 2 ? -1 : 1) * r * 1.2 : -r * 0.1);
              const t = nx / en;
              const zemin = adimlar[1] - BICIMLER[bicim](g, t, 1) * boy * 0.1;
              const boyu =
                Math.min(SILUETLER[ad].boy, 1.1) *
                190 *
                b *
                (["orta"].some((s) => NESNE_YERI[s].includes(ad)) ? 1 : 0.85);
              c.save();
              c.translate(nx, zemin + 5 * b);
              c.transform(1, 0, 1.4, -0.28, 0, 0);
              siluetBoya(c, ad, 0, 0, boyu, css(renk.katman[3], 0.4));
              c.restore();
              nesneCiz(c, k, ad, nx, zemin + 7 * b, boyu, renk, renk.katman[3]);
            });
          }
          yolCiz(taban, boy * [0.13, 0.1, 0.09, 0.08][i], bicim, i, renk.katman[i]);
        });
      }
      ucan.forEach((ad, i) => {
        const adet = ad === "kus" || ad === "kelebek" ? 5 : 1;
        for (let n = 0; n < adet; n++) {
          const boyu = SILUETLER[ad].boy * (adet > 1 ? zar.arasi(60, 120) : 190) * b;
          const nx = x - r * 0.2 + (adet > 1 ? zar.arasi(-1, 1) * r : i * r * 0.9);
          nesneCiz(
            c,
            k,
            ad,
            nx,
            y + boyu * 0.5 + (adet > 1 ? zar.arasi(-0.7, 0.6) * r : -r * 0.1),
            boyu,
            renk,
            renk.katman[3],
          );
        }
      });
      havaCiz(c, en, boy, tarif, b);
      kumlaBirlestir(c, k, en, boy, tarif);
    }

    return { kimlik: "minimal", ad: "Minimal", aciklama: "Büyük sade biçimler, kumlu gölgeler", ciz };
  })(),
);
