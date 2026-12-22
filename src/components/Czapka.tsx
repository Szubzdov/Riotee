import { useId } from "react";
import { KsztaltZygzaka } from "./Logo";

export function Czapka({ opis, className }: { opis: string; className?: string }) {
  const id = useId();

  return (
    <svg
      viewBox="30 20 520 420"
      className={`overflow-visible ${className ?? ""}`}
      role="img"
      aria-label={opis}
    >
      <defs>
        <filter id={`${id}-rzucany`} x="-20%" y="-20%" width="140%" height="150%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${id}-faldy`}>
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <g className="cien">
        <path
          d="M92 290C84 130 170 52 290 52C410 52 496 130 488 290C530 330 540 368 520 388C440 340 140 340 60 388C40 368 50 330 92 290Z"
          opacity=".5"
          transform="translate(26 32)"
          filter={`url(#${id}-rzucany)`}
        />
      </g>
      <g className="ubranie">
        <path
          d="M92 290C84 130 170 52 290 52C410 52 496 130 488 290C420 262 160 262 92 290Z"
          fill="#202022"
        />
        <path
          d="M290 52C230 90 196 170 192 270M290 52C350 90 384 170 388 270"
          fill="none"
          stroke="#55555a"
          strokeWidth="2"
        />
        <path
          d="M92 290C96 200 120 140 160 100C130 170 126 230 132 278ZM488 290C484 200 460 140 420 100C450 170 454 230 448 278Z"
          opacity=".35"
          filter={`url(#${id}-faldy)`}
        />
        <ellipse cx="290" cy="52" rx="15" ry="7" fill="#38383c" />
        <circle cx="150" cy="165" r="4" fill="#0c0c0d" />
        <circle cx="430" cy="165" r="4" fill="#0c0c0d" />
        <path
          d="M92 290C160 258 420 258 488 290C530 330 540 368 520 388C440 340 140 340 60 388C40 368 50 330 92 290Z"
          fill="#2a2a2d"
        />
        <path d="M92 290C160 258 420 258 488 290" fill="none" stroke="#0c0c0d" strokeWidth="4" />
        <path
          d="M84 312C170 278 410 278 496 312M70 338C160 300 420 300 510 338M62 364C150 322 430 322 518 364"
          fill="none"
          stroke="#55555a"
          strokeWidth="1.6"
          strokeDasharray="5 3"
        />
        <g transform="translate(290 185) scale(1.25)" style={{ color: "#d9f529" }}>
          <KsztaltZygzaka />
        </g>
      </g>
    </svg>
  );
}
