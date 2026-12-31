"use strict";

const SOZLUK = [
  ["yer", "deniz", "deniz okyanus derya umman sahil plaj kumsal kıyı koy liman dalga körfez iskele mercan ada adacık"],
  ["yer", "deniz", "ege akdeniz karadeniz marmara boğaz boğaziçi lagün denizaltı sualtı tropik marina bodrum"],
  ["yer", "gol", "göl gölet nehir nehr ırmak dere akarsu şelale çağlayan pınar bataklık su van"],
  ["yer", "orman", "orman koru ağaçlık yağmurormanı cangıl fidanlık milliparkı doğa"],
  ["yer", "dag", "dağ tepe zirve doruk yamaç vadi kanyon uçurum kaya kayalık volkan yanardağ mağara peribacası"],
  ["yer", "dag", "ağrı erciyes uludağ everest alpler toros toroslar kaçkar kapadokya olimpos"],
  ["yer", "dag", "kutup buzul antarktika sibirya igloo kutuplar", { hava: "kar" }],
  ["yer", "col", "çöl kumul sahra vaha sahara bedevi kervan kum"],
  ["yer", "sehir", "şehir şehr kent metropol istanbul ankara izmir tokyo newyork paris londra cadde sokak bulvar"],
  ["yer", "sehir", "gökdelen bina apartman plaza siberpunk cyberpunk trafik meydan mahalle çarşı neon gelecek robot"],
  ["yer", "koy", "köy kasaba çiftlik ahır ağıl harman kulübe yayla"],
  ["yer", "ova", "ova çayır kır mera bozkır step tarla bahçe çimen çimenlik park bağlık"],
  [
    "yer",
    "uzay",
    "uzay galaksi evren kozmos kozmik nebula bulutsu samanyolu gökada astronot yörünge karadelik süpernova",
  ],

  ["zaman", "gece", "gece geceyarısı karanlık zifiri uyku"],
  ["zaman", "sabah", "sabah şafak gündoğumu seher fecir günaydın"],
  ["zaman", "gunduz", "gündüz öğle öğlen aydınlık güneşli ikindi gün"],
  ["zaman", "gunbatimi", "günbatımı gurup akşamüstü"],
  ["zaman", "alacakaranlik", "akşam alacakaranlık"],

  ["hava", "kar", "kar kış buz ayaz tipi kardan soğuk yılbaşı ocak şubat aralık"],
  ["hava", "yagmur", "yağmur sağanak yağış ıslak çisenti damla"],
  ["hava", "firtina", "fırtına şimşek yıldırım kasırga bora hortum gökgürültüsü"],
  ["hava", "sis", "sis puslu pus duman buğu buğulu"],
  ["hava", "ruzgar", "rüzgar esinti lodos poyraz"],
  ["mevsim", "sonbahar", "sonbahar güz hazan eylül ekim kasım yaprak"],
  ["mevsim", "ilkbahar", "ilkbahar bahar nisan mayıs mart"],
  ["mevsim", "yaz", "yaz haziran temmuz ağustos sıcak tatil"],

  ["nesne", "ay", "ay dolunay hilal mehtap ayışığı", { zaman: "gece" }],
  ["nesne", "yildiz", "yıldız meteor kuyrukluyıldız göktaşı takımyıldız", { zaman: "gece" }],
  ["nesne", "gunes", "güneş gökyüzü gök"],
  ["nesne", "bulut", "bulut"],
  ["nesne", "aurora", "aurora kutupışığı kuzeyışığı kuzeyışık", { zaman: "gece" }],
  ["nesne", "gokkusagi", "gökkuşağı"],
  ["nesne", "gezegen", "gezegen satürn mars jüpiter venüs dünya neptün uranüs merkür", { yer: "uzay" }],
  ["nesne", "agac", "ağaç çınar meşe kavak söğüt zeytin kestane incir elma kiraz sakura"],
  ["nesne", "cam", "çam ladin köknar sedir ardıç noelağacı", { yer: "orman" }],
  ["nesne", "palmiye", "palmiye hurma hindistancevizi", { yer: "deniz" }],
  ["nesne", "kaktus", "kaktüs teksas meksika", { yer: "col" }],
  [
    "nesne",
    "cicek",
    "çiçek gül lale papatya menekşe sümbül karanfil ayçiçeği lavanta orkide yasemin nilüfer gelincik zambak",
  ],
  ["nesne", "gemi", "gemi yelkenli tekne kayık sandal korsan kadırga kalyon yelken vapur yat kaptan", { yer: "deniz" }],
  ["nesne", "fener", "fener denizfeneri", { yer: "deniz" }],
  ["nesne", "balik", "balık balıkçı yunus köpekbalığı somon akvaryum", { yer: "deniz" }],
  ["nesne", "balina", "balina", { yer: "deniz" }],
  ["nesne", "kedi", "kedi pisi tekir pati"],
  ["nesne", "kopek", "köpek kangal kuçu shiba"],
  ["nesne", "kurt", "kurt bozkurt kurtadam tilki çakal", { yer: "orman" }],
  ["nesne", "ayi", "ayı bozayı panda koala", { yer: "orman" }],
  ["nesne", "geyik", "geyik ceylan karaca", { yer: "orman" }],
  ["nesne", "at", "at kısrak tay süvari atlı"],
  ["nesne", "deve", "deve", { yer: "col" }],
  ["nesne", "kus", "kuş martı kartal şahin güvercin leylek kırlangıç turna karga kuzgun doğan serçe flamingo"],
  ["nesne", "kelebek", "kelebek tırtıl"],
  ["nesne", "ejderha", "ejderha ejder canavar dinozor anka"],
  ["nesne", "kilic", "kılıç hançer silah zırh kalkan"],
  ["nesne", "gezgin", "gezgin şövalye savaşçı asker büyücü kral kraliçe padişah sultan yolcu insan samuray ninja"],
  ["nesne", "araba", "araba otomobil taksi yarış motor otoban", { yer: "sehir" }],
  ["nesne", "roket", "roket füze mekik uzaymekiği uzaygemisi", { yer: "uzay" }],
  ["nesne", "ucak", "uçak jet pilot"],
  ["nesne", "balon", "balon zeplin"],
  ["nesne", "degirmen", "değirmen yeldeğirmeni hollanda", { yer: "ova" }],
  ["nesne", "ates", "ateş kampateşi kamp alev yangın lav"],
  ["nesne", "ev", "ev yuva konak köşk yalı"],
  ["nesne", "kale", "kale şato saray hisar sur kule osmanlı ortaçağ krallık"],
  ["nesne", "cami", "cami minare ayasofya mescit külliye sultanahmet selimiye ramazan", { yer: "sehir" }],
  ["nesne", "tapinak", "tapınak antik efes sütun roma yunan harabe truva müze tarih"],
  ["nesne", "piramit", "piramit mısır firavun sfenks", { yer: "col" }],

  ["duygu", "sakin", "sakin huzur dingin sessiz sade yalnız dinlenme meditasyon"],
  ["duygu", "gizemli", "gizem büyü sihir esrar hayal rüya masal peri"],
  ["duygu", "karanlik", "korku ürkünç kabus hayalet vampir zombi cadı"],
  ["duygu", "neseli", "neşe mutlu eğlence coşku parti bayram gülümse"],
  ["duygu", "epik", "savaş efsane destan epik kahraman zafer güç oyun macera"],
  ["duygu", "huzunlu", "hüzün üzgün melankoli ayrılık özlem veda"],
  ["duygu", "neseli", "aşk sevgi romantik"],
];

