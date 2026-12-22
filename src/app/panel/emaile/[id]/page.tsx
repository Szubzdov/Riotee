import { notFound } from "next/navigation";
import { TylkoAdmin } from "@/components/panel/TylkoAdmin";
import { WyslijEmail } from "@/components/panel/WyslijEmail";
import { pokazCzas } from "@/data/czas";
import { pobierzEmail } from "@/db/emaile";

export default function PodgladEmaila({ params }: PageProps<"/panel/emaile/[id]">) {
  return (
    <TylkoAdmin>
      <Email params={params} />
    </TylkoAdmin>
  );
}

async function Email({ params }: Pick<PageProps<"/panel/emaile/[id]">, "params">) {
  const list = await pobierzEmail((await params).id);
  if (!list) notFound();

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <h1 className="font-naglowek text-2xl leading-tight font-bold md:text-4xl">{list.temat}</h1>
          <p className="mt-3 break-words text-szary">Do: {list.adres}</p>
          <p className="text-szary">
            {list.wyslano ? `Wysłany ${pokazCzas(list.wyslano)}` : "Jeszcze niewysłany"}
          </p>
          {list.blad && <p className="mt-2 font-bold break-words text-blad">{list.blad}</p>}
        </div>
        {list.stan !== "wyslany" && <WyslijEmail id={list.id} />}
      </div>
      <iframe
        title="Podgląd emaila"
        src={`/api/panel/emaile/${list.id}`}
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        className="mt-8 h-[60rem] w-full max-w-3xl rounded-lg bg-white"
      />
    </>
  );
}
