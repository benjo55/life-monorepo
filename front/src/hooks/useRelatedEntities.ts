import { useQueries } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import { baseLife } from "../services/constants";

interface EntityConfig<T> {
  endpoint: string;
  queryKey: string;
  id: number | string;
  entity?: T;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useRelatedEntities = <T extends Record<string, any>>(
  entitiesConfig: Record<string, EntityConfig<T>>,
): Record<string, T | undefined> => {
  const entries = Object.entries(entitiesConfig);

  const results = useQueries({
    queries: entries.map(([, config]) => {
      const isIdValid =
        (typeof config.id === "number" && config.id > 0) ||
        (typeof config.id === "string" &&
          config.id.length > 0 &&
          config.id !== "0");
      const apiClient = new APIClient<T>(config.endpoint, baseLife);
      return {
        queryKey: isIdValid
          ? [config.queryKey, config.id]
          : [config.queryKey, "empty"],
        queryFn: () => apiClient.get(config.id),
        enabled: isIdValid,
      };
    }),
  });

  return Object.fromEntries(entries.map(([key], i) => [key, results[i].data]));
};
