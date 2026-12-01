import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { getLang } from "@/lib/i18n";
import { LookupForm } from "./lookup-form";

export default async function MiReservaPage() {
  const lang = await getLang();

  return (
    <>
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-5 py-16">
        <LookupForm lang={lang} />
      </div>
      <SiteFooter />
    </>
  );
}
