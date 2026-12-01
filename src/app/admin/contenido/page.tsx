import { prisma } from "@/lib/prisma";
import { ContentForm } from "./content-form";

export default async function ContenidoPage() {
  const info = await prisma.siteInfo.findFirst();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Contenido de la web
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Esto se muestra en la página pública, en la sección &quot;Antes de
          venir&quot;. Un ítem por línea.
        </p>
      </div>
      <ContentForm
        facilities={(info?.facilities ?? []).join("\n")}
        allowed={(info?.allowed ?? []).join("\n")}
        prohibited={(info?.prohibited ?? []).join("\n")}
        bring={(info?.bring ?? []).join("\n")}
      />
    </div>
  );
}
