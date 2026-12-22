import "server-only";
import { mkdir } from "node:fs/promises";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schemat from "./schemat";

export type Baza = NodePgDatabase<typeof schemat>;

// W trybie dev moduły wczytują się wielokrotnie, a połączenie ma być jedno.
const pamiec = globalThis as unknown as {
  rioteeBaza?: Promise<Baza>;
  rioteeMigracje?: Promise<void>;
};

let gotowa: Promise<Baza> | undefined;

/** Połączenie z bazą. Otwiera się dopiero przy pierwszym użyciu. */
export function baza(): Promise<Baza> {
  gotowa ??= przygotuj().catch((blad) => {
    // Po nieudanej próbie następna zaczyna od nowa.
    gotowa = undefined;
    throw blad;
  });
  return gotowa;
}

async function przygotuj(): Promise<Baza> {
  pamiec.rioteeBaza ??= polacz().catch((blad) => {
    pamiec.rioteeBaza = undefined;
    throw blad;
  });
  const db = await pamiec.rioteeBaza;
  // Po zmianie kodu w trybie dev połączenie jest stare, ale brakujące tabele i tak powstaną.
  // Migracje idą po kolei, żeby dwie strony nie tworzyły tej samej tabeli naraz.
  const poprzednie = pamiec.rioteeMigracje ?? Promise.resolve();
  pamiec.rioteeMigracje = poprzednie.catch(() => {}).then(() => migruj(db));
  await pamiec.rioteeMigracje;
  return db;
}

async function polacz(): Promise<Baza> {
  // Na serwerze: prawdziwy PostgreSQL.
  const adres = process.env.DATABASE_URL;
  if (adres) {
    const { drizzle } = await import("drizzle-orm/node-postgres");
    return drizzle(adres, { schema: schemat });
  }

  if (process.env.NODE_ENV === "production" && !process.env.BAZA_LOKALNA) {
    throw new Error("Brakuje zmiennej DATABASE_URL z adresem bazy PostgreSQL.");
  }

  // Na komputerze: PGlite, czyli PostgreSQL działający w samym Node.js. Dane leżą w .baza/.
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  await mkdir(".baza", { recursive: true });
  // Oba sterowniki mają te same zapytania, różni je tylko sposób połączenia.
  return drizzle(new PGlite(".baza/dane"), { schema: schemat }) as unknown as Baza;
}

/** Tworzy tabele, których jeszcze nie ma. Wykonane wcześniej migracje pomija. */
async function migruj(db: Baza) {
  const ustawienia = { migrationsFolder: "drizzle" };
  if (process.env.DATABASE_URL) {
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    await migrate(db, ustawienia);
  } else {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(db as unknown as Parameters<typeof migrate>[0], ustawienia);
  }
}
