"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { $Enums } from "@/generated/prisma/client";

const LINKS = [
  { href: "/admin", label: "Dashboard", exact: true, roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/proveeduria/pos", label: "Punto de venta", roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/proveeduria/ventas", label: "Ventas", roles: ["DUENO", "PROVEEDURIA"] },
  { href: "/admin/proveeduria/productos", label: "Productos y stock", roles: ["DUENO"] },
  { href: "/admin/reservas", label: "Reservas", roles: ["DUENO", "PROVEEDURIA"] },
];

const SOON = [{ label: "Finanzas" }];

export function AdminNav({ role }: { role: $Enums.Role }) {
  const pathname = usePathname();
  const links = LINKS.filter((link) => link.roles.includes(role));

  return (
    <nav className="flex flex-wrap items-center gap-1.5">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              active
                ? "bg-stone-900 text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
      {SOON.map((item) => (
        <span
          key={item.label}
          title="Disponible en una próxima etapa"
          className="cursor-not-allowed rounded-full px-3.5 py-1.5 text-sm font-semibold text-stone-300"
        >
          {item.label}
        </span>
      ))}
    </nav>
  );
}
