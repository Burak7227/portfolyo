"use strict";

const Z_IMAGE = "https://tongyi-mai-z-image-turbo.hf.space/gradio_api/call/generate";
const POLLINATIONS = "https://image.pollinations.ai/prompt/";
const CLOUDFLARE = "";
const MYMEMORY = "https://api.mymemory.translated.net/get";

const POLLINATIONS_ALANI = 768 * 768;
const POLLINATIONS_ALT_PAYI = 34;

const Z_OLCULERI = {
  telefon: "864x2016 ( 9:21 )",
  tablet: "1296x1728 ( 3:4 )",
  bilgisayar: "1536x864 ( 16:9 )",
  bilgisayar2k: "2048x1152 ( 16:9 )",
};

const FLUX_OLCULERI = {
  telefon: { en: 688, boy: 1520 },
  tablet: { en: 880, boy: 1168 },
  bilgisayar: { en: 1344, boy: 752 },
  bilgisayar2k: { en: 1344, boy: 752 },
};

const STILLER = {
  canli:
    "photorealistic photograph, natural light, true to life materials and textures, fine detail, wide shot with foreground and background depth",
  piksel: "16-bit pixel art, crisp square pixels, limited color palette, retro video game background",
  oyun: "isometric voxel video game level, floating island built from cubes, colorful 3D game art",
  tarihi: "antique hand-drawn ink illustration on aged parchment, old map style, sepia tones, engraving lines",
  doga: "photorealistic nature scene, mountains, lakes and forests around it, golden light, landscape photography",
  uzay: "set in outer space, nebulae, planets and stars, cinematic science fiction art, deep colors",
  neon: "cyberpunk city street at night, wet asphalt reflections, glowing neon lights in pink and cyan, cinematic",
  masal: "layered paper cut storybook illustration, glowing backlit paper layers, magical fairy tale mood",
  minimal: "minimalist flat illustration, large simple shapes, soft grainy shading, few colors, lots of empty space",
  ebru: "traditional Turkish ebru paper marbling art, floating paint swirls and combed patterns on water, vivid pigments",
};

const KISA_STILLER = {
  canli: "cinematic photo",
  piksel: "pixel art game scene",
  oyun: "isometric voxel game art",
  tarihi: "antique ink drawing on old parchment",
  doga: "beautiful nature landscape, cinematic photo",
  uzay: "in outer space with planets and a nebula, sci-fi art",
  neon: "neon cyberpunk city street at night, cinematic",
  masal: "glowing paper cut storybook illustration",
  minimal: "minimal flat illustration, large simple shapes",
  ebru: "colorful marbled paper art, swirling paint",
};

const CANLILAR = new Set(
  (
    "man woman person people human child children kid boy girl baby men women astronaut soldier warrior knight king queen " +
    "wizard witch samurai ninja pirate robot robots student teacher doctor chef dragon mermaid ghost zombie vampire alien " +
    "cat cats dog dogs kitten puppy wolf wolves fox bear bears deer horse horses camel lion tiger elephant giraffe monkey " +
    "gorilla rabbit bunny mouse rat squirrel hedgehog turtle tortoise frog snake lizard crocodile dinosaur bird birds eagle " +
    "owl parrot crow pigeon seagull stork duck goose chicken rooster penguin penguins flamingo fish shark whale dolphin " +
    "octopus crab bee butterfly ant spider snail cow bull sheep goat donkey pig panda koala kangaroo hamster seal unicorn " +
    "animal pet capybara llama alpaca otter beaver raccoon skunk badger sloth mole ferret weasel mongoose meerkat chinchilla " +
    "hare gopher chipmunk marmot lemur ape baboon orangutan chimpanzee chimp leopard cheetah jaguar puma lynx panther hyena " +
    "coyote jackal moose elk reindeer antelope gazelle zebra buffalo bison ox calf lamb foal pony mule boar hog piglet " +
    "rhino rhinoceros hippo hippopotamus mammoth walrus orca squid jellyfish starfish seahorse shrimp lobster salmon tuna " +
    "trout carp eel stingray piranha clownfish goldfish hawk falcon vulture swan peacock turkey hen chick gosling duckling " +
    "ostrich emu heron pelican woodpecker hummingbird sparrow canary robin raven magpie bat iguana chameleon gecko alligator " +
    "toad salamander newt cobra python worm beetle ladybug dragonfly grasshopper cricket mosquito fly wasp scorpion " +
    "caterpillar caveman grandma grandpa grandmother grandfather mother father mom dad uncle aunt brother sister friend " +
    "family neighbor farmer police policeman officer fireman firefighter pilot driver nurse scientist artist singer dancer " +
    "player footballer goalkeeper cowboy viking gladiator prince princess clown baker butcher tailor sailor fisherman hunter " +
    "monk nomad shepherd fairy elf dwarf giant troll goblin orc witcher superhero hero monster yeti dino trex cyborg android"
  ).split(" "),
);

