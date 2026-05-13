import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EntityContext,
  extractErrorMessage,
  getEntityId,
  notifyAction,
} from "../functions/functions";
import APIClient from "../services/api-client";
import { BaseAPI } from "../services/constants";

type PatchPayload<V> = V | { id: number; value: V };

const hasPatchId = <V>(
  payload: PatchPayload<V>,
): payload is { id: number; value: V } =>
  typeof payload === "object" &&
  payload !== null &&
  "id" in payload &&
  "value" in payload;

const resolvePatchPayload = <V>(
  defaultId: number,
  payload: PatchPayload<V>,
) => {
  if (hasPatchId(payload)) {
    return { id: payload.id, value: payload.value };
  }
  return { id: defaultId, value: payload };
};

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
const useEntityPatch = <T, V = unknown>(
  id: number,
  path: BaseAPI,
  endpoint: string,
  property: string,
  CACHE_KEY_ENTITIES: string[],
  onUpdate: () => void,
  CACHE_KEY_SINGLE?: string[], // Ajout pour l'invalidation de la fiche courante
) => {
  const queryClient = useQueryClient();

  return useMutation<T, Error, PatchPayload<V>, EntityContext<T>>({
    mutationFn: (patchValue: PatchPayload<V>) => {
      const resolved = resolvePatchPayload(id, patchValue);
      const apiClient = new APIClient<T>(
        `${endpoint}/${resolved.id}/${property}`,
        path,
      );
      return apiClient.patch(resolved.value);
    },

    onMutate: (patchedValue: PatchPayload<V>) => {
      const resolved = resolvePatchPayload(id, patchedValue);
      const previousEntities = queryClient.getQueryData<T[]>(
        CACHE_KEY_ENTITIES || [],
      );
      queryClient.setQueryData<T[]>(CACHE_KEY_ENTITIES, (entities = []) =>
        entities.map((entity) =>
          getEntityId(entity) === resolved.id
            ? { ...entity, [property]: resolved.value }
            : entity,
        ),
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
        context.previousEntities,
      );
      notifyAction(extractErrorMessage(error));
      console.log("Erreur patch :", extractErrorMessage(error), patchedValue);
    },
  });
};

export default useEntityPatch;
