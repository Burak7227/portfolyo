"use strict";

const KUCUK_CAM = "v-14h-27l18-26h-10l18-26h-8l14-24 14 24h-8l18 26h-10l18 26h-27v14";
const BUYUK_CAM = "v-18h-35l23-34h-13l24-34h-11l18-30 18 30h-11l24 34h-13l23 34h-35v18";

const TEK_CIZGILER = [
  "M12 142h42l52-76 16 22 30-46 62 100h20a30 30 0 0 1 60 0h14",
  "M16 142q12-12 24 0t24 0t24 0h94H110l-16-24h62V38l-42 70h42V50l46 58h-46v10h42l-16 24h22q12-12 24 0t24 0t24 0t24 0",
  "M10 142h20V88h36v54h12V54h38v88h12V96h16a26 26 0 0 1 52 0h16v46h14V40l6-14 6 14v102h14V80h34v62h24",
  "M10 120h34l116-66 116 66h34v22h-62q-10-58-88-74q-78 16-88 74H10z",
  `M12 142h47${KUCUK_CAM}h75${BUYUK_CAM}h80${KUCUK_CAM}h62`,
];

const CIZME_SURESI = 3800;
const DURMA_SURESI = 900;
const SILME_SURESI = 700;
const SAHNE_SURESI = CIZME_SURESI + DURMA_SURESI + SILME_SURESI;

const beklemeEkrani = document.querySelector(".bekleme");
const beklemeCizgi = beklemeEkrani.querySelector(".bekleme-cizgi");
const beklemeKalem = beklemeEkrani.querySelector(".bekleme-kalem");
const beklemeDolgu = beklemeEkrani.querySelector(".bekleme-dolgu");
const beklemeSure = beklemeEkrani.querySelector(".bekleme-sure");
const beklemeAzHareket = window.matchMedia("(prefers-reduced-motion: reduce)");

const bekleyis = { bas: 0, cizimBasi: 0, siraBasi: 0, siraSonu: 0, sahne: -1, boy: 0, istek: 0, kapanis: null };

const yumusat = (x) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);

function beklemeCizimi(simdi) {
  const gecen = simdi - bekleyis.cizimBasi;
  const sahne = Math.floor(gecen / SAHNE_SURESI) % TEK_CIZGILER.length;
  if (sahne !== bekleyis.sahne) {
    bekleyis.sahne = sahne;
    beklemeCizgi.setAttribute("d", TEK_CIZGILER[sahne]);
    bekleyis.boy = beklemeCizgi.getTotalLength();
  }
  const { boy } = bekleyis;
  if (beklemeAzHareket.matches) {
    beklemeCizgi.style.strokeDasharray = "none";
    beklemeKalem.setAttribute("visibility", "hidden");
    return;
  }
  const an = gecen % SAHNE_SURESI;
  const cizilen = yumusat(Math.min(an / CIZME_SURESI, 1)) * boy;
  const silinen = yumusat(Math.max((an - CIZME_SURESI - DURMA_SURESI) / SILME_SURESI, 0)) * boy;
  beklemeCizgi.style.strokeDasharray = `0 ${silinen} ${Math.max(cizilen - silinen, 0)} ${boy + 10}`;
  const uc = beklemeCizgi.getPointAtLength(cizilen);
  const kalkis = Math.min(Math.max((an - CIZME_SURESI) / 300, 0), 1) * 10;
  const titreme = an < CIZME_SURESI ? Math.sin(an / 70) * 4 : 0;
  beklemeKalem.setAttribute("transform", `translate(${uc.x} ${uc.y - kalkis}) rotate(${titreme})`);
}

function beklemeSuresi(simdi) {
  const { bas, siraBasi, siraSonu } = bekleyis;
  const siradaMi = simdi < siraSonu;
  beklemeSure.textContent = siradaMi
    ? `${Math.ceil((siraSonu - simdi) / 1000)} sn kaldı`
    : `${Math.floor((simdi - bas) / 1000)} sn geçti`;
  beklemeDolgu.classList.toggle("gidip-gelen", !siradaMi);
  beklemeDolgu.style.transform = siradaMi ? `scaleX(${(simdi - siraBasi) / (siraSonu - siraBasi)})` : "";
}

function beklemeKaresi() {
  const simdi = performance.now();
  beklemeCizimi(simdi);
  beklemeSuresi(simdi);
  bekleyis.istek = requestAnimationFrame(beklemeKaresi);
}

const beklemeAcikMi = () => !beklemeEkrani.hidden && !bekleyis.kapanis;

function beklemeyiBaslat(metin) {
  const acik = beklemeAcikMi();
  bekleyis.kapanis?.cancel();
  bekleyis.kapanis = null;
  bekleyis.bas = performance.now();
  bekleyis.siraSonu = 0;
  beklemeEkrani.querySelector(".bekleme-metin").textContent = `“${metin}”`;
  if (acik) return;
  bekleyis.cizimBasi = bekleyis.bas;
  bekleyis.sahne = -1;
  beklemeEkrani.hidden = false;
  cancelAnimationFrame(bekleyis.istek);
  beklemeKaresi();
}

function beklemeyiYaz(yazi, kalanSaniye = 0) {
  bekleyis.siraBasi = performance.now();
  bekleyis.siraSonu = kalanSaniye ? bekleyis.siraBasi + kalanSaniye * 1000 : 0;
  beklemeEkrani.querySelector(".bekleme-yazi").textContent = yazi;
}

async function beklemeyiBitir() {
  if (!beklemeAcikMi()) return;
  cancelAnimationFrame(bekleyis.istek);
  const kapanis = beklemeEkrani.animate(
    beklemeAzHareket.matches
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 0 100%)" }],
    { duration: beklemeAzHareket.matches ? 200 : 700, easing: "ease-in-out" },
  );
  bekleyis.kapanis = kapanis;
  try {
    await kapanis.finished;
  } catch {
    return;
  }
  bekleyis.kapanis = null;
  beklemeEkrani.hidden = true;
}
