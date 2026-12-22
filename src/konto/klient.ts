import { createAuthClient } from "better-auth/react";

const klient = createAuthClient();

/** Zalogowana osoba w przeglądarce. Dopóki trwa sprawdzanie, "laduje" jest true. */
export function useSesja() {
  const { data, isPending } = klient.useSession();
  return {
    osoba: data ? { id: data.user.id, email: data.user.email } : null,
    laduje: isPending,
  };
}

/** Zwraca komunikat o błędzie albo null, gdy się udało. */
type Wynik = Promise<string | null>;

/** Przenosi na stronę Google. Po zalogowaniu Google odsyła na adres "powrot". */
export async function zalogujGoogle(powrot: string): Wynik {
  const { error } = await klient.signIn.social({
    provider: "google",
    callbackURL: powrot,
    errorCallbackURL: "/konto",
  });
  if (!error) return null;
  return error.status === 404
    ? "Logowanie Google nie jest jeszcze ustawione na tym serwerze."
    : "Nie udało się połączyć z Google. Spróbuj jeszcze raz.";
}

/** Konto do prób na własnym komputerze. Serwer przyjmuje je tylko w "npm run dev". */
export async function zalogujTestowo(): Wynik {
  const dane = { email: "test@example.com", password: "konto-testowe" };
  const { error } = await klient.signIn.email(dane);
  if (!error) return null;
  const nowe = await klient.signUp.email({ ...dane, name: "Test" });
  return nowe.error ? "Konto testowe nie działa. Sprawdź okno z npm run dev." : null;
}

export async function wyloguj(): Wynik {
  const { error } = await klient.signOut();
  return error ? "Nie udało się wylogować. Spróbuj jeszcze raz." : null;
}
