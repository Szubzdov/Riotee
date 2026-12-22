import { defineConfig } from "drizzle-kit";

// Po zmianie schematu uruchom: npx drizzle-kit generate
// Powstanie nowy plik SQL w folderze drizzle/, a aplikacja wykona go przy pierwszym użyciu bazy.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schemat.ts",
  out: "./drizzle",
});
