"use strict";

RESSAMLAR.push(
  (() => {
    function sahneKur(c, en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const b = yerlesim.birim;
      const gece = tarif.zaman === "gece";
      const { palet } = tarif;
      const renkli = tarif.renkler.length || tarif.bilinmeyen.length;
      const kagit = gece
        ? karistir([20, 30, 56], palet.gok[1], 0.35)
        : karistir([233, 213, 172], palet.gok[3], renkli ? 0.3 : 0.12);
      return {
        c,
        en,
        boy,
        b,
        tarif,
        gece,
        tip: yerlesim.tip,
        kagit,
        acikKagit: karistir(kagit, gece ? [52, 66, 104] : [255, 244, 214], 0.3),
        murekkep: gece ? [222, 184, 108] : karistir([64, 40, 24], palet.yakin, 0.25),
        kirmizi: gece ? [232, 150, 92] : [158, 52, 36],
        deniz: gece ? [10, 18, 40] : karistir([112, 146, 146], palet.gok[1], renkli ? 0.5 : 0.18),
        kara: gece ? [44, 58, 92] : karistir([206, 184, 122], palet.gok[2], renkli ? 0.2 : 0.05),
        cerceve: 40 * b,
        g: gurultuKur(tarif.tohum),
        zar: zarKur(tarif.tohum ^ 0x7a),
      };
    }

    function karaDegeri(s, x, y) {
      const [u, v] = [x / s.en, y / s.boy];
      const [nx, ny] = [x / (s.b * 1000), y / (s.b * 1000)];
      const egilim =
        s.tip === "bilgisayar"
          ? yumusakGecis(0.2, 0.62, u) * 0.78 - 0.48 - yumusakGecis(0.86, 1.05, u) * 0.3
          : yumusakGecis(0.2, 0.52, v) * 0.8 - 0.5 - yumusakGecis(0.84, 1.05, v) * 0.42;
      const yerEtkisi = { deniz: -0.13, gol: -0.05 }[s.tarif.yer] ?? 0.05;
      return katmanliGurultu(s.g, nx * 1.9 + 5, ny * 1.9, 6) * 1.15 + egilim + yerEtkisi;
    }

    function kagidiBoya(s) {
      const { c, en, boy, g } = s;
      c.fillStyle = css(s.kagit);
      c.fillRect(0, 0, en, boy);
      const oran = en / boy;
      yumusakKatman(c, 0, 0, en, boy, 520, (u, v) => {
        const d = karaDegeri(s, u * en, v * boy);
        const doku = 0.75 + katmanliGurultu(g, u * oran * 9, v * 9, 4) * 0.7;
        if (d < 0) return [...s.deniz, sinirla((0.26 + Math.exp(d * 9) * 0.34) * doku)];
        return [...s.kara, sinirla((0.22 + Math.exp(-d * 10) * 0.32) * doku)];
      });
      yumusakKatman(c, 0, 0, en, boy, 480, (u, v) => {
        const [x, y] = [u * oran * 3, v * 3];
        const kenar = Math.min(u * oran, (1 - u) * oran, v, 1 - v);
        const yanik = Math.exp(-kenar * 13 + katmanliGurultu(g, x * 2 + 9, y * 2, 5) * 2.2) * 0.75;
        const leke = yumusakGecis(0.1, 0.5, katmanliGurultu(g, x * 0.9 + 30, y * 0.9, 6)) * 0.26;
        const lif = Math.abs(g(x * 60, y * 9)) * 0.045;
        return [...(s.gece ? [3, 6, 18] : [96, 54, 22]), sinirla(yanik + leke + lif) * 0.85];
      });
      katIzleri(s);
    }

    function katIzleri(s) {
      const { c, en, boy, b } = s;
      const dikey = s.tip === "bilgisayar" ? [0.25, 0.5, 0.75] : [0.5];
      const yatay = s.tip === "bilgisayar" ? [0.5] : [0.25, 0.5, 0.75];
      for (const [oranlar, x1, y1, w, h] of [
        [dikey, 1, 0, 9 * b, boy],
        [yatay, 0, 1, en, 9 * b],
      ]) {
        for (const oran of oranlar) {
          const [px, py] = [x1 * oran * en, y1 * oran * boy];
          const gecis = c.createLinearGradient(px, py, px + (x1 ? w : 0), py + (y1 ? h : 0));
          gecis.addColorStop(0, "rgb(40 20 5 / 0)");
          gecis.addColorStop(0.48, "rgb(40 20 5 / 0.22)");
          gecis.addColorStop(0.52, "rgb(255 250 230 / 0.22)");
          gecis.addColorStop(1, "rgb(255 250 230 / 0)");
          c.fillStyle = gecis;
          c.fillRect(px, py, w, h);
        }
      }
    }

    function kiyiCizgileri(s) {
      const { c, en, boy, b } = s;
      const adim = 5 * b;
      const [sutun, satir] = [Math.ceil(en / adim) + 1, Math.ceil(boy / adim) + 1];
      const d = new Float32Array(sutun * satir);
      for (let j = 0; j < satir; j++)
        for (let i = 0; i < sutun; i++) d[j * sutun + i] = karaDegeri(s, i * adim, j * adim);
      s.harita = { d, sutun, satir, adim };
      for (const [seviye, kalinlik, guc] of [
        [-0.13, 0.7, 0.28],
        [-0.085, 0.8, 0.4],
        [-0.045, 1, 0.55],
        [0, 2.7, 0.95],
      ]) {
        c.strokeStyle = css(s.murekkep, guc);
        c.lineWidth = kalinlik * b;
        c.lineCap = "round";
        c.beginPath();
        for (let j = 0; j < satir - 1; j++) {
          for (let i = 0; i < sutun - 1; i++) {
            const k = j * sutun + i;
            const kose = [d[k], d[k + 1], d[k + sutun + 1], d[k + sutun]].map((deger) => deger - seviye);
            const kesisim = [];
            for (let n = 0; n < 4; n++) {
              const [p, q] = [kose[n], kose[(n + 1) % 4]];
              if (p < 0 === q < 0) continue;
              const t = p / (p - q);
              kesisim.push(
                [
                  [i + t, j],
                  [i + 1, j + t],
                  [i + 1 - t, j + 1],
                  [i, j + 1 - t],
                ][n],
              );
            }
            for (let n = 0; n + 1 < kesisim.length; n += 2) {
              c.moveTo(kesisim[n][0] * adim, kesisim[n][1] * adim);
              c.lineTo(kesisim[n + 1][0] * adim, kesisim[n + 1][1] * adim);
            }
          }
        }
        c.stroke();
      }
    }

    function deger(s, x, y) {
      const { d, sutun, satir, adim } = s.harita;
      const i = sinirla(Math.round(x / adim), 0, sutun - 1);
      const j = sinirla(Math.round(y / adim), 0, satir - 1);
      return d[j * sutun + i];
    }

    function cizgi(s, noktalar, kalinlik = 1.4, renk = s.murekkep, guc = 0.9) {
      const { c, b, zar } = s;
      c.lineJoin = "round";
      c.lineCap = "round";
      for (let k = 0; k < 2; k++) {
        c.strokeStyle = css(renk, guc * (k ? 0.45 : 1));
        c.lineWidth = kalinlik * b * (k ? 0.6 : 1);
        c.beginPath();
        for (const [x, y] of noktalar)
          c.lineTo(x + (k ? zar.arasi(-0.8, 0.8) * b : 0), y + (k ? zar.arasi(-0.8, 0.8) * b : 0));
        c.stroke();
      }
    }

    function doldur(s, noktalar, renk) {
      s.c.fillStyle = css(renk);
      s.c.beginPath();
      noktalar.forEach(([x, y]) => s.c.lineTo(x, y));
      s.c.fill();
    }

    const CIZIMLER = {
      dag(s, x, y, h) {
        const { zar } = s;
        const kol = (yon, n) =>
          Array.from({ length: n + 1 }, (_, i) => {
            const t = i / n;
            return [
              x + yon * h * 0.62 * t ** 1.12 + (i && i < n ? zar.arasi(-0.03, 0.03) * h : 0),
              y - h * (1 - t) + (i && i < n ? zar.arasi(-0.04, 0.04) * h : 0),
            ];
          });
        const [sol, sag] = [kol(-1, 6), kol(1, 7)];
        doldur(s, [...sol].reverse().concat(sag), s.acikKagit);
        const sirt = Array.from({ length: 7 }, (_, i) => [
          x + (i % 2 ? 0.07 : -0.02) * h + i * h * 0.022,
          y - h * (1 - (i / 6) * 0.86),
        ]);
        for (let i = 1; i < 15; i++) {
          const t = i / 15;
          const a = [x + h * 0.62 * t ** 1.12, y - h * (1 - t)];
          const sinir = x + h * (0.05 + t * 0.13);
          const uzunluk = Math.min(a[0] - sinir, h * zar.arasi(0.14, 0.34));
          if (uzunluk > 0) cizgi(s, [a, [a[0] - uzunluk, a[1] + uzunluk * 0.72]], 0.9, s.murekkep, 0.7);
        }
        cizgi(s, sirt, 1);
        cizgi(s, sol, 1.7);
        cizgi(s, sag, 1.7);
        for (let i = 0; i < 3; i++)
          cizgi(
            s,
            [
              [x - h * (0.16 + i * 0.12), y - h * (0.5 - i * 0.15)],
              [x - h * (0.2 + i * 0.13), y - h * (0.38 - i * 0.14)],
            ],
            0.8,
            s.murekkep,
            0.5,
          );
      },
      agac(s, x, y, h) {
        const { zar, c, b } = s;
        const r = h * 0.34;
        cizgi(
          s,
          [
            [x, y],
            [x, y - h * 0.4],
          ],
          1.6,
        );
        const tac = Array.from({ length: 22 }, (_, i) => {
          const a = (i / 21) * TAM_TUR;
          const kat = 1 + (i % 3 === 0 ? 0.16 : -0.04) + zar.arasi(-0.04, 0.04);
          return [x + Math.cos(a) * r * kat, y - h * 0.66 + Math.sin(a) * r * 1.05 * kat];
        });
        doldur(s, tac, karistir(s.acikKagit, s.gece ? s.murekkep : [120, 140, 84], 0.28));
        cizgi(s, tac, 1.2);
        c.strokeStyle = css(s.murekkep, 0.6);
        c.lineWidth = 0.9 * b;
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.arc(x + r * 0.1, y - h * 0.66, r * (0.35 + i * 0.13), -0.5, 1.1);
          c.stroke();
        }
      },
      cam(s, x, y, h) {
        const govde = [
          [x, y - h],
          [x - h * 0.2, y - h * 0.12],
          [x + h * 0.2, y - h * 0.12],
        ];
        doldur(s, govde, karistir(s.acikKagit, s.gece ? s.murekkep : [84, 112, 84], 0.32));
        cizgi(s, [...govde, govde[0]], 1.1);
        cizgi(
          s,
          [
            [x, y - h * 0.12],
            [x, y],
          ],
          1.6,
        );
        for (let i = 1; i < 7; i++) {
          const t = i / 7;
          cizgi(
            s,
            [
              [x + h * 0.01, y - h * (1 - t * 0.8)],
              [x + h * 0.19 * t, y - h * (0.94 - t * 0.82)],
            ],
            0.9,
            s.murekkep,
            0.75,
          );
        }
      },
      ev(s, x, y, h) {
        const [w, d] = [h * 0.5, h * 0.42];
        doldur(
          s,
          [
            [x - w, y],
            [x - w, y - d],
            [x + w, y - d],
            [x + w, y],
          ],
          s.acikKagit,
        );
        doldur(
          s,
          [
            [x - w * 1.12, y - d],
            [x - w * 0.5, y - h],
            [x + w * 0.62, y - h],
            [x + w * 1.12, y - d],
          ],
          karistir(s.kirmizi, s.kagit, 0.35),
        );
        cizgi(
          s,
          [
            [x - w, y - d],
            [x - w, y],
            [x + w, y],
            [x + w, y - d],
          ],
          1.2,
        );
        cizgi(
          s,
          [
            [x - w * 1.12, y - d],
            [x - w * 0.5, y - h],
            [x + w * 0.62, y - h],
            [x + w * 1.12, y - d],
            [x - w * 1.12, y - d],
          ],
          1.2,
        );
        doldur(
          s,
          [
            [x - w * 0.15, y],
            [x - w * 0.15, y - d * 0.6],
            [x + w * 0.15, y - d * 0.6],
            [x + w * 0.15, y],
          ],
          s.murekkep,
        );
      },
      kumul(s, x, y, h) {
        const yay = (dx, kat) =>
          Array.from({ length: 13 }, (_, i) => [
            x + dx + (i / 12 - 0.5) * h * 1.7 * kat,
            y - Math.sin((i / 12) * Math.PI) ** 1.4 * h * 0.36 * kat,
          ]);
        cizgi(s, yay(0, 1), 1.3);
        cizgi(s, yay(h * 0.55, 0.6), 1);
        s.c.fillStyle = css(s.murekkep, 0.55);
        for (let i = 0; i < 26; i++)
          daire(s.c, x + s.zar.arasi(0, 0.75) * h, y - s.zar.sayi() ** 2 * h * 0.26, 0.9 * s.b);
      },
      palmiye: (s, x, y, h) => muhur(s, "palmiye", x, y, h),
      kaktus: (s, x, y, h) => muhur(s, "kaktus", x, y, h * 0.8),
    };

    function muhur(s, ad, x, y, boyu, ters = false) {
      const { c, b } = s;
      siluetle(
        c,
        ad,
        x,
        y,
        boyu,
        (yol, olcek) => {
          c.fillStyle = css(s.acikKagit);
          c.fill(yol, "nonzero");
          c.fillStyle = css(s.murekkep, 0.13);
          c.fill(yol, "evenodd");
          c.save();
          c.clip(yol, "evenodd");
          c.lineWidth = (0.9 * b) / olcek;
          const aralik = (4.6 * b) / olcek;
          for (const [bas, guc] of [
            [40, 0.55],
            [66, 0.75],
          ]) {
            c.strokeStyle = css(s.murekkep, guc);
            c.beginPath();
            for (let k = bas; k < 230; k += aralik) {
              c.moveTo(k + (bas > 50 ? aralik / 2 : 0), 0);
              c.lineTo(k - 60 + (bas > 50 ? aralik / 2 : 0), 100);
            }
            c.stroke();
          }
          c.restore();
          c.lineJoin = "round";
          c.strokeStyle = css(s.murekkep);
          c.lineWidth = (2 * b) / olcek;
          c.stroke(yol);
        },
        ters,
      );
    }

    const DAGILIM = {
      dag: { dag: 0.68, cam: 0.24, ev: 0.03 },
      orman: { agac: 0.42, cam: 0.42, dag: 0.1, ev: 0.03 },
      col: { kumul: 0.62, palmiye: 0.13, kaktus: 0.08, dag: 0.1 },
      sehir: { ev: 0.62, agac: 0.16, dag: 0.12 },
      koy: { ev: 0.34, agac: 0.4, dag: 0.12 },
      ova: { agac: 0.4, kumul: 0.1, ev: 0.12, dag: 0.14 },
      genel: { dag: 0.36, agac: 0.24, cam: 0.2, ev: 0.12 },
    };
    const BOYLAR = { dag: 96, agac: 48, cam: 54, ev: 40, kumul: 62, palmiye: 74, kaktus: 62 };

    function karayiDoldur(s, dolu) {
      const { zar, en, boy, b, g } = s;
      const dagilim = DAGILIM[s.tarif.yer] || DAGILIM.genel;
      const yerlesen = [];
      const ortusur = (d, x, y, h) =>
        Math.abs(d.x - x) < d.r + h * 0.5 && y > d.y - d.r * 2.05 && y - h < d.y + d.r * 0.3;
      for (let i = 0; i < 2200; i++) {
        const x = zar.arasi(s.cerceve * 1.6, en - s.cerceve * 1.6);
        const y = zar.arasi(s.cerceve * 3, boy - s.cerceve * 1.7);
        if (g(x / (150 * b) + 70, y / (150 * b)) < -0.16) continue;
        let pay = sinirla(g(x / (260 * b), y / (260 * b)) * 0.75 + 0.5 + zar.arasi(-0.16, 0.16), 0, 0.999);
        const tur = Object.keys(dagilim).find((ad) => (pay -= dagilim[ad]) < 0);
        if (!tur) continue;
        const h = BOYLAR[tur] * zar.arasi(0.75, 1.3) * b;
        if (deger(s, x, y) < 0.035 || deger(s, x - h * 0.6, y) < 0 || deger(s, x + h * 0.6, y) < 0) continue;
        if (x - h * 0.7 < s.cerceve || x + h * 0.7 > en - s.cerceve || y - h < s.cerceve) continue;
        const sik = { dag: 1.02, kumul: 1.15, ev: 1.25 }[tur] || 0.86;
        if (dolu.some((d) => ortusur(d, x, y, h))) continue;
        if (yerlesen.some((d) => Math.hypot(d.x - x, (d.y - y) * 1.8) < (d.h + h) * 0.5 * sik)) continue;
        yerlesen.push({ x, y, h, tur });
      }
      return yerlesen;
    }

    function ruzgarGulu(s, x, y, r) {
      const { c, en, boy, b } = s;
      c.strokeStyle = css(s.murekkep, 0.2);
      c.lineWidth = 0.9 * b;
      c.beginPath();
      for (let i = 0; i < 32; i++) {
        const a = (i * TAM_TUR) / 32;
        c.moveTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05);
        c.lineTo(x + Math.cos(a) * (en + boy), y + Math.sin(a) * (en + boy));
      }
      c.stroke();
      c.fillStyle = css(s.acikKagit, 0.7);
      daire(c, x, y, r);
      c.strokeStyle = css(s.murekkep, 0.9);
      for (const [oran, kalinlik] of [
        [1, 2],
        [0.94, 0.9],
        [0.62, 0.9],
        [0.2, 1.4],
      ]) {
        c.lineWidth = kalinlik * b;
        c.beginPath();
        c.arc(x, y, r * oran, 0, TAM_TUR);
        c.stroke();
      }
      for (let i = 0; i < 72; i++) {
        const a = (i * TAM_TUR) / 72;
        const ic = i % 6 ? 0.94 : 0.88;
        cizgi(
          s,
          [
            [x + Math.cos(a) * r * ic, y + Math.sin(a) * r * ic],
            [x + Math.cos(a) * r, y + Math.sin(a) * r],
          ],
          0.8,
        );
      }
      for (const [adet, kayma, uzun, genis] of [
        [8, Math.PI / 8, 0.6, 0.1],
        [4, Math.PI / 4, 0.82, 0.14],
        [4, 0, 1.12, 0.17],
      ]) {
        for (let i = 0; i < adet; i++) {
          const a = kayma + (i * TAM_TUR) / adet - Math.PI / 2;
          const uc = [x + Math.cos(a) * r * uzun, y + Math.sin(a) * r * uzun];
          for (const yan of [-1, 1]) {
            const omuz = [
              x + Math.cos(a + (yan * Math.PI) / 4) * r * genis,
              y + Math.sin(a + (yan * Math.PI) / 4) * r * genis,
            ];
            doldur(s, [[x, y], omuz, uc], yan > 0 ? (uzun > 1 ? s.kirmizi : s.murekkep) : s.acikKagit);
            cizgi(s, [[x, y], omuz, uc, [x, y]], 0.9);
          }
        }
      }
    }

    function dalgalar(s, dolu) {
      const { zar, en, boy, b } = s;
      for (let i = 0; i < 520; i++) {
        const x = zar.arasi(s.cerceve * 1.4, en - s.cerceve * 1.4);
        const y = zar.arasi(s.cerceve * 1.4, boy - s.cerceve * 1.4);
        if (deger(s, x, y) > -0.17 || dolu.some((d) => Math.hypot(d.x - x, d.y - d.r * 0.6 - y) < d.r * 1.3)) continue;
        const w = zar.arasi(7, 13) * b;
        const yay = Array.from({ length: 9 }, (_, k) => [
          x + (k / 4 - 1) * w,
          y - Math.abs(Math.sin((k / 4) * Math.PI)) * w * 0.32,
        ]);
        cizgi(s, yay, 0.9, s.murekkep, 0.42);
      }
    }

    function kiyiTaramasi(s) {
      const { c, zar, en, boy, b } = s;
      c.fillStyle = css(s.murekkep, 0.5);
      for (let i = 0; i < 9000; i++) {
        const [x, y] = [zar.sayi() * en, zar.sayi() * boy];
        const d = deger(s, x, y);
        if (d > 0 && d < 0.05 * zar.sayi()) daire(c, x, y, zar.arasi(0.5, 1.1) * b);
        else if (d < 0 && d > -0.07 * zar.sayi()) c.fillRect(x, y, zar.arasi(5, 13) * b, 0.8 * b);
      }
    }

    function noktaBul(s, [x0, y0, x1, y1], enAz, enCok, dolu, r) {
      let secilen = null;
      for (let i = 0; i < 500; i++) {
        const x = s.zar.arasi(x0, x1) * s.en;
        const y = s.zar.arasi(y0, y1) * s.boy;
        const kenarda =
          x < s.cerceve + r || x > s.en - s.cerceve - r || y - r * 1.7 < s.cerceve || y > s.boy - s.cerceve * 1.4;
        if (kenarda || dolu.some((d) => Math.hypot(d.x - x, d.y - y) < (d.r + r) * 1.15)) continue;
        const uygun = [deger(s, x, y), deger(s, x - r, y), deger(s, x + r, y), deger(s, x, y - r)].every(
          (d) => d > enAz && d < enCok,
        );
        secilen = [x, y];
        if (uygun) return secilen;
      }
      return secilen;
    }

    function rota(s, [x1, y1], [x2, y2]) {
      const { c, b } = s;
      c.save();
      c.strokeStyle = css(s.kirmizi, 0.9);
      c.lineWidth = 2.6 * b;
      c.setLineDash([11 * b, 9 * b]);
      c.beginPath();
      c.moveTo(x1, y1);
      c.bezierCurveTo(x1 + (x2 - x1) * 0.1, y1 + (y2 - y1) * 0.7, x2 - (x2 - x1) * 0.5, y2 + 90 * b, x2, y2);
      c.stroke();
      c.restore();
      for (const yan of [-1, 1])
        cizgi(
          s,
          [
            [x2 - 11 * b, y2 - 11 * b * yan],
            [x2 + 11 * b, y2 + 11 * b * yan],
          ],
          4,
          s.kirmizi,
        );
    }

    function cerceveCiz(s) {
      const { c, en, boy, b } = s;
      const m = s.cerceve * 0.5;
      const kalin = 11 * b;
      c.strokeStyle = css(s.murekkep, 0.9);
      for (const [ic, w] of [
        [0, 2.2],
        [kalin, 1],
        [kalin + 6 * b, 1.6],
      ]) {
        c.lineWidth = w * b;
        c.strokeRect(m + ic, m + ic, en - (m + ic) * 2, boy - (m + ic) * 2);
      }
      c.fillStyle = css(s.murekkep, 0.88);
      const yatay = Math.round((en - m * 2) / (56 * b) / 2) * 2 + 1;
      const dikey = Math.round((boy - m * 2) / (56 * b) / 2) * 2 + 1;
      for (let i = 0; i < yatay; i += 2) {
        const w = (en - m * 2) / yatay;
        c.fillRect(m + i * w, m, w, kalin);
        c.fillRect(m + i * w, boy - m - kalin, w, kalin);
      }
      for (let i = 0; i < dikey; i += 2) {
        const h = (boy - m * 2) / dikey;
        c.fillRect(m, m + i * h, kalin, h);
        c.fillRect(en - m - kalin, m + i * h, kalin, h);
      }
    }

    function ciz(c, en, boy, tarif) {
      const s = sahneKur(c, en, boy, tarif);
      const { b } = s;
      const genis = s.tip === "bilgisayar";
      kagidiBoya(s);
      kiyiCizgileri(s);
      kiyiTaramasi(s);

      const dolu = [];
      const gulR = (genis ? 105 : 118) * b;
      const gul = genis ? [en * 0.17, boy * 0.33] : [en * 0.3, boy * 0.21];
      ruzgarGulu(s, gul[0], gul[1], gulR);
      dolu.push({ x: gul[0], y: gul[1] + gulR, r: gulR * 1.1 });

      const yapilar = nesnelerinYeri(tarif, "orta").filter((ad) => !["agac", "cam"].includes(ad));
      if (!yapilar.length)
        yapilar.push({ sehir: "cami", col: "piramit", koy: "degirmen", deniz: "fener" }[tarif.yer] || "kale");
      const karaBolgesi = genis ? [0.46, 0.3, 0.94, 0.9] : [0.1, 0.42, 0.9, 0.86];
      const denizBolgesi = genis ? [0.04, 0.45, 0.6, 0.95] : [0.08, 0.12, 0.92, 0.95];
      const buyukler = [];
      const ekle = (ad, bolge, enAz, enCok, boyu) => {
        const r = boyu * 0.5;
        const nokta = noktaBul(s, bolge, enAz, enCok, dolu, r);
        if (!nokta) return null;
        dolu.push({ x: nokta[0], y: nokta[1], r });
        buyukler.push({ ad, x: nokta[0], y: nokta[1], h: boyu, ana: true });
        return nokta;
      };
      const hedef = yapilar.map((ad) => ekle(ad, karaBolgesi, 0.06, 9, Math.min(1.35, SILUETLER[ad].boy) * 165 * b))[0];
      nesnelerinYeri(tarif, "on").forEach((ad) => ekle(ad, karaBolgesi, 0.02, 9, SILUETLER[ad].boy * 165 * b));
      const denizdekiler = nesnelerinYeri(tarif, "su");
      if (!denizdekiler.includes("gemi")) denizdekiler.push("gemi");
      if (tarif.yer === "deniz") denizdekiler.push("gemi", "balina");
      const gemi = denizdekiler.map((ad) => ekle(ad, denizBolgesi, -9, -0.03, SILUETLER[ad].boy * 100 * b))[0];
      nesnelerinYeri(tarif, "gok").forEach((ad) =>
        ekle(
          ad,
          genis ? [0.28, 0.1, 0.94, 0.9] : [0.1, 0.3, 0.9, 0.9],
          -9,
          9,
          Math.max(0.6, SILUETLER[ad].boy) * 130 * b,
        ),
      );

      dalgalar(s, dolu);
      const cizilecek = [...karayiDoldur(s, dolu), ...buyukler].sort((p, q) => p.y - q.y);
      for (const n of cizilecek)
        n.ana ? muhur(s, n.ad, n.x, n.y, n.h, s.zar.sans(0.4)) : CIZIMLER[n.tur](s, n.x, n.y, n.h);
      if (hedef && gemi) rota(s, [gemi[0] + 30 * b, gemi[1] + 12 * b], [hedef[0] - 8 * b, hedef[1] + 24 * b]);
      cerceveCiz(s);
      havaCiz(c, en, boy, { ...tarif, hava: tarif.hava === "kar" && s.gece ? "kar" : null }, b * 0.6);
      kumla(c, en, boy, 0.06, tarif.tohum);
    }

    return { kimlik: "tarihi", ad: "Tarihi", aciklama: "Eskimiş parşömende mürekkep harita", ciz };
  })(),
);
