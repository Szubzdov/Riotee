"use client";

import Konva from "konva";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Group, Image as Obraz, Layer, Line, Path, Rect, Stage, Text, Transformer } from "react-konva";
import {
  NAJMNIEJSZA_SKALA,
  NAJWIEKSZA_SKALA,
  SZEROKOSC,
  WYSOKOSC,
  ogranicz,
  znajdzFont,
  znajdzKolorNadruku,
  znajdzRodzaj,
  type Element,
  type Projekt,
  type Strona,
} from "@/data/projekt";
import { WZORY } from "@/data/wzory";
import { naPlik, useObraz, wczytajObraz } from "./obrazy";
import { ZDJECIA } from "./zdjecia";

type Zmiana = Partial<Pick<Element, "x" | "y" | "skala" | "obrot">>;

type Props = {
  projekt: Projekt;
  strona: Strona;
  pliki: Record<string, Blob>;
  wybrany: string | null;
  onWybierz: (id: string | null) => void;
  onZmien: (id: string, zmiana: Zmiana) => void;
  /** Edytor dostaje tędy funkcje, które robią mały podgląd do zapisania. */
  miniaturyRef: React.RefObject<Miniatury>;
};

export type Miniatury = Partial<Record<Strona, () => Promise<Blob>>>;

/** Tyle punktów od środka nadruk sam wskakuje na środek. */
const PRZYCIAGANIE = 12;

