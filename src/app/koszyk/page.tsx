import type { Metadata } from "next";
import { StronaKoszyka } from "@/components/StronaKoszyka";

export const metadata: Metadata = {
  title: "Koszyk | Riotee",
  robots: { index: false },
};

export default function Koszyk() {
  return <StronaKoszyka />;
}
