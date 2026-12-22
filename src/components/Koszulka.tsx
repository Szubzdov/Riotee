import { useId } from "react";

export type KolorUbrania = "czarny" | "kremowy";

const KOLORY = {
  czarny: {
    material: "#202022",
    wnetrze: "#0d0d0e",
    sciagacz: "#2c2c2f",
    cien: 0.45,
    nadruk: "#d9f529",
  },
  kremowy: {
    material: "#f5f1e8",
    wnetrze: "#c9c2b4",
    sciagacz: "#e7e0d2",
    cien: 0.1,
    nadruk: "#202022",
  },
};

const KROJ =
  "M222 72C196 82 168 90 146 101C112 122 70 186 42 240C62 262 94 282 124 290C134 272 144 254 153 238C157 350 152 480 145 596C190 612 250 616 300 616C350 616 410 612 455 596C448 480 443 350 447 238C456 254 466 272 476 290C506 282 538 262 558 240C530 186 488 122 454 101C432 90 404 82 378 72C362 128 238 128 222 72Z";

const WIESZAK = "M300 92V6C300 -8 316 -10 316 -26A16 16 0 1 0 284 -28";

type Props = {
  kolor: KolorUbrania;
  opis: string;
  className?: string;
  /** Pokazuje wieszak z haczykiem nad kołnierzem. */
  wieszak?: boolean;
  /** Nadruk, czyli elementy SVG. Środek klatki to punkt (300, 280). */
  children?: React.ReactNode;
};

export function Koszulka({ kolor, opis, className, wieszak = false, children }: Props) {
  // Na stronie jest kilka koszulek, a id w HTML nie mogą się powtarzać.
  const id = useId();
  const k = KOLORY[kolor];

  return (
    <svg
      viewBox={wieszak ? "30 -50 540 710" : "30 50 540 610"}
      className={`overflow-visible ${className ?? ""}`}
      role="img"
      aria-label={opis}
    >
      <defs>
        <filter id={`${id}-rzucany`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        <filter id={`${id}-bliski`}>
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={`${id}-faldy`}>
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id={`${id}-kroj`}>
          <path d={KROJ} />
        </clipPath>
      </defs>
      <g transform="translate(0 10)">
        {/* Dwa cienie: ostry tuż przy materiale i miękki dalej na ścianie. */}
        <g className="cien">
          <g opacity=".42" transform="translate(26 34)" filter={`url(#${id}-rzucany)`}>
            <path d={KROJ} />
            {wieszak && <path d={WIESZAK} fill="none" stroke="#000" strokeWidth="6" />}
          </g>
          <path d={KROJ} opacity=".34" transform="translate(7 9)" filter={`url(#${id}-bliski)`} />
        </g>
        <g className="ubranie">
          <path d="M222 72C250 60 350 60 378 72C366 134 234 134 222 72Z" fill={k.wnetrze} />
          <path d="M222 72C250 86 350 86 378 72" fill="none" stroke={k.sciagacz} strokeWidth="13" />
          {wieszak && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M205 150L300 90L395 150" stroke="#b9b9be" strokeWidth="9" />
              <path d={WIESZAK} stroke="#6d6d72" strokeWidth="6.5" />
              <path d={WIESZAK} stroke="#dcdce0" strokeWidth="2.5" transform="translate(-1 0)" />
            </g>
          )}
          <path d={KROJ} fill={k.material} />
          <g clipPath={`url(#${id}-kroj)`}>
            <g opacity={k.cien} filter={`url(#${id}-faldy)`}>
              <path d="M153 238C200 280 214 330 206 400C190 360 176 330 153 310ZM447 238C410 270 396 316 400 380C420 350 432 326 447 310ZM145 610C170 540 172 480 164 420L130 430V610ZM455 610C424 550 424 480 436 410L480 430V610ZM250 616C262 570 262 530 252 480C240 530 236 580 230 616Z" />
              <path d="M153 238L166 100L120 250L128 300ZM447 238L434 100L480 250L472 300Z" />
            </g>
          </g>
          <g style={{ color: k.nadruk }}>{children}</g>
          <path
            d="M153 238C146 190 150 140 166 96M447 238C454 190 450 140 434 96M146 582C190 598 250 602 300 602C350 602 410 598 454 582M49 228C70 250 98 268 130 277M551 228C530 250 502 268 470 277"
            fill="none"
            stroke="#808080"
            strokeOpacity=".55"
            strokeWidth="2"
          />
          <path
            d="M217 76C234 141 366 141 383 76"
            fill="none"
            stroke={k.sciagacz}
            strokeWidth="15"
          />
        </g>
      </g>
    </svg>
  );
}

/** Napis na koszulce, wyśrodkowany w pionie i poziomie. */
export function Napis({ linie, rozmiar = 46 }: { linie: string[]; rozmiar?: number }) {
  const odstep = rozmiar * 1.22;
  const pierwsza = 280 - ((linie.length - 1) * odstep) / 2;

  return (
    <g
      fill="currentColor"
      textAnchor="middle"
      style={{ fontFamily: "var(--font-naglowek)", fontWeight: 700, fontSize: rozmiar }}
    >
      {linie.map((linia, i) => (
        <text key={i} x="300" y={pierwsza + i * odstep} dominantBaseline="central">
          {linia}
        </text>
      ))}
    </g>
  );
}
