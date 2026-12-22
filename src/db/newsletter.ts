import "server-only";
import { and, desc, eq, lt, ne } from "drizzle-orm";
import { emailPowitalny, emailZLinkiem } from "@/emaile/newsletter";
import { baza } from ".";
import { email, subskrybent } from "./schemat";

const PRZERWA = 5 * 60 * 1000;

/**
 * Dopisuje adres i przygotowuje email z linkiem. Zwraca id emaila albo null, gdy adres jest
 * już zapisany lub dostał link przed chwilą. Inaczej ktoś mógłby zasypać cudzą skrzynkę.
 */
export async function zapiszAdres(adres: string): Promise<string | null> {
  const db = await baza();
  const token = crypto.randomUUID();
  const teraz = new Date();
  return db.transaction(async (tx) => {
    const zmienione = await tx
      .insert(subskrybent)
      .values({ email: adres, token, linkWyslano: teraz })
      .onConflictDoUpdate({
        target: subskrybent.email,
        set: { stan: "czeka", token, linkWyslano: teraz },
        setWhere: and(
          ne(subskrybent.stan, "zapisany"),
          lt(subskrybent.linkWyslano, new Date(teraz.getTime() - PRZERWA)),
        ),
      })
      .returning({ email: subskrybent.email });
    if (zmienione.length === 0) return null;
    const id = crypto.randomUUID();
    await tx.insert(email).values({ id, rodzaj: "newsletter-link", adres, ...emailZLinkiem(token) });
    return id;
  });
}

/** Zwraca, czy link był dobry, i id powitania, jeśli trzeba je wysłać. */
export async function potwierdzAdres(token: string) {
  const db = await baza();
  return db.transaction(async (tx) => {
    const [nowy] = await tx
      .update(subskrybent)
      .set({ stan: "zapisany", potwierdzono: new Date(), wypisano: null })
      .where(and(eq(subskrybent.token, token), eq(subskrybent.stan, "czeka")))
      .returning({ adres: subskrybent.email });
    if (nowy) {
      const emailId = crypto.randomUUID();
      await tx.insert(email).values({
        id: emailId,
        rodzaj: "newsletter-powitanie",
        adres: nowy.adres,
        ...emailPowitalny(token),
      });
      return { udane: true, emailId };
    }
    // Drugie kliknięcie w ten sam link też kończy się dobrze, ale bez drugiego powitania.
    const zapisani = await tx
      .select({ stan: subskrybent.stan })
      .from(subskrybent)
      .where(and(eq(subskrybent.token, token), eq(subskrybent.stan, "zapisany")));
    return { udane: zapisani.length > 0, emailId: null };
  });
}

/** Zwraca false, gdy nie ma takiego linku. */
export async function wypiszAdres(token: string) {
  const db = await baza();
  const zmienione = await db
    .update(subskrybent)
    .set({ stan: "wypisany", wypisano: new Date() })
    .where(eq(subskrybent.token, token))
    .returning({ email: subskrybent.email });
  return zmienione.length > 0;
}

export async function listaSubskrybentow() {
  const db = await baza();
  return db
    .select({
      email: subskrybent.email,
      stan: subskrybent.stan,
      potwierdzono: subskrybent.potwierdzono,
      linkWyslano: subskrybent.linkWyslano,
    })
    .from(subskrybent)
    .orderBy(desc(subskrybent.linkWyslano));
}
