import useEntity from "./useEntity";

interface EntityConfig<T> {
  endpoint: string;
  queryKey: string;
  id: number | string;
  entity?: T;
}

export const useRelatedEntities = <T extends Record<string, any>>(
  entitiesConfig: Record<string, EntityConfig<T>>
): Record<string, T | undefined> => {
  const results: Record<string, T | undefined> = {};

  Object.entries(entitiesConfig).forEach(([key, config]) => {
    const entity = useEntity<T>({
      endpoint: config.endpoint,
      queryKey: config.queryKey,
      id: config.id,
    });
    results[key] = entity.data;
  });

  return results;
};
