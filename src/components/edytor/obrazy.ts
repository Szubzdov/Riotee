import { useEffect, useState } from "react";

const NAJDLUZSZY_BOK = 1600;

export function wczytajObraz(adres: string): Promise<HTMLImageElement> {
  return new Promise((gotowe, blad) => {
    const obraz = new Image();
    obraz.onload = () => gotowe(obraz);
    obraz.onerror = () => blad(new Error("Nie udało się wczytać obrazu."));
    obraz.src = adres;
  });
}

/** Obraz do narysowania na canvasie albo undefined, dopóki się wczytuje. */
export function useObraz(zrodlo: string | Blob | undefined) {
  const [wynik, setWynik] = useState<{ zrodlo: string | Blob; obraz: HTMLImageElement }>();

  useEffect(() => {
    if (!zrodlo) return;
    let aktualne = true;
    const adres = typeof zrodlo === "string" ? zrodlo : URL.createObjectURL(zrodlo);
    wczytajObraz(adres)
      .then((obraz) => aktualne && setWynik({ zrodlo, obraz }))
      .catch(() => {})
      .finally(() => typeof zrodlo !== "string" && URL.revokeObjectURL(adres));
    return () => {
      aktualne = false;
    };
  }, [zrodlo]);

  return wynik?.zrodlo === zrodlo ? wynik?.obraz : undefined;
}

/**
 * Zmniejsza wgrane zdjęcie i zapisuje je od nowa. Przy okazji znikają z niego
 * ukryte dane, np. miejsce zrobienia zdjęcia.
 */
export async function przygotujGrafike(plik: File) {
  const obraz = await createImageBitmap(plik);
  const skala = Math.min(1, NAJDLUZSZY_BOK / Math.max(obraz.width, obraz.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(obraz.width * skala));
  canvas.height = Math.max(1, Math.round(obraz.height * skala));
  canvas.getContext("2d")!.drawImage(obraz, 0, 0, canvas.width, canvas.height);
  obraz.close();

  // Safari nie umie zapisać WebP i oddaje wtedy PNG. Oba formaty mają przezroczystość.
  const blob = await naPlik(canvas, "image/webp", 0.9);
  return { blob, szerokosc: canvas.width, wysokosc: canvas.height };
}

export function naPlik(canvas: HTMLCanvasElement, typ: string, jakosc: number): Promise<Blob> {
  return new Promise((gotowe, blad) =>
    canvas.toBlob((b) => (b ? gotowe(b) : blad(new Error("Pusty obraz"))), typ, jakosc),
  );
}
