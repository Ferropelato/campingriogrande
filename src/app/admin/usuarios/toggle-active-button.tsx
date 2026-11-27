"use client";

import { useState, useTransition } from "react";
import { setUserActive } from "./actions";

export function ToggleActiveButton({
  userId,
  active,
}: {
  userId: string;
  active: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              await setUserActive(userId, !active);
            } catch (err) {
              setError(err instanceof Error ? err.message : "No se pudo.");
            }
          });
        }}
        className={`rounded-md border px-2.5 py-1 text-xs font-semibold disabled:opacity-60 ${
          active
            ? "border-red-200 text-red-600 hover:bg-red-50"
            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
        }`}
      >
        {active ? "Desactivar" : "Activar"}
      </button>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
