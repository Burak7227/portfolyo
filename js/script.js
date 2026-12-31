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
kok.classList.add("js");

function temaDugmesiniKur() {
  const dugme = document.querySelector(".tema-dugme");
  let sonGecis = null;

  function etiketiGuncelle() {
    dugme.setAttribute("aria-label", kok.dataset.tema === "koyu" ? "Açık temaya geç" : "Koyu temaya geç");
  }

  function temayiDegistir() {
    kok.dataset.tema = kok.dataset.tema === "koyu" ? "acik" : "koyu";
    temayiKaydet(kok.dataset.tema);
    etiketiGuncelle();
  }

  dugme.addEventListener("click", () => {
    if (!document.startViewTransition || azHareket.matches) {
      temayiDegistir();
      return;
    }
    kok.classList.add("tema-geciyor");
    const gecis = document.startViewTransition(temayiDegistir);
    sonGecis = gecis;
    gecis.finished.finally(() => {
      if (gecis === sonGecis) kok.classList.remove("tema-geciyor");
    });
  });

  window.addEventListener("pageshow", (olay) => {
    const kayitli = kayitliTemayiOku();
    if (!olay.persisted || !kayitli) return;
    kok.dataset.tema = kayitli;
    etiketiGuncelle();
  });

  etiketiGuncelle();
}

function kopruleriKur() {
  const izleyici = new IntersectionObserver((kayitlar) => {
    kayitlar.forEach((kayit) => kayit.target.classList.toggle("durdu", !kayit.isIntersecting));
  });
  document.querySelectorAll(".kopru").forEach((kopru) => izleyici.observe(kopru));
}

function kartiKur() {
  const kart = document.querySelector(".kart");
  if (!kart) return;

  kart.addEventListener("click", () => {
    if (window.matchMedia("(hover: none)").matches) kart.classList.toggle("donuk");
  });
}