/** Nadruk na jednej stronie ubrania. */
export function Plotno({
  projekt,
  strona,
  pliki,
  wybrany,
  onWybierz,
  onZmien,
  miniaturyRef,
}: Props) {
  const ramka = useRef<HTMLDivElement>(null);
  const druk = useRef<Konva.Layer>(null);
  const uchwyty = useRef<Konva.Transformer>(null);
  const nacisniecie = useRef({ x: 0, y: 0 });
  const [szerokosc, setSzerokosc] = useState(0);
  const [naSrodku, setNaSrodku] = useState(false);
  const cien = useObraz(ZDJECIA[projekt.rodzaj][strona].cien.src);
  const pole = znajdzRodzaj(projekt.rodzaj).pola[strona];
  const elementy = projekt.elementy.filter((e) => e.strona === strona);
  const srodek = pole.x + pole.w / 2;
  const skala = szerokosc / SZEROKOSC;
  const zdjecie = ZDJECIA[projekt.rodzaj][strona][projekt.kolor].src;

  // Canvas nie skaluje się sam jak zwykły obrazek, więc pilnujemy szerokości ramki.
  useLayoutEffect(() => {
    const obserwator = new ResizeObserver(([wpis]) => setSzerokosc(wpis.contentRect.width));
    obserwator.observe(ramka.current!);
    return () => obserwator.disconnect();
  }, []);

  // Uchwyty do skalowania podpinamy do wybranego elementu.
  useEffect(() => {
    const element = wybrany ? druk.current?.findOne(`#${wybrany}`) : undefined;
    uchwyty.current?.nodes(element ? [element] : []);
  }, [wybrany, projekt.elementy, szerokosc]);

  useEffect(() => {
    miniaturyRef.current[strona] = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 600;
      const rysuj = canvas.getContext("2d")!;
      rysuj.imageSmoothingQuality = "high";
      rysuj.drawImage(await wczytajObraz(zdjecie), 0, 0, 480, 600);
      const nadruk = druk.current!.toCanvas({ pixelRatio: 480 / szerokosc });
      rysuj.drawImage(nadruk, 0, 0, 480, 600);
      return naPlik(canvas, "image/jpeg", 0.85);
    };
  }, [miniaturyRef, strona, szerokosc, zdjecie]);

  function przesuwaj(e: Konva.KonvaEventObject<DragEvent>) {
    const element = e.target;
    const blisko = Math.abs(element.x() - srodek) < PRZYCIAGANIE;
    // Środek elementu zostaje na polu nadruku, więc nie da się go zgubić.
    element.x(blisko ? srodek : ogranicz(element.x(), pole.x, pole.x + pole.w));
    element.y(ogranicz(element.y(), pole.y, pole.y + pole.h));
    setNaSrodku(blisko);
  }

  return (
    <div ref={ramka} className="absolute inset-0">
      {szerokosc > 0 && (
        <Stage
          width={szerokosc}
          height={(szerokosc * WYSOKOSC) / SZEROKOSC}
          scaleX={skala}
          scaleY={skala}
          // Klik obok nadruku odznacza. Samo przewijanie strony palcem po zdjęciu już nie.
          onPointerDown={(e) => {
            nacisniecie.current = { x: e.evt.clientX, y: e.evt.clientY };
          }}
          onPointerClick={({ target, evt }) => {
            // Koniec przeciągania nadruku też wygląda jak kliknięcie, ale kursor był wcześniej gdzie indziej.
            const { x, y } = nacisniecie.current;
            const wMiejscu = Math.hypot(evt.clientX - x, evt.clientY - y) < 6;
            if (wMiejscu && target === target.getStage()) onWybierz(null);
          }}
        >
          <Layer ref={druk}>
            <Group clipX={pole.x} clipY={pole.y} clipWidth={pole.w} clipHeight={pole.h}>
              {elementy.map((e) => (
                <Nadruk
                  key={e.id}
                  element={e}
                  plik={pliki[e.id]}
                  uchwyt={{
                    id: e.id,
                    x: e.x,
                    y: e.y,
                    scaleX: e.skala,
                    scaleY: e.skala,
                    rotation: e.obrot,
                    draggable: true,
                    onPointerDown: () => onWybierz(e.id),
                    onDragStart: () => onWybierz(e.id),
                    onDragMove: przesuwaj,
                    onDragEnd: ({ target }: Konva.KonvaEventObject<DragEvent>) => {
                      setNaSrodku(false);
                      onZmien(e.id, { x: target.x(), y: target.y() });
                    },
                    onTransformEnd: ({ target }: Konva.KonvaEventObject<Event>) =>
                      onZmien(e.id, {
                        x: ogranicz(target.x(), pole.x, pole.x + pole.w),
                        y: ogranicz(target.y(), pole.y, pole.y + pole.h),
                        skala: ogranicz(target.scaleX(), NAJMNIEJSZA_SKALA, NAJWIEKSZA_SKALA),
                        obrot: target.rotation(),
                      }),
                  }}
                />
              ))}
            </Group>
            {/* source-atop: cień fałd pojawia się tylko tam, gdzie jest już nadruk. */}
            {cien && (
              <Obraz
                image={cien}
                width={SZEROKOSC}
                height={WYSOKOSC}
                globalCompositeOperation="source-atop"
                listening={false}
              />
            )}
          </Layer>

          <Layer>
            {(wybrany || elementy.length === 0) && (
              <Group listening={false} opacity={0.75}>
                <Rect {...ramkaPola(pole)} stroke="#202022" />
                <Rect {...ramkaPola(pole)} stroke="#f5f1e8" dash={[14, 14]} />
              </Group>
            )}
            {naSrodku && (
              <Line
                points={[srodek, pole.y, srodek, pole.y + pole.h]}
                stroke="#ff6a5a"
                strokeWidth={4}
                listening={false}
              />
            )}
            <Transformer
              ref={uchwyty}
              keepRatio
              enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
              rotationSnaps={[0, 90, 180, 270]}
              rotateAnchorOffset={26}
              anchorSize={14}
              anchorCornerRadius={7}
              // Palec jest grubszy od kursora, więc uchwyt łapie też tuż obok kropki.
              anchorStyleFunc={(kropka) => kropka.hitStrokeWidth(24)}
              anchorFill="#d9f529"
              anchorStroke="#202022"
              anchorStrokeWidth={2}
              borderStroke="#ff6a5a"
              borderStrokeWidth={2}
              flipEnabled={false}
              boundBoxFunc={(stary, nowy) => (nowy.width < 12 || nowy.height < 6 ? stary : nowy)}
            />
          </Layer>
        </Stage>
      )}
    </div>
  );
}

