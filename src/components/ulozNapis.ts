const SZEROKOSC_NADRUKU = 236;
const ZNAKOW_W_LINII = 10;

/** Dzieli tekst na linie i dobiera rozmiar, żeby napis zmieścił się na klatce. */
export function ulozNapis(tekst: string) {
  const linie: string[] = [];

  // Kawałki po najwyżej 10 znaków: długie słowo też musi się złamać.
  const kawalki = tekst.match(new RegExp(`\\S{1,${ZNAKOW_W_LINII}}`, "gu")) ?? [];

  for (const slowo of kawalki) {
    const ostatnia = linie.at(-1);
    if (ostatnia && ostatnia.length + slowo.length < ZNAKOW_W_LINII) {
      linie[linie.length - 1] = `${ostatnia} ${slowo}`;
    } else {
      linie.push(slowo);
    }
  }

  const najszersza = Math.max(1, ...linie.map(szerokosc));
  const rozmiar = Math.min(
    52,
    SZEROKOSC_NADRUKU / najszersza,
    240 / (Math.max(1, linie.length) * 1.22),
  );

  return { linie, rozmiar };
}

/** Przybliżona szerokość linii przy foncie wielkości 1 (Unbounded, gruby). */
function szerokosc(linia: string) {
  let suma = 0;
  for (const znak of linia) {
    if (/[\s.,!:;'|iIlłj]/.test(znak)) suma += 0.42;
    else if (/[mwMW@%]/.test(znak) || /\p{Extended_Pictographic}/u.test(znak)) suma += 1.35;
    else if (/\p{Lu}/u.test(znak)) suma += 0.92;
    else suma += 0.76;
  }
  return suma;
}
