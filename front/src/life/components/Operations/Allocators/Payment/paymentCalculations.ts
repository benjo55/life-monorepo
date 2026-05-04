export const computePaymentProrata = (
  supports: any[],
  totalAmount: number
) => {
  if (!supports?.length || !totalAmount) return [];

  const totalInvested = supports.reduce(
    (sum, s) => sum + (s.currentAmount ?? 0),
    0
  );

  return supports.map((s) => {
    const ratio =
      totalInvested > 0
        ? (s.currentAmount ?? 0) / totalInvested
        : 1 / supports.length;

    return {
      supportId: s.supportId,
      amount: totalAmount * ratio,
    };
  });
};
