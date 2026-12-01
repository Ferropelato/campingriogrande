"use client";

import { useState } from "react";
import { resizeImageToDataUrl } from "@/lib/resize-image";

export function ImagePickerField({
  initialUrl,
}: {
  initialUrl?: string | null;
}) {
  const [preview, setPreview] = useState<string | null>(initialUrl ?? null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setPreview(dataUrl);
    } catch {
      setError("No se pudo procesar la foto. Probá con otra.");
    }
  }

  return (
    <div className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
      Foto (opcional)
      <input type="hidden" name="image" value={preview ?? ""} readOnly />
      <div className="flex items-center gap-3">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- user-uploaded data URL, next/image can't optimize these
          <img
            src={preview}
            alt="Vista previa"
            className="h-14 w-14 rounded-lg border border-stone-200 object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-dashed border-stone-300 text-stone-300">
            📦
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="text-xs font-normal text-stone-500"
        />
      </div>
      {error && <p className="text-xs font-normal text-red-600">{error}</p>}
    </div>
  );
}
