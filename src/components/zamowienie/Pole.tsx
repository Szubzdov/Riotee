import type { ComponentProps } from "react";
import { NAJDLUZSZE, type DaneKlienta } from "@/data/zamowienie";

type Props = ComponentProps<"input"> & {
  name: keyof DaneKlienta;
  etykieta: string;
  blad?: string;
};

/** Pole formularza z etykietą i komunikatem, co poprawić. */
export function Pole({ name, etykieta, blad, className = "", ...reszta }: Props) {
  return (
    <div className={className}>
      <label htmlFor={name} className="font-bold">
        {etykieta}
      </label>
      <input
        id={name}
        name={name}
        required
        maxLength={NAJDLUZSZE[name]}
        aria-invalid={blad ? true : undefined}
        aria-describedby={blad ? `${name}-blad` : undefined}
        className="mt-2 h-12 w-full rounded-lg border-2 border-ramka bg-transparent px-3.5 aria-invalid:border-blad"
        {...reszta}
      />
      {blad && (
        <p id={`${name}-blad`} className="mt-1.5 text-sm font-bold text-blad">
          {blad}
        </p>
      )}
    </div>
  );
}
