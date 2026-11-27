import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ChangePasswordForm } from "./change-password-form";

const ROLE_LABEL: Record<string, string> = {
  DUENO: "Dueño",
  PROVEEDURIA: "Encargado de proveeduría",
};

export default async function CuentaPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex max-w-md flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Mi cuenta
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {session.name} · {ROLE_LABEL[session.role] ?? session.role}
        </p>
      </div>
      <ChangePasswordForm />
    </div>
  );
}
