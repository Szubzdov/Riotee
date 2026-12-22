import { getImageProps } from "next/image";
import Link from "next/link";
import komputer from "@/foto/hero-komputer.jpg";
import telefon from "@/foto/hero-telefon.jpg";

const OPIS = "Młodzi ludzie w dresach i kurtkach przy samochodzie, nocą, w świetle reflektora";

export function Hero() {
  // Dwa kadry: pionowy na telefon i poziomy na komputer. Przeglądarka pobiera tylko jeden.
  const wspolne = { alt: OPIS, sizes: "100vw" };
  const { srcSet: szeroki } = getImageProps({ ...wspolne, src: komputer }).props;
  const { props: waski } = getImageProps({
    ...wspolne,
    src: telefon,
    loading: "eager",
    fetchPriority: "high",
  });

  return (
    <section className="relative isolate flex min-h-[max(38rem,100svh)] flex-col overflow-hidden bg-black">
      <picture>
        <source media="(min-width: 768px)" srcSet={szeroki} sizes="100vw" />
        <img
          {...waski}
          alt={OPIS}
          className="blysk absolute inset-0 -z-20 size-full object-cover object-[50%_100%] md:object-[50%_70%]"
        />
      </picture>
      {/* Przyciemnienie pod tekstem, żeby był czytelny. Środek zdjęcia zostaje czysty. */}
      <div className="przyciemnienie absolute inset-0 -z-10" />

      <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-between px-5 pt-28 pb-8 md:px-10 md:pt-36 md:pb-12">
        <h1 className="font-naglowek text-[min(8.6vw,3.5rem)] leading-[1.08] font-bold md:text-[min(5.6vw,5.5rem)]">
          Noś to, co
          <br />
          sam wymyślisz.
        </h1>
        <div className="md:flex md:items-end md:justify-between md:gap-10">
          <p className="mb-5 max-w-72 text-lg text-pretty md:mb-0 md:max-w-80 md:text-xl">
            Koszulki, czapki, buty, spodenki i&nbsp;dresy. Gotowe albo według Twojego projektu.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/katalog" className="przycisk przycisk-glowny">
              Zobacz kolekcję
            </Link>
            <Link href="/edytor" className="przycisk przycisk-drugi bg-black/30">
              Zaprojektuj własne
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
