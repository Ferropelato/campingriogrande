import { prisma } from "@/lib/prisma";

const WINDOW_DAYS = 30;
const DAYS_LEFT_THRESHOLD = 7;

export type RestockSuggestion = {
  id: string;
  name: string;
  unit: string;
  stock: number;
  perDay: number;
  daysLeft: number;
};

export async function getRestockSuggestions(): Promise<RestockSuggestion[]> {
  const since = new Date();
  since.setDate(since.getDate() - WINDOW_DAYS);

  const [products, saleItems] = await Promise.all([
    prisma.product.findMany({ where: { active: true } }),
    prisma.saleItem.findMany({
      where: { sale: { createdAt: { gte: since } } },
      select: { productId: true, quantity: true },
    }),
  ]);

  const soldByProduct = new Map<string, number>();
  for (const item of saleItems) {
    soldByProduct.set(item.productId, (soldByProduct.get(item.productId) ?? 0) + item.quantity);
  }

  const suggestions: RestockSuggestion[] = [];
  for (const p of products) {
    const sold = soldByProduct.get(p.id) ?? 0;
    if (sold <= 0) continue;
    const perDay = sold / WINDOW_DAYS;
    const daysLeft = p.stock / perDay;
    if (daysLeft <= DAYS_LEFT_THRESHOLD) {
      suggestions.push({ id: p.id, name: p.name, unit: p.unit, stock: p.stock, perDay, daysLeft });
    }
  }

  suggestions.sort((a, b) => a.daysLeft - b.daysLeft);
  return suggestions;
}
