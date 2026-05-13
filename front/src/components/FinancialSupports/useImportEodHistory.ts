import useEntity from "../../hooks/useEntity";
import { ENDPOINTS } from "../../services/constants";
import { sanitizeIsin } from "../../functions/functions";

export function useImportEodHistory(supportId: number, isin: string) {
  const cleanIsin = sanitizeIsin(isin);
  return useEntity<unknown>({
    endpoint: `${
      ENDPOINTS.FINANCIALSUPPORTS
    }/${supportId}/import/eod?isin=${encodeURIComponent(cleanIsin)}`,
    queryKey: `importEodHistory-${supportId}-${cleanIsin}`,
    id: supportId,
    enabled: false,
    method: "POST",
  });
}
