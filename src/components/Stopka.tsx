import { Logo } from "./Logo";

export function Stopka() {
  return (
    <footer className="mx-auto flex max-w-[90rem] flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10">
      <Logo className="w-24 text-limonka" />
      <p className="max-w-md text-sm text-szary">
        To prototyp sklepu. Nie pobieramy prawdziwych płatności i nie wysyłamy zamówień.
      </p>
      <p className="text-sm text-szary">© 2026 Riotee</p>
    </footer>
  );
}
