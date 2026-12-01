"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { $Enums } from "@prisma/client";

const LINKS = [
  { href: "/admin", label: "Dashboard", exact: true, roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/proveeduria/pos", label: "Punto de venta", roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/proveeduria/ventas", label: "Ventas", roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/proveeduria/productos", label: "Productos y stock", roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/reservas", label: "Reservas", roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/finanzas", label: "Finanzas", roles: ["DUENO"] },
  { href: "/admin/reportes", label: "Reportes", roles: ["DUENO"] },
  { href: "/admin/tarifas", label: "Tarifas", roles: ["DUENO"] },
  { href: "/admin/contenido", label: "Contenido web", roles: ["DUENO"] },
  { href: "/admin/usuarios", label: "Usuarios", roles: ["DUENO"] },
];

export function AdminNav({
  role,
  badges,
}: {
  role: $Enums.Role;
  badges?: Record<string, number>;
}) {
  const pathname = usePathname();
  const links = LINKS.filter((link) => link.roles.includes(role));

  return (
    <nav className="flex flex-wrap items-center gap-1.5">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        const badge = badges?.[link.href] ?? 0;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              active
                ? "bg-stone-900 text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            {link.label}
            {badge > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white">
                {badge > 9 ? "9+" : badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
