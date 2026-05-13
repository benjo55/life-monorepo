import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EntityContext,
  extractErrorMessage,
  getEntityId,
  notifyAction,
} from "../functions/functions";
import APIClient from "../services/api-client";
import { BaseAPI } from "../services/constants";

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

// Optimistic update pour infiniteQuery
function optimisticUpdateInfiniteQuery<T>(
  oldData: InfiniteQueryData<T> | undefined,
  updatedEntity: T,
  getEntityId: (entity: T) => number | undefined,
): InfiniteQueryData<T> | undefined {
  if (!oldData || !Array.isArray(oldData.pages) || oldData.pages.length === 0) {
    return oldData; // Pas de pages à patcher
  }

  return {
    ...oldData,
    pages: oldData.pages.map((page) => ({
      ...page,
      items: page.items.map((entity) =>
        getEntityId(entity) === getEntityId(updatedEntity)
          ? updatedEntity
          : entity,
      ),
    })),
  };
}

const useEntityUpdate = <T>(
  id: number,
  path: BaseAPI,
  endpoint: string,
  CACHE_KEY_ENTITIES: string[],
  onUpdate: () => void,
) => {
  const apiClient = new APIClient<T>(endpoint + "/" + id, path);
  const queryClient = useQueryClient();
  return useMutation<T, Error, T, EntityContext<T>>({
    mutationFn: apiClient.put,

    onMutate: (updatedEntity: T) => {
      // Maj cache plat
      queryClient.setQueryData<T[]>(CACHE_KEY_ENTITIES, (entities = []) =>
        Array.isArray(entities)
          ? entities.map((entity) =>
              getEntityId(entity) === getEntityId(updatedEntity)
                ? updatedEntity
                : entity,
            )
          : entities,
      );

      // Maj cache paginé via la fonction utilitaire
      queryClient.setQueryData<InfiniteQueryData<T> | undefined>(
        CACHE_KEY_ENTITIES,
        (oldData) =>
          optimisticUpdateInfiniteQuery(oldData, updatedEntity, getEntityId),
      );

      onUpdate();
      return {
        previousEntities:
          queryClient.getQueryData<T[]>(CACHE_KEY_ENTITIES) || [],
      };
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CACHE_KEY_ENTITIES,
      });
    },

    onError: (error, updatedEntity, context) => {
      if (!context) return;
      queryClient.setQueryData<T[]>(
        CACHE_KEY_ENTITIES,
        context.previousEntities,
      );
      notifyAction(extractErrorMessage(error));

      console.log("Erreur update :", extractErrorMessage(error), updatedEntity);
    },
  });
};

export default useEntityUpdate;
