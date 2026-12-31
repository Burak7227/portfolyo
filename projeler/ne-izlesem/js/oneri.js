function sadelestir(metin) {
  return metin
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/\bii\b/g, "2")
    .replace(/(\d)[.,](\d)/g, "$1 $2")
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function anahtarYap(metin) {
  return sadelestir(metin).replace(/ /g, "");
}

const EKLER =
  /^(l[ae]r|n?[iu]n|[yn]?[iu]|[yn]?[ae]|n?[dt][ae]n?|s[iu]|l[iu]|l[iu][kg]|y?l[ae]|c[iu]|c[ae]|n?d[ae]ki|ki)*$/;

function yumusat(kok) {
  const yumusak = { k: "g", t: "d", p: "b" }[kok.at(-1)];
  return yumusak ? kok.slice(0, -1) + yumusak : kok;
}

function kokUyar(kelime, kok) {
  if (kelime === kok) return true;
  if (kok.length < 3) return false;
  return [kok, yumusat(kok)].some((k) => kelime.startsWith(k) && EKLER.test(kelime.slice(k.length)));
}

const ARAMA_SOZLUGU = new Map();

function sozlugeEkle(kelime, sira, hedef) {
  const kok = anahtarYap(kelime);
  if (!kok) return;
  const kayit = ARAMA_SOZLUGU.get(kok);
  if (!kayit) ARAMA_SOZLUGU.set(kok, { kelime, kok, sira, hedefler: [hedef] });
  else if (kayit.sira === sira && !kayit.hedefler.some((h) => h.ad === hedef.ad)) kayit.hedefler.push(hedef);
}

function donemHedefi(ad, bas, son) {
  return { cins: "donem", ad, bas, son };
}

function onYilHedefi(bas) {
  const ek = [0, 2, 5, 7, 8].includes((bas % 100) / 10) ? "ler" : "lar";
  return donemHedefi(`${bas < 2000 ? bas - 1900 : bas}'${ek}`, bas, bas + 9);
}

function konulariEkle(liste, cins) {
  for (const [ad, digerleri] of Object.entries(liste)) {
    [ad, ...digerleri].forEach((kelime) => sozlugeEkle(kelime, 0, { cins, ad }));
  }
}

function kisileriEkle() {
  const kisiler = YAPIMLAR.flatMap((y) => [...y.oyuncular, ...(y.yonetmen || []), ...(y.yaratan || [])]);
  const adetler = new Map();
  kisiler.forEach((ad) => adetler.set(ad, (adetler.get(ad) || 0) + 1));

  for (const [ad, adet] of adetler) {
    const parcalar = ad.split(" ");
    const hedef = { cins: "kisi", ad };
    sozlugeEkle(ad, 0, hedef);
    if (parcalar.at(-1).length > 2) sozlugeEkle(parcalar.at(-1), 1, hedef);
    if (adet > 1 && parcalar[0].length > 3) sozlugeEkle(parcalar[0], 1, hedef);
  }
}

function adlariEkle() {
  YAPIMLAR.forEach((yapim) => {
    [yapim.ad, yapim.ozgun || ""].forEach((ad) => {
      if (ad.includes(" ")) sozlugeEkle(ad, 0, { cins: "isim", ad: yapim.ad });
      ad.split(/[^\p{L}\p{N}]+/u)
        .filter((kelime) => kelime.length > 3)
        .forEach((kelime) => sozlugeEkle(kelime, 2, { cins: "isim", ad: yapim.ad }));
    });
  });
}

function sozluguKur() {
  DOLGU_KELIMELER.forEach((kelime) => sozlugeEkle(kelime, 0, { cins: "dolgu", ad: "" }));
  OLUMSUZ_KELIMELER.forEach((kelime) => sozlugeEkle(kelime, 0, { cins: "olumsuz", ad: "" }));
  konulariEkle(TURLER, "tur");
  konulariEkle(TEMALAR, "tema");

  ["film", "sinema"].forEach((kelime) => sozlugeEkle(kelime, 0, { cins: "bicim", ad: "film" }));
  sozlugeEkle("dizi", 0, { cins: "bicim", ad: "dizi" });
  ["yerli", "türk", "türkçe", "türkiye"].forEach((k) => sozlugeEkle(k, 0, { cins: "yerli", ad: "yerli" }));
  ["yabancı", "dünya sineması"].forEach((k) => sozlugeEkle(k, 0, { cins: "yabanci", ad: "yabancı" }));
  ["kısa", "kısacık"].forEach((k) => sozlugeEkle(k, 0, { cins: "kisa", ad: "kısa" }));
  sozlugeEkle("mini dizi", 0, { cins: "mini", ad: "mini dizi" });
  sozlugeEkle("uzun", 0, { cins: "uzun", ad: "uzun" });

  ["yeni", "güncel", "son yıllar"].forEach((k) => sozlugeEkle(k, 0, donemHedefi("yeni", 2018, 2100)));
  ["eski", "klasik", "siyah beyaz"].forEach((k) => sozlugeEkle(k, 0, donemHedefi("eski", 1900, 1989)));
  ["altmış", "yetmiş", "seksen", "doksan"].forEach((kelime, i) => {
    sozlugeEkle(kelime, 0, onYilHedefi(1960 + i * 10));
  });

  kisileriEkle();
  adlariEkle();
}

