import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EntityContext, extractErrorMessage } from "../functions/functions";
import APIClient from "../services/api-client";
import { BaseAPI } from "../services/constants";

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

// Ajout optimiste dans la première page paginée (infiniteQuery)
function optimisticAddToInfiniteQuery<T>(
  oldData: InfiniteQueryData<T> | undefined,
  createEntity: T,
): InfiniteQueryData<T> {
  // Si pas de data ou pas de pages, structure initiale
  if (!oldData || !Array.isArray(oldData.pages) || oldData.pages.length === 0) {
    return {
      pages: [
        {
          items: [createEntity],
          totalCount: 1,
          hasNextPage: false,
          totalPages: 1,
        },
      ],
      pageParams: [1],
    };
  }
  // Sinon, ajoute en tête de la première page
  return {
    ...oldData,
    pages: [
      {
        ...oldData.pages[0],
        items: [createEntity, ...(oldData.pages[0]?.items || [])],
      },
      ...oldData.pages.slice(1),
    ],
  };
}

const useEntityCreate = <T>(
  path: BaseAPI,
  endpoint: string,
  CACHE_KEY_ENTITIES: string[],
  onCreate: (entity: T) => void,
  onSuccessCallback?: (entity: T) => void,
  onErrorCallback?: (error: string) => void,
) => {
  const apiClient = new APIClient<T>(endpoint, path);
  const queryClient = useQueryClient();

  return useMutation<T, Error, T, EntityContext<T>>({
    mutationFn: async (createEntity: T) => {
      const response = await apiClient.post(createEntity);
      if (!response || !(response as { id?: number }).id) {
        throw new Error("ID manquant dans la réponse API");
      }
      return response;
    },

    onMutate: (createEntity: T) => {
      // 1️⃣ Maj du cache plat (useEntities)
      queryClient.setQueryData<T[]>(CACHE_KEY_ENTITIES, (entities) => {
        // Toujours retourner un tableau, même si pollué
        if (!Array.isArray(entities)) return [createEntity];
        return [createEntity, ...entities];
      });

      // 2️⃣ Maj du cache paginé (useInfiniteEntities)
      queryClient.setQueryData<InfiniteQueryData<T> | undefined>(
        CACHE_KEY_ENTITIES,
        (oldData) => optimisticAddToInfiniteQuery<T>(oldData, createEntity),
      );

      onCreate(createEntity);

      // Pour rollback, stocke l'ancien cache plat si tu veux (optionnel)
      return {
        previousEntities:
          queryClient.getQueryData<T[]>(CACHE_KEY_ENTITIES) || [],
      };
    },

    onSuccess: async (createdEntity) => {
      await queryClient.invalidateQueries({
        queryKey: CACHE_KEY_ENTITIES,
        exact: false,
      });
      if (onSuccessCallback) onSuccessCallback(createdEntity);
    },

    onError: async (error: Error, _, context) => {
      // Rollback sur le cache plat uniquement (suffisant)
      if (context?.previousEntities) {
        queryClient.setQueryData<T[]>(
          CACHE_KEY_ENTITIES,
          context.previousEntities,
        );
      }

      if (onErrorCallback) {
        onErrorCallback(extractErrorMessage(error));
      }
    },
  });
};

export default useEntityCreate;
