"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { otworzKoszyk } from "@/components/Koszyk";
import { dodajProjektDoKoszyka, odswiezZKonta } from "@/data/koszyk";
import { pokazCene } from "@/data/produkty";
import {
  KOLORY_UBRANIA,
  NAJDLUZSZA_NAZWA,
  NAJDLUZSZY_NAPIS,
  NAJWIECEJ_ELEMENTOW,
  NAJWIECEJ_GRAFIK,
  NAJWIEKSZA_GRAFIKA,
  PUSTY_PROJEKT,
  RODZAJE,
  ROZMIARY,
  STRONY,
  glownaStrona,
  ogranicz,
  sprawdzProjekt,
  znajdzKolor,
  znajdzRodzaj,
  type Element,
  type KolorUbrania,
  type Projekt,
  type Rodzaj,
  type Strona,
} from "@/data/projekt";
import { WZORY } from "@/data/wzory";
import { useSesja } from "@/konto/klient";
import { przygotujGrafike } from "./obrazy";
import type { Miniatury } from "./Plotno";
import { OknoLogowania } from "./OknoLogowania";
import { Maly, PanelElementu } from "./PanelElementu";
import { wczytajSzkic, zapiszSzkic, type Szkic } from "./szkic";
import { Wybor } from "./Wybor";
import { ZDJECIA } from "./zdjecia";

// Konva rysuje na canvasie, a canvas istnieje tylko w przeglądarce.
const Plotno = dynamic(() => import("./Plotno").then((m) => m.Plotno), { ssr: false });

type Stan = Omit<Szkic, "pliki">;
/** Co zrobić z projektem. Do koszyka trafia zawsze projekt zapisany na koncie. */
type Cel = "zapisz" | "koszyk";
type Komunikat = { rodzaj: "blad" | "ok"; tekst: string } | null;

const NOWY: Stan = { projekt: PUSTY_PROJEKT, nazwa: "Mój projekt", id: null };
const OPCJE_RODZAJU = RODZAJE.map((r) => ({ ...r, dopisek: pokazCene(r.cena) }));
const OPCJE_ROZMIARU = ROZMIARY.map((r) => ({ id: r, nazwa: r }));
const HISTORIA = 50;

