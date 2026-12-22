import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Nie twórz pliku AGENTS.md przy starcie serwera.
  agentRules: false,
  experimental: { agentUpgrade: false },
  cacheComponents: true,
  partialPrefetching: true,
  // Ta paczka wczytuje własne pliki WASM, więc Next.js ma jej nie przerabiać.
  serverExternalPackages: ["@electric-sql/pglite"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
