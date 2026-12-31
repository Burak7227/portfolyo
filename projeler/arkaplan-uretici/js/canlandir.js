"use strict";

const TEPE_KODU = `#version 300 es
in vec2 yer;
out vec2 v;
void main() {
  v = vec2(yer.x * 0.5 + 0.5, 0.5 - yer.y * 0.5);
  gl_Position = vec4(yer, 0.0, 1.0);
}`;

const BOYA_KODU = `#version 300 es
precision highp float;
precision highp int;
in vec2 v;
out vec4 sonuc;

uniform sampler2D foto;
uniform sampler2D maske;
uniform vec4 kirpma;
uniform vec2 fotoBoyu;
uniform vec2 tuvalBoyu;
uniform float an;
uniform float maskeGucu;
uniform float derinlikGucu;
uniform float ufuk;
uniform float gece;
uniform float kar;
uniform float yagmur;
uniform float firtina;
uniform float sis;
uniform float ruzgar;
uniform float yaprak;
uniform float toz;
uniform float kapali;
uniform float gokHizi;
uniform float kameraGucu;
uniform vec3 tozRengi;

const float TUR = 6.2831853;

float rasgele(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float rasgele3(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float gurultu(vec2 p, float z, float donem) {
  vec3 i = vec3(floor(p), floor(z));
  vec3 f = vec3(fract(p), fract(z));
  f = f * f * (3.0 - 2.0 * f);
  float z0 = mod(i.z, donem);
  float z1 = mod(i.z + 1.0, donem);
  float a = mix(rasgele3(vec3(i.xy, z0)), rasgele3(vec3(i.xy + vec2(1, 0), z0)), f.x);
  float b = mix(rasgele3(vec3(i.xy + vec2(0, 1), z0)), rasgele3(vec3(i.xy + vec2(1, 1), z0)), f.x);
  float c = mix(rasgele3(vec3(i.xy, z1)), rasgele3(vec3(i.xy + vec2(1, 0), z1)), f.x);
  float d = mix(rasgele3(vec3(i.xy + vec2(0, 1), z1)), rasgele3(vec3(i.xy + vec2(1, 1), z1)), f.x);
  return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
}

float bulutsu(vec2 p, float z, float donem) {
  float t = 0.0;
  float g = 0.5;
  for (int i = 0; i < 4; i++) {
    t += gurultu(p, z, donem) * g;
    p = p * 2.03 + 11.7;
    g *= 0.5;
  }
  return t;
}

vec4 maskeAl(vec2 uv) {
  return texture(maske, uv) * vec4(maskeGucu, maskeGucu, maskeGucu, 1.0);
}

vec3 fotoAl(vec2 uv) {
  return texture(foto, clamp(uv, 0.001, 0.999)).rgb;
}

vec3 keskinAl(vec2 uv) {
  vec2 e = 1.0 / fotoBoyu;
  vec3 orta = fotoAl(uv);
  vec3 cevre = fotoAl(uv + vec2(e.x, 0)) + fotoAl(uv - vec2(e.x, 0)) + fotoAl(uv + vec2(0, e.y)) + fotoAl(uv - vec2(0, e.y));
  return clamp(orta + (orta - cevre * 0.25) * 0.55, 0.0, 1.0);
}

float darMaske(vec2 uv, int kanal) {
  float sonuc = maskeAl(uv)[kanal];
  if (kanal > 0) return sonuc;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * TUR / 8.0;
    sonuc = min(sonuc, maskeAl(uv + vec2(cos(a), sin(a)) * 0.012)[kanal]);
  }
  return sonuc;
}

vec3 akisla(vec2 uv, vec2 akis, float hiz, int kanal, float kendi) {
  vec3 renk = vec3(0);
  float toplam = 0.0;
  kendi *= smoothstep(0.4, 0.9, darMaske(uv, kanal));
  for (int k = 0; k < 2; k++) {
    float p = fract(an * hiz + float(k) * 0.5);
    float agirlik = 1.0 - abs(p * 2.0 - 1.0);
    vec2 yeni = uv - akis * (p - 0.5);
    float icinde = smoothstep(0.45, 0.92, darMaske(yeni, kanal));
    renk += keskinAl(mix(uv, yeni, icinde * kendi)) * agirlik;
    toplam += agirlik;
  }
  return renk / toplam;
}

float parlaklik(vec3 r) {
  return dot(r, vec3(0.2126, 0.7152, 0.0722));
}

vec3 yagmurCiz(vec3 renk, vec2 uv) {
  float oran = tuvalBoyu.x / tuvalBoyu.y;
  float iz = 0.0;
  for (int k = 0; k < 5; k++) {
    float f = float(k) / 4.0;
    float x = (uv.x * oran + uv.y * (0.08 + 0.12 * ruzgar)) * mix(230.0, 42.0, f);
    float s = floor(x);
    float r = rasgele(vec2(s, f * 7.0 + 1.0));
    float r2 = rasgele(vec2(s, f * 13.0 + 2.0));
    float y = fract(uv.y * mix(1.7, 0.7, f) - an * floor(mix(15.0, 10.0, f) + r * 5.0) + r2 * 17.0);
    float boy = mix(0.12, 0.34, f) * (0.5 + r);
    float damla = smoothstep(0.0, boy * 0.85, y) * smoothstep(boy, boy * 0.88, y);
    float en = mix(0.22, 0.055, f);
    iz += damla * smoothstep(en, 0.0, abs(fract(x) - 0.5 - (r2 - 0.5) * 0.5)) * step(r, 0.72) * mix(0.13, 0.30, f);
  }
  return mix(renk, vec3(0.78, 0.83, 0.90) * (0.45 + 0.6 * parlaklik(renk)), clamp(iz, 0.0, 0.7));
}

vec3 karCiz(vec3 renk, vec2 uv) {
  float oran = tuvalBoyu.x / tuvalBoyu.y;
  for (int k = 0; k < 7; k++) {
    float f = float(k) / 6.0;
    float satir = floor(mix(26.0, 3.0, pow(f, 0.7)));
    vec2 p = vec2(uv.x * oran, uv.y) * satir;
    p.x += sin((an + f) * TUR) * (0.25 + ruzgar) + f * 5.3;
    p.y -= an * satir * (f > 0.6 ? 2.0 : 1.0);
    vec2 kare = floor(p);
    vec2 id = vec2(kare.x, mod(kare.y, satir));
    float r = rasgele(id + f * 91.0);
    vec2 merkez = 0.5 + 0.28 * vec2(sin(TUR * (an * 2.0 + r)), rasgele(id * 1.7 + f * 31.0) * 2.0 - 1.0);
    float d = length(fract(p) - merkez);
    float yaricap = mix(0.07, 0.13, r) * mix(1.0, 0.75, f);
    float tane = smoothstep(yaricap, yaricap * mix(0.25, 0.05, f), d) * step(r, 0.62);
    renk = mix(renk, vec3(0.94, 0.96, 1.0), tane * mix(0.75, 0.32, f));
  }
  return renk;
}

vec3 yaprakCiz(vec3 renk, vec2 uv) {
  float oran = tuvalBoyu.x / tuvalBoyu.y;
  for (int k = 0; k < 4; k++) {
    float f = float(k) / 3.0;
    float satir = floor(mix(9.0, 3.0, f));
    vec2 p = vec2(uv.x * oran, uv.y) * satir;
    p.x += sin((an + f * 0.4) * TUR) * 0.5 + uv.y * 1.6 + f * 7.1;
    p.y -= an * satir;
    vec2 kare = floor(p);
    vec2 id = vec2(kare.x, mod(kare.y, satir));
    float r = rasgele(id + f * 57.0);
    if (r > 0.34) continue;
    vec2 q = fract(p) - 0.5 - 0.22 * vec2(sin(TUR * (an * 2.0 + r * 9.0)), cos(TUR * (an + r * 5.0)));
    float a = TUR * (an * floor(1.0 + r * 9.0) + r * 17.0);
    q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
    q.y /= 0.35 + 0.6 * abs(cos(a * 0.5 + r * 20.0));
    float boy = mix(0.06, 0.09, r * 3.0);
    float yapragi = smoothstep(1.0, 0.75, length(vec2(q.x / boy, q.y / (boy * 0.48 * (1.0 - 0.5 * q.x / boy)))));
    vec3 ton = yaprak > 1.5 ? mix(vec3(0.98, 0.80, 0.86), vec3(0.93, 0.58, 0.70), r * 2.9) : mix(vec3(0.80, 0.42, 0.10), vec3(0.55, 0.14, 0.06), r * 2.9);
    renk = mix(renk, ton * (0.45 + 0.65 * parlaklik(renk) + 0.25), yapragi * mix(0.95, 0.7, f));
  }
  return renk;
}

vec3 tozCiz(vec3 renk, vec2 uv) {
  float oran = tuvalBoyu.x / tuvalBoyu.y;
  for (int k = 0; k < 3; k++) {
    float f = float(k) / 2.0;
    vec2 p = vec2(uv.x * oran, uv.y) * mix(13.0, 5.0, f) + f * 17.0;
    vec2 kare = floor(p);
    float r = rasgele(kare + f * 41.0);
    if (r > 0.38) continue;
    vec2 merkez = 0.5 + 0.3 * vec2(sin(TUR * (an + r * 7.0)), cos(TUR * (an * 2.0 + r * 11.0)));
    float d = length(fract(p) - merkez);
    float yan = max(0.0, sin(TUR * (an * floor(1.0 + r * 8.0) + r * 23.0)));
    renk += tozRengi * yan * (smoothstep(0.05, 0.0, d) * 0.8 + smoothstep(0.2, 0.0, d) * 0.22) * mix(0.8, 0.4, f) * toz;
  }
  return renk;
}

void main() {
  float T = an * TUR;
  float yakinlasma = 1.055 + 0.012 * sin(T);
  vec2 ekran = (v - 0.5) / yakinlasma + 0.5;
  vec2 uv = kirpma.xy + ekran * kirpma.zw;

  vec2 kamera = vec2(sin(T) * 0.016, sin(T * 2.0) * 0.005) * derinlikGucu * kameraGucu;
  vec2 sabit = uv;
  for (int i = 0; i < 5; i++) uv = sabit + kamera * (texture(maske, uv).a - 0.45);

  vec4 m = maskeAl(uv);
  float derinlik = texture(maske, uv).a;
  float yakin = smoothstep(0.55, 0.95, derinlik) * derinlikGucu * (1.0 - m.r) * (1.0 - m.g) * (1.0 - m.b);
  uv.y += yakin * sin(T * 3.0 + uv.x * 3.0) * 0.0016 * kameraGucu;

  float sallanti = m.b * (0.0011 + 0.0026 * ruzgar) * (0.4 + derinlik);
  uv += sallanti * vec2(gurultu(uv * 22.0, an * 14.0, 14.0) - 0.5, 0.35 * (gurultu(uv * 30.0 + 9.0, an * 16.0, 16.0) - 0.5)) * 2.4;

  vec3 renk = keskinAl(uv);

  if (m.r > 0.02) {
    float yukseklik = clamp(ufuk - uv.y, 0.0, 1.0);
    vec2 akis = vec2(0.016 + 0.05 * yukseklik, 0.004 * yukseklik) * (1.0 + ruzgar * 1.2) * mix(1.0, 0.55, gece) * gokHizi;
    vec3 gok = akisla(uv, akis, 1.0, 0, 1.0);
    float parla = parlaklik(gok);
    float yildiz = gece * smoothstep(0.05, 0.22, parla - parlaklik(fotoAl(uv + 3.0 / fotoBoyu)));
    gok *= 1.0 + yildiz * (gurultu(uv * 140.0, an * 24.0, 24.0) - 0.4) * 1.3;
    gok *= 1.0 + (bulutsu(uv * vec2(3.0, 5.0), an * 4.0, 4.0) - 0.47) * 0.22;
    if (kapali > 0.0) {
      vec2 q = vec2(uv.x * 2.4, uv.y * 3.6);
      float d = smoothstep(0.28, 0.68, bulutsu(q + vec2(sin(T) * 0.12, cos(T) * 0.05), an * 3.0, 3.0));
      vec3 bulutlu = mix(vec3(0.33, 0.37, 0.43), vec3(0.56, 0.60, 0.65), d) * mix(1.0, 0.3, gece);
      gok = mix(gok, bulutlu, kapali * 0.93);
    }
    renk = mix(renk, gok, smoothstep(0.35, mix(0.95, 0.75, kapali), m.r));
  }

  if (m.g > 0.02) {
    float uzak = max(uv.y - ufuk, 0.0);
    float olcek = 1.0 / (uzak + 0.05);
    vec2 dunya = vec2((uv.x - 0.5) * olcek * 3.2, log(uzak + 0.03) * 16.0);
    float n1 = gurultu(dunya * vec2(1.0, 1.4), an * 12.0, 12.0) - 0.5;
    float n2 = gurultu(dunya * vec2(2.3, 2.9) + 5.2, an * 18.0, 18.0) - 0.5;
    float n3 = gurultu(dunya * vec2(0.5, 0.6) + 2.1, an * 7.0, 7.0) - 0.5;
    float genlik = 0.0012 + uzak * 0.017 * (1.0 + ruzgar + firtina);
    vec2 kivrim = vec2(n1 + n2 * 0.5, (n2 + n3) * 0.75) * genlik * smoothstep(0.1, 0.7, m.g);
    float kalir = smoothstep(0.2, 0.7, maskeAl(uv + kivrim).g);
    vec2 suUv = uv + kivrim * kalir;
    vec3 su = akisla(suUv, vec2(0.002, 0.004 + uzak * 0.03), 2.0, 1, 1.0);
    float isilti = smoothstep(0.55, 1.0, parlaklik(su)) * smoothstep(0.0, 0.25, 1.0 - uzak);
    float pul = pow(gurultu(dunya * vec2(26.0, 6.0), an * 26.0, 26.0), 7.0);
    su += su * isilti * pul * 0.9;
    su *= 1.0 + (n1 + n3) * 0.16;
    renk = mix(renk, su, smoothstep(0.1, 0.75, m.g));
  }

  float isikli = smoothstep(0.55, 0.95, parlaklik(renk)) * smoothstep(0.05, 0.3, renk.r - renk.b) * (1.0 - m.r) * (1.0 - m.g);
  renk *= 1.0 + isikli * gece * (gurultu(uv * 40.0, an * 26.0, 26.0) - 0.5) * 0.5;

  float uzaklik = clamp(1.0 - derinlik, 0.0, 1.0);
  float sisli = max(sis, 0.10 * kapali);
  if (sisli > 0.0) {
    vec2 q = ekran * vec2(tuvalBoyu.x / tuvalBoyu.y * 1.6, 2.6);
    float d1 = bulutsu(q + vec2(sin(T) * 0.35, 0.0), an * 3.0, 3.0);
    float yogun = smoothstep(0.25, 0.75, d1) * (0.25 + 0.75 * uzaklik) * smoothstep(0.05, 0.5, ekran.y + 0.25 * uzaklik);
    vec3 sisRengi = mix(vec3(0.80, 0.83, 0.86), vec3(0.20, 0.24, 0.32), gece);
    renk = mix(renk, sisRengi, clamp(yogun * sisli, 0.0, 0.85));
  }

  if (kapali > 0.0) {
    float gri = parlaklik(renk);
    vec3 donuk = mix(vec3(gri), renk, 0.42) * vec3(0.66, 0.71, 0.79) + 0.03;
    renk = mix(renk, donuk, kapali * (1.0 - smoothstep(0.35, 0.95, m.r)));
  }
  if (firtina > 0.0) {
    float c1 = smoothstep(0.0, 0.004, an - 0.31) * exp(-max(an - 0.31, 0.0) * 55.0) * (0.6 + 0.4 * sin(an * 900.0));
    float c2 = smoothstep(0.0, 0.004, an - 0.74) * exp(-max(an - 0.74, 0.0) * 70.0);
    renk += (c1 + c2 * 0.7) * vec3(0.55, 0.62, 0.80) * (0.18 + 0.7 * m.r) * (0.35 + renk);
  }

  if (yagmur > 0.0) renk = yagmurCiz(renk, ekran);
  if (kar > 0.0) renk = karCiz(renk, ekran);
  if (yaprak > 0.5) renk = yaprakCiz(renk, ekran);
  if (toz > 0.0) renk = tozCiz(renk, ekran);

  vec2 k = v - 0.5;
  renk *= 1.0 - dot(k, k) * 0.32;
  renk += (rasgele(gl_FragCoord.xy + floor(an * 240.0) * 7.0) - 0.5) * 0.022;
  sonuc = vec4(renk, 1.0);
}`;

