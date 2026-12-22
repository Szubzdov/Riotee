import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Projekt } from "@/data/projekt";
import type { StatusZamowienia } from "@/data/zamowienie";

const czas = (nazwa: string) => timestamp(nazwa, { withTimezone: true });

/** Plik zapisany wprost w bazie. */
const plik = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => "bytea",
});

/* Cztery tabele niżej należą do Better Auth. Angielskie nazwy pól są wymagane przez bibliotekę. */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: czas("created_at").notNull().defaultNow(),
  updatedAt: czas("updated_at").notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: czas("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: czas("created_at").notNull().defaultNow(),
    updatedAt: czas("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id").on(t.userId)],
);

/** Sposób logowania. Tu leży hasło, ale tylko jako skrót, z którego nie da się go odczytać. */
export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: czas("access_token_expires_at"),
    refreshTokenExpiresAt: czas("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: czas("created_at").notNull().defaultNow(),
    updatedAt: czas("updated_at").notNull().defaultNow(),
  },
  (t) => [index("account_user_id").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: czas("expires_at").notNull(),
  createdAt: czas("created_at").notNull().defaultNow(),
  updatedAt: czas("updated_at").notNull().defaultNow(),
});

/* Tabele sklepu */

/** Ubranie zaprojektowane przez klienta w edytorze. */
export const projekt = pgTable(
  "projekt",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    nazwa: text("nazwa").notNull(),
    /** Rodzaj, kolor, rozmiar i lista elementów nadruku. */
    dane: jsonb("dane").$type<Projekt>().notNull(),
    /** Mały podgląd JPG na listę projektów. */
    miniatura: plik("miniatura").notNull(),
    utworzono: czas("utworzono").notNull().defaultNow(),
    zmieniono: czas("zmieniono").notNull().defaultNow(),
  },
  (t) => [index("projekt_user_id").on(t.userId)],
);

/** Grafika wgrana przez klienta do projektu. */
export const grafika = pgTable(
  "grafika",
  {
    id: text("id").notNull(),
    projektId: text("projekt_id")
      .notNull()
      .references(() => projekt.id, { onDelete: "cascade" }),
    typ: text("typ").notNull(),
    bajty: integer("bajty").notNull(),
    dane: plik("dane").notNull(),
  },
  // Kopia projektu może mieć grafikę o tym samym id, więc klucz to para.
  (t) => [primaryKey({ columns: [t.projektId, t.id] })],
);

/**
 * Jeden produkt w jednym rozmiarze w koszyku danej osoby. Ceny tu nie ma: dla produktów jest
 * w produkty.ts, a dla własnych projektów w projekt.ts.
 */
export const pozycjaKoszyka = pgTable(
  "pozycja_koszyka",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    rozmiar: text("rozmiar").notNull(),
    ilosc: integer("ilosc").notNull(),
    /** Tylko dla własnych projektów. Usunięcie projektu usuwa go też z koszyka. */
    projektId: text("projekt_id").references(() => projekt.id, { onDelete: "cascade" }),
    dodano: czas("dodano").notNull().defaultNow(),
  },
  // Klucz pilnuje, żeby ten sam produkt w tym samym rozmiarze był w koszyku tylko raz.
  (t) => [primaryKey({ columns: [t.userId, t.slug, t.rozmiar] })],
);

/** Zamówienie testowe. Danych nie bierzemy z koszyka ani z konta, bo te mogą się później zmienić. */
export const zamowienie = pgTable(
  "zamowienie",
  {
    /** Losowe, więc adresu strony z podziękowaniem nie da się zgadnąć. */
    id: text("id").primaryKey(),
    numer: integer("numer").notNull().unique().generatedAlwaysAsIdentity({ startWith: 1001 }),
    /** Jeden na wypełniony formularz. Drugie kliknięcie nie utworzy drugiego zamówienia. */
    klucz: text("klucz").notNull().unique(),
    /** Puste, gdy zamówił gość albo gdy konto zostało usunięte. */
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    status: text("status").$type<StatusZamowienia>().notNull().default("nowe"),
    email: text("email").notNull(),
    imie: text("imie").notNull(),
    telefon: text("telefon").notNull(),
    ulica: text("ulica").notNull(),
    kod: text("kod").notNull(),
    miasto: text("miasto").notNull(),
    uwagi: text("uwagi").notNull(),
    /** W groszach, razem z dostawą. */
    suma: integer("suma").notNull(),
    utworzono: czas("utworzono").notNull().defaultNow(),
  },
  (t) => [index("zamowienie_utworzono").on(t.utworzono), index("zamowienie_email").on(t.email)],
);

/** Nazwa, cena i projekt są tu skopiowane, żeby późniejsza zmiana w sklepie nie zmieniła zamówienia. */
export const pozycjaZamowienia = pgTable(
  "pozycja_zamowienia",
  {
    id: text("id").primaryKey(),
    zamowienieId: text("zamowienie_id")
      .notNull()
      .references(() => zamowienie.id, { onDelete: "cascade" }),
    kolejnosc: integer("kolejnosc").notNull(),
    slug: text("slug").notNull(),
    nazwa: text("nazwa").notNull(),
    typ: text("typ").notNull(),
    rozmiar: text("rozmiar").notNull(),
    ilosc: integer("ilosc").notNull(),
    cena: integer("cena").notNull(),
    /** Tylko dla własnych projektów. */
    projekt: jsonb("projekt").$type<Projekt>(),
    miniatura: plik("miniatura"),
  },
  (t) => [index("pozycja_zamowienia_zamowienie_id").on(t.zamowienieId)],
);

/** Kopia grafik klienta. Bez niej po usunięciu projektu nie byłoby czego drukować. */
export const grafikaZamowienia = pgTable(
  "grafika_zamowienia",
  {
    pozycjaId: text("pozycja_id")
      .notNull()
      .references(() => pozycjaZamowienia.id, { onDelete: "cascade" }),
    id: text("id").notNull(),
    typ: text("typ").notNull(),
    dane: plik("dane").notNull(),
  },
  (t) => [primaryKey({ columns: [t.pozycjaId, t.id] })],
);

/** Każdy email najpierw trafia tutaj, a dopiero potem do Resend. Dzięki temu żaden nie zginie. */
export const email = pgTable(
  "email",
  {
    id: text("id").primaryKey(),
    rodzaj: text("rodzaj").$type<"zamowienie" | "newsletter-link" | "newsletter-powitanie">().notNull(),
    adres: text("adres").notNull(),
    temat: text("temat").notNull(),
    html: text("html").notNull(),
    tekst: text("tekst").notNull(),
    /** Dodatkowe nagłówki, np. przycisk wypisania w Gmailu. */
    naglowki: jsonb("naglowki").$type<Record<string, string>>().notNull().default({}),
    stan: text("stan").$type<"czeka" | "wyslany" | "blad">().notNull().default("czeka"),
    blad: text("blad"),
    utworzono: czas("utworzono").notNull().defaultNow(),
    wyslano: czas("wyslano"),
  },
  (t) => [index("email_utworzono").on(t.utworzono)],
);

export const subskrybent = pgTable("subskrybent", {
  email: text("email").primaryKey(),
  /** "czeka" oznacza, że nikt jeszcze nie kliknął linku z emaila. */
  stan: text("stan").$type<"czeka" | "zapisany" | "wypisany">().notNull().default("czeka"),
  /** Tajna część linków do potwierdzenia i wypisania. */
  token: text("token").notNull().unique(),
  linkWyslano: czas("link_wyslano").notNull().defaultNow(),
  potwierdzono: czas("potwierdzono"),
  wypisano: czas("wypisano"),
});
