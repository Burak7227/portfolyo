"use strict";

RESSAMLAR.push(
  (() => {
    const KAT = 7;

    function kagitRengi(palet, i) {
      const rampa = [
        karistir(palet.gok[3], palet.isik, 0.35),
        palet.gok[3],
        karistir(palet.gok[2], palet.gok[3], 0.35),
        palet.gok[2],
        palet.gok[1],
        palet.gok[0],
        palet.yakin,
      ];
      return rampadan(rampa, (i + 0.6) / KAT);
    }

    function bulutKenari(zar, en, boy, yukseklik, b) {
      const daireler = [];
      for (let x = -80 * b; x < en + 80 * b; ) {
        const r = zar.arasi(34, 92) * b;
        daireler.push([x + r * 0.7, r]);
        x += r * zar.arasi(1.0, 1.45);
      }
      return (x) => {
        let alt = 0;
        for (const [dx, r] of daireler) if (Math.abs(x - dx) < r) alt = Math.max(alt, Math.sqrt(r * r - (x - dx) ** 2));
        return yukseklik(x) + alt * 0.62;
      };
    }

    const ZEMINLER = {
      tepe: (g, t, i) => g(t * 1.7 + i * 3.1, i * 1.7) * 0.055 + g(t * 6 + i, i) * 0.012,
      dag: (g, t, i) => -sirtGurultusu(g, t * 2.2 + i * 4.3, i * 2, 4) * 0.17 + 0.1,
      kumul: (g, t, i) => -((1 - Math.abs(g(t * 1.5 + i * 5, i))) ** 2) * 0.09 + 0.04,
      dalga: (g, t, i) => {
        const faz = (t * (5.2 - i * 0.45) + i * 0.37) % 1;
        return -(faz < 0.7 ? (faz / 0.7) ** 2.2 : ((1 - faz) / 0.3) ** 0.7) * 0.042 + g(t * 2 + i, i) * 0.014;
      },
    };

    function kenarlariKur(s, i) {
      const { en, boy, zar, g, tip, b } = s;
      const t = i / (KAT - 1);
      const yari = en * (tip === "bilgisayar" ? 0.27 + t * 0.55 : 0.42 + t * 0.62);
      const taban = boy * (s.zeminY + 0.012 + t ** 1.2 * (0.955 - s.zeminY));
      const tavan = boy * (s.tavanY * (1 - t) ** 1.15 - 0.03);
      const yay = (x, us) => Math.max(0, 1 - (Math.abs(x - s.mx) / yari) ** us) ** (1 / us);
      const orta = taban * 0.62 + tavan * 0.38;
      const ust = bulutKenari(zar, en, boy, (x) => orta - (orta - tavan) * yay(x, 2.3) - 24 * b, b);
      const zemin = (x) =>
        orta + (taban - orta) * yay(x, 4.5) + ZEMINLER[s.zeminTuru](g, x / en, i) * boy * (0.55 + t * 0.6);
      return { ust, zemin };
    }

    function kagidiKes(k, s, renk, { ust, zemin }) {
      const { en, boy, b } = s;
      const adim = 3 * b;
      k.fillStyle = css(renk);
      for (const [kenar, kose] of [
        [ust, -50],
        [zemin, boy + 50],
      ]) {
        k.beginPath();
        k.moveTo(-50, kose);
        for (let x = -adim; x <= en + adim; x += adim) k.lineTo(x, kenar(x));
        k.lineTo(en + 50, kose);
        k.fill();
      }
    }

    function susle(k, s, i, renk, zemin) {
      const { en, b, zar, yer, tarif } = s;
      const boya = css(renk);
      const olcek = b * (0.5 + i * 0.27);
      const bosAlan = (x) => Math.abs(x - s.mx) > en * (0.1 + i * 0.045);
      if (["orman", "dag", "koy", "ova", "kale", "gol"].includes(yer) && i > 0) {
        const adet = { orman: 24, dag: 13, gol: 14, koy: 9, ova: 7 }[yer] || 13;
        const yaprak = css(karistir(renk, tarif.palet.gok[2], 0.16));
        for (let n = 0; n < adet; n++) {
          const x = zar.sayi() * en;
          const boyu = zar.arasi(62, 150) * olcek;
          if (!bosAlan(x)) continue;
          if (yer === "ova" || (yer !== "dag" && zar.sans(0.28)))
            agacCiz(k, x, zemin(x) + 4 * b, boyu, zar, boya, boya, yaprak);
          else camCiz(k, x, zemin(x) + 6 * b, boyu, zar, boya, null);
        }
      }
      if ((yer === "koy" || yer === "sehir") && i > 0 && i < 6) {
        for (let n = 0; n < (yer === "sehir" ? 12 : 6); n++) {
          const x = zar.sayi() * en;
          const boyu = zar.arasi(52, 90) * olcek;
          const ad = yer === "sehir" && zar.sans(0.2) ? "cami" : "ev";
          delikleriBoya(k, ad, x, zemin(x) + 8 * b, boyu * (ad === "cami" ? 1.7 : 1), css(tarif.palet.vurgu));
          siluetBoya(k, ad, x, zemin(x) + 8 * b, boyu * (ad === "cami" ? 1.7 : 1), boya, zar.sans(0.5));
        }
      }
      if (yer === "col" && i > 1)
        for (let n = 0; n < 3; n++) {
          const x = zar.sayi() * en;
          if (bosAlan(x))
            siluetBoya(
              k,
              zar.sans(0.5) ? "palmiye" : "kaktus",
              x,
              zemin(x) + 5 * b,
              zar.arasi(70, 130) * olcek,
              boya,
              zar.sans(0.5),
            );
        }
      if (i >= 4 && yer !== "deniz" && yer !== "col" && yer !== "uzay") {
        k.strokeStyle = boya;
        k.lineCap = "round";
        for (let n = 0; n < 130; n++) {
          const x = zar.sayi() * en;
          const boyu = zar.arasi(8, 30) * olcek * 0.7;
          k.lineWidth = zar.arasi(1.2, 2.6) * b;
          k.beginPath();
          k.moveTo(x, zemin(x) + 3 * b);
          k.quadraticCurveTo(x, zemin(x) - boyu * 0.6, x + zar.arasi(-0.4, 0.4) * boyu, zemin(x) - boyu);
          k.stroke();
        }
      }
    }

    function nesneleriDagit(s) {
      const { tarif } = s;
      const orta = nesnelerinYeri(tarif, "orta");
      const su = nesnelerinYeri(tarif, "su");
      const katlar = Array.from({ length: KAT }, () => []);
      if (s.yer === "deniz" && !su.length) su.push("gemi");
      if (!orta.length && !su.length && !["koy", "sehir", "col", "uzay"].includes(s.yer)) orta.push("kale");
      orta.forEach((ad, n) =>
        katlar[n ? 3 : 2].push({
          ad,
          x: s.mx + (n % 2 ? -1 : 1) * Math.ceil(n / 2) * s.en * 0.2,
          boyu: SILUETLER[ad].boy * (n ? 125 : 165),
        }),
      );
      su.forEach((ad, n) =>
        katlar[3 + n].push({ ad, x: s.mx + (n % 2 ? 0.2 : -0.16) * s.en, boyu: SILUETLER[ad].boy * 135 }),
      );
      nesnelerinYeri(tarif, "on").forEach((ad, n) =>
        katlar[4 + (n % 2)].push({ ad, x: s.mx + (n % 2 ? 0.2 : -0.13) * s.en, boyu: SILUETLER[ad].boy * 190 }),
      );
      nesnelerinYeri(tarif, "gok").forEach((ad, n) => {
        const adet = { kus: 6, kelebek: 5, balon: 3 }[ad] || 1;
        for (let k = 0; k < adet; k++) {
          const tek = adet === 1;
          katlar[tek ? 2 : 1 + (k % 3)].push({
            ad,
            x: s.mx + (tek ? -0.1 + n * 0.2 : s.zar.arasi(-0.24, 0.24)) * s.en,
            y: s.my + (tek ? -0.03 : s.zar.arasi(-0.1, 0.07)) * s.boy,
            boyu: SILUETLER[ad].boy * (tek ? 150 : s.zar.arasi(60, 110)),
          });
        }
      });
      return katlar;
    }

    function nesneCiz(k, s, { ad, x, y, boyu }, renk, zemin) {
      const { b, tarif } = s;
      const tabanY = y === undefined ? zemin(x) + (SILUETLER[ad].yuzer ? 14 : 9) * b : y;
      const h = boyu * b;
      if (NESNE_YERI.orta.includes(ad))
        delikleriBoya(k, ad, x, tabanY, h, css(karistir(tarif.palet.vurgu, [255, 255, 255], 0.2)));
      siluetBoya(k, ad, x, tabanY, h, css(ad === "ates" ? tarif.palet.vurgu : renk));
    }

    function kagitDokusu(k, s, renk, kenarlar, tohum) {
      const { en, boy, b } = s;
      k.strokeStyle = css(karistir(renk, s.tarif.palet.isik, 0.5), 0.55);
      k.lineWidth = 1.3 * b;
      for (const kenar of [kenarlar.ust, kenarlar.zemin]) {
        k.beginPath();
        for (let x = 0; x <= en; x += 3 * b)
          kenarlar.zemin(x) > kenarlar.ust(x) + 2 * b ? k.lineTo(x, kenar(x)) : k.moveTo(x, kenar(x));
        k.stroke();
      }
      k.save();
      k.globalCompositeOperation = "source-atop";
      const isik = k.createRadialGradient(s.mx, s.my, 0, s.mx, s.my, Math.hypot(en, boy) * 0.62);
      isik.addColorStop(0, css(s.tarif.palet.isik, 0.22));
      isik.addColorStop(0.5, css(s.tarif.palet.isik, 0));
      isik.addColorStop(1, "rgb(0 0 0 / 0.3)");
      k.fillStyle = isik;
      k.fillRect(0, 0, en, boy);
      kumla(k, en, boy, 0.07, tohum);
      k.restore();
    }

    function golgesi(c, katman, s) {
      const { en, boy, b } = s;
      const oran = Math.min(1, 640 / Math.max(en, boy));
      const kucuk = tuvalYap(en * oran, boy * oran);
      const k = kucuk.getContext("2d");
      k.shadowColor = "rgb(4 4 18 / 0.62)";
      k.shadowBlur = 26 * b * oran;
      k.shadowOffsetX = 5 * b * oran;
      k.shadowOffsetY = 11 * b * oran;
      k.drawImage(katman, 0, 0, kucuk.width, kucuk.height);
      c.drawImage(kucuk, 0, 0, en, boy);
      c.drawImage(katman, 0, 0);
    }

    function arkaIsik(c, s) {
      const { en, boy, b, tarif } = s;
      const { palet } = tarif;
      const r = 128 * b;
      const isik = c.createRadialGradient(s.mx, s.my, 0, s.mx, s.my, Math.max(en, boy) * 0.55);
      isik.addColorStop(0, css(karistir(palet.isik, [255, 255, 255], 0.3)));
      isik.addColorStop(0.35, css(karistir(palet.gok[3], palet.isik, 0.55)));
      isik.addColorStop(1, css(palet.gok[3]));
      c.fillStyle = isik;
      c.fillRect(0, 0, en, boy);
      const cismin = [s.mx + 40 * b, s.my - 30 * b];
      for (let i = 4; i >= 0; i--) {
        c.save();
        c.shadowColor = css(palet.gok[1], 0.4);
        c.shadowBlur = 20 * b;
        c.shadowOffsetY = 6 * b;
        c.fillStyle = css(karistir(karistir(palet.isik, [255, 255, 255], 0.45), palet.gok[3], (i / 4) * 0.75));
        daire(c, ...cismin, r * (1 + i * 0.5));
        c.restore();
      }
      if (tarif.karanlik) {
        yumusakKatman(c, cismin[0] - r, cismin[1] - r, r * 2, r * 2, 300, (u, v) => {
          const d = Math.hypot(u * 2 - 1, v * 2 - 1);
          const leke = yumusakGecis(0.02, 0.35, katmanliGurultu(s.g, u * 2.2, v * 2.2, 5));
          return [...palet.gok[2], d < 0.98 ? leke * 0.15 : 0];
        });
      }
    }

    function yildizlariAs(c, s, i, ust) {
      const { zar, en, b, tarif } = s;
      const adet = tarif.varMi("yildiz") ? 34 : 15;
      c.save();
      for (let n = 0; n < adet; n++) {
        const x = zar.sayi() * en;
        const y = ust(x) * zar.arasi(0.1, 0.85);
        const r = zar.arasi(2, 6.5) * b;
        if (y < 6 * b) continue;
        parilti(c, x, y, r * 4.5, tarif.palet.vurgu, 0.4);
        c.fillStyle = css(karistir(tarif.palet.vurgu, [255, 255, 255], 0.55));
        c.beginPath();
        for (let k = 0; k < 8; k++) {
          const aci = (k * Math.PI) / 4;
          const u = k % 2 ? r * 0.3 : r;
          c.lineTo(x + Math.cos(aci) * u, y + Math.sin(aci) * u);
        }
        c.fill();
      }
      c.restore();
    }

    function ciz(c, en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const yer = tarif.yerSec(["orman", "dag", "orman"]);
      const bilgisayar = yerlesim.tip === "bilgisayar";
      const s = {
        en,
        boy,
        tarif,
        yer,
        tip: yerlesim.tip,
        b: yerlesim.birim,
        mx: en * (bilgisayar ? 0.62 : 0.53),
        my: boy * (bilgisayar ? 0.44 : 0.5),
        zeminY: bilgisayar ? 0.62 : 0.61,
        tavanY: bilgisayar ? 0.17 : 0.33,
        zeminTuru: { deniz: "dalga", gol: "dalga", dag: "dag", col: "kumul", uzay: "dag" }[yer] || "tepe",
        zar: zarKur(tarif.tohum ^ 0xa5),
        g: gurultuKur(tarif.tohum ^ 0xa6),
      };
      arkaIsik(c, s);
      const katlar = nesneleriDagit(s);
      for (let i = 0; i < KAT; i++) {
        const katman = tuvalYap(en, boy);
        const k = katman.getContext("2d");
        const renk = kagitRengi(tarif.palet, i);
        const kenarlar = kenarlariKur(s, i);
        kagidiKes(k, s, renk, kenarlar);
        susle(k, s, i, renk, kenarlar.zemin);
        for (const nesne of katlar[i]) nesneCiz(k, s, nesne, renk, kenarlar.zemin);
        kagitDokusu(k, s, renk, kenarlar, tarif.tohum + i);
        golgesi(c, katman, s);
        if (i >= 3 && i < 6 && tarif.karanlik) yildizlariAs(c, s, i, kenarlar.ust);
      }
      c.save();
      c.globalCompositeOperation = "soft-light";
      parilti(c, s.mx, s.my, Math.max(en, boy) * 0.6, tarif.palet.isik, 0.5);
      c.restore();
      havaCiz(c, en, boy, tarif, s.b);
    }

    return { kimlik: "masal", ad: "Masal", aciklama: "Işıklı, kat kat kâğıt kesme sahneler", ciz };
  })(),
);
