import { blad } from "@/app/api/odpowiedzi";
import { wypiszAdres } from "@/db/newsletter";

/** Ten adres wywołuje też Gmail, gdy ktoś wypisze się przyciskiem w skrzynce. Chroni go token. */
export async function POST(zadanie: Request) {
  const token = new URL(zadanie.url).searchParams.get("token") ?? "";
  return (await wypiszAdres(token))
    ? new Response(null, { status: 204 })
    : blad(404, "Ten link już nie działa.");
}
