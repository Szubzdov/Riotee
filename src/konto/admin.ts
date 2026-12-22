import "server-only";
import { zalogowany } from "./sesja";

/** Kto może wejść do panelu: adresy z ADMIN_EMAILE, a w "npm run dev" także konto testowe. */
export async function czyAdmin(): Promise<boolean> {
  const osoba = await zalogowany();
  if (!osoba) return false;
  const adresy = (process.env.ADMIN_EMAILE ?? "")
    .split(",")
    .map((adres) => adres.trim().toLowerCase())
    .filter(Boolean);
  if (process.env.NODE_ENV === "development") adresy.push("test@example.com");
  return adresy.includes(osoba.email.toLowerCase());
}
