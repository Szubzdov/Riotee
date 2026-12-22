import type { StaticImageData } from "next/image";
import type { KolorUbrania, Rodzaj, Strona } from "@/data/projekt";
import bluzaBialy from "@/foto/edytor/bluza-bialy.jpg";
import bluzaCien from "@/foto/edytor/bluza-cien.webp";
import bluzaCzarny from "@/foto/edytor/bluza-czarny.jpg";
import bluzaGranatowy from "@/foto/edytor/bluza-granatowy.jpg";
import bluzaKremowy from "@/foto/edytor/bluza-kremowy.jpg";
import bluzaLimonka from "@/foto/edytor/bluza-limonka.jpg";
import bluzaSzary from "@/foto/edytor/bluza-szary.jpg";
import bluzaTylBialy from "@/foto/edytor/bluza-tyl-bialy.jpg";
import bluzaTylCien from "@/foto/edytor/bluza-tyl-cien.webp";
import bluzaTylCzarny from "@/foto/edytor/bluza-tyl-czarny.jpg";
import bluzaTylGranatowy from "@/foto/edytor/bluza-tyl-granatowy.jpg";
import bluzaTylKremowy from "@/foto/edytor/bluza-tyl-kremowy.jpg";
import bluzaTylLimonka from "@/foto/edytor/bluza-tyl-limonka.jpg";
import bluzaTylSzary from "@/foto/edytor/bluza-tyl-szary.jpg";
import koszulkaBialy from "@/foto/edytor/koszulka-bialy.jpg";
import koszulkaCien from "@/foto/edytor/koszulka-cien.webp";
import koszulkaCzarny from "@/foto/edytor/koszulka-czarny.jpg";
import koszulkaGranatowy from "@/foto/edytor/koszulka-granatowy.jpg";
import koszulkaKremowy from "@/foto/edytor/koszulka-kremowy.jpg";
import koszulkaLimonka from "@/foto/edytor/koszulka-limonka.jpg";
import koszulkaSzary from "@/foto/edytor/koszulka-szary.jpg";
import koszulkaTylBialy from "@/foto/edytor/koszulka-tyl-bialy.jpg";
import koszulkaTylCien from "@/foto/edytor/koszulka-tyl-cien.webp";
import koszulkaTylCzarny from "@/foto/edytor/koszulka-tyl-czarny.jpg";
import koszulkaTylGranatowy from "@/foto/edytor/koszulka-tyl-granatowy.jpg";
import koszulkaTylKremowy from "@/foto/edytor/koszulka-tyl-kremowy.jpg";
import koszulkaTylLimonka from "@/foto/edytor/koszulka-tyl-limonka.jpg";
import koszulkaTylSzary from "@/foto/edytor/koszulka-tyl-szary.jpg";

type Zdjecie = Record<KolorUbrania, StaticImageData> & {
  /** Same cienie fałd na przezroczystym tle. Kładziemy je na nadruku, żeby leżał na materiale. */
  cien: StaticImageData;
};

export const ZDJECIA: Record<Rodzaj, Record<Strona, Zdjecie>> = {
  koszulka: {
    przod: {
      czarny: koszulkaCzarny,
      bialy: koszulkaBialy,
      kremowy: koszulkaKremowy,
      szary: koszulkaSzary,
      limonka: koszulkaLimonka,
      granatowy: koszulkaGranatowy,
      cien: koszulkaCien,
    },
    tyl: {
      czarny: koszulkaTylCzarny,
      bialy: koszulkaTylBialy,
      kremowy: koszulkaTylKremowy,
      szary: koszulkaTylSzary,
      limonka: koszulkaTylLimonka,
      granatowy: koszulkaTylGranatowy,
      cien: koszulkaTylCien,
    },
  },
  bluza: {
    przod: {
      czarny: bluzaCzarny,
      bialy: bluzaBialy,
      kremowy: bluzaKremowy,
      szary: bluzaSzary,
      limonka: bluzaLimonka,
      granatowy: bluzaGranatowy,
      cien: bluzaCien,
    },
    tyl: {
      czarny: bluzaTylCzarny,
      bialy: bluzaTylBialy,
      kremowy: bluzaTylKremowy,
      szary: bluzaTylSzary,
      limonka: bluzaTylLimonka,
      granatowy: bluzaTylGranatowy,
      cien: bluzaTylCien,
    },
  },
};
