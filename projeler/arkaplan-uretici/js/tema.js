"use strict";

const TEMA_ANAHTARI = "portfolyo-tema";
const kok = document.documentElement;

function kayitliTema() {
  try {
    return localStorage.getItem(TEMA_ANAHTARI) === "koyu" ? "koyu" : "acik";
  } catch {
    return "acik";
  }
}

kok.dataset.tema = kayitliTema();

document.addEventListener("DOMContentLoaded", () => {
  const dugme = document.querySelector(".tema-dugme");

  function temayiUygula(tema) {
    kok.dataset.tema = tema;
    dugme.setAttribute("aria-label", tema === "koyu" ? "Açık temaya geç" : "Koyu temaya geç");
  }

  dugme.addEventListener("click", () => {
    const azHareketIstendi = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || azHareketIstendi) temayiDegistir();
    else document.startViewTransition(temayiDegistir);
  });

  function temayiDegistir() {
    const yeni = kok.dataset.tema === "koyu" ? "acik" : "koyu";
    temayiUygula(yeni);
    try {
      localStorage.setItem(TEMA_ANAHTARI, yeni);
    } catch {}
  }

  window.addEventListener("storage", (olay) => {
    if (olay.key === TEMA_ANAHTARI) temayiUygula(kayitliTema());
  });

  window.addEventListener("pageshow", (olay) => {
    if (olay.persisted) temayiUygula(kayitliTema());
  });

  temayiUygula(kok.dataset.tema);
});