const canlandirici = { gl: null, tuval: null, yerler: {}, foto: null, maske: null, yuklu: null, yukluMaske: null };

function glKur() {
  if (canlandirici.gl && !canlandirici.gl.isContextLost()) return canlandirici.gl;
  const tuval = tuvalYap(16, 16);
  const gl = tuval.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [tur, kod] of [
    [gl.VERTEX_SHADER, TEPE_KODU],
    [gl.FRAGMENT_SHADER, BOYA_KODU],
  ]) {
    const golgelendirici = gl.createShader(tur);
    gl.shaderSource(golgelendirici, kod);
    gl.compileShader(golgelendirici);
    if (!gl.getShaderParameter(golgelendirici, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(golgelendirici));
      return null;
    }
    gl.attachShader(program, golgelendirici);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const yer = gl.getAttribLocation(program, "yer");
  gl.enableVertexAttribArray(yer);
  gl.vertexAttribPointer(yer, 2, gl.FLOAT, false, 0, 0);

  const yerler = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i);
    yerler[name] = gl.getUniformLocation(program, name);
  }
  gl.uniform1i(yerler.foto, 0);
  gl.uniform1i(yerler.maske, 1);
  Object.assign(canlandirici, { gl, tuval, yerler, yuklu: null, yukluMaske: null });
  canlandirici.foto = dokuYap(gl, 0);
  canlandirici.maske = dokuYap(gl, 1);
  return gl;
}

