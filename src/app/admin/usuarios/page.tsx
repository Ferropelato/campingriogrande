import { prisma } from "@/lib/prisma";
import { NewUserForm } from "./new-user-form";
import { ResetPasswordForm } from "./reset-password-form";
import { ToggleActiveButton } from "./toggle-active-button";

const ROLE_LABEL: Record<string, string> = {
  DUENO: "Dueño",
  PROVEEDURIA: "Encargado de proveeduría",
};

export default async function UsuariosPage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Usuarios
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Cada persona que atiende la proveeduría o las reservas debería
          tener su propio usuario, así se sabe quién hizo cada venta y cada
          uno maneja su propia caja.
        </p>
      </div>

      <NewUserForm />

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((u) => (
              <tr key={u.id} className={u.active ? "" : "opacity-50"}>
                <td className="px-4 py-3 font-medium text-stone-800">
                  {u.name}
                </td>
                <td className="px-4 py-3 text-stone-500">{u.email}</td>
                <td className="px-4 py-3 text-stone-600">
                  {ROLE_LABEL[u.role] ?? u.role}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      u.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-200 text-stone-500"
                    }`}
                  >
                    {u.active ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <ResetPasswordForm userId={u.id} />
                    <ToggleActiveButton userId={u.id} active={u.active} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-stone-700">
          Copia de seguridad
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          Bajá un archivo con todos los datos cargados (productos, ventas,
          reservas, gastos, usuarios) por las dudas.
        </p>
        <a
          href="/admin/backup"
          className="mt-3 inline-block rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          Descargar copia de seguridad
        </a>
      </div>
    </div>
  );
}
