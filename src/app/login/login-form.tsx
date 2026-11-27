"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        Email
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          defaultValue="dueno@campingriogrande.com"
          className="rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        Contraseña
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className="rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
      >
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
      <p className="text-center text-xs text-stone-400">
        Usuario de prueba precargado — contraseña: <code>camping123</code>
      </p>
    </form>
  );
}
