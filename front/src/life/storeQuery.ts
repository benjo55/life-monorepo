import { create } from "zustand";

interface Query {
  pageSize?: number;
  pageNumber?: number;
  sortOrder?: string;
  searchText?: string;
  filters?: Record<string, string | undefined>; // ✅ Ajout des filtres dynamiques
}

export interface QueryStore {
  endpoint: string;
  query: Query;

  setEndpoint: (endpoint: string) => void;
  setSearchText: (searchText: string) => void;
  setPageSize: (pageSize: number) => void;
  setPageNumber: (pageNumber: number) => void;
  setSortOrder: (sortOrder: string) => void;
  setFilters: (filters: Record<string, string | undefined>) => void; // ✅ Ajout de la méthode
  resetQuery: () => void; // ← méthode à ajouter
}

const useQueryStore = create<QueryStore>((set) => ({
  endpoint: "/",
  query: {
    pageNumber: 1,
    pageSize: 10,
    filters: {},
  },

  setEndpoint: (endpoint: string) => set(() => ({ endpoint: endpoint })),
  setSearchText: (searchText: string) =>
    set((store) => ({ query: { ...store.query, searchText, pageNumber: 1 } })),
  setPageSize: (pageSize: number) =>
    set((store) => ({ query: { ...store.query, pageSize } })),
  setPageNumber: (pageNumber) =>
    set((store) => ({ query: { ...store.query, pageNumber } })),
  setSortOrder: (sortOrder) =>
    set((store) => ({ query: { ...store.query, sortOrder } })),
  setFilters: (filters) =>
    set((store) => ({
      query: { ...store.query, filters },
    })),
  resetQuery: () =>
    set(() => ({
      query: {
        pageNumber: 1,
        pageSize: 10,
        filters: {},
      },
    })),
}));

export default useQueryStore;
