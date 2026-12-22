const format = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
  // Serwer może stać w innej strefie niż sklep.
  timeZone: "Europe/Warsaw",
});

export const pokazCzas = (czas: Date) => format.format(czas);
