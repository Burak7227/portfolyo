const KAPAK_EN = 200;
const KAPAK_BOY = 300;

function rastgeleUret(ad) {
  let tohum = [...ad].reduce((toplam, harf) => (toplam * 31 + harf.codePointAt(0)) % 2147483647, 7);
  return () => {
    tohum = (tohum * 48271) % 2147483647;
    return tohum / 2147483647;
  };
}

function yap(adet, ciz) {
  return Array.from({ length: adet }, (_, i) => ciz(i)).join("");
}

function n(sayi) {
  return Math.round(sayi * 10) / 10;
}

function daire(x, y, r, renk, ek = "") {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${renk}" ${ek}/>`;
}

function halka(x, y, r, renk, kalinlik, ek = "") {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${renk}" stroke-width="${kalinlik}" ${ek}/>`;
}

function kutu(x, y, en, boy, renk, ek = "") {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(en)}" height="${n(boy)}" fill="${renk}" ${ek}/>`;
}

function yol(d, renk, ek = "") {
  return `<path d="${d}" fill="${renk}" ${ek}/>`;
}

function cizgi(d, renk, kalinlik, ek = "") {
  return `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${kalinlik}" stroke-linecap="round" ${ek}/>`;
}

function gecis(id, ust, alt) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ust}"/><stop offset="1" stop-color="${alt}"/></linearGradient>`;
}

function isik(id, renk, guc) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${renk}" stop-opacity="${guc}"/><stop offset="1" stop-color="${renk}" stop-opacity="0"/></radialGradient>`;
}

function zemin(id, ust, alt) {
  return gecis(id, ust, alt) + kutu(0, 0, KAPAK_EN, KAPAK_BOY, `url(#${id})`);
}

function nokta(x, y, r, aci) {
  const radyan = ((aci - 90) * Math.PI) / 180;
  return `${n(x + r * Math.cos(radyan))} ${n(y + r * Math.sin(radyan))}`;
}

function tepe(y, yukseklik, kayma, renk, ek = "") {
  const h = yukseklik;
  return yol(
    `M-20 ${n(y)} C${n(20 + kayma)} ${n(y - h)} ${n(60 + kayma)} ${n(y - h)} 100 ${n(y)} S${n(170 + kayma)} ${n(y + h * 0.7)} 230 ${n(y - h * 0.5)} V300 H-20Z`,
    renk,
    ek,
  );
}

const KAPAK_RENKLERI = {
  gece: [
    ["#0b1030", "#43307e", "#f4a259", "#ffe9c7"],
    ["#06202f", "#11667a", "#ff7f5c", "#ffe6d8"],
    ["#170a2d", "#7c2f72", "#ffb54a", "#fff0d2"],
    ["#101a3f", "#3565a8", "#ffd166", "#f4f1de"],
  ],
  sicak: [
    ["#3b0f22", "#a4303f", "#f29559", "#ffe8cf"],
    ["#2c1338", "#8d3b72", "#f08a7b", "#ffe3dc"],
    ["#3a1712", "#b5482e", "#f2b950", "#fff1d6"],
    ["#1f1b3a", "#6a4c93", "#ff9f80", "#ffeade"],
  ],
  neseli: [
    ["#17324d", "#1f8a86", "#ffc145", "#fff4dc"],
    ["#4a1942", "#d1495b", "#edae49", "#fff3e0"],
    ["#133c55", "#e4572e", "#f3a712", "#f6f1e1"],
    ["#1d3b2f", "#3f8f5f", "#f2c14e", "#f8f4e3"],
    ["#2b2d63", "#5468c4", "#ff9b71", "#fdf0e6"],
  ],
  karanlik: [
    ["#0d0a0f", "#4a1019", "#c8321f", "#f3dcc5"],
    ["#080f0d", "#17403a", "#9fc26b", "#edf3dc"],
    ["#0b0c16", "#2f2a4a", "#d8a25a", "#f4e8d3"],
    ["#0c1118", "#24465c", "#d95d39", "#f2e6dc"],
  ],
  toprak: [
    ["#2a1a12", "#8a4b2a", "#e0a458", "#fbeed3"],
    ["#14291f", "#4a7350", "#dcae5b", "#f6efd8"],
    ["#33141b", "#8c3b3b", "#d9a441", "#f8ead0"],
    ["#1b2430", "#56707f", "#d98c5f", "#f3ebdf"],
  ],
};

