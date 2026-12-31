"use strict";

const bul = (secici) => document.querySelector(secici);

const form = bul("#uretim-formu");
const kutu = bul("#kelimeler");
const uyari = bul("#kelime-uyari");
const sahne = bul(".sahne");
const cihaz = bul(".cihaz");
const onizleme = bul("#onizleme");
const canliTuval = bul("#canli-onizleme");
const oynatDugmesi = bul("#oynat");
const videoDugmesi = bul("#video");
const durumYazisi = bul(".durum");

const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");

const durum = { metin: "", kategori: "canli", platform: "bilgisayar", sira: 1, tarif: null };
let isNo = 0;

const ressamBul = (kimlik) => RESSAMLAR.find((ressam) => ressam.kimlik === kimlik);
const secilen = (ad) => form.elements[ad].value;
const ekraniBekle = () => new Promise((bitir) => requestAnimationFrame(() => setTimeout(bitir)));

function kategorileriKur() {
  const liste = bul(".kategoriler");
  for (const { kimlik, ad } of RESSAMLAR) {
    const etiket = document.createElement("label");
    etiket.className = "kategori";
    const secim = Object.assign(document.createElement("input"), { type: "radio", name: "kategori", value: kimlik });
    secim.checked = kimlik === durum.kategori;
    const resim = Object.assign(document.createElement("canvas"), {
      width: 1,
      height: 1,
      className: `kucuk kucuk-${kimlik}`,
    });
    resim.setAttribute("aria-hidden", "true");
    const yazi = document.createElement("span");
    yazi.textContent = ad;
    etiket.append(secim, resim, yazi);
    liste.append(etiket);
  }
}

function kucukResimleriCiz(metin, no) {
  const bostaCalistir = window.requestIdleCallback || ((is) => setTimeout(is, 60));
  const sira = [...RESSAMLAR];
  function sonraki() {
    const ressam = sira.shift();
    if (!ressam || no !== isNo) return;
    const pikselMi = ressam.kimlik === "piksel";
    const kenar = pikselMi ? 300 : 220;
    const [x, y, parca] = pikselMi ? [114, 60, 144] : [0, 0, kenar];
    const tarif = { ...tarifKur(metin, ressam.kimlik, "tablet", 1), olcu: { en: kenar, boy: kenar } };
    const tuval = tuvalYap(kenar, kenar);
    ressam.ciz(tuval.getContext("2d"), kenar, kenar, tarif);
    const hedef = bul(`.kucuk-${ressam.kimlik}`);
    [hedef.width, hedef.height] = [216, 216];
    const c = hedef.getContext("2d");
    c.imageSmoothingEnabled = !pikselMi;
    c.drawImage(tuval, x, y, parca, parca, 0, 0, 216, 216);
    bostaCalistir(sonraki);
  }
  bostaCalistir(sonraki);
}

function uyar(yazi) {
  uyari.textContent = yazi;
  kutu.toggleAttribute("aria-invalid", yazi !== "");
  if (yazi) kutu.setAttribute("aria-invalid", "true");
}

function sayaciGuncelle() {
  bul(".sayac").textContent = `${kutu.value.length}/${kutu.maxLength}`;
}

function metniDenetle() {
  const metin = kutu.value.trim().slice(0, kutu.maxLength);
  const denetim = argoyuDenetle(metin);
  if (!denetim.temiz) {
    kutu.value = denetim.sansurlu;
    sayaciGuncelle();
    const sozler = denetim.sozler.map((soz) => `“${soz}”`).join(", ");
    uyar(`${sozler} arka plana uygun değil, onu sansürledim. Yerine başka bir kelime yazar mısın?`);
    kutu.focus();
    kutu.setSelectionRange(...denetim.yer);
    return null;
  }
  if (!metniCoz(metin).length) {
    uyar(
      metin
        ? "Burada çizebileceğim bir kelime bulamadım. Örneğin “orman gece” yazabilirsin."
        : "Önce bir iki kelime yaz. Örneğin “deniz gün batımı”.",
    );
    kutu.focus();
    return null;
  }
  uyar("");
  return metin;
}