sozluguKur();

function sozlukteBul(kelimeler, i) {
  let enIyi = null;
  let parca = "";
  for (let adet = 1; adet <= 6 && i + adet <= kelimeler.length; adet++) {
    parca += kelimeler[i + adet - 1];
    for (const kayit of ARAMA_SOZLUGU.values()) {
      if (
        enIyi &&
        (kayit.sira > enIyi.kayit.sira ||
          (kayit.sira === enIyi.kayit.sira && kayit.kok.length <= enIyi.kayit.kok.length))
      )
        continue;
      if (kokUyar(parca, kayit.kok)) enIyi = { kayit, adet };
    }
  }
  return enIyi;
}

function harfFarki(a, b) {
  const t = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) t[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const ayni = a[i - 1] === b[j - 1] ? 0 : 1;
      t[i][j] = Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + ayni);
      const yerDegismis = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (yerDegismis) t[i][j] = Math.min(t[i][j], t[i - 2][j - 2] + 1);
    }
  }
  return t[a.length][b.length];
}

function ekliHarfFarki(kelime, kok) {
  const farklar = [kelime.length, kok.length - 1, kok.length, kok.length + 1]
    .filter((boy) => boy > 3 && boy <= kelime.length && (kok.length > 5 || boy === kelime.length))
    .filter((boy) => EKLER.test(kelime.slice(boy)))
    .map((boy) => harfFarki(kelime.slice(0, boy), kok));
  return Math.min(...farklar);
}

function yazimHatasiBul(kelimeler, i, enAzAdet) {
  let enIyi = null;
  let parca = "";
  for (let adet = 1; adet <= 3 && i + adet <= kelimeler.length; adet++) {
    parca += kelimeler[i + adet - 1];
    if (adet < enAzAdet) continue;
    for (const kayit of ARAMA_SOZLUGU.values()) {
      const enAz = adet > 1 ? 8 : kayit.sira === 0 ? 5 : 6;
      if (parca.length < 5 || kayit.kok.length < enAz || kayit.kok[0] !== parca[0]) continue;
      const fark = ekliHarfFarki(parca, kayit.kok);
      const sinir = kayit.kok.length >= 8 ? 2 : 1;
      if (fark > sinir) continue;
      const dahaIyi = !enIyi || kayit.sira < enIyi.kayit.sira || (kayit.sira === enIyi.kayit.sira && fark < enIyi.fark);
      if (dahaIyi) enIyi = { kayit, adet, fark };
    }
  }
  return enIyi;
}

function kelimeyiBul(kelimeler, i) {
  const tam = sozlukteBul(kelimeler, i);
  if (!tam) return yazimHatasiBul(kelimeler, i, 1);
  const sonraki = i + tam.adet;
  if (sonraki >= kelimeler.length || sozlukteBul(kelimeler, sonraki)) return tam;
  return yazimHatasiBul(kelimeler, i, tam.adet + 1) || tam;
}

function benzerKonular(kelime) {
  const aranan = anahtarYap(kelime);
  return [...ARAMA_SOZLUGU.values()]
    .filter((kayit) => ["tur", "tema"].includes(kayit.hedefler[0].cins))
    .map((kayit) => ({ ad: kayit.hedefler[0].ad, fark: harfFarki(aranan, kayit.kok) }))
    .filter((aday) => aday.fark <= Math.ceil(aranan.length * 0.4))
    .sort((a, b) => a.fark - b.fark)
    .map((aday) => aday.ad)
    .filter((ad, i, hepsi) => hepsi.indexOf(ad) === i)
    .slice(0, 3);
}

