import { create } from "zustand";

interface PhotosQuery {
  count?: number;
}
interface PhotosQueryStore {
  photosQuery: PhotosQuery;
}

const usePhotosStore = create<PhotosQueryStore>(() => ({
  photosQuery: { count: 20 },
}));

export default usePhotosStore;