const tekil = (soz) => soz.replace(/ies$/, "y").replace(/([^s])s$/, "$1");
const canliMi = (ozne) => ozne.split(" ").some((soz) => CANLILAR.has(soz) || CANLILAR.has(tekil(soz)));

const YERLER = {
  school: "school building",
  work: "office building",
  home: "cozy house",
  market: "street market",
  shopping: "shop",
  holiday: "beach",
  vacation: "beach",
  war: "battlefield",
};
const ESYALAR = { school: "wearing a school backpack", work: "carrying a briefcase", holiday: "carrying a suitcase" };

const EYLEM_SAYILMAYAN = new Set(
  (
    "king ring thing something nothing everything morning evening spring string wing building ceiling lightning wedding " +
    "painting floating falling standing lying burning glowing hanging melting spinning flying shining sparkling exploding " +
    "growing blooming sinking rising setting"
  ).split(" "),
);
const DUYGULAR =
  /^(sad|happy|angry|smiling|crying|sleepy|scared|laughing|tired|shy|proud|grumpy|cheerful|bored|surprised|jealous)$/;

const EYLEM_AYRINTISI = {
  eating: "with a fork in its hand and the food going into its wide open mouth",
  drinking: "holding the drink up to its mouth",
  reading: "holding the open pages in its hands and looking at them",
  playing: "completely focused on it",
  driving: "with its hands on the wheel",
  riding: "sitting on it and holding on",
  sleeping: "with its eyes closed",
};

const eylemMi = (soz) => /ing$/.test(soz) && soz.length > 4 && !EYLEM_SAYILMAYAN.has(soz);

function karakteriBul(ingilizce) {
  const sozler = ingilizce
    .toLowerCase()
    .replace(/[^a-z\s-]/g, " ")
    .split(/\s+/)
    .filter((soz) => soz && !/^(a|an|the)$/.test(soz));
  const yer = sozler.findIndex((soz) => eylemMi(soz.split("-").pop()) || DUYGULAR.test(soz));
  if (yer < 0) return null;
  const ozne = (yer === 0 ? sozler.slice(1) : sozler.slice(0, yer))
    .join(" ")
    .replace(/ (on|in|at|with|under|over) .*/, "");
  if (!ozne) return null;
  return {
    ozne,
    canli: canliMi(ozne),
    eylem: yer === 0 ? sozler[0] : sozler.slice(yer).join(" "),
    ayrinti: EYLEM_AYRINTISI[sozler[yer].split("-").pop()],
  };
}

function gidileniBul(konu) {
  const yol = konu
    .toLowerCase()
    .match(
      /\b(?:going|walking|running|driving|flying|travell?ing|riding|coming)(?: back)? (?:to |towards? |)(?:the |a |an |his |her |its )?([a-z]+)$/,
    );
  if (!yol || (!/ (to|towards?) /.test(yol[0]) && !YERLER[yol[1]])) return null;
  return { yer: YERLER[yol[1]] || yol[1], esya: ESYALAR[yol[1]] };
}

