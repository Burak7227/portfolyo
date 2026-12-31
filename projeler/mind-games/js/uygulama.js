const kok = document.documentElement;
const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");

const TEMA_ANAHTARI = "portfolyo-tema";

function kayitliTemayiOku() {
  try {
    return localStorage.getItem(TEMA_ANAHTARI);
  } catch {
    return null;
  }
}

function temayiKaydet(tema) {
  try {
    localStorage.setItem(TEMA_ANAHTARI, tema);
  } catch {}
}

kok.dataset.tema = kayitliTemayiOku() === "koyu" ? "koyu" : "acik";

function temaDugmesiniKur() {
  const dugme = document.querySelector(".tema-dugme");

  function etiketiGuncelle() {
    dugme.setAttribute("aria-label", kok.dataset.tema === "koyu" ? "Açık temaya geç" : "Koyu temaya geç");
  }

  function temayiDegistir() {
    kok.dataset.tema = kok.dataset.tema === "koyu" ? "acik" : "koyu";
    temayiKaydet(kok.dataset.tema);
    etiketiGuncelle();
  }

  dugme.addEventListener("click", () => {
    if (!document.startViewTransition || azHareket.matches) temayiDegistir();
    else document.startViewTransition(temayiDegistir);
  });
  window.addEventListener("pageshow", (olay) => {
    const kayitli = kayitliTemayiOku();
    if (!olay.persisted || !kayitli) return;
    kok.dataset.tema = kayitli;
    etiketiGuncelle();
  });
  etiketiGuncelle();
}

function ogeYap(etiket, sinif, yazi) {
  const oge = document.createElement(etiket);
  if (sinif) oge.className = sinif;
  if (yazi) oge.textContent = yazi;
  return oge;
}

function resimYap(adres, genislik, yukseklik) {
  const resim = ogeYap("img");
  resim.width = genislik;
  resim.height = yukseklik;
  resim.alt = "";
  resim.loading = "lazy";
  resim.src = adres;
  return resim;
}

const sadelestir = (yazi) =>
  yazi
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .trim();

const kapakAdresi = (oyun) => `gorseller/kapaklar/${oyun.kod}.webp`;

function oyunAdresi(oyun) {
  return SITE_ADRESI + (oyun.menulu ? `oyunlar/${oyun.kod}/` : `lobi/?id=${oyun.kod}`);
}

function seridiKur() {
  const serit = document.querySelector(".serit-ic");
  [...OYUNLAR, ...OYUNLAR].forEach((oyun) => {
    const resim = resimYap(kapakAdresi(oyun), 480, 288);
    resim.loading = "eager";
    serit.append(resim);
  });
}

function oyunKartiYap(oyun) {
  const kart = ogeYap("li", "oyun");
  const kapak = ogeYap("div", "oyun-kapak");
  const baslik = ogeYap("h3");
  const baglanti = ogeYap("a", "", oyun.ad);
  const etiketler = ogeYap("p", "oyun-etiket");

  baglanti.href = oyunAdresi(oyun);
  baglanti.target = "_blank";
  baglanti.rel = "noopener";
  baslik.append(baglanti);
  kapak.append(resimYap(kapakAdresi(oyun), 480, 288));

  etiketler.append(ogeYap("span", "", oyun.zorluk));
  if (oyun.ikiKisi) etiketler.append(ogeYap("span", "", "Aynı cihazda iki kişi"));
  if (oyun.gunluk) etiketler.append(ogeYap("span", "", "Günün bulmacası"));

  kart.append(kapak, baslik, ogeYap("p", "oyun-aciklama", oyun.aciklama), etiketler);
  return kart;
}

function oyunListesiniKur() {
  const liste = document.querySelector("#oyun-listesi");
  const arama = document.querySelector("#oyun-ara");
  const sonuc = document.querySelector("#oyun-sonuc");
  const suzgecler = [...document.querySelectorAll("[data-suzgec]")];
  const kartlar = OYUNLAR.map((oyun) => ({ oyun, kart: oyunKartiYap(oyun) }));
  let secili = "hepsi";

  function uygunMu(oyun) {
    const suzgectenGecti = secili === "hepsi" || oyun[secili] === true;
    return suzgectenGecti && sadelestir(oyun.ad).includes(sadelestir(arama.value));
  }

  function listeyiGuncelle() {
    kartlar.forEach(({ oyun, kart }) => (kart.hidden = !uygunMu(oyun)));
    const adet = kartlar.filter(({ kart }) => !kart.hidden).length;
    sonuc.textContent = adet ? `${adet} oyun gösteriliyor` : "Bu adda bir oyun yok. Başka bir ad dene.";
  }

  suzgecler.forEach((dugme) => {
    dugme.addEventListener("click", () => {
      secili = dugme.dataset.suzgec;
      suzgecler.forEach((d) => d.setAttribute("aria-pressed", d === dugme));
      listeyiGuncelle();
    });
  });
  arama.addEventListener("input", listeyiGuncelle);

  liste.append(...kartlar.map(({ kart }) => kart));
  listeyiGuncelle();
}

