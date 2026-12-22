import Link from "next/link";
import { TylkoAdmin } from "@/components/panel/TylkoAdmin";
import { pokazCzas } from "@/data/czas";
import { listaEmaili } from "@/db/emaile";
import { wysylkaDziala } from "@/emaile/wyslij";

const STANY = { czeka: "Niewysłany", wyslany: "Wysłany", blad: "Błąd" };

export default function PanelEmaili() {
  return (
    <TylkoAdmin>
      <Emaile />
    </TylkoAdmin>
  );
}

async function Emaile() {
  const emaile = await listaEmaili();

  return (
    <>
      <h1 className="font-naglowek text-3xl font-bold md:text-5xl">Emaile</h1>
      {!wysylkaDziala() && (
        <p className="mt-5 max-w-2xl rounded-lg bg-panel p-5">
          Wysyłka jest wyłączona, bo nie ma jej w pliku .env.local. Każdy email możesz tu obejrzeć, a
          po włączeniu wysyłki wysłać.
        </p>
      )}
      {emaile.length === 0 && <p className="mt-4 text-lg">Nie ma jeszcze żadnego emaila.</p>}
      <ul className="mt-8 max-w-4xl">
        {emaile.map((e) => (
          <li key={e.id} className="border-t-2 border-linia">
            <Link
              href={`/panel/emaile/${e.id}`}
              className="flex flex-wrap items-baseline justify-between gap-x-6 py-4 hover:text-limonka"
            >
              <span className="min-w-0">
                <b className="block">{e.temat}</b>
                <span className="text-sm break-words text-szary">
                  {e.adres}, {pokazCzas(e.utworzono)}
                </span>
              </span>
              <span className={`font-bold ${e.stan === "blad" ? "text-blad" : ""}`}>
                {STANY[e.stan]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