const DESENLER = {
  uzay(r, [koyu, orta, vurgu, acik], id) {
    const x = 55 + r() * 90;
    const y = 92 + r() * 30;
    const buyukluk = 38 + r() * 18;
    const egim = -28 + r() * 20;
    const rx = n(buyukluk * 1.75);
    const ry = n(buyukluk * 0.42);
    const halkaYarisi = (yon) =>
      cizgi(
        `M${n(x - rx)} ${n(y)} A${rx} ${ry} 0 0 ${yon} ${n(x + rx)} ${n(y)}`,
        acik,
        4,
        `opacity=".85" transform="rotate(${n(egim)} ${n(x)} ${n(y)})"`,
      );
    return (
      zemin(`${id}z`, koyu, orta) +
      yap(55, () => daire(r() * 200, r() * 230, 0.4 + r() * 1.1, acik, `opacity="${n(0.3 + r() * 0.7)}"`)) +
      yap(3, (i) => halka(x, y, buyukluk * (2.3 + i * 0.8), acik, 0.7, 'opacity=".28"')) +
      daire(x + buyukluk * 2.1, y + buyukluk * 0.95, 6 + r() * 4, vurgu) +
      halkaYarisi(1) +
      gecis(`${id}g`, vurgu, orta) +
      daire(x, y, buyukluk, `url(#${id}g)`) +
      `<clipPath id="${id}k">${daire(x, y, buyukluk, "#fff")}</clipPath>` +
      `<g clip-path="url(#${id}k)">${yap(4, (i) => kutu(0, y - buyukluk * 0.7 + i * buyukluk * 0.42, 200, buyukluk * 0.12, acik, 'opacity=".16"'))}` +
      `${daire(x + buyukluk * 0.55, y + buyukluk * 0.35, buyukluk * 1.05, koyu, 'opacity=".45"')}</g>` +
      halkaYarisi(0)
    );
  },

  ayYuzeyi(r, [koyu, orta, vurgu, acik], id) {
    const x = 50 + r() * 100;
    const krater = () => {
      const [a, b] = [r() * 200, 188 + r() * 60];
      const en = 6 + (b - 180) * 0.28 + r() * 8;
      return `<ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(en)}" ry="${n(en * 0.3)}" fill="${koyu}" opacity=".55"/><ellipse cx="${n(a)}" cy="${n(b + en * 0.1)}" rx="${n(en)}" ry="${n(en * 0.26)}" fill="${vurgu}" opacity=".28"/>`;
    };
    return (
      zemin(`${id}z`, koyu, koyu) +
      yap(70, () => daire(r() * 200, r() * 180, 0.4 + r() * 1.1, acik, `opacity="${n(0.3 + r() * 0.7)}"`)) +
      isik(`${id}i`, orta, 0.9) +
      daire(x, 140, 120, `url(#${id}i)`) +
      gecis(`${id}g`, acik, vurgu) +
      daire(x, 138, 62, `url(#${id}g)`) +
      yap(6, (i) =>
        cizgi(
          `M${n(x - 52 + i * 5)} ${n(98 + i * 12)} q${n(26 + r() * 20)} ${n(r() * 14 - 7)} ${n(84 - i * 6)} 0`,
          orta,
          3 + r() * 4,
          'opacity=".35"',
        ),
      ) +
      tepe(172, 10, r() * 40 - 20, orta) +
      yap(9, krater)
    );
  },

  yildizAkisi(r, [koyu, orta, vurgu, acik], id) {
    const [x, y] = [70 + r() * 60, 100 + r() * 30];
    return (
      kutu(0, 0, 200, 300, koyu) +
      isik(`${id}i`, orta, 1) +
      daire(x, y, 170, `url(#${id}i)`) +
      yap(120, (i) => {
        const aci = i * 137.5;
        const uzak = 16 + r() * 150;
        return cizgi(
          `M${nokta(x, y, uzak, aci)} L${nokta(x, y, uzak * (1.12 + r() * 0.35), aci)}`,
          [acik, acik, vurgu][i % 3],
          n(0.5 + uzak / 75),
          `opacity="${n(0.35 + r() * 0.65)}"`,
        );
      }) +
      isik(`${id}m`, acik, 1) +
      daire(x, y, 26, `url(#${id}m)`)
    );
  },

  lamba(r, [koyu, orta, vurgu, acik], id) {
    const yon = r() > 0.5 ? 1 : -1;
    const direk = 100 - yon * (34 + r() * 20);
    const x = direk + yon * 46;
    return (
      zemin(`${id}z`, koyu, orta) +
      isik(`${id}i`, vurgu, 0.85) +
      yap(5, (i) => kutu(i * 44 - 10 + r() * 12, 40 + r() * 70, 30 + r() * 14, 260, koyu, 'opacity=".4"')) +
      yol(`M${n(x - 9)} 62 H${n(x + 9)} L${n(x + 72)} 236 H${n(x - 72)}Z`, vurgu, 'opacity=".3"') +
      `<ellipse cx="${n(x)}" cy="236" rx="78" ry="15" fill="${vurgu}" opacity=".55"/>` +
      daire(x, 62, 58, `url(#${id}i)`) +
      kutu(direk - 2.5, 44, 5, 200, koyu) +
      cizgi(`M${n(direk)} 60 Q${n(direk)} 40 ${n(direk + yon * 24)} 42 T${n(x)} 54`, koyu, 4) +
      yol(`M${n(x - 13)} 62 L${n(x - 6)} 51 H${n(x + 6)} L${n(x + 13)} 62Z`, koyu) +
      daire(x, 64, 6, acik) +
      yap(6, (i) => cizgi(`M${n(x - 60 + r() * 40)} ${246 + i * 6} h${n(30 + r() * 60)}`, vurgu, 1.4, 'opacity=".4"'))
    );
  },

  noktalar(r, [koyu, orta, vurgu, acik]) {
    const [x, y] = [r() > 0.5 ? 200 : 0, 30 + r() * 120];
    return (
      kutu(0, 0, 200, 300, orta) +
      daire(x, y, 150, vurgu) +
      daire(200 - x, 170, 74, acik) +
      yap(26 * 15, (i) => {
        const [a, b] = [(i % 15) * 14 + (Math.floor(i / 15) % 2) * 7, Math.floor(i / 15) * 12];
        const uzak = Math.hypot(a - x, b - y);
        return daire(a, b, Math.max(0, 6.6 - Math.abs(uzak - 60) * 0.05), koyu);
      }) +
      halka(200 - x, 170, 52, orta, 12)
    );
  },

  agac(r, [koyu, orta, vurgu, acik], id) {
    const x = 66 + r() * 68;
    const dal = (a, b, aci, boy, kat) => {
      const [c, d] = nokta(a, b, boy, aci).split(" ").map(Number);
      const govde = cizgi(`M${n(a)} ${n(b)} L${c} ${d}`, koyu, n(kat * 1.3));
      if (kat === 1) return govde + daire(c, d, 2 + r() * 3.4, r() > 0.75 ? acik : koyu, 'opacity=".85"');
      return (
        govde +
        yap(2 + (kat > 3 ? 1 : 0), (i) =>
          dal(c, d, aci + (i - 0.6) * 38 + r() * 24 - 12, boy * (0.66 + r() * 0.18), kat - 1),
        )
      );
    };
    return (
      zemin(`${id}z`, orta, vurgu) +
      isik(`${id}i`, acik, 0.7) +
      daire(100, 112, 130, `url(#${id}i)`) +
      daire(200 - x, 108, 54, acik) +
      yap(4, (i) => cizgi(`M${n(r() * 140)} ${26 + i * 15} h${n(20 + r() * 50)}`, acik, 1.4, 'opacity=".4"')) +
      tepe(208, 14, r() * 40 - 20, orta) +
      dal(x, 216, r() * 10 - 5, 46, 5) +
      tepe(222, 12, r() * 40 - 20, koyu)
    );
  },

  kent(r, [koyu, orta, vurgu, acik], id) {
    const ayX = 50 + r() * 100;
    const kat = (taban, enAz, fark, renk, gorunurluk) => {
      let x = -5;
      let d = `M-5 300 V${taban}`;
      while (x < 205) {
        const en = 14 + r() * 20;
        d += ` V${n(taban - enAz - r() * fark)} H${n(x + en)}`;
        x += en;
      }
      return yol(`${d} V300Z`, renk, `opacity="${gorunurluk}"`);
    };
    return (
      zemin(`${id}z`, koyu, orta) +
      isik(`${id}i`, vurgu, 0.55) +
      daire(ayX, 88, 110, `url(#${id}i)`) +
      daire(ayX, 88, 40, vurgu) +
      kat(170, 10, 60, orta, 0.75) +
      kat(200, 0, 66, koyu, 0.6) +
      kat(236, 4, 60, koyu, 1) +
      yap(46, () =>
        kutu(
          Math.floor(r() * 32) * 6 + 5,
          188 + Math.floor(r() * 9) * 8,
          2.6,
          4,
          acik,
          `opacity="${n(0.25 + r() * 0.7)}"`,
        ),
      )
    );
  },

  anahtar(r, [koyu, orta, vurgu, acik], id) {
    const x = 78 + r() * 44;
    const delik = (b) =>
      `M${n(x - 17 * b)} ${n(96 + 62 * b)} L${n(x - 9 * b)} ${n(96 + 14 * b)} A${n(19 * b)} ${n(19 * b)} 0 1 1 ${n(x + 9 * b)} ${n(96 + 14 * b)} L${n(x + 17 * b)} ${n(96 + 62 * b)}Z`;
    return (
      zemin(`${id}z`, orta, koyu) +
      isik(`${id}i`, vurgu, 0.7) +
      daire(x, 112, 130, `url(#${id}i)`) +
      yap(5, (i) => cizgi(delik(3 - i * 0.36), acik, 1, `opacity="${n(0.1 + i * 0.07)}"`)) +
      yol(`M${n(x - 20)} 172 H${n(x + 20)} L${n(x + 110)} 300 H${n(x - 110)}Z`, vurgu, 'opacity=".22"') +
      yol(delik(1.32), koyu) +
      gecis(`${id}g`, acik, vurgu) +
      yol(delik(1.2), `url(#${id}g)`)
    );
  },

  girdap(r, [koyu, orta, vurgu, acik]) {
    const yon = r() * 360;
    const adet = 13;
    return (
      kutu(0, 0, 200, 300, koyu) +
      yap(adet, (i) => {
        const kayma = i * i * 0.34;
        const [x, y] = nokta(100, 112, kayma, yon + i * 13)
          .split(" ")
          .map(Number);
        return daire(x, y, 176 - i * 13.4, [vurgu, koyu, orta, koyu][i % 4], i % 2 ? "" : 'opacity=".92"');
      }) +
      daire(
        ...nokta(100, 112, 50, yon + 150)
          .split(" ")
          .map(Number),
        6,
        acik,
      )
    );
  },

  koridor(r, [koyu, orta, vurgu, acik], id) {
    const x = 84 + r() * 32;
    const y = 124;
    const kare = (o) => [x - x * o, y - y * o, x + (200 - x) * o, y + (300 - y) * o].map(n);
    const [sol, ust, sag, alt] = kare(0.14);
    return (
      kutu(0, 0, 200, 300, koyu) +
      yap(8, (i) => {
        const [a, b, c, d] = kare(1 - i * 0.107);
        return `<path d="M${a} ${b} H${c} V${d} H${a}Z" fill="${i % 2 ? koyu : orta}" fill-opacity="${n(0.4 + i * 0.07)}" stroke="${vurgu}" stroke-opacity="${n(0.06 + i * 0.05)}"/>`;
      }) +
      isik(`${id}i`, vurgu, 0.75) +
      daire(x, y, 74, `url(#${id}i)`) +
      yol(`M${sol} ${alt} H${sag} L${n(sag + 66)} 300 H${n(sol - 66)}Z`, vurgu, 'opacity=".3"') +
      kutu(sol, ust, sag - sol, alt - ust, acik) +
      kutu(sol, ust, (sag - sol) * (0.25 + r() * 0.3), alt - ust, vurgu)
    );
  },

  karo(r, [koyu, orta, vurgu, acik]) {
    const parcalar = [
      (a) => yol("M0 0 H50 A50 50 0 0 1 0 50Z", a),
      (a) => yol("M0 0 A25 25 0 0 0 50 0Z", a) + yol("M0 25 A25 25 0 0 0 50 25Z", a),
      (a, b) => daire(25, 25, 25, a) + daire(25, 25, 11, b),
      (a) => yol("M0 0 L50 50 H0Z", a),
      (a) => yap(4, (i) => kutu(0, i * 12.5, 50, 6.2, a)),
      (a, b) => yol("M0 0 H50 A50 50 0 0 1 0 50Z", a) + yol("M0 0 H25 A25 25 0 0 1 0 25Z", b),
    ];
    const renkler = [orta, vurgu, acik, koyu];
    return (
      kutu(0, 0, 200, 300, koyu) +
      yap(24, (i) => {
        const ilk = Math.floor(r() * 4);
        const [zeminRengi, a, b] = [renkler[ilk], renkler[(ilk + 1 + Math.floor(r() * 2)) % 4], renkler[(ilk + 3) % 4]];
        const desen = parcalar[Math.floor(r() * parcalar.length)](a, b);
        const donus = Math.floor(r() * 4) * 90;
        return `<g transform="translate(${(i % 4) * 50} ${Math.floor(i / 4) * 50})">${kutu(0, 0, 50.4, 50.4, zeminRengi)}<g transform="rotate(${donus} 25 25)">${desen}</g></g>`;
      })
    );
  },

  yagmur(r, [koyu, orta, vurgu, acik], id) {
    const isiklar = yap(17, () => {
      const [x, y, b] = [r() * 200, 60 + r() * 110, 7 + r() * 17];
      const renk = [vurgu, acik, orta][Math.floor(r() * 3)];
      return daire(x, y, b, renk, `opacity="${n(0.22 + r() * 0.4)}"`) + halka(x, y, b, renk, 1, 'opacity=".55"');
    });
    const damlalar = yap(34, () => {
      const [x, y, boy] = [r() * 230, r() * 230, 12 + r() * 34];
      return cizgi(
        `M${n(x)} ${n(y)} l${n(-boy * 0.22)} ${n(boy)}`,
        acik,
        n(0.7 + r() * 1.1),
        `opacity="${n(0.2 + r() * 0.5)}"`,
      );
    });
    return (
      zemin(`${id}z`, koyu, orta) +
      isik(`${id}i`, vurgu, 0.4) +
      daire(100, 120, 130, `url(#${id}i)`) +
      isiklar +
      damlalar
    );
  },

  ufuk(r, [koyu, orta, vurgu, acik], id) {
    const x = 60 + r() * 80;
    return (
      zemin(`${id}z`, orta, vurgu) +
      isik(`${id}i`, acik, 0.6) +
      daire(x, 140, 120, `url(#${id}i)`) +
      daire(x, 134, 42, acik) +
      tepe(150, 16 + r() * 14, r() * 60 - 30, koyu, 'opacity=".35"') +
      gecis(`${id}s`, orta, koyu) +
      kutu(0, 160, 200, 140, `url(#${id}s)`) +
      yap(9, (i) => {
        const en = 78 - i * 6 + r() * 22;
        return kutu(x - en / 2 + r() * 10 - 5, 165 + i * 8, en, 2.6, acik, `rx="1.3" opacity="${n(0.75 - i * 0.07)}"`);
      }) +
      yap(5, (i) => cizgi(`M${n(20 + r() * 150)} ${n(36 + i * 13)} h${n(20 + r() * 50)}`, acik, 1.2, 'opacity=".35"'))
    );
  },

  pencere(r, [koyu, orta, vurgu, acik], id) {
    const x = 34 + r() * 30;
    const egim = 10 + r() * 14;
    return (
      zemin(`${id}z`, orta, koyu) +
      isik(`${id}i`, vurgu, 0.5) +
      daire(110, 110, 140, `url(#${id}i)`) +
      `<g transform="skewY(${n(egim)}) translate(${n(x)} ${n(30 - egim)})">` +
      gecis(`${id}g`, acik, vurgu) +
      yap(6, (i) =>
        kutu((i % 2) * 54, Math.floor(i / 2) * 50, 48, 44, `url(#${id}g)`, `opacity="${n(0.95 - i * 0.07)}"`),
      ) +
      "</g>" +
      yap(7, (i) => cizgi(`M${n(-20 + i * 34)} 0 L${n(-70 + i * 34)} 300`, koyu, 5, 'opacity=".16"')) +
      kutu(0, 238, 200, 62, koyu, 'opacity=".7"')
    );
  },

  kesisim(r, [koyu, orta, vurgu, acik], id) {
    const fark = 30 + r() * 10;
    const y = 104 + r() * 14;
    const kayma = r() * 26 - 13;
    const [a, b] = [100 - fark, 100 + fark];
    return (
      zemin(`${id}z`, koyu, orta) +
      yap(5, (i) => halka(a, y - kayma, 66 + i * 9, acik, 0.7, `opacity="${n(0.34 - i * 0.06)}"`)) +
      yap(5, (i) => halka(b, y + kayma, 66 + i * 9, acik, 0.7, `opacity="${n(0.34 - i * 0.06)}"`)) +
      daire(a, y - kayma, 58, vurgu, 'opacity=".95"') +
      daire(b, y + kayma, 58, orta, `stroke="${acik}" stroke-opacity=".3"`) +
      `<clipPath id="${id}k">${daire(a, y - kayma, 58, "#fff")}</clipPath>` +
      `<g clip-path="url(#${id}k)">${daire(b, y + kayma, 58, acik)}</g>` +
      yap(4, (i) => cizgi(`M0 ${n(214 + i * 7)} q50 ${n(-10 + i * 2)} 100 0 t100 0`, acik, 1, 'opacity=".3"'))
    );
  },

  kule(r, [koyu, orta, vurgu, acik], id) {
    const ayX = 48 + r() * 104;
    const dag = (y, yukseklik, renk, gorunurluk) => {
      const uclar = yap(
        7,
        (i) => ` L${n(i * 36 - 6 + r() * 12)} ${n(i % 2 ? y + 8 : y - yukseklik * (0.55 + r() * 0.45))}`,
      );
      return yol(`M-10 ${y + 10}${uclar} L212 ${y} V300 H-10Z`, renk, `opacity="${gorunurluk}"`);
    };
    const kuleX = 62 + r() * 60;
    const tekKule = (x, y, en) =>
      kutu(x, y, en, 120, koyu) +
      yol(`M${n(x - 3)} ${n(y)} L${n(x + en / 2)} ${n(y - en * 2)} L${n(x + en + 3)} ${n(y)}Z`, koyu) +
      kutu(x + en / 2 - 1.2, y + 9, 2.4, 6, vurgu, 'rx="1.2"');
    return (
      zemin(`${id}z`, koyu, orta) +
      isik(`${id}i`, acik, 0.5) +
      daire(ayX, 74, 90, `url(#${id}i)`) +
      daire(ayX, 74, 30, acik) +
      yap(16, () => {
        const [x, y, b] = [r() * 200, r() * 120, 1.6 + r() * 3.4].map(n);
        return yol(
          `M${x} ${n(y - b)} Q${x} ${y} ${n(x + b)} ${y} Q${x} ${y} ${x} ${n(y + b)} Q${x} ${y} ${n(x - b)} ${y} Q${x} ${y} ${x} ${n(y - b)}Z`,
          acik,
          'opacity=".8"',
        );
      }) +
      dag(170, 74, vurgu, 0.35) +
      dag(196, 62, orta, 0.95) +
      tekKule(kuleX, 146, 11) +
      tekKule(kuleX + 15, 124, 14) +
      tekKule(kuleX + 33, 156, 10) +
      dag(232, 48, koyu, 1)
    );
  },

  tepeler(r, [koyu, orta, vurgu, acik], id) {
    const gunesX = 40 + r() * 120;
    const agac = () => {
      const [x, y, b] = [10 + r() * 180, 176 + r() * 40, 7 + r() * 9];
      return (
        kutu(x - 0.9, y, 1.8, b * 1.9, koyu) +
        daire(x, y, b, r() > 0.5 ? koyu : vurgu, 'opacity=".9"') +
        daire(x - b * 0.3, y - b * 0.3, b * 0.45, acik, 'opacity=".28"')
      );
    };
    const bulut = (x, y, b) =>
      kutu(x, y, b * 3.2, b, acik, `rx="${n(b / 2)}" opacity=".85"`) +
      kutu(x + b * 0.7, y - b * 0.62, b * 1.6, b * 1.2, acik, `rx="${n(b * 0.6)}" opacity=".85"`);
    return (
      zemin(`${id}z`, orta, acik) +
      isik(`${id}i`, vurgu, 0.8) +
      daire(gunesX, 84, 74, `url(#${id}i)`) +
      daire(gunesX, 84, 26, vurgu) +
      bulut(8 + r() * 60, 44, 14) +
      bulut(110 + r() * 40, 72 + r() * 30, 11) +
      tepe(160, 34, r() * 50 - 25, vurgu, 'opacity=".75"') +
      tepe(186, 28, r() * 60 - 30, orta) +
      yap(7, agac) +
      tepe(234, 24, r() * 60 - 30, koyu)
    );
  },

  harita(r, [koyu, orta, vurgu, acik], id) {
    const [x, y] = [60 + r() * 80, 90 + r() * 24];
    const ada = (b) => {
      const uclar = Array.from({ length: 9 }, (_, i) => nokta(x, y, b * (0.92 + 0.13 * Math.sin(i * 2.4 + x)), i * 40));
      return `M${uclar[0]} ${uclar.map((u, i) => `Q${nokta(x, y, b * 1.07, i * 40 + 20)} ${uclar[(i + 1) % 9]}`).join(" ")}Z`;
    };
    const gul = (aci, boy, renk) =>
      yol(`M${nokta(100, 172, boy, aci)} L${nokta(100, 172, boy * 0.22, aci + 45)} L100 172Z`, renk) +
      yol(`M${nokta(100, 172, boy, aci)} L${nokta(100, 172, boy * 0.22, aci - 45)} L100 172Z`, acik);
    return (
      zemin(`${id}z`, orta, koyu) +
      yap(8, (i) =>
        yol(
          ada(118 - i * 14),
          [koyu, vurgu][i % 2],
          `opacity="${n(0.1 + i * 0.05)}" stroke="${acik}" stroke-width=".8" stroke-opacity=".7"`,
        ),
      ) +
      cizgi(
        `M14 ${n(40 + r() * 40)} Q${n(40 + r() * 50)} 150 100 172 T190 ${n(60 + r() * 60)}`,
        acik,
        2.4,
        'stroke-dasharray="1 7"',
      ) +
      halka(100, 172, 38, acik, 1.2, 'opacity=".8"') +
      yap(4, (i) => gul(i * 90 + 45, 27, orta)) +
      yap(4, (i) => gul(i * 90, 44, vurgu))
    );
  },

  isildak(r, [koyu, orta, vurgu, acik], id) {
    const huzme = (x, aci) =>
      yol(`M${n(x - 3)} 226 L${n(x + aci - 24)} 0 H${n(x + aci + 24)} L${n(x + 3)} 226Z`, `url(#${id}h)`);
    return (
      zemin(`${id}z`, koyu, vurgu) +
      gecis(`${id}h`, acik, vurgu) +
      `<g opacity=".4">${huzme(38, 40 + r() * 70)}${huzme(150, -90 + r() * 50)}${huzme(104, r() * 50 - 25)}</g>` +
      isik(`${id}d`, orta, 0.9) +
      yap(
        8,
        () =>
          `<ellipse cx="${n(r() * 200)}" cy="${n(172 + r() * 36)}" rx="${n(34 + r() * 40)}" ry="${n(14 + r() * 18)}" fill="url(#${id}d)"/>`,
      ) +
      yap(26, () => daire(r() * 200, 60 + r() * 150, 0.5 + r() * 1.3, acik, `opacity="${n(0.3 + r() * 0.6)}"`)) +
      tepe(222, 16, r() * 60 - 30, orta) +
      tepe(238, 14, r() * 60 - 30, koyu) +
      yap(5, (i) => cizgi(`M${18 + i * 41} 236 v-30 m-5 5 l10 8 m0 -8 l-10 8`, koyu, 2)) +
      cizgi("M0 214 Q20 220 39 214 T80 214 T121 214 T162 214 T203 214", koyu, 1.3)
    );
  },

  kemer(r, [koyu, orta, vurgu, acik], id) {
    const kemerYolu = (en, ust) =>
      `M${n(100 - en)} 300 V${n(ust + en)} Q${n(100 - en)} ${n(ust + en * 0.35)} 100 ${n(ust)} Q${n(100 + en)} ${n(ust + en * 0.35)} ${n(100 + en)} ${n(ust + en)} V300Z`;
    const yildiz = (x, y, b, renk) =>
      kutu(x - b, y - b, b * 2, b * 2, renk) +
      kutu(x - b, y - b, b * 2, b * 2, renk, `transform="rotate(45 ${n(x)} ${n(y)})"`);
    const bosluk = 11 + r() * 4;
    return (
      kutu(0, 0, 200, 300, koyu) +
      yap(6, (i) => yildiz(i * 40, 16, 6.5, vurgu) + yildiz(i * 40 + 20, 36, 4, orta)) +
      yap(5, (i) => yol(kemerYolu(94 - i * bosluk, 34 + i * bosluk * 1.15), [vurgu, orta, koyu, vurgu, orta][i])) +
      gecis(`${id}g`, acik, vurgu) +
      yol(kemerYolu(94 - 5 * bosluk, 34 + 5 * bosluk * 1.15), `url(#${id}g)`) +
      daire(100, 146, 15, acik) +
      tepe(196, 12, r() * 40 - 20, orta, `clip-path="url(#${id}k)" opacity=".7"`) +
      `<clipPath id="${id}k"><path d="${kemerYolu(94 - 5 * bosluk, 34 + 5 * bosluk * 1.15)}"/></clipPath>`
    );
  },

  patlama(r, [koyu, orta, vurgu, acik], id) {
    const [x, y] = [50 + r() * 100, 90 + r() * 50];
    const adet = 22;
    return (
      kutu(0, 0, 200, 300, koyu) +
      yap(adet, (i) => {
        const aci = (i / adet) * 360 + r() * 8;
        const en = 5 + r() * 9;
        return yol(
          `M${n(x)} ${n(y)} L${nokta(x, y, 330, aci - en)} L${nokta(x, y, 330, aci + en)}Z`,
          [orta, vurgu, koyu, orta][i % 4],
          `opacity="${n(0.65 + r() * 0.35)}"`,
        );
      }) +
      yap(12, () => {
        const aci = r() * 360;
        const uzak = 44 + r() * 90;
        return yol(
          `M${nokta(x, y, uzak, aci)} L${nokta(x, y, uzak + 14 + r() * 22, aci + 3)} L${nokta(x, y, uzak + 4, aci + 9)}Z`,
          acik,
        );
      }) +
      isik(`${id}i`, acik, 1) +
      daire(x, y, 58, `url(#${id}i)`)
    );
  },

  katman(r, [koyu, orta, vurgu, acik], id) {
    return (
      zemin(`${id}z`, acik, vurgu) +
      daire(60 + r() * 80, 74, 28, acik) +
      yap(6, (i) => {
        const renk = [vurgu, orta, vurgu, orta, koyu, koyu][i];
        return tepe(
          108 + i * 25,
          18 + r() * 22,
          r() * 90 - 45,
          renk,
          `opacity="${[0.6, 0.45, 0.8, 1, 0.75, 1][i]}" stroke="${acik}" stroke-opacity=".22"`,
        );
      })
    );
  },

  dalga(r, [koyu, orta, vurgu, acik], id) {
    const pul = (x, y) =>
      [20, 15, 10, 5]
        .map((b, i) => daire(x, y, b, i % 2 ? acik : orta, i ? "" : `stroke="${acik}" stroke-width="1.6"`))
        .join("");
    const gunesX = 50 + r() * 100;
    return (
      zemin(`${id}z`, koyu, orta) +
      isik(`${id}i`, vurgu, 0.7) +
      daire(gunesX, 96, 100, `url(#${id}i)`) +
      daire(gunesX, 96, 44, vurgu) +
      yap(5, (i) => cizgi(`M${n(r() * 120)} ${24 + i * 14} h${n(24 + r() * 60)}`, acik, 1, 'opacity=".4"')) +
      yap(14, (satir) => yap(7, (i) => pul(i * 40 - (satir % 2) * 20, 146 + satir * 11 + Math.sin(i + gunesX) * 4)))
    );
  },

  plak(r, [koyu, orta, vurgu, acik], id) {
    const [x, y] = [70 + r() * 70, 108];
    return (
      zemin(`${id}z`, vurgu, orta) +
      daire(x + 5, y + 8, 88, koyu, 'opacity=".35"') +
      daire(x, y, 88, koyu) +
      yap(13, (i) => halka(x, y, 38 + i * 3.9, acik, 0.6, `opacity="${n(0.12 + (i % 4) * 0.08)}"`)) +
      yol(`M${n(x)} ${y} L${nokta(x, y, 87, 28)} A87 87 0 0 1 ${nokta(x, y, 87, 52)}Z`, acik, 'opacity=".16"') +
      yol(`M${n(x)} ${y} L${nokta(x, y, 87, 208)} A87 87 0 0 1 ${nokta(x, y, 87, 232)}Z`, acik, 'opacity=".12"') +
      daire(x, y, 31, vurgu) +
      halka(x, y, 23, acik, 1.4) +
      daire(x, y, 4, koyu) +
      yap(20, (i) => {
        const boy = 10 + r() * 46;
        return kutu(i * 10 + 2, 236 - boy, 6, boy + 70, i % 3 ? koyu : acik, 'rx="3"');
      })
    );
  },

  pist(r, [koyu, orta, vurgu, acik]) {
    const [x, y] = [r() > 0.5 ? 205 : -5, 236];
    return (
      kutu(0, 0, 200, 300, vurgu) +
      daire(x, y, 226, acik) +
      daire(x, y, 218, orta) +
      yap(24, (i) =>
        cizgi(`M${nokta(x, y, 222, i * 15)} L${nokta(x, y, 222, i * 15 + 7)}`, koyu, 8, 'stroke-linecap="butt"'),
      ) +
      yap(4, (i) => halka(x, y, 180 - i * 36, acik, 2, i % 2 ? 'stroke-dasharray="16 12"' : "")) +
      daire(x, y, 62, koyu) +
      yap(9, (i) => {
        const [a, b] = nokta(x, y, 90 + r() * 116, r() * 360).split(" ");
        return cizgi(
          `M${a} ${b} A220 220 0 0 1 ${n(Number(a) + 26)} ${n(Number(b) - 10 + i)}`,
          acik,
          1.6,
          'opacity=".5"',
        );
      })
    );
  },

  devre(r, [koyu, orta, vurgu, acik], id) {
    return (
      zemin(`${id}z`, koyu, orta) +
      yap(24, (i) => {
        const bas = r() * -60;
        return cizgi(
          `M${n(6 + i * 8.3)} ${n(bas)} V${n(bas + 80 + r() * 190)}`,
          i % 5 ? acik : vurgu,
          2,
          `stroke-dasharray="${[1, 3, 8, 14][i % 4]} ${5 + (i % 3) * 3}" opacity="${n(0.2 + r() * 0.5)}"`,
        );
      }) +
      yap(7, (i) => {
        const [x, y] = [20 + i * 26, 60 + r() * 120];
        const kol = (r() > 0.5 ? 1 : -1) * (12 + r() * 16);
        return (
          cizgi(`M${x} ${n(y)} v24 l${n(kol)} ${n(Math.abs(kol))} v40`, vurgu, 2.2) +
          daire(x, y, 5, koyu, `stroke="${vurgu}" stroke-width="2.4"`)
        );
      }) +
      daire(100, 112, 34, koyu, `stroke="${acik}" stroke-width="2"`) +
      halka(100, 112, 25, vurgu, 5, `stroke-dasharray="${n(60 + r() * 60)} 14"`) +
      daire(100, 112, 9, acik)
    );
  },

  saat(r, [koyu, orta, vurgu, acik], id) {
    const [x, y] = [84 + r() * 32, 112];
    const aci = r() * 360;
    return (
      zemin(`${id}z`, orta, koyu) +
      yap(3, (i) =>
        halka(x + (i - 1) * 30, y + (i - 1) * 14, 74 - i * 6, vurgu, 1.4, `opacity="${n(0.25 + i * 0.12)}"`),
      ) +
      daire(x, y, 78, koyu, 'opacity=".55"') +
      yap(60, (i) =>
        cizgi(`M${nokta(x, y, i % 5 ? 71 : 64, i * 6)} L${nokta(x, y, 75, i * 6)}`, acik, i % 5 ? 0.9 : 2.4),
      ) +
      yap(7, (i) =>
        cizgi(`M${n(x)} ${y} L${nokta(x, y, 56, aci - i * 15)}`, vurgu, 3.4, `opacity="${n(1 - i * 0.14)}"`),
      ) +
      cizgi(`M${n(x)} ${y} L${nokta(x, y, 36, aci + 130)}`, acik, 4.6) +
      daire(x, y, 5.5, acik) +
      yap(3, (i) => halka(x, y, 92 + i * 16, acik, 0.8, `stroke-dasharray="${40 + i * 30} ${18 + i * 9}" opacity=".4"`))
    );
  },

  satranc(r, [koyu, orta, vurgu, acik], id) {
    const satirY = (i) => 128 + 172 * Math.pow(i / 7, 1.7);
    const kareX = (kose, y) => 100 + (kose - 4) * (12 + (y - 128) * 0.36);
    return (
      zemin(`${id}z`, koyu, orta) +
      isik(`${id}i`, vurgu, 0.7) +
      daire(100, 118, 110, `url(#${id}i)`) +
      yap(56, (i) => {
        const [sutun, satir] = [i % 8, Math.floor(i / 8)];
        const [a, b] = [satirY(satir), satirY(satir + 1)];
        const d = `M${n(kareX(sutun, a))} ${n(a)} H${n(kareX(sutun + 1, a))} L${n(kareX(sutun + 1, b))} ${n(b)} H${n(kareX(sutun, b))}Z`;
        return yol(d, (sutun + satir) % 2 ? koyu : acik, `opacity="${n(0.55 + satir * 0.06)}"`);
      }) +
      yol("M86 172 q14 6 28 0 l-5 -10 q-6 -30 -4 -44 h-10 q2 14 -4 44Z", vurgu) +
      kutu(89, 112, 22, 6, vurgu, 'rx="3"') +
      yol("M91 110 L88 90 l6 8 l6 -14 l6 14 l6 -8 l-3 20Z", vurgu)
    );
  },

  serit(r, [koyu, orta, vurgu, acik], id) {
    const sagda = r() > 0.5;
    const x = sagda ? 196 : 4;
    const kenar = sagda ? 4 : 178;
    return (
      zemin(`${id}z`, acik, vurgu) +
      yap(4, (i) => halka(x, 214, 164 - i * 26, [orta, vurgu, koyu, orta][i], 20)) +
      daire(x, 214, 58, acik) +
      daire(x, 214, 40, vurgu) +
      kutu(sagda ? 0 : 172, 0, 28, 300, koyu) +
      yap(17, (i) => kutu(kenar + 3, 6 + i * 18, 13, 9, acik, 'rx="2.4"'))
    );
  },

  patika(r, [koyu, orta, vurgu, acik], id) {
    const x = 74 + r() * 52;
    return (
      zemin(`${id}z`, orta, vurgu) +
      daire(x, 128, 36, acik) +
      yap(6, (i) => cizgi(`M${n(r() * 130)} ${30 + i * 13} h${n(20 + r() * 56)}`, acik, 1.6, 'opacity=".4"')) +
      tepe(148, 26, r() * 60 - 30, orta, 'opacity=".9"') +
      kutu(0, 152, 200, 148, koyu) +
      yol(`M${n(x - 3)} 152 H${n(x + 3)} L176 300 H24Z`, orta) +
      yap(6, (i) => {
        const [a, b] = [156 + i * i * 5, 160 + i * i * 6.4];
        const orta1 = x + ((100 - x) * (a - 152)) / 148;
        return yol(
          `M${n(orta1 - 0.5 - i * 0.5)} ${n(a)} H${n(orta1 + 0.5 + i * 0.5)} L${n(orta1 + 1 + i * 0.7)} ${n(b)} H${n(orta1 - 1 - i * 0.7)}Z`,
          acik,
        );
      }) +
      yap(
        5,
        (i) =>
          cizgi(`M${n(12 + i * 4)} ${n(168 + i * i * 6)} v${-8 - i * 5}`, vurgu, 1.4 + i * 0.5) +
          cizgi(`M${n(188 - i * 4)} ${n(168 + i * i * 6)} v${-8 - i * 5}`, vurgu, 1.4 + i * 0.5),
      )
    );
  },
};

