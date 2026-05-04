import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface UiPreferencesStore {
  hideContractSituation: boolean;
  setHideContractSituation: (v: boolean) => void;

  hideDescriptions: boolean;
  setHideDescriptions: (v: boolean) => void;

  // tu pourras ajouter d'autres préférences ici
}

export const useUiPreferencesStore = create(
  persist<UiPreferencesStore>(
    (set) => ({
      hideContractSituation: false,
      setHideContractSituation: (v) => set({ hideContractSituation: v }),

      hideDescriptions: false,
      setHideDescriptions: (v) => set({ hideDescriptions: v }),
    }),
    {
      name: "ui-preferences",
      storage: createJSONStorage(() => localStorage),
    }
  )
);