function dalgalariKur() {
  document.addEventListener("pointerdown", (olay) => {
    const basilan = olay.target.closest(".dugme, .menu a, .menu-dugme, .tema-dugme");
    if (!basilan || azHareket.matches) return;

    const yer = basilan.getBoundingClientRect();
    const x = olay.clientX - yer.left;
    const y = olay.clientY - yer.top;
    const uzaklik = Math.hypot(Math.max(x, yer.width - x), Math.max(y, yer.height - y));

    const dalga = document.createElement("span");
    dalga.className = "dalga";
    (basilan.querySelector(".tema-dugme-ic") || basilan).append(dalga);
    const hareket = dalga.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(0)`, opacity: 0.4 },
        { transform: `translate(${x}px, ${y}px) scale(${uzaklik / 10})`, opacity: 0 },
      ],
      { duration: 650, easing: "ease-out" },
    );
    hareket.finished.finally(() => dalga.remove());
  });
}

function siradanTiklamaMi(olay) {
  return olay.button === 0 && !olay.ctrlKey && !olay.shiftKey && !olay.metaKey && !olay.altKey;
}

function menuyuKur() {
  const dugme = document.querySelector(".menu-dugme");
  const menu = document.querySelector("#menu");
  const liste = menu.querySelector("ul");
  const secili = menu.querySelector(".secili");

  menu.querySelectorAll("a").forEach((baglanti) => {
    baglanti.addEventListener("click", (olay) => {
      const hedef = baglanti.parentElement;
      if (hedef === secili || azHareket.matches || !siradanTiklamaMi(olay)) return;
      olay.preventDefault();

      const eski = secili.getBoundingClientRect();
      const yeni = hedef.getBoundingClientRect();
      const kayma = `translate(${yeni.left - eski.left}px, ${yeni.top - eski.top}px)`;
      const olcek = `scale(${yeni.width / eski.width}, ${yeni.height / eski.height})`;

      liste.classList.add("geciyor");
      baglanti.classList.add("gidiliyor");
      const hareket = secili.animate([{ transform: "none" }, { transform: `${kayma} ${olcek}` }], {
        pseudoElement: "::before",
        duration: 300,
        easing: "cubic-bezier(0.5, 0, 0.2, 1)",
        fill: "forwards",
      });
      hareket.finished.then(() => {
        window.location.href = baglanti.href;
      });
    });
  });

  window.addEventListener("pageshow", (olay) => {
    if (!olay.persisted) return;
    menuyuAyarla(false);
    liste.classList.remove("geciyor");
    menu.querySelector(".gidiliyor")?.classList.remove("gidiliyor");
    secili.getAnimations({ subtree: true }).forEach((hareket) => hareket.cancel());
  });

  function menuyuAyarla(acikMi) {
    menu.classList.toggle("acik", acikMi);
    dugme.setAttribute("aria-expanded", String(acikMi));
    dugme.setAttribute("aria-label", acikMi ? "Menüyü kapat" : "Menüyü aç");
  }

  dugme.addEventListener("click", () => {
    menuyuAyarla(!menu.classList.contains("acik"));
  });

  document.addEventListener("keydown", (olay) => {
    if (olay.key === "Escape" && menu.classList.contains("acik")) {
      menuyuAyarla(false);
      dugme.focus();
    }
  });
}

function projePenceresiniKur() {
  const pencere = document.querySelector(".pencere");
  if (!pencere) return;

  const gorsel = pencere.querySelector(".pencere-gorsel");
  const baslik = pencere.querySelector("#pencere-baslik");
  const icerik = pencere.querySelector(".pencere-icerik");

  function pencereyiAc(kart) {
    const detay = kart.querySelector(".proje-detay").cloneNode(true);
    gorsel.replaceChildren(kart.querySelector("img").cloneNode());
    baslik.textContent = kart.querySelector("h2").textContent;
    icerik.replaceChildren(...detay.children);
    pencere.showModal();
    pencere.scrollTop = 0;
  }

  document.querySelectorAll(".proje").forEach((kart) => {
    kart.querySelector(".detay-dugme").addEventListener("click", () => pencereyiAc(kart));
  });

  pencere.querySelector(".pencere-kapat").addEventListener("click", () => pencere.close());

  pencere.addEventListener("click", (olay) => {
    if (olay.target === pencere) pencere.close();
  });
}

const EPOSTA_KURALI = /^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

const BOS_UYARILARI = {
  ad: "Adını ve soyadını yaz.",
  eposta: "E-posta adresini yaz.",
  konu: "Mesajının konusunu yaz.",
  mesaj: "Mesajını yaz.",
};

const EPOSTA_BAGI_SINIRI = 2000;

function mesajiHazirla(form) {
  const { ad, eposta, konu, mesaj } = form.elements;
  const kime = document.querySelector('.bilgiler a[href^="mailto:"]').getAttribute("href");
  const baslik = konu.value.trim();
  const govde = `${mesaj.value.trim()}\n\n${ad.value.trim()}\n${eposta.value.trim()}`;
  const kodla = (yazi) => encodeURIComponent(yazi.replace(/\n/g, "\r\n"));
  return {
    bag: `${kime}?subject=${kodla(baslik)}&body=${kodla(govde)}`,
    metin: `Kime: ${kime.replace("mailto:", "")}\nKonu: ${baslik}\n\n${govde}`,
  };
}

function epostaUygulamasiniAc(bag) {
  const baglanti = document.createElement("a");
  baglanti.href = bag;
  baglanti.click();
}

function uyariBul(alan) {
  const deger = alan.value.trim();
  if (deger === "") return BOS_UYARILARI[alan.name];
  if (alan.name === "eposta" && !EPOSTA_KURALI.test(deger)) {
    return "Bu e-posta adresi geçerli değil. Örnek: ad@example.com";
  }
  if (alan.name === "mesaj" && mesajiHazirla(alan.form).bag.length > EPOSTA_BAGI_SINIRI) {
    return "Mesajın bir e-postaya sığmıyor, biraz kısalt.";
  }
  return "";
}

function alaniDenetle(alan) {
  const uyari = uyariBul(alan);
  document.querySelector(`#${alan.id}-hata`).textContent = uyari;
  if (uyari) {
    alan.setAttribute("aria-invalid", "true");
  } else {
    alan.removeAttribute("aria-invalid");
  }
  return uyari === "";
}

function formuKur() {
  const form = document.querySelector("#iletisim-formu");
  if (!form) return;

  const sonuc = document.querySelector("#form-sonuc");
  const gonder = form.querySelector(".dugme-ucan");
  const alanlar = [...form.querySelectorAll("input, textarea")];
  const yedek = document.querySelector("#form-yedek");
  const kopyala = yedek.querySelector("button");
  let sonMetin = "";

  function sonucuYaz(yazi, sinif) {
    sonuc.textContent = yazi;
    sonuc.className = `sonuc ${sinif}`;
  }

  function dugmeyiOynat(sinif) {
    gonder.classList.remove("gonderildi", "reddedildi");
    void gonder.offsetWidth;
    gonder.classList.add(sinif);
  }

  gonder.addEventListener("animationend", () => {
    gonder.classList.remove("gonderildi", "reddedildi");
  });

  form.addEventListener("submit", (olay) => {
    olay.preventDefault();

    const hatalilar = alanlar.filter((alan) => !alaniDenetle(alan));
    if (hatalilar.length > 0) {
      sonucuYaz(`Form gönderilmedi, düzeltilecek alan sayısı: ${hatalilar.length}.`, "sonuc-hatali");
      dugmeyiOynat("reddedildi");
      hatalilar[0].focus();
      return;
    }

    const ad = form.elements.ad.value.trim();
    const { bag, metin } = mesajiHazirla(form);
    sonMetin = metin;
    epostaUygulamasiniAc(bag);
    form.reset();
    sonucuYaz(
      `Teşekkürler ${ad}, mesajın hazır. E-posta uygulaman açılınca oradaki gönder düğmesine bas; mesajın ancak o zaman bana ulaşır.`,
      "sonuc-basarili",
    );
    kopyala.textContent = "Mesajı kopyala";
    yedek.hidden = false;
    dugmeyiOynat("gonderildi");
  });

  kopyala.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(sonMetin);
      kopyala.textContent = "Kopyalandı";
    } catch {
      kopyala.textContent = "Kopyalanamadı";
    }
  });

  alanlar.forEach((alan) => {
    alan.addEventListener("input", () => {
      if (alan.hasAttribute("aria-invalid")) alaniDenetle(alan);
      if (sonuc.textContent) sonucuYaz("", "");
      yedek.hidden = true;
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  temaDugmesiniKur();
  kopruleriKur();
  kartiKur();
  dalgalariKur();
  menuyuKur();
  projePenceresiniKur();
  formuKur();

  document.querySelector(".yil").textContent = new Date().getFullYear();
});
