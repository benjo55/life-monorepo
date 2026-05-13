import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import { baseLife } from "../services/constants";
import useQueryStore from "../storeQuery";

interface UseEntitiesProps {
  endpoint: string;
  enabled?: boolean;
  queryKey?: (string | number | undefined)[];
  params?: Record<string, unknown>; // nouveau
}

const useEntities = <T>({
  endpoint,
  enabled = true,
  queryKey,
  params = {},
}: UseEntitiesProps) => {
  const apiClient = new APIClient<T>(endpoint, baseLife);
  const query = useQueryStore((p) => p.query);

  return useQuery<T[], Error>({
    queryKey: queryKey ?? [endpoint, { filters: query.filters, ...params }],
    queryFn: () =>
      apiClient.getAllRaw({
        params: {
          ...query.filters,
          ...params, // ✅ merge avec queryStore
        },
      }),
    enabled: enabled && !!endpoint,
  });
};

export default useEntities;
