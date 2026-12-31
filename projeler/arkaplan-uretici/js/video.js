"use strict";

const VIDEO_TURU = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(
  (tur) => window.MediaRecorder?.isTypeSupported(tur) && HTMLCanvasElement.prototype.captureStream,
);
const VIDEO_KENARI = 1280;

function videoOlcusu({ en, boy }) {
  const oran = Math.min(1, VIDEO_KENARI / Math.max(en, boy));
  const cift = (sayi) => Math.round((sayi * oran) / 2) * 2;
  return { en: cift(en), boy: cift(boy) };
}

function videoKaydet(ressam, tarif, ilerleme, iptalIsareti) {
  const { en, boy } = videoOlcusu(tarif.olcu);
  const tuval = tuvalYap(en, boy);
  const c = tuval.getContext("2d");
  const kareCiz = ressam.hazirla(en, boy, tarif);
  kareCiz(c, 0);

  const akis = tuval.captureStream(30);
  const kaydedici = new MediaRecorder(akis, { mimeType: VIDEO_TURU, videoBitsPerSecond: 12e6 });
  const parcalar = [];
  kaydedici.ondataavailable = (olay) => parcalar.push(olay.data);

  return new Promise((bitir, hata) => {
    let baslangic = null;

    function kare(simdi) {
      if (kaydedici.state === "inactive") return;
      baslangic ??= simdi;
      const oran = (simdi - baslangic) / 1000 / ressam.sure;
      if (iptalIsareti.aborted || oran >= 1) return kaydedici.stop();
      kareCiz(c, oran);
      ilerleme(oran);
      requestAnimationFrame(kare);
    }

    iptalIsareti.addEventListener("abort", () => kaydedici.state !== "inactive" && kaydedici.stop());
    kaydedici.onstop = () => {
      akis.getTracks().forEach((iz) => iz.stop());
      bitir(iptalIsareti.aborted ? null : new Blob(parcalar, { type: "video/webm" }));
    };
    kaydedici.onerror = (olay) => hata(olay.error);
    kaydedici.start(500);
    requestAnimationFrame(kare);
  });
}