function dokuYap(gl, birim) {
  const doku = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + birim);
  gl.bindTexture(gl.TEXTURE_2D, doku);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, birim ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return doku;
}

const DUZ_MASKE = { en: 1, boy: 1, veri: new Uint8Array([0, 0, 0, 115]) };

function dokulariYukle(gl, sahne) {
  if (canlandirici.yuklu !== sahne.resim) {
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sahne.resim);
    gl.generateMipmap(gl.TEXTURE_2D);
    canlandirici.yuklu = sahne.resim;
  }
  const maske = sahne.maske || DUZ_MASKE;
  if (canlandirici.yukluMaske !== maske) {
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, maske.en, maske.boy, 0, gl.RGBA, gl.UNSIGNED_BYTE, maske.veri);
    canlandirici.yukluMaske = maske;
  }
}

function kirpmaHesapla(resim, en, boy) {
  const oran = en / boy / (resim.width / resim.height);
  const [w, h] = oran < 1 ? [oran, 1] : [1, 1 / oran];
  return [(1 - w) / 2, (1 - h) / 2, w, h];
}

function sahneKaresi(sahne, en, boy, an) {
  const gl = glKur();
  if (!gl) return null;
  dokulariYukle(gl, sahne);
  const { tuval, yerler } = canlandirici;
  if (tuval.width !== en || tuval.height !== boy) [tuval.width, tuval.height] = [en, boy];
  gl.viewport(0, 0, en, boy);
  gl.uniform4fv(yerler.kirpma, kirpmaHesapla(sahne.resim, en, boy));
  gl.uniform2f(yerler.fotoBoyu, sahne.resim.width, sahne.resim.height);
  gl.uniform2f(yerler.tuvalBoyu, en, boy);
  gl.uniform3fv(yerler.tozRengi, sahne.tozRengi);
  const guc = (baslangic) => yumusakGecis(0, 1200, performance.now() - baslangic);
  const degerler = {
    ...sahne.hava,
    an,
    maskeGucu: guc(sahne.maskeAni),
    derinlikGucu: guc(sahne.derinlikAni),
    ufuk: sahne.ufuk,
    gece: sahne.gece,
    gokHizi: sahne.gokHizi,
    kameraGucu: sahne.kameraGucu,
  };
  for (const [ad, deger] of Object.entries(degerler)) gl.uniform1f(yerler[ad], deger);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return tuval;
}