const TEMA_DESENI = {
  uzay: ["gece", "uzay", "ayYuzeyi", "yildizAkisi"],
  uzaylı: ["gece", "yildizAkisi", "ayYuzeyi"],
  "zaman yolculuğu": ["gece", "saat"],
  "zaman döngüsü": ["neseli", "saat"],
  robot: ["gece", "devre"],
  "yapay zekâ": ["karanlik", "devre"],
  "süper kahraman": ["neseli", "noktalar", "patlama"],
  araba: ["neseli", "pist"],
  boks: ["sicak", "pist"],
  deniz: ["gece", "dalga"],
  korsan: ["karanlik", "dalga"],
  "köpek balığı": ["karanlik", "dalga"],
  müzik: ["sicak", "plak"],
  satranç: ["karanlik", "satranc"],
  dedektif: ["karanlik", "anahtar", "lamba"],
  gizem: ["gece", "anahtar"],
  hafıza: ["sicak", "girdap"],
  rüya: ["gece", "girdap"],
  hapishane: ["toprak", "pencere"],
  Osmanlı: ["toprak", "kemer"],
  "Antik Roma": ["sicak", "kemer"],
  kraliyet: ["gece", "kemer"],
  "Orta Çağ": ["toprak", "kemer"],
  Yeşilçam: ["neseli", "serit"],
  televizyon: ["neseli", "serit"],
  yolculuk: ["sicak", "patika"],
  dans: ["sicak", "kesisim"],
  doğa: ["toprak", "katman", "agac"],
  hayvanlar: ["neseli", "katman"],
  mafya: ["karanlik", "kent", "lamba"],
  soygun: ["gece", "kent", "lamba"],
  mahalle: ["neseli", "kent"],
  İstanbul: ["sicak", "kent"],
  hastane: ["gece", "pencere"],
  okul: ["neseli", "karo"],
};

