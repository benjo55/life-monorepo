import { useMutation, useQueryClient } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import { BaseAPI } from "../services/constants";
import {
  EntityContext,
  extractErrorMessage,
  getEntityId,
  notifyAction,
} from "../functions/functions";

// Types pour la structure paginée
interface InfiniteQueryPage<T> {
  items: T[];
  totalCount: number;
  hasNextPage: boolean;
  totalPages: number;
}
interface InfiniteQueryData<T> {
  pages: InfiniteQueryPage<T>[];
  pageParams: unknown[];
}
function optimisticDeleteInfiniteQuery<T>(
  oldData: InfiniteQueryData<T> | undefined,
  id: number,
  getEntityId: (entity: T) => number | undefined,
): InfiniteQueryData<T> | undefined {
  if (!oldData || !Array.isArray(oldData.pages) || oldData.pages.length === 0)
    return oldData;
  return {
    ...oldData,
    pages: oldData.pages.map((page) => ({
      ...page,
      items: page.items.filter((entity) => getEntityId(entity) !== id),
    })),
  };
}

const useEntityDelete = <T>(
  path: BaseAPI,
  endpoint: string,
  CACHE_KEY_ENTITIES: string[],
  onDelete: (id: number) => void,
) => {
  const queryClient = useQueryClient();
  const apiClient = new APIClient<T>(endpoint, path);
  return useMutation<number, Error, number, EntityContext<T>>({
    mutationFn: apiClient.delete,

    onMutate: (id: number) => {
      const previousEntities = queryClient.getQueryData<T[]>(
        CACHE_KEY_ENTITIES || [],
      );

      // cache plat
      queryClient.setQueryData<T[]>(CACHE_KEY_ENTITIES, (entities = []) =>
        Array.isArray(entities)
          ? entities.filter((entity) => getEntityId(entity) !== id)
          : entities,
      );

      // cache paginé
      queryClient.setQueryData<InfiniteQueryData<T> | undefined>(
        CACHE_KEY_ENTITIES,
        (oldData) => optimisticDeleteInfiniteQuery(oldData, id, getEntityId),
      );

      onDelete(id);
      return { previousEntities };
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CACHE_KEY_ENTITIES,
      });
      notifyAction(`🦄 Suppression réussie : `);
    },

    onError: (error: Error, deletedEntity, context) => {
      if (!context) return;
      queryClient.setQueryData<T[]>(
        CACHE_KEY_ENTITIES,
        context.previousEntities,
      );

      const customMessage = extractErrorMessage(error);

      notifyAction(`🦄 Suppression impossible : ${customMessage}`);
      console.log("Erreur suppression :", customMessage, deletedEntity);
    },
  });
};

export default useEntityDelete;
