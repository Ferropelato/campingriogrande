"use client";

import { useActionState, useEffect, useRef } from "react";
import { createUser, type UserFormState } from "./actions";

const initialState: UserFormState = {};

export function NewUserForm() {
  const [state, formAction, pending] = useActionState(
    createUser,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      formRef.current?.reset();
    }
    wasPending.current = pending;
  }, [pending, state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-5"
    >
      <Field label="Nombre" name="name" className="sm:col-span-2" required />
      <Field label="Email" name="email" type="email" className="sm:col-span-2" required />
      <Field label="Contraseña" name="password" type="password" required />

      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600 sm:col-span-2">
        Rol
        <select
          name="role"
          defaultValue="PROVEEDURIA"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        >
          <option value="PROVEEDURIA">Encargado de proveeduría</option>
          <option value="DUENO">Dueño</option>
        </select>
      </label>

      <div className="flex items-end sm:col-span-6">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Creando…" : "Crear usuario"}
        </button>
      </div>

      {state.error && (
        <p className="sm:col-span-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 text-xs font-semibold text-stone-600 ${className}`}>
      {label}
      <input
        type={type}
        name={name}
        required={required}
        className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
    </label>
  );
}