const ramkaPola = (pole: { x: number; y: number; w: number; h: number }) => ({
  x: pole.x,
  y: pole.y,
  width: pole.w,
  height: pole.h,
  strokeWidth: 3,
});

type NadrukProps = { element: Element; plik?: Blob; uchwyt: Konva.NodeConfig };

/** Jeden napis, wzór albo grafika. */
function Nadruk({ element, plik, uchwyt }: NadrukProps) {
  if (element.typ === "napis") return <Napis element={element} uchwyt={uchwyt} />;
  if (element.typ === "grafika") return <Grafika plik={plik} uchwyt={uchwyt} />;

  const wzor = WZORY.find((w) => w.id === element.wzor);
  if (!wzor) return null;
  return (
    <Path
      {...uchwyt}
      data={wzor.ksztalt}
      fill={znajdzKolorNadruku(element.kolor).hex}
      fillRule="evenodd"
      // Łapać można też za puste miejsca między częściami wzoru.
      hitFunc={(ctx, ksztalt) => {
        ctx.beginPath();
        ctx.rect(-200, -wzor.wysokosc / 2, 400, wzor.wysokosc);
        ctx.closePath();
        ctx.fillStrokeShape(ksztalt);
      }}
    />
  );
}

function Grafika({ plik, uchwyt }: Omit<NadrukProps, "element">) {
  const obraz = useObraz(plik);
  if (!obraz) return null;
  // Dłuższy bok ma 400 punktów, tak samo jak szerokość wzorów.
  const k = 400 / Math.max(obraz.naturalWidth, obraz.naturalHeight);
  const w = obraz.naturalWidth * k;
  const h = obraz.naturalHeight * k;
  return <Obraz {...uchwyt} image={obraz} width={w} height={h} offsetX={w / 2} offsetY={h / 2} />;
}

function Napis({
  element,
  uchwyt,
}: {
  element: Extract<Element, { typ: "napis" }>;
  uchwyt: Konva.NodeConfig;
}) {
  const wezel = useRef<Konva.Text>(null);
  const [wczytany, setWczytany] = useState("");
  const { zmienna, grubosc } = znajdzFont(element.font);
  // Next.js nadaje fontom własne nazwy i zapisuje je w zmiennych CSS.
  const [rodziny] = useState(() => getComputedStyle(document.querySelector("main")!));
  const rodzina = rodziny.getPropertyValue(zmienna) || "sans-serif";
  const klucz = `${rodzina}|${element.tekst}`;

  // Canvas nie poczeka na font sam, a polskie litery leżą w osobnym pliku fontu.
  useEffect(() => {
    let aktualne = true;
    document.fonts
      .load(`${grubosc} 80px ${rodzina}`, element.tekst || "a")
      .catch(() => {})
      .finally(() => aktualne && setWczytany(klucz));
    return () => {
      aktualne = false;
    };
  }, [grubosc, rodzina, element.tekst, klucz]);

  // Punkt zaczepienia ustawiamy na środku, żeby napis rósł i obracał się wokół niego.
  useLayoutEffect(() => {
    const t = wezel.current;
    if (!t) return;
    // Ponowne ustawienie fontu każe Konvie zmierzyć tekst od nowa.
    t.fontFamily("sans-serif");
    t.fontFamily(rodzina);
    t.offset({ x: t.width() / 2, y: t.height() / 2 });
    t.getStage()
      ?.find<Konva.Transformer>("Transformer")
      .forEach((u) => u.forceUpdate());
  }, [rodzina, element.tekst, wczytany]);

  return (
    <Text
      {...uchwyt}
      ref={wezel}
      text={element.tekst}
      fontFamily={rodzina}
      fontStyle={grubosc}
      fontSize={80}
      lineHeight={1.15}
      align="center"
      fill={znajdzKolorNadruku(element.kolor).hex}
    />
  );
}