function resmiOrt(c, resim, en, boy) {
  const [x, y, w, h] = kirpmaHesapla(resim, en, boy);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(resim, x * resim.width, y * resim.height, w * resim.width, h * resim.height, 0, 0, en, boy);
}

function isikOlc(resim) {
  const k = tuvalYap(32, 32).getContext("2d");
  k.drawImage(resim, 0, 0, 32, 32);
  const { data } = k.getImageData(0, 0, 32, 32);
  let toplam = 0;
  for (let i = 0; i < data.length; i += 4) toplam += data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
  return toplam / 1024 / 255;
}

function ufukBul(maske) {
  const yukseklikler = [];
  for (let x = 0; x < maske.en; x += 2) {
    for (let y = 0; y < maske.boy; y++) {
      if (maske.veri[(y * maske.en + x) * 4 + 1] < 150) continue;
      yukseklikler.push(y / maske.boy);
      break;
    }
  }
  if (yukseklikler.length < maske.en / 16) return 0.6;
  yukseklikler.sort((a, b) => a - b);
  return yukseklikler[Math.floor(yukseklikler.length * 0.12)];
}

function alanOlc({ veri }) {
  let toplam = 0;
  for (let i = 0; i < veri.length; i += 4) toplam += Math.max(veri[i], veri[i + 1], veri[i + 2]);
  return toplam / (veri.length / 4) / 255;
}

