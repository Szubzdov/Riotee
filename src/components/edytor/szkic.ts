import type { Projekt } from "@/data/projekt";

/** Projekt w trakcie pracy, razem z wgranymi plikami. */
export type Szkic = {
  projekt: Projekt;
  nazwa: string;
  /** Id na koncie, jeśli projekt był już zapisany. */
  id: string | null;
  pliki: Record<string, Blob>;
};

/*
 * Szkic trzymamy w IndexedDB, bazie wbudowanej w przeglądarkę. localStorage przyjmuje
 * tylko tekst i ma mały limit, a tu są też zdjęcia. Dzięki temu projekt przetrwa
 * odświeżenie strony i przejście do logowania Google.
 */
const SKLEP = "szkice";
const KLUCZ = "obecny";

function wykonaj<T>(
  tryb: IDBTransactionMode,
  co: (sklep: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((gotowe, blad) => {
    const otwarcie = indexedDB.open("riotee-edytor", 1);
    otwarcie.onupgradeneeded = () => otwarcie.result.createObjectStore(SKLEP);
    otwarcie.onerror = () => blad(otwarcie.error);
    otwarcie.onsuccess = () => {
      const db = otwarcie.result;
      const transakcja = db.transaction(SKLEP, tryb);
      const zadanie = co(transakcja.objectStore(SKLEP));
      transakcja.oncomplete = () => {
        db.close();
        gotowe(zadanie.result);
      };
      transakcja.onabort = () => {
        db.close();
        blad(transakcja.error);
      };
    };
  });
}

export async function wczytajSzkic(): Promise<Szkic | null> {
  try {
    return (await wykonaj("readonly", (s) => s.get(KLUCZ))) ?? null;
  } catch {
    return null;
  }
}

/** Zwraca false, gdy przeglądarka blokuje zapis, np. w trybie prywatnym. */
export async function zapiszSzkic(szkic: Szkic): Promise<boolean> {
  try {
    await wykonaj("readwrite", (s) => s.put(szkic, KLUCZ));
    return true;
  } catch {
    return false;
  }
}

export async function usunSzkic() {
  try {
    await wykonaj("readwrite", (s) => s.delete(KLUCZ));
  } catch {
    // Skoro bazy nie da się otworzyć, to szkicu też w niej nie ma.
  }
}
