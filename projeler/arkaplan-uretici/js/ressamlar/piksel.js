"use strict";

RESSAMLAR.push(
  (() => {
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((d) => (d + 0.5) / 16);

    function rampaKur(renkler, adet) {
      return Array.from({ length: adet }, (_, i) => rampadan(renkler, i / (adet - 1)).map(Math.round));
    }

    function izgaraKur(W, H) {
      const veri = new Uint8ClampedArray(W * H * 4).fill(255);
      return {
        W,
        H,
        veri,
        nokta(x, y, renk) {
          if (x < 0 || y < 0 || x >= W || y >= H) return;
          const p = ((y | 0) * W + (x | 0)) * 4;
          veri[p] = renk[0];
          veri[p + 1] = renk[1];
          veri[p + 2] = renk[2];
        },
        oku(x, y) {
          const p = (Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0))) * 4;
          return [veri[p], veri[p + 1], veri[p + 2]];
        },
      };
    }

    function ton(rampa, deger, x, y) {
      const yer = sinirla(deger) * (rampa.length - 1);
      const alt = Math.floor(yer);
      const ust = yer - alt > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0;
      return rampa[Math.min(rampa.length - 1, alt + ust)];
    }

    function renkleriKur(tarif, yer) {
      const { palet } = tarif;
      const karli = tarif.hava === "kar";
      const bitki =
        { sonbahar: "#b5622a", ilkbahar: "#5f9a4a" }[tarif.mevsim] ||
        { col: "#d9a05c", uzay: "#a98a92" }[yer] ||
        "#3f7d57";
      const ortam = karistir(palet.gok[1], palet.gok[2], 0.6);
      const zemin = karistir(
        isikla(hexten(bitki), carp(palet.isik, tarif.karanlik ? 0.75 : 1.05)),
        ortam,
        tarif.karanlik ? 0.45 : 0.18,
      );
      const koyuYesil = karistir(palet.yakin, zemin, 0.28);
      return {
        gok: rampaKur(palet.gok, 9),
        uzakDag: rampaKur(
          [karistir(palet.gok[1], palet.uzak, 0.6), palet.uzak, karistir(palet.uzak, palet.isik, 0.55)],
          5,
        ),
        dag: rampaKur(
          [
            karistir(palet.yakin, palet.uzak, 0.35),
            karistir(palet.yakin, palet.uzak, 0.72),
            karistir(palet.uzak, palet.isik, 0.35),
          ],
          5,
        ),
        kar: rampaKur([karistir(palet.uzak, palet.isik, 0.35), palet.isik], 3),
        orta: rampaKur(
          karli
            ? [koyuYesil, karistir(zemin, ortam, 0.4), karistir(palet.isik, ortam, 0.25)]
            : [koyuYesil, zemin, karistir(zemin, palet.isik, 0.4)],
          5,
        ),
        on: rampaKur(
          [palet.yakin, karistir(palet.yakin, zemin, 0.3), karistir(palet.yakin, karli ? palet.isik : zemin, 0.62)],
          5,
        ),
        bulut: rampaKur([karistir(palet.gok[1], palet.uzak, 0.6), karistir(palet.gok[3], palet.isik, 0.35)], 4),
        isik: rampaKur([palet.vurgu, karistir(palet.vurgu, [255, 255, 255], 0.6)], 2),
        ay: palet.isik.map(Math.round),
        kenar: karistir(palet.uzak, palet.isik, 0.5).map(Math.round),
      };
    }

    function gokyuzu(iz, r, tarif, yer, y0, isik) {
      const zar = zarKur(tarif.tohum ^ 1);
      for (let y = 0; y < iz.H; y++) {
        for (let x = 0; x < iz.W; x++) {
          const uzaklik = Math.hypot(x - isik.x, y - isik.y) / isik.r;
          const hale = Math.exp(-uzaklik * 0.42) * (tarif.karanlik ? 0.34 : 0.4);
          iz.nokta(x, y, ton(r.gok, (y / y0) * 0.97 + hale, x, y));
        }
      }
      if (tarif.karanlik) yildizlar(iz, r, tarif, zar, y0);
      const bulutluluk =
        { kar: 0.6, yagmur: 0.9, firtina: 1, sis: 0.5 }[tarif.hava] ??
        (tarif.varMi("bulut") ? 0.8 : zar.arasi(0.25, 0.55));
      gokCismi(iz, r, tarif, isik, yer);
      bulutlar(iz, r, tarif, y0, bulutluluk, isik);
    }

    function yildizlar(iz, r, tarif, zar, y0) {
      const adet = tarif.varMi("yildiz") ? 260 : 130;
      for (let i = 0; i < adet; i++) {
        const x = Math.floor(zar.sayi() * iz.W);
        const y = Math.floor(zar.sayi() ** 1.3 * y0 * 0.85);
        const parlak = zar.sayi();
        iz.nokta(x, y, parlak > 0.6 ? r.ay : r.gok[6]);
        if (parlak < 0.95) continue;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          iz.nokta(x + dx, y + dy, r.gok[7]);
      }
    }

    function gokCismi(iz, r, tarif, isik, yer) {
      const g = gurultuKur(tarif.tohum ^ 2);
      const gezegen = yer === "uzay" || tarif.varMi("gezegen");
      const yaricap = isik.r * (gezegen ? 2.6 : 1);
      const yuzey = gezegen
        ? rampaKur([r.gok[2], r.gok[5], tarif.palet.vurgu, tarif.palet.isik], 7)
        : rampaKur([r.gok[6], tarif.palet.isik], 4);
      for (let y = -yaricap; y <= yaricap; y++) {
        for (let x = -yaricap; x <= yaricap; x++) {
          if (x * x + y * y > yaricap * yaricap) continue;
          const [px, py] = [Math.floor(isik.x + x), Math.floor(isik.y + y)];
          let deger = 1;
          if (gezegen)
            deger = 0.72 - (x * 0.6 + y * 0.42) / yaricap + g((x + y) / 24, (y - x * 0.35) / 5) * 0.28 - 0.18;
          else if (tarif.karanlik)
            deger = 1.05 - yumusakGecis(0, 0.35, katmanliGurultu(g, x / yaricap + 5, y / yaricap, 3)) * 0.55;
          iz.nokta(px, py, ton(yuzey, deger, px, py));
        }
      }
      if (!gezegen) return;
      for (let a = 0; a < TAM_TUR; a += 0.004) {
        for (const kat of [1.45, 1.53, 1.6, 1.78, 1.84]) {
          const hx = Math.cos(a) * yaricap * kat;
          const hy = Math.sin(a) * yaricap * kat * 0.24;
          const [px, py] = [isik.x + hx * 0.94 + hy * 0.34, isik.y + hy * 0.94 - hx * 0.34];
          if (Math.sin(a) < 0 && Math.hypot(px - isik.x, py - isik.y) < yaricap) continue;
          iz.nokta(Math.floor(px), Math.floor(py), kat > 1.7 ? r.gok[5] : yuzey[5]);
        }
      }
    }

    function bulutlar(iz, r, tarif, y0, miktar, isik) {
      const g = gurultuKur(tarif.tohum ^ 3);
      const yon = isik.x > iz.W / 2 ? 1 : -1;
      for (let y = 0; y < y0; y++) {
        const t = y / y0;
        const bant = Math.sin(t * Math.PI) ** 0.8 * (0.2 + t * 0.8);
        for (let x = 0; x < iz.W; x++) {
          const olcek = (1.6 - t * 0.95) * (0.55 + y0 / 300);
          const d = katmanliGurultu(g, x / (46 * olcek), y / (13 * olcek), 5);
          const ortu = d + miktar * 0.5 * bant - 0.33;
          if (ortu < 0) continue;
          const ust = katmanliGurultu(g, (x + yon * 5) / (46 * olcek), (y - 3) / (13 * olcek), 4);
          if (ortu < 0.05 && BAYER[(y & 3) * 4 + (x & 3)] > ortu * 20) continue;
          iz.nokta(x, y, ton(r.bulut, 0.4 + (d - ust) * 2.6, x, y));
        }
      }
    }

    function dagSirasi(iz, g, rampa, r, ayar) {
      const { taban, genlik, olcek, isikYonu, karSiniri, odak, pus } = ayar;
      for (let x = 0; x < iz.W; x++) {
        const tepe = Math.exp(-(((x / iz.W - odak) / 0.24) ** 2));
        const sirt = sirtGurultusu(g, x / olcek, 3.7, 4);
        const ust = Math.floor(taban - genlik * (sirt * (0.65 + tepe * 0.75) + tepe * 0.12));
        for (let y = ust; y < taban; y++) {
          const derin = y - ust;
          const a = sirtGurultusu(g, (x - 1.5 * isikYonu) / (olcek * 0.55) + 9, y / (olcek * 0.7), 4);
          const b = sirtGurultusu(g, (x + 1.5 * isikYonu) / (olcek * 0.55) + 9, y / (olcek * 0.7), 4);
          const isikli = 0.42 + (a - b) * 3.4;
          const karli = derin < karSiniri * (0.4 + sirt) + (a - 0.5) * 14;
          const sisli = pus && yumusakGecis(taban - genlik * 0.5, taban, y) * 0.75 > BAYER[(y & 3) * 4 + (x & 3)];
          iz.nokta(x, y, sisli ? pus : ton(karli ? r.kar : rampa, isikli, x, y));
        }
      }
    }

    function cam(iz, x, y, boyu, rampa, yon, zar, karli) {
      const kat = Math.max(3, Math.round(boyu / 7));
      for (let i = 0; i < boyu; i++) {
        const t = i / boyu;
        const dis = ((i / kat) % 1) * kat * 0.32;
        const yari = Math.floor(t * boyu * 0.2 + dis + zar.sayi() * 0.9);
        const py = Math.floor(y - boyu + i);
        for (let dx = -yari; dx <= yari; dx++) {
          const yan = yari ? dx / yari : 0;
          const deger = 0.22 + yan * yon * 0.42 + (1 - ((i / kat) % 1)) * 0.22;
          const karTonu = karli && (i / kat) % 1 < 0.3 && yan * yon > -0.4;
          iz.nokta(Math.floor(x) + dx, py, ton(rampa, karTonu ? 1 : deger, Math.floor(x) + dx, py));
        }
      }
      for (let i = 0; i < Math.max(1, boyu * 0.06); i++) iz.nokta(Math.floor(x), Math.floor(y) + i, rampa[0]);
    }

    function ormanSirasi(iz, g, rampa, zar, ayar) {
      const { taban, boyu, sikilik, dalga, yon, karli, sinir } = ayar;
      const zeminY = (x) => taban + g(x / 60, ayar.sira) * dalga;
      for (let x = 0; x < iz.W; x++) {
        for (let y = Math.floor(zeminY(x)); y < sinir; y++) {
          const ot = 0.35 + g(x / 9, y / 3) * 0.35 + (y - zeminY(x) < 2 ? 0.25 : 0);
          iz.nokta(x, y, ton(rampa, karli ? ot + 0.35 : ot, x, y));
        }
      }
      for (let x = -4; x < iz.W + 4; x += zar.arasi(0.5, 1.5) * sikilik) {
        if (g(x / 34, ayar.sira + 5) < ayar.seyreklik) continue;
        cam(iz, x, zeminY(x) + zar.arasi(0, 3), boyu * zar.arasi(0.6, 1.25), rampa, yon, zar, karli);
      }
      return zeminY;
    }

    function kumullar(iz, r, tarif, y0, yon) {
      const g = gurultuKur(tarif.tohum ^ 8);
      for (let katman = 0; katman < 4; katman++) {
        const taban = y0 + (iz.H - y0) * (katman / 4) ** 1.3 * 0.85;
        const sirt = (x) =>
          taban - (1 - Math.abs(g(x / (60 + katman * 34) + katman * 7, katman))) ** 2 * (16 + katman * 12) + 10;
        for (let x = 0; x < iz.W; x++) {
          const ust = Math.floor(sirt(x));
          for (let y = ust; y < iz.H; y++) {
            const kx = x + yon * (y - ust) * 0.9;
            const egim = sinirla((sirt(kx + 3) - sirt(kx - 3)) * yon * 0.7, -2, 2);
            const derin = (y - ust) / (30 + katman * 14);
            const iz2 = Math.sin(y * 1.1 + g(x / 20, y / 12) * 5) * 0.07 * katman;
            const golgeli = x * 0.55 * yon + (y - ust) * 1.1;
            const deger = 0.6 + egim * 0.17 - derin * 0.3 + iz2 + g(golgeli / 40, katman) * 0.2 - katman * 0.03;
            iz.nokta(x, y, ton(katman === 3 ? r.on : r.orta, katman === 3 ? deger * 0.8 : deger, x, y));
          }
        }
      }
    }

    function su(iz, r, tarif, y0, alt, isik) {
      const zar = zarKur(tarif.tohum ^ 11);
      const g = gurultuKur(tarif.tohum ^ 12);
      const koyu = new Map();
      const derin = r.gok[0];
      for (let y = y0; y < alt; y++) {
        const uzak = y - y0;
        const kayma = Math.round(Math.sin(uzak * 0.9 + g(uzak / 7, 1) * 6) * (0.6 + uzak * 0.045));
        for (let x = 0; x < iz.W; x++) {
          const renk = iz.oku(x + kayma, y0 - 1 - uzak * 0.92);
          const anahtar = renk.join();
          if (!koyu.has(anahtar)) koyu.set(anahtar, karistir(renk, derin, 0.36).map(Math.round));
          iz.nokta(x, y, koyu.get(anahtar));
        }
      }
      const adet = (alt - y0) * 5;
      for (let i = 0; i < adet; i++) {
        const uzak = zar.sayi() ** 0.8 * (alt - y0);
        const yayilma = 5 + uzak * 0.24;
        const isikta = zar.sans(0.55);
        const x = isikta ? isik.x + (zar.sayi() + zar.sayi() - 1) * yayilma * 1.5 : zar.sayi() * iz.W;
        const uzunluk = 1 + zar.sayi() * (2 + uzak * 0.09);
        const renk = isikta ? (zar.sans(0.5) ? r.ay : r.gok[8]) : r.gok[zar.tam(3, 6)];
        for (let k = 0; k < uzunluk; k++) iz.nokta(x + k, y0 + uzak, renk);
      }
    }

    function sehirSirasi(iz, r, zar, ayar) {
      const { taban, enAz, enCok, govde, isikli, odak } = ayar;
      for (let x = -4; x < iz.W; ) {
        const genislik = zar.tam(9, 22);
        const yakinlik = Math.exp(-(((x / iz.W - odak) / 0.35) ** 2));
        const yukseklik = Math.floor(enAz + (enCok - enAz) * (zar.sayi() ** 1.6 * 0.7 + yakinlik * 0.45));
        const ust = taban - yukseklik;
        for (let dx = 0; dx < genislik; dx++) {
          for (let y = ust; y < taban; y++) {
            const pencere = dx > 0 && dx < genislik - 1 && dx % 3 !== 0 && (y - ust) % 4 > 1 && y > ust + 2;
            const yanik = pencere && ozetle(`${Math.floor(dx / 3)},${Math.floor((y - ust) / 4)},${x}`) % 100 < isikli;
            iz.nokta(
              x + dx,
              y,
              yanik ? r.isik[y % 8 < 4 ? 0 : 1] : ton(govde, dx > genislik * 0.7 ? 0.55 : 0.25, x + dx, y),
            );
          }
        }
        if (zar.sans(0.4)) for (let k = 0; k < zar.tam(4, 11); k++) iz.nokta(x + (genislik >> 1), ust - k, govde[2]);
        x += genislik + zar.tam(-2, 2);
      }
    }

    function onZemin(iz, r, tarif, zar, taban) {
      const g = gurultuKur(tarif.tohum ^ 21);
      const zemin = (x) => Math.floor(taban + g(x / 70, 2) * 7 - Math.abs(x / iz.W - 0.42) ** 1.7 * iz.H * 0.11);
      const cicekli = tarif.varMi("cicek") || tarif.mevsim === "ilkbahar" || tarif.yer === "ova";
      for (let x = 0; x < iz.W; x++) {
        const ust = zemin(x);
        for (let y = ust; y < iz.H; y++) {
          const deger = 0.75 - (y - ust) / 16 + g(x / 6, y / 4) * 0.4;
          iz.nokta(x, y, ton(r.on, deger, x, y));
        }
        const ot = zar.tam(0, 4);
        for (let k = 1; k <= ot; k++) iz.nokta(x + (k > 2 ? 1 : 0), ust - k, r.on[Math.min(4, 1 + k)]);
        if (cicekli && zar.sans(0.14)) iz.nokta(x, ust - ot - 1, zar.sans(0.5) ? r.isik[0] : r.gok[7]);
      }
      return zemin;
    }

    function siluetBas(iz, ad, x, y, boyu, govde, kenar, pencere, yon, ters) {
      const en = Math.ceil(boyu * 1.3);
      const kucuk = tuvalYap(en, Math.ceil(boyu) + 2);
      const k = kucuk.getContext("2d", { willReadFrequently: true });
      if (pencere) delikleriBoya(k, ad, en / 2, boyu + 1, boyu, "rgb(255 0 0)", ters);
      siluetBoya(k, ad, en / 2, boyu + 1, boyu, "rgb(0 0 255)", ters);
      const veri = k.getImageData(0, 0, kucuk.width, kucuk.height).data;
      const dolu = (px, py) =>
        px >= 0 && py >= 0 && px < kucuk.width && py < kucuk.height && veri[(py * kucuk.width + px) * 4 + 3] > 120;
      for (let py = 0; py < kucuk.height; py++) {
        for (let px = 0; px < kucuk.width; px++) {
          if (!dolu(px, py)) continue;
          const delik = pencere && veri[(py * kucuk.width + px) * 4] > 140;
          const kenarda = !dolu(px + yon, py) || !dolu(px, py - 1);
          const [hx, hy] = [Math.floor(x - en / 2) + px, Math.floor(y - boyu) + py];
          iz.nokta(hx, hy, delik ? pencere : kenarda ? kenar : ton(govde, 0.3 + (px / en - 0.5) * yon * 0.7, hx, hy));
        }
      }
    }

    const ALEV = rampaKur(["#c8321a", "#f0761e", "#ffc23d", "#fff0a8"].map(hexten), 7);

    function atesBas(iz, r, x, y, boyu, yon) {
      const yaricap = boyu * 1.9;
      const orta = y - boyu * 0.35;
      for (let py = Math.floor(orta - yaricap); py < orta + yaricap; py++) {
        for (let px = Math.floor(x - yaricap); px < x + yaricap; px++) {
          const guc = 1 - Math.hypot(px - x, py - orta) / yaricap;
          if (px < 0 || py < 0 || px >= iz.W || py >= iz.H || guc * 1.1 < BAYER[(py & 3) * 4 + (px & 3)]) continue;
          iz.nokta(px, py, karistir(iz.oku(px, py), ALEV[2], 0.16 + guc * 0.3).map(Math.round));
        }
      }
      siluetBas(iz, "ates", x, y, boyu, ALEV.slice(1), ALEV[1], null, yon);
      siluetBas(iz, "ates", x, y - boyu * 0.12, boyu * 0.55, ALEV.slice(5), ALEV[5], null, yon);
      const yari = Math.round(boyu * 0.36);
      for (let dx = -yari; dx <= yari; dx++) {
        for (const egim of [0.18, -0.18]) {
          const oy = Math.round(y - boyu * 0.1 + dx * egim);
          iz.nokta(x + dx, oy, ALEV[0]);
          iz.nokta(x + dx, oy + 1, r.on[0]);
          iz.nokta(x + dx, oy + 2, r.on[0]);
        }
      }
    }

    function nesneler(iz, r, tarif, yerlesim, ayar) {
      const { y0, zemin, ortaZemin, suVar, yon } = ayar;
      const zar = zarKur(tarif.tohum ^ 31);
      const b = Math.sqrt(iz.W * iz.H) / 288;
      const X = (oran) => Math.round(oran * iz.W);
      nesnelerinYeri(tarif, "gok").forEach((ad, i) => {
        const adet = { kus: 8, kelebek: 5, balon: 3 }[ad] || 1;
        for (let k = 0; k < adet; k++) {
          const boyu = SILUETLER[ad].boy * (adet > 1 ? zar.arasi(16, 32) : 44) * b;
          const x = X(yerlesim.odakX - 0.16 + i * 0.15 + (adet > 1 ? zar.arasi(-0.25, 0.25) : 0));
          const y = iz.H * (yerlesim.isikY + 0.1 + (adet > 1 ? zar.arasi(-0.1, 0.1) : 0));
          siluetBas(iz, ad, x, y + boyu / 2, boyu, r.dag, r.dag[4], null, yon);
        }
      });
      nesnelerinYeri(tarif, "orta").forEach((ad, i) => {
        const x = X(yerlesim.odakX - 0.06 + (i % 2 ? 0.2 : -0.2) * Math.ceil(i / 2));
        siluetBas(iz, ad, x, ortaZemin(x) + 3, SILUETLER[ad].boy * 44 * b, r.dag, r.dag[4], r.isik[1], yon);
      });
      nesnelerinYeri(tarif, "su").forEach((ad, i) => {
        const y = suVar ? y0 + 13 + i * 9 : zemin(0) - 4;
        siluetBas(iz, ad, X(yerlesim.odakX - 0.2 - i * 0.2), y, SILUETLER[ad].boy * 42 * b, r.on, r.dag[4], null, yon);
      });
      nesnelerinYeri(tarif, "on").forEach((ad, i) => {
        const x = X(yerlesim.odakX - 0.06 - i * 0.18);
        if (ad === "ates") return atesBas(iz, r, x, zemin(x) + 2, 30 * b, yon);
        siluetBas(iz, ad, x, zemin(x) + 2, SILUETLER[ad].boy * 54 * b, r.on.slice(0, 2), r.kenar, null, yon);
      });
    }

    function hava(iz, r, tarif) {
      const zar = zarKur(tarif.tohum ^ 41);
      if (tarif.hava === "kar") {
        for (let i = 0; i < 420; i++) {
          const [x, y] = [zar.sayi() * iz.W, zar.sayi() * iz.H];
          iz.nokta(x, y, r.ay);
          if (zar.sans(0.18))
            for (const [dx, dy] of [
              [1, 0],
              [0, 1],
              [1, 1],
            ])
              iz.nokta(x + dx, y + dy, r.ay);
        }
      }
      if (tarif.hava === "yagmur" || tarif.hava === "firtina") {
        for (let i = 0; i < 300; i++) {
          const [x, y] = [zar.sayi() * iz.W, zar.sayi() * iz.H];
          for (let k = 0; k < zar.tam(3, 7); k++) iz.nokta(x - k / 3, y + k, r.gok[7]);
        }
      }
    }

    function sahneyiCiz(iz, tarif, yerlesim) {
      const yer = tarif.yerSec(["gol", "dag", "orman", "deniz"]);
      const r = renkleriKur(tarif, yer);
      const { W, H } = iz;
      const y0 = Math.round(yerlesim.ufuk * H * 1.03);
      const isik = {
        x: Math.round(yerlesim.isikX * W),
        y: Math.round(yerlesim.isikY * H),
        r: Math.round(Math.sqrt(W * H) * 0.042),
      };
      const yon = yerlesim.isikX > 0.5 ? 1 : -1;
      const zar = zarKur(tarif.tohum ^ 51);
      const g = gurultuKur(tarif.tohum ^ 52);
      const karli = tarif.hava === "kar";
      gokyuzu(iz, r, tarif, yer, y0, isik);

      const suVar = ["gol", "deniz", "dag", "sehir"].includes(yer);
      const birim = Math.sqrt(W * H);
      const dagli = {
        dag: 0.36,
        gol: 0.24,
        orman: 0.2,
        koy: 0.2,
        uzay: 0.2,
        ova: 0.15,
        col: 0.1,
        sehir: 0.12,
        deniz: 0.07,
      }[yer];
      const ortak = { taban: y0, isikYonu: yon, odak: yerlesim.odakX };
      dagSirasi(iz, g, r.uzakDag, r, {
        ...ortak,
        genlik: birim * dagli,
        olcek: birim * 0.3,
        karSiniri: yer === "col" ? 0 : 12,
        pus: r.gok[8],
      });
      if (["dag", "gol"].includes(yer)) {
        dagSirasi(iz, gurultuKur(tarif.tohum ^ 53), r.dag, r, {
          ...ortak,
          odak: yerlesim.odakX + 0.28,
          genlik: birim * dagli * 0.62,
          olcek: birim * 0.2,
          karSiniri: karli ? 30 : 4,
        });
      }
      let ortaZemin = () => y0 + 1;
      if (yer === "col" || yer === "uzay") kumullar(iz, r, tarif, y0, yon);
      else if (yer === "sehir") {
        sehirSirasi(iz, r, zar, {
          taban: y0,
          enAz: 14,
          enCok: birim * 0.3,
          govde: r.uzakDag,
          isikli: tarif.karanlik ? 25 : 8,
          odak: yerlesim.odakX,
        });
        sehirSirasi(iz, r, zar, {
          taban: y0,
          enAz: 8,
          enCok: birim * 0.2,
          govde: r.dag,
          isikli: tarif.karanlik ? 42 : 12,
          odak: yerlesim.odakX,
        });
      } else {
        const agacli = { orman: 0.055, gol: 0.036, dag: 0.032, koy: 0.03, ova: 0.03, deniz: 0.022 }[yer] * birim;
        const kiyi = {
          taban: y0 - 3,
          boyu: agacli,
          sikilik: 5,
          dalga: 3,
          yon,
          karli,
          sinir: suVar ? y0 : H,
          sira: 1,
          seyreklik: yer === "deniz" ? 0.15 : -0.25,
        };
        if (yer !== "deniz" && agacli) ortaZemin = ormanSirasi(iz, g, r.orta, zar, kiyi);
        if (!suVar) {
          for (let i = 1; i <= 3; i++) {
            const taban = y0 + (H - y0) * (i / 4) ** 1.2 * 0.9;
            const seyreklik = yer === "orman" ? -0.35 : 0.12;
            const yenisi = ormanSirasi(iz, g, r.orta, zar, {
              ...kiyi,
              taban,
              boyu: agacli * (1 + i * 0.7),
              sikilik: 6 + i * 4,
              dalga: 7,
              sinir: H,
              sira: i * 9,
              seyreklik,
            });
            if (i === 1) ortaZemin = yenisi;
          }
        }
      }
      if (suVar) su(iz, r, tarif, y0, H, isik);
      if (yer === "koy") {
        for (let i = 0; i < 9; i++) {
          const x = Math.round((yerlesim.odakX + zar.arasi(-0.34, 0.26)) * W);
          siluetBas(iz, "ev", x, ortaZemin(x) + zar.arasi(3, 24), 15, r.dag, r.dag[4], r.isik[1], yon, zar.sans(0.5));
        }
      }
      const zemin = onZemin(iz, r, tarif, zar, H * 0.955);
      if (!["col", "uzay", "sehir", "deniz"].includes(yer)) {
        for (let i = 0; i < 9; i++) {
          const sagda = zar.sans(0.62);
          const kenar = zar.sayi() ** 1.4 * 0.26;
          const x = (sagda ? 1 - kenar : kenar) * W;
          cam(
            iz,
            x,
            zemin(x) + 2,
            birim * zar.arasi(0.14, sagda ? 0.36 : 0.22) * (1 - kenar * 1.5),
            r.on,
            x < isik.x ? 1 : -1,
            zar,
            karli,
          );
        }
      }
      nesneler(iz, r, tarif, yerlesim, { y0, zemin, ortaZemin, suVar, yon });
      hava(iz, r, tarif);
    }

    function ciz(c, en, boy, tarif) {
      const tam = tarif.olcu;
      const kat = Math.max(2, Math.round(Math.sqrt(tam.en * tam.boy) / 300));
      const iz = izgaraKur(Math.ceil(tam.en / kat), Math.ceil(tam.boy / kat));
      sahneyiCiz(iz, tarif, yerlesimKur(tam.en, tam.boy));
      const kucuk = tuvalYap(iz.W, iz.H);
      kucuk.getContext("2d").putImageData(new ImageData(iz.veri, iz.W, iz.H), 0, 0);
      c.imageSmoothingEnabled = en < iz.W;
      c.drawImage(kucuk, 0, 0, (iz.W * kat * en) / tam.en, (iz.H * kat * boy) / tam.boy);
      c.imageSmoothingEnabled = true;
    }

    return { kimlik: "piksel", ad: "Piksel", aciklama: "Az renkli, iri noktalı piksel sanatı", ciz };
  })(),
);
