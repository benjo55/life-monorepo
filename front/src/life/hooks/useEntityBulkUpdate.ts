import { useMutation, useQueryClient } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import { BaseAPI } from "../services/constants";

interface BulkUpdateEntry<T> {
  endpoint: string;
  data: T;
}

const useEntityBulkUpdate = <T>(
  path: BaseAPI,
  bulkUpdates: BulkUpdateEntry<T>[],
  cacheKey: string[],
  onSuccess?: () => void
) => {
  const queryClient = useQueryClient();
  return useMutation<T[], Error>({
    mutationFn: async () => {
      // 🔹 Effectuer plusieurs requêtes PUT en parallèle
      const responses = await Promise.all(
        bulkUpdates.map(({ endpoint, data }) => {
          const apiClient = new APIClient<T>(endpoint, path); // 🔥 Crée une nouvelle instance pour chaque endpoint dynamique
          return apiClient.put(data); // 🔥 Envoi correct des données
        })
      );
      return responses;
    },
    onSuccess: () => {
      console.log("✅ Mise à jour réussie, rafraîchissement des données...");
      queryClient.invalidateQueries({ queryKey: cacheKey }); // 🔥 Rafraîchir les données après la mise à jour
      if (onSuccess) onSuccess();
    },

    onError: (error) => {
      console.error("❌ Erreur lors de la mise à jour :", error);
    },
  });
};

export default useEntityBulkUpdate;
