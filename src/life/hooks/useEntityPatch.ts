import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EntityContext,
  extractErrorMessage,
  getEntityId,
  notifyAction,
} from "../functions/functions";
import APIClient from "../services/api-client";
import { BaseAPI } from "../services/constants";

/**
 * Patch une propriété précise d'une entité par ID, body = n'importe quoi (ex: booléen, partiel), optimistic update.
 *
 * @param id ID de l'entité
 * @param path API racine (ex: /api/persons)
 * @param endpoint Endpoint complet (ex: /api/persons)
 * @param property Propriété à patcher (ex: "locked")
 * @param CACHE_KEY_ENTITIES Clé react-query pour la liste d'entités (ex: ["persons"])
 * @param onUpdate Callback après mutation (ex: toast)
 * @param CACHE_KEY_SINGLE (optionnel) Clé react-query pour la fiche unique (ex: ["person", id])
 */
const useEntityPatch = <T, V = any>(
  id: number,
  path: BaseAPI,
  endpoint: string,
  property: string,
  CACHE_KEY_ENTITIES: string[],
  onUpdate: () => void,
  CACHE_KEY_SINGLE?: string[] // Ajout pour l'invalidation de la fiche courante
) => {
  // L'endpoint inclut la propriété à patcher, ex: /api/persons/12/locked
  const apiClient = new APIClient<T>(`${endpoint}/${id}/${property}`, path);
  const queryClient = useQueryClient();

  return useMutation<T, Error, V, EntityContext<T>>({
    mutationFn: (patchValue: V) => apiClient.patch(patchValue),

    onMutate: (patchedValue: V) => {
      const previousEntities = queryClient.getQueryData<T[]>(
        CACHE_KEY_ENTITIES || []
      );
      queryClient.setQueryData<T[]>(CACHE_KEY_ENTITIES, (entities = []) =>
        entities.map((entity) =>
          getEntityId(entity) === id
            ? { ...entity, [property]: patchedValue }
            : entity
        )
      );

      onUpdate();
      return { previousEntities };
    },

    onSuccess: () => {
      // Invalide la liste (toujours !)
      queryClient.invalidateQueries({
        queryKey: CACHE_KEY_ENTITIES,
      });
      // Invalide la fiche courante (si clé fournie)
      if (CACHE_KEY_SINGLE && CACHE_KEY_SINGLE.length) {
        queryClient.invalidateQueries({
          queryKey: CACHE_KEY_SINGLE,
        });
      }
    },

    onError: (error, patchedValue, context) => {
      if (!context) return;
      queryClient.setQueryData<T[]>(
        CACHE_KEY_ENTITIES,
        context.previousEntities
      );
      notifyAction(extractErrorMessage(error));
      console.log("Erreur patch :", extractErrorMessage(error), patchedValue);
    },
  });
};

export default useEntityPatch;