const RENK_KELIMELERI = {
  mavi: { ton: 250, canlilik: 1.1 },
  lacivert: { ton: 265, canlilik: 1, aciklik: -0.07 },
  turkuaz: { ton: 195, canlilik: 1.1 },
  camgöbeği: { ton: 205, canlilik: 1.1 },
  yeşil: { ton: 150, canlilik: 1.1 },
  zümrüt: { ton: 160, canlilik: 1.2 },
  sarı: { ton: 92, canlilik: 1.2 },
  altın: { ton: 82, canlilik: 1.1 },
  turuncu: { ton: 58, canlilik: 1.3 },
  kırmızı: { ton: 25, canlilik: 1.4 },
  kızıl: { ton: 32, canlilik: 1.4 },
  bordo: { ton: 15, canlilik: 1.1, aciklik: -0.07 },
  pembe: { ton: 355, canlilik: 1.2, aciklik: 0.03 },
  mor: { ton: 305, canlilik: 1.2 },
  lila: { ton: 310, canlilik: 0.9, aciklik: 0.05 },
  eflatun: { ton: 312, canlilik: 1 },
  kahverengi: { ton: 60, canlilik: 0.7, aciklik: -0.05 },
  siyah: { canlilik: 0.45, aciklik: -0.12 },
  kara: { canlilik: 0.45, aciklik: -0.12 },
  beyaz: { canlilik: 0.45, aciklik: 0.1 },
  ak: { canlilik: 0.45, aciklik: 0.1 },
  gri: { canlilik: 0.25 },
  gümüş: { canlilik: 0.3, aciklik: 0.04 },
};

const ESLESMEYENLER = new Set(
  (
    "karı karın adam adama adamı adana kalem kalemi roman alevi yazı yazım yazılı evli ata atım atla koyu koyun koyunu " +
    "altı altında altından altına günlük aylık pusu pusula suni sunum kırım kırılma kuma evin dün marka parka surat"
  ).split(" "),
);

const BAGLACLAR = new Set(
  "ve ile bir çok gibi için olan da de ki bu şu o en daha az üzerinde altında içinde var cok icin".split(" "),
);

const HARF_SADELESTIR = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

function kucult(metin) {
  return metin.toLocaleLowerCase("tr").normalize("NFC");
}

function sadelestir(metin) {
  return metin.replace(/[çğıöşüâîû]/g, (harf) => HARF_SADELESTIR[harf]);
}

