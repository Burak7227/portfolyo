"use strict";

RESSAMLAR.push(
  (() => {
    const TUR = {};
    const TUR_ADLARI =
      "cimen cimen2 toprak tas tas2 kum kum2 su yaprak yaprak2 govde kar ahsap duvar duvar2 cati cati2 cam_isik kapi yol lav altin yelken bulut kizil koyu".split(
        " ",
      );
    TUR_ADLARI.forEach((ad, i) => (TUR[ad] = i + 1));
    const ISIKLI = new Set([TUR.cam_isik, TUR.lav]);

    function renkleriKur(tarif) {
      const { palet } = tarif;
      const renkli = tarif.renkler.length || tarif.bilinmeyen.length;
      const ton = (hex) => (renkli ? karistir(hexten(hex), palet.gok[2], 0.28) : hexten(hex));
      const mevsim = {
        sonbahar: ["#c98a3a", "#b87430", "#d9762e", "#b8482a"],
        ilkbahar: ["#8cc152", "#7ab648", "#f0a8b8", "#e58ba4"],
      }[tarif.mevsim];
      const [c1, c2, y1, y2] = mevsim || ["#7db84f", "#6da845", "#3f8a4d", "#2f7547"];
      const renkler = {
        cimen: ton(c1),
        cimen2: ton(c2),
        toprak: ton("#8a5d3b"),
        tas: ton("#8f8f9c"),
        tas2: ton("#777786"),
        kum: ton("#f4c98a"),
        kum2: ton("#e6b571"),
        su: karistir(hexten("#4fb4e6"), palet.gok[1], 0.22),
        yaprak: ton(y1),
        yaprak2: ton(y2),
        govde: ton("#6b4630"),
        kar: hexten("#f2f7ff"),
        ahsap: ton("#a9764a"),
        duvar: ton("#d9cdb8"),
        duvar2: ton("#b9ab98"),
        cati: ton("#b5473a"),
        cati2: ton("#3f5d8c"),
        cam_isik: palet.vurgu,
        kapi: ton("#4c3324"),
        yol: ton("#c9b08a"),
        lav: [255, 122, 40],
        altin: hexten("#f0b93f"),
        yelken: hexten("#f3e7cf"),
        bulut: karistir(palet.isik, palet.gok[3], 0.35),
        kizil: ton("#b0383a"),
        koyu: ton("#4a4658"),
      };
      return [null, ...TUR_ADLARI.map((ad) => renkler[ad])];
    }

    function dunyaKur(N, Y) {
      const kupler = new Uint8Array(N * N * Y);
      return {
        N,
        Y,
        kupler,
        al: (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= N || y >= Y || z >= N ? 0 : kupler[(y * N + z) * N + x]),
        koy(x, y, z, tur) {
          if (x >= 0 && y >= 0 && z >= 0 && x < N && y < Y && z < N) kupler[(y * N + z) * N + x] = tur;
        },
      };
    }

    function kutu(d, x, y, z, en, boy, der, tur) {
      for (let i = 0; i < en; i++)
        for (let j = 0; j < boy; j++)
          for (let k = 0; k < der; k++) d.koy(x + i, y + j, z + k, typeof tur === "function" ? tur(i, j, k) : tur);
    }

    function yuzey(d, x, z) {
      for (let y = d.Y - 1; y >= 0; y--) if (d.al(x, y, z)) return y + 1;
      return 0;
    }

    function adaKur(d, taban, tarif, yer, tohum) {
      const g = gurultuKur(tohum);
      const { N } = d;
      const karli = tarif.hava === "kar";
      const orta = (N - 1) / 2;
      d.suY = taban + 1;
      for (let z = 0; z < N; z++) {
        for (let x = 0; x < N; x++) {
          const uzaklik = Math.hypot(x - orta, z - orta) / orta + g(x / 9, z / 9) * 0.16;
          if (uzaklik > 0.97) continue;
          const h = araziYuksekligi(g, x, z, N, yer, uzaklik);
          const ust = taban + Math.round(h);
          const derinlik = (1 - uzaklik) ** 0.75 * N * 0.34 + Math.abs(g(x / 3.2, z / 3.2)) * 7 * (1 - uzaklik);
          const sulu = ust < d.suY;
          for (let y = Math.max(0, Math.round(taban - derinlik)); y <= Math.max(ust, sulu ? d.suY : 0); y++) {
            const kayalik = y < taban - 3 || (yer === "dag" && y > taban + 5) || yer === "uzay";
            let tur = kayalik ? (g(x / 4 + y, z / 4) > 0 ? TUR.tas : TUR.tas2) : yer === "col" ? TUR.kum2 : TUR.toprak;
            if (y > ust) tur = TUR.su;
            else if (y >= ust - (yer === "dag" ? 0 : 1)) tur = ustTur(g, x, y, z, yer, ust - taban, karli, sulu);
            d.koy(x, y, z, tur);
          }
        }
      }
    }

    function araziYuksekligi(g, x, z, N, yer, uzaklik) {
      const dalga = katmanliGurultu(g, x / 16, z / 16, 3);
      const kenar = yumusakGecis(1, 0.6, uzaklik);
      switch (yer) {
        case "dag": {
          const tepe = Math.exp(-(((x - N * 0.36) / (N * 0.2)) ** 2) - ((z - N * 0.34) / (N * 0.2)) ** 2);
          return 2.5 + dalga * 4 * kenar + tepe * (N * 0.36 + sirtGurultusu(g, x / 13, z / 13, 3) * N * 0.24);
        }
        case "deniz":
          return -1.5 + yumusakGecis(0.52, 0.18, Math.hypot(x - N * 0.34, z - N * 0.35) / N + dalga * 0.12) * 5.5;
        case "gol":
          return 2.6 + dalga * 4 - yumusakGecis(0.26, 0.1, Math.hypot(x - N * 0.6, z - N * 0.6) / N + dalga * 0.08) * 5;
        case "col":
          return (
            2.5 +
            (1 - Math.abs(g(x / 15, z / 11))) ** 2 * 5 * kenar -
            yumusakGecis(0.13, 0.06, Math.hypot(x - N * 0.66, z - N * 0.6) / N) * 7
          );
        case "uzay":
          return (
            3 + dalga * 4 * kenar - yumusakGecis(0.13, 0.06, Math.abs(Math.hypot(x - N * 0.62, z - N * 0.62) / N)) * 3
          );
        case "sehir":
          return 2;
        default:
          return 2.6 + Math.round(dalga * 3.4) * kenar * 1.6;
      }
    }

    function ustTur(g, x, y, z, yer, h, karli, sulu) {
      const benek = g(x / 2.1, z / 2.1) > 0.1;
      if (yer === "col" || sulu || (yer === "deniz" && h < 3) || (yer === "gol" && h < 2))
        return benek ? TUR.kum : TUR.kum2;
      if (yer === "uzay") return benek ? TUR.tas : TUR.tas2;
      if (yer === "sehir") return x % 13 < 3 || z % 13 < 3 ? TUR.koyu : benek ? TUR.duvar2 : TUR.tas;
      if (yer === "dag" && h > 15 + g(x / 3, z / 3) * 4) return TUR.kar;
      if (yer === "dag" && h > 7) return karli && benek ? TUR.kar : benek ? TUR.tas : TUR.tas2;
      if (karli) return TUR.kar;
      return benek ? TUR.cimen : TUR.cimen2;
    }

    function camKoy(d, x, z, boyu, karli) {
      const y = yuzey(d, x, z);
      kutu(d, x, y, z, 1, 2, 1, TUR.govde);
      for (let j = 0; j < boyu; j++) {
        const r = ((boyu - j) / boyu) * 2.7 * (j % 2 ? 0.72 : 1) + 0.2;
        for (let i = -3; i <= 3; i++)
          for (let k = -3; k <= 3; k++) {
            if (Math.hypot(i, k) > r) continue;
            d.koy(
              x + i,
              y + 2 + j,
              z + k,
              karli && j % 2 === 0 && Math.hypot(i, k) > r - 1.1 ? TUR.kar : (i + j + k) % 3 ? TUR.yaprak2 : TUR.yaprak,
            );
          }
      }
    }

    function agacKoy(d, x, z, zar) {
      const y = yuzey(d, x, z);
      const h = zar.tam(3, 5);
      const r = zar.arasi(2.3, 3.4);
      kutu(d, x, y, z, 1, h + 1, 1, TUR.govde);
      for (let i = -4; i <= 4; i++)
        for (let j = -4; j <= 4; j++)
          for (let k = -4; k <= 4; k++) {
            if (Math.hypot(i, j * 1.15, k) < r + zar.arasi(-0.35, 0.35))
              d.koy(x + i, y + h + 2 + j, z + k, zar.sans(0.35) ? TUR.yaprak2 : TUR.yaprak);
          }
    }

    function palmiyeKoy(d, x, z) {
      const y = yuzey(d, x, z);
      for (let j = 0; j < 8; j++) d.koy(x + Math.floor(j / 4), y + j, z, TUR.govde);
      for (const [i, k] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, -1],
        [1, -1],
        [-1, 1],
      ]) {
        for (let n = 1; n < 5; n++)
          d.koy(x + 2 + i * n, y + 8 - (n > 2 ? n - 2 : 0), z + k * n, n % 2 ? TUR.yaprak : TUR.yaprak2);
      }
    }

    function kaktusKoy(d, x, z) {
      const y = yuzey(d, x, z);
      kutu(d, x, y, z, 1, 6, 1, TUR.yaprak2);
      for (const yan of [-1, 1]) {
        d.koy(x + yan, y + 2 + (yan > 0), z, TUR.yaprak2);
        kutu(d, x + yan * 2, y + 2 + (yan > 0), z, 1, 3, 1, TUR.yaprak2);
      }
    }

    function duzle(d, x, z, en, der, tur) {
      let y = 0;
      for (let i = 0; i < en; i += 2) for (let k = 0; k < der; k += 2) y = Math.max(y, yuzey(d, x + i, z + k));
      y = Math.min(y, yuzey(d, x + (en >> 1), z + (der >> 1)) + 1);
      for (let i = -1; i <= en; i++)
        for (let k = -1; k <= der; k++) {
          const ust = yuzey(d, x + i, z + k);
          if (!ust) continue;
          for (let j = ust; j > y; j--) d.koy(x + i, j - 1, z + k, 0);
          for (let j = ust; j < y; j++) d.koy(x + i, j, z + k, tur);
        }
      return y;
    }

    function evKoy(d, x, z, zar) {
      const [en, der, h] = [zar.tam(6, 8), 6, 4];
      const y = duzle(d, x, z, en, der, TUR.toprak);
      kutu(d, x, y, z, en, h, der, (i, j, k) => (i % (en - 1) === 0 && k % (der - 1) === 0 ? TUR.govde : TUR.duvar));
      const cati = zar.sans(0.6) ? TUR.cati : TUR.cati2;
      for (let j = 0; j < 4; j++) kutu(d, x - 1, y + h + j, z - 1 + j, en + 2, 1, der + 2 - j * 2, cati);
      kutu(d, x + 2, y, z + der - 1, 1, 3, 1, TUR.kapi);
      kutu(d, x + 4, y + 1, z + der - 1, 2, 2, 1, TUR.cam_isik);
      kutu(d, x + en - 1, y + 1, z + 2, 1, 2, 2, TUR.cam_isik);
      kutu(d, x + 1, y + h + 1, z + 1, 1, 5, 1, TUR.tas2);
    }

    function kuleKoy(d, x, y, z, w, h, sivri) {
      kutu(d, x, y, z, w, h, w, (i, j, k) => {
        const pencere = j > 4 && j % 6 < 2 && (i === w >> 1 || k === w >> 1);
        return pencere ? TUR.cam_isik : (i * 3 + j * 5 + k * 7) % 11 < 2 ? TUR.duvar2 : TUR.duvar;
      });
      kutu(d, x - 1, y + h, z - 1, w + 2, 1, w + 2, TUR.duvar2);
      if (sivri) {
        for (let j = 0; j < w + 4; j++) {
          const r = Math.ceil((w + 2 - j * 0.9) / 2);
          if (r > 0)
            kutu(d, x + (w >> 1) - r + 1, y + h + 1 + j, z + (w >> 1) - r + 1, r * 2 - 1, 1, r * 2 - 1, TUR.cati2);
        }
      } else
        kutu(d, x - 1, y + h + 1, z - 1, w + 2, 1, w + 2, (i, j, k) =>
          (i + k) % 2 && (i === 0 || k === 0 || i === w + 1 || k === w + 1) ? TUR.duvar2 : 0,
        );
    }

    function kaleKoy(d, x, z) {
      const W = 21;
      const y = duzle(d, x, z, W, W, TUR.tas);
      kutu(d, x + 1, y, z + 1, W - 2, 7, W - 2, (i, j, k) =>
        i === 0 || k === 0 || i === W - 3 || k === W - 3
          ? (i + j * 2 + k) % 9 < 2
            ? TUR.duvar2
            : TUR.duvar
          : j
            ? 0
            : TUR.yol,
      );
      kutu(d, x + 1, y + 7, z + 1, W - 2, 1, W - 2, (i, j, k) =>
        (i === 0 || k === 0 || i === W - 3 || k === W - 3) && (i + k) % 2 ? TUR.duvar2 : 0,
      );
      kutu(d, x + 8, y, z + W - 2, 5, 5, 1, (i, j) => (j === 4 && i % 4 === 0 ? TUR.duvar : TUR.kapi));
      kuleKoy(d, x + 6, y, z + 5, 8, 17, true);
      for (const [i, k, h] of [
        [0, 0, 13],
        [W - 5, 0, 12],
        [0, W - 5, 11],
        [W - 5, W - 5, 10],
      ])
        kuleKoy(d, x + i, y, z + k, 5, h, i + k !== W - 5);
    }

    function camiKoy(d, x, z) {
      const W = 17;
      const y = duzle(d, x, z, W, W, TUR.tas);
      kutu(d, x, y, z, W, 7, W, (i, j, k) => {
        const yuzde = i === W - 1 ? k : k === W - 1 ? i : -1;
        return yuzde > 0 && yuzde % 3 !== 0 && j > 1 && j < 5 ? (yuzde === 8 ? TUR.kapi : TUR.cam_isik) : TUR.duvar;
      });
      const kubbe = (cx, cz, cy, r, tur) => {
        for (let i = -r; i <= r; i++)
          for (let j = 0; j <= r; j++)
            for (let k = -r; k <= r; k++) if (Math.hypot(i, j, k) <= r + 0.2) d.koy(cx + i, cy + j, cz + k, tur);
      };
      for (const [i, k] of [
        [3, 3],
        [13, 3],
        [3, 13],
        [13, 13],
      ])
        kubbe(x + i, z + k, y + 7, 3, TUR.cati2);
      kutu(d, x + 3, y + 7, z + 3, 11, 3, 11, (i, j, k) =>
        j === 1 && (i + k) % 2 && (i === 10 || k === 10) ? TUR.cam_isik : TUR.duvar,
      );
      kubbe(x + 8, z + 8, y + 10, 5, TUR.cati2);
      kutu(d, x + 8, y + 16, z + 8, 1, 3, 1, TUR.altin);
      for (const [i, k] of [
        [-2, -2],
        [W, -2],
        [-2, W],
        [W, W],
      ]) {
        kutu(d, x + i, y, z + k, 2, 21, 2, TUR.duvar);
        for (const j of [12, 17]) kutu(d, x + i - 1, y + j, z + k - 1, 4, 1, 4, TUR.duvar2);
        kutu(d, x + i, y + 21, z + k, 2, 2, 2, TUR.cati2);
        kutu(d, x + i + 1, y + 23, z + k + 1, 1, 3, 1, TUR.altin);
      }
    }

    function piramitKoy(d, x, z, W) {
      const y = duzle(d, x, z, W, W, TUR.kum2);
      for (let j = 0; j * 2 < W; j++)
        kutu(d, x + j, y + j, z + j, W - j * 2, 1, W - j * 2, (i, _, k) => ((i + k + j) % 4 ? TUR.kum : TUR.kum2));
      kutu(d, x + (W >> 1), y + (W >> 1), z + (W >> 1), 1, 1, 1, TUR.altin);
      kutu(d, x + (W >> 1) - 1, y, z + W - 1, 3, 3, 1, TUR.kapi);
    }

    function gokdelenler(d, zar) {
      for (let bx = 3; bx < d.N - 8; bx += 13)
        for (let bz = 3; bz < d.N - 8; bz += 13) {
          for (const [ox, oz] of [
            [0, 0],
            [5, 0],
            [0, 5],
            [5, 5],
          ]) {
            const [x, z] = [bx + ox, bz + oz];
            if (!d.al(x, d.suY, z) || !d.al(x + 4, d.suY, z + 4)) continue;
            const uzak = Math.hypot(x - d.N * 0.4, z - d.N * 0.4) / d.N;
            const h = Math.round(zar.arasi(5, 13) + Math.max(0, 0.42 - uzak) * 62 * zar.sayi());
            const govde = zar.sec([TUR.koyu, TUR.duvar2, TUR.tas2, TUR.cati2]);
            const y = yuzey(d, x + 1, z + 1);
            kutu(d, x, y, z, 5, h, 5, (i, j, k) =>
              j % 2 && (i === 4 || k === 4) && i !== k && zar.sans(0.5) ? TUR.cam_isik : govde,
            );
            if (zar.sans(0.3)) kutu(d, x + 2, y + h, z + 2, 1, 5, 1, TUR.tas);
          }
        }
    }

    function gemiKoy(d, x, z) {
      const y = d.suY;
      for (let i = 0; i < 18; i++) {
        const yari = Math.round(3.4 * Math.sin(Math.min(1, (i + 2) / 11) * Math.PI * 0.5) * (i > 14 ? 0.8 : 1));
        const yuksek = i < 3 ? 4 : i > 13 ? 5 : 3;
        for (let k = -yari; k <= yari; k++)
          for (let j = 0; j < yuksek; j++)
            if (Math.abs(k) === yari || j < 2 || i === 0 || i === 17)
              d.koy(x - i, y + j, z + k, j === yuksek - 1 ? TUR.kapi : TUR.ahsap);
      }
      for (const [i, h] of [
        [5, 15],
        [12, 18],
      ]) {
        kutu(d, x - i, y + 2, z, 1, h, 1, TUR.govde);
        for (const [alt, genis, yuksek] of [
          [4, 4, 6],
          [11, 3, h - 12],
        ]) {
          for (let k = -genis; k <= genis; k++)
            for (let j = 0; j < yuksek; j++)
              d.koy(
                x - i + 1 + (Math.abs(k) < genis - 1 && j > 0 && j < yuksek - 1 ? 1 : 0),
                y + alt + j,
                z + k,
                TUR.yelken,
              );
        }
      }
      kutu(d, x - 12, y + 20, z - 3, 1, 2, 3, TUR.kizil);
    }

    const HEYKEL_RENGI = {
      ejderha: () => TUR.kizil,
      balina: () => TUR.cati2,
      balik: () => TUR.altin,
      kus: () => TUR.yelken,
      kedi: () => TUR.koyu,
      kopek: () => TUR.ahsap,
      kurt: () => TUR.tas2,
      ayi: () => TUR.govde,
      geyik: () => TUR.ahsap,
      at: () => TUR.govde,
      deve: () => TUR.kum2,
      kelebek: () => TUR.cati,
      gezgin: () => TUR.cati2,
      kilic: (t) => (t < 0.27 ? TUR.tas2 : t > 0.68 ? TUR.altin : TUR.tas),
      araba: () => TUR.cati,
      cicek: (t) => (t > 0.46 ? TUR.cati : TUR.yaprak),
      roket: (t) => (t < 0.16 ? TUR.lav : t > 0.75 ? TUR.cati : TUR.yelken),
      ucak: () => TUR.yelken,
      balon: (t) => (t < 0.18 ? TUR.ahsap : Math.floor(t * 9) % 3 ? TUR.cati : TUR.yelken),
      fener: (t) => (t > 0.72 ? TUR.cati : Math.floor(t * 9) % 2 ? TUR.cati : TUR.yelken),
      degirmen: (t) => (t < 0.52 ? TUR.duvar : TUR.ahsap),
      tapinak: () => TUR.duvar,
      ates: () => TUR.lav,
    };

    function heykelKoy(d, ad, x, y, z, boyu, kalinlik) {
      const kucuk = tuvalYap(boyu * 1.2, boyu);
      const k = kucuk.getContext("2d", { willReadFrequently: true });
      siluetBoya(k, ad, kucuk.width / 2, boyu, boyu, "#000");
      const veri = k.getImageData(0, 0, kucuk.width, kucuk.height).data;
      const renk = HEYKEL_RENGI[ad] || (() => TUR.duvar);
      for (let j = 0; j < boyu; j++)
        for (let i = 0; i < kucuk.width; i++) {
          if (veri[((boyu - 1 - j) * kucuk.width + i) * 4 + 3] < 110) continue;
          for (let n = 0; n < kalinlik; n++) d.koy(x + n, y + j, z - i + (kucuk.width >> 1), renk(j / boyu));
        }
    }

    function golgedeMi(d, x, y, z) {
      for (let t = 1; t < 26; t++)
        if (d.al(Math.round(x + t), Math.round(y + t * 0.95), Math.round(z - t * 0.35))) return true;
      return false;
    }

    function yuzleriTopla(d) {
      const isiklar = [];
      const yuzler = [];
      const { N, Y, al } = d;
      for (let x = 0; x < N; x++)
        for (let z = 0; z < N; z++)
          for (let y = 0; y < Y; y++) {
            const tur = al(x, y, z);
            if (!tur) continue;
            const [ust, sol, sag] = [!al(x, y + 1, z), !al(x, y, z + 1), !al(x + 1, y, z)];
            if (!ust && !sol && !sag) continue;
            yuzler.push([x, y, z, tur, ust, sol, sag]);
            if (ISIKLI.has(tur) && (x + y + z) % 3 === 0) isiklar.push([x, y, z]);
          }
      return { yuzler, isiklar };
    }

    function dunyaCiz(c, d, renkler, ayar) {
      const { cx, cy, w, tarif, pus = 0, seffaf = 1 } = ayar;
      const { palet } = tarif;
      const guc = ISIK_GUCU[tarif.zaman];
      const h = w * 1.18;
      const ortam = carp(karistir(palet.gok[1], palet.gok[3], 0.5), guc.ortam * (tarif.karanlik ? 1.5 : 1.05));
      const gunes = carp(palet.isik, guc.gunes * (tarif.karanlik ? 0.75 : 0.7));
      const { yuzler, isiklar } = yuzleriTopla(d);
      const ekran = (x, y, z) => [cx + (x - z) * w, cy + ((x + z) * w) / 2 - y * h];
      const isikYakini = (x, y, z) => {
        let toplam = 0;
        for (const [ix, iy, iz] of isiklar) {
          const u = (ix - x) ** 2 + (iy - y) ** 2 + (iz - z) ** 2;
          if (u < 64) toplam += (1 - u / 64) ** 2;
        }
        return Math.min(0.75, toplam * 0.2);
      };
      c.lineJoin = "round";
      c.lineWidth = Math.max(0.5, w * 0.06);
      const yuzBoya = (noktalar, renk, saydam) => {
        const boya = css(renk, saydam);
        c.fillStyle = boya;
        c.strokeStyle = boya;
        c.beginPath();
        noktalar.forEach(([px, py]) => c.lineTo(px, py));
        c.closePath();
        c.fill();
        if (saydam === 1) c.stroke();
      };
      for (const [x, y, z, tur, ust, sol, sag] of yuzler) {
        const [px, py] = ekran(x, y, z);
        const benek = 0.95 + (ozetle(`${x},${y},${z}`) % 100) / 1000;
        const parlak = ISIKLI.has(tur);
        const sicak = parlak ? 0 : isikYakini(x, y, z);
        const boya = (aydinlik, golge) => {
          if (parlak) return karistir(renkler[tur], [255, 255, 255], 0.2);
          const g = golge ? aydinlik * 0.12 : aydinlik;
          const isik = [0, 1, 2].map(
            (i) => ortam[i] * (0.62 + aydinlik * 0.38) + gunes[i] * g + palet.vurgu[i] * sicak * 0.75,
          );
          return karistir(isikla(carp(renkler[tur], benek), isik), palet.gok[3], pus);
        };
        const saydam = seffaf * (tur === TUR.su && y < d.suY - 1 ? sinirla(y / (d.suY * 0.8)) * 0.85 : 1);
        const golge = golgedeMi(d, x, y, z);
        if (ust) {
          let karartma = 1;
          for (const [i, k] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
            [1, 1],
            [-1, -1],
            [1, -1],
            [-1, 1],
          ])
            if (d.al(x + i, y + 1, z + k)) karartma -= 0.055;
          const cizim = [
            [px, py - h],
            [px + w, py - h + w / 2],
            [px, py - h + w],
            [px - w, py - h + w / 2],
          ];
          let renk = carp(boya(1, golge), karartma);
          if (tur === TUR.su && ozetle(`${x}:${z}`) % 9 === 0) renk = karistir(renk, palet.isik, 0.4);
          yuzBoya(cizim, renk, saydam);
        }
        if (sol)
          yuzBoya(
            [
              [px - w, py - h + w / 2],
              [px, py - h + w],
              [px, py + w],
              [px - w, py + w / 2],
            ],
            boya(0.24, true),
            saydam,
          );
        if (sag)
          yuzBoya(
            [
              [px + w, py - h + w / 2],
              [px, py - h + w],
              [px, py + w],
              [px + w, py + w / 2],
            ],
            boya(0.72, golge),
            saydam,
          );
      }
      c.save();
      c.globalCompositeOperation = "screen";
      isiklar.forEach(
        ([x, y, z], i) =>
          i % 2 ||
          parilti(
            c,
            ...ekran(x + 0.5, y + 0.5, z + 0.5),
            w * 4.2,
            palet.vurgu,
            (tarif.karanlik ? 0.34 : 0.1) * (1 - pus),
          ),
      );
      c.restore();
    }

    function anaAdayiKur(tarif, yer) {
      const N = 54;
      const taban = 24;
      const d = dunyaKur(N, 84);
      const zar = zarKur(tarif.tohum ^ 0x90);
      const karli = tarif.hava === "kar";
      adaKur(d, taban, tarif, yer, tarif.tohum);
      const dolu = [];
      const bosMu = (x, z, r) => dolu.every(([a, b2, q]) => Math.max(Math.abs(a - x), Math.abs(b2 - z)) > r + q);
      const yapi = (x, z, w, kur) => {
        kur(d, x, z, zar, w);
        dolu.push([x + w / 2, z + w / 2, w / 2 + 1]);
      };
      const yapilar = nesnelerinYeri(tarif, "orta");
      if (yer === "sehir") gokdelenler(d, zar);
      if (yapilar.includes("kale") || (!siluetNesneleri(tarif).length && ["orman", "ova"].includes(yer)))
        yapi(12, 12, 21, (dd, x, z) => kaleKoy(dd, x, z));
      if (yapilar.includes("cami"))
        yapi(yapilar.includes("kale") ? 33 : 15, yapilar.includes("kale") ? 14 : 15, 17, (dd, x, z) =>
          camiKoy(dd, x, z),
        );
      if (yapilar.includes("piramit") || (yer === "col" && !yapilar.length)) {
        yapi(11, 13, 21, (dd, x, z) => piramitKoy(dd, x, z, 21));
        yapi(35, 9, 11, (dd, x, z) => piramitKoy(dd, x, z, 11));
      }
      const heykeller = siluetNesneleri(tarif).filter(
        (ad) =>
          !["kale", "cami", "piramit", "ev", "agac", "cam", "palmiye", "kaktus"].includes(ad) && !SILUETLER[ad].ucar,
      );
      heykeller.slice(0, 3).forEach((ad, i) => heykeliYerlestir(d, ad, i, yer, dolu));
      const evSayisi =
        yer === "koy" ? 9 : yapilar.includes("ev") ? 3 : ["orman", "gol", "deniz", "ova"].includes(yer) ? 2 : 0;
      for (let k = 0, n = 0; k < 300 && n < evSayisi; k++) {
        const [x, z] = [zar.tam(7, N - 16), zar.tam(7, N - 15)];
        if (
          !bosMu(x + 4, z + 3, 5) ||
          yuzey(d, x + 4, z + 3) <= d.suY + 1 ||
          yuzey(d, x, z) <= d.suY ||
          yuzey(d, x + 8, z + 7) <= d.suY
        )
          continue;
        yapi(x, z, 8, evKoy);
        n++;
      }
      bitkileriDik(d, yer, tarif, zar, bosMu, dolu, karli);
      selaleKur(d, yer);
      return d;
    }

    function heykeliYerlestir(d, ad, i, yer, dolu) {
      const { N } = d;
      if (ad === "gemi" && yer === "deniz") {
        dolu.push([31, 40, 11]);
        return gemiKoy(d, 40, 41);
      }
      const suda = SILUETLER[ad].yuzer && (yer === "deniz" || yer === "gol");
      const [x, z] = suda
        ? [Math.round(N * (yer === "gol" ? 0.6 : 0.68)), Math.round(N * (yer === "gol" ? 0.6 : 0.72))]
        : [
            [33, 38],
            [20, 41],
            [41, 26],
          ][i];
      const boyu = Math.round(Math.min(24, 10 + SILUETLER[ad].boy * 9));
      const y = suda ? d.suY : duzle(d, x - 2, z - 7, 6, 15, TUR.tas);
      if (!suda) kutu(d, x - 2, y, z - 7, 6, 1, 15, TUR.tas2);
      heykelKoy(d, ad, x, y + 1, z, boyu, 3);
      dolu.push([x, z, 8]);
    }

    function bitkileriDik(d, yer, tarif, zar, bosMu, dolu, karli) {
      const adet = { orman: 58, dag: 26, gol: 24, koy: 13, ova: 14, deniz: 9, col: 11, sehir: 0, uzay: 0 }[yer] ?? 16;
      for (let k = 0, n = 0; k < 900 && n < adet; k++) {
        const [x, z] = [zar.tam(4, d.N - 5), zar.tam(4, d.N - 5)];
        const y = yuzey(d, x, z);
        const zemin = d.al(x, y - 1, z);
        if (
          y <= d.suY ||
          !bosMu(x, z, 1.6) ||
          (yer === "dag" && y > d.suY + 15) ||
          zemin === TUR.yaprak ||
          zemin === TUR.yaprak2
        )
          continue;
        if (yer === "col") zar.sans(0.5) ? kaktusKoy(d, x, z) : palmiyeKoy(d, x, z);
        else if (yer === "deniz") palmiyeKoy(d, x, z);
        else if (yer === "dag" || karli || zar.sans(yer === "orman" ? 0.7 : 0.35))
          camKoy(d, x, z, zar.tam(7, 11), karli);
        else agacKoy(d, x, z, zar);
        dolu.push([x, z, 1.2]);
        n++;
      }
    }

    function selaleKur(d, yer) {
      if (yer === "sehir" || yer === "uzay" || yer === "col") return;
      const m = Math.round(d.N * 0.62);
      for (let i = 0; i < 4; i++) {
        let z = d.N - 1;
        while (z > 0 && !d.al(m + i, d.suY - 1, z)) z--;
        for (let k = Math.round(d.N * 0.6); k <= z; k++) {
          for (let y = yuzey(d, m + i, k) - 1; y > d.suY - 1; y--) d.koy(m + i, y, k, 0);
          d.koy(m + i, d.suY - 1, k, TUR.su);
        }
        for (let y = 0; y < d.suY; y++) d.koy(m + i, y, z + 1, TUR.su);
      }
    }

    function kucukAda(tarif, tohum, N, yer) {
      const d = dunyaKur(N, 40);
      const zar = zarKur(tohum);
      adaKur(
        d,
        13,
        tarif,
        yer === "deniz" || yer === "sehir" || yer === "gol" ? "ova" : yer === "dag" ? "orman" : yer,
        tohum,
      );
      const m = N >> 1;
      if (yer === "col" || yer === "deniz") palmiyeKoy(d, m, m);
      else if (yer !== "uzay") {
        camKoy(d, m - 2, m - 2, 8, tarif.hava === "kar");
        agacKoy(d, m + 3, m + 1, zar);
      }
      return d;
    }

    function ucanlariCiz(c, tarif, renkler, merkez, w, genis) {
      nesnelerinYeri(tarif, "gok").forEach((ad, i) => {
        const adet = { kus: 5, kelebek: 4, balon: 2 }[ad] || 1;
        const zar = zarKur(tarif.tohum ^ ozetle(ad));
        for (let n = 0; n < adet; n++) {
          const boyu = adet > 1 ? 20 : 46;
          const d = dunyaKur(boyu + 12, boyu + 2);
          d.suY = 0;
          heykelKoy(d, ad, 4, 0, (boyu + 12) >> 1, boyu, adet > 1 ? 2 : 4);
          const kat = adet > 1 ? zar.arasi(0.32, 0.5) : 0.6;
          const [solda, yukarida] = genis ? [-32 - i * 30, 16 - i * 6] : [-14 + i * 34, 40 + i * 8];
          const x = merkez[0] + w * (adet > 1 ? zar.arasi(-40, 40) : solda);
          const y = merkez[1] - w * (adet > 1 ? zar.arasi(34, genis ? 46 : 66) : yukarida);
          dunyaCiz(c, d, renkler, { cx: x, cy: y, w: w * kat, tarif });
        }
      });
    }

    function bulutKur(tohum) {
      const g = gurultuKur(tohum);
      const d = dunyaKur(26, 6);
      d.suY = 0;
      for (let x = 0; x < 26; x++)
        for (let z = 0; z < 26; z++) {
          const kalinlik = 5.5 * (1 - Math.hypot((x - 13) / 13, (z - 13) / 8)) + g(x / 7, z / 7) * 2.4;
          for (let y = 0; y < Math.min(5, Math.floor(kalinlik)); y++) d.koy(x, y, z, TUR.bulut);
        }
      return d;
    }

    function gokyuzu(c, en, boy, tarif, yerlesim) {
      const { palet } = tarif;
      const b = yerlesim.birim;
      c.fillStyle = dikeyGecis(c, 0, boy, [
        palet.gok[0],
        palet.gok[1],
        palet.gok[2],
        palet.gok[3],
        karistir(palet.gok[3], palet.gok[2], 0.6),
      ]);
      c.fillRect(0, 0, en, boy);
      const genis = yerlesim.tip === "bilgisayar";
      const [x, y] = [en * (genis ? 0.36 : 0.76), boy * (genis ? 0.24 : 0.2)];
      if (tarif.karanlik) {
        yildizlariCiz(c, en, boy, zarKur(tarif.tohum ^ 4), 420, boy * 0.75, b);
        ayCiz(c, x, y, 46 * b, palet.isik, tarif.tohum);
      } else gunesCiz(c, x, y, 42 * b, palet);
      const g = gurultuKur(tarif.tohum ^ 0x55);
      yumusakKatman(c, 0, boy * 0.3, en, boy * 0.7, 360, (u, v) => {
        const d = katmanliGurultu(g, u * 3 * (en / boy) + 3, v * 5, 5);
        return [
          ...karistir(palet.gok[3], palet.isik, 0.3),
          yumusakGecis(-0.1, 0.45, d) * yumusakGecis(0, 0.7, v) * 0.5,
        ];
      });
    }

    function ciz(c, en, boy, tarif) {
      const yerlesim = yerlesimKur(en, boy);
      const genis = yerlesim.tip === "bilgisayar";
      const yer = tarif.yerSec(["orman", "gol", "dag", "koy"]);
      const renkler = renkleriKur(tarif);
      const zar = zarKur(tarif.tohum ^ 0x33);
      gokyuzu(c, en, boy, tarif, yerlesim);
      const w = genis ? boy * 0.0124 : Math.min(en * 0.0113, boy * 0.0074);
      const [cx, cy] = [en * (genis ? 0.655 : 0.5), boy * (genis ? 0.62 : 0.665)];

      const uzak = genis
        ? [
            [0.2, 0.52, 0.55, 0.5],
            [0.9, 0.22, 0.42, 0.55],
            [0.43, 0.2, 0.3, 0.66],
          ]
        : [
            [0.2, 0.4, 0.62, 0.42],
            [0.82, 0.46, 0.42, 0.55],
            [0.44, 0.33, 0.3, 0.66],
          ];
      uzak.forEach(([ox, oy, kat, pus], i) => {
        const N = zar.tam(17, 22);
        dunyaCiz(c, kucukAda(tarif, tarif.tohum + i * 77, N, yer), renkler, {
          cx: en * ox,
          cy: boy * oy,
          w: w * kat,
          tarif,
          pus,
        });
      });
      const bulutlar = [
        [0.1, 0.72, 0.8, 0.55],
        [0.92, 0.62, 0.7, 0.5],
        [0.05, 0.3, 0.45, 0.4],
      ];
      bulutlar.forEach(([ox, oy, kat, saydam], i) =>
        dunyaCiz(c, bulutKur(tarif.tohum + i), renkler, {
          cx: en * ox,
          cy: boy * oy,
          w: w * kat,
          tarif,
          pus: 1 - saydam,
        }),
      );

      const ada = anaAdayiKur(tarif, yer);
      const N = ada.N;
      dunyaCiz(c, ada, renkler, { cx, cy: cy - (N * w) / 2 + ada.suY * w * 1.18, w, tarif });
      ucanlariCiz(c, tarif, renkler, [cx, cy], w, genis);
      const onBulutlar = genis
        ? [
            [0.42, 0.93, 1.25, 0.8],
            [0.93, 0.95, 1.4, 0.85],
            [0.12, 0.97, 1.3, 0.7],
          ]
        : [
            [0.12, 0.9, 1.15, 0.8],
            [0.9, 0.94, 1.35, 0.85],
            [0.45, 0.985, 1.3, 0.85],
          ];
      onBulutlar.forEach(([ox, oy, kat, saydam], i) =>
        dunyaCiz(c, bulutKur(tarif.tohum + 9 + i), renkler, {
          cx: en * ox,
          cy: boy * oy,
          w: w * kat,
          tarif,
          pus: 1 - saydam,
        }),
      );
      havaCiz(c, en, boy, tarif, yerlesim.birim);
      kumla(c, en, boy, 0.025, tarif.tohum);
    }

    return { kimlik: "oyun", ad: "Oyun", aciklama: "Küplerden kurulu, uçan bölüm haritası", ciz };
  })(),
);
