import { prisma } from "@/lib/prisma";
import type { Lang } from "@/lib/i18n";

const T = {
  es: {
    eyebrow: "Antes de venir",
    title: "Lo que tenés que saber",
    facilities: "Qué tiene el lugar",
    bring: "Qué traer",
    allowed: "Se puede",
    prohibited: "No se puede",
  },
  en: {
    eyebrow: "Before you come",
    title: "Good to know",
    facilities: "What the place has",
    bring: "What to bring",
    allowed: "Allowed",
    prohibited: "Not allowed",
  },
};

export async function BeforeYouCome({ lang = "es" }: { lang?: Lang }) {
  const info = await prisma.siteInfo.findFirst();
  const t = T[lang];

  const hasContent =
    info &&
    (info.facilities.length > 0 ||
      info.bring.length > 0 ||
      info.allowed.length > 0 ||
      info.prohibited.length > 0);

  if (!hasContent) return null;

  return (
    <section id="antes-de-venir" className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto mb-9 max-w-xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            {t.eyebrow}
          </span>
          <h2 className="mt-1 text-balance font-serif text-3xl font-semibold">{t.title}</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <InfoCard title={t.facilities} items={info!.facilities} icon="🏕" />
          <InfoCard title={t.bring} items={info!.bring} icon="🎒" />
          <InfoCard title={t.allowed} items={info!.allowed} icon="✅" itemClass="text-emerald-700" />
          <InfoCard title={t.prohibited} items={info!.prohibited} icon="🚫" itemClass="text-red-600" />
        </div>
      </div>
    </section>
  );
}

function InfoCard({
  title,
  items,
  icon,
  itemClass = "text-stone-600",
}: {
  title: string;
  items: string[];
  icon: string;
  itemClass?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-800">
        <span aria-hidden>{icon}</span> {title}
      </h3>
      <ul className="flex flex-col gap-1.5 text-sm">
        {items.map((item, i) => (
          <li key={i} className={itemClass}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
