// Allocators/OperationCore/operation.prorata.ts

import { ValueItem, ProrataAllocation } from "./operation.types";

export function computeProrataDistribution(
  items: readonly ValueItem[],
  totalAmount: number,
): ProrataAllocation[] {
  if (!items.length || totalAmount <= 0) {
    return [];
  }

  // On ignore les valeurs négatives
  const safeItems = items.map((i) => ({
    ...i,
    value: Math.max(0, i.value),
  }));

  const totalValue = safeItems.reduce((sum, item) => sum + item.value, 0);

  // 🟢 Si tout est à 0 → 100% sur le dernier
  if (totalValue === 0) {
    return safeItems.map((item, index) => ({
      id: item.id,
      amount: index === safeItems.length - 1 ? totalAmount : 0,
    }));
  }

  // 🔹 Calcul brut prorata
  const rawAllocations = safeItems.map((item) => ({
    id: item.id,
    amount: totalAmount * (item.value / totalValue),
  }));

  return normalizeAllocations(rawAllocations, totalAmount);
}

function normalizeAllocations(
  allocations: ProrataAllocation[],
  totalAmount: number,
): ProrataAllocation[] {
  const rounded = allocations.map((a) => ({
    ...a,
    amount: a.amount,
  }));

  const sumRounded = rounded.reduce((sum, a) => sum + a.amount, 0);

  const diff = totalAmount - sumRounded;

  // Ajustement sur le plus gros montant (plus propre que "dernier")
  if (diff !== 0) {
    const index = rounded
      .map((a, i) => ({ i, amount: a.amount }))
      .sort((a, b) => b.amount - a.amount)[0]?.i;

    if (index !== undefined) {
      rounded[index].amount += diff;
    }
  }

  return rounded;
}
