import "server-only";
import { headers } from "next/headers";
import { auth } from "./auth";

export type Osoba = { id: string; email: string };

/**
 * Zalogowana osoba albo null. Do użycia na serwerze: w route.ts i w komponentach
 * serwerowych (tam wewnątrz <Suspense>, bo odpowiedź zależy od ciasteczka).
 */
export async function zalogowany(): Promise<Osoba | null> {
  const naglowki = await headers();
  const sesja = await (await auth()).api.getSession({ headers: naglowki });
  return sesja ? { id: sesja.user.id, email: sesja.user.email } : null;
}
