import type { Metadata } from "next";
import { Katalog } from "@/components/Katalog";

export const metadata: Metadata = {
  title: "Cała kolekcja | Riotee",
  description: "Koszulki, dresy, spodenki, czapki i buty Riotee.",
};

export default function StronaKatalogu() {
  return <Katalog />;
}
