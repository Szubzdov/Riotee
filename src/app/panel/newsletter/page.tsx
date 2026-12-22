import { TylkoAdmin } from "@/components/panel/TylkoAdmin";
import { pokazCzas } from "@/data/czas";
import { listaSubskrybentow } from "@/db/newsletter";

const STANY = { czeka: "Czeka na kliknięcie linku", zapisany: "Zapisany", wypisany: "Wypisany" };

export default function PanelNewslettera() {
  return (
    <TylkoAdmin>
      <Subskrybenci />
    </TylkoAdmin>
  );
}

async function Subskrybenci() {
  const osoby = await listaSubskrybentow();
  const zapisani = osoby.filter((o) => o.stan === "zapisany").length;

  return (
    <>
      <h1 className="font-naglowek text-3xl font-bold md:text-5xl">Newsletter</h1>
      <p className="mt-4 text-lg">Zapisane osoby: {zapisani}</p>
      <ul className="mt-8 max-w-4xl">
        {osoby.map((o) => (
          <li
            key={o.email}
            className="flex flex-wrap items-baseline justify-between gap-x-6 border-t-2 border-linia py-4"
          >
            <span className="min-w-0">
              <b className="block break-words">{o.email}</b>
              <span className="text-sm text-szary">{pokazCzas(o.potwierdzono ?? o.linkWyslano)}</span>
            </span>
            <span className="font-bold">{STANY[o.stan]}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
