"use strict";

RESSAMLAR.push(
  (() => {
    const SURE = 10;

    const dalga = (an, tur, faz = 0) => Math.sin((an * tur + faz) * TAM_TUR);

    function katmanYap(s, boya) {
      const tuval = tuvalYap(s.en, s.boy);
      boya(tuval.getContext("2d"));
      return tuval;
    }

    function gokKatmani(s) {
      const { en, boy, ufukY, tarif, b } = s;
      return katmanYap(s, (c) => {
        gokyuzuBoya(c, en, boy, ufukY, tarif.palet);
        if (tarif.zaman === "gece") samanyoluCiz(c, en, ufukY, tarif, 0.45);
        if (s.yer === "uzay" || tarif.varMi("gezegen")) gezegenKoy(c, s);
        else if (tarif.karanlik) ayCiz(c, s.isikX, s.isikY, 48 * b, tarif.palet.isik, tarif.tohum);
        else gunesCiz(c, s.isikX, s.isikY, 38 * b, tarif.palet);
        if (tarif.varMi("gokkusagi")) gokkusagiCiz(c, en, boy, en * 0.42, ufukY + 40 * b, 560 * b, 0.2);
      });
    }

    function gezegenKoy(c, s) {
      const r = 130 * s.b;
      const { palet } = s.tarif;
      const g = gurultuKur(s.tarif.tohum ^ 0x19);
      parilti(c, s.isikX, s.isikY, r * 2.2, palet.gok[3], 0.4);
      yumusakKatman(c, s.isikX - r, s.isikY - r, r * 2, r * 2, 500, (u, v) => {
        const [x, y] = [u * 2 - 1, v * 2 - 1];
        const d = Math.hypot(x, y);
        if (d > 1) return [0, 0, 0, 0];
        const serit = katmanliGurultu(g, x * 0.8, (y - x * 0.3) * 6 + g(x * 2, y * 4) * 0.7, 4) + 0.5;
        const isik = sinirla(-x * 0.6 - y * 0.4 + Math.sqrt(1 - d * d) * 0.5);
        return [
          ...carp(karistir(palet.gok[2], palet.vurgu, sinirla(serit)), 0.1 + isik * 1.2),
          yumusakGecis(1, 0.98, d),
        ];
      });
    }

    function bulutDokusu(s, tohum, renkUst, renkAlt, esik) {
      const [w, h] = [s.en * 1.5, s.ufukY * 0.8];
      const tuval = tuvalYap(w / 2, h / 2);
      const g = gurultuKur(s.tarif.tohum ^ tohum);
      yumusakKatman(tuval.getContext("2d"), 0, 0, tuval.width, tuval.height, 420, (u, v) => {
        const [x, y] = [(u * w) / (300 * s.b), (v * h) / (95 * s.b)];
        const d = katmanliGurultu(g, x, y, 6);
        const ortu =
          yumusakGecis(esik, esik + 0.4, d) *
          Math.sin(v * Math.PI) ** 0.7 *
          yumusakGecis(0, 0.12, u) *
          yumusakGecis(1, 0.88, u);
        const isikli = sinirla(0.5 + (d - katmanliGurultu(g, x + 0.12, y - 0.2, 4)) * 2);
        return [...karistir(renkAlt, renkUst, isikli), ortu];
      });
      return { tuval, w, h };
    }

    function siraCiz(c, s, ayar) {
      const { en, b, tarif, isikYonu } = s;
      const {
        taban,
        genlik,
        olcek,
        sira,
        renk,
        isikli,
        pus,
        pusGucu,
        agac = 0,
        yaprakli = 0,
        bicim = "dag",
        kar,
        sertlik,
      } = ayar;
      const g = gurultuKur(tarif.tohum ^ (sira * 101));
      const sirt = (x) => {
        const t = x / (1000 * b);
        const tepe = Math.exp(-(((x / en - s.odakX) / 0.26) ** 2));
        if (bicim === "dag")
          return taban - genlik * (sirtGurultusu(g, t * olcek + sira, sira, 5) * (0.55 + tepe * 0.75) + tepe * 0.1);
        if (bicim === "kumul") return taban - genlik * (1 - Math.abs(g(t * olcek + sira, sira))) ** 2;
        return taban - genlik * (0.5 + g(t * olcek + sira, sira) * 0.6 + g(t * olcek * 4, sira + 3) * 0.07);
      };
      if (agac) {
        const zar = zarKur(tarif.tohum ^ (sira * 77));
        const isikRengi = css(isikli, 0.8);
        for (let x = -20 * b; x < en + 20 * b; x += agac * zar.arasi(0.1, 0.42)) {
          const boyu = agac * zar.arasi(0.55, 1.25);
          const kok = sirt(x) + agac * 0.14;
          if (zar.sayi() < yaprakli)
            agacCiz(c, x, kok, boyu, zar, css(renk), css(renk), css(karistir(renk, isikli, 0.4)), isikYonu);
          else camCiz(c, x, kok, boyu, zar, css(renk), agac > 40 * b ? isikRengi : null, isikYonu);
        }
      }
      kabartmaliSirt(c, en, {
        sirt,
        alt: ayar.alt || s.boy,
        koyu: renk,
        acik: isikli,
        pus,
        pusGucu,
        isikYonu,
        tohum: tarif.tohum ^ sira,
        olcek: 230 * b,
        b,
        kar,
        sertlik,
      });
      return sirt;
    }

    function derinlikRengi(s, t) {
      const { palet } = s.tarif;
      const renk = karistir(palet.uzak, palet.yakin, t);
      return [renk, karistir(renk, palet.isik, 0.3 - t * 0.16)];
    }

    function arkaKatman(s) {
      const { tarif, ufukY, b, yer } = s;
      const { palet } = tarif;
      return katmanYap(s, (c) => {
        const yuksek =
          { dag: 0.36, gol: 0.27, orman: 0.24, uzay: 0.24, col: 0.1, deniz: 0.09, sehir: 0.12, koy: 0.2, ova: 0.18 }[
            yer
          ] *
          1000 *
          b;
        for (const [i, t] of [0.12, 0.42].entries()) {
          const [renk, isikli] = derinlikRengi(s, t);
          const kar = tarif.hava === "kar" || (yer === "dag" && !i) ? karistir(palet.isik, palet.uzak, 0.2) : null;
          siraCiz(c, s, {
            taban: ufukY + 4 * b,
            genlik: yuksek * (1 - i * 0.42),
            olcek: 1.5 + i * 0.7,
            sira: i + 1,
            renk,
            isikli,
            pus: palet.gok[3],
            pusGucu: 0.85 - i * 0.2,
            alt: ufukY + 6 * b,
            kar,
          });
        }
      });
    }

    function ortaKatman(s) {
      const { tarif, ufukY, b, yer, en } = s;
      const { palet } = tarif;
      s.isiklar = [];
      s.bacalar = [];
      return katmanYap(s, (c) => {
        const [renk] = derinlikRengi(s, 0.66);
        const zar = zarKur(tarif.tohum ^ 0x66);
        if (yer === "sehir") return sehirCiz(c, s, zar);
        if (yer === "deniz") return burunCiz(c, s, zar);
        const bicim = yer === "col" ? "kumul" : "tepe";
        const agac = { orman: 62, dag: 40, gol: 44, koy: 34, ova: 26 }[yer] || 0;
        const adet = s.sulu ? 1 : 5;
        const aralik = (s.boy * 0.9 - ufukY) / adet;
        let sirt;
        for (let k = 0; k < adet; k++) {
          const t = s.sulu ? 0.66 : 0.4 + k * 0.12;
          const [siraRengi, isikli] = derinlikRengi(s, t);
          const sira = siraCiz(c, s, {
            taban: ufukY + (s.sulu ? 6 * b : 34 * b + aralik * k * (0.75 + k * 0.05)),
            genlik: (s.sulu ? 30 : 62 + k * 18) * b,
            olcek: 1.9 - k * 0.2,
            sira: 5 + k,
            renk: siraRengi,
            isikli: karistir(isikli, palet.isik, yer === "col" ? 0.22 : 0),
            pus: karistir(palet.uzak, palet.gok[3], s.sulu ? 0 : 0.35),
            pusGucu: s.sulu ? 0.25 : 0.7,
            agac: agac * b * (1 + k * 0.42),
            yaprakli: yer === "ova" || yer === "koy" ? 0.4 : 0,
            bicim,
            alt: s.sulu ? ufukY + 8 * b : ufukY + 34 * b + aralik * (k + 1.7),
            sertlik: yer === "col" ? 0.5 : 0.8,
          });
          if (!k) sirt = sira;
        }
        if (yer === "koy") {
          for (let i = 0; i < 8; i++) {
            const x = en * (s.odakX + (i - 3.6) * 0.075 + zar.arasi(-0.015, 0.015));
            evKoy(c, s, x, Math.max(sirt(x) + 14 * b, ufukY - 6 * b), zar.arasi(34, 50) * b, renk);
          }
        }
        nesnelerinYeri(tarif, "orta").forEach((ad, i) => {
          const x = en * (s.odakX - 0.04 + (i % 2 ? 0.2 : -0.2) * Math.ceil(i / 2));
          yapiKoy(c, s, ad, x, Math.max(sirt(x) + 10 * b, ufukY - 2 * b), SILUETLER[ad].boy * 130 * b, renk);
        });
      });
    }

    function yapiKoy(c, s, ad, x, y, boyu, renk) {
      const { vurgu, isik } = s.tarif.palet;
      delikleriBoya(c, ad, x, y, boyu, css(vurgu));
      siluetBoya(c, ad, x + 1.6 * s.b * s.isikYonu, y, boyu, css(karistir(renk, isik, 0.4)));
      siluetBoya(c, ad, x, y, boyu, css(renk));
      if (s.tarif.karanlik) s.isiklar.push([x, y - boyu * 0.3, boyu * 0.75]);
      if (ad === "fener") s.fener = [x, y - boyu * 0.74];
    }

    function evKoy(c, s, x, y, boyu, renk) {
      yapiKoy(c, s, "ev", x, y, boyu, renk);
      s.bacalar.push([x + boyu * 0.18, y - boyu * 0.74, boyu]);
    }

    function burunCiz(c, s, zar) {
      const { en, ufukY, b, tarif } = s;
      const [renk, isikli] = derinlikRengi(s, 0.62);
      const g = gurultuKur(tarif.tohum ^ 0x71);
      const sirt = (x) => {
        const t = x / en - s.odakX + 0.02;
        const yukselis = yumusakGecis(-0.02, 0.3, t) * 170 * b;
        const engebe = (sirtGurultusu(g, (x / b) * 0.004, 2, 5) - 0.4) * 90 * b * yumusakGecis(0, 0.2, t);
        return ufukY + 26 * b - yukselis - engebe + (t < 0 ? 40 * b : 0);
      };
      kabartmaliSirt(c, en, {
        sirt,
        alt: ufukY + 26 * b,
        koyu: renk,
        acik: isikli,
        pus: tarif.palet.gok[2],
        pusGucu: 0.3,
        isikYonu: s.isikYonu,
        tohum: tarif.tohum,
        olcek: 150 * b,
        b,
      });
      const yapilar = nesnelerinYeri(tarif, "orta");
      if (!yapilar.length) yapilar.push("fener");
      yapilar.forEach((ad, i) => {
        const x = en * Math.min(0.93, s.odakX + 0.2 + i * 0.13);
        const boyu = SILUETLER[ad].boy * 125 * b;
        const y = Math.max(sirt(x), sirt(x - boyu * 0.3), sirt(x + boyu * 0.3));
        yapiKoy(c, s, ad, x, y + 3 * b, boyu, renk);
      });
      for (let i = 0; i < 9; i++) {
        const x = en * zar.arasi(s.odakX + 0.1, 1);
        camCiz(c, x, sirt(x) + 6 * b, zar.arasi(22, 46) * b, zar, css(renk), null);
      }
    }

    function sehirCiz(c, s, zar) {
      const { en, ufukY, b, tarif } = s;
      for (const [k, t] of [0.35, 0.68].entries()) {
        const [renk, isikli] = derinlikRengi(s, t);
        for (let x = -20 * b; x < en; ) {
          const w = zar.arasi(26, 66) * b;
          const orta = Math.exp(-(((x / en - s.odakX) / 0.3) ** 2));
          const h = (zar.arasi(30, 130) + orta * zar.arasi(60, 250)) * b * (1 - k * 0.3);
          const gecis = c.createLinearGradient(x, 0, x + w, 0);
          gecis.addColorStop(0, css(s.isikYonu > 0 ? renk : isikli));
          gecis.addColorStop(1, css(s.isikYonu > 0 ? isikli : renk));
          c.fillStyle = gecis;
          c.fillRect(x, ufukY - h, w, h + 6 * b);
          if (zar.sans(0.3)) c.fillRect(x + w * 0.45, ufukY - h - 30 * b, 2 * b, 30 * b);
          pencereleriCiz(c, s, zar, x, w, h);
          x += w + zar.arasi(-4, 12) * b;
        }
      }
      nesnelerinYeri(tarif, "orta").forEach((ad, i) =>
        yapiKoy(
          c,
          s,
          ad,
          en * (s.odakX - 0.12 + i * 0.22),
          ufukY + 4 * b,
          SILUETLER[ad].boy * 150 * b,
          derinlikRengi(s, 0.82)[0],
        ),
      );
    }

    function pencereleriCiz(c, s, zar, x, w, h) {
      const { ufukY, b, tarif } = s;
      for (let y = ufukY - h + 9 * b; y < ufukY - 6 * b; y += 9 * b) {
        for (let px = x + 5 * b; px < x + w - 6 * b; px += 8 * b) {
          if (!zar.sans(tarif.karanlik ? 0.42 : 0.16)) continue;
          c.fillStyle = css(zar.sans(0.75) ? tarif.palet.vurgu : tarif.palet.isik, zar.arasi(0.45, 0.95));
          c.fillRect(px, y, 3.6 * b, 4.4 * b);
          if (zar.sans(0.05)) s.isiklar.push([px + 2 * b, y + 2 * b, 26 * b]);
        }
      }
    }

    function onKatman(s) {
      const { tarif, en, boy, b, yer } = s;
      const { palet } = tarif;
      const zar = zarKur(tarif.tohum ^ 0x88);
      const g = gurultuKur(tarif.tohum ^ 0x89);
      s.koyu = karistir(palet.yakin, palet.gok[1], tarif.karanlik ? 0.05 : 0.1);
      s.zemin = (x) => boy * 0.955 - (Math.abs(x / en - 0.42) ** 1.6 * 0.15 + g((x / en) * 3, 2) * 0.014) * boy;
      return katmanYap(s, (c) => {
        const isikli = css(karistir(s.koyu, palet.isik, 0.16), 0.85);
        if (!["col", "deniz", "uzay", "sehir"].includes(yer)) {
          for (let i = 0; i < 10; i++) {
            const sagda = zar.sans(0.64);
            const kenar = zar.sayi() ** 1.5 * 0.25;
            const x = (sagda ? 1.01 - kenar : kenar - 0.01) * en;
            const boyu = zar.arasi(sagda ? 280 : 160, sagda ? 520 : 330) * b * (1 - kenar * 1.6);
            camCiz(c, x, s.zemin(x) + 12 * b, boyu, zar, css(s.koyu), isikli, x < s.isikX ? 1 : -1);
          }
        }
        c.fillStyle = css(s.koyu);
        c.beginPath();
        c.moveTo(0, boy);
        for (let x = 0; x <= en + 5 * b; x += 5 * b) c.lineTo(x, s.zemin(x));
        c.lineTo(en, boy);
        c.fill();
        nesnelerinYeri(tarif, "on").forEach((ad, i) => {
          const x = en * (s.odakX - 0.1 - i * 0.17);
          const boyu = SILUETLER[ad].boy * 190 * b;
          if (ad === "ates") return (s.ates = [x, s.zemin(x) + 4 * b, boyu]);
          siluetBoya(
            c,
            ad,
            x + 2.5 * b * s.isikYonu,
            s.zemin(x) + 4 * b,
            boyu,
            css(karistir(s.koyu, palet.isik, 0.45)),
          );
          siluetBoya(c, ad, x, s.zemin(x) + 5 * b, boyu, css(s.koyu));
        });
      });
    }

    function akit(c, doku, s, { y, kayma, guc, an, kat = 1 }) {
      for (const faz of [0, 0.5]) {
        const p = (an + faz) % 1;
        c.globalAlpha = guc * (1 - Math.abs(p * 2 - 1));
        c.drawImage(doku.tuval, -s.en * 0.25 + (p - 0.5) * kayma, y, doku.w, doku.h * kat);
      }
      c.globalAlpha = 1;
    }

    function parcaciklariKur(s) {
      const zar = zarKur(s.tarif.tohum ^ 0xf1);
      const dizi = (adet, kur) => Array.from({ length: adet }, kur);
      s.yildizlar = dizi(s.tarif.varMi("yildiz") ? 260 : 150, () => ({
        x: zar.sayi() * s.en,
        y: zar.sayi() ** 1.2 * s.ufukY * 0.85,
        r: (0.6 + zar.sayi() ** 4 * 1.9) * s.b,
        tur: zar.tam(1, 4),
        faz: zar.sayi(),
      })).filter(
        (y) =>
          Math.hypot(y.x - s.isikX, y.y - s.isikY) > (s.yer === "uzay" || s.tarif.varMi("gezegen") ? 138 : 56) * s.b,
      );
      s.pirilti = dizi(150, () => ({
        t: zar.sayi() ** 0.8,
        x: zar.sayi() + zar.sayi() - 1,
        faz: zar.sayi(),
        tur: zar.tam(1, 4),
        w: zar.arasi(0.5, 1.6),
      }));
      s.tozlar = dizi(46, () => ({
        x: zar.sayi(),
        y: zar.sayi() ** 0.7,
        faz: zar.sayi(),
        faz2: zar.sayi(),
        tx: zar.tam(1, 2),
        ty: zar.tam(1, 3),
        tp: zar.tam(2, 4),
        r: zar.arasi(1.2, 2.8),
      }));
      s.yagis = dizi(s.tarif.hava === "kar" ? 260 : 320, () => ({
        x: zar.sayi(),
        y: zar.sayi(),
        yakin: zar.sayi() ** 2.2,
        faz: zar.sayi(),
      }));
      s.yapraklar = dizi(26, () => ({
        x: zar.sayi(),
        y: zar.sayi(),
        tur: zar.tam(1, 2),
        don: zar.tam(1, 4),
        faz: zar.sayi(),
        r: zar.arasi(5, 11),
      }));
      s.otlar = dizi(260, () => ({
        x: zar.sayi() * s.en,
        dy: zar.arasi(0, 20) * s.b,
        h: zar.arasi(10, 40) * s.b,
        e: zar.arasi(-0.25, 0.25),
        w: zar.arasi(1, 2.3) * s.b,
        cicek: zar.sans(0.18),
      }));
      s.kuslar = dizi(9, (_, i) => {
        const sira = Math.ceil(i / 2);
        return {
          x: -sira * 0.03 + zar.arasi(-0.006, 0.006),
          y: (i % 2 ? 1 : -1) * sira * 0.013 + zar.arasi(-0.003, 0.003),
          faz: zar.sayi(),
          r: zar.arasi(0.8, 1.15),
        };
      });
    }

    function yildizlariOynat(c, s, an) {
      if (!s.tarif.karanlik) return;
      c.fillStyle = css(s.tarif.palet.isik);
      for (const y of s.yildizlar) {
        c.globalAlpha = 0.55 + 0.4 * dalga(an, y.tur, y.faz);
        c.fillRect(y.x - y.r, y.y - y.r, y.r * 2, y.r * 2);
      }
      c.globalAlpha = 1;
      for (const [bas, x, y] of [
        [0.22, 0.24, 0.12],
        [0.68, 0.6, 0.07],
      ]) {
        const p = (an - bas) / 0.07;
        if (p < 0 || p > 1) continue;
        const [px, py] = [(x + p * 0.16) * s.en, y * s.boy + p * 0.07 * s.boy];
        const iz = c.createLinearGradient(px, py, px - 110 * s.b, py - 48 * s.b);
        iz.addColorStop(0, css([255, 255, 255], Math.sin(p * Math.PI)));
        iz.addColorStop(1, css([255, 255, 255], 0));
        c.strokeStyle = iz;
        c.lineWidth = 2 * s.b;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px - 110 * s.b, py - 48 * s.b);
        c.stroke();
      }
    }

    function auroraSeridi() {
      const serit = tuvalYap(1, 128);
      const c = serit.getContext("2d");
      const gecis = c.createLinearGradient(0, 0, 0, 128);
      const [yesil, mor] = [oklchten(0.84, 0.19, 160), oklchten(0.58, 0.2, 305)];
      for (const [yer, renk, guc] of [
        [0, mor, 0],
        [0.35, mor, 0.28],
        [0.72, yesil, 0.55],
        [0.94, yesil, 0.95],
        [1, yesil, 0],
      ])
        gecis.addColorStop(yer, css(renk, guc));
      c.fillStyle = gecis;
      c.fillRect(0, 0, 1, 128);
      return serit;
    }

    function auroraOynat(c, s, an) {
      if (!s.aurora) return;
      const adim = 7 * s.b;
      c.save();
      c.globalCompositeOperation = "screen";
      for (let k = 0; k < 3; k++) {
        for (let x = 0; x < s.en; x += adim) {
          const t = x / s.en;
          const egri = dalga(an, 1, t * 1.3 + k * 0.3) * 0.055 + dalga(an, -1, t * 2.9 + k) * 0.03;
          const alt = s.ufukY * (0.56 + k * 0.13 + egri);
          const h = s.ufukY * (0.36 + 0.1 * dalga(an, 1, t * 2.1 + k * 0.6));
          const parlak =
            0.3 + 0.2 * dalga(an, 2, t * 5.3 + k * 0.4) + 0.16 * dalga(an, -3, t * 13 + k) + 0.1 * dalga(an, 1, t * 31);
          c.globalAlpha = sinirla(parlak * (0.85 - k * 0.18) * Math.sin(Math.min(1, t * 0.9 + 0.06) * Math.PI) ** 0.6);
          c.drawImage(s.aurora, x, alt - h, adim + 0.6, h);
        }
      }
      c.restore();
    }

    function suyuOynat(c, s, an) {
      const { en, boy, ufukY, b } = s;
      const h = boy - ufukY;
      const a = s.ayna.getContext("2d");
      a.drawImage(c.canvas, 0, ufukY - h, en, h, 0, 0, s.ayna.width, s.ayna.height);
      const adim = Math.max(2, 2.4 * b);
      const oran = s.ayna.height / h;
      for (let y = 0; y < h; y += adim) {
        const uzak = y / b;
        const genlik = (0.7 + uzak * 0.02) * b;
        const kayma = (dalga(an, 3, -(uzak ** 0.62) * 0.55) + dalga(an, -2, uzak ** 0.7 * 0.9) * 0.6) * genlik;
        const kaynak = sinirla(h - y * 0.95 - adim - Math.abs(kayma) * 0.5, 0, h - adim);
        c.drawImage(
          s.ayna,
          0,
          kaynak * oran,
          s.ayna.width,
          adim * oran,
          kayma - genlik * 2,
          ufukY + y,
          en + genlik * 4,
          adim + 0.7,
        );
      }
      c.drawImage(s.suOrtusu, 0, 0);
      c.fillStyle = css(s.tarif.palet.isik);
      for (const p of s.pirilti) {
        const guc = dalga(an, p.tur, p.faz);
        if (guc < 0) continue;
        const w = (4 + p.t * 34) * b * p.w;
        c.globalAlpha = guc * 0.75;
        c.fillRect(s.isikX + p.x * (16 + p.t * 105) * b - w / 2, ufukY + p.t * h * 0.96, w, (0.9 + p.t * 1.7) * b);
      }
      c.globalAlpha = 1;
    }

    function deniziOynat(c, s, an) {
      const { en, boy, ufukY, b, tarif } = s;
      const { palet } = tarif;
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        const y0 = ufukY + 26 * b + t ** 1.45 * (boy - ufukY - 90 * b);
        const genlik = (4 + t * 25) * b;
        const boyu = (95 + t * 330) * b;
        const yon = k % 2 ? 1 : -1;
        const tepe = (x) => {
          const faz = x / boyu;
          const ana = (0.5 + 0.5 * Math.sin((faz + yon * an * 2 + k * 0.37) * TAM_TUR)) ** 1.8;
          const ince = 0.22 * Math.sin((faz * 2.7 - yon * an * 3 + k) * TAM_TUR);
          return y0 - genlik * (ana + ince - dalga(an, 1, k * 0.21) * 0.3);
        };
        const yol = new Path2D();
        yol.moveTo(-5, boy);
        for (let x = -5 * b; x <= en + 6 * b; x += 6 * b) yol.lineTo(x, tepe(x));
        yol.lineTo(en + 5, boy);
        const ustRenk = karistir(palet.gok[2], palet.gok[3], 0.35 - t * 0.35);
        const gecis = c.createLinearGradient(0, y0 - genlik, 0, y0 + (70 + t * 220) * b);
        gecis.addColorStop(0, css(karistir(ustRenk, palet.gok[0], t * 0.5)));
        gecis.addColorStop(1, css(karistir(palet.gok[1], palet.yakin, 0.25 + t * 0.6)));
        c.fillStyle = gecis;
        c.fill(yol);
        const isik = c.createRadialGradient(s.isikX, y0, 0, s.isikX, y0, (150 + t * 210) * b);
        isik.addColorStop(0, css(palet.isik, 0.8));
        isik.addColorStop(1, css(palet.isik, 0.09));
        c.strokeStyle = isik;
        c.lineWidth = (1 + t * 2) * b;
        c.beginPath();
        for (let x = 0; x <= en; x += 6 * b) c.lineTo(x, tepe(x));
        c.stroke();
        dalgaciklar(c, s, an, k, tepe, y0);
        if (k === 1) gemileriOynat(c, s, an, y0);
      }
      c.fillStyle = css(palet.isik);
      for (const p of s.pirilti) {
        const guc = dalga(an, p.tur, p.faz);
        if (guc < 0.2) continue;
        c.globalAlpha = guc * 0.7;
        const w = (4 + p.t * 26) * b * p.w;
        c.fillRect(
          s.isikX + p.x * (24 + p.t * 120) * b - w / 2,
          ufukY + 8 * b + p.t * (boy - ufukY) * 0.8,
          w,
          (1 + p.t * 1.6) * b,
        );
      }
      c.globalAlpha = 1;
    }

    function dalgaciklar(c, s, an, k, tepe, y0) {
      const { en, b, tarif } = s;
      const t = k / 5;
      const acik = css(karistir(tarif.palet.gok[3], tarif.palet.isik, 0.3));
      const koyu = css(tarif.palet.yakin);
      c.lineWidth = (0.8 + t * 1.6) * b;
      for (let i = 0; i < 46 - k * 3; i++) {
        const p = s.pirilti[(i * 3 + k * 17) % s.pirilti.length];
        const x = ((p.x + 1) / 2 + (k % 2 ? -1 : 1) * dalga(an, 1, p.faz) * 0.012) * en;
        const derin = (6 + p.t * (34 + t * 95)) * b;
        const w = (10 + t * 34) * p.w * b;
        c.globalAlpha = (0.16 + 0.12 * dalga(an, p.tur, p.faz)) * (1 - p.t * 0.4);
        c.strokeStyle = i % 2 ? acik : koyu;
        c.beginPath();
        const y = tepe(x) * 0.6 + y0 * 0.4 + derin;
        c.moveTo(x - w, y + w * 0.1);
        c.quadraticCurveTo(x, y - w * 0.16, x + w, y + w * 0.08);
        c.stroke();
      }
      c.globalAlpha = 1;
    }

    function gemileriOynat(c, s, an, y) {
      nesnelerinYeri(s.tarif, "su").forEach((ad, i) => {
        const x = s.en * (s.odakX - 0.24 - i * 0.2);
        c.save();
        c.translate(x, y + (12 + i * 16 + dalga(an, 2, i * 0.3) * 5) * s.b);
        c.rotate(dalga(an, 2, 0.2 + i * 0.3) * 0.045);
        const boyu = SILUETLER[ad].boy * 120 * s.b;
        siluetBoya(c, ad, 2 * s.b * s.isikYonu, 0, boyu, css(karistir(s.koyu, s.tarif.palet.isik, 0.45)));
        siluetBoya(c, ad, 0, 0, boyu, css(karistir(s.koyu, s.tarif.palet.uzak, 0.2)));
        c.restore();
      });
    }

    function isiklariOynat(c, s, an) {
      c.save();
      c.globalCompositeOperation = "screen";
      s.isiklar.forEach(([x, y, r], i) => {
        c.globalAlpha = 0.3 + 0.07 * dalga(an, 5, i * 0.37) + 0.05 * dalga(an, 11, i * 0.61);
        c.drawImage(s.isikLekesi, x - r, y - r, r * 2, r * 2);
      });
      c.globalAlpha = 1;
      if (s.fener) fenerOynat(c, s, an, s.tarif.palet.vurgu);
      c.restore();
    }

    function fenerOynat(c, s, an, renk) {
      const [x, y] = s.fener;
      const { b } = s;
      const aci = an * 2 * TAM_TUR;
      const uzunluk = Math.cos(aci) * 620 * b;
      const guc = 0.16 + 0.3 * Math.max(0, Math.sin(aci));
      const ac = 9 * b + Math.abs(uzunluk) * 0.12;
      for (const yon of [1, -1]) {
        const uc = x + uzunluk * yon;
        const gecis = c.createLinearGradient(x, y, uc, y);
        gecis.addColorStop(0, css(renk, guc + 0.25));
        gecis.addColorStop(1, css(renk, 0));
        c.fillStyle = gecis;
        c.beginPath();
        c.moveTo(x, y - 3 * b);
        c.lineTo(uc, y - ac);
        c.lineTo(uc, y + ac);
        c.lineTo(x, y + 3 * b);
        c.fill();
      }
      c.globalAlpha = 0.5 + 0.5 * Math.max(0, Math.sin(aci));
      c.drawImage(s.isikLekesi, x - 60 * b, y - 60 * b, 120 * b, 120 * b);
      c.globalAlpha = 1;
    }

    function dumanOynat(c, s, an) {
      for (const [i, [x, y, boyu]] of s.bacalar.entries()) {
        for (let k = 0; k < 7; k++) {
          const p = (an * 2 + k / 7 + i * 0.13) % 1;
          const r = boyu * (0.07 + p * 0.32);
          c.globalAlpha = Math.sin(p * Math.PI) * 0.3;
          c.drawImage(
            s.dumanLekesi,
            x + (p * 0.75 + dalga(an, 1, p + i) * 0.1) * boyu - r,
            y - p * boyu * 1.7 - r,
            r * 2,
            r * 2,
          );
        }
      }
      c.globalAlpha = 1;
    }

    function atesOynat(c, s, an) {
      if (!s.ates) return;
      const [x, y, boyu] = s.ates;
      const { vurgu } = s.tarif.palet;
      c.save();
      c.globalCompositeOperation = "screen";
      const r = boyu * (3.1 + 0.25 * dalga(an, 7) + 0.15 * dalga(an, 13, 0.3));
      c.globalAlpha = 0.6;
      c.drawImage(s.isikLekesi, x - r, y - boyu * 0.4 - r, r * 2, r * 2);
      c.restore();
      for (const [kat, renk] of [
        [1, vurgu],
        [0.62, [255, 246, 214]],
      ]) {
        c.save();
        c.translate(x, y);
        c.transform(1, 0, dalga(an, 5, kat) * 0.12, 1 + 0.1 * dalga(an, 9, kat), 0, 0);
        siluetBoya(c, "ates", 0, 0, boyu * kat, css(renk));
        c.restore();
      }
      c.fillStyle = css(vurgu);
      for (let k = 0; k < 14; k++) {
        const p = (an * (2 + (k % 3)) + k * 0.271) % 1;
        c.globalAlpha = 1 - p;
        daire(c, x + dalga(an, 2, k * 0.37) * boyu * 0.5 * p, y - boyu * 0.6 - p * boyu * 3, (1 + (1 - p) * 1.6) * s.b);
      }
      c.globalAlpha = 1;
    }

    function ucanlariOynat(c, s, an) {
      const ucanlar = nesnelerinYeri(s.tarif, "gok");
      if (ucanlar.includes("kus") || (!s.tarif.karanlik && !ucanlar.length)) kuslariOynat(c, s, an);
      ucanlar.filter((ad) => ad !== "kus").forEach((ad, i) => suzuleniOynat(c, s, an, ad, i));
    }

    function kuslariOynat(c, s, an) {
      const { en, boy, b } = s;
      c.strokeStyle = css(karistir(s.koyu, s.tarif.palet.uzak, 0.22));
      c.lineWidth = 2.2 * b;
      c.lineCap = "round";
      for (const k of s.kuslar) {
        const x = (-0.1 + ((an + 0.35) % 1) * 1.4 + k.x) * en;
        const y = s.isikY + (0.06 + k.y + dalga(an, 1, k.faz) * 0.006) * boy;
        const kanat = (0.15 + 0.85 * dalga(an, 14, k.faz)) * 8 * b;
        const w = 13 * b * k.r;
        c.beginPath();
        c.moveTo(x - w, y - kanat);
        c.quadraticCurveTo(x - w * 0.4, y - kanat, x, y);
        c.quadraticCurveTo(x + w * 0.4, y - kanat, x + w, y - kanat);
        c.stroke();
      }
    }

    function suzuleniOynat(c, s, an, ad, i) {
      const { tarif, en, boy, b } = s;
      const adet = { balon: 3, kelebek: 5 }[ad] || 1;
      for (let k = 0; k < adet; k++) {
        const boyu = SILUETLER[ad].boy * (adet > 1 ? 62 + k * 22 : 130) * b;
        const x = en * (s.odakX - 0.18 + i * 0.2 + (k - (adet - 1) / 2) * 0.19) + dalga(an, 1, k * 0.31) * 26 * b;
        const y = s.isikY + boy * (0.1 - ((k * 7) % 3) * 0.05) + dalga(an, 1, 0.25 + k * 0.4) * 15 * b;
        c.save();
        c.translate(x, y);
        if (ad === "kelebek") c.scale(0.4 + 0.6 * Math.abs(dalga(an, 9, k * 0.23)), 1);
        if (ad === "ejderha") c.transform(1, dalga(an, 2) * 0.05, 0, 1 + dalga(an, 4) * 0.09, 0, 0);
        siluetBoya(c, ad, 2 * b * s.isikYonu, boyu / 2, boyu, css(karistir(s.koyu, tarif.palet.isik, 0.4)));
        siluetBoya(c, ad, 0, boyu / 2, boyu, css(karistir(s.koyu, tarif.palet.uzak, 0.22)));
        c.restore();
      }
    }

    function otlariOynat(c, s, an) {
      if (["col", "uzay", "sehir"].includes(s.yer)) return;
      const cicekli = s.tarif.varMi("cicek") || s.tarif.mevsim === "ilkbahar" || s.yer === "ova";
      const ruzgar = s.tarif.hava === "ruzgar" || s.tarif.hava === "firtina" ? 0.5 : 0.24;
      c.strokeStyle = css(s.koyu);
      c.lineCap = "round";
      for (const o of s.otlar) {
        const y = s.zemin(o.x) + o.dy;
        const uc = o.x + o.h * (o.e + ruzgar * dalga(an, 2, (-o.x / s.en) * 1.5 + o.e * 0.3));
        c.lineWidth = o.w;
        c.beginPath();
        c.moveTo(o.x, y);
        c.quadraticCurveTo(o.x, y - o.h * 0.6, uc, y - o.h);
        c.stroke();
        if (!cicekli || !o.cicek) continue;
        c.fillStyle = css(o.e > 0 ? s.tarif.palet.vurgu : s.tarif.palet.gok[3]);
        daire(c, uc, y - o.h, o.w * 1.9);
      }
    }

    function atesBocekleri(c, s, an) {
      if (!s.tarif.karanlik || s.tarif.hava || ["deniz", "uzay", "sehir", "col"].includes(s.yer)) return;
      c.save();
      c.globalCompositeOperation = "screen";
      for (const t of s.tozlar) {
        const x = t.x * s.en + dalga(an, t.tx, t.faz) * 34 * s.b;
        const y = s.boy * (0.64 + t.y * 0.32) + dalga(an, t.ty, t.faz2) * 20 * s.b;
        const r = t.r * 6.5 * s.b;
        c.globalAlpha = Math.max(0, dalga(an, t.tp, t.faz + t.faz2));
        c.drawImage(s.isikLekesi, x - r, y - r, r * 2, r * 2);
      }
      c.restore();
    }

    function yagisiOynat(c, s, an) {
      const { hava, mevsim } = s.tarif;
      if (hava === "kar") kariOynat(c, s, an);
      else if (hava === "yagmur" || hava === "firtina") yagmuruOynat(c, s, an);
      else if (mevsim === "sonbahar" || mevsim === "ilkbahar") yapraklariOynat(c, s, an);
      if (hava === "firtina") simsegiOynat(c, s, an);
      c.globalAlpha = 1;
    }

    function kariOynat(c, s, an) {
      c.fillStyle = "#fff";
      for (const p of s.yagis) {
        const y = ((p.y + an * (1 + Math.round(p.yakin * 2))) % 1) * (s.boy + 20 * s.b) - 10 * s.b;
        c.globalAlpha = 0.85 - p.yakin * 0.45;
        daire(c, p.x * s.en + dalga(an, 1, p.faz) * (10 + p.yakin * 30) * s.b, y, (1 + p.yakin * 5) * s.b);
      }
    }

    function yagmuruOynat(c, s, an) {
      c.strokeStyle = css(karistir(s.tarif.palet.gok[3], [255, 255, 255], 0.5));
      for (const p of s.yagis) {
        const h = (22 + p.yakin * 58) * s.b;
        const y = ((p.y + an * (9 + Math.round(p.yakin * 8))) % 1) * (s.boy + h * 2) - h;
        const x = p.x * s.en * 1.1;
        c.globalAlpha = 0.14 + p.yakin * 0.2;
        c.lineWidth = (0.7 + p.yakin) * s.b;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - h * 0.18, y + h);
        c.stroke();
      }
    }

    function yapraklariOynat(c, s, an) {
      const renkler =
        s.tarif.mevsim === "sonbahar" ? ["#d9822b", "#b8482a", "#e5a93c"] : ["#f7c9d4", "#f2a7bb", "#fff0f3"];
      for (const [i, p] of s.yapraklar.entries()) {
        const x = (((p.x + an * p.tur + dalga(an, 2, p.faz) * 0.03 + 1) % 1) * 1.1 - 0.05) * s.en;
        const y = ((p.y + an * p.tur) % 1) * (s.boy + 30 * s.b) - 15 * s.b;
        c.save();
        c.translate(x, y);
        c.rotate(dalga(an, p.don, p.faz) * 1.6);
        c.scale(1, 0.4 + 0.5 * Math.abs(dalga(an, p.don, p.faz + 0.2)));
        c.fillStyle = renkler[i % 3];
        c.beginPath();
        c.ellipse(0, 0, p.r * s.b, p.r * 0.55 * s.b, 0, 0, TAM_TUR);
        c.fill();
        c.restore();
      }
    }

    function simsegiOynat(c, s, an) {
      for (const [i, bas] of [0.31, 0.77].entries()) {
        const p = (an - bas) / 0.05;
        if (p < 0 || p > 1) continue;
        c.globalAlpha = (1 - p) * (0.6 + 0.4 * Math.cos(p * 18));
        c.fillStyle = css(s.tarif.palet.isik, 0.16);
        c.fillRect(0, 0, s.en, s.boy);
        simsekCiz(
          c,
          s.en * (0.4 + i * 0.3),
          s.ufukY * 0.2,
          s.ufukY * 0.75,
          zarKur(s.tarif.tohum + i),
          s.tarif.palet.isik,
          s.b,
        );
        c.globalAlpha = 1;
      }
    }

    function lekeYap(renk) {
      const leke = tuvalYap(128, 128);
      parilti(leke.getContext("2d"), 64, 64, 64, renk, 1);
      return leke;
    }

    function auroraVarMi(tarif, yer) {
      if (tarif.varMi("aurora")) return true;
      if (tarif.zaman !== "gece") return false;
      return tarif.hava === "kar" || (!tarif.hava && ["gol", "dag"].includes(yer));
    }

    function hazirla(en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const b = yerlesim.birim;
      const yer = tarif.yerSec(["gol", "deniz", "orman", "koy", "gol"]);
      const { palet } = tarif;
      const s = {
        en,
        boy,
        b,
        tarif,
        yer,
        odakX: yerlesim.odakX,
        ufukY: boy * (yerlesim.ufuk + (yer === "orman" ? 0.04 : 0)),
        isikX: en * yerlesim.isikX,
        isikY: boy * yerlesim.isikY,
        isikYonu: yerlesim.isikX > 0.5 ? 1 : -1,
        sulu: ["gol", "dag", "koy", "sehir"].includes(yer),
      };
      s.gok = gokKatmani(s);
      const bulutEsigi = { firtina: -0.25, yagmur: -0.2, kar: -0.05 }[tarif.hava] ?? 0.08;
      s.bulut = bulutDokusu(
        s,
        0x21,
        karistir(palet.gok[3], palet.isik, tarif.karanlik ? 0.15 : 0.6),
        karistir(palet.gok[1], palet.uzak, 0.6),
        bulutEsigi,
      );
      s.sis = bulutDokusu(
        s,
        0x22,
        karistir(palet.gok[3], palet.uzak, 0.3),
        karistir(palet.gok[3], palet.uzak, 0.6),
        -0.2,
      );
      s.arka = arkaKatman(s);
      s.orta = ortaKatman(s);
      s.on = onKatman(s);
      s.aurora = auroraVarMi(tarif, yer) ? auroraSeridi() : null;
      s.isikLekesi = lekeYap(palet.vurgu);
      s.dumanLekesi = lekeYap(karistir(palet.gok[3], [255, 255, 255], 0.3));
      if (s.sulu) {
        s.ayna = tuvalYap(en / 2, (boy - s.ufukY) / 2);
        s.suOrtusu = katmanYap(s, (c) => {
          const gecis = c.createLinearGradient(0, s.ufukY, 0, boy);
          gecis.addColorStop(0, css(palet.gok[2], 0.12));
          gecis.addColorStop(1, css(palet.yakin, 0.72));
          c.fillStyle = gecis;
          c.fillRect(0, s.ufukY, en, boy);
        });
      }
      parcaciklariKur(s);
      return (c, an) => kareCiz(c, s, an);
    }

    function kareCiz(c, s, an) {
      const { b, ufukY } = s;
      const ruzgar = { ruzgar: 2, firtina: 2.4 }[s.tarif.hava] || 1;
      const sisGucu = s.tarif.hava === "sis" ? 0.95 : s.yer === "orman" ? 0.7 : 0.42;
      c.globalAlpha = 1;
      c.drawImage(s.gok, 0, 0);
      yildizlariOynat(c, s, an);
      auroraOynat(c, s, an);
      akit(c, s.bulut, s, { y: ufukY * 0.12, kayma: 150 * b * ruzgar, guc: 0.95, an });
      ucanlariOynat(c, s, an);
      c.drawImage(s.arka, 0, 0);
      if (s.yer !== "col")
        akit(c, s.sis, s, { y: ufukY - 105 * b, kayma: 240 * b, guc: sisGucu, an, kat: (190 * b) / s.sis.h });
      c.drawImage(s.orta, 0, 0);
      dumanOynat(c, s, an);
      isiklariOynat(c, s, an);
      if (s.sulu) {
        suyuOynat(c, s, an);
        gemileriOynat(c, s, an, ufukY + 44 * b);
      }
      if (s.yer === "deniz") deniziOynat(c, s, an);
      if (s.yer === "orman")
        akit(c, s.sis, s, { y: ufukY + 20 * b, kayma: -300 * b, guc: sisGucu * 0.9, an, kat: (260 * b) / s.sis.h });
      c.drawImage(s.on, 0, 0);
      atesOynat(c, s, an);
      otlariOynat(c, s, an);
      atesBocekleri(c, s, an);
      yagisiOynat(c, s, an);
    }

    return {
      kimlik: "canli",
      ad: "Canlı",
      aciklama: "Hareket eden, videosu da inen manzara",
      sure: SURE,
      hazirla,
      ciz: (c, en, boy, tarif) => {
        hazirla(en, boy, tarif)(c, 0.12);
        kumla(c, en, boy, 0.03, tarif.tohum);
      },
    };
  })(),
);
