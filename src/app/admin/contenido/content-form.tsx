"use client";

import { useActionState } from "react";
import { updateSiteInfo, type ContentFormState } from "./actions";

const initialState: ContentFormState = {};

type Props = {
  facilities: string;
  allowed: string;
  prohibited: string;
  bring: string;
};

export function ContentForm({ facilities, allowed, prohibited, bring }: Props) {
  const [state, formAction, pending] = useActionState(updateSiteInfo, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Qué tiene el lugar"
          name="facilities"
          defaultValue={facilities}
          placeholder="Un ítem por línea, ej: Pileta"
        />
        <Field
          label="Qué traer"
          name="bring"
          defaultValue={bring}
          placeholder="Un ítem por línea, ej: Repelente"
        />
        <Field
          label="Se puede"
          name="allowed"
          defaultValue={allowed}
          placeholder="Un ítem por línea, ej: Perros pequeños con correa"
        />
        <Field
          label="No se puede"
          name="prohibited"
          defaultValue={prohibited}
          placeholder="Un ítem por línea, ej: Hacer fuego fuera de los fogones"
        />
      </div>

      {state.ok && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Guardado. Ya se actualizó en la web.
        </p>
      )}
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue: string;
  placeholder: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
      {label}
      <textarea
        name={name}
        rows={6}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
    </label>
  );
}
