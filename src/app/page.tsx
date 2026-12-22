import { Hero } from "@/components/Hero";
import { Kolekcja } from "@/components/Kolekcja";
import { Newsletter } from "@/components/Newsletter";
import { Przymierzalnia } from "@/components/Przymierzalnia";

export default function StronaGlowna() {
  return (
    <main>
      <Hero />
      <Kolekcja />
      <Przymierzalnia />
      <Newsletter />
    </main>
  );
}
