import { useInfiniteQuery } from "@tanstack/react-query";
import ms from "ms";
import APIClient, { FetchResponse } from "../services/api-client";
import { baseLife } from "../services/constants";
import useQueryStore from "../storeQuery";

interface PropsUseEntity {
  cacheKey: string[]; // <-- Ajoute le cacheKey comme prop obligatoire !
  endpoint: string;
}

const useInfiniteEntities = <T>({ cacheKey, endpoint }: PropsUseEntity) => {
  const apiClient = new APIClient<T>(endpoint, baseLife);
  const query = useQueryStore((s) => s.query);

  return useInfiniteQuery<FetchResponse<T>, Error>({
    queryKey: [
      ...cacheKey, // ["brands"] ou ["roles"], etc.
      query.pageSize, // Taille de page (10, 20, ...)
      query.searchText ?? "", // Recherche
      query.sortOrder ?? "", // Tri
      JSON.stringify(query.filters || {}), // Filtres éventuels
    ],
    queryFn: ({ pageParam = 1 }) =>
      apiClient.getAll({
        params: {
          PageSize: query.pageSize ?? 10,
          PageNumber: pageParam,
          Search: query.searchText ?? "",
          SortOrder: query.sortOrder ?? "",
          ...query.filters,
        },
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const currentPage = allPages.length;
      return lastPage.hasNextPage && currentPage < lastPage.totalPages
        ? currentPage + 1
        : undefined;
    },
    staleTime: ms("10m"),
  });
};

export default useInfiniteEntities;
