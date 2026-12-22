import { TylkoAdmin } from "@/components/panel/TylkoAdmin";
import { WyborStatusu } from "@/components/panel/WyborStatusu";
import { PozycjeZamowienia } from "@/components/zamowienie/PozycjeZamowienia";
import { pokazCzas } from "@/data/czas";
import { pokazCene } from "@/data/produkty";
import { pokazNumer } from "@/data/zamowienie";
import { listaZamowien } from "@/db/zamowienia";

export default function PanelZamowien() {
  return (
    <TylkoAdmin>
      <Zamowienia />
    </TylkoAdmin>
  );
}

async function Zamowienia() {
  const zamowienia = await listaZamowien();

  return (
    <>
      <h1 className="font-naglowek text-3xl font-bold md:text-5xl">Zamówienia</h1>
      {zamowienia.length === 0 && <p className="mt-4 text-lg">Nie ma jeszcze żadnego zamówienia.</p>}
      <ul className="mt-8 grid items-start gap-5 lg:grid-cols-2">
        {zamowienia.map((z) => (
          <li key={z.id} className="min-w-0 rounded-lg bg-panel p-5 shadow-sredni md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-naglowek text-xl font-bold">{pokazNumer(z.numer)}</h2>
                <p className="mt-1 text-sm text-szary">{pokazCzas(z.utworzono)}</p>
              </div>
              <WyborStatusu id={z.id} numer={pokazNumer(z.numer)} status={z.status} />
            </div>
            <address className="mt-4 mb-5 break-words not-italic">
              <b>{z.imie}</b>
              <br />
              {z.ulica}, {z.kod} {z.miasto}
              <br />
              {z.email}, tel. {z.telefon}
            </address>
            {z.uwagi && (
              <p className="mb-5 break-words whitespace-pre-line">
                <b>Uwagi:</b> {z.uwagi}
              </p>
            )}
            <PozycjeZamowienia
              pozycje={z.pozycje}
              dodatek={(p) =>
                p.grafiki.map((g, i) => (
                  <a
                    key={g.id}
                    href={`/api/panel/grafiki/${p.id}/${g.id}`}
                    target="_blank"
                    className="mr-4 inline-block py-1 text-sm font-bold underline underline-offset-4 hover:text-limonka"
                  >
                    Grafika {i + 1}
                  </a>
                ))
              }
            />
            <p className="flex justify-between gap-4 border-t-2 border-linia pt-4 text-lg font-bold">
              <span>Razem</span>
              <span>{pokazCene(z.suma)}</span>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
