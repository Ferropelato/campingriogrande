import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, destroySession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasAvailability } from "@/lib/availability";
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

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user || !user.active) {
    await destroySession();
    redirect("/login");
  }

  const [pendingWebCount, lowStockCount, pendingAlerts] = await Promise.all([
    prisma.reservation.count({ where: { status: "PENDIENTE", source: "WEB" } }),
    prisma.product.count({ where: { active: true, stock: { lte: 10 } } }),
    prisma.availabilityAlert.findMany({
      where: { notifiedAt: null },
      select: { lodgingType: true, checkIn: true, checkOut: true },
    }),
  ]);

  const readyAlertsFlags = await Promise.all(
    pendingAlerts.map((a) => hasAvailability(a.lodgingType, a.checkIn, a.checkOut))
  );
  const readyAlertsCount = readyAlertsFlags.filter(Boolean).length;

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white print:hidden">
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
            <AdminNav
              role={user.role}
              badges={{
                "/admin/reservas": pendingWebCount + readyAlertsCount,
                "/admin/proveeduria/productos": lowStockCount,
              }}
            />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/cuenta"
              className="text-right leading-tight hover:opacity-70"
            >
              <p className="text-sm font-semibold text-stone-800">
                {user.name}
              </p>
              <p className="text-xs text-stone-400">
                {ROLE_LABEL[user.role] ?? user.role}
              </p>
            </Link>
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
