import { useMutation, useQueryClient } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import { BaseAPI } from "../services/constants";

/**
 * Hook générique pour déclencher une action métier sur une entité
 * Exemple: POST /contracts/{id}/recalculate-value
 *
 * @param path Base API (ex: baseLife)
 * @param endpoint Endpoint racine (ex: /api/contracts)
 * @param action Nom de l'action (ex: "recalculate-value")
 * @param cacheKeys Liste des clés react-query à invalider après succès
 *                  Peut être un tableau de strings (["contracts", "contract"])
 *                  ou un tableau de tableaux ([["contracts"], ["contract"]])
 */
const useEntityAction = <TResponse = unknown>(
  path: BaseAPI,
  endpoint: string,
  action: string,
  cacheKeys: (string[] | string)[] = [],
) => {
  const queryClient = useQueryClient();

  return useMutation<TResponse, Error, number>({
    mutationFn: (id: number) => {
      const apiClient = new APIClient<TResponse>(
        `${endpoint}/${id}/${action}`,
        path,
      );
      return apiClient.postRaw();
    },

    onSuccess: async () => {
      for (const key of cacheKeys) {
        // Normalise : string → [string]
        const normalized = Array.isArray(key) ? key : [key];
        await queryClient.invalidateQueries({ queryKey: normalized });
      }
    },
  });
};

export default useEntityAction;
