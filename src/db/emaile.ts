import "server-only";
import { desc, eq } from "drizzle-orm";
import { baza } from ".";
import { email } from "./schemat";

/* Tylko dla panelu. Kto może tu zajrzeć, sprawdza src/konto/admin.ts. */

export async function listaEmaili() {
  const db = await baza();
  return db
    .select({
      id: email.id,
      adres: email.adres,
      temat: email.temat,
      stan: email.stan,
      utworzono: email.utworzono,
    })
    .from(email)
    .orderBy(desc(email.utworzono))
    .limit(200);
}

export async function pobierzEmail(id: string) {
  const db = await baza();
  const [wynik] = await db.select().from(email).where(eq(email.id, id));
  return wynik ?? null;
}
