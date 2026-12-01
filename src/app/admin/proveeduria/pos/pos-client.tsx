"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";
import { charge, type SaleReceipt } from "./actions";
import type { $Enums } from "@prisma/client";

type Product = {
  id: string;
  name: string;
  barcode: string | null;
  unit: string;
  priceCents: number;
  stock: number;
  imageUrl: string | null;
};

const PAYMENT_LABEL: Record<$Enums.PaymentMethod, string> = {
  EFECTIVO: "Efectivo",
  TARJETA_QR: "Tarjeta / QR",
  A_CUENTA: "A la parcela/cabaña",
};

export function PosClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [scanValue, setScanValue] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [payment, setPayment] = useState<$Enums.PaymentMethod>("EFECTIVO");
  const [ticket, setTicket] = useState<SaleReceipt | undefined>(undefined);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const byBarcode = useMemo(
    () => new Map(products.filter((p) => p.barcode).map((p) => [p.barcode as string, p])),
    [products]
  );

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  function addToCart(product: Product) {
    const inCart = cart[product.id] ?? 0;
    if (inCart + 1 > product.stock) {
      showToast(`"${product.name}": no queda más stock.`);
      return;
    }
    setCart((c) => ({ ...c, [product.id]: inCart + 1 }));
    showToast(`Agregado: ${product.name}`);
  }

  function handleScan(code: string) {
    const trimmed = code.trim();
    if (!trimmed) return;
    const product = byBarcode.get(trimmed);
    if (!product) {
      showToast(`Código "${trimmed}" no encontrado.`);
      return;
    }
    addToCart(product);
  }

  function setQty(productId: string, qty: number) {
    const product = byId.get(productId);
    if (!product) return;
    const clamped = Math.max(0, Math.min(qty, product.stock));
    setCart((c) => {
      const next = { ...c };
      if (clamped <= 0) delete next[productId];
      else next[productId] = clamped;
      return next;
    });
  }

  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ product: byId.get(id), qty }))
    .filter((l): l is { product: Product; qty: number } => Boolean(l.product));
  const total = lines.reduce((sum, l) => sum + l.product.priceCents * l.qty, 0);

  function handleCharge() {
    if (lines.length === 0) {
      showToast("Escaneá al menos un producto antes de cobrar.");
      return;
    }
    startTransition(async () => {
      const result = await charge(
        lines.map((l) => ({ productId: l.product.id, quantity: l.qty })),
        payment
      );
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      setTicket(result.sale);
      setCart({});
      router.refresh();
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="font-semibold text-stone-800">Punto de venta</h2>
        <p className="mb-4 text-sm text-stone-500">
          Escaneá o escribí un código de barras y presioná Enter.
        </p>

        <div className="mb-3 flex gap-2">
          <input
            ref={inputRef}
            autoFocus
            value={scanValue}
            onChange={(e) => setScanValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleScan(scanValue);
                setScanValue("");
              }
            }}
            placeholder="Escaneá o escribí un código de barras…"
            className="flex-1 rounded-lg border border-stone-300 px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
          <button
            onClick={() => {
              handleScan(scanValue);
              setScanValue("");
              inputRef.current?.focus();
            }}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Agregar
          </button>
        </div>

        <div className="mb-3 flex max-h-80 flex-col divide-y divide-stone-100 overflow-auto">
          {lines.length === 0 && (
            <p className="py-8 text-center text-sm text-stone-400">
              Sin productos escaneados todavía.
            </p>
          )}
          {lines.map(({ product, qty }) => (
            <div key={product.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-stone-800">
                  {product.name}
                </p>
                <p className="text-xs text-stone-400">
                  {formatMoney(product.priceCents)} / {product.unit}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setQty(product.id, qty - 1)}
                  className="h-7 w-7 rounded-full border border-stone-300 text-sm font-bold"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  onClick={() => setQty(product.id, qty + 1)}
                  className="h-7 w-7 rounded-full border border-stone-300 text-sm font-bold"
                >
                  +
                </button>
              </div>
              <p className="w-20 shrink-0 text-right text-sm font-semibold tabular-nums">
                {formatMoney(product.priceCents * qty)}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-stone-200 pt-4">
          <div className="mb-3 flex items-center justify-between text-lg font-bold tabular-nums">
            <span>Total</span>
            <span>{formatMoney(total)}</span>
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(Object.keys(PAYMENT_LABEL) as $Enums.PaymentMethod[]).map((m) => (
              <button
                key={m}
                onClick={() => setPayment(m)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
                  payment === m
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-stone-300 text-stone-600"
                }`}
              >
                {PAYMENT_LABEL[m]}
              </button>
            ))}
          </div>
          <button
            onClick={handleCharge}
            disabled={pending}
            className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {pending ? "Procesando…" : "Cobrar e imprimir ticket"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="mb-3 font-semibold text-stone-800">Catálogo disponible</h2>
        <div className="grid max-h-[32rem] grid-cols-2 gap-2.5 overflow-auto sm:grid-cols-3">
          {products.map((p) => {
            const outOfStock = p.stock <= 0;
            return (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={outOfStock}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition ${
                  outOfStock
                    ? "cursor-not-allowed border-stone-100 bg-stone-50 opacity-50"
                    : "border-stone-200 hover:border-emerald-600 hover:bg-emerald-50 active:scale-95"
                }`}
              >
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- user-uploaded data URL, next/image can't optimize these
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-stone-100 text-2xl">
                    📦
                  </div>
                )}
                <p className="line-clamp-2 text-xs font-medium leading-tight text-stone-700">
                  {p.name}
                </p>
                <p className="text-sm font-semibold tabular-nums text-stone-900">
                  {formatMoney(p.priceCents)}
                </p>
                <p
                  className={`text-[11px] ${
                    outOfStock
                      ? "text-red-600"
                      : p.stock <= 10
                      ? "text-amber-600"
                      : "text-stone-400"
                  }`}
                >
                  {outOfStock ? "Sin stock" : `${p.stock} ${p.unit}`}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-stone-900 px-5 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}

      {ticket && <TicketModal sale={ticket} onClose={() => setTicket(undefined)} />}
    </div>
  );
}

