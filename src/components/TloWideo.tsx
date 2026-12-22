"use client";

import { useEffect, useRef, useState } from "react";

/** Film w tle: bez dźwięku, w pętli. Gra tylko wtedy, gdy widać go na ekranie. */
export function TloWideo({
  src,
  kadr,
  className,
}: {
  src: string;
  /** Obraz widoczny, zanim film się wczyta. */
  kadr: string;
  className?: string;
}) {
  const wideo = useRef<HTMLVideoElement>(null);
  const zatrzymanyRecznie = useRef(false);
  const [gra, setGra] = useState(false);

  useEffect(() => {
    const film = wideo.current;
    if (!film) return;

    // Kto wyłączył animacje w systemie, widzi nieruchomy kadr i może sam włączyć film.
    zatrzymanyRecznie.current = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const obserwator = new IntersectionObserver(([wpis]) => {
      if (!wpis.isIntersecting) film.pause();
      // play() może zostać zablokowane, np. przez oszczędzanie energii. Wtedy zostaje kadr.
      else if (!zatrzymanyRecznie.current) film.play().catch(() => {});
    });
    obserwator.observe(film);
    return () => obserwator.disconnect();
  }, []);

  function przelacz() {
    const film = wideo.current;
    if (!film) return;
    zatrzymanyRecznie.current = !film.paused;
    if (film.paused) film.play().catch(() => {});
    else film.pause();
  }

  return (
    <>
      <video
        ref={wideo}
        src={src}
        poster={kadr}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setGra(true)}
        onPause={() => setGra(false)}
        className={className}
      />
      <button
        type="button"
        onClick={przelacz}
        aria-label={gra ? "Zatrzymaj film w tle" : "Włącz film w tle"}
        className="absolute right-5 bottom-5 z-10 grid size-12 cursor-pointer place-items-center rounded-lg bg-black/50 hover:bg-black/80 md:right-10 md:bottom-10"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <path d={gra ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"} />
        </svg>
      </button>
    </>
  );
}
