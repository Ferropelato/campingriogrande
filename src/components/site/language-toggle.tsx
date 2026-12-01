"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLanguage } from "@/app/set-language/actions";
import type { Lang } from "@/lib/i18n";

export function LanguageToggle({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function pick(next: Lang) {
    if (next === lang || pending) return;
    startTransition(async () => {
      await setLanguage(next);
      router.refresh();
    });
  }

  return (
    <div className="flex items-center overflow-hidden rounded-lg border border-stone-300 text-xs font-semibold">
      <button
        onClick={() => pick("es")}
        className={`px-2 py-1.5 ${
          lang === "es" ? "bg-stone-900 text-white" : "text-stone-500 hover:bg-stone-100"
        }`}
      >
        ES
      </button>
      <button
        onClick={() => pick("en")}
        className={`px-2 py-1.5 ${
          lang === "en" ? "bg-stone-900 text-white" : "text-stone-500 hover:bg-stone-100"
        }`}
      >
        EN
      </button>
    </div>
  );
}
