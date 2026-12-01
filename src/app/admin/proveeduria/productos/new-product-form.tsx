"use client";

import { useActionState, useRef, useEffect, useState } from "react";
import { createProduct, type ProductFormState } from "./actions";
import { ImagePickerField } from "./image-picker-field";

const initialState: ProductFormState = {};

export function NewProductForm() {
  const [state, formAction, pending] = useActionState(
    createProduct,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);
  const [imageKey, setImageKey] = useState(0);

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      formRef.current?.reset();
      setImageKey((k) => k + 1);
    }
    wasPending.current = pending;
  }, [pending, state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-6"
    >
      <Field label="Nombre" name="name" className="sm:col-span-2" required />
      <Field label="Código de barras" name="barcode" className="sm:col-span-2" />
      <Field label="Unidad" name="unit" defaultValue="unidad" />
      <Field label="Precio ($)" name="price" required />
      <Field label="Stock inicial" name="stock" type="number" defaultValue="0" />
      <div className="sm:col-span-6">
        <ImagePickerField key={imageKey} />
      </div>

      <div className="flex items-end sm:col-span-6">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Agregando…" : "Agregar producto"}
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
  defaultValue,
  required,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 text-xs font-semibold text-stone-600 ${className}`}>
      {label}
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
    </label>
  );
}