function maskeyiTak(sahne, maske, asama = "hazir") {
  if (sahne.susuz) for (let i = 0; i < maske.veri.length; i += 4) maske.veri.fill(0, i + 1, i + 3);
  sahne.kameraGucu = 1 + yumusakGecis(0.35, 0.1, alanOlc(maske)) * 0.8;
  const simdi = performance.now();
  if (asama === "hazir") sahne.maskeAni = sahne.derinlikAni = simdi - 5000;
  else if (asama === "bolge") sahne.maskeAni = simdi;
  else sahne.derinlikAni = simdi;
  sahne.maske = maske;
  sahne.ufuk = ufukBul(maske);
}

function sahneKur(resim, tarif) {
  const { hava, mevsim, yer } = tarif;
  const aydinlik = isikOlc(resim);
  const gece = yumusakGecis(0.34, 0.16, aydinlik);
  const islak = hava === "yagmur" || hava === "firtina";
  const boceklerVar = gece > 0.5 && !hava && !mevsim && ["orman", "gol", "koy", "ova"].includes(yer);
  return {
    resim,
    maske: null,
    maskeAni: Infinity,
    derinlikAni: Infinity,
    susuz: yer === "uzay",
    ufuk: 0.6,
    gece,
    gokHizi: 1,
    kameraGucu: 1,
    tozRengi: [1, 0.82, 0.38],
    hava: {
      kar: hava === "kar" ? 1 : 0,
      yagmur: islak ? 1 : 0,
      firtina: hava === "firtina" ? 1 : 0,
      sis: hava === "sis" ? 0.95 : 0,
      ruzgar: { ruzgar: 0.8, firtina: 1 }[hava] || 0,
      yaprak: hava ? 0 : { sonbahar: 1, ilkbahar: 2 }[mevsim] || 0,
      toz: boceklerVar ? 0.6 : 0,
      kapali: islak && tarif.fotoKaynagi !== "yapayzeka" ? 1 : 0,
    },
  };
}
