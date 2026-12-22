/** Grupa przycisków, z których wybiera się jeden. Pod spodem to zwykłe pola radio. */
export function Wybor<T extends string>({
  tytul,
  nazwa,
  opcje,
  wybrana,
  onWybierz,
  blad,
}: {
  tytul: string;
  /** Musi być inna dla każdej grupy na stronie. */
  nazwa: string;
  opcje: readonly { id: T; nazwa: string; dopisek?: string; probka?: string }[];
  wybrana: T | null;
  onWybierz: (id: T) => void;
  blad?: string;
}) {
  const wybranaOpcja = opcje.find((o) => o.id === wybrana);
  const saProbki = opcje.some((o) => o.probka);

  return (
    <fieldset className="min-w-0" aria-describedby={blad ? `${nazwa}-blad` : undefined}>
      <legend className="font-bold">
        {tytul}
        {/* Przy samych kółkach nazwa koloru musi być gdzieś napisana. */}
        {saProbki && wybranaOpcja && (
          <span className="font-normal text-szary">: {wybranaOpcja.nazwa.toLowerCase()}</span>
        )}
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opcje.map((o) => (
          <label
            key={o.id}
            className={`relative grid cursor-pointer place-items-center border-2 border-ramka font-bold hover:border-biel has-checked:border-limonka has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-biel ${
              o.probka
                ? "size-12 rounded-full"
                : "min-h-12 min-w-13 rounded-lg px-3.5 py-2 has-checked:text-limonka"
            }`}
          >
            <input
              type="radio"
              name={nazwa}
              value={o.id}
              checked={wybrana === o.id}
              onChange={() => onWybierz(o.id)}
              className="sr-only"
            />
            {o.probka ? (
              <>
                <span
                  className="size-9 rounded-full border border-ramka"
                  style={{ background: o.probka }}
                />
                <span className="sr-only">{o.nazwa}</span>
              </>
            ) : (
              <span>
                {o.nazwa}
                {o.dopisek && <span className="ml-2 font-normal text-szary">{o.dopisek}</span>}
              </span>
            )}
          </label>
        ))}
      </div>
      {blad && (
        <p id={`${nazwa}-blad`} role="alert" className="mt-2 font-bold text-blad">
          {blad}
        </p>
      )}
    </fieldset>
  );
}