function TicketModal({
  sale,
  onClose,
}: {
  sale: SaleReceipt;
  onClose: () => void;
}) {
  const date = new Date(sale.createdAt);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-xl bg-white">
        <div className="p-6 font-mono text-[13px] leading-relaxed text-stone-900">
          <div className="mb-2 text-center">
            <p className="font-bold">CAMPING RÍO GRANDE</p>
            <p>Villa Yacanto · Calamuchita, Córdoba</p>
            <p>Proveeduría — Ticket no fiscal</p>
          </div>
          <hr className="my-2 border-dashed" />
          {sale.items.map((it, i) => (
            <div key={i} className="flex justify-between">
              <span>
                {it.quantity}x {it.name}
              </span>
              <span>{formatMoney(it.unitPriceCents * it.quantity)}</span>
            </div>
          ))}
          <hr className="my-2 border-dashed" />
          <div className="flex justify-between font-bold">
            <span>TOTAL</span>
            <span>{formatMoney(sale.totalCents)}</span>
          </div>
          <div className="flex justify-between">
            <span>Medio de pago</span>
            <span>{PAYMENT_LABEL[sale.paymentMethod]}</span>
          </div>
          <div className="flex justify-between">
            <span>Atendió</span>
            <span>{sale.cashierName}</span>
          </div>
          <hr className="my-2 border-dashed" />
          <p className="text-center">
            {date.toLocaleDateString("es-AR")}{" "}
            {date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}
            <br />
            ¡Gracias por tu compra!
          </p>
        </div>
        <div className="flex justify-end gap-2 bg-stone-50 p-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-semibold text-stone-700"
          >
            Cerrar
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-semibold text-white"
          >
            Imprimir
          </button>
        </div>
      </div>
    </div>
  );
}