const SAYILAR = { yarim: 0.5, bir: 1, iki: 2, uc: 3, dort: 4 };
const SURE_KALIBI = new RegExp(
  "(?:(en az|en fazla|en cok) )?\\b(\\d+|yarim|bir|iki|uc|dort)( 5| bucuk)? (saat|dakika|dk)\\w*" +
    "(?: (az|kisa|alti|altinda|gecmeyen|gecmesin|asmayan|kadar|fazla|uzun|ustu|ustunde|asan))?\\b",
);

function sureyiAyir(metin) {
  const bulunan = metin.match(SURE_KALIBI);
  if (!bulunan) return { kalan: metin, olcut: null };
  const [parca, bas, sayi, bucuk, birim, son] = bulunan;
  const miktar = (SAYILAR[sayi] ?? Number(sayi)) + (bucuk ? 0.5 : 0);
  const dakika = birim === "saat" ? miktar * 60 : miktar;
  const yazi = sureYaz(dakika);

  let hedef = { cins: "sure", ad: `yaklaşık ${yazi}`, enAz: dakika - 15, enCok: dakika + 15 };
  if (bas === "en az" || /^(fazla|uzun|ustu|ustunde|asan)$/.test(son)) {
    hedef = { cins: "sure", ad: `en az ${yazi}`, enAz: dakika, enCok: Infinity };
  } else if (bas || son) {
    hedef = { cins: "sure", ad: `en çok ${yazi}`, enAz: 0, enCok: dakika };
  }
  return { kalan: metin.replace(parca, " "), olcut: { ad: hedef.ad, hedefler: [hedef] } };
}

function yilAraligiBul(metin) {
  const arasi = metin.match(/\b((?:19|20)\d\d) (?:ile |ve )?((?:19|20)\d\d) aras\w*/);
  if (arasi) return [arasi[0], donemHedefi(`${arasi[1]}–${arasi[2]}`, Number(arasi[1]), Number(arasi[2]))];
  const yon = metin.match(/\b((?:19|20)\d\d)(?:[dt][ae]n)? (sonra|once)\w*/);
  if (!yon) return null;
  const yil = Number(yon[1]);
  return [
    yon[0],
    yon[2] === "sonra" ? donemHedefi(`${yil} sonrası`, yil, 2100) : donemHedefi(`${yil} öncesi`, 1900, yil - 1),
  ];
}

function donemiAyir(metin) {
  const aralik = yilAraligiBul(metin);
  if (aralik) return { kalan: metin.replace(aralik[0], " "), olcut: { ad: aralik[1].ad, hedefler: [aralik[1]] } };
  const onYil = metin.match(/\b(19|20)?(\d)0 ?(?:lar|ler|li|lu)\w*(?: yil\w*)?/);
  if (onYil) {
    const yuzyil = onYil[1] || (Number(onYil[2]) >= 3 ? "19" : "20");
    const hedef = onYilHedefi(Number(`${yuzyil}${onYil[2]}0`));
    return { kalan: metin.replace(onYil[0], " "), olcut: { ad: hedef.ad, hedefler: [hedef] } };
  }
  const yil = metin.match(/\b(19[2-9]\d|20[0-3]\d)\b/);
  if (!yil) return { kalan: metin, olcut: null };
  const hedef = donemHedefi(yil[0], Number(yil[0]), Number(yil[0]));
  return { kalan: metin.replace(yil[0], " "), olcut: { ad: hedef.ad, hedefler: [hedef] } };
}

function tamAdBul(metin) {
  const kelimeler = metin.split(" ").map((yazi) => ({ yazi, hedef: sozlukteBul([yazi], 0)?.kayit.hedefler[0] }));
  const bicim = kelimeler.find(({ hedef }) => hedef?.cins === "bicim")?.hedef.ad;
  const sade = kelimeler.filter(({ hedef }) => !["dolgu", "bicim"].includes(hedef?.cins)).map(({ yazi }) => yazi);
  const tamami = anahtarYap(metin);

  return YAPIMLAR.find((yapim) => {
    const adlar = [yapim.ad, yapim.ozgun || yapim.ad].flatMap((ad) => [
      anahtarYap(ad),
      anahtarYap(ad.replace(/^The /, "")),
    ]);
    return adlar.includes(tamami) || (adlar.includes(sade.join("")) && (!bicim || bicim === yapim.tur));
  });
}

