"use strict";

RESSAMLAR.push({
  kimlik: "canli",
  ad: "Canlı",
  aciklama: "Suyu, bulutu ve ışığı hareket eden gerçekçi fotoğraf, videosu da iner",
  sure: 10,
  hazirla: (en, boy, tarif) => (c, an) => {
    const kare = sahneKaresi(tarif.sahne, en, boy, an);
    if (kare) c.drawImage(kare, 0, 0);
    else resmiOrt(c, tarif.sahne.resim, en, boy);
  },
  ciz(c, en, boy, tarif) {
    this.hazirla(en, boy, tarif)(c, 0.12);
  },
});
