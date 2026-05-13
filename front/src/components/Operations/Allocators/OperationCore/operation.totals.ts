// Allocators/OperationCore/operation.totals.ts

function computeTotal(values: readonly number[]): number {
  return values.reduce((sum, v) => sum + v, 0);
}
