"use strict";

const COZUM_AYARI = {
  calistirici: "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.3/dist/",
  bolge: "https://huggingface.co/Xenova/segformer-b0-finetuned-ade-512-512/resolve/main/onnx/model_quantized.onnx",
  derinlik: "https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model_quantized.onnx",
  kenar: 512,
  derinlikKenari: 392,
};

function cozumIscisi() {
  const GOK = [2];
  const SU = [21, 26, 60, 104, 109, 113, 128];
  const BITKI = [4, 9, 17, 29, 66, 72];
  let ayar = null;
  const oturumlar = new Map();

  async function indir(adres) {
    let depo = null;
    try {
      depo = await caches.open("arkaplan-modelleri");
      const kayitli = await depo.match(adres);
      if (kayitli) return kayitli.arrayBuffer();
    } catch {
      depo = null;
    }
    const yanit = await fetch(adres);
    if (!yanit.ok) throw new Error(`model ${yanit.status}`);
    if (depo) await depo.put(adres, yanit.clone()).catch(() => {});
    return yanit.arrayBuffer();
  }

  function oturum(adres) {
    if (!oturumlar.has(adres)) {
      const soz = indir(adres).then((veri) => ort.InferenceSession.create(veri, { executionProviders: ["wasm"] }));
      soz.catch(() => oturumlar.delete(adres));
      oturumlar.set(adres, soz);
    }
    return oturumlar.get(adres);
  }

  function girdiYap(piksel, kaynak, hedef) {
    const veri = new Float32Array(3 * hedef * hedef);
    const ortalama = [0.485, 0.456, 0.406];
    const sapma = [0.229, 0.224, 0.225];
    const oran = kaynak / hedef;
    for (let y = 0; y < hedef; y++) {
      for (let x = 0; x < hedef; x++) {
        const k = (Math.floor((y + 0.5) * oran) * kaynak + Math.floor((x + 0.5) * oran)) * 4;
        for (let r = 0; r < 3; r++)
          veri[r * hedef * hedef + y * hedef + x] = (piksel[k + r] / 255 - ortalama[r]) / sapma[r];
      }
    }
    return new ort.Tensor("float32", veri, [1, 3, hedef, hedef]);
  }

  function buyut(veri, en, boy, hedef) {
    const sonuc = new Float32Array(hedef * hedef);
    for (let y = 0; y < hedef; y++) {
      const ky = Math.min(boy - 1, Math.max(0, ((y + 0.5) * boy) / hedef - 0.5));
      const y0 = Math.floor(ky);
      const y1 = Math.min(boy - 1, y0 + 1);
      for (let x = 0; x < hedef; x++) {
        const kx = Math.min(en - 1, Math.max(0, ((x + 0.5) * en) / hedef - 0.5));
        const x0 = Math.floor(kx);
        const x1 = Math.min(en - 1, x0 + 1);
        const ust = veri[y0 * en + x0] * (1 - kx + x0) + veri[y0 * en + x1] * (kx - x0);
        const alt = veri[y1 * en + x0] * (1 - kx + x0) + veri[y1 * en + x1] * (kx - x0);
        sonuc[y * hedef + x] = ust * (1 - ky + y0) + alt * (ky - y0);
      }
    }
    return sonuc;
  }

  function kutuOrtalamasi(veri, n, r) {
    const ara = new Float32Array(n * n);
    const sonuc = new Float32Array(n * n);
    for (const [giris, cikis, adim, satir] of [
      [veri, ara, 1, n],
      [ara, sonuc, n, 1],
    ]) {
      for (let s = 0; s < n; s++) {
        let toplam = 0;
        let adet = 0;
        for (let i = 0; i < Math.min(r, n); i++) {
          toplam += giris[s * satir + i * adim];
          adet++;
        }
        for (let i = 0; i < n; i++) {
          if (i + r < n) {
            toplam += giris[s * satir + (i + r) * adim];
            adet++;
          }
          if (i - r - 1 >= 0) {
            toplam -= giris[s * satir + (i - r - 1) * adim];
            adet--;
          }
          cikis[s * satir + i * adim] = toplam / adet;
        }
      }
    }
    return sonuc;
  }

  function kenaraOturt(kilavuz, maske, n, r, eps) {
    const carp = (a, b) => a.map((deger, i) => deger * b[i]);
    const oI = kutuOrtalamasi(kilavuz, n, r);
    const oP = kutuOrtalamasi(maske, n, r);
    const oII = kutuOrtalamasi(carp(kilavuz, kilavuz), n, r);
    const oIP = kutuOrtalamasi(carp(kilavuz, maske), n, r);
    const a = oI.map((deger, i) => (oIP[i] - deger * oP[i]) / (oII[i] - deger * deger + eps));
    const b = oP.map((deger, i) => deger - a[i] * oI[i]);
    const oA = kutuOrtalamasi(a, n, r);
    const oB = kutuOrtalamasi(b, n, r);
    return kilavuz.map((deger, i) => oA[i] * deger + oB[i]);
  }

  async function bolgeleriBul(piksel, n) {
    const model = await oturum(ayar.bolge);
    const { logits } = await model.run({ pixel_values: girdiYap(piksel, n, n) });
    const [, sinif, h, w] = logits.dims;
    const alan = w * h;
    const olasilik = [new Float32Array(alan), new Float32Array(alan), new Float32Array(alan)];
    for (let i = 0; i < alan; i++) {
      let enBuyuk = -Infinity;
      for (let s = 0; s < sinif; s++) enBuyuk = Math.max(enBuyuk, logits.data[s * alan + i]);
      let toplam = 0;
      for (let s = 0; s < sinif; s++) toplam += Math.exp(logits.data[s * alan + i] - enBuyuk);
      [GOK, SU, BITKI].forEach((grup, k) => {
        for (const s of grup) olasilik[k][i] += Math.exp(logits.data[s * alan + i] - enBuyuk) / toplam;
      });
    }
    const kilavuz = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++)
      kilavuz[i] = (piksel[i * 4] * 0.3 + piksel[i * 4 + 1] * 0.59 + piksel[i * 4 + 2] * 0.11) / 255;
    return olasilik.map((o) => kenaraOturt(kilavuz, buyut(o, w, h, n), n, 7, 0.0008));
  }

  async function derinligiBul(piksel, n) {
    const model = await oturum(ayar.derinlik);
    const cikti = await model.run({ pixel_values: girdiYap(piksel, n, ayar.derinlikKenari) });
    const { data, dims } = cikti.predicted_depth;
    const [h, w] = dims.slice(-2);
    const sirali = Float32Array.from(data).sort();
    const enAz = sirali[Math.floor(sirali.length * 0.01)];
    const enCok = sirali[Math.floor(sirali.length * 0.99)];
    const duz = Float32Array.from(data, (d) => Math.min(1, Math.max(0, (d - enAz) / (enCok - enAz || 1))));
    return kutuOrtalamasi(buyut(duz, w, h, n), n, 2);
  }

  const bayta = (deger) => Math.round(Math.min(1, Math.max(0, deger)) * 255);

  onmessage = async ({ data: { no, piksel, derinlikOlsun, yeniAyar } }) => {
    try {
      if (!ayar) {
        ayar = yeniAyar;
        importScripts(`${ayar.calistirici}ort.wasm.min.js`);
        ort.env.wasm.wasmPaths = ayar.calistirici;
        ort.env.wasm.numThreads = 1;
        ort.env.logLevel = "error";
      }
      const n = ayar.kenar;
      const veri = new Uint8Array(n * n * 4).fill(115);
      const bolgeler = await bolgeleriBul(piksel, n);
      for (let i = 0; i < n * n; i++) for (let k = 0; k < 3; k++) veri[i * 4 + k] = bayta(bolgeler[k][i]);
      postMessage({ no, asama: "bolge", veri: veri.slice(), en: n, boy: n });
      if (!derinlikOlsun) return;
      const derinlik = await derinligiBul(piksel, n);
      for (let i = 0; i < n * n; i++) veri[i * 4 + 3] = bayta(derinlik[i]);
      postMessage({ no, asama: "derinlik", veri, en: n, boy: n });
    } catch (hata) {
      postMessage({ no, asama: "hata", ileti: String(hata) });
    }
  };
}

const cozumcu = { isci: null, no: 0 };

function resmiCozumle(resim, geldi) {
  if (!cozumcu.isci) {
    const kod = new Blob([`"use strict";(${cozumIscisi})();`], { type: "text/javascript" });
    cozumcu.isci = new Worker(URL.createObjectURL(kod));
  }
  const n = COZUM_AYARI.kenar;
  const k = tuvalYap(n, n).getContext("2d", { willReadFrequently: true });
  k.imageSmoothingQuality = "high";
  k.drawImage(resim, 0, 0, n, n);
  const piksel = k.getImageData(0, 0, n, n).data;
  const no = ++cozumcu.no;
  const derinlikOlsun = !navigator.connection?.saveData && !window.matchMedia("(max-width: 700px)").matches;
  cozumcu.isci.onmessage = ({ data }) => {
    if (data.no !== cozumcu.no) return;
    if (data.asama === "hata") console.warn("Resim çözümlenemedi, yalnız ışık ve kamera oynatılıyor.", data.ileti);
    else geldi(data);
  };
  cozumcu.isci.postMessage({ no, piksel, derinlikOlsun, yeniAyar: COZUM_AYARI });
}
