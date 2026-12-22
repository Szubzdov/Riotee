export type Odpowiedz<T> = { ok: true; dane: T } | { ok: false; blad: string; dane: Partial<T> };

/** Wysyła dane do naszego serwera. Każdy błąd zamienia na komunikat dla klienta. */
export async function wyslijDoSerwera<T = unknown>(
  adres: string,
  metoda: "POST" | "PATCH",
  dane?: unknown,
): Promise<Odpowiedz<T>> {
  try {
    const odpowiedz = await fetch(adres, {
      method: metoda,
      headers: dane === undefined ? undefined : { "Content-Type": "application/json" },
      body: dane === undefined ? undefined : JSON.stringify(dane),
    });
    const wynik = await odpowiedz.json().catch(() => ({}));
    if (odpowiedz.ok) return { ok: true, dane: wynik };
    return { ok: false, blad: wynik.blad ?? "Coś poszło nie tak. Spróbuj jeszcze raz.", dane: wynik };
  } catch {
    return { ok: false, blad: "Brak połączenia. Spróbuj jeszcze raz.", dane: {} };
  }
}
