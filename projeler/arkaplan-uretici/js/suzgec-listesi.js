"use strict";

const YASAKLI = {
  tam:
    "YW0gYW1rIGFtcSBhcSBhbWPEsSBhbcSxbiBhbmFuxLEgb8OnIG1hbCBzZyBza3RyIHNrdGlyIHNrbSBza3Qgw6fDvGsgw6fD" +
    "vGvDvCBsYW4gdWxhbiBzZXggc2V4eSB4eHggbnNmdyBhc3MgZGljayBkaWNrcyBjb2NrIGNvY2tzIGN1bSB0aXRzIGJvb2Ig" +
    "Ym9vYnMgYW5hbCB3dGYgZmNrIG1pbGYgY3JhcA==",
  ekli: "c2lrIHBpw6cgZ8O2dCBib2sgeWFyYWsgcHXFn3QgaWJuZSBzZWtzIHBlbmlzIHZhamluYSBkaWxkbw==",
  basta:
    "c2lrZXkgc2lrZXIgc2lracWfIHNpa3RpIHNpa3RpciBzaWtpayBzaWttZSBzaWtzZSBzaWtzaSBzaWtpY2kgc2lrZWNlayBz" +
    "aWtlbSBzaWtlbiBzaWtpcCBzaWtpbXMgc2tlcmltIHNrZXlpbSBza3RpciBhbWPEsWsgYW1jxLHEnyBhbcSxbmEgYW3EsW5h" +
    "ayBnw7Z0dmVyIGfDtnRsZSBnw7Z0b8WfIHlhcmHEnyB5YXJyYcSfIHRhxZ9hayBrYWx0YWsga2FocGUgZmFoacWfZSBzw7xy" +
    "dMO8ayBrYW5jxLFrIGdhdmF0IHlhdsWfYWsgc2FsYWsgYXB0YWwgYWhtYWsgZGFuZ2FsYWsgZW1iZXNpbCBnZXJ6ZWsgYW5k" +
    "YXZhbCBhdmFuYWsgZW5heWkgbWFueWFrIGxhdnVrIGtldmHFn2Ugbm9ub8WfIG9zdXIgZ2ViZXIgaGFzaWt0aXIgaGFzc2lr" +
    "dGlyIGhhc3RpciBzb2thecSxbSDFn2VyZWZzaXogaGF5c2l5ZXRzaXogbmFtdXNzdXoga2VyaGFuZSBnZW5lbGV2IGRhbHlh" +
    "cmFrIGdlcml6ZWsgaMO2ZMO8ayBmdWNrIG1vdGhlcmYgc2hpdCBiaXRjaCBjdW50IGJhc3RhcmQgcHVzc3kgc2x1dCB3aG9y" +
    "ZSBuaWdnZXIgbmlnZ2EgZmFnZyBwb3JuIGhlbnRhaSBtYXN0dXJiIG1hc3TDvHJiIGRpY2toZWFkIGphY2thc3MgZHVtYmFz" +
    "cw==",
  icinde:
    "b3Jvc3B1IG9yb3NwbyBvcm9zYnUgcGV6ZXZlbmsgeWFycmFrIGFtxLFuYWtveSBhbcSxbmFrbyBzaWtleWltIHNpa2VyaW0g" +
    "Z8O2dHZlcmVuIGdlcml6ZWthbCBoYXNzaWt0aXIgZnVjayBhc3Nob2xlIHBvcm5v",
  bolunmus: "b3Jvc3B1IG9yb3NidSBwZXpldmVuayBnZXJpemVrYWzEsSDFn2VyZWZzaXogaGFzc2lrdGlyIG1vdGhlcmZ1Y2sgYXNzaG9s" + "ZQ==",
  tekBasinaSerbest: "Ym9r",
};

const MASUM_KELIMELER = new Set("amin amini amine ami cuk mall seksen seksek".split(" "));
const MASUM_BASLANGICLAR =
  "sikke sikkim sikinti sikisik sikistir siklamen siklon siklus amino aminat shitake shiitake".split(" ");