const UNLU = "aeıioöuü";
const EK_KALIBI = new RegExp(
  "^(l[ıiuü]|s[ıiuü]z|l[ıiuü][kğ]|[cç][ıiuü])?" +
    "(l[ae]r)?" +
    `([ıiuü]m[ıiuü]z|[ıiuü]n[ıiuü]z|[ıiuü][mn]|(?<=[${UNLU}])[mn]|(?<=[${UNLU}])s[ıiuü]|[ıiuü])?` +
    `(n?[dt][ae]n?|(?<=[${UNLU}])[yn][ae]|[ae]|(?<=[${UNLU}])[yn][ıiuü]|[ıiuü]|(?<=[${UNLU}])n[ıiuü]n|y?l[ae])?` +
    "(ki|yken|d[ıiuü]r)?$",
);

function uyumluMu(kok, ek) {
  const sonUnlu = [...kok].reverse().find((harf) => UNLU.includes(harf));
  const ilkUnlu = [...ek].find((harf) => UNLU.includes(harf));
  if (!ilkUnlu || !"ae".includes(ilkUnlu)) return true;
  return "aıou".includes(sonUnlu) === (ilkUnlu === "a") || "ou".includes(sonUnlu);
}

function dizinKur() {
  const dizin = new Map();
  for (const [tur, deger, kokler, yan] of SOZLUK) {
    for (const kok of kokler.split(" ")) dizin.set(kok, { tur, deger, yan: yan || {} });
  }
  for (const [kok, renk] of Object.entries(RENK_KELIMELERI)) dizin.set(kok, { tur: "renk", deger: kok, renk, yan: {} });
  return dizin;
}

const TURKCE_DIZIN = dizinKur();
const SADE_DIZIN = new Map([...TURKCE_DIZIN].map(([kok, anlam]) => [sadelestir(kok), anlam]));
const YUMUSAMA = { ğ: "k", b: "p", c: "ç", d: "t", g: "k" };

function kokuBul(kelime, dizin) {
  for (let uzunluk = kelime.length; uzunluk >= 2; uzunluk--) {
    const kok = kelime.slice(0, uzunluk);
    const ek = kelime.slice(uzunluk);
    if (dizin.has(kok) && (!ek || ekUygunMu(kok, ek))) return dizin.get(kok);
    const sert = YUMUSAMA[kok.at(-1)];
    const sertKok = kok.slice(0, -1) + sert;
    if (sert && ek && UNLU.includes(ek[0]) && dizin.has(sertKok) && ekUygunMu(kok, ek)) return dizin.get(sertKok);
  }
  return null;
}

function ekUygunMu(kok, ek) {
  const sonHarf = kok.at(-1);
  const kalip = new RegExp("^" + sonHarf + EK_KALIBI.source.slice(1));
  return kalip.test(sonHarf + ek) && uyumluMu(kok, ek);
}

function kelimeyiCoz(kelime) {
  if (ESLESMEYENLER.has(kelime)) return null;
  return kokuBul(kelime, TURKCE_DIZIN) || kokuBul(sadelestir(kelime), SADE_DIZIN);
}

const COKLU_RENKLER = {
  fenerbahçe: ["sarı", "lacivert"],
  galatasaray: ["sarı", "kırmızı"],
  beşiktaş: ["siyah", "beyaz"],
  trabzonspor: ["bordo", "mavi"],
};

function kelimelereAyir(metin) {
  return kucult(metin)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function ikiliyiCoz(ilk, ikinci) {
  if (!ikinci) return null;
  const birlesik = ilk + ikinci;
  for (const [kok, anlam] of TURKCE_DIZIN) {
    if (kok.length > 6 && birlesik.startsWith(kok) && kok.length > ilk.length + 1) {
      const ek = birlesik.slice(kok.length);
      if (!ek || ekUygunMu(kok, ek)) return anlam;
    }
  }
  const sade = sadelestir(birlesik);
  const anlam = SADE_DIZIN.get(sade);
  return anlam && sade.length > 6 ? anlam : null;
}

function metniCoz(metin) {
  const kelimeler = kelimelereAyir(metin);
  const sonuc = [];
  for (let i = 0; i < kelimeler.length; i++) {
    const ikili = ikiliyiCoz(kelimeler[i], kelimeler[i + 1]);
    if (ikili) {
      sonuc.push({ yazi: `${kelimeler[i]} ${kelimeler[i + 1]}`, anlam: ikili });
      i++;
    } else if (COKLU_RENKLER[kelimeler[i]]) {
      for (const renk of COKLU_RENKLER[kelimeler[i]]) sonuc.push({ yazi: kelimeler[i], anlam: TURKCE_DIZIN.get(renk) });
    } else if (!BAGLACLAR.has(kelimeler[i])) {
      sonuc.push({ yazi: kelimeler[i], anlam: kelimeyiCoz(kelimeler[i]) });
    }
  }
  return sonuc;
}
