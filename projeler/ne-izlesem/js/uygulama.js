function depodanOku(anahtar) {
  try {
    return localStorage.getItem(anahtar);
  } catch {
    return null;
  }
}

const TEMA_ANAHTARI = "portfolyo-tema";
document.documentElement.dataset.tema = depodanOku(TEMA_ANAHTARI) === "koyu" ? "koyu" : "acik";

function temaDugmesiniKur() {
  const kok = document.documentElement;
  const dugme = document.querySelector(".tema-dugme");
  const etiketiYaz = () =>
    dugme.setAttribute("aria-label", kok.dataset.tema === "koyu" ? "Açık temaya geç" : "Koyu temaya geç");

  function temayiDegistir() {
    kok.dataset.tema = kok.dataset.tema === "koyu" ? "acik" : "koyu";
    etiketiYaz();
    try {
      localStorage.setItem(TEMA_ANAHTARI, kok.dataset.tema);
    } catch {}
  }

  dugme.addEventListener("click", () => {
    if (!document.startViewTransition || azHareket()) temayiDegistir();
    else document.startViewTransition(temayiDegistir);
  });
  window.addEventListener("pageshow", (olay) => {
    const kayitli = depodanOku(TEMA_ANAHTARI);
    if (!olay.persisted || !kayitli) return;
    kok.dataset.tema = kayitli;
    etiketiYaz();
  });
  etiketiYaz();
}

const LISTE_ANAHTARI = "ne-izlesem-liste";
const SAYFA_BOYU = 6;
const AFIS_ADRESI = "https://image.tmdb.org/t/p/w342";

let sonuc = null;
let sira = [];
let gosterilen = 0;
let sonSurpriz = null;
let kayitlar = [];

const sec = (secici, kok = document) => kok.querySelector(secici);
const hepsiniSec = (secici, kok = document) => [...kok.querySelectorAll(secici)];
const azHareket = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const tirnakla = (kelime) => `“${kelime}”`;