async function uret(sira = 1) {
  const metin = metniDenetle();
  if (metin === null) return;

  const no = ++isNo;
  videoIptal?.abort();
  canliyiDurdur();
  Object.assign(durum, { metin, kategori: secilen("kategori"), platform: secilen("platform"), sira });
  const ressam = ressamBul(durum.kategori);
  bul(".kategori-aciklama").textContent = `${ressam.ad}: ${ressam.aciklama}.`;
  cihaz.dataset.cihaz = durum.platform.replace("2k", "");
  sahne.setAttribute("aria-busy", "true");
  durumYazisi.textContent = "Arka plan hazırlanıyor.";
  await ekraniBekle();
  if (no !== isNo) return;

  try {
    const tarif = tarifKur(metin, durum.kategori, durum.platform, sira);
    const { en, boy } = tarif.olcu;
    [onizleme.width, onizleme.height] = [en, boy];
    ressam.ciz(onizleme.getContext("2d"), en, boy, tarif);
    durum.tarif = tarif;
    onizleme.setAttribute("aria-label", `${ressam.ad} türünde arka plan: ${metin}`);
    anlasilanlariYaz(tarif, ressam);
    canliyiHazirla(ressam, tarif);
    durumYazisi.textContent = `Hazır: ${ressam.ad}, ${tarif.olcu.ad.toLocaleLowerCase("tr")}, ${en} x ${boy}, ${sira}. çeşit.`;
    kucukResimleriCiz(metin, no);
  } catch (hata) {
    console.error(hata);
    durumYazisi.textContent = "Bu resmi çizerken bir sorun çıktı. “Başka bir tane”yi dener misin?";
  }
  sahne.setAttribute("aria-busy", "false");
}

const canli = { kareCiz: null, gecen: 0.12, sonZaman: 0, oynuyor: false, gorunur: true, istek: 0 };

function canliyiHazirla(ressam, tarif) {
  const canliMi = Boolean(ressam.hazirla);
  canliTuval.hidden = !canliMi;
  oynatDugmesi.hidden = !canliMi;
  videoDugmesi.hidden = !canliMi || !VIDEO_TURU;
  bul(".video-not").hidden = !canliMi;
  if (!canliMi) return;

  const { en, boy } = tarif.olcu;
  const oran = Math.min(1, (onizleme.clientWidth * Math.min(devicePixelRatio, 1.5)) / en, 1280 / Math.max(en, boy));
  [canliTuval.width, canliTuval.height] = [Math.round(en * oran), Math.round(boy * oran)];
  canliTuval.setAttribute("aria-label", onizleme.getAttribute("aria-label"));
  canli.kareCiz = ressam.hazirla(canliTuval.width, canliTuval.height, tarif);
  canli.sure = ressam.sure;
  canli.gecen = 0.12;
  canli.kareCiz(canliTuval.getContext("2d"), canli.gecen);

  const video = videoOlcusu(tarif.olcu);
  bul(".video-not").textContent = VIDEO_TURU
    ? `Video ${ressam.sure} saniyelik kesintisiz bir döngüdür (WebM, ${video.en} x ${video.boy}). Bilgisayarda Lively Wallpaper gibi bir programla canlı arka plan olur.`
    : "Tarayıcın video kaydını desteklemiyor, bu yüzden canlı arka planı yalnız PNG olarak indirebilirsin.";
  if (azHareket.matches) dugmeyiYaz();
  else canliyiOynat();
}

function dugmeyiYaz() {
  oynatDugmesi.textContent = canli.oynuyor ? "Durdur" : "Oynat";
}

function canliyiOynat() {
  if (!canli.kareCiz) return;
  canli.oynuyor = true;
  canli.sonZaman = 0;
  dugmeyiYaz();
  cancelAnimationFrame(canli.istek);
  canli.istek = requestAnimationFrame(canliKare);
}

function canliyiDurdur() {
  canli.oynuyor = false;
  cancelAnimationFrame(canli.istek);
  dugmeyiYaz();
}

function canliKare(simdi) {
  if (!canli.oynuyor) return;
  canli.istek = requestAnimationFrame(canliKare);
  const fark = simdi - canli.sonZaman;
  if (!canli.gorunur || videoIptal || fark < 15) return;
  if (canli.sonZaman) canli.gecen = (canli.gecen + Math.min(fark, 100) / 1000 / canli.sure) % 1;
  canli.sonZaman = simdi;
  canli.kareCiz(canliTuval.getContext("2d"), canli.gecen);
}

function dosyaAdi(uzanti, { en, boy }) {
  const kelimeler = sadelestir(kelimelereAyir(durum.metin).join("-")).replace(/[^a-z0-9-]/g, "");
  return ["arkaplan", kelimeler, durum.kategori, `${en}x${boy}`, durum.sira].filter(Boolean).join("-") + uzanti;
}

function dosyayiIndir(veri, ad) {
  const adres = URL.createObjectURL(veri);
  Object.assign(document.createElement("a"), { href: adres, download: ad }).click();
  setTimeout(() => URL.revokeObjectURL(adres), 60000);
}

