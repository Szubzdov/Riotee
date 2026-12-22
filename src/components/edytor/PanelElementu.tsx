import {
  FONTY,
  KOLORY_NADRUKU,
  NAJDLUZSZY_NAPIS,
  NAJMNIEJSZA_SKALA,
  NAJWIEKSZA_SKALA,
  type Element,
} from "@/data/projekt";
import { Wybor } from "./Wybor";

const KOLORY = KOLORY_NADRUKU.map((k) => ({ ...k, probka: k.hex }));
const KROK = 10;

type Props = {
  element: Element;
  naWierzchu: boolean;
  /** "zmiana" może mieć tylko pola pasujące do typu elementu. */
  onZmien: (zmiana: Record<string, string | number>) => void;
  onSrodek: () => void;
  onWierzch: () => void;
  onPrzenies: () => void;
  onUsun: () => void;
};

/** Ustawienia zaznaczonego elementu. Wszystko, co da się zrobić palcem na podglądzie, da się i tutaj. */
export function PanelElementu({
  element,
  naWierzchu,
  onZmien,
  onSrodek,
  onWierzch,
  onPrzenies,
  onUsun,
}: Props) {
  return (
    <div className="grid gap-5 rounded-lg bg-panel p-4 shadow-sredni md:p-5">
      {element.typ === "napis" && (
        <>
          <div>
            <label htmlFor="edytor-napis" className="font-bold">
              Treść napisu
            </label>
            <textarea
              id="edytor-napis"
              rows={2}
              value={element.tekst}
              maxLength={NAJDLUZSZY_NAPIS}
              onChange={(e) => onZmien({ tekst: e.target.value })}
              aria-describedby="edytor-napis-pomoc"
              className="mt-2 block w-full resize-none rounded-lg border-2 border-ramka bg-tlo px-3.5 py-2.5 shadow-wglebienie outline-none focus:border-limonka"
            />
            <p id="edytor-napis-pomoc" className="mt-1.5 text-sm text-szary">
              Najwyżej {NAJDLUZSZY_NAPIS} znaków. Enter zaczyna nową linię.
            </p>
          </div>
          <Wybor
            tytul="Litery"
            nazwa="font"
            opcje={FONTY}
            wybrana={element.font}
            onWybierz={(font) => onZmien({ font })}
          />
        </>
      )}

      {element.typ !== "grafika" && (
        <Wybor
          tytul="Kolor nadruku"
          nazwa="kolor-nadruku"
          opcje={KOLORY}
          wybrana={element.kolor}
          onWybierz={(kolor) => onZmien({ kolor })}
        />
      )}

      <div className="grid grid-cols-2 gap-4">
        <Suwak
          nazwa="Wielkość"
          // Suwak idzie po potęgach, bo różnicę między 0,2 a 0,4 widać tak samo jak między 1 a 2.
          wartosc={Math.log2(element.skala)}
          od={Math.log2(NAJMNIEJSZA_SKALA)}
          doIlu={Math.log2(NAJWIEKSZA_SKALA)}
          krok={0.01}
          opis={`${Math.round(element.skala * 100)}%`}
          onZmien={(v) => onZmien({ skala: 2 ** v })}
        />
        <Suwak
          nazwa="Obrót"
          wartosc={((((element.obrot + 180) % 360) + 360) % 360) - 180}
          od={-180}
          doIlu={180}
          krok={1}
          opis={`${Math.round((((element.obrot + 180) % 360) + 360) % 360) - 180}°`}
          onZmien={(obrot) => onZmien({ obrot })}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Przesuń" className="flex rounded-lg border-2 border-ramka">
          <Strzalka nazwa="W lewo" obrot={180} onClick={() => onZmien({ x: element.x - KROK })} />
          <Strzalka nazwa="W górę" obrot={-90} onClick={() => onZmien({ y: element.y - KROK })} />
          <Strzalka nazwa="W dół" obrot={90} onClick={() => onZmien({ y: element.y + KROK })} />
          <Strzalka nazwa="W prawo" obrot={0} onClick={() => onZmien({ x: element.x + KROK })} />
        </div>
        <Maly onClick={onSrodek}>Wyśrodkuj</Maly>
        {!naWierzchu && <Maly onClick={onWierzch}>Na wierzch</Maly>}
        <Maly onClick={onPrzenies}>
          {element.strona === "przod" ? "Przenieś na tył" : "Przenieś na przód"}
        </Maly>
        <Maly onClick={onUsun}>Usuń</Maly>
      </div>
    </div>
  );
}

function Suwak({
  nazwa,
  wartosc,
  od,
  doIlu,
  krok,
  opis,
  onZmien,
}: {
  nazwa: string;
  wartosc: number;
  od: number;
  doIlu: number;
  krok: number;
  opis: string;
  onZmien: (wartosc: number) => void;
}) {
  return (
    <label className="min-w-0">
      <span className="flex justify-between gap-2 font-bold">
        {nazwa} <span className="font-normal text-szary">{opis}</span>
      </span>
      <input
        type="range"
        min={od}
        max={doIlu}
        step={krok}
        value={wartosc}
        aria-valuetext={opis}
        onChange={(e) => onZmien(Number(e.target.value))}
        className="mt-1 h-11 w-full cursor-pointer accent-limonka"
      />
    </label>
  );
}

function Strzalka({ nazwa, obrot, onClick }: { nazwa: string; obrot: number; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={nazwa}
      onClick={onClick}
      className="grid size-11 cursor-pointer place-items-center hover:text-limonka"
    >
      <svg viewBox="0 0 20 20" className="size-5" style={{ rotate: `${obrot}deg` }} aria-hidden="true">
        <path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    </button>
  );
}

export function Maly({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-12 cursor-pointer px-2 font-bold underline decoration-2 underline-offset-4 hover:text-limonka"
    >
      {children}
    </button>
  );
}
