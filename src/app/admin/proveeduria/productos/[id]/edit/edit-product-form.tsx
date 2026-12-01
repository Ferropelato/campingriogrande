"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updateProduct, type ProductFormState } from "../../actions";
import { ImagePickerField } from "../../image-picker-field";

const initialState: ProductFormState = {};

type Product = {
  id: string;
  name: string;
  barcode: string;
  unit: string;
  price: string;
  stock: number;
  active: boolean;
  imageUrl: string | null;
};

export function EditProductForm({ product }: { product: Product }) {
  const [state, formAction, pending] = useActionState(
    updateProduct,
    initialState
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-6"
    >
      <input type="hidden" name="id" value={product.id} />

      <Field label="Nombre" name="name" defaultValue={product.name} required />
      <Field
        label="Código de barras"
        name="barcode"
        defaultValue={product.barcode}
      />
      <div className="grid grid-cols-3 gap-3">
        <Field label="Unidad" name="unit" defaultValue={product.unit} />
        <Field label="Precio ($)" name="price" defaultValue={product.price} required />
        <Field
          label="Stock"
          name="stock"
          type="number"
          defaultValue={String(product.stock)}
        />
      </div>

      <ImagePickerField initialUrl={product.imageUrl} />

      <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
        <input
          type="checkbox"
          name="active"
          defaultChecked={product.active}
          className="h-4 w-4 rounded border-stone-300"
        />
        Producto activo (visible en el punto de venta)
      </label>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
        <Link
          href="/admin/proveeduria/productos"
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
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
