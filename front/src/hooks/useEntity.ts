import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import { baseLife } from "../services/constants";

export interface PropsUseEntity {
  endpoint: string;
  queryKey: string;
  id: number | string;
  enabled?: boolean;
  method?: "GET" | "POST";
}

const useEntity = <T>({
  endpoint,
  queryKey,
  id,
  enabled = true,
  method = "GET",
}: PropsUseEntity) => {
  const isIdValid =
    (typeof id === "number" && id > 0) ||
    (typeof id === "string" && id.length > 0 && id !== "0");

  const apiClient = new APIClient<T>(endpoint, baseLife);

  return useQuery({
    queryKey: isIdValid ? [queryKey, id] : [queryKey, "empty"],
    queryFn: () => {
      if (method === "POST") {
        return apiClient.postRaw();
      } else {
        return apiClient.get(id);
      }
    },
    enabled: enabled && isIdValid,
  });
};

export default useEntity;
