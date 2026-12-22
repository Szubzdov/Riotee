import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { baza } from "@/db";
import * as schemat from "@/db/schemat";

async function utworz() {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;

  return betterAuth({
    appName: "Riotee",
    // BETTER_AUTH_SECRET i BETTER_AUTH_URL biblioteka czyta sama z pliku .env.local.
    database: drizzleAdapter(await baza(), { provider: "pg", schema: schemat }),
    socialProviders:
      clientId && clientSecret
        ? { google: { clientId, clientSecret, prompt: "select_account" } }
        : {},
    // Hasło ma tylko konto testowe, a ono działa wyłącznie w "npm run dev".
    emailAndPassword: { enabled: process.env.NODE_ENV === "development" },
    // 30 dni bez ponownego logowania.
    session: { expiresIn: 60 * 60 * 24 * 30 },
    telemetry: { enabled: false },
  });
}

type Auth = Awaited<ReturnType<typeof utworz>>;

let gotowe: Promise<Auth> | undefined;

/** Better Auth, tworzone przy pierwszym użyciu, bo potrzebuje otwartej bazy. */
export function auth(): Promise<Auth> {
  gotowe ??= utworz().catch((blad) => {
    gotowe = undefined;
    throw blad;
  });
  return gotowe;
}