function pngIndir() {
  if (!durum.tarif) return;
  onizleme.toBlob((veri) => {
    const ad = dosyaAdi(".png", durum.tarif.olcu);
    dosyayiIndir(veri, ad);
    durumYazisi.textContent = `İndirildi: ${ad}`;
  }, "image/png");
}

let videoIptal = null;

async function videoIndir() {
  if (videoIptal || !durum.tarif) return;
  const ressam = ressamBul(durum.kategori);
  const { tarif } = durum;
  const ad = dosyaAdi(".webm", videoOlcusu(tarif.olcu));
  const kutucuk = bul(".video-durumu");
  const cubuk = bul("#video-cubugu");
  const kalanYazisi = bul(".video-kalan");
  videoIptal = new AbortController();
  kutucuk.hidden = false;
  videoDugmesi.disabled = true;
  durumYazisi.textContent = "Video kaydı başladı, bu sekmeyi açık tut.";
  await ekraniBekle();
  try {
    const ilerleme = (oran) => {
      cubuk.value = oran * 100;
      kalanYazisi.textContent = `${Math.ceil((1 - oran) * ressam.sure)} sn kaldı`;
    };
    const video = await videoKaydet(ressam, tarif, ilerleme, videoIptal.signal);
    if (video) dosyayiIndir(video, ad);
    durumYazisi.textContent = video ? `İndirildi: ${ad}` : "Video kaydı yarıda kesildi, dosya indirilmedi.";
  } catch (hata) {
    console.error(hata);
    durumYazisi.textContent = "Video kaydedilemedi. PNG olarak indirebilirsin.";
  }
  videoIptal = null;
  kutucuk.hidden = true;
  videoDugmesi.disabled = false;
}

const TUR_YAZISI = {
  yer: "yer",
  zaman: "zaman",
  hava: "hava",
  mevsim: "mevsim",
  nesne: "nesne",
  renk: "renk",
  duygu: "renklerin havası",
};

function satirYap(guclu, yazi) {
  const satir = document.createElement("li");
  if (guclu) satir.append(Object.assign(document.createElement("b"), { textContent: guclu }), " ");
  satir.append(yazi);
  return satir;
}

function anlasilanlariYaz(tarif, ressam) {
  const turler = new Map();
  for (const { yazi, anlam } of tarif.kelimeler) turler.set(yazi, anlam ? TUR_YAZISI[anlam.tur] : "tanımadım");
  bul(".kelime-listesi").replaceChildren(...[...turler].map(([yazi, tur]) => satirYap(yazi, tur)));

  const notlar = [];
  if (tarif.bilinmeyen.length) notlar.push("Tanımadığım kelimeler yalnız renkleri ve yerleşimi etkiledi.");
  for (const tur of ["yer", "zaman", "hava", "mevsim"]) {
    const ayni = tarif.kelimeler.filter((k) => k.anlam?.tur === tur);
    if (new Set(ayni.map((k) => k.anlam.deger)).size > 1)
      notlar.push(`Birden çok ${tur} yazdın, ilk yazdığın (${ayni[0].yazi}) öne geçti.`);
  }
  if (ressam.nesnesiz && siluetNesneleri(tarif).some((ad) => ad !== "cicek"))
    notlar.push("Ebruda çiçekten başka şekil çizilmez, öteki kelimeler desenle renkleri seçti.");
  bul(".notlar").replaceChildren(...notlar.map((yazi) => satirYap("", yazi)));
}

form.addEventListener("submit", (olay) => {
  olay.preventDefault();
  uret();
});

form.addEventListener("change", (olay) => {
  if (olay.target.type === "radio") uret();
});

kutu.addEventListener("input", () => {
  sayaciGuncelle();
  if (uyari.textContent) uyar("");
});

bul(".ornekler").addEventListener("click", (olay) => {
  if (olay.target.tagName !== "BUTTON") return;
  kutu.value = olay.target.textContent;
  sayaciGuncelle();
  uret();
});

bul("#baska").addEventListener("click", () => uret(kutu.value.trim() === durum.metin ? durum.sira + 1 : 1));
bul("#indir").addEventListener("click", pngIndir);
bul("#video-iptal").addEventListener("click", () => videoIptal?.abort());
videoDugmesi.addEventListener("click", videoIndir);
oynatDugmesi.addEventListener("click", () => (canli.oynuyor ? canliyiDurdur() : canliyiOynat()));

new IntersectionObserver(([kayit]) => (canli.gorunur = kayit.isIntersecting)).observe(sahne);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) videoIptal?.abort();
});

if (window.matchMedia("(max-width: 700px)").matches) form.elements.platform.value = "telefon";
kategorileriKur();
sayaciGuncelle();
uret();