function sonOlcutuTersCevir(olcutler) {
  const son = olcutler.at(-1);
  if (son && son.hedefler[0].cins === "bicim" && olcutler.length > 1) olcutler.pop();
  if (olcutler.length > 0) olcutler.at(-1).ters = true;
}

function olcutEkle(olcutler, kayit) {
  const ad = kayit.hedefler.length > 1 ? kayit.kelime : kayit.hedefler[0].ad;
  if (!olcutler.some((olcut) => olcut.ad === ad)) olcutler.push({ ad, hedefler: kayit.hedefler });
}

function sorguyuCoz(yazilan) {
  const sonuc = { olcutler: [], bilinmeyen: [], duzeltilen: [], yapim: null };
  const metin = sadelestir(yazilan);
  if (!metin) return sonuc;

  sonuc.yapim = tamAdBul(metin);
  if (sonuc.yapim) {
    const ad = sonuc.yapim.ad;
    sonuc.olcutler.push({ ad, hedefler: [{ cins: "isim", ad }] });
    return sonuc;
  }

  const sure = sureyiAyir(metin);
  const donem = donemiAyir(sure.kalan);
  const kelimeler = donem.kalan.split(" ").filter(Boolean);

  for (let i = 0; i < kelimeler.length; ) {
    const bulunan = kelimeyiBul(kelimeler, i);
    if (!bulunan) {
      if (kelimeler[i].length > 1) sonuc.bilinmeyen.push(kelimeler[i]);
      i++;
      continue;
    }
    const { kayit, adet, fark } = bulunan;
    const cins = kayit.hedefler[0].cins;
    if (cins === "olumsuz") sonOlcutuTersCevir(sonuc.olcutler);
    else if (cins !== "dolgu") {
      olcutEkle(sonuc.olcutler, kayit);
      if (fark) sonuc.duzeltilen.push({ yazilan: kelimeler.slice(i, i + adet).join(" "), okunan: kayit.kelime });
    }
    i += adet;
  }

  [sure.olcut, donem.olcut].filter(Boolean).forEach((olcut) => sonuc.olcutler.push(olcut));
  return sonuc;
}

function sureBul(yapim) {
  return yapim.tur === "film" ? yapim.sure : yapim.bolum[1];
}

function kisaMi(yapim) {
  return yapim.tur === "film" ? yapim.sure <= 100 : yapim.bolum[1] <= 30;
}

function uzunMu(yapim) {
  return yapim.tur === "film" ? yapim.sure >= 150 : yapim.sezon >= 6;
}

function siraPuani(liste, ad, dusus) {
  const sira = liste.indexOf(ad);
  return sira < 0 ? 0 : Math.max(1, 3 - sira * dusus);
}

const PUANLAYICILAR = {
  tur: (yapim, hedef) => siraPuani(yapim.turler, hedef.ad, 0.7),
  tema: (yapim, hedef) => siraPuani(yapim.temalar, hedef.ad, 0.35),
  kisi: (yapim, { ad }) => ([yapim.oyuncular, yapim.yonetmen, yapim.yaratan].some((l) => l?.includes(ad)) ? 4 : 0),
  isim: (yapim, hedef) => (yapim.ad === hedef.ad ? 5 : 0),
  bicim: (yapim, hedef) => Number(yapim.tur === hedef.ad),
  yerli: (yapim) => Number(yapim.yerli === true),
  yabanci: (yapim) => Number(!yapim.yerli),
  kisa: (yapim) => Number(kisaMi(yapim)),
  uzun: (yapim) => Number(uzunMu(yapim)),
  mini: (yapim) => Number(yapim.tur === "dizi" && !yapim.devam && yapim.sezon === 1 && yapim.bolumSayisi <= 13),
  sure: (yapim, { enAz, enCok }) => Number(sureBul(yapim) >= enAz && sureBul(yapim) <= enCok),
  donem: (yapim, { ad, bas, son }) => Number((yapim.yil >= bas && yapim.yil <= son) || yapim.ad.includes(ad)),
};

function olcutuDene(yapim, olcut) {
  const denemeler = olcut.hedefler.map((hedef) => ({
    ad: hedef.cins === "isim" ? "adı eşleşiyor" : hedef.ad,
    puan: PUANLAYICILAR[hedef.cins](yapim, hedef),
  }));
  return denemeler.reduce((a, b) => (b.puan > a.puan ? b : a));
}

const KONU_CINSLERI = ["tur", "tema", "kisi", "isim"];

