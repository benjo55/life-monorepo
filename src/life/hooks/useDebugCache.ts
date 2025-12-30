import { useQueryClient } from "@tanstack/react-query";

export const useDebugCache = <T = unknown>(cacheKey: string | string[]) => {
  const queryClient = useQueryClient();

  const get = (): T | undefined => {
    return queryClient.getQueryData<T>(
      Array.isArray(cacheKey) ? cacheKey : [cacheKey]
    );
  };

  const set = (newData: T) => {
    queryClient.setQueryData<T>(
      Array.isArray(cacheKey) ? cacheKey : [cacheKey],
      newData
    );
  };

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: Array.isArray(cacheKey) ? cacheKey : [cacheKey],
    });
  };

  const remove = () => {
    queryClient.removeQueries({
      queryKey: Array.isArray(cacheKey) ? cacheKey : [cacheKey],
    });
  };

  return {
    get,
    set,
    invalidate,
    remove,
  };
};