const konuyuTemizle = (ingilizce) => ingilizce.replace(/["“”]/g, "").replace(/[.!?\s]+$/, "");

function istemKur(ingilizce, kategori) {
  const konu = konuyuTemizle(ingilizce);
  const karakter = karakteriBul(konu);
  const gidilen = gidileniBul(konu);
  const tanim =
    karakter && !karakter.canli
      ? `The main character is a real ${karakter.ozne} that is alive, with a cute expressive face and little arms and legs. ` +
        `The ${karakter.ozne} itself is ${[karakter.eylem, karakter.ayrinti].filter(Boolean).join(", ")}; ` +
        "this action is clearly visible. No humans. "
      : "";
  const yol = gidilen
    ? `The main character is on the way, ${gidilen.esya ? `${gidilen.esya}, ` : ""}and the ${gidilen.yer} is clearly visible in the background. `
    : "";
  return (
    `${konu}. ${tanim}${yol}The subject is fully visible near the center, shown literally. ` +
    "Everything named in the sentence can be seen in the picture. " +
    `Style: ${STILLER[kategori]}. Wallpaper composition, no text, no letters, no frame, no border.`
  );
}

const belirsiz = (ad) => (tekil(ad) !== ad ? ad : `${/^[aeiou]/.test(ad) ? "an" : "a"} ${ad}`);

function kisaIstemKur(ingilizce, kategori) {
  const konu = konuyuTemizle(ingilizce);
  const karakter = karakteriBul(konu);
  if (!karakter) return `${konu}, ${KISA_STILLER[kategori]}`;
  const { ozne, canli } = karakter;
  const gidilen = gidileniBul(konu);
  const eylem = gidilen
    ? `${gidilen.esya ? `${gidilen.esya} ` : ""}walking to ${belirsiz(gidilen.yer)}`
    : karakter.eylem;
  if (canli) return `${belirsiz(ozne)} ${eylem}, ${KISA_STILLER[kategori]}`;
  const stil = kategori === "canli" ? "3d render" : KISA_STILLER[kategori];
  return `${ozne} mascot, ${ozne} body with eyes and mouth, ${eylem}, ${stil}`;
}

function bekle(ms, isaret) {
  return new Promise((bitir, hata) => {
    const sayac = setTimeout(bitir, ms);
    isaret.addEventListener("abort", () => {
      clearTimeout(sayac);
      hata(isaret.reason);
    });
  });
}

const sureli = (isaret, ms) => AbortSignal.any([isaret, AbortSignal.timeout(ms)]);

const ceviriler = new Map();

async function ingilizceyeCevir(metin, isaret) {
  const anahtar = kucult(metin);
  if (ceviriler.has(anahtar)) return ceviriler.get(anahtar);
  const sorgu = new URLSearchParams({ q: anahtar, langpair: "tr|en" });
  const yanit = await fetch(`${MYMEMORY}?${sorgu}`, { signal: sureli(isaret, 9000) });
  if (!yanit.ok) throw new Error(`çeviri ${yanit.status}`);
  const veri = await yanit.json();
  if (Number(veri.responseStatus) !== 200) throw new Error(`çeviri ${veri.responseDetails}`);
  const makine = veri.matches?.find((eslesme) => eslesme["created-by"] === "MT!");
  const sozSayisi = kelimelereAyir(metin).length;
  const ham = (sozSayisi > 1 && makine?.translation) || veri.responseData.translatedText;
  const sonuc = new DOMParser().parseFromString(ham, "text/html").body.textContent.trim().slice(0, 200);
  if (!sonuc) throw new Error("çeviri boş");
  ceviriler.set(anahtar, sonuc);
  return sonuc;
}

const YEDEK_CEVIRI = {
  deniz: "sea",
  gol: "lake",
  orman: "forest",
  dag: "mountains",
  col: "desert",
  sehir: "city",
  koy: "village",
  ova: "meadow",
  uzay: "outer space",
  gece: "at night",
  sabah: "at dawn",
  gunduz: "in daylight",
  gunbatimi: "at sunset",
  alacakaranlik: "at dusk",
  kar: "snow",
  yagmur: "rain",
  firtina: "storm",
  sis: "fog",
  ruzgar: "wind",
};

function sozluktenCevir(metin) {
  return metniCoz(metin)
    .map(({ yazi, anlam }) => YEDEK_CEVIRI[anlam?.deger] || yazi)
    .join(", ");
}

async function zImageCiz(istem, platform, tohum, isaret) {
  const zamanli = sureli(isaret, 60000);
  const basvuru = await fetch(Z_IMAGE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: [istem, Z_OLCULERI[platform], tohum % 1000000, 8, 3, false, []] }),
    signal: zamanli,
  });
  if (!basvuru.ok) throw new Error(`z-image ${basvuru.status}`);
  const { event_id: no } = await basvuru.json();
  const akis = await (await fetch(`${Z_IMAGE}/${no}`, { signal: zamanli })).text();
  const adres = akis.match(/event: complete\s+data: .*?"url":\s*"([^"]+)"/)?.[1];
  if (!adres) throw new Error(`z-image: ${akis.slice(0, 200)}`);
  const resim = await fetch(adres, { signal: zamanli });
  if (!resim.ok) throw new Error(`z-image resim ${resim.status}`);
  return resim.blob();
}

