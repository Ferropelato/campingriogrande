import Link from "next/link";
import { getLang } from "@/lib/i18n";

const T = {
  es: { access: "Acceso interno" },
  en: { access: "Staff login" },
};

export async function SiteFooter() {
  const lang = await getLang();
  const t = T[lang];

  return (
    <footer className="bg-stone-900 px-5 py-5 text-center text-sm text-stone-400">
      <p>
        <strong className="text-stone-100">Camping Río Grande</strong> ·
        Villa Yacanto, Calamuchita, Córdoba
      </p>
      <Link
        href="/login"
        className="mt-1 inline-block text-xs text-stone-500 hover:text-stone-300 hover:underline"
      >
        {t.access}
      </Link>
    </footer>
  );
}