function degerlendir(yapim, olcutler, bicimSerbest = false) {
  const sonuc = { yapim, puan: 0, konu: 0, uyan: [], uymayan: [], elendi: false };
  olcutler.forEach((olcut) => {
    const cins = olcut.hedefler[0].cins;
    const { ad, puan } = olcutuDene(yapim, olcut);
    if (olcut.ters) {
      if (puan > 0) sonuc.elendi = true;
      else sonuc.uyan.push(`${olcut.ad} değil`);
    } else if (puan > 0) {
      sonuc.puan += puan;
      if (cins !== "bicim") sonuc.uyan.push(ad);
      if (KONU_CINSLERI.includes(cins)) sonuc.konu++;
    } else {
      if (cins === "bicim" && !bicimSerbest) sonuc.elendi = true;
      sonuc.uymayan.push(olcut.ad);
    }
  });
  return sonuc;
}

function benzerleriBul(kaynak, olcutler) {
  const ozellikler = [...kaynak.temalar, ...kaynak.turler];
  return YAPIMLAR.map((yapim) => degerlendir(yapim, olcutler))
    .filter((aday) => !aday.elendi && aday.uymayan.length > 0)
    .map(({ yapim }) => {
      const uyan = ozellikler.filter((ad) => yapim.temalar.includes(ad) || yapim.turler.includes(ad));
      const ortakTema = uyan.filter((ad) => kaynak.temalar.includes(ad)).length;
      return { yapim, puan: uyan.length + ortakTema, uyan, uymayan: [], kaynak: kaynak.ad };
    })
    .filter((aday) => aday.uyan.length > 1)
    .sort((a, b) => b.puan - a.puan)
    .slice(0, 12);
}

function olcutleriTopla(sorgu, turler, bicim) {
  const cinsi = (olcut) => olcut.hedefler[0].cins;
  let olcutler = [...sorgu.olcutler];

  const ikisiDe = olcutler.filter((o) => cinsi(o) === "bicim" && !o.ters).length > 1;
  if (ikisiDe || bicim !== "hepsi") olcutler = olcutler.filter((o) => cinsi(o) !== "bicim");
  if (bicim !== "hepsi") olcutler.push({ ad: bicim, hedefler: [{ cins: "bicim", ad: bicim }] });

  turler
    .filter((tur) => !olcutler.some((o) => o.ad === tur && !o.ters))
    .forEach((tur) => olcutler.push({ ad: tur, hedefler: [{ cins: "tur", ad: tur }] }));
  return olcutler;
}

function puanSirasi(olcutler, bicimSerbest) {
  return YAPIMLAR.map((yapim) => degerlendir(yapim, olcutler, bicimSerbest))
    .filter((aday) => !aday.elendi)
    .sort((a, b) => b.uyan.length - a.uyan.length || b.puan - a.puan);
}

function yakinlariSec(adaylar) {
  return adaylar.filter((aday) => aday.uymayan.length > 0 && aday.konu > 0).slice(0, 12);
}

function anlasildiMi(sorgu, olcutler) {
  const yalnizBicim = olcutler.every((olcut) => olcut.hedefler[0].cins === "bicim");
  return olcutler.length > 0 && !(yalnizBicim && sorgu.bilinmeyen.length > 0);
}

function onerileriBul({ metin, turler, bicim }) {
  const sorgu = sorguyuCoz(metin);
  const olcutler = olcutleriTopla(sorgu, turler, bicim);
  const sonuc = { ...sorgu, olcutler, tam: [], yakin: [] };
  if (!anlasildiMi(sorgu, olcutler)) return sonuc;

  const adaylar = puanSirasi(olcutler);
  sonuc.tam = adaylar.filter((aday) => aday.uymayan.length === 0);
  if (sonuc.tam.length < 6) sonuc.yakin = yakinlariSec(adaylar);
  if (sonuc.tam.length + sonuc.yakin.length === 0) sonuc.yakin = yakinlariSec(puanSirasi(olcutler, true));
  if (sonuc.yakin.length === 0 && sonuc.tam.length > 0 && sonuc.tam.length < 3) {
    sonuc.yakin = benzerleriBul(sonuc.tam[0].yapim, olcutler);
  }
  return sonuc;
}

function sureYaz(dakika) {
  const saat = Math.floor(dakika / 60);
  const kalan = dakika % 60;
  if (saat === 0) return `${kalan} dakika`;
  return kalan === 0 ? `${saat} saat` : `${saat} sa ${kalan} dk`;
}
