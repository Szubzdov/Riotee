import "server-only";
import { adresStrony, akapit, przycisk, uloz, type Tresc } from "./szablon";

/** Prośba o potwierdzenie. Dzięki niej nikt nie zapisze cudzego adresu. */
export function emailZLinkiem(token: string): Tresc {
  const link = adresStrony(`/newsletter/potwierdz?token=${token}`);
  const stopka = "To nie Ty? Nic nie rób. Bez kliknięcia przycisku nie będziemy pisać na ten adres.";
  return {
    temat: "Potwierdź zapis na newsletter Riotee",
    tekst: `Został jeden krok. Potwierdź, że chcesz dostawać od nas maile:\n${link}\n\n${stopka}`,
    html: uloz({
      tytul: "Został jeden krok",
      zapowiedz: "Potwierdź, że to Twój adres.",
      tresc:
        akapit("Kliknij przycisk, żeby potwierdzić, że chcesz dostawać od nas maile.") +
        przycisk("Potwierdzam zapis", link),
      stopka,
    }),
  };
}

/** Powitanie po potwierdzeniu zapisu. */
export function emailPowitalny(token: string): Tresc & { naglowki: Record<string, string> } {
  const wypisz = adresStrony(`/newsletter/wypisz?token=${token}`);
  const sklep = adresStrony("/katalog");
  const zdanie = "Od teraz damy Ci znać o nowych produktach i przecenach. Bez codziennego spamu.";
  return {
    temat: "Witaj w Riotee",
    tekst: `Jesteś na liście.\n\n${zdanie}\n\nZobacz kolekcję: ${sklep}\n\nWypisz się: ${wypisz}`,
    html: uloz({
      tytul: "Jesteś na liście",
      zapowiedz: "Damy Ci znać o nowych produktach i przecenach.",
      tresc: akapit(zdanie) + przycisk("Zobacz kolekcję", sklep),
      stopka: `Dostajesz tę wiadomość, bo ten adres jest zapisany na newsletter Riotee. <a href="${wypisz}" style="color:#202022">Wypisz się</a>`,
    }),
    // Gmail i inne skrzynki pokazują dzięki temu własny przycisk wypisania.
    naglowki: {
      "List-Unsubscribe": `<${adresStrony(`/api/newsletter/wypisz?token=${token}`)}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
