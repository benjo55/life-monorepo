import Contract from "../../../../entities/Contract";

export const useContractSituation = (
  contract: Contract,
  consolidateBy: "isin" | "id" = "isin",
) => {
  // ---------------------------------------------------------
  // 🔹 Supports à plat
  // ---------------------------------------------------------
  const flatSupports = (contract.compartments ?? []).flatMap(
    (c) => c.supports ?? [],
  );

  // ---------------------------------------------------------
  // 🔹 Couleurs stables
  // ---------------------------------------------------------
  function stringToColor(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    const saturation = 55 + (Math.abs(hash) % 30);
    const lightness = 40 + (Math.abs(Math.floor(hash / 7)) % 25);
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }

  const colorMap: Record<string, string> = {};

  flatSupports.forEach((s) => {
    const key = s.support?.isin ?? `#${s.supportId}`;
    if (!colorMap[key]) {
      colorMap[key] = stringToColor(key);
    }
  });

  // ---------------------------------------------------------
  // 🔹 Consolidation
  // ---------------------------------------------------------
  const consolidatedSupports = Object.values(
    flatSupports.reduce(
      (acc, s) => {
        const key =
          consolidateBy === "isin"
            ? (s.support?.isin ?? `#${s.supportId}`)
            : `#${s.supportId}`;

        if (!acc[key]) {
          acc[key] = {
            ...s,
            currentShares: s.currentShares ?? 0,
            currentAmount: s.currentAmount ?? 0,
            investedAmount: s.investedAmount ?? 0,
          };
        } else {
          acc[key].currentShares += s.currentShares ?? 0;
          acc[key].currentAmount += s.currentAmount ?? 0;
          acc[key].investedAmount += s.investedAmount ?? 0;
        }

        return acc;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      {} as Record<string, any>,
    ),
  );

  const totalConsolidatedAmount = consolidatedSupports.reduce(
    (sum, s) => sum + (s.currentAmount ?? 0),
    0,
  );

  return {
    flatSupports,
    consolidatedSupports,
    totalConsolidatedAmount,
    colorMap, // ✅ FIX
  };
};
