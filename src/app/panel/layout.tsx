import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Panel | Riotee",
  robots: { index: false },
};

const STRONY = [
  { adres: "/panel", nazwa: "Zamówienia" },
  { adres: "/panel/emaile", nazwa: "Emaile" },
  { adres: "/panel/newsletter", nazwa: "Newsletter" },
];

/** Tylko menu. Dostępu pilnuje <TylkoAdmin> na każdej stronie panelu. */
export default function UkladPanelu({ children }: LayoutProps<"/panel">) {
  return (
    <main className="mx-auto min-h-[80svh] max-w-[90rem] px-5 pt-28 pb-16 md:px-10 md:pt-40 md:pb-28">
      <nav aria-label="Panel" className="mb-8 flex flex-wrap gap-x-6 gap-y-1 font-bold">
        {STRONY.map(({ adres, nazwa }) => (
          <Link
            key={adres}
            href={adres}
            className="py-2 underline decoration-2 underline-offset-4 hover:text-limonka"
          >
            {nazwa}
          </Link>
        ))}
      </nav>
      {children}
    </main>
  );
}
