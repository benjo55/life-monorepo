// Allocators/OperationCore/operation.shares.ts

function computeSharesFromAmount(amount: number, nav: number): number {
  if (nav <= 0 || amount <= 0) {
    return 0;
  }

  return amount / nav;
}
