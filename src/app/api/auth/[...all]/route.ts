import { auth } from "@/konto/auth";

/** Wszystkie adresy /api/auth/... obsługuje Better Auth: rejestracja, logowanie, sesja. */
async function obsluz(zadanie: Request) {
  return (await auth()).handler(zadanie);
}

export { obsluz as GET, obsluz as POST };