function oynat(oge, kareler, secenekler) {
  if (azHareket()) return;
  oge.animate(kareler, { easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards", ...secenekler });
}

function kaydir(oge) {
  oge.scrollIntoView({ behavior: azHareket() ? "auto" : "smooth", block: "start" });
}

function buyukBasla(yazi) {
  return yazi.charAt(0).toLocaleUpperCase("tr") + yazi.slice(1);
}

function bicimAdi(yapim) {
  return yapim.tur === "film" ? "Film" : "Dizi";
}

function yilYaz(yapim) {
  if (yapim.devam) return `${yapim.yil}–sürüyor`;
  return yapim.bitis && yapim.bitis !== yapim.yil ? `${yapim.yil}–${yapim.bitis}` : String(yapim.yil);
}

function sureYazisi(yapim) {
  if (yapim.tur === "film") return sureYaz(yapim.sure);
  const [enAz, enCok] = yapim.bolum;
  return `${yapim.sezon} sezon, bölümü ${enAz === enCok ? enAz : `${enAz}\u2060–\u2060${enCok}`}\u00a0dk`;
}

function kapagiDoldur(kutu, yapim, adiOlsun = true) {
  kutu.innerHTML = kapakCiz(yapim);
  if (adiOlsun) {
    const ad = document.createElement("span");
    ad.className = `kapak-ad ${kapakYaziSinifi(yapim.ad)}`;
    ad.textContent = yapim.ad;
    kutu.append(ad);
  }
  kutu.append(afisHazirla(yapim));
}

function afisHazirla(yapim) {
  const afis = document.createElement("img");
  afis.className = "afis";
  afis.alt = "";
  afis.loading = "lazy";
  afis.referrerPolicy = "no-referrer";
  afis.addEventListener("load", () => afis.classList.add("yuklendi"));
  afis.addEventListener("error", () => afis.remove());
  afis.src = AFIS_ADRESI + yapim.afis;
  return afis;
}

function bilgiYaz(satir, baslik, kisiler) {
  if (!kisiler || kisiler.length === 0) {
    satir.remove();
    return;
  }
  sec("dt", satir).textContent = baslik;
  sec("dd", satir).textContent = kisiler.join(", ");
}

function yapanBasligi(yapim) {
  if (yapim.yonetmen) return yapim.yonetmen.length > 1 ? "Yönetmenler" : "Yönetmen";
  return yapim.yaratan?.length > 1 ? "Yaratıcılar" : "Yaratıcı";
}

function nedeniYaz(kart, { kaynak, uyan, uymayan }) {
  sec(".neden strong", kart).textContent = kaynak ? `${kaynak} ile ortak yanları:` : "Neden önerildi:";
  sec(".neden span", kart).textContent = uyan.join(", ");
  sec(".uymayan span", kart).textContent = uymayan.join(", ");
  if (uyan.length === 0) sec(".neden", kart).remove();
  if (uymayan.length === 0) sec(".uymayan", kart).remove();
}

function kartHazirla(oneri) {
  const { yapim } = oneri;
  const kart = sec("#kart-kalibi").content.firstElementChild.cloneNode(true);
  kapagiDoldur(sec(".kapak", kart), yapim);
  sec("h3", kart).textContent = yapim.ad;
  sec(".ozgun", kart).textContent = yapim.ozgun || "";
  sec(".kart-turler", kart).textContent = `${bicimAdi(yapim)} / ${yapim.turler.join(", ")}`;
  sec(".ozet", kart).textContent = yapim.ozet;
  bilgiYaz(sec(".oyuncular", kart), yapim.kadro || "Oyuncular", yapim.oyuncular);
  bilgiYaz(sec(".yapan", kart), yapanBasligi(yapim), yapim.yonetmen || yapim.yaratan);
  nedeniYaz(kart, oneri);
  sec(".yil", kart).textContent = yilYaz(yapim);
  sec(".sure", kart).textContent = sureYazisi(yapim);
  sec(".ekle", kart).dataset.ad = yapim.ad;
  return kart;
}

function istekBosMu({ metin }) {
  return !metin && sonuc.olcutler.length === 0;
}

function anaDurumuYaz(istek) {
  const { bilinmeyen, tam, yakin, yapim } = sonuc;
  if (istekBosMu(istek)) {
    return "Perde hazır. Yukarıya aklındakini yaz ya da bir kategori seç, öneriler burada sıralansın.";
  }
  if (sira.length === 0) {
    if (bilinmeyen.length > 0) {
      return `${bilinmeyen.map(tirnakla).join(", ")} için bir şey bulamadım. Bunlardan birini deneyebilirsin:`;
    }
    return sonuc.olcutler.length > 0
      ? "Listede buna uyan bir yapım yok. Bunlardan birini deneyebilirsin:"
      : "Yazdığından ne istediğini çıkaramadım. Tür, konu, oyuncu ya da yıl yazabilirsin. Örneğin:";
  }
  if (yapim && tam.length > 0) return `${yapim.ad} listede var. ${yakin.length > 0 ? "Benzerlerini de ekledim." : ""}`;
  if (tam.length > 0) return `${tam.length} yapım isteğine tam uyuyor.`;
  return "İsteğinin tamamına uyan bir yapım yok. En çok yaklaşanlar aşağıda.";
}

function ekDurumuYaz() {
  const { olcutler, bilinmeyen, duzeltilen } = sonuc;
  const cumleler = duzeltilen.map((d) => `${tirnakla(d.yazilan)} yerine ${tirnakla(d.okunan)} aradım.`);
  if (sira.length > 0) {
    if (bilinmeyen.length > 0) cumleler.push(`${bilinmeyen.map(tirnakla).join(", ")} dışında kalanlara baktım.`);
    cumleler.push(`Aranan: ${olcutler.map((o) => (o.ters ? `${o.ad} olmasın` : o.ad)).join(", ")}.`);
  }
  return cumleler.join(" ");
}

function aramaDugmesi(yazi) {
  const satir = document.createElement("li");
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.textContent = yazi;
  satir.append(dugme);
  return satir;
}

function denemeleriGoster(istek) {
  const kutu = sec(".oneri-dugmeleri");
  kutu.hidden = istekBosMu(istek) || sira.length > 0;
  if (kutu.hidden) return;
  const adlar = [...sonuc.bilinmeyen.flatMap(benzerKonular), "komedi", "uzay", "gerçek hikâye", "90'lar suç"];
  kutu.replaceChildren(...[...new Set(adlar)].slice(0, 5).map(aramaDugmesi));
}

function istegiOku() {
  return {
    metin: sec("#kelimeler").value.trim(),
    turler: hepsiniSec("#kategori-listesi input:checked").map((kutu) => kutu.value),
    bicim: sec('input[name="bicim"]:checked').value,
  };
}

function seridiOynat(istek) {
  sec(".uyan-sayisi").textContent = istekBosMu(istek) ? YAPIMLAR.length : sonuc.tam.length;
  const kareler = sira.length > 1 ? sira.map((oneri) => oneri.yapim) : YAPIMLAR.slice(25);
  hepsiniSec(".kare-kapak").forEach((kare, i) => kapagiDoldur(kare, kareler[i], false));

  oynat(sec(".kareler"), [{ transform: "var(--kare-ilerle)" }, { transform: "none" }], { duration: 520 });
  oynat(sec(".supurge"), [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], {
    duration: 900,
    delay: 200,
    easing: "linear",
  });
}

function listeyiBosalt() {
  gosterilen = 0;
  sec("#tam-liste").replaceChildren();
  sec("#yakin-liste").replaceChildren();
  sec("#yakin-bolum").hidden = true;
  sec(".liste-bitti").textContent = "";
}

function yakinBasligi() {
  const benzerMi = sonuc.yakin[0]?.kaynak;
  return benzerMi ? `Tam eşleşme değil: ${benzerMi} sevene yakın gelenler` : "Tam eşleşme değil, ama yakın";
}

function siradakileriGoster() {
  const yeniler = sira.slice(gosterilen, gosterilen + SAYFA_BOYU).map(kartHazirla);
  yeniler.forEach((kart, i) => {
    const yakinMi = gosterilen + i >= sonuc.tam.length;
    sec(yakinMi ? "#yakin-liste" : "#tam-liste").append(kart);
    oynat(
      kart,
      [
        { opacity: 0, transform: "translateY(26px)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: 380,
        delay: i * 55,
      },
    );
  });
  gosterilen += yeniler.length;
  sec("#yakin-bolum").hidden = gosterilen <= sonuc.tam.length;
  sec(".ara-baslik").textContent = yakinBasligi();
  devamDugmesiniAyarla();
  eklemeDugmeleriniAyarla();
  return yeniler;
}

function devamDugmesiniAyarla() {
  const bitti = gosterilen >= sira.length;
  sec(".devam span").textContent = "Başka öneriler";
  sec(".devam").hidden = bitti;
  sec(".liste-bitti").textContent =
    bitti && sira.length > 1 ? `Hepsi bu kadar, ${sira.length} önerinin tamamını gördün.` : "";
}

function ara() {
  const istek = istegiOku();
  sonuc = onerileriBul(istek);
  sira = [...sonuc.tam, ...sonuc.yakin];
  sonSurpriz = null;
  sec(".durum-ana").textContent = anaDurumuYaz(istek);
  sec(".durum-ek").textContent = ekDurumuYaz();
  sec(".temizle").hidden = istekBosMu(istek);
  denemeleriGoster(istek);
  listeyiBosalt();
  siradakileriGoster();
  seridiOynat(istek);
}

function devamEt() {
  if (sonSurpriz) {
    surprizYap();
    return;
  }
  const [ilkYeni] = siradakileriGoster();
  sec("h3", ilkYeni).focus({ preventScroll: true });
}

function metniAra(yazi) {
  sec("#kelimeler").value = yazi;
  ara();
  kaydir(sec("#oneriler"));
}

function secimleriTemizle() {
  hepsiniSec("#kategori-listesi input").forEach((kutu) => (kutu.checked = false));
  sec('input[name="bicim"][value="hepsi"]').checked = true;
  sec("#kelimeler").value = "";
  ara();
  sec("#kelimeler").focus({ preventScroll: true });
}

function surprizHavuzu() {
  if (istekBosMu(istegiOku())) return YAPIMLAR.map((yapim) => ({ yapim, uyan: [], uymayan: [] }));
  return sonuc.tam.length > 0 ? sonuc.tam : sonuc.yakin;
}

function surprizYap() {
  const onceki = sonSurpriz;
  ara();
  kaydir(sec("#oneriler"));
  const havuz = surprizHavuzu();
  if (havuz.length === 0) return;

  const adaylar = havuz.length > 1 ? havuz.filter((oneri) => oneri.yapim !== onceki) : havuz;
  const secilen = adaylar[Math.floor(Math.random() * adaylar.length)];
  sonSurpriz = secilen.yapim;
  surpriziGoster(secilen, havuz.length);
}

function surpriziGoster(oneri, havuzBoyu) {
  listeyiBosalt();
  const nereden = havuzBoyu > 1 ? `${havuzBoyu} yapım arasından rastgele çıktı.` : "Bu isteğe uyan tek yapım bu.";
  sec(".durum-ana").textContent = `Sürpriz: ${oneri.yapim.ad}. ${nereden}`;
  const kart = kartHazirla(oneri);
  kart.classList.add("surpriz-kart");
  sec("#tam-liste").append(kart);
  sec(".devam span").textContent = "Başka sürpriz";
  sec(".devam").hidden = havuzBoyu < 2;
  eklemeDugmeleriniAyarla();
  oynat(
    kart,
    [
      { opacity: 0, transform: "translateY(-60px) rotate(-5deg)" },
      { opacity: 1, transform: "none" },
    ],
    {
      duration: 560,
    },
  );
}

function kayitlariOku() {
  try {
    const adlar = JSON.parse(depodanOku(LISTE_ANAHTARI)) || [];
    return adlar.filter((ad) => YAPIMLAR.some((yapim) => yapim.ad === ad));
  } catch {
    return [];
  }
}

function kayitlariYaz() {
  try {
    localStorage.setItem(LISTE_ANAHTARI, JSON.stringify(kayitlar));
  } catch {}
}

function kaydiDegistir(ad) {
  kayitlar = kayitlar.includes(ad) ? kayitlar.filter((kayit) => kayit !== ad) : [...kayitlar, ad];
  kayitlariYaz();
  kayitlariGoster();
}

function eklemeDugmeleriniAyarla() {
  hepsiniSec(".ekle").forEach((dugme) => {
    const ekli = kayitlar.includes(dugme.dataset.ad);
    dugme.classList.toggle("ekli", ekli);
    dugme.setAttribute("aria-label", `${ekli ? "Listende" : "Listeme ekle"}: ${dugme.dataset.ad}`);
    sec("span", dugme).textContent = ekli ? "Listende" : "Listeme ekle";
  });
}

function kayitSatiri(ad) {
  const yapim = YAPIMLAR.find((aday) => aday.ad === ad);
  const satir = sec("#kayit-kalibi").content.firstElementChild.cloneNode(true);
  kapagiDoldur(sec(".kapak", satir), yapim, false);
  sec("strong", satir).textContent = ad;
  sec("span", satir).textContent = `${bicimAdi(yapim)}, ${yilYaz(yapim)}, ${sureYazisi(yapim)}`;
  sec(".cikar", satir).dataset.ad = ad;
  sec(".cikar", satir).setAttribute("aria-label", `Çıkar: ${ad}`);
  return satir;
}

function kayitlariGoster() {
  sec("#kayitlar").replaceChildren(...kayitlar.map(kayitSatiri));
  sec(".liste-bos").hidden = kayitlar.length > 0;
  sec(".liste-sayisi").textContent = kayitlar.length;
  eklemeDugmeleriniAyarla();
}

function kayitCikar(ad) {
  const yer = kayitlar.indexOf(ad);
  kaydiDegistir(ad);
  const siradaki = hepsiniSec(".cikar")[Math.min(yer, kayitlar.length - 1)];
  (siradaki || sec("#liste")).focus({ preventScroll: true });
}

function kategorileriCiz() {
  const satirlar = Object.keys(TURLER).map((ad) => {
    const satir = sec("#kategori-kalibi").content.firstElementChild.cloneNode(true);
    sec("input", satir).value = ad;
    sec("span", satir).textContent = buyukBasla(ad);
    return satir;
  });
  sec("#kategori-listesi").append(...satirlar);
}

function kartTiklamasi({ target }) {
  const ekle = target.closest(".ekle");
  if (!ekle) return;
  kaydiDegistir(ekle.dataset.ad);
  oynat(sec("svg", ekle), [{ transform: "scale(0.2) rotate(-90deg)" }, { transform: "none" }], { duration: 320 });
}

function basla() {
  temaDugmesiniKur();
  kategorileriCiz();
  kayitlar = kayitlariOku();

  sec("#arama-formu").addEventListener("submit", (olay) => {
    olay.preventDefault();
    ara();
    if (sec("#kelimeler").value.trim()) kaydir(sec("#oneriler"));
  });
  sec("#kelimeler").addEventListener("input", ({ target }) => {
    if (!target.value.trim()) ara();
  });
  sec(".suzgec").addEventListener("change", ara);

  [".ornekler", ".oneri-dugmeleri"].forEach((secici) => {
    sec(secici).addEventListener("click", ({ target }) => {
      if (target.matches("button")) metniAra(target.textContent);
    });
  });
  sec(".oneriler").addEventListener("click", kartTiklamasi);
  sec("#kayitlar").addEventListener("click", ({ target }) => {
    if (target.matches(".cikar")) kayitCikar(target.dataset.ad);
  });
  sec(".devam").addEventListener("click", devamEt);
  sec(".surpriz").addEventListener("click", surprizYap);
  sec(".temizle").addEventListener("click", secimleriTemizle);

  ara();
  kayitlariGoster();
}

document.addEventListener("DOMContentLoaded", basla);
