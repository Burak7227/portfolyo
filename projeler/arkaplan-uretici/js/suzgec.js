"use strict";

function listeyiAc(kodlu) {
  const baytlar = Uint8Array.from(atob(kodlu), (harf) => harf.charCodeAt(0));
  return new TextDecoder().decode(baytlar).split(" ");
}

const HARF_KUMESI = { ç: "[çc]", c: "[cç]", ş: "[şs]", ğ: "[ğg]", ı: "[ıi]", i: "[iı]", ö: "[öo]", ü: "[üu]" };

function kalibaCevir(kok) {
  const kalip = kok.replace(
    /(.)\1*/g,
    (grup, harf) => (HARF_KUMESI[harf] || harf) + (grup.length > 1 ? `{${grup.length},}` : "+"),
  );
  return kok.length > 4 ? kalip.replace(/k\+$/, "[kğg]+") : kalip;
}

function kaliplariKur(kodlu) {
  return listeyiAc(kodlu).map(kalibaCevir).join("|");
}

const TAM_KALIP = new RegExp(`^(?:${kaliplariKur(YASAKLI.tam)})$`);
const EKLI_KALIP = new RegExp(`^(?:${kaliplariKur(YASAKLI.ekli)})${EK_KALIBI.source.slice(1)}`);
const BASTA_KALIP = new RegExp(`^(?:${kaliplariKur(YASAKLI.basta)})`);
const ICINDE_KALIP = new RegExp(`(?:${kaliplariKur(YASAKLI.icinde)})`);
const BOLUNMUS_KALIP = new RegExp(`^(?:${kaliplariKur(YASAKLI.bolunmus)})`);
const TEK_BASINA_SERBEST = listeyiAc(YASAKLI.tekBasinaSerbest);

function masumMu(soz) {
  if (MASUM_KELIMELER.has(soz)) return true;
  if (MASUM_BASLANGICLAR.some((bas) => soz.startsWith(bas))) return true;
  return /^sık[a-zçğıöşü]*$/.test(soz) && !/[eiöü]/.test(soz) && !/^sıktır(g|$)/.test(soz);
}

const BENZER_ISARETLER = {
  0: "o",
  3: "e",
  4: "a",
  5: "s",
  6: "g",
  7: "t",
  8: "b",
  9: "g",
  "@": "a",
  $: "s",
  "€": "e",
  "!": "i",
};

function temizle(metin) {
  return kucult(metin.normalize("NFKC").replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, "")).replace(
    /[^çğıöşü]/g,
    (harf) => harf.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  );
}

function okunuslar(soz) {
  if (!/\p{L}/u.test(soz)) return [];
  const acik = soz.replace(/!+$/, "").replace(/[03-9@$€!]/g, (isaret) => BENZER_ISARETLER[isaret] ?? isaret);
  const sonuc = new Set();
  for (const bir of ["i", "l"]) {
    for (const q of ["q", "k"]) {
      const harfler = acik
        .replaceAll("1", bir)
        .replaceAll("q", q)
        .replace(/[^a-zçğıöşü]/g, "");
      sonuc.add(harfler);
      sonuc.add(harfler.replace(/(.)\1{2,}/g, "$1$1"));
    }
  }
  return [...sonuc].filter(Boolean);
}

function yasakliMi(soz) {
  const yalin = soz.replace(/[^\p{L}\p{N}@$€!]/gu, "");
  if (masumMu(yalin) || TEK_BASINA_SERBEST.includes(yalin)) return false;
  if (/\p{L}[*#]+\p{L}|\p{L}\*{2,}/u.test(soz)) return true;
  return okunuslar(soz).some(
    (hal) =>
      !masumMu(hal) && (TAM_KALIP.test(hal) || EKLI_KALIP.test(hal) || BASTA_KALIP.test(hal) || ICINDE_KALIP.test(hal)),
  );
}

function parcalara(metin, kalip, kayma = 0) {
  return [...metin.matchAll(kalip)].map((e) => ({
    yazi: temizle(e[0]),
    bas: kayma + e.index,
    son: kayma + e.index + e[0].length,
  }));
}

const harfSayisi = (parca) => parca.yazi.replace(/[^\p{L}\p{N}@$]/gu, "").length;

function bolunmusMu(dizi) {
  const birlesik = dizi.map((p) => p.yazi).join("");
  const kisalar = dizi.every((p) => harfSayisi(p) <= 2) && dizi.some((p) => harfSayisi(p) === 1);
  const tekHarfli = dizi.length === 2 && dizi.some((p) => harfSayisi(p) === 1);
  if ((kisalar || tekHarfli) && yasakliMi(birlesik)) return true;
  return dizi.length <= 4 && okunuslar(birlesik).some((hal) => BOLUNMUS_KALIP.test(hal));
}

function yasaklilariBul(metin) {
  const bulunan = [];
  const parcalar = parcalara(metin, /\S+/g);
  for (const parca of parcalar) {
    const ham = metin.slice(parca.bas, parca.son);
    const altlar = parcalara(ham, /[^\s.,;:_\-–—/\\|+&()"'’…?]+/g, parca.bas).filter((alt) => yasakliMi(alt.yazi));
    if (altlar.length) bulunan.push(...altlar);
    else if (yasakliMi(parca.yazi.replace(/[.,;:_\-–—/\\|+&()"'’…?]/g, ""))) bulunan.push(parca);
  }
  for (let i = 0; i < parcalar.length; i++) {
    for (let j = Math.min(parcalar.length - 1, i + 15); j > i; j--) {
      const [bas, son] = [parcalar[i].bas, parcalar[j].son];
      const ortusen = bulunan.some((b) => b.bas < son && b.son > bas);
      if (!ortusen && bolunmusMu(parcalar.slice(i, j + 1))) bulunan.push({ bas, son });
    }
  }
  return bulunan.map(({ bas, son }) => ({ bas, son })).sort((a, b) => a.bas - b.bas);
}

function yildizla(soz) {
  const [ilk] = okunuslar(temizle(soz)).concat("*");
  return ilk[0] + "*".repeat(sinirla(soz.replace(/[^\p{L}\p{N}@$]/gu, "").length - 1, 3, 8));
}

function argoyuDenetle(metin) {
  const yerler = yasaklilariBul(metin);
  let sansurlu = "";
  let sonraki = 0;
  let yer = null;
  const sozler = [];
  for (const { bas, son } of yerler) {
    sansurlu += metin.slice(sonraki, bas);
    const yildizli = yildizla(metin.slice(bas, son));
    yer = yer || [sansurlu.length, sansurlu.length + yildizli.length];
    sansurlu += yildizli;
    sozler.push(yildizli);
    sonraki = son;
  }
  return { temiz: yerler.length === 0, sansurlu: sansurlu + metin.slice(sonraki), sozler, yer };
}
