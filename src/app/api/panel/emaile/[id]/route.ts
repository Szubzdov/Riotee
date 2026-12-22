import { blad, zObcejStrony } from "@/app/api/odpowiedzi";
import { pobierzEmail } from "@/db/emaile";
import { ADRES_LOGO, LOGO_PNG } from "@/emaile/logo";
import { wysylkaDziala, wyslijEmail } from "@/emaile/wyslij";
import { czyAdmin } from "@/konto/admin";

/** Sam email, tak jak zobaczy go odbiorca. */
export async function GET(_: Request, { params }: RouteContext<"/api/panel/emaile/[id]">) {
  if (!(await czyAdmin())) return blad(403, "Brak dostępu.");
  const { id } = await params;
  const list = await pobierzEmail(id);
  if (!list) return blad(404, "Nie ma takiego emaila.");
  const html = list.html
    // Linki mają się otwierać w nowej karcie, a nie w ramce podglądu.
    .replace("<head>", '<head><base target="_blank">')
    // W skrzynce logo jest załącznikiem, a przeglądarka potrzebuje go wprost w treści.
    .replace(ADRES_LOGO, `data:image/png;base64,${LOGO_PNG}`);
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      // Podgląd nie może uruchamiać skryptów ani niczego wczytywać.
      "Content-Security-Policy":
        "sandbox allow-popups allow-popups-to-escape-sandbox; default-src 'none'; img-src data:; style-src 'unsafe-inline'",
      "Cache-Control": "private, no-cache",
    },
  });
}

/** Wysyła email, który wcześniej nie wyszedł. */
export async function POST(zadanie: Request, { params }: RouteContext<"/api/panel/emaile/[id]">) {
  if (zObcejStrony(zadanie) || !(await czyAdmin())) return blad(403, "Brak dostępu.");
  if (!wysylkaDziala()) return blad(409, "Najpierw ustaw wysyłkę w pliku .env.local.");
  const { id } = await params;
  return (await wyslijEmail(id))
    ? new Response(null, { status: 204 })
    : blad(502, "Nie udało się wysłać. Powód jest na stronie tego emaila.");
}
