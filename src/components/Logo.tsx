const ZYGZAK =
  "M82 180L128 178L123.4 184.6L170 181L166 187.4L218 182L160 198L163.8 190.6L116 195L120.8 187.4Z";

// Każda litera napisu RIOTEE: przesunięcie w poziomie i kształt.
const LITERY: [number, string][] = [
  [0, "M0 0H15Q22 0 22 7V13Q22 18 18 20Q22 22 22 27V36H13.5V26Q13.5 23 11 23H8.5V36H0ZM8.5 7H12Q13.5 7 13.5 9V14Q13.5 16 12 16H8.5Z"],
  [25, "M0 0H8.5V36H0Z"],
  [37, "M7 0H15Q22 0 22 7V29Q22 36 15 36H7Q0 36 0 29V7Q0 0 7 0ZM10.5 7Q8.5 7 8.5 9V27Q8.5 29 10.5 29H11.5Q13.5 29 13.5 27V9Q13.5 7 11.5 7Z"],
  [61, "M0 0H22V8H15.3V36H6.7V8H0Z"],
  [86, "M0 0H17V8H9V14H16V22H9V28H17V36H0Z"],
  [106, "M0 0H17V8H9V14H16V22H9V28H17V36H0Z"],
];

/** Sam zygzak ze środkiem w punkcie (0, 0). Do użycia wewnątrz <svg>. */
export function KsztaltZygzaka() {
  return (
    <path
      transform="rotate(-7) scale(1 1.6) translate(-150 -188)"
      fill="currentColor"
      d={ZYGZAK}
    />
  );
}

/** Napis z zygzakiem ze środkiem w punkcie (0, 0). Do użycia wewnątrz <svg>. */
export function KsztaltLogo() {
  return (
    <>
      <g fill="currentColor" transform="rotate(-7) translate(-61.5 -36)">
        {LITERY.map(([x, d]) => (
          <path key={x} fillRule="evenodd" transform={`translate(${x} 0)`} d={d} />
        ))}
      </g>
      <g transform="translate(4 26)">
        <KsztaltZygzaka />
      </g>
    </>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="12 4 156 104" className={className} role="img" aria-label="Riotee">
      <g transform="translate(90 54) scale(1.103)">
        <KsztaltLogo />
      </g>
    </svg>
  );
}

export function Zygzak({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 70" className={className} aria-hidden="true">
      <g transform="translate(80 35) scale(1.03)">
        <KsztaltZygzaka />
      </g>
    </svg>
  );
}
