import "server-only";
import { eq } from "drizzle-orm";
import { baza } from "@/db";
import { email } from "@/db/schemat";
import { LOGO_PNG } from "./logo";

type List = typeof email.$inferSelect;

/** Przez co wysyłamy: n8n albo Resend. Decyduje o tym, co jest wpisane w .env.local. */
function wybierzWysylke(): ((list: List) => Promise<Response>) | null {
  if (process.env.N8N_WEBHOOK_URL) return przezN8n;
  if (process.env.RESEND_API_KEY) return przezResend;
  return null;
}

/** Bez ustawionej wysyłki emaile zostają w bazie i można je obejrzeć w panelu. */
export const wysylkaDziala = () => wybierzWysylke() !== null;

/** Wysyła email zapisany w bazie. Zwraca false, gdy się nie udało. */
export async function wyslijEmail(id: string): Promise<boolean> {
  const wyslij = wybierzWysylke();
  if (!wyslij) return false;

  const db = await baza();
  const [list] = await db.select().from(email).where(eq(email.id, id));
  if (!list) return false;
  if (list.stan === "wyslany") return true;

  const blad = await wyslij(list).then(opiszBlad, (e) => `Brak połączenia: ${e}`);
  await db
    .update(email)
    .set(blad ? { stan: "blad", blad } : { stan: "wyslany", blad: null, wyslano: new Date() })
    .where(eq(email.id, id));
  if (blad) console.error(`Email ${id} nie wyszedł. ${blad}`);
  return !blad;
}

async function opiszBlad(odpowiedz: Response) {
  if (odpowiedz.ok) return null;
  return `Odpowiedź ${odpowiedz.status}: ${(await odpowiedz.text()).slice(0, 500)}`;
}

/** n8n dostaje gotowy email i przekazuje go do skrzynki, np. Gmaila. */
function przezN8n(list: List) {
  return fetch(process.env.N8N_WEBHOOK_URL!, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Bez tego hasła każdy, kto pozna adres, mógłby wysyłać emaile z Twojej skrzynki.
      "X-Riotee-Klucz": process.env.N8N_WEBHOOK_KLUCZ ?? "",
    },
    body: JSON.stringify({
      od: process.env.EMAIL_NADAWCA,
      do: list.adres,
      temat: list.temat,
      html: list.html,
      tekst: list.tekst,
      logo: LOGO_PNG,
    }),
    // n8n odpowiada dopiero po wysłaniu, a to może chwilę potrwać.
    signal: AbortSignal.timeout(30_000),
  });
}

function przezResend(list: List) {
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      // Powtórzona próba nie wyśle tego samego listu dwa razy.
      "Idempotency-Key": list.id,
    },
    body: JSON.stringify({
      from: process.env.EMAIL_NADAWCA || "Riotee <onboarding@resend.dev>",
      to: [list.adres],
      subject: list.temat,
      html: list.html,
      text: list.tekst,
      headers: list.naglowki,
      attachments: [
        {
          filename: "riotee.png",
          content: LOGO_PNG,
          content_type: "image/png",
          content_id: "riotee-logo",
        },
      ],
    }),
    signal: AbortSignal.timeout(10_000),
  });
}