const TUR_DESENI = {
  aksiyon: ["sicak", "patlama"],
  komedi: ["neseli", "karo", "noktalar"],
  dram: ["sicak", "ufuk", "yagmur", "agac"],
  "bilim kurgu": ["gece", "devre"],
  korku: ["karanlik", "koridor"],
  gerilim: ["karanlik", "girdap"],
  suç: ["karanlik", "lamba", "kent"],
  romantik: ["sicak", "kesisim", "agac"],
  fantastik: ["gece", "kule"],
  animasyon: ["neseli", "tepeler"],
  macera: ["toprak", "harita"],
  savaş: ["toprak", "isildak"],
  tarihi: ["toprak", "kemer"],
  belgesel: ["toprak", "katman"],
  aile: ["sicak", "pencere"],
};

function desenSec(yapim) {
  const tema = yapim.temalar.slice(0, 2).find((ad) => TEMA_DESENI[ad]);
  if (yapim.temalar.includes("Yeşilçam")) return TEMA_DESENI["Yeşilçam"];
  return tema ? TEMA_DESENI[tema] : TUR_DESENI[yapim.turler[0]];
}

let kapakSayaci = 0;

function kapakCiz(yapim) {
  const r = rastgeleUret(yapim.ad + yapim.yil);
  const id = `kapak${kapakSayaci++}`;
  const birini = (liste) => liste[Math.floor(r() * liste.length)];
  const [takim, ...desenler] = desenSec(yapim);
  const desen = birini(desenler);
  const renkler = birini(KAPAK_RENKLERI[takim]);
  const [koyu] = renkler;
  const golge = `<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="${koyu}" stop-opacity="0"/><stop offset=".78" stop-color="${koyu}" stop-opacity=".9"/><stop offset="1" stop-color="${koyu}"/></linearGradient>`;
  return (
    `<svg viewBox="0 0 ${KAPAK_EN} ${KAPAK_BOY}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
    DESENLER[desen](r, renkler, id) +
    golge +
    kutu(0, 0, KAPAK_EN, KAPAK_BOY, `url(#${id}a)`) +
    "</svg>"
  );
}

function kapakYaziSinifi(ad) {
  const enUzun = Math.max(...ad.split(/[\s-]+/).map((kelime) => kelime.length));
  if (ad.length > 26 || enUzun > 12) return "ad-kucuk";
  if (ad.length > 14 || enUzun > 8) return "ad-orta";
  return "ad-buyuk";
}