function turKartiYap(oyunKodu, tur) {
  const kart = ogeYap("li", "tur");
  const yazi = ogeYap("div");
  yazi.append(ogeYap("h3", "", tur.ad), ogeYap("p", "", tur.kural));
  kart.append(resimYap(`gorseller/turler/${oyunKodu}-${tur.kod}.webp`, 400, 240), yazi);
  return kart;
}

function turleriKur() {
  const liste = document.querySelector("#tur-listesi");
  const dugmeler = [...document.querySelectorAll("[data-turler]")];

  function goster(oyunKodu) {
    liste.replaceChildren(...TURLER[oyunKodu].map((tur) => turKartiYap(oyunKodu, tur)));
    dugmeler.forEach((d) => d.setAttribute("aria-pressed", d.dataset.turler === oyunKodu));
  }

  dugmeler.forEach((d) => d.addEventListener("click", () => goster(d.dataset.turler)));
  goster("satranc");
}

function galeriyiKur() {
  const pencere = document.querySelector(".buyuk");
  const resim = pencere.querySelector("img");
  const yazi = pencere.querySelector(".buyuk-yazi");
  const sayac = pencere.querySelector(".buyuk-sayac");
  const kareler = [...document.querySelectorAll(".kare")];
  let sira = 0;

  function goster(yeniSira) {
    sira = (yeniSira + kareler.length) % kareler.length;
    const kucuk = kareler[sira].querySelector("img");
    resim.width = kucuk.width;
    resim.height = kucuk.height;
    resim.src = kucuk.getAttribute("src");
    resim.alt = kucuk.alt;
    yazi.textContent = kareler[sira].parentElement.querySelector("figcaption").textContent;
    sayac.textContent = `${sira + 1} / ${kareler.length}`;
    if (!azHareket.matches) {
      resim.animate([{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    }
  }

  kareler.forEach((kare, i) => {
    kare.addEventListener("click", () => {
      goster(i);
      pencere.showModal();
    });
  });

  pencere.querySelector(".buyuk-onceki").addEventListener("click", () => goster(sira - 1));
  pencere.querySelector(".buyuk-sonraki").addEventListener("click", () => goster(sira + 1));
  pencere.querySelector(".buyuk-kapat").addEventListener("click", () => pencere.close());

  pencere.addEventListener("keydown", (olay) => {
    if (olay.key === "ArrowLeft") goster(sira - 1);
    if (olay.key === "ArrowRight") goster(sira + 1);
  });

  pencere.addEventListener("click", (olay) => {
    if (olay.target === pencere || olay.target.classList.contains("buyuk-sahne")) pencere.close();
  });

  pencere.addEventListener("close", () => kareler[sira].focus());
}

function vitriniKur() {
  const alan = document.querySelector(".vitrin");
  const sahne = document.querySelector(".vitrin-ic");
  if (azHareket.matches || !window.matchMedia("(hover: hover)").matches) return;

  function egil(donusX, donusY) {
    sahne.animate([{ transform: `rotateX(${donusX}deg) rotateY(${donusY}deg)` }], {
      duration: 500,
      easing: "ease-out",
      fill: "forwards",
    });
  }

  alan.addEventListener("pointermove", (olay) => {
    const kutu = alan.getBoundingClientRect();
    const x = (olay.clientX - kutu.left) / kutu.width - 0.5;
    const y = (olay.clientY - kutu.top) / kutu.height - 0.5;
    egil(-y * 8, x * 12);
  });
  alan.addEventListener("pointerleave", () => egil(3, -9));
}

document.addEventListener("DOMContentLoaded", () => {
  temaDugmesiniKur();
  seridiKur();
  oyunListesiniKur();
  turleriKur();
  galeriyiKur();
  vitriniKur();
});
