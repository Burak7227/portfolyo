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
const hazirlikYazisi = bul(".hazirlaniyor");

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

async function kucukFotografCiz(tarif, hedef) {
  const { resim } = await fotografYukle(fotografSec(tarif).ad);
  [hedef.width, hedef.height] = [216, 216];
  resmiOrt(hedef.getContext("2d"), resim, 216, 216);
}

function kucukResimleriCiz(metin, no, cizim) {
  const bostaCalistir = window.requestIdleCallback || ((is) => setTimeout(is, 60));
  const sira = [...RESSAMLAR];
  function sonraki() {
    const ressam = sira.shift();
    if (!ressam || no !== isNo) return;
    const hedef = bul(`.kucuk-${ressam.kimlik}`);
    if (cizim && ressam.kimlik === durum.kategori) {
      [hedef.width, hedef.height] = [216, 216];
      resmiOrt(hedef.getContext("2d"), cizim.resim, 216, 216);
      bostaCalistir(sonraki);
      return;
    }
    if (ressam.hazirla) {
      kucukFotografCiz(tarifKur(metin, ressam.kimlik, "tablet", 1), hedef).catch(console.error);
      bostaCalistir(sonraki);
      return;
    }
    const pikselMi = ressam.kimlik === "piksel";
    const kenar = pikselMi ? 300 : 220;
    const [x, y, parca] = pikselMi ? [114, 60, 144] : [0, 0, kenar];
    const tarif = { ...tarifKur(metin, ressam.kimlik, "tablet", 1), olcu: { en: kenar, boy: kenar } };
    const tuval = tuvalYap(kenar, kenar);
    ressam.ciz(tuval.getContext("2d"), kenar, kenar, tarif);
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

let uretimIptal = new AbortController();

function haberVer(yazi) {
  hazirlikYazisi.textContent = yazi;
}

async function yapayZekayaCizdir(tarif, ressam, sira, isaret) {
  await bekle(450, isaret);
  const bas = performance.now();
  let asama = "";
  const goster = () => haberVer(`${asama}: ${Math.round((performance.now() - bas) / 1000)} sn`);
  const sayac = setInterval(() => asama && goster(), 1000);
  try {
    return await yapayZekaCiz({
      metin: durum.metin,
      kategori: ressam.kimlik,
      platform: durum.platform,
      olcu: tarif.olcu,
      sira,
      isaret,
      haber(yazi) {
        asama = /\d/.test(yazi) ? "" : yazi;
        if (asama) goster();
        else haberVer(yazi);
      },
    });
  } finally {
    clearInterval(sayac);
  }
}

async function sahneyiHazirla(tarif, cizim) {
  if (!cizim) {
    const foto = fotografSec(tarif);
    const { resim, maske } = await fotografYukle(foto.ad);
    tarif.sahne = sahneKur(resim, tarif);
    tarif.sahne.gokHizi = foto.gokHizi ?? 1;
    maskeyiTak(tarif.sahne, maske);
    return;
  }
  tarif.fotoKaynagi = "yapayzeka";
  const sahne = sahneKur(cizim.resim, tarif);
  tarif.sahne = sahne;
  if (cizim.maske) maskeyiTak(sahne, cizim.maske);
  else
    resmiCozumle(cizim.resim, (maske) => {
      if (maske.asama === "derinlik") cizim.maske = maske;
      maskeyiTak(sahne, maske, maske.asama);
    });
}

function cizimiYerlestir(c, en, boy, cizim, ressam) {
  if (ressam.kimlik !== "piksel") return resmiOrt(c, cizim.resim, en, boy);
  const nokta = Math.round(Math.min(en, boy) / 216);
  const kucuk = tuvalYap(en / nokta, boy / nokta);
  const k = kucuk.getContext("2d");
  resmiOrt(k, cizim.resim, kucuk.width, kucuk.height);
  c.imageSmoothingEnabled = false;
  c.drawImage(kucuk, 0, 0, en, boy);
}

async function uret(sira = 1) {
  const metin = metniDenetle();
  if (metin === null) return;

  const no = ++isNo;
  uretimIptal.abort();
  uretimIptal = new AbortController();
  const isaret = uretimIptal.signal;
  videoIptal?.abort();
  canliyiDurdur();
  Object.assign(durum, { metin, kategori: secilen("kategori"), platform: secilen("platform"), sira });
  const ressam = ressamBul(durum.kategori);
  bul(".kategori-aciklama").textContent = `${ressam.ad}: ${ressam.aciklama}.`;
  cihaz.dataset.cihaz = durum.platform.replace("2k", "");
  sahne.setAttribute("aria-busy", "true");
  haberVer("Hazırlanıyor");
  durumYazisi.textContent = "Arka plan hazırlanıyor.";
  await ekraniBekle();
  if (no !== isNo) return;

  try {
    const tarif = tarifKur(metin, durum.kategori, durum.platform, sira);
    const { en, boy } = tarif.olcu;
    const fotografYeter = ressam.hazirla && sira === 1 && fotografiTaniyorMu(tarif);
    let cizim = null;
    let ulasilamadi = false;
    if (secilen("yontem") === "yapayzeka" && !fotografYeter) {
      try {
        cizim = await yapayZekayaCizdir(tarif, ressam, sira, isaret);
      } catch (hata) {
        if (isaret.aborted) return;
        console.error(hata);
        ulasilamadi = true;
      }
    }
    if (ressam.hazirla) await sahneyiHazirla(tarif, cizim);
    if (no !== isNo) return;
    [onizleme.width, onizleme.height] = [en, boy];
    if (cizim && !ressam.hazirla) cizimiYerlestir(onizleme.getContext("2d"), en, boy, cizim, ressam);
    else ressam.ciz(onizleme.getContext("2d"), en, boy, tarif);
    durum.tarif = tarif;
    onizleme.setAttribute("aria-label", `${ressam.ad} türünde arka plan: ${metin}`);
    anlasilanlariYaz(tarif, ressam, { cizim, ulasilamadi, fotografYeter });
    canliyiHazirla(ressam, tarif);
    durumYazisi.textContent = `Hazır: ${ressam.ad}, ${tarif.olcu.ad.toLocaleLowerCase("tr")}, ${en} x ${boy}, ${sira}. çeşit.`;
    kucukResimleriCiz(metin, no, cizim);
  } catch (hata) {
    if (no !== isNo) return;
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
  const ressam = ressamBul(durum.kategori);
  if (ressam.hazirla && !videoIptal) {
    const { en, boy } = durum.tarif.olcu;
    ressam.hazirla(en, boy, durum.tarif)(onizleme.getContext("2d"), canli.gecen);
  }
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

function cizimiAnlat({ cizen, ingilizce }) {
  bul(".anlasilan h2").textContent = "Yapay zekâya ne anlattım?";
  bul(".kelime-listesi").replaceChildren(satirYap(durum.metin, ingilizce));
  const not =
    cizen === "Pollinations"
      ? "Z-Image Turbo şu an çizemedi, günlük ücretsiz hakkı dolmuş olabilir. Bu resmi yedek servis Pollinations çizdi, köşedeki damga onun."
      : `Resmi ${cizen} modeli çizdi. Beğenmezsen “Başka bir tane” de, yeniden çizsin.`;
  bul(".notlar").replaceChildren(satirYap("", not));
}

function anlasilanlariYaz(tarif, ressam, { cizim, ulasilamadi, fotografYeter }) {
  if (cizim) return cizimiAnlat(cizim);
  bul(".anlasilan h2").textContent = "Kelimelerinden ne anladım?";
  const turler = new Map();
  for (const { yazi, anlam } of tarif.kelimeler) turler.set(yazi, anlam ? TUR_YAZISI[anlam.tur] : "tanımadım");
  bul(".kelime-listesi").replaceChildren(...[...turler].map(([yazi, tur]) => satirYap(yazi, tur)));

  const notlar = [];
  const yapayZekaAcik = secilen("yontem") === "yapayzeka";
  if (ulasilamadi)
    notlar.push("Yapay zekâya şu an ulaşamadım, bu yüzden elimdekiyle hazırladım. Birazdan yeniden “Üret”e bas.");
  else if (fotografYeter && yapayZekaAcik)
    notlar.push(
      "Bu manzara için gerçek bir fotoğrafı canlandırdım. “Başka bir tane” dersen yapay zekâ yenisini çizer.",
    );
  if (tarif.bilinmeyen.length && !yapayZekaAcik)
    notlar.push("Tanımadığım kelimeleri çizemem. Onlar için “Kim çizsin?” bölümünden Yapay zekâ'yı seç.");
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
