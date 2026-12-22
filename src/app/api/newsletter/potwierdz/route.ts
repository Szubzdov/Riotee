import { after } from "next/server";
import { blad, zObcejStrony } from "@/app/api/odpowiedzi";
import { potwierdzAdres } from "@/db/newsletter";
import { wyslijEmail } from "@/emaile/wyslij";

export async function POST(zadanie: Request) {
  if (zObcejStrony(zadanie)) return blad(403, "Niedozwolone żądanie.");
  const token = new URL(zadanie.url).searchParams.get("token") ?? "";
  const { udane, emailId } = await potwierdzAdres(token);
  if (emailId) after(() => wyslijEmail(emailId));
  return udane
    ? new Response(null, { status: 204 })
    : blad(404, "Ten link już nie działa. Zapisz się jeszcze raz na stronie głównej.");
}
