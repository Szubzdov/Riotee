# Riotee

Prototyp sklepu z ubraniami: gotowe wzory i edytor własnych projektów.
Płatności będą tylko testowe.

## Uruchomienie

1. Skopiuj `.env.example` jako `.env.local` i uzupełnij według opisów w środku.
2. Uruchom:

```
npm install
npm run dev
```

Strona działa pod adresem http://localhost:3000.

## Gdzie co jest

- `src/app/page.tsx` układa sekcje strony głównej
- `src/app/globals.css` trzyma kolory i fonty marki
- `src/app/katalog` to katalog, a `src/app/produkt/[slug]` to jeden szablon dla wszystkich produktów
- `src/foto/edytor` to zdjęcia ubrań do edytora: każdy kolor z przodu i z tyłu, a `*-cien.webp` to fałdy na nadruku
- `src/app/koszyk` to strona koszyka, są w niej produkty i własne projekty
- `src/components` zawiera sekcje, logo i rysunki ubrań
- `src/data/produkty.ts` to lista kategorii, produktów i cen
- `src/app/edytor` i `src/components/edytor` to edytor własnych ubrań (canvas, biblioteka Konva)
- `src/app/konto` to logowanie i zapisane projekty, a `src/konto` obsługuje sesję (Better Auth, Google)
- `src/db` to baza danych: `schemat.ts` opisuje tabele, `projekty.ts` ma zapytania
- `src/data/projekt.ts` to rodzaje, kolory i zasady projektu, a `src/data/wzory.ts` gotowe wzory
- `src/data/koszyk.ts` pilnuje koszyka: gość ma go w przeglądarce, zalogowana osoba w bazie (`src/db/koszyk.ts`)
- `src/app/zamowienie` to formularz zamówienia i strona z podziękowaniem, a `src/db/zamowienia.ts` zapisuje zamówienia
- `src/emaile` to treść emaili i wysyłka przez n8n (workflow w `n8n/riotee-emaile.json`) albo Resend, a `src/db/newsletter.ts` pilnuje listy zapisanych
- `src/app/panel` to panel właściciela: zamówienia, podgląd emaili i newsletter. Wchodzą adresy z `ADMIN_EMAILE`

## Baza danych

Na komputerze działa PGlite, czyli PostgreSQL wbudowany w aplikację. Dane leżą w folderze `.baza/`,
a jego usunięcie czyści wszystkie konta i projekty. Na serwerze adres bazy podaje `DATABASE_URL`.

Po zmianie `src/db/schemat.ts` uruchom `npx drizzle-kit generate`. Nowe tabele powstaną same
przy następnym starcie.

## Publikacja na serwerze (Coolify)

1. Dodaj bazę PostgreSQL i skopiuj jej wewnętrzny adres (Postgres URL, internal).
2. Dodaj aplikację z tego repozytorium. Build Pack: `Dockerfile`, port: `3000`.
3. Wpisz zmienne z `.env.example`. Wymagane są `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
   (adres sklepu z `https://`) i `DATABASE_URL`.
4. Ustaw domenę i uruchom. Tabele powstaną same przy pierwszym użyciu bazy.

## Technologie

Next.js, TypeScript, Tailwind CSS, Konva, Better Auth, Drizzle, PostgreSQL.
Fonty Unbounded, Manrope i Anton (licencja OFL).
