import Link from "next/link";

const LINKS = [
  { href: "#alojamiento", label: "Alojamiento" },
  { href: "#servicios", label: "Servicios" },
  { href: "#galeria", label: "Galería" },
  { href: "#contacto", label: "Contacto" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5 font-serif text-xl font-semibold text-stone-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-base text-white">
            🏕
          </span>
          Río Grande
        </Link>
        <nav className="ml-2 hidden gap-6 text-sm font-semibold text-stone-600 sm:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-stone-900">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a
            href="#contacto"
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Reservar
          </a>
          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100"
            title="Panel interno del camping"
          >
            <span aria-hidden>🔒</span>
            <span className="hidden sm:inline">Panel interno</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
