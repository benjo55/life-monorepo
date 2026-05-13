import { useQuery, useMutation } from "@tanstack/react-query";
import APIClient from "../../services/api-client";
import {
  baseLife,
  CACHE_KEYS,
  EXTENDED_ENDPOINTS,
} from "../../services/constants";
import TaxProfile, {
  TaxComputation,
  TaxSimulationRequest,
  TaxSimulationResult,
} from "../../entities/TaxProfile";

const profileClient = new APIClient<TaxProfile>("taxProfiles", baseLife);
const simulateClient = new APIClient<TaxSimulationResult>(
  EXTENDED_ENDPOINTS.TAXPROFILES_SIMULATE,
  baseLife,
);
const simulationsClient = new APIClient<TaxComputation>(
  "taxProfiles/simulations",
  baseLife,
);

export const useTaxProfiles = () => {
  return useQuery<TaxProfile[], Error>({
    queryKey: CACHE_KEYS.TAXPROFILES,
    queryFn: () => profileClient.getAllRaw({}),
    staleTime: 1000 * 60 * 10,
  });
};

export const useTaxProfile = (id: number | null) => {
  return useQuery<TaxProfile, Error>({
    queryKey: [...CACHE_KEYS.TAXPROFILES, id],
    queryFn: () => profileClient.get(id!),
    enabled: id !== null,
  });
};

export const useTaxSimulate = () => {
  return useMutation<TaxSimulationResult, Error, TaxSimulationRequest>({
    mutationFn: (request) => simulateClient.postRaw(request),
  });
};

export const useRecentTaxSimulations = (take = 20) => {
  return useQuery<TaxComputation[], Error>({
    queryKey: [...CACHE_KEYS.TAXPROFILES, "simulations", take],
    queryFn: () => simulationsClient.getAllRaw({ params: { take } }),
    staleTime: 1000 * 30,
  });
};
