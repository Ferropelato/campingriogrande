import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminNav } from "./nav";
import { logout } from "./actions";

const ROLE_LABEL: Record<string, string> = {
  DUENO: "Dueño",
  PROVEEDURIA: "Encargado de proveeduría",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-base text-white">
              🏕
            </div>
            <div className="leading-tight">
              <p className="font-serif text-[15px] font-semibold text-stone-900">
                Río Grande
              </p>
              <p className="text-[11px] uppercase tracking-wide text-stone-400">
                Panel interno
              </p>
            </div>
          </div>

          <div className="flex-1">
            <AdminNav role={session.role} />
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-stone-800">
                {session.name}
              </p>
              <p className="text-xs text-stone-400">
                {ROLE_LABEL[session.role] ?? session.role}
              </p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-semibold text-stone-600 hover:bg-stone-100"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-7">{children}</main>
    </div>
  );
}