async function fluxCiz(istem, platform, tohum, isaret) {
  const yanit = await fetch(CLOUDFLARE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ istem, ...FLUX_OLCULERI[platform], tohum: tohum % 1000000 }),
    signal: sureli(isaret, 60000),
  });
  if (!yanit.ok) throw new Error(`flux ${yanit.status}`);
  return yanit.blob();
}

async function pollinationsCiz(istem, { en, boy }, tohum, isaret, haber) {
  const olcek = Math.sqrt(POLLINATIONS_ALANI / (en * boy));
  const uzunBoy = Math.round(boy + POLLINATIONS_ALT_PAYI / olcek);
  const sorgu = new URLSearchParams({ width: en, height: uzunBoy, seed: tohum % 1000000, safe: true });
  for (let deneme = 0; deneme < 4; deneme++) {
    const yanit = await fetch(POLLINATIONS + encodeURIComponent(istem) + "?" + sorgu, {
      signal: sureli(isaret, 60000),
    });
    if (yanit.ok) return yanit.blob();
    if (![402, 429, 503].includes(yanit.status)) throw new Error(`pollinations ${yanit.status}`);
    const kalan = (Number(yanit.headers.get("Retry-After")) || 15) + 1;
    haber("Sıra bekleniyor", kalan);
    await bekle(kalan * 1000, isaret);
    haber("Yedek yapay zekâ çiziyor");
  }
  throw new Error("pollinations dolu");
}

async function resmiAc(veri, altPay = 0) {
  const resim = await createImageBitmap(veri);
  return altPay ? createImageBitmap(resim, 0, 0, resim.width, resim.height - altPay) : resim;
}

const cizimler = new Map();
const CIZIM_SINIRI = 12;
const Z_DINLENME = 5 * 60 * 1000;
let zUygunAn = 0;

async function yapayZekaCiz({ metin, kategori, platform, sira, olcu, isaret, haber }) {
  const anahtarYap = (ekran) => [kucult(metin), kategori, ekran, sira].join("|");
  const anahtar = anahtarYap(platform);
  const eldeki = cizimler.get(anahtar) || (platform === "bilgisayar" && cizimler.get(anahtarYap("bilgisayar2k")));
  if (eldeki) return eldeki;

  haber("Cümlen çevriliyor");
  await bekle(450, isaret);
  const ingilizce = await ingilizceyeCevir(metin, isaret).catch((hata) => {
    if (isaret.aborted) throw hata;
    return sozluktenCevir(metin);
  });
  const tohum = ozetle(anahtar);

  let sonuc;
  if (performance.now() >= zUygunAn) {
    haber("Yapay zekâ çiziyor");
    try {
      const veri = await zImageCiz(istemKur(ingilizce, kategori), platform, tohum, isaret);
      sonuc = { veri, cizen: "Z-Image Turbo" };
    } catch (hata) {
      if (isaret.aborted) throw hata;
      console.warn("Z-Image çizemedi, yedek servise geçiliyor.", hata);
      zUygunAn = performance.now() + Z_DINLENME;
    }
  }
  if (!sonuc && CLOUDFLARE) {
    haber("Yapay zekâ çiziyor");
    try {
      const veri = await fluxCiz(istemKur(ingilizce, kategori), platform, tohum, isaret);
      sonuc = { veri, cizen: "FLUX.2" };
    } catch (hata) {
      if (isaret.aborted) throw hata;
      console.warn("FLUX.2 çizemedi, yedek servise geçiliyor.", hata);
    }
  }
  if (!sonuc) {
    haber("Yedek yapay zekâ çiziyor");
    sonuc = {
      veri: await pollinationsCiz(kisaIstemKur(ingilizce, kategori), olcu, tohum, isaret, haber),
      cizen: "Pollinations",
      altPay: POLLINATIONS_ALT_PAYI,
    };
  }
  sonuc.resim = await resmiAc(sonuc.veri, sonuc.altPay);
  sonuc.ingilizce = ingilizce;
  cizimler.set(anahtar, sonuc);
  if (cizimler.size > CIZIM_SINIRI) cizimler.delete(cizimler.keys().next().value);
  return sonuc;
}
