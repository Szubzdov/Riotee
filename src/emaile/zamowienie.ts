import "server-only";
import { pokazCene } from "@/data/produkty";
import { DOSTAWA, pokazNumer, type DaneKlienta } from "@/data/zamowienie";
import { adresStrony, akapit, bezpieczny, przycisk, uloz, type Tresc } from "./szablon";

type Zamowienie = {
  id: string;
  numer: number;
  suma: number;
  klient: DaneKlienta;
  pozycje: { nazwa: string; typ: string; rozmiar: string; ilosc: number; cena: number }[];
};

const TESTOWE =
  "To jest zamówienie testowe. Nie pobraliśmy żadnej płatności i nic do Ciebie nie wyślemy.";

/** Email po złożeniu zamówienia. */
export function emailZamowienia({ id, numer, suma, klient, pozycje }: Zamowienie): Tresc {
  const nr = pokazNumer(numer);
  const link = adresStrony(`/zamowienie/${id}`);
  const komorka = "padding:14px 0;border-top:1px solid #d8d3c7;font-size:16px;line-height:1.45";

  const wiersze = pozycje
    .map(
      (p) => `<tr>
<td style="${komorka}"><b>${bezpieczny(p.nazwa)}</b><br><span style="font-size:14px;color:#55555a">${bezpieczny(p.typ)}<br>Rozmiar: ${bezpieczny(p.rozmiar)}, sztuk: ${p.ilosc}</span></td>
<td align="right" valign="top" style="${komorka};white-space:nowrap"><b>${pokazCene(p.cena * p.ilosc)}</b></td>
</tr>`,
    )
    .join("\n");

  const adres = [klient.imie, klient.ulica, `${klient.kod} ${klient.miasto}`, `tel. ${klient.telefon}`];

  const tresc = `${akapit(`Dziękujemy! Zapisaliśmy Twoje zamówienie <b>${nr}</b>. Poniżej jest cała lista.`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px">
${wiersze}
<tr><td style="${komorka}">Dostawa: ${DOSTAWA.nazwa}</td><td align="right" style="${komorka}">${pokazCene(DOSTAWA.cena)}</td></tr>
<tr><td style="${komorka};border-top:2px solid #202022;font-size:20px"><b>Razem</b></td><td align="right" style="${komorka};border-top:2px solid #202022;font-size:20px;white-space:nowrap"><b>${pokazCene(suma)}</b></td></tr>
</table>
<p style="margin:16px 0 24px;font-size:16px;line-height:1.55"><b>Adres dostawy</b><br>${adres.map(bezpieczny).join("<br>")}</p>
${przycisk("Zobacz zamówienie", link)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px"><tr>
<td bgcolor="#d9f529" style="padding:16px 18px;border-radius:8px;font-size:16px;line-height:1.5"><b>Zamówienie testowe</b><br>${TESTOWE}</td>
</tr></table>`;

  const tekst = [
    `Dziękujemy! Zapisaliśmy Twoje zamówienie ${nr}.`,
    "",
    ...pozycje.map(
      (p) => `- ${p.nazwa}, rozmiar: ${p.rozmiar}, sztuk: ${p.ilosc}, ${pokazCene(p.cena * p.ilosc)}`,
    ),
    `Dostawa: ${DOSTAWA.nazwa}, ${pokazCene(DOSTAWA.cena)}`,
    `Razem: ${pokazCene(suma)}`,
    "",
    "Adres dostawy:",
    ...adres,
    "",
    `Zobacz zamówienie: ${link}`,
    "",
    `ZAMÓWIENIE TESTOWE. ${TESTOWE}`,
  ].join("\n");

  return {
    temat: `Zamówienie ${nr} przyjęte`,
    tekst,
    html: uloz({
      tytul: "Mamy Twoje zamówienie",
      zapowiedz: `Zamówienie ${nr}, razem ${pokazCene(suma)}.`,
      tresc,
      stopka: "Dostajesz tę wiadomość, bo ktoś podał ten adres przy zamówieniu w sklepie Riotee.",
    }),
  };
}