/** Cały edytor: podgląd ubrania, ustawienia i zapis na koncie. */
export function Edytor() {
  const { osoba, laduje } = useSesja();
  const [stan, setStan] = useState<Stan>(NOWY);
  const [pliki, setPliki] = useState<Record<string, Blob>>({});
  const [historia, setHistoria] = useState<Stan[]>([]);
  const [wybrany, setWybrany] = useState<string | null>(null);
  const [gotowy, setGotowy] = useState(false);
  const [zapisany, setZapisany] = useState(false);
  const [zapisuje, setZapisuje] = useState<Cel | null>(null);
  const [poPowrocie, setPoPowrocie] = useState<Cel | null>(null);
  /** Okienko logowania pamięta, co dokończyć po zalogowaniu. */
  const [okno, setOkno] = useState<Cel | null>(null);
  const [brakRozmiaru, setBrakRozmiaru] = useState(false);
  const [komunikat, setKomunikat] = useState<Komunikat>(null);
  const [uwaga, setUwaga] = useState("");
  const [strona, setStrona] = useState<Strona>("przod");
  const miniatury = useRef<Miniatury>({});
  const wejscie = useRef<HTMLInputElement>(null);
  const zaczete = useRef(false);
  // Seria drobnych zmian (pisanie, suwak) to jeden krok w historii.
  const seria = useRef<{ klucz: string; koniec?: ReturnType<typeof setTimeout> }>({ klucz: "" });

  const { projekt } = stan;
  const rodzaj = znajdzRodzaj(projekt.rodzaj);
  const pole = rodzaj.pola[strona];
  const naStronie = projekt.elementy.filter((e) => e.strona === strona);
  const element = naStronie.find((e) => e.id === wybrany);


  function ustaw(nowy: Stan, klucz = "") {
    const ciagDalszy = klucz !== "" && seria.current.klucz === klucz;
    clearTimeout(seria.current.koniec);
    seria.current = { klucz, koniec: setTimeout(() => (seria.current.klucz = ""), 900) };
    if (!ciagDalszy) setHistoria((h) => [...h.slice(1 - HISTORIA), stan]);
    setStan(nowy);
    setZapisany(false);
    setKomunikat(null);
  }

  const zmienProjekt = (zmiana: Partial<Projekt>, klucz?: string) =>
    ustaw({ ...stan, projekt: { ...projekt, ...zmiana } }, klucz);

  function zmienElement(id: string, zmiana: Record<string, string | number>) {
    const elementy = projekt.elementy.map((e) => {
      if (e.id !== id) return e;
      const nowy = { ...e, ...zmiana } as Element;
      const p = rodzaj.pola[nowy.strona];
      return {
        ...nowy,
        x: ogranicz(nowy.x, p.x, p.x + p.w),
        y: ogranicz(nowy.y, p.y, p.y + p.h),
      };
    });
    zmienProjekt({ elementy }, `${id}-${Object.keys(zmiana).join()}`);
  }

  function cofnij() {
    const poprzedni = historia.at(-1);
    if (!poprzedni) return;
    seria.current.klucz = "";
    setHistoria(historia.slice(0, -1));
    setStan(poprzedni);
    setZapisany(false);
    setKomunikat(null);
  }

  /** Inne ubranie ma inne pole nadruku, więc przenosimy elementy w to samo miejsce względem pola. */
  function zmienRodzaj(id: Rodzaj) {
    const nowe = znajdzRodzaj(id).pola;
    const elementy = projekt.elementy.map((e) => ({
      ...e,
      ...przelicz(e, rodzaj.pola[e.strona], nowe[e.strona]),
    }));
    zmienProjekt({ rodzaj: id, elementy });
  }

  function przeniesNaDruga(e: Element) {
    const druga: Strona = e.strona === "przod" ? "tyl" : "przod";
    const miejsceTam = przelicz(e, rodzaj.pola[e.strona], rodzaj.pola[druga]);
    zmienProjekt({
      elementy: projekt.elementy.map((x) =>
        x.id === e.id ? { ...x, ...miejsceTam, strona: druga } : x,
      ),
    });
    setStrona(druga);
  }

  /** Czarny nadruk na czarnym materiale by zniknął, więc dostaje kolor, który widać. */
  function zmienKolor(id: KolorUbrania) {
    const kolor = znajdzKolor(id);
    const elementy = projekt.elementy.map((e) =>
      e.typ !== "grafika" && (kolor.zlewaSie as readonly string[]).includes(e.kolor)
        ? { ...e, kolor: kolor.nadruk }
        : e,
    );
    zmienProjekt({ kolor: id, elementy });
  }

  function miejsce(skala: number, wysokosc: number) {
    // Każdy kolejny element ląduje trochę niżej, żeby nie zasłonił poprzedniego.
    const przesuniecie = (naStronie.length % 4) * 150;
    return {
      id: crypto.randomUUID(),
      strona,
      x: pole.x + pole.w / 2,
      y: Math.min(pole.y + 80 + przesuniecie + (wysokosc * skala) / 2, pole.y + pole.h),
      skala,
      obrot: 0,
    };
  }

  function dodaj(nowy: Element) {
    if (projekt.elementy.length >= NAJWIECEJ_ELEMENTOW) {
      setUwaga(`Na jednym ubraniu zmieści się najwyżej ${NAJWIECEJ_ELEMENTOW} elementów.`);
      return;
    }
    setUwaga("");
    zmienProjekt({ elementy: [...projekt.elementy, nowy] });
    setWybrany(nowy.id);
  }

  async function wgraj(plik: File | undefined) {
    if (!plik) return;
    if (projekt.elementy.filter((e) => e.typ === "grafika").length >= NAJWIECEJ_GRAFIK) {
      setUwaga(`Możesz wgrać najwyżej ${NAJWIECEJ_GRAFIK} grafiki do jednego projektu.`);
      return;
    }
    let gotowa: Awaited<ReturnType<typeof przygotujGrafike>>;
    try {
      gotowa = await przygotujGrafike(plik);
    } catch {
      setUwaga("Tego pliku nie da się otworzyć. Wybierz zdjęcie PNG, JPG albo WebP.");
      return;
    }
    if (gotowa.blob.size > NAJWIEKSZA_GRAFIKA) {
      setUwaga("Ta grafika jest za ciężka. Wybierz mniejszą, do 4 MB.");
      return;
    }
    const nowy = miejsce(0.7, 400);
    setPliki((p) => ({ ...p, [nowy.id]: gotowa.blob }));
    dodaj({ ...nowy, typ: "grafika", nazwa: plik.name });
    if (Math.max(gotowa.szerokosc, gotowa.wysokosc) < 600) {
      setUwaga("Ta grafika jest mała. Po powiększeniu nadruk może być nieostry.");
    }
  }

  /** Zaczyna inny projekt. "Cofnij" przywraca poprzedni. */
  function zastap(nowy: Stan) {
    ustaw(nowy);
    setStrona("przod");
    setWybrany(null);
    setUwaga("");
    setBrakRozmiaru(false);
  }

  const wczytaj = useEffectEvent(async () => {
    const adres = new URLSearchParams(window.location.search);
    window.history.replaceState(null, "", window.location.pathname);
    const szkic = await wczytajSzkic();
    const projektSzkicu = sprawdzProjekt(szkic?.projekt);
    const poprzedni: Stan =
      szkic && projektSzkicu
        ? { projekt: projektSzkicu, nazwa: szkic.nazwa, id: szkic.id }
        : NOWY;
    let nowePliki = szkic?.pliki ?? {};
    let nowy = poprzedni;

    const idZKonta = adres.get("projekt");
    const napis = adres.get("napis")?.trim().slice(0, NAJDLUZSZY_NAPIS);
    if (idZKonta) {
      try {
        const z = await pobierzZKonta(idZKonta);
        nowy = z.stan;
        nowePliki = { ...nowePliki, ...z.pliki };
        setZapisany(true);
      } catch (e) {
        setKomunikat({ rodzaj: "blad", tekst: (e as Error).message });
      }
    } else if (napis) {
      const kolor = znajdzKolor(adres.get("kolor") as KolorUbrania);
      const p = znajdzRodzaj("koszulka").pola.przod;
      nowy = {
        ...NOWY,
        projekt: {
          ...PUSTY_PROJEKT,
          kolor: kolor.id,
          elementy: [
            {
              id: crypto.randomUUID(),
              strona: "przod",
              typ: "napis",
              tekst: napis,
              font: "unbounded",
              kolor: kolor.nadruk,
              x: p.x + p.w / 2,
              y: p.y + 120,
              // Dłuższy napis zaczyna od mniejszych liter, żeby zmieścił się na koszulce.
              skala: ogranicz(8 / napis.length, 0.3, 1),
              obrot: 0,
            },
          ],
        },
      };
    }

    setPliki(nowePliki);
    setStan(nowy);
    setStrona(glownaStrona(nowy.projekt.elementy));
    if (nowy !== poprzedni && poprzedni.projekt.elementy.length > 0) setHistoria([poprzedni]);
    setPoPowrocie(adres.has("koszyk") ? "koszyk" : adres.has("zapisz") ? "zapisz" : null);
    setGotowy(true);
  });

  useEffect(() => {
    // W trybie dev React uruchamia efekty dwa razy, a adres da się odczytać tylko raz.
    if (zaczete.current) return;
    zaczete.current = true;
    void wczytaj();
  }, []);

  // Szkic zapisuje się sam, chwilę po ostatniej zmianie.
  useEffect(() => {
    if (!gotowy) return;
    const czekaj = setTimeout(() => void zapiszSzkic({ ...stan, pliki }), 400);
    return () => clearTimeout(czekaj);
  }, [gotowy, stan, pliki]);

  /** Podgląd wczytuje się osobno, więc w razie potrzeby chwilę na niego czekamy. */
  async function zrobMiniature(s: Strona) {
    for (let proba = 0; proba < 100; proba++) {
      const zrob = miniatury.current[s];
      if (zrob) return zrob();
      await new Promise((dalej) => setTimeout(dalej, 100));
    }
    throw new Error("Podgląd ubrania się nie wczytał. Odśwież stronę i spróbuj jeszcze raz.");
  }

  async function zapisz(cel: Cel, zalogowana: boolean) {
    // Puste napisy pomijamy, bo i tak ich nie widać.
    const elementy = projekt.elementy.filter((e) => e.typ !== "napis" || e.tekst.trim() !== "");
    if (elementy.length === 0) {
      setKomunikat({ rodzaj: "blad", tekst: "Dodaj najpierw napis, wzór albo grafikę." });
      return;
    }
    if (!projekt.rozmiar) {
      setBrakRozmiaru(true);
      document.querySelector<HTMLInputElement>("input[name=rozmiar]")?.focus();
      return;
    }
    if (!zalogowana) {
      // Google otwiera się w tej samej karcie, więc szkic musi być zapisany przed wyjściem.
      if (!(await zapiszSzkic({ ...stan, pliki }))) {
        setKomunikat({
          rodzaj: "blad",
          tekst: "Przeglądarka blokuje zapis. Wyłącz tryb prywatny i spróbuj jeszcze raz.",
        });
        return;
      }
      setOkno(cel);
      return;
    }

    setZapisuje(cel);
    setKomunikat(null);
    try {
      const formularz = new FormData();
      formularz.set("dane", JSON.stringify({ ...projekt, elementy }));
      formularz.set("nazwa", stan.nazwa);
      formularz.set("miniatura", await zrobMiniature(glownaStrona(elementy)));
      for (const e of elementy) {
        if (e.typ === "grafika" && pliki[e.id]) formularz.set(`grafika-${e.id}`, pliki[e.id]);
      }

      let odpowiedz = stan.id
        ? await fetch(`/api/projekty/${stan.id}`, { method: "PUT", body: formularz })
        : null;
      // Projektu nie ma już na koncie albo to konto innej osoby: zapisujemy go jako nowy.
      if (!odpowiedz || odpowiedz.status === 404) {
        odpowiedz = await fetch("/api/projekty", { method: "POST", body: formularz });
      }
      if (odpowiedz.status === 401) {
        setOkno(cel);
        return;
      }
      const wynik = await odpowiedz.json();
      if (!odpowiedz.ok) throw new Error(wynik.blad);
      setStan({ ...stan, id: wynik.id });
      // Starsze kroki nie znają nowego id, więc historia zaczyna się od zapisu.
      setHistoria([]);
      setZapisany(true);
      if (cel === "koszyk") {
        dodajProjektDoKoszyka(wynik.id, projekt.rozmiar, wynik.opis);
        otworzKoszyk();
      } else {
        // Ten projekt może już być w koszyku, więc odświeżamy tam jego nazwę i podgląd.
        void odswiezZKonta();
        setKomunikat({ rodzaj: "ok", tekst: "Projekt zapisany na Twoim koncie." });
      }
    } catch (e) {
      const tekst = e instanceof Error && !(e instanceof TypeError) ? e.message : "";
      setKomunikat({ rodzaj: "blad", tekst: tekst || "Nie udało się zapisać. Spróbuj jeszcze raz." });
    } finally {
      setZapisuje(null);
    }
  }

  // Po powrocie z Google dokańczamy zapis, o który klient prosił przed zalogowaniem.
  const dokoncz = useEffectEvent(() => {
    setPoPowrocie(null);
    if (osoba && poPowrocie) void zapisz(poPowrocie, true);
  });
  useEffect(() => {
    if (!poPowrocie || !gotowy || laduje) return;
    // Podgląd musi się najpierw narysować, bo robimy z niego miniaturę.
    const czekaj = setInterval(() => {
      if (!miniatury.current.przod || !miniatury.current.tyl) return;
      clearInterval(czekaj);
      void document.fonts.ready.then(() => setTimeout(dokoncz, 300));
    }, 100);
    return () => clearInterval(czekaj);
  }, [poPowrocie, gotowy, laduje]);

  const opisPodgladu = `${rodzaj.nazwa}, kolor ${znajdzKolor(projekt.kolor).nazwa.toLowerCase()}. ${
    projekt.elementy.length === 0
      ? "Jeszcze bez nadruku."
      : STRONY.map(({ id, nazwa }) => {
          const nadruki = projekt.elementy.filter((e) => e.strona === id).map(nazwaElementu);
          return nadruki.length > 0 ? `${nazwa}: ${nadruki.join(", ")}.` : "";
        }).join(" ")
  }`;

  return (
    <div className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:gap-14">
      {/* Na telefonie podgląd zostaje na górze, żeby było widać skutki zmian na dole. */}
      <div className="sticky top-0 z-10 -mx-5 bg-tlo px-5 py-3 md:top-6 md:mx-0 md:self-start md:p-0">
        <div className="relative mx-auto aspect-[4/5] w-[min(100%,calc(46svh*0.8))] overflow-hidden rounded-lg bg-panel shadow-wysoki md:w-[min(100%,calc((100svh-3rem)*0.8))]">
          <p className="sr-only" aria-live="polite">
            {opisPodgladu}
          </p>
          {/* Obie strony są narysowane, a widać jedną. Dzięki temu przełączanie działa od razu. */}
          {STRONY.map(({ id }) => (
            <div key={id} className={`absolute inset-0 ${id === strona ? "" : "invisible"}`}>
              <Image
                src={ZDJECIA[projekt.rodzaj][id][projekt.kolor]}
                alt=""
                fill
                sizes="(min-width: 768px) 50vw, 90vw"
                loading="eager"
                className="object-cover"
              />
              {gotowy && (
                <Plotno
                  projekt={projekt}
                  strona={id}
                  pliki={pliki}
                  wybrany={id === strona ? wybrany : null}
                  onWybierz={setWybrany}
                  onZmien={zmienElement}
                  miniaturyRef={miniatury}
                />
              )}
            </div>
          ))}
          {/* Na telefonie przełącznik jest na dole, bo u góry zasłaniałby kaptur. */}
          <fieldset className="absolute bottom-2 left-1/2 flex -translate-x-1/2 md:top-3 md:bottom-auto md:left-3 md:translate-x-0 rounded-lg bg-tlo p-1 font-bold shadow-niski">
            <legend className="sr-only">Strona ubrania</legend>
            {STRONY.map(({ id, nazwa }) => (
              <label
                key={id}
                className="grid min-h-11 cursor-pointer place-items-center rounded-md px-3.5 hover:text-limonka has-checked:bg-limonka has-checked:text-tlo has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-biel"
              >
                <input
                  type="radio"
                  name="strona"
                  value={id}
                  checked={strona === id}
                  onChange={() => {
                    setStrona(id);
                    setWybrany(null);
                  }}
                  className="sr-only"
                />
                {nazwa}
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <div className="grid content-start gap-8">
        <Wybor
          tytul="Rodzaj ubrania"
          nazwa="rodzaj"
          opcje={OPCJE_RODZAJU}
          wybrana={projekt.rodzaj}
          onWybierz={zmienRodzaj}
        />
        <Wybor
          tytul="Kolor"
          nazwa="kolor"
          opcje={KOLORY_UBRANIA}
          wybrana={projekt.kolor}
          onWybierz={zmienKolor}
        />
        <Wybor
          tytul="Rozmiar"
          nazwa="rozmiar"
          opcje={OPCJE_ROZMIARU}
          wybrana={projekt.rozmiar}
          onWybierz={(rozmiar) => {
            setBrakRozmiaru(false);
            zmienProjekt({ rozmiar });
          }}
          blad={brakRozmiaru ? "Wybierz rozmiar." : undefined}
        />

        <section aria-labelledby="nadruk" className="grid gap-5 border-t-2 border-linia pt-7">
          <h2 id="nadruk" className="font-naglowek text-2xl font-bold">
            Nadruk
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                dodaj({
                  ...miejsce(0.8, 92),
                  typ: "napis",
                  tekst: "Mój napis",
                  font: "unbounded",
                  kolor: znajdzKolor(projekt.kolor).nadruk,
                })
              }
              className="przycisk przycisk-drugi"
            >
              Dodaj napis
            </button>
            <button
              type="button"
              onClick={() => wejscie.current?.click()}
              className="przycisk przycisk-drugi"
            >
              Wgraj grafikę
            </button>
            <input
              ref={wejscie}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => {
                void wgraj(e.target.files?.[0]);
                // Bez tego ponowny wybór tego samego pliku nic by nie zrobił.
                e.target.value = "";
              }}
            />
          </div>

          <div>
            <h3 className="font-bold">Gotowe wzory</h3>
            <ul className="mt-2 grid grid-cols-4 gap-2">
              {WZORY.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    aria-label={`Dodaj wzór: ${w.nazwa}`}
                    onClick={() =>
                      dodaj({
                        ...miejsce(w.wysokosc > 300 ? 0.6 : 0.8, w.wysokosc),
                        typ: "wzor",
                        wzor: w.id,
                        kolor: znajdzKolor(projekt.kolor).nadruk,
                      })
                    }
                    className="grid aspect-square w-full cursor-pointer place-items-center rounded-lg bg-panel p-2.5 shadow-niski hover:text-limonka md:p-4"
                  >
                    <svg viewBox="-200 -200 400 400" className="size-full" aria-hidden="true">
                      <path d={w.ksztalt} fill="currentColor" fillRule="evenodd" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p role="status" className="font-bold text-blad empty:hidden">
            {uwaga}
          </p>

          {naStronie.length > 0 && (
            <div>
              <h3 className="font-bold">{strona === "przod" ? "Z przodu" : "Z tyłu"}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {naStronie.map((e) => (
                  <li key={e.id} className="max-w-full">
                    <button
                      type="button"
                      aria-pressed={e.id === wybrany}
                      onClick={() => setWybrany(e.id === wybrany ? null : e.id)}
                      className="min-h-12 max-w-full cursor-pointer truncate rounded-lg border-2 border-ramka px-3.5 font-bold hover:border-biel aria-pressed:border-limonka aria-pressed:text-limonka"
                    >
                      {nazwaElementu(e)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {element && (
            <PanelElementu
              key={element.id}
              element={element}
              naWierzchu={naStronie.at(-1)?.id === element.id}
              onZmien={(zmiana) => zmienElement(element.id, zmiana)}
              onSrodek={() => zmienElement(element.id, { x: pole.x + pole.w / 2 })}
              onWierzch={() =>
                zmienProjekt({
                  elementy: [...projekt.elementy.filter((e) => e.id !== element.id), element],
                })
              }
              onPrzenies={() => przeniesNaDruga(element)}
              onUsun={() => {
                // Plik zostaje w pamięci, żeby "Cofnij" mogło przywrócić grafikę.
                zmienProjekt({ elementy: projekt.elementy.filter((e) => e.id !== element.id) });
                setWybrany(null);
              }}
            />
          )}

          <div className="flex flex-wrap gap-x-4">
            {historia.length > 0 && <Maly onClick={cofnij}>Cofnij</Maly>}
            {(projekt.elementy.length > 0 || stan.id) && (
              <Maly onClick={() => zastap(NOWY)}>Zacznij od nowa</Maly>
            )}
          </div>
        </section>

        <section aria-labelledby="zapis" className="border-t-2 border-linia pt-7">
          <h2 id="zapis" className="sr-only">
            Zapis projektu
          </h2>
          <label htmlFor="nazwa-projektu" className="font-bold">
            Nazwa projektu
          </label>
          <input
            id="nazwa-projektu"
            value={stan.nazwa}
            maxLength={NAJDLUZSZA_NAZWA}
            autoComplete="off"
            onChange={(e) => ustaw({ ...stan, nazwa: e.target.value }, "nazwa")}
            className="mt-2 block h-12 w-full rounded-lg border-2 border-ramka bg-tlo px-3.5 shadow-wglebienie outline-none focus:border-limonka"
          />
          <p className="mt-6 flex items-baseline justify-between gap-4 font-naglowek text-2xl font-bold">
            <span>Cena</span>
            <span>{pokazCene(rodzaj.cena)}</span>
          </p>
          <div className="mt-4 grid gap-3">
            <button
              type="button"
              disabled={zapisuje !== null || !gotowy || laduje}
              onClick={() => zapisz("koszyk", osoba !== null)}
              className="przycisk przycisk-glowny disabled:opacity-60"
            >
              {zapisuje === "koszyk" ? "Dodaję…" : "Dodaj do koszyka"}
            </button>
            <button
              type="button"
              disabled={zapisuje !== null || !gotowy || laduje}
              onClick={() => zapisz("zapisz", osoba !== null)}
              className="przycisk przycisk-drugi disabled:opacity-60"
            >
              {zapisuje === "zapisz" ? "Zapisuję…" : zapisany ? "Zapisany" : "Zapisz projekt"}
            </button>
          </div>
          <div aria-live="polite" className="mt-3 min-h-6">
            {komunikat && (
              <p className={komunikat.rodzaj === "blad" ? "font-bold text-blad" : "font-bold"}>
                {komunikat.tekst}{" "}
                {komunikat.rodzaj === "ok" && (
                  <Link
                    href="/konto"
                    className="underline decoration-2 underline-offset-4 hover:text-limonka"
                  >
                    Zobacz moje projekty
                  </Link>
                )}
              </p>
            )}
          </div>
          <p className="mt-2 text-sm text-szary">
            Wgrywaj tylko grafiki, do których masz prawa.
          </p>
        </section>
      </div>

      {okno && (
        <OknoLogowania
          doKoszyka={okno === "koszyk"}
          onZamknij={() => setOkno(null)}
          onZalogowano={() => void zapisz(okno, true)}
        />
      )}
    </div>
  );
}

type Pole = { x: number; y: number; w: number; h: number };

/** To samo miejsce względem innego pola nadruku. */
function przelicz({ x, y }: { x: number; y: number }, z: Pole, na: Pole) {
  return {
    x: na.x + ((x - z.x) / z.w) * na.w,
    y: na.y + ((y - z.y) / z.h) * na.h,
  };
}

function nazwaElementu(e: Element) {
  if (e.typ === "napis") return e.tekst.trim().replace(/\s+/g, " ") || "Pusty napis";
  if (e.typ === "grafika") return e.nazwa;
  return WZORY.find((w) => w.id === e.wzor)?.nazwa ?? "Wzór";
}

/** Projekt z konta razem z grafikami, gotowy do dalszej pracy. */
async function pobierzZKonta(id: string): Promise<{ stan: Stan; pliki: Record<string, Blob> }> {
  const odpowiedz = await fetch(`/api/projekty/${encodeURIComponent(id)}`);
  const dane = await odpowiedz.json();
  if (!odpowiedz.ok) throw new Error(dane.blad);
  const projekt = sprawdzProjekt(dane.dane);
  if (!projekt) throw new Error("Tego projektu nie da się już otworzyć.");

  const pliki: Record<string, Blob> = {};
  await Promise.all(
    projekt.elementy.map(async (e) => {
      if (e.typ !== "grafika") return;
      const plik = await fetch(`/api/grafiki/${e.id}`);
      if (!plik.ok) throw new Error("Nie udało się wczytać grafiki z tego projektu.");
      pliki[e.id] = await plik.blob();
    }),
  );
  return { stan: { projekt, nazwa: dane.nazwa, id: dane.id }, pliki };
}
