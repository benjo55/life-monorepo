import { useInfiniteQuery } from "@tanstack/react-query";
import ms from "ms";
import Photo from "../entities/Photo";
import APIClient, { FetchResponse } from "../services/api-client";
import { baseUnsplash } from "../services/constants";
import usePhotoQueryStore from "../storePhotos";

const apiClient = new APIClient<Photo>("/photos/random", baseUnsplash);

const useRandomPhotos = () => {
  const photoQuery = usePhotoQueryStore((c) => c.photosQuery);
  return useInfiniteQuery<FetchResponse<Photo>, Error>({
    queryKey: ["photos", photoQuery],
    queryFn: () =>
      apiClient.getAll({
        params: {
          count: photoQuery.count,
        },
      }),
    initialPageParam: 1,
    getNextPageParam: (allPages) => {
      return allPages.items.length + 1;
    },
    staleTime: ms("1h"),
  });
};

export default useRandomPhotos;
